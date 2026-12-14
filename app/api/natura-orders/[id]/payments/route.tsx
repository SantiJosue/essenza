import {  Method, Prisma } from "@/src/generated/prisma/client"
import { authOptions } from "@/src/lib/auth-options"
import { prisma } from "@/src/lib/prisma"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"

export async function GET(_request: Request, {params} : {params: Promise<{ id: string }> }) {
    try {
        const { id } = await params

        const idValue = Number(id)

        if(!Number.isSafeInteger(idValue) || idValue < 1) {
            return NextResponse.json(
                { error: "El id enviado no es válido" },
                { status: 400 }
            )
        }

        const existingOrder = await prisma.naturaOrder.findUnique({
            where: {
                id: idValue
            },
            include: {
                payments: true
            }
        })

        if(existingOrder === null) {
            return NextResponse.json(
                { error: "No se encontro una orden con ese id" },
                { status: 404 }
            )
        }

        const totalPaid = existingOrder.payments.reduce((acc, order) => {
            return acc + order.amount
        }, 0)

        const outstandingBalance = existingOrder.payments.reduce((acc, order) => {
            return acc - order.amount
        }, existingOrder.totalInvoiced)

        return NextResponse.json(
            { message: "Productos obtenidos:", order: existingOrder, totalPaid, outstandingBalance },
            { status: 200 }
        )
        
    } catch (error) {
        console.log(error)

        return NextResponse.json(
            { error: "Hubo un error al intentar obtener las ventas" },
            { status: 500 }
        )
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params

        const idValue = Number(id)

        if (!Number.isSafeInteger(idValue) || idValue < 1) {
            return NextResponse.json(
                { error: "El id enviado no es válido" },
                { status: 400 }
            )
        }

        const session = getServerSession(authOptions)

        if(!session) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const body = await request.json()

        if (typeof body !== "object" || body === null || Array.isArray(body)) {
            return NextResponse.json(
                { error: "Los datos enviados no son válidos" },
                { status: 400 }
            )
        }

        const existingOrder = await prisma.naturaOrder.findUnique({
            where: {
                id: idValue
            }
        })

        if (existingOrder === null) {
            return NextResponse.json(
                { error: "No se encontro una orden con ese id" },
                { status: 404 }
            )
        }

        if (typeof body.method !== "string") {
            return NextResponse.json(
                { error: "El metodo ingresado no es válido" },
                { status: 400 }
            )
        }

        const validMethods = Object.values(Method)

        const method = body.method.toUpperCase().trim()

        if (!validMethods.includes(method as Method)) {
            return NextResponse.json(
                { error: "El metodo de pago no es válido" },
                { status: 400 }
            )
        }

        const isValidPayment =
            typeof body.amount === "number" &&
            Number.isSafeInteger(body.amount) &&
            body.amount > 0 &&
            "installments" in body &&
            typeof body.installments === "number" &&
            Number.isSafeInteger(body.installments) &&
            body.installments > 0

        if (!isValidPayment) {
            return NextResponse.json(
                { error: "El pago enviado no es válido" },
                { status: 400 }
            )
        }

        if (method !== "CREDIT_CARD" && body.installments !== 1) {
            return NextResponse.json(
                { error: "Este método de pago no permite cuotas" },
                { status: 400 }
            )
        }


        const payment = await prisma.$transaction(async (tx) => {
            const existingOrder = await tx.naturaOrder.findUnique({
                where: {
                    id: idValue
                }
            })

            if (existingOrder === null) {
                throw new Error("No se encontro una orden con ese id")
            }

            if (existingOrder.receiptStatus === "CANCELLED") {
                throw new Error("El pago no se puede realizar si el estado del pedido ya esta cancelado")
            }

            const totalPayments = await tx.naturaPayment.aggregate({
                where: {
                    orderId: idValue
                },
                _sum: {
                    amount: true
                }
            })

            const outstandingBalance = existingOrder.totalInvoiced - (totalPayments._sum.amount ?? 0)

            if (body.amount > outstandingBalance) {
                throw new Error("El monto ingresado es mayor al saldo disponible")
            }

            const newOutstandingBalance = outstandingBalance - body.amount

            const createPayment = await tx.naturaPayment.create({
                data: {
                    orderId: idValue,
                    amount: body.amount,
                    method,
                    installments: body.installments,
                    paymentDate: new Date()
                }
            })

            return {
                totalPaid: (totalPayments._sum.amount ?? 0) + body.amount,
                availableBalance: newOutstandingBalance,
                payment: createPayment
            }
        }, {
            isolationLevel: "Serializable"
        })

        return NextResponse.json({ message: "Pago registrado correctamente: ", payment }, { status: 201 })

    } catch (error: unknown) {

        if (error instanceof SyntaxError) {
            return NextResponse.json({ error: "El formato JSON enviado no es válido." }, { status: 400 });
        }

        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return NextResponse.json(
                { error: "Ya existe un registro con alguno de los datos ingresados." },
                { status: 409 }
            )
        }

        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2034"
        ) {
            return NextResponse.json(
                { error: "Se produjo un conflicto al registrar el pago. Intentá nuevamente." },
                { status: 409 }
            )
        }

        if (error instanceof Error && error.message === "No se encontro una orden con ese id") {
            return NextResponse.json(
                { error: error.message },
                { status: 404 }
            )
        }

        if (error instanceof Error && error.message === "El pago no se puede realizar si el estado del pedido ya esta cancelado") {
            return NextResponse.json(
                { error: error.message },
                { status: 400 }
            )
        }

        if (error instanceof Error && error.message === "El monto ingresado es mayor al saldo disponible") {
            return NextResponse.json(
                { error: error.message },
                { status: 400 }
            )
        }
        
        return NextResponse.json(
            { error: "Hubo un error al intentar realizar el pago" },
            { status: 500 }
        )
    }
}
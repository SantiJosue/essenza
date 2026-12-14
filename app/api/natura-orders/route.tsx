import { authOptions } from "@/src/lib/auth-options"
import { prisma } from "@/src/lib/prisma";
import { normalizeText } from "@/src/utils/normalizeText";
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { Prisma } from "@/src/generated/prisma/client";

type NaturaOrderItemInput = {
    naturaCode: string
    name: string
    quantity: number
    unitCost: number
    isGift: boolean
}

function isNaturaOrderItem(item: unknown): item is NaturaOrderItemInput {
    return item !== null &&
    typeof item === "object" &&
    !Array.isArray(item) &&
    "naturaCode" in item &&
    typeof item.naturaCode === "string" &&
    item.naturaCode.trim() !== "" &&
    "name" in item &&
    typeof item.name === "string" &&
    item.name.trim() !== "" &&
    "quantity" in item &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    "unitCost" in item &&
    typeof item.unitCost === "number" &&
    Number.isInteger(item.unitCost) &&
    item.unitCost >= 0 &&
    "isGift" in item &&
    typeof item.isGift === "boolean"
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)

        if (!session) {
            return NextResponse.json({ error: "No autorizado." }, { status: 401 });
        }

        const body = await request.json()

        if (typeof body !== "object" || body === null || Array.isArray(body)) {
            return NextResponse.json(
                { error: "Los datos enviados no son válidos." },
                { status: 400 }
            )
        }

        if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
            return NextResponse.json(
                { error: "Los datos enviados no son válidos." },
                { status: 400 }
            )
        }

        const items: unknown = body.items

        if (!Array.isArray(items) || !items.every(isNaturaOrderItem)) {
            return NextResponse.json(
                { error: "Los productos enviados no son válidos." },
                { status: 400 }
            );
        }

        const codes = items.map(item => item.naturaCode.trim())

        const hasDuplicateCodes = new Set(codes).size !== codes.length

        if (hasDuplicateCodes) {
            return NextResponse.json(
                { error: "Hay productos duplicados dentro del pedido." },
                { status: 400 }
            )
        }

        const orderNumber = body.orderNumber

        if(typeof orderNumber !== "string" || orderNumber.trim() === "") {
            return NextResponse.json(
                { error: "El número de orden no es válido." },
                { status: 400 }
            )
        }

        const orderDate = new Date(body.orderDate)

        if(Number.isNaN(orderDate.getTime())) {
            return NextResponse.json(
                { error: "La fecha del pedido no es válida." },
                { status: 400 }
            )
        }

        if (
            body.invoiceNumber !== null &&
            (typeof body.invoiceNumber !== "string" || body.invoiceNumber.trim() === "")
        ) {
            return NextResponse.json(
                { error: "El número de factura no es válido." },
                { status: 400 }
            )
        }

        const invoiceNumber = body.invoiceNumber?.trim() || null


        const cycle = body.cycle

        if(typeof cycle !== "string" || cycle.trim() === "") {
            return NextResponse.json(
                { error: "El ciclo de Natura no es válido." },
                { status: 400 }
            )
        }
        
        if (
            typeof body.totalInvoiced !== "number" ||
            !Number.isSafeInteger(body.totalInvoiced) ||
            body.totalInvoiced < 0
        ) {
            return NextResponse.json(
                { error: "El total de la factura no es válido." },
                { status: 400 }
            );
        }

        const totalInvoiced = body.totalInvoiced;

        const productExist = await prisma.product.findMany({
            where: {
                naturaCode: {
                    in: codes
                }
            }
        })

        const existingProductIds = productExist.map(product => product.id)

        const duplicatedName = await prisma.product.findFirst({
            where: {
                name: {
                    in: items.map(item => item.name.trim())
                },
                id: {
                    notIn: existingProductIds
                }
            }
        })

        if(duplicatedName) {
            return NextResponse.json(
                { error: "Ya existe un producto con ese nombre." },
                { status: 409 }
            )
        }

        const normalizedName = items.map(item => normalizeText(item.name))

        const duplicatedNormalizedName = await prisma.product.findFirst({
            where: {
                normalizedName: {
                    in: normalizedName
                },
                id: {
                    notIn: existingProductIds
                }
            }
        })


        if(duplicatedNormalizedName) {
           return NextResponse.json(
                { error: "Ya existe un producto con un nombre equivalente." },
                { status: 409 }
            ) 
        }

        const duplicateOrderNumber = await prisma.naturaOrder.findUnique({
            where: {
                orderNumber: orderNumber.trim()
            }
        })

        if(duplicateOrderNumber) {
            return NextResponse.json(
                { error: "Ya existe un pedido con ese número de orden." },
                { status: 409 }
            )
        }

        const existingProduct = items.map(item => {
            const product = productExist.find(product => product.naturaCode === item.naturaCode.trim())

            if (!product) {
                return {
                    productId: null,
                    productData: {
                        name: item.name.trim(),
                        normalizedName: normalizeText(item.name),
                        naturaCode: item.naturaCode.trim(),
                        stock: 0,
                        isActive: false,
                        isFeatured: false,
                        isComplete: false,
                        price: null,
                        costPrice: item.unitCost,
                        description: null,
                        image: null,
                        categoryId: null,
                    },
                    quantity: item.quantity,
                    unitCost: item.unitCost,
                    isGift: item.isGift,
                }
            } else {
                return {
                    productId: product.id,
                    productData: null,
                    quantity: item.quantity,
                    unitCost: item.unitCost,
                    isGift: item.isGift
                }
            }
        })

        const naturaOrder = await prisma.$transaction(async (tx) => {
            const currentOrder = await tx.naturaOrder.create({
                data: {
                    orderNumber: orderNumber.trim(),
                    orderDate,
                    invoiceNumber,
                    cycle: cycle.trim(),
                    totalInvoiced
                }
            })

            for(const item of existingProduct) {
                let productId = item.productId

                if(productId === null && item.productData !== null) {
                    const newProduct = await tx.product.create({
                        data: item.productData
                    })

                    productId = newProduct.id
                }

                if(productId === null) {
                    throw new Error("No se pudo obtener el ID del producto.");
                }

                await tx.naturaOrderItem.create({
                    data: {
                        orderId: currentOrder.id,
                        productId,
                        quantity: item.quantity,
                        unitCost: item.unitCost,
                        isGift: item.isGift
                    }
                })

            }

            return currentOrder
        })

        return NextResponse.json(
            {
                message: "Pedido registrado correctamente!",
                naturaOrder
            },
            { status: 201 }
        )

    } catch (error: unknown) {

        if(
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return NextResponse.json(
                { error: "Ya existe un registro con alguno de los datos ingresados." },
                { status: 409 }
            )
        }

        if(error instanceof SyntaxError) {
            return NextResponse.json({ error: "El formato JSON enviado no es válido." }, { status: 400 });
        }
        
        return NextResponse.json(
            { error: "Hubo un error al intentar registrar el pedido." },
            { status: 500 }
        )
    }
}
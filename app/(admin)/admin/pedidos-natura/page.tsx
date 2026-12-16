import Card from "@/components/admin/pedidos-natura/Card";
import PaymentsChart from "@/components/admin/dashboard/PaymentsChart";
import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { formatCurrency } from "@/src/utils/formatCurrency";
import ProfitChart from "@/components/admin/dashboard/ProfitChart";
import BackLink from "@/components/common/BackLink";
import RecentSales from "@/components/admin/dashboard/RecentSales";
import RecentOrders from "@/components/admin/dashboard/RecentOrders";
import { TimerIcon } from "lucide-react";

async function getOrders() {
    return await prisma.naturaOrder.findMany({
        include: {
            payments: true
        }
    })
}

export type Order = Prisma.NaturaOrderGetPayload<{
    include: {
        payments: true
    }
}>

async function getSales() {
    return await prisma.sale.findMany({
        include: {
            items: true
        }
    })
}

async function getRecentSales() {
    return await prisma.sale.findMany({
        orderBy: {
            createdAt: "desc"
        },
        take: 5,
        include: {
            items: true
        }
    })
}

async function getRecentOrders() {
    return await prisma.naturaOrder.findMany({
        orderBy: {
            orderDate: "desc"
        },
        take: 5,
        include: {
            items: true,
            payments: true
        }
    })
}

export default async function PedidosNaturaPage() {
    const [orders, sales, recentSales, recentOrders] = await Promise.all([getOrders(), getSales(), getRecentSales(), getRecentOrders()])

    // Total facturado por pedidos de Natura (compras)
    const totalNaturaInvoiced = orders.reduce((acc, order) => {
        return acc + order.totalInvoiced
    }, 0)

    const totalPaid = orders.reduce((acc, order) => {
        const amount = order.payments.reduce((acc, item) => acc + item.amount, 0)
        return acc + amount
    }, 0)

    const pendingOrders = orders.reduce((acc, order) => {
        const pending = order.receiptStatus === "PENDING"

        if (pending) acc++

        return acc
    }, 0)

    const outstandingBalance = totalNaturaInvoiced - totalPaid

    // Total facturado por ventas a clientes
    const totalSalesInvoiced = sales.reduce((acc, sale) => {
        return acc + sale.total
    }, 0)

    const totalCost = sales.reduce((acc, sale) => {
        return acc + sale.items.reduce((itemAcc, item) => {
            return itemAcc + (item.unitCost ?? 0) * item.quantity
        }, 0)
    }, 0)

    const grossProfit = totalSalesInvoiced - totalCost

    const profitPercentage = totalSalesInvoiced > 0
        ? (grossProfit / totalSalesInvoiced) * 100
        : 0

    return (
        <section className="px-6 py-24 max-w-7xl mx-auto">
            <BackLink
                href="/admin"
            >
                Volver a administración
            </BackLink>

            <h2 className="mt-8 font-medium text-4xl">Pedidos Natura</h2>

            <article
                className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
            >

                <Card>
                    <p
                        className="text-essenza-text/80"
                    >
                        Total facturado
                    </p>
                    <h2
                        className="text-2xl"
                    >
                        {formatCurrency(totalNaturaInvoiced)}
                    </h2>
                </Card>

                <Card>
                    <p
                        className="text-essenza-text/80"
                    >
                        Total abonado
                    </p>
                    <h2
                        className="text-2xl"
                    >
                        {formatCurrency(totalPaid)}
                    </h2>
                </Card>

                <Card>
                    <p
                        className="text-essenza-text/80"
                    >
                        Saldo pendiente
                    </p>
                    <h2
                        className="text-2xl"
                    >
                        {formatCurrency(outstandingBalance)}
                    </h2>
                </Card>

                <Card>
                    <p
                        className="text-essenza-text/80"
                    >
                        Pedidos pendientes
                    </p>
                    <h2
                        className="text-2xl"
                    >
                        {pendingOrders}
                    </h2>
                </Card>
            </article>

            <div className="mt-8 grid md:grid-cols-2 gap-4">
                <PaymentsChart
                    totalPaid={totalPaid}
                    outstandingBalance={outstandingBalance}
                />

                <ProfitChart
                    totalSalesInvoiced={totalSalesInvoiced}
                    totalCost={totalCost}
                    grossProfit={grossProfit}
                    profitPercentage={profitPercentage}
                />
            </div>

            <section className="mt-12">
                <div className="flex gap-2 items-center">
                    <h2 className="text-2xl font-medium">Actividad reciente</h2>
                    <TimerIcon size={20} />
                </div>

                <div className="mt-6 grid md:grid-cols-2 gap-6">
                    <RecentSales recentSales={recentSales} />
                    <RecentOrders recentOrders={recentOrders} />
                </div>

            </section>

        </section>
    )
}

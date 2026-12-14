import Card from "@/components/admin/pedidos-natura/Card";
import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { formatCurrency } from "@/src/utils/formatCurrency";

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

export default async function PedidosNaturaPage() {
    const orders = await getOrders()

    const totalInvoiced = orders.reduce((acc, order) => {
        return acc + order.totalInvoiced
    }, 0)

    const totalPaid = orders.reduce((acc, order) => {
        const amount = order.payments.reduce((acc, item) => acc + item.amount, 0)
        return acc + amount
    }, 0)

    const pendingOrders = orders.reduce((acc, order) => {
        const pending = order.receiptStatus === "PENDING"

        if(pending) acc++

        return acc
    }, 0)

    const outstandingBalance = totalInvoiced - totalPaid

    return (
        <section className="px-6 py-24">
        
            <h2 className="font-medium text-4xl">Pedidos Natura</h2>
            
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
                        {formatCurrency(totalInvoiced)}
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
        
        </section>
  )
}

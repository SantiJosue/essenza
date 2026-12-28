import Card from "@/components/admin/pedidos-natura/Card"
import PaymentForm from "@/components/admin/pedidos-natura/PaymentForm"
import BackLink from "@/components/common/BackLink"
import { prisma } from "@/src/lib/prisma"
import { formatCurrency } from "@/src/utils/formatCurrency"
import { notFound } from "next/navigation"

export default async function page(
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params

    const orderId = Number(id)

    if (!Number.isSafeInteger(orderId) || orderId < 1) {
        notFound()
    }

    const order = await prisma.naturaOrder.findUnique({
        where: {
            id: orderId
        },
        include: {
            items: {
                include: {
                    product: true
                }
            },
            payments: {
                orderBy: {
                    paymentDate: "desc"
                }
            }
        },
    })

    if (!order) {
        notFound()
    }

    const totalPaid = order.payments.reduce((acc, payment) => {
        return acc + payment.amount
    }, 0)

    const outstandingBalance = order.totalInvoiced - totalPaid

    const paymentPercentage = order.totalInvoiced > 0
        ? (totalPaid / order.totalInvoiced) * 100
        : 0

    const cellStyles = "text-center border-r border-gray-300 px-4 py-3"

    const translateMethod = (method: string) => {
        return method === "TRANSFER" ? "Transferencia"
            : method === "CASH" ? "Efectivo"
            : method === "CREDIT_CARD" ? "Tarjeta de Credito"
            : method === "DEBIT_CARD" ? "Tarjeta de Debito" : "Otro"
    }

    return (
        <section className="px-6 py-24 max-w-7xl mx-auto">
            <BackLink
                href="/admin/pedidos-natura"
            >
                Volver a pedidos Natura
            </BackLink>

            <div className="mt-8 flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-medium">
                    Pedido #{order.orderNumber}
                </h1>

                <span
                    className={`text-sm px-3 py-1 rounded-full ${order.receiptStatus === "RECEIVED"
                        ? "bg-emerald-500/20 text-emerald-700"
                        : order.receiptStatus === "PENDING"
                            ? "bg-amber-500/20 text-amber-700"
                            : "bg-red-500/20 text-red-700"
                        }`}
                >
                    {order.receiptStatus === "RECEIVED"
                        ? "Recibido"
                        : order.receiptStatus === "PENDING"
                            ? "Pendiente"
                            : "Cancelado"}
                </span>
            </div>

            <p className="mt-2 text-essenza-text/70">
                Fecha: {order.orderDate.toLocaleDateString("es-AR")}
            </p>

            <article className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <Card>
                    <p className="text-essenza-text/80">
                        Total facturado
                    </p>
                    <h2 className="text-2xl font-medium">
                        {formatCurrency(order.totalInvoiced)}
                    </h2>
                </Card>

                <Card>
                    <p className="text-essenza-text/80">
                        Total abonado
                    </p>
                    <h2 className="text-2xl font-medium">
                        {formatCurrency(totalPaid)}
                    </h2>
                </Card>

                <Card>
                    <p className="text-essenza-text/80">
                        Saldo pendiente
                    </p>
                    <h2 className="text-2xl font-medium">
                        {formatCurrency(outstandingBalance)}
                    </h2>
                </Card>
            </article>

            <div className="mt-8">
                <div className="flex justify-between items-center mb-2">
                    <p className="font-medium">
                        Progreso de pagos
                    </p>

                    <p className="text-sm text-essenza-text/70">
                        {Math.min(paymentPercentage, 100).toFixed(1)}%
                    </p>
                </div>

                <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{
                            width: `${Math.min(paymentPercentage, 100).toFixed(1)}%`
                        }}
                    />
                </div>
            </div>

            <div className="mt-8">
                <PaymentForm
                    orderId={order.id}
                    outstandingBalance={outstandingBalance}
                    receiptStatus={order.receiptStatus}
                />
            </div>

            <p className="mt-6">
                Pagos registrados: {order.payments.length}
            </p>

            <section className="mt-10">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h2 className="text-2xl font-semibold">
                        Artículos del pedido
                    </h2>

                    <span className="text-sm text-essenza-text/70">
                        {order.items.length} {order.items.length === 1 ? "producto" : "productos"}
                    </span>
                </div>

                {order.items.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {order.items.map(item => (
                            <article
                                key={item.id}
                                className="bg-white border border-essenza-text/10 rounded-2xl p-5 shadow-sm"
                            >
                                <div className="flex flex-col gap-1">
                                    <h3 className="text-lg font-semibold">
                                        {item.product.name}
                                    </h3>

                                    <p className="text-sm text-essenza-text/60">
                                        Código Natura: {item.product.naturaCode ?? "Sin código"}
                                    </p>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-essenza-text/60">
                                            Cantidad
                                        </p>
                                        <p className="font-semibold">
                                            {item.quantity}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-essenza-text/60">
                                            Costo unitario
                                        </p>
                                        <p className="font-semibold">
                                            {formatCurrency(item.unitCost)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 pt-4 border-t border-essenza-text/10 flex justify-between items-center gap-3">
                                    <p className="text-sm text-essenza-text/70">
                                        Subtotal
                                    </p>

                                    <p className="text-lg font-semibold">
                                        {formatCurrency(item.unitCost * item.quantity)}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-essenza-text/70">
                        No hay artículos para mostrar.
                    </p>
                )}
            </section>

            <section className="mt-12">
                <div className="hidden md:flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h2 className="text-2xl font-semibold">
                        Historial de pagos
                    </h2>

                    <span className="text-sm text-essenza-text/70">
                        {order.payments.length} {order.payments.length === 1 ? "pago registrado" : "pagos registrados"}
                    </span>
                </div>

                {order.payments.length > 0 ? (
                    <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-200">
                        <table className="bg-white rounded-2xl w-full table-fixed border-collapse">
                            <thead className="border-b border-gray-300 bg-gray-50">
                                <tr>
                                    <th className={cellStyles}>Fecha</th>
                                    <th className={cellStyles}>Método de pago</th>
                                    <th className={cellStyles}>Importe</th>
                                    <th className={cellStyles}>Cuotas</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {order.payments.map(payment => (
                                    <tr key={payment.id}>
                                        <td className={cellStyles}>{payment.paymentDate.toLocaleDateString("es-AR")}</td>
                                        <td className={cellStyles}>{translateMethod(payment.method)}</td>
                                        <td className={cellStyles}>{formatCurrency(payment.amount)}</td>
                                        <td className={cellStyles}>{payment.installments}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="border-t border-gray-300 bg-gray-50">
                                <tr>
                                    <th scope="row" colSpan={2} className="text-center px-4 py-3">
                                        Total abonado
                                    </th>
                                    <td className="text-center px-4 py-3 font-semibold">
                                        {formatCurrency(totalPaid)}
                                    </td>
                                    <td className="text-center px-4 py-3">-</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                ) : (
                    <div className="bg-white border border-essenza-text/10 rounded-2xl p-6">
                        <p className="text-sm text-essenza-text/70">
                            Todavía no hay pagos registrados para este pedido.
                        </p>
                    </div>
                )}

                <div className="md:hidden">

                    <div className="flex md:hidden flex-wrap items-center justify-between gap-3 mb-2">
                        <h2 className="text-lg font-semibold">
                            Historial de pagos
                        </h2>

                        <span className="text-sm font-medium text-essenza-text/70 bg-gray-400/50 px-2 py-1 rounded-2xl">
                            {order.payments.length} {order.payments.length === 1 ? "pago" : "pagos"}
                        </span>
                    </div>

                    {order.payments.map(payment => (
                        <article
                            key={payment.id}
                            className="bg-white p-4 rounded-2xl mb-3"
                        >
                            <div>
                                <p className="text-sm text-essenza-text/60">{payment.paymentDate.toLocaleDateString("es-AR")}</p>
                                <div className="flex justify-between font-medium">
                                    <p className="text-essenza-text/90">{translateMethod(payment.method)}</p>
                                    <p className="text-lg font-semibold">{formatCurrency(payment.amount)}</p>
                                </div>

                                <div className="flex justify-between font-medium">
                                    <p>Cuotas</p>
                                    <p className="font-semibold">{payment.installments}</p>
                                </div>

                            </div>
                        </article>
                    ))}

                    <div className="mt-4 flex flex-col gap-1 border-t border-gray-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm font-medium text-gray-500 sm:text-base sm:text-gray-700">
                            Total abonado
                        </p>

                        <p className="text-xl font-bold text-essenza-primary sm:text-lg">
                            {formatCurrency(totalPaid)}
                        </p>
                    </div>

                </div>
            </section>
        </section>
    )
}

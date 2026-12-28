import type { RecentOrders } from '@/src/types/natura-orders';
import { formatCurrency } from '@/src/utils/formatCurrency';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

type RecentOrdersProps = {
    recentOrders: RecentOrders[]
}

const translateStatus = [
    { name: "PENDING", value: "Pendiente de recibir", bg: "bg-amber-500/20", txtColor: "text-amber-600" },
    { name: "RECEIVED", value: "Recibido", bg: "bg-emerald-500/20", txtColor: "text-emerald-700" },
    { name: "CANCELLED", value: "Cancelado", bg: "bg-red-500/20", txtColor: "text-red-600" }
]

export default function RecentOrders({ recentOrders }: RecentOrdersProps) {
    return (
        <article className="bg-white px-4 py-6 rounded-2xl">
            <h2 className="text-lg text-essenza-text/90 font-semibold">Pedidos Natura</h2>

            {recentOrders.length > 0 ? (
                recentOrders.map(order => {
                    const status = translateStatus.find(
                        status => status.name === order.receiptStatus
                    )

                    const totalPaid = order.payments.reduce((acc, payment) => {
                        return acc + payment.amount
                    }, 0)

                    const outstandingBalance = order.totalInvoiced - totalPaid

                    const paymentStatus = outstandingBalance <= 0
                        ? "Pagado"
                        : "Pago pendiente"

                    return (
                        <Link
                            href={`/admin/pedidos-natura/${order.id}`}
                            key={order.id}
                            className="
                                group flex flex-col gap-2 my-2 p-3
                                rounded-xl border border-gray-200
                                transition-all duration-200
                                hover:border-essenza-primary/40
                                hover:opacity-80
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-essenza-primary
                            "
                        >
                            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
                                <h3 className="font-medium">
                                    Pedido #{order.orderNumber}
                                </h3>

                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`
                                            w-fit rounded-full px-2.5 py-1
                                            text-xs sm:text-sm font-medium
                                            ${status?.bg}
                                            ${status?.txtColor}
                                        `}
                                    >
                                        {status?.value}
                                    </span>

                                    <span
                                        className={`
                                            w-fit rounded-full px-2.5 py-1
                                            text-xs sm:text-sm font-medium
                                            ${paymentStatus === "Pagado"
                                                ? "bg-emerald-500/20 text-emerald-700"
                                                : "bg-amber-500/20 text-amber-600"
                                            }
                                        `}
                                    >
                                        {paymentStatus}
                                    </span>
                                </div>

                            </div>

                            <div className="flex justify-between items-center gap-2">
                                <div>
                                    <p className="text-sm text-essenza-text/60">
                                        {order.orderDate.toLocaleDateString("es-AR")}
                                    </p>

                                    <p className="font-medium text-xl">
                                        {formatCurrency(order.totalInvoiced)}
                                    </p>
                                </div>

                                <span className="
                                    flex items-center gap-1
                                    text-sm font-medium text-essenza-primary
                                    transition-transform duration-200
                                    group-hover:translate-x-1
                                    group-hover:text-essenza-primary
                                ">
                                    Ver detalle
                                    <ArrowRight size={16} aria-hidden="true" />
                                </span>
                            </div>
                        </Link>
                    )
                })
            ) : (
                <div className="py-8 text-center">
                    <p className="font-medium text-essenza-text">
                        Todavía no hay pedidos Natura
                    </p>
                    <p className="mt-2 text-sm text-essenza-text/60">
                        Cuando registres tu primer pedido, aparecerá en esta sección.
                    </p>
                </div>
            )}
        </article>
    )
}

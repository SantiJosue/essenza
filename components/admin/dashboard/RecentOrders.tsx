import { recentOrders } from '@/src/types/natura-orders';
import { formatCurrency } from '@/src/utils/formatCurrency';

type RecentOrdersProps = {
    recentOrders: recentOrders[]
}

const translateStatus = [
    { name: "PENDING", value: "Pendiente", bg: "bg-amber-500/20", txtColor: "text-amber-600" },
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

                    return (
                        <div
                            key={order.id}
                            className="flex flex-col my-2 pt-2 border-t border-gray-200"
                        >
                            <div className='flex justify-between'>
                                <h3 className="font-medium">Pedido #{order.orderNumber}</h3>
                                <p
                                    className={`
                                        font-medium w-fit py-1 px-2 rounded-2xl
                                        ${status?.bg}
                                        ${status?.txtColor}
                                    `}
                                    // style={{ backgroundColor: status?.fill }}
                                >
                                    {status?.value}
                                </p>
                            </div>
                            <p className='text-sm text-essenza-text/90'>{order.orderDate.toLocaleDateString("es-AR")}</p>
                            <h2 className="font-medium text-xl">{formatCurrency(order.totalInvoiced)}</h2>
                        </div>
                    )
                })
            ) : (
                <p>No hay actividad reciente disponbile...</p>
            )}
        </article>
    )
}

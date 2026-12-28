"use client"

import { formatCurrency } from "@/src/utils/formatCurrency"
import {
    PieChart,
    Pie,
    ResponsiveContainer
} from "recharts"

type PaymentsChartProps = {
    totalPaid: number
    outstandingBalance: number
}

export default function PaymentsChart({
    totalPaid,
    outstandingBalance
}: PaymentsChartProps) {

    const data = [
        { name: "Abonado", value: totalPaid, fill: "#566b4f" },
        { name: "Pendiente", value: outstandingBalance, fill: "#CBD5E1" }
    ]

    const total = totalPaid + outstandingBalance

    const hasOrders = total > 0

    const paidPercentage = total > 0
        ? (totalPaid / total) * 100
        : 0

    return (
        <article className="rounded-2xl bg-white p-6">
            <h3 className="mb-6 text-lg font-medium">
                Estado de los pagos
            </h3>

            {hasOrders ? (
                <>
                    <div className="relative h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius="65%"
                                    outerRadius="85%"
                                    paddingAngle={3}
                                />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-3xl font-semibold">
                                {paidPercentage.toFixed(0)}%
                            </span>
                            <span className="text-sm text-essenza-text/60">
                                Abonado
                            </span>
                        </div>
                    </div>

                    <div className="w-full flex flex-col items-center justify-center">
                        <p className="text-sm text-essenza-text/60">
                            Total abonado
                        </p>
                        <h2 className="text-3xl font-medium">
                            {formatCurrency(totalPaid)}
                        </h2>
                    </div>
                </>
            ) : (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                    <p className="font-medium text-essenza-text">
                        Todavía no hay pedidos registrados
                    </p>
                    <p className="mt-2 max-w-xs text-sm text-essenza-text/60">
                        Cuando registres tu primer pedido Natura, acá vas a poder consultar el estado de los pagos.
                    </p>
                </div>
            )}

            <div className="w-full flex flex-col items-center justify-center">
                <p className="text-sm text-essenza-text/60">Total abonado</p>
                <h2 className="text-3xl font-medium">{formatCurrency(totalPaid)}</h2>
            </div>


            <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <div
                            aria-hidden="true"
                            className="size-2 rounded-full bg-essenza-primary"
                        />
                        <p className="text-sm text-essenza-text/60">
                            Total abonado
                        </p>
                    </div>
                    <p className="font-semibold">
                        {formatCurrency(totalPaid)}
                    </p>
                </div>

                <div>
                    <div className="flex items-center gap-2">
                        <div
                            aria-hidden="true"
                            className="size-2 rounded-full bg-[#CBD5E1]"
                        />
                        <p className="text-sm text-essenza-text/60">
                            Saldo pendiente
                        </p>
                    </div>
                    <p className="font-semibold">
                        {formatCurrency(outstandingBalance)}
                    </p>
                </div>
            </div>

        </article>
    )
}
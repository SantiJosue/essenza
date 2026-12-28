"use client";

import { formatCurrency } from "@/src/utils/formatCurrency";
import { Pie, PieChart, ResponsiveContainer } from "recharts";

type ProfitChartProps = {
  totalSalesInvoiced: number
  totalCost: number
  grossProfit: number
  profitPercentage: number
}

export default function ProfitChart({ totalSalesInvoiced, totalCost, grossProfit, profitPercentage }: ProfitChartProps) {
  const data = [
    { name: "Ganancia", value: grossProfit, fill: "#566b4f" },
    { name: "Costos", value: totalCost, fill: "#CBD5E1" },
  ]

  const hasSales = totalSalesInvoiced > 0

  return (
    <article className="rounded-2xl bg-white p-6">

      <h3 className="mb-6 text-lg font-medium">Rentabilidad de las ventas</h3>

      {hasSales ? (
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
                {profitPercentage.toFixed(0)}%
              </span>
              <span className="text-sm text-essenza-text/60">
                Margen Bruto
              </span>
            </div>
          </div>

          <div className="w-full flex flex-col items-center justify-center">
            <p className="text-sm text-essenza-text/60">Ganancia bruta</p>
            <h2 className="text-3xl font-medium">
              {formatCurrency(grossProfit)}
            </h2>
          </div>
        </>
      ) : (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <p className="font-medium text-essenza-text">
            Todavía no hay ventas registradas
          </p>
          <p className="mt-2 max-w-xs text-sm text-essenza-text/60">
            Cuando registres tu primera venta, acá vas a poder consultar la rentabilidad.
          </p>
        </div>
      )}

      <div className="w-full flex flex-col items-center justify-center">
        <p className="text-sm text-essenza-text/60">Ganancia bruta</p>
        <h2 className="text-3xl font-medium">{formatCurrency(grossProfit)}</h2>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4">

        <div>
          <div className="flex items-center gap-2">
            <div
              aria-hidden="true"
              className="size-2 rounded-full bg-essenza-primary"
            />
            <p className="text-sm text-essenza-text/60">
              Facturación
            </p>
          </div>
          <p className="font-semibold">
            {formatCurrency(totalSalesInvoiced)}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <div
              aria-hidden="true"
              className="size-2 rounded-full bg-[#CBD5E1]"
            />
            <p className="text-sm text-essenza-text/60">
              Costo total
            </p>
          </div>
          <p className="font-semibold">
            {formatCurrency(totalCost)}
          </p>
        </div>

      </div>

    </article>
  )
}

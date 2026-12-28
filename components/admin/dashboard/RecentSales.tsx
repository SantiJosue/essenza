import type { RecentSales } from "@/src/types/sale";
import { formatCurrency } from "@/src/utils/formatCurrency";

type RecentSalesProps = {
    recentSales: RecentSales[]
}

export default function RecentSales({recentSales}: RecentSalesProps) {
    return (
        <article className="bg-white px-4 py-6 rounded-2xl">
            <h2 className="text-lg text-essenza-text/90 font-semibold">Últimas ventas</h2>

            {recentSales.length > 0 ? (
                recentSales.map(sale => (
                    <div 
                        key={sale.id} 
                        className="flex flex-col my-2 pt-2 border-t border-gray-200"
                    >
                        <h3 className="font-medium mb-2">Venta #{sale.id}</h3>
                        <p className="text-sm text-essenza-text/60">{sale.createdAt.toLocaleDateString("es-AR")}</p>
                        <h2 className="font-medium text-xl">{formatCurrency(sale.total)}</h2>
                    </div>
                ))
            ) : (
                <div className="py-8 text-center">
                    <p className="font-medium text-essenza-text">
                        Todavía no hay ventas registradas
                    </p>
                    <p className="mt-2 text-sm text-essenza-text/60">
                        Cuando registres tu primera venta, aparecerá en esta sección.
                    </p>
                </div>
            )}  
        </article>
  )
}

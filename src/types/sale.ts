import { Prisma } from "../generated/prisma/client"

export type RecentSales = Prisma.SaleGetPayload<{
    include: { 
        items: true 
    }
}>
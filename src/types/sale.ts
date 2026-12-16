import { Prisma } from "../generated/prisma/client"

export type recentSales = Prisma.SaleGetPayload<{
    include: { 
        items: true 
    }
}>
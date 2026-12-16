import { Prisma } from "../generated/prisma/client"

export type recentOrders = Prisma.NaturaOrderGetPayload<{
    include: {
        items: true,
        payments: true
    }
}>
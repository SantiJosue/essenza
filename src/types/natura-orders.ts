import { Prisma } from "../generated/prisma/client"

export type RecentOrders = Prisma.NaturaOrderGetPayload<{
    include: {
        items: true,
        payments: true
    }
}>
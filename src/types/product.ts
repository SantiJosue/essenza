import { Prisma } from "../generated/prisma/client";

export type Product = Prisma.ProductGetPayload<{
  include: {
    category: true
  }
}>
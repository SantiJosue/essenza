import { Prisma } from "../generated/prisma/client";

export type Product = Prisma.ProductGetPayload<{
  include: {
    category: true
  }
}>

export type PublicProduct = Omit<
    Product,
    "slug" | "price" | "image" | "category"
> & {
    slug: string
    price: number
    image: string
    category: NonNullable<Product["category"]>
}

export function isPublicProduct(product: Product): product is PublicProduct {
    return (
        product.slug !== null &&
        product.price !== null &&
        product.image !== null &&
        product.category !== null
    )
}
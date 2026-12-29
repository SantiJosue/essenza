import SaleForm from "@/components/admin/sales/SaleForm";
import { prisma } from "@/src/lib/prisma";

async function getProducts() {
    return prisma.product.findMany({
        where: {
            isActive: true,
            isComplete: true,
            price: {
                not: null
            },
            categoryId: {
                not: null
            },
            stock: {
                gt: 0
            },
        },
        orderBy: {
            name: "asc"
        },
        include: {
            category: true
        }
    })
}

export default async function page() {
  const products = await getProducts()
  console.log(
    "IMÁGENES:",
    products.map(product => ({
        name: product.name,
        image: product.image
    }))
)

  return (
    <>
        <SaleForm products={products} />
    </>
  )
}

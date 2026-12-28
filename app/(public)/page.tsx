import FeaturdProducts from '@/components/home/FeaturdProducts'
import Categories from '@/components/home/Categories'
import Hero from '@/components/home/Hero'
import WhyEssenza from '@/components/home/WhyEssenza'
import ContactCTA from '@/components/home/ContactCTA'
import { prisma } from '@/src/lib/prisma'
import { isPublicProduct } from '@/src/types/product'

async function getProducts() {
  const products = await prisma.product.findMany({
    where: {
        isActive: true,
        isComplete: true,
        isFeatured: true,
        price: { not: null },
        slug: { not: null },
        image: { not: null },
        categoryId: { not: null }
    },
    include: {
        category: true
    }
  })

  return products.filter(isPublicProduct)
}

async function getCategories() {
  return prisma.category.findMany({
    orderBy: {
      id: 'asc'
    }
  })
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()])

  return (
    <main>
      <Hero />
      <Categories categories={categories} />
      <FeaturdProducts products={products} />
      <WhyEssenza />
      <ContactCTA />
    </main>
  )
}

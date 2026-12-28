import "dotenv/config"
import { prisma } from "../src/lib/prisma"

async function resetTestData() {

    try {

        // Evita ejecutar el borrado accidentalmente.
        if (process.argv[2] !== "--confirm-reset") {
            throw new Error(
                "Falta la confirmación. Ejecutá el script con --confirm-reset."
            )
        }

        await prisma.$transaction(async (tx) => {
            // Ventas
            await tx.saleItem.deleteMany()
            await tx.sale.deleteMany()

            // Pedidos Natura
            await tx.naturaOrderItem.deleteMany()
            await tx.naturaPayment.deleteMany()
            await tx.naturaOrder.deleteMany()

            // Reiniciar stock sin eliminar los productos
            await tx.product.updateMany({
                data: {
                    stock: 0
                }
            })
        })

        console.log("Datos de prueba eliminados correctamente.")
        console.log("El stock de todos los productos se reinició a 0.")
        console.log("Los productos, categorías y usuarios se conservaron.")
    } catch (error) {
        console.error("Error al limpiar los datos:", error)
        throw error
    } finally {
        await prisma.$disconnect()
    }
}

resetTestData()
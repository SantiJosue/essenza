
import { authOptions } from "@/src/lib/auth-options"
import { cloudinary } from "@/src/lib/cloudinary"
import { prisma } from "@/src/lib/prisma"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions)

        if (!session) {
            return NextResponse.json(
                { error: "No autorizado." },
                { status: 401 }
            )
        }

        const body = await request.json()

        if (
            body === null ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) {
            return NextResponse.json(
                { error: "El cuerpo de la petición no es válido." },
                { status: 400 }
            )
        }

        const { public_id } = body

        if (
            typeof public_id !== "string" ||
            public_id.trim() === ""
        ) {
            return NextResponse.json(
                { error: "El id de la imagen es obligatorio." },
                { status: 400 }
            )
        }

        const publicId = public_id.trim()

        if (!/^essenza\/products\/[a-zA-Z0-9_-]+$/.test(publicId)) {
            return NextResponse.json(
                { error: "No se puede borrar imágenes de otra carpeta." },
                { status: 400 }
            )
        }

        const existingProduct = await prisma.product.findFirst({
            where: {
                imagePublicId: publicId
            }
        })

        if(existingProduct) {
            return  NextResponse.json(
                { error: "No se puede eliminar una imagen que está siendo utilizada por un producto." },
                { status: 409 }
            )
        }

        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "image"
        })

        if(result.result !== "ok" && result.result !== "not found") {
            return NextResponse.json(
                { message: "No se pudo eliminar la imagen desde cloudinary." },
                { status: 500 }
            )
        }

        return NextResponse.json(
            { message: "Imagen eliminada correctamente." },
            { status: 200 }
        )

    } catch (error: unknown) {
        console.log(error)

        if (error instanceof SyntaxError) {
            return NextResponse.json(
                { error: "El formato enviado en el body no es válido." },
                { status: 400 }
            )
        }

        return NextResponse.json(
            { error: "Hubo un error al intentar eliminar la imagen." },
            { status: 500 }
        )
    }
}

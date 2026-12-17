import { authOptions } from "@/src/lib/auth-options"
import { cloudinary } from "@/src/lib/cloudinary"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"

export async function POST() {
    try {
        
        const session = await getServerSession(authOptions)

        if(!session) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const timestamp = Math.round(Date.now() / 1000)

        const paramsToSign = {
            timestamp,
            folder: "essenza/products"
        }

        const signature = cloudinary.utils.api_sign_request(
            paramsToSign,
            process.env.CLOUDINARY_API_SECRET!
        )

        return NextResponse.json({
            signature,
            timestamp,
            folder: paramsToSign.folder,
            apiKey: process.env.CLOUDINARY_API_KEY,
            cloudName: process.env.CLOUDINARY_CLOUD_NAME
        })

    } catch (error) {
        console.log(error)

        return NextResponse.json(
            { error: "Error al generar la firma" },
            { status: 500 }
        )
    }
}
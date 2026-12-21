type CleanupCloudinaryResponse = {
    message?: string
    error?: string
}

export async function cleanupCloudinary(publicId: string) {
    try {
        const response = await fetch("/api/cloudinary/cleanup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                public_id: publicId
            })
        })

        const data: CleanupCloudinaryResponse = await response.json()

        if (!response.ok) {
            console.error("No se pudo limpiar la imagen:", data.error)
            return false
        }

        return true

    } catch (error) {
        console.error("Error al intentar limpiar la imagen:", error)
        return false
    }
}

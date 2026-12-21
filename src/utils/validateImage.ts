export const validateImage = (file: File): string | null => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"]

    if (!allowedTypes.includes(file.type)) {
        return "El formato de imagen no es válido."
    }

    if (file.size > 5 * 1024 * 1024) {
        return "La imagen no puede superar los 5 MB."
    }

    return null
}
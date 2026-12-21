"use client"

import Notification from "@/components/common/Notification"
import { Category } from "@/src/generated/prisma/client"
import { Product } from "@/src/types/product"
import { cleanupCloudinary } from "@/src/utils/cleanupCloudinary"
import { validateImage } from "@/src/utils/validateImage"
import { PlusIcon, ShoppingCart, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

type ProductManagerProps = {
    selectedProduct: Product | null
    setSelectedProduct: React.Dispatch<React.SetStateAction<Product | null>>
    categories: Category[]
}

type UploadedImage = {
    secure_url: string
    public_id: string
}

type CloudinarySignature = {
    signature: string
    timestamp: number
    folder: string
    apiKey: string
    cloudName: string
}

export default function ProductManager({ selectedProduct, setSelectedProduct, categories }: ProductManagerProps) {
    const router = useRouter()
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [showMessage, setShowMessage] = useState(false)
    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState<"success" | "error">("success")
    const [isClosing, setIsClosing] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const uploadImage = async (file: File): Promise<UploadedImage> => {

        // 1. Solicitamos la firma a nuestro servidor
        const signatureResponse = await fetch("/api/cloudinary/signature", {
            method: "POST"
        })

        const signatureData: CloudinarySignature = await signatureResponse.json()

        if (!signatureResponse.ok) {
            throw new Error("No se pudo generar la firma de Cloudinary")
        }

        // 2. Preparamos los datos que enviaremos a Cloudinary
        const cloudinaryFormData = new FormData()

        cloudinaryFormData.append("file", file)
        cloudinaryFormData.append("api_key", signatureData.apiKey)
        cloudinaryFormData.append("timestamp", String(signatureData.timestamp))
        cloudinaryFormData.append("signature", signatureData.signature)
        cloudinaryFormData.append("folder", signatureData.folder)

        // 3. Subimos la imagen directamente a Cloudinary
        const uploadResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
            {
                method: "POST",
                body: cloudinaryFormData
            }
        )

        const uploadedData = await uploadResponse.json()

        if (!uploadResponse.ok) {
            throw new Error(
                uploadedData.error?.message ?? "Error al subir la imagen"
            )
        }

        // 4. Devolvemos los datos que necesitamos
        return {
            secure_url: uploadedData.secure_url,
            public_id: uploadedData.public_id
        }
    }

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (isSubmitting) return

        setIsSubmitting(true)

        let uploadedImage: UploadedImage | null = null

        try {
            const formData = new FormData(e.currentTarget)

            const name = formData.get('name')
            const description = formData.get('description')
            const price = formData.get('price')
            const stock = formData.get('stock')
            const costPrice = formData.get('costPrice')
            const naturaCode = formData.get('naturaCode')
            const categoryId = formData.get('categoryId')
            const isActive = formData.get("isActive") === "on"
            const isFeatured = formData.get("isFeatured") === "on"

            if (typeof name !== 'string' || name.trim() === '') {
                setMessage("Ingresá un nombre válido.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            if (typeof description !== 'string' || description.trim() === '') {
                setMessage("Ingresá una descripción válida.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            if (description.length > 500) {
                setMessage("La descripción no puede contener más de 500 caracteres.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            if (typeof price !== "string" || price.trim() === "") {
                setMessage("Ingresá un precio válido.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            const priceValue = Number(price)

            if (!Number.isSafeInteger(priceValue) || priceValue < 1) {
                setMessage("El precio debe ser mayor a 0.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            if (typeof stock !== "string" || stock.trim() === "") {
                setMessage("Ingresá una cantidad de stock válida.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            const stockValue = Number(stock)

            if (!Number.isSafeInteger(stockValue) || stockValue < 0) {
                setMessage("El stock debe ser un número entero mayor o igual a 0.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            if (typeof costPrice !== "string" || costPrice.trim() === "") {
                setMessage("Ingresá un costo válido.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            const costPriceValue = Number(costPrice)

            if (!Number.isSafeInteger(costPriceValue) || costPriceValue < 0) {
                setMessage("El costo debe ser un número entero mayor o igual a 0.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            if (typeof naturaCode !== "string" || naturaCode.trim() === "") {
                setMessage("Ingresá un código válido.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            if (typeof categoryId !== "string" || categoryId.trim() === "") {
                setMessage("Ingresá una categoria.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            const categoryIdValue = Number(categoryId)

            if (!Number.isSafeInteger(categoryIdValue) || categoryIdValue < 1 || !categories.some(category => category.id === categoryIdValue)) {
                setMessage("Ingresá una categoria válida.")
                setMessageType("error")
                setShowMessage(true)
                setIsClosing(false)
                return
            }

            const nameValue = name.trim()
            const descriptionValue = description.trim()
            const naturaCodeValue = naturaCode.trim()

            if (selectedProduct) {
                const hasChanges =
                    nameValue !== selectedProduct.name ||
                    descriptionValue !== (selectedProduct.description ?? "") ||
                    priceValue !== selectedProduct.price ||
                    stockValue !== selectedProduct.stock ||
                    costPriceValue !== selectedProduct.costPrice ||
                    naturaCodeValue !== (selectedProduct.naturaCode ?? "") ||
                    categoryIdValue !== selectedProduct.categoryId ||
                    isActive !== selectedProduct.isActive ||
                    isFeatured !== selectedProduct.isFeatured ||
                    Boolean(selectedFile)

                if (!hasChanges) {
                    setMessage("No realizaste ningún cambio en el producto.")
                    setMessageType("error")
                    setShowMessage(true)
                    setIsClosing(false)
                    return
                }

                if (!selectedFile && !selectedProduct?.image) {
                    setMessage("Seleccioná una imagen.")
                    setMessageType("error")
                    setShowMessage(true)
                    setIsClosing(false)
                    return
                }

                const dataValue: {
                    name?: string;
                    description?: string;
                    price?: number;
                    stock?: number;
                    costPrice?: number;
                    naturaCode?: string;
                    isActive?: boolean;
                    isFeatured?: boolean;
                    image?: string;
                    imagePublicId?: string;
                    categoryId?: number;
                } = {};

                if (nameValue !== selectedProduct.name.trim()) {
                    dataValue.name = nameValue
                }

                if (descriptionValue !== (selectedProduct.description ?? "").trim()) {
                    dataValue.description = descriptionValue;
                }

                if (priceValue !== selectedProduct.price) {
                    dataValue.price = priceValue
                }

                if (stockValue !== selectedProduct.stock) {
                    dataValue.stock = stockValue
                }

                if (costPriceValue !== selectedProduct.costPrice) {
                    dataValue.costPrice = costPriceValue
                }

                if (naturaCodeValue !== (selectedProduct.naturaCode ?? "")) {
                    dataValue.naturaCode = naturaCodeValue
                }

                if (isActive !== selectedProduct.isActive) {
                    dataValue.isActive = isActive
                }

                if (isFeatured !== selectedProduct.isFeatured) {
                    dataValue.isFeatured = isFeatured
                }

                if (categoryIdValue !== selectedProduct.categoryId) {
                    dataValue.categoryId = categoryIdValue
                }

                if (selectedFile) {
                    const imageError = validateImage(selectedFile)

                    if (imageError) {
                        setMessage(imageError)
                        setMessageType("error")
                        setShowMessage(true)
                        setIsClosing(false)
                        return
                    }
                }

                if (selectedFile) {
                    try {
                        uploadedImage = await uploadImage(selectedFile);

                        dataValue.image = uploadedImage.secure_url;
                        dataValue.imagePublicId = uploadedImage.public_id;

                    } catch (error) {
                        console.error(error);

                        setMessage("No se pudo subir la imagen.")
                        setMessageType("error")
                        setShowMessage(true)
                        setIsClosing(false)
                        return
                    }
                }

                const response = await fetch(`/api/products/${selectedProduct.id}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(dataValue),
                });

                const data = await response.json()

                if (!response.ok) {

                    if (uploadedImage !== null) {
                        await cleanupCloudinary(uploadedImage.public_id)
                    }

                    setMessage(data.error)
                    setMessageType("error")
                    setShowMessage(true)
                    setIsClosing(false)
                    return
                }

                setMessage(data.message)
                setMessageType("success")
                setShowMessage(true)
                setIsClosing(false)
                setIsFormOpen(false)
                setSelectedProduct(null)
                setSelectedFile(null)
                
                router.refresh()

            } else {

                if (!selectedFile) {
                    setMessage("Seleccioná una imagen.")
                    setMessageType("error")
                    setShowMessage(true)
                    setIsClosing(false)
                    return
                }

                if (selectedFile) {
                   const imageError = validateImage(selectedFile)

                    if (imageError) {
                        setMessage(imageError)
                        setMessageType("error")
                        setShowMessage(true)
                        setIsClosing(false)
                        return
                    }
                }
                
                let newImage: UploadedImage

                try {
                    newImage = await uploadImage(selectedFile)
                    uploadedImage = newImage
                } catch (error) {
                    console.error(error)

                    setMessage("No se pudo subir la imagen.")
                    setMessageType("error")
                    setShowMessage(true)
                    setIsClosing(false)
                    return
                }

                const response = await fetch("/api/products", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: nameValue,
                        description: descriptionValue,
                        price: priceValue,
                        stock: stockValue,
                        costPrice: costPriceValue,
                        naturaCode: naturaCodeValue,
                        categoryId: categoryIdValue,
                        isActive,
                        isFeatured,
                        image: newImage.secure_url,
                        imagePublicId: newImage.public_id
                    }),
                });

                const data = await response.json();

                if (!response.ok) {
                    if (uploadedImage !== null) {
                        await cleanupCloudinary(uploadedImage.public_id)
                    }

                    setMessage(data.error)
                    setMessageType("error")
                    setShowMessage(true)
                    setIsClosing(false)
                    return
                }

                setMessage(data.message)
                setMessageType("success")
                setShowMessage(true)
                setIsClosing(false)
                setIsFormOpen(false)
                setSelectedFile(null)

                router.refresh()
            }
        } catch (error) {
            console.log(error)

            if (uploadedImage !== null) {
                await cleanupCloudinary(uploadedImage.public_id)
            }

            setMessage("Ocurrió un error inesperado.")
            setMessageType("error")
            setShowMessage(true)
            setIsClosing(false)
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleCloseNotification = useCallback(() => setIsClosing(true), [])

    const handleExitNotification = useCallback(() => {
        setShowMessage(false)
        setIsClosing(false)
    }, [])

    const handleCloseForm = () => {
        if (isSubmitting) return

        setIsFormOpen(false)
        setSelectedProduct(null)
        setSelectedFile(null)
    }

    return (
        <section>
            {showMessage &&
                <Notification
                    message={message}
                    type={messageType}
                    isClosing={isClosing}
                    onClose={handleCloseNotification}
                    onExitComplete={handleExitNotification}
                />
            }

            <div className="mt-6 flex flex-col md:flex-row gap-2 items-center *:w-full md:*:w-auto *:justify-center">
                <button
                    type="button"
                    onClick={() => {
                        setSelectedFile(null)
                        setSelectedProduct(null)
                        setIsFormOpen(true)
                    }}
                    className="inline-flex gap-2 items-center justify-center rounded-xl bg-essenza-primary px-5 py-3 font-medium text-white cursor-pointer transition-opacity hover:opacity-90"
                >
                    Agregar producto
                    <PlusIcon size={16} />
                </button>
                <Link
                    target="_blank"
                    rel="noopener noreferrer"
                    href={"https://minegocio.natura-avon.com.ar/pedidos"}
                    className="inline-flex gap-2 items-center rounded-xl text-essenza-primary border border-essenza-primary bg-white/50 px-5 py-3 font-medium cursor-pointer transition-opacity hover:opacity-90"
                >
                    Ver mis pedidos
                    <ShoppingCart size={16} />
                </Link>
            </div>

            {(isFormOpen || selectedProduct) && (
                <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        handleCloseForm()
                    }
                }}>
                    <form
                        key={selectedProduct?.id ?? "new"}
                        onSubmit={handleSubmit}
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-essenza-primary/10 bg-essenza-background p-6 shadow-xl sm:p-8"
                    >
                        <div className="mb-7 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium uppercase tracking-wider text-essenza-primary">
                                    Administración
                                </p>

                                <h2 className="mt-2 font-display text-3xl text-essenza-text">
                                    {selectedProduct ? "Editar producto" : "Nuevo producto"}
                                </h2>

                                <p className="mt-2 text-sm leading-relaxed text-essenza-text/70">
                                    Completá los datos para agregar un producto
                                    al catálogo de Essenza.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleCloseForm()}
                                aria-label="Cerrar formulario"
                                className="rounded-full p-3 text-xl text-essenza-text/60 transition-colors cursor-pointer hover:bg-essenza-primary/10 hover:text-essenza-primary"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label
                                    htmlFor="name"
                                    className="mb-2 block text-sm font-medium text-essenza-text"
                                >
                                    Nombre del producto
                                </label>

                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    placeholder="Ej. Crema hidratante"
                                    defaultValue={selectedProduct?.name ?? ''}
                                    required
                                    className="w-full rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm outline-none transition focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="description"
                                    className="mb-2 block text-sm font-medium text-essenza-text"
                                >
                                    Descripción
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    placeholder="Describí brevemente el producto..."
                                    defaultValue={selectedProduct?.description ?? ''}
                                    rows={3}
                                    required
                                    className="w-full resize-y rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm outline-none transition focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="price"
                                        className="mb-2 block text-sm font-medium text-essenza-text"
                                    >
                                        Precio (ARS)
                                    </label>

                                    <input
                                        id="price"
                                        name="price"
                                        type="number"
                                        min="1"
                                        step="1"
                                        placeholder="15000"
                                        defaultValue={selectedProduct?.price ?? ""}
                                        required
                                        className="w-full rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm outline-none transition focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="stock"
                                        className="mb-2 block text-sm font-medium text-essenza-text"
                                    >
                                        Stock disponible
                                    </label>

                                    <input
                                        id="stock"
                                        name="stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        placeholder="0"
                                        defaultValue={selectedProduct?.stock ?? 1}
                                        required
                                        className="w-full rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm outline-none transition focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="costPrice"
                                        className="mb-2 block text-sm font-medium text-essenza-text"
                                    >
                                        Costo unitario (ARS)
                                    </label>

                                    <input
                                        id="costPrice"
                                        name="costPrice"
                                        type="number"
                                        min="0"
                                        step="1"
                                        placeholder="0"
                                        required
                                        defaultValue={selectedProduct?.costPrice ?? ""}
                                        className="w-full rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm outline-none transition focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="naturaCode"
                                        className="mb-2 block text-sm font-medium text-essenza-text"
                                    >
                                        Código de natura
                                    </label>

                                    <input
                                        id="naturaCode"
                                        name="naturaCode"
                                        type="text"
                                        min="0"
                                        step="1"
                                        placeholder="0"
                                        defaultValue={selectedProduct?.naturaCode ?? ""}
                                        required
                                        className="w-full rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm outline-none transition focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                                    />
                                </div>
                            </div>


                            <div>
                                <label
                                    htmlFor="categoryId"
                                    className="mb-2 block text-sm font-medium text-essenza-text"
                                >
                                    Categoría
                                </label>

                                <select
                                    id="categoryId"
                                    name="categoryId"
                                    defaultValue={selectedProduct?.categoryId ?? ""}
                                    required
                                    className="w-full rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm outline-none transition focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                                >
                                    <option value="" disabled>
                                        Seleccioná una categoría
                                    </option>

                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="flex items-center gap-3 rounded-xl border border-essenza-primary/15 bg-essenza-surface p-4">
                                    <input
                                        id="isActive"
                                        name="isActive"
                                        type="checkbox"
                                        defaultChecked={selectedProduct?.isActive ?? true}
                                        className="size-5 accent-essenza-primary"
                                    />

                                    <label
                                        htmlFor="isActive"
                                        className="cursor-pointer text-sm font-medium text-essenza-text"
                                    >
                                        Mostrar producto
                                    </label>
                                </div>

                                <div className="flex items-center gap-3 rounded-xl border border-essenza-primary/15 bg-essenza-surface p-4">
                                    <input
                                        id="isFeatured"
                                        name="isFeatured"
                                        type="checkbox"
                                        defaultChecked={selectedProduct?.isFeatured ?? false}
                                        className="size-5 accent-essenza-primary"
                                    />

                                    <label
                                        htmlFor="isFeatured"
                                        className="cursor-pointer text-sm font-medium text-essenza-text"
                                    >
                                        Mostrar en productos destacados
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="image"
                                    className="mb-2 block text-sm font-medium text-essenza-text"
                                >
                                    Imagen del producto
                                </label>

                                {selectedProduct?.image && (
                                    <figure className="relative mb-2 aspect-square w-full overflow-hidden rounded-2xl bg-essenza-primary/10">
                                        <Image
                                            alt={selectedProduct.name}
                                            src={selectedProduct.image}
                                            fill
                                            className="object-cover"
                                        />
                                    </figure>
                                )}

                                <input
                                    id="image"
                                    name="image"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] ?? null
                                        setSelectedFile(file)
                                    }}
                                    className="w-full rounded-xl border border-essenza-primary/20 bg-essenza-surface px-4 py-3 text-sm cursor-pointer"
                                />

                                <p className="mt-2 text-xs text-essenza-text/60">
                                    Seleccioná una imagen JPG, PNG o WEBP.
                                </p>
                            </div>

                        </div>

                        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end *:hover:cursor-pointer">
                            <button
                                type="button"
                                onClick={() => handleCloseForm()}
                                className="rounded-xl border border-essenza-primary/20 px-5 py-3 text-sm font-medium text-essenza-text transition-colors hover:bg-essenza-primary/5"
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="rounded-xl bg-essenza-primary px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
                            >
                                {isSubmitting
                                    ? "Guardando..."
                                    : selectedProduct
                                        ? "Actualizar producto"
                                        : "Agregar producto"
                                }
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </section>
    )
}
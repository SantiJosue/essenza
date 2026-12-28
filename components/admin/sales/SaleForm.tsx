"use client"
import BackLink from "@/components/common/BackLink"
import Notification from "@/components/common/Notification"
import { Product } from "@/src/types/product"
import { formatCurrency } from "@/src/utils/formatCurrency"
import { CircleCheck, ClipboardList, MinusCircle, Package, PlusCircle, PlusIcon, Trash } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

type SaleFormProps = {
  products: Product[]
}

type SelectedProduct = {
  product: Product
  quantity: number
}

export default function SaleForm({ products }: SaleFormProps) {
  const router = useRouter()
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showMessage, setShowMessage] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<"success" | "error">("success")
  const [isClosing, setIsClosing] = useState(false)

  const handleSubmit = async () => {
    if (selectedProducts.length === 0 || isSubmitting) return

    try {
      setIsSubmitting(true)

      const items = selectedProducts.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      }))

      const response = await fetch("/api/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ items })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.error)
        setMessageType("error")
        setShowMessage(true)
        setIsClosing(false)
        return
      }

      setSelectedProducts([])
      setMessage(data.message)
      setMessageType("success")
      setShowMessage(true)
      setIsClosing(false)

      router.refresh()
    } catch (error) {
      console.error(error)
      setMessage("Hubo un problema al intentar registrar la venta")
      setMessageType("error")
      setShowMessage(true)
      setIsClosing(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const addProduct = (product: Product) => {
    setSelectedProducts(prev => {
      const existingProduct = prev.find(prev => prev.product.id === product.id)
      if (existingProduct === undefined) {
        return [
          ...prev,
          {
            product: product,
            quantity: 1
          }
        ]
      } else {
        return prev.map(item => item.product.id === product.id && item.quantity < item.product.stock ? { ...item, quantity: item.quantity + 1 } : item)
      }
    })
  }

  const total = selectedProducts.reduce((acc, item) => {
    return acc + (item.product.price ?? 0) * item.quantity
  }, 0)

  const increaseQuantity = (productId: Product['id']) => {
    setSelectedProducts(prev => {
      return prev.map(item => item.product.id === productId && item.quantity < item.product.stock ? { ...item, quantity: item.quantity + 1 } : item)
    })
  }

  const decreaseQuantity = (productId: Product['id']) => {
    setSelectedProducts(prev => {
      return prev.map(item => item.product.id === productId && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item)
    })
  }

  const removeSelectedProduct = (productId: Product["id"]) => {
    setSelectedProducts(prev => {
      return prev.filter(item => item.product.id !== productId)
    })
  }

  const handleCloseNotification = useCallback(() => setIsClosing(true), [])

  const handleExitNotification = useCallback(() => {
    setShowMessage(false)
    setIsClosing(false)
  }, [])

  return (
    <section className="mx-auto min-h-screen max-w-7xl px-4 py-24">
      {showMessage &&
        <Notification
          message={message}
          type={messageType}
          isClosing={isClosing}
          onClose={handleCloseNotification}
          onExitComplete={handleExitNotification}
        />
      }
      <BackLink href="/admin">
        Volver atrás
      </BackLink>

      <h2 className="mt-8 font-medium text-2xl">
        Agregar nueva venta
      </h2>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_350px]">

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {products.length > 0 ? (
            products.map(product => (

              <article
                key={product.id}
                className="
                      flex flex-col justify-between gap-3
                      rounded-2xl border border-gray-200
                      bg-white p-4
                      transition-all duration-200
                      hover:border-essenza-primary/40
                  "
              >
                <figure className="relative aspect-square w-full overflow-hidden rounded-xl bg-essenza-primary/10">
                  <Image
                    alt={product.name}
                    src={product.image ?? ""}
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-105"
                    sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                  />
                </figure>

                <div>
                  <h3 className="line-clamp-2 font-medium text-lg">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-sm text-essenza-text/60">
                    {product.category?.name}
                  </p>
                </div>

                <div className="flex items-center gap-2 w-fit rounded-lg bg-essenza-primary/10 px-3 py-1.5">
                  <Package size={16} className="text-essenza-primary" />
                  <p className="text-sm font-medium text-essenza-text">
                    Stock: {product.stock}
                  </p>
                </div>

                <p className="text-xl font-semibold text-essenza-text">
                  {formatCurrency(product.price ?? 0)}
                </p>

                <button
                  type="button"
                  aria-label={`Agregar ${product.name} al resumen`}
                  onClick={() => addProduct(product)}
                  disabled={isSubmitting}
                  className="
                          inline-flex w-full items-center justify-center gap-2
                          rounded-xl bg-essenza-primary px-6 py-2.5
                          font-medium text-white
                          transition-all hover:opacity-90
                          active:scale-[0.98]
                          disabled:cursor-not-allowed disabled:opacity-30
                          cursor-pointer
                      "
                >
                  Agregar
                  <PlusIcon size={16} />
                </button>
              </article>
            ))
          ) : (
            <section className="col-span-full flex min-h-64 flex-col items-center justify-center rounded-2xl bg-white px-6 py-12 text-center shadow">
              <h3 className="text-base font-medium text-essenza-text">
                No hay productos disponibles para vender
              </h3>

              <p className="mt-2 max-w-sm text-sm text-essenza-text/70">
                Los productos sin stock o inactivos no aparecen en esta sección.
              </p>
            </section>
          )}
        </div>


        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5">

          {/* Encabezado */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Resumen de venta
            </h2>

            <ClipboardList
              size={22}
              className="text-essenza-primary"
              aria-hidden="true"
            />
          </div>

          {selectedProducts.length > 0 ? (
            <div className="mt-5 space-y-4">

              {/* Productos seleccionados */}
              {selectedProducts.map(product => (
                <article
                  key={product.product.id}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  {/* Nombre y eliminar */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-medium">
                        {product.product.name}
                      </h3>

                      <p className="mt-1 text-sm text-essenza-text/60">
                        {product.product.category?.name}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Eliminar ${product.product.name} del resumen`}
                      title="Eliminar producto"
                      onClick={() => removeSelectedProduct(product.product.id)}
                      disabled={isSubmitting}
                      className="
                                shrink-0 cursor-pointer
                                text-essenza-text/50
                                transition-colors hover:text-red-500
                                disabled:cursor-not-allowed disabled:opacity-30
                            "
                    >
                      <Trash size={19} />
                    </button>
                  </div>

                  {/* Cantidad y precio unitario */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Disminuir cantidad"
                        onClick={() => decreaseQuantity(product.product.id)}
                        disabled={product.quantity <= 1 || isSubmitting}
                        className="
                                    cursor-pointer text-essenza-primary
                                    transition-transform hover:scale-110
                                    active:scale-90
                                    disabled:cursor-not-allowed disabled:opacity-30
                                "
                      >
                        <MinusCircle size={23} />
                      </button>

                      <span className="min-w-5 text-center font-semibold tabular-nums">
                        {product.quantity}
                      </span>

                      <button
                        type="button"
                        aria-label="Aumentar cantidad"
                        onClick={() => increaseQuantity(product.product.id)}
                        disabled={product.product.stock <= product.quantity || isSubmitting}
                        className="
                                    cursor-pointer text-essenza-primary
                                    transition-transform hover:scale-110
                                    active:scale-90
                                    disabled:cursor-not-allowed disabled:opacity-30
                                "
                      >
                        <PlusCircle size={23} />
                      </button>
                    </div>

                    <p className="text-xs text-essenza-text/60">
                      Unitario: {formatCurrency(product.product.price ?? 0)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
                    <p className="text-sm font-medium text-essenza-text/60">
                      Subtotal
                    </p>

                    <p className="font-semibold">
                      {formatCurrency((product.product.price ?? 0) * product.quantity)}
                    </p>
                  </div>
                </article>
              ))}

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-lg font-semibold">
                    Total
                  </p>

                  <p className="text-2xl font-semibold text-essenza-text">
                    {formatCurrency(total)}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                aria-label="Confirmar venta"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="
                    flex w-full items-center justify-center gap-2
                    rounded-xl bg-essenza-primary px-6 py-3
                    font-medium text-white
                    transition-all hover:opacity-90
                    active:scale-[0.98]
                    disabled:cursor-not-allowed disabled:opacity-50
                    cursor-pointer
                "
              >
                {isSubmitting ? "Registrando venta..." : "Confirmar venta"}
                <CircleCheck size={19} />
              </button>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <ClipboardList
                size={32}
                className="text-essenza-text/30"
                aria-hidden="true"
              />

              <p className="mt-3 font-medium text-essenza-text">
                Tu venta está vacía
              </p>

              <p className="mt-1 max-w-xs text-sm text-essenza-text/60">
                Agregá productos desde el catálogo para comenzar a preparar la venta.
              </p>
            </div>
          )}

        </aside>

      </div>
    </section>
  )
}
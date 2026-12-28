"use client"

import ProductManager from "./ProductManager";
import { ArrowLeft, ArrowRight, Edit2Icon, Package, Trash } from "lucide-react";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { Product } from "@/src/types/product";
import { useCallback, useState } from "react";
import Notification from "@/components/common/Notification";
import { useRouter } from "next/navigation";
import { Category } from "@/src/generated/prisma/client";
import { normalizeText } from "@/src/utils/normalizeText";

type ProductAdminProps = {
  products: Product[]
  categories: Category[]
}

export default function ProductAdmin({ products, categories }: ProductAdminProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showMessage, setShowMessage] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<"success" | "error">("success")
  const [isClosing, setIsClosing] = useState(false)
  const router = useRouter()

  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortOrder, setSortOrder] = useState("default")

  const [currentPage, setCurrentPage] = useState(1)

  const productSelected = (product: Product) => {
    setSelectedProduct(product)
  }

  const handleDelete = async (product: Product) => {
    try {
      setIsDeleting(true)
      const response = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        console.error(data.error)
        setShowMessage(true)
        setMessage(data.error)
        setMessageType("error")
        return
      }

      setShowMessage(true)
      setMessage(data.message)
      setMessageType("success")
      setProductToDelete(null)

      router.refresh()
    } catch (error) {
      console.error(error)
      const errorMessage = "Hubo un error al intentar borrar el producto"
      setShowMessage(true)
      setMessage(errorMessage)
      setMessageType("error")
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCloseNotification = useCallback(() => setIsClosing(true), [])

  const handleExitNotification = useCallback(() => {
    setShowMessage(false)
    setIsClosing(false)
  }, [])

  const handleCloseModal = () => {
    if (isDeleting) return

    setProductToDelete(null)
  }

  const filteredProducts = products.filter(product => {
    const matchesName = normalizeText(product.name).includes(normalizeText(search))

    const matchesCategory = product.categoryId === Number(selectedCategory) || selectedCategory === "all"

    return matchesName && matchesCategory
  })

  const sortedProducts = sortOrder === "asc"
    ? [...filteredProducts].sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
    : sortOrder === "desc"
      ? [...filteredProducts].sort((a, b) => (b.price ?? 0) - (a.price ?? 0))
      : filteredProducts

  const itemsPerPage = 5;
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  const validPage = Math.min(currentPage, Math.max(totalPages, 1));

  const showPage = sortedProducts.slice(
    (validPage - 1) * itemsPerPage,
    validPage * itemsPerPage
  );

  const handleNextPage = () => {
    setCurrentPage(validPage < totalPages ? validPage + 1 : validPage)
  }

  const handlePrevPage = () => {
    setCurrentPage(validPage > 1 ? validPage - 1 : validPage)
  }

  return (
    <>
      {showMessage && (
        <Notification
          message={message}
          type={messageType}
          isClosing={isClosing}
          onClose={handleCloseNotification}
          onExitComplete={handleExitNotification}
        />
      )}

      <ProductManager
        selectedProduct={selectedProduct}
        setSelectedProduct={setSelectedProduct}
        categories={categories}
      />


      <div className="mt-6 space-y-3">
        <div className="relative">
          <input
            type="search"
            placeholder="Buscar productos por nombre..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setCurrentPage(1)
            }}
            className="
                w-full rounded-xl border border-essenza-text/15
                bg-essenza-surface py-3 pl-4 pr-4 text-sm
                outline-none transition-colors
                placeholder:text-essenza-text/40
                focus:border-essenza-primary
                focus:ring-2 focus:ring-essenza-primary/10
            "
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <select
            value={selectedCategory}
            onChange={(event) => {
              setSelectedCategory(event.target.value)
              setCurrentPage(1)
            }}
            className="
                min-h-11 w-full rounded-xl border
                border-essenza-text/15 bg-essenza-surface
                px-4 text-sm outline-none transition-colors
                focus:border-essenza-primary
                focus:ring-2 focus:ring-essenza-primary/10
            "
          >
            <option value="all">Todas las categorías</option>

            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(event) => {
              setSortOrder(event.target.value)
              setCurrentPage(1)
            }}
            className="
                min-h-11 w-full rounded-xl border
                border-essenza-text/15 bg-essenza-surface
                px-4 text-sm outline-none transition-colors
                focus:border-essenza-primary
                focus:ring-2 focus:ring-essenza-primary/10
            "
          >
            <option value="default">Orden original</option>
            <option value="asc">Precio: menor a mayor</option>
            <option value="desc">Precio: mayor a menor</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch("")
              setSelectedCategory("all")
              setSortOrder("default")
              setCurrentPage(1)
            }}
            disabled={
              search === "" &&
              selectedCategory === "all" &&
              sortOrder === "default"
            }
            className="
                inline-flex min-h-11 items-center justify-center gap-2
                rounded-xl border border-essenza-text/15
                px-4 text-sm font-medium text-essenza-primary
                transition-colors hover:bg-essenza-primary/10
                disabled:cursor-not-allowed disabled:opacity-40
                cursor-pointer
            "
          >
            <Trash size={16} />
            Limpiar filtros
          </button>
        </div>
      </div>


      <p className="mt-4 text-sm">
        Mostrando:
        <span className="font-medium"> {sortedProducts.length} de {products.length} productos</span>
      </p>

      <ul className="mt-4 space-y-4">
        {showPage.length > 0 ? (

          showPage.map((product) => (
            <li
              key={product.id}
              className="
                  rounded-2xl border border-essenza-text/10
                  bg-essenza-surface p-5 transition-colors
                  hover:border-essenza-primary/30
              "
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h2 className="font-semibold text-lg text-essenza-text">
                  {product.name}
                </h2>

                <p className="shrink-0 text-xl font-semibold text-essenza-primary">
                  {formatCurrency(product.price ?? 0)}
                </p>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-essenza-text/70">
                {product.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span
                  className={`
                    rounded-full px-3 py-1 text-xs font-medium
                    ${product.isComplete
                      ? "bg-emerald-500/10 text-emerald-700"
                      : "bg-red-500/10 text-red-600"
                    }
                `}
                >
                  {product.isComplete ? "Completo" : "Incompleto"}
                </span>

                <span className="rounded-full bg-essenza-primary/10 px-3 py-1 text-xs font-medium text-essenza-primary">
                  {product.category?.name ?? "Sin categoría"}
                </span>
              </div>


              <div className="
                    mt-4 border-t border-essenza-text/10 pt-4
                    lg:mt-5 lg:flex lg:items-center lg:justify-between
                ">
                <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-start lg:gap-5">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-essenza-primary/10">
                      <Package
                        size={19}
                        className="text-essenza-primary"
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <p className="text-xs text-essenza-text/60">
                        Stock disponible
                      </p>

                      <p className="font-semibold text-sm text-essenza-text">
                        {product.stock} unidades
                      </p>
                    </div>
                  </div>

                  <span
                    className={`
                        rounded-full px-3 py-1 text-xs font-medium
                        ${product.stock > 0
                                ? "bg-emerald-500/10 text-emerald-700"
                                : "bg-red-500/10 text-red-600"
                              }
                    `}
                  >
                    {product.stock > 0 ? "Disponible" : "Agotado"}
                  </span>
                </div>

                <div className="
                    mt-4 flex gap-2
                    lg:mt-0 lg:justify-end
                ">
                  <button
                    type="button"
                    aria-label={`Editar ${product.name}`}
                    onClick={() => productSelected(product)}
                    className="
                        inline-flex min-h-10 flex-1 items-center justify-center gap-2
                        rounded-xl bg-essenza-primary px-4
                        text-sm font-medium text-white
                        transition-colors hover:opacity-90
                        lg:flex-none
                        cursor-pointer
                    "
                  >
                    <Edit2Icon size={16} aria-hidden="true" />
                    Editar
                  </button>

                  <button
                    type="button"
                    aria-label={`Eliminar ${product.name}`}
                    onClick={() => setProductToDelete(product)}
                    className="
                        inline-flex min-h-10 flex-1 items-center justify-center gap-2
                        rounded-xl bg-red-600 px-4
                        text-sm font-medium text-white
                        transition-colors hover:bg-red-700
                        lg:flex-none
                        cursor-pointer
                    "
                  >
                    <Trash size={16} aria-hidden="true" />
                    Eliminar
                  </button>
                </div>
              </div>

            </li>
          ))

        ) : (
          <li className="text-sm font-medium text-essenza-text/50">No se encontraron productos</li>
        )}
      </ul>


      {totalPages > 0 && (
        <section className="mt-8 border-t border-essenza-text/10 pt-6">
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:justify-between">

            <p className="text-sm text-essenza-text/60">
              Página{" "}
              <span className="font-semibold text-essenza-text">
                {validPage}
              </span>
              {" "}de{" "}
              <span className="font-semibold text-essenza-text">
                {totalPages}
              </span>
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Página anterior"
                onClick={handlePrevPage}
                disabled={validPage === 1}
                className="
                        flex size-11 items-center justify-center
                        rounded-xl border border-essenza-text/15
                        text-essenza-primary
                        transition-colors hover:bg-essenza-primary/10
                        active:scale-95
                        disabled:cursor-not-allowed
                        disabled:opacity-30
                        cursor-pointer
                    "
              >
                <ArrowLeft size={19} />
              </button>

              <span className="min-w-11 text-center text-sm font-semibold text-essenza-text">
                {validPage}
              </span>

              <button
                type="button"
                aria-label="Página siguiente"
                onClick={handleNextPage}
                disabled={validPage >= totalPages}
                className="
                        flex size-11 items-center justify-center
                        rounded-xl border border-essenza-text/15
                        text-essenza-primary
                        transition-colors hover:bg-essenza-primary/10
                        active:scale-95
                        disabled:cursor-not-allowed
                        disabled:opacity-30
                        cursor-pointer
                    "
              >
                <ArrowRight size={19} />
              </button>
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-essenza-text/50">
            Mostrando {showPage.length} de {sortedProducts.length} productos
          </p>
        </section>
      )}


      {productToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-sm"
          onClick={event => {
            if (event.target === event.currentTarget && !isDeleting) {
              handleCloseModal()
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash size={22} />
            </div>

            <h2
              id="delete-modal-title"
              className="mt-5 text-lg font-semibold text-essenza-text"
            >
              ¿Eliminar producto?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-essenza-text/65">
              Estás por eliminar
              {" "}
              <span className="font-semibold text-essenza-text">
                {productToDelete.name}
              </span>.
              Esta acción no se puede deshacer.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                disabled={isDeleting}
                className="min-h-11 rounded-xl border border-essenza-text/15 px-5 text-sm font-medium text-essenza-text transition-colors hover:bg-essenza-surface cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => handleDelete(productToDelete)}
                disabled={isDeleting}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-medium text-white transition-colors cursor-pointer hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Eliminando...
                  </>
                ) : (
                  "Eliminar producto"
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

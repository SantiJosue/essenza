"use client";

import { useState } from "react";
import ProductCard from "@/components/common/ProductCard";
import type { Product } from "@/src/types/product";
import { normalizeText } from "@/src/utils/normalizeText";
import { Trash } from "lucide-react";

type CatalogFiltersProps = {
    products: Product[];
    initialCategory?: string
};

export default function CatalogFilters({
    products, initialCategory = "Todas"
}: CatalogFiltersProps) {
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState(initialCategory);
    const [sortOrder, setSortOrder] = useState('default')

    const categories = [
        "Todas",
        ...new Set(
            products
                .map(product => product.category?.name)
                .filter((category): category is string => Boolean(category))
        )
    ];

    const filteredProducts = products.filter(product => {
        const matchesName = normalizeText(product.name).includes(normalizeText(search))

        const matchesCategory = product.category?.name === selectedCategory || selectedCategory === "Todas"

        return matchesName && matchesCategory
    })

    const sortedProducts = sortOrder === 'asc'
        ? [...filteredProducts].sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
        : sortOrder === 'desc'
            ? [...filteredProducts].sort((a, b) => (b.price ?? 0) - (a.price ?? 0))
            : filteredProducts

    const hasActiveFilters =
        search !== "" ||
        selectedCategory !== "Todas" ||
        sortOrder !== "default";

    return (
        <div>
            <div className="mt-6 space-y-3">
                <div className="relative">
                    <input
                        type="search"
                        placeholder="Buscar productos por nombre..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        className="min-h-11 w-full rounded-xl border border-essenza-text/15 bg-essenza-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-essenza-text/40 focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                    />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <select
                        value={selectedCategory}
                        onChange={event => setSelectedCategory(event.target.value)}
                        className="min-h-11 w-full rounded-xl border border-essenza-text/15 bg-essenza-background px-4 py-3 text-sm outline-none transition-colors focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                    >
                        {categories.map(category => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sortOrder}
                        onChange={event => setSortOrder(event.target.value)}
                        className="min-h-11 w-full rounded-xl border border-essenza-text/15 bg-essenza-background px-4 py-3 text-sm outline-none transition-colors focus:border-essenza-primary focus:ring-2 focus:ring-essenza-primary/10"
                    >
                        <option value="default">Orden original</option>
                        <option value="asc">Precio: menor a mayor</option>
                        <option value="desc">Precio: mayor a menor</option>
                    </select>

                    <button
                        type="button"
                        onClick={() => {
                            setSearch("");
                            setSelectedCategory("Todas");
                            setSortOrder("default");
                        }}
                        disabled={!hasActiveFilters}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl cursor-pointer border border-essenza-text/15 px-4 text-sm font-medium text-essenza-primary transition-colors hover:bg-essenza-primary/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                        <Trash size={16} />
                        Limpiar filtros
                    </button>
                </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-b border-essenza-text/10 pb-4">
                <p className="text-sm text-essenza-text/65">
                    <span className="font-semibold text-essenza-text">
                        {sortedProducts.length}
                    </span>
                    {" "}
                    {sortedProducts.length === 1 ? "producto encontrado" : "productos encontrados"}
                </p>

                {hasActiveFilters && (
                    <span className="text-xs font-medium text-essenza-primary">
                        Filtros aplicados
                    </span>
                )}
            </div>

            {sortedProducts.length > 0 ? (
                <ul className="mt-8 grid grid-cols-1 items-stretch gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
                    {sortedProducts.map(product => {
                        if (
                            !product.category?.name ||
                            product.price === null ||
                            !product.slug ||
                            !product.image
                        ) {
                            return null;
                        }

                        return (
                            <li key={product.id}>
                                <ProductCard
                                    category={product.category.name}
                                    name={product.name}
                                    price={product.price}
                                    slug={product.slug}
                                    image={product.image}
                                />
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div className="mt-8 rounded-2xl border border-essenza-text/10 bg-essenza-surface px-6 py-12 text-center">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-essenza-primary/10 text-essenza-primary">
                        <Trash size={20} />
                    </div>

                    <h3 className="mt-4 text-base font-semibold text-essenza-text">
                        No encontramos productos
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-essenza-text/60">
                        No hay productos que coincidan con tu búsqueda o los filtros seleccionados.
                        Probá modificarlos para encontrar lo que estás buscando.
                    </p>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setSelectedCategory("Todas");
                                setSortOrder("default");
                            }}
                            className="mt-5 min-h-10 rounded-xl bg-essenza-primary px-5 text-sm font-medium text-white transition-colors hover:bg-essenza-primary/90"
                        >
                            Limpiar filtros
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
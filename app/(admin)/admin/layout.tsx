"use client"

import LogoutButton from "@/components/admin/LogoutButton"
import {
    ChartNoAxesCombined,
    ClipboardList,
    ClipboardPenLine,
    LayoutGrid,
    Leaf,
    Menu,
    Tag,
    XIcon,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

type NavigationLink = {
    href: string
    icon: LucideIcon
    name: string
}

const links: NavigationLink[] = [
    { href: "/admin", icon: LayoutGrid, name: "Panel principal" },
    { href: "/admin/nueva-venta", icon: ClipboardPenLine, name: "Registrar venta" },
    { href: "/admin/ventas", icon: ClipboardList, name: "Historial de ventas" },
    { href: "/catalogo", icon: Tag, name: "Catálogo" },
    { href: "/admin/pedidos-natura", icon: ChartNoAxesCombined, name: "Estadísticas" },
]

function NavLinks({
    pathname,
    mobile = false,
    onNavigate,
}: {
    pathname: string
    mobile?: boolean
    onNavigate?: () => void
}) {
    const isLinkActive = (href: string) => {
        return href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(href)
    }

    return (
        <div className={`flex w-full flex-col ${mobile ? "gap-4 text-sm" : "gap-3"}`}>
            {links.map(link => {
                const isActive = isLinkActive(link.href)
                const Icon = link.icon

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        onClick={onNavigate}
                        aria-current={isActive ? "page" : undefined}
                        className={`
                            group flex items-center gap-4 rounded-xl px-4 py-3
                            transition-colors duration-200
                            focus-visible:outline-2 focus-visible:outline-offset-2
                            focus-visible:outline-essenza-background
                            ${isActive
                                ? "border-essenza-background bg-black/30 text-white"
                                : "border-transparent text-essenza-background hover:bg-black/20 hover:text-white"
                            }
                            ${mobile ? "flex-col gap-2 text-center" : ""}
                        `}
                    >
                        <span className="rounded-xl bg-black/20 p-2">
                            <Icon size={21} aria-hidden="true" />
                        </span>

                        <span className="transition-transform group-hover:translate-x-1">
                            {link.name}
                        </span>
                    </Link>
                )
            })}
        </div>
    )
}

export default function Layout({
    children,
}: {
    children: React.ReactNode
}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const pathname = usePathname()

    useEffect(() => {
        if (!isMenuOpen) return

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMenuOpen(false)
            }
        }

        document.addEventListener("keydown", handleEscape)

        return () => {
            document.removeEventListener("keydown", handleEscape)
        }
    }, [isMenuOpen])

    return (
        <>
            {/* Navegación desktop */}
            <nav
                aria-label="Navegación del panel"
                className="
                    fixed z-50 hidden h-dvh w-80
                    flex-col justify-between overflow-y-auto
                    bg-essenza-primary px-6 py-10 md:flex
                "
            >
                <div className="flex items-center justify-center gap-2 text-2xl text-essenza-background">
                    <div className="rounded-2xl bg-essenza-background p-2">
                        <Leaf className="text-essenza-primary" />
                    </div>
                    <h2>ESSENZA</h2>
                </div>

                <NavLinks pathname={pathname} />

                <LogoutButton>Cerrar sesión</LogoutButton>
            </nav>

            {/* Botón menú mobile */}
            <div className="fixed left-2 top-4 z-50 mx-2 md:hidden">
                <button
                    type="button"
                    aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={isMenuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setIsMenuOpen(previous => !previous)}
                    className="
                        flex size-11 cursor-pointer items-center justify-center
                        rounded-xl bg-essenza-primary
                        focus-visible:outline-2 focus-visible:outline-offset-2
                        focus-visible:outline-essenza-primary
                    "
                >
                    {isMenuOpen
                        ? <XIcon className="text-essenza-background" />
                        : <Menu className="text-essenza-background" />
                    }
                </button>
            </div>

            {/* Fondo oscuro mobile */}
            {isMenuOpen && (
                <button
                    type="button"
                    aria-label="Cerrar menú"
                    onClick={() => setIsMenuOpen(false)}
                    className="fixed inset-0 z-30 bg-black/50 md:hidden"
                />
            )}

            {/* Navegación mobile */}
            <nav
                id="mobile-navigation"
                aria-label="Navegación móvil"
                aria-hidden={!isMenuOpen}
                inert={!isMenuOpen}
                className={`
                    fixed inset-y-0 left-0 z-40 flex h-dvh
                    w-[80%] max-w-80 flex-col items-center
                    justify-between overflow-y-auto
                    bg-essenza-primary px-4 py-12
                    transition-transform duration-300 md:hidden
                    ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}
                `}
            >
                <div className="flex flex-col items-center gap-2 text-2xl text-essenza-background">
                    <div className="rounded-2xl bg-essenza-background p-2">
                        <Leaf className="text-essenza-primary" />
                    </div>
                    <h2>ESSENZA</h2>
                </div>

                <NavLinks
                    pathname={pathname}
                    mobile
                    onNavigate={() => setIsMenuOpen(false)}
                />

                <LogoutButton>Salir</LogoutButton>
            </nav>

            <main className="md:ml-80">
                {children}
            </main>
        </>
    )
}

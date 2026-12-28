
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type BackLinkProps = {
    href: string
    children: React.ReactNode
}

export default function BackLink({ href, children }: BackLinkProps) {
    return (
        <Link
            href={href}
            className="
                group inline-flex min-h-11 items-center gap-2
                bg-essenza-primary/10
                rounded-xl px-3
                text-sm font-medium text-essenza-primary
                transition-colors duration-200
                hover:bg-essenza-primary/20
                active:bg-essenza-primary/15
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-essenza-primary
            "
        >
            <ArrowLeft
                size={18}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-1"
            />
            {children}
        </Link>
    )
}

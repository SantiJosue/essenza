
import { formatCurrency } from "@/src/utils/formatCurrency";
import Image from "next/image";
import Link from "next/link";

type ProductCardProps = {
    slug: string;
    category: string;
    name: string;
    price: number;
    image: string;
};

export default function ProductCard({
    category,
    name,
    price,
    slug,
    image,
}: ProductCardProps) {
    return (
        <Link
            href={`/catalogo/${slug}`}
            className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-essenza-primary"
        >
            <article className="flex h-full flex-col rounded-2xl border border-essenza-text/10 bg-essenza-background p-6 transition duration-200 group-hover:border-essenza-primary/30 group-hover:shadow-sm">

                <figure className="relative aspect-square w-full overflow-hidden rounded-2xl bg-essenza-primary/10">
                    <Image
                        alt={name}
                        src={image}
                        fill
                        className="object-cover transition-transform duration-300 motion-reduce:transition-none"
                        sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                    />
                </figure>

                <div className="mt-5 flex flex-1 flex-col">
                    <p className="text-sm text-essenza-text/50">
                        {category}
                    </p>

                    <h3 className="mt-1 font-display text-2xl">
                        {name}
                    </h3>

                    <div className="mt-auto pt-4">
                        <p className="text-xl font-medium">
                            {formatCurrency(price)}
                        </p>

                        <span className="mt-3 block w-full rounded-full bg-essenza-primary px-6 py-3 text-center text-sm font-medium text-white transition group-hover:opacity-90 group-active:scale-95">
                            Ver detalle
                        </span>
                    </div>
                </div>

            </article>
        </Link>
    );
}

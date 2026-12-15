export default function Card({children}: {children: React.ReactNode}) {
  return (
    <article
        className="flex flex-col gap-2 bg-white  px-4 py-6 rounded-2xl font-medium"
    >
        {children}
    </article>
  )
}

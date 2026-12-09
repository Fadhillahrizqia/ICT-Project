
type AuthSidePanelProps = {
  eyebrow: string
  title: string
  description: string
  footer: string
}

export default function AuthSidePanel({
  eyebrow,
  title,
  description,
  footer,
}: AuthSidePanelProps) {
  return (
    <aside className="sticky top-0 hidden h-screen min-h-[720px] w-full self-start flex-col justify-between bg-[#123d32] p-12 text-white lg:flex">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f1e8] text-xl font-bold text-[#123d32]">
          A
        </div>
        <span className="text-xl font-bold">Amanah-ZIS</span>
      </div>

      <div>
        <p className="mb-5 text-xs font-semibold tracking-[0.2em] text-[#c9d9ce]">
          {eyebrow}
        </p>

        <h1 className="max-w-lg text-4xl font-bold leading-tight">
          {title}
        </h1>

        <p className="mt-5 max-w-md leading-7 text-[#d5e2d9]">
          {description}
        </p>

      </div>

      <p className="text-xs text-[#b7c9be]">
        {footer}
      </p>
    </aside>
  )
}

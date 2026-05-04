import Link from "next/link"

export function Nav() {
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          AZFinder
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            Dashboard
          </Link>
          <Link href="/add" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            Add product
          </Link>
          <Link href="/saved" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            Saved
          </Link>
        </nav>
      </div>
    </header>
  )
}

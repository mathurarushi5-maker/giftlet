import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-xl shadow-sm ring-1 ring-ink/10 transition group-hover:-rotate-6">
        💌
      </span>
      <span className="font-display text-2xl font-bold tracking-tight">Giftlet</span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Logo />
        <nav className="flex items-center gap-1 text-sm font-bold">
          <Link href="/#types" className="btn btn-ghost !px-3 !py-2">Make a gift</Link>
          <Link href="/#my-gifts" className="btn btn-ghost !px-3 !py-2">My gifts</Link>
          <Link href="/create/card?mode=ai" className="btn btn-primary !px-4 !py-2 ml-1">✨ Let AI make it</Link>
        </nav>
      </div>
    </header>
  );
}

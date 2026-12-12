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
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Logo />
        <nav className="flex items-center gap-1 whitespace-nowrap text-sm font-bold">
          <Link href="/#types" className="btn btn-ghost !px-3 !py-2 max-sm:!hidden">Make a gift</Link>
          <Link href="/#my-gifts" className="btn btn-ghost !px-3 !py-2">My gifts</Link>
          <Link href="/create/card?mode=ai" className="btn btn-primary ml-1 !px-4 !py-2"><span className="sm:hidden">✨ AI make it</span><span className="max-sm:hidden">✨ Let AI make it</span></Link>
        </nav>
      </div>
    </header>
  );
}

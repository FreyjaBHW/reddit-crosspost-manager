import Link from "next/link";

interface PageShellProps {
  children: React.ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-sm font-semibold text-white">
              Reddit Crosspost Manager
            </p>
            <p className="text-xs text-zinc-500">Personal V1 development build</p>
          </div>
          <nav className="flex flex-wrap gap-4 text-sm">
            <NavLink href="/">Home</NavLink>
            <NavLink href="/explorer">Explorer</NavLink>
            <NavLink href="/batch-import">Batch Import</NavLink>
            <NavLink href="/collections">Collections</NavLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-zinc-400 transition-colors hover:text-orange-400"
    >
      {children}
    </Link>
  );
}

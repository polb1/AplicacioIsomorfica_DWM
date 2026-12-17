import Link from "next/link";
import { Suspense } from "react";
import { KeyRound } from "lucide-react";
import { ActiveNavItems, NavItems } from "@/components/NavItems";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500 text-white shadow-lg shadow-indigo-500/20">
        <KeyRound className="h-4 w-4" />
      </span>
      <span className="hidden min-[400px]:inline">License Manager</span>
    </Link>
  );
}

function Links() {
  return (
    <Suspense fallback={<NavItems pathname={null} />}>
      <ActiveNavItems />
    </Suspense>
  );
}

export function Sidebar() {
  return (
    <>
      {/* Desktop: fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-zinc-800 bg-zinc-950 px-4 py-6 lg:flex">
        <div className="px-2"><Logo /></div>
        <p className="mt-10 px-3 text-xs font-medium uppercase tracking-wider text-zinc-500">Workspace</p>
        <nav className="mt-2 flex flex-col gap-1"><Links /></nav>
        <p className="mt-auto px-3 text-xs text-zinc-600">IT administration</p>
      </aside>
      {/* Mobile: top bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950/90 px-4 backdrop-blur lg:hidden">
        <Logo />
        <nav className="flex gap-1"><Links /></nav>
      </header>
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, List, Plus } from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/licenses", label: "Licenses", icon: List },
  { href: "/licenses/new", label: "New license", icon: Plus },
];

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/licenses") return pathname === "/licenses" || (pathname.startsWith("/licenses/") && pathname !== "/licenses/new");
  return pathname === href;
}

/** Renders the links; `pathname` null = no active state (Suspense fallback). */
export function NavItems({ pathname }: { pathname: string | null }) {
  return LINKS.map(({ href, label, icon: Icon }) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        aria-label={label}
        className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
          active ? "bg-zinc-800/80 text-zinc-100" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
        }`}
      >
        <Icon className={`h-4 w-4 shrink-0 ${active ? "text-indigo-400" : ""}`} />
        <span className="hidden sm:inline">{label}</span>
      </Link>
    );
  });
}

export function ActiveNavItems() {
  return <NavItems pathname={usePathname()} />;
}

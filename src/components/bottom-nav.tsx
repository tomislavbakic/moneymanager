"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, List, Plus, User } from "lucide-react";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/transactions", label: "History", icon: List },
  { href: "/add", label: "Add", icon: Plus },
  { href: "/account", label: "Account", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          const isAdd = href === "/add";
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-1 py-2 text-[11px] font-medium"
            >
              {isAdd ? (
                <span className="flex size-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
                  <Icon className="size-6" />
                </span>
              ) : (
                <Icon
                  className={`size-6 ${
                    active
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
              )}
              <span
                className={
                  active && !isAdd
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-zinc-500 dark:text-zinc-400"
                }
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

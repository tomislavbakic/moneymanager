import { Suspense } from "react";
import { getCurrentUser } from "@/lib/session";
import { SignOutButton } from "@/components/sign-out-button";

export default function AccountPage() {
  return (
    <Suspense
      fallback={<div className="px-4 pt-6 text-sm text-zinc-400">Loading…</div>}
    >
      <Account />
    </Suspense>
  );
}

async function Account() {
  const user = await getCurrentUser();

  return (
    <div className="px-4 pt-6">
      <h1 className="text-lg font-semibold">Account</h1>
      <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm dark:bg-zinc-900">
        <div className="flex items-center gap-4">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt=""
              className="size-12 rounded-full"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
              {user.email}
            </p>
          </div>
        </div>
        <div className="mt-5">
          <SignOutButton />
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-zinc-400">
        Money Manager — family expense tracking
      </p>
    </div>
  );
}

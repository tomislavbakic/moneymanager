import { SignInButton } from "@/components/sign-in-button";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-600 text-3xl text-white shadow-lg">
        <svg viewBox="0 0 64 64" className="size-9" aria-hidden>
          <rect x="14" y="22" width="36" height="24" rx="4" fill="#fff" />
          <rect x="14" y="22" width="36" height="8" rx="4" fill="#047857" />
          <circle cx="41" cy="36" r="4" fill="#059669" />
        </svg>
      </div>
      <h1 className="mt-6 text-2xl font-bold">Money Manager</h1>
      <p className="mt-2 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Track your family&apos;s spending. Sign in to continue.
      </p>
      <div className="mt-8 w-full">
        <SignInButton />
      </div>
    </main>
  );
}

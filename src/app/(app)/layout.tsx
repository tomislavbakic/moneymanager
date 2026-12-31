import { Suspense, type ReactNode } from "react";
import { getCurrentUser } from "@/lib/session";
import { BottomNav } from "@/components/bottom-nav";

async function AuthGate({ children }: { children: ReactNode }) {
  await getCurrentUser();
  return <>{children}</>;
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <Suspense
        fallback={
          <div className="flex min-h-dvh items-center justify-center text-sm text-zinc-400">
            Loading…
          </div>
        }
      >
        <AuthGate>
          <main className="flex-1 pb-24">{children}</main>
        </AuthGate>
      </Suspense>
      <BottomNav />
    </div>
  );
}

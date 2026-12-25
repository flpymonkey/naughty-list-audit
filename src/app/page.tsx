import { Suspense } from "react";
import { NaughtyAuditApp } from "@/components/naughty-audit-app";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-paper font-mono text-xs text-ink-muted">
          Warming up Santa&apos;s clipboard...
        </div>
      }
    >
      <NaughtyAuditApp />
    </Suspense>
  );
}

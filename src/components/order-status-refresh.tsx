"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

export function OrderStatusRefresh({ intervalMs }: { intervalMs: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (pending) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") startTransition(() => router.refresh());
    }, intervalMs);
    return () => window.clearInterval(interval);
  }, [intervalMs, pending, router]);

  return null;
}

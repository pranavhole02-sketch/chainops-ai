"use client";

import { useEffect } from "react";

import { isChunkLoadError } from "@/lib/chunk-load-recovery";

const RECOVERY_KEY = "chainops:last-chunk-load-recovery";
const RECOVERY_WINDOW_MS = 30_000;

export function ChunkLoadRecovery() {
  useEffect(() => {
    function recover(error: unknown) {
      if (!isChunkLoadError(error)) {
        return;
      }

      const now = Date.now();
      const lastRecovery = Number(window.sessionStorage.getItem(RECOVERY_KEY) ?? 0);
      if (now - lastRecovery < RECOVERY_WINDOW_MS) {
        return;
      }

      window.sessionStorage.setItem(RECOVERY_KEY, String(now));
      window.location.reload();
    }

    function onError(event: ErrorEvent) {
      recover(event.error ?? event.message);
    }

    function onUnhandledRejection(event: PromiseRejectionEvent) {
      recover(event.reason);
    }

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return null;
}

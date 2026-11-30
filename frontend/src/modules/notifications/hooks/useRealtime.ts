import { useEffect } from "react";

import { tokenStorage } from "@bridgelyn/auth";

const REALTIME_URL = import.meta.env.VITE_REALTIME_URL ?? "ws://localhost:8200";

/**
 * Connect to the realtime gateway (ADR-021) and invoke `onPush` when a live
 * notification arrives. Best-effort: if there's no token or the socket can't
 * connect, the caller's polling still keeps the UI fresh.
 */
export function useRealtime(onPush: () => void): void {
  useEffect(() => {
    const token = tokenStorage.getAccess();
    if (!token || typeof WebSocket === "undefined") return;

    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(`${REALTIME_URL}/ws?token=${encodeURIComponent(token)}`);
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as { type?: string };
          if (data.type === "notification") onPush();
        } catch {
          /* ignore malformed frames */
        }
      };
      socket.onerror = () => socket?.close();
    } catch {
      /* ignore — polling fallback covers it */
    }

    return () => socket?.close();
  }, [onPush]);
}

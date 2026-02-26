"use client";

import { useEffect } from "react";

export function ViewTracker({ username }: { username: string }) {
  useEffect(() => {
    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, referrer: document.referrer || null })
    }).catch(() => null);
  }, [username]);

  return null;
}

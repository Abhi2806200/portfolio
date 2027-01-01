"use client";

import { useEffect } from "react";

function fallBackToFlat() {
  document.documentElement.classList.add("flat");
  document.documentElement.classList.remove("locked", "gl");
}

export default function JourneyStage() {
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | null = null;
    import("@/lib/journey/engine")
      .then(({ startJourney }) => {
        if (cancelled) return;
        dispose = startJourney().dispose;
      })
      .catch(fallBackToFlat);
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return null;
}

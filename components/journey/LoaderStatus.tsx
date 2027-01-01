"use client";

import { useJourneyState } from "./useJourneyState";

export default function LoaderStatus() {
  const { phase } = useJourneyState();

  return (
    <p className="sr" role="status" aria-live="polite">
      {phase === "ready" ? "Ready" : ""}
    </p>
  );
}

"use client";

import { journeyStore } from "@/lib/journey/store";
import { useJourneyState } from "./useJourneyState";

export default function SkipIntro() {
  const { phase } = useJourneyState();
  const visible = phase === "intro";

  return (
    <button
      className={visible ? "ld-skip on" : "ld-skip"}
      type="button"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      onClick={() => journeyStore.controls().skipIntro?.()}
    >
      Skip intro
    </button>
  );
}

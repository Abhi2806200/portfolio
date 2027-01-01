"use client";

import { journeyStore } from "@/lib/journey/store";
import { useJourneyState } from "./useJourneyState";

export default function SoundToggle() {
  const { sound } = useJourneyState();

  return (
    <button
      className={sound ? "chip snd on" : "chip snd"}
      type="button"
      aria-pressed={sound}
      aria-label="Sound"
      onClick={() => journeyStore.update({ sound: !sound })}
    >
      <span className="bars" aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
        <i></i>
      </span>
    </button>
  );
}

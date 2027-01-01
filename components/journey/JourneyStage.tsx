"use client";

import { useEffect } from "react";

let booted = false;

function fallBackToFlat() {
  document.documentElement.classList.add("flat");
  document.documentElement.classList.remove("locked", "gl");
}

export default function JourneyStage() {
  useEffect(() => {
    if (booted) return;
    booted = true;
    import("@/lib/journey/world")
      .then(({ startJourney }) => startJourney())
      .catch(fallBackToFlat);
  }, []);

  return null;
}

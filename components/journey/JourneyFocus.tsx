"use client";

import { useEffect, useRef } from "react";
import { useJourneyState } from "./useJourneyState";

const LOCKED_TARGETS = ".skip, header.ui, #main";

export default function JourneyFocus() {
  const { phase } = useJourneyState();
  const previousPhase = useRef(phase);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const locked = root.classList.contains("locked");
      document.querySelectorAll<HTMLElement>(LOCKED_TARGETS).forEach((element) => {
        element.inert = locked;
      });
      const loader = document.getElementById("loader");
      if (loader) loader.inert = !locked;
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      document.querySelectorAll<HTMLElement>(LOCKED_TARGETS).forEach((element) => {
        element.inert = false;
      });
      const loader = document.getElementById("loader");
      if (loader) loader.inert = false;
    };
  }, []);

  useEffect(() => {
    const from = previousPhase.current;
    previousPhase.current = phase;
    if (phase !== "started" || from !== "ready") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("h-hero")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  return null;
}

"use client";

import { useEffect } from "react";

const WORLD_URL = "/journey/world.js";

declare global {
  interface Window {
    THREE?: typeof import("three");
  }
}

let booted = false;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const element = document.createElement("script");
    element.src = src;
    element.async = false;
    element.onload = () => resolve();
    element.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(element);
  });
}

function fallBackToFlat() {
  document.documentElement.classList.add("flat");
  document.documentElement.classList.remove("locked", "gl");
}

export default function JourneyStage() {
  useEffect(() => {
    if (booted) return;
    booted = true;
    import("three")
      .then((three) => {
        window.THREE = three;
        return loadScript(WORLD_URL);
      })
      .catch(fallBackToFlat);
  }, []);

  return null;
}

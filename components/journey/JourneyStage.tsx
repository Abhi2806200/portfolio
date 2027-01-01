"use client";

import { useEffect } from "react";

const THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
const WORLD_URL = "/journey/world.js";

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

export default function JourneyStage() {
  useEffect(() => {
    if (booted) return;
    booted = true;
    loadScript(THREE_URL)
      .then(() => loadScript(WORLD_URL))
      .catch(() => {
        document.documentElement.classList.add("flat");
        document.documentElement.classList.remove("locked", "gl");
      });
  }, []);

  return null;
}

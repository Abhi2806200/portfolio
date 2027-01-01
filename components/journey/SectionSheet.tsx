"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDownIcon } from "./icons";
import { useJourneyState } from "./useJourneyState";

const SHEET_QUERY = "(max-width: 759.98px)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const SHEET_EASE = "cubic-bezier(.32,.72,0,1)";
const EXPAND_MS = 380;
const COLLAPSE_MS = 260;

export interface SheetLabels {
  more: string;
  less: string;
  about: string;
}

interface SectionSheetProps {
  sectionId: string;
  labelledBy: string;
  heading: string;
  labels: SheetLabels;
  className?: string;
  children: ReactNode;
}

const prefersReducedMotion = () => window.matchMedia(REDUCED_QUERY).matches;

export default function SectionSheet({ sectionId, labelledBy, heading, labels, className, children }: SectionSheetProps) {
  const [open, setOpen] = useState(false);
  const { scene } = useJourneyState();
  const [seenScene, setSeenScene] = useState(scene);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const expandFrom = useRef<number | null>(null);
  const motion = useRef<Animation | null>(null);
  const closing = useRef(false);
  const panelId = `${sectionId}-sheet`;

  if (scene !== seenScene) {
    setSeenScene(scene);
    if (open && scene !== sectionId) setOpen(false);
  }

  useEffect(() => {
    const query = window.matchMedia(SHEET_QUERY);
    const reset = () => setOpen(false);
    query.addEventListener("change", reset);
    return () => query.removeEventListener("change", reset);
  }, []);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (!open) {
      motion.current?.cancel();
      motion.current = null;
      closing.current = false;
      expandFrom.current = null;
      panel.scrollTop = 0;
      return;
    }
    const from = expandFrom.current;
    expandFrom.current = null;
    if (from === null) return;
    const delta = panel.getBoundingClientRect().height - from;
    if (delta <= 0) return;
    motion.current = panel.animate([{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }], {
      duration: EXPAND_MS,
      easing: SHEET_EASE,
    });
  }, [open]);

  useEffect(() => () => motion.current?.cancel(), []);

  const expand = () => {
    const panel = panelRef.current;
    if (panel && !prefersReducedMotion()) expandFrom.current = panel.getBoundingClientRect().height;
    setOpen(true);
  };

  const collapse = () => {
    const panel = panelRef.current;
    motion.current?.cancel();
    motion.current = null;
    if (!panel || prefersReducedMotion()) {
      setOpen(false);
      return;
    }
    const full = panel.getBoundingClientRect().height;
    const scrolled = panel.scrollTop;
    panel.removeAttribute("data-open");
    const collapsed = panel.getBoundingClientRect().height;
    panel.setAttribute("data-open", "");
    panel.scrollTop = scrolled;
    const delta = Math.max(0, full - collapsed);
    closing.current = true;
    const animation = panel.animate([{ transform: "translateY(0)" }, { transform: `translateY(${delta}px)` }], {
      duration: COLLAPSE_MS,
      easing: SHEET_EASE,
      fill: "forwards",
    });
    motion.current = animation;
    animation.onfinish = () => setOpen(false);
  };

  const onToggle = () => {
    if (closing.current) return;
    if (open) collapse();
    else expand();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !open || closing.current) return;
    if (document.querySelector(".menu.open")) return;
    event.stopPropagation();
    collapse();
    toggleRef.current?.focus();
  };

  const word = open ? labels.less : labels.more;

  return (
    <div
      ref={panelRef}
      id={panelId}
      className={className ? `panel sheet ${className}` : "panel sheet"}
      tabIndex={0}
      role="group"
      aria-labelledby={labelledBy}
      data-open={open ? "" : undefined}
      onKeyDown={onKeyDown}
    >
      <div className="sheet-bar">
        <button
          ref={toggleRef}
          type="button"
          className="sheet-tg"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${word} ${labels.about} ${heading}`}
          onClick={onToggle}
        >
          {word}
          <ChevronDownIcon />
        </button>
      </div>
      {children}
    </div>
  );
}

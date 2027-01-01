"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { NavItem } from "@/types";
import { journeyStore } from "@/lib/journey/store";
import { useJourneyState } from "./useJourneyState";

interface JourneyMenuProps {
  items: NavItem[];
}

export default function JourneyMenu({ items }: JourneyMenuProps) {
  const [open, setOpen] = useState(false);
  const { scene } = useJourneyState();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => menuRef.current?.querySelector("a")?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const navigate = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    setOpen(false);
    const goTo = journeyStore.controls().goTo;
    if (!goTo) return;
    event.preventDefault();
    goTo(id);
  };

  return (
    <>
      <button
        ref={buttonRef}
        className="chip"
        type="button"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      <nav ref={menuRef} className={open ? "menu open" : "menu"} id="menu" aria-label="Main navigation">
        {items.map((item) => {
          const id = item.href.slice(1);
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={scene === id ? "location" : undefined}
              onClick={(event) => navigate(event, id)}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </>
  );
}

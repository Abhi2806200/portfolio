import { JOURNEY, isSceneId, type SceneId } from "./config";
import { all, byId } from "./dom";

interface PageOptions {
  flat: boolean;
  mobile: boolean;
  email: string;
}

export interface Page {
  sections: HTMLElement[];
  setActiveProgress(progress: number): void;
  goTo(id: string): void;
  dispose(): void;
}

function sceneOf(section: HTMLElement): SceneId | null {
  const scene = section.dataset.scene;
  return isSceneId(scene) ? scene : null;
}

export function setupPage({ flat, mobile, email }: PageOptions): Page {
  const cleanups: Array<() => void> = [];
  const listen = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => {
    target.addEventListener(type, handler);
    cleanups.push(() => target.removeEventListener(type, handler));
  };

  const sections = all<HTMLElement>(".sec");

  if (!flat) {
    const total = mobile ? JOURNEY.total.mobile : JOURNEY.total.desktop;
    sections.forEach((section) => {
      const scene = sceneOf(section);
      if (!scene) return;
      const [from, to] = JOURNEY.ranges[scene];
      section.style.height = `${Math.max(100, (to - from) * total)}vh`;
    });
  }

  let active: HTMLElement | null = null;
  const setActiveProgress = (progress: number) => {
    const next =
      sections.find((section) => {
        const scene = sceneOf(section);
        if (!scene) return false;
        const [from, to] = JOURNEY.ranges[scene];
        return progress >= from && (progress < to || to === 1);
      }) ?? null;
    if (next === active) return;
    const focused = document.activeElement;
    const leftBehind = !flat && active !== null && focused instanceof HTMLElement && active.contains(focused);
    active?.classList.remove("act");
    next?.classList.add("act");
    active = next;
    if (!leftBehind) return;
    if (next?.id === "hero") document.getElementById("h-hero")?.focus({ preventScroll: true });
    else focused.blur();
  };

  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.target.classList.toggle("in", entry.isIntersecting)),
    { threshold: 0.25 },
  );
  sections.forEach((section) => observer.observe(section));
  cleanups.push(() => observer.disconnect());

  const goTo = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    let top = section.offsetTop;
    const scene = sceneOf(section);
    if (!flat && scene) {
      const [from, to] = JOURNEY.ranges[scene];
      const max = document.documentElement.scrollHeight - window.innerHeight;
      top = Math.min(max, ((from + to) / 2) * max);
    }
    window.scrollTo({ top, behavior: flat ? "auto" : "smooth" });
  };

  const main = document.getElementById("main");
  if (!flat && main) {
    listen(main, "focusin", (event) => {
      if (!(event.target instanceof Element)) return;
      const section = event.target.closest<HTMLElement>(".sec");
      if (!section || section === active || !sceneOf(section)) return;
      goTo(section.id);
    });
  }

  all<HTMLElement>("[data-go]").forEach((link) =>
    listen(link, "click", (event) => {
      event.preventDefault();
      const target = link.dataset.go;
      if (target) goTo(target);
    }),
  );
  listen(byId("toTop"), "click", () => {
    goTo("hero");
    document.getElementById("h-hero")?.focus({ preventScroll: true });
  });

  const status = byId("status");
  let statusTimer = 0;
  listen(byId("copyMail"), "click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = "Email copied!";
    } catch {
      status.textContent = "Could not copy.";
    }
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      status.textContent = "";
    }, 2600);
  });
  cleanups.push(() => window.clearTimeout(statusTimer));

  if (flat) {
    sections.forEach((section) => section.classList.add("in"));
    all(".jobs li,.groups li").forEach((item) => item.classList.add("act"));
  }

  return {
    sections,
    setActiveProgress,
    goTo,
    dispose: () => cleanups.splice(0).forEach((cleanup) => cleanup()),
  };
}

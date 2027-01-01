const EASE = "cubic-bezier(.23,1,.32,1)";
const NON_LATIN = /[^\u0020-\u024f]/;
const SCRIPT_HELLO =
  '<svg class="hsvg" viewBox="0 0 1000 320" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd9b0"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd3ff"/></linearGradient></defs><text x="500" y="232" text-anchor="middle">Hello</text></svg>';

interface HelloOptions {
  element: HTMLElement;
  words: string[];
  scriptFont: string;
  reducedMotion: boolean;
  signal: AbortSignal;
}

export function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

async function play(animation: Animation, signal: AbortSignal) {
  signal.throwIfAborted();
  await animation.finished;
}

export async function sayHello({ element, words, scriptFont, reducedMotion: reduced, signal }: HelloOptions) {
  await document.fonts.load(`400 100px ${scriptFont}`).catch(() => undefined);
  await wait(350, signal);
  for (let i = 0; i < words.length; i++) {
    const first = i === 0;
    const last = i === words.length - 1;
    element.getAnimations().forEach((animation) => animation.cancel());
    if (first || last) {
      element.classList.remove("ns");
      element.innerHTML = SCRIPT_HELLO;
      element.style.opacity = "1";
      element.querySelector("text")?.animate(
        [
          { strokeDashoffset: 3200, fillOpacity: 0 },
          { strokeDashoffset: 0, fillOpacity: 0, offset: 0.78 },
          { strokeDashoffset: 0, fillOpacity: 1 },
        ],
        { duration: reduced ? 10 : first ? 2600 : 2200, easing: "ease-in-out", fill: "forwards" },
      );
      await wait(reduced ? 200 : first ? 2900 : 2600, signal);
      if (!last) {
        await play(element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" }), signal);
      }
      continue;
    }
    element.textContent = words[i];
    element.classList.toggle("ns", NON_LATIN.test(words[i]));
    element.style.opacity = "0";
    await play(
      element.animate(
        [
          { opacity: 0, transform: "translateY(-58%)" },
          { opacity: 1, transform: "translateY(-62%)" },
        ],
        { duration: 280, easing: EASE, fill: "forwards" },
      ),
      signal,
    );
    await wait(360, signal);
    await play(
      element.animate(
        [
          { opacity: 1, transform: "translateY(-62%)" },
          { opacity: 0, transform: "translateY(-66%)" },
        ],
        { duration: 180, easing: "ease-in", fill: "forwards" },
      ),
      signal,
    );
  }
  await wait(500, signal);
  await play(
    element.animate(
      [
        { opacity: 1, transform: "translateY(-62%) scale(1)" },
        { opacity: 0, transform: "translateY(-62%) scale(1.04)" },
      ],
      { duration: 700, easing: EASE, fill: "forwards" },
    ),
    signal,
  );
}

interface Layer {
  height: [number, number];
  color: string;
  lit: number;
  alpha: number;
}

const LAYERS: Layer[] = [
  { height: [0.18, 0.42], color: "rgba(70,86,128,.78)", lit: 0.08, alpha: 0.35 },
  { height: [0.24, 0.55], color: "rgba(30,38,62,.8)", lit: 0.16, alpha: 0.6 },
  { height: [0.3, 0.72], color: "rgba(10,13,22,.86)", lit: 0.24, alpha: 0.85 },
];

function draw(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const ratio = Math.min(window.devicePixelRatio, 1.5) * 0.75;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w) return;
  canvas.width = (w * ratio) | 0;
  canvas.height = (h * ratio) | 0;
  const x = canvas.getContext("2d");
  if (!x) return;
  x.setTransform(ratio, 0, 0, ratio, 0, 0);
  const horizon = h * 0.66;
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const sky = x.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#0c1630");
  sky.addColorStop(0.45, "#28406e");
  sky.addColorStop(0.8, "#b9776a");
  sky.addColorStop(1, "#f2a66a");
  x.fillStyle = sky;
  x.fillRect(0, 0, w, horizon);
  const sunGlow = x.createRadialGradient(w * 0.5, horizon, 0, w * 0.5, horizon, w * 0.45);
  sunGlow.addColorStop(0, "rgba(255,214,160,.85)");
  sunGlow.addColorStop(0.25, "rgba(255,170,110,.35)");
  sunGlow.addColorStop(1, "rgba(255,150,90,0)");
  x.fillStyle = sunGlow;
  x.fillRect(0, 0, w, horizon + 40);
  x.fillStyle = "rgba(255,255,255,.55)";
  for (let i = 0; i < 60; i++) x.fillRect(rand() * w, rand() * h * 0.3, 1.2, 1.2);

  LAYERS.forEach((layer, index) => {
    let bx = -30;
    while (bx < w + 30) {
      const bw = w * (0.04 + rand() * 0.07);
      const bh = horizon * (layer.height[0] + rand() * (layer.height[1] - layer.height[0]));
      const y = horizon - bh + index * 8;
      const image = images[(rand() * 3) | 0];
      const stepped = rand() < 0.45;
      const stepWidth = bw * (0.45 + rand() * 0.3);
      const stepHeight = bh * (0.08 + rand() * 0.14);
      const stepX = bx + (bw - stepWidth) * rand();
      x.save();
      x.beginPath();
      x.rect(bx, y, bw, h - y);
      if (stepped) x.rect(stepX, y - stepHeight, stepWidth, stepHeight + 1);
      x.clip();
      if (image?.complete && image.naturalWidth) {
        const pattern = x.createPattern(image, "repeat");
        if (pattern) {
          const scale = (0.22 + index * 0.1) * (h / 900);
          pattern.setTransform(new DOMMatrix([scale, 0, 0, scale, bx, y]));
          x.fillStyle = pattern;
          x.fillRect(bx, y, bw, h - y);
        }
      }
      x.fillStyle = layer.color;
      x.fillRect(bx, y, bw, h - y);
      const cellWidth = 2 + index * 1.1;
      const cellHeight = 3 + index * 1.4;
      for (let wy = (stepped ? y - stepHeight : y) + 8; wy < horizon + index * 8; wy += cellHeight * 2.2) {
        for (let wx = bx + 5; wx < bx + bw - 5; wx += cellWidth * 2.2) {
          if (rand() >= layer.lit) continue;
          x.fillStyle =
            rand() < 0.85
              ? `rgba(255,${(185 + rand() * 50) | 0},${(110 + rand() * 50) | 0},${layer.alpha})`
              : `rgba(190,215,255,${layer.alpha})`;
          x.fillRect(wx, wy, cellWidth, cellHeight);
        }
      }
      x.restore();
      if (index > 0 && rand() < 0.3) {
        const ax = stepped ? stepX + stepWidth / 2 : bx + bw / 2;
        const top = stepped ? y - stepHeight : y;
        x.fillStyle = layer.color;
        x.fillRect(ax - 1, top - horizon * 0.05, 2, horizon * 0.05);
        x.fillStyle = "rgba(255,60,50,.9)";
        x.beginPath();
        x.arc(ax, top - horizon * 0.05, 2.2, 0, 7);
        x.fill();
      }
      bx += bw + rand() * w * 0.012;
    }
  });

  const street = x.createLinearGradient(0, horizon, 0, h);
  street.addColorStop(0, "#1a1d27");
  street.addColorStop(1, "#07080c");
  x.fillStyle = street;
  x.fillRect(0, horizon + 16, w, h);
  const haze = x.createLinearGradient(0, horizon - 60, 0, horizon + 40);
  haze.addColorStop(0, "rgba(255,170,120,0)");
  haze.addColorStop(0.6, "rgba(255,170,120,.22)");
  haze.addColorStop(1, "rgba(255,170,120,0)");
  x.fillStyle = haze;
  x.fillRect(0, horizon - 60, w, 100);

  x.globalCompositeOperation = "lighter";
  for (let i = 0; i < 70; i++) {
    const bx = rand() * w;
    const by = horizon + 20 + rand() * (h - horizon) * 0.9;
    const radius = 6 + rand() * 34 * (by / h);
    const k = rand();
    const rgb = k < 0.55 ? "255,190,120" : k < 0.8 ? "255,90,70" : "220,235,255";
    const alpha = 0.25 + rand() * 0.45;
    const bokeh = x.createRadialGradient(bx, by, 0, bx, by, radius);
    bokeh.addColorStop(0, `rgba(${rgb},${alpha})`);
    bokeh.addColorStop(0.7, `rgba(${rgb},${alpha * 0.6})`);
    bokeh.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = bokeh;
    x.beginPath();
    x.arc(bx, by, radius, 0, 7);
    x.fill();
  }
  for (let i = 0; i < 14; i++) {
    const lx = ((i + 0.5) / 14) * w;
    const ly = horizon + 12;
    const lamp = x.createRadialGradient(lx, ly, 0, lx, ly, 22);
    lamp.addColorStop(0, "rgba(255,215,160,.9)");
    lamp.addColorStop(1, "rgba(255,215,160,0)");
    x.fillStyle = lamp;
    x.beginPath();
    x.arc(lx, ly, 22, 0, 7);
    x.fill();
  }
  x.globalCompositeOperation = "source-over";
}

export function paintLoaderBackground(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => undefined;
  const images: HTMLImageElement[] = [];
  const redraw = () => draw(canvas, images);
  ["fac0", "fac1", "fac2"].forEach((name) => {
    const image = new Image();
    image.onload = redraw;
    image.src = `/journey/tex/${name}.jpg`;
    images.push(image);
  });
  redraw();
  window.addEventListener("resize", redraw);
  return () => {
    window.removeEventListener("resize", redraw);
    images.forEach((image) => (image.onload = null));
  };
}

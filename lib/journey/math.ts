export function smoothstep(edge0: number, edge1: number, value: number): number {
  const x = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return x * x * (3 - 2 * x);
}

export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

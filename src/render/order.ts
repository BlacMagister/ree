export function depthOrder<T extends { y: number }, U extends { y: number }>(
  actors: readonly T[],
  hero: U,
) {
  return [...actors, hero].sort((a, b) => a.y - b.y);
}
export function slot(index: number, capacity: number) {
  return index % capacity;
}
export function facingFrame(angle: number, count: number) {
  const frame = Math.round((angle * count) / (2 * Math.PI));
  return ((frame % count) + count) % count;
}

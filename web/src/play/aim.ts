// The photo always fills the w×h stage (cover × zoom). The chosen spot, given as fractions of the image,
// is pulled as close to the middle as the photo allows, and the board is drawn wherever the spot ends up.
export function place(w: number, h: number, iw: number, ih: number, spot = { x: 0.5, y: 0.5 }, zoom = 1) {
  const scale = Math.max(w / iw, h / ih) * zoom, width = iw * scale, height = ih * scale;
  const left = Math.min(0, Math.max(w - width, w / 2 - spot.x * width));
  const top = Math.min(0, Math.max(h - height, h / 2 - spot.y * height));
  return { scale, width, height, left, top, cx: left + spot.x * width, cy: top + spot.y * height };
}

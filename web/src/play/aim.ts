// Her photo inside a round board of diameter `d`: scaled to cover the circle × zoom, with `spot` (fractions of the image) at the centre.
export function placeOnBoard(d: number, iw: number, ih: number, spot = { x: 0.5, y: 0.5 }, zoom = 1) {
  const scale = Math.max(d / iw, d / ih) * zoom, width = iw * scale, height = ih * scale;
  return { scale, width, height, left: d / 2 - spot.x * width, top: d / 2 - spot.y * height };
}

import type { MaskDef } from '@shared/types/imageProgram';

export type MaskFn = (programX: number, programY: number) => boolean;

export function makeMaskFn(mask: MaskDef): MaskFn {
  if (mask.type === 'rect') {
    return (x, y) =>
      x >= mask.x &&
      x < mask.x + mask.width &&
      y >= mask.y &&
      y < mask.y + mask.height;
  }
  if (mask.type === 'circle') {
    return (x, y) => {
      const dx = x - mask.cx;
      const dy = y - mask.cy;
      return dx * dx + dy * dy <= mask.r * mask.r;
    };
  }
  if (mask.type === 'ellipse') {
    return (x, y) => {
      const dx = (x - mask.cx) / mask.rx;
      const dy = (y - mask.cy) / mask.ry;
      return dx * dx + dy * dy <= 1;
    };
  }
  return (x, y) => pointInPolygon(x, y, mask.points);
}

export function pointInPolygon(
  x: number,
  y: number,
  points: { x: number; y: number }[]
): boolean {
  if (points.length < 3) return false;
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i].x;
    const yi = points[i].y;
    const xj = points[j].x;
    const yj = points[j].y;
    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
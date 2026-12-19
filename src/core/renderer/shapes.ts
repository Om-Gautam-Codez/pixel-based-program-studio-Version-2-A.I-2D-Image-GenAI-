import { PixelBuffer } from './RenderContext';
import { blendPixels } from './layerCompositor';
import {
  invertMatrix,
  applyPoint,
  IDENTITY,
  Matrix2D,
  makeTransform
} from './transforms';
import { makeMaskFn, MaskFn, pointInPolygon } from './masks';
import type { MaskDef, Transform } from '@shared/types/imageProgram';
import type { RGBA } from '@shared/utils/color';

const AA = 4;
const AA_STEP = 1 / AA;
const AA_COUNT = AA * AA;

export interface ShapeSpec {
  bbox: { minX: number; minY: number; maxX: number; maxY: number };
  inside: (lx: number, ly: number) => boolean;
}

export interface DrawOptions {
  scale: number;
  transform?: Transform;
  opacity: number;
  mask?: MaskDef;
  matrix?: Matrix2D;
}

/**
 * Draws an antialiased shape into a buffer.
 *
 * Pipeline per sample point:
 *   1. world pixel (wx, wy) -> program coords (wx/scale, wy/scale)
 *   2. mask test in program coords
 *   3. inverse-transform to local shape coords
 *   4. shape inside test
 *   5. accumulate coverage
 */
export function drawShapeToBuffer(
  buffer: PixelBuffer,
  shape: ShapeSpec,
  color: RGBA,
  options: DrawOptions
): void {
  const { scale } = options;
  const opacity = options.opacity;
  if (opacity <= 0) return;

  const finalMatrix: Matrix2D = options.matrix ?? makeTransform(options.transform);
  const inv = invertMatrix(finalMatrix);

  const corners = [
    applyPoint(finalMatrix, shape.bbox.minX, shape.bbox.minY),
    applyPoint(finalMatrix, shape.bbox.maxX, shape.bbox.minY),
    applyPoint(finalMatrix, shape.bbox.minX, shape.bbox.maxY),
    applyPoint(finalMatrix, shape.bbox.maxX, shape.bbox.maxY)
  ];
  let wMinX = Infinity;
  let wMinY = Infinity;
  let wMaxX = -Infinity;
  let wMaxY = -Infinity;
  for (const c of corners) {
    if (c.x < wMinX) wMinX = c.x;
    if (c.y < wMinY) wMinY = c.y;
    if (c.x > wMaxX) wMaxX = c.x;
    if (c.y > wMaxY) wMaxY = c.y;
  }

  const pxMinX = Math.max(0, Math.floor(wMinX * scale));
  const pyMinY = Math.max(0, Math.floor(wMinY * scale));
  const pxMaxX = Math.min(buffer.width - 1, Math.ceil(wMaxX * scale));
  const pyMaxY = Math.min(buffer.height - 1, Math.ceil(wMaxY * scale));
  if (pxMinX > pxMaxX || pyMinY > pyMaxY) return;

  const maskFn: MaskFn | null = options.mask ? makeMaskFn(options.mask) : null;

  for (let py = pyMinY; py <= pyMaxY; py++) {
    for (let px = pxMinX; px <= pxMaxX; px++) {
      let hit = 0;
      for (let sy = 0; sy < AA; sy++) {
        for (let sx = 0; sx < AA; sx++) {
          const wx = px + (sx + 0.5) * AA_STEP;
          const wy = py + (sy + 0.5) * AA_STEP;
          const progX = wx / scale;
          const progY = wy / scale;
          if (maskFn && !maskFn(progX, progY)) continue;
          const lx = inv.a * progX + inv.c * progY + inv.e;
          const ly = inv.b * progX + inv.d * progY + inv.f;
          if (shape.inside(lx, ly)) hit++;
        }
      }
      if (hit === 0) continue;
      const coverage = hit / AA_COUNT;
      const src: RGBA = {
        r: color.r,
        g: color.g,
        b: color.b,
        a: color.a * coverage * opacity
      };
      const dst = buffer.getPixel(px, py);
      buffer.setPixel(px, py, blendPixels(src, dst, 1, 'source-over'));
    }
  }
}

// ---- Shape predicates (local coords) ----

export function roundedRectInside(
  x: number,
  y: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  radius: number
): boolean {
  if (x < rx || x >= rx + rw || y < ry || y >= ry + rh) return false;
  if (radius <= 0 || rw <= 0 || rh <= 0) return true;
  const r = Math.min(radius, rw / 2, rh / 2);
  if (x >= rx + r && x <= rx + rw - r) return true;
  if (y >= ry + r && y <= ry + rh - r) return true;
  let cx: number;
  let cy: number;
  if (x < rx + r) cx = rx + r;
  else cx = rx + rw - r;
  if (y < ry + r) cy = ry + r;
  else cy = ry + rh - r;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

export function circleInside(
  x: number,
  y: number,
  cx: number,
  cy: number,
  r: number
): boolean {
  if (r <= 0) return false;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

export function ellipseInside(
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): boolean {
  if (rx <= 0 || ry <= 0) return false;
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

export function lineInside(
  x: number,
  y: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number
): boolean {
  const half = thickness / 2;
  if (half <= 0) return false;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  let t = 0;
  if (lenSq > 0) {
    t = ((x - x1) * dx + (y - y1) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
  }
  const px = x1 + t * dx;
  const py = y1 + t * dy;
  const ddx = x - px;
  const ddy = y - py;
  return ddx * ddx + ddy * ddy <= half * half;
}

export function polygonInside(
  x: number,
  y: number,
  points: { x: number; y: number }[]
): boolean {
  return pointInPolygon(x, y, points);
}

export function circleStrokeInside(
  x: number,
  y: number,
  cx: number,
  cy: number,
  r: number,
  sw: number
): boolean {
  const outer = r + sw / 2;
  const inner = Math.max(0, r - sw / 2);
  const dx = x - cx;
  const dy = y - cy;
  const d2 = dx * dx + dy * dy;
  return d2 <= outer * outer && d2 >= inner * inner;
}

export function rectStrokeInside(
  x: number,
  y: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  radius: number,
  sw: number
): boolean {
  const outer = roundedRectInside(
    x,
    y,
    rx - sw / 2,
    ry - sw / 2,
    rw + sw,
    rh + sw,
    radius + sw / 2
  );
  if (!outer) return false;
  const innerW = rw - sw;
  const innerH = rh - sw;
  if (innerW <= 0 || innerH <= 0) return true;
  const inner = roundedRectInside(
    x,
    y,
    rx + sw / 2,
    ry + sw / 2,
    innerW,
    innerH,
    Math.max(0, radius - sw / 2)
  );
  return !inner;
}

export function ellipseStrokeInside(
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sw: number
): boolean {
  const outer = ellipseInside(x, y, cx, cy, rx + sw / 2, ry + sw / 2);
  if (!outer) return false;
  const innerRx = rx - sw / 2;
  const innerRy = ry - sw / 2;
  if (innerRx <= 0 || innerRy <= 0) return true;
  return !ellipseInside(x, y, cx, cy, innerRx, innerRy);
}
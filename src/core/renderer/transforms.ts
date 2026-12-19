import type { Transform } from '@shared/types/imageProgram';

export interface Matrix2D {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export const IDENTITY: Matrix2D = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

export function makeTransform(t?: Transform): Matrix2D {
  if (!t) return { ...IDENTITY };
  const rot = t.rot ?? 0;
  const sx = t.sx ?? 1;
  const sy = t.sy ?? 1;
  const tx = t.tx ?? 0;
  const ty = t.ty ?? 0;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return {
    a: cos * sx,
    b: sin * sx,
    c: -sin * sy,
    d: cos * sy,
    e: tx,
    f: ty
  };
}

export function invertMatrix(m: Matrix2D): Matrix2D {
  const det = m.a * m.d - m.b * m.c;
  if (Math.abs(det) < 1e-12) return { ...IDENTITY };
  const inv = 1 / det;
  return {
    a: m.d * inv,
    b: -m.b * inv,
    c: -m.c * inv,
    d: m.a * inv,
    e: (m.c * m.f - m.d * m.e) * inv,
    f: (m.b * m.e - m.a * m.f) * inv
  };
}

export function applyPoint(
  m: Matrix2D,
  x: number,
  y: number
): { x: number; y: number } {
  return {
    x: m.a * x + m.c * y + m.e,
    y: m.b * x + m.d * y + m.f
  };
}
import type { BlendMode } from '@shared/types/imageProgram';
import type { RGBA } from '@shared/utils/color';
import { PixelBuffer } from './RenderContext';

/**
 * Porter-Duff "source-over" with pluggable RGB blend functions.
 * All channels internally normalized to [0, 1]; results rounded back to 8-bit.
 */
export function blendPixels(
  src: RGBA,
  dst: RGBA,
  srcAlphaMul: number,
  mode: BlendMode
): RGBA {
  const sa = (src.a / 255) * srcAlphaMul;
  const da = dst.a / 255;
  if (sa <= 0) return dst;

  const sr = src.r / 255;
  const sg = src.g / 255;
  const sb = src.b / 255;
  const dr = dst.r / 255;
  const dg = dst.g / 255;
  const db = dst.b / 255;

  let br = sr;
  let bg = sg;
  let bb = sb;
  if (mode === 'multiply') {
    br = sr * dr;
    bg = sg * dg;
    bb = sb * db;
  } else if (mode === 'screen') {
    br = 1 - (1 - sr) * (1 - dr);
    bg = 1 - (1 - sg) * (1 - dg);
    bb = 1 - (1 - sb) * (1 - db);
  } else if (mode === 'overlay') {
    br = dr < 0.5 ? 2 * sr * dr : 1 - 2 * (1 - sr) * (1 - dr);
    bg = dg < 0.5 ? 2 * sg * dg : 1 - 2 * (1 - sg) * (1 - dg);
    bb = db < 0.5 ? 2 * sb * db : 1 - 2 * (1 - sb) * (1 - db);
  }

  const outA = sa + da * (1 - sa);
  if (outA <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  const outR = (br * sa + dr * da * (1 - sa)) / outA;
  const outG = (bg * sa + dg * da * (1 - sa)) / outA;
  const outB = (bb * sa + db * da * (1 - sa)) / outA;
  return {
    r: Math.round(outR * 255),
    g: Math.round(outG * 255),
    b: Math.round(outB * 255),
    a: Math.round(outA * 255)
  };
}

export function compositeLayer(
  dst: PixelBuffer,
  src: PixelBuffer,
  opacity: number,
  mode: BlendMode
): void {
  if (opacity <= 0) return;
  const w = dst.width;
  const h = dst.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = src.getPixel(x, y);
      if (s.a === 0) continue;
      const d = dst.getPixel(x, y);
      dst.setPixel(x, y, blendPixels(s, d, opacity, mode));
    }
  }
}
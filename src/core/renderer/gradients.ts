import { PixelBuffer } from './RenderContext';
import { blendPixels } from './layerCompositor';
import { parseColor, RGBA } from '@shared/utils/color';
import type {
  LinearGradientCommand,
  RadialGradientCommand
} from '@shared/types/imageProgram';

interface Stop {
  offset: number;
  color: RGBA;
}

function prepareStops(
  stops: { offset: number; color: string }[]
): Stop[] {
  return stops
    .map((s) => ({ offset: s.offset, color: parseColor(s.color) }))
    .sort((a, b) => a.offset - b.offset);
}

function sampleGradient(stops: Stop[], t: number): RGBA {
  if (stops.length === 0) return { r: 0, g: 0, b: 0, a: 0 };
  if (t <= stops[0].offset) return stops[0].color;
  const last = stops[stops.length - 1];
  if (t >= last.offset) return last.color;
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i].offset) {
      const a = stops[i - 1];
      const b = stops[i];
      const range = b.offset - a.offset;
      const lt = range > 0 ? (t - a.offset) / range : 0;
      return {
        r: a.color.r + (b.color.r - a.color.r) * lt,
        g: a.color.g + (b.color.g - a.color.g) * lt,
        b: a.color.b + (b.color.b - a.color.b) * lt,
        a: a.color.a + (b.color.a - a.color.a) * lt
      };
    }
  }
  return last.color;
}

export function executeLinearGradient(
  buffer: PixelBuffer,
  cmd: LinearGradientCommand,
  scale: number
): void {
  const stops = prepareStops(cmd.stops);
  if (stops.length === 0) return;
  const opacity = cmd.opacity ?? 1;
  if (opacity <= 0) return;

  const dx = cmd.x1 - cmd.x0;
  const dy = cmd.y1 - cmd.y0;
  const lenSq = dx * dx + dy * dy;

  const w = buffer.width;
  const h = buffer.height;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const progX = (px + 0.5) / scale;
      const progY = (py + 0.5) / scale;
      let t = 0;
      if (lenSq > 0) {
        t = ((progX - cmd.x0) * dx + (progY - cmd.y0) * dy) / lenSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
      }
      const color = sampleGradient(stops, t);
      const dst = buffer.getPixel(px, py);
      buffer.setPixel(
        px,
        py,
        blendPixels(
          { r: color.r, g: color.g, b: color.b, a: color.a * opacity },
          dst,
          1,
          'source-over'
        )
      );
    }
  }
}

export function executeRadialGradient(
  buffer: PixelBuffer,
  cmd: RadialGradientCommand,
  scale: number
): void {
  const stops = prepareStops(cmd.stops);
  if (stops.length === 0) return;
  const opacity = cmd.opacity ?? 1;
  if (opacity <= 0) return;

  const w = buffer.width;
  const h = buffer.height;
  const r = cmd.r;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const progX = (px + 0.5) / scale;
      const progY = (py + 0.5) / scale;
      const dx = progX - cmd.cx;
      const dy = progY - cmd.cy;
      let t = 0;
      if (r > 0) {
        t = Math.sqrt(dx * dx + dy * dy) / r;
        if (t > 1) t = 1;
      }
      const color = sampleGradient(stops, t);
      const dst = buffer.getPixel(px, py);
      buffer.setPixel(
        px,
        py,
        blendPixels(
          { r: color.r, g: color.g, b: color.b, a: color.a * opacity },
          dst,
          1,
          'source-over'
        )
      );
    }
  }
}
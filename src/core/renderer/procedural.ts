import { PixelBuffer } from './RenderContext';
import { blendPixels } from './layerCompositor';
import { SeededRNG } from './rng';
import type { NoiseCommand } from '@shared/types/imageProgram';

export function executeNoise(
  buffer: PixelBuffer,
  cmd: NoiseCommand,
  scale: number,
  programSeed: number
): void {
  const rng = new SeededRNG(cmd.seed ?? programSeed);
  const intensity = cmd.intensity ?? 1;
  const opacity = cmd.opacity ?? 1;
  if (opacity <= 0) return;

  const wMinX = Math.max(0, Math.round(cmd.x * scale));
  const wMinY = Math.max(0, Math.round(cmd.y * scale));
  const wMaxX = Math.min(
    buffer.width,
    Math.round((cmd.x + cmd.width) * scale)
  );
  const wMaxY = Math.min(
    buffer.height,
    Math.round((cmd.y + cmd.height) * scale)
  );
  if (wMinX >= wMaxX || wMinY >= wMaxY) return;

  for (let y = wMinY; y < wMaxY; y++) {
    for (let x = wMinX; x < wMaxX; x++) {
      const n = rng.next();
      const v = Math.round(n * 255 * intensity);
      const dst = buffer.getPixel(x, y);
      const src = { r: v, g: v, b: v, a: 255 * opacity };
      buffer.setPixel(x, y, blendPixels(src, dst, 1, 'source-over'));
    }
  }
}
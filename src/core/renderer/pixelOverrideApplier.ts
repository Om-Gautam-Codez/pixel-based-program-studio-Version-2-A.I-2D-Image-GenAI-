import { PixelBuffer } from './RenderContext';
import { parseColor } from '@shared/utils/color';
import type { PixelOverride } from '@shared/types/imageProgram';

export function applyPixelOverrides(
  buffer: PixelBuffer,
  overrides: PixelOverride[],
  scale: number
): void {
  for (const ov of overrides) {
    const wx = Math.round(ov.x * scale);
    const wy = Math.round(ov.y * scale);
    const color = parseColor(ov.color);
    buffer.setPixel(wx, wy, color);
  }
}
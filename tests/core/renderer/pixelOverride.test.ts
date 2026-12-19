import { describe, it, expect } from 'vitest';
import { Renderer } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

describe('Renderer pixel overrides', () => {
  it('applies overrides after all layers', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 10, height: 10 },
      seed: 1,
      layers: [
        { name: 'l', commands: [{ op: 'clear', color: '#FFFFFF' }] }
      ],
      pixelOverrides: [{ x: 5, y: 5, color: '#FF0000FF' }]
    };
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(5, 5)).toEqual({ r: 255, g: 0, b: 0, a: 255 });
    expect(result.buffer.getPixel(4, 5)).toEqual({ r: 255, g: 255, b: 255, a: 255 });
  });

  it('overrides are exact even when multiple layers overlap', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 10, height: 10 },
      seed: 1,
      layers: [
        { name: 'a', commands: [{ op: 'clear', color: '#FF0000' }] },
        { name: 'b', commands: [{ op: 'clear', color: '#00FF00' }] }
      ],
      pixelOverrides: [{ x: 3, y: 7, color: '#123456' }]
    };
    const result = Renderer.render(p);
    const px = result.buffer.getPixel(3, 7);
    expect(px.r).toBe(0x12);
    expect(px.g).toBe(0x34);
    expect(px.b).toBe(0x56);
    expect(px.a).toBe(255);
  });

  it('silently skips out-of-bounds overrides', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 5, height: 5 },
      seed: 1,
      layers: [{ name: 'l', commands: [{ op: 'clear', color: '#FFFFFF' }] }],
      pixelOverrides: [{ x: 999, y: 999, color: '#FF0000' }]
    };
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(0, 0).r).toBe(255);
  });
});
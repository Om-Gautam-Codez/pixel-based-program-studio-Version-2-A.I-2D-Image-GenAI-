import { describe, it, expect } from 'vitest';
import { Renderer } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

function makeProgram(overrides: Partial<ImageProgram> = {}): ImageProgram {
  return {
    version: '1.0',
    canvas: { width: 4, height: 4 },
    seed: 1,
    layers: [],
    pixelOverrides: [],
    ...overrides
  };
}

describe('Renderer basic', () => {
  it('renders a 1x1 canvas', () => {
    const program = makeProgram({
      canvas: { width: 1, height: 1 },
      layers: [{ name: 'l', commands: [{ op: 'clear', color: '#FF0000' }] }]
    });
    const result = Renderer.render(program);
    expect(result.buffer.width).toBe(1);
    expect(result.buffer.height).toBe(1);
    const px = result.buffer.getPixel(0, 0);
    expect(px).toEqual({ r: 255, g: 0, b: 0, a: 255 });
  });

  it('produces an exact pixel at a known location', () => {
    const program = makeProgram({
      canvas: { width: 8, height: 8 },
      layers: [
        {
          name: 'l',
          commands: [{ op: 'pixel', x: 5, y: 3, color: '#00FF00FF' }]
        }
      ]
    });
    const result = Renderer.render(program);
    expect(result.buffer.getPixel(5, 3)).toEqual({ r: 0, g: 255, b: 0, a: 255 });
    expect(result.buffer.getPixel(0, 0).a).toBe(0);
    expect(result.buffer.getPixel(7, 7).a).toBe(0);
  });

  it('fills background color', () => {
    const program = makeProgram({
      canvas: { width: 4, height: 4, background: '#123456' },
      layers: []
    });
    const result = Renderer.render(program);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const px = result.buffer.getPixel(x, y);
        expect(px.r).toBe(0x12);
        expect(px.g).toBe(0x34);
        expect(px.b).toBe(0x56);
        expect(px.a).toBe(255);
      }
    }
  });

  it('renders at reduced scale', () => {
    const program = makeProgram({
      canvas: { width: 10, height: 10 },
      layers: [{ name: 'l', commands: [{ op: 'clear', color: '#FF0000' }] }]
    });
    const result = Renderer.render(program, { scale: 0.5 });
    expect(result.buffer.width).toBe(5);
    expect(result.buffer.height).toBe(5);
    expect(result.buffer.getPixel(2, 2)).toEqual({ r: 255, g: 0, b: 0, a: 255 });
  });
});
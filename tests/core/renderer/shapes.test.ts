import { describe, it, expect } from 'vitest';
import { Renderer } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

function program(width: number, height: number, commands: any[]): ImageProgram {
  return {
    version: '1.0',
    canvas: { width, height },
    seed: 1,
    layers: [{ name: 'l', commands }],
    pixelOverrides: []
  };
}

describe('Renderer shapes', () => {
  it('draws a solid rectangle', () => {
    const p = program(100, 100, [
      { op: 'rectangle', x: 10, y: 10, width: 50, height: 50, fill: '#FF0000' }
    ]);
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(30, 30)).toEqual({ r: 255, g: 0, b: 0, a: 255 });
    expect(result.buffer.getPixel(5, 5).a).toBe(0);
    expect(result.buffer.getPixel(80, 80).a).toBe(0);
  });

  it('draws a solid circle', () => {
    const p = program(100, 100, [
      { op: 'circle', cx: 50, cy: 50, r: 20, fill: '#00FF00' }
    ]);
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(50, 50)).toEqual({ r: 0, g: 255, b: 0, a: 255 });
    expect(result.buffer.getPixel(0, 0).a).toBe(0);
  });

  it('draws a solid ellipse', () => {
    const p = program(100, 100, [
      { op: 'ellipse', cx: 50, cy: 50, rx: 30, ry: 15, fill: '#0000FF' }
    ]);
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(50, 50)).toEqual({ r: 0, g: 0, b: 255, a: 255 });
    expect(result.buffer.getPixel(50, 0).a).toBe(0);
    expect(result.buffer.getPixel(0, 50).a).toBe(0);
  });

  it('draws a line', () => {
    const p = program(100, 100, [
      { op: 'line', x1: 10, y1: 50, x2: 90, y2: 50, stroke: '#FFFFFF', strokeWidth: 4 }
    ]);
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(50, 50)).toEqual({ r: 255, g: 255, b: 255, a: 255 });
    expect(result.buffer.getPixel(50, 0).a).toBe(0);
  });

  it('draws a polygon', () => {
    const p = program(100, 100, [
      {
        op: 'polygon',
        points: [
          { x: 20, y: 20 },
          { x: 80, y: 20 },
          { x: 50, y: 80 }
        ],
        fill: '#FFFF00'
      }
    ]);
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(50, 40)).toEqual({ r: 255, g: 255, b: 0, a: 255 });
    expect(result.buffer.getPixel(0, 0).a).toBe(0);
  });

  it('draws a pixel block exactly', () => {
    const p = program(20, 20, [
      { op: 'pixelBlock', x: 5, y: 5, width: 5, height: 5, color: '#ABCDEF' }
    ]);
    const result = Renderer.render(p);
    for (let y = 5; y < 10; y++) {
      for (let x = 5; x < 10; x++) {
        const px = result.buffer.getPixel(x, y);
        expect(px.r).toBe(0xAB);
        expect(px.g).toBe(0xCD);
        expect(px.b).toBe(0xEF);
        expect(px.a).toBe(255);
      }
    }
    expect(result.buffer.getPixel(4, 4).a).toBe(0);
  });
});
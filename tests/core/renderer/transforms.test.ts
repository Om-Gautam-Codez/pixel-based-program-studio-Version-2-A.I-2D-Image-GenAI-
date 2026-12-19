import { describe, it, expect } from 'vitest';
import { Renderer } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

describe('Renderer transforms', () => {
  it('translates a rectangle', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 100, height: 100 },
      seed: 1,
      layers: [
        {
          name: 'l',
          commands: [
            {
              op: 'rectangle',
              x: 0,
              y: 0,
              width: 10,
              height: 10,
              fill: '#FF0000',
              transform: { tx: 50, ty: 50 }
            }
          ]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(55, 55).r).toBe(255);
    expect(result.buffer.getPixel(55, 55).a).toBe(255);
    expect(result.buffer.getPixel(5, 5).a).toBe(0);
  });

  it('scales a rectangle', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 100, height: 100 },
      seed: 1,
      layers: [
        {
          name: 'l',
          commands: [
            {
              op: 'rectangle',
              x: 10,
              y: 10,
              width: 10,
              height: 10,
              fill: '#00FF00',
              transform: { sx: 2, sy: 2, tx: 10, ty: 10 }
            }
          ]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    // Local (10,10) -> world (30,30); local (20,20) -> world (50,50).
    // World rect occupies X in [30,50], Y in [30,50]; (40,40) is the center.
    expect(result.buffer.getPixel(40, 40).g).toBe(255);
    // (20,20) maps to local (5,5) — outside the rect at (10,10) size 10x10.
    expect(result.buffer.getPixel(20, 20).a).toBe(0);
  });

  it('rotates a rectangle 90 degrees', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 100, height: 100 },
      seed: 1,
      layers: [
        {
          name: 'l',
          commands: [
            {
              op: 'rectangle',
              x: -20,
              y: -5,
              width: 40,
              height: 10,
              fill: '#0000FF',
              transform: { tx: 50, ty: 50, rot: Math.PI / 2 }
            }
          ]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    // Local rect corners (-20,-5) and (20,5) become world
    // (55,30) / (45,70) after rotate + translate => world rect X in [45,55],
    // Y in [30,70]. Center (50,50) is safely inside.
    expect(result.buffer.getPixel(50, 50).b).toBe(255);
    // (50,20) is above the rect; (20,50) is left of it.
    expect(result.buffer.getPixel(50, 20).a).toBe(0);
    expect(result.buffer.getPixel(20, 50).a).toBe(0);
  });
});
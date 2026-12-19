import { describe, it, expect } from 'vitest';
import { Renderer } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

describe('Renderer layers', () => {
  it('stacks layers bottom to top', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 10, height: 10 },
      seed: 1,
      layers: [
        { name: 'bottom', commands: [{ op: 'clear', color: '#FF0000' }] },
        { name: 'top', commands: [{ op: 'clear', color: '#0000FF' }] }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(5, 5)).toEqual({ r: 0, g: 0, b: 255, a: 255 });
  });

  it('skips hidden layers', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 10, height: 10 },
      seed: 1,
      layers: [
        { name: 'a', commands: [{ op: 'clear', color: '#FF0000' }] },
        {
          name: 'b',
          visible: false,
          commands: [{ op: 'clear', color: '#00FF00' }]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    expect(result.buffer.getPixel(5, 5).r).toBe(255);
    expect(result.buffer.getPixel(5, 5).g).toBe(0);
  });
});
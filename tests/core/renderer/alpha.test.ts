import { describe, it, expect } from 'vitest';
import { Renderer } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

describe('Renderer alpha', () => {
  it('blends a 50% opaque layer over an opaque background', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 10, height: 10 },
      seed: 1,
      layers: [
        { name: 'bg', commands: [{ op: 'clear', color: '#FF0000' }] },
        {
          name: 'fg',
          opacity: 0.5,
          commands: [{ op: 'clear', color: '#0000FF' }]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    const px = result.buffer.getPixel(5, 5);
    expect(px.a).toBe(255);
    expect(px.r).toBeGreaterThan(120);
    expect(px.r).toBeLessThan(136);
    expect(px.g).toBe(0);
    expect(px.b).toBeGreaterThan(120);
    expect(px.b).toBeLessThan(136);
  });

  it('honors command-level opacity', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 10, height: 10 },
      seed: 1,
      layers: [
        { name: 'bg', commands: [{ op: 'clear', color: '#FFFFFF' }] },
        {
          name: 'fg',
          commands: [
            { op: 'clear', color: '#000000', opacity: 0.5 }
          ]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    const px = result.buffer.getPixel(5, 5);
    expect(px.r).toBeGreaterThan(120);
    expect(px.r).toBeLessThan(136);
  });
});
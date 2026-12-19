import { describe, it, expect } from 'vitest';
import { Renderer } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

describe('Renderer gradients', () => {
  it('renders a horizontal linear gradient', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 100, height: 100 },
      seed: 1,
      layers: [
        {
          name: 'l',
          commands: [
            {
              op: 'linearGradient',
              x0: 0,
              y0: 0,
              x1: 100,
              y1: 0,
              stops: [
                { offset: 0, color: '#FF0000' },
                { offset: 1, color: '#0000FF' }
              ]
            }
          ]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    const left = result.buffer.getPixel(0, 50);
    const right = result.buffer.getPixel(99, 50);
    expect(left.r).toBeGreaterThan(200);
    expect(left.b).toBeLessThan(50);
    expect(right.b).toBeGreaterThan(200);
    expect(right.r).toBeLessThan(50);
  });

  it('renders a radial gradient', () => {
    const p: ImageProgram = {
      version: '1.0',
      canvas: { width: 100, height: 100 },
      seed: 1,
      layers: [
        {
          name: 'l',
          commands: [
            {
              op: 'radialGradient',
              cx: 50,
              cy: 50,
              r: 50,
              stops: [
                { offset: 0, color: '#FFFFFF' },
                { offset: 1, color: '#000000' }
              ]
            }
          ]
        }
      ],
      pixelOverrides: []
    };
    const result = Renderer.render(p);
    const center = result.buffer.getPixel(50, 50);
    const corner = result.buffer.getPixel(0, 0);
    expect(center.r).toBeGreaterThan(230);
    expect(corner.r).toBeLessThan(30);
  });
});
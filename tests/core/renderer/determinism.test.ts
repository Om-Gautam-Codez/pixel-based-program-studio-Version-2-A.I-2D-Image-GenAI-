import { describe, it, expect } from 'vitest';
import { Renderer, RENDERER_VERSION } from '@core/renderer/Renderer';
import type { ImageProgram } from '@shared/types/imageProgram';

function program(seed: number): ImageProgram {
  return {
    version: '1.0',
    canvas: { width: 64, height: 64 },
    seed,
    layers: [
      {
        name: 'noise',
        commands: [
          {
            op: 'noise',
            x: 0,
            y: 0,
            width: 64,
            height: 64,
            seed
          }
        ]
      }
    ],
    pixelOverrides: []
  };
}

describe('Renderer determinism', () => {
  it('renders the same program twice identically', () => {
    const p = program(42);
    const a = Renderer.render(p);
    const b = Renderer.render(p);
    expect(a.buffer.width).toBe(b.buffer.width);
    expect(a.buffer.height).toBe(b.buffer.height);
    for (let i = 0; i < a.buffer.data.length; i++) {
      if (a.buffer.data[i] !== b.buffer.data[i]) {
        throw new Error(`Mismatch at byte ${i}: ${a.buffer.data[i]} vs ${b.buffer.data[i]}`);
      }
    }
  });

  it('produces different pixels for different seeds (noise)', () => {
    const a = Renderer.render(program(1));
    const b = Renderer.render(program(2));
    let diffCount = 0;
    for (let i = 0; i < a.buffer.data.length; i++) {
      if (a.buffer.data[i] !== b.buffer.data[i]) diffCount++;
    }
    expect(diffCount).toBeGreaterThan(0);
  });

  it('RENDERER_VERSION is a non-empty string', () => {
    expect(typeof RENDERER_VERSION).toBe('string');
    expect(RENDERER_VERSION.length).toBeGreaterThan(0);
  });
});
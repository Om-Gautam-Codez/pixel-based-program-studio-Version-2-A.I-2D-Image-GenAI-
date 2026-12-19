import { describe, it, expect } from 'vitest';
import { validateVisualSpec } from '@core/visual-spec/validator';
import type { VisualSpec } from '@shared/types/visualSpec';

function makeSpec(overrides: Partial<VisualSpec> = {}): VisualSpec {
  return {
    version: '1.0',
    summary: 'Test',
    canvas: { width: 100, height: 100 },
    palette: ['#FF0000'],
    subjects: [],
    ...overrides
  };
}

describe('validateVisualSpec', () => {
  it('accepts a minimal valid spec', () => {
    const result = validateVisualSpec(makeSpec());
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it('rejects missing version', () => {
    const spec = makeSpec();
    (spec as any).version = undefined;
    const result = validateVisualSpec(spec);
    expect(result.valid).toBe(false);
  });

  it('rejects invalid palette colors', () => {
    const spec = makeSpec({ palette: ['#FF0000', 'not-a-color'] });
    const result = validateVisualSpec(spec);
    expect(result.valid).toBe(false);
    expect(result.issues[0].code).toBe('INVALID_COLOR');
  });

  it('accepts valid subjects', () => {
    const spec = makeSpec({
      subjects: [
        { id: '1', name: 'Box', kind: 'rectangle', color: '#00FF00', x: 10, y: 10, width: 50, height: 50 }
      ]
    });
    const result = validateVisualSpec(spec);
    expect(result.valid).toBe(true);
  });

  it('rejects subject missing required geometry', () => {
    const spec = makeSpec({
      subjects: [
        { id: '1', name: 'Box', kind: 'rectangle', color: '#00FF00', x: 10, y: 10 } // missing width/height
      ]
    });
    const result = validateVisualSpec(spec);
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBe(2);
  });
});
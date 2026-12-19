import { describe, it, expect } from 'vitest';
import { validateProgram } from '@core/image-program/validator';
import {
  createEmptyProgram,
  createSampleGradientProgram,
  createSampleGeometricProgram
} from '@core/image-program/defaults';
import { parseProgramText, stringifyProgram } from '@core/image-program/parser';

describe('validateProgram', () => {
  it('accepts a minimal valid program', () => {
    const result = validateProgram(createEmptyProgram(10, 10, 1));
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it('accepts the sample gradient program', () => {
    const result = validateProgram(createSampleGradientProgram());
    expect(result.valid).toBe(true);
  });

  it('accepts the sample geometric program', () => {
    const result = validateProgram(createSampleGeometricProgram());
    expect(result.valid).toBe(true);
  });

  it('rejects non-object input', () => {
    const result = validateProgram(42);
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.code).toBe('INVALID_PROGRAM');
  });

  it('rejects wrong version', () => {
    const p = { ...createEmptyProgram(), version: '2.0' };
    const result = validateProgram(p);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === 'UNSUPPORTED_VERSION')).toBe(true);
  });

  it('rejects invalid canvas width', () => {
    const p = {
      ...createEmptyProgram(),
      canvas: { width: -1, height: 100 }
    };
    const result = validateProgram(p);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === 'INVALID_CANVAS')).toBe(true);
  });

  it('rejects invalid color', () => {
    const p = createEmptyProgram();
    (p.layers[0].commands as any[]).push({
      op: 'rectangle',
      x: 0,
      y: 0,
      width: 10,
      height: 10,
      fill: 'not-a-color'
    });
    const result = validateProgram(p);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === 'INVALID_COLOR')).toBe(true);
  });

  it('rejects unknown operation', () => {
    const p = createEmptyProgram();
    (p.layers[0].commands as any[]).push({ op: 'magic', x: 0, y: 0 });
    const result = validateProgram(p);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === 'UNKNOWN_OPERATION')).toBe(true);
  });

  it('rejects missing required fields on rectangle', () => {
    const p = createEmptyProgram();
    (p.layers[0].commands as any[]).push({ op: 'rectangle', x: 0 });
    const result = validateProgram(p);
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });

  it('rejects bad gradient stops', () => {
    const p = createEmptyProgram();
    (p.layers[0].commands as any[]).push({
      op: 'linearGradient',
      x0: 0,
      y0: 0,
      x1: 100,
      y1: 100,
      stops: [{ offset: 2, color: '#000000' }]
    });
    const result = validateProgram(p);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === 'OUT_OF_RANGE')).toBe(true);
  });
});

describe('parseProgramText', () => {
  it('parses a valid program', () => {
    const text = stringifyProgram(createSampleGradientProgram());
    const parsed = parseProgramText(text);
    expect(parsed.ok).toBe(true);
  });

  it('rejects invalid JSON', () => {
    const parsed = parseProgramText('{ not json }');
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.issues[0].code).toBe('INVALID_JSON');
    }
  });

  it('round-trips deterministically', () => {
    const original = createSampleGeometricProgram();
    const text = stringifyProgram(original);
    const parsed = parseProgramText(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(stringifyProgram(parsed.program)).toBe(text);
    }
  });
});
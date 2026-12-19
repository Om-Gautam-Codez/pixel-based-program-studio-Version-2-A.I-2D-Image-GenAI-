import { describe, it, expect } from 'vitest';
import { compileSpecToProgram } from '@core/compiler/specToProgram';
import { validateProgram } from '@core/image-program/validator';
import type { VisualSpec } from '@shared/types/visualSpec';

function makeSpec(): VisualSpec {
  return {
    version: '1.0',
    summary: 'A red background with a green box and blue circle',
    canvas: { width: 200, height: 200 },
    palette: ['#FF0000', '#AA0000'],
    subjects: [
      { id: '1', name: 'Box', kind: 'rectangle', color: '#00FF00', x: 50, y: 50, width: 50, height: 50 },
      { id: '2', name: 'Dot', kind: 'circle', color: '#0000FF', x: 150, y: 150, radius: 20 }
    ]
  };
}

describe('compileSpecToProgram', () => {
  it('compiles a valid spec into a valid program', () => {
    const spec = makeSpec();
    const program = compileSpecToProgram(spec, 42);
    
    // Ensure the generated program passes the strict image program validator
    const validation = validateProgram(program);
    expect(validation.valid).toBe(true);
    
    expect(program.canvas.width).toBe(200);
    expect(program.canvas.height).toBe(200);
    expect(program.seed).toBe(42);
    
    expect(program.layers).toHaveLength(2); // background, subjects
    
    const bgLayer = program.layers[0];
    expect(bgLayer.name).toBe('background');
    expect(bgLayer.commands[0].op).toBe('linearGradient');
    
    const subjLayer = program.layers[1];
    expect(subjLayer.name).toBe('subjects');
    expect(subjLayer.commands).toHaveLength(2);
    expect(subjLayer.commands[0].op).toBe('rectangle');
    expect(subjLayer.commands[1].op).toBe('circle');
  });

  it('is deterministic', () => {
    const spec = makeSpec();
    const programA = compileSpecToProgram(spec, 99);
    const programB = compileSpecToProgram(spec, 99);
    expect(JSON.stringify(programA)).toBe(JSON.stringify(programB));
  });

  it('handles single-color palette', () => {
    const spec = makeSpec();
    spec.palette = ['#123456'];
    const program = compileSpecToProgram(spec, 1);
    expect(program.layers[0].commands[0].op).toBe('clear');
  });
});
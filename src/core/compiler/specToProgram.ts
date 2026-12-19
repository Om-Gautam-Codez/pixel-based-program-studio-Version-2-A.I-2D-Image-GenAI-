import { createEmptyProgram } from '@core/image-program/defaults';
import { compileSubject } from './templateLibrary';
import type { VisualSpec } from '@shared/types/visualSpec';
import type { ImageProgram, Layer, Command } from '@shared/types/imageProgram';

export function compileSpecToProgram(spec: VisualSpec, seed: number): ImageProgram {
  // Initialize with an empty program to ensure a valid base structure
  const program = createEmptyProgram(spec.canvas.width, spec.canvas.height, seed);
  program.layers = []; // Reset layers

  // 1. Background Layer
  const bgLayer: Layer = { name: 'background', commands: [] };
  
  if (spec.palette.length >= 2) {
    // If 2+ colors, draw a vertical gradient
    bgLayer.commands.push({
      op: 'linearGradient',
      x0: 0,
      y0: 0,
      x1: 0,
      y1: spec.canvas.height,
      stops: [
        { offset: 0, color: spec.palette[0] },
        { offset: 1, color: spec.palette[1] }
      ]
    });
  } else if (spec.palette.length === 1) {
    // If 1 color, solid fill
    bgLayer.commands.push({
      op: 'clear',
      color: spec.palette[0]
    });
  } else {
    // Fallback
    bgLayer.commands.push({
      op: 'clear',
      color: '#000000FF'
    });
  }
  program.layers.push(bgLayer);

  // 2. Subjects Layer
  if (spec.subjects.length > 0) {
    const subjLayer: Layer = { name: 'subjects', commands: [] };
    for (const sub of spec.subjects) {
      const cmds = compileSubject(sub);
      subjLayer.commands.push(...cmds);
    }
    program.layers.push(subjLayer);
  }

  return program;
}
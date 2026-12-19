import type { ImageProgram } from '@shared/types/imageProgram';

export function createEmptyProgram(
  width = 800,
  height = 600,
  seed = 1
): ImageProgram {
  return {
    version: '1.0',
    canvas: { width, height, background: '#000000' },
    seed,
    layers: [
      {
        name: 'layer-1',
        opacity: 1,
        commands: []
      }
    ],
    pixelOverrides: []
  };
}

export function createSampleGradientProgram(): ImageProgram {
  return {
    version: '1.0',
    canvas: { width: 640, height: 360, background: '#000000' },
    seed: 42,
    layers: [
      {
        name: 'sky',
        commands: [
          {
            op: 'linearGradient',
            x0: 0,
            y0: 0,
            x1: 0,
            y1: 360,
            stops: [
              { offset: 0, color: '#1E3A8A' },
              { offset: 1, color: '#F472B6' }
            ]
          }
        ]
      }
    ],
    pixelOverrides: []
  };
}

export function createSampleGeometricProgram(): ImageProgram {
  return {
    version: '1.0',
    canvas: { width: 640, height: 360, background: '#0f1115' },
    seed: 7,
    layers: [
      {
        name: 'background',
        commands: [
          { op: 'clear', color: '#0f1115' }
        ]
      },
      {
        name: 'shapes',
        commands: [
          { op: 'rectangle', x: 60, y: 60, width: 200, height: 200, fill: '#4f8cff', radius: 16 },
          { op: 'circle', cx: 460, cy: 160, r: 90, fill: '#a15cff' },
          { op: 'line', x1: 40, y1: 320, x2: 600, y2: 320, stroke: '#22c55e', strokeWidth: 4 }
        ]
      }
    ],
    pixelOverrides: [
      { x: 160, y: 160, color: '#FF0000FF' }
    ]
  };
}
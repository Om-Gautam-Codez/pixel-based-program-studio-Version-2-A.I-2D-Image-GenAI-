import type { ImageProgram } from '@shared/types/imageProgram';

export const SAMPLE_PROGRAMS: Record<string, ImageProgram> = {
  "Geometric Abstract": {
    version: "1.0",
    canvas: { width: 800, height: 600, background: "#0F1115" },
    seed: 42,
    layers: [
      {
        name: "shapes",
        commands: [
          { op: "circle", cx: 400, cy: 300, r: 200, fill: "#4F8CFF" },
          { op: "rectangle", x: 200, y: 150, width: 400, height: 300, fill: "#A15CFF", opacity: 0.7 },
          { op: "polygon", points: [{x: 400, y: 100}, {x: 600, y: 500}, {x: 200, y: 500}], fill: "#22C55E", opacity: 0.8 }
        ]
      }
    ],
    pixelOverrides: []
  },
  "Sunset Landscape": {
    version: "1.0",
    canvas: { width: 800, height: 600, background: "#000000" },
    seed: 7,
    layers: [
      {
        name: "sky",
        commands: [
          {
            op: "linearGradient",
            x0: 0, y0: 0, x1: 0, y1: 600,
            stops: [
              { offset: 0, color: "#1E1B4B" },
              { offset: 0.5, color: "#9D174D" },
              { offset: 1, color: "#F59E0B" }
            ]
          }
        ]
      },
      {
        name: "sun",
        commands: [
          { op: "circle", cx: 400, cy: 450, r: 100, fill: "#FEF08A" }
        ]
      },
      {
        name: "ground",
        commands: [
          { op: "rectangle", x: 0, y: 500, width: 800, height: 100, fill: "#111827" }
        ]
      }
    ],
    pixelOverrides: []
  },
  "Pixel Art": {
    version: "1.0",
    canvas: { width: 64, height: 64, background: "#FFFFFF" },
    seed: 1,
    layers: [
      {
        name: "grid",
        commands: [
          { op: "pixelBlock", x: 16, y: 16, width: 32, height: 32, color: "#FF0000" },
          { op: "pixelBlock", x: 24, y: 24, width: 16, height: 16, color: "#0000FF" },
          { op: "pixel", x: 16, y: 16, color: "#00FF00" },
          { op: "pixel", x: 47, y: 47, color: "#00FF00" }
        ]
      }
    ],
    pixelOverrides: []
  }
};

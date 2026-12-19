import { PixelBuffer } from './RenderContext';
import { blendPixels } from './layerCompositor';
import {
  drawShapeToBuffer,
  roundedRectInside,
  circleInside,
  ellipseInside,
  lineInside,
  polygonInside,
  circleStrokeInside,
  rectStrokeInside,
  ellipseStrokeInside,
  ShapeSpec
} from './shapes';
import {
  executeLinearGradient,
  executeRadialGradient
} from './gradients';
import { executeNoise } from './procedural';
import { executeTextStub } from './text';
import { parseColor } from '@shared/utils/color';
import type {
  Command,
  ClearCommand,
  RectangleCommand,
  CircleCommand,
  EllipseCommand,
  LineCommand,
  PolygonCommand,
  PixelCommand,
  PixelBlockCommand,
  TextCommand,
  NoiseCommand,
  LinearGradientCommand,
  RadialGradientCommand
} from '@shared/types/imageProgram';

export interface ExecContext {
  buffer: PixelBuffer;
  scale: number;
  seed: number;
}

export function executeCommand(ctx: ExecContext, cmd: Command): void {
  switch (cmd.op) {
    case 'clear':
      return executeClear(ctx, cmd);
    case 'rectangle':
      return executeRectangle(ctx, cmd);
    case 'circle':
      return executeCircle(ctx, cmd);
    case 'ellipse':
      return executeEllipse(ctx, cmd);
    case 'line':
      return executeLine(ctx, cmd);
    case 'polygon':
      return executePolygon(ctx, cmd);
    case 'linearGradient':
      return executeLinearGradient(ctx.buffer, cmd, ctx.scale);
    case 'radialGradient':
      return executeRadialGradient(ctx.buffer, cmd, ctx.scale);
    case 'pixel':
      return executePixel(ctx, cmd);
    case 'pixelBlock':
      return executePixelBlock(ctx, cmd);
    case 'text':
      return executeText(ctx, cmd);
    case 'noise':
      return executeNoise(ctx.buffer, cmd, ctx.scale, ctx.seed);
  }
}

function executeClear(ctx: ExecContext, cmd: ClearCommand): void {
  const opacity = cmd.opacity ?? 1;
  const color = parseColor(cmd.color);
  const a = Math.round(color.a * opacity);
  const { r, g, b } = color;
  const { width, height } = ctx.buffer;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      ctx.buffer.setPixel(x, y, { r, g, b, a });
    }
  }
}

function executeRectangle(ctx: ExecContext, cmd: RectangleCommand): void {
  const { buffer, scale } = ctx;
  const opacity = cmd.opacity ?? 1;
  const radius = cmd.radius ?? 0;

  if (cmd.fill) {
    const spec: ShapeSpec = {
      bbox: {
        minX: cmd.x,
        minY: cmd.y,
        maxX: cmd.x + cmd.width,
        maxY: cmd.y + cmd.height
      },
      inside: (lx, ly) =>
        roundedRectInside(lx, ly, cmd.x, cmd.y, cmd.width, cmd.height, radius)
    };
    drawShapeToBuffer(buffer, spec, parseColor(cmd.fill), {
      scale,
      transform: cmd.transform,
      opacity,
      mask: cmd.mask
    });
  }

  if (cmd.stroke) {
    const sw = cmd.strokeWidth ?? 1;
    if (sw > 0) {
      const spec: ShapeSpec = {
        bbox: {
          minX: cmd.x - sw,
          minY: cmd.y - sw,
          maxX: cmd.x + cmd.width + sw,
          maxY: cmd.y + cmd.height + sw
        },
        inside: (lx, ly) =>
          rectStrokeInside(lx, ly, cmd.x, cmd.y, cmd.width, cmd.height, radius, sw)
      };
      drawShapeToBuffer(buffer, spec, parseColor(cmd.stroke), {
        scale,
        transform: cmd.transform,
        opacity,
        mask: cmd.mask
      });
    }
  }
}

function executeCircle(ctx: ExecContext, cmd: CircleCommand): void {
  const { buffer, scale } = ctx;
  const opacity = cmd.opacity ?? 1;

  if (cmd.fill) {
    const spec: ShapeSpec = {
      bbox: {
        minX: cmd.cx - cmd.r,
        minY: cmd.cy - cmd.r,
        maxX: cmd.cx + cmd.r,
        maxY: cmd.cy + cmd.r
      },
      inside: (lx, ly) => circleInside(lx, ly, cmd.cx, cmd.cy, cmd.r)
    };
    drawShapeToBuffer(buffer, spec, parseColor(cmd.fill), {
      scale,
      transform: cmd.transform,
      opacity,
      mask: cmd.mask
    });
  }

  if (cmd.stroke) {
    const sw = cmd.strokeWidth ?? 1;
    if (sw > 0) {
      const outer = cmd.r + sw;
      const spec: ShapeSpec = {
        bbox: {
          minX: cmd.cx - outer,
          minY: cmd.cy - outer,
          maxX: cmd.cx + outer,
          maxY: cmd.cy + outer
        },
        inside: (lx, ly) => circleStrokeInside(lx, ly, cmd.cx, cmd.cy, cmd.r, sw)
      };
      drawShapeToBuffer(buffer, spec, parseColor(cmd.stroke), {
        scale,
        transform: cmd.transform,
        opacity,
        mask: cmd.mask
      });
    }
  }
}

function executeEllipse(ctx: ExecContext, cmd: EllipseCommand): void {
  const { buffer, scale } = ctx;
  const opacity = cmd.opacity ?? 1;

  if (cmd.fill) {
    const spec: ShapeSpec = {
      bbox: {
        minX: cmd.cx - cmd.rx,
        minY: cmd.cy - cmd.ry,
        maxX: cmd.cx + cmd.rx,
        maxY: cmd.cy + cmd.ry
      },
      inside: (lx, ly) => ellipseInside(lx, ly, cmd.cx, cmd.cy, cmd.rx, cmd.ry)
    };
    drawShapeToBuffer(buffer, spec, parseColor(cmd.fill), {
      scale,
      transform: cmd.transform,
      opacity,
      mask: cmd.mask
    });
  }

  if (cmd.stroke) {
    const sw = cmd.strokeWidth ?? 1;
    if (sw > 0) {
      const spec: ShapeSpec = {
        bbox: {
          minX: cmd.cx - cmd.rx - sw,
          minY: cmd.cy - cmd.ry - sw,
          maxX: cmd.cx + cmd.rx + sw,
          maxY: cmd.cy + cmd.ry + sw
        },
        inside: (lx, ly) =>
          ellipseStrokeInside(lx, ly, cmd.cx, cmd.cy, cmd.rx, cmd.ry, sw)
      };
      drawShapeToBuffer(buffer, spec, parseColor(cmd.stroke), {
        scale,
        transform: cmd.transform,
        opacity,
        mask: cmd.mask
      });
    }
  }
}

function executeLine(ctx: ExecContext, cmd: LineCommand): void {
  const { buffer, scale } = ctx;
  const opacity = cmd.opacity ?? 1;
  const thickness = cmd.strokeWidth ?? 1;
  if (thickness <= 0) return;
  const half = thickness / 2 + 0.5;

  const spec: ShapeSpec = {
    bbox: {
      minX: Math.min(cmd.x1, cmd.x2) - half,
      minY: Math.min(cmd.y1, cmd.y2) - half,
      maxX: Math.max(cmd.x1, cmd.x2) + half,
      maxY: Math.max(cmd.y1, cmd.y2) + half
    },
    inside: (lx, ly) =>
      lineInside(lx, ly, cmd.x1, cmd.y1, cmd.x2, cmd.y2, thickness)
  };
  drawShapeToBuffer(buffer, spec, parseColor(cmd.stroke), {
    scale,
    transform: cmd.transform,
    opacity,
    mask: cmd.mask
  });
}

function executePolygon(ctx: ExecContext, cmd: PolygonCommand): void {
  const { buffer, scale } = ctx;
  const opacity = cmd.opacity ?? 1;

  if (cmd.fill && cmd.points.length >= 3) {
    const xs = cmd.points.map((p) => p.x);
    const ys = cmd.points.map((p) => p.y);
    const spec: ShapeSpec = {
      bbox: {
        minX: Math.min(...xs),
        minY: Math.min(...ys),
        maxX: Math.max(...xs),
        maxY: Math.max(...ys)
      },
      inside: (lx, ly) => polygonInside(lx, ly, cmd.points)
    };
    drawShapeToBuffer(buffer, spec, parseColor(cmd.fill), {
      scale,
      transform: cmd.transform,
      opacity,
      mask: cmd.mask
    });
  }

  if (cmd.stroke && cmd.points.length >= 2) {
    const sw = cmd.strokeWidth ?? 1;
    if (sw > 0) {
      for (let i = 0; i < cmd.points.length; i++) {
        const a = cmd.points[i];
        const b = cmd.points[(i + 1) % cmd.points.length];
        const half = sw / 2 + 0.5;
        const spec: ShapeSpec = {
          bbox: {
            minX: Math.min(a.x, b.x) - half,
            minY: Math.min(a.y, b.y) - half,
            maxX: Math.max(a.x, b.x) + half,
            maxY: Math.max(a.y, b.y) + half
          },
          inside: (lx, ly) => lineInside(lx, ly, a.x, a.y, b.x, b.y, sw)
        };
        drawShapeToBuffer(buffer, spec, parseColor(cmd.stroke), {
          scale,
          transform: cmd.transform,
          opacity,
          mask: cmd.mask
        });
      }
    }
  }
}

function executePixel(ctx: ExecContext, cmd: PixelCommand): void {
  const { buffer, scale } = ctx;
  const opacity = cmd.opacity ?? 1;
  if (opacity <= 0) return;
  const wx = Math.round(cmd.x * scale);
  const wy = Math.round(cmd.y * scale);
  const color = parseColor(cmd.color);
  const dst = buffer.getPixel(wx, wy);
  buffer.setPixel(
    wx,
    wy,
    blendPixels({ ...color, a: color.a * opacity }, dst, 1, 'source-over')
  );
}

function executePixelBlock(ctx: ExecContext, cmd: PixelBlockCommand): void {
  const { buffer, scale } = ctx;
  const opacity = cmd.opacity ?? 1;
  if (opacity <= 0) return;
  const color = parseColor(cmd.color);
  const minX = Math.round(cmd.x * scale);
  const minY = Math.round(cmd.y * scale);
  const maxX = Math.round((cmd.x + cmd.width) * scale);
  const maxY = Math.round((cmd.y + cmd.height) * scale);
  for (let y = minY; y < maxY; y++) {
    for (let x = minX; x < maxX; x++) {
      const dst = buffer.getPixel(x, y);
      buffer.setPixel(
        x,
        y,
        blendPixels({ ...color, a: color.a * opacity }, dst, 1, 'source-over')
      );
    }
  }
}

function executeText(_ctx: ExecContext, _cmd: TextCommand): void {
  executeTextStub();
}
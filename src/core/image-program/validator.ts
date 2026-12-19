import { IMAGE_PROGRAM_VERSION } from './schema';
import { isCommandOp } from './operations';
import {
  MAX_CANVAS_DIMENSION,
  MAX_COMMANDS_PER_LAYER,
  MAX_GRADIENT_STOPS,
  MAX_LAYER_COUNT,
  MAX_OVERRIDES,
  MAX_POLYGON_POINTS,
  MAX_TOTAL_PIXELS
} from '@shared/constants/limits';
import { isValidHexColor } from '@shared/utils/color';
import { isArray, isNumber, isObject, isString } from '@shared/utils/guards';
import type { ImageProgram } from '@shared/types/imageProgram';
import type { ValidationIssue } from './errors';

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  program?: ImageProgram;
}

type PushFn = (path: string, message: string, code: string) => void;

export function validateProgram(input: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];
  const push: PushFn = (path, message, code) => {
    issues.push({ path, message, code });
  };

  if (!isObject(input)) {
    push('$', 'Image Program must be an object', 'INVALID_PROGRAM');
    return { valid: false, issues };
  }

  if (input.version !== IMAGE_PROGRAM_VERSION) {
    push(
      '$.version',
      `Expected version "${IMAGE_PROGRAM_VERSION}"`,
      'UNSUPPORTED_VERSION'
    );
  }

  if (!isNumber(input.seed)) {
    push('$.seed', 'Seed must be a finite number', 'INVALID_NUMBER');
  }

  if (!isObject(input.canvas)) {
    push('$.canvas', 'Canvas must be an object', 'INVALID_CANVAS');
  } else {
    const c = input.canvas;
    if (
      !isNumber(c.width) ||
      c.width < 1 ||
      c.width > MAX_CANVAS_DIMENSION
    ) {
      push(
        '$.canvas.width',
        `Width must be between 1 and ${MAX_CANVAS_DIMENSION}`,
        'INVALID_CANVAS'
      );
    }
    if (
      !isNumber(c.height) ||
      c.height < 1 ||
      c.height > MAX_CANVAS_DIMENSION
    ) {
      push(
        '$.canvas.height',
        `Height must be between 1 and ${MAX_CANVAS_DIMENSION}`,
        'INVALID_CANVAS'
      );
    }
    if (
      isNumber(c.width) &&
      isNumber(c.height) &&
      c.width * c.height > MAX_TOTAL_PIXELS * 2
    ) {
      push('$.canvas', 'Total pixels exceed hard limit', 'OUT_OF_RANGE');
    }
    if (
      c.background !== undefined &&
      (!isString(c.background) || !isValidHexColor(c.background))
    ) {
      push(
        '$.canvas.background',
        'Background must be a valid hex color',
        'INVALID_COLOR'
      );
    }
  }

  if (!isArray(input.layers)) {
    push('$.layers', 'Layers must be an array', 'INVALID_LAYER');
  } else {
    if (input.layers.length > MAX_LAYER_COUNT) {
      push(
        '$.layers',
        `Too many layers (max ${MAX_LAYER_COUNT})`,
        'TOO_MANY'
      );
    }
    input.layers.forEach((layer, i) => {
      validateLayer(layer, `$.layers[${i}]`, push);
    });
  }

  if (input.pixelOverrides !== undefined) {
    if (!isArray(input.pixelOverrides)) {
      push(
        '$.pixelOverrides',
        'pixelOverrides must be an array',
        'INVALID_PROGRAM'
      );
    } else {
      if (input.pixelOverrides.length > MAX_OVERRIDES) {
        push(
          '$.pixelOverrides',
          `Too many overrides (max ${MAX_OVERRIDES})`,
          'TOO_MANY'
        );
      }
      input.pixelOverrides.forEach((ov, i) => {
        validateOverride(ov, `$.pixelOverrides[${i}]`, push);
      });
    }
  }

  if (issues.length > 0) return { valid: false, issues };
  return { valid: true, issues: [], program: input as unknown as ImageProgram };
}

function validateLayer(layer: unknown, path: string, push: PushFn): void {
  if (!isObject(layer)) {
    push(path, 'Layer must be an object', 'INVALID_LAYER');
    return;
  }
  if (!isString(layer.name) || layer.name.trim().length === 0) {
    push(`${path}.name`, 'Layer name must be a non-empty string', 'INVALID_LAYER');
  }
  if (
    layer.opacity !== undefined &&
    (!isNumber(layer.opacity) || layer.opacity < 0 || layer.opacity > 1)
  ) {
    push(`${path}.opacity`, 'opacity must be between 0 and 1', 'OUT_OF_RANGE');
  }
  if (!isArray(layer.commands)) {
    push(`${path}.commands`, 'commands must be an array', 'INVALID_LAYER');
    return;
  }
  if (layer.commands.length > MAX_COMMANDS_PER_LAYER) {
    push(
      `${path}.commands`,
      `Too many commands (max ${MAX_COMMANDS_PER_LAYER})`,
      'TOO_MANY'
    );
  }
  layer.commands.forEach((cmd, i) => {
    validateCommand(cmd, `${path}.commands[${i}]`, push);
  });
}

function validateOverride(ov: unknown, path: string, push: PushFn): void {
  if (!isObject(ov)) {
    push(path, 'Override must be an object', 'INVALID_PROGRAM');
    return;
  }
  if (!isNumber(ov.x)) push(`${path}.x`, 'x must be a number', 'INVALID_NUMBER');
  if (!isNumber(ov.y)) push(`${path}.y`, 'y must be a number', 'INVALID_NUMBER');
  if (!isString(ov.color) || !isValidHexColor(ov.color)) {
    push(`${path}.color`, 'color must be a valid hex color', 'INVALID_COLOR');
  }
}

function validateCommand(cmd: unknown, path: string, push: PushFn): void {
  if (!isObject(cmd)) {
    push(path, 'Command must be an object', 'INVALID_COMMAND');
    return;
  }
  if (!isCommandOp(cmd.op)) {
    push(`${path}.op`, `Unknown operation: ${String(cmd.op)}`, 'UNKNOWN_OPERATION');
    return;
  }
  if (
    cmd.opacity !== undefined &&
    (!isNumber(cmd.opacity) || cmd.opacity < 0 || cmd.opacity > 1)
  ) {
    push(`${path}.opacity`, 'opacity must be between 0 and 1', 'OUT_OF_RANGE');
  }

  validateTransform(cmd.transform, `${path}.transform`, push);
  validateMask(cmd.mask, `${path}.mask`, push);

  const requireNum = (key: string): void => {
    const v = cmd[key];
    if (v === undefined) {
      push(`${path}.${key}`, `${key} is required`, 'INVALID_NUMBER');
    } else if (!isNumber(v)) {
      push(`${path}.${key}`, `${key} must be a number`, 'INVALID_NUMBER');
    }
  };
  const optionalNum = (key: string): void => {
    const v = cmd[key];
    if (v !== undefined && !isNumber(v)) {
      push(`${path}.${key}`, `${key} must be a number`, 'INVALID_NUMBER');
    }
  };
  const requireColor = (key: string): void => {
    const v = cmd[key];
    if (!isString(v) || !isValidHexColor(v)) {
      push(`${path}.${key}`, `${key} must be a valid hex color`, 'INVALID_COLOR');
    }
  };
  const optionalColor = (key: string): void => {
    const v = cmd[key];
    if (v !== undefined && (!isString(v) || !isValidHexColor(v))) {
      push(`${path}.${key}`, `${key} must be a valid hex color`, 'INVALID_COLOR');
    }
  };

  const validateStops = (): void => {
    if (!isArray(cmd.stops)) {
      push(`${path}.stops`, 'stops must be an array', 'INVALID_COMMAND');
      return;
    }
    if (cmd.stops.length > MAX_GRADIENT_STOPS) {
      push(`${path}.stops`, `Too many stops (max ${MAX_GRADIENT_STOPS})`, 'TOO_MANY');
    }
    cmd.stops.forEach((stop, j) => {
      if (!isObject(stop)) {
        push(`${path}.stops[${j}]`, 'Stop must be an object', 'INVALID_COMMAND');
        return;
      }
      if (
        !isNumber(stop.offset) ||
        stop.offset < 0 ||
        stop.offset > 1
      ) {
        push(
          `${path}.stops[${j}].offset`,
          'offset must be a number between 0 and 1',
          'OUT_OF_RANGE'
        );
      }
      if (!isString(stop.color) || !isValidHexColor(stop.color)) {
        push(
          `${path}.stops[${j}].color`,
          'color must be a valid hex color',
          'INVALID_COLOR'
        );
      }
    });
  };

  switch (cmd.op) {
    case 'rectangle':
      requireNum('x');
      requireNum('y');
      requireNum('width');
      requireNum('height');
      optionalNum('radius');
      optionalNum('strokeWidth');
      optionalColor('fill');
      optionalColor('stroke');
      break;
    case 'circle':
      requireNum('cx');
      requireNum('cy');
      requireNum('r');
      optionalNum('strokeWidth');
      optionalColor('fill');
      optionalColor('stroke');
      break;
    case 'ellipse':
      requireNum('cx');
      requireNum('cy');
      requireNum('rx');
      requireNum('ry');
      optionalNum('strokeWidth');
      optionalColor('fill');
      optionalColor('stroke');
      break;
    case 'line':
      requireNum('x1');
      requireNum('y1');
      requireNum('x2');
      requireNum('y2');
      optionalNum('strokeWidth');
      requireColor('stroke');
      break;
    case 'polygon': {
      if (!isArray(cmd.points)) {
        push(`${path}.points`, 'points must be an array', 'INVALID_COMMAND');
      } else {
        if (cmd.points.length > MAX_POLYGON_POINTS) {
          push(`${path}.points`, `Too many points (max ${MAX_POLYGON_POINTS})`, 'TOO_MANY');
        }
        cmd.points.forEach((pt, j) => {
          if (!isObject(pt)) {
            push(`${path}.points[${j}]`, 'Point must be an object', 'INVALID_COMMAND');
            return;
          }
          if (!isNumber(pt.x)) {
            push(`${path}.points[${j}].x`, 'x must be a number', 'INVALID_NUMBER');
          }
          if (!isNumber(pt.y)) {
            push(`${path}.points[${j}].y`, 'y must be a number', 'INVALID_NUMBER');
          }
        });
      }
      optionalNum('strokeWidth');
      optionalColor('fill');
      optionalColor('stroke');
      break;
    }
    case 'linearGradient':
      requireNum('x0');
      requireNum('y0');
      requireNum('x1');
      requireNum('y1');
      validateStops();
      break;
    case 'radialGradient':
      requireNum('cx');
      requireNum('cy');
      requireNum('r');
      validateStops();
      break;
    case 'pixel':
      requireNum('x');
      requireNum('y');
      requireColor('color');
      break;
    case 'pixelBlock':
      requireNum('x');
      requireNum('y');
      requireNum('width');
      requireNum('height');
      requireColor('color');
      break;
    case 'clear':
      requireColor('color');
      break;
    case 'text':
      requireNum('x');
      requireNum('y');
      optionalNum('fontSize');
      optionalColor('fill');
      if (!isString(cmd.text)) {
        push(`${path}.text`, 'text must be a string', 'INVALID_COMMAND');
      }
      break;
    case 'noise':
      requireNum('x');
      requireNum('y');
      requireNum('width');
      requireNum('height');
      optionalNum('intensity');
      optionalNum('seed');
      if (cmd.intensity !== undefined) {
        const v = cmd.intensity;
        if (isNumber(v) && (v < 0 || v > 1)) {
          push(`${path}.intensity`, 'intensity must be between 0 and 1', 'OUT_OF_RANGE');
        }
      }
      break;
  }
}

function validateTransform(value: unknown, path: string, push: PushFn): void {
  if (value === undefined) return;
  if (!isObject(value)) {
    push(path, 'transform must be an object', 'INVALID_COMMAND');
    return;
  }
  const numFields = ['tx', 'ty', 'sx', 'sy', 'rot'] as const;
  for (const key of numFields) {
    const v = value[key];
    if (v !== undefined && !isNumber(v)) {
      push(`${path}.${key}`, `${key} must be a number`, 'INVALID_NUMBER');
    }
  }
}

function validateMask(value: unknown, path: string, push: PushFn): void {
  if (value === undefined) return;
  if (!isObject(value)) {
    push(path, 'mask must be an object', 'INVALID_COMMAND');
    return;
  }
  const type = value.type;
  if (type === 'rect') {
    for (const k of ['x', 'y', 'width', 'height'] as const) {
      if (!isNumber(value[k])) push(`${path}.${k}`, `${k} must be a number`, 'INVALID_NUMBER');
    }
  } else if (type === 'circle') {
    for (const k of ['cx', 'cy', 'r'] as const) {
      if (!isNumber(value[k])) push(`${path}.${k}`, `${k} must be a number`, 'INVALID_NUMBER');
    }
  } else if (type === 'ellipse') {
    for (const k of ['cx', 'cy', 'rx', 'ry'] as const) {
      if (!isNumber(value[k])) push(`${path}.${k}`, `${k} must be a number`, 'INVALID_NUMBER');
    }
  } else if (type === 'polygon') {
    if (!isArray(value.points)) {
      push(`${path}.points`, 'points must be an array', 'INVALID_COMMAND');
    } else {
      value.points.forEach((pt, i) => {
        if (!isObject(pt) || !isNumber(pt.x) || !isNumber(pt.y)) {
          push(`${path}.points[${i}]`, 'point must have numeric x and y', 'INVALID_NUMBER');
        }
      });
    }
  } else {
    push(`${path}.type`, `Unknown mask type: ${String(type)}`, 'INVALID_COMMAND');
  }
}
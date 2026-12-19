import { VISUAL_SPEC_VERSION } from './schema';
import { isValidHexColor } from '@shared/utils/color';
import { isArray, isNumber, isObject, isString } from '@shared/utils/guards';
import type { VisualSpec } from '@shared/types/visualSpec';

export interface SpecValidationIssue {
  path: string;
  message: string;
  code: string;
}

export interface SpecValidationResult {
  valid: boolean;
  issues: SpecValidationIssue[];
  spec?: VisualSpec;
}

export function validateVisualSpec(input: unknown): SpecValidationResult {
  const issues: SpecValidationIssue[] = [];
  const push = (path: string, message: string, code: string) =>
    issues.push({ path, message, code });

  if (!isObject(input)) {
    push('$', 'Visual Spec must be an object', 'INVALID_SPEC');
    return { valid: false, issues };
  }

  if (input.version !== VISUAL_SPEC_VERSION) {
    push('$.version', `Expected version "${VISUAL_SPEC_VERSION}"`, 'UNSUPPORTED_VERSION');
  }

  if (!isString(input.summary)) {
    push('$.summary', 'summary must be a string', 'INVALID_SPEC');
  }

  if (!isObject(input.canvas)) {
    push('$.canvas', 'canvas must be an object', 'INVALID_SPEC');
  } else {
    if (!isNumber(input.canvas.width) || input.canvas.width < 1) {
      push('$.canvas.width', 'width must be a positive number', 'INVALID_SPEC');
    }
    if (!isNumber(input.canvas.height) || input.canvas.height < 1) {
      push('$.canvas.height', 'height must be a positive number', 'INVALID_SPEC');
    }
  }

  if (!isArray(input.palette)) {
    push('$.palette', 'palette must be an array', 'INVALID_SPEC');
  } else {
    input.palette.forEach((color, i) => {
      if (!isString(color) || !isValidHexColor(color)) {
        push(`$.palette[${i}]`, 'must be a valid hex color', 'INVALID_COLOR');
      }
    });
  }

  if (!isArray(input.subjects)) {
    push('$.subjects', 'subjects must be an array', 'INVALID_SPEC');
  } else {
    input.subjects.forEach((sub, i) => {
      validateSubject(sub, `$.subjects[${i}]`, push);
    });
  }

  if (issues.length > 0) return { valid: false, issues };
  return { valid: true, issues: [], spec: input as unknown as VisualSpec };
}

function validateSubject(sub: unknown, path: string, push: (path: string, msg: string, code: string) => void): void {
  if (!isObject(sub)) {
    push(path, 'Subject must be an object', 'INVALID_SPEC');
    return;
  }
  
  if (!isString(sub.id) || sub.id.trim() === '') {
    push(`${path}.id`, 'id must be a non-empty string', 'INVALID_SPEC');
  }
  if (!isString(sub.name) || sub.name.trim() === '') {
    push(`${path}.name`, 'name must be a non-empty string', 'INVALID_SPEC');
  }
  if (!isString(sub.color) || !isValidHexColor(sub.color)) {
    push(`${path}.color`, 'color must be a valid hex color', 'INVALID_COLOR');
  }
  if (!isNumber(sub.x)) {
    push(`${path}.x`, 'x must be a number', 'INVALID_SPEC');
  }
  if (!isNumber(sub.y)) {
    push(`${path}.y`, 'y must be a number', 'INVALID_SPEC');
  }

  if (sub.kind === 'rectangle') {
    if (!isNumber(sub.width) || sub.width <= 0) push(`${path}.width`, 'must be > 0', 'INVALID_SPEC');
    if (!isNumber(sub.height) || sub.height <= 0) push(`${path}.height`, 'must be > 0', 'INVALID_SPEC');
  } else if (sub.kind === 'circle') {
    if (!isNumber(sub.radius) || sub.radius <= 0) push(`${path}.radius`, 'must be > 0', 'INVALID_SPEC');
  } else if (sub.kind === 'ellipse') {
    if (!isNumber(sub.rx) || sub.rx <= 0) push(`${path}.rx`, 'must be > 0', 'INVALID_SPEC');
    if (!isNumber(sub.ry) || sub.ry <= 0) push(`${path}.ry`, 'must be > 0', 'INVALID_SPEC');
  } else {
    push(`${path}.kind`, `Unknown subject kind: ${String(sub.kind)}`, 'INVALID_SPEC');
  }
}
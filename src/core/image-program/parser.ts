import { validateProgram } from './validator';
import type { ImageProgram } from '@shared/types/imageProgram';
import type { ValidationIssue } from './errors';

export type ParseResult =
  | { ok: true; program: ImageProgram }
  | { ok: false; issues: ValidationIssue[]; rawError?: string };

export function parseProgramText(text: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown JSON parse error';
    return {
      ok: false,
      issues: [
        { path: '$', message: `Invalid JSON: ${message}`, code: 'INVALID_JSON' }
      ],
      rawError: message
    };
  }
  const result = validateProgram(parsed);
  if (!result.valid || !result.program) {
    return { ok: false, issues: result.issues };
  }
  return { ok: true, program: result.program };
}

export function stringifyProgram(program: ImageProgram): string {
  return JSON.stringify(program, null, 2);
}
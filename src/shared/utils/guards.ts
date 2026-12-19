export function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function isString(v: unknown): v is string {
  return typeof v === 'string';
}

export function isArray(v: unknown): v is unknown[] {
  return Array.isArray(v);
}

export function isBoolean(v: unknown): v is boolean {
  return typeof v === 'boolean';
}
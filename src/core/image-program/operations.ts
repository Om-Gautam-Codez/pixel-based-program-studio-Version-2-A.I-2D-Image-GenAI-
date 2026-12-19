export const COMMAND_OPS = [
  'rectangle',
  'circle',
  'ellipse',
  'line',
  'polygon',
  'linearGradient',
  'radialGradient',
  'pixel',
  'pixelBlock',
  'clear',
  'text',
  'noise'
] as const;

export type CommandOp = (typeof COMMAND_OPS)[number];

export function isCommandOp(value: unknown): value is CommandOp {
  return typeof value === 'string' && (COMMAND_OPS as readonly string[]).includes(value);
}
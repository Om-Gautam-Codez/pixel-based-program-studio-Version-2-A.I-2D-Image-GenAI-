export const IMAGE_PROGRAM_VERSION = '1.0' as const;

export interface ProgramSchemaInfo {
  version: string;
  supportedOperations: readonly string[];
}

export function getSchemaInfo(): ProgramSchemaInfo {
  return {
    version: IMAGE_PROGRAM_VERSION,
    supportedOperations: [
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
    ]
  };
}
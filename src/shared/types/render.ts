export type RenderPhase =
  | 'start'
  | 'layer'
  | 'composite'
  | 'overrides'
  | 'done';

export interface RenderProgress {
  phase: RenderPhase;
  current: number;
  total: number;
  message?: string;
}

export interface RenderOptions {
  width?: number;
  height?: number;
  scale?: number;
  onProgress?: (progress: RenderProgress) => void;
}

import type { RGBA } from '../utils/color';

/**
 * DOM-free pixel buffer contract.
 *
 * The concrete implementation lives in `src/core/renderer/RenderContext.ts`
 * as a class; this interface exposes the full method surface so downstream
 * code (renderer orchestration, tests, exporters, UI bridge) can call it
 * without importing core code. Structural typing means the class satisfies
 * this automatically.
 */
export interface PixelBuffer {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
  fill(rgba: RGBA): void;
  setPixel(x: number, y: number, rgba: RGBA): void;
  getPixel(x: number, y: number): RGBA;
}

export interface RenderResult {
  buffer: PixelBuffer;
  durationMs: number;
}
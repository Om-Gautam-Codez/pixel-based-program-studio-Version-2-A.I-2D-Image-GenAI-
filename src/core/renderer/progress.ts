import type { RenderProgress } from '@shared/types/render';

export function makeProgressReporter(
  onProgress?: (p: RenderProgress) => void
): (p: RenderProgress) => void {
  return (p: RenderProgress) => {
    if (onProgress) onProgress(p);
  };
}
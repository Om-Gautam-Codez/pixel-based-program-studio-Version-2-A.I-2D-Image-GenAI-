import { PixelBuffer } from './RenderContext';
import { executeCommand, ExecContext } from './commandExecutor';
import { compositeLayer } from './layerCompositor';
import { applyPixelOverrides } from './pixelOverrideApplier';
import { parseColor } from '@shared/utils/color';
import type { ImageProgram } from '@shared/types/imageProgram';
import type { RenderOptions, RenderResult } from '@shared/types/render';

/**
 * Deterministic image-program renderer.
 *
 * Same `ImageProgram` + same `rendererVersion` + same requested scale
 * => byte-identical `PixelBuffer`.
 *
 * Does not use Canvas2D or any platform graphics API, so the output is
 * identical on Windows, macOS, Linux, and in Node tests.
 */
export const RENDERER_VERSION = '1.0.0';

export class Renderer {
  static render(program: ImageProgram, options: RenderOptions = {}): RenderResult {
    const start = performance.now();

    const scale = options.scale ?? 1;
    const width = Math.max(1, Math.round(program.canvas.width * scale));
    const height = Math.max(1, Math.round(program.canvas.height * scale));

    const output = new PixelBuffer(width, height);
    if (program.canvas.background) {
      output.fill(parseColor(program.canvas.background));
    }

    const total = program.layers.length;
    options.onProgress?.({ phase: 'start', current: 0, total });

    for (let i = 0; i < total; i++) {
      const layer = program.layers[i];
      if (layer.visible === false) {
        options.onProgress?.({ phase: 'layer', current: i + 1, total });
        continue;
      }
      const layerBuffer = new PixelBuffer(width, height);
      const ctx: ExecContext = {
        buffer: layerBuffer,
        scale,
        seed: program.seed
      };
      for (const cmd of layer.commands) {
        executeCommand(ctx, cmd);
      }
      compositeLayer(
        output,
        layerBuffer,
        layer.opacity ?? 1,
        layer.blendMode ?? 'source-over'
      );
      options.onProgress?.({ phase: 'layer', current: i + 1, total });
    }

    options.onProgress?.({
      phase: 'overrides',
      current: 0,
      total: program.pixelOverrides.length
    });
    applyPixelOverrides(output, program.pixelOverrides, scale);

    options.onProgress?.({ phase: 'done', current: total, total });

    return {
      buffer: output,
      durationMs: performance.now() - start
    };
  }
}
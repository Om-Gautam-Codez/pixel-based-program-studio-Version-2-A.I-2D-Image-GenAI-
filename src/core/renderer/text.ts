/**
 * Text rendering — Stage 3 stub.
 *
 * The core renderer deliberately avoids Canvas2D and bundled fonts to keep
 * output byte-deterministic across platforms. Glyph rasterization will be
 * added in a later stage via a bundled bitmap font, or delegated to the UI
 * layer's Canvas2D (which only affects display, not the exported pixels).
 *
 * For now: no-op. Safe and deterministic.
 */
export function executeTextStub(): void {
  // intentionally empty
}
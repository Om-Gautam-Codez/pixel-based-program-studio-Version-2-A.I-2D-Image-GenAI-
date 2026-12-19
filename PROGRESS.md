# Pixel Program Studio — Build Progress

**Project Status: COMPLETE (Basic V1)**

## What we built (11 Stages)
- **Stage 1-2: Foundation & Core.** Types, IPC, and a safe JSON Image Program schema.
- **Stage 3: Renderer.** A pure-math deterministic rasterizer (no Canvas2D, no GPU dependencies). Supports shapes, gradients, layers, masks, and exact pixel overrides.
- **Stage 4: Project & Storage.** Save/load `.ipsproj` files, revision history, and undo/redo.
- **Stage 5: Compiler.** Translates high-level Visual Specs (JSON) into render commands.
- **Stage 6-7: UI & Preview.** Full React interface, pixel inspector, and live rendering.
- **Stage 8 & 11: AI Layer.** Manual Paste, Local HTTP, OpenAI, and Mock modes. Includes an AI On/Off toggle, viewable System Prompt, and an AI Vision refinement loop. 
- **Stage 9 & 10: Export & Polish.** Export at 1x to 8x scale (up to 8K). Web Worker rendering for zero UI freezing. 144p to 8K resolution dropdown.

## Architecture Rules
1. **Safe Execution:** The AI only outputs a JSON "Spec". The engine parses it, validates it, and executes it. No `eval()`, no arbitrary code execution.
2. **Determinism:** Every pixel is calculated mathematically. The same JSON + same Seed = the exact same image.
3. **Local First:** The app works 100% offline. AI is an optional accelerator.

## How to use it
- **Manual Mode:** Write JSON directly in the "Image Program" tab.
- **AI Mode:** Write a description in the "Description" tab and let the AI generate the Spec.
- **Export:** Use the Preview tab to export as PNG at up to 8K resolution.

## What's Next? (Future Ideas)
- Interactive Inspector (click a shape to drag it instead of editing JSON).
- Real Vision AI integration (send the canvas image back to the AI for actual visual review).
- Add more primitives (textures, bezier curves, text rendering).

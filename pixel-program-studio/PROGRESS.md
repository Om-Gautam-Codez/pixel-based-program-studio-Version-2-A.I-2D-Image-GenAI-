# Pixel Program Studio — Build Progress

**Total planned stages: 10**

## Current status

- Stage 1 — Foundation: **DONE**
- Stage 2 — Image Program Core: **DONE**
- Stage 3 — Renderer Engine: **DONE**
- Stage 4 — Project & Storage: **DONE**
- Stage 5 — Visual Spec & Compiler: **DONE**
- Stage 6 — UI Shell & Description: **DONE**
- Stage 7 — Program Editor & Preview: **DONE**
- Stage 8 — AI Layer: **DONE**
- Stage 9 — Export & Versioning: pending
- Stage 10 — Polish & Samples: pending

---

## Stage 8 — AI Layer (DONE)

### What was built
- **AI Provider Architecture**: Abstracted the AI calls behind the `AiProvider` interface.
- **Manual Mode**: If the user doesn't have a local LLM running, they can use Manual Mode. The app prompts them to paste JSON from ChatGPT/Claude/etc.
- **Local HTTP Mode**: Connects to local servers like Ollama or LM Studio (`http://localhost:11434/v1/chat/completions`) using standard OpenAI-compatible payloads.
- **Safe Parsing**: The `parseVisualSpec` function strips markdown backticks (since LLMs love to wrap JSON in them) and validates the output strictly against the Stage 5 `validateVisualSpec` schema. If the AI hallucinates a bad spec, the app refuses to compile it.
- **Visual Spec Editor**: Added a new workspace tab where the raw `VisualSpec` JSON is displayed. The user can manually tweak it here.
- **Compile to Program**: A button that runs the Stage 5 `compileSpecToProgram` compiler, taking the Visual Spec and turning it into an Image Program, instantly updating the preview.
- **Settings Panel**: A place to switch between Manual and Local HTTP modes.
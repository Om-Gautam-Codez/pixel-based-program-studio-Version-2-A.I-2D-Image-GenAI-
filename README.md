# Pixel Program Studio

A local desktop AI-assisted **image programming environment**.

The core idea:

> AI helps design a visual program, and a deterministic renderer executes that program into exact pixels.

This is **not** a diffusion UI and **not** a chatbot. It is an image compilation system:
Description -> Visual Spec -> Image Program -> Validate -> Render -> Pixels -> Inspect -> Export.

## Status

Stages 1-2 complete (foundation + Image Program core). See `PROGRESS.md`.

## Requirements

- Node.js 18+ (20 recommended)
- npm 9+

## Install

    npm install

## Develop

    npm run dev

## Build

    npm run build

## Typecheck

    npm run typecheck

## Test

    npm test

## Package (Windows .exe)

    npm run package:win

## Local-first

No account, no cloud, no paid API, no internet required for the renderer.

AI is an optional layer. The renderer works fully offline.
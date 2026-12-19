import type { ImageProgram, Layer, Command } from '@shared/types/imageProgram';

export function normalizeProgram(program: ImageProgram): ImageProgram {
  return {
    ...program,
    pixelOverrides: program.pixelOverrides ?? [],
    layers: program.layers.map(normalizeLayer)
  };
}

function normalizeLayer(layer: Layer): Layer {
  return {
    ...layer,
    opacity: layer.opacity ?? 1,
    commands: layer.commands.map(normalizeCommand)
  };
}

function normalizeCommand(cmd: Command): Command {
  return { ...cmd };
}
import type { VisualSpecSubject } from '@shared/types/visualSpec';
import type { Command } from '@shared/types/imageProgram';

/**
 * Maps a high-level VisualSpecSubject to deterministic ImageProgram commands.
 */
export function compileSubject(sub: VisualSpecSubject): Command[] {
  const commands: Command[] = [];

  switch (sub.kind) {
    case 'rectangle':
      commands.push({
        op: 'rectangle',
        x: sub.x,
        y: sub.y,
        width: sub.width ?? 10,
        height: sub.height ?? 10,
        fill: sub.color
      });
      break;
    case 'circle':
      commands.push({
        op: 'circle',
        cx: sub.x,
        cy: sub.y,
        r: sub.radius ?? 10,
        fill: sub.color
      });
      break;
    case 'ellipse':
      commands.push({
        op: 'ellipse',
        cx: sub.x,
        cy: sub.y,
        rx: sub.rx ?? 10,
        ry: sub.ry ?? 10,
        fill: sub.color
      });
      break;
  }

  return commands;
}
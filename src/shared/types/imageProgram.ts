export type Color = string;

export interface CanvasDef {
  width: number;
  height: number;
  background?: Color;
}

export interface GradientStop {
  offset: number;
  color: Color;
}

export interface Point {
  x: number;
  y: number;
}

export interface Transform {
  tx?: number;
  ty?: number;
  sx?: number;
  sy?: number;
  rot?: number;
}

export type MaskDef =
  | { type: 'rect'; x: number; y: number; width: number; height: number }
  | { type: 'circle'; cx: number; cy: number; r: number }
  | { type: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { type: 'polygon'; points: Point[] };

export interface BaseCommand {
  id?: string;
  opacity?: number;
  transform?: Transform;
  mask?: MaskDef;
}

export interface RectangleCommand extends BaseCommand {
  op: 'rectangle';
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  fill?: Color;
  stroke?: Color;
  strokeWidth?: number;
}

export interface CircleCommand extends BaseCommand {
  op: 'circle';
  cx: number;
  cy: number;
  r: number;
  fill?: Color;
  stroke?: Color;
  strokeWidth?: number;
}

export interface EllipseCommand extends BaseCommand {
  op: 'ellipse';
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  fill?: Color;
  stroke?: Color;
  strokeWidth?: number;
}

export interface LineCommand extends BaseCommand {
  op: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: Color;
  strokeWidth?: number;
}

export interface PolygonCommand extends BaseCommand {
  op: 'polygon';
  points: Point[];
  fill?: Color;
  stroke?: Color;
  strokeWidth?: number;
  closed?: boolean;
}

export interface LinearGradientCommand extends BaseCommand {
  op: 'linearGradient';
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  stops: GradientStop[];
}

export interface RadialGradientCommand extends BaseCommand {
  op: 'radialGradient';
  cx: number;
  cy: number;
  r: number;
  stops: GradientStop[];
}

export interface PixelCommand extends BaseCommand {
  op: 'pixel';
  x: number;
  y: number;
  color: Color;
}

export interface PixelBlockCommand extends BaseCommand {
  op: 'pixelBlock';
  x: number;
  y: number;
  width: number;
  height: number;
  color: Color;
}

export interface ClearCommand extends BaseCommand {
  op: 'clear';
  color: Color;
}

export interface TextCommand extends BaseCommand {
  op: 'text';
  x: number;
  y: number;
  text: string;
  font?: string;
  fontSize?: number;
  fill?: Color;
}

export interface NoiseCommand extends BaseCommand {
  op: 'noise';
  x: number;
  y: number;
  width: number;
  height: number;
  intensity?: number;
  seed?: number;
}

export type Command =
  | RectangleCommand
  | CircleCommand
  | EllipseCommand
  | LineCommand
  | PolygonCommand
  | LinearGradientCommand
  | RadialGradientCommand
  | PixelCommand
  | PixelBlockCommand
  | ClearCommand
  | TextCommand
  | NoiseCommand;

export type BlendMode = 'source-over' | 'multiply' | 'screen' | 'overlay';

export interface Layer {
  name: string;
  opacity?: number;
  blendMode?: BlendMode;
  visible?: boolean;
  commands: Command[];
}

export interface PixelOverride {
  x: number;
  y: number;
  color: Color;
}

export interface ImageProgram {
  version: '1.0';
  canvas: CanvasDef;
  seed: number;
  layers: Layer[];
  pixelOverrides: PixelOverride[];
}
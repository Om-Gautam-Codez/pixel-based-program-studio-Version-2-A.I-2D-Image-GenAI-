export interface VisualSpecSubject {
  id: string;
  name: string;
  kind: 'rectangle' | 'circle' | 'ellipse';
  color: string;
  x: number;
  y: number;
  width?: number;  // used for rectangle
  height?: number; // used for rectangle
  radius?: number; // used for circle
  rx?: number;     // used for ellipse
  ry?: number;     // used for ellipse
}

export interface VisualSpecCanvas {
  width: number;
  height: number;
}

export interface VisualSpec {
  version: '1.0';
  summary: string;
  canvas: VisualSpecCanvas;
  palette: string[];
  composition?: string;
  lighting?: string;
  subjects: VisualSpecSubject[];
  constraints?: string[];
}
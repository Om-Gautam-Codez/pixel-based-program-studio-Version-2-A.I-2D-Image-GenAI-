import type { ImageProgram } from './imageProgram';
import type { VisualSpec } from './visualSpec';

export interface ProjectMetadata {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRenderConfig {
  previewResolution: number;
  finalResolution: number;
}

export interface Revision {
  id: string;
  number: number;
  timestamp: string;
  description: string;
  imageProgram: ImageProgram;
  visualSpec: VisualSpec | null;
  seed: number;
  width: number;
  height: number;
  note?: string;
}

export interface Project {
  schemaVersion: string;
  metadata: ProjectMetadata;
  description: string;
  acceptedSuggestions: string[];
  visualSpec: VisualSpec | null;
  imageProgram: ImageProgram;
  renderConfig: ProjectRenderConfig;
  revisions: Revision[];
  currentRevisionId: string | null;
}
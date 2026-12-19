import type { Project } from './project';

export interface OpenProjectResponse {
  ok: boolean;
  cancelled?: boolean;
  project?: Project;
  path?: string;
  error?: string;
}

export interface SaveProjectResponse {
  ok: boolean;
  cancelled?: boolean;
  path?: string;
  error?: string;
}

export interface PpsApi {
  version: string;
  platform: string;
  project: {
    open: () => Promise<OpenProjectResponse>;
    save: (project: Project, existingPath?: string) => Promise<SaveProjectResponse>;
    saveAs: (project: Project) => Promise<SaveProjectResponse>;
  };
}
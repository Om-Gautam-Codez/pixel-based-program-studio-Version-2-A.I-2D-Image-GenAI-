import { PROJECT_SCHEMA_VERSION } from '@shared/constants/app';
import {
  DEFAULT_FINAL_RESOLUTION,
  DEFAULT_PREVIEW_RESOLUTION
} from '@shared/constants/resolutions';
import { createEmptyProgram } from '@core/image-program/defaults';
import { generateId } from '@shared/utils/id';
import type { Project } from '@shared/types/project';

export interface CreateProjectOptions {
  name?: string;
  description?: string;
  width?: number;
  height?: number;
  seed?: number;
}

export function createNewProject(options: CreateProjectOptions = {}): Project {
  const now = new Date().toISOString();
  const name = (options.name && options.name.trim()) || 'Untitled Project';
  const width = options.width ?? 800;
  const height = options.height ?? 600;
  const seed = options.seed ?? Math.floor(Math.random() * 0x7fffffff);

  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    metadata: {
      id: generateId(),
      name,
      createdAt: now,
      updatedAt: now
    },
    description: options.description ?? '',
    acceptedSuggestions: [],
    visualSpec: null,
    imageProgram: createEmptyProgram(width, height, seed),
    renderConfig: {
      previewResolution: DEFAULT_PREVIEW_RESOLUTION,
      finalResolution: DEFAULT_FINAL_RESOLUTION
    },
    revisions: [],
    currentRevisionId: null
  };
}

export function touchProject(project: Project): Project {
  return {
    ...project,
    metadata: {
      ...project.metadata,
      updatedAt: new Date().toISOString()
    }
  };
}
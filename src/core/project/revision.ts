import { generateId } from '@shared/utils/id';
import type { Project, Revision } from '@shared/types/project';

export interface AddRevisionOptions {
  note?: string;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createRevisionSnapshot(
  project: Project,
  note?: string
): Revision {
  const number = project.revisions.length + 1;
  return {
    id: generateId(),
    number,
    timestamp: new Date().toISOString(),
    description: project.description,
    imageProgram: deepClone(project.imageProgram),
    visualSpec: project.visualSpec ? deepClone(project.visualSpec) : null,
    seed: project.imageProgram.seed,
    width: project.imageProgram.canvas.width,
    height: project.imageProgram.canvas.height,
    note
  };
}

export function addRevision(
  project: Project,
  options: AddRevisionOptions = {}
): Project {
  const revision = createRevisionSnapshot(project, options.note);
  return {
    ...project,
    revisions: [...project.revisions, revision],
    currentRevisionId: revision.id,
    metadata: {
      ...project.metadata,
      updatedAt: new Date().toISOString()
    }
  };
}

export function restoreRevision(project: Project, revisionId: string): Project {
  const revision = project.revisions.find((r) => r.id === revisionId);
  if (!revision) return project;
  return {
    ...project,
    description: revision.description,
    visualSpec: revision.visualSpec ? deepClone(revision.visualSpec) : null,
    imageProgram: deepClone(revision.imageProgram),
    currentRevisionId: revision.id,
    metadata: {
      ...project.metadata,
      updatedAt: new Date().toISOString()
    }
  };
}
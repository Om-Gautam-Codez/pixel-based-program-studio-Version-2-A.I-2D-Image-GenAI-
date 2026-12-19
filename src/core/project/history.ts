import type { Project, Revision } from '@shared/types/project';

export function getRevisions(project: Project): Revision[] {
  return [...project.revisions];
}

export function getCurrentRevision(project: Project): Revision | null {
  if (!project.currentRevisionId) return null;
  return project.revisions.find((r) => r.id === project.currentRevisionId) ?? null;
}

export function getLatestRevision(project: Project): Revision | null {
  if (project.revisions.length === 0) return null;
  return project.revisions[project.revisions.length - 1];
}
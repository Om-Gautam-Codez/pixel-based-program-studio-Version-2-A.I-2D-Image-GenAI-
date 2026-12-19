import { promises as fs } from 'node:fs';
import { dirname } from 'node:path';
import { PROJECT_FILE_EXTENSION } from '@shared/constants/app';
import {
  deserializeProject,
  serializeProject,
  validateProject
} from '@core/project/serialize';
import type { Project } from '@shared/types/project';

export interface ReadResult {
  ok: boolean;
  project?: Project;
  error?: string;
}

export interface WriteResult {
  ok: boolean;
  error?: string;
}

export async function readProjectFile(filePath: string): Promise<ReadResult> {
  let text: string;
  try {
    text = await fs.readFile(filePath, 'utf-8');
  } catch (e) {
    return { ok: false, error: `Failed to read file: ${(e as Error).message}` };
  }
  const result = deserializeProject(text);
  if (!result.ok) {
    const summary = result.issues
      .map((i) => `${i.path}: ${i.message}`)
      .join('; ');
    return { ok: false, error: `Invalid project file: ${summary}` };
  }
  return { ok: true, project: result.project };
}

export async function writeProjectFile(
  filePath: string,
  project: Project
): Promise<WriteResult> {
  const validation = validateProject(project);
  if (!validation.ok) {
    const summary = validation.issues
      .map((i) => `${i.path}: ${i.message}`)
      .join('; ');
    return { ok: false, error: `Project failed validation: ${summary}` };
  }
  try {
    await fs.mkdir(dirname(filePath), { recursive: true });
    const text = serializeProject(project);
    await fs.writeFile(filePath, text, 'utf-8');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: `Failed to write file: ${(e as Error).message}` };
  }
}

export function ensureIpsprojExtension(filePath: string): string {
  if (filePath.toLowerCase().endsWith(PROJECT_FILE_EXTENSION)) return filePath;
  return filePath + PROJECT_FILE_EXTENSION;
}
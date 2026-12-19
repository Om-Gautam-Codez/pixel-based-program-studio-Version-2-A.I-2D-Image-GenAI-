import { PROJECT_SCHEMA_VERSION } from '@shared/constants/app';
import { validateProgram } from '@core/image-program/validator';
import type { Project } from '@shared/types/project';

export interface ProjectIssue {
  path: string;
  message: string;
  code: string;
}

export type DeserializeResult =
  | { ok: true; project: Project; issues: [] }
  | { ok: false; project?: undefined; issues: ProjectIssue[]; rawError?: string };

export function serializeProject(project: Project): string {
  return JSON.stringify(project, null, 2);
}

export function deserializeProject(text: string): DeserializeResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return {
      ok: false,
      issues: [
        {
          path: '$',
          message: `Invalid JSON: ${(e as Error).message}`,
          code: 'INVALID_JSON'
        }
      ],
      rawError: (e as Error).message
    };
  }
  return validateProject(parsed);
}

export function validateProject(input: unknown): DeserializeResult {
  const issues: ProjectIssue[] = [];
  const push = (path: string, message: string, code: string) =>
    issues.push({ path, message, code });

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    push('$', 'Project must be an object', 'INVALID_PROJECT');
    return { ok: false, issues };
  }
  const obj = input as Record<string, unknown>;

  if (obj.schemaVersion !== PROJECT_SCHEMA_VERSION) {
    push(
      '$.schemaVersion',
      `Expected schemaVersion "${PROJECT_SCHEMA_VERSION}"`,
      'UNSUPPORTED_VERSION'
    );
  }

  if (typeof obj.metadata !== 'object' || obj.metadata === null) {
    push('$.metadata', 'metadata must be an object', 'INVALID_PROJECT');
  } else {
    const m = obj.metadata as Record<string, unknown>;
    if (typeof m.id !== 'string' || m.id.length === 0) {
      push('$.metadata.id', 'id must be a non-empty string', 'INVALID_PROJECT');
    }
    if (typeof m.name !== 'string') {
      push('$.metadata.name', 'name must be a string', 'INVALID_PROJECT');
    }
    if (typeof m.createdAt !== 'string') {
      push('$.metadata.createdAt', 'createdAt must be a string', 'INVALID_PROJECT');
    }
    if (typeof m.updatedAt !== 'string') {
      push('$.metadata.updatedAt', 'updatedAt must be a string', 'INVALID_PROJECT');
    }
  }

  if (typeof obj.description !== 'string') {
    push('$.description', 'description must be a string', 'INVALID_PROJECT');
  }
  if (!Array.isArray(obj.acceptedSuggestions)) {
    push('$.acceptedSuggestions', 'must be an array', 'INVALID_PROJECT');
  }

  const programResult = validateProgram(obj.imageProgram);
  if (!programResult.valid) {
    for (const issue of programResult.issues) {
      const sub = issue.path === '$' ? '' : issue.path.replace(/^\$/, '');
      push(`$.imageProgram${sub}`, issue.message, issue.code);
    }
  }

  if (typeof obj.renderConfig !== 'object' || obj.renderConfig === null) {
    push('$.renderConfig', 'renderConfig must be an object', 'INVALID_PROJECT');
  } else {
    const rc = obj.renderConfig as Record<string, unknown>;
    if (typeof rc.previewResolution !== 'number') {
      push(
        '$.renderConfig.previewResolution',
        'must be a number',
        'INVALID_PROJECT'
      );
    }
    if (typeof rc.finalResolution !== 'number') {
      push('$.renderConfig.finalResolution', 'must be a number', 'INVALID_PROJECT');
    }
  }

  if (!Array.isArray(obj.revisions)) {
    push('$.revisions', 'revisions must be an array', 'INVALID_PROJECT');
  } else {
    obj.revisions.forEach((rev, i) => {
      if (typeof rev !== 'object' || rev === null) {
        push(`$.revisions[${i}]`, 'revision must be an object', 'INVALID_PROJECT');
        return;
      }
      const r = rev as Record<string, unknown>;
      if (typeof r.id !== 'string') {
        push(`$.revisions[${i}].id`, 'id must be a string', 'INVALID_PROJECT');
      }
      if (typeof r.number !== 'number') {
        push(`$.revisions[${i}].number`, 'number must be a number', 'INVALID_PROJECT');
      }
      if (typeof r.timestamp !== 'string') {
        push(
          `$.revisions[${i}].timestamp`,
          'timestamp must be a string',
          'INVALID_PROJECT'
        );
      }
      const revProgram = validateProgram(r.imageProgram);
      if (!revProgram.valid) {
        push(
          `$.revisions[${i}].imageProgram`,
          'invalid image program in revision',
          'INVALID_PROJECT'
        );
      }
    });
  }

  if (obj.currentRevisionId !== null && typeof obj.currentRevisionId !== 'string') {
    push('$.currentRevisionId', 'must be string or null', 'INVALID_PROJECT');
  }

  if (issues.length > 0) return { ok: false, issues };
  return { ok: true, project: obj as unknown as Project, issues: [] };
}
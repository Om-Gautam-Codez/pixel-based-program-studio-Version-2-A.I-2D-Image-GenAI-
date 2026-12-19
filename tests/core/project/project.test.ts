import { describe, it, expect } from 'vitest';
import { createNewProject, touchProject } from '@core/project/ProjectFactory';
import {
  deserializeProject,
  serializeProject,
  validateProject
} from '@core/project/serialize';
import { createSampleGradientProgram } from '@core/image-program/defaults';

describe('ProjectFactory', () => {
  it('creates a valid project with defaults', () => {
    const p = createNewProject({
      name: 'Test',
      width: 640,
      height: 480,
      seed: 42
    });
    expect(p.metadata.name).toBe('Test');
    expect(p.imageProgram.canvas.width).toBe(640);
    expect(p.imageProgram.canvas.height).toBe(480);
    expect(p.imageProgram.seed).toBe(42);
    expect(p.revisions).toHaveLength(0);
    expect(p.currentRevisionId).toBeNull();
    expect(p.schemaVersion).toBe('1.0');
  });

  it('generates unique ids', () => {
    const a = createNewProject({ name: 'A' });
    const b = createNewProject({ name: 'B' });
    expect(a.metadata.id).not.toBe(b.metadata.id);
  });

  it('falls back to default name when blank', () => {
    const p = createNewProject({ name: '   ' });
    expect(p.metadata.name).toBe('Untitled Project');
  });

  it('touchProject updates updatedAt', () => {
    const p = createNewProject({ name: 'T' });
    const oldUpdated = p.metadata.updatedAt;
    const touched = touchProject(p);
    expect(touched.metadata.updatedAt >= oldUpdated).toBe(true);
    expect(touched.metadata.id).toBe(p.metadata.id);
  });
});

describe('serialize/deserialize', () => {
  it('round-trips a project', () => {
    const original = createNewProject({
      name: 'RoundTrip',
      width: 100,
      height: 100
    });
    const text = serializeProject(original);
    const result = deserializeProject(text);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.project.metadata.id).toBe(original.metadata.id);
      expect(result.project.metadata.name).toBe('RoundTrip');
      expect(result.project.imageProgram.canvas.width).toBe(100);
    }
  });

  it('preserves image program commands', () => {
    const original = createNewProject({ name: 'Commands' });
    original.imageProgram = createSampleGradientProgram();
    const text = serializeProject(original);
    const result = deserializeProject(text);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.project.imageProgram.layers).toHaveLength(1);
      expect(result.project.imageProgram.layers[0].commands[0].op).toBe(
        'linearGradient'
      );
    }
  });

  it('rejects invalid JSON', () => {
    const result = deserializeProject('{ not json');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues[0].code).toBe('INVALID_JSON');
    }
  });

  it('rejects wrong schema version', () => {
    const original = createNewProject();
    (original as unknown as { schemaVersion: string }).schemaVersion = '99.0';
    const result = deserializeProject(JSON.stringify(original));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.some((i) => i.code === 'UNSUPPORTED_VERSION')).toBe(
        true
      );
    }
  });

  it('rejects project with invalid program', () => {
    const original = createNewProject();
    (original.imageProgram as unknown as { version: string }).version = '2.0';
    const result = validateProject(original);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.length).toBeGreaterThan(0);
    }
  });

  it('rejects non-object input', () => {
    const result = validateProject(42);
    expect(result.ok).toBe(false);
  });

  it('accepts project with empty revisions', () => {
    const p = createNewProject();
    const result = validateProject(p);
    expect(result.ok).toBe(true);
  });
});
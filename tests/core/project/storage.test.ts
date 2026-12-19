import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { promises as fs } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createNewProject } from '@core/project/ProjectFactory';
import {
  ensureIpsprojExtension,
  readProjectFile,
  writeProjectFile
} from '../../../src/main/services/projectStorage';

describe('projectStorage', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await fs.mkdtemp(join(tmpdir(), 'pps-storage-'));
  });

  afterEach(async () => {
    await fs.rm(dir, { recursive: true, force: true });
  });

  it('writes and reads a project file', async () => {
    const project = createNewProject({
      name: 'DiskTest',
      width: 100,
      height: 100
    });
    const path = join(dir, 'test.ipsproj');
    const writeResult = await writeProjectFile(path, project);
    expect(writeResult.ok).toBe(true);

    const readResult = await readProjectFile(path);
    expect(readResult.ok).toBe(true);
    expect(readResult.project?.metadata.name).toBe('DiskTest');
  });

  it('creates parent directories when needed', async () => {
    const project = createNewProject({ name: 'Nested' });
    const path = join(dir, 'a', 'b', 'c', 'nested.ipsproj');
    const writeResult = await writeProjectFile(path, project);
    expect(writeResult.ok).toBe(true);
    const readResult = await readProjectFile(path);
    expect(readResult.ok).toBe(true);
  });

  it('returns an error for missing file', async () => {
    const result = await readProjectFile(join(dir, 'missing.ipsproj'));
    expect(result.ok).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns an error for corrupted JSON', async () => {
    const path = join(dir, 'bad.ipsproj');
    await fs.writeFile(path, '{ not valid json', 'utf-8');
    const result = await readProjectFile(path);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('Invalid project file');
  });

  it('returns an error for valid JSON with wrong schema', async () => {
    const path = join(dir, 'wrong.ipsproj');
    await fs.writeFile(path, JSON.stringify({ hello: 'world' }), 'utf-8');
    const result = await readProjectFile(path);
    expect(result.ok).toBe(false);
  });

  it('refuses to write an invalid project', async () => {
    const project = createNewProject();
    (project.imageProgram as unknown as { version: string }).version = '9.9';
    const path = join(dir, 'invalid.ipsproj');
    const result = await writeProjectFile(path, project);
    expect(result.ok).toBe(false);
    // Confirm nothing was written
    await expect(fs.access(path)).rejects.toBeDefined();
  });

  it('ensureIpsprojExtension appends extension if missing', () => {
    expect(ensureIpsprojExtension('/a/b/c')).toBe('/a/b/c.ipsproj');
    expect(ensureIpsprojExtension('/a/b/c.ipsproj')).toBe('/a/b/c.ipsproj');
    expect(ensureIpsprojExtension('/a/b/c.IPSPROJ')).toBe('/a/b/c.IPSPROJ');
  });
});
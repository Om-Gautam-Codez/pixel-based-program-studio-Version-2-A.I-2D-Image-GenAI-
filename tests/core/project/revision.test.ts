import { describe, it, expect } from 'vitest';
import { createNewProject } from '@core/project/ProjectFactory';
import {
  addRevision,
  createRevisionSnapshot,
  restoreRevision
} from '@core/project/revision';
import {
  getCurrentRevision,
  getLatestRevision,
  getRevisions
} from '@core/project/history';

describe('revision history', () => {
  it('adds a revision and snapshots current state', () => {
    let project = createNewProject({ name: 'Rev', seed: 1 });
    project.description = 'A blue circle';
    project = addRevision(project, { note: 'initial' });

    expect(project.revisions).toHaveLength(1);
    expect(project.revisions[0].number).toBe(1);
    expect(project.revisions[0].description).toBe('A blue circle');
    expect(project.revisions[0].note).toBe('initial');
    expect(project.currentRevisionId).toBe(project.revisions[0].id);
  });

  it('increments revision number monotonically', () => {
    let project = createNewProject();
    project = addRevision(project);
    project = addRevision(project);
    project = addRevision(project);
    expect(project.revisions.map((r) => r.number)).toEqual([1, 2, 3]);
  });

  it('restores an earlier revision', () => {
    let project = createNewProject({ name: 'Restore' });
    project.description = 'first';
    project = addRevision(project, { note: 'v1' });
    const v1Id = project.revisions[0].id;

    project.description = 'second';
    project = addRevision(project, { note: 'v2' });

    project = restoreRevision(project, v1Id);
    expect(project.description).toBe('first');
    expect(project.currentRevisionId).toBe(v1Id);
  });

  it('restore ignores unknown revision id', () => {
    const project = createNewProject();
    const after = restoreRevision(project, 'nope');
    expect(after).toBe(project);
  });

  it('snapshots are independent (deep copy)', () => {
    let project = createNewProject();
    project.description = 'original';
    project = addRevision(project);
    const revId = project.revisions[0].id;

    project.description = 'changed';
    const rev = project.revisions.find((r) => r.id === revId);
    expect(rev?.description).toBe('original');
    expect(project.description).toBe('changed');
  });

  it('program snapshot does not alias live program', () => {
    let project = createNewProject();
    project.imageProgram.layers[0].commands.push({
      op: 'rectangle',
      x: 0,
      y: 0,
      width: 10,
      height: 10,
      fill: '#FF0000'
    });
    const snap = createRevisionSnapshot(project);
    // mutate the live program
    project.imageProgram.layers[0].commands.push({
      op: 'circle',
      cx: 5,
      cy: 5,
      r: 5,
      fill: '#00FF00'
    });
    expect(snap.imageProgram.layers[0].commands).toHaveLength(1);
    expect(project.imageProgram.layers[0].commands).toHaveLength(2);
  });

  it('getCurrentRevision returns null when no revisions', () => {
    const project = createNewProject();
    expect(getCurrentRevision(project)).toBeNull();
    expect(getLatestRevision(project)).toBeNull();
    expect(getRevisions(project)).toEqual([]);
  });

  it('getLatestRevision returns the last one', () => {
    let project = createNewProject();
    project = addRevision(project, { note: 'a' });
    project = addRevision(project, { note: 'b' });
    expect(getLatestRevision(project)?.note).toBe('b');
  });

  it('getCurrentRevision reflects currentRevisionId', () => {
    let project = createNewProject();
    project = addRevision(project, { note: 'only' });
    expect(getCurrentRevision(project)?.note).toBe('only');
  });
});
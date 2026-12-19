import { describe, it, expect } from 'vitest';
import { UndoRedoStack } from '@core/project/undoRedo';

describe('UndoRedoStack', () => {
  it('starts with initial value', () => {
    const stack = new UndoRedoStack(0);
    expect(stack.value).toBe(0);
    expect(stack.canUndo()).toBe(false);
    expect(stack.canRedo()).toBe(false);
  });

  it('undoes and redoes commits', () => {
    const stack = new UndoRedoStack(0);
    stack.commit(1);
    stack.commit(2);
    stack.commit(3);
    expect(stack.value).toBe(3);
    expect(stack.canUndo()).toBe(true);
    expect(stack.canRedo()).toBe(false);

    stack.undo();
    expect(stack.value).toBe(2);
    stack.undo();
    expect(stack.value).toBe(1);
    stack.undo();
    expect(stack.value).toBe(0);
    expect(stack.canUndo()).toBe(false);
    expect(stack.canRedo()).toBe(true);

    stack.redo();
    expect(stack.value).toBe(1);
  });

  it('clears future on new commit', () => {
    const stack = new UndoRedoStack(0);
    stack.commit(1);
    stack.commit(2);
    stack.undo();
    expect(stack.canRedo()).toBe(true);
    stack.commit(99);
    expect(stack.canRedo()).toBe(false);
    expect(stack.value).toBe(99);
  });

  it('respects maxHistory', () => {
    const stack = new UndoRedoStack(0, 3);
    for (let i = 1; i <= 5; i++) stack.commit(i);
    expect(stack.canUndo()).toBe(true);
    stack.undo();
    stack.undo();
    stack.undo();
    expect(stack.canUndo()).toBe(false);
  });

  it('reset clears past and future', () => {
    const stack = new UndoRedoStack(0);
    stack.commit(1);
    stack.commit(2);
    stack.reset(100);
    expect(stack.value).toBe(100);
    expect(stack.canUndo()).toBe(false);
    expect(stack.canRedo()).toBe(false);
  });
});
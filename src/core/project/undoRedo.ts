export class UndoRedoStack<T> {
  private past: T[] = [];
  private future: T[] = [];
  private current: T;
  private readonly maxHistory: number;

  constructor(initial: T, maxHistory = 50) {
    this.current = initial;
    this.maxHistory = maxHistory;
  }

  get value(): T {
    return this.current;
  }

  canUndo(): boolean {
    return this.past.length > 0;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  commit(next: T): void {
    this.past.push(this.current);
    if (this.past.length > this.maxHistory) this.past.shift();
    this.current = next;
    this.future = [];
  }

  undo(): T | null {
    if (this.past.length === 0) return null;
    const prev = this.past.pop() as T;
    this.future.push(this.current);
    this.current = prev;
    return this.current;
  }

  redo(): T | null {
    if (this.future.length === 0) return null;
    const next = this.future.pop() as T;
    this.past.push(this.current);
    this.current = next;
    return this.current;
  }

  reset(value: T): void {
    this.past = [];
    this.future = [];
    this.current = value;
  }
}
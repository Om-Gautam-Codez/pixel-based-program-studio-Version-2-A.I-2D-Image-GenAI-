import { app } from 'electron';
import { join } from 'node:path';

export function getUserDataDir(): string {
  return app.getPath('userData');
}

export function getProjectsDir(): string {
  return join(getUserDataDir(), 'projects');
}
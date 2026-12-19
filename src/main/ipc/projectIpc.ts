import { BrowserWindow, ipcMain } from 'electron';
import {
  showOpenProjectDialog,
  showSaveProjectDialog
} from '../services/fileDialog';
import {
  ensureIpsprojExtension,
  readProjectFile,
  writeProjectFile
} from '../services/projectStorage';
import type {
  OpenProjectResponse,
  SaveProjectResponse
} from '@shared/types/ipc';
import type { Project } from '@shared/types/project';

export function registerProjectIpc(): void {
  ipcMain.handle(
    'project:open',
    async (event): Promise<OpenProjectResponse> => {
      const win = BrowserWindow.fromWebContents(event.sender) ?? undefined;
      const dialog = await showOpenProjectDialog(win);
      if (dialog.cancelled || !dialog.filePath) {
        return { ok: false, cancelled: true };
      }
      const result = await readProjectFile(dialog.filePath);
      if (!result.ok || !result.project) {
        return { ok: false, error: result.error ?? 'Unknown read error' };
      }
      return { ok: true, project: result.project, path: dialog.filePath };
    }
  );

  ipcMain.handle(
    'project:save',
    async (
      event,
      project: Project,
      existingPath?: string
    ): Promise<SaveProjectResponse> => {
      const win = BrowserWindow.fromWebContents(event.sender) ?? undefined;
      let filePath = existingPath;
      if (!filePath) {
        const dialog = await showSaveProjectDialog(win, project.metadata.name);
        if (dialog.cancelled || !dialog.filePath) {
          return { ok: false, cancelled: true };
        }
        filePath = ensureIpsprojExtension(dialog.filePath);
      }
      const result = await writeProjectFile(filePath, project);
      if (!result.ok) return { ok: false, error: result.error };
      return { ok: true, path: filePath };
    }
  );

  ipcMain.handle(
    'project:saveAs',
    async (event, project: Project): Promise<SaveProjectResponse> => {
      const win = BrowserWindow.fromWebContents(event.sender) ?? undefined;
      const dialog = await showSaveProjectDialog(win, project.metadata.name);
      if (dialog.cancelled || !dialog.filePath) {
        return { ok: false, cancelled: true };
      }
      const filePath = ensureIpsprojExtension(dialog.filePath);
      const result = await writeProjectFile(filePath, project);
      if (!result.ok) return { ok: false, error: result.error };
      return { ok: true, path: filePath };
    }
  );
}
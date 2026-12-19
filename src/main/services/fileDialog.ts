import { BrowserWindow, dialog } from 'electron';
import { PROJECT_FILE_EXTENSION } from '@shared/constants/app';

export interface DialogResult {
  cancelled: boolean;
  filePath?: string;
}

export async function showOpenProjectDialog(
  win?: BrowserWindow
): Promise<DialogResult> {
  const result = await dialog.showOpenDialog(win as BrowserWindow, {
    title: 'Open Pixel Program Studio Project',
    filters: [
      { name: 'Pixel Program Studio Project', extensions: ['ipsproj', 'json'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  });
  if (result.canceled || result.filePaths.length === 0) return { cancelled: true };
  return { cancelled: false, filePath: result.filePaths[0] };
}

export async function showSaveProjectDialog(
  win: BrowserWindow | undefined,
  defaultName: string
): Promise<DialogResult> {
  const safeName = defaultName.replace(/[\\/:*?"<>|]/g, '_').trim() || 'Untitled';
  const result = await dialog.showSaveDialog(win as BrowserWindow, {
    title: 'Save Pixel Program Studio Project',
    defaultPath: `${safeName}${PROJECT_FILE_EXTENSION}`,
    filters: [{ name: 'Pixel Program Studio Project', extensions: ['ipsproj'] }]
  });
  if (result.canceled || !result.filePath) return { cancelled: true };
  return { cancelled: false, filePath: result.filePath };
}
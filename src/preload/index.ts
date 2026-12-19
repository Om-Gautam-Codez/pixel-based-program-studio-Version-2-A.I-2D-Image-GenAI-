import { contextBridge, ipcRenderer } from 'electron';
import type {
  OpenProjectResponse,
  PpsApi,
  SaveProjectResponse
} from '@shared/types/ipc';
import type { Project } from '@shared/types/project';

const api: PpsApi = {
  version: process.versions.electron,
  platform: process.platform,
  project: {
    open: (): Promise<OpenProjectResponse> =>
      ipcRenderer.invoke('project:open'),
    save: (
      project: Project,
      existingPath?: string
    ): Promise<SaveProjectResponse> =>
      ipcRenderer.invoke('project:save', project, existingPath),
    saveAs: (project: Project): Promise<SaveProjectResponse> =>
      ipcRenderer.invoke('project:saveAs', project)
  }
};

contextBridge.exposeInMainWorld('pps', api);
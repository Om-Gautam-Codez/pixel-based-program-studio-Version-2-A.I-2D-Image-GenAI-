import React, { createContext, useContext, useState, ReactNode } from 'react';
import { createNewProject } from '@core/project/ProjectFactory';
import { addRevision, restoreRevision as restoreRev } from '@core/project/revision';
import type { Project } from '@shared/types/project';
import type { ImageProgram } from '@shared/types/imageProgram';

interface ProjectContextType {
  project: Project | null;
  filePath: string | null;
  isDirty: boolean;
  newProject: () => void;
  openProject: () => Promise<void>;
  saveProject: () => Promise<void>;
  updateDescription: (text: string) => void;
  updateProgram: (program: ImageProgram) => void;
  commitRevision: (note?: string) => void;
  restoreRevision: (id: string) => void;
}

const ProjectContext = createContext<ProjectContextType | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<Project | null>(() => createNewProject({ name: 'Untitled Project' }));
  const [filePath, setFilePath] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  const newProject = () => {
    if (isDirty && !window.confirm('You have unsaved changes. Discard them?')) return;
    setProject(createNewProject({ name: 'Untitled Project' }));
    setFilePath(null);
    setIsDirty(false);
  };

  const openProject = async () => {
    if (isDirty && !window.confirm('You have unsaved changes. Discard them?')) return;
    if (!window.pps) return; 
    
    const result = await window.pps.project.open();
    if (result.ok && result.project) {
      setProject(result.project);
      setFilePath(result.path ?? null);
      setIsDirty(false);
    } else if (!result.cancelled && result.error) {
      alert(`Failed to open project: ${result.error}`);
    }
  };

  const saveProject = async () => {
    if (!project || !window.pps) return;
    const result = await window.pps.project.save(project, filePath ?? undefined);
    if (result.ok && result.path) {
      setFilePath(result.path);
      setIsDirty(false);
    } else if (!result.cancelled && result.error) {
      alert(`Failed to save project: ${result.error}`);
    }
  };

  const updateDescription = (text: string) => {
    if (!project) return;
    setProject({ ...project, description: text });
    setIsDirty(true);
  };

  const updateProgram = (program: ImageProgram) => {
    if (!project) return;
    setProject({ ...project, imageProgram: program });
    setIsDirty(true);
  };

  const commitRevision = (note?: string) => {
    if (!project) return;
    setProject(addRevision(project, { note }));
    setIsDirty(true);
  };

  const restoreRevision = (id: string) => {
    if (!project) return;
    setProject(restoreRev(project, id));
    setIsDirty(true);
  };

  return (
    <ProjectContext.Provider
      value={{ project, filePath, isDirty, newProject, openProject, saveProject, updateDescription, updateProgram, commitRevision, restoreRevision }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectStore() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProjectStore must be used within ProjectProvider');
  return ctx;
}

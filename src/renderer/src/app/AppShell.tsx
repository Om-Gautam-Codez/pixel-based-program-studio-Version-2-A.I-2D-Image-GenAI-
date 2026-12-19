import { ProjectProvider } from './store/projectStore';
import { UiProvider, useUiStore } from './store/uiStore';
import { AiProviderComponent } from './store/aiStore';
import { Sidebar } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { BottomBar } from '../components/layout/BottomBar';
import { InspectorPanel } from '../components/layout/InspectorPanel';
import { DescriptionEditor } from '../components/description/DescriptionEditor';
import { ProgramEditor } from '../components/program/ProgramEditor';
import { PreviewCanvas } from '../components/preview/PreviewCanvas';
import { VisualSpecEditor } from '../components/spec/VisualSpecEditor';
import { AiSettings } from '../components/ai/AiSettings';
import { HistoryPanel } from '../components/history/HistoryPanel';
import { useRenderer } from '../hooks/useRenderer';

function Workspace() {
  const { activeView } = useUiStore();
  useRenderer();

  return (
    <div className="workspace-content">
      {activeView === 'description' && <DescriptionEditor />}
      {activeView === 'spec' && <VisualSpecEditor />}
      {activeView === 'program' && <ProgramEditor />}
      {activeView === 'preview' && <PreviewCanvas />}
      {activeView === 'history' && <HistoryPanel />}
      {activeView === 'settings' && <AiSettings />}
      {activeView === 'ai' && <div className="panel-empty">AI Assistant (Coming Soon)</div>}
    </div>
  );
}

export default function AppShell() {
  return (
    <ProjectProvider>
      <UiProvider>
        <AiProviderComponent>
          <div className="app-shell">
            <Sidebar />
            <main className="main-area">
              <TopBar />
              <div className="workspace">
                <Workspace />
                <InspectorPanel />
              </div>
              <BottomBar />
            </main>
          </div>
        </AiProviderComponent>
      </UiProvider>
    </ProjectProvider>
  );
}

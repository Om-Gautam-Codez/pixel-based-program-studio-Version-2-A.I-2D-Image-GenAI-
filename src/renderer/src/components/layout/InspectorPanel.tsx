import { useUiStore } from '../../app/store/uiStore';
import { PixelInspector } from '../inspector/PixelInspector';

export function InspectorPanel() {
  const { activeView } = useUiStore();

  return (
    <aside className="inspector-panel">
      <h2 className="panel-title">Inspector</h2>
      {activeView === 'preview' ? (
        <PixelInspector />
      ) : (
        <div className="panel-empty">
          Select the Preview tab to inspect pixels.
        </div>
      )}
    </aside>
  );
}

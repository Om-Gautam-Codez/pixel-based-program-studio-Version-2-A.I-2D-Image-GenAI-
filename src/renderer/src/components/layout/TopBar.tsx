import { useProjectStore } from '../../app/store/projectStore';
import { useUiStore } from '../../app/store/uiStore';
import { useAiStore } from '../../app/store/aiStore';

export function TopBar() {
  const { project, isDirty, newProject, openProject, saveProject, updateProgram } = useProjectStore();
  const { setStatusText } = useUiStore();
  const { isAiEnabled } = useAiStore();

  if (!project) return <header className="top-bar">No Project</header>;

  const handleResChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [w, h] = e.target.value.split('x').map(Number);
    const newProgram = { ...project.imageProgram, canvas: { ...project.imageProgram.canvas, width: w, height: h } };
    updateProgram(newProgram);
    setStatusText(`Canvas resized to ${w}x${h}`);
  };

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <h1 className="project-title">
          {project.metadata.name} {isDirty && <span className="dirty-dot" title="Unsaved changes">●</span>}
        </h1>
        <div className="project-meta" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span>{project.imageProgram.canvas.width} × {project.imageProgram.canvas.height}</span>
          <select 
            className="btn" 
            style={{ padding: '2px 8px', fontSize: '11px' }} 
            onChange={handleResChange} 
            value={`${project.imageProgram.canvas.width}x${project.imageProgram.canvas.height}`}
          >
            <option value="256x144">144p</option>
            <option value="426x240">240p</option>
            <option value="640x360">360p</option>
            <option value="854x480">480p</option>
            <option value="1280x720">720p</option>
            <option value="1920x1080">1080p</option>
            <option value="2560x1440">1440p</option>
            <option value="3840x2160">4K</option>
            <option value="7680x4320">8K</option>
            <option value="800x600">Default (800x600)</option>
          </select>
          <span>Seed: {project.imageProgram.seed}</span>
          {isAiEnabled && <span style={{ color: 'var(--success)' }}>AI ON</span>}
        </div>
      </div>
      <div className="top-bar-actions">
        <button className="btn" onClick={newProject}>New</button>
        <button className="btn" onClick={openProject}>Open</button>
        <button className="btn btn-primary" onClick={saveProject}>Save</button>
      </div>
    </header>
  );
}

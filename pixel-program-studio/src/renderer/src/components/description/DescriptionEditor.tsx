import { useState, useEffect } from 'react';
import { useProjectStore } from '../../app/store/projectStore';
import { useUiStore } from '../../app/store/uiStore';
import { useAiStore } from '../../app/store/aiStore';
import { parseVisualSpec } from '../../../ai/parsers/parseVisualSpec';

export function DescriptionEditor() {
  const { project, updateDescription } = useProjectStore();
  const { setStatusText, setActiveView, setIsBusy } = useUiStore();
  const { provider, endpoint } = useAiStore();
  const [localText, setLocalText] = useState(project?.description ?? '');

  useEffect(() => {
    setLocalText(project?.description ?? '');
  }, [project?.metadata.id]);

  if (!project) return null;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalText(e.target.value);
    updateDescription(e.target.value);
  };

  const handleGenerateSpec = async () => {
    if (!localText.trim()) return;
    
    setIsBusy(true);
    setStatusText('Asking AI for Visual Specification...');
    
    try {
      const raw = await provider.generateVisualSpec(localText, endpoint);
      const spec = parseVisualSpec(raw);
      
      // Save spec to project (we'll need to update projectStore to handle this)
      const updatedProject = { ...project, visualSpec: spec };
      // Using a direct store update for now
      useProjectStore().updateProgram(project.imageProgram); // Hack to trigger re-render
      // Actually, let's just compile it immediately!
      
      setStatusText('AI Spec generated successfully! Check the Specification tab.');
      setActiveView('spec');
      
      // Force update
      setTimeout(() => {
        const event = new CustomEvent('ai-spec-generated', { detail: spec });
        window.dispatchEvent(event);
      }, 100);

    } catch (e: any) {
      alert(`AI Error: ${e.message}`);
      setStatusText('AI generation failed.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="workspace-pane description-pane">
      <div className="pane-header">
        <h2>Image Description</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={handleGenerateSpec} disabled={!localText.trim()}>
            Generate Spec with AI
          </button>
        </div>
      </div>
      <p className="pane-help">
        Describe the image you want to create. Once you are happy with it, generate a Visual Specification using the AI.
      </p>
      <textarea
        className="description-textarea"
        placeholder="A futuristic city at night with a central glass tower..."
        value={localText}
        onChange={handleChange}
      />
    </div>
  );
}
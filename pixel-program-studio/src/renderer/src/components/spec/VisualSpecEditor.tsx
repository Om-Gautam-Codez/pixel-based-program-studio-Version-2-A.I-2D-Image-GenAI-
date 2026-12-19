import { useState, useEffect } from 'react';
import { useProjectStore } from '../../app/store/projectStore';
import { useUiStore } from '../../app/store/uiStore';
import { compileSpecToProgram } from '@core/compiler/specToProgram';
import { validateVisualSpec } from '@core/visual-spec/validator';

export function VisualSpecEditor() {
  const { project, updateProgram } = useProjectStore();
  const { setStatusText, setActiveView } = useUiStore();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (project?.visualSpec) {
      setText(JSON.stringify(project.visualSpec, null, 2));
    } else {
      setText('{\n  "version": "1.0",\n  "summary": "",\n  "canvas": { "width": 800, "height": 600 },\n  "palette": [],\n  "subjects": []\n}');
    }
  }, [project?.metadata.id]);

  if (!project) return null;

  const handleCompile = () => {
    try {
      const parsed = JSON.parse(text);
      const validation = validateVisualSpec(parsed);
      
      if (!validation.valid) {
        setError(validation.issues.map((i: any) => `${i.path}: ${i.message}`).join('\n'));
        setStatusText('Visual Spec validation failed.');
        return;
      }

      setError(null);
      const program = compileSpecToProgram(validation.spec as any, project.imageProgram.seed);
      updateProgram(program);
      setStatusText('Spec compiled to Image Program successfully.');
      setActiveView('preview');
    } catch (e: any) {
      setError(`JSON Syntax Error: ${e.message}`);
    }
  };

  return (
    <div className="workspace-pane">
      <div className="pane-header">
        <h2>Visual Specification</h2>
        <button className="btn btn-primary" onClick={handleCompile}>
          Compile to Image Program
        </button>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <p className="pane-help">
        This JSON represents <strong>what</strong> should be drawn. The compiler translates this into <strong>how</strong> to draw it (the Image Program).
      </p>
      <textarea
        className="code-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
      />
    </div>
  );
}
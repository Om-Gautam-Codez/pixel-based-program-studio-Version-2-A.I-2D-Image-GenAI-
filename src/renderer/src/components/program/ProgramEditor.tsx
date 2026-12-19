import { useState, useEffect } from 'react';
import { useProjectStore } from '../../app/store/projectStore';
import { SAMPLE_PROGRAMS } from '../../utils/samples';
import { validateProgram } from '@core/image-program/validator';

export function ProgramEditor() {
  const { project, updateProgram } = useProjectStore();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      setText(JSON.stringify(project.imageProgram, null, 2));
    }
  }, [project?.metadata.id]); 

  if (!project) return null;

  const handleApply = () => {
    try {
      const parsed = JSON.parse(text);
      const validation = validateProgram(parsed);
      
      if (!validation.valid) {
        setError(validation.issues.map(i => `${i.path}: ${i.message}`).join('\n'));
        return;
      }

      setError(null);
      updateProgram(parsed);
    } catch (e: any) {
      setError(`JSON Syntax Error: ${e.message}`);
    }
  };

  const loadSample = (name: string) => {
    if (!name) return;
    const sample = SAMPLE_PROGRAMS[name];
    if (sample) {
      const newProgram = JSON.parse(JSON.stringify(sample));
      updateProgram(newProgram);
      setText(JSON.stringify(newProgram, null, 2));
      setError(null);
    }
  };

  return (
    <div className="workspace-pane">
      <div className="pane-header">
        <h2>Image Program Editor</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select 
            className="btn" 
            style={{ background: '#2a2f3a' }}
            onChange={(e) => loadSample(e.target.value)}
            defaultValue=""
          >
            <option value="" disabled>Load Sample Scene...</option>
            {Object.keys(SAMPLE_PROGRAMS).map(k => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={handleApply}>
            Apply Program
          </button>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <textarea
        className="code-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
      />
    </div>
  );
}

import { useState } from 'react';
import { useProjectStore } from '../../app/store/projectStore';

export function HistoryPanel() {
  const { project, commitRevision, restoreRevision } = useProjectStore();
  const [note, setNote] = useState('');

  if (!project) return null;

  return (
    <div className="workspace-pane">
      <div className="pane-header">
        <h2>Revision History</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input 
            className="btn" 
            style={{ background: '#111', cursor: 'text' }} 
            placeholder="Snapshot note..." 
            value={note} 
            onChange={e => setNote(e.target.value)} 
          />
          <button className="btn btn-primary" onClick={() => { commitRevision(note); setNote(''); }}>
            Save Snapshot
          </button>
        </div>
      </div>
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
        {project.revisions.length === 0 ? (
          <div className="panel-empty">No revisions saved yet.</div>
        ) : (
          [...project.revisions].reverse().map(rev => (
            <div key={rev.id} className="inspector-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Revision {rev.number}</strong> - {new Date(rev.timestamp).toLocaleTimeString()}
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{rev.note || 'No description'}</div>
              </div>
              <button className="btn" onClick={() => restoreRevision(rev.id)}>
                Restore
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

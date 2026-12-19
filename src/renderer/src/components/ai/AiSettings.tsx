import { useState } from 'react';
import { useAiStore } from '../../app/store/aiStore';
import { SYSTEM_PROMPT } from '@ai/prompts/systemPrompt';

export function AiSettings() {
  const { providerId, setProviderId, endpoint, setEndpoint, apiKey, setApiKey, isAiEnabled, setIsAiEnabled } = useAiStore();
  const [showPrompt, setShowPrompt] = useState(false);

  return (
    <div className="workspace-pane">
      <div className="pane-header"><h2>AI Assistant Settings</h2></div>
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        <div className="inspector-group" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <label>Enable AI Features</label>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Turn off to use purely manual JSON mode.</p>
          </div>
          <input type="checkbox" checked={isAiEnabled} onChange={(e) => setIsAiEnabled(e.target.checked)} style={{ width: '24px', height: '24px', cursor: 'pointer' }} />
        </div>

        {isAiEnabled && (
          <>
            <div className="inspector-group">
              <label>AI Provider Mode</label>
              <select value={providerId} onChange={(e) => setProviderId(e.target.value)} style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '4px' }}>
                <option value="mock">Mock AI (Instant Offline Test)</option>
                <option value="manual">Manual Paste</option>
                <option value="local">Local HTTP (Ollama / LM Studio)</option>
                <option value="openai">Cloud API (OpenAI)</option>
              </select>
            </div>

            {(providerId === 'local' || providerId === 'openai') && (
              <div className="inspector-group">
                <label>API Endpoint URL</label>
                <input type="text" value={endpoint} onChange={(e) => setEndpoint(e.target.value)} style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '4px' }} />
              </div>
            )}

            {providerId === 'openai' && (
              <div className="inspector-group">
                <label>API Key</label>
                <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..." style={{ padding: '8px', background: '#111', color: '#fff', border: '1px solid #333', borderRadius: '4px' }} />
              </div>
            )}

            <div className="inspector-group">
              <label>System Instructions (Pre-fed Prompt)</label>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>This is the exact instruction sent to the AI to explain how this platform works.</p>
              <button className="btn" onClick={() => setShowPrompt(true)}>View Active Prompt</button>
            </div>
          </>
        )}
      </div>

      {showPrompt && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '800px' }}>
            <h3>System Prompt</h3>
            <pre style={{ background: '#111', padding: '16px', borderRadius: '8px', overflowX: 'auto', fontSize: '12px', color: '#A5B3CE', whiteSpace: 'pre-wrap' }}>
              {SYSTEM_PROMPT}
            </pre>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={() => setShowPrompt(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

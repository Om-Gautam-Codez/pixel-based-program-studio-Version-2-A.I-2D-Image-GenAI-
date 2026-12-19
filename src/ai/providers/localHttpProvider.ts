import type { AiProvider, AiProviderInfo } from '@shared/types/ai';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt';

export class LocalHttpProvider implements AiProvider {
  info(): AiProviderInfo {
    return { id: 'local', name: 'Local HTTP (Ollama/LM Studio)', requiresEndpoint: true };
  }

  async generateVisualSpec(description: string, endpoint?: string): Promise<string> {
    if (!endpoint) throw new Error('Local endpoint URL is required.');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: description }
        ],
        temperature: 0.1
      })
    });
    if (!res.ok) throw new Error(`Local AI error: ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? data.response ?? '{}';
  }
}

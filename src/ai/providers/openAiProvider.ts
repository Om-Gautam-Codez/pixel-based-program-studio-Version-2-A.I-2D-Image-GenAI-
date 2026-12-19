import type { AiProvider, AiProviderInfo } from '@shared/types/ai';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt';

export class OpenAiProvider implements AiProvider {
  info(): AiProviderInfo {
    return { id: 'openai', name: 'Cloud API (OpenAI)', requiresEndpoint: true };
  }

  async generateVisualSpec(description: string, endpoint?: string, apiKey?: string): Promise<string> {
    if (!apiKey) throw new Error('API Key is required.');
    const url = endpoint || 'https://api.openai.com/v1/chat/completions';

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini', 
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: description }
        ],
        temperature: 0.1
      })
    });

    if (!res.ok) throw new Error(`API Error: ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? '{}';
  }
}

import type { AiProvider, AiProviderInfo } from '@shared/types/ai';

export class LocalHttpProvider implements AiProvider {
  info(): AiProviderInfo {
    return { id: 'local', name: 'Local HTTP (Ollama/LM Studio)', requiresEndpoint: true };
  }

  async generateVisualSpec(description: string, endpoint?: string): Promise<string> {
    if (!endpoint) throw new Error('Local endpoint URL is required.');

    const systemPrompt = `You are a visual specification generator for a 2D graphics engine. 
Output ONLY valid JSON matching this TypeScript interface:
{
  version: '1.0';
  summary: string;
  canvas: { width: number; height: number };
  palette: string[]; // array of hex colors like "#FF0000"
  subjects: {
    id: string;
    name: string;
    kind: 'rectangle' | 'circle' | 'ellipse';
    color: string; // hex
    x: number;
    y: number;
    width?: number; height?: number; // if rectangle
    radius?: number; // if circle
    rx?: number; ry?: number; // if ellipse
  }[];
}
Do not output markdown blocks, just the raw JSON.`;

    // Standard OpenAI-compatible chat completions endpoint (Ollama, LM Studio, etc)
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3', // Default, most local servers will ignore or override this
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: description }
        ],
        temperature: 0.1
      })
    });

    if (!res.ok) {
      throw new Error(`Local AI server responded with ${res.status}: ${await res.text()}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? data.response ?? JSON.stringify(data);
  }
}
import type { AiProvider, AiProviderInfo } from '@shared/types/ai';

export class MockProvider implements AiProvider {
  info(): AiProviderInfo {
    return { id: 'mock', name: 'Mock AI (For Testing)', requiresEndpoint: false };
  }

  async generateVisualSpec(description: string): Promise<string> {
    await new Promise(r => setTimeout(r, 800));
    return JSON.stringify({
      version: "1.0",
      summary: `Mock generation for: ${description}`,
      canvas: { width: 800, height: 600 },
      palette: ["#0F172A", "#1E293B"],
      subjects: [
        { id: "1", name: "Sun", kind: "circle", color: "#F59E0B", x: 650, y: 150, radius: 80 },
        { id: "2", name: "Ground", kind: "rectangle", color: "#10B981", x: 0, y: 450, width: 800, height: 150 }
      ]
    }, null, 2);
  }
}

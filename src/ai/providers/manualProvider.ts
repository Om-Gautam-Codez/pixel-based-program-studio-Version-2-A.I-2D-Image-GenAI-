import type { AiProvider, AiProviderInfo } from '@shared/types/ai';

export class ManualProvider implements AiProvider {
  info(): AiProviderInfo {
    return { id: 'manual', name: 'Manual Paste', requiresEndpoint: false };
  }

  async generateVisualSpec(): Promise<string> {
    // This will be bypassed by the UI modal, but just in case
    throw new Error('Manual mode requires pasting JSON directly into the UI.');
  }
}

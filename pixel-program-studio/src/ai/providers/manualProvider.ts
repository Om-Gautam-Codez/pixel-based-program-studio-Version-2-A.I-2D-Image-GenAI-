import type { AiProvider, AiProviderInfo } from '@shared/types/ai';

export class ManualProvider implements AiProvider {
  info(): AiProviderInfo {
    return { id: 'manual', name: 'Manual Paste', requiresEndpoint: false };
  }

  async generateVisualSpec(description: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const promptText = `Please generate a VisualSpec JSON for the following image:\n\n${description}\n\nPaste the AI's JSON response below:`;
      const result = window.prompt(promptText);
      if (result === null) {
        reject(new Error('User cancelled manual AI input.'));
      } else {
        resolve(result);
      }
    });
  }
}
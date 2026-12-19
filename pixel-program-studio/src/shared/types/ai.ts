import type { VisualSpec } from './visualSpec';

export type SuggestionCategory = 
  | 'composition' | 'subject' | 'background' | 'lighting' | 'color'
  | 'perspective' | 'depth' | 'detail' | 'style' | 'technical';

export interface AiSuggestion {
  id: string;
  category: SuggestionCategory;
  text: string;
  accepted: boolean;
}

export interface AiProviderInfo {
  id: string;
  name: string;
  requiresEndpoint: boolean;
}

export interface AiProvider {
  info(): AiProviderInfo;
  generateVisualSpec(description: string, endpoint?: string): Promise<string>; // Returns raw string to be parsed
}
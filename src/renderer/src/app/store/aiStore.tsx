import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { AiProvider } from '@shared/types/ai';
import { ManualProvider } from '@ai/providers/manualProvider';
import { LocalHttpProvider } from '@ai/providers/localHttpProvider';
import { MockProvider } from '@ai/providers/mockProvider';
import { OpenAiProvider } from '@ai/providers/openAiProvider';

interface AiContextType {
  provider: AiProvider;
  providerId: string;
  setProviderId: (id: string) => void;
  endpoint: string;
  setEndpoint: (url: string) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  isAiEnabled: boolean;
  setIsAiEnabled: (enabled: boolean) => void;
}

const AiContext = createContext<AiContextType | null>(null);
const MANUAL = new ManualProvider();
const LOCAL = new LocalHttpProvider();
const MOCK = new MockProvider();
const OPENAI = new OpenAiProvider();

export function AiProviderComponent({ children }: { children: ReactNode }) {
  const [providerId, setProviderId] = useState<string>('mock');
  const [endpoint, setEndpoint] = useState<string>('http://localhost:11434/v1/chat/completions');
  const [apiKey, setApiKey] = useState<string>('');
  const [isAiEnabled, setIsAiEnabled] = useState<boolean>(true);
  
  const getProvider = () => {
    if (providerId === 'local') return LOCAL;
    if (providerId === 'mock') return MOCK;
    if (providerId === 'openai') return OPENAI;
    return MANUAL;
  };

  return (
    <AiContext.Provider value={{ 
      provider: getProvider(), providerId, setProviderId, 
      endpoint, setEndpoint, apiKey, setApiKey,
      isAiEnabled, setIsAiEnabled 
    }}>
      {children}
    </AiContext.Provider>
  );
}

export function useAiStore() {
  const ctx = useContext(AiContext);
  if (!ctx) throw new Error('useAiStore must be used within AiProviderComponent');
  return ctx;
}

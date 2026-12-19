import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { AiProvider } from '@shared/types/ai';
import { ManualProvider } from '../../../ai/providers/manualProvider';
import { LocalHttpProvider } from '../../../ai/providers/localHttpProvider';

interface AiContextType {
  provider: AiProvider;
  providerId: string;
  setProviderId: (id: string) => void;
  endpoint: string;
  setEndpoint: (url: string) => void;
}

const AiContext = createContext<AiContextType | null>(null);

const MANUAL = new ManualProvider();
const LOCAL = new LocalHttpProvider();

export function AiProviderComponent({ children }: { children: ReactNode }) {
  const [providerId, setProviderId] = useState<string>('manual');
  const [endpoint, setEndpoint] = useState<string>('http://localhost:11434/v1/chat/completions');

  const provider = providerId === 'local' ? LOCAL : MANUAL;

  return (
    <AiContext.Provider value={{ provider, providerId, setProviderId, endpoint, setEndpoint }}>
      {children}
    </AiContext.Provider>
  );
}

export function useAiStore() {
  const ctx = useContext(AiContext);
  if (!ctx) throw new Error('useAiStore must be used within AiProviderComponent');
  return ctx;
}
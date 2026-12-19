import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { PixelBuffer } from '@shared/types/render';

export type AppView = 'description' | 'spec' | 'program' | 'preview' | 'history' | 'ai' | 'settings';

export interface PixelInfo {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  a: number;
  hex: string;
}

interface UiContextType {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  statusText: string;
  setStatusText: (text: string) => void;
  renderedBuffer: PixelBuffer | null;
  setRenderedBuffer: (buffer: PixelBuffer | null) => void;
  activePixel: PixelInfo | null;
  setActivePixel: (pixel: PixelInfo | null) => void;
  zoom: number;
  setZoom: (z: number) => void;
}

const UiContext = createContext<UiContextType | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [activeView, setActiveView] = useState<AppView>('description');
  const [isBusy, setIsBusy] = useState(false);
  const [statusText, setStatusText] = useState('Ready');
  const [renderedBuffer, setRenderedBuffer] = useState<PixelBuffer | null>(null);
  const [activePixel, setActivePixel] = useState<PixelInfo | null>(null);
  const [zoom, setZoom] = useState(1);

  return (
    <UiContext.Provider value={{
      activeView, setActiveView,
      isBusy, setIsBusy,
      statusText, setStatusText,
      renderedBuffer, setRenderedBuffer,
      activePixel, setActivePixel,
      zoom, setZoom
    }}>
      {children}
    </UiContext.Provider>
  );
}

export function useUiStore() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUiStore must be used within UiProvider');
  return ctx;
}

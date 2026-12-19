/// <reference types="vite/client" />

import type { PpsApi } from '@shared/types/ipc';

declare global {
  interface Window {
    pps?: PpsApi;
  }
}

export {};
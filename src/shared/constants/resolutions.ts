export interface ResolutionPreset {
  label: string;
  width: number;
  height: number;
}

export const RESOLUTION_PRESETS: ResolutionPreset[] = [
  { label: '144p', width: 256, height: 144 },
  { label: '240p', width: 426, height: 240 },
  { label: '360p', width: 640, height: 360 },
  { label: '480p', width: 854, height: 480 },
  { label: '720p', width: 1280, height: 720 },
  { label: '1080p', width: 1920, height: 1080 },
  { label: '1440p', width: 2560, height: 1440 },
  { label: '4K', width: 3840, height: 2160 }
];

export const DEFAULT_PREVIEW_RESOLUTION = 360;
export const DEFAULT_FINAL_RESOLUTION = 1080;
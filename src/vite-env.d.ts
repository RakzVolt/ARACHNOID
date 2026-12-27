/// <reference types="vite/client" />

interface Window {
  SKINS_DATA: unknown[];
  /** disediakan engine/preview */
  arSkinPreview?: (i: number) => void;
}

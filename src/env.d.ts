/// <reference path="../.astro/types.d.ts" />

declare module "fontkit" {
  export interface GlyphPath {
    toSVG(): string;
  }
  export interface Glyph {
    readonly path: GlyphPath;
    readonly advanceWidth: number;
  }
  export interface GlyphPosition {
    readonly xAdvance: number;
  }
  export interface GlyphRun {
    readonly glyphs: readonly Glyph[];
    readonly positions: readonly GlyphPosition[];
    readonly advanceWidth: number;
  }
  export interface Font {
    readonly unitsPerEm: number;
    layout(text: string): GlyphRun;
    getVariation(settings: Readonly<Record<string, number>>): Font;
  }
  export function create(buffer: Uint8Array): Font;
}

/// <reference path="../.astro/types.d.ts" />

interface Window {
  /** Stellt Tag-/Abendquellen auf die gewählte Darstellung um (BaseLayout). */
  __themeMedia?: () => void;
  plausible?: (event: string, options?: { props?: Record<string, string | number>; callback?: () => void }) => void;
}

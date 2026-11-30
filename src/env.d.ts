/// <reference path="../.astro/types.d.ts" />

interface Window {
  plausible?: (event: string, options?: { props?: Record<string, string | number>; callback?: () => void }) => void;
}

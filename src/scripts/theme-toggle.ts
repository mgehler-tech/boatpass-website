/**
 * Hell/Dunkel-Umschalter (auf allen Seiten): ab 1024 px in der Kopfzeile,
 * darunter im Fuß des mobilen Menüs. Beide Pillen stehen im DOM; deshalb
 * arbeitet das Skript über Klasse und data-Attribut statt über IDs.
 *
 * Der Zustand liegt als Klasse `dark` am <html> und in localStorage `theme`;
 * das Inline-Skript im BaseLayout stellt ihn vor dem ersten Paint wieder her.
 * Alle Umschalter auf der Seite zeigen immer denselben Zustand.
 */
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

function choices(): HTMLButtonElement[] {
  return Array.from(document.querySelectorAll<HTMLButtonElement>('button.theme-choice[data-theme-set]'));
}

function syncThemeToggles(): void {
  const isDark = document.documentElement.classList.contains('dark');
  for (const btn of choices()) {
    const active = (btn.dataset.themeSet === 'dark') === isDark;
    btn.setAttribute('aria-pressed', String(active));
  }
}

function showTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  window.__themeMedia?.();
  syncThemeToggles();
}

export function applyTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* privater Modus o. ä.: Zustand gilt dann nur für diese Seite */
  }
  showTheme(theme);
}

export function initThemeToggles(): void {
  for (const btn of choices()) {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeSet === 'dark' ? 'dark' : 'light'));
  }
  syncThemeToggles();
  // „Zurück" holt die Seite fertig aus dem Speicher (bfcache), das Inline-Skript
  // läuft dann nicht: die inzwischen auf einer anderen Seite gewählte Darstellung nachziehen.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') showTheme(saved);
    } catch {
      /* ohne Speicher gibt es nichts nachzuziehen */
    }
  });
}

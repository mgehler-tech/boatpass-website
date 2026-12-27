/**
 * Eine Fragekarte (QuestionCard.astro) zwischen Lesen und Selbsttest umbauen.
 * Genutzt von den Themenseiten (QuestionList), von den Fragen in Artikeln
 * (ArticleQuestion) und vom Schnelltest der Übersichten (HubQuickTest).
 */
const KEYS = ['A', 'B', 'C', 'D'];

export interface CardText {
  right: string;
  /** Mit Platzhalter {key} für den richtigen Buchstaben. */
  wrong: string;
  mine: string;
}

/** Rückmeldung an einer einzelnen Karte (Artikel, Schnelltest der Übersichten). */
export const CARD_TEXT: Record<'de' | 'en', CardText> = {
  de: { right: 'Richtig!', wrong: 'Leider falsch. Richtig ist Antwort {key}.', mine: 'Deine Antwort' },
  en: { right: 'Correct!', wrong: 'Not quite. The correct answer is {key}.', mine: 'Your answer' },
};

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Antworten in amtlicher Reihenfolge; Antwort 0 ist die richtige. */
export function answersOf(card: HTMLElement): HTMLElement[] {
  const all = [...card.querySelectorAll<HTMLElement>('.cq-a')];
  all.forEach((li, i) => { li.dataset.i ??= String(i); });
  return all.sort((a, b) => Number(a.dataset.i) - Number(b.dataset.i));
}

/**
 * Karte zurücksetzen. `order` = Reihenfolge der amtlichen Antworten im
 * Selbsttest, null = Lesemodus. Umgestellt wird im DOM, nicht nur optisch per
 * order: Sonst läse ein Screenreader die richtige Antwort immer zuerst vor und
 * die Tab-Reihenfolge passte nicht zum Bild (WCAG 1.3.2, 2.4.3).
 */
export function arrange(card: HTMLElement, order: number[] | null) {
  delete card.dataset.answered;
  card.querySelector('.cq-next')?.remove();
  const verdict = card.querySelector<HTMLElement>('.cq-verdict');
  if (verdict) {
    verdict.hidden = true;
    verdict.textContent = '';
    verdict.setAttribute('aria-live', 'polite');
    delete verdict.dataset.state;
  }
  const list = card.querySelector<HTMLElement>('.cq-answers');
  if (!list) return;
  const official = answersOf(card);
  (order ?? official.map((_, i) => i)).forEach((i, pos) => {
    const li = official[i];
    list.append(li);
    li.classList.remove('is-chosen-wrong');
    const key = li.querySelector('.cq-key');
    if (key) key.textContent = KEYS[pos];
    li.querySelector('.cq-tag--mine')?.remove();
    // Echte Knöpfe im li: Die Liste bleibt eine Liste (Audit 2, Z1), und der
    // Fokus bleibt nach der Wahl auf der Antwort (Audit 3, X1).
    let btn = li.querySelector<HTMLButtonElement>('.cq-pick');
    if (order) {
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cq-pick';
        btn.append(...li.childNodes);
        li.append(btn);
      }
      btn.removeAttribute('aria-disabled');
    } else if (btn) btn.replaceWith(...btn.childNodes);
  });
}

/** Antwort auflösen. `quiet`: beim Wiederherstellen nichts ansagen lassen. */
export function mark(card: HTMLElement, pick: number, text: CardText, quiet = false) {
  const official = answersOf(card);
  const ok = pick === 0;
  card.dataset.answered = '';
  card.querySelectorAll<HTMLElement>('.cq-pick').forEach((b) => b.setAttribute('aria-disabled', 'true'));
  if (!ok) {
    const li = official[pick];
    li.classList.add('is-chosen-wrong');
    const tag = document.createElement('span');
    tag.className = 'cq-tag cq-tag--mine';
    tag.textContent = text.mine;
    (li.querySelector('.cq-pick') ?? li).append(tag);
  }
  const verdict = card.querySelector<HTMLElement>('.cq-verdict');
  if (!verdict) return;
  if (quiet) verdict.removeAttribute('aria-live');
  verdict.hidden = false;
  verdict.dataset.state = ok ? 'right' : 'wrong';
  // Den Buchstaben nennen: Der Hinweis auf eine Farbe half weder im
  // Kontrastmodus noch beim Vorlesen (WCAG 1.3.3).
  const key = official[0].querySelector('.cq-key')?.textContent?.trim() ?? '';
  verdict.textContent = (ok ? text.right : text.wrong).replace('{key}', key);
}

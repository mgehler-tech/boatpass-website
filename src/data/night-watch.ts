// Texte und Runden der Nachtwache (components/NightWatch.astro). Regeln wie im
// Ratgeber „Lichterführung“: KVR Regeln 13 bis 15, 17, 21 und 23.
import type { View } from '../scripts/night-boat';

export type Lang = 'de' | 'en';
export type Answer = 'give' | 'hold' | 'both';
export type Round = [view: View, angle: number];

/** Richtige Antwort je Lage. */
export const ANSWER: Record<View, Answer> = { port: 'give', starboard: 'hold', ahead: 'both', astern: 'give' };

/** Startseite: eine Runde. Ratgeber: fünf, mit anderem Einstieg als die Startseite. */
export const FIRST_ROUNDS: Record<1 | 5, Round[]> = {
  1: [['port', 300]],
  5: [['starboard', 58], ['astern', 186], ['port', 300], ['ahead', 0], ['port', 332]],
};

/** Artikel und Abschnitt (id der Überschrift), an dessen Ende das volle Spiel steht. */
const ARTICLE: Record<Lang, [slug: string, heading: string]> = {
  de: ['lichterfuehrung-erklaert', 'die-grundlichter-und-ihre-sektoren'],
  en: ['navigation-lights-explained', 'the-basic-lights-and-their-arcs'],
};
export const WATCH_ID: Record<Lang, string> = { de: 'nachtwache', en: 'night-watch' };
export const watchHeading = (slug: string, lang: Lang) => (ARTICLE[lang][0] === slug ? ARTICLE[lang][1] : null);
export const watchHref = (lang: Lang) => `${lang === 'de' ? '/blog/' : '/en/blog/'}${ARTICLE[lang][0]}/#${WATCH_ID[lang]}`;

interface Case {
  seen: string; move: string;
  ok: string; no: string; rule: string; memo: string; from: string;
  /** Statt `from`, wenn sich die Lage beim richtigen Manöver ändert. */
  okFrom?: string;
  /** Freies Drehen und Fassung ohne JavaScript. */
  title: string; short: string;
}

export const WATCH_TEXT = {
  de: {
    title: 'Rot, Grün oder Weiß?',
    lede: 'Deine Nachtwache: Du siehst nur die Lichter eines anderen Boots. Entscheide, wer ausweicht.',
    articleTitle: 'Nachtwache: Wer weicht aus?',
    articleLede: 'Fünf Begegnungen im Dunkeln. Du siehst nur die Lichter und entscheidest.',
    ask: 'Wer weicht aus?',
    answers: { give: 'Ich weiche aus', hold: 'Ich halte Kurs', both: 'Wir weichen beide aus' } as Record<Answer, string>,
    cases: {
      port: { seen: 'Du siehst Weiß und Rot.', move: 'Es nähert sich von rechts.', ok: 'Richtig, du weichst aus.', no: 'Du weichst aus.', rule: 'Rot ist seine Backbordseite. Das andere Boot kommt von deiner Steuerbordseite, also machst du Platz.', memo: 'Rot heißt: Du bist dran.', from: 'Du stehst im roten Sektor.', title: 'Du siehst Rot.', short: 'Kreuzen sich eure Kurse, musst du ausweichen.' },
      starboard: { seen: 'Du siehst Weiß und Grün.', move: 'Es nähert sich von links.', ok: 'Richtig, du hältst Kurs.', no: 'Du hältst Kurs.', rule: 'Grün ist seine Steuerbordseite. Das andere Boot muss ausweichen. Du bleibst bei Kurs und Tempo und behältst es im Auge.', memo: 'Grün heißt: Kurs halten.', from: 'Du stehst im grünen Sektor.', title: 'Du siehst Grün.', short: 'Kreuzen sich eure Kurse, weicht das andere Boot aus. Du hältst Kurs.' },
      ahead: { seen: 'Du siehst Weiß, Grün und Rot.', move: 'Es kommt schnell näher.', ok: 'Richtig, ihr weicht beide aus.', no: 'Ihr weicht beide aus.', rule: 'Beide Seitenlichter zugleich: Es fährt genau auf dich zu. Ihr dreht beide nach Steuerbord, also nach rechts.', memo: 'Beide Farben: beide nach rechts.', from: 'Du stehst genau vor dem Bug.', okFrom: 'Beim Ausweichen siehst du nur noch sein weißes und sein rotes Licht.', title: 'Es kommt auf dich zu.', short: 'Ihr weicht beide nach Steuerbord aus.' },
      astern: { seen: 'Du siehst nur ein weißes Licht.', move: 'Du holst es langsam ein.', ok: 'Richtig, du weichst aus.', no: 'Du weichst aus.', rule: 'Das ist sein Hecklicht: Es fährt von dir weg. Wer überholt, weicht aus.', memo: 'Weiß allein: Wer überholt, weicht aus.', from: 'Du stehst im Sektor des Hecklichts.', title: 'Es fährt von dir weg.', short: 'Überholst du es, musst du ausweichen.' },
    } as Record<View, Case>,
    /** Vor `no`: Kurs gehalten statt ausgewichen / unnötig oder nur halb richtig ausgewichen. */
    near: 'Zu nah.', off: 'Nicht ganz.',
    clear: 'Klar vorbei', close: 'Zu nah!', unclear: 'Unklar',
    next: 'Nächstes Licht', result: 'Zur Auswertung', full: 'Ganze Nachtwache spielen', again: 'Noch eine Wache', back: 'Zurück zur Nachtwache', turn: 'Boot frei drehen',
    rounds: 'Runden', round: 'Runde {n}', right: 'richtig', wrong: 'falsch', counter: '{n} von {total}',
    ends: [
      ['{n} von 5. Übung hilft.', 'Lichter verwechselt am Anfang fast jeder. Eine zweite Wache lohnt sich.'],
      ['{n} von 5. Sicher durch die Nacht.', 'Das meiste sitzt schon. Der Rest kommt mit ein wenig Übung.'],
      ['5 von 5. Klar Schiff.', 'Alle Lichter richtig gelesen.'],
    ] as [string, string][],
    app: 'In der App übst du die Lichter mit den amtlichen Prüfungsfragen.',
    slider: 'Boot drehen', chipsLabel: 'Blickrichtung wählen', chips: { ahead: 'Von vorn', starboard: 'Steuerbord', astern: 'Von hinten', port: 'Backbord' } as Record<View, string>,
    you: 'Du', sectors: 'Lichtsektoren des anderen Boots, von oben gesehen',
    pause: 'Bewegung anhalten',
    note: 'Gilt für zwei Motorboote in Fahrt nach den Kollisionsverhütungsregeln (KVR).',
  },
  en: {
    title: 'Red, green or white?',
    lede: 'Your night watch: all you can see are the lights of another boat. Decide who gives way.',
    articleTitle: 'Night watch: who gives way?',
    articleLede: 'Five encounters in the dark. You see only the lights and decide.',
    ask: 'Who gives way?',
    answers: { give: 'I give way', hold: 'I hold my course', both: 'We both give way' } as Record<Answer, string>,
    cases: {
      port: { seen: 'You see white and red.', move: 'It is closing in from the right.', ok: 'Right, you give way.', no: 'You give way.', rule: 'Red marks its port side. The other boat is coming from your starboard side, so you make room.', memo: 'Red means: it is up to you.', from: 'You are in the red sector.', title: 'You see red.', short: 'If your courses cross, you must give way.' },
      starboard: { seen: 'You see white and green.', move: 'It is closing in from the left.', ok: 'Right, you hold your course.', no: 'You hold your course.', rule: 'Green marks its starboard side. The other boat has to give way. You keep your course and speed and keep an eye on it.', memo: 'Green means: hold your course.', from: 'You are in the green sector.', title: 'You see green.', short: 'If your courses cross, the other boat gives way. You hold your course.' },
      ahead: { seen: 'You see white, green and red.', move: 'It is closing in fast.', ok: 'Right, you both give way.', no: 'You both give way.', rule: 'Both sidelights at once: it is heading straight for you. You both turn to starboard, which means to the right.', memo: 'Both colours: both turn right.', from: 'You are right in front of its bow.', okFrom: 'As you both turn, only its white and red lights stay in view.', title: 'It is heading towards you.', short: 'You both alter course to starboard.' },
      astern: { seen: 'You see a single white light.', move: 'You are slowly catching up.', ok: 'Right, you give way.', no: 'You give way.', rule: 'That is its stern light: it is moving away from you. Whoever overtakes gives way.', memo: 'White alone: the overtaking boat gives way.', from: 'You are in the sector of the stern light.', title: 'It is moving away from you.', short: 'If you overtake it, you must keep clear.' },
    } as Record<View, Case>,
    near: 'Too close.', off: 'Not quite.',
    clear: 'All clear', close: 'Too close!', unclear: 'Unclear',
    next: 'Next light', result: 'See your result', full: 'Play the full night watch', again: 'Another watch', back: 'Back to the night watch', turn: 'Turn the boat freely',
    rounds: 'Rounds', round: 'Round {n}', right: 'correct', wrong: 'wrong', counter: '{n} of {total}',
    ends: [
      ['{n} out of 5. Practice helps.', 'Almost everyone mixes up the lights at first. A second watch is worth it.'],
      ['{n} out of 5. Safely through the night.', 'Most of it is there already. A little practice does the rest.'],
      ['5 out of 5. All shipshape.', 'You read every light correctly.'],
    ] as [string, string][],
    app: 'In the app you practise the lights with the official exam questions.',
    slider: 'Turn the boat', chipsLabel: 'Choose a viewpoint', chips: { ahead: 'Ahead', starboard: 'Starboard', astern: 'Astern', port: 'Port' } as Record<View, string>,
    you: 'You', sectors: 'Light sectors of the other boat, seen from above',
    pause: 'Pause motion',
    note: 'Applies to two motorboats under way according to the collision regulations (COLREGs).',
  },
};
export type WatchText = (typeof WATCH_TEXT)['de'];

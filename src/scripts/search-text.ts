/**
 * Gemeinsame Textsuche für FAQ und Ratgeber: geschützte Leerzeichen, weiche
 * Trennstellen und Groß-/Kleinschreibung zählen nicht, und die Wörter der
 * Eingabe dürfen in beliebiger Reihenfolge vorkommen („Kosten Prüfung“).
 *
 * Dazu kennt sie andere Wörter für dasselbe: „Schwimmweste“ findet die
 * Rettungsweste, „MOB“ das Mann-über-Bord-Manöver (siehe GROUPS).
 */
export function norm(t: string) {
  return t.toLowerCase().replace(/[\u00AD\u200B\u2060]/g, '').replace(/\u2011/g, '-').replace(/\u2019/g, "'").replace(/[\s\u00A0\u202F]+/g, ' ').trim();
}

/**
 * Eingabe ohne Satzzeichen an den Wörtern: „Schleuse“ in Anführungszeichen,
 * „Kosten?“ und „112.“ suchen dasselbe wie ohne. Im Wort bleiben sie stehen
 * („9,99“, „right-of-way“), nur „Kosten/Prüfung“ sind zwei Wörter.
 */
export function tidy(query: string) {
  return query
    .replace(/[\u00AD\u200B\u2060]/g, '')
    .replace(/(\p{L})[,;:/](?=\p{L})/gu, '$1 ')
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}€§]+|[^\p{L}\p{N}€§%°]+$/gu, ''))
    .filter(Boolean)
    .join(' ');
}

/** Englisch: amerikanische Schreibweisen wie die britischen der Seite lesen. */
const british = (t: string) => t
  .replace(/licens(?=e|ing)/g, 'licenc').replace(/harbor/g, 'harbour').replace(/maneuver/g, 'manoeuvre').replace(/practic(?=ed|ing)/g, 'practis').replace(/\bmeter/g, 'metre');

export type Lang = 'de' | 'en';
/** Wörter, die Leute eintippen → Wörter, die in den Texten stehen. `label` nennt das Thema im Status. */
export interface Group { typed: string[]; finds: string[]; label?: string }

const GROUPS: Record<Lang, Group[]> = {
  de: [
    { typed: ['schwimmweste', 'rettungsweste', 'weste'], finds: ['rettungsweste', 'schwimmweste'], label: 'Rettungsweste' },
    { typed: ['augen', 'auge', 'brille', 'kontaktlinsen', 'sehhilfe', 'sehtest', 'sehstärke', 'farbenblind', 'optiker'], finds: ['sehtest', 'seh-, hör-'], label: 'Sehtest' },
    { typed: ['mob', 'mann über bord', 'mensch über bord', 'person über bord', 'über bord'], finds: ['über bord', 'über-bord'], label: 'Mann über Bord' },
    { typed: ['kanal 16', 'kanal 70', 'funkkanal'], finds: ['kanäle', 'notruf'], label: 'Kanäle und Notruf' },
    { typed: ['durchgefallen', 'durchfallen', 'nicht geschafft', 'nicht bestanden', 'nachprüfung'], finds: ['nicht bestanden', 'nicht bestehst', 'prüfung falle'], label: 'Prüfung nicht bestanden' },
    { typed: ['handy', 'smartphone', 'tablet'], finds: ['iphone', 'android'], label: 'iPhone und Android' },
    { typed: ['verloren', 'verlust', 'gestohlen', 'geklaut'], finds: ['verloren'], label: 'verloren' },
    { typed: ['bojen', 'boje', 'tonnen', 'tonne'], finds: ['tonne', 'seezeichen', 'betonnung'], label: 'Seezeichen' },
    { typed: ['vorfahrt', 'vorrang'], finds: ['vorfahrt', 'ausweich'], label: 'Ausweichregeln' },
    { typed: ['alkohol', 'bier', 'betrunken', 'promille'], finds: ['promille', 'alkohol'], label: 'Promillegrenze' },
    { typed: ['preis', 'preise', 'gebühr', 'gebühren', 'teuer', 'billig', 'günstig'], finds: ['kosten', 'kostet', 'gebühr', 'preis'], label: 'Kosten' },
    { typed: ['anhänger', 'hänger'], finds: ['trailer'], label: 'Trailern' },
    { typed: ['beleuchtung', 'lampen', 'positionslichter', 'licht'], finds: ['lichter'], label: 'Lichterführung' },
    { typed: ['funkgerät', 'funklizenz', 'funkschein', 'funkzeugnis', 'vhf', 'ukw'], finds: ['funk'], label: 'Funk' },
    { typed: ['seil', 'seile', 'tau', 'taue', 'leinen'], finds: ['leinen', 'vertäu'], label: 'Leinen' },
    { typed: ['einlagern', 'einmotten'], finds: ['winter'], label: 'Winterlager' },
    { typed: ['zusammenstoß', 'crash', 'schaden'], finds: ['unfall', 'kollision', 'versicherung'], label: 'Unfall' },
    { typed: ['anmeldung', 'anmelden', 'termin'], finds: ['anmeld'], label: 'Anmeldung' },
    { typed: ['arzt', 'attest', 'gesundheit', 'krankheit', 'behinderung', 'hörtest'], finds: ['gesundheit', 'ärztlich', 'attest'], label: 'ärztliches Zeugnis' },
    { typed: ['mindestalter', 'alter', 'wie alt', 'jugendliche', 'teenager'], finds: ['mindestalter', 'jugendliche', 'wie alt'], label: 'Mindestalter' },
    { typed: ['strafe', 'strafen', 'bußgeld'], finds: ['bußgeld', 'strafe'], label: 'Bußgelder' },
    { typed: ['führerscheinfrei', 'ohne führerschein', 'ohne schein', '15 ps', '15ps'], finds: ['ohne führerschein', 'führerscheinfrei', '15-ps', '15 ps'], label: '15-PS-Regel' },
    { typed: ['einparken', 'parken'], finds: ['anlegen', 'hafenmanöver'], label: 'Anlegen' },
    { typed: ['sturm', 'unwetter', 'blitz'], finds: ['gewitter', 'wetterwarn', 'blitz', 'sturm'], label: 'Gewitter' },
    { typed: ['ebbe', 'flut', 'tiden', 'gezeiten'], finds: ['gezeiten', 'tide'], label: 'Gezeiten' },
    { typed: ['leihen', 'ausleihen', 'bootsverleih', 'mieten'], finds: ['charter', 'mieten'], label: 'Charter' },
    { typed: ['urlaub'], finds: ['ausland', 'charter'], label: 'Ausland' },
    { typed: ['sos', 'mayday', 'hilfe rufen'], finds: ['mayday', 'notruf', 'notsignal'], label: 'Notruf' },
    { typed: ['benzin', 'diesel', 'sprit'], finds: ['tanken', 'kraftstoff'], label: 'Tanken' },
    { typed: ['rückwärts', 'steuern', 'lenken'], finds: ['ruder', 'rückwärts'], label: 'Ruderlage' },
  ],
  en: [
    { typed: ['life vest', 'life jacket', 'lifejacket', 'lifevest', 'pfd'], finds: ['life jacket', 'lifejacket'], label: 'life jackets' },
    { typed: ['eyes', 'eye', 'glasses', 'vision', 'eyesight', 'contact lenses', 'colour blind', 'color blind'], finds: ['eyesight', 'eye test'], label: 'the eyesight test' },
    { typed: ['mob', 'man overboard', 'person overboard', 'overboard'], finds: ['overboard'], label: 'man overboard' },
    { typed: ['channel 16', 'channel 70'], finds: ['channels', 'distress call'], label: 'radio channels and distress calls' },
    { typed: ['failed', 'fail', 'failing', 'retake', 'resit', 'not passed'], finds: ['failed', 'fail the', 'not passed', 'retake'], label: 'failing the exam' },
    { typed: ['phone', 'smartphone', 'mobile', 'tablet'], finds: ['iphone', 'android'], label: 'iPhone and Android' },
    { typed: ['lost', 'stolen'], finds: ['lost or', 'lost your', 'replacement'], label: 'lost licences' },
    { typed: ['buoys', 'buoy'], finds: ['buoys', 'buoyage', 'sea marks'], label: 'sea marks' },
    { typed: ['right of way', 'give way', 'priority'], finds: ['right of way', 'give way'], label: 'right of way' },
    { typed: ['drunk', 'beer', 'alcohol', 'drinking'], finds: ['alcohol'], label: 'the alcohol limit' },
    { typed: ['costs', 'cost', 'price', 'prices', 'fee', 'fees', 'expensive', 'cheap'], finds: ['costs', 'sbf cost', 'fee', 'price', 'saving money'], label: 'costs' },
    { typed: ['vhf', 'radio'], finds: ['radio', 'vhf'], label: 'radio' },
    { typed: ['rope', 'ropes'], finds: ['mooring lines', 'rope'], label: 'mooring lines' },
    { typed: ['crash', 'damage'], finds: ['accident', 'collision', 'insurance'], label: 'accidents' },
    { typed: ['sign up', 'registration', 'register', 'book'], finds: ['regist'], label: 'registration' },
    { typed: ['doctor', 'medical', 'illness', 'disability', 'hearing test'], finds: ['medical', 'health'], label: 'the medical certificate' },
    { typed: ['age', 'how old', 'teenager', 'teenagers', 'minimum age'], finds: ['minimum age', 'teenager', 'how old'], label: 'the minimum age' },
    { typed: ['penalty', 'penalties', 'fine', 'fines'], finds: ['fines', 'penalt'], label: 'fines' },
    { typed: ['licence-free', 'no licence', 'without a licence', '15 hp', '15hp'], finds: ['without a licence', '15-hp', '15 hp'], label: 'the 15-HP rule' },
    { typed: ['parking'], finds: ['docking', 'mooring'], label: 'docking' },
    { typed: ['storm', 'lightning'], finds: ['thunderstorm', 'lightning', 'weather warn'], label: 'thunderstorms' },
    { typed: ['ebb', 'flood', 'tide', 'tides'], finds: ['tide', 'tidal'], label: 'tides' },
    { typed: ['hire', 'rental', 'rent'], finds: ['charter', 'renting'], label: 'charter' },
    { typed: ['vacation', 'holiday'], finds: ['abroad', 'charter'], label: 'sailing abroad' },
    { typed: ['sos', 'mayday', 'emergency'], finds: ['mayday', 'distress', 'emergency'], label: 'distress signals' },
    { typed: ['petrol', 'gas', 'gasoline', 'diesel'], finds: ['refuel', 'fuel'], label: 'refuelling' },
    { typed: ['steering', 'reverse'], finds: ['rudder', 'reverse'], label: 'the rudder' },
  ],
};

export interface Part { typed: string; any: string[]; label?: string }

/** Zerlegt die Eingabe: jeder Teil muss vorkommen, je Teil genügt eines der Wörter. */
export function parse(query: string, lang: Lang = 'de', more: Group[] = []): Part[] {
  const clean = (t: string) => (lang === 'en' ? british(norm(t)) : norm(t));
  const parts: Part[] = [];
  const all = [...more, ...GROUPS[lang]]
    .flatMap((g) => g.typed.map((key) => ({ key: clean(key), g })))
    .sort((a, b) => b.key.length - a.key.length);
  // Mit Bindestrichen getippte Wortgruppen („right-of-way“) wie mit Leerzeichen lesen.
  const groups = new Set(all.map(({ key }) => key).filter((key) => key.includes(' ')));
  const open = (w: string) => w.replace(/-+/g, ' ');
  let rest = ` ${clean(tidy(query)).replace(/\S+-\S+/g, (w) => (groups.has(open(w)) ? open(w) : w))} `;
  if (!rest.trim()) return [];
  for (const { key, g } of all) {
    // Ganze Wörter; ab fünf Buchstaben auch mit Endung („Schwimmwesten“).
    const at = rest.indexOf(key.length >= 5 ? ` ${key}` : ` ${key} `);
    if (at < 0) continue;
    const end = rest.indexOf(' ', at + key.length + 1);
    const typed = rest.slice(at + 1, end);
    if (typed.length > key.length + 2) continue; // anderes Wort: „Preisliste“ ist nicht „Preis“
    // Das Getippte selbst zählt nur am Wortanfang, sonst träfe „Licht“ jede Pflicht;
    // kurze Kürzel (MOB, VHF) gar nicht, sonst träfe „mobil“.
    parts.push({ typed, any: [...(typed.length > 3 ? [` ${typed}`] : []), ...g.finds.map(clean)], label: g.label });
    rest = `${rest.slice(0, at)} ${rest.slice(end)}`;
  }
  // Zahl und Einheit gehören zusammen („9,99 €“, „15 PS“), sonst träfe „€“ alles.
  const words = rest.trim().replace(/(\d) (€|ps|hp|kw|kn|m|km|jahre|years)(?=\s|$)/g, '$1\u00A0$2').split(' ').filter(Boolean).map((w) => w.replace('\u00A0', ' '));
  for (const w of words) {
    // Beim Tippen schon mitdenken: „schwimmw“ führt zur Schwimmweste.
    const ahead = w.length >= 5 ? all.find(({ key }) => key.startsWith(w) && !key.includes(' ')) : undefined;
    parts.push({ typed: w, any: [w, ...(w.includes('-') ? [open(w)] : []), ...(ahead?.g.finds.map(clean) ?? [])], label: ahead?.g.label });
  }
  return parts;
}

/**
 * Bewertet einen Eintrag: 0 = kein Treffer, sonst je höher, desto besser.
 * `fields` nennt die Texte vom wichtigsten zum unwichtigsten (Titel zuerst).
 */
export function score(fields: string[], parts: Part[], lang: Lang = 'de') {
  const hay = fields.map((f) => ` ${lang === 'en' ? british(norm(f)) : norm(f)}`);
  let sum = 0;
  for (const p of parts) {
    const at = hay.findIndex((h) => p.any.some((w) => h.includes(w)));
    if (at < 0) return 0;
    // Mehrere passende Wörter an derselben Stelle: noch etwas besser.
    sum += hay.length - at + p.any.filter((w) => hay[at].includes(w)).length / 10;
  }
  return parts.length ? sum : 1;
}

/** Thema, das nur über ein anderes Wort gefunden wurde: „Schwimmweste“ → „Rettungsweste“. */
export function via(parts: Part[], lang: Lang = 'de') {
  const p = parts.find((x) => x.label);
  if (!p?.label) return '';
  const l = lang === 'en' ? british(norm(p.label)) : norm(p.label);
  return l.includes(p.typed) || p.typed.includes(l) ? '' : p.label;
}

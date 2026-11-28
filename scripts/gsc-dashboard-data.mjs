#!/usr/bin/env node
/**
 * Schreibt die Datendateien für den Reiter „Website“ im Dashboard „BoatPass: Finanzen &
 * Marketing“ (https://claude.ai/artifact/WXfsBwsCnMfCwz2n3Mtwy7). Deterministisch, kein LLM.
 * Hochgeladen werden sie donnerstags von der Routine „GSC-Umsetzung“
 * (docs/seo-automation/routine-gsc-umsetzung.md, Abschnitt „Dashboard“).
 *
 * Env:
 *   GSC_REPORT    – Pfad zum JSON-Report      (Default: /tmp/gsc-report.json)
 *   GSC_LOG       – Protokoll der Routine     (Default: docs/seo-automation/gsc-umsetzung-log.md)
 *   GSC_DASH_DIR  – Zielordner                (Default: docs/seo-automation/dashboard)
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDashboard } from './lib/gsc-dashboard-build.mjs';

const REPORT = process.env.GSC_REPORT || '/tmp/gsc-report.json';
const LOG = process.env.GSC_LOG || 'docs/seo-automation/gsc-umsetzung-log.md';
const DIR = process.env.GSC_DASH_DIR || 'docs/seo-automation/dashboard';

const report = JSON.parse(readFileSync(REPORT, 'utf8'));
const log = existsSync(LOG) ? readFileSync(LOG, 'utf8') : '';
const files = buildDashboard(report, log);

mkdirSync(DIR, { recursive: true });
for (const [name, data] of Object.entries(files)) {
  writeFileSync(join(DIR, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
console.log(`Dashboard-Daten geschrieben: ${Object.keys(files).map((n) => `${n}.json`).join(', ')} → ${DIR}`);

#!/usr/bin/env node
// Fails when what the user sees changes without a matching in-app update card.
// Content lives under tree/, packs/ and config.json; when any of those changes,
// tree/main.js must change too and its CONTENT_V must go up, because the card
// only appears when the applied version is behind CONTENT_V.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const sh = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();
const changed = sh('git diff --name-only HEAD~1 HEAD').split('\n').filter(Boolean);
const contentTouched = changed.some((f) => f.startsWith('tree/') || f.startsWith('packs/') || f === 'config.json');
const mainJs = changed.includes('tree/main.js');
const versionOf = (src) => {
  const m = src.match(/const CONTENT_V = (\d+);/);
  return m ? Number(m[1]) : null;
};
if (!contentTouched) { console.log('no content change in the last commit'); process.exit(0); }
const now = versionOf(readFileSync('tree/main.js', 'utf8'));
let before = null;
try { before = versionOf(sh('git show HEAD~1:tree/main.js')); } catch (_) { before = null; }
if (!mainJs) {
  console.error('content changed but tree/main.js did not: bump CONTENT_V and add that update\'s changelog lines');
  process.exit(1);
}
if (now === null || before === null || now <= before) {
  console.error(`CONTENT_V did not increase (was ${before}, now ${now}): no card would appear`);
  process.exit(1);
}
console.log(`content v${before} -> v${now}: card will show`);

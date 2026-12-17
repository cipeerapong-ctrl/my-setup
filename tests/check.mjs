// node tests/check.mjs — loads the site's scripts in a vm and checks every registered scenario and drill:
// candles valid (OHLC, tick, open = previous close), steps in bar order and inside the series, every overlay
// bar inside the series, FVG overlays really are gaps, trade images exist. Exit code 1 on any problem.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console, Math, Date, JSON, Promise, setTimeout };
ctx.globalThis = ctx; ctx.window = ctx;
vm.createContext(ctx);
const files = [
  'assets/js/core/ns.js', 'assets/js/core/rng.js', 'assets/js/core/sessions.js', 'assets/js/core/gen.js',
  'assets/js/core/build.js', 'assets/js/core/ui.js',
  ...fs.readdirSync(path.join(root, 'assets/js/data')).filter(f => f.endsWith('.js')).sort().map(f => 'assets/js/data/' + f)
];
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });

const TJR = ctx.TJR, errs = [];
const imgs = new Set(fs.readdirSync(path.join(root, 'assets/img/trades')));
const BAR_FIELDS = ['from', 'to', 'bar', 'at', 'appearAt', 'stateAt', 'endAt'];

function checkBuilt(id, built, noSteps) {
  const cs = built.data && built.data.candles;
  if (!cs || cs.length < 20) { errs.push(`${id}: fewer than 20 candles`); return; }
  for (const e of TJR.gen.validate(cs)) errs.push(`${id}: candle ${e}`);
  const n = cs.length;
  (built.overlays || []).forEach((o, i) => {
    for (const f of BAR_FIELDS) if (o[f] != null && (o[f] < 0 || o[f] >= n || o[f] !== Math.floor(o[f])))
      errs.push(`${id}: overlay ${i} (${o.type}) ${f}=${o[f]} outside 0..${n - 1}`);
    if (o.a && (o.a.bar < 0 || o.a.bar >= n)) errs.push(`${id}: trend a.bar outside`);
    if (o.b && (o.b.bar < 0 || o.b.bar >= n)) errs.push(`${id}: trend b.bar outside`);
    if (o.type === 'fvg') {
      const a = cs[o.from], c = cs[o.to];
      const ok = o.dir === 'bull' ? c.l > a.h && o.low >= a.h - 1e-9 && o.high <= c.l + 1e-9
                                  : c.h < a.l && o.high <= a.l + 1e-9 && o.low >= c.h - 1e-9;
      if (!ok || o.to - o.from !== 2) errs.push(`${id}: overlay ${i} fvg ${o.from}-${o.to} is not a real ${o.dir} gap`);
    }
  });
  if (noSteps) return;
  const steps = built.steps || [];
  if (steps.length < 3) errs.push(`${id}: fewer than 3 steps`);
  steps.forEach((s, i) => {
    if (!(s.at >= 0 && s.at < n)) errs.push(`${id}: step ${i} at=${s.at} outside`);
    if (i && s.at <= steps[i - 1].at) errs.push(`${id}: step ${i} not after step ${i - 1}`);
    if (!s.title || !(s.text || s.html)) errs.push(`${id}: step ${i} needs title and text`);
  });
}

const scns = TJR.lib.list();
for (const s of scns) {
  if (!TJR.lib.GROUPS[s.group]) errs.push(`${s.id}: unknown group ${s.group}`);
  for (const t of s.trades || []) if (!imgs.has(t.img)) errs.push(`${s.id}: missing image ${t.img}`);
  let built; try { built = s.build(); } catch (e) { errs.push(`${s.id}: build() threw ${e.message}`); continue; }
  checkBuilt(s.id, built);
  if (!built.verdict || typeof built.verdict.ok !== 'boolean') errs.push(`${s.id}: verdict {ok, text} missing`);
}

for (const [k, g] of Object.entries(TJR.guideCharts || {})) {
  try { checkBuilt('guide ' + k, g.build()); } catch (e) { errs.push(`guide ${k}: build() threw ${e.message}`); }
}

const drills = (TJR.drills && TJR.drills.list && TJR.drills.list()) || [];
for (const d of drills) {
  let built; try { built = d.build(); } catch (e) { errs.push(`drill ${d.id}: build() threw ${e.message}`); continue; }
  checkBuilt('drill ' + d.id, { data: built.data, overlays: (built.overlays || []).concat(built.reveal || []) }, true);
  if (!built.questions || !built.questions.length) errs.push(`drill ${d.id}: no questions`);
  if (!(built.stop > 10 && built.stop < built.data.candles.length - 3)) errs.push(`drill ${d.id}: stop bar must leave candles before and after`);
  for (const q of built.questions || []) if (!q.options || !q.options.some(o => o.correct)) errs.push(`drill ${d.id}: question "${q.q}" has no correct option`);
}

console.log(`scenarios ${scns.length} (${Object.keys(TJR.lib.GROUPS).map(g => g + ' ' + TJR.lib.list(g).length).join(', ')}), drills ${drills.length}`);
if (errs.length) { console.log(errs.map(e => '  ✗ ' + e).join('\n')); process.exit(1); }
console.log('all checks passed');

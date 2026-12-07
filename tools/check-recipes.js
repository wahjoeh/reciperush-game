// Validates every order file in js/recipes/ — run:  node tools/check-recipes.js
//
// Recipe schema (see js/recipes/esteh.js for a full example):
//   id, tier (1-3), icon, color, kind ('cook'|'diy'|'lab'|'tech'|'aid'), title, titleId, goal,
//   flow[] (≥3 distinct stations from: order, prep, cook, combo, fix, film), twist (null|'rush'|'blackout'),
//   blurb, blurbId, matLabel, toolLabel (or null),
//   customer: { name, role, g ('m'|'f'), look, order, orderId, q: { q, id, opts[{ t, ok, why }] } }   — exactly one ok
//   goals[]: { t, ok, why }  — exactly one ok and its t must equal goal
//   items[]: { n, icon, type ('m'|'t'), full }      decoys[]: { n, icon, why }
//   qty[]: { t, bad[≥2], why, q?, qId? }               (prep needs ≥2 decoys and ≥1 qty)
//   steps[≥5]: { t, id, v, opts[2], why, adv?, advWhy?, orderWhy? }
//       t must be an imperative sentence whose action verb (found by the game's own scanner) is v
//   advDecoys[]: { w, why }                         (combo needs ≥2 steps with adv and ≥1 decoy)
//   fix: { by, icon, note, noteId, lines[]: { t, head?, e?: { type, fix, opts[≥2], why, to?, swap?, otherTo? } } }
//   film: { q, qId, keys[≥3], starters[], model }  — the model must pass every caption check
//   vocab: { word: { d, id, ex } }, note? (optional closing line)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { console, window: {}, document: { addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const expose = ';this.RECIPES=RECIPES;this.STATIONS=typeof STATIONS!=="undefined"?STATIONS:this.STATIONS;'
  + 'this.scanSentence=typeof scanSentence!=="undefined"?scanSentence:this.scanSentence;this.checkCaption=typeof checkCaption!=="undefined"?checkCaption:this.checkCaption;'
  + 'this.splitVerb=typeof splitVerb!=="undefined"?splitVerb:this.splitVerb;this.VERBS=typeof VERBS!=="undefined"?VERBS:this.VERBS;';
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8') + '\n' + expose, ctx, { filename: f });
load('js/core.js'); load('js/data.js');
const files = fs.readdirSync(path.join(root, 'js/recipes')).filter((f) => f.endsWith('.js'));
files.forEach((f) => load('js/recipes/' + f));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ERR_TYPES = ['safety', 'verb', 'order', 'conn', 'missing', 'qty'];
const KINDS = ['cook', 'diy', 'lab', 'tech', 'aid'];
let errors = 0, warns = 0;
const err = (id, msg) => { errors++; console.log(`✗ ${id}: ${msg}`); };
const warn = (id, msg) => { warns++; console.log(`! ${id}: ${msg}`); };
const need = (id, o, keys, where) => keys.forEach((k) => { if (o == null || o[k] == null || o[k] === '') err(id, `missing ${where}.${k}`); });
const ids = new Set();
const R = ctx.RECIPES;

// every script referenced by index.html must exist
(html.match(/src="([^"?]+)\?v=\d+"/g) || []).forEach((m) => { const f = m.slice(5).split('?')[0]; if (!fs.existsSync(path.join(root, f))) err('index.html', `missing file ${f}`); });
if (/src="[^"]+\.js"/.test(html) || /href="style\.css"/.test(html)) err('index.html', 'every script/style needs ?v=');

R.forEach((r) => {
  const id = r.id || '(no id)';
  if (ids.has(id)) err(id, 'duplicate id'); ids.add(id);
  if (!html.includes(`js/recipes/${id}.js`)) err(id, `index.html has no <script src="js/recipes/${id}.js">`);
  need(id, r, ['tier', 'icon', 'color', 'kind', 'title', 'titleId', 'goal', 'flow', 'blurb', 'blurbId', 'matLabel', 'customer', 'goals', 'items', 'steps', 'vocab'], 'recipe');
  if (![1, 2, 3].includes(r.tier)) err(id, 'tier must be 1, 2 or 3');
  if (!KINDS.includes(r.kind)) err(id, `kind must be one of ${KINDS.join('/')}`);
  if (r.twist != null && !['rush', 'blackout'].includes(r.twist)) err(id, `unknown twist "${r.twist}"`);
  if (r.twist && !r.flow.includes('cook')) err(id, 'a twist needs the cook station');
  // flow
  r.flow.forEach((s) => { if (!ctx.STATIONS[s]) err(id, `unknown station "${s}"`); });
  if (new Set(r.flow).size !== r.flow.length) err(id, 'flow repeats a station');
  if (r.flow.length < 3) err(id, 'flow needs at least 3 different stations');
  // customer & goal
  const c = r.customer || {};
  need(id, c, ['name', 'role', 'g', 'look', 'order', 'orderId', 'q'], 'customer');
  if (c.q) {
    need(id, c.q, ['q', 'id', 'opts'], 'customer.q');
    if ((c.q.opts || []).filter((o) => o.ok).length !== 1) err(id, 'customer.q needs exactly one ok option');
    (c.q.opts || []).forEach((o, i) => need(id, o, ['t', 'why'], `customer.q.opts[${i}]`));
  }
  if (r.goals.filter((g) => g.ok).length !== 1) err(id, 'goals need exactly one ok');
  else if (r.goals.find((g) => g.ok).t !== r.goal) err(id, 'the ok goal must equal recipe.goal');
  r.goals.forEach((g, i) => need(id, g, ['t', 'why'], `goals[${i}]`));
  // items
  r.items.forEach((it, i) => {
    need(id, it, ['n', 'icon', 'type', 'full'], `items[${i}]`);
    if (!['m', 't'].includes(it.type)) err(id, `items[${i}] type must be m or t`);
    if (it.type === 't' && !r.toolLabel) err(id, `items[${i}] is a tool but toolLabel is empty`);
  });
  if (r.flow.includes('prep')) {
    if ((r.decoys || []).length < 2) err(id, 'prep needs at least 2 decoys');
    if ((r.qty || []).length < 1) err(id, 'prep needs at least 1 qty question');
  }
  (r.decoys || []).forEach((d, i) => { need(id, d, ['n', 'icon', 'why'], `decoys[${i}]`); if (r.items.some((it) => it.n === d.n)) err(id, `decoy "${d.n}" is also a real item`); });
  (r.qty || []).forEach((q, i) => {
    need(id, q, ['t', 'bad', 'why'], `qty[${i}]`);
    if ((q.bad || []).length < 2) err(id, `qty[${i}] needs 2 wrong options`);
    if ((q.bad || []).includes(q.t)) err(id, `qty[${i}] answer is also listed as wrong`);
  });
  // steps
  if (r.steps.length < 5) err(id, 'needs at least 5 steps');
  const advs = new Set();
  r.steps.forEach((s, i) => {
    const w = `steps[${i}]`;
    need(id, s, ['t', 'id', 'v', 'opts', 'why'], w);
    if (!/\.$/.test(s.t)) err(id, `${w} must end with a full stop`);
    if (/[.!?]\s/.test(s.t)) err(id, `${w} must be ONE sentence (no . ! ? inside)`);
    const sc = ctx.scanSentence(s.t);
    if (sc.imp !== 'ok') err(id, `${w} is not recognised as imperative: "${s.t}"`);
    else if (sc.verb !== s.v.toLowerCase()) err(id, `${w} scanner verb "${sc.verb}" ≠ v "${s.v}"`);
    if (sc.youWill) err(id, `${w} uses you will/must`);
    if (!ctx.splitVerb(s)[1]) err(id, `${w} verb "${s.v}" not found in the text`);
    if ((s.opts || []).length !== 2) err(id, `${w} needs exactly 2 wrong verbs`);
    if ((s.opts || []).some((o) => o.toLowerCase() === s.v.toLowerCase())) err(id, `${w} wrong verbs contain the answer`);
    if (new Set((s.opts || []).map((o) => o.toLowerCase())).size !== (s.opts || []).length) err(id, `${w} duplicate wrong verbs`);
    (s.opts || []).forEach((o) => { if (!ctx.VERBS.has(o.toLowerCase())) warn(id, `${w} wrong verb "${o}" is not in VERBS`); });
    if (s.adv) {
      const at = s.t.indexOf(s.adv);
      if (at < 1) err(id, `${w} adv "${s.adv}" must appear in the text (not at the very start)`);
      if (!s.advWhy) err(id, `${w} adv needs advWhy`);
      if (advs.has(s.adv)) err(id, `${w} adv "${s.adv}" is used twice`); advs.add(s.adv);
    }
  });
  if (r.flow.includes('combo')) {
    if (advs.size < 2) err(id, 'combo needs at least 2 steps with an adverb');
    if (!(r.advDecoys || []).length) err(id, 'combo needs advDecoys');
    (r.advDecoys || []).forEach((d, i) => { need(id, d, ['w', 'why'], `advDecoys[${i}]`); if (advs.has(d.w)) err(id, `advDecoy "${d.w}" is a real adverb`); });
  }
  // fix
  if (r.flow.includes('fix')) {
    const F = r.fix;
    if (!F) err(id, 'flow has fix but no fix data');
    else {
      need(id, F, ['by', 'icon', 'note', 'noteId', 'lines'], 'fix');
      const errs = F.lines.filter((l) => l.e);
      if (errs.length < 2 || errs.length > 4) err(id, `fix should have 2–4 errors (has ${errs.length})`);
      if (F.lines.length < 5) err(id, 'fix needs at least 5 lines');
      F.lines.forEach((l, k) => {
        if (!l.t) err(id, `fix.lines[${k}] missing t`);
        if (!l.e) return;
        need(id, l.e, ['type', 'fix', 'opts', 'why'], `fix.lines[${k}].e`);
        if (!ERR_TYPES.includes(l.e.type)) err(id, `fix.lines[${k}] unknown error type "${l.e.type}"`);
        if ((l.e.opts || []).length < 2) err(id, `fix.lines[${k}] needs 2 wrong fixes`);
        if ((l.e.opts || []).includes(l.e.fix)) err(id, `fix.lines[${k}] the right fix is also a wrong option`);
        if (l.e.type === 'order') {
          if (l.e.swap == null || !F.lines[l.e.swap] || l.e.swap === k) err(id, `fix.lines[${k}] order error needs a valid swap index`);
          if (!l.e.to) err(id, `fix.lines[${k}] order error needs "to" (the line text after moving)`);
        }
      });
    }
  }
  // film
  if (r.flow.includes('film')) {
    const F = r.film;
    if (!F) err(id, 'flow has film but no film data');
    else {
      need(id, F, ['q', 'qId', 'keys', 'model'], 'film');
      if ((F.keys || []).length < 3) err(id, 'film needs at least 3 keys');
      const res = ctx.checkCaption(F.model, r);
      res.checks.filter((x) => !x.ok).forEach((x) => err(id, `film.model fails caption check: ${x.label}`));
    }
  }
  Object.entries(r.vocab || {}).forEach(([k, v]) => need(id, v, ['d', 'id', 'ex'], `vocab.${k}`));
  if (Object.keys(r.vocab || {}).length < 4) warn(id, 'add at least 4 vocab words');
});
[1, 2, 3].forEach((t) => { if (R.filter((r) => r.tier === t).length < 3) err('tiers', `tier ${t} needs at least 3 orders`); });
if (R.length < 9) err('recipes', `need at least 9 orders (have ${R.length})`);
['rush', 'blackout'].forEach((t) => { if (!R.some((r) => r.twist === t)) warn('recipes', `no order uses the ${t} twist`); });
Object.keys(ctx.STATIONS).forEach((s) => { if (!R.some((r) => r.flow.includes(s))) err('recipes', `station "${s}" is never used`); });
console.log(`\n${R.length} orders checked: ${errors} error(s), ${warns} warning(s).`);
process.exit(errors ? 1 : 0);

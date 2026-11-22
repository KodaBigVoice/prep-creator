// HCF and LCM, always in a context: sharing into identical groups / cutting into equal pieces (HCF) and
// things that happen together again (LCM). The option keys are the old ones, so saved presets keep working.
import { gcd, lcm } from '../core/frac.js';
import { names } from '../core/q.js';

const PR = [2, 3, 5, 7, 11, 13];
export const factorise = (n) => { const f = {}; for (const p of PR.concat([17, 19, 23, 29, 31])) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; } if (n > 1) f[n] = 1; return f; };
export const indexTex = (f) => Object.keys(f).map(Number).sort((a, b) => a - b).map(p => (f[p] === 1 ? `${p}` : `${p}^{${f[p]}}`)).join(' \\times ');

// Each context has number ranges for the small and big options (leave one out to keep the context out of that option) and
// make(r, a, b, [name, name]) -> { text, unit }. The answer is the HCF (or the LCM) of a and b, with `unit`.
const HCF_CONTEXTS = [
  { small: [12, 100], big: [60, 300], make: (r, a, b, [n]) => ({ unit: 'bracelets', text: `${n} is making identical bracelets. ${n} has ${a} red beads and ${b} blue beads and uses all of them. Every bracelet has the same number of red beads and the same number of blue beads. What is the greatest number of bracelets ${n} can make?` }) },
  { small: [12, 60], big: [48, 100], make: (r, a, b) => ({ unit: 'teams', text: `${a} Year 7 pupils and ${b} Year 8 pupils enter a quiz. They are put into teams so that every team has the same number of Year 7 pupils and the same number of Year 8 pupils, and nobody is left out. What is the greatest number of teams there can be?` }) },
  { small: [12, 100], big: [60, 300], make: (r, a, b, [n]) => ({ unit: 'cm', text: `A shop has two rolls of ribbon. One is ${a} cm long and the other is ${b} cm long. ${n} cuts both rolls into pieces that are all the same length, with no ribbon left over. What is the greatest possible length of each piece?` }) },
  { small: [12, 100], big: [60, 300], make: (r, a, b) => ({ unit: 'cm', text: `A rectangular floor measures ${a} cm by ${b} cm. It is covered with identical square tiles, with no gaps and no tiles cut. What is the greatest possible side length of each tile?` }) },
  { small: [12, 100], big: [60, 300], make: (r, a, b, [n]) => ({ unit: 'boxes', text: `${n} bakes ${a} chocolate cookies and ${b} oat cookies. They are packed into identical boxes. Every box has the same number of chocolate cookies and the same number of oat cookies, and no cookies are left over. What is the greatest number of boxes ${n} can fill?` }) },
  { small: [12, 100], big: [60, 300], make: (r, a, b) => ({ unit: 'bags', text: `A teacher has ${a} pencils and ${b} erasers to make identical prize bags. Every pencil and every eraser is used, and each bag has the same number of pencils and the same number of erasers. What is the greatest number of bags the teacher can make?` }) },
  { small: [12, 100], big: [60, 200], make: (r, a, b) => ({ unit: 'm', text: `Two lengths of rope are ${a} m and ${b} m long. Both are cut into pieces that are all the same length, with no rope wasted. What is the greatest possible length of each piece?` }) },
  { small: [12, 100], big: [60, 300], make: (r, a, b) => ({ unit: 'rows', text: `A gardener plants ${a} tulip bulbs and ${b} daffodil bulbs in identical rows. Every row has the same number of tulip bulbs and the same number of daffodil bulbs, and all the bulbs are used. What is the greatest number of rows the gardener can plant?` }) },
];

const LCM_CONTEXTS = [
  { small: [12, 60], big: [40, 120], make: (r, a, b) => ({ unit: 'minutes', text: `Two bus routes start from the same bus station. A bus on Route A leaves every ${a} minutes and a bus on Route B leaves every ${b} minutes. A bus from each route leaves together at 07:00. After how many minutes will buses from both routes next leave together?` }) },
  { small: [12, 60], big: [40, 120], make: (r, a, b) => ({ unit: 'seconds', text: `A red light flashes every ${a} seconds and a green light flashes every ${b} seconds. They flash together at the start. After how many seconds will they next flash together?` }) },
  { small: [20, 60], big: [40, 120], make: (r, a, b, [n, m]) => ({ unit: 'seconds', text: `${n} and ${m} run laps of a track. ${n} takes ${a} seconds to complete each lap and ${m} takes ${b} seconds. They start together on the start line and each keeps running at a steady pace. After how many seconds will they next be on the start line together?` }) },
  { small: [6, 12], make: (r, a, b, [n]) => ({ unit: 'hot dogs', text: `Hot dogs are sold in packs of ${a}. Hot dog rolls are sold in packs of ${b}. ${n} wants exactly the same number of hot dogs as rolls, with none left over. What is the smallest number of hot dogs ${n} can buy?` }) },
  { small: [8, 40], big: [30, 90], make: (r, a, b) => ({ unit: 'days', text: `A shop gets a delivery of milk every ${a} days and a delivery of bread every ${b} days. Both are delivered today. After how many days will both next be delivered on the same day?` }) },
];

// two linked parts about one rectangle: the HCF (largest square it can be cut into) and the LCM (smallest square made from copies of it)
const BOTH_CONTEXTS = [
  (a, b) => ({ stem: `A craft shop sells sheets of card that measure ${a} cm by ${b} cm.`, p1: 'A sheet is cut into identical squares with no card left over. Find the greatest possible side length of each square.', p2: 'Identical sheets are laid edge to edge, all the same way round, to make the smallest possible square. Find the side length of this square.' }),
  (a, b) => ({ stem: `A builder has rectangular paving slabs that measure ${a} cm by ${b} cm.`, p1: 'A slab of this size is cut into identical square tiles with no waste. Find the greatest possible side length of each tile.', p2: 'The builder lays whole slabs, all the same way round, to make a square patio. Find the side length of the smallest square patio the builder can make.' }),
  (a, b) => ({ stem: `A tailor has a piece of fabric that measures ${a} cm by ${b} cm.`, p1: 'The fabric is cut into identical square patches with no fabric wasted. Find the greatest possible side length of each patch.', p2: 'Identical pieces of fabric of this size are sewn together, all the same way round, to make the smallest possible square blanket. Find the side length of the blanket.' }),
];

// the sizes of numbers for each option: [lowest, highest] and the range for the common factor g (a = g × x, b = g × y with x, y coprime)
const SIZES = { small: { g: [2, 12] }, big: { g: [6, 30] } };
const pair = (r, lo, hi, g) => r.until(() => {
  const k = r.int(g[0], g[1]), x = r.int(2, 9), y = r.int(2, 9);
  if (gcd(x, y) !== 1 || x === y) return null;
  const a = k * x, b = k * y;
  return a >= lo && b >= lo && a <= hi && b <= hi ? [a, b] : null;
}, 50000);

export default {
  id: 'hcf-lcm',
  topic: 'HCF and LCM', type: 'HCF and LCM', code: 'HCF',
  levels: ['Core', 'Additional'],
  search: 'highest common factor lowest common multiple HCF LCM worded problem context share equal groups buses flash together',
  verb: '', marks: 2, lines: 3,
  variants: [
    { id: 'hcf', label: 'HCF in context: equal groups, equal pieces', params: { k: 'hcf', size: 'small' } },
    { id: 'lcm', label: 'LCM in context: happening together again', params: { k: 'lcm', size: 'small' } },
    { id: 'hcf-big', label: 'HCF in context, larger numbers', params: { k: 'hcf', size: 'big' } },
    { id: 'lcm-big', label: 'LCM in context, larger numbers', params: { k: 'lcm', size: 'big' } },
    { id: 'both', label: 'HCF and LCM of one rectangle (two parts)', params: { k: 'both', size: 'small' } },
  ],
  generate(r, v) {
    const part = (kind, a, b, text, unit) => {
      const g = gcd(a, b), l = lcm(a, b), val = kind === 'hcf' ? g : l;
      return {
        body: text, a: `${val}\\text{ ${unit}}`,
        w: `{{${a} = ${indexTex(factorise(a))};\\ ${b} = ${indexTex(factorise(b))};\\ \\text{${kind === 'hcf' ? 'HCF' : 'LCM'}} = ${val}}}`,
        chk: { k: 'num', val: String(val), expr: `${kind === 'hcf' ? 'gcd' : 'lcm'}(${a},${b})` },
      };
    };
    if (v.k === 'both') {
      const [a, b] = pair(r, 12, 100, SIZES.small.g), c = r.pick(BOTH_CONTEXTS)(a, b);
      return { stem: c.stem, parts: [part('hcf', a, b, c.p1, 'cm'), part('lcm', a, b, c.p2, 'cm')] };
    }
    const ctxs = (v.k === 'hcf' ? HCF_CONTEXTS : LCM_CONTEXTS).filter((c) => c[v.size]);
    const c = r.pick(ctxs), [lo, hi] = c[v.size], [a, b] = pair(r, lo, hi, SIZES[v.size].g);
    const q = c.make(r, a, b, names(r, 2));
    return { parts: [part(v.k, a, b, q.text, q.unit)] };
  },
};

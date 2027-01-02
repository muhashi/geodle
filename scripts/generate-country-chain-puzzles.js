// Need to rerun this script whenever the country data changes, just in case existing puzzles are no longer possible
import fs from "fs";
import wordlist from "../src/wordlist.js";

const borders = JSON.parse(fs.readFileSync(import.meta.dirname + "/../src/data/country-borders.json", "utf8"));
const languages = JSON.parse(fs.readFileSync(import.meta.dirname + "/../src/data/country-by-languages.json", "utf8"));
const currencies = JSON.parse(fs.readFileSync(import.meta.dirname + "/../src/data/country-by-currency.json", "utf8"));
const religions = JSON.parse(fs.readFileSync(import.meta.dirname + "/../src/data/country-by-religion.json", "utf8"));

const MIN_PAR = 3;
const ONE_USE_PER_TYPE = false; // true = each link type once per chain

const BORDER = 1, LANGUAGE = 2, CURRENCY = 4, RELIGION = 8;

const countries = [...new Set(wordlist)].sort();
const index = new Map(countries.map((c, i) => [c, i]));

const currency = Object.fromEntries(currencies.map(d => [d.country, d.currency_group]));
const religion = Object.fromEntries(religions.map(d => [d.country, d.religion]));

// Catch missing data or mismatched names
for (const [label, data] of Object.entries({ languages, currency, religion })) {
  const missing = countries.filter(c => !data[c]?.length);
  if (missing.length) console.warn(`No ${label} data for: ${missing.join(", ")}`);
}

// links[i] maps a neighbour's index to the types of link they share
const links = countries.map(() => new Map());

function link(a, b, type) {
  const i = index.get(a);
  const j = index.get(b);
  if (i === undefined || j === undefined || i === j) return;
  links[i].set(j, (links[i].get(j) ?? 0) | type);
  links[j].set(i, (links[j].get(i) ?? 0) | type);
}

function linkShared(getValues, type) {
  countries.forEach((a, i) => {
    for (const b of countries.slice(i + 1)) {
      const other = getValues(b);
      if (getValues(a).some(v => other.includes(v))) link(a, b, type);
    }
  });
}

for (const [a, list] of Object.entries(borders)) {
  for (const b of list) link(a, b, BORDER);
}
linkShared(c => languages[c] ?? [], LANGUAGE);
linkShared(c => (currency[c] ? [currency[c]] : []), CURRENCY);
linkShared(
  c => (religion[c] ? [religion[c]] : []),
  RELIGION
);

// Breadth-first search from one country to all others
function distancesFrom(start) {
  const dist = new Array(countries.length).fill(Infinity);
  dist[start] = 0;
  const seen = new Set([start * 16]);
  let frontier = [[start, 0]];

  for (let steps = 1; frontier.length; steps++) {
    const next = [];
    for (const [from, used] of frontier) {
      for (const [to, types] of links[from]) {
        for (const type of [BORDER, LANGUAGE, CURRENCY, RELIGION]) {
          if (!(types & type) || (used & type)) continue;
          const mask = ONE_USE_PER_TYPE ? used | type : 0;
          const key = to * 16 + mask;
          if (seen.has(key)) continue;
          seen.add(key);
          dist[to] = Math.min(dist[to], steps);
          next.push([to, mask]);
        }
      }
    }
    frontier = next;
  }
  return dist;
}

const puzzles = [];
countries.forEach((start, i) => {
  const dist = distancesFrom(i);
  // Only look at later countries, so B -> A never repeats A -> B
  for (let j = i + 1; j < countries.length; j++) {
    if (Number.isFinite(dist[j]) && dist[j] >= MIN_PAR) {
      puzzles.push({ start, end: countries[j], par: dist[j] });
    }
  }
});

const pool = puzzles.slice();
const randomInt = n => Math.floor(Math.random() * n);

const clashes = (a, b) =>
  Boolean(a && b) &&
  [a.start, a.end].some(c => c === b.start || c === b.end);

// Shuffle, and randomise each puzzle's direction
for (let i = pool.length - 1; i >= 0; i--) {
  const j = randomInt(i + 1);
  [pool[i], pool[j]] = [pool[j], pool[i]];
  if (Math.random() < 0.5) {
    [pool[i].start, pool[i].end] = [pool[i].end, pool[i].start];
  }
}

// Keep each country in the start spot at most twice and in the end spot at most twice.
// When a country appears multiple times in the same spot, the highest par puzzles win.
pool.sort((a, b) => b.par - a.par);
const startCounts = new Map();
const endCounts = new Map();
const selected = [];
for (const puzzle of pool) {
  const startCount = startCounts.get(puzzle.start) ?? 0;
  const endCount = endCounts.get(puzzle.end) ?? 0;
  if (startCount >= 2 || endCount >= 2) continue;
  startCounts.set(puzzle.start, startCount + 1);
  endCounts.set(puzzle.end, endCount + 1);
  selected.push(puzzle);
}

// Shuffle the selected puzzles for the daily order
for (let i = selected.length - 1; i > 0; i--) {
  const j = randomInt(i + 1);
  [selected[i], selected[j]] = [selected[j], selected[i]];
}

// Build the list, always adding a puzzle that doesn't clash with the last one
const result = [];
while (selected.length) {
  const i = selected.findLastIndex(p => !clashes(result.at(-1), p));
  if (i === -1) break;
  result.push(selected[i]);
  selected[i] = selected[selected.length - 1];
  selected.pop();
}

// Fit any leftovers into random gaps earlier in the list
const skipped = [];
for (const p of selected) {
  const gaps = [];
  for (let k = 0; k <= result.length; k++) {
    if (!clashes(result[k - 1], p) && !clashes(p, result[k])) gaps.push(k);
  }
  if (gaps.length) result.splice(gaps[randomInt(gaps.length)], 0, p);
  else skipped.push(p);
}

fs.writeFileSync(import.meta.dirname + "/../src/data/country-chain-puzzles.json", JSON.stringify(result, null, 4));
console.log(`Saved ${result.length} puzzles, left out ${skipped.length}`);

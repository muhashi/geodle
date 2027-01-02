import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', file), 'utf8'));

const { buildLinkIndex } = await import(pathToFileURL(path.join(root, 'src', 'countryChainLinks.ts')).href);
const { getCountryChainDayNumber, getCountryChainPuzzleIndex } = await import(
  pathToFileURL(path.join(root, 'src', 'countryChainDate.ts')).href
);
const {
  DEFAULT_COUNTRY_CHAIN_STATS,
  formatCountryChainAverageLinks,
  normalizeCountryChainStats,
  recordCountryChainResult,
} = await import(pathToFileURL(path.join(root, 'src', 'countryChainStats.ts')).href);

const index = buildLinkIndex({
  borders: readJson('country-borders.json'),
  languages: readJson('country-by-languages.json'),
  currency: readJson('country-by-currency.json'),
  religion: readJson('country-by-religion.json'),
});
const puzzles = readJson('country-chain-puzzles.json');

test('solver shortest length equals par for every puzzle', () => {
  const mismatches = [];

  for (const puzzle of puzzles) {
    const chain = index.findShortestChain(puzzle.start, puzzle.end);
    const shortest = chain ? chain.length - 1 : Infinity;
    if (shortest !== puzzle.par) {
      mismatches.push({
        start: puzzle.start,
        end: puzzle.end,
        par: puzzle.par,
        shortest,
        chain,
      });
    }
  }

  assert.deepEqual(
    mismatches,
    [],
    `Puzzle par mismatches (${mismatches.length}):\n${mismatches
      .slice(0, 20)
      .map((m) => `${m.start} -> ${m.end}: expected par ${m.par}, got ${m.shortest}`)
      .join('\n')}`,
  );
});

test('country chain stats track average links, best links and streak', () => {
  let stats = recordCountryChainResult(DEFAULT_COUNTRY_CHAIN_STATS, {
    dayNumber: 1,
    solved: true,
    links: 3,
  });
  assert.deepEqual(stats, {
    solved: 1,
    totalLinks: 3,
    bestLinks: 3,
    streak: 1,
    lastDayNumber: 1,
  });
  assert.equal(formatCountryChainAverageLinks(stats), '3');

  stats = recordCountryChainResult(stats, { dayNumber: 2, solved: true, links: 2 });
  assert.equal(stats.solved, 2);
  assert.equal(stats.totalLinks, 5);
  assert.equal(stats.bestLinks, 2);
  assert.equal(stats.streak, 2);
  assert.equal(formatCountryChainAverageLinks(stats), '2.5');

  const duplicate = recordCountryChainResult(stats, { dayNumber: 2, solved: true, links: 5 });
  assert.equal(duplicate, stats, 'same day should not be counted twice');

  stats = recordCountryChainResult(stats, { dayNumber: 4, solved: true, links: 4 });
  assert.equal(stats.streak, 1, 'gap day resets streak');
  assert.equal(stats.bestLinks, 2);

  stats = recordCountryChainResult(stats, { dayNumber: 5, solved: false, links: 1 });
  assert.equal(stats.streak, 0, 'loss resets streak');
  assert.equal(stats.solved, 3, 'loss is not counted as solved');
  assert.equal(stats.bestLinks, 2, 'loss does not affect best links');

  stats = recordCountryChainResult(stats, { dayNumber: 6, solved: true, links: 5 });
  assert.equal(stats.streak, 1);

  assert.deepEqual(normalizeCountryChainStats({ solved: -1, totalLinks: 'bad', bestLinks: 2.9 }), {
    solved: 0,
    totalLinks: 0,
    bestLinks: 2,
    streak: 0,
    lastDayNumber: 0,
  });
});

test('each country appears at most twice as a start and twice as an end', () => {
  const startCounts = new Map();
  const endCounts = new Map();
  for (const puzzle of puzzles) {
    startCounts.set(puzzle.start, (startCounts.get(puzzle.start) ?? 0) + 1);
    endCounts.set(puzzle.end, (endCounts.get(puzzle.end) ?? 0) + 1);
  }
  assert.ok([...startCounts.values()].every((count) => count <= 2));
  assert.ok([...endCounts.values()].every((count) => count <= 2));
});

test('consecutive puzzles do not share a country', () => {
  for (let i = 1; i < puzzles.length; i += 1) {
    const previous = puzzles[i - 1];
    const current = puzzles[i];
    assert.ok(
      ![current.start, current.end].some(
        (country) => country === previous.start || country === previous.end,
      ),
      `Puzzles ${i} and ${i + 1} share a country`,
    );
  }
});

test('daily numbering starts at #1 on Jan 1 2027 and wraps through the puzzle list', () => {
  const launch = getCountryChainDayNumber(new Date(2027, 0, 1, 12));
  const nextDay = getCountryChainDayNumber(new Date(2027, 0, 2, 12));
  assert.equal(launch, 1);
  assert.equal(nextDay, 2);
  assert.equal(getCountryChainPuzzleIndex(launch, puzzles.length), 0);
  assert.equal(getCountryChainPuzzleIndex(nextDay, puzzles.length), 1);
  assert.equal(getCountryChainPuzzleIndex(launch + puzzles.length, puzzles.length), 0);
});

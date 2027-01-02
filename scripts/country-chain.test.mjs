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

test('daily numbering starts at #1 on Jan 1 2027 and wraps through the puzzle list', () => {
  const launch = getCountryChainDayNumber(new Date(2027, 0, 1, 12));
  const nextDay = getCountryChainDayNumber(new Date(2027, 0, 2, 12));
  assert.equal(launch, 1);
  assert.equal(nextDay, 2);
  assert.equal(getCountryChainPuzzleIndex(launch, puzzles.length), 0);
  assert.equal(getCountryChainPuzzleIndex(nextDay, puzzles.length), 1);
  assert.equal(getCountryChainPuzzleIndex(launch + puzzles.length, puzzles.length), 0);
});

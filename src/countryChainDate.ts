const CHAIN_EPOCH = new Date(2027, 0, 1); // January 1, 2027 is puzzle #1
const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function getCountryChainDayNumber(now: Date = new Date()): number {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.round((today.getTime() - CHAIN_EPOCH.getTime()) / MS_PER_DAY) + 1;
}

export function getCountryChainPuzzleIndex(dayNumber: number, puzzleCount: number): number {
  if (puzzleCount <= 0) return 0;
  const offset = dayNumber - 1;
  return ((offset % puzzleCount) + puzzleCount) % puzzleCount;
}

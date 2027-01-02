export const COUNTRY_CHAIN_STATS_COOKIE = 'countryChainStats';

export type CountryChainStats = {
  solved: number;
  totalLinks: number;
  bestLinks: number | null;
  streak: number;
  lastDayNumber: number;
};

export const DEFAULT_COUNTRY_CHAIN_STATS: CountryChainStats = {
  solved: 0,
  totalLinks: 0,
  bestLinks: null,
  streak: 0,
  lastDayNumber: 0,
};

function toNonNegativeInteger(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

export function normalizeCountryChainStats(value: unknown): CountryChainStats {
  if (!value || typeof value !== 'object') return DEFAULT_COUNTRY_CHAIN_STATS;
  const record = value as Record<string, unknown>;
  const bestLinks = record.bestLinks;
  return {
    solved: toNonNegativeInteger(record.solved),
    totalLinks: toNonNegativeInteger(record.totalLinks),
    bestLinks: typeof bestLinks === 'number' && Number.isFinite(bestLinks) && bestLinks >= 0
      ? Math.floor(bestLinks)
      : null,
    streak: toNonNegativeInteger(record.streak),
    lastDayNumber: toNonNegativeInteger(record.lastDayNumber),
  };
}

export function recordCountryChainResult(
  stats: CountryChainStats,
  {
    dayNumber,
    solved,
    links,
  }: {
    dayNumber: number;
    solved: boolean;
    links: number;
  },
): CountryChainStats {
  if (stats.lastDayNumber === dayNumber) return stats;

  if (!solved) {
    return { ...stats, streak: 0, lastDayNumber: dayNumber };
  }

  const linksMade = Math.max(0, Math.floor(links));
  return {
    solved: stats.solved + 1,
    totalLinks: stats.totalLinks + linksMade,
    bestLinks: stats.bestLinks === null ? linksMade : Math.min(stats.bestLinks, linksMade),
    streak: stats.lastDayNumber + 1 === dayNumber ? stats.streak + 1 : 1,
    lastDayNumber: dayNumber,
  };
}

export function formatCountryChainAverageLinks(stats: CountryChainStats): string {
  if (stats.solved === 0) return '0';
  const average = stats.totalLinks / stats.solved;
  return String(Math.round(average * 10) / 10);
}

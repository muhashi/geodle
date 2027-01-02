import { useEffect, useMemo, useState } from 'react';
import { Group, Paper, Stack, Text } from '@mantine/core';
import Cookies from 'js-cookie';
import {
  COUNTRY_CHAIN_STATS_COOKIE,
  DEFAULT_COUNTRY_CHAIN_STATS,
  formatCountryChainAverageLinks,
  normalizeCountryChainStats,
  recordCountryChainResult,
  type CountryChainStats,
} from './countryChainStats';

function loadCountryChainStats(): CountryChainStats {
  if (typeof document === 'undefined') return DEFAULT_COUNTRY_CHAIN_STATS;
  try {
    const raw = Cookies.get(COUNTRY_CHAIN_STATS_COOKIE);
    return raw ? normalizeCountryChainStats(JSON.parse(raw)) : DEFAULT_COUNTRY_CHAIN_STATS;
  } catch {
    return DEFAULT_COUNTRY_CHAIN_STATS;
  }
}

function saveCountryChainStats(stats: CountryChainStats) {
  try {
    Cookies.set(COUNTRY_CHAIN_STATS_COOKIE, JSON.stringify(stats), { expires: 500 });
  } catch {
    // Storage can be unavailable; the stats still render in memory.
  }
}

function VerticalText({ top, bottom }: { top: string | number; bottom: string }) {
  return (
    <Stack gap={2} align="center">
      <Text fw={700} fz="lg" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {top}
      </Text>
      <Text fz="xs" c="dimmed" tt="uppercase">
        {bottom}
      </Text>
    </Stack>
  );
}

export default function CountryChainStatistics({
  dayNumber,
  links,
  solved,
}: {
  dayNumber: number;
  links: number;
  solved: boolean;
}) {
  const [storedStats] = useState<CountryChainStats>(() => loadCountryChainStats());
  const stats = useMemo(
    () => recordCountryChainResult(storedStats, { dayNumber, solved, links }),
    [storedStats, dayNumber, solved, links],
  );

  useEffect(() => {
    if (stats !== storedStats) saveCountryChainStats(stats);
  }, [stats, storedStats]);

  return (
    <Paper p="lg" w="100%" maw={420} role="group" aria-label="Country Chain statistics">
      <Group justify="space-between" wrap="nowrap">
        <VerticalText top={formatCountryChainAverageLinks(stats)} bottom="Avg links" />
        <VerticalText top={stats.bestLinks ?? '—'} bottom="Best links" />
        <VerticalText top={stats.streak} bottom="Streak" />
      </Group>
    </Paper>
  );
}

import { Badge, Group, Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import type { LinkIndex } from './countryChainLinks';

function formatList(items: string[], emptyText: string) {
  return items.length > 0 ? items.join(', ') : emptyText;
}

export default function CountryChainFacts({
  countries,
  start,
  end,
  index,
}: {
  countries: string[];
  start: string;
  end: string;
  index: LinkIndex;
}) {
  return (
    <Stack gap="xs" w="100%">
      <Text fw={700} fz="lg">
        Country details
      </Text>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xs">
        {countries.map((country) => {
          const facts = index.getFacts(country);
          if (!facts) return null;

          const role = country === start ? 'Start' : country === end ? 'End' : null;
          const currency = facts.currencyName
            ? facts.currencyGroup && facts.currencyGroup !== facts.currencyName
              ? `${facts.currencyName} (${facts.currencyGroup})`
              : facts.currencyName
            : (facts.currencyGroup ?? 'N/A');

          return (
            <Paper key={country} p="sm">
              <Group gap="xs" wrap="wrap" mb={4}>
                <Text fw={700} style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                  {country}
                </Text>
                {role && (
                  <Badge size="xs" variant="light" color={role === 'Start' ? 'green' : 'ink'}>
                    {role}
                  </Badge>
                )}
              </Group>
              <Stack gap={2}>
                <Text fz="sm" style={{ overflowWrap: 'anywhere' }}>
                  <strong>Borders:</strong> {formatList(facts.borders, 'None')}
                </Text>
                <Text fz="sm" style={{ overflowWrap: 'anywhere' }}>
                  <strong>Official languages:</strong>{' '}
                  {facts.languages.length > 0 ? facts.languages.join(', ') : 'N/A'}
                </Text>
                <Text fz="sm">
                  <strong>Religion:</strong> {facts.religion ?? 'N/A'}
                </Text>
                <Text fz="sm">
                  <strong>Currency:</strong> {currency}
                </Text>
              </Stack>
            </Paper>
          );
        })}
      </SimpleGrid>
    </Stack>
  );
}

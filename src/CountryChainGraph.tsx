import { Fragment } from 'react';
import { Badge, Box, Group, Paper, Stack, Text } from '@mantine/core';
import type { LinkIndex, SharedLink } from './countryChainLinks';

function formatList(items: string[], emptyText: string) {
  return items.length > 0 ? items.join(', ') : emptyText;
}

function GraphNode({
  country,
  role,
  facts,
}: {
  country: string;
  role: string;
  facts: ReturnType<LinkIndex['getFacts']>;
}) {
  const isStart = role === 'Start';
  const isEnd = role === 'End';
  const currency = facts
    ? (facts.currencyGroup ? facts.currencyGroup : facts.currencyName) ?? 'N/A'
    : 'N/A';

  return (
    <Paper
      p="sm"
      w="100%"
      style={{
        border: `2px solid ${isStart
          ? 'var(--mantine-color-green-6)'
          : isEnd
            ? 'var(--mantine-color-ink-6)'
            : 'color-mix(in srgb, var(--mantine-color-ink-6) 25%, transparent)'}`,
        backgroundColor: isStart
          ? 'var(--mantine-color-green-0)'
          : isEnd
            ? 'var(--mantine-color-ink-0)'
            : 'var(--mantine-color-body)',
      }}
    >
      <Group gap="xs" align="center" wrap="wrap">
        <Badge size="xs" variant="light" color={isStart ? 'green' : 'ink'}>
          {role}
        </Badge>
        <Text
          fw={700}
          fz="md"
          style={{ minWidth: 0, maxWidth: '100%', overflowWrap: 'anywhere', wordBreak: 'break-word' }}
        >
          {country}
        </Text>
      </Group>
      {facts && (
        <Stack gap={2} mt="xs">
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
      )}
    </Paper>
  );
}

function GraphEdge({ links }: { links: SharedLink[] }) {
  return (
    <Box
      style={{
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        padding: '10px 0',
        minHeight: 36,
      }}
    >
      <Box
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '50%',
          width: 2,
          transform: 'translateX(-50%)',
          backgroundColor: 'color-mix(in srgb, var(--mantine-color-ink-6) 35%, transparent)',
        }}
      />
      {links.length > 0 && (
        <Group
          gap={4}
          justify="center"
          wrap="wrap"
          style={{
            position: 'relative',
            zIndex: 1,
            backgroundColor: 'var(--mantine-color-body)',
            padding: '4px 8px',
            borderRadius: 999,
            maxWidth: '100%',
          }}
        >
          {links.map((link, index) => (
            <Badge
              key={`${link.type}-${link.value}-${index}`}
              size="xs"
              variant="light"
              color="green"
              tt="none"
              style={{
                whiteSpace: 'normal',
                height: 'auto',
                padding: '2px 6px',
                maxWidth: '100%',
                overflowWrap: 'anywhere',
                textAlign: 'center',
              }}
            >
              {link.label}
            </Badge>
          ))}
        </Group>
      )}
    </Box>
  );
}

export default function CountryChainGraph({
  end,
  chain,
  index,
}: {
  end: string;
  chain: string[];
  index: LinkIndex;
}) {
  const completed = chain.length > 0 && chain[chain.length - 1] === end;
  const last = chain[chain.length - 1];
  const secondToLast = chain.length >= 2 ? chain[chain.length - 2] : null;
  const detailCountries = last === end && secondToLast ? [secondToLast, end] : [last, end];

  return (
    <Stack gap={0} w="100%" aria-label="Country chain graph">
      {chain.map((country, i) => (
        <Fragment key={`${country}-${i}`}>
          {i > 0 && <GraphEdge links={index.getSharedLinks(chain[i - 1], country)} />}
          <GraphNode
            country={country}
            role={i === 0 ? 'Start' : country === end ? 'End' : `Step ${i}`}
            facts={detailCountries.includes(country) ? index.getFacts(country) : null}
          />
        </Fragment>
      ))}
      {!completed && (
        <>
          <Box style={{ height: 24 }} aria-hidden="true" />
          <GraphNode
            country={end}
            role="End"
            facts={detailCountries.includes(end) ? index.getFacts(end) : null}
          />
        </>
      )}
    </Stack>
  );
}

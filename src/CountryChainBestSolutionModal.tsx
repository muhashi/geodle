import { Fragment, useMemo } from 'react';
import { Badge, Box, Button, Group, Modal, Paper, Stack, Text, Title } from '@mantine/core';
import type { LinkIndex } from './countryChainLinks';

export default function CountryChainBestSolutionModal({
  opened,
  onClose,
  start,
  end,
  par,
  index,
}: {
  opened: boolean;
  onClose: () => void;
  start: string;
  end: string;
  par: number;
  index: LinkIndex;
}) {
  const chain = useMemo(
    () => (opened ? index.findShortestChain(start, end) : null),
    [opened, index, start, end],
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      size="lg"
      title={
        <Title order={3} fw={700}>
          Best solution
        </Title>
      }
    >
      <Stack gap="sm">
        {!chain ? (
          <Text>No solution found.</Text>
        ) : (
          <>
            <Text fw={700} style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
              {chain.join(' → ')}
            </Text>
            <Text c="dimmed" fz="sm">
              {chain.length - 1} links (par {par})
            </Text>
            <Stack gap={0}>
              {chain.map((country, i) => (
                <Fragment key={`${country}-${i}`}>
                  {i > 0 && (
                    <Box
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        padding: '6px 0',
                      }}
                    >
                      <Text fz="sm" c="dimmed">
                        ↓
                      </Text>
                      <Group gap={4} justify="center" wrap="wrap">
                        {index.getSharedLinks(chain[i - 1], country).map((link, j) => (
                          <Badge
                            key={`${link.type}-${link.value}-${j}`}
                            size="xs"
                            variant="light"
                            color="green"
                            tt="none"
                            style={{ whiteSpace: 'normal', height: 'auto', padding: '2px 6px' }}
                          >
                            {link.label}
                          </Badge>
                        ))}
                      </Group>
                    </Box>
                  )}
                  <Paper p="xs" style={{ backgroundColor: 'var(--mantine-color-body)' }}>
                    <Text
                      fw={700}
                      fz="sm"
                      style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                    >
                      {country}
                    </Text>
                  </Paper>
                </Fragment>
              ))}
            </Stack>
          </>
        )}
        <Group justify="flex-end">
          <Button onClick={onClose}>Close</Button>
        </Group>
      </Stack>
    </Modal>
  );
}

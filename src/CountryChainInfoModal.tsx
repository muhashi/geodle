import { useEffect, useState, type ReactNode } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  List,
  Modal,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import {
  IconChevronLeft,
  IconChevronRight,
  IconHelpCircle,
  IconInfoCircle,
} from '@tabler/icons-react';
import Cookies from 'js-cookie';

const TUTORIAL_COOKIE = 'countryChainTutorialSeen';

type Slide = {
  title: string;
  content: ReactNode;
};

const SLIDES: Slide[] = [
  {
    title: 'The goal',
    content: (
      <>
        <Text>
          Build a chain of countries from the starting country to the ending country.
        </Text>
        <Text>
          Each step in your chain is one <strong>link</strong>. Connect the start to the end
          before you run out of lives to win!
        </Text>
        <Text c="dimmed" fz="sm">
          You start with 3 lives. Every invalid link costs one life.
        </Text>
      </>
    ),
  },
  {
    title: 'How to play',
    content: (
      <>
        <Text>
          On each turn, pick a country that links to the <strong>last country</strong> in
          your chain.
        </Text>
        <Text>Two countries are linked if they share:</Text>
        <List size="sm" spacing="xs" withPadding mb="lg">
          <List.Item>A land border</List.Item>
          <List.Item>An official language</List.Item>
          <List.Item>A currency name</List.Item>
          <List.Item>The most populous religion</List.Item>
        </List>
      </>
    ),
  },
  {
    title: 'Same-name currencies',
    content: (
      <>
        <Text>
          Countries can be linked by currency when their currencies share the same name,
          even if they are different currencies.
        </Text>
        <Text>
          For example, Australia uses the <strong>Australian Dollar</strong> and the
          United States uses the <strong>US Dollar</strong>. Both are Dollar currencies,
          so they can be linked!
        </Text>
        <Group gap="xs" justify="center" mt="sm" wrap="wrap">
          <Badge variant="light">Australian Dollar</Badge>
          <Text fz="sm" c="dimmed">
            links to
          </Text>
          <Badge variant="light">US Dollar</Badge>
        </Group>
      </>
    ),
  },
];

function hasSeenCountryChainTutorial(): boolean {
  try {
    return Cookies.get(TUTORIAL_COOKIE) === '1';
  } catch {
    return false;
  }
}

function markCountryChainTutorialSeen() {
  try {
    Cookies.set(TUTORIAL_COOKIE, '1', { expires: 500 });
  } catch {
    // Storage can be unavailable; the tutorial still works in memory.
  }
}

export default function CountryChainInfoModal() {
  const [opened, setOpened] = useState(() => !hasSeenCountryChainTutorial());
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (opened) markCountryChainTutorialSeen();
  }, [opened]);

  const openTutorial = () => {
    setSlide(0);
    setOpened(true);
  };

  const isLastSlide = slide === SLIDES.length - 1;

  return (
    <>
      <ActionIcon
        variant="subtle"
        color="gray"
        aria-label="How to play Country Chain"
        onClick={openTutorial}
      >
        <IconHelpCircle size={20} />
      </ActionIcon>

      <Modal.Root
        opened={opened}
        onClose={() => setOpened(false)}
        centered
        padding="xl"
        size="lg"
      >
        <Modal.Overlay />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>
              <Group justify="center" gap="xs">
                <IconInfoCircle size={22} />
                <Title order={3} fw={700}>
                  How to Play
                </Title>
              </Group>
            </Modal.Title>
            <Modal.CloseButton />
          </Modal.Header>
          <Modal.Body>
            <Box style={{ overflow: 'hidden' }}>
              <Box
                role="group"
                aria-roledescription="carousel"
                aria-label="Country Chain tutorial"
                style={{
                  display: 'flex',
                  transition: 'transform 0.25s ease',
                  transform: `translateX(-${slide * 100}%)`,
                }}
              >
                {SLIDES.map((item, index) => (
                  <Box
                    key={item.title}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${item.title} (${index + 1} of ${SLIDES.length})`}
                    aria-hidden={index !== slide}
                    style={{ flex: '0 0 100%', minWidth: 0 }}
                  >
                    <Stack gap="md" px="sm">
                      <Title order={4} ta="center">
                        {item.title}
                      </Title>
                      {item.content}
                    </Stack>
                  </Box>
                ))}
              </Box>
            </Box>

            <Group justify="space-between" align="center" mt="lg" wrap="nowrap">
              <Button
                variant="default"
                size="sm"
                leftSection={<IconChevronLeft size={16} />}
                onClick={() => setSlide((value) => Math.max(0, value - 1))}
                disabled={slide === 0}
              >
                Back
              </Button>

              <Group gap={4} justify="center" wrap="nowrap">
                {SLIDES.map((item, index) => (
                  <UnstyledButton
                    key={item.title}
                    aria-label={`Go to slide ${index + 1}: ${item.title}`}
                    aria-current={index === slide ? 'true' : undefined}
                    onClick={() => setSlide(index)}
                    style={{
                      width: 20,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Box
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: index === slide
                          ? 'var(--mantine-color-blue-6)'
                          : 'var(--mantine-color-gray-4)',
                        transition: 'background-color 0.15s ease',
                      }}
                    />
                  </UnstyledButton>
                ))}
              </Group>

              {isLastSlide ? (
                <Button size="sm" onClick={() => setOpened(false)}>
                  Got it!
                </Button>
              ) : (
                <Button
                  size="sm"
                  rightSection={<IconChevronRight size={16} />}
                  onClick={() => setSlide((value) => Math.min(SLIDES.length - 1, value + 1))}
                >
                  Next
                </Button>
              )}
            </Group>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>
    </>
  );
}

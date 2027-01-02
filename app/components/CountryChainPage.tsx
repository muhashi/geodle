import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Group,
  Loader,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconHeart, IconHeartFilled } from '@tabler/icons-react';
import Cookies from 'js-cookie';
import ConfettiExplosion from 'react-confetti-blast';
import CountryChainBestSolutionModal from '../../src/CountryChainBestSolutionModal';
import CountryChainFacts from '../../src/CountryChainFacts';
import CountryChainForm from '../../src/CountryChainForm';
import CountryChainGraph from '../../src/CountryChainGraph';
import CountryChainInfoModal from '../../src/CountryChainInfoModal';
import CountryChainShare from '../../src/CountryChainShare';
import CountryChainStatistics from '../../src/CountryChainStatistics';
import { loadCountryChainData, type ChainPuzzle, type CountryChainData } from '../../src/countryChainData';
import { getCountryChainDayNumber, getCountryChainPuzzleIndex } from '../../src/countryChainDate';
import { buildLinkIndex, type LinkIndex } from '../../src/countryChainLinks';
import { COUNTRY_CHAIN_PROGRESS_COOKIE } from '../../src/countryChainProgress';
import { synonyms } from '../../src/country';
import { formatCountdown, msUntilNextDaily } from '../../src/dailyCountdown';
import wordlist from '../../src/wordlist';
import { MoreGamesButton } from './GamePage';

const STARTING_LIVES = 3;

const COUNTRY_BY_LOWER = new Map(
  (wordlist as string[]).map((country) => [country.toLowerCase(), country]),
);

const COUNTRY_BY_SYNONYM = new Map<string, string>();
for (const [country, aliases] of Object.entries(synonyms as Record<string, string[]>)) {
  for (const alias of aliases) {
    const key = alias.toLowerCase();
    if (!COUNTRY_BY_SYNONYM.has(key)) COUNTRY_BY_SYNONYM.set(key, country);
  }
}

function resolveCountry(input: string): string | undefined {
  const key = input.trim().toLowerCase();
  return COUNTRY_BY_LOWER.get(key) ?? COUNTRY_BY_SYNONYM.get(key);
}

type SavedProgress = {
  day?: number;
  chain?: unknown;
  lives?: unknown;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: CountryChainData };

function useCountryChainData() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    loadCountryChainData()
      .then((data) => {
        if (!cancelled) setState({ status: 'ready', data });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Could not load the Country Chain data.',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { state, retry: () => setAttempt((value) => value + 1) };
}

export function CountryChainPage({ onHome }: { onHome: () => void }) {
  const { state, retry } = useCountryChainData();

  if (state.status === 'loading') {
    return (
      <Stack align="center" py="xl" gap="sm">
        <Loader />
        <Text c="dimmed">Loading Country Chain…</Text>
      </Stack>
    );
  }

  if (state.status === 'error') {
    return (
      <Stack align="center" py="xl" gap="md" role="alert">
        <Title order={3}>Couldn't load Country Chain</Title>
        <Text c="dimmed" ta="center">
          {state.message}
        </Text>
        <Button onClick={retry}>Retry</Button>
      </Stack>
    );
  }

  return <CountryChainLoaded data={state.data} onHome={onHome} />;
}

function CountryChainLoaded({
  data,
  onHome,
}: {
  data: CountryChainData;
  onHome: () => void;
}) {
  const index = useMemo(() => buildLinkIndex(data), [data]);
  const [dayNumber, setDayNumber] = useState(() => getCountryChainDayNumber());

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const scheduleRollover = () => {
      const delay = Math.max(0, msUntilNextDaily()) + 50;
      timeout = setTimeout(() => {
        setDayNumber(getCountryChainDayNumber());
        scheduleRollover();
      }, delay);
    };
    scheduleRollover();
    return () => clearTimeout(timeout);
  }, []);

  if (data.puzzles.length === 0) {
    return (
      <Stack align="center" py="xl" gap="md" role="alert">
        <Title order={3}>No Country Chain puzzles found</Title>
        <Button onClick={onHome}>Back to home</Button>
      </Stack>
    );
  }

  const puzzleIndex = getCountryChainPuzzleIndex(dayNumber, data.puzzles.length);
  const puzzle = data.puzzles[puzzleIndex];

  return (
    <ChainGame
      key={`${dayNumber}-${puzzleIndex}`}
      puzzle={puzzle}
      puzzleNumber={dayNumber}
      index={index}
      onHome={onHome}
    />
  );
}

function ChainGame({
  puzzle,
  puzzleNumber,
  index,
  onHome,
}: {
  puzzle: ChainPuzzle;
  puzzleNumber: number;
  index: LinkIndex;
  onHome: () => void;
}) {
  const [chain, setChain] = useState<string[]>([puzzle.start]);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [hasLoadedSavedGame, setHasLoadedSavedGame] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [bestSolutionOpened, setBestSolutionOpened] = useState(false);
  const [countdown, setCountdown] = useState(() => formatCountdown(msUntilNextDaily()));

  const solved = chain[chain.length - 1] === puzzle.end;
  const linksMade = chain.length - 1;
  const isLost = !solved && lives <= 0;
  const isDone = solved || isLost;

  const detailCountries = useMemo(() => {
    const last = chain[chain.length - 1];
    const secondToLast = chain.length >= 2 ? chain[chain.length - 2] : null;
    return last === puzzle.end && secondToLast ? [secondToLast, puzzle.end] : [last, puzzle.end];
  }, [chain, puzzle.end]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      setHasLoadedSavedGame(true);
      return undefined;
    }

    try {
      const raw = Cookies.get(COUNTRY_CHAIN_PROGRESS_COOKIE);
      if (raw) {
        const saved = JSON.parse(raw) as SavedProgress;
        if (
          saved.day === puzzleNumber
          && Array.isArray(saved.chain)
          && typeof saved.lives === 'number'
        ) {
          const savedChain = saved.chain.filter((country): country is string => typeof country === 'string');
          const validChain = savedChain.length > 0
            && savedChain[0] === puzzle.start
            && savedChain.every((country, i) => (
              i === 0
              || (COUNTRY_BY_LOWER.has(country.toLowerCase()) && index.areLinked(savedChain[i - 1], country))
            ));
          if (validChain) {
            setChain(savedChain);
            setLives(Math.max(0, Math.min(STARTING_LIVES, Math.floor(saved.lives))));
          }
        }
      }
    } catch {
      // Ignore malformed cookies and start fresh.
    }
    setHasLoadedSavedGame(true);
    return undefined;
  }, [puzzle.start, puzzleNumber, index]);

  useEffect(() => {
    if (!hasLoadedSavedGame || typeof document === 'undefined') return;
    try {
      Cookies.set(
        COUNTRY_CHAIN_PROGRESS_COOKIE,
        JSON.stringify({ day: puzzleNumber, chain, lives, solved }),
        { expires: 2 },
      );
    } catch {
      // Storage can be unavailable; gameplay still works in memory.
    }
  }, [chain, lives, puzzleNumber, solved, hasLoadedSavedGame]);

  useEffect(() => {
    if (!isDone) return undefined;
    const update = () => setCountdown(formatCountdown(msUntilNextDaily()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [isDone]);

  const handleGuess = (input: string) => {
    if (isDone) return;

    const trimmed = input.trim();
    if (!trimmed) {
      setFeedback({ kind: 'error', text: 'Pick a country from the list. No life lost.' });
      return;
    }

    const guess = resolveCountry(trimmed);
    if (!guess) {
      setFeedback({ kind: 'error', text: `"${trimmed}" isn't in the word list. No life lost.` });
      return;
    }

    if (chain.some((country) => country.toLowerCase() === guess.toLowerCase())) {
      setFeedback({ kind: 'error', text: `${guess} is already in your chain. No life lost.` });
      return;
    }

    const last = chain[chain.length - 1];
    const sharedLinks = index.getSharedLinks(last, guess);
    if (sharedLinks.length === 0) {
      const nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
      setFeedback({
        kind: 'error',
        text: nextLives > 0
          ? `${guess} doesn't link to ${last}. 1 life lost (${nextLives}/${STARTING_LIVES} left).`
          : `${guess} doesn't link to ${last}. No lives left.`,
      });
      return;
    }

    const nextChain = [...chain, guess];
    setChain(nextChain);
    setFeedback(null);
  };

  return (
    <Stack align="center" gap="md" mb="10vh" w="100%">
      <Stack align="center" gap={6} w="100%">
        <Group gap="xs" justify="center" wrap="wrap">
          <Badge size="sm">Shortest Path: {puzzle.par}</Badge>
          <Badge
            size="sm"
            variant="light"
            color={lives > 0 ? 'red' : 'gray'}
            aria-label={`Lives: ${lives}/${STARTING_LIVES}`}
            title={`Lives: ${lives}/${STARTING_LIVES}`}
          >
            <Group gap={2} component="span" wrap="nowrap" align="center">
              {Array.from({ length: STARTING_LIVES }, (_, index) => (
                index < lives ? (
                  <IconHeartFilled
                    key={index}
                    size={14}
                    color="var(--mantine-color-red-6)"
                    aria-hidden="true"
                  />
                ) : (
                  <IconHeart
                    key={index}
                    size={14}
                    color="var(--mantine-color-gray-5)"
                    aria-hidden="true"
                  />
                )
              ))}
            </Group>
          </Badge>
          <CountryChainInfoModal />
        </Group>
        {!isDone && (
          <Text ta="center" c="dimmed">
            Link <strong>{puzzle.start}</strong> to <strong>{puzzle.end}</strong> in as few links as possible.
          </Text>
        )}
        <Text ta="center" fw={600} fz="sm" mt="xs">
          {solved
            ? `Solved in ${linksMade} links!${linksMade === puzzle.par ? ' Amazing work, you found the shortest path!' : ''}`
            : isLost
              ? `Not solved — ${linksMade} link${linksMade === 1 ? '' : 's'} made.`
              : `${linksMade} link${linksMade === 1 ? '' : 's'} so far.`}
        </Text>
      </Stack>

      {isDone && (
        <Stack align="center" gap="md" w="100%" mb="xl" mt="lg">
          {solved && (
            <ConfettiExplosion
              style={{ position: 'absolute', top: '50vh', left: '50vw' }}
              duration={3000}
              force={0.6}
            />
          )}
          <SimpleGrid cols={2} spacing="md" w="100%" maw={420}>
            <CountryChainShare
              puzzleNumber={puzzleNumber}
              start={puzzle.start}
              end={puzzle.end}
              solved={solved}
              links={linksMade}
              par={puzzle.par}
              lives={lives}
            />
            <Button variant="light" onClick={() => setBestSolutionOpened(true)}>
              See best solution
            </Button>
            <Button variant="outline" onClick={onHome}>
              Back to home
            </Button>
            <MoreGamesButton />
          </SimpleGrid>
          <CountryChainStatistics dayNumber={puzzleNumber} links={linksMade} solved={solved} />
          <CountryChainBestSolutionModal
            opened={bestSolutionOpened}
            onClose={() => setBestSolutionOpened(false)}
            start={puzzle.start}
            end={puzzle.end}
            index={index}
          />
        </Stack>
      )}

      {!isDone && (
        <Stack align="center" gap="xs" w="100%">
          <CountryChainForm onSubmit={handleGuess} excluded={chain} />
          {feedback && (
            <Text
              ta="center"
              c={feedback.kind === 'error' ? 'red' : 'dimmed'}
              fz="sm"
              role={feedback.kind === 'error' ? 'alert' : undefined}
              style={{ maxWidth: 480, overflowWrap: 'anywhere' }}
            >
              {feedback.text}
            </Text>
          )}
        </Stack>
      )}

      <Stack w="100%" maw={520} gap="md" align="center">
        <CountryChainGraph
          end={puzzle.end}
          chain={chain}
          index={index}
        />
        <CountryChainFacts
          countries={detailCountries}
          start={puzzle.start}
          end={puzzle.end}
          index={index}
        />
      </Stack>
    </Stack>
  );
}

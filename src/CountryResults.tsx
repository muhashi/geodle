import { Fragment, ReactNode, CSSProperties } from 'react';
import { Box, Grid, Text, Tooltip } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import { formatPopulation, getEmojiHintText, tempFahrenheit, km2ToMi2, shortenCountryName, TEMP_TOLERANCE } from './helpers';


const HINT_GREEN = '#007326';
const HINT_RED = '#b30000';

type DemographicDataType = number | string | boolean;

type CountryData = {
  continent: string;
  population: number;
  landlocked: boolean;
  religion: string;
  temperatureCelsius: number;
  surfaceArea: number;
  country: string;
};

type HintResult = 'correct' | 'up' | 'down' | 'wrong';
type ResultStatus = 'correct' | 'wrong';

const wrapStyle = {
  wordBreak: 'normal' as const,
  overflowWrap: 'break-word' as const,
  hyphens: 'auto' as const,
  WebkitHyphens: 'auto' as const,
  MozHyphens: 'auto' as const,
  msHyphens: 'auto' as const,
};

function StatusIcon({ status, size }: { status: ResultStatus; size: number | string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: size, height: size, display: 'block', flexShrink: 0 }}
    >
      {status === 'correct' ? (
        <path d="M5 12.5l4.5 4.5L19 7" />
      ) : (
        <path d="M6 6l12 12M18 6 6 18" />
      )}
    </svg>
  );
}

function StatusBadge({ status }: { status: ResultStatus }) {
  return (
    <Box
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 'clamp(2px, 0.6vw, 4px)',
        right: 'clamp(2px, 0.6vw, 4px)',
        width: 'clamp(12px, 1.7vw, 16px)',
        height: 'clamp(12px, 1.7vw, 16px)',
        padding: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        background: 'rgba(0, 0, 0, 0.24)',
        borderRadius: '50%',
        pointerEvents: 'none',
      }}
    >
      <StatusIcon status={status} size="100%" />
    </Box>
  );
}

const COLUMNS: { label: string; tip: string }[] = [
  { label: 'Continent', tip: 'Continent matches the correct country' },
  { label: 'Population', tip: 'Population within 10% of correct country' },
  {
    label: 'Landlocked',
    tip: 'A landlocked country does not have territory connected to an ocean',
  },
  { label: 'Religion', tip: 'Most common religion matches the correct country' },
  { label: 'Avg. Temp.', tip: `Temperature within ${TEMP_TOLERANCE}°C of correct country` },
  { label: 'Area', tip: 'Surface area within 10% of correct country' },
];

const colStyle = { minWidth: 0 };

function getHintResult(correct: DemographicDataType, guess: DemographicDataType, isTemperature: boolean): HintResult {
  if (typeof correct === 'number') correct = Math.round(correct);
  if (typeof guess === 'number') guess = Math.round(guess);

  switch (getEmojiHintText(correct, guess, isTemperature)) {
    case '🟩':
      return 'correct';
    case '🔼':
      return 'up';
    case '🔽':
      return 'down';
    default:
      return 'wrong';
  }
}

function formatCellValue(columnIndex: number, value: DemographicDataType, isTempFahrenheit: boolean, isAreaMiles: boolean): string {
  switch (columnIndex) {
    case 1: // Population
      return formatPopulation(value as number);
    case 2: // Landlocked
      return value ? 'Yes' : 'No';
    case 4: // Avg. Temp.
      return value === 0
        ? 'N/A'
        : isTempFahrenheit
        ? `${Math.round(tempFahrenheit(value as number))}°F`
        : `${Math.round(value as number)}°C`;
    case 5: // Surface Area
      return value === 0
        ? 'N/A'
        : formatPopulation(isAreaMiles ? km2ToMi2(value as number) : (value as number));
    default:
      return String(value);
  }
}

function ResultCard({
  background,
  textColor,
  status,
  children,
  style,
}: {
  background: string;
  textColor?: string;
  status?: ResultStatus;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <Box
      h="100%"
      style={{
        background,
        borderRadius: 12,
        padding: 'clamp(4px, 2.4vw, 16px) clamp(2px, 1.4vw, 5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'clamp(48px, 15vw, 88px)',
        minWidth: 0,
        overflow: 'hidden',
        position: 'relative',
        ...style,
      }}
      className="result-card"
    >
      {status && <StatusBadge status={status} />}
      <Text
        fw={700}
        c={textColor ?? "white"}
        ta="center"
        lang="en"
        style={{
          fontSize: 'clamp(0.4rem, 1.8vw, 0.875rem)',
          lineHeight: 1.15,
          ...wrapStyle,
        }}
      >
        {children}
      </Text>
    </Box>
  );
}

function HeaderCell({ label, tip }: { label: string; tip: string }) {
  return (
    <Tooltip label={tip} withinPortal multiline w={220} events={{ hover: true, focus: true, touch: true }}>
      <Box
        h="100%"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 4,
          cursor: 'pointer',
          minWidth: 0,
        }}
      >
        <Text
          ta="center"
          fw={700}
          tt="uppercase"
          lang="en"
          style={{
            fontSize: 'clamp(0.3rem, 1.8vw, 0.7rem)',
            textDecoration: 'underline dotted', 
            textDecorationThickness: '2px',
            textUnderlineOffset: 2,
            ...wrapStyle,
          }}
        >
          {label}
        </Text>
      </Box>
    </Tooltip>
  );
}


function MobileStatCard({
  columnIndex,
  hint,
  displayValue,
  tip,
  style,
}: {
  columnIndex: number;
  hint: HintResult;
  displayValue: string;
  tip: string;
  style?: CSSProperties;
}) {
  const { label } = COLUMNS[columnIndex];

  const sharedBoxStyle = {
    borderRadius: 10,
    padding: '6px 4px',
    minHeight: 58,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    position: 'relative' as const,
  };

  const isCorrect = hint === 'correct';
  return (
    <Box
      style={{ ...sharedBoxStyle, background: isCorrect ? HINT_GREEN : HINT_RED, ...style }}
      className="result-card"
    >
      <StatusBadge status={isCorrect ? 'correct' : 'wrong'} />
      <Tooltip label={tip} withinPortal multiline w={220} events={{ hover: true, focus: true, touch: true }}>
        <Text
          c="white"
          ta="center"
          fw={600}
          tt="uppercase"
          lang="en"
          style={{
            fontSize: '0.55rem',
            color: 'rgba(255,255,255,0.85)',
            textDecoration: 'underline dotted',
            textDecorationThickness: '1.5px',
            textUnderlineOffset: 1,
            cursor: 'pointer',
            ...wrapStyle,
          }}
        >
          {label}
        </Text>
      </Tooltip>
      <Text fw={700} c="white" ta="center" lang="en" style={{ fontSize: '0.78rem', ...wrapStyle }}>
          {displayValue}
          {(hint === 'up' || hint === 'down') && (
            <span className="result-arrow">{hint === 'up' ? ' ↑' : ' ↓'}</span>
          )}
      </Text>
    </Box>
  );
}

function MobileGuessCard({
  guessData,
  correctData,
  isTempFahrenheit,
  isAreaMiles,
  animationDelay = 0,
}: {
  guessData: CountryData;
  correctData: CountryData;
  isTempFahrenheit: boolean;
  isAreaMiles: boolean;
  animationDelay?: number;
}) {
  const isCorrectGuess = guessData.country === correctData.country;

  const guessValues: DemographicDataType[] = [
    guessData.continent,
    guessData.population,
    guessData.landlocked,
    guessData.religion,
    guessData.temperatureCelsius,
    guessData.surfaceArea,
  ];
  const correctValues: DemographicDataType[] = [
    correctData.continent,
    correctData.population,
    correctData.landlocked,
    correctData.religion,
    correctData.temperatureCelsius,
    correctData.surfaceArea,
  ];

  return (
    <Box
      style={{
        background: 'var(--mantine-color-body)',
        // border: '2px solid var(--mantine-color-ink-6)',
        borderRadius: 16,
        padding: '10px 12px 12px',
      }}
    >
      <Box style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
        <Text
          fw={800}
          lang="en"
          style={{
            fontSize: '1.1rem',
            display: 'inline-block',
            ...(isCorrectGuess ? { background: '#cfe3fb', padding: '1px 8px', borderRadius: 6 } : {}),
            ...wrapStyle,
          }}
        >
          {shortenCountryName(guessData.country)}
        </Text>
      </Box>

      <Grid columns={3} gap={6} mt={8}>
        {COLUMNS.map(({label}, columnIndex) => {
          const hint = getHintResult(correctValues[columnIndex], guessValues[columnIndex], columnIndex === 4);
          const displayValue = formatCellValue(columnIndex, guessValues[columnIndex], isTempFahrenheit, isAreaMiles);
          const column = COLUMNS[columnIndex];
          const tip = column.label === 'Area' ? `${column.tip} (${isAreaMiles ? 'mi²' : 'km²'})` : column.tip;

          return (
            <Grid.Col span={1} key={label} style={colStyle}>
              <MobileStatCard columnIndex={columnIndex} hint={hint} displayValue={displayValue} tip={tip} style={{ animationDelay: `${animationDelay + columnIndex * 30}ms` }} />
            </Grid.Col>
          );
        })}
      </Grid>
    </Box>
  );
}

function MobileResults({
  guessesData,
  correctData,
  isTempFahrenheit,
  isAreaMiles,
}: {
  guessesData: CountryData[];
  correctData: CountryData;
  isTempFahrenheit: boolean;
  isAreaMiles: boolean;
}) {
  return (
    <Box w="100%" maw="50rem" mx="auto">
      <Box style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[...guessesData].reverse().map((guessData, rowIndex) => (
          <MobileGuessCard key={guessData.country} guessData={guessData} correctData={correctData} isTempFahrenheit={isTempFahrenheit} isAreaMiles={isAreaMiles} animationDelay={rowIndex * 40} />
        ))}
      </Box>
    </Box>
  );
}

function Results({
  guessesData,
  correctData,
  isTempFahrenheit,
  isAreaMiles,
  isMobile = false,
}: {
  guessesData: CountryData[];
  correctData: CountryData;
  isTempFahrenheit: boolean;
  isAreaMiles: boolean;
  isMobile?: boolean;
}) {
  const mediaIsMobile = useMediaQuery('(max-width: 600px)');
  if (guessesData.length === 0) return null;
  const mobile = isMobile || mediaIsMobile;

  if (mobile) {
    return <MobileResults guessesData={guessesData} correctData={correctData} isTempFahrenheit={isTempFahrenheit} isAreaMiles={isAreaMiles} />;
  }

  return (
    <Box w="100%" maw="50rem" mx="auto">
      <Grid columns={7} gap={mobile ? 1 : "xs"} align="stretch" ml="0.3rem" mr="0.3rem">
        {/* Header row */}
        <Grid.Col span={1} style={colStyle}>
          <Box
            h="100%"
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              minWidth: 0,
            }}
          >
            <Text
              ta="center"
              fw={700}
              tt="uppercase"
              lang="en"
              style={{
                fontSize: 'clamp(0.3rem, 1.8vw, 0.7rem)',
                ...wrapStyle,
              }}
            >
              Guess
            </Text>
          </Box>
        </Grid.Col>
        {COLUMNS.map((column) => {
          const tip = column.label === 'Area' ? `${column.tip} (${isAreaMiles ? 'mi²' : 'km²'})` : column.tip;
          return (
            <Grid.Col span={1} key={column.label} style={colStyle}>
              <HeaderCell label={column.label} tip={tip} />
            </Grid.Col>
          );
        })}

        {/* Guess rows */}
        {[...guessesData].reverse().map((guessData, rowIndex) => {
          const guessValues: DemographicDataType[] = [
            guessData.continent,
            guessData.population,
            guessData.landlocked,
            guessData.religion,
            guessData.temperatureCelsius,
            guessData.surfaceArea,
          ];
          const correctValues: DemographicDataType[] = [
            correctData.continent,
            correctData.population,
            correctData.landlocked,
            correctData.religion,
            correctData.temperatureCelsius,
            correctData.surfaceArea,
          ];
          const isCorrectGuess = guessData.country === correctData.country;

          return (
            <Fragment key={guessData.country}>
              <Grid.Col span={1} style={colStyle}>
                <ResultCard
                  background={isCorrectGuess ? HINT_GREEN : HINT_RED}
                  status={isCorrectGuess ? 'correct' : 'wrong'}
                  style={{ animationDelay: `${rowIndex * 40}ms` }}
                >
                  {shortenCountryName(guessData.country)}
                </ResultCard>
              </Grid.Col>

              {guessValues.map((guessValue, i) => {
                const hint = getHintResult(correctValues[i], guessValue, i === 4);
                const displayValue = formatCellValue(i, guessValue, isTempFahrenheit, isAreaMiles);

                return (
                  <Grid.Col span={1} key={`${guessData.country}-${COLUMNS[i].label}`} style={colStyle}>
                    <ResultCard
                      background={hint === 'correct' ? HINT_GREEN : HINT_RED}
                      status={hint === 'correct' ? 'correct' : 'wrong'}
                      style={{ animationDelay: `${rowIndex * 40 + (i + 1) * 30}ms` }}
                    >
                      {displayValue}
                      {(hint === 'up' || hint === 'down') && (
                        <span className="result-arrow">{hint === 'up' ? ' ↑' : ' ↓'}</span>
                      )}
                    </ResultCard>
                  </Grid.Col>
                );
              })}
            </Fragment>
          );
        })}
      </Grid>
    </Box>
  );
}

export default Results;

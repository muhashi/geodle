import religionData from './data/country-by-religion.json';
import type {
  BorderData,
  CurrencyRow,
  LanguageData,
  ReligionRow,
} from './countryChainLinks';

export type ChainPuzzle = {
  start: string;
  end: string;
  par: number;
};

export type CountryChainData = {
  borders: BorderData;
  languages: LanguageData;
  currency: CurrencyRow[];
  religion: ReligionRow[];
  puzzles: ChainPuzzle[];
};

async function loadJson<T>(
  fileName: string,
  importer: () => Promise<{ default: unknown }>,
): Promise<T> {
  try {
    const module = await importer();
    return module.default as T;
  } catch (error) {
    const detail = error instanceof Error && error.message ? ` (${error.message})` : '';
    throw new Error(`Could not load ${fileName}${detail}`, { cause: error });
  }
}

export async function loadCountryChainData(): Promise<CountryChainData> {
  const [borders, languages, currency, puzzles] = await Promise.all([
    loadJson<BorderData>('country-borders.json', () => import('./data/country-borders.json')),
    loadJson<LanguageData>('country-by-languages.json', () => import('./data/country-by-languages.json')),
    loadJson<CurrencyRow[]>('country-by-currency.json', () => import('./data/country-by-currency.json')),
    loadJson<ChainPuzzle[]>('country-chain-puzzles.json', () => import('./data/country-chain-puzzles.json')),
  ]);

  return {
    borders,
    languages,
    currency,
    religion: religionData as ReligionRow[],
    puzzles,
  };
}

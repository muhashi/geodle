import wordlist from './wordlist.js';

export type BorderData = Record<string, string[]>;
export type LanguageData = Record<string, string[]>;

export type CurrencyRow = {
  country: string;
  currency_name: string;
  currency_group: string;
};

export type ReligionRow = {
  country: string;
  religion: string;
};

export type LinkType = 'border' | 'language' | 'currency' | 'religion';

export type SharedLink = {
  type: LinkType;
  value: string;
  label: string;
};

export type CountryFacts = {
  country: string;
  borders: string[];
  languages: string[];
  religion: string | null;
  currencyName: string | null;
  currencyGroup: string | null;
};

export type LinkData = {
  borders: BorderData;
  languages: LanguageData;
  currency: CurrencyRow[];
  religion: ReligionRow[];
};

export type LinkIndex = {
  countries: readonly string[];
  areLinked: (a: string, b: string) => boolean;
  getSharedLinks: (a: string, b: string) => SharedLink[];
  getFacts: (country: string) => CountryFacts | null;
  findShortestChain: (start: string, end: string) => string[] | null;
};

export function canonicalCountryName(name: string): string {
  return name.trim();
}

export function buildLinkIndex(data: LinkData): LinkIndex {
  const countries = wordlist as string[];
  const countrySet = new Set(countries);

  const borderMap = new Map<string, Set<string>>();
  const addBorder = (a: string, b: string) => {
    if (!a || !b || a === b) return;
    if (!borderMap.has(a)) borderMap.set(a, new Set());
    if (!borderMap.has(b)) borderMap.set(b, new Set());
    borderMap.get(a)!.add(b);
    borderMap.get(b)!.add(a);
  };

  // Each border is listed once in the source data, so build both directions.
  for (const [rawA, neighbours] of Object.entries(data.borders)) {
    const a = canonicalCountryName(rawA);
    for (const rawB of neighbours) {
      addBorder(a, canonicalCountryName(rawB));
    }
  }

  const languagesByCountry = new Map<string, string[]>();
  for (const [rawCountry, languages] of Object.entries(data.languages)) {
    const country = canonicalCountryName(rawCountry);
    const existing = languagesByCountry.get(country) ?? [];
    languagesByCountry.set(country, [...existing, ...languages]);
  }

  const currencyByCountry = new Map<string, { name: string; group: string }>();
  for (const row of data.currency) {
    currencyByCountry.set(canonicalCountryName(row.country), {
      name: row.currency_name,
      group: row.currency_group,
    });
  }

  const religionByCountry = new Map<string, string>();
  for (const row of data.religion) {
    religionByCountry.set(canonicalCountryName(row.country), row.religion);
  }

  const factsByCountry = new Map<string, CountryFacts>();
  for (const country of countries) {
    const currency = currencyByCountry.get(country);
    factsByCountry.set(country, {
      country,
      borders: [...(borderMap.get(country) ?? [])].sort((a, b) => a.localeCompare(b)),
      languages: [...new Set(languagesByCountry.get(country) ?? [])],
      religion: religionByCountry.get(country) ?? null,
      currencyName: currency?.name ?? null,
      currencyGroup: currency?.group ?? null,
    });
  }

  const linksBetween = (a: string, b: string): SharedLink[] => {
    const aFacts = factsByCountry.get(a);
    const bFacts = factsByCountry.get(b);
    if (!aFacts || !bFacts || a === b) return [];

    const links: SharedLink[] = [];
    if (borderMap.get(a)?.has(b)) {
      links.push({ type: 'border', value: 'border', label: 'Border' });
    }

    const bLanguages = new Set(bFacts.languages);
    for (const language of aFacts.languages) {
      if (bLanguages.has(language)) {
        links.push({ type: 'language', value: language, label: `Language: ${language}` });
      }
    }

    if (aFacts.currencyGroup && aFacts.currencyGroup === bFacts.currencyGroup) {
      links.push({
        type: 'currency',
        value: aFacts.currencyGroup,
        label: `Currency: ${aFacts.currencyGroup}`,
      });
    }

    if (aFacts.religion && aFacts.religion === bFacts.religion) {
      links.push({
        type: 'religion',
        value: aFacts.religion,
        label: `Religion: ${aFacts.religion}`,
      });
    }

    return links;
  };

  const adjacency = new Map<string, Map<string, SharedLink[]>>();
  for (const country of countries) adjacency.set(country, new Map());
  for (let i = 0; i < countries.length; i += 1) {
    for (let j = i + 1; j < countries.length; j += 1) {
      const a = countries[i];
      const b = countries[j];
      const links = linksBetween(a, b);
      if (links.length > 0) {
        adjacency.get(a)!.set(b, links);
        adjacency.get(b)!.set(a, links);
      }
    }
  }

  const resolve = (name: string) => canonicalCountryName(name);

  return {
    countries,
    areLinked(a, b) {
      const cleanA = resolve(a);
      const cleanB = resolve(b);
      if (cleanA === cleanB || !countrySet.has(cleanA) || !countrySet.has(cleanB)) return false;
      return adjacency.get(cleanA)?.has(cleanB) ?? false;
    },
    getSharedLinks(a, b) {
      const cleanA = resolve(a);
      const cleanB = resolve(b);
      if (cleanA === cleanB || !countrySet.has(cleanA) || !countrySet.has(cleanB)) return [];
      return adjacency.get(cleanA)?.get(cleanB) ?? [];
    },
    getFacts(country) {
      return factsByCountry.get(resolve(country)) ?? null;
    },
    findShortestChain(start, end) {
      const cleanStart = resolve(start);
      const cleanEnd = resolve(end);
      if (!countrySet.has(cleanStart) || !countrySet.has(cleanEnd)) return null;
      if (cleanStart === cleanEnd) return [cleanStart];

      const previous = new Map<string, string | null>([[cleanStart, null]]);
      const queue: string[] = [cleanStart];

      for (let head = 0; head < queue.length; head += 1) {
        const current = queue[head];
        const neighbours = adjacency.get(current);
        if (!neighbours) continue;

        for (const next of neighbours.keys()) {
          if (previous.has(next)) continue;
          previous.set(next, current);
          if (next === cleanEnd) {
            const path = [cleanEnd];
            let node: string | null = current;
            while (node !== null) {
              path.push(node);
              node = previous.get(node) ?? null;
            }
            path.reverse();
            return path;
          }
          queue.push(next);
        }
      }

      return null;
    },
  };
}

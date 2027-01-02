import { useMemo, useState } from 'react';
import {
  Autocomplete,
  Button,
  Group,
  type ComboboxItem,
  type ComboboxItemGroup,
  type OptionsFilter,
} from '@mantine/core';
import { synonyms } from './country';
import wordlist from './wordlist';

const SORTED_COUNTRIES: string[] = [...(wordlist as string[])].sort((a, b) => a.localeCompare(b));
const COUNTRY_SYNONYMS = synonyms as Record<string, string[]>;

type CountryChainFormProps = {
  onSubmit: (country: string) => void;
  excluded: string[];
  disabled?: boolean;
};

function CountryChainForm({ onSubmit, excluded, disabled = false }: CountryChainFormProps) {
  const [value, setValue] = useState('');
  const availableCountries = useMemo(() => {
    const excludedSet = new Set(excluded.map((country) => country.toLowerCase()));
    return SORTED_COUNTRIES.filter((country) => !excludedSet.has(country.toLowerCase()));
  }, [excluded]);

  const filter: OptionsFilter = ({ options, search, limit }) => {
    const clean = search.replace(/[^A-Za-z\s]/g, '').toLowerCase().trim();

    const matches = (label: string) =>
      label.toLowerCase().includes(clean) ||
      (COUNTRY_SYNONYMS[label]?.some((synonym) => synonym.toLowerCase().includes(clean)) ?? false);

    return options
      .map((option) => {
        if ('items' in option) {
          return { group: option.group, items: option.items.filter((item) => matches(item.label)) };
        }
        return matches(option.label) ? option : null;
      })
      .filter((option): option is ComboboxItem | ComboboxItemGroup<ComboboxItem> => {
        if (option === null) return false;
        if ('items' in option) return option.items.length > 0;
        return true;
      })
      .slice(0, limit);
  };

  return (
    <form
      style={{ width: '100%', maxWidth: 480 }}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
        setValue('');
      }}
    >
      <Group gap="sm" wrap="nowrap" align="center">
        <Autocomplete
          data={availableCountries}
          value={value}
          onChange={setValue}
          filter={filter}
          placeholder="Search a country..."
          aria-label="Search a country"
          disabled={disabled}
          size="md"
          limit={15}
          style={{ flex: 1, minWidth: 0 }}
          comboboxProps={{ transitionProps: { transition: 'pop', duration: 200 }, shadow: 'md' }}
        />
        <Button size="md" type="submit" disabled={disabled}>
          Guess
        </Button>
      </Group>
    </form>
  );
}

export default CountryChainForm;

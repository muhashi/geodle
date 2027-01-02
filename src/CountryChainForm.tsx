import { useState } from 'react';
import { Autocomplete, Button, Group } from '@mantine/core';
import wordlist from './wordlist';

const SORTED_COUNTRIES: string[] = [...(wordlist as string[])].sort((a, b) => a.localeCompare(b));

type CountryChainFormProps = {
  onSubmit: (country: string) => void;
  excluded: string[];
  disabled?: boolean;
};

function CountryChainForm({ onSubmit, excluded, disabled = false }: CountryChainFormProps) {
  const [value, setValue] = useState('');
  const availableCountries = SORTED_COUNTRIES.filter((country) => !excluded.includes(country));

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

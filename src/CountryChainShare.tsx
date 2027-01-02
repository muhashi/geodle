import { Button } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';

export type CountryChainShareDetails = {
  puzzleNumber: number;
  start: string;
  end: string;
  solved: boolean;
  links: number;
  par: number;
  lives: number;
};

export function getCountryChainShareText({
  puzzleNumber,
  start,
  end,
  solved,
  links,
  par,
  lives,
}: CountryChainShareDetails): string {
  const outcome = solved
    ? `Solved in ${links} links (par ${par}), ${lives}/3 lives left`
    : `Not solved, ${links} links made, ${lives}/3 lives left`;
  return `Geodle Country Chain #${puzzleNumber}\n${start} → ${end}\n${outcome}`;
}

export default function CountryChainShare(props: CountryChainShareDetails) {
  const clipboard = useClipboard({ timeout: 750 });
  const copyText = getCountryChainShareText(props);

  return (
    <Button
      onClick={() => clipboard.copy(copyText)}
      color={clipboard.copied ? 'var(--mantine-color-green-6)' : 'var(--mantine-color-yellow-6)'}
    >
      {clipboard.copied ? 'Copied!' : 'Share'}
    </Button>
  );
}

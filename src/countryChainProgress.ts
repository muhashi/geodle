import Cookies from 'js-cookie';
import { getCountryChainDayNumber } from './countryChainDate';

export const COUNTRY_CHAIN_PROGRESS_COOKIE = 'countryChainProgress';

export type CountryChainStatus = 'new' | 'in-progress' | 'done';

type SavedProgress = {
  day?: unknown;
  chain?: unknown;
  lives?: unknown;
  solved?: unknown;
};

export function getCountryChainStatus(now: Date = new Date()): CountryChainStatus {
  if (typeof document === 'undefined') return 'new';
  try {
    const raw = Cookies.get(COUNTRY_CHAIN_PROGRESS_COOKIE);
    if (!raw) return 'new';
    const saved = JSON.parse(raw) as SavedProgress;
    if (saved.day !== getCountryChainDayNumber(now)) return 'new';
    if (saved.solved === true || (typeof saved.lives === 'number' && saved.lives <= 0)) {
      return 'done';
    }
    return 'in-progress';
  } catch {
    return 'new';
  }
}

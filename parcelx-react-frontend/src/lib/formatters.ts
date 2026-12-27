import { VALIDATION_LIMITS } from './constants';

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const shortDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function normalizeTrackingNumber(value: string): string {
  return value.trim().toUpperCase();
}

export function formatTimestamp(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return dateTimeFormatter.format(date);
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return shortDateFormatter.format(date);
}

export function formatWeight(weightKg: number): string {
  return `${Number(weightKg).toFixed(2)} kg`;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length > 0 && trimmed.length <= VALIDATION_LIMITS.emailMax && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function isValidWeightInput(value: string): boolean {
  const trimmed = value.trim();
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(trimmed)) return false;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= VALIDATION_LIMITS.weightMin && num <= VALIDATION_LIMITS.weightMax;
}

export function classNames(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

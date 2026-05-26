/** Misc display formatters. */

export const formatDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
};

export const formatWeight = (kg: number, unit: 'kg' | 'lb' = 'kg'): string => {
  const value = unit === 'kg' ? kg : kg * 2.2046226218;
  return `${Math.round(value * 10) / 10} ${unit}`;
};

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

export const titleCase = (s: string): string =>
  s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());

export const initialsFrom = (name?: string | null): string => {
  if (!name) return 'Z';
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
  return (first + last).toUpperCase() || 'Z';
};

export function readNumericQuery(rawValue: string | null, fallbackValue: number): number {
  const parsed = Number(rawValue);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallbackValue;
  }

  return Math.floor(parsed);
}


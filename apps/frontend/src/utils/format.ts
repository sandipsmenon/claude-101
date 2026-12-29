/** Turn an API enum value such as `not_found` into display text such as `Not found`. */
export function formatLabel(value: string): string {
  const words = value.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Show a usage value, or "Unknown" when it could not be measured. */
export function formatPercent(value: number | undefined): string {
  return value === undefined ? 'Unknown' : `${value}%`;
}

/** Join names for display, or show "None" when there are none. */
export function formatList(names: string[]): string {
  return names.length === 0 ? 'None' : names.join(', ');
}

export function formatJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

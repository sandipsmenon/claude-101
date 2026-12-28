/** Turn an API enum value such as `not_found` into display text such as `Not found`. */
export function formatLabel(value: string): string {
  const words = value.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function formatJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

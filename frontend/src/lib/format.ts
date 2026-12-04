/** Format a numeric price as a USD string, e.g. 219.9 -> "$219.90". */
export function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

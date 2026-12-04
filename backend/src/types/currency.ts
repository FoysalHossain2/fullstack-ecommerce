export const CURRENCIES = ["BDT", "USD", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];

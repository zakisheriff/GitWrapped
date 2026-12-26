const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const monthName = (index: number) => MONTHS[index];

export const num = (value: number) => value.toLocaleString("en-US");

/** Past a million the full number no longer fits beside the others. */
export const shortNum = (value: number) => value < 1_000_000 ? num(value) : value.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });

export const plural = (value: number, one: string, many = `${one}s`) =>
  `${num(value)} ${value === 1 ? one : many}`;

/** Dates are plain YYYY-MM-DD strings, so parse them without a timezone. */
export function dateParts(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return { year, month: month - 1, day };
}

export function longDate(iso: string) {
  const { month, day } = dateParts(iso);
  return `${day} ${MONTHS[month]}`;
}

export function shortDate(iso: string) {
  const { month, day } = dateParts(iso);
  return `${day} ${MONTHS[month].slice(0, 3)}`;
}

export function weekday(iso: string) {
  const { year, month, day } = dateParts(iso);
  return new Date(Date.UTC(year, month, day)).getUTCDay();
}

export const percent = (share: number) => {
  const value = share * 100;
  return value > 0 && value < 1 ? "<1%" : `${Math.round(value)}%`;
};

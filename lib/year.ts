/** The year being wrapped. January still belongs to the year that just ended. */
export function wrappedYear(now = new Date()) {
  const year = now.getUTCFullYear();
  return now.getUTCMonth() === 0 ? year - 1 : year;
}

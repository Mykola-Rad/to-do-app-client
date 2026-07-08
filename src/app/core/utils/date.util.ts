export function localDateTimeToIsoUtc(localDateTime: string): string {
  if (!localDateTime) return '';
  const date = new Date(localDateTime);
  if (isNaN(date.getTime())) return '';
  return date.toISOString();
}

export function isoToLocalDateTimeLocal(iso: string | null): string {
  if (!iso) return '';

  const date = new Date(iso);
  if (isNaN(date.getTime())) return '';

  const timezoneOffsetMs = date.getTimezoneOffset() * 60000;

  const localDate = new Date(date.getTime() - timezoneOffsetMs);

  return localDate.toISOString().slice(0, 16);
}

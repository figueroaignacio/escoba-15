// La fecha y la semana en Buenos Aires: el desafío del día y el ranking semanal (FR-DLY-01, FR-RNK-01).
const BA = 'America/Argentina/Buenos_Aires';

/** YYYY-MM-DD en Buenos Aires. */
export function baDate(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: BA, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Las horas que faltan para la medianoche de Buenos Aires (UTC−3, sin horario de verano). */
export function hoursToNextDay(now = new Date()): number {
  const ba = new Date(now.getTime() - 3 * 3_600_000);
  const left = 86_400_000 - ((ba.getUTCHours() * 60 + ba.getUTCMinutes()) * 60_000 + ba.getUTCSeconds() * 1000);
  return Math.max(1, Math.ceil(left / 3_600_000));
}

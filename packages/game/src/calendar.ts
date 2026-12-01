// La fecha y la semana en Buenos Aires (UTC−3, sin horario de verano), con aritmética pura: el
// desafío del día y el ranking semanal (FR-DLY-01, FR-RNK-01). Recibe milisegundos, no lee el reloj.

const DAY = 86_400_000;
const BA_OFFSET = 3 * 3_600_000;

/** YYYY-MM-DD de un número de días desde 1970-01-01 (algoritmo civil de Howard Hinnant). */
function civil(days: number): string {
  const z = days + 719_468;
  const era = Math.floor(z / 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36_524) - Math.floor(doe / 146_096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0);
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const baDays = (ms: number) => Math.floor((ms - BA_OFFSET) / DAY);

/** El día en Buenos Aires de un instante, YYYY-MM-DD. */
export const baDate = (ms: number) => civil(baDays(ms));

/** El lunes de la semana de Buenos Aires de un instante: la clave del ranking semanal. */
export function baMonday(ms: number): string {
  const days = baDays(ms);
  const dow = (((days + 3) % 7) + 7) % 7; // 1970-01-01 fue jueves; lunes es 0
  return civil(days - dow);
}

/** Las horas que faltan para la medianoche de Buenos Aires, al menos 1. */
export function hoursToNextDay(ms: number): number {
  const left = DAY - ((ms - BA_OFFSET) % DAY + DAY) % DAY;
  return Math.max(1, Math.ceil(left / 3_600_000));
}

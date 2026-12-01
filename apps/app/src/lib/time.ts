// La fecha y la semana en Buenos Aires, del motor (@escoba15/game/calendar): el desafío del día y el ranking.
import { baDate as day, baMonday as monday, hoursToNextDay as hours } from '@escoba15/game/calendar';

export const baDate = (now = new Date()) => day(now.getTime());
export const baMonday = (now = new Date()) => monday(now.getTime());
export const hoursToNextDay = (now = new Date()) => hours(now.getTime());

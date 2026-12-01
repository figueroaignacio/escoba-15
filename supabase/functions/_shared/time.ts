// La fecha y la semana en Buenos Aires, del motor (@escoba15/game/calendar).
import { baDate as day, baMonday as monday } from './game/calendar.ts';

export const baDate = (d = new Date()) => day(d.getTime());
export const baMonday = (d = new Date()) => monday(d.getTime());

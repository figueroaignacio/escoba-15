import { describe, expect, it } from 'vitest';
import { baDate, baMonday, hoursToNextDay } from '../src/calendar.ts';

const at = (iso: string) => Date.parse(iso);

describe('calendar · Buenos Aires', () => {
  it('FR-DLY-01 · el día cambia a la medianoche de Buenos Aires, no a la de UTC', () => {
    expect(baDate(at('2026-12-02T02:59:00Z'))).toBe('2026-12-01');
    expect(baDate(at('2026-12-02T03:00:00Z'))).toBe('2026-12-02');
    expect(baDate(at('2028-02-29T12:00:00Z'))).toBe('2028-02-29');
    expect(baDate(at('2027-01-01T02:00:00Z'))).toBe('2026-12-31');
  });

  it('FR-RNK-01.AC1 · una corrida del domingo a las 23:30 va a la semana que termina ese domingo', () => {
    expect(baMonday(at('2026-12-07T02:30:00Z'))).toBe('2026-11-30'); // domingo 6 a las 23:30 en Buenos Aires
    expect(baMonday(at('2026-12-07T03:30:00Z'))).toBe('2026-12-07'); // ya es lunes 7
    expect(baMonday(at('2026-12-01T15:00:00Z'))).toBe('2026-11-30');
  });

  it('FR-DLY-04 · las horas hasta el próximo desafío', () => {
    expect(hoursToNextDay(at('2026-12-02T02:30:00Z'))).toBe(1);
    expect(hoursToNextDay(at('2026-12-01T03:00:00Z'))).toBe(24);
  });
});

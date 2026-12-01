import { describe, expect, it } from 'vitest';
import { scoreCapture } from '../src/score.ts';
import { c } from './fixtures.ts';

const king = c('club', 12);

describe('score · RULE-08', () => {
  it('base: 10 fichas por carta; multi 1, +1 por oro, +3 por el 7 de oros', () => {
    expect(scoreCapture({ cards: [c('gold', 7), c('cup', 10)], escoba: false })).toMatchObject({ chips: 20, mult: 5, points: 100 });
  });

  it('FR-RUN-03.AC1 · Mataderos con Mate amargo: rey de bastos, 3 de oros y 2 de espadas suman 80', () => {
    const s = scoreCapture({ cards: [king, c('gold', 3), c('sword', 2)], escoba: false, rule: 'mataderos', charms: ['mate'] });
    expect(s).toMatchObject({ chips: 40, mult: 2, points: 80 });
    expect(s.fired).toEqual([]);
  });

  it('FR-RUN-03.AC2 · con Fernet, la escoba multiplica por 4 y Fernet se activa', () => {
    const s = scoreCapture({ cards: [c('gold', 7), c('cup', 5), c('club', 3)], escoba: true, charms: ['fernet'] });
    expect(s.mult).toBe((1 + 1 + 3) * 4);
    expect(s.fired).toContain('fernet');
  });

  it('las reglas de barrio: Boedo, La Boca y San Telmo', () => {
    expect(scoreCapture({ cards: [c('cup', 7), c('sword', 7), c('club', 1)], escoba: false, rule: 'boedo' }).chips).toBe(50);
    expect(scoreCapture({ cards: [king, c('cup', 5)], escoba: false, rule: 'la_boca' }).chips).toBe(10);
    expect(scoreCapture({ cards: [king, c('cup', 5)], escoba: false, rule: 'san_telmo' }).points).toBe(10);
  });

  it('las cábalas que suman y las que multiplican, en orden', () => {
    const cards = [c('cup', 1), c('cup', 2), c('sword', 7), c('gold', 5)];
    const s = scoreCapture({ cards, escoba: false, charms: ['colectivo_60', 'choripan', 'siete_bravo', 'dulce_de_leche', 'mate', 'obelisco'] });
    // fichas: 40 + 25 + 32 = 97; multi: (1 + 1 oro + 4 siete + 4 cuatro cartas + 2 copas) × 1,5 = 18
    expect(s).toMatchObject({ chips: 97, mult: 18, points: 1746 });
    expect(s.fired.sort()).toEqual(['choripan', 'colectivo_60', 'dulce_de_leche', 'mate', 'obelisco', 'siete_bravo']);
  });

  it('FR-DLY-03.AC1 · el desafío "cada oro suma 2 de multi": 7 de copas y sota de copas dan multi 1', () => {
    expect(scoreCapture({ cards: [c('cup', 7), c('cup', 10)], escoba: false, twist: 'gold_double' }).mult).toBe(1);
    expect(scoreCapture({ cards: [c('gold', 2), c('cup', 10)], escoba: false, twist: 'gold_double' }).mult).toBe(3);
  });

  it('las reglas del día', () => {
    const esc = { cards: [c('cup', 5), c('cup', 10)], escoba: true };
    expect(scoreCapture({ ...esc, twist: 'escoba_x3' }).mult).toBe(3);
    expect(scoreCapture({ cards: [c('cup', 7), c('cup', 10)], escoba: false, twist: 'seven_chips' }).chips).toBe(40);
    expect(scoreCapture({ cards: [c('cup', 7), c('cup', 10)], escoba: false, twist: 'figure_chips' }).chips).toBe(35);
    expect(scoreCapture({ cards: [c('cup', 7), c('cup', 10)], escoba: false, twist: 'cup_mult' }).mult).toBe(3);
    expect(scoreCapture({ cards: [c('cup', 1), c('cup', 2), c('club', 2), c('club', 10)], escoba: false, twist: 'four_x2' }).mult).toBe(2);
  });
});

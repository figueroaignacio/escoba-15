import { describe, expect, it } from 'vitest';
import { alea } from '../src/rng.ts';

describe('rng · Alea copiado de seedrandom (ARCH-02)', () => {
  it('da lo mismo que seedrandom: alea("hello.") empieza en 0.4783254903741181', () => {
    expect(alea('hello.').next()).toBe(0.4783254903741181);
  });

  it('sigue igual desde su estado', () => {
    const a = alea('prueba-01');
    a.next();
    const b = alea('', a.state());
    expect([b.next(), b.next()]).toEqual([a.next(), a.next()]);
  });

  it('la misma semilla da la misma serie, y otra semilla otra', () => {
    const serie = (s: string) => { const r = alea(s); return [r.next(), r.next(), r.next()]; };
    expect(serie('x')).toEqual(serie('x'));
    expect(serie('x')).not.toEqual(serie('y'));
    for (const n of serie('x')) expect(n >= 0 && n < 1).toBe(true);
  });
});

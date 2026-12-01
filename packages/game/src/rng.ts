// @spec NFR-GAM-01
// Alea con semilla (ARCH-02, decisión 4): copiado de seedrandom 3.0.5, lib/alea.js, pasado a
// TypeScript sin cambiar el algoritmo. Su licencia:
//
// A port of an algorithm by Johannes Baagøe <baagoe@baagoe.com>, 2010
// http://baagoe.com/en/RandomMusings/javascript/
// https://github.com/nquinlan/better-random-numbers-for-javascript-mirror
// Original work is under MIT license -
//
// Copyright (C) 2010 by Johannes Baagøe <baagoe@baagoe.org>
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.

/** El estado del generador: con él se sigue después, igual (ARCH-02). */
export interface AleaState {
  c: number;
  s0: number;
  s1: number;
  s2: number;
}

export interface Rng {
  /** Un número en [0, 1). */
  next(): number;
  /** Una copia del estado, para seguir después. */
  state(): AleaState;
}

function Mash(): (data: string) => number {
  let n = 0xefc8249d;
  return (data) => {
    for (let i = 0; i < data.length; i++) {
      n += data.charCodeAt(i);
      let h = 0.02519603282416938 * n;
      n = h >>> 0;
      h -= n;
      h *= n;
      n = h >>> 0;
      h -= n;
      n += h * 0x100000000; // 2^32
    }
    return (n >>> 0) * 2.3283064365386963e-10; // 2^-32
  };
}

function seeded(seed: string): AleaState {
  const mash = Mash();
  const me: AleaState = { c: 1, s0: mash(' '), s1: mash(' '), s2: mash(' ') };
  me.s0 -= mash(seed);
  if (me.s0 < 0) me.s0 += 1;
  me.s1 -= mash(seed);
  if (me.s1 < 0) me.s1 += 1;
  me.s2 -= mash(seed);
  if (me.s2 < 0) me.s2 += 1;
  return me;
}

/** Un generador con `seed`, o que sigue desde `from`. */
export function alea(seed: string, from?: AleaState): Rng {
  const me: AleaState = from ? { ...from } : seeded(seed);
  return {
    next() {
      const t = 2091639 * me.s0 + me.c * 2.3283064365386963e-10; // 2^-32
      me.s0 = me.s1;
      me.s1 = me.s2;
      return (me.s2 = t - (me.c = t | 0));
    },
    state: () => ({ ...me }),
  };
}

// El dibujo de los naipes: paletas de las tres barajas y los sprites en pixel, en mitades que se
// espejan. Se dibujan con box-shadow: un pixel por sombra, sin imágenes (ADR-02).

export type Suit = 'gold' | 'cup' | 'sword' | 'club';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12;
export type DeckStyle = 'classic' | 'fileteado' | 'bodegon';

interface Palette {
  paper: string;
  outline: string;
  frame: string;
  back: string;
  /** El color de cada letra de los sprites: k contorno, s piel, h pelo, w blanco, c y d oro, l brillo, b acero, g hoja. */
  pixels: Record<string, string>;
  suit: Record<Suit, string>;
  num: Record<Suit, string>;
}

export const palettes: Record<DeckStyle, Palette> = {
  classic: {
    paper: '#f4ecd6', outline: '#141414', frame: '', back: 'repeating-linear-gradient(45deg, #c8362e 0 4px, #f4ecd6 4px 8px)',
    pixels: { k: '#1b1712', s: '#f0c29a', h: '#5a3418', w: '#fffaf0', c: '#e5a823', d: '#9a6a10', l: '#ffe08a', b: '#b9cde0', g: '#3f8a3a' },
    suit: { gold: '#e5a823', cup: '#c8362e', sword: '#2f62b0', club: '#8a5426' },
    num: { gold: '#8a5a06', cup: '#b02a23', sword: '#2a569c', club: '#7a4a20' },
  },
  fileteado: {
    paper: '#16130f', outline: '#000000', frame: '#f2c14e', back: 'repeating-linear-gradient(45deg, #16130f 0 6px, #2a2318 6px 8px)',
    pixels: { k: '#f6eedb', s: '#f3c9a2', h: '#7a3a1a', w: '#ffffff', c: '#f2c14e', d: '#b8860b', l: '#fff1b0', b: '#9ad3f0', g: '#5cc25a' },
    suit: { gold: '#f2c14e', cup: '#ff4b3e', sword: '#38b6ff', club: '#ff9a3c' },
    num: { gold: '#f2c14e', cup: '#ff6a5e', sword: '#5cc4ff', club: '#ffab5c' },
  },
  bodegon: {
    paper: 'linear-gradient(160deg, #e9dab6, #d9c497)', outline: '#2a1c10', frame: '#6b4f33', back: 'repeating-linear-gradient(90deg, #6b4f33 0 3px, #d9c497 3px 9px)',
    pixels: { k: '#3d2b1c', s: '#d9ab84', h: '#4a3524', w: '#f2e6c9', c: '#b98a2e', d: '#7a5a1c', l: '#e0c27a', b: '#9fb1bd', g: '#5f7a3a' },
    suit: { gold: '#b98a2e', cup: '#9e3b2f', sword: '#3d5e7a', club: '#6b4a2a' },
    num: { gold: '#6e4d10', cup: '#8a2f25', sword: '#2f4d66', club: '#5a3d22' },
  },
};

const PIP: Record<Suit, string[]> = {
  gold: ['...kkk', '.kkwcc', '.kwccc', 'kwccdd', 'kccdcc', 'kccdcl', 'kccdcl', 'kccdcc', 'kcccdd', '.kcccc', '.kkccc', '...kkk'],
  cup: ['kkkkkk', 'kwaaaa', 'kccccc', 'kaaaaa', '.kaaaa', '..kaaa', '...kaa', '....kc', '....kc', '...kcc', '..kccc', '..kkkk'],
  sword: ['.....k', '....kw', '....kb', '....kb', '....kb', '....kb', '....kb', 'kccccc', '....ka', '....ka', '....ka', '...kcc'],
  club: ['....kk', '...kaa', '..kaaw', '..kaaa', '..kdaa', '.gkkaa', 'gg.kaa', '...kaa', '...kda', '...kaa', '..kaaa', '..kkkk'],
};

const FIGURE: Record<10 | 11 | 12, string[]> = {
  10: ['.......', '....aaa', '...aaaa', '.w.aaaa', '..wcccc', '..hssss', '..hskss', '..hssss', '..hhsss', '...ssss', '..wwwww', '.aaaaac', '.aacaac', 'aaaaaac', 'aacaaac', 'aaaaaac'],
  11: ['......a', '.....aa', '....bbb', '...bbbb', '..bbbbb', '..bkkkk', '..bssss', '..bskss', '..bssss', '...bbbb', '..ccccc', '.aaaaac', '.abaaac', 'aaaaaac', 'abaaaac', 'aaaaaac'],
  12: ['...c..c', '...cc.c', '...cccc', '...caca', '...hhhh', '..hssss', '..hskss', '..hssss', '..hwwww', '...wwww', '..aaaac', '.aaaaac', '.aawaac', 'aaaaaac', 'aawaaac', 'aaaaaac'],
};

/** Dónde va cada pip, como fracción del área interior, según el número. */
const LAYOUT: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.5, 0.2], [0.5, 0.8]],
  3: [[0.5, 0.16], [0.5, 0.5], [0.5, 0.84]],
  4: [[0.27, 0.2], [0.73, 0.2], [0.27, 0.8], [0.73, 0.8]],
  5: [[0.27, 0.18], [0.73, 0.18], [0.5, 0.5], [0.27, 0.82], [0.73, 0.82]],
  6: [[0.27, 0.14], [0.73, 0.14], [0.27, 0.5], [0.73, 0.5], [0.27, 0.86], [0.73, 0.86]],
  7: [[0.27, 0.12], [0.73, 0.12], [0.5, 0.32], [0.27, 0.52], [0.73, 0.52], [0.27, 0.88], [0.73, 0.88]],
};

export interface Sprite {
  x: number;
  y: number;
  w: number;
  h: number;
  unit: number;
  shadow: string;
}

function sprite(half: string[], pal: Record<string, string>, unit: number): Omit<Sprite, 'x' | 'y'> {
  const width = Math.max(...half.map((r) => r.length));
  const shadows: string[] = [];
  half.forEach((r, y) => {
    const row = r.padEnd(width, '.');
    const full = row + [...row].reverse().join('');
    [...full].forEach((ch, x) => {
      const color = pal[ch];
      if (ch !== '.' && color) shadows.push(`${x * unit}px ${y * unit}px 0 0 ${color}`);
    });
  });
  return { w: width * 2 * unit, h: half.length * unit, unit, shadow: shadows.join(', ') || 'none' };
}

/** Las medidas de un naipe de unidad `u`: 36 × 54 unidades. */
export const cardSize = (u: number) => ({ w: 36 * u, h: 54 * u });

/** Los sprites de un naipe, ya ubicados. */
export function cardSprites(deck: DeckStyle, suit: Suit, rank: Rank, u: number): Sprite[] {
  const p = palettes[deck];
  const pal: Record<string, string> = { ...p.pixels, a: p.suit[suit] };
  const { w, h } = cardSize(u);
  const x0 = 5 * u, y0 = 9 * u, iw = w - 10 * u, ih = h - 18 * u;
  const place = (s: Omit<Sprite, 'x' | 'y'>, cx: number, cy: number): Sprite => ({
    ...s,
    x: Math.round(x0 + cx * iw - s.w / 2),
    y: Math.round(y0 + cy * ih - s.h / 2),
  });
  if (rank >= 10) {
    return [
      place(sprite(FIGURE[rank as 10 | 11 | 12], pal, Math.max(1, Math.round(u * 1.4))), 0.5, 0.62),
      place(sprite(PIP[suit], pal, Math.max(1, Math.round(u * 0.67))), 0.5, 0.08),
    ];
  }
  const unit = rank === 1 ? Math.round(u * 1.75) : rank <= 3 ? u : Math.max(1, Math.round(u * 0.67));
  return (LAYOUT[rank] ?? []).map(([cx, cy]) => place(sprite(PIP[suit], pal, unit), cx, cy));
}

/** Las pausas del marco de la baraja clásica: oros ninguna, copas una, espadas dos, bastos tres. */
export function framePauses(suit: Suit, u: number): { x: number; y: number }[] {
  const n = { gold: 0, cup: 1, sword: 2, club: 3 }[suit];
  const { w, h } = cardSize(u);
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const x = Math.round(w / 2 + (i - (n - 1) / 2) * 4 * u - u);
    out.push({ x, y: 2 * u }, { x, y: h - 3 * u });
  }
  return out;
}

/** El valor para sumar 15 (RULE-01). */
export const cardValue = (rank: Rank) => (rank <= 7 ? rank : rank - 2);

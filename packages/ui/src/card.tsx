import { useId, type CSSProperties, type ReactNode } from 'react';
import {
  cardSize,
  cardSprites,
  framePauses,
  palettes,
  type DeckStyle,
  type Rank,
  type Suit,
} from './card-art';

export type { DeckStyle, Rank, Suit };

export type CardMark = 'none' | 'selected' | 'hint' | 'rival';

export interface CardProps {
  suit: Suit;
  rank: Rank;
  /** La baraja: Clásica, Fileteado o Bodegón (ENT-02). */
  deck?: DeckStyle;
  /** La unidad del pixel: 1 para el dorso chico del rival, 2 en la mesa, 3 en la mano. */
  unit?: number;
  /** Boca abajo: solo el dorso. */
  faceDown?: boolean;
  /** `selected`: elegida; `hint`: puede sumar 15; `rival`: la jugada del rival. */
  mark?: CardMark;
  /** Muestra "=8" en las figuras, para quien no sabe cuánto valen. */
  showValue?: boolean;
  /** Lo que lee un lector de pantalla: "Rey de bastos, vale 10". Lo traduce la app. */
  label: string;
  /** Lo que dicen las marcas, para lectores de pantalla: "puede levantar". No cambia el nombre. */
  description?: string;
  /** Con `onClick` el naipe es un botón; sin él, una imagen. */
  onClick?: () => void;
  disabled?: boolean;
  /** Un punto dorado arriba: esta carta de la mano puede levantar algo (FR-GAM-06). */
  dot?: boolean;
}

const markRing: Record<CardMark, string> = {
  none: '',
  selected: 'outline-chips',
  hint: 'outline-gold',
  rival: 'outline-mult',
};

/**
 * Un naipe de la baraja española en pixel, de cualquiera de las tres barajas.
 *
 * Usalo para toda carta que se ve: en la mesa, en la mano, en el dorso del rival y en los
 * resúmenes. No lo uses para iconos de palo sueltos: para eso está el pip dentro del naipe.
 * El estado visual (`mark`) lo decide la app con lo que devuelve el motor; el naipe no sabe reglas.
 */
export function Card({
  suit,
  rank,
  deck = 'classic',
  unit: u = 2,
  faceDown = false,
  mark = 'none',
  showValue = true,
  label,
  description,
  onClick,
  disabled,
  dot,
}: CardProps) {
  const descId = useId();
  const { w, h } = cardSize(u);
  const p = palettes[deck];
  const outline = p.outline;
  const faceStyle: CSSProperties = {
    left: u,
    top: u,
    width: w,
    height: h,
    background: faceDown ? (deck === 'fileteado' ? '#16130f' : '#f4ecd6') : p.paper,
    boxShadow: `0 ${-u}px 0 0 ${outline}, 0 ${u}px 0 0 ${outline}, ${-u}px 0 0 0 ${outline}, ${u}px 0 0 0 ${outline}, ${u}px ${2 * u}px 0 0 #00000059`,
    outlineWidth: mark === 'none' ? 0 : u,
    outlineStyle: 'solid',
    outlineOffset: u,
  };
  const frameColor = deck === 'classic' ? p.suit[suit] : p.frame;
  const numStyle: CSSProperties = { fontSize: 5.5 * u, color: p.num[suit] };

  const face: ReactNode = faceDown ? (
    <span
      className="absolute after:absolute after:top-1/2 after:left-1/2 after:aspect-square after:w-[46%] after:-translate-1/2 after:rounded-full after:bg-[radial-gradient(circle,var(--color-gold)_0_45%,#c48a0c_46%_62%,transparent_63%)] after:content-['']"
      style={{ inset: 2 * u, background: p.back, boxShadow: `inset 0 0 0 ${u}px ${outline}` }}
    />
  ) : (
    <>
      <span
        className="absolute"
        style={{ inset: 2 * u, border: `${u}px ${deck === 'bodegon' ? 'dashed' : 'solid'} ${frameColor}` }}
      >
        {deck === 'fileteado' && (
          <span
            className="absolute opacity-80"
            style={{ inset: 1.5 * u, border: `${Math.max(1, u / 2)}px solid ${p.suit[suit]}` }}
          />
        )}
      </span>
      {deck === 'classic' &&
        framePauses(suit, u).map((g, i) => (
          <span
            key={i}
            className="absolute"
            style={{ left: g.x, top: g.y, width: 2 * u, height: u, background: p.paper }}
          />
        ))}
      {/* Los números van por CSS, no como texto: el nombre accesible es `label` (axe, label-content-name-mismatch). */}
      <span
        data-text={rank}
        className="absolute leading-none font-bold before:content-[attr(data-text)]"
        style={{ ...numStyle, left: 4 * u, top: 4 * u }}
      />
      <span
        data-text={rank}
        className="absolute rotate-180 leading-none font-bold before:content-[attr(data-text)]"
        style={{ ...numStyle, right: 4 * u, bottom: 4 * u }}
      />
      {cardSprites(deck, suit, rank, u).map((s, i) => (
        <span key={i} className="absolute" style={{ left: s.x, top: s.y, width: s.w, height: s.h }}>
          <span
            className="absolute top-0 left-0"
            style={{ width: s.unit, height: s.unit, boxShadow: s.shadow }}
          />
        </span>
      ))}
      {showValue && rank >= 10 && (
        <span
          data-text={`=${rank - 2}`}
          className="absolute leading-tight text-white before:content-[attr(data-text)]"
          style={{
            left: 3 * u,
            bottom: 3 * u,
            padding: `0 ${1.2 * u}px`,
            fontSize: Math.max(12, 4.2 * u),
            background: p.num[suit],
          }}
        />
      )}
    </>
  );

  const box = `relative inline-block flex-none p-0 font-pixel transition-transform duration-150 ${mark === 'selected' ? '-translate-y-3' : ''} ${
    dot
      ? "after:absolute after:-top-3.5 after:left-1/2 after:size-2.5 after:-translate-x-1/2 after:bg-gold after:shadow-[0_0_0_2px_var(--color-ink)] after:content-['']"
      : ''
  }`;
  const size: CSSProperties = { width: w + 2 * u, height: h + 3 * u };
  const inner = (
    <span className={`absolute ${markRing[mark]}`} style={faceStyle} aria-hidden="true">
      {face}
    </span>
  );

  if (onClick) {
    // La descripción va al lado del botón, no adentro: el nombre y el texto del naipe no cambian.
    return (
      <>
        <button
          type="button"
          data-sfx="card"
          data-sfx-press="off"
          className={`${box} min-h-11 min-w-11 cursor-pointer border-0 bg-transparent focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-default transition-[translate] duration-80 ease-[steps(2)] ${mark === 'selected' ? '' : 'motion-ok:enabled:hover:-translate-y-2 motion-ok:enabled:active:-translate-y-1'}`}
          style={size}
          onClick={onClick}
          disabled={disabled}
          aria-pressed={mark === 'selected'}
          aria-label={label}
          aria-describedby={description ? descId : undefined}
        >
          {inner}
        </button>
        {description && (
          <span id={descId} className="sr-only">
            {description}
          </span>
        )}
      </>
    );
  }
  return (
    <span className={box} style={size} role="img" aria-label={label}>
      {inner}
    </span>
  );
}

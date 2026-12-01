import type { Locale } from '@escoba15/i18n/locales';
import type { DeckStyle } from '@escoba15/ui/card';
import { scenarios, type ScenarioName } from './seam';

export type Layout = 'side' | 'stack';

interface Props {
  locale: Locale;
  deck: DeckStyle;
  layout: Layout;
  onLocale: (l: Locale) => void;
  onDeck: (d: DeckStyle) => void;
  onLayout: (l: Layout) => void;
  onScenario: (s: ScenarioName) => void;
  onStart: () => void;
}

const select = 'min-h-11 w-full border-0 bg-well px-2 font-pixel text-base text-ink pixel-well';

/** El menú de desarrollo: cada estado del inventario a un clic. Solo existe con `pnpm dev`. */
export function DevMenu({ locale, deck, layout, onLocale, onDeck, onLayout, onScenario, onStart }: Props) {
  return (
    <details className="pixel-island fixed right-3 bottom-3 z-50 w-60 bg-island p-3 text-ink">
      <summary className="cursor-pointer font-label text-xs">Menú de diseño</summary>
      <div className="mt-3 grid gap-2.5 text-sm">
        <button type="button" className={select} onClick={onStart}>
          Inicio
        </button>
        <label className="grid gap-1">
          Estado de la mesa
          <select className={select} defaultValue="" onChange={(e) => onScenario(e.target.value as ScenarioName)}>
            <option value="" disabled>
              Elegí uno
            </option>
            {Object.keys(scenarios).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          Disposición
          <select className={select} value={layout} onChange={(e) => onLayout(e.target.value as Layout)}>
            <option value="side">A · marcador al costado</option>
            <option value="stack">B · todo en columna</option>
          </select>
        </label>
        <label className="grid gap-1">
          Baraja
          <select className={select} value={deck} onChange={(e) => onDeck(e.target.value as DeckStyle)}>
            <option value="classic">Clásica</option>
            <option value="fileteado">Fileteado</option>
            <option value="bodegon">Bodegón</option>
          </select>
        </label>
        <label className="grid gap-1">
          Idioma
          <select className={select} value={locale} onChange={(e) => onLocale(e.target.value as Locale)}>
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>
    </details>
  );
}

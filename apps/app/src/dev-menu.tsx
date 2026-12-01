import type { DeckStyle } from '@escoba15/ui/card';
import { useProgress } from './lib/progress';
import { scenarios, type ScenarioName } from './seam';

const select = 'min-h-11 w-full border-0 bg-well px-2 font-pixel text-base text-ink pixel-well';

/** El menú de desarrollo: cada estado de la mesa a un clic. Solo existe con `pnpm dev`. */
export function DevMenu({ onScenario, onStart }: { onScenario: (s: ScenarioName) => void; onStart: () => void }) {
  const { progress, update } = useProgress();
  const set = (patch: Partial<{ deck: DeckStyle; locale: 'es' | 'en' }>) =>
    update((p) => ({ ...p, deck: patch.deck ?? p.deck, settings: { ...p.settings, locale: patch.locale ?? p.settings.locale } }));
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
          Baraja
          <select className={select} value={progress.deck} onChange={(e) => set({ deck: e.target.value as DeckStyle })}>
            <option value="classic">Clásica</option>
            <option value="fileteado">Fileteado</option>
            <option value="bodegon">Bodegón</option>
          </select>
        </label>
        <label className="grid gap-1">
          Idioma
          <select className={select} value={progress.settings.locale} onChange={(e) => set({ locale: e.target.value as 'es' | 'en' })}>
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>
    </details>
  );
}

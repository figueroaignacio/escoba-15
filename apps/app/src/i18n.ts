import en from '@escoba15/i18n/messages/en';
import es from '@escoba15/i18n/messages/es';
import type { Locale } from '@escoba15/i18n/locales';
import type { Rank, Suit } from '@escoba15/ui/card';

const messages: Record<Locale, Record<string, string>> = { en, es };
export type Translate = (key: string, vars?: Record<string, string | number>) => string;

/** Las claves de cada texto (ARCH-03); una clave que falta se ve tal cual, para encontrarla. */
export function translator(locale: Locale): Translate {
  return (key, vars = {}) =>
    (messages[locale][key] ?? key).replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

/** "Rey de bastos, vale 10": lo que lee un lector de pantalla para cada naipe. */
export function cardLabel(t: Translate, suit: Suit, rank: Rank, value: number): string {
  const name = rank >= 10 ? t(`rank.${rank}`) : String(rank);
  return t('card.label', { rank: name, suit: t(`suit.${suit}`), value });
}

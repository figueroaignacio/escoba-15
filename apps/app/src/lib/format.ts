// Los números como en el canvas: 2.340, con punto de miles siempre, también con cuatro cifras.
export const formatNumber = (n: number, locale: string) => n.toLocaleString(locale === 'es' ? 'es-AR' : 'en-US', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);

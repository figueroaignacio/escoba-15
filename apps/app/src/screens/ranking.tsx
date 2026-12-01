// El ranking: el desafío de hoy y las corridas de esta semana (ranking F1).
// @spec FR-RNK-03 FR-RNK-04
import { Island } from '@escoba15/ui/island';
import { PillLink } from '@escoba15/ui/pill';
import { useEffect, useState } from 'react';
import { Screen } from '../components/parts';
import type { Translate } from '../i18n';
import { getBoard, type Account, type BoardRow } from '../lib/account';
import { baDate } from '../lib/time';

/** El lunes de esta semana en Buenos Aires. */
function monday(): string {
  const d = new Date(`${baDate()}T12:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - dow * 86_400_000).toISOString().slice(0, 10);
}

export function Ranking({ t, account }: { t: Translate; account: Account }) {
  const [tab, setTab] = useState<'daily' | 'weekly'>('daily');
  const board = tab === 'daily' ? `daily:${baDate()}` : `weekly:${monday()}`;
  const [data, setData] = useState<{ board: string; rows: BoardRow[] | null } | null>(null);
  const rows = data?.board === board ? data.rows : 'loading';
  useEffect(() => {
    void getBoard(board).then((r) => setData({ board, rows: r }));
  }, [board, account.profile?.nickname]);
  return (
    <Screen t={t} title={t('ranking.title')}>
      <div className="flex gap-3" role="tablist" aria-label={t('ranking.title')}>
        {(['daily', 'weekly'] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-11 cursor-pointer border-0 px-4 font-label text-sm ${tab === k ? 'bg-island text-ink' : 'bg-transparent text-on-felt'}`}>
            {t(`ranking.${k}`)}
          </button>
        ))}
      </div>
      <Island className="p-5" role="tabpanel">
        {rows === 'loading' ? (
          <p className="m-0 text-base">{t('status.loading')}</p>
        ) : rows === null ? (
          <p className="m-0 text-base">{t('ranking.offline')}</p>
        ) : rows.length === 0 ? (
          <p className="m-0 text-base">{t('ranking.empty')}</p>
        ) : (
          <table className="w-full border-collapse text-base">
            <thead>
              <tr className="text-left font-label text-xs text-muted">
                <th className="pb-2 font-normal">{t('ranking.rank')}</th>
                <th className="pb-2 font-normal">{t('ranking.nickname')}</th>
                <th className="pb-2 text-right font-normal">{t('ranking.score')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.rank}-${r.nickname}`} className={`border-t-4 border-well ${r.mine ? 'bg-gold font-bold' : ''}`} aria-current={r.mine ? 'true' : undefined}>
                  <td className="px-1 py-2">{r.rank}</td>
                  <td className="py-2">{r.nickname ?? t('ranking.anonymous')}{r.mine && <span className="sr-only">{t('ranking.you', { n: r.rank })}</span>}</td>
                  <td className="px-1 py-2 text-right">{r.score.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Island>
      {!account.profile && (
        <Island className="flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="m-0 text-base">{t('ranking.guest')}</p>
          <PillLink href="#/entrar" tone="gold">{t('home.signIn')}</PillLink>
        </Island>
      )}
    </Screen>
  );
}

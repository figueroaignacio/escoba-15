// Dos personas: en este dispositivo, pasándose el celular, u online con link, código o emparejamiento.
// @spec FR-VRS-01 FR-VRS-02 FR-VRS-03 FR-VRS-04 FR-VRS-05 FR-VRS-06 FR-VRS-07 FR-VRS-08
import { cardId, fullDeck, type Card as CardData, type CardId } from '@escoba15/game/deck';
import { matchApply, matchPick, matchStart, type MatchMode, type MatchState } from '@escoba15/game/match';
import type { CharmSlug } from '@escoba15/game/score';
import type { GameState, Move, Side } from '@escoba15/game/state';
import { Island, Well } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Board } from '../components/board';
import { Confirm } from '../components/confirm';
import { EndPanel, Scoreboard, Screen, Stat, PillLink } from '../components/parts';
import { useNavigate } from 'react-router';
import type { Translate } from '../i18n';
import { supabase, type Account } from '../lib/account';
import { audio } from '../lib/audio';
import { useProgress } from '../lib/progress';
import { newSeed } from '../seam';

const input = 'h-12 w-full border-0 bg-well px-3.5 font-pixel text-[17px] text-ink pixel-well';

function ModePick({ t, mode, setMode }: { t: Translate; mode: MatchMode; setMode: (m: MatchMode) => void }) {
  return (
    <Well className="grid grid-cols-2 gap-1.5 p-1.5" role="radiogroup" aria-label={t('versus.mode')}>
      {(['classic', 'charms'] as const).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`min-h-11 cursor-pointer border-0 font-pixel text-base ${mode === m ? 'bg-ink text-island' : 'bg-transparent text-ink'}`}>
          {t(`versus.${m}`)}
        </button>
      ))}
    </Well>
  );
}

/** El menú: este dispositivo, armar, buscar o entrar con código. */
export function VersusMenu({ t, account }: { t: Translate; account: Account }) {
  const go = useNavigate();
  const [mode, setMode] = useState<MatchMode>('classic');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [queued, setQueued] = useState(false);
  const online = !!account.profile;

  // Buscando rival: pregunta cada 2 s hasta que el servidor arme la partida (FR-VRS-04).
  useEffect(() => {
    if (!queued) return;
    const tick = async () => {
      const { data } = await supabase.functions.invoke('match', { body: { action: 'find', mode } });
      if (data?.id) go(`/match/${data.id}`);
    };
    const timer = window.setInterval(tick, 2000);
    return () => window.clearInterval(timer);
  }, [queued, mode, go]);

  const call = async (body: Record<string, unknown>, label: string) => {
    setBusy(label);
    setError(null);
    const { data, error: err } = await supabase.functions.invoke('match', { body });
    setBusy(null);
    if (err) {
      const msg = await (err as { context?: Response }).context?.json?.().catch(() => null);
      setError(msg?.error ?? 'OFFLINE');
      return null;
    }
    return data;
  };

  return (
    <Screen t={t} title={t('versus.title')} wide>
      <div className="grid gap-7 lg:grid-cols-2">
        <Island className="flex flex-col gap-4 p-6">
          <h2 className="m-0 text-2xl font-bold">{t('versus.here')}</h2>
          <p className="m-0 text-base text-muted">{t('versus.hereLead')}</p>
          <PillLink to="/versus/local" tone="gold">{t('versus.hereStart')}</PillLink>
        </Island>
        <Island className="flex flex-col gap-4 p-6">
          <h2 className="m-0 text-2xl font-bold">{t('versus.online')}</h2>
          {!online ? (
            <>
              <p className="m-0 text-base text-muted">{t('versus.needAccount')}</p>
              <PillLink to="/sign-in">{t('home.signIn')}</PillLink>
            </>
          ) : queued ? (
            <div className="flex flex-col gap-3" role="status">
              <p className="m-0 text-lg font-bold">{t('versus.waiting')}</p>
              <Pill tone="quiet" onClick={() => { setQueued(false); void supabase.functions.invoke('match', { body: { action: 'unqueue' } }); }}>{t('action.cancel')}</Pill>
            </div>
          ) : (
            <>
              <ModePick t={t} mode={mode} setMode={setMode} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Pill disabled={!!busy} onClick={async () => { const d = await call({ action: 'create', mode }, 'create'); if (d?.id) { sessionStorage.setItem(`escoba15:code:${d.id}`, d.code); go(`/match/${d.id}`); } }}>{t('versus.create')}</Pill>
                <Pill tone="chips" disabled={!!busy} onClick={async () => { const d = await call({ action: 'find', mode }, 'find'); if (d?.id) go(`/match/${d.id}`); else if (d?.queued) setQueued(true); }}>{t('versus.find')}</Pill>
              </div>
              <form className="flex flex-col gap-2 border-t-4 border-well pt-4" onSubmit={async (e) => { e.preventDefault(); const d = await call({ action: 'join', code: code.toUpperCase() }, 'join'); if (d?.id) go(`/match/${d.id}`); }}>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs text-muted">{t('versus.joinCode')}</span>
                  <input className={`${input} uppercase`} value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} minLength={6} required autoComplete="off" />
                </label>
                <Pill type="submit" tone="quiet" disabled={!!busy}>{t('versus.join')}</Pill>
              </form>
            </>
          )}
          {error && <p role="alert" className="m-0 font-bold text-[#a12a22]">{t(`error.${error}`)}</p>}
        </Island>
      </div>
    </Screen>
  );
}

/** Un link de invitación abierto: se une solo (FR-VRS-03). */
export function JoinByCode({ t, code, account }: { t: Translate; code: string; account: Account }) {
  const go = useNavigate();
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!account.ready) return;
    if (!account.profile) return;
    void supabase.functions.invoke('match', { body: { action: 'join', code } }).then(async ({ data, error: err }) => {
      if (data?.id) go(`/match/${data.id}`);
      else setError((await (err as { context?: Response })?.context?.json?.().catch(() => null))?.error ?? 'OFFLINE');
    });
  }, [account.ready, account.profile, code, go]);
  return (
    <Screen t={t} title={t('versus.joining', { code })}>
      <Island className="flex flex-col gap-3 p-6">
        {!account.profile && account.ready ? (
          <>
            <p className="m-0 text-base">{t('versus.needAccount')}</p>
            <PillLink to="/sign-in">{t('home.signIn')}</PillLink>
          </>
        ) : error ? (
          <p role="alert" className="m-0 font-bold text-[#a12a22]">{t(`error.${error}`)}</p>
        ) : (
          <p className="m-0" role="status">{t('status.loading')}</p>
        )}
      </Island>
    </Screen>
  );
}

/** Las seis cábalas para elegir dos cada uno (FR-VRS-07). */
function Draft({ t, pool, mine, theirs, onPick, who }: { t: Translate; pool: CharmSlug[]; mine: CharmSlug[]; theirs: CharmSlug[]; onPick: (c: CharmSlug) => void; who: string }) {
  return (
    <Screen t={t} title={t('versus.draft')} back={null}>
      <p className="m-0 -mt-3 text-lg text-on-felt">{t('versus.draftLead', { name: who, n: 2 - mine.length })}</p>
      <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-3">
        {pool.map((c) => (
          <li key={c}>
            <Island className="flex h-full flex-col gap-2 p-4">
              <h2 className="m-0 text-xl font-bold">{t(`charm.${c}.name`)}</h2>
              <p className="m-0 flex-1 text-sm text-[#3d3a30]">{t(`charm.${c}.effect`)}</p>
              <Pill disabled={mine.length >= 2} onClick={() => onPick(c)}>{t('versus.pick')}</Pill>
            </Island>
          </li>
        ))}
      </ul>
      <p className="m-0 text-base text-on-felt-muted">{t('versus.picks', { mine: mine.map((c) => t(`charm.${c}.name`)).join(', ') || '—', theirs: theirs.map((c) => t(`charm.${c}.name`)).join(', ') || '—' })}</p>
    </Screen>
  );
}

function MatchEnd({ t, names, points, winner, onAgain, game }: { t: Translate; names: [string, string]; points: [number, number]; winner: 'me' | 'other' | 'draw' | null; onAgain?: () => void; game: GameState | null }) {
  const title = winner === 'draw' ? t('versus.draw') : t('versus.won', { name: winner === 'me' ? names[0] : names[1] });
  const body = (
    <>
      <p className="m-0 text-lg">{t('versus.score', { a: points[0], b: points[1] })}</p>
      {onAgain && <Pill tone="gold" onClick={onAgain}>{t('versus.rematch')}</Pill>}
      <PillLink to="/versus" tone="quiet">{t('result.home')}</PillLink>
    </>
  );
  return game ? (
    <EndPanel t={t} game={game} youLabel={names[0]} otherLabel={names[1]} title={title}>{body}</EndPanel>
  ) : (
    <Island className="flex w-full max-w-md flex-col gap-3 p-5"><h2 className="m-0 text-2xl font-bold">{title}</h2>{body}</Island>
  );
}

/** En este dispositivo: el motor en el navegador, y las manos tapadas entre turnos (FR-VRS-01). */
export function VersusLocal({ t }: { t: Translate }) {
  const go = useNavigate();
  const { progress } = useProgress();
  const [names, setNames] = useState<[string, string]>(['Ana', 'Beto']);
  const [mode, setMode] = useState<MatchMode>('classic');
  const [m, setM] = useState<MatchState | null>(null);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const sideName = (s: Side) => (s === 'player' ? names[0] : names[1]);

  if (!m) {
    return (
      <Screen t={t} title={t('versus.here')}>
        <Island className="flex flex-col gap-4 p-6">
          <ModePick t={t} mode={mode} setMode={setMode} />
          {[0, 1].map((i) => (
            <label key={i} className="flex flex-col gap-1.5">
              <span className="font-label text-xs text-muted">{t('versus.playerN', { n: i + 1 })}</span>
              <input className={input} value={names[i]} maxLength={16} onChange={(e) => setNames((n) => (i === 0 ? [e.target.value, n[1]] : [n[0], e.target.value]))} />
            </label>
          ))}
          <Pill tone="gold" onClick={() => { const r = matchStart(newSeed(), mode); if (r.ok) { setM(r.state); setReady(false); audio.play('deal'); } }}>{t('versus.start')}</Pill>
        </Island>
      </Screen>
    );
  }

  if (m.status === 'drafting') {
    const side: Side = m.picks.player.length <= m.picks.rival.length ? 'player' : 'rival';
    return <Draft t={t} pool={m.pool} mine={m.picks[side]} theirs={m.picks[side === 'player' ? 'rival' : 'player']} who={sideName(side)} onPick={(c) => { const r = matchPick(m, side, c); if (r.ok) setM(r.state); }} />;
  }

  const turn: Side = m.game?.turn ?? 'player';
  const other: Side = turn === 'player' ? 'rival' : 'player';
  const finished = m.status === 'finished';
  const onMove = (mv: Move) => {
    const r = matchApply(m, mv);
    if (!r.ok) return;
    audio.play(mv.type === 'capture' ? (r.state.last?.escoba ? 'escoba' : 'capture') : 'drop');
    setM(r.state);
    setReady(false);
  };

  return (
    <>
      <Board
        t={t}
        deck={progress.deck}
        game={m.game}
        me={turn}
        other={sideName(other)}
        pending={null}
        locked={!ready || finished}
        hideHands={!ready && !finished}
        status={finished ? null : ready ? null : t('versus.pass', { name: sideName(turn) })}
        helps={{ dot: progress.settings.dot, bar: progress.settings.bar, preview: m.mode === 'charms' && progress.settings.preview }}
        onMove={onMove}
        inside={
          finished ? (
            <MatchEnd t={t} names={names} points={[m.points.player, m.points.rival]} winner={m.winner === 'draw' ? 'draw' : m.winner === 'player' ? 'me' : 'other'} game={null} onAgain={() => { const r = matchStart(newSeed(), m.mode); if (r.ok) setM(r.state); }} />
          ) : !ready ? (
            <Island className="flex flex-col items-center gap-3 p-6 text-center">
              <p className="m-0 text-2xl font-bold">{t('versus.pass', { name: sideName(turn) })}</p>
              <Pill tone="gold" onClick={() => setReady(true)}>{t('versus.ready')}</Pill>
            </Island>
          ) : null
        }
        aside={
          <Scoreboard t={t} game={m.game} me={turn} title={t('versus.turnOf')} name={sideName(turn)} sub={t('versus.gameN', { n: m.number })}>
            <div className="grid grid-cols-2 gap-2">
              <Stat label={names[0]} value={m.points.player} />
              <Stat label={names[1]} value={m.points.rival} />
            </div>
          </Scoreboard>
        }
      />
      {!finished && (
        <div className="mx-auto flex max-w-6xl justify-end px-4 pb-6 md:px-7">
          <Pill tone="quiet" onClick={() => setLeaving(true)}>{t('versus.leave')}</Pill>
          {leaving && <Confirm t={t} title={t('versus.leaveTitle')} body={t('versus.leaveBodyLocal')} confirm={t('versus.leave')} onConfirm={() => go('/versus')} onCancel={() => setLeaving(false)} />}
        </div>
      )}
    </>
  );
}

interface OnlineView {
  id: string;
  mode: MatchMode;
  status: 'waiting_for_opponent' | 'playing' | 'finished' | 'abandoned';
  version: number;
  side: Side;
  winner: 'me' | 'other' | 'draw' | null;
  names: { me: string; other: string | null };
  points: { me: number; other: number };
  number: number;
  drafting: boolean;
  pool: CharmSlug[];
  picks: { me: CharmSlug[]; other: CharmSlug[] };
  game: (Omit<GameState, 'hands' | 'stock' | 'moves' | 'rules_version' | 'seed' | 'sides' | 'rng'> & { hand: CardData[]; otherHand: number; stock: number; moves: number; side: Side }) | null;
  last: { by: 'me' | 'other'; type: 'capture' | 'drop'; hand_card: CardId; table_cards: CardId[] } | null;
}

const placeholder: CardData = { suit: 'gold', rank: 1 };

/** Arma un juego con la vista de un lado: la mano del otro son dorsos (SEC-03). */
function maskedGame(v: OnlineView): GameState | null {
  const g = v.game;
  if (!g) return null;
  const me = v.side;
  const other: Side = me === 'player' ? 'rival' : 'player';
  return {
    rules_version: 1, seed: v.id, sides: { opener: 'player', dealer: 'rival' }, rng: { c: 0, s0: 0, s1: 0, s2: 0 },
    stock: Array.from({ length: g.stock }, () => placeholder),
    table: g.table,
    hands: { [me]: g.hand, [other]: Array.from({ length: g.otherHand }, () => placeholder) } as Record<Side, CardData[]>,
    captured: g.captured,
    escobas: g.escobas,
    turn: g.turn,
    last_capturer: g.last_capturer,
    status: g.status,
    moves: Array.from({ length: g.moves }, () => ({ type: 'drop', side: 'player', hand_card: 'gold-1' }) as Move),
  };
}

/** La partida online: Realtime avisa y cada lado pide su vista (ADR-08). */
export function MatchOnline({ t, id, account }: { t: Translate; id: string; account: Account }) {
  const go = useNavigate();
  const { progress } = useProgress();
  const [v, setV] = useState<OnlineView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code] = useState<string | null>(() => sessionStorage.getItem(`escoba15:code:${id}`));
  const [leaving, setLeaving] = useState(false);
  const version = useRef(-1);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const call = useCallback(async (body: Record<string, unknown>) => {
    const { data, error: err } = await supabase.functions.invoke('match', { body: { id, ...body } });
    if (err) {
      const msg = await (err as { context?: Response }).context?.json?.().catch(() => null);
      setError(msg?.error ?? 'OFFLINE');
      return null;
    }
    setError(null);
    return data as OnlineView;
  }, [id]);

  const refresh = useCallback(async () => {
    const d = await call({ action: 'view' });
    if (d && d.version >= version.current) {
      if (d.last?.by === 'other' && d.version > version.current && version.current >= 0) audio.play('rival');
      version.current = d.version;
      setV(d);
    }
  }, [call]);

  useEffect(() => {
    if (!account.profile) return;
    const first = window.setTimeout(() => void refresh(), 0);
    const channel = supabase
      .channel(`match:${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'matches', filter: `id=eq.${id}` }, () => void refresh())
      // El aviso directo del otro jugador: "jugué", sin cartas (SEC-03). Es más rápido que esperar el cambio en la base.
      .on('broadcast', { event: 'moved' }, () => void refresh())
      .subscribe();
    channelRef.current = channel;
    // El latido: cada 10 s; el servidor abandona la partida si el otro no late hace 60 s (FR-VRS-08).
    const beat = window.setInterval(() => void refresh(), 10_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(beat);
      void supabase.removeChannel(channel);
    };
  }, [id, account.profile, refresh]);

  if (!account.profile) return <JoinByCode t={t} code="" account={account} />;
  if (!v) return <Screen t={t} title={t('versus.online')}><p role="status">{error ? t(`error.${error}`) : t('status.loading')}</p></Screen>;

  if (v.status === 'waiting_for_opponent') {
    const link = `${window.location.origin}/join/${code ?? ''}`;
    return (
      <Screen t={t} title={t('versus.waiting')} back="/versus">
        <Island className="flex flex-col gap-4 p-6">
          {code ? (
            <>
              <p className="m-0 font-label text-xs text-muted">{t('versus.yourCode')}</p>
              <p className="m-0 text-5xl font-bold tracking-[0.3em]" aria-label={code.split('').join(' ')}>{code}</p>
              <p className="m-0 text-base text-muted">{t('versus.expires')}</p>
              <Pill tone="quiet" onClick={() => void (navigator.share ? navigator.share({ url: link, text: t('versus.shareText') }) : navigator.clipboard.writeText(link))}>{t('versus.shareLink')}</Pill>
            </>
          ) : (
            <p className="m-0 text-base">{t('versus.waitingLead')}</p>
          )}
          <Pill tone="mult" onClick={async () => { await call({ action: 'cancel' }); go('/versus'); }}>{t('action.cancel')}</Pill>
        </Island>
      </Screen>
    );
  }

  if (v.drafting) return <Draft t={t} pool={v.pool} mine={v.picks.me} theirs={v.picks.other} who={v.names.me} onPick={async (c) => { const d = await call({ action: 'pick', charm: c }); if (d) { setV(d); void channelRef.current?.send({ type: 'broadcast', event: 'moved', payload: { version: d.version } }); } }} />;

  const game = maskedGame(v);
  const over = v.status === 'finished' || v.status === 'abandoned';
  const myTurn = !!v.game && v.game.turn === v.side && v.status === 'playing';
  const lastOther = v.last?.by === 'other' ? v.last : null;
  const otherName = v.names.other ?? '…';
  const onMove = async (m: Move) => {
    audio.play(m.type === 'capture' ? 'capture' : 'drop');
    const d = await call({ action: 'move', move: m });
    if (d) {
      version.current = d.version;
      setV(d);
      void channelRef.current?.send({ type: 'broadcast', event: 'moved', payload: { version: d.version } });
    }
  };

  return (
    <>
      <Board
        t={t}
        deck={progress.deck}
        game={game}
        me={v.side}
        other={otherName}
        pending={null}
        locked={!myTurn}
        status={over ? null : !myTurn ? t('versus.theirTurn', { name: otherName }) : null}
        helps={{ dot: progress.settings.dot, bar: progress.settings.bar, preview: false }}
        onMove={onMove}
        above={lastOther ? <p className="m-0 bg-island px-4 py-2 text-center text-base text-ink pixel-island" aria-live="polite">{t(lastOther.type === 'capture' ? 'versus.lastCapture' : 'versus.lastDrop', { name: otherName, card: cardText(t, lastOther.hand_card), n: lastOther.table_cards.length })}</p> : undefined}
        inside={over ? <MatchEnd t={t} names={[v.names.me ?? '', otherName]} points={[v.points.me, v.points.other]} winner={v.winner} game={null} /> : null}
        aside={
          <Scoreboard t={t} game={game} me={v.side} title={t('versus.against')} name={otherName} sub={t('versus.gameN', { n: v.number })}>
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t('game.you')} value={v.points.me} />
              <Stat label={otherName} value={v.points.other} />
            </div>
          </Scoreboard>
        }
      />
      {!over && (
        <div className="mx-auto flex max-w-6xl justify-end px-4 pb-6 md:px-7">
          <Pill tone="quiet" onClick={() => setLeaving(true)}>{t('versus.leave')}</Pill>
          {leaving && <Confirm t={t} title={t('versus.leaveTitle')} body={t('versus.leaveBody')} confirm={t('versus.leave')} onConfirm={async () => { await call({ action: 'leave' }); setLeaving(false); void refresh(); }} onCancel={() => setLeaving(false)} />}
        </div>
      )}
      {error && <p role="alert" className="mx-auto max-w-6xl px-4 font-bold text-[#ffb4a8]">{t(`error.${error}`)}</p>}
    </>
  );
}

function cardText(t: Translate, id: CardId): string {
  const c = fullDeck().find((x) => cardId(x) === id)!;
  const rank = c.rank >= 10 ? t(`rank.${c.rank}`) : String(c.rank);
  return t('card.short', { rank, suit: t(`suit.${c.suit}`) });
}

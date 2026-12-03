// Entrar con un link por mail, y la primera vez, nombre y apodo (account F1, F2).
// @spec FR-ACC-01 FR-ACC-02
import logo from '@escoba15/brand/logo/primary.svg';
import { Card } from '@escoba15/ui/card';
import { Island } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { PillLink } from '../components/parts';
import type { Translate } from '../i18n';
import { NICKNAME, saveProfile, sendLink, type Account } from '../lib/account';

const input = 'h-12 w-full border-0 bg-well px-3.5 font-pixel text-[17px] text-ink pixel-well placeholder:text-muted';

/** Nombre y apodo: al crear la cuenta y al editarla (FR-ACC-02, FR-ACC-04). */
export function ProfileForm({ t, initial, submitLabel, onSubmit }: { t: Translate; initial?: { name: string; nickname: string }; submitLabel: string; onSubmit: (name: string, nickname: string) => Promise<string> }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [nickname, setNickname] = useState(initial?.nickname ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!NICKNAME.test(nickname)) return setError('INVALID_NICKNAME');
        setBusy(true);
        const r = await onSubmit(name, nickname);
        setBusy(false);
        setError(r === 'ok' ? null : r);
      }}
    >
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-xs text-muted">{t('account.name')}</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} autoComplete="given-name" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-xs text-muted">{t('account.nickname')}</span>
        <input className={input} value={nickname} onChange={(e) => setNickname(e.target.value)} required maxLength={16} autoComplete="nickname" aria-describedby="nick-hint" aria-invalid={!!error} />
        <span id="nick-hint" className="text-[13px] text-muted">{t('account.nicknameHint')}</span>
      </label>
      {error && <p role="alert" className="m-0 font-bold text-[#a12a22]">{t(`error.${error}`)}</p>}
      <Pill type="submit" disabled={busy}>{submitLabel}</Pill>
    </form>
  );
}

export function Login({ t, account }: { t: Translate; account: Account }) {
  const go = useNavigate();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sent' | string>('idle');
  const [expired] = useState(() => {
    const on = sessionStorage.getItem('escoba15:linkExpired') === '1';
    sessionStorage.removeItem('escoba15:linkExpired');
    return on;
  });

  const firstTime = account.session && !account.profile;
  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-5 py-10 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-16 md:px-20">
      <div className="flex flex-col gap-7">
        <div className="relative hidden h-56 w-[420px] md:block" aria-hidden="true">
          <span className="absolute top-6 left-0"><Card suit="cup" rank={12} unit={3} label="" /></span>
          <span className="absolute top-6 left-30"><Card suit="gold" rank={7} unit={3} label="" /></span>
          <span className="absolute top-6 left-60"><Card suit="sword" rank={11} unit={3} label="" /></span>
        </div>
        <p className="m-0">
          <img src={logo} alt="Escoba 15" width={472} height={104} className="block h-[78px] w-auto [image-rendering:pixelated] md:h-[104px]" />
        </p>
        <p className="m-0 max-w-md text-[19px] leading-snug text-on-felt-muted">{t('login.lead')}</p>
      </div>
      <Island className="flex flex-col gap-5 p-7 md:p-9">
        {firstTime ? (
          <>
            <div className="flex flex-col gap-1.5">
              <p className="m-0 font-label text-xs text-muted">{t('account.firstTime')}</p>
              <h1 className="m-0 text-3xl leading-tight font-bold">{t('account.whatName')}</h1>
            </div>
            <ProfileForm
              t={t}
              submitLabel={t('account.save')}
              onSubmit={async (name, nickname) => {
                const r = await saveProfile(account.session!.user.id, name, nickname, true);
                if (r === 'ok') {
                  await account.reloadProfile();
                  go('/');
                }
                return r;
              }}
            />
          </>
        ) : account.profile ? (
          <>
            <h1 className="m-0 text-3xl font-bold">{t('login.already', { nickname: account.profile.nickname })}</h1>
            {account.restored && <p className="m-0 bg-gold px-3 py-2 font-bold" role="status">{t('account.restored')}</p>}
            <PillLink to="/" tone="gold">{t('login.toTable')}</PillLink>
          </>
        ) : state === 'sent' ? (
          <div className="flex flex-col gap-3" role="status">
            <h1 className="m-0 text-3xl font-bold">{t('login.sentTitle')}</h1>
            <p className="m-0 text-base">{t('login.sent', { email })}</p>
            <Pill tone="quiet" onClick={() => setState('idle')}>{t('login.another')}</Pill>
          </div>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setState('busy');
              const r = await sendLink(email);
              setState(r === 'ok' ? 'sent' : r);
            }}
          >
            <div className="flex flex-col gap-1.5">
              <p className="m-0 font-label text-xs text-muted">{t('login.welcome')}</p>
              <h1 className="m-0 text-3xl leading-tight font-bold">{t('login.title')}</h1>
            </div>
            {expired && <p role="alert" className="m-0 bg-well px-3 py-2">{t('login.expired')}</p>}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs text-muted">{t('login.email')}</span>
              <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vos@barrio.com.ar" autoComplete="email" />
            </label>
            {state !== 'idle' && state !== 'busy' && <p role="alert" className="m-0 font-bold text-[#a12a22]">{t(`error.${state}`)}</p>}
            <Pill type="submit" disabled={state === 'busy'}>{t('login.send')}</Pill>
            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="h-1 flex-1 bg-well" />
              <span className="font-label text-xs text-muted">{t('login.or')}</span>
              <span className="h-1 flex-1 bg-well" />
            </div>
            <PillLink to="/" tone="quiet">{t('login.guest')}</PillLink>
          </form>
        )}
      </Island>
    </main>
  );
}

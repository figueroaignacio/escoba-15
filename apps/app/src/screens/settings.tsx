// Ajustes: ayudas, velocidad, sonido, accesibilidad, idioma y la cuenta.
// @spec FR-SET-01 FR-SET-02 FR-SET-03 FR-SET-04 FR-SET-06 FR-SET-07 FR-SET-08 FR-ACC-04 FR-ACC-05 FR-ACC-06
import { Island, Well } from '@escoba15/ui/island';
import { Pill, PillLink } from '@escoba15/ui/pill';
import { Range } from '@escoba15/ui/range';
import { Toggle } from '@escoba15/ui/toggle';
import { useState } from 'react';
import { Screen } from '../components/parts';
import type { Translate } from '../i18n';
import { deleteAccount, saveProfile, supabase, type Account } from '../lib/account';
import { useProgress, type Settings as S, type Speed } from '../lib/progress';
import { ProfileForm } from './login';

export function Settings({ t, account }: { t: Translate; account: Account }) {
  const { progress, update } = useProgress();
  const s = progress.settings;
  const set = <K extends keyof S>(k: K, v: S[K]) => update((p) => ({ ...p, settings: { ...p.settings, [k]: v } }));
  return (
    <Screen t={t} title={t('settings.title')} wide>
      <div className="grid gap-7 lg:grid-cols-2">
        <Island className="flex flex-col self-start p-6">
          <h2 className="m-0 mb-3 font-label text-xs font-normal text-muted">{t('settings.helps')}</h2>
          <Toggle label={t('settings.dot')} hint={t('settings.dotHint')} checked={s.dot} onChange={(v) => set('dot', v)} />
          <Toggle label={t('settings.bar')} hint={t('settings.barHint')} checked={s.bar} onChange={(v) => set('bar', v)} />
          <Toggle label={t('settings.preview')} hint={t('settings.previewHint')} checked={s.preview} onChange={(v) => set('preview', v)} />
          <h2 className="m-0 mt-5 mb-2.5 font-label text-xs font-normal text-muted" id="speed">{t('settings.speed')}</h2>
          <Well className="grid grid-cols-3 gap-1.5 p-1.5" role="radiogroup" aria-labelledby="speed">
            {(['slow', 'normal', 'fast'] as Speed[]).map((v) => (
              <button key={v} type="button" role="radio" aria-checked={s.speed === v} onClick={() => set('speed', v)} className={`h-11 cursor-pointer border-0 font-pixel text-base ${s.speed === v ? 'bg-ink text-island' : 'bg-transparent text-ink'}`}>
                {t(`settings.speed.${v}`)}
              </button>
            ))}
          </Well>
        </Island>
        <div className="flex flex-col gap-7">
          <Island className="flex flex-col gap-4 p-6">
            <h2 className="m-0 font-label text-xs font-normal text-muted">{t('settings.sound')}</h2>
            <Range label={t('settings.music')} value={s.music} onChange={(v) => set('music', v)} />
            <Range label={t('settings.sfx')} value={s.sfx} onChange={(v) => set('sfx', v)} />
            <Toggle label={t('settings.mute')} checked={s.muted} onChange={(v) => set('muted', v)} />
          </Island>
          <Island className="flex flex-col p-6">
            <h2 className="m-0 mb-3 font-label text-xs font-normal text-muted">{t('settings.accessibility')}</h2>
            <Toggle label={t('settings.lessMotion')} hint={t('settings.lessMotionHint')} checked={s.lessMotion} onChange={(v) => set('lessMotion', v)} />
            <Toggle label={t('settings.crt')} hint={t('settings.crtHint')} checked={s.crt} onChange={(v) => set('crt', v)} />
            <h2 className="m-0 mt-5 mb-2.5 font-label text-xs font-normal text-muted" id="lang">{t('settings.language')}</h2>
            <Well className="grid grid-cols-2 gap-1.5 p-1.5" role="radiogroup" aria-labelledby="lang">
              {(['es', 'en'] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={s.locale === v} lang={v} onClick={() => set('locale', v)} className={`h-11 cursor-pointer border-0 font-pixel text-base ${s.locale === v ? 'bg-ink text-island' : 'bg-transparent text-ink'}`}>
                  {v === 'es' ? 'Español' : 'English'}
                </button>
              ))}
            </Well>
          </Island>
          <AccountPanel t={t} account={account} />
        </div>
      </div>
    </Screen>
  );
}

function AccountPanel({ t, account }: { t: Translate; account: Account }) {
  const { progress } = useProgress();
  const [deleting, setDeleting] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const p = account.profile;
  if (!account.session || !p) {
    return (
      <Island className="flex flex-col gap-3 p-6">
        <h2 className="m-0 font-label text-xs font-normal text-muted">{t('settings.account')}</h2>
        <p className="m-0 text-base">{t('account.guestLead')}</p>
        <PillLink href="#/entrar">{t('home.signIn')}</PillLink>
      </Island>
    );
  }
  return (
    <Island className="flex flex-col gap-3 p-6">
      <h2 className="m-0 font-label text-xs font-normal text-muted">{t('settings.account')}</h2>
      {editing ? (
        <ProfileForm
          t={t}
          initial={{ name: p.name, nickname: p.nickname }}
          submitLabel={t('account.save')}
          onSubmit={async (name, nickname) => {
            const r = await saveProfile(p.id, name, nickname, false);
            if (r === 'ok') {
              await account.reloadProfile();
              setEditing(false);
            }
            return r;
          }}
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex flex-col gap-0.5">
            <span className="text-base font-bold">{p.nickname}</span>
            <span className="text-[13px] text-muted">{account.session.user.email} · {t('account.runs', { n: progress.stats.runsFinished })}</span>
          </span>
          <div className="flex gap-2.5">
            <Pill tone="quiet" onClick={() => setEditing(true)}>{t('account.edit')}</Pill>
            <Pill tone="quiet" onClick={() => void supabase.auth.signOut()}>{t('account.signOut')}</Pill>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t-4 border-well pt-3">
        <span className="flex flex-col gap-0.5">
          <span className="text-base">{t('account.delete')}</span>
          <span className="text-[13px] text-muted">{t('account.deleteHint')}</span>
        </span>
        <Pill tone="mult" onClick={() => setDeleting(true)}>{t('account.deleteShort')}</Pill>
      </div>
      {deleting && (
        <dialog open aria-labelledby="del-title" className="fixed inset-0 z-50 m-auto max-w-md bg-transparent p-0">
          <Island className="flex flex-col gap-3 p-6">
            <h2 id="del-title" className="m-0 text-2xl font-bold">{t('account.delete')}</h2>
            <label className="flex flex-col gap-1.5 text-base">
              {t('account.confirmDelete')}
              <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 border-0 bg-well px-3.5 font-pixel text-lg text-ink pixel-well" autoComplete="off" />
            </label>
            {error && <p role="alert" className="m-0 text-mult">{t(`error.${error}`)}</p>}
            <div className="flex justify-end gap-3">
              <Pill tone="quiet" onClick={() => setDeleting(false)}>{t('action.cancel')}</Pill>
              <Pill tone="mult" onClick={async () => { const r = await deleteAccount(confirm); if (r !== 'ok') setError(r); }}>{t('account.deleteShort')}</Pill>
            </div>
          </Island>
        </dialog>
      )}
    </Island>
  );
}


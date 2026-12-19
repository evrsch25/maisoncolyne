import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { PageHeader } from '../../components/admin/ui';
import { useData } from '../../context/DataContext';
import { THEME_DEFAULTS } from '../../components/ThemeProvider';

const COLORS = [
  ['ivory', 'Fond', 'Le fond de la plupart des pages.'],
  ['linen', 'Fond secondaire', 'Les blocs clairs (formulaire, cartes cadeaux, emplacements des photos).'],
  ['ink', 'Encre', 'Le texte, les boutons et les sections sombres (distinctions, pied de page).'],
  ['muted', 'Texte secondaire', 'Les textes plus discrets (dates, légendes).'],
  ['accent', 'Accent', 'La couleur de mise en avant.'],
];

const isHex = (value) => /^#[0-9a-f]{6}$/i.test(value || '');

/** Couleurs du site, avec un aperçu immédiat. */
const AppearanceAdmin = () => {
  const { config, updateConfig } = useData();
  const saved = useMemo(() => ({ ...THEME_DEFAULTS, ...(config?.theme || {}) }), [config]);
  const [theme, setTheme] = useState(saved);
  const [status, setStatus] = useState(null);
  const dirty = JSON.stringify(theme) !== JSON.stringify(saved);

  useEffect(() => setTheme(saved), [saved]);

  const save = async () => {
    if (!COLORS.every(([key]) => isHex(theme[key]))) {
      setStatus('Une couleur est mal écrite : il faut le format #RRGGBB (ex. #F7F3EA).');
      return;
    }
    setStatus('saving');
    const result = await updateConfig({ ...config, theme });
    setStatus(result?.success ? 'Couleurs enregistrées' : result?.message || "L'enregistrement a échoué.");
  };

  const changed = COLORS.some(([key]) => theme[key] !== THEME_DEFAULTS[key]);

  return (
    <>
      <PageHeader
        eyebrow="Réglages"
        title="Apparence"
        description="Les couleurs du site. L'aperçu change pendant que vous choisissez ; rien n'est en ligne tant que vous n'avez pas enregistré."
        actions={
          <>
            {changed && (
              <button type="button" onClick={() => setTheme(THEME_DEFAULTS)} className="adm-btn-ghost">
                <RotateCcw size={15} strokeWidth={1.5} /> Couleurs d'origine
              </button>
            )}
            <button type="button" onClick={save} disabled={!dirty || status === 'saving'} className="adm-btn-primary">
              {status === 'saving' ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </>
        }
      />

      {status && status !== 'saving' && (
        <p className={`mb-6 ${status === 'Couleurs enregistrées' ? 'adm-alert-success' : 'adm-alert-error'}`} role="status">
          {status}
        </p>
      )}

      <div className="grid lg:grid-cols-[1fr_minmax(0,26rem)] gap-6 items-start">
        <section className="adm-panel divide-y divide-ink/10">
          {COLORS.map(([key, label, help]) => (
            <div key={key} className="flex items-start gap-5 p-6">
              <label
                className="relative w-16 h-16 shrink-0 cursor-pointer border border-ink/15 shadow-[inset_0_0_0_3px_white]"
                style={{ background: isHex(theme[key]) ? theme[key] : THEME_DEFAULTS[key] }}
                title="Choisir une couleur"
              >
                <input
                  type="color"
                  value={isHex(theme[key]) ? theme[key] : THEME_DEFAULTS[key]}
                  onChange={(e) => setTheme((t) => ({ ...t, [key]: e.target.value.toUpperCase() }))}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  aria-label={label}
                />
              </label>
              <div className="flex-1 min-w-0">
                <p className="adm-h3">{label}</p>
                <p className="text-sm text-muted mt-0.5">{help}</p>
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <input
                    value={theme[key] || ''}
                    onChange={(e) => setTheme((t) => ({ ...t, [key]: e.target.value }))}
                    className={`adm-input !w-28 !py-1.5 font-mono text-[13px] uppercase ${isHex(theme[key]) ? '' : '!border-accent'}`}
                    aria-label={`${label}, code couleur`}
                    spellCheck={false}
                  />
                  {theme[key] !== THEME_DEFAULTS[key] && (
                    <button type="button" onClick={() => setTheme((t) => ({ ...t, [key]: THEME_DEFAULTS[key] }))} className="text-xs text-muted hover:text-ink inline-flex items-center gap-1">
                      <RotateCcw size={12} strokeWidth={1.5} /> Revenir à l'origine
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Aperçu, façon page du site */}
        <section className="lg:sticky lg:top-8 border border-ink/10 overflow-hidden" aria-label="Aperçu">
          <p className="adm-eyebrow px-4 py-2.5 bg-white border-b border-ink/10">Aperçu</p>
          <div style={{ background: theme.ivory, color: theme.ink }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${theme.ink}22` }}>
              <span className="masthead text-base">Maison Colyne</span>
              <span className="text-xs">Menu</span>
            </div>
            <div className="px-6 pt-10 pb-8">
              <p className="font-display text-4xl leading-none">Séances</p>
              <p className="mt-4 text-sm" style={{ color: theme.muted }}>
                Un texte secondaire : une date, une légende.
              </p>
              <div className="mt-6 flex items-center gap-5">
                <span className="px-5 py-2.5 text-[13px]" style={{ background: theme.ink, color: theme.ivory }}>
                  Réserver une séance
                </span>
                <span className="text-[13px] underline underline-offset-4" style={{ color: theme.accent }}>
                  Accent
                </span>
              </div>
            </div>
            <div className="px-6 py-7" style={{ background: theme.linen }}>
              <p className="font-display text-xl">Cartes cadeaux</p>
              <p className="mt-1 text-xs" style={{ color: theme.muted }}>Fond secondaire</p>
            </div>
            <div className="px-6 py-7" style={{ background: theme.ink, color: theme.ivory }}>
              <p className="font-display text-xl">Distinctions</p>
              <p className="mt-1 text-xs opacity-60">Section sombre, pied de page</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default AppearanceAdmin;

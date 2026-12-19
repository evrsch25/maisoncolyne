import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 mb-1">Apparence</h1>
        <p className="text-gray-500 text-sm">Les couleurs du site. L'aperçu se met à jour pendant que vous choisissez.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-lg shadow-md p-6 space-y-5">
          {COLORS.map(([key, label, help]) => (
            <div key={key} className="flex items-start gap-4">
              <input
                type="color"
                value={isHex(theme[key]) ? theme[key] : THEME_DEFAULTS[key]}
                onChange={(e) => setTheme((t) => ({ ...t, [key]: e.target.value }))}
                className="h-12 w-14 shrink-0 cursor-pointer border border-gray-200 rounded"
                aria-label={label}
              />
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-gray-800">{label}</span>
                  <input
                    value={theme[key] || ''}
                    onChange={(e) => setTheme((t) => ({ ...t, [key]: e.target.value }))}
                    className="input-field !py-1 !w-28 text-xs font-mono"
                  />
                  {theme[key] !== THEME_DEFAULTS[key] && (
                    <button type="button" onClick={() => setTheme((t) => ({ ...t, [key]: THEME_DEFAULTS[key] }))} className="text-xs text-gray-400 hover:text-gray-700 inline-flex items-center gap-1">
                      <RotateCcw size={12} /> d'origine
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-1">{help}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Aperçu */}
        <section className="rounded-lg shadow-md overflow-hidden" style={{ background: theme.ivory, color: theme.ink }} aria-label="Aperçu">
          <div className="px-8 py-10">
            <p className="font-display text-4xl">Maison Colyne</p>
            <p className="mt-3" style={{ color: theme.muted }}>Un texte secondaire, une date, une légende.</p>
            <span className="inline-block mt-6 px-6 py-3 text-sm" style={{ background: theme.ink, color: theme.ivory }}>Réserver une séance</span>
            <span className="inline-block mt-6 ml-4 text-sm underline" style={{ color: theme.accent }}>Lien d'accent</span>
          </div>
          <div className="px-8 py-8" style={{ background: theme.linen }}>
            <p className="font-display text-2xl">Fond secondaire</p>
          </div>
          <div className="px-8 py-8" style={{ background: theme.ink, color: theme.ivory }}>
            <p className="font-display text-2xl">Section sombre</p>
          </div>
        </section>
      </div>

      <div className="flex items-center justify-end gap-4">
        {status && status !== 'saving' && <span className="text-sm text-gray-600 mr-auto">{status}</span>}
        <button type="button" onClick={() => setTheme(THEME_DEFAULTS)} className="btn-secondary text-sm">Couleurs d'origine</button>
        <button type="button" onClick={save} disabled={!dirty || status === 'saving'} className="btn-primary text-sm inline-flex items-center gap-2 disabled:opacity-50">
          <Save size={16} /> {status === 'saving' ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
};

export default AppearanceAdmin;

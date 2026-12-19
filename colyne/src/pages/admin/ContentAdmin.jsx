import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpRight, Check, ImagePlus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/admin/ui';
import { useData } from '../../context/DataContext';
import useContent from '../../hooks/useContent';
import { uploadAPI, getThumbnailUrl } from '../../utils/api';
import { CONTENT_PAGES, getPath, setPath } from '../../content/siteContent';

/** Une ligne de formulaire : libellé à gauche sur grand écran, au-dessus sur mobile. */
const Row = ({ label, children }) => (
  <div className="grid md:grid-cols-[12rem_1fr] gap-x-8 gap-y-1.5 py-5 first:pt-0 last:pb-0">
    <div className="text-[13px] font-medium text-ink/80 md:pt-2.5">{label}</div>
    <div className="min-w-0">{children}</div>
  </div>
);

/** Champ texte ou zone de texte ; vide = la valeur par défaut, affichée en grisé. */
const TextField = ({ field, value, onChange, bare }) => {
  const Tag = field.type === 'textarea' ? 'textarea' : 'input';
  const input = (
    <>
      <Tag
        className="adm-input"
        aria-label={field.label}
        rows={field.type === 'textarea' ? field.rows || 3 : undefined}
        placeholder={field.default || ''}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
      {field.default && !value && <p className="adm-help">Vide : le texte grisé s'affiche sur le site.</p>}
    </>
  );
  if (bare) {
    return (
      <label className="block">
        <span className="adm-label">{field.label}</span>
        {input}
      </label>
    );
  }
  return <Row label={field.label}>{input}</Row>;
};

/** Photo : aperçu de ce qui s'affiche sur le site, remplacement, retour à la photo par défaut. */
const ImageField = ({ field, value, shown, onChange }) => {
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAPI.uploadSingle(file);
      if (res.success) onChange(res.data.url);
    } catch (err) {
      console.error(err);
      alert("La photo n'a pas pu être envoyée.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Row label={field.label}>
      <div className="flex items-end gap-4 sm:gap-5">
        <div className="w-28 sm:w-36 aspect-[4/5] shrink-0 bg-linen overflow-hidden flex items-center justify-center">
          {shown ? (
            <img src={getThumbnailUrl(shown)} alt="" className={`w-full h-full object-cover ${uploading ? 'opacity-40' : ''}`} />
          ) : (
            <span className="text-xs text-muted text-center px-3">Aucune photo</span>
          )}
        </div>
        <div className="space-y-3 pb-1">
          {!value && shown && <p className="adm-eyebrow">Photo par défaut</p>}
          <label className={`adm-btn-secondary cursor-pointer ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
            <ImagePlus size={16} strokeWidth={1.5} />
            {uploading ? 'Envoi…' : shown ? 'Remplacer' : 'Ajouter une photo'}
            <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          {value && (
            <button type="button" onClick={() => onChange('')} className="flex items-center gap-1.5 text-sm text-muted hover:text-ink">
              <RotateCcw size={14} strokeWidth={1.5} /> {field.media ? 'Revenir à la photo par défaut' : 'Retirer la photo'}
            </button>
          )}
        </div>
      </div>
    </Row>
  );
};

/** Liste d'éléments (questions, récompenses…) : ajout, suppression, ordre. */
const ListField = ({ field, value, onChange }) => {
  const items = Array.isArray(value) ? value : [];
  const update = (index, key, v) => onChange(items.map((item, i) => (i === index ? { ...item, [key]: v } : item)));
  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next.map((item, i) => ({ ...item, order: i })));
  };

  return (
    <Row label={field.label}>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-sm text-muted md:pt-2.5">Aucune {field.item} pour le moment.</p>}
        {items.map((item, index) => (
          <div key={item._id || index} className="border border-ink/10 bg-ivory/50 p-4 space-y-4">
            <div className="flex items-center justify-between -mt-1 -mr-2">
              <span className="adm-eyebrow">
                {field.item} {index + 1}
              </span>
              <div className="flex items-center">
                <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="adm-icon-btn w-8 h-8" aria-label="Monter" title="Monter">
                  <ArrowUp size={15} strokeWidth={1.5} />
                </button>
                <button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)} className="adm-icon-btn w-8 h-8" aria-label="Descendre" title="Descendre">
                  <ArrowDown size={15} strokeWidth={1.5} />
                </button>
                <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="adm-icon-btn w-8 h-8 hover:text-accent" aria-label="Supprimer" title="Supprimer">
                  <Trash2 size={15} strokeWidth={1.5} />
                </button>
              </div>
            </div>
            {field.fields.map((sub) => (
              <TextField key={sub.key} bare field={sub} value={item[sub.key]} onChange={(v) => update(index, sub.key, v)} />
            ))}
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...items, { ...Object.fromEntries(field.fields.map((f) => [f.key, ''])), order: items.length }])}
          className="adm-btn-secondary"
        >
          <Plus size={16} strokeWidth={1.5} /> Ajouter une {field.item}
        </button>
      </div>
    </Row>
  );
};

/**
 * Contenu du site : tous les textes et toutes les photos, page par page.
 * Les champs viennent de content/siteContent.js.
 */
const ContentAdmin = () => {
  const { config, updateConfig } = useData();
  const { image } = useContent();
  const [searchParams, setSearchParams] = useSearchParams();
  const pageId = searchParams.get('page') || CONTENT_PAGES[0].id;
  const page = CONTENT_PAGES.find((p) => p.id === pageId) || CONTENT_PAGES[0];

  const [draft, setDraft] = useState(config);
  const [status, setStatus] = useState(null); // 'saving' | 'saved' | message d'erreur
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(config), [draft, config]);

  useEffect(() => setDraft(config), [config]);

  // Prévenir avant de quitter avec des modifications non enregistrées
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const change = (path, value) => setDraft((prev) => setPath(prev, path, value));

  const save = async () => {
    setStatus('saving');
    const result = await updateConfig(draft);
    setStatus(result?.success ? 'saved' : result?.message || "L'enregistrement a échoué.");
    if (result?.success) setTimeout(() => setStatus(null), 3000);
  };

  const message =
    status === 'saved'
      ? 'Modifications enregistrées. Elles sont en ligne.'
      : status && status !== 'saving'
        ? status
        : dirty
          ? 'Modifications non enregistrées'
          : 'Tout est enregistré';

  return (
    <>
      <PageHeader
        eyebrow="Le site"
        title="Contenu du site"
        description="Les textes et les photos de chaque page. Un champ laissé vide affiche le texte grisé, celui d'origine."
        actions={
          page.url && (
            <a href={page.url} target="_blank" rel="noopener noreferrer" className="adm-btn-secondary">
              Voir la page <ArrowUpRight size={16} strokeWidth={1.5} />
            </a>
          )
        }
      >
        <nav className="mt-8 -mb-8 flex gap-7 overflow-x-auto" aria-label="Pages du site">
          {CONTENT_PAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSearchParams({ page: p.id })}
              className={p.id === page.id ? 'adm-tab-active' : 'adm-tab'}
              aria-current={p.id === page.id ? 'page' : undefined}
            >
              {p.label}
            </button>
          ))}
        </nav>
      </PageHeader>

      <div className="space-y-6">
        {page.sections.map((section) => (
          <section key={section.title} className="adm-panel">
            <div className="px-6 pt-6 pb-5 border-b border-ink/10">
              <h2 className="adm-h2">{section.title}</h2>
              {section.help && <p className="mt-1.5 text-sm text-muted max-w-2xl">{section.help}</p>}
            </div>
            <div className="px-6 py-6 divide-y divide-ink/[0.07]">
              {section.fields.map((field) => {
                const value = getPath(draft, field.path);
                const onChange = (v) => change(field.path, v);
                if (field.type === 'image') {
                  // Aperçu : la photo saisie, sinon celle que le site affiche par défaut
                  return <ImageField key={field.path} field={field} value={value} shown={value || (field.media ? image(field.path) : '')} onChange={onChange} />;
                }
                if (field.type === 'list') return <ListField key={field.path} field={field} value={value} onChange={onChange} />;
                return <TextField key={field.path} field={field} value={value} onChange={onChange} />;
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Barre d'enregistrement, toujours visible */}
      <div
        className={`fixed bottom-0 inset-x-0 lg:left-64 z-30 border-t transition-colors ${
          dirty ? 'bg-ink text-ivory border-ink' : 'bg-white/95 backdrop-blur border-ink/10'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-3 flex items-center gap-3">
          <p className={`text-sm mr-auto flex items-center gap-2 ${dirty ? '' : 'text-muted'}`} role="status">
            {status === 'saved' && <Check size={16} strokeWidth={1.75} />}
            {message}
          </p>
          {dirty && (
            <button type="button" onClick={() => setDraft(config)} className="adm-btn text-ivory/70 hover:text-ivory">
              Annuler
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={!dirty || status === 'saving'}
            className={dirty ? 'adm-btn bg-ivory text-ink hover:bg-white' : 'adm-btn-primary'}
          >
            {status === 'saving' ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </>
  );
};

export default ContentAdmin;

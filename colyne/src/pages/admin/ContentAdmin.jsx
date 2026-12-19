import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import useContent from '../../hooks/useContent';
import { uploadAPI, getImageUrl } from '../../utils/api';
import { CONTENT_PAGES, getPath, setPath } from '../../content/siteContent';

/** Champ texte ou zone de texte ; vide = la valeur par défaut, affichée en grisé. */
const TextField = ({ field, value, onChange }) => {
  const Tag = field.type === 'textarea' ? 'textarea' : 'input';
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</span>
      <Tag
        className={field.type === 'textarea' ? 'textarea-field' : 'input-field'}
        rows={field.type === 'textarea' ? field.rows || 3 : undefined}
        placeholder={field.default || ''}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
      {field.default && !value && <span className="block mt-1 text-xs text-gray-400">Texte par défaut affiché</span>}
    </label>
  );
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
    <div>
      <span className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</span>
      <div className="flex items-center gap-4">
        <div className="w-28 h-28 shrink-0 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
          {shown ? (
            <img src={`${getImageUrl(shown)}${shown.startsWith('/uploads/') ? '?w=480' : ''}`} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs text-gray-400 text-center px-2">Aucune photo</span>
          )}
        </div>
        <div className="space-y-2 text-sm">
          <label className="btn-secondary inline-flex items-center gap-2 cursor-pointer">
            <ImagePlus size={16} />
            {uploading ? 'Envoi…' : shown ? 'Remplacer' : 'Ajouter'}
            <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          {value && (
            <button type="button" onClick={() => onChange('')} className="flex items-center gap-1.5 text-gray-500 hover:text-red-600">
              <RotateCcw size={14} /> {field.media ? 'Revenir à la photo par défaut' : 'Retirer la photo'}
            </button>
          )}
          {!value && shown && <p className="text-xs text-gray-400">Photo par défaut</p>}
        </div>
      </div>
    </div>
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
    <div className="space-y-3">
      <span className="block text-sm font-medium text-gray-700">{field.label}</span>
      {items.length === 0 && <p className="text-sm text-gray-400">Aucune {field.item} pour le moment.</p>}
      {items.map((item, index) => (
        <div key={item._id || index} className="border border-gray-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wide text-gray-400">{field.item} {index + 1}</span>
            <div className="flex items-center gap-1 text-gray-500">
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="p-1 disabled:opacity-30" aria-label="Monter">
                <ArrowUp size={16} />
              </button>
              <button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)} className="p-1 disabled:opacity-30" aria-label="Descendre">
                <ArrowDown size={16} />
              </button>
              <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="p-1 hover:text-red-600" aria-label="Supprimer">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          {field.fields.map((sub) => (
            <TextField key={sub.key} field={sub} value={item[sub.key]} onChange={(v) => update(index, sub.key, v)} />
          ))}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, { ...Object.fromEntries(field.fields.map((f) => [f.key, ''])), order: items.length }])}
        className="btn-secondary text-sm inline-flex items-center gap-2"
      >
        <Plus size={16} /> Ajouter une {field.item}
      </button>
    </div>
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

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 mb-1">Contenu du site</h1>
        <p className="text-gray-500 text-sm">
          Tous les textes et toutes les photos, page par page. Un champ laissé vide affiche le texte par défaut.
        </p>
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="Pages du site">
        {CONTENT_PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSearchParams({ page: p.id })}
            className={`px-4 py-2 rounded-full text-sm border ${
              p.id === page.id ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
            }`}
          >
            {p.label}
          </button>
        ))}
      </nav>

      {page.url && (
        <a href={page.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
          <ExternalLink size={14} /> Voir la page sur le site
        </a>
      )}

      {page.sections.map((section) => (
        <section key={section.title} className="bg-white rounded-lg shadow-md p-6 space-y-5">
          <div>
            <h2 className="text-xl font-display font-semibold">{section.title}</h2>
            {section.help && <p className="text-sm text-gray-500 mt-1">{section.help}</p>}
          </div>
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
        </section>
      ))}

      {/* Barre d'enregistrement, toujours visible */}
      <div className="fixed bottom-0 inset-x-0 lg:left-64 bg-white border-t border-gray-200 px-6 py-3 flex items-center justify-end gap-4 z-30">
        <span className="text-sm text-gray-500 mr-auto">
          {status === 'saved'
            ? '✓ Modifications enregistrées'
            : status && status !== 'saving'
              ? status
              : dirty
                ? 'Modifications non enregistrées'
                : 'Tout est enregistré'}
        </span>
        {dirty && (
          <button type="button" onClick={() => setDraft(config)} className="btn-secondary text-sm">
            Annuler
          </button>
        )}
        <button type="button" onClick={save} disabled={!dirty || status === 'saving'} className="btn-primary text-sm inline-flex items-center gap-2 disabled:opacity-50">
          <Save size={16} /> {status === 'saving' ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
};

export default ContentAdmin;

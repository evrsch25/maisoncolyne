import { useState, useEffect } from 'react';
import { Plus, Trash2, ArrowDown, ArrowUp, ArrowUpRight, Check } from 'lucide-react';
import { PageHeader, Loader, Field } from '../../components/admin/ui';
import { pagesLegalesAPI } from '../../utils/api';

const PAGES = [
  { slug: 'mentions-legales', label: 'Mentions légales' },
  { slug: 'cgv', label: 'Conditions générales de vente' },
  { slug: 'politique-confidentialite', label: 'Politique de confidentialité' },
];

const PagesLegalesAdmin = () => {
  const [activeTab, setActiveTab] = useState('mentions-legales');
  const [pages, setPages] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const results = await Promise.all(
          PAGES.map((p) => pagesLegalesAPI.get(p.slug))
        );
        const map = {};
        PAGES.forEach((p, i) => {
          map[p.slug] = {
            title: results[i].data.title || p.label,
            sections: results[i].data.sections || [],
          };
        });
        setPages(map);
      } catch {
        setError('Impossible de charger les pages légales.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const current = pages[activeTab] || { title: '', sections: [] };

  const updateTitle = (value) => {
    setPages((prev) => ({
      ...prev,
      [activeTab]: { ...prev[activeTab], title: value },
    }));
  };

  const updateSection = (index, field, value) => {
    setPages((prev) => {
      const sections = [...prev[activeTab].sections];
      sections[index] = { ...sections[index], [field]: value };
      return { ...prev, [activeTab]: { ...prev[activeTab], sections } };
    });
  };

  const addSection = () => {
    setPages((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        sections: [...prev[activeTab].sections, { heading: '', content: '' }],
      },
    }));
  };

  const removeSection = (index) => {
    setPages((prev) => {
      const sections = prev[activeTab].sections.filter((_, i) => i !== index);
      return { ...prev, [activeTab]: { ...prev[activeTab], sections } };
    });
  };

  const moveSection = (index, direction) => {
    setPages((prev) => {
      const sections = [...prev[activeTab].sections];
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= sections.length) return prev;
      [sections[index], sections[newIndex]] = [sections[newIndex], sections[index]];
      return { ...prev, [activeTab]: { ...prev[activeTab], sections } };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await pagesLegalesAPI.update(activeTab, {
        title: current.title,
        sections: current.sections,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      setError('Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Réglages"
        title="Pages légales"
        description="Mentions légales, conditions générales de vente et politique de confidentialité. Chaque page est faite de sections : un titre, puis son texte."
        actions={
          <>
            <a href={`/${activeTab}`} target="_blank" rel="noreferrer" className="adm-btn-secondary">
              Voir la page <ArrowUpRight size={16} strokeWidth={1.5} />
            </a>
            <button type="button" onClick={handleSave} disabled={saving || loading} className="adm-btn-primary">
              {saveSuccess && <Check size={16} strokeWidth={1.75} />}
              {saving ? 'Enregistrement…' : saveSuccess ? 'Enregistré' : 'Enregistrer'}
            </button>
          </>
        }
      >
        <nav className="mt-8 -mb-8 flex gap-7 overflow-x-auto" aria-label="Pages légales">
          {PAGES.map((p) => (
            <button key={p.slug} type="button" onClick={() => setActiveTab(p.slug)} className={activeTab === p.slug ? 'adm-tab-active' : 'adm-tab'}>
              {p.label}
            </button>
          ))}
        </nav>
      </PageHeader>

      {error && <p className="adm-alert-error mb-6">{error}</p>}

      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <section className="adm-panel p-6">
            <Field label="Titre de la page">
              <input type="text" value={current.title} onChange={(e) => updateTitle(e.target.value)} className="adm-input text-lg" />
            </Field>
          </section>

          {current.sections.map((section, index) => (
            <section key={index} className="adm-panel p-6 space-y-4">
              <div className="flex items-center justify-between -mt-1 -mr-2">
                <span className="adm-eyebrow">Section {index + 1}</span>
                <div className="flex items-center">
                  <button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0} className="adm-icon-btn w-8 h-8" title="Monter" aria-label="Monter">
                    <ArrowUp size={15} strokeWidth={1.5} />
                  </button>
                  <button type="button" onClick={() => moveSection(index, 1)} disabled={index === current.sections.length - 1} className="adm-icon-btn w-8 h-8" title="Descendre" aria-label="Descendre">
                    <ArrowDown size={15} strokeWidth={1.5} />
                  </button>
                  <button type="button" onClick={() => removeSection(index)} className="adm-icon-btn w-8 h-8 hover:text-accent" title="Supprimer" aria-label="Supprimer la section">
                    <Trash2 size={15} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <Field label="Titre de la section">
                <input type="text" value={section.heading} onChange={(e) => updateSection(index, 'heading', e.target.value)} className="adm-input" placeholder="Article 1 : Objet" />
              </Field>
              <Field label="Texte" help="Les retours à la ligne sont conservés sur le site.">
                <textarea value={section.content} onChange={(e) => updateSection(index, 'content', e.target.value)} rows={6} className="adm-input" />
              </Field>
            </section>
          ))}

          <button type="button" onClick={addSection} className="w-full py-5 border border-dashed border-ink/25 text-sm text-muted hover:text-ink hover:border-ink transition-colors inline-flex items-center justify-center gap-2">
            <Plus size={16} strokeWidth={1.5} /> Ajouter une section
          </button>
        </div>
      )}
    </>
  );
};

export default PagesLegalesAdmin;

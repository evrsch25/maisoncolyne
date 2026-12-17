import { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { motion } from 'framer-motion';
import { Save, Plus, Trash2, Palette, Award, LayoutGrid } from 'lucide-react';
import { uploadAPI, getImageUrl } from '../../utils/api';
import { THEME_DEFAULTS } from '../../components/ThemeProvider';

const PagesAdmin = () => {
  const { config, updateConfig } = useData();

  const buildInitial = (cfg) => ({
    ...cfg,
    site: { name: 'Maison Colyne', tagline: '', description: '', ...(cfg?.site || {}) },
    contact: { email: '', phone: '', address: '', messenger: '', ...(cfg?.contact || {}) },
    social: { instagram: '', facebook: '', pinterest: '', ...(cfg?.social || {}) },
    about: {
      shortDescription: '',
      fullDescription: '',
      philosophy: '',
      introTitle: 'Mon portrait',
      introText: '',
      ...(cfg?.about || {}),
    },
    hero: {
      slides: Array.isArray(cfg?.hero?.slides) && cfg.hero.slides.length
        ? cfg.hero.slides
        : [{ title: '', subtitle: '', order: 0 }],
      ...(cfg?.hero || {}),
    },
    home: {
      duoBlocks:
        Array.isArray(cfg?.home?.duoBlocks) && cfg.home.duoBlocks.length >= 2
          ? cfg.home.duoBlocks.slice(0, 2)
          : [
              { title: 'Un moment pour vous', text: '', image: '', order: 0 },
              { title: 'Votre séance, simplement', text: '', image: '', order: 1 },
            ],
      ...(cfg?.home || {}),
    },
    awards: Array.isArray(cfg?.awards) ? cfg.awards : [],
    theme: { ...THEME_DEFAULTS, ...(cfg?.theme || {}) },
    faq: Array.isArray(cfg?.faq) ? cfg.faq : [],
  });

  const [formData, setFormData] = useState(() => buildInitial(config));
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setFormData(buildInitial(config));
  }, [config]);

  const handleChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const result = await updateConfig(formData);
    setIsSaving(false);
    if (result?.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const uploadDuoImage = async (index, file) => {
    if (!file) return;
    try {
      const res = await uploadAPI.uploadSingle(file);
      if (res.success) {
        setFormData((prev) => {
          const duoBlocks = [...(prev.home?.duoBlocks || [])];
          duoBlocks[index] = { ...duoBlocks[index], image: res.data.url };
          return { ...prev, home: { ...prev.home, duoBlocks } };
        });
      }
    } catch (err) {
      console.error(err);
      alert('Erreur upload image');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900 mb-1">Gestion des Pages</h1>
          <p className="text-gray-500 text-sm">Contenus, récompenses et apparence du site</p>
        </div>
        {saveSuccess && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-lg text-sm">
            ✓ Modifications enregistrées
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Apparence */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-2 mb-6">
            <Palette size={20} className="text-brown" />
            <h2 className="text-xl font-display font-semibold">Apparence — palette</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              ['ivory', 'Blanc'],
              ['linen', 'Gris clair'],
              ['ink', 'Noir'],
              ['muted', 'Gris texte'],
              ['accent', 'Accent (bronze)'],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={formData.theme?.[key] || THEME_DEFAULTS[key]}
                    onChange={(e) => handleChange('theme', key, e.target.value)}
                    className="h-10 w-12 cursor-pointer border border-gray-200 rounded"
                  />
                  <input
                    type="text"
                    value={formData.theme?.[key] || ''}
                    onChange={(e) => handleChange('theme', key, e.target.value)}
                    className="input-field text-xs !py-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Site */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <h2 className="text-xl font-display font-semibold mb-2">Informations du site</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
            <input className="input-field" value={formData.site?.name || ''} onChange={(e) => handleChange('site', 'name', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Slogan</label>
            <input className="input-field" value={formData.site?.tagline || ''} onChange={(e) => handleChange('site', 'tagline', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea className="textarea-field" rows={3} value={formData.site?.description || ''} onChange={(e) => handleChange('site', 'description', e.target.value)} />
          </div>
        </div>

        {/* Duo Accueil */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <LayoutGrid size={20} className="text-brown" />
            <h2 className="text-xl font-display font-semibold">Accueil — duo (2 photos + textes)</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Remplace l&apos;ancienne section bienvenue / pourquoi. Vous pouvez aussi laisser les images
            vides et utiliser les médias statiques « bienvenue » et « pourquoi-choisir ».
          </p>
          {(formData.home?.duoBlocks || []).map((block, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-gray-600">Bloc {index + 1}</h3>
              <input
                className="input-field"
                placeholder="Titre"
                value={block.title || ''}
                onChange={(e) => {
                  const duoBlocks = [...formData.home.duoBlocks];
                  duoBlocks[index] = { ...duoBlocks[index], title: e.target.value };
                  setFormData((p) => ({ ...p, home: { ...p.home, duoBlocks } }));
                }}
              />
              <textarea
                className="textarea-field"
                rows={4}
                placeholder="Texte sous la photo"
                value={block.text || ''}
                onChange={(e) => {
                  const duoBlocks = [...formData.home.duoBlocks];
                  duoBlocks[index] = { ...duoBlocks[index], text: e.target.value };
                  setFormData((p) => ({ ...p, home: { ...p.home, duoBlocks } }));
                }}
              />
              <div className="flex items-center gap-4">
                {block.image && (
                  <img src={getImageUrl(block.image)} alt="" className="h-20 w-16 object-cover" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => uploadDuoImage(index, e.target.files?.[0])}
                  className="text-sm"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Récompenses */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award size={20} className="text-brown" />
              <h2 className="text-xl font-display font-semibold">Récompenses</h2>
            </div>
            <button
              type="button"
              className="btn-secondary text-sm flex items-center gap-2"
              onClick={() =>
                setFormData((p) => ({
                  ...p,
                  awards: [...(p.awards || []), { title: '', year: '', description: '', order: (p.awards || []).length }],
                }))
              }
            >
              <Plus size={16} /> Ajouter
            </button>
          </div>
          {(formData.awards || []).length === 0 && (
            <p className="text-sm text-gray-400 italic">Aucune récompense pour le moment.</p>
          )}
          {(formData.awards || []).map((award, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-xs text-gray-400 uppercase">#{index + 1}</span>
                <button
                  type="button"
                  className="text-red-500"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      awards: p.awards.filter((_, i) => i !== index),
                    }))
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  className="input-field md:col-span-1"
                  placeholder="Année"
                  value={award.year || ''}
                  onChange={(e) => {
                    const awards = [...formData.awards];
                    awards[index] = { ...awards[index], year: e.target.value };
                    setFormData((p) => ({ ...p, awards }));
                  }}
                />
                <input
                  className="input-field md:col-span-3"
                  placeholder="Titre"
                  value={award.title || ''}
                  onChange={(e) => {
                    const awards = [...formData.awards];
                    awards[index] = { ...awards[index], title: e.target.value };
                    setFormData((p) => ({ ...p, awards }));
                  }}
                />
              </div>
              <textarea
                className="textarea-field"
                rows={2}
                placeholder="Description (optionnel)"
                value={award.description || ''}
                onChange={(e) => {
                  const awards = [...formData.awards];
                  awards[index] = { ...awards[index], description: e.target.value };
                  setFormData((p) => ({ ...p, awards }));
                }}
              />
            </div>
          ))}
        </div>

        {/* À propos intro */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <h2 className="text-xl font-display font-semibold">À propos — première section</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titre</label>
            <input
              className="input-field"
              value={formData.about?.introTitle || ''}
              onChange={(e) => handleChange('about', 'introTitle', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Texte</label>
            <textarea
              className="textarea-field"
              rows={8}
              value={formData.about?.introText || ''}
              onChange={(e) => handleChange('about', 'introText', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description courte (accueil / SEO)</label>
            <textarea
              className="textarea-field"
              rows={3}
              value={formData.about?.shortDescription || ''}
              onChange={(e) => handleChange('about', 'shortDescription', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Philosophie / façon de travailler</label>
            <textarea
              className="textarea-field"
              rows={4}
              value={formData.about?.philosophy || ''}
              onChange={(e) => handleChange('about', 'philosophy', e.target.value)}
            />
          </div>
        </div>

        {/* Hero slides */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold">Textes du carousel</h2>
            <button
              type="button"
              className="btn-secondary text-sm flex items-center gap-2"
              onClick={() =>
                setFormData((p) => ({
                  ...p,
                  hero: {
                    ...p.hero,
                    slides: [...(p.hero?.slides || []), { title: '', subtitle: '', order: (p.hero?.slides || []).length }],
                  },
                }))
              }
            >
              <Plus size={16} /> Slide
            </button>
          </div>
          {(formData.hero?.slides || []).map((slide, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Slide {index + 1}</span>
                {(formData.hero?.slides?.length || 0) > 1 && (
                  <button
                    type="button"
                    className="text-red-500"
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        hero: { ...p.hero, slides: p.hero.slides.filter((_, i) => i !== index) },
                      }))
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <input
                className="input-field"
                placeholder="Titre"
                value={slide.title || ''}
                onChange={(e) => {
                  const slides = [...formData.hero.slides];
                  slides[index] = { ...slides[index], title: e.target.value };
                  setFormData((p) => ({ ...p, hero: { ...p.hero, slides } }));
                }}
              />
              <input
                className="input-field"
                placeholder="Sous-titre"
                value={slide.subtitle || ''}
                onChange={(e) => {
                  const slides = [...formData.hero.slides];
                  slides[index] = { ...slides[index], subtitle: e.target.value };
                  setFormData((p) => ({ ...p, hero: { ...p.hero, slides } }));
                }}
              />
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <h2 className="text-xl font-display font-semibold">Contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input className="input-field" value={formData.contact?.email || ''} onChange={(e) => handleChange('contact', 'email', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Téléphone</label>
              <input className="input-field" value={formData.contact?.phone || ''} onChange={(e) => handleChange('contact', 'phone', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Adresse</label>
              <input className="input-field" value={formData.contact?.address || ''} onChange={(e) => handleChange('contact', 'address', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Social */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <h2 className="text-xl font-display font-semibold">Réseaux sociaux</h2>
          {['instagram', 'facebook', 'pinterest'].map((net) => (
            <div key={net}>
              <label className="block text-sm font-medium mb-2 capitalize">{net}</label>
              <input
                className="input-field"
                value={formData.social?.[net] || ''}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, social: { ...p.social, [net]: e.target.value } }))
                }
              />
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold">FAQ</h2>
            <button
              type="button"
              className="btn-secondary text-sm flex items-center gap-2"
              onClick={() =>
                setFormData((p) => ({ ...p, faq: [...(p.faq || []), { question: '', answer: '' }] }))
              }
            >
              <Plus size={16} /> Question
            </button>
          </div>
          {(formData.faq || []).map((faq, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex justify-between gap-2">
                <input
                  className="input-field flex-1"
                  placeholder="Question"
                  value={faq.question}
                  onChange={(e) => {
                    const faqList = [...formData.faq];
                    faqList[index] = { ...faqList[index], question: e.target.value };
                    setFormData((p) => ({ ...p, faq: faqList }));
                  }}
                />
                <button
                  type="button"
                  className="text-red-500"
                  onClick={() => setFormData((p) => ({ ...p, faq: p.faq.filter((_, i) => i !== index) }))}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea
                className="textarea-field"
                rows={3}
                placeholder="Réponse"
                value={faq.answer}
                onChange={(e) => {
                  const faqList = [...formData.faq];
                  faqList[index] = { ...faqList[index], answer: e.target.value };
                  setFormData((p) => ({ ...p, faq: faqList }));
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isSaving} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            <Save size={18} />
            {isSaving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PagesAdmin;

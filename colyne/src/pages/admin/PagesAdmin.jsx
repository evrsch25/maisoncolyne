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
      ...(cfg?.about || {}),
      introText: cfg?.about?.introText || cfg?.about?.fullDescription || '',
    },
    hero: {
      ...(cfg?.hero || {}),
      slides: Array.isArray(cfg?.hero?.slides) && cfg.hero.slides.length
        ? cfg.hero.slides
        : [{ title: '', subtitle: '', order: 0 }],
    },
    home: {
      ...(cfg?.home || {}),
      duoBlocks:
        Array.isArray(cfg?.home?.duoBlocks) && cfg.home.duoBlocks.length >= 2
          ? cfg.home.duoBlocks.slice(0, 2)
          : [
              { title: '', text: '', image: '', order: 0 },
              { title: '', text: '', image: '', order: 1 },
            ],
    },
    giftCard: { title: '', text: '', image: '', ...(cfg?.giftCard || {}) },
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

  const uploadGiftImage = async (file) => {
    if (!file) return;
    try {
      const res = await uploadAPI.uploadSingle(file);
      if (res.success) handleChange('giftCard', 'image', res.data.url);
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
              ['ivory', 'Fond'],
              ['linen', 'Fond secondaire'],
              ['ink', 'Noir'],
              ['muted', 'Texte secondaire'],
              ['accent', 'Accent'],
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
            vides pour utiliser celles de « Médias », et les textes vides pour garder ceux par défaut.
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

        {/* Cartes cadeaux */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <h2 className="text-xl font-display font-semibold">Séances — Cartes cadeaux</h2>
          <p className="text-sm text-gray-500">
            Section en bas de la page Séances, aussi accessible depuis le pied de page. Le bouton ouvre le
            formulaire de contact avec « Carte cadeau » déjà choisi. Laissez vide pour garder le texte par défaut.
          </p>
          <input
            className="input-field"
            placeholder="Cartes cadeaux"
            value={formData.giftCard?.title || ''}
            onChange={(e) => handleChange('giftCard', 'title', e.target.value)}
          />
          <textarea
            className="textarea-field"
            rows={4}
            placeholder="Offrez une séance photo à quelqu'un qui compte pour vous…"
            value={formData.giftCard?.text || ''}
            onChange={(e) => handleChange('giftCard', 'text', e.target.value)}
          />
          <div className="flex items-center gap-4">
            {formData.giftCard?.image && (
              <>
                <img src={getImageUrl(formData.giftCard.image)} alt="" className="h-20 w-16 object-cover" />
                <button type="button" className="text-sm text-red-600" onClick={() => handleChange('giftCard', 'image', '')}>
                  Retirer la photo
                </button>
              </>
            )}
            <input type="file" accept="image/*" onChange={(e) => uploadGiftImage(e.target.files?.[0])} className="text-sm" />
          </div>
        </div>

        {/* Récompenses */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award size={20} className="text-brown" />
              <h2 className="text-xl font-display font-semibold">Autres récompenses (sans photo)</h2>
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
            <p className="text-sm text-gray-400 italic">Les photos primées se gèrent dans Portfolio. Ajoutez ici un titre ou un prix qui n'est pas lié à une photo.</p>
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
          <h2 className="text-xl font-display font-semibold">Accueil — accroche de couverture</h2>
          <p className="text-sm text-gray-500">
            La phrase en bas de la couverture. Courte, elle a plus d&apos;impact. La photo se change dans « Médias ».
          </p>
          <input
            className="input-field"
            aria-label="Accroche de couverture"
            value={formData.hero?.slides?.[0]?.title || ''}
            onChange={(e) => {
              const slides = [...(formData.hero?.slides || [])];
              slides[0] = { ...slides[0], title: e.target.value };
              setFormData((p) => ({ ...p, hero: { ...p.hero, slides } }));
            }}
          />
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

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Image as ImageIcon, Award, ImagePlus } from 'lucide-react';
import { portfolioAPI, uploadAPI, getThumbnailUrl } from '../../utils/api';
import { PageHeader, Modal, EmptyState, Loader, Field } from '../../components/admin/ui';

const PortfolioAdmin = () => {
  const [portfolioItems, setPortfolioItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  // Formulaire
  const [formData, setFormData] = useState({
    image: '',
    category: '',
    title: '',
    description: '',
    titree: false,
    awardName: '',
    awardLevel: '',
    awardDate: ''
  });

  useEffect(() => {
    loadData();
  }, [selectedCategory]);

  const loadData = async () => {
    try {
      const params = selectedCategory ? { category: selectedCategory } : {};
      const [itemsRes, catsRes] = await Promise.all([
        portfolioAPI.getAll(params),
        portfolioAPI.getCategories()
      ]);

      if (itemsRes.success) {
        setPortfolioItems(itemsRes.data);
      }
      if (catsRes.success) {
        setCategories(catsRes.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadRes = await uploadAPI.uploadSingle(file);
      if (uploadRes.success) {
        setFormData({ ...formData, image: uploadRes.data.url });
      }
    } catch (err) {
      alert('Erreur lors de l\'upload de l\'image');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const openModal = (item = null) => {
    if (item) {
      setCurrentItem(item);
      setFormData({
        image: item.image,
        category: item.category,
        title: item.title || '',
        description: item.description || '',
        titree: item.titree || false,
        awardName: item.awardName || '',
        awardLevel: item.awardLevel || '',
        awardDate: item.awardDate || ''
      });
    } else {
      setCurrentItem(null);
      setFormData({
        image: '',
        category: '',
        title: '',
        description: '',
        titree: false,
        awardName: '',
        awardLevel: '',
        awardDate: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentItem(null);
      setFormData({
        image: '',
        category: '',
        title: '',
        description: '',
        titree: false,
        awardName: '',
        awardLevel: '',
        awardDate: ''
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.image || !formData.category) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      const payload = {
        image: formData.image,
        category: formData.category,
        title: formData.title,
        description: formData.description,
        titree: formData.titree,
        awardName: formData.awardName,
        awardLevel: formData.awardLevel,
        awardDate: formData.awardDate
      };

      if (currentItem) {
        // Modification
        const res = await portfolioAPI.update(currentItem._id, payload);
        if (res.success) {
          await loadData();
          closeModal();
        }
      } else {
        // Création
        const res = await portfolioAPI.create(payload);
        if (res.success) {
          await loadData();
          closeModal();
        }
      }
    } catch (err) {
      alert('Erreur lors de l\'enregistrement');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette photo du portfolio ?')) return;

    try {
      const res = await portfolioAPI.delete(id);
      if (res.success) {
        await loadData();
      }
    } catch (err) {
      alert('Erreur lors de la suppression');
      console.error(err);
    }
  };

  const getCategoryLabel = (cat) => {
    const labels = {
      'nouveau-ne': 'Nouveau-né',
      'bebe': 'Bébé',
      'grossesse': 'Grossesse',
      'famille': 'Famille',
      'portrait-feminin': 'Portrait féminin',
      'mariage': 'Mariage'
    };
    return labels[cat] || cat;
  };

  if (loading) return <Loader />;

  const awarded = portfolioItems.filter((item) => item.titree).length;

  return (
    <>
      <PageHeader
        eyebrow="Le site"
        title="Portfolio"
        description="Les photos de la page Portfolio. Les photos primées apparaissent aussi sur l'accueil, avec leur distinction."
        actions={
          <button type="button" onClick={() => openModal()} className="adm-btn-primary">
            <Plus size={16} strokeWidth={1.5} /> Ajouter une photo
          </button>
        }
      >
        <nav className="mt-8 -mb-8 flex gap-7 overflow-x-auto" aria-label="Catégories">
          {['', ...categories].map((cat) => (
            <button
              key={cat || 'all'}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={selectedCategory === cat ? 'adm-tab-active' : 'adm-tab'}
            >
              {cat ? getCategoryLabel(cat) : 'Toutes'}
            </button>
          ))}
        </nav>
      </PageHeader>

      {error && <p className="adm-alert-error mb-6">{error}</p>}

      {portfolioItems.length === 0 ? (
        <EmptyState icon={ImageIcon} title="Aucune photo dans cette catégorie" />
      ) : (
        <>
          <p className="text-sm text-muted mb-4">
            {portfolioItems.length} photo{portfolioItems.length > 1 ? 's' : ''}
            {awarded > 0 && ` · ${awarded} primée${awarded > 1 ? 's' : ''}`}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {portfolioItems.map((item) => (
              <figure key={item._id} className="group">
                <div className="relative aspect-[4/5] bg-linen overflow-hidden">
                  <button type="button" onClick={() => openModal(item)} className="block w-full h-full" aria-label={`Modifier la photo ${item.title || ''}`}>
                    <img src={getThumbnailUrl(item.image)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  </button>
                  {item.titree && (
                    <span className="absolute top-2 left-2 adm-badge-dark pointer-events-none">
                      <Award size={11} /> Primée
                    </span>
                  )}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button type="button" onClick={() => openModal(item)} className="w-8 h-8 inline-flex items-center justify-center bg-white/95 hover:bg-white" title="Modifier" aria-label="Modifier">
                      <Pencil size={14} strokeWidth={1.5} />
                    </button>
                    <button type="button" onClick={() => handleDelete(item._id)} className="w-8 h-8 inline-flex items-center justify-center bg-white/95 hover:bg-accent hover:text-ivory" title="Supprimer" aria-label="Supprimer">
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <figcaption className="pt-2 text-[13px] leading-snug">
                  <span className="text-muted">{getCategoryLabel(item.category)}</span>
                  {item.titree && item.awardLevel && <span className="block truncate">{item.awardLevel}</span>}
                  {!item.titree && item.title && <span className="block truncate">{item.title}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}

      <Modal
        open={showModal}
        onClose={closeModal}
        eyebrow="Portfolio"
        title={currentItem ? 'Modifier la photo' : 'Ajouter une photo'}
        size="max-w-3xl"
        footer={
          <>
            <button type="button" onClick={closeModal} className="adm-btn-ghost">
              Annuler
            </button>
            <button type="submit" form="portfolio-form" disabled={uploading || !formData.image} className="adm-btn-primary">
              {currentItem ? 'Enregistrer' : 'Ajouter au portfolio'}
            </button>
          </>
        }
      >
        <form id="portfolio-form" onSubmit={handleSubmit} className="grid sm:grid-cols-[14rem_1fr] gap-8">
          <div>
            <p className="adm-label">Photo *</p>
            <div className="relative aspect-[4/5] bg-linen overflow-hidden">
              {formData.image ? (
                <>
                  <img src={getThumbnailUrl(formData.image)} alt="" className="w-full h-full object-cover" />
                  <label htmlFor="image-upload" className="absolute bottom-2 left-2 right-2 adm-btn-secondary adm-btn-sm cursor-pointer">
                    Remplacer
                  </label>
                </>
              ) : (
                <label htmlFor="image-upload" className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted cursor-pointer hover:text-ink border border-dashed border-ink/25">
                  <ImagePlus size={26} strokeWidth={1.25} />
                  {uploading ? 'Envoi…' : 'Choisir une photo'}
                </label>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} className="sr-only" id="image-upload" />
            </div>
          </div>

          <div className="space-y-5">
            <Field label="Catégorie *" htmlFor="pf-category">
              <select id="pf-category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required className="adm-input">
                <option value="">Choisir une catégorie</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {getCategoryLabel(cat)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Titre" help="Facultatif. Sert de description de la photo pour Google et les lecteurs d'écran." htmlFor="pf-title">
              <input id="pf-title" type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="adm-input" placeholder="Séance famille en studio" />
            </Field>
            <Field label="Description" htmlFor="pf-desc">
              <textarea id="pf-desc" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} className="adm-input" />
            </Field>

            <div className="border border-ink/10 bg-white">
              <label className="flex items-start gap-3 p-4 cursor-pointer">
                <input type="checkbox" checked={formData.titree} onChange={(e) => setFormData({ ...formData, titree: e.target.checked })} className="mt-0.5" />
                <span>
                  <span className="block text-sm font-medium">Photo primée</span>
                  <span className="block text-xs text-muted mt-0.5">Affichée dans les distinctions de l'accueil et de la page À propos.</span>
                </span>
              </label>
              {formData.titree && (
                <div className="grid sm:grid-cols-3 gap-3 px-4 pb-4">
                  {[
                    ['awardName', 'Concours', 'Legacy Photography Awards'],
                    ['awardLevel', 'Distinction', 'Mention honorable Or'],
                    ['awardDate', 'Date', 'février 2026'],
                  ].map(([key, label, example]) => (
                    <Field key={key} label={label} htmlFor={key}>
                      <input id={key} type="text" value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} className="adm-input" placeholder={example} />
                    </Field>
                  ))}
                </div>
              )}
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default PortfolioAdmin;


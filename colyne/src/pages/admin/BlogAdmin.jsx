import { useState, useEffect } from 'react';
import { Plus, Trash2, X, FileText, ImagePlus, ArrowUpRight } from 'lucide-react';
import { blogAPI, uploadAPI, getThumbnailUrl } from '../../utils/api';
import { PageHeader, Modal, EmptyState, Loader, Field } from '../../components/admin/ui';

/** « Comment bien se préparer ? » → « comment-bien-se-preparer » */
const slugify = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const getTodayISO = () => new Date().toISOString().split('T')[0];
const formatDateForInput = (value) => {
  if (!value) return getTodayISO();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return getTodayISO();
  }
  return parsed.toISOString().split('T')[0];
};

const BlogAdmin = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentArticle, setCurrentArticle] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Formulaire
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    category: '',
    author: 'Colyne',
    excerpt: '',
    content: '',
    mainImage: '',
    additionalImages: [],
    tags: [],
    featured: false,
    published: true,
    date: getTodayISO()
  });

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const res = await blogAPI.getAll();
      if (res.success) {
        setArticles(res.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des articles');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMainImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadRes = await uploadAPI.uploadSingle(file);
      if (uploadRes.success) {
        setFormData({ ...formData, mainImage: uploadRes.data.url });
      }
    } catch (err) {
      alert('Erreur lors de l\'upload de l\'image');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleAdditionalImagesUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadRes = await uploadAPI.uploadMultiple(files);
      if (uploadRes.success) {
        const newUrls = uploadRes.data.map(f => f.url);
        setFormData({ ...formData, additionalImages: [...formData.additionalImages, ...newUrls] });
      }
    } catch (err) {
      alert('Erreur lors de l\'upload des images');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const removeAdditionalImage = (index) => {
    const newImages = formData.additionalImages.filter((_, i) => i !== index);
    setFormData({ ...formData, additionalImages: newImages });
  };

  const openModal = (article = null) => {
    if (article) {
      setCurrentArticle(article);
      setFormData({
        slug: article.slug,
        title: article.title,
        category: article.category,
        author: article.author || 'Colyne',
        excerpt: article.excerpt,
        content: article.content,
        mainImage: article.mainImage || '',
        additionalImages: article.additionalImages || [],
        tags: article.tags || [],
        featured: article.featured,
        published: article.published !== undefined ? article.published : true,
        date: formatDateForInput(article.createdAt || article.date)
      });
    } else {
      setCurrentArticle(null);
      setFormData({
        slug: '',
        title: '',
        category: '',
        author: 'Colyne',
        excerpt: '',
        content: '',
        mainImage: '',
        additionalImages: [],
        tags: [],
        featured: false,
        published: true,
        date: getTodayISO()
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentArticle(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.slug) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      const { date, ...rest } = formData;
      const payload = { ...rest, tags: rest.tags.map((t) => t.trim()).filter(Boolean) };

      if (date) {
        payload.createdAt = new Date(date).toISOString();
      }
      payload.updatedAt = new Date().toISOString();

      if (currentArticle) {
        const res = await blogAPI.update(currentArticle._id, payload);
        if (res.success) {
          await loadArticles();
          closeModal();
        }
      } else {
        const res = await blogAPI.create(payload);
        if (res.success) {
          await loadArticles();
          closeModal();
        }
      }
    } catch (err) {
      alert('Erreur lors de l\'enregistrement');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer définitivement cet article ?')) return;

    try {
      const res = await blogAPI.delete(id);
      if (res.success) {
        await loadArticles();
      }
    } catch (err) {
      alert('Erreur lors de la suppression');
      console.error(err);
    }
  };

  if (loading) return <Loader />;

  const set = (key) => (e) => setFormData({ ...formData, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setTitle = (e) =>
    setFormData({ ...formData, title: e.target.value, ...(!currentArticle && { slug: slugify(e.target.value) }) });
  const sorted = [...articles].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));

  return (
    <>
      <PageHeader
        eyebrow="Le site"
        title="Journal"
        description="Les articles du journal : conseils, coulisses, nouvelles du studio."
        actions={
          <button type="button" onClick={() => openModal()} className="adm-btn-primary">
            <Plus size={16} strokeWidth={1.5} /> Nouvel article
          </button>
        }
      />

      {error && <p className="adm-alert-error mb-6">{error}</p>}

      {articles.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Aucun article pour le moment"
          action={
            <button type="button" onClick={() => openModal()} className="adm-btn-primary">
              <Plus size={16} strokeWidth={1.5} /> Écrire le premier article
            </button>
          }
        />
      ) : (
        <ul className="adm-panel divide-y divide-ink/10">
          {sorted.map((article) => (
            <li key={article._id} className="flex items-center gap-4 sm:gap-5 p-4 sm:p-5">
              <button type="button" onClick={() => openModal(article)} className="w-20 sm:w-28 aspect-[4/3] shrink-0 bg-linen overflow-hidden">
                {article.mainImage && <img src={getThumbnailUrl(article.mainImage)} alt="" className="w-full h-full object-cover" loading="lazy" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">
                  {article.category} · {new Date(article.createdAt || article.date || Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                  <button type="button" onClick={() => openModal(article)} className="adm-h3 text-left hover:underline underline-offset-4">
                    {article.title}
                  </button>
                  {article.published === false && <span className="adm-badge-accent">Brouillon</span>}
                  {article.featured && <span className="adm-badge">À la une</span>}
                </div>
                <p className="text-sm text-muted mt-1 line-clamp-1 max-w-2xl hidden sm:block">{article.excerpt}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {article.published !== false && (
                  <a href={`/blog/${article.slug}`} target="_blank" rel="noreferrer" className="adm-icon-btn hidden sm:inline-flex" title="Voir l'article" aria-label="Voir l'article">
                    <ArrowUpRight size={17} strokeWidth={1.5} />
                  </a>
                )}
                <button type="button" onClick={() => openModal(article)} className="adm-btn-secondary adm-btn-sm hidden sm:inline-flex">
                  Modifier
                </button>
                <button type="button" onClick={() => handleDelete(article._id)} className="adm-icon-btn hover:text-accent" title="Supprimer" aria-label={`Supprimer ${article.title}`}>
                  <Trash2 size={17} strokeWidth={1.5} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={showModal}
        onClose={closeModal}
        eyebrow={currentArticle ? "Modifier l'article" : 'Nouvel article'}
        title={formData.title || 'Sans titre'}
        size="max-w-5xl"
        footer={
          <>
            <button type="button" onClick={closeModal} className="adm-btn-ghost">
              Annuler
            </button>
            <button type="submit" form="article-form" disabled={uploading} className="adm-btn-primary">
              {currentArticle ? 'Enregistrer' : formData.published ? "Publier l'article" : 'Enregistrer le brouillon'}
            </button>
          </>
        }
      >
        <form id="article-form" onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_17rem] gap-8">
          <div className="space-y-5 min-w-0">
            <Field label="Titre *">
              <input type="text" value={formData.title} onChange={setTitle} required className="adm-input text-lg" />
            </Field>
            <Field label="Résumé *" help={`Affiché dans la liste des articles. ${formData.excerpt.length}/300 caractères.`}>
              <textarea value={formData.excerpt} onChange={set('excerpt')} required maxLength={300} rows={3} className="adm-input" />
            </Field>
            <Field label="Texte de l'article *" help="Une ligne vide entre deux paragraphes.">
              <textarea value={formData.content} onChange={set('content')} required rows={16} className="adm-input" />
            </Field>
            <Field label="Photos dans l'article">
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {formData.additionalImages.map((img, index) => (
                  <div key={`${img}-${index}`} className="relative aspect-square bg-linen overflow-hidden group">
                    <img src={getThumbnailUrl(img)} alt="" className="w-full h-full object-cover" loading="lazy" />
                    <button type="button" onClick={() => removeAdditionalImage(index)} className="absolute top-1 right-1 w-6 h-6 inline-flex items-center justify-center bg-white/90 hover:bg-white" aria-label="Retirer cette photo">
                      <X size={13} />
                    </button>
                  </div>
                ))}
                <label htmlFor="additional-images-upload" className="aspect-square flex flex-col items-center justify-center gap-1 border border-dashed border-ink/25 text-xs text-muted cursor-pointer hover:border-ink hover:text-ink transition-colors">
                  <Plus size={18} strokeWidth={1.25} />
                  {uploading ? 'Envoi…' : 'Ajouter'}
                </label>
                <input type="file" accept="image/*" multiple onChange={handleAdditionalImagesUpload} disabled={uploading} className="sr-only" id="additional-images-upload" />
              </div>
            </Field>
          </div>

          <aside className="space-y-5 lg:border-l lg:border-ink/10 lg:pl-8">
            <div className="space-y-3">
              <p className="adm-eyebrow">Publication</p>
              <label className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" checked={formData.published} onChange={set('published')} />
                Visible sur le site
              </label>
              <label className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" checked={formData.featured} onChange={set('featured')} />
                Mettre à la une
              </label>
            </div>
            <Field label="Date *">
              <input type="date" value={formData.date} onChange={set('date')} required className="adm-input" />
            </Field>
            <Field label="Photo principale">
              <div className="relative aspect-[4/3] bg-linen overflow-hidden">
                {formData.mainImage ? (
                  <>
                    <img src={getThumbnailUrl(formData.mainImage)} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setFormData({ ...formData, mainImage: '' })} className="absolute top-1.5 right-1.5 w-7 h-7 inline-flex items-center justify-center bg-white/90 hover:bg-white" aria-label="Retirer la photo principale">
                      <X size={14} />
                    </button>
                  </>
                ) : (
                  <label htmlFor="main-image-upload" className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted cursor-pointer hover:text-ink border border-dashed border-ink/25">
                    <ImagePlus size={22} strokeWidth={1.25} />
                    {uploading ? 'Envoi…' : 'Ajouter'}
                  </label>
                )}
                <input type="file" accept="image/*" onChange={handleMainImageUpload} disabled={uploading} className="sr-only" id="main-image-upload" />
              </div>
            </Field>
            <Field label="Catégorie *">
              <input type="text" value={formData.category} onChange={set('category')} required className="adm-input" placeholder="Conseils" />
            </Field>
            <Field label="Mots-clés" help="Séparés par des virgules.">
              <input
                type="text"
                value={formData.tags.join(',')}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',') })}
                className="adm-input"
                placeholder="grossesse, conseils"
              />
            </Field>
            <Field label="Auteur">
              <input type="text" value={formData.author} onChange={set('author')} className="adm-input" />
            </Field>
            <Field label="Adresse de la page *" help={`/blog/${formData.slug || '…'}`}>
              <input type="text" value={formData.slug} onChange={set('slug')} required className="adm-input" />
            </Field>
          </aside>
        </form>
      </Modal>
    </>
  );
};

export default BlogAdmin;

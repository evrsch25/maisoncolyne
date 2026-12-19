import { useState, useEffect } from 'react';
import { Plus, Trash2, X, Camera, ImagePlus, ArrowUpRight } from 'lucide-react';
import { prestationsAPI, uploadAPI, getThumbnailUrl } from '../../utils/api';
import { PageHeader, Modal, EmptyState, Loader, Field } from '../../components/admin/ui';
import { useData } from '../../context/DataContext';

const PrestationsAdmin = () => {
  const { updatePrestation: updatePrestationContext, deletePrestation: deletePrestationContext, addPrestation: addPrestationContext } = useData();
  const [prestations, setPrestations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPrestation, setCurrentPrestation] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);

  // Formulaire
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    shortDescription: '',
    description: '',
    basePrice: '',
    priceDetails: [],
    location: '',
    includedTitle: '',
    included: [],
    featured: false,
    mainImage: '',
    inspirationGallery: []
  });

  useEffect(() => {
    loadPrestations();
  }, []);

  const loadPrestations = async () => {
    setLoading(true);
    try {
      const res = await prestationsAPI.getAll();
      if (res.success) {
        setPrestations(res.data);
      }
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des prestations');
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

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadRes = await uploadAPI.uploadMultiple(files);
      if (uploadRes.success) {
        const newUrls = uploadRes.data.map(f => f.url);
        setFormData({ ...formData, inspirationGallery: [...formData.inspirationGallery, ...newUrls] });
      }
    } catch (err) {
      alert('Erreur lors de l\'upload des images');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const removeGalleryImage = (index) => {
    const newGallery = formData.inspirationGallery.filter((_, i) => i !== index);
    setFormData({ ...formData, inspirationGallery: newGallery });
  };

  // Fonction pour transformer l'ancienne structure de priceDetails en nouvelle
  const transformPriceDetails = (priceDetails) => {
    if (!priceDetails || priceDetails.length === 0) return [];
    
    return priceDetails.map(detail => {
      // Si c'est déjà la nouvelle structure (avec sessionType et price)
      if (detail.sessionType && detail.price !== undefined) {
        return {
          sessionType: detail.sessionType,
          price: detail.price,
          deliverables: detail.deliverables || '',
          description: detail.description || ''
        };
      }
      
      // Sinon, transformer l'ancienne structure (clés dynamiques) en nouvelle
      const transformed = [];
      Object.keys(detail).forEach(key => {
        // Ignorer les clés MongoDB et les propriétés de la nouvelle structure
        if (key !== '_id' && key !== 'deliverables' && key !== 'description' && typeof detail[key] === 'number') {
          transformed.push({
            sessionType: key,
            price: detail[key],
            deliverables: detail.deliverables || '',
            description: detail.description || ''
          });
        }
      });
      return transformed;
    }).flat();
  };

  const openModal = (prestation = null) => {
    if (prestation) {
      setCurrentPrestation(prestation);
      setFormData({
        slug: prestation.slug,
        title: prestation.title,
        shortDescription: prestation.shortDescription,
        description: prestation.description,
        basePrice: prestation.basePrice,
        priceDetails: transformPriceDetails(prestation.priceDetails),
        location: prestation.location,
        includedTitle: prestation.includedTitle || '',
        included: prestation.included || [],
        featured: prestation.featured,
        mainImage: prestation.mainImage || '',
        inspirationGallery: prestation.inspirationGallery || []
      });
    } else {
      setCurrentPrestation(null);
      setFormData({
        slug: '',
        title: '',
        shortDescription: '',
        description: '',
        basePrice: '',
        priceDetails: [],
        location: '',
        includedTitle: '',
        included: [],
        featured: false,
        mainImage: '',
        inspirationGallery: []
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentPrestation(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.slug) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      if (currentPrestation) {
        // Mettre à jour via le contexte pour synchroniser avec le frontend public
        const res = await updatePrestationContext(currentPrestation._id, formData);
        if (res.success) {
          await loadPrestations(); // Recharger aussi la liste locale
          closeModal();
          setNotice(`« ${formData.title} » est enregistrée.`);
        } else {
          alert(res.message || "L'enregistrement a échoué.");
        }
      } else {
        // Créer via le contexte
        const res = await addPrestationContext(formData);
        if (res.success) {
          await loadPrestations(); // Recharger aussi la liste locale
          closeModal();
          setNotice(`« ${formData.title} » est créée.`);
        } else {
          alert(res.message || 'La création a échoué.');
        }
      }
    } catch (err) {
      alert("L'enregistrement a échoué : " + (err.response?.data?.message || err.message || 'erreur inconnue'));
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer définitivement cette séance ? Sa page disparaîtra du site.')) return;

    try {
      // Supprimer via le contexte pour synchroniser avec le frontend public
      const res = await deletePrestationContext(id);
      if (res.success) {
        await loadPrestations(); // Recharger aussi la liste locale
      } else {
        alert(res.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      alert('Erreur lors de la suppression');
      console.error(err);
    }
  };

  // Gestion des priceDetails (tableau d'objets)
  const addPriceDetail = () => {
    setFormData({
      ...formData,
      priceDetails: [...formData.priceDetails, { sessionType: '', price: 0, deliverables: '', description: '' }]
    });
  };

  const updatePriceDetail = (index, field, value) => {
    const newPriceDetails = [...formData.priceDetails];
    newPriceDetails[index][field] = field === 'price' ? parseFloat(value) || 0 : value;
    setFormData({ ...formData, priceDetails: newPriceDetails });
  };

  const removePriceDetail = (index) => {
    const newPriceDetails = formData.priceDetails.filter((_, i) => i !== index);
    setFormData({ ...formData, priceDetails: newPriceDetails });
  };

  // Gestion des included (tableau de strings)
  const addIncluded = () => {
    setFormData({ ...formData, included: [...formData.included, ''] });
  };

  const updateIncluded = (index, value) => {
    const newIncluded = [...formData.included];
    newIncluded[index] = value;
    setFormData({ ...formData, included: newIncluded });
  };

  const removeIncluded = (index) => {
    const newIncluded = formData.included.filter((_, i) => i !== index);
    setFormData({ ...formData, included: newIncluded });
  };

  if (loading) return <Loader />;

  const set = (key) => (e) => setFormData({ ...formData, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <PageHeader
        eyebrow="Le site"
        title="Séances"
        description="Les séances proposées : textes, photos, formules et tarifs. Chacune a sa propre page sur le site."
        actions={
          <button type="button" onClick={() => openModal()} className="adm-btn-primary">
            <Plus size={16} strokeWidth={1.5} /> Nouvelle séance
          </button>
        }
      />

      {error && <p className="adm-alert-error mb-6">{error}</p>}
      {notice && (
        <p className="adm-alert-success mb-6 flex items-center justify-between gap-4" role="status">
          {notice}
          <button type="button" onClick={() => setNotice(null)} className="text-ink/40 hover:text-ink" aria-label="Fermer">
            <X size={16} />
          </button>
        </p>
      )}

      {prestations.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="Aucune séance pour le moment"
          action={
            <button type="button" onClick={() => openModal()} className="adm-btn-primary">
              <Plus size={16} strokeWidth={1.5} /> Créer la première séance
            </button>
          }
        />
      ) : (
        <ul className="adm-panel divide-y divide-ink/10">
          {prestations.map((prestation) => (
            <li key={prestation._id} className="flex items-center gap-4 sm:gap-5 p-4 sm:p-5">
              <button type="button" onClick={() => openModal(prestation)} className="w-16 sm:w-20 aspect-[4/5] shrink-0 bg-linen overflow-hidden">
                {prestation.mainImage && <img src={getThumbnailUrl(prestation.mainImage)} alt="" className="w-full h-full object-cover" loading="lazy" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <button type="button" onClick={() => openModal(prestation)} className="adm-h3 text-left hover:underline underline-offset-4">
                    {prestation.title}
                  </button>
                  {prestation.featured && <span className="adm-badge">Mise en avant</span>}
                </div>
                <p className="text-sm text-muted mt-1 line-clamp-2 max-w-xl">{prestation.shortDescription}</p>
                <p className="text-sm mt-1.5">{prestation.basePrice}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a href={`/prestation/${prestation.slug}`} target="_blank" rel="noreferrer" className="adm-icon-btn hidden sm:inline-flex" title="Voir la page" aria-label="Voir la page">
                  <ArrowUpRight size={17} strokeWidth={1.5} />
                </a>
                <button type="button" onClick={() => openModal(prestation)} className="adm-btn-secondary adm-btn-sm hidden sm:inline-flex">
                  Modifier
                </button>
                <button type="button" onClick={() => handleDelete(prestation._id)} className="adm-icon-btn hover:text-accent" title="Supprimer" aria-label={`Supprimer ${prestation.title}`}>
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
        eyebrow={currentPrestation ? 'Modifier la séance' : 'Nouvelle séance'}
        title={formData.title || 'Sans titre'}
        size="max-w-4xl"
        footer={
          <>
            <button type="button" onClick={closeModal} className="adm-btn-ghost">
              Annuler
            </button>
            <button type="submit" form="prestation-form" disabled={uploading} className="adm-btn-primary">
              {currentPrestation ? 'Enregistrer' : 'Créer la séance'}
            </button>
          </>
        }
      >
        <form id="prestation-form" onSubmit={handleSubmit} className="space-y-10">
          <section className="space-y-5">
            <h3 className="adm-eyebrow">La séance</h3>
            <div className="grid md:grid-cols-2 gap-5">
              <Field label="Titre *">
                <input type="text" value={formData.title} onChange={set('title')} required className="adm-input" />
              </Field>
              <Field label="Adresse de la page *" help={`maisoncolyne.fr/prestation/${formData.slug || '…'}`}>
                <input type="text" value={formData.slug} onChange={set('slug')} required className="adm-input" />
              </Field>
            </div>
            <Field label="Phrase de présentation *" help="Affichée sous le titre dans la liste des séances.">
              <input type="text" value={formData.shortDescription} onChange={set('shortDescription')} required maxLength={200} className="adm-input" />
            </Field>
            <Field label="Texte de la page *">
              <textarea value={formData.description} onChange={set('description')} required rows={7} className="adm-input" />
            </Field>
            <div className="grid md:grid-cols-2 gap-5">
              <Field label="Prix affiché *">
                <input type="text" value={formData.basePrice} onChange={set('basePrice')} required className="adm-input" placeholder="À partir de 150 €" />
              </Field>
              <Field label="Lieu *">
                <input type="text" value={formData.location} onChange={set('location')} required className="adm-input" placeholder="En studio" />
              </Field>
            </div>
            <label className="flex items-center gap-2.5 text-sm">
              <input type="checkbox" checked={formData.featured} onChange={set('featured')} />
              Mettre cette séance en avant
            </label>
          </section>

          <section className="space-y-5">
            <h3 className="adm-eyebrow">Photos</h3>
            <div className="grid md:grid-cols-[11rem_1fr] gap-6">
              <Field label="Photo principale">
                <div className="relative aspect-[4/5] bg-linen overflow-hidden">
                  {formData.mainImage ? (
                    <>
                      <img src={getThumbnailUrl(formData.mainImage)} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setFormData({ ...formData, mainImage: '' })} className="absolute top-1.5 right-1.5 w-7 h-7 inline-flex items-center justify-center bg-white/90 hover:bg-white" aria-label="Retirer la photo principale">
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <label htmlFor="main-image-upload" className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted cursor-pointer hover:text-ink">
                      <ImagePlus size={22} strokeWidth={1.25} />
                      {uploading ? 'Envoi…' : 'Ajouter'}
                    </label>
                  )}
                  <input type="file" accept="image/*" onChange={handleMainImageUpload} disabled={uploading} className="sr-only" id="main-image-upload" />
                </div>
              </Field>
              <Field label="Galerie de la page" help="Les photos affichées sur la page de la séance.">
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                  {formData.inspirationGallery.map((img, index) => (
                    <div key={`${img}-${index}`} className="relative aspect-square bg-linen overflow-hidden group">
                      <img src={getThumbnailUrl(img)} alt="" className="w-full h-full object-cover" loading="lazy" />
                      <button type="button" onClick={() => removeGalleryImage(index)} className="absolute top-1 right-1 w-6 h-6 inline-flex items-center justify-center bg-white/90 hover:bg-white opacity-100 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity" aria-label="Retirer cette photo">
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  <label htmlFor="gallery-upload" className="aspect-square flex flex-col items-center justify-center gap-1 border border-dashed border-ink/25 text-xs text-muted cursor-pointer hover:border-ink hover:text-ink transition-colors">
                    <Plus size={18} strokeWidth={1.25} />
                    {uploading ? 'Envoi…' : 'Ajouter'}
                  </label>
                  <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} disabled={uploading} className="sr-only" id="gallery-upload" />
                </div>
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="adm-eyebrow">Formules et tarifs</h3>
              <button type="button" onClick={addPriceDetail} className="adm-btn-secondary adm-btn-sm">
                <Plus size={14} strokeWidth={1.5} /> Ajouter une formule
              </button>
            </div>
            {formData.priceDetails.length === 0 && <p className="text-sm text-muted">Aucune formule : seul le prix affiché apparaît sur la page.</p>}
            {formData.priceDetails.map((detail, index) => (
              <div key={index} className="border border-ink/10 bg-white p-4 space-y-3">
                <div className="grid grid-cols-[1fr_8rem_auto] gap-3 items-end">
                  <Field label="Nom de la formule">
                    <input type="text" placeholder="Essence, Signature…" value={detail.sessionType} onChange={(e) => updatePriceDetail(index, 'sessionType', e.target.value)} className="adm-input" />
                  </Field>
                  <Field label="Prix (€)">
                    <input type="number" value={detail.price} onChange={(e) => updatePriceDetail(index, 'price', e.target.value)} className="adm-input" />
                  </Field>
                  <button type="button" onClick={() => removePriceDetail(index)} className="adm-icon-btn h-[46px] hover:text-accent" aria-label="Supprimer cette formule">
                    <Trash2 size={17} strokeWidth={1.5} />
                  </button>
                </div>
                <Field label="Ce qui est livré">
                  <input type="text" placeholder="10 photos soigneusement retouchées" value={detail.deliverables} onChange={(e) => updatePriceDetail(index, 'deliverables', e.target.value)} className="adm-input" />
                </Field>
                <Field label="Détails" help="Une ligne par élément.">
                  <textarea value={detail.description} onChange={(e) => updatePriceDetail(index, 'description', e.target.value)} rows={3} className="adm-input" />
                </Field>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="adm-eyebrow">Toujours compris</h3>
              <button type="button" onClick={addIncluded} className="adm-btn-secondary adm-btn-sm">
                <Plus size={14} strokeWidth={1.5} /> Ajouter un élément
              </button>
            </div>
            <Field label="Titre de la liste sur le site">
              <input type="text" placeholder="Toujours compris" value={formData.includedTitle} onChange={set('includedTitle')} className="adm-input" />
            </Field>
            {formData.included.map((item, index) => (
              <div key={index} className="flex gap-2">
                <input type="text" placeholder="Préparation et accompagnement avant la séance" value={item} onChange={(e) => updateIncluded(index, e.target.value)} className="adm-input flex-1" aria-label={`Élément ${index + 1}`} />
                <button type="button" onClick={() => removeIncluded(index)} className="adm-icon-btn h-[46px] hover:text-accent" aria-label="Supprimer cet élément">
                  <Trash2 size={17} strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </section>
        </form>
      </Modal>
    </>
  );
};

export default PrestationsAdmin;

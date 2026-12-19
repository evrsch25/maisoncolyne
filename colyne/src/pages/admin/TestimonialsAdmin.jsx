import { useState, useEffect } from 'react';
import { testimonialsAPI } from '../../utils/api';
import { Plus, Trash2, MessageSquare } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHeader, Modal, EmptyState, Loader, Field } from '../../components/admin/ui';

const TestimonialsAdmin = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const { prestations } = useData();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    author: '',
    text: '',
    service: '',
    featured: false,
    order: 0,
    active: true
  });

  // Charger les témoignages
  useEffect(() => {
    loadTestimonials();
  }, []);

  const loadTestimonials = async () => {
    try {
      setLoading(true);
      const response = await testimonialsAPI.getAll();
      if (response.success) {
        setTestimonials(response.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des témoignages:', error);
      alert('Erreur lors du chargement des témoignages');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.author.trim() || !formData.text.trim()) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      if (editingId) {
        // Mise à jour
        const response = await testimonialsAPI.update(editingId, formData);
        if (response.success) {
          await loadTestimonials();
          resetForm();
        }
      } else {
        // Création
        const response = await testimonialsAPI.create(formData);
        if (response.success) {
          await loadTestimonials();
          resetForm();
        }
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      alert('Erreur lors de la sauvegarde du témoignage');
    }
  };

  const handleEdit = (testimonial) => {
    setFormData({
      author: testimonial.author,
      text: testimonial.text,
      service: testimonial.service || '',
      featured: testimonial.featured,
      order: testimonial.order,
      active: testimonial.active
    });
    setEditingId(testimonial._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer définitivement ce témoignage ?')) {
      return;
    }

    try {
      const response = await testimonialsAPI.delete(id);
      if (response.success) {
        await loadTestimonials();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression du témoignage');
    }
  };

  const resetForm = () => {
    setFormData({
      author: '',
      text: '',
      service: '',
      featured: false,
      order: 0,
      active: true
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) return <Loader />;

  const openNew = () => {
    resetForm();
    setShowForm(true);
  };
  const services = [...new Set([...prestations.map((p) => p.title), formData.service].filter(Boolean))];
  const sorted = [...testimonials].sort(
    (a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (a.order || 0) - (b.order || 0)
  );

  return (
    <>
      <PageHeader
        eyebrow="Le site"
        title="Témoignages"
        description="Les avis de vos clients, affichés sur l'accueil. Seuls les témoignages visibles apparaissent sur le site."
        actions={
          <button type="button" onClick={openNew} className="adm-btn-primary">
            <Plus size={16} strokeWidth={1.5} /> Nouveau témoignage
          </button>
        }
      />

      {testimonials.length === 0 ? (
        <EmptyState icon={MessageSquare} title="Aucun témoignage pour le moment">
          Copiez ici les avis Google ou les messages de vos clients.
        </EmptyState>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {sorted.map((t) => (
            <article key={t._id} className={`adm-panel p-6 flex flex-col ${t.active ? '' : 'opacity-60'}`}>
              <div className="flex flex-wrap gap-2 mb-4">
                {!t.active && <span className="adm-badge">Masqué</span>}
                {t.featured && <span className="adm-badge">Affiché en premier</span>}
              </div>
              <blockquote className="font-display text-lg leading-snug line-clamp-5 flex-1">« {t.text} »</blockquote>
              <div className="flex items-end justify-between gap-4 mt-5 pt-4 border-t border-ink/10">
                <p className="text-sm">
                  {t.author}
                  {t.service && <span className="block text-xs text-muted">{t.service}</span>}
                </p>
                <div className="flex items-center gap-1 -mr-2">
                  <button type="button" onClick={() => handleEdit(t)} className="adm-btn-secondary adm-btn-sm">
                    Modifier
                  </button>
                  <button type="button" onClick={() => handleDelete(t._id)} className="adm-icon-btn hover:text-accent" title="Supprimer" aria-label={`Supprimer le témoignage de ${t.author}`}>
                    <Trash2 size={17} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={showForm}
        onClose={resetForm}
        eyebrow="Témoignages"
        title={editingId ? 'Modifier le témoignage' : 'Nouveau témoignage'}
        footer={
          <>
            <button type="button" onClick={resetForm} className="adm-btn-ghost">
              Annuler
            </button>
            <button type="submit" form="testimonial-form" className="adm-btn-primary">
              {editingId ? 'Enregistrer' : 'Ajouter'}
            </button>
          </>
        }
      >
        <form id="testimonial-form" onSubmit={handleSubmit} className="space-y-5">
          <Field label="Témoignage *" htmlFor="t-text">
            <textarea id="t-text" name="text" value={formData.text} onChange={handleInputChange} rows={6} className="adm-input" required />
          </Field>
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Nom affiché *" help="Par exemple « Marion C. »" htmlFor="t-author">
              <input id="t-author" type="text" name="author" value={formData.author} onChange={handleInputChange} className="adm-input" required />
            </Field>
            <Field label="Séance" htmlFor="t-service">
              <select id="t-service" name="service" value={formData.service} onChange={handleInputChange} className="adm-input">
                <option value="">Aucune</option>
                {services.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 pt-1">
            <label className="flex items-center gap-2.5 text-sm">
              <input type="checkbox" name="active" checked={formData.active} onChange={handleInputChange} />
              Visible sur le site
            </label>
            <label className="flex items-center gap-2.5 text-sm">
              <input type="checkbox" name="featured" checked={formData.featured} onChange={handleInputChange} />
              Afficher en premier
            </label>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default TestimonialsAdmin;


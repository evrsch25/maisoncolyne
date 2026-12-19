import { useState, useEffect } from 'react';
import { Plus, Trash2, Megaphone } from 'lucide-react';
import { actualitesAPI } from '../../utils/api';
import { PageHeader, Modal, EmptyState, Loader, Field } from '../../components/admin/ui';

const CATEGORIES = ['info', 'nouveauté', 'promotion', 'événement'];

const CATEGORY_LABELS = { info: 'Info', nouveauté: 'Nouveauté', promotion: 'Promotion', événement: 'Événement' };

const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;

const isExpired = (createdAt) => Date.now() - new Date(createdAt).getTime() > TWO_WEEKS_MS;

const formatDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const defaultForm = { title: '', content: '', category: 'info', active: true };

const ActualitesAdmin = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [current, setCurrent] = useState(null);
  const [formData, setFormData] = useState(defaultForm);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const res = await actualitesAPI.getAll();
      if (res.success) setItems(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (item = null) => {
    setCurrent(item);
    setFormData(item
      ? { title: item.title, content: item.content, category: item.category, active: item.active }
      : defaultForm
    );
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setCurrent(null); setFormData(defaultForm); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (current) {
        await actualitesAPI.update(current._id, formData);
      } else {
        await actualitesAPI.create(formData);
      }
      await loadData();
      closeModal();
    } catch (err) {
      alert('Erreur lors de l\'enregistrement');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette actualité ?')) return;
    try {
      await actualitesAPI.delete(id);
      await loadData();
    } catch {
      alert('Erreur lors de la suppression');
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <PageHeader
        eyebrow="Le site"
        title="Actualités"
        description="Une annonce courte, affichée en fenêtre à l'arrivée sur le site pendant deux semaines : une date libérée, une offre, une nouvelle."
        actions={
          <button type="button" onClick={() => openModal()} className="adm-btn-primary">
            <Plus size={16} strokeWidth={1.5} /> Nouvelle actualité
          </button>
        }
      />

      {items.length === 0 ? (
        <EmptyState icon={Megaphone} title="Aucune actualité pour le moment" />
      ) : (
        <ul className="adm-panel divide-y divide-ink/10">
          {items.map((item) => {
            const expired = isExpired(item.createdAt);
            const live = item.active && !expired;
            return (
              <li key={item._id} className="flex items-start gap-5 p-5">
                <span className={`mt-2 w-2 h-2 rounded-full shrink-0 ${live ? 'bg-[#4F6B4A]' : 'bg-ink/20'}`} aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="adm-badge">{CATEGORY_LABELS[item.category] || item.category}</span>
                    <span className="text-xs text-muted">
                      {live
                        ? `En ligne jusqu'au ${formatDate(new Date(new Date(item.createdAt).getTime() + TWO_WEEKS_MS))}`
                        : !item.active
                          ? 'Masquée'
                          : `Terminée · publiée le ${formatDate(item.createdAt)}`}
                    </span>
                  </div>
                  <button type="button" onClick={() => openModal(item)} className="adm-h3 text-left hover:underline underline-offset-4">
                    {item.title}
                  </button>
                  <p className="text-sm text-muted mt-1 line-clamp-2 whitespace-pre-line">{item.content}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => openModal(item)} className="adm-btn-secondary adm-btn-sm">
                    Modifier
                  </button>
                  <button type="button" onClick={() => handleDelete(item._id)} className="adm-icon-btn hover:text-accent" title="Supprimer" aria-label={`Supprimer ${item.title}`}>
                    <Trash2 size={17} strokeWidth={1.5} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={showModal}
        onClose={closeModal}
        eyebrow="Actualités"
        title={current ? "Modifier l'actualité" : 'Nouvelle actualité'}
        size="max-w-xl"
        footer={
          <>
            <button type="button" onClick={closeModal} className="adm-btn-ghost">
              Annuler
            </button>
            <button type="submit" form="actu-form" className="adm-btn-primary">
              {current ? 'Enregistrer' : 'Publier'}
            </button>
          </>
        }
      >
        <form id="actu-form" onSubmit={handleSubmit} className="space-y-5">
          <Field label="Titre *" htmlFor="actu-title">
            <input id="actu-title" type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required className="adm-input" placeholder="Deux dates libérées en mars" />
          </Field>
          <Field label="Texte *" htmlFor="actu-content">
            <textarea id="actu-content" value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} required rows={5} className="adm-input" />
          </Field>
          <Field label="Catégorie" htmlFor="actu-cat">
            <select id="actu-cat" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="adm-input">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c] || c}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" checked={formData.active} onChange={(e) => setFormData({ ...formData, active: e.target.checked })} />
            Visible sur le site
          </label>
        </form>
      </Modal>
    </>
  );
};

export default ActualitesAdmin;

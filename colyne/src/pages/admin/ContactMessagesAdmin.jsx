import { useEffect, useState } from 'react';
import { contactAPI } from '../../utils/api';
import { ArrowLeft, Mail, Phone, Trash2, Check, Archive, Inbox } from 'lucide-react';
import { PageHeader, EmptyState } from '../../components/admin/ui';

const STATUSES = [
  ['all', 'Tous'],
  ['nouveau', 'Non lus'],
  ['lu', 'Lus'],
  ['traite', 'Traités'],
  ['archive', 'Archivés'],
];

const statusLabels = { nouveau: 'Non lu', lu: 'Lu', traite: 'Traité', archive: 'Archivé' };

const ContactMessagesAdmin = () => {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [isProcessing, setIsProcessing] = useState(false);

  const loadMessages = async () => {
    setError(null);
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const response = await contactAPI.getAll(params);
      if (response.success) {
        const list = response.data;
        setMessages(list);
        setSelectedMessage((prev) => {
          if (!prev) return prev;
          const updated = list.find((item) => item._id === prev._id);
          return updated || prev;
        });
      }
    } catch (err) {
      setError('Impossible de charger les messages pour le moment.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [filterStatus]);

  const handleSelectMessage = async (message) => {
    setSelectedMessage(message);

    if (message.status === 'nouveau') {
      try {
        await contactAPI.updateStatus(message._id, { status: 'lu' });
        loadMessages();
      } catch (err) {
        console.error('Erreur lors de la mise à jour du statut:', err);
      }
    }
  };

  const handleStatusChange = async (id, status) => {
    setIsProcessing(true);
    try {
      await contactAPI.updateStatus(id, { status });
      if (selectedMessage?._id === id) {
        setSelectedMessage((prev) => (prev ? { ...prev, status } : prev));
      }
      await loadMessages();
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut:', err);
      setError('Impossible de mettre à jour le statut.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer définitivement ce message ?')) {
      return;
    }

    setIsProcessing(true);
    try {
      await contactAPI.delete(id);
      if (selectedMessage?._id === id) {
        setSelectedMessage(null);
      }
      await loadMessages();
    } catch (err) {
      console.error('Erreur lors de la suppression du message:', err);
      setError('Impossible de supprimer le message.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDateTime = (date) =>
    date ? new Date(date).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : '—';

  const formatShort = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toDateString() === new Date().toDateString()
      ? d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  const sel = selectedMessage;
  const replyHref = sel
    ? `mailto:${sel.email}?subject=${encodeURIComponent(`Votre demande : ${sel.serviceType || 'Maison Colyne'}`)}&body=${encodeURIComponent(`Bonjour ${sel.firstName},\n\n`)}`
    : '';

  return (
    <>
      <PageHeader
        eyebrow="Boîte de réception"
        title="Messages"
        description="Les demandes envoyées depuis le formulaire de contact du site. Un message ouvert passe en « lu »."
      >
        <nav className="mt-8 -mb-8 flex gap-7 overflow-x-auto" aria-label="Filtrer les messages">
          {STATUSES.map(([value, label]) => (
            <button key={value} type="button" onClick={() => setFilterStatus(value)} className={filterStatus === value ? 'adm-tab-active' : 'adm-tab'}>
              {label}
            </button>
          ))}
        </nav>
      </PageHeader>

      {error && <p className="adm-alert-error mb-6">{error}</p>}

      {!loading && messages.length === 0 ? (
        <EmptyState icon={Inbox} title={filterStatus === 'all' ? 'Aucun message pour le moment' : 'Aucun message ici'}>
          {filterStatus === 'all' && 'Les demandes du formulaire de contact arriveront ici, et par e-mail.'}
        </EmptyState>
      ) : (
        <div className="adm-panel grid grid-cols-1 lg:grid-cols-[22rem_minmax(0,1fr)] min-h-[32rem]">
          {/* Liste */}
          <ul className={`min-w-0 divide-y divide-ink/10 lg:border-r border-ink/10 lg:max-h-[75vh] lg:overflow-y-auto ${sel ? 'hidden lg:block' : ''}`}>
            {loading && <li className="p-6 text-sm text-muted">Chargement…</li>}
            {messages.map((m) => {
              const unread = m.status === 'nouveau';
              const active = sel?._id === m._id;
              return (
                <li key={m._id}>
                  <button
                    type="button"
                    onClick={() => handleSelectMessage(m)}
                    className={`w-full text-left px-5 py-4 flex gap-3 transition-colors ${active ? 'bg-ivory' : 'hover:bg-ivory/60'}`}
                  >
                    <span className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${unread ? 'bg-accent' : 'bg-transparent'}`} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className={`truncate ${unread ? 'font-medium' : ''}`}>
                          {m.firstName} {m.lastName}
                        </span>
                        <span className="text-xs text-muted shrink-0">{formatShort(m.createdAt)}</span>
                      </span>
                      <span className="block text-sm truncate mt-0.5">{m.serviceType}</span>
                      <span className="block text-sm text-muted truncate">{m.message}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Lecture */}
          <div className={sel ? 'min-w-0' : 'hidden lg:flex items-center justify-center'}>
            {sel ? (
              <article className="p-6 sm:p-8">
                <button type="button" onClick={() => setSelectedMessage(null)} className="lg:hidden inline-flex items-center gap-2 text-sm text-muted hover:text-ink mb-6">
                  <ArrowLeft size={16} strokeWidth={1.5} /> Tous les messages
                </button>

                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-ink/10">
                  <div>
                    <p className="adm-eyebrow mb-2">{sel.serviceType}</p>
                    <h2 className="adm-h2 text-3xl">
                      {sel.firstName} {sel.lastName}
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      Reçu le {formatDateTime(sel.createdAt)} · {statusLabels[sel.status] || sel.status}
                    </p>
                  </div>
                  <a href={replyHref} className="adm-btn-primary">
                    <Mail size={16} strokeWidth={1.5} /> Répondre
                  </a>
                </div>

                <dl className="grid sm:grid-cols-3 gap-5 py-6 border-b border-ink/10 text-sm">
                  <div>
                    <dt className="adm-eyebrow mb-1">E-mail</dt>
                    <dd className="break-all">
                      <a href={`mailto:${sel.email}`} className="hover:underline underline-offset-4">
                        {sel.email}
                      </a>
                    </dd>
                  </div>
                  {sel.phone && (
                    <div>
                      <dt className="adm-eyebrow mb-1">Téléphone</dt>
                      <dd>
                        <a href={`tel:${sel.phone}`} className="inline-flex items-center gap-1.5 hover:underline underline-offset-4">
                          <Phone size={13} strokeWidth={1.5} /> {sel.phone}
                        </a>
                      </dd>
                    </div>
                  )}
                  {sel.preferredDate && (
                    <div>
                      <dt className="adm-eyebrow mb-1">Date souhaitée</dt>
                      <dd>{new Date(sel.preferredDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
                    </div>
                  )}
                </dl>

                <p className="py-8 text-[16px] leading-relaxed whitespace-pre-line max-w-2xl">{sel.message}</p>

                <div className="flex flex-wrap gap-2 pt-6 border-t border-ink/10">
                  {sel.status !== 'traite' && (
                    <button type="button" disabled={isProcessing} onClick={() => handleStatusChange(sel._id, 'traite')} className="adm-btn-secondary">
                      <Check size={16} strokeWidth={1.5} /> Marquer comme traité
                    </button>
                  )}
                  {sel.status !== 'archive' && (
                    <button type="button" disabled={isProcessing} onClick={() => handleStatusChange(sel._id, 'archive')} className="adm-btn-secondary">
                      <Archive size={16} strokeWidth={1.5} /> Archiver
                    </button>
                  )}
                  <button type="button" disabled={isProcessing} onClick={() => handleDelete(sel._id)} className="adm-btn-ghost hover:text-accent ml-auto">
                    <Trash2 size={16} strokeWidth={1.5} /> Supprimer
                  </button>
                </div>
              </article>
            ) : (
              <p className="text-sm text-muted p-10 text-center">Choisissez un message pour le lire.</p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ContactMessagesAdmin;

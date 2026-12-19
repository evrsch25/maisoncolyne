import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, PenLine, ImagePlus, FileText, Palette } from 'lucide-react';
import { prestationsAPI, blogAPI, portfolioAPI, contactAPI, testimonialsAPI, actualitesAPI, getThumbnailUrl } from '../../utils/api';
import { PageHeader, Panel } from '../../components/admin/ui';

const formatDate = (date, withYear = true) =>
  date
    ? new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(withYear && { year: 'numeric' }) })
    : '';

const SHORTCUTS = [
  { to: '/admin/contenu', icon: PenLine, label: 'Modifier un texte ou une photo du site' },
  { to: '/admin/portfolio', icon: ImagePlus, label: 'Ajouter des photos au portfolio' },
  { to: '/admin/blog', icon: FileText, label: 'Écrire un article du journal' },
  { to: '/admin/apparence', icon: Palette, label: 'Changer les couleurs du site' },
];

const ShortcutIcon = ({ icon }) => {
  const Icon = icon;
  return <Icon size={17} strokeWidth={1.5} className="text-ink/50 shrink-0" />;
};

const Stat = ({ to, value, label, note }) => (
  <Link to={to} className="group block py-6 sm:py-2 sm:px-6 sm:first:pl-0 border-b border-ink/10 sm:border-b-0 sm:border-l sm:first:border-l-0">
    <p className="font-display text-5xl leading-none">{value ?? '–'}</p>
    <p className="mt-3 text-sm text-ink/80 group-hover:underline underline-offset-4">{label}</p>
    {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
  </Link>
);

const SeeAll = ({ to, children = 'Tout voir' }) => (
  <Link to={to} className="inline-flex items-center gap-1.5 text-sm text-ink/70 hover:text-ink">
    {children} <ArrowRight size={14} strokeWidth={1.5} />
  </Link>
);

const Dashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      prestationsAPI.getAll(),
      blogAPI.getAll(),
      portfolioAPI.getAll(),
      contactAPI.getAll(),
      testimonialsAPI.getAll(),
      actualitesAPI.getAll(),
    ]).then((results) => {
      const [prestations, blog, portfolio, contacts, testimonials, actualites] = results.map((r) => r.value?.data || []);
      setData({ prestations, blog, portfolio, contacts, testimonials, actualites });
    });
  }, []);

  const byDate = (list) => [...(list || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const unread = data?.contacts.filter((c) => c.status === 'nouveau') || [];
  const recentMessages = byDate(data?.contacts).slice(0, 5);
  const recentPosts = byDate(data?.blog).slice(0, 4);
  const photos = data?.portfolio || [];
  const hour = new Date().getHours();
  const greeting = hour >= 18 ? 'Bonsoir' : 'Bonjour';
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageHeader
        eyebrow={today}
        title={`${greeting}, Colyne`}
        description={
          !data
            ? ' '
            : unread.length
              ? `Vous avez ${unread.length} nouveau${unread.length > 1 ? 'x' : ''} message${unread.length > 1 ? 's' : ''} à lire.`
              : 'Aucun nouveau message. Tout est à jour.'
        }
        actions={
          <a href="/" target="_blank" rel="noreferrer" className="adm-btn-secondary">
            Voir le site <ArrowUpRight size={16} strokeWidth={1.5} />
          </a>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 sm:gap-x-0 mb-12">
        <Stat to="/admin/messages" value={data?.contacts.length} label="Messages" note={unread.length ? `dont ${unread.length} non lu${unread.length > 1 ? 's' : ''}` : null} />
        <Stat to="/admin/portfolio" value={data && photos.length} label="Photos au portfolio" note={data ? `${photos.filter((p) => p.titree).length} primées` : null} />
        <Stat to="/admin/prestations" value={data?.prestations.length} label="Séances proposées" />
        <Stat to="/admin/blog" value={data?.blog.filter((a) => a.published !== false).length} label="Articles publiés" />
      </div>

      <div className="grid lg:grid-cols-5 gap-6 mb-6">
        <Panel title="Derniers messages" actions={<SeeAll to="/admin/messages" />} className="lg:col-span-3" bodyClassName="px-6 pb-3 pt-4">
          {!data ? (
            <p className="py-6 text-sm text-muted">Chargement…</p>
          ) : recentMessages.length === 0 ? (
            <p className="py-6 text-sm text-muted">Aucun message pour le moment. Les demandes du formulaire de contact arriveront ici.</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {recentMessages.map((m) => (
                <li key={m._id}>
                  <Link to="/admin/messages" className="flex items-baseline gap-4 py-3.5 group">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 self-center ${m.status === 'nouveau' ? 'bg-accent' : 'bg-transparent'}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate ${m.status === 'nouveau' ? 'font-medium' : ''} group-hover:underline underline-offset-4`}>
                        {m.firstName} {m.lastName}
                      </span>
                      <span className="block text-sm text-muted truncate">{m.serviceType}</span>
                    </span>
                    <span className="text-xs text-muted shrink-0">{formatDate(m.createdAt, false)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Raccourcis" className="lg:col-span-2" bodyClassName="px-6 pb-3 pt-4">
          <ul className="divide-y divide-ink/10">
            {SHORTCUTS.map(({ to, icon, label }) => (
              <li key={to}>
                <Link to={to} className="flex items-center gap-3 py-3.5 group">
                  <ShortcutIcon icon={icon} />
                  <span className="flex-1 text-[15px] group-hover:underline underline-offset-4">{label}</span>
                  <ArrowRight size={15} strokeWidth={1.5} className="text-ink/30 group-hover:text-ink transition-colors" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Panel title="Portfolio" actions={<SeeAll to="/admin/portfolio">Gérer</SeeAll>} className="lg:col-span-3">
          {photos.length === 0 ? (
            <p className="text-sm text-muted">{data ? 'Aucune photo pour le moment.' : 'Chargement…'}</p>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
              {photos.slice(0, 11).map((photo) => (
                <div key={photo._id} className="aspect-square bg-linen overflow-hidden">
                  <img src={getThumbnailUrl(photo.image)} alt="" className="w-full h-full object-cover" loading="lazy" />
                </div>
              ))}
              {photos.length > 11 && (
                <Link
                  to="/admin/portfolio"
                  className="aspect-square flex items-center justify-center border border-ink/15 text-sm text-muted hover:text-ink hover:border-ink transition-colors"
                >
                  +{photos.length - 11}
                </Link>
              )}
            </div>
          )}
        </Panel>

        <Panel title="Journal" actions={<SeeAll to="/admin/blog" />} className="lg:col-span-2" bodyClassName="px-6 pb-3 pt-4">
          {recentPosts.length === 0 ? (
            <p className="py-6 text-sm text-muted">{data ? 'Aucun article pour le moment.' : 'Chargement…'}</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {recentPosts.map((post) => (
                <li key={post._id} className="flex items-center gap-3 py-3">
                  <div className="w-11 h-11 bg-linen overflow-hidden shrink-0">
                    {post.mainImage && <img src={getThumbnailUrl(post.mainImage)} alt="" className="w-full h-full object-cover" loading="lazy" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] truncate">{post.title}</p>
                    <p className="text-xs text-muted">
                      {post.published === false ? 'Brouillon' : formatDate(post.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
};

export default Dashboard;

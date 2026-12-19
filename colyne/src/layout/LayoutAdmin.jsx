import { useEffect, useState } from 'react';
import { Navigate, Outlet, NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Image,
  LogOut,
  Menu,
  X,
  MessageSquare,
  Mail,
  Megaphone,
  PenLine,
  Palette,
  Camera,
  Scale,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { contactAPI } from '../utils/api';

const MENU = [
  {
    group: null,
    items: [
      { path: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
      { path: '/admin/messages', label: 'Messages', icon: Mail, badge: 'messages' },
    ],
  },
  {
    group: 'Le site',
    items: [
      { path: '/admin/contenu', label: 'Contenu du site', icon: PenLine },
      { path: '/admin/prestations', label: 'Séances', icon: Camera },
      { path: '/admin/portfolio', label: 'Portfolio', icon: Image },
      { path: '/admin/blog', label: 'Journal', icon: FileText },
      { path: '/admin/testimonials', label: 'Témoignages', icon: MessageSquare },
      { path: '/admin/actualites', label: 'Actualités', icon: Megaphone },
    ],
  },
  {
    group: 'Réglages',
    items: [
      { path: '/admin/apparence', label: 'Apparence', icon: Palette },
      { path: '/admin/pages-legales', label: 'Pages légales', icon: Scale },
    ],
  },
];

const NavIcon = ({ icon }) => {
  const Icon = icon;
  return <Icon size={17} strokeWidth={1.5} className="shrink-0" />;
};

const navClass = ({ isActive }) =>
  `group flex items-center gap-3 px-3 py-2 text-[14px] transition-colors ${
    isActive ? 'bg-ivory/10 text-ivory' : 'text-ivory/60 hover:text-ivory hover:bg-ivory/5'
  }`;

const LayoutAdmin = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const location = useLocation();

  // Ferme le menu mobile à chaque changement d'écran.
  useEffect(() => setOpen(false), [location.pathname]);

  // Nombre de messages non lus, rafraîchi à chaque changement d'écran.
  useEffect(() => {
    if (!isAuthenticated) return;
    contactAPI
      .getAll()
      .then((res) => setUnread((res.data || []).filter((m) => m.status === 'nouveau').length))
      .catch(() => {});
  }, [isAuthenticated, location.pathname]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-7 pb-8">
        <Link to="/admin" className="block">
          <span className="masthead block text-[1.65rem] text-ivory">Maison Colyne</span>
          <span className="adm-eyebrow block mt-2 text-ivory/45">Administration</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-7" aria-label="Administration">
        {MENU.map(({ group, items }) => (
          <div key={group || 'main'}>
            {group && <p className="adm-eyebrow px-3 mb-2 text-ivory/35">{group}</p>}
            <ul className="space-y-0.5">
              {items.map(({ path, label, icon, end, badge }) => (
                <li key={path}>
                  <NavLink to={path} end={end} className={navClass}>
                    <NavIcon icon={icon} />
                    <span className="flex-1">{label}</span>
                    {badge === 'messages' && unread > 0 && (
                      <span className="min-w-5 h-5 px-1.5 inline-flex items-center justify-center text-[11px] bg-ivory text-ink rounded-full">
                        {unread}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-3 py-5 mt-6 border-t border-ivory/10 space-y-0.5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 px-3 py-2 text-[14px] text-ivory/60 hover:text-ivory hover:bg-ivory/5 transition-colors"
        >
          <ArrowUpRight size={17} strokeWidth={1.5} />
          Voir le site
        </a>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 text-[14px] text-ivory/60 hover:text-ivory hover:bg-ivory/5 transition-colors"
        >
          <LogOut size={17} strokeWidth={1.5} />
          Se déconnecter
        </button>
        {user?.email && <p className="px-3 pt-3 text-xs text-ivory/35 truncate">{user.email}</p>}
      </div>
    </div>
  );

  return (
    <div className="admin min-h-screen">
      {/* Barre du haut, mobile et tablette */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-ink text-ivory flex items-center justify-between px-4">
        <Link to="/admin" className="masthead text-lg">
          Maison Colyne
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative w-10 h-10 -mr-2 inline-flex items-center justify-center"
          aria-label="Ouvrir le menu"
        >
          <Menu size={22} strokeWidth={1.5} />
          {unread > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-ivory" />}
        </button>
      </header>

      {/* Menu latéral : fixe sur ordinateur, tiroir sur mobile */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64 bg-ink">{sidebar}</aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-ink">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-5 right-3 w-10 h-10 inline-flex items-center justify-center text-ivory/70 hover:text-ivory"
              aria-label="Fermer le menu"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12 pb-32">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default LayoutAdmin;

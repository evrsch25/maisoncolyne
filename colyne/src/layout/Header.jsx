import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { mediaStaticAPI, getImageUrl } from '../utils/api';
import { useData } from '../context/DataContext';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [logo, setLogo] = useState(null);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const { prestations } = useData();

  useEffect(() => {
    loadLogo();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 10) {
        setVisible(true);
      } else if (currentY > lastScrollY.current) {
        setVisible(false);
        setIsMenuOpen(false);
      } else {
        setVisible(true);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const loadLogo = async () => {
    try {
      const response = await mediaStaticAPI.getByPageLocation('accueil', 'logo');
      if (response.success && response.data.length > 0) {
        const logoData = response.data[0];
        setLogo(logoData);

        const faviconUrl = getImageUrl(logoData.image);
        let link = document.querySelector("link[rel~='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.href = faviconUrl;
      }
    } catch (error) {
      console.error('Erreur lors du chargement du logo:', error);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    setActiveSubmenu(null);
  };

  const prestationsSubmenu = useMemo(() => {
    if (prestations && prestations.length > 0) {
      return prestations.map((prestation) => ({
        path: `/prestation/${prestation.slug}`,
        label: prestation.title || prestation.name || 'Prestation'
      }));
    }
    return [
      { path: '/prestation/seance-grossesse', label: 'Séance Grossesse' },
      { path: '/prestation/nouveau-ne', label: 'Nouveau-né' },
      { path: '/prestation/famille', label: 'Portrait Famille' },
      { path: '/prestation/portrait-individuel', label: 'Portrait Individuel' },
      { path: '/prestation/mariage', label: 'Mariage' }
    ];
  }, [prestations]);

  const menuItems = [
    { path: '/', label: 'Accueil' },
    { path: '/prestations', label: 'Prestations', submenu: prestationsSubmenu },
    { path: '/portfolio', label: 'Portfolio' },
    { path: '/a-propos', label: 'À propos' },
    { path: '/blog', label: 'Blog' },
    { path: '/contact', label: 'Contact' },
  ];

  const leftMenuItems = menuItems.slice(0, 3);
  const rightMenuItems = menuItems.slice(3);

  const navLinkClass = ({ isActive }) =>
    `text-[11px] sm:text-xs uppercase tracking-editorial font-medium transition-colors duration-300 ${
      isActive ? 'text-accent' : 'text-ink hover:text-accent'
    }`;

  const Wordmark = () => (
    <span className="inline-flex flex-col items-center">
      <span className="font-masthead text-[1.65rem] sm:text-3xl lg:text-[2.75rem] text-ink">
        Maison Colyne
      </span>
      <span className="mt-1.5 h-px w-10 bg-accent" aria-hidden="true" />
    </span>
  );

  const LogoBlock = ({ className = '' }) => (
    <Link to="/" className={`flex items-center ${className}`} onClick={() => setIsMenuOpen(false)}>
      {logo ? (
        <img
          src={getImageUrl(logo.image)}
          alt={logo.alt || 'Maison Colyne'}
          className="h-14 sm:h-20 lg:h-24 w-auto object-contain"
        />
      ) : (
        <Wordmark />
      )}
    </Link>
  );

  return (
    <header
      className="sticky top-0 z-50 transition-transform duration-300 border-b border-ink/10"
      style={{
        backgroundColor: 'var(--color-ivory)',
        transform: visible ? 'translateY(0)' : 'translateY(-100%)',
      }}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-20 sm:h-28 lg:h-36">
          {/* Nav gauche — desktop */}
          <nav className="hidden lg:flex items-center gap-8 flex-1 justify-end">
            {leftMenuItems.map((item) => (
              <div
                key={item.path}
                className="relative"
                onMouseEnter={() => item.submenu && setActiveSubmenu(item.path)}
                onMouseLeave={() => setActiveSubmenu(null)}
              >
                <NavLink to={item.path} className={navLinkClass}>
                  {item.label}
                </NavLink>
                {item.submenu && activeSubmenu === item.path && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 mt-0 w-56 bg-ivory border border-ink/10 py-3 z-50"
                  >
                    {item.submenu.map((subItem) => (
                      <Link
                        key={subItem.path}
                        to={subItem.path}
                        className="block px-4 py-2 text-xs uppercase tracking-editorial text-ink hover:text-accent transition-colors"
                      >
                        {subItem.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </div>
            ))}
          </nav>

          {/* Logo unique : desktop centré, mobile à gauche */}
          <LogoBlock className="hidden lg:flex mx-10" />
          <LogoBlock className="lg:hidden" />

          {/* Nav droite — desktop */}
          <nav className="hidden lg:flex items-center gap-8 flex-1 justify-start">
            {rightMenuItems.map((item) => (
              <NavLink key={item.path} to={item.path} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Menu mobile */}
          <button
            onClick={toggleMenu}
            className="lg:hidden text-ink hover:text-accent transition-colors p-2"
            aria-label="Menu"
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-ivory border-t border-ink/10 max-h-[calc(100vh-5rem)] overflow-y-auto"
          >
            <nav className="container-custom py-6 space-y-1">
              {menuItems.map((item) => (
                <div key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={() => !item.submenu && toggleMenu()}
                    className={({ isActive }) =>
                      `block py-3 text-xs uppercase tracking-editorial ${
                        isActive ? 'text-accent' : 'text-ink'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                  {item.submenu && (
                    <div className="ml-4 mb-2 space-y-1 border-l border-ink/10 pl-4">
                      {item.submenu.map((subItem) => (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          onClick={toggleMenu}
                          className="block py-2 text-[11px] uppercase tracking-editorial text-muted hover:text-accent"
                        >
                          {subItem.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;

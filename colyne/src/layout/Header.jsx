import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import useContent from '../hooks/useContent';

// Intitulés modifiables dans l'admin : Contenu du site > Menu & pied de page
const LEFT = [
  { path: '/portfolio', key: 'texts.navPortfolio' },
  { path: '/prestations', key: 'texts.navSeances' },
];
const RIGHT = [
  { path: '/a-propos', key: 'texts.navAbout' },
  { path: '/blog', key: 'texts.navJournal' },
  { path: '/contact', key: 'texts.navContact' },
];

const navLinkClass = ({ isActive }) =>
  `text-[15px] underline-offset-8 decoration-1 hover:underline ${isActive ? 'underline' : ''}`;

const Header = () => {
  const { pathname } = useLocation();
  const { text } = useContent();
  const isHome = pathname === '/';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [onCover, setOnCover] = useState(isHome);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setOnCover(isHome && y < window.innerHeight - 80);
      setVisible(y < 10 || y < lastScrollY.current);
      lastScrollY.current = y;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setIsMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isMenuOpen]);

  // Sur la couverture, le grand titre porte déjà le nom : on ne le répète pas.
  const tone = isMenuOpen
    ? 'bg-ink text-ivory'
    : onCover
      ? 'text-ivory'
      : 'bg-ivory text-ink border-b border-ink/15';

  return (
    <>
      <header
        className={`${isHome ? 'fixed' : 'sticky'} top-0 inset-x-0 z-50 transition-transform duration-300 ${tone} ${
          visible || isMenuOpen ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="gutter h-16 lg:h-20 grid grid-cols-[1fr_auto_1fr] items-center">
          <nav className="hidden lg:flex gap-8" aria-label="Navigation principale">
            {LEFT.map(({ path, key }) => (
              <NavLink key={path} to={path} className={navLinkClass}>{text(key)}</NavLink>
            ))}
          </nav>

          <Link
            to="/"
            className={`masthead opsz-small col-start-1 lg:col-start-2 row-start-1 text-[1.6rem] lg:text-[2.1rem] whitespace-nowrap ${
              onCover || isMenuOpen ? 'invisible' : ''
            }`}
          >
            {text('site.name')}
          </Link>

          <nav className="hidden lg:flex gap-8 justify-end lg:col-start-3" aria-label="Navigation secondaire">
            {RIGHT.map(({ path, key }) => (
              <NavLink key={path} to={path} className={navLinkClass}>{text(key)}</NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden col-start-3 row-start-1 justify-self-end p-3 -mr-3"
            aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={26} strokeWidth={1.5} /> : <Menu size={26} strokeWidth={1.5} />}
          </button>
        </div>
      </header>

      {isMenuOpen && (
        <nav
          className="lg:hidden fixed inset-0 z-40 bg-ink text-ivory gutter pt-24 pb-10 overflow-y-auto animate-fade-in flex flex-col justify-end"
          aria-label="Menu"
        >
          {[{ path: '/', key: 'texts.navHome' }, ...LEFT, ...RIGHT].map(({ path, key }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setIsMenuOpen(false)}
              className={({ isActive }) =>
                `font-display text-[13vw] sm:text-7xl leading-[1.12] tracking-tight ${isActive ? 'italic' : ''}`
              }
            >
              {text(key)}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
};

export default Header;

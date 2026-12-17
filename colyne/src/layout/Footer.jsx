import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, Phone, MapPin, ChevronUp } from 'lucide-react';
import { useMemo } from 'react';
import { useData } from '../context/DataContext';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { prestations, config } = useData();

  const prestationsLinks = useMemo(() => {
    if (prestations && prestations.length > 0) {
      return prestations.map((prestation) => ({
        slug: prestation.slug,
        title: prestation.title || prestation.name || 'Prestation'
      }));
    }
    return [
      { slug: 'seance-grossesse', title: 'Séance Grossesse' },
      { slug: 'nouveau-ne', title: 'Nouveau-né' },
      { slug: 'famille', title: 'Portrait Famille' },
      { slug: 'portrait-individuel', title: 'Portrait Individuel' },
      { slug: 'mariage', title: 'Mariage' }
    ];
  }, [prestations]);

  const address = config?.contact?.address || '1840 route d\'Aquitaine, 24580 Rouffignac-Saint-Cernin-De-Reilhac';
  const phone = config?.contact?.phone || '+33 6 67 91 47 07';
  const email = config?.contact?.email || 'maisoncolyne@gmail.com';

  return (
    <footer className="bg-ink text-ivory">
      <div className="container-custom py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          <div>
            <h3 className="font-display text-2xl mb-3 text-ivory">Maison Colyne</h3>
            <p className="text-sm text-ivory/70 leading-relaxed mb-6">
              Portrait féminin, maternité & famille
            </p>
            <div className="flex gap-4">
              <a
                href={config?.social?.instagram || 'https://www.instagram.com/maison_colyne'}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/70 hover:text-ivory transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href={config?.social?.facebook || 'https://www.facebook.com/profile.php?id=100088668435009'}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/70 hover:text-ivory transition-colors"
                aria-label="Facebook"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] uppercase tracking-editorial text-ivory/50 mb-4">Navigation</h3>
            <ul className="space-y-2 text-sm">
              {[
                ['/', 'Accueil'],
                ['/prestations', 'Prestations'],
                ['/portfolio', 'Portfolio'],
                ['/a-propos', 'À propos'],
                ['/blog', 'Blog'],
                ['/contact', 'Contact'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-ivory/80 hover:text-ivory transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] uppercase tracking-editorial text-ivory/50 mb-4">Prestations</h3>
            <ul className="space-y-2 text-sm">
              {prestationsLinks.map(({ slug, title }) => (
                <li key={slug}>
                  <Link to={`/prestation/${slug}`} className="text-ivory/80 hover:text-ivory transition-colors">
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] uppercase tracking-editorial text-ivory/50 mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-1 flex-shrink-0 text-ivory/50" />
                <span className="text-ivory/80">{address}</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone size={14} className="mt-1 flex-shrink-0 text-ivory/50" />
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="text-ivory/80 hover:text-ivory transition-colors">
                  {phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail size={14} className="mt-1 flex-shrink-0 text-ivory/50" />
                <a href={`mailto:${email}`} className="text-ivory/80 hover:text-ivory transition-colors break-all">
                  {email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-custom py-5 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-ivory/50">
          <p>© {currentYear} Maison Colyne. Tous droits réservés.</p>
          <div className="flex flex-wrap justify-center gap-5">
            <Link to="/mentions-legales" className="hover:text-ivory transition-colors">Mentions légales</Link>
            <Link to="/politique-confidentialite" className="hover:text-ivory transition-colors">Confidentialité</Link>
            <Link to="/cgv" className="hover:text-ivory transition-colors">CGV</Link>
          </div>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 hover:text-ivory transition-colors"
            aria-label="Retour en haut"
          >
            <span>Haut de page</span>
            <ChevronUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

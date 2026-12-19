import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { byEditorialOrder, shortTitle } from '../utils/prestations';

const Footer = () => {
  const { prestations, config } = useData();

  const address = config?.contact?.address || "1840 route d'Aquitaine, 24580 Rouffignac-Saint-Cernin-De-Reilhac";
  const phone = config?.contact?.phone || '+33 6 67 91 47 07';
  const email = config?.contact?.email || 'maisoncolyne@gmail.com';
  const instagram = config?.social?.instagram || 'https://www.instagram.com/maison_colyne';
  const facebook = config?.social?.facebook || 'https://www.facebook.com/profile.php?id=100088668435009';

  return (
    <footer className="bg-ink text-ivory overflow-hidden">
      <div className="gutter pt-16 lg:pt-24 grid gap-12 md:grid-cols-12 text-[15px] leading-relaxed">
        <p className="md:col-span-5 font-display text-3xl lg:text-4xl leading-tight max-w-sm">
          Portrait féminin, maternité & famille
        </p>

        <ul className="md:col-span-3 space-y-1">
          {byEditorialOrder(prestations).map((p) => (
            <li key={p.slug}>
              <Link to={`/prestation/${p.slug}`} className="hover:underline underline-offset-4">{shortTitle(p.title)}</Link>
            </li>
          ))}
          <li>
            <Link to="/prestations#cartes-cadeaux" className="hover:underline underline-offset-4">Cartes cadeaux</Link>
          </li>
        </ul>

        <address className="md:col-span-4 not-italic space-y-4">
          <p className="max-w-[18rem]">{address}</p>
          <p>
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="block hover:underline underline-offset-4">{phone}</a>
            <a href={`mailto:${email}`} className="block hover:underline underline-offset-4 break-all">{email}</a>
          </p>
          <p className="flex gap-6">
            <a href={instagram} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">Instagram</a>
            <a href={facebook} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">Facebook</a>
          </p>
        </address>
      </div>

      <div className="gutter mt-16 lg:mt-24 pb-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-ivory/70">
        <p className="mr-auto">© {new Date().getFullYear()} Maison Colyne</p>
        <Link to="/mentions-legales" className="hover:text-ivory">Mentions légales</Link>
        <Link to="/politique-confidentialite" className="hover:text-ivory">Confidentialité</Link>
        <Link to="/cgv" className="hover:text-ivory">CGV</Link>
      </div>

      <p className="masthead text-[11.4vw] text-center whitespace-nowrap -mb-[0.06em]" aria-hidden="true">
        Maison Colyne
      </p>
    </footer>
  );
};

export default Footer;

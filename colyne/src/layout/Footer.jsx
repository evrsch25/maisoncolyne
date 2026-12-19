import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { byEditorialOrder, shortTitle } from '../utils/prestations';
import useContent from '../hooks/useContent';

const Footer = () => {
  const { prestations, config } = useData();
  const { text } = useContent();

  const address = text('contact.address');
  const phone = text('contact.phone');
  const email = text('contact.email');
  const socials = [
    ['Instagram', config?.social?.instagram],
    ['Facebook', config?.social?.facebook],
    ['Pinterest', config?.social?.pinterest],
  ].filter(([, url]) => url);

  return (
    <footer className="bg-ink text-ivory overflow-hidden">
      <div className="gutter pt-16 lg:pt-24 grid gap-12 md:grid-cols-12 text-[15px] leading-relaxed">
        <p className="md:col-span-5 font-display text-3xl lg:text-4xl leading-tight max-w-sm">
          {text('texts.footerTagline')}
        </p>

        <ul className="md:col-span-3 space-y-1">
          {byEditorialOrder(prestations).map((p) => (
            <li key={p.slug}>
              <Link to={`/prestation/${p.slug}`} className="hover:underline underline-offset-4">{shortTitle(p.title)}</Link>
            </li>
          ))}
          <li>
            <Link to="/prestations#cartes-cadeaux" className="hover:underline underline-offset-4">{text('texts.footerGiftLink')}</Link>
          </li>
        </ul>

        <address className="md:col-span-4 not-italic space-y-4">
          <p className="max-w-[18rem]">{address}</p>
          <p>
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="block hover:underline underline-offset-4">{phone}</a>
            <a href={`mailto:${email}`} className="block hover:underline underline-offset-4 break-all">{email}</a>
          </p>
          {socials.length > 0 && (
            <p className="flex gap-6">
              {socials.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">{name}</a>
              ))}
            </p>
          )}
        </address>
      </div>

      <div className="gutter mt-16 lg:mt-24 pb-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-ivory/70">
        <p className="w-full sm:w-auto sm:mr-auto">© {new Date().getFullYear()} {text('site.name')}</p>
        <Link to="/mentions-legales" className="hover:text-ivory">Mentions légales</Link>
        <Link to="/politique-confidentialite" className="hover:text-ivory">Confidentialité</Link>
        <Link to="/cgv" className="hover:text-ivory">CGV</Link>
      </div>

      <p className="masthead text-[11.4vw] text-center whitespace-nowrap pb-[0.1em]" aria-hidden="true">
        {text('site.name')}
      </p>
    </footer>
  );
};

export default Footer;

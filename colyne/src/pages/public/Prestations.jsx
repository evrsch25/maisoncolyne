import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { byEditorialOrder, shortTitle, GIFT_CARD } from '../../utils/prestations';
import Photo from '../../components/Photo';

// Une page de droite, une page de gauche : la grande image change de côté à chaque double page.
const SPANS = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7'];

const Prestations = () => {
  usePageTitle('Séances', {
    description: 'Les séances photo Maison Colyne en Dordogne : grossesse, naissance, bébé et enfant, famille, portrait féminin. Déroulé, tarifs et réservation.'
  });
  const { prestations, config } = useData();
  const gift = config?.giftCard || {};

  return (
    <div className="animate-fade-in">
      <h1 className="headline gutter pt-12 md:pt-20 pb-10 md:pb-16">Séances</h1>

      <div className="px-2 md:px-3 grid md:grid-cols-12 gap-x-3 gap-y-12 md:gap-y-20">
        {byEditorialOrder(prestations).map((p, i) => (
          <Link key={p.slug} to={`/prestation/${p.slug}`} className={`group block ${SPANS[i % 4]}`}>
            <div className="h-[125vw] md:h-[46vw] bg-linen overflow-hidden">
              <Photo
                src={p.mainImage || p.image}
                alt={p.title}
                sizes={`(min-width: 768px) ${SPANS[i % 4].endsWith('7') ? 58 : 42}vw, 100vw`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-3 md:px-2 pt-5">
              <h2 className="title group-hover:italic">{shortTitle(p.title)}</h2>
              <p className="mt-3 text-lg text-muted max-w-md">{p.shortDescription}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="gutter py-24 md:py-36 text-center">
        <Link to="/contact" className="btn-primary">Réserver une séance</Link>
      </div>

      {/* Textes et photo modifiables dans l'admin : Pages > Cartes cadeaux */}
      <section id="cartes-cadeaux" className="bg-linen scroll-mt-20 md:grid md:grid-cols-12">
        {gift.image && (
          <div className="md:col-span-5 h-[110vw] md:h-auto md:min-h-[36rem] overflow-hidden">
            <Photo src={gift.image} alt="" sizes="(min-width: 768px) 42vw, 100vw" className="w-full h-full object-cover" />
          </div>
        )}
        <div className={`gutter py-20 md:py-32 ${gift.image ? 'md:col-span-7' : 'md:col-span-12'}`}>
          <h2 className="title">{gift.title || 'Cartes cadeaux'}</h2>
          <p className="mt-8 text-lg leading-relaxed whitespace-pre-line max-w-xl">
            {gift.text ||
              "Offrez une séance photo à quelqu'un qui compte pour vous. Écrivez-moi pour composer la carte cadeau ensemble."}
          </p>
          <Link to={`/contact?type=${encodeURIComponent(GIFT_CARD)}`} className="btn-primary mt-10">
            Demander une carte cadeau
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Prestations;

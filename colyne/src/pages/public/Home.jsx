import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { shortTitle, byEditorialOrder } from '../../utils/prestations';
import usePortfolio, { getAwarded } from '../../hooks/usePortfolio';
import { mediaStaticAPI } from '../../utils/api';
import Photo from '../../components/Photo';
import PhotoRows from '../../components/PhotoRows';
import AwardCaption from '../../components/AwardCaption';

const DEFAULT_CHAPTERS = [
  { title: 'Le regard', text: 'Portrait féminin. Lumière juste. Rien de trop.' },
  { title: 'La présence', text: 'Maternité & famille. Des images qui tiennent.' },
];

const Cover = ({ image, mobileImage, line, awardCount }) => (
  <section className="relative h-[100svh] min-h-[36rem] overflow-hidden bg-ink text-ivory">
    {/* Une seule image téléchargée : la version mobile ou la version large selon l'écran. */}
    <div className="absolute inset-0">
      <Photo src={image} mobileSrc={mobileImage} priority className="w-full h-full object-cover" />
    </div>
    <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-transparent to-ink/65" />

    <div className="relative h-full flex flex-col justify-between pt-16 lg:pt-[4.75rem]">
      <h1 className="masthead text-center">
        <span className="hidden md:block text-[11.4vw] whitespace-nowrap">Maison Colyne</span>
        <span className="md:hidden block text-[23.5vw]">
          Maison<br />Colyne
        </span>
      </h1>

      <div className="gutter pb-8 md:pb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <p className="font-display text-[1.75rem] md:text-3xl leading-[1.12] max-w-[17ch] text-balance">{line}</p>
        {awardCount > 0 && (
          <a href="#distinctions" className="group md:text-right">
            <span className="font-display italic text-2xl md:text-3xl block leading-tight whitespace-nowrap">
              {awardCount} photographies primées
            </span>
            <span className="link group-hover:opacity-60">Voir les distinctions</span>
          </a>
        )}
      </div>
    </div>
  </section>
);

const Distinctions = ({ photos, others }) => {
  const [lead, ...rest] = photos;
  return (
    <section id="distinctions" className="bg-ink text-ivory">
      <h2 className="headline gutter pt-20 md:pt-28 pb-8 md:pb-12">Distinctions</h2>
      {lead && (
        <figure>
          <Photo src={lead.image} alt={lead.title || 'Photographie primée'} className="w-full h-auto" style={{ aspectRatio: lead.ratio || undefined }} />
          <figcaption className="gutter py-5 md:py-6">
            <AwardCaption photo={lead} />
          </figcaption>
        </figure>
      )}
      {rest.length > 0 && (
        <div className="px-2 md:px-3 pt-10 md:pt-16 pb-16 md:pb-24">
          <PhotoRows
            photos={rest}
            target={2.5}
            mobileTarget={0.9}
            className="gap-x-2 md:gap-x-3 gap-y-10 md:gap-y-14"
            caption={(photo) => <AwardCaption photo={photo} className="pt-4 px-3 md:px-2" />}
          />
        </div>
      )}
      {others.length > 0 && (
        <ul className="gutter pb-20 md:pb-28">
          {others.map((award, i) => (
            <li key={i} className="border-t border-ivory/25 py-5 grid md:grid-cols-12 gap-1 md:gap-6 items-baseline">
              <span className="md:col-span-2 caption">{award.year}</span>
              <span className="md:col-span-6 font-display text-2xl md:text-3xl">{award.title}</span>
              <span className="md:col-span-4 caption opacity-70 whitespace-pre-line">{award.description}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const Sommaire = ({ prestations }) => {
  const [active, setActive] = useState(0);

  return (
    <section className="md:grid md:grid-cols-12 border-t border-ink/15">
      <div className="hidden md:block md:col-span-5 relative bg-linen overflow-hidden min-h-[90vh]">
        {prestations.map((p, i) => (
          <div
            key={p.slug}
            className={`absolute inset-0 transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}
          >
            <Photo src={p.mainImage || p.image} sizes="42vw" className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      <div className="md:col-span-7 gutter py-16 md:py-24 flex flex-col justify-center">
        <h2 className="sr-only">Les séances</h2>
        <ul>
          {prestations.map((p, i) => (
            <li key={p.slug} className="border-b border-ink/15 last:border-0">
              <Link
                to={`/prestation/${p.slug}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="flex items-center gap-5 py-4 md:py-5"
              >
                <span className="md:hidden w-20 aspect-[3/4] shrink-0 bg-linen overflow-hidden">
                  <Photo src={p.mainImage || p.image} sizes="80px" className="w-full h-full object-cover" />
                </span>
                <span
                  className={`font-display tracking-tight leading-none text-[2rem] sm:text-5xl lg:text-6xl xl:text-7xl ${
                    i === active ? 'md:italic' : ''
                  }`}
                >
                  {shortTitle(p.title)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/** Témoignages actifs de l'admin : mis en avant d'abord, puis dans l'ordre choisi. */
const Temoignages = ({ items }) => {
  const sorted = [...items].sort(
    (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (a.order || 0) - (b.order || 0)
  );
  return (
    <section className="gutter py-20 md:py-32 border-t border-ink/15">
      <h2 className="title mb-12 md:mb-16">Témoignages</h2>
      <div className="grid md:grid-cols-3 gap-x-10 gap-y-14">
        {sorted.map((t) => (
          <figure key={t._id} className="flex flex-col">
            <blockquote className="font-display text-2xl leading-snug text-balance">
              « {t.text.trim()} »
            </blockquote>
            <figcaption className="mt-6 caption text-muted">
              {[t.author, t.service].filter(Boolean).join(', ')}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

const Home = () => {
  const { prestations, config, testimonials, loading: dataLoading } = useData();
  const { photos, loading } = usePortfolio();
  const [media, setMedia] = useState(null);

  useEffect(() => {
    mediaStaticAPI
      .getAll({ page: 'accueil', active: true })
      .then((res) => setMedia(res.success ? res.data : []))
      .catch(() => setMedia([]));
  }, []);

  const mediaAt = (location) => media?.find((m) => m.location === location)?.image;
  const ready = media && !loading;

  // Sans couverture choisie dans l'admin : le premier portrait féminin au bon format.
  const portraits = photos.filter((p) => p.category === 'portrait-feminin');
  const cover =
    mediaAt('couverture') || portraits.find((p) => p.ratio > 1.2)?.image || mediaAt('carousel');
  const mobileCover =
    mediaAt('couverture-mobile') || portraits.find((p) => p.ratio < 1)?.image;

  usePageTitle(null, { image: cover });

  const awarded = getAwarded(photos);
  const otherAwards = [...(config?.awards || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

  const fallbackImages = [mediaAt('bienvenue'), mediaAt('pourquoi-choisir')];
  const chapters = DEFAULT_CHAPTERS.map((fallback, i) => {
    const block = config?.home?.duoBlocks?.[i] || {};
    return {
      title: block.title || fallback.title,
      text: block.text || fallback.text,
      image: block.image || fallbackImages[i],
    };
  });

  return (
    <div className="bg-ivory">
      <Cover
        image={ready ? cover : null}
        mobileImage={ready ? mobileCover : null}
        line={dataLoading ? '' : config?.hero?.slides?.[0]?.title || 'Portrait féminin, maternité & famille'}
        awardCount={awarded.length}
      />

      {(awarded.length > 0 || otherAwards.length > 0) && (
        <Distinctions photos={awarded} others={otherAwards} />
      )}

      <section className="grid md:grid-cols-2">
        {chapters.map((chapter, i) => (
          <article key={i}>
            <div className="aspect-[4/5] bg-linen overflow-hidden">
              <Photo src={chapter.image} sizes="(min-width: 768px) 50vw, 100vw" className="w-full h-full object-cover" />
            </div>
            <div className="gutter pt-6 pb-14 md:pt-8 md:pb-24">
              <h2 className="title">{chapter.title}</h2>
              <p className="mt-4 text-lg text-muted max-w-md whitespace-pre-line">{chapter.text}</p>
            </div>
          </article>
        ))}
      </section>

      <Sommaire prestations={byEditorialOrder(prestations)} />

      {testimonials.length > 0 && <Temoignages items={testimonials} />}

      <section className="bg-linen gutter py-24 md:py-40 text-center">
        <p className="headline">L’exigence du regard.</p>
        <Link to="/contact" className="btn-primary mt-12 md:mt-16">Réserver une séance</Link>
      </section>
    </div>
  );
};

export default Home;

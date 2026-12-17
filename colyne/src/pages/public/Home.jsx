import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import LazyImage from '../../components/LazyImage';
import { motion } from 'framer-motion';
import { mediaStaticAPI, portfolioAPI, getImageUrl } from '../../utils/api';

const DEFAULT_CHAPTERS = [
  {
    title: 'Le regard',
    text: 'Portrait féminin. Lumière juste. Rien de trop.',
  },
  {
    title: 'La présence',
    text: 'Maternité & famille — des images qui tiennent.',
  },
];

const Home = () => {
  usePageTitle('Accueil');
  const { prestations, config } = useData();
  const [heroImage, setHeroImage] = useState(null);
  const [chapterImages, setChapterImages] = useState([null, null]);
  const [workImages, setWorkImages] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await mediaStaticAPI.getAll({ page: 'accueil', active: true });
        if (response.success) {
          const carousel = response.data
            .filter((m) => m.location === 'carousel')
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          if (carousel[0]) setHeroImage(getImageUrl(carousel[0].image));

          const bienvenue = response.data.find((m) => m.location === 'bienvenue');
          const pourquoi = response.data.find((m) => m.location === 'pourquoi-choisir');
          setChapterImages([
            bienvenue ? getImageUrl(bienvenue.image) : carousel[1] ? getImageUrl(carousel[1].image) : null,
            pourquoi ? getImageUrl(pourquoi.image) : carousel[2] ? getImageUrl(carousel[2].image) : null,
          ]);
        }
      } catch (e) {
        console.error(e);
      }

      try {
        const portfolio = await portfolioAPI.getAll();
        if (portfolio.success && portfolio.data?.length) {
          setWorkImages(
            portfolio.data.slice(0, 6).map((p) => ({
              id: p._id,
              url: getImageUrl(p.image),
              title: p.title || '',
            }))
          );
        }
      } catch {
        /* fallback prestations */
      }
    };
    load();
  }, []);

  const chapters = (config?.home?.duoBlocks?.length >= 2
    ? config.home.duoBlocks
    : DEFAULT_CHAPTERS
  )
    .slice(0, 2)
    .map((block, i) => ({
      title: block.title || DEFAULT_CHAPTERS[i].title,
      text: block.text || DEFAULT_CHAPTERS[i].text,
      image: getImageUrl(block.image) || chapterImages[i],
    }));

  const awards = [...(config?.awards || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

  const mosaic =
    workImages.length > 0
      ? workImages
      : prestations
          .filter((p) => p.featured)
          .slice(0, 6)
          .map((p) => ({
            id: p._id || p.id,
            url: getImageUrl(p.mainImage || p.image),
            title: p.title,
            link: `/prestation/${p.slug}`,
          }));

  return (
    <div className="animate-fade-in bg-ivory">
      {/* Hero */}
      <section className="relative w-full h-[calc(100vh-5rem)] sm:h-[calc(100vh-7rem)] lg:h-[calc(100vh-9rem)] overflow-hidden bg-ink">
        {heroImage ? (
          <LazyImage
            src={heroImage}
            alt="Maison Colyne"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-ink" />
        )}
        <div className="absolute inset-0 bg-ink/30" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="flex flex-col items-center"
          >
            <h1 className="font-masthead text-4xl sm:text-5xl md:text-7xl text-ivory">
              Maison Colyne
            </h1>
            <div className="mt-6 h-px w-16 bg-accent" aria-hidden="true" />
            <p className="mt-6 text-[11px] uppercase tracking-editorial text-accent">
              Portrait féminin · Maternité · Famille
            </p>
          </motion.div>
          <motion.a
            href="#suite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="mt-12 text-[11px] uppercase tracking-editorial text-accent hover:text-ivory transition-colors"
          >
            Découvrir
          </motion.a>
        </div>
      </section>

      {/* Chapitres — image + légende serrée (pas de grand vide sans photo) */}
      <div id="suite">
        {chapters.map((chapter, i) => (
          <section key={i} className="bg-ivory">
            {chapter.image ? (
              <>
                <div className="relative w-full aspect-[3/2] md:aspect-[2/1] overflow-hidden bg-linen">
                  <LazyImage
                    src={chapter.image}
                    alt={chapter.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="container-custom py-6 md:py-8 flex gap-6 items-start">
                  <div className="w-10 h-px bg-accent mt-3 shrink-0" aria-hidden="true" />
                  <div className="max-w-lg">
                    <h2 className="font-display text-xl md:text-2xl text-ink mb-2">{chapter.title}</h2>
                    <p className="text-muted text-sm md:text-[15px] leading-relaxed whitespace-pre-line">
                      {chapter.text}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="container-custom py-12 md:py-16 border-b border-ink/5">
                <div className="max-w-xl flex gap-6">
                  <div className="w-10 h-px bg-accent mt-3 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-xl md:text-2xl text-ink mb-2">{chapter.title}</h2>
                    <p className="text-muted text-sm md:text-[15px] leading-relaxed whitespace-pre-line">
                      {chapter.text}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Récompenses */}
      {awards.length > 0 && (
        <section className="border-y border-ink/10 bg-ivory">
          <div className="container-custom py-12 md:py-16">
            <p className="text-[11px] uppercase tracking-editorial text-accent text-center mb-8">
              Distinctions
            </p>
            <ul className="flex flex-col md:flex-row md:flex-wrap md:justify-center gap-8 md:gap-x-16 text-center">
              {awards.map((award, i) => (
                <li key={i} className="max-w-xs mx-auto md:mx-0">
                  {award.year && (
                    <span className="block text-[11px] uppercase tracking-editorial text-accent mb-1">
                      {award.year}
                    </span>
                  )}
                  <span className="font-display text-xl md:text-2xl text-ink">{award.title}</span>
                  {award.description && (
                    <p className="mt-2 text-sm text-muted whitespace-pre-line">{award.description}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Work */}
      {mosaic.filter((m) => m.url).length > 0 && (
        <section className="bg-ivory">
          <div className="container-custom pt-12 md:pt-16 pb-5">
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex items-center gap-4">
                <h2 className="font-display text-2xl md:text-3xl text-ink">Work</h2>
                <div className="w-8 h-px bg-accent" aria-hidden="true" />
              </div>
              <Link to="/portfolio" className="link-editorial">
                Voir tout
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-1 md:gap-2 px-1 md:px-2 pb-2">
            {mosaic
              .filter((m) => m.url)
              .map((item) => {
                const inner = (
                  <>
                    <LazyImage
                      src={item.url}
                      alt={item.title || ''}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    {item.title && (
                      <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/40 transition-colors duration-300 flex items-end p-4 opacity-0 group-hover:opacity-100">
                        <span className="text-accent text-xs uppercase tracking-editorial">
                          {item.title}
                        </span>
                      </div>
                    )}
                  </>
                );
                return (
                  <div key={item.id} className="relative aspect-[3/4] overflow-hidden bg-linen group">
                    <Link to={item.link || '/portfolio'} className="absolute inset-0 block">
                      {inner}
                    </Link>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* Fermeture */}
      <section className="py-20 md:py-28 bg-ivory">
        <div className="container-narrow text-center flex flex-col items-center">
          <div className="w-12 h-px bg-accent mb-8" aria-hidden="true" />
          <p className="font-display text-2xl md:text-4xl text-ink leading-snug mb-8">
            L&apos;exigence du regard.<br />Rien de superflu.
          </p>
          <Link to="/contact" className="link-editorial text-accent border-accent">
            Écrire
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

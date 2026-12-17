import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { motion } from 'framer-motion';
import { mediaStaticAPI, getImageUrl } from '../../utils/api';
import usePageTitle from '../../hooks/usePageTitle';
import LazyImage from '../../components/LazyImage';

const APropos = () => {
  usePageTitle('À propos');
  const { config } = useData();
  const [media, setMedia] = useState({ hero: null, portrait: null, parcours: null, pourquoi: null });

  useEffect(() => {
    const loadMedia = async () => {
      try {
        const response = await mediaStaticAPI.getAll({ page: 'a-propos', active: true });
        if (response.success) {
          const find = (location) =>
            response.data
              .filter((item) => item.location === location && item.active !== false)
              .sort((a, b) => (a.order || 0) - (b.order || 0))[0] || null;
          setMedia({
            hero: find('photo-hero'),
            portrait: find('photo-portrait'),
            parcours: find('photo-parcours'),
            pourquoi: find('photo-pourquoi'),
          });
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadMedia();
  }, []);

  const heroUrl = media.hero ? getImageUrl(media.hero.image) : null;
  const portraitUrl = media.portrait ? getImageUrl(media.portrait.image) : null;
  const pourquoiUrl = media.pourquoi ? getImageUrl(media.pourquoi.image) : null;
  const parcoursUrl = media.parcours ? getImageUrl(media.parcours.image) : null;

  const introTitle = config?.about?.introTitle || 'Maison Colyne';
  const introText =
    config?.about?.introText ||
    config?.about?.fullDescription ||
    'Exigence. Lumière. Présence.';

  return (
    <div className="animate-fade-in bg-ivory">
      <section className="relative w-full aspect-[21/9] min-h-[45vh] overflow-hidden bg-ink">
        {heroUrl ? (
          <LazyImage src={heroUrl} alt="À propos" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-ink" />
        )}
        <div className="absolute inset-0 bg-ink/35" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="font-display text-4xl md:text-6xl text-ivory">À propos</h1>
        </div>
      </section>

      {/* Intro admin */}
      <section className="section-padding">
        <div className="container-custom">
          <div className={`grid gap-12 lg:gap-20 items-start ${portraitUrl ? 'lg:grid-cols-12' : ''}`}>
            {portraitUrl && (
              <div className="lg:col-span-5">
                <div className="aspect-[3/4] overflow-hidden bg-linen">
                  <LazyImage src={portraitUrl} alt="" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={portraitUrl ? 'lg:col-span-7' : 'max-w-2xl'}
            >
              <h2 className="font-display text-3xl md:text-5xl text-ink mb-8">{introTitle}</h2>
              <div className="text-muted leading-relaxed whitespace-pre-line text-[15px] md:text-base">
                {introText}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {pourquoiUrl && (
        <section>
          <div className="w-full aspect-[21/9] overflow-hidden bg-linen">
            <LazyImage src={pourquoiUrl} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="container-custom py-12 md:py-16 max-w-2xl">
            <h2 className="font-display text-2xl md:text-3xl text-ink mb-4">Pourquoi la photographie</h2>
            <p className="text-muted leading-relaxed text-[15px]">
              Donner du sens au temps qui passe. Rendre visible l&apos;invisible.
            </p>
          </div>
        </section>
      )}

      <section className="section-padding border-t border-ink/10">
        <div className="container-custom grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl md:text-3xl text-ink mb-4">Façon de travailler</h2>
            <p className="text-muted leading-relaxed text-[15px] whitespace-pre-line">
              {config?.about?.philosophy ||
                'Peu de pose. Beaucoup d\'écoute. Des images qui vous ressemblent.'}
            </p>
          </div>
          {parcoursUrl && (
            <div className="lg:col-span-6 aspect-[4/5] overflow-hidden bg-linen">
              <LazyImage src={parcoursUrl} alt="" className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      </section>

      <section className="py-28 md:py-36 bg-ink text-center">
        <p className="font-display text-3xl md:text-4xl text-ivory mb-10">Travailler ensemble</p>
        <Link
          to="/contact"
          className="text-[11px] uppercase tracking-editorial text-ivory/80 border-b border-ivory/40 pb-0.5 hover:text-ivory hover:border-ivory transition-colors"
        >
          Écrire
        </Link>
      </section>
    </div>
  );
};

export default APropos;

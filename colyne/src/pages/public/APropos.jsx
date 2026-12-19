import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { mediaStaticAPI } from '../../utils/api';
import usePageTitle from '../../hooks/usePageTitle';
import usePortfolio, { getAwarded } from '../../hooks/usePortfolio';
import Photo from '../../components/Photo';

const APropos = () => {
  usePageTitle('À propos', {
    description: 'Colyne, photographe en Dordogne : son parcours, son regard et sa façon de travailler la lumière naturelle.'
  });
  const { config } = useData();
  const { photos } = usePortfolio();
  const [media, setMedia] = useState([]);

  useEffect(() => {
    mediaStaticAPI
      .getAll({ page: 'a-propos', active: true })
      .then((res) => setMedia(res.data || []))
      .catch(() => setMedia([]));
  }, []);

  const mediaAt = (location) => media.find((m) => m.location === location)?.image;
  const awarded = getAwarded(photos);

  const introTitle = config?.about?.introTitle || 'À propos';
  const introText = config?.about?.introText || config?.about?.fullDescription || '';

  return (
    <div className="animate-fade-in">
      <section className="md:grid md:grid-cols-12">
        <div className="md:col-span-6 h-[125vw] md:h-auto md:min-h-[calc(100vh-5rem)] relative bg-linen overflow-hidden">
          <div className="absolute inset-0">
            <Photo
              src={mediaAt('photo-portrait')}
              alt="Colyne, photographe"
              sizes="(min-width: 768px) 50vw, 100vw"
              priority
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="md:col-span-6 gutter py-12 md:py-16 flex flex-col justify-between gap-12">
          <h1 className="font-display opsz-large text-[clamp(3.25rem,8vw,8rem)] leading-[0.92] tracking-[-0.035em]">{introTitle}</h1>
          <p className="text-lg leading-relaxed whitespace-pre-line max-w-xl">{introText}</p>
        </div>
      </section>

      {awarded.length > 0 && (
        <section className="bg-ink text-ivory gutter py-20 md:py-32">
          <h2 className="title mb-10 md:mb-14">Distinctions</h2>
          <ul>
            {awarded.map((photo) => (
              <li key={photo._id} className="border-t border-ivory/25 py-4 flex items-center gap-5 md:gap-10">
                <span className="w-20 md:w-28 shrink-0">
                  <Photo src={photo.image} sizes="112px" className="w-full h-auto" />
                </span>
                <span className="md:flex-1 font-display text-xl md:text-4xl leading-tight">
                  {photo.awardLevel || 'Photographie primée'}
                  <span className="md:hidden caption block mt-1 opacity-70">
                    {[photo.awardName, photo.awardDate].filter(Boolean).join(', ')}
                  </span>
                </span>
                <span className="hidden md:block opacity-70">
                  {[photo.awardName, photo.awardDate].filter(Boolean).join(', ')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Photo src={mediaAt('photo-hero')} className="w-full h-[60vw] max-h-[90vh] object-cover" />

      <section className="gutter py-24 md:py-40 text-center">
        <p className="title max-w-[22ch] mx-auto text-balance whitespace-pre-line">
          {config?.about?.philosophy || "Peu de pose. Beaucoup d'écoute. Des images qui vous ressemblent."}
        </p>
        <Link to="/contact" className="btn-primary mt-12">Réserver une séance</Link>
      </section>
    </div>
  );
};

export default APropos;

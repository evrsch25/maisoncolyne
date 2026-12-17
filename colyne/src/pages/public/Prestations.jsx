import { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import ServiceCard from '../../components/ServiceCard';
import ContactForm from '../../components/ContactForm';
import usePageTitle from '../../hooks/usePageTitle';
import LazyImage from '../../components/LazyImage';
import { mediaStaticAPI, getImageUrl } from '../../utils/api';

const Prestations = () => {
  usePageTitle('Prestations');
  const { prestations, config } = useData();
  const [heroImage, setHeroImage] = useState(null);

  useEffect(() => {
    const loadMedia = async () => {
      try {
        const response = await mediaStaticAPI.getAll({ page: 'prestations', active: true });
        if (response.success) {
          const first = response.data
            .filter((m) => m.location === 'carousel')
            .sort((a, b) => (a.order || 0) - (b.order || 0))[0];
          if (first) setHeroImage(getImageUrl(first.image));
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadMedia();
  }, []);

  return (
    <div className="animate-fade-in bg-ivory">
      <section className="relative w-full aspect-[21/9] min-h-[40vh] overflow-hidden bg-ink">
        {heroImage ? (
          <LazyImage src={heroImage} alt="Prestations" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-ink" />
        )}
        <div className="absolute inset-0 bg-ink/30" />
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <h1 className="font-display text-4xl md:text-6xl text-ivory">Séances</h1>
        </div>
      </section>

      <section className="container-narrow py-16 md:py-20 text-center">
        <p className="text-muted leading-relaxed text-[15px]">
          {config?.about?.philosophy || 'Chaque séance est unique. Peu de mots — beaucoup d\'exigence.'}
        </p>
      </section>

      <section id="prestations-list" className="pb-24 md:pb-32">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {prestations.map((prestation) => (
              <ServiceCard key={prestation._id || prestation.id} prestation={prestation} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-linen">
        <div className="container-narrow">
          <h2 className="font-display text-3xl md:text-4xl text-ink text-center mb-12">Réserver</h2>
          <ContactForm />
        </div>
      </section>
    </div>
  );
};

export default Prestations;

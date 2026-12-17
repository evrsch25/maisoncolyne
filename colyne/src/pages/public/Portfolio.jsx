import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award } from 'lucide-react';
import { portfolioAPI, getImageUrl } from '../../utils/api';
import usePageTitle from '../../hooks/usePageTitle';
import LazyImage from '../../components/LazyImage';

const sortImagesByDate = (images) =>
  [...images].sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt) : 0;
    const dateB = b.createdAt ? new Date(b.createdAt) : 0;
    return dateA - dateB;
  });

const Portfolio = () => {
  usePageTitle('Portfolio');
  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = async () => {
    setLoading(true);
    try {
      const response = await portfolioAPI.getAll();
      if (response.success) setGalleryImages(sortImagesByDate(response.data));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filters = [
    { value: 'all', label: 'Tous' },
    { value: 'titrees', label: 'Titrées', icon: true },
    { value: 'nouveau-ne', label: 'Nouveau-né' },
    { value: 'bebe', label: 'Bébé' },
    { value: 'grossesse', label: 'Grossesse' },
    { value: 'famille', label: 'Famille' },
    { value: 'portrait-feminin', label: 'Portrait féminin' },
  ];

  const filteredImages =
    activeFilter === 'all'
      ? galleryImages
      : activeFilter === 'titrees'
        ? galleryImages.filter((img) => img.titree === true)
        : galleryImages.filter((img) => img.category === activeFilter);

  return (
    <div className="animate-fade-in bg-ivory">
      <section className="pt-16 md:pt-24 pb-10">
        <div className="container-custom">
          <h1 className="font-display text-4xl md:text-6xl text-ink">Work</h1>
        </div>
      </section>

      <section className="py-4 border-y border-ink/10 sticky top-0 z-30 bg-ivory/95 backdrop-blur-sm">
        <div className="container-custom">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-editorial transition-colors ${
                  activeFilter === filter.value
                    ? 'text-accent'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {filter.icon && <Award size={11} />}
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-6 md:py-8">
        {loading ? (
          <p className="text-center text-muted py-24">Chargement…</p>
        ) : filteredImages.length === 0 ? (
          <p className="text-center text-muted py-24">Aucune image</p>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-2 px-2 space-y-2">
            {filteredImages.map((image, index) => (
              <motion.div
                key={image._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.02, 0.3) }}
                className="break-inside-avoid relative group overflow-hidden"
              >
                <LazyImage
                  src={getImageUrl(image.image)}
                  alt={image.title || 'Portfolio'}
                  className="w-full h-auto block"
                />
                {image.titree && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] uppercase tracking-editorial text-ivory bg-ink/70 px-2 py-1">
                    <Award size={10} /> Titrée
                  </div>
                )}
                {(image.title || image.category) && (
                  <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/35 transition-colors flex items-end p-4 opacity-0 group-hover:opacity-100">
                    <div>
                      {image.title && <p className="text-ivory font-display text-lg">{image.title}</p>}
                      <p className="text-ivory/60 text-[10px] uppercase tracking-editorial mt-1">
                        {filters.find((f) => f.value === image.category)?.label}
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <section className="py-24 md:py-32 text-center">
        <p className="font-display text-2xl md:text-3xl text-ink mb-8">Une séance&nbsp;?</p>
        <Link to="/contact" className="link-editorial">
          Écrire
        </Link>
      </section>
    </div>
  );
};

export default Portfolio;

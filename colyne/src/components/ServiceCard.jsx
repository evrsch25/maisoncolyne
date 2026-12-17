import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getImageUrl } from '../utils/api';
import LazyImage from './LazyImage';

const ServiceCard = ({ prestation }) => {
  const img = getImageUrl(prestation.mainImage || prestation.image);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="group"
    >
      <Link to={`/prestation/${prestation.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-linen mb-5">
          {img ? (
            <LazyImage
              src={img}
              alt={prestation.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full bg-linen" />
          )}
        </div>
        <p className="eyebrow mb-2">{prestation.basePrice}</p>
        <h3 className="font-display text-2xl text-ink mb-2 group-hover:text-accent transition-colors">
          {prestation.title}
        </h3>
        <p className="text-sm text-muted line-clamp-3 whitespace-pre-line leading-relaxed">
          {prestation.shortDescription}
        </p>
      </Link>
    </motion.article>
  );
};

export default ServiceCard;

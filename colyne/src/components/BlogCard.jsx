import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getImageUrl } from '../utils/api';
import LazyImage from './LazyImage';

const BlogCard = ({ post }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const imageUrl = getImageUrl(post.mainImage || post.featured_image);
  const formattedDate = formatDate(post.date || post.createdAt);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="group"
    >
      <Link to={`/blog/${post.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-linen mb-5">
          {imageUrl ? (
            <LazyImage
              src={imageUrl}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full bg-linen" />
          )}
        </div>
        {(post.category || formattedDate) && (
          <p className="eyebrow mb-2">
            {[post.category, formattedDate].filter(Boolean).join(' · ')}
          </p>
        )}
        <h3 className="font-display text-2xl text-ink mb-2 group-hover:text-accent transition-colors line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm text-muted line-clamp-3 whitespace-pre-line leading-relaxed">
          {post.excerpt}
        </p>
      </Link>
    </motion.article>
  );
};

export default BlogCard;

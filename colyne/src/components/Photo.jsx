import { useState } from 'react';
import { getImageSources } from '../utils/api';

/** Photo responsive : charge la taille adaptée à l'écran et apparaît en fondu. */
const Photo = ({ src, alt = '', sizes = '100vw', priority = false, className = '', style }) => {
  const [loaded, setLoaded] = useState(false);
  if (!src) return null;

  return (
    <img
      {...getImageSources(src)}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={`transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      style={style}
    />
  );
};

export default Photo;

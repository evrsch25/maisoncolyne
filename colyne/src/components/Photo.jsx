import { useLayoutEffect, useRef, useState } from 'react';
import { getImageSources } from '../utils/api';

const MOBILE = '(max-width: 767px)';

/**
 * Photo responsive : charge la taille adaptée à l'écran et apparaît en fondu.
 * mobileSrc : autre cadrage pour les petits écrans (seule l'image utile est téléchargée).
 */
const Photo = ({ src, mobileSrc, alt = '', sizes = '100vw', priority = false, className = '', style, onRatio }) => {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);

  // Image déjà en cache (ex. photo déplacée d'une rangée à l'autre) : affichée tout de suite, sans refaire le fondu.
  useLayoutEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true);
  }, []);

  if (!src && !mobileSrc) return null;

  const img = (
    <img
      ref={ref}
      {...getImageSources(src || mobileSrc)}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding={priority ? 'sync' : 'async'}
      onLoad={(e) => {
        setLoaded(true);
        const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
        if (onRatio && w && h) onRatio(w / h);
      }}
      onError={() => setLoaded(true)}
      className={`transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      style={style}
    />
  );

  if (!mobileSrc || !src || mobileSrc === src) return img;

  const mobile = getImageSources(mobileSrc);
  return (
    <picture className="contents">
      <source media={MOBILE} srcSet={mobile.srcSet || mobile.src} sizes={sizes} />
      {img}
    </picture>
  );
};

export default Photo;

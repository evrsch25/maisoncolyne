import { useCallback } from 'react';
import { useData } from '../context/DataContext';
import { CONTENT_FIELDS, getPath } from '../content/siteContent';

/**
 * Textes et photos du site, tels que saisis dans l'admin (Contenu du site),
 * ou leur valeur par défaut.
 *   const { text, image } = useContent();
 *   text('texts.homeClosing')   image('images.homeCover')
 */
const useContent = () => {
  const { config, media } = useData();

  const text = useCallback(
    (path) => {
      const value = getPath(config, path);
      if (typeof value === 'string' && value.trim()) return value;
      return CONTENT_FIELDS[path]?.default ?? '';
    },
    [config]
  );

  const image = useCallback(
    (path) => {
      const value = getPath(config, path);
      if (value) return value;
      const slot = CONTENT_FIELDS[path]?.media;
      if (!slot) return '';
      const [page, location] = slot;
      return (
        [...media]
          .filter((m) => m.page === page && m.location === location)
          .sort((a, b) => (a.order || 0) - (b.order || 0))[0]?.image || ''
      );
    },
    [config, media]
  );

  return { text, image };
};

export default useContent;

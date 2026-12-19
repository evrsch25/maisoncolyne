import { useEffect, useState } from 'react';
import Photo from './Photo';

const DEFAULT_RATIO = 2 / 3;

/** Répartit les photos en rangées équilibrées, sans jamais en recadrer une. */
const toRows = (photos, target, ratioOf) => {
  const total = photos.reduce((sum, p) => sum + ratioOf(p), 0);
  const ideal = total / Math.max(1, Math.round(total / target));
  const rows = [];
  let row = [];
  let width = 0;
  photos.forEach((photo) => {
    const next = width + ratioOf(photo);
    if (row.length && Math.abs(next - ideal) > Math.abs(width - ideal)) {
      rows.push({ row, width });
      row = [];
      width = 0;
    }
    row.push(photo);
    width += ratioOf(photo);
  });
  if (row.length) rows.push({ row, width });
  return rows;
};

const useIsWide = () => {
  const query = '(min-width: 768px)';
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setWide(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return wide;
};

/**
 * target : largeur cumulée visée par rangée, en multiples de la hauteur.
 * Plus elle est petite, plus les photos sont grandes.
 */
const PhotoRows = ({ photos, target = 3, mobileTarget = 1.4, onOpen, caption, className = 'gap-2' }) => {
  const wide = useIsWide();
  const goal = wide ? target : mobileTarget;
  // Formats mesurés au chargement, pour les photos dont l'API ne donne pas le ratio :
  // portrait comme paysage s'affichent alors entiers, sans recadrage.
  const [measured, setMeasured] = useState({});
  const ratioOf = (photo) => photo.ratio || measured[photo._id] || DEFAULT_RATIO;
  const remember = (photo) =>
    photo.ratio
      ? undefined
      : (ratio) =>
          setMeasured((prev) => (Math.abs((prev[photo._id] || 0) - ratio) < 0.01 ? prev : { ...prev, [photo._id]: ratio }));

  return (
    <div className={`flex flex-col ${className}`}>
      {toRows(photos, goal, ratioOf).map(({ row, width }) => {
        const missing = Math.max(0, wide ? goal * 0.5 - width : 0);
        // Parts normalisées (somme = 1) : flex-grow < 1 au total laisserait la rangée incomplète.
        const share = (value) => value / (width + missing);
        return (
          <div key={row[0]._id} className={`flex ${className}`}>
            {row.map((photo) => {
              const image = (
                <span className="block w-full bg-linen" style={{ aspectRatio: ratioOf(photo) }}>
                  <Photo
                    src={photo.image}
                    alt={photo.title || ''}
                    sizes={`${Math.ceil((ratioOf(photo) / Math.max(width, goal * 0.5)) * 100)}vw`}
                    className="w-full h-full object-cover"
                    onRatio={remember(photo)}
                  />
                </span>
              );
              return (
                <figure key={photo._id} className="min-w-0" style={{ flex: `${share(ratioOf(photo))} 1 0` }}>
                  {onOpen ? (
                    <button
                      type="button"
                      onClick={() => onOpen(photo)}
                      className="block w-full cursor-zoom-in"
                      aria-label={`Agrandir ${photo.title || 'la photographie'}`}
                    >
                      {image}
                    </button>
                  ) : (
                    image
                  )}
                  {caption && <figcaption>{caption(photo)}</figcaption>}
                </figure>
              );
            })}
            {missing > 0 && <span aria-hidden="true" style={{ flex: `${share(missing)} 1 0` }} />}
          </div>
        );
      })}
    </div>
  );
};

export default PhotoRows;

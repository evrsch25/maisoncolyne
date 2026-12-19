import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle';
import useContent from '../../hooks/useContent';
import usePortfolio, { getAwarded } from '../../hooks/usePortfolio';
import PhotoRows from '../../components/PhotoRows';
import Lightbox from '../../components/Lightbox';

const FILTERS = [
  { value: 'all', label: 'Tout' },
  { value: 'primees', label: 'Primées' },
  { value: 'portrait-feminin', label: 'Portrait féminin' },
  { value: 'grossesse', label: 'Grossesse' },
  { value: 'nouveau-ne', label: 'Nouveau-né' },
  { value: 'bebe', label: 'Bébé' },
  { value: 'famille', label: 'Famille' },
  { value: 'mariage', label: 'Mariage' },
];

/** Les photos primées d'abord, puis les catégories en alternance pour n'en reléguer aucune. */
const editorialOrder = (photos) => {
  const queues = FILTERS.slice(2).map(({ value }) => photos.filter((p) => !p.titree && p.category === value));
  const mixed = [];
  while (queues.some((q) => q.length)) {
    queues.forEach((q) => q.length && mixed.push(q.shift()));
  }
  return [...getAwarded(photos), ...mixed];
};

const Portfolio = () => {
  const { text } = useContent();
  usePageTitle(text('texts.portfolioTitle'), { description: text('texts.seoPortfolio') });
  const { photos, loading, error } = usePortfolio();
  const [filter, setFilter] = useState('all');
  const [opened, setOpened] = useState(null);

  const ordered = useMemo(() => editorialOrder(photos), [photos]);
  const shown = ordered.filter((p) =>
    filter === 'all' ? true : filter === 'primees' ? p.titree : p.category === filter
  );

  return (
    <div className="animate-fade-in">
      <h1 className="headline gutter pt-12 md:pt-20 pb-8 md:pb-12">{text('texts.portfolioTitle')}</h1>

      <div className="gutter pb-8 flex flex-wrap gap-x-6 gap-y-1" role="group" aria-label="Filtrer les photographies">
        {/* Une rubrique sans photo (ex. Mariage avant le premier ajout) n'est pas proposée. */}
        {FILTERS.filter(({ value }) => loading || value === 'all' || photos.some((p) =>
          value === 'primees' ? p.titree : p.category === value
        )).map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`py-2 text-[15px] underline-offset-8 decoration-1 hover:underline ${
              filter === value ? 'underline' : 'text-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="px-2 min-h-[60vh]">
        {loading && <p className="gutter py-20 text-muted">Chargement…</p>}
        {error && (
          <p className="gutter py-20 text-muted">Les photographies ne se chargent pas. Réessayez dans un instant.</p>
        )}
        {!loading && !error && shown.length === 0 && (
          <p className="gutter py-20 text-muted">Aucune photographie dans cette rubrique pour le moment.</p>
        )}
        <PhotoRows key={filter} photos={shown} target={2.9} mobileTarget={1.35} onOpen={setOpened} />
      </div>

      <div className="gutter py-24 md:py-36 text-center">
        <Link to="/contact" className="btn-primary">{text('texts.portfolioButton')}</Link>
      </div>

      {opened && (
        <Lightbox photos={shown} current={opened} onChange={setOpened} onClose={() => setOpened(null)} />
      )}
    </div>
  );
};

export default Portfolio;

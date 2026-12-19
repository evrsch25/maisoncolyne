import { Link } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle';

const NotFound = () => {
  usePageTitle('Page introuvable', { noIndex: true });

  return (
    <div className="animate-fade-in gutter min-h-[70vh] flex flex-col items-center justify-center text-center gap-8">
      <h1 className="headline">Page introuvable</h1>
      <p className="text-xl text-muted max-w-xl">Cette page n'existe pas ou a été déplacée.</p>
      <Link to="/" className="caption underline underline-offset-4">Retour à l'accueil</Link>
    </div>
  );
};

export default NotFound;

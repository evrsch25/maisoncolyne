import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useContent from '../../hooks/useContent';
import usePageTitle from '../../hooks/usePageTitle';
import { getImageSources } from '../../utils/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const { image } = useContent();
  const navigate = useNavigate();
  usePageTitle('Administration', { noIndex: true });

  useEffect(() => {
    if (isAuthenticated) navigate('/admin', { replace: true });
  }, [isAuthenticated, navigate]);

  const photo = image('images.homeCover') || image('home.duoBlocks.0.image');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/admin', { replace: true });
        return;
      }
      setError(result.message || 'E-mail ou mot de passe incorrect.');
    } catch {
      setError('Le serveur ne répond pas. Réessayez dans un instant.');
    }
    setIsLoading(false);
  };

  return (
    <div className="admin min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:block relative bg-linen overflow-hidden">
        {photo && <img {...getImageSources(photo)} sizes="50vw" alt="" className="absolute inset-0 w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
        <p className="absolute left-10 right-10 bottom-10 font-display text-3xl leading-tight text-ivory">
          Des images qui racontent.
        </p>
      </div>

      <div className="flex flex-col px-6 sm:px-12 py-10">
        <a href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors self-start">
          <ArrowLeft size={16} strokeWidth={1.5} />
          Retour au site
        </a>

        <div className="flex-1 flex items-center">
          <div className="w-full max-w-sm mx-auto py-12">
            <p className="masthead text-[2.4rem]">Maison Colyne</p>
            <p className="adm-eyebrow mt-3 mb-12">Administration</p>

            <h1 className="adm-h2 mb-8">Connexion</h1>

            {error && (
              <p className="adm-alert-error mb-6" role="alert">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="adm-label">
                  E-mail
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="adm-input"
                  autoComplete="email"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="password" className="adm-label">
                  Mot de passe
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="adm-input"
                  autoComplete="current-password"
                />
              </div>
              <button type="submit" disabled={isLoading} className="adm-btn-primary w-full h-12 mt-3">
                {isLoading ? 'Connexion…' : 'Se connecter'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { AuthProvider } from './context/AuthContext';
import ThemeProvider from './components/ThemeProvider';

// Chargés d'emblée : la page d'accueil et son cadre. Le reste (dont tout l'admin)
// n'est téléchargé qu'à la visite de la page concernée.
import LayoutPublic from './layout/LayoutPublic';
import Home from './pages/public/Home';

// Layouts
const LayoutAdmin = lazy(() => import('./layout/LayoutAdmin'));

// Pages publiques
const Portfolio = lazy(() => import('./pages/public/Portfolio'));
const Prestations = lazy(() => import('./pages/public/Prestations'));
const PrestationDetail = lazy(() => import('./pages/public/PrestationDetail'));
const APropos = lazy(() => import('./pages/public/APropos'));
const Contact = lazy(() => import('./pages/public/Contact'));
const Blog = lazy(() => import('./pages/public/Blog'));
const Article = lazy(() => import('./pages/public/Article'));
const MentionsLegales = lazy(() => import('./pages/public/MentionsLegales'));
const PolitiqueConfidentialite = lazy(() => import('./pages/public/PolitiqueConfidentialite'));
const CGV = lazy(() => import('./pages/public/CGV'));
const NotFound = lazy(() => import('./pages/public/NotFound'));

// Pages admin
const Login = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const PrestationsAdmin = lazy(() => import('./pages/admin/PrestationsAdmin'));
const BlogAdmin = lazy(() => import('./pages/admin/BlogAdmin'));
const ContentAdmin = lazy(() => import('./pages/admin/ContentAdmin'));
const AppearanceAdmin = lazy(() => import('./pages/admin/AppearanceAdmin'));
const PortfolioAdmin = lazy(() => import('./pages/admin/PortfolioAdmin'));
const TestimonialsAdmin = lazy(() => import('./pages/admin/TestimonialsAdmin'));
const ContactMessagesAdmin = lazy(() => import('./pages/admin/ContactMessagesAdmin'));
const PagesLegalesAdmin = lazy(() => import('./pages/admin/PagesLegalesAdmin'));
const ActualitesAdmin = lazy(() => import('./pages/admin/ActualitesAdmin'));

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    // La section visée peut n'exister qu'après le chargement de la page : on la guette un instant.
    let tries = 0;
    const timer = setInterval(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target || ++tries > 40) {
        clearInterval(timer);
        target?.scrollIntoView();
      }
    }, 50);
    return () => clearInterval(timer);
  }, [pathname, hash]);

  return null;
};

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <ThemeProvider>
        <Router>
          <ScrollToTop />
          <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            {/* Routes publiques */}
            <Route path="/" element={<LayoutPublic />}>
              <Route index element={<Home />} />
              <Route path="portfolio" element={<Portfolio />} />
              <Route path="prestations" element={<Prestations />} />
              <Route path="prestation/:slug" element={<PrestationDetail />} />
              <Route path="a-propos" element={<APropos />} />
              <Route path="contact" element={<Contact />} />
              <Route path="blog" element={<Blog />} />
              <Route path="blog/:slug" element={<Article />} />
              <Route path="mentions-legales" element={<MentionsLegales />} />
              <Route path="politique-confidentialite" element={<PolitiqueConfidentialite />} />
              <Route path="cgv" element={<CGV />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Route de connexion admin */}
            <Route path="/admin/login" element={<Login />} />

            {/* Routes admin protégées */}
            <Route path="/admin" element={<LayoutAdmin />}>
              <Route index element={<Dashboard />} />
              <Route path="prestations" element={<PrestationsAdmin />} />
              <Route path="blog" element={<BlogAdmin />} />
              <Route path="portfolio" element={<PortfolioAdmin />} />
              <Route path="contenu" element={<ContentAdmin />} />
              <Route path="apparence" element={<AppearanceAdmin />} />
              {/* Anciennes rubriques, regroupées dans « Contenu du site » */}
              <Route path="media" element={<Navigate to="/admin/contenu?page=home" replace />} />
              <Route path="testimonials" element={<TestimonialsAdmin />} />
              <Route path="messages" element={<ContactMessagesAdmin />} />
              <Route path="pages" element={<Navigate to="/admin/contenu" replace />} />
              <Route path="actualites" element={<ActualitesAdmin />} />
              <Route path="pages-legales" element={<PagesLegalesAdmin />} />
            </Route>
          </Routes>
          </Suspense>
        </Router>
        </ThemeProvider>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;

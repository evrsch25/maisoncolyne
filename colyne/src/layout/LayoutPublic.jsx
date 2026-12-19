import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import StructuredData from '../components/StructuredData';

// Chargée après la page : elle embarque la bibliothèque d'animation.
const NewsPopup = lazy(() => import('../components/NewsPopup'));

const LayoutPublic = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      <Suspense fallback={null}>
        <NewsPopup />
      </Suspense>
      <StructuredData />
    </div>
  );
};

export default LayoutPublic;


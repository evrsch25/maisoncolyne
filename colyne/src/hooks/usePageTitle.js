import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getImageUrl } from '../utils/api';

const SITE = 'Maison Colyne';
const SITE_URL = 'https://maisoncolyne.fr';
export const DEFAULT_DESCRIPTION =
  'Maison Colyne, photographe en Dordogne : portrait féminin, grossesse, nouveau-né, bébé et famille. Une photographie lumineuse, naturelle et intemporelle.';

const setMeta = (attr, key, content) => {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const setCanonical = (href) => {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
};

const toAbsolute = (image) => {
  if (!image) return '';
  const url = getImageUrl(image);
  return url.startsWith('http') ? url : `${SITE_URL}${url}`;
};

/**
 * Titre et balises de référencement de la page : description, URL canonique,
 * aperçus de partage (Open Graph / Twitter). noIndex pour les pages à ne pas référencer.
 */
const usePageTitle = (pageName, { description, image, type = 'website', noIndex = false } = {}) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const title = pageName ? `${pageName} · ${SITE}` : `${SITE} · Photographe en Dordogne`;
    const desc = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, ' ').trim().slice(0, 160);
    const url = `${SITE_URL}${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`;
    const imageUrl = toAbsolute(image);

    document.title = title;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noIndex ? 'noindex, follow' : '');
    setCanonical(url);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:image', imageUrl);
    setMeta('name', 'twitter:card', imageUrl ? 'summary_large_image' : 'summary');
  }, [pageName, description, image, type, noIndex, pathname]);
};

export default usePageTitle;

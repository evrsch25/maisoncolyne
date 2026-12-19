import { useEffect } from 'react';
import { useData } from '../context/DataContext';

const SITE_URL = 'https://maisoncolyne.fr';

/** Fiche « entreprise locale » lue par Google (nom, adresse, contact, réseaux), tirée de la config de l'admin. */
const StructuredData = () => {
  const { config } = useData();

  useEffect(() => {
    const contact = config?.contact || {};
    const address = contact.address || '';
    const postal = address.match(/\b(\d{5})\s+(.+)$/);
    const data = {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#business`,
      name: config?.site?.name || 'Maison Colyne',
      description: config?.site?.tagline || undefined,
      url: SITE_URL,
      email: contact.email || undefined,
      telephone: contact.phone || undefined,
      address: address
        ? {
            '@type': 'PostalAddress',
            streetAddress: postal ? address.slice(0, postal.index).replace(/[,\s]+$/, '') : address,
            postalCode: postal?.[1],
            addressLocality: postal?.[2],
            addressCountry: 'FR'
          }
        : undefined,
      sameAs: Object.values(config?.social || {}).filter(Boolean)
    };

    let script = document.getElementById('ld-business');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'ld-business';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }, [config]);

  return null;
};

export default StructuredData;

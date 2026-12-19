// Type de demande du formulaire de contact pour une carte cadeau
export const GIFT_CARD = 'Carte cadeau';

export const shortTitle = (title = '') => title.replace(/^Séance\s+/i, '');

// Ordre de présentation sur le site ; une séance inconnue passe à la fin.
const ORDER = [/portrait/i, /grossesse|maternit/i, /naissance|nouveau/i, /b[ée]b[ée]/i, /famille/i, /mariage/i];

const rank = (prestation) => {
  const index = ORDER.findIndex((pattern) => pattern.test(prestation.title || ''));
  return index === -1 ? ORDER.length : index;
};

export const byEditorialOrder = (prestations) => [...prestations].sort((a, b) => rank(a) - rank(b));

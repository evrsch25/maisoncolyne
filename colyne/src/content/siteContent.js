/**
 * Tout le contenu modifiable du site : chaque texte et chaque photo, rangés par page.
 *
 * - `path` : où la valeur est enregistrée dans la configuration (admin > Contenu du site).
 *   Les nouveaux champs vont dans `texts.*` / `images.*` ; les anciens gardent leur place.
 * - `default` : ce qui s'affiche tant que rien n'est saisi.
 * - `media` : pour une photo, l'emplacement de l'ancienne rubrique « Médias » repris par défaut.
 *
 * Le site lit ces valeurs avec useContent() ; la page d'admin est générée à partir d'ici :
 * ajouter un champ ici le rend aussitôt modifiable.
 */

const BOOK = 'Réserver une séance';

export const CONTENT_PAGES = [
  {
    id: 'general',
    label: 'Informations',
    sections: [
      {
        title: 'Identité',
        fields: [
          { path: 'site.name', label: 'Nom du site', default: 'Maison Colyne' },
          { path: 'site.tagline', label: 'Slogan (repris par Google)', default: 'Photographe professionnelle en Dordogne' },
        ],
      },
      {
        title: 'Coordonnées',
        help: "Affichées sur la page Contact et dans le pied de page.",
        fields: [
          { path: 'contact.phone', label: 'Téléphone', default: '+33 6 67 91 47 07' },
          { path: 'contact.email', label: 'E-mail', default: 'maisoncolyne@gmail.com' },
          { path: 'contact.address', label: 'Adresse', default: "1840 route d'Aquitaine, 24580 Rouffignac-Saint-Cernin-De-Reilhac" },
        ],
      },
      {
        title: 'Réseaux sociaux',
        help: 'Laissez vide pour masquer un réseau.',
        fields: [
          { path: 'social.instagram', label: 'Instagram (lien)', default: '' },
          { path: 'social.facebook', label: 'Facebook (lien)', default: '' },
          { path: 'social.pinterest', label: 'Pinterest (lien)', default: '' },
        ],
      },
    ],
  },
  {
    id: 'menu',
    label: 'Menu & pied de page',
    sections: [
      {
        title: 'Menu',
        fields: [
          { path: 'texts.navHome', label: 'Accueil (menu mobile)', default: 'Accueil' },
          { path: 'texts.navPortfolio', label: 'Portfolio', default: 'Portfolio' },
          { path: 'texts.navSeances', label: 'Séances', default: 'Séances' },
          { path: 'texts.navAbout', label: 'À propos', default: 'À propos' },
          { path: 'texts.navJournal', label: 'Journal', default: 'Journal' },
          { path: 'texts.navContact', label: 'Contact', default: 'Contact' },
        ],
      },
      {
        title: 'Pied de page',
        fields: [
          { path: 'texts.footerTagline', label: 'Phrase du pied de page', default: 'Portrait féminin, maternité & famille' },
          { path: 'texts.footerGiftLink', label: 'Lien vers les cartes cadeaux', default: 'Cartes cadeaux' },
        ],
      },
    ],
  },
  {
    id: 'home',
    label: 'Accueil',
    url: '/',
    sections: [
      {
        title: 'Couverture',
        help: "Sans photo choisie, le site prend un portrait féminin du portfolio au bon format.",
        fields: [
          { path: 'images.homeCover', type: 'image', label: 'Photo — ordinateur (horizontale)', media: ['accueil', 'couverture'] },
          { path: 'images.homeCoverMobile', type: 'image', label: 'Photo — téléphone (verticale)', media: ['accueil', 'couverture-mobile'] },
          { path: 'hero.slides.0.title', label: 'Accroche', default: 'Portrait féminin, maternité & famille' },
          { path: 'texts.homeAwardsCount', label: 'Après le nombre de photos primées', default: 'photographies primées' },
          { path: 'texts.homeAwardsLink', label: 'Lien vers les distinctions', default: 'Voir les distinctions' },
        ],
      },
      {
        title: 'Distinctions',
        help: "Les photos primées et leur distinction se gèrent dans Portfolio. Ici : le titre, le texte par défaut et les récompenses sans photo.",
        fields: [
          { path: 'texts.homeAwardsTitle', label: 'Titre', default: 'Distinctions' },
          { path: 'texts.awardDefault', label: 'Texte d’une photo primée sans distinction renseignée', default: 'Photographie primée' },
          {
            path: 'awards',
            type: 'list',
            label: 'Récompenses sans photo',
            item: 'récompense',
            fields: [
              { key: 'title', label: 'Récompense' },
              { key: 'year', label: 'Année' },
              { key: 'description', label: 'Détail', type: 'textarea' },
            ],
          },
        ],
      },
      {
        title: 'Deux photos et leurs textes',
        fields: [
          { path: 'home.duoBlocks.0.image', type: 'image', label: 'Photo de gauche', media: ['accueil', 'bienvenue'] },
          { path: 'home.duoBlocks.0.title', label: 'Titre de gauche', default: 'Le regard' },
          { path: 'home.duoBlocks.0.text', type: 'textarea', label: 'Texte de gauche', default: 'Portrait féminin. Lumière juste. Rien de trop.' },
          { path: 'home.duoBlocks.1.image', type: 'image', label: 'Photo de droite', media: ['accueil', 'pourquoi-choisir'] },
          { path: 'home.duoBlocks.1.title', label: 'Titre de droite', default: 'La présence' },
          { path: 'home.duoBlocks.1.text', type: 'textarea', label: 'Texte de droite', default: 'Maternité & famille. Des images qui tiennent.' },
        ],
      },
      {
        title: 'Témoignages et fin de page',
        help: 'Les témoignages eux-mêmes se gèrent dans la rubrique Témoignages.',
        fields: [
          { path: 'texts.homeTestimonialsTitle', label: 'Titre des témoignages', default: 'Témoignages' },
          { path: 'texts.homeClosing', label: 'Phrase de fin', default: 'L’exigence du regard.' },
          { path: 'texts.homeClosingButton', label: 'Bouton', default: BOOK },
        ],
      },
      {
        title: 'Google',
        fields: [
          {
            path: 'texts.seoHome',
            type: 'textarea',
            label: 'Description dans les résultats (160 caractères max.)',
            default: 'Maison Colyne, photographe en Dordogne : portrait féminin, grossesse, nouveau-né, bébé et famille. Une photographie lumineuse, naturelle et intemporelle.',
          },
        ],
      },
    ],
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    url: '/portfolio',
    sections: [
      {
        title: 'Page',
        help: 'Les photos se gèrent dans la rubrique Portfolio.',
        fields: [
          { path: 'texts.portfolioTitle', label: 'Titre', default: 'Portfolio' },
          { path: 'texts.portfolioButton', label: 'Bouton en bas de page', default: BOOK },
          {
            path: 'texts.seoPortfolio',
            type: 'textarea',
            label: 'Description Google',
            default: 'Portfolio de Maison Colyne : portraits féminins, grossesse, nouveau-nés, bébés, familles et mariages, dont plusieurs photographies primées.',
          },
        ],
      },
    ],
  },
  {
    id: 'seances',
    label: 'Séances',
    url: '/prestations',
    sections: [
      {
        title: 'Page des séances',
        help: 'Chaque séance (textes, photos, tarifs) se gère dans la rubrique Séances.',
        fields: [
          { path: 'texts.seancesTitle', label: 'Titre', default: 'Séances' },
          { path: 'texts.seancesButton', label: 'Bouton', default: BOOK },
          {
            path: 'texts.seoSeances',
            type: 'textarea',
            label: 'Description Google',
            default: 'Les séances photo Maison Colyne en Dordogne : grossesse, naissance, bébé et enfant, famille, portrait féminin. Déroulé, tarifs et réservation.',
          },
        ],
      },
      {
        title: 'Cartes cadeaux',
        help: 'En bas de la page Séances. Le bouton ouvre le formulaire avec « Carte cadeau » déjà choisi.',
        fields: [
          { path: 'giftCard.image', type: 'image', label: 'Photo (facultative)' },
          { path: 'giftCard.title', label: 'Titre', default: 'Cartes cadeaux' },
          {
            path: 'giftCard.text',
            type: 'textarea',
            label: 'Texte',
            default: "Offrez une séance photo à quelqu'un qui compte pour vous. Écrivez-moi pour composer la carte cadeau ensemble.",
          },
          { path: 'texts.giftCardButton', label: 'Bouton', default: 'Demander une carte cadeau' },
        ],
      },
      {
        title: "Page d'une séance",
        help: '« Toujours compris » se modifie dans chaque séance.',
        fields: [
          { path: 'texts.seanceBookButton', label: 'Bouton du haut', default: 'Réserver cette séance' },
          { path: 'texts.seanceCollectionsTitle', label: 'Titre des tarifs', default: 'Les collections' },
          { path: 'texts.seanceBookTitle', label: 'Titre du formulaire', default: 'Réserver' },
          { path: 'texts.seanceAllLink', label: 'Lien de retour', default: 'Toutes les séances' },
        ],
      },
    ],
  },
  {
    id: 'about',
    label: 'À propos',
    url: '/a-propos',
    sections: [
      {
        title: 'Présentation',
        fields: [
          { path: 'images.aboutPortrait', type: 'image', label: 'Portrait', media: ['a-propos', 'photo-portrait'] },
          { path: 'about.introTitle', label: 'Titre', default: 'À propos' },
          { path: 'about.introText', type: 'textarea', rows: 10, label: 'Texte', default: '' },
        ],
      },
      {
        title: 'Suite de la page',
        fields: [
          { path: 'texts.aboutAwardsTitle', label: 'Titre des distinctions', default: 'Distinctions' },
          { path: 'images.aboutWide', type: 'image', label: 'Grande photo (horizontale)', media: ['a-propos', 'photo-hero'] },
          {
            path: 'about.philosophy',
            type: 'textarea',
            label: 'Phrase de fin',
            default: "Peu de pose. Beaucoup d'écoute. Des images qui vous ressemblent.",
          },
          { path: 'texts.aboutButton', label: 'Bouton', default: BOOK },
          {
            path: 'texts.seoAbout',
            type: 'textarea',
            label: 'Description Google',
            default: 'Colyne, photographe en Dordogne : son parcours, son regard et sa façon de travailler la lumière naturelle.',
          },
        ],
      },
    ],
  },
  {
    id: 'journal',
    label: 'Journal',
    url: '/blog',
    sections: [
      {
        title: 'Page',
        help: 'Les articles se gèrent dans la rubrique Journal.',
        fields: [
          { path: 'texts.journalTitle', label: 'Titre', default: 'Journal' },
          { path: 'texts.journalEmpty', label: 'Sans article', default: 'Aucun article pour le moment.' },
          { path: 'texts.journalAllLink', label: "Lien de retour sous un article", default: 'Tout le journal' },
          {
            path: 'texts.seoJournal',
            type: 'textarea',
            label: 'Description Google',
            default: 'Le journal de Maison Colyne : conseils pour préparer sa séance photo, coulisses et actualités.',
          },
        ],
      },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    url: '/contact',
    sections: [
      {
        title: 'Page',
        help: 'Téléphone, e-mail et adresse : onglet Informations.',
        fields: [
          { path: 'texts.contactTitle', label: 'Titre', default: 'Contact' },
          {
            path: 'texts.seoContact',
            type: 'textarea',
            label: 'Description Google',
            default: 'Contacter Maison Colyne pour réserver une séance photo en Dordogne : formulaire, e-mail et téléphone.',
          },
        ],
      },
      {
        title: 'Questions fréquentes',
        fields: [
          { path: 'texts.faqTitle', label: 'Titre', default: 'Avant la séance' },
          {
            path: 'faq',
            type: 'list',
            label: 'Questions',
            item: 'question',
            fields: [
              { key: 'question', label: 'Question' },
              { key: 'answer', label: 'Réponse', type: 'textarea' },
            ],
          },
        ],
      },
    ],
  },
];

export const CONTENT_FIELDS = Object.fromEntries(
  CONTENT_PAGES.flatMap((page) => page.sections.flatMap((section) => section.fields)).map((f) => [f.path, f])
);

/** Valeur à un chemin « a.b.0.c » ; undefined si absente. */
export const getPath = (object, path) =>
  path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);

/** Copie de l'objet avec la valeur posée au chemin donné (crée les objets / tableaux manquants). */
export const setPath = (object, path, value) => {
  const [key, ...rest] = path.split('.');
  const isIndex = /^\d+$/.test(key);
  const copy = Array.isArray(object) ? [...object] : object ? { ...object } : isIndex ? [] : {};
  if (!rest.length) {
    copy[key] = value;
    return copy;
  }
  const child = object?.[key];
  copy[key] = setPath(child ?? (/^\d+$/.test(rest[0]) ? [] : {}), rest.join('.'), value);
  return copy;
};

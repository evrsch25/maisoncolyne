const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
  site: {
    name: { type: String, default: 'Maison Colyne' },
    tagline: { type: String, default: 'Portrait féminin, maternité & famille' },
    description: { type: String },
    location: { type: String, default: 'Rouffignac-Saint-Cernin-De-Reilhac, France' }
  },
  hero: {
    slides: [{
      title: { type: String },
      subtitle: { type: String },
      order: { type: Number, default: 0 }
    }]
  },
  contact: {
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    messenger: { type: String }
  },
  social: {
    instagram: { type: String },
    facebook: { type: String },
    pinterest: { type: String }
  },
  about: {
    shortDescription: { type: String },
    fullDescription: { type: String },
    philosophy: { type: String },
    introTitle: { type: String, default: 'À propos' },
    introText: { type: String },
    equipment: [{
      name: String,
      description: String
    }]
  },
  home: {
    duoBlocks: [{
      title: { type: String, default: '' },
      text: { type: String, default: '' },
      image: { type: String, default: '' },
      order: { type: Number, default: 0 }
    }]
  },
  // Textes et photos du site modifiables dans l'admin (Contenu du site).
  // Clés et valeurs par défaut : colyne/src/content/siteContent.js
  texts: { type: mongoose.Schema.Types.Mixed, default: {} },
  images: { type: mongoose.Schema.Types.Mixed, default: {} },
  // Section « Cartes cadeaux » de la page Séances
  giftCard: {
    title: { type: String, default: '' },
    text: { type: String, default: '' },
    image: { type: String, default: '' }
  },
  awards: [{
    title: { type: String, required: true },
    year: { type: String, default: '' },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 }
  }],
  theme: {
    ivory: { type: String, default: '#F7F3EA' },
    linen: { type: String, default: '#E8E0D2' },
    ink: { type: String, default: '#11100E' },
    muted: { type: String, default: '#6A6259' },
    accent: { type: String, default: '#6B1724' }
  },
  testimonials: [{
    name: { type: String, required: true },
    service: { type: String },
    text: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 }
  }],
  faq: [{
    question: { type: String, required: true },
    answer: { type: String, required: true },
    order: { type: Number, default: 0 }
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

configSchema.statics.getConfig = async function() {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({});
  }
  return config;
};

configSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Config', configSchema);

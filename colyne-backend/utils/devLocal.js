/**
 * Lance l'API en local, sans jamais toucher à la vraie base.
 *
 *   npm run dev:local            démarre (remplit la base au premier lancement)
 *   npm run dev:local -- --reset repart du contenu public du site en ligne
 *
 * - MongoDB tourne sur le PC, les données sont dans .local-db/ (ignoré par Git)
 * - le contenu est copié en LECTURE SEULE depuis l'API publique du site
 * - l'envoi d'emails est neutralisé
 */
const path = require('path');
const fs = require('fs');

const SOURCE = 'https://maisoncolyne.fr';
const MONGO_PORT = 27027;
const DB_PATH = path.join(__dirname, '..', '.local-db');
const UPLOADS = path.join(__dirname, '..', 'uploads');

// Défini avant tout chargement de .env : dotenv n'écrase pas ces valeurs.
Object.assign(process.env, {
  MONGODB_URI: `mongodb://127.0.0.1:${MONGO_PORT}/colyne-local`,
  NODE_ENV: 'development',
  PORT: '5000',
  JWT_SECRET: 'local-uniquement',
  JWT_EXPIRE: '7d',
  EMAIL_HOST: '127.0.0.1',
  EMAIL_PORT: '1',
  EMAIL_USER: 'local',
  EMAIL_PASSWORD: 'local',
  EMAIL_FROM: 'local@example.com',
  EMAIL_TO: 'local@example.com',
  CLIENT_URL: 'http://localhost:5173'
});

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server-core');

const fetchPublic = async (route) => {
  const res = await fetch(`${SOURCE}/api/${route}`);
  if (!res.ok) throw new Error(`${route} : HTTP ${res.status}`);
  return (await res.json()).data;
};

// Distinctions lues sur les médailles incrustées dans les photos. Elles ne sont pas
// encore saisies dans l'admin du site en ligne : on les ajoute ici pour la maquette.
const DISTINCTIONS = [
  { match: 'IMG_3905', level: 'Excellence', date: 'février 2026' },
  { match: '645404732', level: 'Mention honorable Or', date: 'février 2026' },
  { match: 'IMG_8554', level: 'Mention honorable Or', date: 'novembre 2025' },
  { match: 'IMG_4008', level: 'Mention honorable Argent', date: 'septembre 2025' },
  { match: 'IMG_4837', level: 'Mention honorable Argent', date: 'septembre 2025' },
  { match: 'IMG_0335', level: 'Mention honorable Argent', date: 'juillet 2025' }
];

const collectUploads = (value, found = new Set()) => {
  if (typeof value === 'string' && value.startsWith('/uploads/')) found.add(value);
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectUploads(v, found));
  return found;
};

const downloadMissing = async (urls) => {
  const wanted = urls.flatMap((u) => [u, u.replace(/\.([^.]+)$/, '_thumb.$1')]);
  let count = 0;
  for (const url of wanted) {
    const file = path.resolve(UPLOADS, url.slice('/uploads/'.length));
    if (!file.startsWith(UPLOADS + path.sep) || fs.existsSync(file)) continue;
    const res = await fetch(SOURCE + encodeURI(url));
    if (!res.ok || !(res.headers.get('content-type') || '').startsWith('image/')) continue;
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    count += 1;
  }
  console.log(`🖼️  ${count} image(s) téléchargée(s)`);
};

const seed = async () => {
  const sources = [
    ['Config', 'config'],
    ['Prestation', 'prestations'],
    ['Portfolio', 'portfolio'],
    ['MediaStatic', 'media-static?active=true'],
    ['Testimonial', 'testimonials?active=true'],
    ['BlogPost', 'blog'],
    ['Actualite', 'actualites']
  ];
  await mongoose.connection.dropDatabase();
  const uploads = new Set();
  for (const [name, route] of sources) {
    const data = await fetchPublic(route);
    const docs = Array.isArray(data) ? data : [data];
    if (name === 'Portfolio') {
      docs.forEach((doc) => {
        const found = doc.titree && DISTINCTIONS.find((d) => doc.image.includes(d.match));
        if (found) {
          Object.assign(doc, { awardName: 'Legacy Photography Awards', awardLevel: found.level, awardDate: found.date });
        }
      });
    }
    collectUploads(docs, uploads);
    if (docs.length) await require(`../models/${name}`).insertMany(docs);
    console.log(`📥 ${name} : ${docs.length}`);
  }
  await require('../models/User').create({
    username: 'local',
    email: 'local@example.com',
    password: 'local-only',
    role: 'admin'
  });
  await downloadMissing([...uploads]);
};

(async () => {
  fs.mkdirSync(DB_PATH, { recursive: true });
  fs.mkdirSync(UPLOADS, { recursive: true });
  const mongo = await MongoMemoryServer.create({
    instance: { port: MONGO_PORT, ip: '127.0.0.1', dbPath: DB_PATH, storageEngine: 'wiredTiger' }
  });
  process.on('SIGINT', async () => {
    await mongo.stop({ doCleanup: false });
    process.exit(0);
  });

  await mongoose.connect(process.env.MONGODB_URI);
  const empty = (await mongoose.connection.db.listCollections().toArray()).length === 0;
  if (empty || process.argv.includes('--reset')) await seed();
  await mongoose.disconnect();

  console.log('🔒 Base LOCALE — admin : local@example.com / local-only');
  require('../server');
})().catch((err) => {
  console.error('❌', err.message);
  process.exit(1);
});

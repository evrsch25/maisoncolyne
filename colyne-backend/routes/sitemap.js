const express = require('express');
const Prestation = require('../models/Prestation');
const BlogPost = require('../models/BlogPost');

const router = express.Router();

const SITE_URL = (process.env.SITE_URL || 'https://maisoncolyne.fr').replace(/\/$/, '');
const STATIC_PAGES = [
  ['/', '1.0'],
  ['/portfolio', '0.9'],
  ['/prestations', '0.9'],
  ['/a-propos', '0.7'],
  ['/blog', '0.7'],
  ['/contact', '0.6'],
  ['/mentions-legales', '0.1'],
  ['/politique-confidentialite', '0.1'],
  ['/cgv', '0.1']
];

const escapeXml = (value) =>
  String(value).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

const entry = (loc, priority, lastmod) =>
  `  <url><loc>${escapeXml(SITE_URL + loc)}</loc>${
    lastmod ? `<lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>` : ''
  }<priority>${priority}</priority></url>`;

// GET /sitemap.xml : pages fixes + chaque séance + chaque article publié
router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const [prestations, posts] = await Promise.all([
      Prestation.find({}, 'slug updatedAt').lean(),
      BlogPost.find({ published: { $ne: false } }, 'slug updatedAt').lean()
    ]);
    const urls = [
      ...STATIC_PAGES.map(([loc, priority]) => entry(loc, priority)),
      ...prestations.map((p) => entry(`/prestation/${encodeURIComponent(p.slug)}`, '0.8', p.updatedAt)),
      ...posts.map((p) => entry(`/blog/${encodeURIComponent(p.slug)}`, '0.6', p.updatedAt))
    ];
    res
      .type('application/xml')
      .set('Cache-Control', 'public, max-age=3600')
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

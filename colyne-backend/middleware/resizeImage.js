const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const sharp = require('sharp');

const UPLOADS = path.join(__dirname, '..', 'uploads');
const CACHE = path.join(__dirname, '..', '.image-cache');
// Liste fermée : un visiteur ne peut pas faire générer des tailles à l'infini.
const WIDTHS = [480, 900, 1400, 2000, 2800];
// Tailles demandées par la plupart des écrans : préparées à l'avance.
const WARM_WIDTHS = [480, 900, 1400];
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif|tiff?)$/i;

const pending = new Map();

const build = async (source, target, width) => {
  await fs.promises.mkdir(CACHE, { recursive: true });
  const temp = `${target}.${process.pid}.tmp`;
  await sharp(source)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(temp);
  await fs.promises.rename(temp, target);
};

/** Chemin de la version réduite d'une image, générée une seule fois puis gardée sur disque. */
const getVariant = async (source, width) => {
  const stat = await fs.promises.stat(source);
  const key = crypto.createHash('sha1').update(`${source}|${stat.mtimeMs}|${width}`).digest('hex');
  const target = path.join(CACHE, `${key}.webp`);
  if (!fs.existsSync(target)) {
    if (!pending.has(key)) {
      pending.set(key, build(source, target, width).finally(() => pending.delete(key)));
    }
    await pending.get(key);
  }
  return target;
};

/**
 * Prépare les tailles courantes des images données (noms de fichiers de uploads/),
 * une à la fois pour ne pas saturer le serveur. Sans argument : toutes les images.
 */
const warmImages = async (filenames) => {
  try {
    const files = filenames || (await fs.promises.readdir(UPLOADS));
    for (const name of files) {
      if (!IMAGE_EXT.test(name) || name.includes('_thumb')) continue;
      const source = path.join(UPLOADS, name);
      for (const width of WARM_WIDTHS) {
        await getVariant(source, width).catch(() => {});
      }
    }
  } catch {
    // Pas de dossier uploads : rien à préparer.
  }
};

/**
 * /uploads/photo.webp?w=900 → version réduite.
 * Sans ?w (ou en cas de souci), l'original est servi par express.static.
 */
const resizeImage = async (req, res, next) => {
  const width = Number(req.query.w);
  if (!WIDTHS.includes(width)) return next();

  try {
    const source = path.resolve(UPLOADS, `.${decodeURIComponent(req.path)}`);
    if (!source.startsWith(UPLOADS + path.sep)) return next();
    const target = await getVariant(source, width);

    // Le nom de fichier change à chaque upload : l'image peut être gardée longtemps.
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.type('image/webp');
    return fs.createReadStream(target).on('error', next).pipe(res);
  } catch {
    return next();
  }
};

module.exports = resizeImage;
module.exports.warmImages = warmImages;

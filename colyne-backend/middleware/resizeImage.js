const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const sharp = require('sharp');

const UPLOADS = path.join(__dirname, '..', 'uploads');
const CACHE = path.join(__dirname, '..', '.image-cache');
// Liste fermée : un visiteur ne peut pas faire générer des tailles à l'infini.
const WIDTHS = [480, 900, 1400, 2000, 2800];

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

/**
 * /uploads/photo.webp?w=900 → version réduite, générée une fois puis gardée sur disque.
 * Sans ?w (ou en cas de souci), l'original est servi par express.static.
 */
module.exports = async (req, res, next) => {
  const width = Number(req.query.w);
  if (!WIDTHS.includes(width)) return next();

  try {
    const source = path.resolve(UPLOADS, `.${decodeURIComponent(req.path)}`);
    if (!source.startsWith(UPLOADS + path.sep)) return next();
    const stat = await fs.promises.stat(source);

    const key = crypto.createHash('sha1').update(`${source}|${stat.mtimeMs}|${width}`).digest('hex');
    const target = path.join(CACHE, `${key}.webp`);

    if (!fs.existsSync(target)) {
      if (!pending.has(key)) {
        pending.set(key, build(source, target, width).finally(() => pending.delete(key)));
      }
      await pending.get(key);
    }

    res.setHeader('Cache-Control', 'public, max-age=2592000');
    res.type('image/webp');
    return fs.createReadStream(target).on('error', next).pipe(res);
  } catch {
    return next();
  }
};

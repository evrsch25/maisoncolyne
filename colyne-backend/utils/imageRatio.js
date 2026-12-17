const path = require('path');
const sharp = require('sharp');

const UPLOADS = path.join(__dirname, '..', 'uploads');
const cache = new Map();

/** Ratio largeur / hauteur d'une image de /uploads, ou null si elle est illisible. */
const getRatio = async (url) => {
  if (!url || !url.startsWith('/uploads/')) return null;
  if (cache.has(url)) return cache.get(url);
  const file = path.resolve(UPLOADS, url.slice('/uploads/'.length));
  if (!file.startsWith(UPLOADS + path.sep)) return null;
  try {
    const { width, height, orientation } = await sharp(file).metadata();
    const ratio = orientation >= 5 ? height / width : width / height;
    cache.set(url, ratio);
    return ratio;
  } catch {
    return null;
  }
};

module.exports = { getRatio };

const fs = require('node:fs');
const path = require('node:path');

// Match only files referenced by the current album manifest.
// Keep src and filename unchanged: existing shared links depend on them.
function addOriginals(data, originals, out, baseUrl) {
  if (!baseUrl && !fs.existsSync(originals)) return 0;
  const root = !baseUrl && fs.realpathSync(originals);
  let count = 0;
  for (const album of data.albums) {
    for (const photo of album.images) {
      const match = /^media\/(.+\.(?:jpe?g|png|gif|avif|webp))\.webp$/i.exec(photo.src);
      if (!match) continue;
      const parts = match[1].split('/').map(decodeURIComponent);
      if (parts.some(part => !part || part === '.' || part === '..' || /[\\/:]/.test(part))) {
        throw new Error('Ugyldig filsti for original: ' + photo.src);
      }
      if (photo.original) continue;
      if (baseUrl) {
        photo.original = {src: baseUrl + '/' + match[1], filename: parts.at(-1)};
        count++;
        continue;
      }
      const source = path.join(root, ...parts);
      if (!fs.existsSync(source)) continue;
      if (!fs.realpathSync(source).startsWith(root + path.sep) || !fs.statSync(source).isFile()) {
        throw new Error('Ugyldig originalfil: ' + photo.src);
      }
      const dest = path.join(out, 'originals', ...parts);
      fs.mkdirSync(path.dirname(dest), {recursive: true});
      fs.copyFileSync(source, dest);
      photo.original = {src: 'originals/' + match[1], filename: parts.at(-1)};
      count++;
    }
  }
  return count;
}

module.exports = {addOriginals};

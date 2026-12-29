const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {addOriginals} = require('../scripts/originals.cjs');
const {photoHash} = require('../src/photo-links.js');

test('Only matching JPGs become downloads and existing photo links stay stable', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'archive-jpg-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const src = path.join(dir, 'source');
  const out = path.join(dir, 'out');
  const photo = {src:'media/2026/Jul%20A/%C3%A6%23.JPG.webp', filename:'æ#.JPG.webp'};
  const other = {...photo, src:'media/2026/Jul%20B/%C3%A6%23.JPG.webp'};
  const album = {id:'one', images:[photo]};
  const data = {albums:[album, {id:'two', images:[other]}]};
  const link = photoHash(album, photo);
  assert.equal(addOriginals(data, src, out), 0);
  const sub = path.join(src, '2026', 'Jul A');
  fs.mkdirSync(sub, {recursive:true});
  const bytes = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  fs.writeFileSync(path.join(sub, 'æ#.JPG'), bytes);
  fs.writeFileSync(path.join(sub, 'private.jpg'), bytes);
  assert.equal(addOriginals(data, src, out), 1);
  assert.equal(photoHash(album, photo), link);
  assert.equal(photo.src, 'media/2026/Jul%20A/%C3%A6%23.JPG.webp');
  assert.deepEqual(photo.original, {src:'originals/2026/Jul%20A/%C3%A6%23.JPG', filename:'æ#.JPG'});
  assert.equal(other.original, undefined);
  const dest = path.join(out, 'originals', '2026', 'Jul A');
  assert.deepEqual(fs.readdirSync(dest), ['æ#.JPG']);
  assert.deepEqual(fs.readFileSync(path.join(dest, photo.original.filename)), bytes);
  photo.src = 'media/%2E%2E/outside.jpg.webp';
  assert.throws(() => addOriginals(data, src, out), /Ugyldig filsti/);
});

test('PNG downloads preserve their filename and use the encoded album path', () => {
  const photo = {src:'media/2026/A%20B/Logo.PNG.webp', filename:'Logo.PNG.webp'};
  const data = {albums:[{images:[photo]}]};
  assert.equal(addOriginals(data,null,null,'https://example.org/photos'),1);
  assert.deepEqual(photo.original,{src:'https://example.org/photos/2026/A%20B/Logo.PNG',filename:'Logo.PNG'});
  assert.equal(photo.filename,'Logo.PNG.webp');
});

const test=require('node:test');
const assert=require('node:assert/strict');
const links=require('../src/photo-links.js');
const album={id:'test-album',images:[{filename:'første bilde #1.jpg.webp'},{filename:'second.jpg.webp'},{filename:'third.jpg.webp'}]};

// Model browser history, including restored history.state after a reload.
function browser(initial=['#folders','#album/test-album']){
 const entries=initial.map(hash=>({hash,state:null}));let position=entries.length-1,changes=0;
 const location={get hash(){return entries[position].hash;}};
 const onChange=()=>{changes++;};
 const history={
  get state(){return entries[position].state;},
  pushState(state,unused,hash){entries.splice(++position);entries.push({hash,state:structuredClone(state)});},
  replaceState(state,unused,hash){entries[position]={hash,state:structuredClone(state)};},
  back(){if(position>0){position--;onChange();}},
  forward(){if(position<entries.length-1){position++;onChange();}}
 };
 return {location,history,onChange,entries,get changes(){return changes;}};
}
test('Photo links round-trip Unicode, spaces, # and filenames without using positions',()=>{
 const hash=links.photoHash(album,album.images[0]);
 assert.equal(hash,'#album/test-album/photo/f%C3%B8rste%20bilde%20%231.jpg.webp');
 assert.equal(links.resolve([album],links.parse(hash)).index,0);
 const reordered={...album,images:[album.images[2],album.images[0],album.images[1]]};
 const found=links.resolve([reordered],links.parse(hash));
 assert.equal(found.index,1);
 assert.equal(found.album.images[found.index].filename,album.images[0].filename);
});
test('Explicit stable IDs survive a future filename change',()=>{
 const photo={id:'persistent-id',filename:'old.jpg'};
 const hash=links.photoHash(album,photo);
 const updated={...album,images:[{...photo,filename:'renamed.jpg'}]};
 assert.equal(links.resolve([updated],links.parse(hash)).index,0);
});
test('Album-only links still resolve without selecting a photo',()=>{
 assert.deepEqual(links.resolve([album],links.parse('#album/test-album')),{album,index:-1,error:null});
 assert.equal(links.parse('#year/2026').invalid,false);
});
test('One history entry per opened viewer; switches replace it, Back closes and Forward restores it',()=>{
 const b=browser(),nav=links.createNavigation(b);
 nav.open(album,album.images[0]);
 nav.open(album,album.images[1]);
 nav.open(album,album.images[2]);
 assert.equal(b.entries.length,3);
 assert.equal(b.location.hash,links.photoHash(album,album.images[2]));
 b.history.back();assert.equal(b.location.hash,'#album/test-album');
 b.history.forward();assert.equal(b.location.hash,links.photoHash(album,album.images[2]));
 nav.close();assert.equal(b.location.hash,'#album/test-album');
 b.history.back();assert.equal(b.location.hash,'#folders');
});
test('Reload retains photo selection and closing an internally opened viewer returns to its album',()=>{
 const b=browser();links.createNavigation(b).open(album,album.images[1]);
 const reloaded=links.createNavigation(b);
 assert.equal(links.resolve([album],links.parse(b.location.hash)).index,1);
 reloaded.close();assert.equal(b.location.hash,'#album/test-album');
 b.history.back();assert.equal(b.location.hash,'#folders');
});
test('Closing a direct link replaces the URL rather than navigating to an unrelated previous page',()=>{
 const b=browser(['#unrelated',links.photoHash(album,album.images[0])]),nav=links.createNavigation(b);
 nav.open(album,album.images[2]);assert.equal(b.entries.length,2);
 nav.close();assert.equal(b.location.hash,'#album/test-album');
 assert.equal(b.entries.length,2);
 b.history.back();assert.equal(b.location.hash,'#unrelated');
});
test('Removed photos and malformed links retain the existing album and report an error',()=>{
 for(const hash of ['#album/test-album/photo/missing.jpg','#album/test-album/photo/%E0%A4%A','#album/test-album/photo/','#album/test-album/other/value','#album/test-album/photo/a/extra']){
  const result=links.resolve([album],links.parse(hash));
  assert.equal(result.album,album);assert.equal(result.index,-1);assert(result.error);
 }
 assert.equal(links.resolve([album],links.parse('#album/missing/photo/a')).error,'albumMissing');
 assert.equal(links.resolve([album],links.parse('#album/%ZZ/photo/a')).error,'invalidLink');
});
test('Clipboard success and rejected/unavailable clipboard are reported for the manual-copy UI',async()=>{
 let copied;
 assert.equal(await links.copyLink({writeText:async text=>{copied=text;}},'https://example.org/#photo'),true);
 assert.equal(copied,'https://example.org/#photo');
 assert.equal(await links.copyLink({writeText:async()=>{throw Error('denied');}},'url'),false);
 assert.equal(await links.copyLink(undefined,'url'),false);
});
test('Every published photo has an unambiguous stable ID within its album',()=>{
 const data=require('../web-archive/data.json');
 for(const a of data.albums){
  const ids=a.images.map(links.photoId);
  assert(ids.every(id=>typeof id==='string'&&id.length>0));
  assert.equal(new Set(ids).size,ids.length,a.title);
  for(const photo of a.images){
   const reversed={...a,images:[...a.images].reverse()};
   const resolved=links.resolve([reversed],links.parse(links.photoHash(a,photo)));
   assert.equal(resolved.album.images[resolved.index].src,photo.src);
  }
 }
});

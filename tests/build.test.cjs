const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {scan}=require('../scripts/build.cjs');
test('Albums follow years and preserve photographer overrides without inventing a licence',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ntnui-archive-test-'));
 try{const album=path.join(root,'2026','2026-11-20 Test');fs.mkdirSync(album,{recursive:true});fs.mkdirSync(path.join(root,'2025'));fs.writeFileSync(path.join(album,'a.jpg'),'fixture');fs.writeFileSync(path.join(album,'b.webp'),'fixture');fs.writeFileSync(path.join(album,'album.json'),JSON.stringify({title:'Test <album>',photographer:'Hannah',images:{'b.webp':{credit:'Foto: Kristin',licenseUrl:''}}}));const data=scan(root);assert.deepEqual(data.years,['2026','2025']);assert.equal(data.albums.length,1);assert.equal(data.albums[0].images.length,2);assert.equal(data.albums[0].date,'2026-11-20');assert.equal(data.albums[0].images[0].credit,'Foto: Hannah');assert.equal(data.albums[0].images[0].licenseUrl,'');assert.equal(data.albums[0].images[1].credit,'Foto: Kristin');assert.match(data.albums[0].images[0].src,/%20/);assert.equal(data.albums[0].id,scan(root).albums[0].id);}finally{if(path.dirname(root)!==path.resolve(os.tmpdir())||!path.basename(root).startsWith('ntnui-archive-test-'))throw new Error('Unsafe test cleanup');fs.rmSync(root,{recursive:true});}
});


test('Nested photo-wall albums preserve their parent and explicitly omit credits',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ntnui-archive-test-'));
 try{
  const parent=path.join(root,'2026','Julebord'),child=path.join(parent,'Fotoveggen');
  fs.mkdirSync(child,{recursive:true});
  fs.writeFileSync(path.join(parent,'a.jpg'),'fixture');
  fs.writeFileSync(path.join(parent,'album.json'),JSON.stringify({photographer:'David'}));
  fs.writeFileSync(path.join(child,'b.jpg'),'fixture');
  fs.writeFileSync(path.join(child,'album.json'),JSON.stringify({creditNotRequired:true}));
  const data=scan(root),album=data.albums.find(a=>a.title==='Julebord'),wall=data.albums.find(a=>a.title==='Fotoveggen');
  assert.equal(data.albums.length,2);assert.equal(wall.parentId,album.id);
  assert.equal(wall.images[0].credit,'');assert.equal(wall.images[0].creditNotRequired,true);
  assert.equal(album.images[0].credit,'Foto: David');assert.equal(album.parentId,null);
 }finally{if(path.dirname(root)!==path.resolve(os.tmpdir())||!path.basename(root).startsWith('ntnui-archive-test-'))throw new Error('Unsafe test cleanup');fs.rmSync(root,{recursive:true});}
});


test('A parent with no direct photos keeps its album and gets a child cover',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ntnui-archive-test-'));
 try{
  const parent=path.join(root,'2026','Julebord'),child=path.join(parent,'Julebordbilder');fs.mkdirSync(child,{recursive:true});
  fs.writeFileSync(path.join(parent,'album.json'),JSON.stringify({title:'Julebord 2026'}));fs.writeFileSync(path.join(child,'a.jpg'),'fixture');
  const data=scan(root),album=data.albums.find(a=>a.title==='Julebord 2026'),photos=data.albums.find(a=>a.title==='Julebordbilder');
  assert.equal(album.images.length,0);assert.equal(photos.parentId,album.id);assert.equal(album.cover,photos.cover);
 }finally{if(path.dirname(root)!==path.resolve(os.tmpdir())||!path.basename(root).startsWith('ntnui-archive-test-'))throw new Error('Unsafe test cleanup');fs.rmSync(root,{recursive:true});}
});


test('Excluded photos stay on disk but are omitted from the album',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ntnui-archive-test-'));
 try{
  const dir=path.join(root,'2026','Test');fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'keep.jpg'),'fixture');fs.writeFileSync(path.join(dir,'other-team.jpg'),'fixture');
  fs.writeFileSync(path.join(dir,'album.json'),JSON.stringify({excludeImages:['other-team.jpg']}));
  assert.deepEqual(scan(root).albums[0].images.map(i=>i.filename),['keep.jpg']);assert(fs.existsSync(path.join(dir,'other-team.jpg')));
 }finally{if(path.dirname(root)!==path.resolve(os.tmpdir())||!path.basename(root).startsWith('ntnui-archive-test-'))throw new Error('Unsafe test cleanup');fs.rmSync(root,{recursive:true});}
});

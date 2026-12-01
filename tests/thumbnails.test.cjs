const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),sharp=require('sharp');
const {addThumbnails}=require('../scripts/thumbnails.cjs');
sharp.cache(false); // Release Windows file handles before fixture cleanup/rebuild.

test('Previews preserve orientation, covers, stable photo links and full-size downloads',async()=>{
 const out=fs.mkdtempSync(path.join(os.tmpdir(),'ntnui-thumbnails-test-'));
 try{
  fs.mkdirSync(path.join(out,'media'));
  await sharp({create:{width:1200,height:1800,channels:3,background:'#257941'}}).jpeg().toFile(path.join(out,'media','portrett æ.jpg'));
  await sharp({create:{width:1800,height:1200,channels:3,background:'#2581ac'}}).jpeg().toFile(path.join(out,'media','landscape.jpg'));
  const original=fs.readFileSync(path.join(out,'media','portrett æ.jpg'));
  const photo={src:'media/portrett%20%C3%A6.jpg',filename:'portrett æ.jpg',credit:'Foto: Test'},second={src:'media/landscape.jpg',filename:'landscape.jpg'};
  const data={albums:[{id:'parent',cover:photo.src,images:[]},{id:'child',cover:photo.src,images:[photo,second]}]};
  const stats=await addThumbnails(data,out);
  assert.equal(stats.count,2);assert(stats.previewBytes<stats.sourceBytes);
  assert.equal(data.albums[0].coverThumbnail,photo.thumbnail);
  assert.equal(data.albums[1].coverThumbnail,photo.thumbnail);
  const portrait=await sharp(path.join(out,photo.thumbnail)).metadata(),landscape=await sharp(path.join(out,second.thumbnail)).metadata();
  assert.deepEqual([portrait.width,portrait.height],[400,600]);assert.deepEqual([landscape.width,landscape.height],[600,400]);
  assert.equal(photo.src,'media/portrett%20%C3%A6.jpg');assert.equal(photo.filename,'portrett æ.jpg');assert.equal(photo.credit,'Foto: Test');
  assert.deepEqual(fs.readFileSync(path.join(out,'media','portrett æ.jpg')),original);
  const thumbnail=photo.thumbnail;data.albums[1].images.reverse();await addThumbnails(data,out);assert.equal(photo.thumbnail,thumbnail);
 }finally{
  if(path.dirname(out)!==path.resolve(os.tmpdir())||!path.basename(out).startsWith('ntnui-thumbnails-test-'))throw new Error('Unsafe test cleanup');
  fs.rmSync(out,{recursive:true});
 }
});

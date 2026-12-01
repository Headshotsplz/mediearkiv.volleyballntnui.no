const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const sharp=require('sharp');

// Build previews from the published web copies, never rescan original albums.
async function addThumbnails(data,out){
 const sources=[...new Set(data.albums.flatMap(album=>[album.cover,...album.images.map(photo=>photo.src)]).filter(Boolean))];
 const previews=new Map();let index=0,previewBytes=0,sourceBytes=0;
 const directory=path.join(out,'thumbnails');fs.mkdirSync(directory,{recursive:true});
 async function worker(){
  while(index<sources.length){
   const src=sources[index++];
   const input=path.resolve(out,...src.split('/').map(decodeURIComponent));
   if(!input.startsWith(path.resolve(out)+path.sep))throw new Error('Ugyldig bildebane: '+src);
   const thumbnail='thumbnails/'+crypto.createHash('sha256').update(src).digest('hex')+'.webp';
   const info=await sharp(input).autoOrient().resize({width:600,height:600,fit:'inside',withoutEnlargement:true}).webp({quality:72}).toFile(path.join(out,thumbnail));
   previews.set(src,thumbnail);previewBytes+=info.size;sourceBytes+=fs.statSync(input).size;
  }
 }
 await Promise.all(Array.from({length:4},worker));
 for(const album of data.albums){
  album.coverThumbnail=previews.get(album.cover)||'';
  for(const photo of album.images)photo.thumbnail=previews.get(photo.src);
 }
 return {count:sources.length,previewBytes,sourceBytes};
}
module.exports={addThumbnails};

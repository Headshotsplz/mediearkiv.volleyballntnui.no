const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
const {scan}=require('./build.cjs');
const root=path.resolve(__dirname,'..');
async function prepare(){
 const originals=path.join(root,'bilder');
 if(!fs.existsSync(originals))throw new Error('Originalmappen bilder finnes ikke på denne maskinen. Bruk npm run build for ferdige nettbilder.');
 let data=scan(originals);
 const selected=process.argv[2];
 if(selected&&(!selected.startsWith('--album=')||process.argv.length!==3))throw new Error('Bruk --album=2026/Album for ett album');
 let previous;
 if(selected){
  const relative=selected.slice('--album='.length).replaceAll('\\','/');
  const target=path.resolve(originals,relative);
  if(!target.startsWith(originals+path.sep)||!fs.existsSync(target))throw new Error('Ugyldig albummappe');
  const selectedId=require('node:crypto').createHash('sha256').update(relative).digest('hex').slice(0,16);
  const selectedIds=new Set([selectedId]);
  let added;do{added=false;for(const album of data.albums)if(selectedIds.has(album.parentId)&&!selectedIds.has(album.id)){selectedIds.add(album.id);added=true;}}while(added);
  data.albums=data.albums.filter(a=>selectedIds.has(a.id));
  if(!data.albums.length)throw new Error('Fant ingen bilder i valgt album');
  previous=JSON.parse(fs.readFileSync(path.join(root,'web-archive','data.json'),'utf8'));
 }
 const out=path.resolve(root,'web-archive');
 const marker=path.join(out,'.prepared-images');
 if(path.dirname(out)!==root||path.basename(out)!=='web-archive')throw new Error('Uventet målmappe');
 if(fs.existsSync(out)){
  if(fs.lstatSync(out).isSymbolicLink()||!fs.existsSync(marker))throw new Error('web-archive er ikke en administrert mappe');
  if(!selected)fs.rmSync(out,{recursive:true});
 }
 fs.mkdirSync(path.join(out,'media'),{recursive:true});fs.writeFileSync(marker,'Generated web copies; originals remain in bilder');
 let bytes=0,count=0;const converted=new Map();
 for(const album of data.albums){
  const cover=album.cover;
  for(const photo of album.images){
   const source=photo.src;
   const relative=source.slice('media/'.length).split('/').map(decodeURIComponent).join(path.sep);
   const input=path.resolve(originals,relative);
   if(!input.startsWith(originals+path.sep))throw new Error('Uventet bildebane');
   const destination=path.join(out,'media',relative+'.webp');
   fs.mkdirSync(path.dirname(destination),{recursive:true});
   const info=await sharp(input).autoOrient().resize({width:2400,height:2400,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toFile(destination);
   photo.src=source+'.webp';photo.filename+='.webp';converted.set(source,photo.src);
   if(source===cover)album.cover=photo.src;
   bytes+=info.size;count++;
  }
 }
 for(const album of data.albums)if(converted.has(album.cover))album.cover=converted.get(album.cover);
 if(previous){const changed=new Set(data.albums.map(a=>a.id));data={years:[...new Set([...previous.years,...data.years])].sort().reverse(),albums:[...previous.albums.filter(a=>!changed.has(a.id)),...data.albums]};}
 fs.writeFileSync(path.join(out,'data.json'),JSON.stringify(data,null,2)+'\n');
 console.log(`Klargjort ${count} nettbilder, ${(bytes/1024/1024).toFixed(1)} MB. Originalene er uendret.`);
}
prepare().catch(error=>{console.error(error.message);process.exitCode=1;});

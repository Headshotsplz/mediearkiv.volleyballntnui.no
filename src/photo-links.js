(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.PhotoLinks=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 // Filenames identify existing photos independently of their album position.
 // An explicit ID can be retained if a future importer renames a file.
 const photoId=photo=>photo.id||photo.filename;
 const albumHash=id=>'#album/'+encodeURIComponent(id);
 const photoHash=(album,photo)=>albumHash(album.id)+'/photo/'+encodeURIComponent(photoId(photo));
 function parse(hash){
  const raw=hash.replace(/^#/,'').split('/');
  let parts;try{parts=raw.map(decodeURIComponent);}catch{
   let album=null;try{if(raw[0]==='album')album=decodeURIComponent(raw[1]||'')||null;}catch{}
   return {album,photo:null,invalid:true};
  }
  if(parts[0]==='album')return {
   album:parts[1]||null,
   photo:parts[2]==='photo'&&parts[3]?parts[3]:null,
   invalid:!parts[1]||!(parts.length===2||(parts.length===4&&parts[2]==='photo'&&parts[3]))
  };
  if(parts[0]==='year')return {album:null,photo:null,year:parts[1]||null,invalid:parts.length!==2||!/^\d{4}$/.test(parts[1])};
  return {album:null,photo:null,invalid:!['','folders','content','guidelines','kontakt'].includes(parts[0])};
 }
 function resolve(albums,route){
  const album=albums.find(a=>a.id===route.album)||null;
  if(route.invalid)return {album,index:-1,error:'invalidLink'};
  if(route.album&&!album)return {album:null,index:-1,error:'albumMissing'};
  const index=album&&route.photo!==null?album.images.findIndex(p=>photoId(p)===route.photo):-1;
  return {album,index,error:route.photo!==null&&index<0?'photoMissing':null};
 }
 function createNavigation({location,history,onChange}){
  const cleanState=()=>{const state={...(history.state||{})};delete state.archivePhoto;return state;};
  return {
   open(album,photo){
    const route=parse(location.hash);
    const switching=route.album===album.id&&route.photo!==null&&!route.invalid;
    const state=switching?history.state:{...cleanState(),archivePhoto:{returnTo:albumHash(album.id)}};
    history[switching?'replaceState':'pushState'](state,'',photoHash(album,photo));
    onChange();
   },
   close(){
    const route=parse(location.hash);
    if(!route.album)return;
    const target=albumHash(route.album);
    if(history.state?.archivePhoto?.returnTo===target){history.back();}
    else{history.replaceState(cleanState(),'',target);onChange();}
   }
  };
 }
 async function copyLink(clipboard,url){
  try{await clipboard.writeText(url);return true;}catch{return false;}
 }
 return {photoId,albumHash,photoHash,parse,resolve,createNavigation,copyLink};
});

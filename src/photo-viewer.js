(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.PhotoViewer=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 function albumCredits(album){
  const credits=new Map();
  for(const photo of album?.images||[]){
   if(photo.creditNotRequired||!photo.credit)continue;
   if(!credits.has(photo.credit))credits.set(photo.credit,{credit:photo.credit,creditUrl:photo.creditUrl||''});
  }
  return [...credits.values()];
 }
 function attachSwipe(element,onSwipe,{enabled=()=>true}={}){
  let start=null;
  const reset=()=>{start=null;};
  element.addEventListener('touchstart',event=>{
   reset();if(event.touches.length!==1||!enabled())return;
   const touch=event.touches[0];
   start={id:touch.identifier,x:touch.clientX,y:touch.clientY,time:event.timeStamp};
  },{passive:true});
  element.addEventListener('touchmove',event=>{
   if(!start)return;
   if(event.touches.length!==1||!enabled()){reset();return;}
   const touch=event.touches[0],dx=Math.abs(touch.clientX-start.x),dy=Math.abs(touch.clientY-start.y);
   // Once a vertical scroll starts, it must not become a photo change.
   if(dy>10&&dy>dx)reset();
  },{passive:true});
  element.addEventListener('touchend',event=>{
   const initial=start;reset();
   if(!initial||event.touches.length||!enabled())return;
   const touch=Array.from(event.changedTouches).find(t=>t.identifier===initial.id);
   if(!touch)return;
   const dx=touch.clientX-initial.x,dy=touch.clientY-initial.y;
   const threshold=Math.max(40,Math.min(80,element.clientWidth*.15));
   if(event.timeStamp-initial.time>1000||Math.abs(dx)<threshold||Math.abs(dx)<Math.abs(dy)*1.5)return;
   onSwipe(dx<0?'next':'previous');
  },{passive:true});
  element.addEventListener('touchcancel',reset,{passive:true});
  return reset;
 }
 return {albumCredits,attachSwipe};
});

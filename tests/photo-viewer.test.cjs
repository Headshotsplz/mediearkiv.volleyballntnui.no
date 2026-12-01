const test=require('node:test'),assert=require('node:assert/strict');
const {albumCredits,attachSwipe}=require('../src/photo-viewer.js');
function gesture(){
 const handlers={},changes=[];let active=true;
 const element={clientWidth:320,addEventListener(name,fn,options){assert.equal(options.passive,true);handlers[name]=fn;}};
 const reset=attachSwipe(element,direction=>changes.push(direction),{enabled:()=>active});
 const point=(x,y,id=1)=>({clientX:x,clientY:y,identifier:id});
 const send=(name,touches,changedTouches=[],timeStamp=0)=>handlers[name]({touches,changedTouches,timeStamp});
 return {changes,reset,point,send,disable(){active=false;}};
}
test('Horizontal touch gestures move one photo in the matching direction',()=>{
 const g=gesture();
 g.send('touchstart',[g.point(250,100)]);g.send('touchmove',[g.point(100,105)]);
 g.send('touchend',[],[g.point(80,105)],250);assert.deepEqual(g.changes,['next']);
 g.send('touchstart',[g.point(80,100)]);g.send('touchend',[],[g.point(250,100)],250);
 assert.deepEqual(g.changes,['next','previous']);
});
test('Taps, vertical scrolls, diagonal drags and long presses do not change photos',()=>{
 for(const [x,y,time] of [[245,100,200],[250,250,200],[100,250,200],[50,100,1200]]){
  const g=gesture();g.send('touchstart',[g.point(250,100)]);g.send('touchmove',[g.point(x,y)]);g.send('touchend',[],[g.point(x,y)],time);assert.deepEqual(g.changes,[]);
 }
 const g=gesture();g.send('touchstart',[g.point(250,100)]);g.send('touchmove',[g.point(250,150)]);g.send('touchend',[],[g.point(50,150)],250);assert.deepEqual(g.changes,[]);
});
test('Pinch, cancelled touch, zoomed/closed viewer and image changes cancel pending swipes',()=>{
 for(const cancel of ['pinch','cancel','disabled','reset']){
  const g=gesture();g.send('touchstart',[g.point(250,100)]);
  if(cancel==='pinch')g.send('touchstart',[g.point(250,100),g.point(100,100,2)]);
  if(cancel==='cancel')g.send('touchcancel',[]);
  if(cancel==='disabled')g.disable();
  if(cancel==='reset')g.reset();
  g.send('touchend',[],[g.point(50,100)],250);assert.deepEqual(g.changes,[]);
 }
});
test('Album credits preserve exact credit strings and profile links without duplicates',()=>{
 const first={credit:'Foto: Kristin Sel Skråmestø / @kristinselfoto',creditUrl:'https://www.instagram.com/kristinselfoto/'};
 const second={credit:'Foto: Hannah Brevik Aarønes'};
 assert.deepEqual(albumCredits({images:[first,first,second]}),[first,{...second,creditUrl:''}]);
});
test('No credit is invented for photo walls, empty parent albums or the archive overview',()=>{
 assert.deepEqual(albumCredits({images:[{credit:'Do not display',creditNotRequired:true}]}),[]);
 assert.deepEqual(albumCredits({images:[],photographer:'Parent name'}),[]);
 assert.deepEqual(albumCredits(null),[]);
 const data=require('../web-archive/data.json');
 assert.deepEqual(albumCredits(data.albums.find(a=>a.title==='Fotoveggen')),[]);
 assert.equal(albumCredits(data.albums.find(a=>a.title==='Midtnordisk'))[0].credit,'Foto: Hannah Brevik Aarønes');
});

(() => {
 'use strict';
 const data=window.ARCHIVE||{years:[],albums:[]};const $=id=>document.getElementById(id);
 const words={nb:{archive:'Bildearkiv',usage:'Bruk av bilder',club:'Klubbens nettside',title:'Mediearkiv',intro:'Kamper, lag og livet i klubben.\nFinn bildene fra NTNUI Volleyball.',browse:'Utforsk arkivet',collection:'BILDER FRA KLUBBEN',footer:'Klubbens bilder, samlet på ett sted.',contact:'Kontakt oss',albums:'Album',photos:'bilder',albumCount:'album',empty:'Her kommer albumene',emptyText:'Bildene blir tilgjengelige når de første albumene er lagt til.',close:'Lukk',previous:'Forrige bilde',next:'Neste bilde',copy:'Kopier kreditering',download:'Last ned nettversjon',license:'Se lisens',missing:'Fotograf ikke oppgitt',copied:'Krediteringen er kopiert.',copyFailed:'Kunne ikke kopiere. Marker og kopier krediteringen over.',notFound:'Albumet finnes ikke',viewPhoto:'Åpne bilde',menu:'Meny'},en:{archive:'Photo archive',usage:'Using photos',club:'Club website',title:'Media archive',intro:'Matches, teams and club life.\nExplore photos from NTNUI Volleyball.',browse:'Explore the archive',collection:'PHOTOS FROM THE CLUB',footer:'The club’s photos, all in one place.',contact:'Contact us',albums:'Albums',photos:'photos',albumCount:'albums',empty:'Albums are on their way',emptyText:'Photos will be available when the first albums are added.',close:'Close',previous:'Previous photo',next:'Next photo',copy:'Copy credit',download:'Download web version',license:'View licence',missing:'Photographer not specified',copied:'Credit copied.',copyFailed:'Could not copy. Select and copy the credit above.',notFound:'Album not found',viewPhoto:'Open photo',menu:'Menu'}};
 Object.assign(words.nb,{join:'Bli med',teams:'Våre lag',matches:'Kamper og tabell',about:'Om klubben',members:'For medlemmer',honors:'Hedersbevisninger',training:'Treningstider',suggestions:'Forbedringsforslag',eventsHandbook:'Arrangementshåndbok',clubHandbook:'Klubbhåndbok',antidoping:'Antidoping'});
 Object.assign(words.en,{join:'Join us',teams:'Our teams',matches:'Matches and standings',about:'About the club',members:'For members',honors:'Honours',training:'Training times',suggestions:'Suggestions',eventsHandbook:'Event handbook',clubHandbook:'Club handbook',antidoping:'Anti-doping'});
 Object.assign(words.nb,{contactEyebrow:'VI SEES I HALLEN',contactTitle:'Noe du lurer på?',contactBody:'Spørsmål om bilder, kreditering eller bruk? Kontakt oss.',report:'Varsling'});
 Object.assign(words.en,{contactEyebrow:'SEE YOU ON COURT',contactTitle:'Any questions?',contactBody:'Questions about photos, credits or usage? Contact us.',report:'Report a concern'});
 Object.assign(words.nb,{sourceAlbum:'Last ned via Google Foto ↗',sourceHelp:'Åpne albumet og velg ⋮ → Last ned alle for å laste ned hele albumet. Enkeltbilder kan også lastes ned der.'});
 Object.assign(words.en,{sourceAlbum:'Download via Google Photos ↗',sourceHelp:'Open the album and choose ⋮ → Download all to download the entire album. You can also download individual photos there.'});
 Object.assign(words.nb,{"guidelinesTitle":"Kreditering av bilder","picturesBody":"Når du bruker eller deler et bilde, skal fotografen krediteres slik det står ved bildet. Åpne bildet og bruk «Kopier kreditering» for å få riktig navn og eventuell Instagram-konto.","creditExampleLabel":"Eksempel for bilder tatt av Kristin Sel Skråmestø:","creditExample":"Foto: Kristin Sel Skråmestø / @kristinselfoto","creditException":"Album som er merket uten krav om kreditering, som Fotoveggen, er unntatt."});
 Object.assign(words.en,{"guidelinesTitle":"Photo credits","picturesBody":"When using or sharing a photo, credit the photographer as shown with the image. Open the photo and select “Copy credit” to get the correct name and any Instagram handle.","creditExampleLabel":"Example for photos by Kristin Sel Skråmestø:","creditExample":"Foto: Kristin Sel Skråmestø / @kristinselfoto","creditException":"Albums marked as not requiring a credit, such as Fotoveggen, are exempt."});
 Object.assign(words.nb,{copyLink:'Kopier bildelenke',linkCopied:'Bildelenken er kopiert.',linkCopyFailed:'Kunne ikke kopiere automatisk. Marker og kopier lenken nedenfor.',manualLink:'Bildelenke',photoMissing:'Bildet finnes ikke lenger i dette albumet. Du kan se de andre bildene nedenfor.',albumMissing:'Albumet i lenken finnes ikke lenger. Gå tilbake til bildearkivet for å finne andre album.',invalidLink:'Bildelenken er ugyldig. Velg et bilde fra albumet, eller gå tilbake til bildearkivet.'});
 Object.assign(words.en,{copyLink:'Copy photo link',linkCopied:'Photo link copied.',linkCopyFailed:'Could not copy automatically. Select and copy the link below.',manualLink:'Photo link',photoMissing:'This photo is no longer in the album. You can browse the remaining photos below.',albumMissing:'The album in this link no longer exists. Return to the photo archive to find other albums.',invalidLink:'This photo link is invalid. Choose a photo from the album or return to the photo archive.'});
 Object.assign(words.nb,{latestAlbums:'Nyeste album',copyAlbum:'Kopier albumlenke',albumCopied:'Albumlenken er kopiert.',albumLink:'Albumlenke'});
 Object.assign(words.en,{latestAlbums:'Latest albums',copyAlbum:'Copy album link',albumCopied:'Album link copied.',albumLink:'Album link'});
 let lang='nb';try{lang=localStorage.getItem('archive-language')==='en'?'en':'nb';}catch{}
 const links=window.PhotoLinks;
 Object.assign(words.nb,{years:'Årsmapper'});Object.assign(words.en,{years:'Year folders'});
 let currentAlbum=null,photoIndex=0,renderedAlbum,renderedYear,copyRequest=0;const t=key=>words[lang][key]||key;
 function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
 function route(){return links.parse(location.hash);}
 function image(src,alt){const img=el('img');img.src=src;img.alt=alt;img.loading='lazy';img.decoding='async';img.addEventListener('load',()=>img.classList.toggle('portrait',img.naturalHeight>img.naturalWidth));return img;}
 function children(album){return data.albums.filter(a=>a.parentId===album.id);}
 function photoCount(album){return album.images.length+children(album).reduce((n,a)=>n+photoCount(a),0);}
 function albumCard(album){const card=el('a','folder-card album-card');card.href='#album/'+album.id;const cover=el('div','folder-cover');const coverImage=image(album.coverThumbnail||album.cover,'');if(album.coverFit==='contain')coverImage.style.objectFit='contain';cover.append(coverImage);const bar=el('div','folder-bar');bar.append(el('h3','',album.title),el('small','',`${album.date?new Intl.DateTimeFormat(lang==='nb'?'nb-NO':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(album.date+'T12:00:00Z'))+' · ':''}${photoCount(album)} ${t('photos')}`));card.append(cover,bar);return card;}
 function crumb(label,href){const node=el(href?'a':'span','',label);if(href)node.href=href;else node.setAttribute('aria-current','page');$('breadcrumbs').append(node);}
 function yearCard(year){
  const albums=data.albums.filter(a=>!a.parentId&&a.year===year),card=el('a','folder-card album-card');card.href='#year/'+year;
  const cover=el('div','folder-cover'),art=el('div','year-art');art.append(el('strong','',year));art.setAttribute('aria-hidden','true');cover.append(art);
  const bar=el('div','folder-bar');bar.append(el('h3','',year),el('small','',`${albums.length} ${t('albumCount')} · ${albums.reduce((n,a)=>n+photoCount(a),0)} ${t('photos')}`));card.append(cover,bar);return card;
 }
 function newestFirst(a,b){
  return b.date.localeCompare(a.date)||a.title.localeCompare(b.title,lang);
 }
 function renderHome(years){
  const grid=$('grid');
  grid.className='archive-home';
  const latest=data.albums.filter(a=>!a.parentId&&a.date&&photoCount(a)>0).sort(newestFirst).slice(0,3);
  if(latest.length){
   const cards=el('div','folder-grid latest-albums');
   cards.append(...latest.map(albumCard));
   grid.append(el('h2','',t('latestAlbums')),cards);
  }
  const folders=el('div','folder-grid');
  folders.append(...years.map(yearCard));
  grid.append(el('h2','',t('years')),folders);
 }
 function addAlbumLink(album){
  const actions=$('album-credit');
  const row=actions.querySelector('.album-credit-row')||el('div','album-credit-row');
  if(!row.parentNode)actions.append(row);
  const button=el('button','album-copy-credit',t('copyAlbum'));
  button.type='button';
  const status=el('p','album-copy-status');
  status.setAttribute('role','status');
  const field=el('input','album-link-field');
  field.type='url';
  field.readOnly=true;
  field.setAttribute('aria-label',t('albumLink'));
  field.hidden=true;
  const url=new URL(links.albumHash(album.id),location.origin+location.pathname).href;
  button.onclick=async()=>{
   status.textContent='';
   field.hidden=true;
   const copied=await links.copyLink(navigator.clipboard,url);
   if(!row.isConnected)return;
   status.textContent=t(copied?'albumCopied':'linkCopyFailed');
   if(!copied){
    field.value=url;
    field.hidden=false;
    field.focus();
    field.select();
   }
  };
  row.insertBefore(button,row.querySelector('.album-copy-status'));
  row.append(status,field);
 }
 function render(){
  const {album:id,year}=route();currentAlbum=id?data.albums.find(a=>a.id===id):null;renderedAlbum=id;renderedYear=year;
  const credits=window.PhotoViewer.albumCredits(currentAlbum);
  $('album-credit').replaceChildren();$('album-credit').hidden=!currentAlbum;
  for(const item of credits){
   const row=el('div','album-credit-row'),line=el('p'),url=safeLicence(item.creditUrl);
   if(url){const link=el('a','',item.credit);link.href=url;link.target='_blank';link.rel='noopener noreferrer';line.append(link);}
   else line.textContent=item.credit;
   const button=el('button','album-copy-credit',t('copy')),status=el('p','album-copy-status');
   button.type='button';status.setAttribute('role','status');
   button.onclick=async()=>{
    button.disabled=true;status.textContent='';
    const copied=await links.copyLink(navigator.clipboard,item.credit);
    if(!row.isConnected)return;
    button.disabled=false;status.textContent=t(copied?'copied':'copyFailed');
   };
   row.append(line,button,status);$('album-credit').append(row);
  }
  if(currentAlbum)addAlbumLink(currentAlbum);
  const sourceAlbum=safeLicence(currentAlbum?.sourceAlbumUrl);
  $('album-downloads').hidden=!sourceAlbum;$('viewer-source-album').hidden=!sourceAlbum;
  for(const link of [$('source-album'),$('viewer-source-album')]){if(sourceAlbum)link.href=sourceAlbum;else link.removeAttribute('href');}
  $('breadcrumbs').replaceChildren();
  if(id){
   crumb(t('archive'),'#folders');$('breadcrumbs').append(el('span','','/'));
   if(currentAlbum){
    crumb(currentAlbum.year,'#year/'+currentAlbum.year);$('breadcrumbs').append(el('span','','/'));
    const ancestors=[];let parent=data.albums.find(a=>a.id===currentAlbum.parentId);
    while(parent){ancestors.unshift(parent);parent=data.albums.find(a=>a.id===parent.parentId);}
    ancestors.forEach(a=>{crumb(a.title,'#album/'+a.id);$('breadcrumbs').append(el('span','','/'));});crumb(currentAlbum.title);
   }else crumb(t('notFound'));
  }else if(year){crumb(t('archive'),'#folders');$('breadcrumbs').append(el('span','','/'));crumb(year);}
  $('subalbums').replaceChildren();$('subalbums').hidden=true;$('grid').replaceChildren();$('grid').className=currentAlbum?'photo-grid':'folder-grid';$('empty').hidden=true;$('album-description').hidden=true;
  if(currentAlbum){
   const nested=children(currentAlbum);$('subalbums').hidden=!nested.length;nested.forEach(a=>$('subalbums').append(albumCard(a)));
   $('heading').textContent=currentAlbum.title;$('count').textContent=photoCount(currentAlbum)+' '+t('photos');
   if(currentAlbum.description){$('album-description').textContent=currentAlbum.description;$('album-description').hidden=false;}
   currentAlbum.images.forEach((photo,index)=>{const button=el('button','photo');button.setAttribute('aria-label',t('viewPhoto')+' '+(index+1)+': '+photo.alt);button.append(image(photo.thumbnail||photo.src,photo.alt));button.onclick=()=>openPhoto(index);$('grid').append(button);});
  }else if(id){$('heading').textContent=t('notFound');$('count').textContent='';}
  else if(year){
   const albums=data.albums.filter(a=>!a.parentId&&a.year===year).sort(newestFirst);
   $('heading').textContent=t('albums')+' '+year;$('count').textContent=albums.length+' '+t('albumCount')+' · '+albums.reduce((n,a)=>n+photoCount(a),0)+' '+t('photos');
   albums.forEach(a=>$('grid').append(albumCard(a)));
   if(!albums.length){$('empty').hidden=false;$('empty-title').textContent=t('empty');$('empty-text').textContent=t('emptyText');}
  }else{
   const years=[...new Set([...data.years,...data.albums.map(a=>a.year)])].sort().reverse();
   $('heading').textContent=t('archive');$('count').textContent=years.length+' '+t('years').toLowerCase();
   renderHome(years);
  }
  $('status').textContent=$('heading').textContent+'. '+$('count').textContent;
 }
 function safeLicence(value){try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:'';}catch{return '';}}
 function paintPhoto(){resetSwipe();copyRequest++;$('link-status').textContent='';$('link-fallback').hidden=true;$('share-url').value='';const photo=currentAlbum.images[photoIndex];$('viewer-image').src=photo.src;$('viewer-image').alt=photo.alt;$('viewer-title').textContent=currentAlbum.title;$('viewer-position').textContent=`${photoIndex+1} / ${currentAlbum.images.length}`;$('credit').replaceChildren();$('credit').hidden=Boolean(photo.creditNotRequired);$('copy-credit').hidden=Boolean(photo.creditNotRequired);const creditUrl=safeLicence(photo.creditUrl);if(photo.credit&&creditUrl){const link=el('a','',photo.credit);link.href=creditUrl;link.target='_blank';link.rel='noopener noreferrer';$('credit').append(link);}else $('credit').textContent=photo.credit||t('missing');$('copy-credit').disabled=!photo.credit;$('copy-status').textContent='';$('download').href=photo.src;$('download').download=photo.filename;const licence=safeLicence(photo.licenseUrl);$('license').hidden=!licence;if(licence)$('license').href=licence;$('previous').disabled=photoIndex===0;$('next').disabled=photoIndex===currentAlbum.images.length-1;}
 const resetSwipe=window.PhotoViewer.attachSwipe($('viewer-image'),direction=>$(direction).click(),{
  enabled:()=>$('viewer').open&&(!window.visualViewport||window.visualViewport.scale<=1.01)
 });
 const navigation=links.createNavigation({location,history,onChange:()=>syncRoute()});
 function openPhoto(index){navigation.open(currentAlbum,currentAlbum.images[index]);}
 function syncRoute(force=false){
  const target=route(),resolved=links.resolve(data.albums,target);
  if(force||renderedAlbum!==target.album||renderedYear!==target.year)render();
  $('route-notice').hidden=!resolved.error;
  $('route-notice').textContent=resolved.error?t(resolved.error):'';
  if(resolved.index>=0&&!resolved.error){
   photoIndex=resolved.index;paintPhoto();
   if(!$('viewer').open)$('viewer').showModal();
  }else if($('viewer').open){
   copyRequest++;$('viewer').close();
   if(currentAlbum&&currentAlbum.id===target.album){
    const button=$('grid').querySelectorAll('.photo')[photoIndex];
    if(button)button.focus({preventScroll:true});
   }
  }
 }
 function closePhoto(){resetSwipe();navigation.close();}
 function language(){document.documentElement.lang=lang;document.querySelector('.skip').textContent=lang==='nb'?'Hopp til innhold':'Skip to content';document.querySelector('.brand').setAttribute('aria-label',lang==='nb'?'NTNUI Volleyball, hovedsiden':'NTNUI Volleyball, main website');$('navigation').setAttribute('aria-label',lang==='nb'?'Hovedmeny':'Main navigation');$('breadcrumbs').setAttribute('aria-label',lang==='nb'?'Brødsmuler':'Breadcrumbs');$('viewer').setAttribute('aria-label',lang==='nb'?'Bildevisning':'Photo viewer');document.title=t('title')+' | NTNUI Volleyball';document.querySelectorAll('[data-i18n]').forEach(n=>n.textContent=t(n.dataset.i18n));document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));$('menu').textContent=t('menu')+' ☰';document.querySelectorAll('[data-close]').forEach(b=>b.setAttribute('aria-label',t('close')));$('previous').setAttribute('aria-label',t('previous'));$('next').setAttribute('aria-label',t('next'));$('copy-credit').textContent=t('copy');$('download').textContent=t('download');$('license').textContent=t('license');syncRoute(true);}
 document.querySelectorAll('[data-language]').forEach(b=>b.onclick=()=>{lang=b.dataset.language;try{localStorage.setItem('archive-language',lang);}catch{}language();});
 const clubMenu=$('club-menu');
 function closeNavigation(){ $('navigation').classList.remove('open');$('menu').setAttribute('aria-expanded','false');clubMenu.open=false; }
 $('navigation').querySelectorAll('a').forEach(link=>link.addEventListener('click',closeNavigation));
 document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(clubMenu.open){clubMenu.open=false;clubMenu.querySelector('summary').focus();}else if($('navigation').classList.contains('open')){closeNavigation();$('menu').focus();}});
 document.addEventListener('click',event=>{if(!clubMenu.contains(event.target))clubMenu.open=false;});
 clubMenu.addEventListener('focusout',event=>{if(event.relatedTarget&&!clubMenu.contains(event.relatedTarget))clubMenu.open=false;});
 let hoverClose;clubMenu.addEventListener('pointerenter',event=>{if(event.pointerType!=='mouse')return;clearTimeout(hoverClose);clubMenu.open=true;});clubMenu.addEventListener('pointerleave',event=>{if(event.pointerType!=='mouse')return;clearTimeout(hoverClose);hoverClose=setTimeout(()=>{if(!clubMenu.contains(document.activeElement))clubMenu.open=false;},180);});
 $('menu').onclick=()=>{const open=$('menu').getAttribute('aria-expanded')!=='true';$('menu').setAttribute('aria-expanded',String(open));$('navigation').classList.toggle('open',open);if(!open)clubMenu.open=false;};
 $('usage-footer').onclick=()=>$('usage-dialog').showModal();document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.dataset.close==='viewer'?closePhoto():$(b.dataset.close).close());
 $('previous').onclick=()=>{if(photoIndex>0)openPhoto(photoIndex-1);};$('next').onclick=()=>{if(photoIndex<currentAlbum.images.length-1)openPhoto(photoIndex+1);};
 $('viewer').addEventListener('cancel',event=>{event.preventDefault();closePhoto();});
 $('viewer').addEventListener('keydown',event=>{if(event.target.matches('input,textarea'))return;if(event.key==='ArrowLeft'){$('previous').click();event.preventDefault();}if(event.key==='ArrowRight'){$('next').click();event.preventDefault();}});
 $('copy-credit').onclick=async()=>{try{await navigator.clipboard.writeText(currentAlbum.images[photoIndex].credit);$('copy-status').textContent=t('copied');}catch{$('copy-status').textContent=t('copyFailed');}};
 $('copy-link').onclick=async()=>{
  const request=++copyRequest,url=new URL(links.photoHash(currentAlbum,currentAlbum.images[photoIndex]),location.href).href;
  const copied=await links.copyLink(navigator.clipboard,url);
  if(request!==copyRequest||!$('viewer').open)return;
  $('link-status').textContent=t(copied?'linkCopied':'linkCopyFailed');
  $('link-fallback').hidden=copied;
  if(!copied){$('share-url').value=url;$('share-url').focus();$('share-url').select();}
 };
 window.addEventListener('hashchange',()=>{const target=route(),changedAlbum=renderedAlbum!==target.album||renderedYear!==target.year;closeNavigation();syncRoute();if(changedAlbum&&location.hash!=='#folders')window.scrollTo(0,0);});language();
})();

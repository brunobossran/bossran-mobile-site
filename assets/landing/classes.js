(()=>{
 const $=s=>document.querySelector('#classes '+s), buttons=s=>[...document.querySelectorAll('#classes '+s)];
 const roster=[
  ['gunner','Double Guns','Fight from a distance with twin guns, explosives or lasers.',{Dex:'Fire rapid shots from long range.',Pow:'Trade speed for heavy shots and bombs.',Int:'Use ion attacks and laser skills.'}],
  ['brawler','Fists','Close the gap and stay on your opponent with punches and kicks.',{Dex:'Chain quick punches and use Evasive Dance.',Pow:'Land heavy kicks at close range.',Int:'Use energy skills to reach beyond your fists.'}],
  ['swordsman','Sword','Lead the charge with quick slashes or heavy sword strikes.',{Dex:'Keep pressure on nearby enemies with quick cuts.',Pow:'Hit hard with heavy, close-range sword skills.',Int:'Reach farther with energy skills like Cyclone Slash.'}],
  ['archer','Bow','Keep moving and fire from a distance. Help your party dodge incoming attacks.',{Dex:'Shoot quickly and improve party evasion.',Pow:'Strike from a distance with Armor Piercing Shot.',Int:'Use energy arrows and Eagle’s Sight.'}],
  ['shaman','Staff','Keep your party alive, cast attack spells or fight up close with a spear.',{'Int support':'Heal and protect your teammates.','Int attack':'Cast fire, ice and dragon spells from a distance.',Pow:'Switch to a spear for close-range combat.'}],
  ['extreme','Dag','Mix skills from Brawler, Swordsman, Archer and Shaman on one character.',{Pow:'Try close combat with blades and gauntlets.',Dex:'Switch between quick strikes and bow attacks.',Int:'Mix magic into your attacks with a staff.'}]
 ];
 const colors={Orange:'#ffa12a',Purple:'#b379ff',Red:'#ff4439',Green:'#42eb89','Sky blue':'#42cfff',White:'#ffffff'};
 const title=s=>s[0].toUpperCase()+s.slice(1);
 let selected=0,hue='Orange',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,ready=false,loadStudio,enabled=false,revision=0;
 const stage=$('.arena'),model=$('#model'),poster=$('.poster'),hint=$('.turnhint'),play=$('#motion'),controls=$('.moves');
 function ensureStudio(){
  return loadStudio??=new Promise((ok,no)=>{
   const loader=document.createElement('script');loader.src='assets/studio.js';
   loader.onload=ok;loader.onerror=()=>{loadStudio=null;no(new Error('3D unavailable'))};
   document.head.append(loader);
  });
 }
 {
 const duo=document.querySelector('#duo'),button=document.querySelector('#playduo');
 const label=button.querySelector('.label');
 function sceneState(on){
   label.textContent=on?'Pause scene':'Play scene';
   button.setAttribute('aria-pressed',String(on));
 }
 duo.addEventListener('playing',()=>{duo.parentNode.classList.add('live');sceneState(true)});
 duo.addEventListener('pause',()=>sceneState(false));
 duo.addEventListener('ended',()=>duo.parentNode.classList.remove('live'));
 function stop(){duo.pause()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(duo);
 document.addEventListener('click',e=>{if(e.target.closest('[data-open]'))stop()});
 button.onclick=async()=>{
   if(!duo.paused){stop();return}
   if(!duo.src)duo.src='assets/client/'+(matchMedia('(max-width:740px)').matches?'phone':'banner')+'.mp4';
   try{await duo.play()}catch(e){
    if(e.name!=='AbortError'){duo.parentNode.classList.remove('live');label.textContent='Retry scene'}
   }
 };
 }
 function pick(group,node){for(const el of buttons(group+' button'))el.setAttribute('aria-pressed',String(el===node))}
 function option(group,label,cb){
   const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=()=>{pick(group,el);cb(el)};$(group).append(el);return el;
 }
 roster.forEach(([key],i)=>{
   const el=option('.portraits',title(key),()=>choose(i));
   el.insertAdjacentHTML('afterbegin','<span><img loading="lazy" src="assets/landing/'+key+'.jpg" alt=""></span>');
 });
 for(const [name,value] of Object.entries(colors)){
   const el=option('.swatches','',()=>{hue=name;$('.shade').textContent=name;if(ready)bossStudio.paint(value);else enable()});
   el.style.setProperty('--hue',value);el.title=name;el.setAttribute('aria-label',name);el.setAttribute('aria-pressed',String(name===hue));
 }
 function motion(){
   play.textContent=paused?'▶':'Ⅱ';play.title=paused?'Play animation':'Pause animation';
   play.setAttribute('aria-label',play.title);
   if(ready)bossStudio.pause(paused);
 }
 play.onclick=()=>{paused=!paused;motion()};
 function fail(){
   mode(false);view.hidden=true;hint.textContent='3D unavailable on this device';
   controls.hidden=true;$('.tools').hidden=true;$('.palette').hidden=true;
 }
 model.addEventListener('lost',fail);
 async function render(){
   const serial=++revision;
   ready=false;$('#makecard').hidden=true;stage.classList.remove('loaded');hint.textContent='Loading 3D…';controls.disabled=true;$('.tools').disabled=true;
   try{
    await ensureStudio();if(serial!==revision)return;
    await bossStudio.change(roster[selected][0]);if(serial!==revision)return;
    ready=true;$('#makecard').hidden=false;$('.palette').hidden=false;motion();bossStudio.paint(colors[hue]);stage.classList.add('loaded');controls.disabled=false;$('.tools').disabled=false;
    hint.textContent='Web preview · Drag to rotate';model.setAttribute('tabindex','0');
   }catch(e){if(serial===revision)fail()}
 }
 const film=$('.ingame'),view=$('.start3d'),filmPlay=$('#clientplay');
 function stopFilm(){film.pause()}
 film.addEventListener('playing',()=>{film.classList.add('visible');filmPlay.textContent='Pause footage'});
 film.addEventListener('pause',()=>filmPlay.textContent='Play footage');
 film.addEventListener('ended',()=>film.classList.remove('visible'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFilm()});
 new IntersectionObserver(([item])=>{if(!item.isIntersecting)stopFilm()}).observe(film);
 filmPlay.onclick=async()=>{
  if(!film.paused){stopFilm();return}
  if(!film.src)film.src='assets/client/'+roster[selected][0]+'.mp4';
  try{await film.play()}catch(e){if(e.name!=='AbortError')filmPlay.textContent='Replay footage'}
 };
 function mode(web){
  ++revision;enabled=web;stopFilm();film.classList.remove('visible');
  controls.hidden=!web;$('.tools').hidden=!web;$('.palette').hidden=!web;
  $('.realring').hidden=web;filmPlay.hidden=web;
  stage.classList.toggle('captured',!web);
  view.textContent=web?'Back to game footage':'3D web preview';
  if(web){render();return}
  if(ready)bossStudio.pause(true);
  ready=false;stage.classList.remove('loaded');model.removeAttribute('tabindex');
  hint.textContent='In game';$('#makecard').hidden=false;
 }
 function enable(){mode(true)}
 function choose(i){
   selected=(i+roster.length)%roster.length;
   const [key,weapon,description,builds]=roster[selected],name=title(key);
   pick('.portraits',buttons('.portraits button')[selected]);
   poster.src='assets/client/'+key+'.jpg';poster.alt=name+' in Special Angel armor with a God of War helmet and Godzilla '+weapon;
   model.setAttribute('aria-label',name+' in 3D. Drag or use arrow keys to turn. Home resets the view.');
   $('#classname').textContent=name;$('.description').textContent=description;
   $('.weapon img').src='assets/models/'+key+'.png';$('.weapon span').textContent='Godzilla '+weapon;
   $('.guide').href='class-'+key+'.html';
   $('.guide').textContent=name+' skills & builds';
   $('.builds').replaceChildren();
   for(const [label,copy] of Object.entries(builds))option('.builds',label,()=>$('.advice').textContent=copy);
   $('.builds button').click();
   $('.poses').replaceChildren();
   for(const [label,pose] of Object.entries({Idle:'idle',Run:'run',Attack:'attack'})){
    const btn=option('.poses',label,()=>{if(ready){paused=false;motion();bossStudio.animate(pose)}});
    btn.setAttribute('aria-pressed',String(pose==='idle'));
   }
   stopFilm();film.removeAttribute('src');film.load();film.classList.remove('visible');
   film.setAttribute('aria-label',name+' recorded in BossRan Mobile');
   if(enabled)render();
 }
 $('.back').onclick=()=>choose(selected-1);$('.forward').onclick=()=>choose(selected+1);
 $('.smaller').onclick=()=>bossStudio.magnify(-.14);$('.bigger').onclick=()=>bossStudio.magnify(.14);
 $('.resetview').onclick=()=>bossStudio.reset();
 let cardResources;
 $('#makecard').onclick=async()=>{
  const save=$('#makecard'),key=roster[selected][0],build=$('.builds [aria-pressed=true]').textContent;
  save.disabled=true;
  try{
   const native=!enabled,color=native?'#ffcc65':colors[hue],name=native?'In-game':hue,weapon=$('.weapon span').textContent;
   stopFilm();
   let frame;
   if(native){
    if(!window.clientCardArt?.[key])await new Promise((ok,no)=>{
     const js=document.createElement('script');js.onload=ok;js.onerror=no;js.src='assets/client/'+key+'-card.js';document.head.append(js);
    });
    frame=new Image();frame.src=window.clientCardArt[key];await frame.decode();
   }else frame=bossStudio.snapshot();
   cardResources??=new Promise((ok,no)=>{
    const js=document.createElement('script');js.src='assets/card-art.js';js.onload=ok;js.onerror=no;document.head.append(js);
   });
   await cardResources;
   const [campus,logo]=await Promise.all(window.cardArt.map(async data=>{const im=new Image();im.src=data;await im.decode();return im}));
   const out=document.createElement('canvas');out.width=1080;out.height=1350;
   const ctx=out.getContext('2d');
   ctx.drawImage(campus,-810,0,2700,1350);
   const bg=ctx.createLinearGradient(0,0,0,1350);
   bg.addColorStop(0,'#120906e8');bg.addColorStop(.45,'#1d0e0a55');bg.addColorStop(.74,'#1e0e09a6');bg.addColorStop(.85,'#110d0bf7');bg.addColorStop(1,'#0f0b08');
   ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
   ctx.drawImage(logo,40,36,295,100);
   ctx.textAlign='right';ctx.fillStyle='#ffe4a7';ctx.font='600 36px Saira';ctx.fillText('mobile.bossran.net',1024,103);
   ctx.textAlign='center';ctx.fillStyle='#fff2d9';ctx.font='700 144px Display';ctx.fillText(title(key).toUpperCase(),540,246,1010);
   if(native){
    const w=frame.width/frame.height*840;
    ctx.drawImage(frame,key==='shaman'?1080-w:540-w/2,260,w,840);
   }else{
   ctx.save();ctx.translate(540,1035);ctx.scale(1,.14);
   const floor=ctx.createRadialGradient(0,0,0,0,0,400);floor.addColorStop(0,'#090502');floor.addColorStop(.76,'#00000080');floor.addColorStop(1,color+'00');ctx.fillStyle=floor;ctx.fillRect(-410,-410,820,820);
   ctx.beginPath();ctx.arc(0,0,368,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle=color;ctx.stroke();ctx.restore();
   ctx.drawImage(frame,100,245,880,880);
   }
   ctx.fillStyle='#ffcf76';ctx.font='700 67px Display';ctx.fillText(build+' build',540,1160);
   ctx.fillStyle='#fff2dd';ctx.font='500 36px Saira';ctx.fillText('Special Angel armor   /   God of War helmet',540,1227,990);
   const line=weapon+'   /   ',rings=native?'Almighty Rings':name+' Almighty Rings';
   ctx.textAlign='left';
   const left=(1080-ctx.measureText(line+rings).width)/2;
   ctx.fillText(line,left,1288);
   ctx.fillStyle=color;ctx.fillText(rings,left+ctx.measureText(line).width,1288);
   const src=out.toDataURL('image/png');$('#previewcard').src=src;
   $('#savecard').href=src;$('#savecard').download='BossRan-'+key+'-'+build+'-'+name+'.png';
   $('#carddialog').showModal();
  }catch(e){save.textContent='Try again';cardResources=null}
  finally{save.disabled=false}
 };
 choose(0);motion();mode(false);
 view.onclick=()=>mode(!enabled);
})();

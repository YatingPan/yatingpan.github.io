'use strict'
const modes=['books','read','cases','timeline','communities','clusters','charts','home','people'],storeData={},study=$('study'),ink='#f3f0e4',coral='#ffbb74',blue='#7cd5ee',sage='#98d7bb',tints=[coral,blue],langs=['zh','la'],languages=['Chinese','Latin'],domains=['Ethics','Politics','Epistemology','Metaphysics','Religion','Natural science','Art','Education','Other'],pal=['#306598','#c25537','#4d8e61','#b0902d','#965186','#368f99','#8d6651','#e49342','#98a2ad']
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),yr=x=>x<0?-x+' BCE':x===0?'1 CE':String(x),keylist=(names,cs)=>'<div class="key">'+names.map((n,i)=>`<span><b style="background:${cs[i]}"></b>${n}</span>`).join('')+'</div>',buttons=(a,k,fn)=>'<div class="switches">'+a.map((n,i)=>`<button onclick="${fn}(${i})" class="${i===k?'active':''}">${n}</button>`).join('')+'</div>',pickrow=(fn,n,v='',a=false)=>`<button onclick="${fn}" class="pick ${a?'active':''}"><span>${n}</span><small>${v}</small></button>`,head=(name,note,ctl='')=>`<div class="stHead"><div><h1>${name}</h1><p>${note}</p></div><div class="groupCtl">${ctl}</div></div>`
const record=k=>storeData[k]??=sceneData(k)
async function sceneData(k){
 if(k==='plot')return fetchData('trends')
 const l=k.slice(0,2),v=k.slice(2)
 if(v==='reader'){
 let [[W,paths,C],labels]=await Promise.all([fetchData(l+'routes'),record(l+'index')])
 return [W,paths.map(([d,duration,censored,stops],lineage)=>{
 const witnesses=stops.map(([work,entity,title,author])=>({work,entity,idea:labels[entity][0],year:W[work][0],sources:[{title,author}]}))
 return {lineage,d,duration,censored,witnesses,first:Math.min(...witnesses.map(a=>a.year)),last:Math.max(...witnesses.map(a=>a.year))}
 }),[],C]}
 if(v==='stars')return (await fetchData(l+'panorama')).map(([x,y,z,t,c])=>[12*x,12*y,12*z,t,c,0])
 if(v==='args')return (await fetchData(l+'flows')).map(([k,w,a,b,t,ex],i)=>[k,w,null,null,ex?42809:i+1,a,b,t])
 if(v==='chron')return (await fetchData(l+'ties')).map(([p,a,b,w,t,u,v])=>[p,a,b,1,w,t,0,0,u,v])
 if(v==='people'){let [S,R]=await fetchData(l+'names');return [{},S.map(([a,b,n,list])=>[a,b,{length:n,list}]),R]}
 return fetchData(l+({index:'labels',pairs:'scatter'}[v]||v))
}
let phase=0,cancel=()=>{},PL,T,tracks,booksW,viewLang=0,routeKey='',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
document.body.insertAdjacentHTML('beforeend','<div id="hint2" hidden></div>')
const tip2=$('hint2')
function info(e,s){if(!s){tip2.hidden=true;return}tip2.textContent=s;tip2.hidden=false;tip2.style.left=clamp(e.clientX+14,2,innerWidth-tip2.offsetWidth-6)+'px';tip2.style.top=clamp(e.clientY+14,2,innerHeight-tip2.offsetHeight-6)+'px'}
function mount(s){cancel();cancel=()=>{};info();study.innerHTML=s;study.scrollTop=0}
function pane(a,b){return `<div class="stpane"><div class="scene">${a}</div><aside class="rail" id="rail">${b}</aside></div>`}
function surface(extra=''){return '<div class="surface"><canvas id="cv"></canvas>'+extra+'</div>'}
function canvasLoop(render,fps=30){
 const v=$('cv'),g=v.getContext('2d');let frame=0,last=-1000,w,h,d,reset=true
 const ro=new ResizeObserver(()=>reset=true);ro.observe(v.parentNode)
 function loop(t){frame=requestAnimationFrame(loop);if(t-last<1000/fps&&!reset||document.hidden)return;last=t
 let update=reset;if(reset){w=v.clientWidth;h=v.clientHeight;d=Math.min(2,devicePixelRatio);v.width=w*d;v.height=h*d;g.setTransform(d,0,0,d,0,0);reset=false}
 if(w&&h)render(g,w,h,t,update)}
 frame=requestAnimationFrame(loop);cancel=()=>{cancelAnimationFrame(frame);ro.disconnect()};v.onpointerleave=()=>info();return v
}
function txt(g,s,x,y,c=ink,f=15,al='left',bold=false){g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.font=`${bold?600:400} ${f}px "Times New Roman","Songti SC",SimSun,"Noto Serif CJK SC",serif`;g.fillText(s,x,y)}
function rule(g,x,y,u,v,c='#2e414c',wid=1){g.strokeStyle=c;g.lineWidth=wid;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function orb(g,x,y,r,c){g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,7);g.fill()}
function setRoute(s){if(film>=0)s=shortFilm?'panorama':'show';if(location.hash!=='#'+s)history.replaceState(null,'','#'+s)}
async function loadView(i,param=''){
 if(i===6)return loadView(2,'tang');let turn=++phase;document.body.dataset.view=modes[i];$('pair').innerHTML='';msg('');cancel();info();stop();closeP();mode=i;$('results').hidden=true;study.hidden=i<2;$('pair').hidden=i!==1;$('network').hidden=i!==0;el('nav button').forEach(b=>b.classList.toggle('on',+b.dataset.mode===i));setRoute(modes[i]+(param?'/'+param:''))
 if(i<2){msg('');if(!D.length){await language(lang,()=>{});if(turn!==phase||!D.length)return}
 if(!i){resize();return}if(!activePair)activePair=lang==='zh'?[book('孟子'),book('四书集注')]:[book('Confessiones'),book('De civitate Dei')];pair(...activePair);return}
 mount('<div class="stload">Loading texts and ideas…</div>')
 try{
 msg('');if(!T){let [p,z,l]=await Promise.all([record('plot'),record('zhreader'),record('lareader')]);PL=p;T=[z,l];booksW=T.map(u=>u[0]);tracks=T.map(toRows)}
 if(turn!==phase)return
 if(i===3){let [l,id]=param.split('/');startTime(0,l==='la'?1:0,id===undefined?l==='la'?146:113:+id)}
 if(i===4||i===5){viewLang=param.startsWith('la')?1:0;await sky(i===5,viewLang,turn,false);if(phase===turn&&i===5&&/^\d+$/.test(param.split('/')[1]||''))skySelect(+param.split('/')[1])}
 if(i===2)await research(Math.max(0,['tang','axial','renaissance'].indexOf(param)),turn)
 if(i===7)await panorama(turn);if(i===8)await peoplePage(param==='la'?1:0,turn);if(i===6)plates(Number(param)||0)
 }catch(e){console.error(e);if(phase===turn)mount(`<div class="stload">Loading failed. <button onclick="tab(${i})">Try again</button></div>`)}
}
function linkEntry(j,id){closeP();if(lang!==langs[j]||!D.length){let p=phase;language(langs[j],()=>{if(phase===p)entity(id)})}else entity(id)}
function trailButton(id){let j=langs.indexOf(lang),r=tracks?.[j].find(a=>a.v.some(x=>x.entity===id));if(r)drawer.querySelector('#desc').insertAdjacentHTML('beforebegin',`<button class="action" onclick="tab(3,'${lang}/${r.id}')">Trace these ${r.vis.length} works over time</button>`)}
function route(){let [k,...a]=location.hash.slice(1).split('/'),i=modes.indexOf(k);if(!k||k==='panorama')return present(true);if(k==='show')return present()
 // Open presentation links at the first caption of the requested section.
 tab(i<0?7:i,a.join('/'),-1,[2,3,4,5].includes(i))}
addEventListener('hashchange',route);addEventListener('DOMContentLoaded',route)

const gloss={zh229:['In the Zhuangzi, Zhuang Zhou dreams that he is a butterfly. On waking, he wonders which of the two dreamed the other.','In 819 CE, Liu Zongyuan recalls the butterfly dream in a poem about returning to the capital.'],zh113:['The Mencius records Chen Xiang reporting the position of Xu Xing. Should goods of equal measure cost the same? The rebuttal preserves the debate.','Zhu Xi identifies Chen Xiang as the speaker reporting Xu Xing, then explains how to price goods by length, weight and size.','Gu Xiancheng challenges both communal farming and uniform prices. One price, he argues, erases differences in quality.','In the late Qing, Kang Youwei returns to this dispute. Should two bolts of cloth of equal length cost the same?'],la146:['Varro discusses changing word forms in De Lingua Latina. This is the earliest record in this lineage.','In the Ars Poetica, Horace observes that words once lost may return to use.','Petrarch cites Horace to argue that words change while things endure. A line of poetry becomes evidence.']}
const loc=(j,c)=>langs[j].toUpperCase()+'-C'+String(c).padStart(5,'0')
function toRows([W,raw,R],j){return raw.map(({lineage:id,first:s,last:e,witnesses:v,d,duration,censored},idx)=>{
 let by=new Map
 for(let a of v){let b=by.get(a.work);if(!b){b=[a.year,'','',W[a.work][3],null,'',a.work,[],R.filter(x=>x.work===a.work&&x.lineage===id)];by.set(a.work,b)}
 b[7].push(a);b[1]=[...new Set(b[7].flatMap(t=>t.sources.map(z=>z.title)))].join(', ');b[2]=[...new Set(b[7].flatMap(t=>t.sources.map(z=>z.author||'Unknown')))].join(', ')}
 let n=(!j&&id===113)?'Uniform prices in the thought of Xu Xing':j&&id===146?'The rise and fall of words':v[0].idea
 return {id,idx,s,e,j,n,d,duration,censored,vis:[...by.values()].sort((a,b)=>a[0]-b[0]),v}
})}
function display(r){return r.id!=null?(r.j?'Latin':'Chinese')+' '+r.id+' · '+r.n:r.n}
let tm
function startTime(acl=0,j=0,id=113){
 let a=tracks
 tm={a,acl,density:!!acl,lang:0,years:0,domain:-1,sel:acl?null:a[j].find(r=>r.id===id)||a[j][0],step:0,hover:null,year:2000,playing:false,next:0,auto:false,scale:1,pivot:600}
 setRoute('timeline/'+(acl?'acl':langs[j]+'/'+tm.sel.id))
 mount(head('Lineages','Select an arc to trace the sources. Similar wording alone cannot establish a direct quotation.',`<button class="play" id="tplay" onclick="playTime()">Play timeline</button>`)+pane(
 `<div class="tagline">${keylist(['Latin','Chinese'],[blue,coral])}<div class="smallbar"><button class="stlink" id="density" onclick="toggleDensity()">${acl?"Hide density":"Show density"}</button><select id="tlang" aria-label="Language"><option>Both languages</option><option>Chinese only</option><option>Latin only</option></select>${acl?'':`<select id="dom" aria-label="Subject"><option>All subjects</option>${domains.map(x=>'<option>'+x+'</option>').join('')}</select>`}<select id="ts" aria-label="Minimum span"><option>Any span</option><option>500+ years</option><option>1,000+ years</option><option>1,500+ years</option></select></div></div>`+
 surface(`<div class="chrome"><button onclick="timeZoom(1.55)">＋</button><button onclick="timeZoom(.65)">−</button><button onclick="timeZoom(0)">Fit timeline</button></div>`)+
 `<div class="lead" id="tlead"></div><div class="stfoot"><output id="tyear">2000 </output><input type="range" min="-800" max="2000" step="1" value="2000" aria-label="Year" id="tc"><button class="plain" onclick="ty(2000);stopTime()">All dates</button></div>`,
 `<div id="trstat" class="kicker"></div>${acl?'':`<div class="fline" style="gap:8px;margin:10px 0"><button class="chip" onclick="findTrack(0,113)">Xu Xing on prices</button><button class="chip" onclick="findTrack(1,146)">The life of words</button></div><input type="search" id="trq" placeholder="Search ideas, people or works" aria-label="Search ideas, people or works">`}<div id="trlist"></div><div id="trinfo"></div>`))
 $('ts').onchange=$('tlang').onchange=()=>cleanTime()
 if(!acl){$('dom').onchange=cleanTime;$('trq').oninput=()=>{tm.sel=null;tm.auto=false;stopTime();applyTime()}}
 let cv=canvasLoop(manuscript)
 cv.onpointermove=e=>{let x=e.offsetX,y=e.offsetY;tm.pin=tm.lo+(x-34)/Math.max(1,cv.clientWidth-68)*(tm.hi-tm.lo);let z=lineHit(x,y);tm.hover=z?.r;tm.hp=z?.k;cv.style.cursor=z?'pointer':'crosshair'
 info(e,z?display(z.r)+' '+yr(z.r.s)+' — '+yr(z.r.e)+(z.k>=0?'\n'+z.r.vis[z.k][1]:''):'')}
 cv.onpointerleave=()=>{tm.hover=null;info()}
 let start
 cv.onpointerdown=e=>{start=[e.offsetX,tm.pivot];cv.setPointerCapture(e.pointerId);tm.moved=false}
 cv.addEventListener('pointermove',e=>{if(start&&Math.abs(start[0]-e.offsetX)>5){tm.moved=true;tm.pivot=start[1]+(start[0]-e.offsetX)*2800/tm.scale/Math.max(1,cv.clientWidth-78);tm.dirty=true}})
 cv.onpointerup=cv.onpointercancel=()=>start=null
 cv.onclick=e=>{if(tm.moved)return;let z=lineHit(e.offsetX,e.offsetY);if(z)selTime(z.r,z.k>=0?z.k:0);else if(!tm.sel?.vis){ty(Math.round(tm.lo+(e.offsetX-34)/(cv.clientWidth-68)*(tm.hi-tm.lo)));stopTime()}}
 cv.onwheel=e=>{e.preventDefault();timeZoom(e.deltaY<0?1.35:1/1.35,tm.pin)}
 applyTime()
}
function toggleDensity(){tm.density=!tm.density;tm.dirty=true;$('density').textContent=tm.density?'Hide density':'Show density'}
function cleanTime(){tm.both=false;stopTime();tm.sel=null;tm.auto=false;applyTime()}
function findTrack(j,id){startTime(0,j,id)}
function timeZoom(f,p=tm.sel?.vis?.[tm.step]?.[0]??(tm.year===2000?600:tm.year)){tm.pivot=f?p:600;tm.scale=f?clamp(tm.scale*f,1,22):1;tm.dirty=true}
function applyTime(){
 const o=tm;let min=$('ts').selectedIndex*500,L=$('tlang').selectedIndex,d=($('dom')?.selectedIndex??0)-1,q=$('trq')?.value.trim().toLowerCase()
 o.rows=o.a.flat().filter(r=>(!L||L===r.j+1)&&r.e-r.s>=min&&(d<0||r.d===d)&&(!q||display(r).toLowerCase().includes(q)||String(r.id)===q||r.v.some(v=>v.idea.toLowerCase().includes(q))||r.vis.some(v=>(v[1]+' '+v[2]).toLowerCase().includes(q))))
 o.dirty=true;o.hover=null
 let counts=[0,0];o.rows.forEach(r=>counts[r.j]++)
 $('trstat').textContent='Chinese '+num(counts[0])+' · Latin '+num(counts[1])+' lineages'
 renderRail()
}
function selTime(r,k,auto=false){tm.travel=null;
 tm.sel=r;tm.step=k;tm.auto=auto;tm.next=performance.now()+7000;stopTime();ty(2000);if(r.id!=null)setRoute('timeline/'+langs[r.j]+'/'+r.id);if(tm.scale>1)timeZoom(1,r.vis?.[k][0]??r.s)
 renderRail();info()
}
function renderRail(){
 const o=tm,r=o.sel,u=$('trinfo');$('trlist').innerHTML=''
 if(!r){
 u.innerHTML=`<h3>${o.acl?'Date range':'Index of ideas'}</h3><p class="lite">${'Ranked by number of sources. Select a lineage to follow it through successive works.'}</p><div id="trmore" class="scrollbox"></div>`
 let a=o.rows.slice().sort((a,b)=>o.acl?(b.e-b.s)-(a.e-a.s):b.vis.length-a.vis.length)
 pager('trmore',a.length?a.map(r=>pickrow(`selTime(tm.a[${r.j}][${r.idx}],0)`,`<i style="background:${tints[r.j]}"></i>${esc(o.acl?yr(r.s)+' to '+yr(r.e):display(r))}`,o.acl?(r.e-r.s)+' ':r.vis.length+' works')):['No records match these filters.'],35);return}
 let ret='<button class="stlink" onclick="cleanTime()" style="margin-top:12px">See all entries</button>'

 u.innerHTML=showWitness(r);followStation()
}
function playBoth(){startTime(0,0,113);tm.both=true;toggleWalk()}
function walk(d){selTime(tm.sel,clamp(tm.step+d,0,tm.sel.vis.length-1))}
function toggleWalk(){selTime(tm.sel,tm.step===tm.sel.vis.length-1?0:tm.step,!tm.auto)}
function ty(v){tm.year=clamp(v,-800,2000);$('tc').value=tm.year;$('tyear').textContent=yr(tm.year)+(tm.year?' ':'')}
function stopTime(){tm.playing=false;$('tplay').textContent='Play timeline'}
function playTime(){if(tm.playing)return stopTime();tm.auto=false;tm.playing=true;tm.playAt=performance.now();tm.from=tm.year>=2000?-800:tm.year;timeZoom(0);$('tplay').textContent='Pause timeline';renderRail()}



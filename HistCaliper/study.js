'use strict'
const modes=['books','read','cases','timeline','communities','clusters','charts','home','people'],storeData={},study=$('study'),ink='#f3f0e4',coral='#ffbb74',blue='#7cd5ee',sage='#98d7bb',tints=[coral,blue],langs=['zh','la'],languages=['中文','Latin'],domains=['伦理','政治','认识论','形而上学','宗教','自然科学','艺术','教育','其他'],pal=['#306598','#c25537','#4d8e61','#b0902d','#965186','#368f99','#8d6651','#e49342','#98a2ad']
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),yr=x=>x<0?'前'+-x:x===0?'公元之交':String(x),keylist=(names,cs)=>'<div class="key">'+names.map((n,i)=>`<span><b style="background:${cs[i]}"></b>${n}</span>`).join('')+'</div>',buttons=(a,k,fn)=>'<div class="switches">'+a.map((n,i)=>`<button onclick="${fn}(${i})" class="${i===k?'active':''}">${n}</button>`).join('')+'</div>',pickrow=(fn,n,v='',a=false)=>`<button onclick="${fn}" class="pick ${a?'active':''}"><span>${n}</span><small>${v}</small></button>`,head=(name,note,ctl='')=>`<div class="stHead"><div><h1>${name}</h1><p>${note}</p></div><div class="groupCtl">${ctl}</div></div>`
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
 mount('<div class="stload">正在整理文献与思想</div>')
 try{
 msg('');if(!T){let [p,z,l]=await Promise.all([record('plot'),record('zhreader'),record('lareader')]);PL=p;T=[z,l];booksW=T.map(u=>u[0]);tracks=T.map(toRows)}
 if(turn!==phase)return
 if(i===3){let [l,id]=param.split('/');startTime(0,l==='la'?1:0,id===undefined?l==='la'?146:113:+id)}
 if(i===4||i===5){viewLang=param.startsWith('la')?1:0;await sky(i===5,viewLang,turn,false);if(phase===turn&&i===5&&/^\d+$/.test(param.split('/')[1]||''))skySelect(+param.split('/')[1])}
 if(i===2)await research(Math.max(0,['tang','axial','renaissance'].indexOf(param)),turn)
 if(i===7)await panorama(turn);if(i===8)await peoplePage(param==='la'?1:0,turn);if(i===6)plates(Number(param)||0)
 }catch(e){console.error(e);if(phase===turn)mount(`<div class="stload">载入中断。<button onclick="tab(${i})">重新载入</button></div>`)}
}
function linkEntry(j,id){closeP();if(lang!==langs[j]||!D.length){let p=phase;language(langs[j],()=>{if(phase===p)entity(id)})}else entity(id)}
function trailButton(id){let j=langs.indexOf(lang),r=tracks?.[j].find(a=>a.v.some(x=>x.entity===id));if(r)drawer.querySelector('#desc').insertAdjacentHTML('beforebegin',`<button class="action" onclick="tab(3,'${lang}/${r.id}')">按年代读这 ${r.vis.length} 部文献</button>`)}
function route(){let [k,...a]=location.hash.slice(1).split('/'),i=modes.indexOf(k);if(!k||k==='panorama')return present(true);if(k==='show')return present()
 // Open presentation links at the first caption of the requested section.
 tab(i<0?7:i,a.join('/'),-1,[2,3,4,5].includes(i))}
addEventListener('hashchange',route);addEventListener('DOMContentLoaded',route)

const gloss={zh113:['《孟子》保留了陈相对许行的转述。相同规格的货物是否应该同价？孟子的反驳使这场争论流传下来。','朱熹注到这里，先点明这是陈相在转述许行，再解释按长短、轻重和大小定价的办法。','顾宪成把并耕与不二价放在一起批评。他担心，同价会抹去货物粗细好坏的差别。','到晚清，康有为在《孔子改制考》里又引了这场争论。布帛长短相同，价钱就该相近吗？'],la146:['瓦罗在《论拉丁语》中讨论词形的历史变动。这里是这组材料的首见。','贺拉斯在《诗艺》中谈词语的兴废。已经衰落的词，还会重新出现。','彼特拉克引述贺拉斯，再提出「言辞会变，事物依然」。引诗成为论证的一环。']}
const loc=(j,c)=>langs[j].toUpperCase()+'-C'+String(c).padStart(5,'0')
function toRows([W,raw,R],j){return raw.map(({lineage:id,first:s,last:e,witnesses:v,d,duration,censored},idx)=>{
 let by=new Map
 for(let a of v){let b=by.get(a.work);if(!b){b=[a.year,'','',W[a.work][3],null,'',a.work,[],R.filter(x=>x.work===a.work&&x.lineage===id)];by.set(a.work,b)}
 b[7].push(a);b[1]=[...new Set(b[7].flatMap(t=>t.sources.map(z=>z.title)))].join('、');b[2]=[...new Set(b[7].flatMap(t=>t.sources.map(z=>z.author||'未详')))].join('、')}
 let n=(!j&&id===113)?'许行的市场同价主张':j&&id===146?'词语的兴衰与变迁':v[0].idea
 return {id,idx,s,e,j,n,d,duration,censored,vis:[...by.values()].sort((a,b)=>a[0]-b[0]),v}
})}
function display(r){return r.id!=null?(r.j?'拉丁文':'中文')+' '+r.id+' · '+r.n:r.n}
let tm
function startTime(acl=0,j=0,id=113){
 let a=tracks
 tm={a,acl,density:!!acl,lang:0,years:0,domain:-1,sel:acl?null:a[j].find(r=>r.id===id)||a[j][0],step:0,hover:null,year:2000,playing:false,next:0,auto:false,scale:1,pivot:600}
 setRoute('timeline/'+(acl?'acl':langs[j]+'/'+tm.sel.id))
 mount(head('思想传承','点选弧线，按年代查看出处。相似的说法是否出于直接征引，还要核对上下文。',`<button class="play" id="tplay" onclick="playTime()">播放长卷</button>`)+pane(
 `<div class="tagline">${keylist(['拉丁文','中文'],[blue,coral])}<div class="smallbar"><button class="stlink" id="density" onclick="toggleDensity()">${acl?"隐藏密度":"叠加密度"}</button><select id="tlang" aria-label="语种"><option>双语同轴</option><option>仅中文</option><option>仅拉丁文</option></select>${acl?'':`<select id="dom" aria-label="思想领域"><option>全部论题</option>${domains.map(x=>'<option>'+x+'</option>').join('')}</select>`}<select id="ts" aria-label="最小跨度"><option>不限跨度</option><option>跨越 500 年</option><option>跨越千年</option><option>跨越 1500 年</option></select></div></div>`+
 surface(`<div class="chrome"><button onclick="timeZoom(1.55)">＋</button><button onclick="timeZoom(.65)">−</button><button onclick="timeZoom(0)">全卷</button></div>`)+
 `<div class="lead" id="tlead"></div><div class="stfoot"><output id="tyear">2000 年</output><input type="range" min="-800" max="2000" step="1" value="2000" aria-label="时间游标" id="tc"><button class="plain" onclick="ty(2000);stopTime()">显示全时段</button></div>`,
 `<div id="trstat" class="kicker"></div>${acl?'':`<div class="fline" style="gap:8px;margin:10px 0"><button class="chip" onclick="findTrack(0,113)">中文例 · 许行论市价</button><button class="chip" onclick="findTrack(1,146)">拉丁文例 · 词语兴衰</button></div><input type="search" id="trq" placeholder="检索思想、人物或典籍" aria-label="检索思想人物典籍">`}<div id="trlist"></div><div id="trinfo"></div>`))
 $('ts').onchange=$('tlang').onchange=()=>cleanTime()
 if(!acl){$('dom').onchange=cleanTime;$('trq').oninput=()=>{tm.sel=null;tm.auto=false;stopTime();applyTime()}}
 let cv=canvasLoop(manuscript)
 cv.onpointermove=e=>{let x=e.offsetX,y=e.offsetY;tm.pin=tm.lo+(x-34)/Math.max(1,cv.clientWidth-68)*(tm.hi-tm.lo);let z=lineHit(x,y);tm.hover=z?.r;tm.hp=z?.k;cv.style.cursor=z?'pointer':'crosshair'
 info(e,z?display(z.r)+'　'+yr(z.r.s)+' — '+yr(z.r.e)+(z.k>=0?'\n'+z.r.vis[z.k][1]:''):'')}
 cv.onpointerleave=()=>{tm.hover=null;info()}
 let start
 cv.onpointerdown=e=>{start=[e.offsetX,tm.pivot];cv.setPointerCapture(e.pointerId);tm.moved=false}
 cv.addEventListener('pointermove',e=>{if(start&&Math.abs(start[0]-e.offsetX)>5){tm.moved=true;tm.pivot=start[1]+(start[0]-e.offsetX)*2800/tm.scale/Math.max(1,cv.clientWidth-78);tm.dirty=true}})
 cv.onpointerup=cv.onpointercancel=()=>start=null
 cv.onclick=e=>{if(tm.moved)return;let z=lineHit(e.offsetX,e.offsetY);if(z)selTime(z.r,z.k>=0?z.k:0);else if(!tm.sel?.vis){ty(Math.round(tm.lo+(e.offsetX-34)/(cv.clientWidth-68)*(tm.hi-tm.lo)));stopTime()}}
 cv.onwheel=e=>{e.preventDefault();timeZoom(e.deltaY<0?1.35:1/1.35,tm.pin)}
 applyTime()
}
function toggleDensity(){tm.density=!tm.density;tm.dirty=true;$('density').textContent=tm.density?'隐藏密度':'叠加密度'}
function cleanTime(){tm.both=false;stopTime();tm.sel=null;tm.auto=false;applyTime()}
function findTrack(j,id){startTime(0,j,id)}
function timeZoom(f,p=tm.sel?.vis?.[tm.step]?.[0]??(tm.year===2000?600:tm.year)){tm.pivot=f?p:600;tm.scale=f?clamp(tm.scale*f,1,22):1;tm.dirty=true}
function applyTime(){
 const o=tm;let min=$('ts').selectedIndex*500,L=$('tlang').selectedIndex,d=($('dom')?.selectedIndex??0)-1,q=$('trq')?.value.trim().toLowerCase()
 o.rows=o.a.flat().filter(r=>(!L||L===r.j+1)&&r.e-r.s>=min&&(d<0||r.d===d)&&(!q||display(r).toLowerCase().includes(q)||String(r.id)===q||r.v.some(v=>v.idea.toLowerCase().includes(q))||r.vis.some(v=>(v[1]+' '+v[2]).toLowerCase().includes(q))))
 o.dirty=true;o.hover=null
 let counts=[0,0];o.rows.forEach(r=>counts[r.j]++)
 $('trstat').textContent='中文 '+num(counts[0])+' 条　拉丁文 '+num(counts[1])+' 条'
 renderRail()
}
function selTime(r,k,auto=false){tm.travel=null;
 tm.sel=r;tm.step=k;tm.auto=auto;tm.next=performance.now()+7000;stopTime();ty(2000);if(r.id!=null)setRoute('timeline/'+langs[r.j]+'/'+r.id);if(tm.scale>1)timeZoom(1,r.vis?.[k][0]??r.s)
 renderRail();info()
}
function renderRail(){
 const o=tm,r=o.sel,u=$('trinfo');$('trlist').innerHTML=''
 if(!r){
 u.innerHTML=`<h3>${o.acl?'谱系起讫':'思想索引'}</h3><p class="lite">${'按来源书目数排列。点选一条，逐站查看文献与相关段落。'}</p><div id="trmore" class="scrollbox"></div>`
 let a=o.rows.slice().sort((a,b)=>o.acl?(b.e-b.s)-(a.e-a.s):b.vis.length-a.vis.length)
 pager('trmore',a.length?a.map(r=>pickrow(`selTime(tm.a[${r.j}][${r.idx}],0)`,`<i style="background:${tints[r.j]}"></i>${esc(o.acl?yr(r.s)+' 至 '+yr(r.e):display(r))}`,o.acl?(r.e-r.s)+' 年':r.vis.length+' 部')):['当前条件下无记录。'],35);return}
 let ret='<button class="stlink" onclick="cleanTime()" style="margin-top:12px">查看全部条目</button>'

 u.innerHTML=showWitness(r);followStation()
}
function playBoth(){startTime(0,0,113);tm.both=true;toggleWalk()}
function walk(d){selTime(tm.sel,clamp(tm.step+d,0,tm.sel.vis.length-1))}
function toggleWalk(){selTime(tm.sel,tm.step===tm.sel.vis.length-1?0:tm.step,!tm.auto)}
function ty(v){tm.year=clamp(v,-800,2000);$('tc').value=tm.year;$('tyear').textContent=yr(tm.year)+(tm.year?' 年':'')}
function stopTime(){tm.playing=false;$('tplay').textContent='播放长卷'}
function playTime(){if(tm.playing)return stopTime();tm.auto=false;tm.playing=true;tm.playAt=performance.now();tm.from=tm.year>=2000?-800:tm.year;timeZoom(0);$('tplay').textContent='暂停长卷';renderRail()}



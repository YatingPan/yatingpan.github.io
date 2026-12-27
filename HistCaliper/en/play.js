'use strict'
function showWitness(r){
 const stations=r.vis.map((v,k)=>{
 const on=k===tm.step,la=r.j===1&&r.id===146
 let text=gloss[langs[r.j]+r.id]?.[k],title=la?['De Lingua Latina','Ars Poetica','Contra Medicum Quendam'][k]:v[1],author=la?['Varro','Horace','Petrarch'][k]:v[2]
 let q=""
 return `<article class="sourceStep ${on?'now':''}" id="stop${k}"><button class="waypoint" onclick="selTime(tm.sel,${k})" aria-current="${on?'step':'false'}"><small>Stop  ${k+1}  ${yr(v[0])} ${v[3]?' (estimated)':''}</small><strong>${esc(v[7][0].idea)}</strong>${esc(author)} · “${esc(title)}”</button>${text?'<p>'+text+'</p>':''}${q}<details><summary>Idea and sources · ${v[7].length}</summary>${v[7].map(a=>pickrow('linkEntry('+r.j+','+a.entity+')',esc(a.idea))).join('')}${la&&k===2?'<button onclick="argDetail(42809)">The argument in Petrarch</button>':''}</details></article>`
 })
 return `<div class="fline"><button class="stlink" onclick="cleanTime()">All lineages</button><small>${languages[r.j]} · Lineage ${r.id} </small></div><h2>${esc(r.n)}</h2><small>${stations.length} sources in chronological order</small><div class="stops">${stations.join('')}</div>`
}
function followStation(){
 let p=tm
 requestAnimationFrame(()=>{if(tm!==p||mode!==3)return
 let a=$('stop'+p.step),b=$('rail');if(a&&b)b.scrollTop=p.step?Math.max(0,b.scrollTop+a.getBoundingClientRect().top-b.getBoundingClientRect().top-18):0})
}
const chapters=[[7],[4,'zh'],[5,'zh'],[3,'zh/113'],[3,'la/146'],[2,'tang'],[2,'axial'],[2,'renaissance'],[0],[8,'zh'],[1]]
let shortFilm=false,film=-1,playing=false,pos=0,len=0,scenes=[],timed=false,mark=-1,ready=false,indexToken=0,lastStamp=0,voiceOn=false,speech=null,speechEnd=0
const ctl=$('run'),bar=$('position'),subtitle=$('caption'),fmtTime=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
function speakOff(){
 if(speech){speech=null;window.speechSynthesis?.cancel()}
}
function quietVoice(){speakOff();voiceOn=false;$('voice').textContent='Captions only';$('voice').title='No local English voice is available.';$('voice').setAttribute('aria-pressed','false')}
function say(){
 speakOff();if(!voiceOn||!playing||!subtitle.textContent)return
 try{
 let voices=window.speechSynthesis.getVoices(),list=voices.filter(v=>v.localService&&/^en/i.test(v.lang))
 let voice=list.find(v=>/us|gb/i.test(v.lang))||list[0]
 if(!voice)return quietVoice()
 let u=new SpeechSynthesisUtterance(subtitle.textContent.replaceAll(/(\d),(\d{3})/g,'$1$2'));u.voice=voice;u.lang=voice.lang;u.rate=1.05
 speech=u;speechEnd=performance.now()+15000
 u.onend=()=>{if(speech===u)speech=null}
 u.onerror=()=>{if(speech===u)quietVoice()};window.speechSynthesis.speak(u)
 }catch{quietVoice()}
}
window.speechSynthesis?.getVoices()
function listen(){
 voiceOn=!voiceOn;$('voice').textContent=voiceOn?'Mute':'Narration';$('voice').setAttribute('aria-pressed',String(voiceOn))
 if(voiceOn&&!playing&&ready)perform();else say()
}
function allTime(){
 if(mode!==3||!ready)return
 resetShow();cleanTime();timeZoom(0);begin()
}
function statusBar(){
 $('whole').hidden=mode!==3||!ready||!tm?.sel?.vis||film>=0

 ctl.disabled=!ready
 ctl.textContent=playing?'Ⅱ Pause':pos>=len&&len?'▶ Replay':pos>0?'▶ Resume':mode===3&&tm?.sel?.vis?'▶ Play stops':'▶ Play'
 $('movie').textContent=film>=0?'End tour':'Full tour'
 $('movie').title=film>=0?'Stay on this page':'Start the full tour at the panorama'
 $('movie').hidden=mode!==7&&film<0
 $('lens').hidden=![0,3,4,5,7,8].includes(mode)
}
function freeze(){
 playing=false;speakOff()
 if(mode===7&&cosmos)cosmos.lock=true
 if((mode===4||mode===5)&&skyO){skyO.drift=skyO.spin=false;skyO.anim=null}
 if(mode===8&&whoGraph)whoGraph.auto=false
 if(mode===0)tween=null
 statusBar()
}
function resetShow(){
 freeze();film=-1;pos=len=0;scenes=[];mark=-1;bar.value=0;subtitle.textContent='';$('clock').textContent='';$('ticks').textContent='';statusBar()
}
async function tab(i,param='',chain=-1,playOnOpen=false){
 let ticket=++indexToken;ready=false;resetShow();film=chain
 if(chain>=0&&i===0){lang='zh';D=[];activePair=null}
 if(chain>=0&&i===1)activePair=null
 await loadView(i,param)
 if(ticket!==indexToken)return
 ready=i<2?!!D.length:!!$('cv')
 if(!ready)return
 statusBar()
 if(playOnOpen||chain>=0||i===7||param==='tour'){begin(param==='tour');return}
 standby()
}
function standby(){
 statusBar()

 let tips=['Large dots represent works. A line connects two works that record the same idea.','Select two works and compare how each presents the same idea.','', '','People, works and ideas in a community share many links in the texts.','Look for ideas that recur in different works, even when the wording changes.','','','Choose a person to see who else held or reported similar ideas.']
 subtitle.textContent=mode===2?['About 8 in 100 Tang relations cross communities. In Song texts, about 13 do.','Do earlier ideas last longer? Compare the vertical lines in the two Chinese rows.','The share of lineages using classical ideas in arguments rose from 28.6% to 42.9% between the two periods.'][hist.i]:mode===3?(tm.sel?.vis?gloss[langs[tm.sel.j]+tm.sel.id]?.[tm.step]||tm.sel.vis[tm.step][7][0].idea:'Gold marks Chinese texts and blue marks Latin. Select a line to see its sources.'):mode===6?catalog[plate.i][0]:tips[mode]
 if(mode===2){
 const L=[['About 8 in 100 Tang relations cross communities. In Song texts, about 13 do.','After a gap of at least two full periods, 9 lineages reappear in the Tang (9.2%) and 22 in the Song (20.4%).','Does Jiao Tong mock Duke Zhao of Zheng? Tang and Song commentators disagreed.','Each column spans 200 years. The brighter periods overlap the Tang and Song dynasties.'],
 ['Compare the two Chinese rows. Earlier lineages persist longer. The early Latin sample is small.','Within equal time windows, early works still share slightly more subject matter with later ones.','These 16 rows cover every early lineage. Select a row to see how later authors restate a claim.','The upper chart shows duration. The lower one shows how often later writers return to similar subjects.'],
 ['The share of lineages using classical ideas in arguments rose from 28.6% to 42.9% between the two periods.','The share of works attributing an idea to a classical author rose from 21.6% to 32.4%.','Why did Petrarch quote Horace? He wanted to show that words can change while things remain.','The upper chart tracks classical ideas in arguments. The lower chart tracks attribution to classical authors.']]
 subtitle.textContent=L[hist.i][hist.k]
 }
 timed=[4,5,7].includes(mode)||mode===3&&!tm?.sel?.vis
 if(timed){let y=[4,5].includes(mode)?skyO.year:mode===3?tm.year:2000;scaleLabels();bar.value=(y+800)/.28;$('clock').textContent=y===2000?'All dates':yr(y)+' '}
 else{$('ticks').textContent='';bar.value=0;$('clock').textContent=''}
}
function present(short=false){if(film>=0&&!short){film=-1;freeze();return}shortFilm=short;tab(7,'',0)}
function perform(){
 if(!ready)return
 if(playing)return freeze()
 if(!len||pos>=len)return begin()
 playing=true;lastStamp=performance.now();activate();statusBar();say()
}
function activate(){
 if(mode===7)cosmos.lock=false
 if(mode===8)whoGraph.auto=!reduced
 if([4,5].includes(mode)&&skyO.sel<0)skyO.drift=!reduced
}
function scaleLabels(){
 $('ticks').innerHTML=['800 BCE','400 BCE','1 CE','400','800','1200','1600','2000'].map(s=>'<span>'+s+'</span>').join('')
}
function cue(s,action,sec){let d=sec||clamp(s.length*.063,4.6,12);scenes.push({s,action,from:len,to:len+d});len+=d}
function setYear(y,force=false){
 if(mode===7)cosmos.year(y)
 if(mode===3)ty(y)
 if(mode===4||mode===5){
 let o=skyO
 let yrKey=o.eras?.findLastIndex(x=>x<=y)
 if(o.key===yrKey&&!force&&y!==2000){o.year=y;return}
 o.key=yrKey;o.year=y
 if(o.cluster)cloudFilter()
 else{
 o.n=0
 for(let a of o.axes.slice(0,o.cap)){
 a.n=0
 for(let id of a.nodes)if(o.dates[0][id]<=y&&!o.data[id][1])a.n++
 o.n+=a.nodes.length-a.nodes.filter(id=>o.dates[0][id]>y).length
 }
 skyEdges();skyList()
 }
 }
}
function chronology(){
 timed=true;scaleLabels()
 if(mode===7){
 cue('Each point represents an idea from a text. We begin with early Chinese writing.',null,5)
 cue('Gold marks Chinese texts and blue marks Latin. Each point lights up at the first record of an idea.',null,6)
 cue('The same word can mean different things. Different words can express the same thought.',null,6)
 cue('Historians first distinguish speakers, claims and rebuttals. A language model then applies their guidelines.',null,6)
 cue('More than 285,000 ideas appear here. Next we explore communities, clusters and lineages.',null,7)
 }else if(mode===3){
 cue('Follow the arcs forward in time. Gold marks Chinese texts and blue marks Latin.')
 cue('A lineage connects related claims. Each landing point marks a work that records one of them.')
 cue('Centuries can separate two records. We need other evidence to know who read an idea in between.')
 }else{
 let o=skyO;o.eras=[...new Set(booksW[o.j].map(x=>x[0]))].sort((a,b)=>a-b)
 if(o.cluster){
 cue('Two authors can use different words for the same idea. Each cluster groups similar claims.')
 cue('Each point marks an idea. As time passes, new texts add more claims.')
 cue('Color marks membership in a semantic cluster. The projected distances are approximate.')
 cue('Select a cluster to find representative ideas and the works that record them.')
 }else{
 cue('Who addressed the same question? Which claims support or contradict each other?')
 cue('Closely linked entries form communities. We group them across the full corpus, then reveal them by date.')
 cue('A line joins communities with a recorded connection. Thicker lines mean more connections.')
 cue('Select a community to explore people and ideas. Switch corpora to examine the Latin evidence.')
 }
 }
}
function itinerary(r){
 r.vis.forEach((v,k)=>{
 let desc=gloss[langs[r.j]+r.id]?.[k]||yr(v[0])+', '+span(v[2],18)+' in “'+span(v[1],19)+'” records the idea “'+span(v[7][0].idea,30)+'”.'
 cue(desc,()=>{if(tm.sel!==r||tm.step!==k||tm.year!==2000)selTime(r,k);tm.step=k;followStation()})
 })
}
function seminar(){
 let i=hist.i
 const frame=(k,n)=>()=>{if(hist.k!==k||hist.flag)studyCase(k);if(n!=null)chooseRow(hist.lines[n])}
 if(i===0){
 cue('How did scholarly debate change from the Tang to the Song? Compare the strongest links in each graph.',frame(0))
 cue('The share of relations across communities rose from 7.5% in the Tang to 13.1% in the Song.',frame(0))
 cue('Jia Yi wrote of five inducements to attract the Xiongnu. The Cheng brothers revisited his proposal in the Song.',frame(1,9))
 cue('A revival occurs when a claim returns after at least two complete 200-year periods without a record.',frame(1,9))
 cue('Nine of 98 Tang lineages resurfaced, compared with 22 of 108 in the Song. The share more than doubled.',frame(1,9))
 }else if(i===1){
 cue('How long did ideas first recorded between 800 and 200 BCE persist? Each dot marks a lineage.',frame(0))
 cue('In Chinese, median duration was 1,931 years in the early group and 584 in the later group.',frame(0))
 cue('Only two Latin lineages appear in the earliest group. Moving the cutoff changes the result.',frame(0))
 cue('Earlier works had more time to attract responses. What happens if each work gets the same window?',frame(1))
 cue('Each dot pairs works 200 to just under 600 years apart. Early Chinese works show only slightly more overlap.',frame(1))
 }else{
 cue('Read from left to right, from period to argument to the works that preserve it.',frame(0))
 cue('Classical ideas enter arguments in 26 of 91 active lineages in the long twelfth century and 9 of 21 in the long fifteenth.',frame(0))
 cue('The count fell, but the share rose from 28.6% to 42.9%. Band width reflects the number of argument records.',frame(0))
 cue('Bright points mark works that credit a classical author with an idea. Their share rose from 21.6% to 32.4%.',frame(1))
 }
}


function plan(both=false){
 scenes=[];len=0;pos=0;mark=-1;timed=false;$('ticks').textContent=''
 if(mode===3&&tm.sel?.vis){itinerary(tm.sel);if(both)itinerary(tracks[1][146])}
 else if([3,4,5,7].includes(mode))chronology()
 else if(mode===2)seminar()
 else if(mode===0){
 cue('Each large dot is a work. A line connects two works that share an idea.',home,5)
 const keys=lang==='zh'?['孟子','四书集注','朱子语类','五经正义']:['Confessiones','De civitate Dei','Digesta','Aeneid']
 for(let k of keys){
 let i=book(k),es=E.filter(([a,b])=>i===a||i===b).sort((a,b)=>b[2]-a[2]);if(i<0||!es.length)continue
 let [a,b,n]=es[0],j=a===i?b:a
 cue('“'+k+'” and “'+B[j][0]+'” share  '+num(n)+'  ideas.',()=>{focus=i;locate(i,1.78)},4.3)}
 cue('Two works can cite the same claim, yet one may reject it. Read the passages together.',home)
 }else if(mode===8){
 let o=whoGraph,x=o.focus<0?o.order[0]:o.focus,y=[...o.map.get(x).keys()].sort((a,b)=>o.map.get(x).get(b).length-o.map.get(x).get(a).length)[0]
 let name=span(o.D[x][0],20),other=span(o.D[y][0],20)
 cue(o.kind?'A line marks a recorded connection between two people.':'Who discussed the same question? Thicker lines indicate more ideas in common.',()=>whoPick(-1))
 cue('Center the network on '+name+' to see connected figures.',()=>whoPick(x))
 cue(name+' and '+other+' share '+o.map.get(x).get(y).length+(o.kind?'  recorded links.':'  ideas.'),()=>{if(o.focus!==x)whoPick(x);whoPair(y)})
 cue('Two people can address the same question centuries apart. A teacher–student relationship needs independent evidence.',()=>whoPick(-1))
 }else if(mode===1){
 let [a,b]=activePair
 cue('Which ideas do “'+B[a][0]+'” and “'+B[b][0]+'” share? See the middle column.')
 window.sharedIdeas.slice(0,3).forEach((id,i)=>cue('Both works discuss “'+span(D[id][0],30)+'”. The panel lists the sources.',()=>{readPair(id,i);$('reading').scrollTop=0}))
 cue('Does a later author adopt, extend or reject a claim? Return to the original texts to decide.')
 }else if(mode===6){
 let j=plate.j;for(let i=plate.i;i<catalog.length;i++)cue(catalog[i][0]+'. '+catalog[i][2],()=>plates(i,j))
 }
}
function begin(both=false){
 if(!ready)return
 speakOff();plan(both)
 playing=true;lastStamp=performance.now();activate();sync(true);statusBar()
}
function sync(force=false){
 let f=clamp(pos/(len||1),0,1),k=Math.max(0,scenes.findLastIndex(a=>a.from<=pos))
 if(!scenes[k])return
 let scene=scenes[k],changed=k!==mark||force
 if(changed){
 mark=k;scene.action?.();subtitle.textContent=scene.s
 if(playing)say()
 }
 if(timed){
 let y=Math.round(-800+2800*f);setYear(y,force)
 $('clock').textContent=y===2000?'All dates':y===0?'1 CE':yr(y)+' '
 }else{
 $('clock').textContent=fmtTime(pos)+' / '+fmtTime(len)
 if(mode===3)tm.travel=clamp((pos-scene.from)/(scene.to-scene.from),0,1)
 }
 bar.value=Math.round(f*10000);bar.setAttribute('aria-valuetext',$('clock').textContent)
}
function playback(now){
 requestAnimationFrame(playback)
 if(!playing||!ready||!len)return
 if(document.hidden){freeze();return}
 if(now-lastStamp<45)return
 let d=Math.min(.35,(now-lastStamp)/1000);lastStamp=now
 let at=scenes[mark]?.to||len
 if(pos+d>=at&&speech&&now<speechEnd)return
 pos=Math.min(len,pos+d);sync()
 if(pos>=len){
 freeze()
 if(film>=0&&film+1<(shortFilm?5:chapters.length)){const [i,p='']=chapters[film+1];tab(i,p,film+1)}
 else{if(shortFilm&&film===4)subtitle.textContent='Explore these texts through their connections, similarities in meaning and later restatements.';film=-1;statusBar()}
 }
}
bar.oninput=()=>{
 if(!ready)return
 let f=+bar.value/10000;freeze();if(!len)plan();pos=len*f;sync(true);statusBar()
}
function interrupt(e){
 if(e.target.closest?.('[onclick*=screenmode]'))return
 if(!ready||e.target.closest?.('#deck')||e.target.closest?.('#about,#paper'))return
 if(e.type==='wheel'&&!e.target.closest?.('canvas,#stage'))return
 if(e.type==='pointerdown'&&e.target.closest?.('.rail')&&!e.target.closest?.('button,input,select,summary'))return
 let old=mode
 freeze()
 if(e.target.closest?.('button,input,select,summary,#cv,#stage')){
 if(mode===3)tm.travel=null
 if(mode!==7&&(e.target.closest?.('button,input,select,summary')||[2,3,8].includes(mode)&&e.type!=='wheel')){
 film=-1;pos=len=0;mark=-1;scenes=[];statusBar()
 if(mode!==7)requestAnimationFrame(()=>{if(!len&&ready&&mode===old)standby()})
 }
 }
}
document.addEventListener('click',e=>{
 if(!ready||playing||mode===7||e.target.closest?.('#deck,header,dialog'))return
 if(!len)standby()
},false)
document.addEventListener('change',e=>{if(ready&&!playing&&e.target.tagName==='SELECT')standby()})
document.addEventListener('pointerdown',interrupt,true)
document.addEventListener('wheel',interrupt,{capture:true,passive:true})
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!e.repeat&&!e.target.closest?.('input,button,select,dialog,summary,a')){e.preventDefault();perform()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)freeze()})
window.addEventListener('pagehide',speakOff)
function magnify(f){
 if(!ready)return
 freeze()
 if(mode===7){if(!f)cosmos.recenter();else cosmos.scale=clamp(cosmos.scale*f,.45,7);cosmos.year(-800+2800*(len?pos/len:1))}
 if(mode===0){if(f)zoom(f);else home()}
 if(mode===3){timeZoom(f);if(!f){resetShow();ty(2000);tm.travel=null;standby()}}
 if(mode===8){if(f)whoGraph.zoom*=f;else{resetShow();whoPick(-1);standby()}}
 if([4,5].includes(mode)){
 if(f)skzoom(f)
 else{resetShow();skyO.year=2000;skyO.key=-1;skySelect(-1);if(mode===5)resetFilters();else{$('rtype').value=skyO.kind='all';setYear(2000,true)}standby()}
 }
}
requestAnimationFrame(playback)


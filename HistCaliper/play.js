'use strict'
function showWitness(r){
 const stations=r.vis.map((v,k)=>{
 const on=k===tm.step,la=r.j===1&&r.id===146
 let text=gloss[langs[r.j]+r.id]?.[k],title=la?['论拉丁语','诗艺','驳某医师'][k]:v[1],author=la?['瓦罗','贺拉斯','彼特拉克'][k]:v[2]
 let q=""
 return `<article class="sourceStep ${on?'now':''}" id="stop${k}"><button class="waypoint" onclick="selTime(tm.sel,${k})" aria-current="${on?'step':'false'}"><small>第 ${k+1} 站　${yr(v[0])} 年${v[3]?'（补定）':''}</small><strong>${esc(v[7][0].idea)}</strong>${esc(author)}《${esc(title)}》</button>${text?'<p>'+text+'</p>':''}${q}<details><summary>思想与出处 · ${v[7].length}</summary>${v[7].map(a=>pickrow('linkEntry('+r.j+','+a.entity+')',esc(a.idea))).join('')}${la&&k===2?'<button onclick="argDetail(42809)">彼特拉克的论证</button>':''}</details></article>`
 })
 return `<div class="fline"><button class="stlink" onclick="cleanTime()">全部谱系</button><small>${languages[r.j]} · 第 ${r.id} 号</small></div><h2>${esc(r.n)}</h2><small>按研究分析年排列　·　${stations.length} 站</small><div class="stops">${stations.join('')}</div>`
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
function quietVoice(){speakOff();voiceOn=false;$('voice').textContent='仅字幕';$('voice').title='本机没有可用的中文朗读声音';$('voice').setAttribute('aria-pressed','false')}
function say(){
 speakOff();if(!voiceOn||!playing||!subtitle.textContent)return
 try{
 let voices=window.speechSynthesis.getVoices(),list=voices.filter(v=>v.localService&&/^zh|^cmn/i.test(v.lang))
 let voice=list.find(v=>/cn|hans/i.test(v.lang))||list[0]
 if(!voice)return quietVoice()
 let u=new SpeechSynthesisUtterance(subtitle.textContent.replaceAll(/(\d),(\d{3})/g,'$1$2'));u.voice=voice;u.lang=voice.lang;u.rate=1.05
 speech=u;speechEnd=performance.now()+15000
 u.onend=()=>{if(speech===u)speech=null}
 u.onerror=()=>{if(speech===u)quietVoice()};window.speechSynthesis.speak(u)
 }catch{quietVoice()}
}
window.speechSynthesis?.getVoices()
function listen(){
 voiceOn=!voiceOn;$('voice').textContent=voiceOn?'关闭语音':'开启语音';$('voice').setAttribute('aria-pressed',String(voiceOn))
 if(voiceOn&&!playing&&ready)perform();else say()
}
function allTime(){
 if(mode!==3||!ready)return
 resetShow();cleanTime();timeZoom(0);begin()
}
function statusBar(){
 $('whole').hidden=mode!==3||!ready||!tm?.sel?.vis||film>=0

 ctl.disabled=!ready
 ctl.textContent=playing?'Ⅱ　暂停':pos>=len&&len?'▶　重播':pos>0?'▶　继续':mode===3&&tm?.sel?.vis?'▶　逐站播放':'▶　播放讲解'
 $('movie').textContent=film>=0?'退出连播':'一键演示'
 $('movie').title=film>=0?'只看当前页':'从全景开始，自动讲解全部章节'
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

 let tips=['图里每个大点都是一部书。沿着连线看过去，另一部书里也记下了同一个说法。','挑两部书放在一起读。说到同一个问题，两位作者的看法一样吗？','', '','点开一个社群，看看哪些人谈过同一件事，谁赞同，谁又提出了异议。','两句话用的字不一样，意思却可能很近。点开一个光点，就能读到这样的例子。','','','点一个人名，看看还有谁谈过相同的问题，他们各自怎么说。']
 subtitle.textContent=mode===2?['从唐到宋，书里哪些人和观点联系得更紧了？哪些旧说又有人谈起？','有些先秦的说法，宋人还在谈。它们留下的记录，究竟跨了多少年？','十二世纪的学者已经在读古人的书。到了十五世纪，他们怎样用古人的话来讲自己的道理？'][hist.i]:mode===3?(tm.sel?.vis?gloss[langs[tm.sel.j]+tm.sel.id]?.[tm.step]||tm.sel.vis[tm.step][7][0].idea:'金色的弧线串起中文典籍，蓝色的串起拉丁文献。点开一条，就能循着年代读下去。'):mode===6?catalog[plate.i][0]:tips[mode]
 if(mode===2){
 const L=[['唐代典籍里，每一百条联系中，大约有七八条连着不同的社群。到了宋代，约有十三条。','每期两百年。至少连续两整期没见记载，后来又有人提起。这样的旧说，唐代有九组，宋代有二十二组。','《诗经》里的《狡童》，讽刺的是郑昭公吗？唐代的经疏和朱熹的解释，给了我们两种读法。','每列跨两百年。亮起来的几列与唐宋两朝有重叠，起止年份和朝代并不完全吻合。'],
 ['中文两条竖线相距很远。拉丁文早期有多少组说法？以公元前二百年为界，只有两组。挪到前一百年，就有二十组。','给每部书留出同样长的一段时间再看，早期的书和后来的书谈到相近问题的机会，只略高一些。','按公元前二百年划界，这里能追踪到十四组中文说法和两组拉丁文说法。点开一行，看看后来哪部书又写到了它。','上图看最早和最晚的记载相隔多少年。下图换个问法，隔了同样久，两部书谈的内容有多相近？'],
 ['左边是年代，中间是古人的说法在论证中起的作用。沿着一条色带往右，就能找到用过它的书。','一个圆点代表一部书。亮起来的那些书，既写下了一个见解，也提到了与它有关的古典作者。','贺拉斯写的是词语的兴衰。彼特拉克引了他的诗，讲的却是言辞会变，事物依然如故。','上图看古人的说法怎样参与论证，下图看有多少书把一种见解和一位古典作者联系起来。']]
 subtitle.textContent=L[hist.i][hist.k]
 }
 timed=[4,5,7].includes(mode)||mode===3&&!tm?.sel?.vis
 if(timed){let y=[4,5].includes(mode)?skyO.year:mode===3?tm.year:2000;scaleLabels();bar.value=(y+800)/.28;$('clock').textContent=y===2000?'全时段':yr(y)+' 年'}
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
 $('ticks').innerHTML=['前800','前400','公元之交','400','800','1200','1600','2000'].map(s=>'<span>'+s+'</span>').join('')
}
function cue(s,action,sec){let d=sec||clamp(s.length*.216,4.4,12);scenes.push({s,action,from:len,to:len+d});len+=d}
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
 cue('两匹布一样长，价钱就该差不多吗？《孟子》里就有这样一场争论。',null,5)
 cue('图里每一点都是一条思想。金色来自中文典籍，蓝色来自拉丁文献。',null,6)
 cue('有意思的是，书里记下了这套定价的办法，孟子自己却不同意。',null,6)
 cue('历史学者教大语言模型读古书，就要教它分清谁在主张，谁在转述，谁在反驳。',null,6)
 cue('我们从两千五百年的中西典籍里读出了二十八万多条思想。那些争论，后来还有人提起吗？',null,7)
 }else if(mode===3){
 cue('金色的弧线串起中文典籍，蓝色的串起拉丁文献。顺着一条线，就能读到一种说法的来历。')
 cue('每当另一本书谈起相近的看法，弧线便在那本书的年代落下。两次记载，有时竟隔了几百年。')
 cue('后人读过前人的书吗？还是两个人各自想到了同一件事？要分清这两种可能，还得回到书里找证据。')
 }else{
 let o=skyO;o.eras=[...new Set(booksW[o.j].map(x=>x[0]))].sort((a,b)=>a-b)
 if(o.cluster){
 cue('说两匹布该卖多少钱，和说货物该怎样定价，用的字很不一样，问的却是同一件事。')
 cue('现在，每个光点都代表一种说法。随着更多典籍出现，意思相近的说法也渐渐多了起来。')
 cue('同一组的光点用同一种颜色。想知道两种说法究竟有多像，光看它们挨得多近还不够。')
 cue('点开一粒光点，就能读到这一组里有代表性的说法，也能查到它们出自哪部书。')
 }else{
 cue('读一部古书，常会碰见更早的人。有人借前人的话来说明道理，也有人专门写文章驳他。')
 cue('循着书里的记载，我们把联系密切的人物、著作和说法归在一起，称作一个思想社群。')
 cue('有些线从一个社群伸向另一个。线越粗，两边的人物和观点在书里留下的联系就越多。')
 cue('点开一个社群，就知道哪些人常被提起，他们谈了些什么。换到拉丁文献，也能这样读。')
 }
 }
}
function itinerary(r){
 r.vis.forEach((v,k)=>{
 let desc=gloss[langs[r.j]+r.id]?.[k]||yr(v[0])+' 年前后，'+span(v[2],18)+'《'+span(v[1],19)+'》里记下的意思是，'+span(v[7][0].idea,30)+'。'
 cue(desc,()=>{if(tm.sel!==r||tm.step!==k||tm.year!==2000)selTime(r,k);tm.step=k;followStation()})
 })
}
function seminar(){
 let i=hist.i
 const frame=(k,n)=>()=>{if(hist.k!==k||hist.flag)studyCase(k);if(n!=null)chooseRow(hist.lines[n])}
 if(i===0){
 cue('唐人和宋人都读孔子。读到孔子的话，他们又会想起谁的解释？两幅图里，同一个社群都在同一个位置。',frame(0))
 cue('把唐代典籍里的联系合起来算，跨社群的占百分之七点五。到了宋代，这个比例升到了百分之十三点一。',frame(0))
 cue('有些主张还会隔上几百年再出现。汉代贾谊谈过招徕匈奴的“五饵”，到了宋代，《二程集》里又谈起了它。',frame(1,9))
 cue('我们把两百年算作一期。中间至少有两个完整的时段找不到记载，后来又出现，才算旧说重现。',frame(1,9))
 cue('唐人谈到的九十八组说法里，有九组是这样重提的。宋代一百零八组里有二十二组，比例翻了一倍多。',frame(1,9))
 }else if(i===1){
 cue('公元前八百年到前二百年，常被称为轴心时代。那时见于书里的思想，后来真的流传得更久吗？',frame(0))
 cue('看上面两条竖线。中文早期这组，延续时间的中位数是一千九百三十一年。后面这组是五百八十四年。',frame(0))
 cue('再往下看，拉丁文早期这行只有两个点。把分界往后挪一百年，就有二十个点了，结果也跟着变。',frame(0))
 cue('可有个问题。书写得越早，留给后人回应的时间本来就越长。要是给每部书同样长的时间呢？',frame(1))
 cue('我们只看晚了至少两百年、不到六百年的书。两书各抽一条思想，恰好同类的机会，早期组只略高一点。',frame(1))
 }else{
 cue('十二世纪，欧洲的学者已经在读古典著作。到了文艺复兴时期，他们怎样用古人的话来讲自己的道理？',frame(0))
 cue('十二世纪前后，九十一组说法里，有二十六组既见于古典文献，又用在当时的论证里。十五世纪前后，二十一组里有九组。',frame(0))
 cue('组数少了，在当时的说法里占的比例却更高了，从百分之二十八点六升到百分之四十二点九。',frame(0))
 cue('这回，一个点是一本书。把某个见解和古典作者的名字联系起来的书，从百分之二十一点六增至百分之三十二点四。',frame(1))
 }
}


function plan(both=false){
 scenes=[];len=0;pos=0;mark=-1;timed=false;$('ticks').textContent=''
 if(mode===3&&tm.sel?.vis){itinerary(tm.sel);if(both)itinerary(tracks[1][146])}
 else if([3,4,5,7].includes(mode))chronology()
 else if(mode===2)seminar()
 else if(mode===0){
 cue('一个大点是一本书。两书都写到同一种说法，就用线连起来。',home,5)
 const keys=lang==='zh'?['孟子','四书集注','朱子语类','五经正义']:['Confessiones','De civitate Dei','Digesta','Aeneid']
 for(let k of keys){
 let i=book(k),es=E.filter(([a,b])=>i===a||i===b).sort((a,b)=>b[2]-a[2]);if(i<0||!es.length)continue
 let [a,b,n]=es[0],j=a===i?b:a
 cue('《'+k+'》和《'+B[j][0]+'》共有 '+num(n)+' 条思想。',()=>{focus=i;locate(i,1.78)},4.3)}
 cue('两本书写到同一个主张，一本可能赞成，另一本却在反驳。要知道作者的用意，还得把两段话放在一起读。',home)
 }else if(mode===8){
 let o=whoGraph,x=o.focus<0?o.order[0]:o.focus,y=[...o.map.get(x).keys()].sort((a,b)=>o.map.get(x).get(b).length-o.map.get(x).get(a).length)[0]
 let name=span(o.D[x][0],20),other=span(o.D[y][0],20)
 cue(o.kind?'一条线连着两个人。书里记下了两人的关联，具体是什么关系，还要翻回原文去看。':'换个角度看人。两个人都主张或转述过同一种说法，他们之间就有一条线。共同谈到的说法越多，线就越粗。',()=>whoPick(-1))
 cue('图中央是'+name+'。顺着连线往外看，还能找到哪些人？',()=>whoPick(x))
 cue(name+'与'+other+'，在书里有 '+o.map.get(x).get(y).length+(o.kind?' 条直接联系的记录。':' 条两人都谈过的思想。'),()=>{if(o.focus!==x)whoPick(x);whoPair(y)})
 cue('相隔几百年的人，也可能想到一处。要知道后人有没有读过前人的书，还得查他们留下的文字。',()=>whoPick(-1))
 }else if(mode===1){
 let [a,b]=activePair
 cue('《'+B[a][0]+'》与《'+B[b][0]+'》放在一起读。中间列出的说法，两本书都谈过。')
 window.sharedIdeas.slice(0,3).forEach((id,i)=>cue('说到“'+span(D[id][0],30)+'”，两书各有怎样的记载？右边可以查到出处。',()=>{readPair(id,i);$('reading').scrollTop=0}))
 cue('同一个说法，到了另一本书里，作者是接着往下讲，还是提出了异议？把两段原文放在一起，才能读出其中的分别。')
 }else if(mode===6){
 let j=plate.j;for(let i=plate.i;i<catalog.length;i++)cue(catalog[i][0]+'。'+catalog[i][2],()=>plates(i,j))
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
 $('clock').textContent=y===2000?'全时段':y===0?'公元之交':yr(y)+' 年'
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
 else{if(shortFilm&&film===4)subtitle.textContent='两匹布一样长，价钱就该差不多吗？从《孟子》到康有为，同一个问题，一代代人读出了不同的意思。';film=-1;statusBar()}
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


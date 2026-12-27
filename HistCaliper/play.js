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

 let tips=['大点是一部书。两部书共同记下一个思想，书与书之间就有了连线。','从两本书共同谈到的问题出发，比较各自的说法。','', '','同一社群里的思想、人物和著作，在典籍中有较多联系。','把意思相近的说法放在一起，看看哪些思想在不同典籍中反复出现。','','','两个人都曾主张或转述哪些思想？点选人名，可以查看他们的共同记录。']
 subtitle.textContent=mode===2?['唐代每百条关系约有八条跨越社群，宋代约有十三条。','早期的思想更容易流传吗？先看中文的两行，比较两条竖线相距多远。','古典思想进入学术论证的比例，从长十二世纪的 28.6% 升到长十五世纪的 42.9%。'][hist.i]:mode===3?(tm.sel?.vis?gloss[langs[tm.sel.j]+tm.sel.id]?.[tm.step]||tm.sel.vis[tm.step][7][0].idea:'金线是中文，蓝线是拉丁文。点选一条线，查看文献记录。'):mode===6?catalog[plate.i][0]:tips[mode]
 if(mode===2){
 const L=[['唐代每百条关系约有八条跨越社群，宋代约有十三条。','隔了至少两个完整时段才又见于文献的说法，唐代有 9 组（9.2%），宋代有 22 组（20.4%）。','《狡童》是在讽刺郑昭公吗？唐代经疏和朱熹给出了不同的回答。','每列代表两百年。亮色标出与唐宋相交的时段，便于把两朝的变化放在更长的历史中看。'],
 ['把中文两行的竖线放在一起看，早期组的思想流传得更久。拉丁文早期组的样本很少。','把比较的时间拉齐，早期著作与后作谈到同类思想的概率仍略高。','这十六行是早期组的全部谱系。点开一行，可以看到后人怎样重述这些说法。','上图看一种说法延续多久，下图看后人是否谈到同一类问题。'],
 ['古典思想进入学术论证的比例，从长十二世纪的 28.6% 升到长十五世纪的 42.9%。','将思想归于古典作者的著作，所占比例从 21.6% 升到 32.4%。','彼特拉克为何引贺拉斯的诗？他想说明，言辞会变，事物依然。','上图看古典思想怎样进入论证，下图看后人怎样追溯思想的提出者。']]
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
 cue('一粒光点，代表一条从典籍中读出的思想。我们从先秦的文献读起。',null,5)
 cue('金色是中文，蓝色是拉丁文。文献里第一次见到一个说法，图上就亮起一个点。',null,6)
 cue('同一个字，在两部书里可以说两件事。换了说法，也可能仍在讨论同一个问题。',null,6)
 cue('历史学家先辨明谁在说话、谁在反驳，再让人工智能循着这些判断整理材料。',null,6)
 cue('二十八万余条思想汇集在这里。下面从社群、聚类和传承三个角度，读一读这些典籍。',null,7)
 }else if(mode===3){
 cue('沿着年代往后看，金色弧线来自中文典籍，蓝色弧线来自拉丁文典籍。')
 cue('一条谱系串起意思接近的说法。每过一部记录它的书，弧线就落下一次。')
 cue('有的说法隔了数百年才又见于文献。中间有没有人读过、怎样理解，还要另找证据。')
 }else{
 let o=skyO;o.eras=[...new Set(booksW[o.j].map(x=>x[0]))].sort((a,b)=>a-b)
 if(o.cluster){
 cue('两位作者用词不同，谈的也可能是同一件事。这里把意思接近的说法分在一组。')
 cue('每一点是一条思想。随着年代推进，新的文献带来了更多说法。')
 cue('分组依据是思想的含义。颜色相同的点属于同一组，投影到眼前的距离只供浏览。')
 cue('点开一组，可以看到有代表性的思想，找到记载它的典籍。')
 }else{
 cue('先看典籍里哪些人谈过同一个问题，哪些说法又彼此支持或反驳。')
 cue('联系密切的条目聚成社群。这里先按全部文献分好组，再逐年点亮已有记载的条目。')
 cue('同一条线两端的社群，在书中有相互关联的记录。线越粗，记录越多。')
 cue('点开一个社群，就能读到里面的人物与思想。换到另一种语言，可以用同样的方法来读。')
 }
 }
}
function itinerary(r){
 r.vis.forEach((v,k)=>{
 let desc=gloss[langs[r.j]+r.id]?.[k]||yr(v[0])+' 年，'+span(v[2],18)+'《'+span(v[1],19)+'》中见到的说法是“'+span(v[7][0].idea,30)+'”。'
 cue(desc,()=>{if(tm.sel!==r||tm.step!==k||tm.year!==2000)selTime(r,k);tm.step=k;followStation()})
 })
}
function seminar(){
 let i=hist.i
 const frame=(k,n)=>()=>{if(hist.k!==k||hist.flag)studyCase(k);if(n!=null)chooseRow(hist.lines[n])}
 if(i===0){
 cue('唐宋之间，学者讨论问题的方式发生了什么变化？先看两幅图里，哪些社群的联系最密切。',frame(0))
 cue('唐代跨社群的关系占百分之七点五，宋代升到百分之十三点一。不同社群间的联系更密切了。',frame(0))
 cue('再看一例。汉代贾谊谈过招徕匈奴的“五饵”。到了宋代，《二程集》里又谈起贾谊的主张。',frame(1,9))
 cue('我们把两百年划为一期。一种说法连续两期以上未见于所收文献，后来再被谈起，就算重提。',frame(1,9))
 cue('唐代九十八组说法中，有九组属于这种情形。宋代一百零八组中有二十二组，比例翻了一倍多。宋人更常重提旧说。',frame(1,9))
 }else if(i===1){
 cue('公元前八百年到前二百年间，初次见于文献的思想，后来流传了多久？一个点代表一组说法。',frame(0))
 cue('看上面两行。中文早期组的中位数是一千九百三十一年，后期组是五百八十四年。',frame(0))
 cue('下面是拉丁文。最早一组只有两个点，分界线稍稍移动，结果就会改变。',frame(0))
 cue('早期的书，留给后人回应的时间也更长。如果给每本书同样长的时间，结果还一样吗？',frame(1))
 cue('每点是一对相隔二百至不足六百年的著作。中文早期著作与后作的思想类别重合程度只稍高一些。',frame(1))
 }else{
 cue('从左到右，先看时代，再看古典思想怎样参与论证，最后看哪些著作留下了记录。',frame(0))
 cue('长十二世纪，九十一条活跃谱系中有二十六条用到古典思想。长十五世纪是二十一条中的九条。',frame(0))
 cue('数目少了，比例却从百分之二十八点六升到百分之四十二点九。带子宽度统计的是论证记录。',frame(0))
 cue('再来看作者。亮点代表提到古典作者并把某个思想归于他的著作。这类书的比例也从百分之二十一点六升至百分之三十二点四。',frame(1))
 }
}


function plan(both=false){
 scenes=[];len=0;pos=0;mark=-1;timed=false;$('ticks').textContent=''
 if(mode===3&&tm.sel?.vis){itinerary(tm.sel);if(both)itinerary(tracks[1][146])}
 else if([3,4,5,7].includes(mode))chronology()
 else if(mode===2)seminar()
 else if(mode===0){
 cue('一个大点是一部书。两部书里记下了相同的思想，图上就多了一条连线。',home,5)
 const keys=lang==='zh'?['孟子','四书集注','朱子语类','五经正义']:['Confessiones','De civitate Dei','Digesta','Aeneid']
 for(let k of keys){
 let i=book(k),es=E.filter(([a,b])=>i===a||i===b).sort((a,b)=>b[2]-a[2]);if(i<0||!es.length)continue
 let [a,b,n]=es[0],j=a===i?b:a
 cue('《'+k+'》与《'+B[j][0]+'》共有 '+num(n)+' 条思想。',()=>{focus=i;locate(i,1.78)},4.3)}
 cue('两部书都记下一个说法，可能一部赞同，另一部反驳。还得把两段话放在一起读。',home)
 }else if(mode===8){
 let o=whoGraph,x=o.focus<0?o.order[0]:o.focus,y=[...o.map.get(x).keys()].sort((a,b)=>o.map.get(x).get(b).length-o.map.get(x).get(a).length)[0]
 let name=span(o.D[x][0],20),other=span(o.D[y][0],20)
 cue(o.kind?'图中两个人物之间有连线，表示文献里记下两者的关联。':'看看哪些人谈过同一个问题。连线越粗，两人主张或转述过的共同思想越多。',()=>whoPick(-1))
 cue('把'+name+'放到中央，周围是与这一人物条目有联系的人。',()=>whoPick(x))
 cue(name+'与'+other+'之间可以查到 '+o.map.get(x).get(y).length+(o.kind?' 条关系记录。':' 条共有思想。'),()=>{if(o.focus!==x)whoPick(x);whoPair(y)})
 cue('相隔数百年的人也能谈论同一件事。若要考证师承，仍须另查两人的生平和著述。',()=>whoPick(-1))
 }else if(mode===1){
 let [a,b]=activePair
 cue('《'+B[a][0]+'》与《'+B[b][0]+'》里，哪些说法两书都提到了？看中间的条目。')
 window.sharedIdeas.slice(0,3).forEach((id,i)=>cue('两书都谈到了“'+span(D[id][0],30)+'”。右边列出这条思想的出处。',()=>{readPair(id,i);$('reading').scrollTop=0}))
 cue('同一种说法，到后人笔下是沿用、补充，还是反驳？从图上找到线索，再请读者回到原典作判断。')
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
 else{if(shortFilm&&film===4)subtitle.textContent='同一批文献，可以从人物与思想的联系、说法的相似之处和历代的重述来读。';film=-1;statusBar()}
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


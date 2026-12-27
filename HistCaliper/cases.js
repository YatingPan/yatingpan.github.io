'use strict'
thesis[0]='唐宋变革论'
const studyNames=[
 ['不同社群的联系','宋人重提旧说','经籍对读','历时比较'],
 ['思想流传多久','给每部书同样长的时间','文献追踪','历时比较'],
 ['Argument flows','Classical authors','Close reading','Over time']]
const questions=['从唐到宋，不同思想社群的联系是否更密切？宋人是否更常重提久未见于文献的旧说？','在公元前 800 年至前 200 年间初见的思想，是否比后世初见的思想延续更久？','How did classical ideas enter new arguments during the Renaissance?']
const lessons=[
 ['唐代每百条关系中约有 8 条跨越社群。到宋代，这一比例升至约 13 条。','唐代重现的谱系占 9.2%（9 / 98），宋代升至 20.4%（22 / 108）。两次记录之间至少隔了两个完整时段。','《狡童》是否讥刺国君？同一首诗在唐代经疏与宋代语录中引出不同的判断。','固定两百年为一期，观察前后变化。朝代边界与分期边界不同，具体唐宋差异见前两图。'],
 ['中文早期组的中位存续期长 1,347 年。拉丁文早期仅有两条谱系，分期稍有变动，结果就会改变。','让每部书都只与其后二百至不足六百年间的异作者著作比较。早期作品与后作的思想类别重合程度仍略高。','从一条思想的首次记录读起。各点代表不同文献，同一文献中可以出现多种表述。','上图看各期首见谱系的跨度，下图看同一观察期内的概念重现。年代越晚，能够观察的后世文献期越短。'],
 ['Classical ideas entered arguments in 26 of 91 active lineages (28.6%) in the long twelfth century, and 9 of 21 (42.9%) in the long fifteenth. The share rose as the count fell.','The share of works linking ideas to a named classical author rose from 19 of 88 (21.6%) to 11 of 34 (32.4%). An association alone does not establish direct quotation.','Petrarch quotes Horace on the return of fallen words. He then distinguishes changing words from the things that remain.','Each column covers 200 years. These windows differ from the historical periods compared in the main analysis.']]
const te=['Long twelfth century','Long fifteenth century'],periodTags=['1050–1250','1350–1525']
async function research(i,turn){
 let [data,raw]=i===1?[[],await Promise.all([record('zhpairs'),record('lapairs')])]:await Promise.all([record(i?'laindex':'zhindex'),record(i?'laargs':'zhchron')])
 if(turn!==phase)return
 let h=hist={i,j:+(i===2),raw,data,rows:[],turn}
 if(i===2)for(let [p,key] of ['long12','long15'].entries()){
 let a=T[1][3][key];h.rows.push(...raw.filter(v=>a.argument.includes(v[0])&&a.works.includes(v[1])).map(v=>[p,...v]))}
 studyCase(0)
}
const verdicts=['宋代文献中，不同社群的联系更密切，久未见于记载的说法也更常被重提。','中文典籍中，轴心时代初见的思想流传更久。拉丁文早期样本少，结论仍待检验。','In the long fifteenth century, a larger share of lineages entered arguments, and a larger share of works named classical authors.']
function studyCase(k){
 let h=hist,{i}=h
 Object.assign(h,{k,flag:0,chosen:-1,hits:[],start:performance.now(),auto:false})
 let en=i===2,option=i===1&&k===0?buttons(['前 200 年','前 100 年'],0,'changeCut'):i===1&&k===1?langTabs(0,'changeCut'):''
 mount(head(thesis[i],questions[i],buttons(thesis,i,'changeCase'))+pane(`<div class="tagline">${buttons(studyNames[i].slice(0,2),k,'studyCase')}<select aria-label="补充材料" onchange="if(this.value)studyCase(+this.value)"><option value="">${i===2?'More evidence':'补充材料'}</option>${[2,3].map(n=>'<option value="'+n+'" '+(k===n?'selected':'')+'>'+studyNames[i][n]+'</option>').join('')}</select><div id="options">${option}</div></div>`+surface()+
 `<div class="ledge" id="explain"></div><div class="lead" id="conclusion">${lessons[i][k]}</div>`,`<p class="verdict">${verdicts[i]}</p><div id="reading"></div><div id="basis"></div>`))
 setEvidence()
 let cv=canvasLoop((g,w,H,t,reset)=>{
 if(!reset&&!h.dirty&&t-h.start>1850&&h.k!==2&&h.k!==0&&h.drawn)return
 h.dirty=false;h.drawn=t-h.start>1850
 h.hits=[];h.paths=[];g.clearRect(0,0,w,H)
 let f=reduced?1:1-(1-clamp((t-h.start)/1400,0,1))**3
 let view=k===3?eraChart:k===2||i===0&&k===1?textPaths:i===0?bridges:i===1?(k===0?lifetimes:pairedBooks):(k===0?argumentFlow:authorFlow)
 view(g,w,H,f,t)
 },20)
 function find(e){let x=e.offsetX,y=e.offsetY,r=h.hits.find(a=>Math.abs(x-a.x)<=a.dx&&Math.abs(y-a.y)<=a.dy)
 if(r)return r
 for(let a of h.paths){if(x<a.x||x>a.u)continue;let p=(x-a.x)/(a.u-a.x),v=a.y+(a.v-a.y)*p*p*(3-2*p)
 if(Math.abs(y-v)<=a.d)return a}}
 cv.onpointermove=e=>{let r=find(e);cv.style.cursor=r?'pointer':'default';info(e,r?.s)}
 cv.onclick=e=>{let r=find(e);if(r){info();r.fn();h.dirty=true;$('rail').scrollTop=0;if(small())$('rail').scrollIntoView({block:'start'})}}
}
function changeCut(n){let h=hist;h.flag=n;h.dirty=true;h.start=performance.now();h.chosen=-1;$('reading').innerHTML='';el('#options button').forEach((b,i)=>b.classList.toggle('active',i===n));setEvidence()}
function target(x,y,dx,dy,s,fn){hist.hits.push({x,y,dx,dy,s,fn})}
function note(s){$('reading').innerHTML=s;$('rail').scrollTop=0}
function setEvidence(){
 let h=hist,{i,k,flag}=h,b=$('basis'),legend=$('explain')
 legend.textContent=''
 if(k===3){
 legend.textContent=i===2?'Select any period to inspect the corpus. Missing values are left blank.':'每列为两百年，标注时段中点。点选一列查看语料量和两项指标，空白表示该期没有可用记录。'
 b.innerHTML='<h2>'+(i===2?'Period comparison':'分期与样本')+'</h2><p>'+[ '把唐宋放回长时段中，可以观察跨社群联系是否持续增加。两图中着色较亮的是与唐宋相交的时间段。','上图比较首末记录的年差，下图比较异作者作品的思想构成。两图的分母分别为谱系与作品。','The panels measure different things. The first counts lineages that enter arguments. The second counts works connected with named classical authors.'][i]+'</p>';return
 }
 if(k===2||i===0&&k===1){
 h.lines=i===0?(k===1?[...T[0][3].Tang.reactivated,...T[0][3].Song.reactivated]:[81,74,1,11,15,30,57,42]).map(id=>tracks[0][id]):i===1?[tracks[0][229],tracks[0][0],tracks[1][294],tracks[1][397],...[11,16,20,78,88,94,109,110,113,123,147,261].map(id=>tracks[0][id])]:[146,269,75,1,0,21,54,222].map(id=>tracks[1][id])
 if(i===2)h.lines=h.lines.filter(r=>h.rows.some(a=>a[1]===r.id))
 h.maxYear=i===0?1279:2000
 legend.textContent=i===2?'Select a lineage to inspect the source work and later argument. Dates are analytical dates.':'点选一行，左侧按年代展开思想、署名、典籍与思想。横轴按分析年排列。'
 if(i===0&&k===1)legend.textContent='金色九行是唐人重提的旧说，蓝色二十二行是宋人重提的旧说。每行从此前最后一次记载连到再次出现的文献。'
 b.innerHTML=i===0&&k===2?'<h3>唐宋经说对读</h3><p>选取唐宋两代均有记录的八条谱系，比较经疏、语录与诸家注解如何解释同一句话。署名和年代沿用书目分析单元。</p>':i===0?'<h3>宋人为何重读旧说？</h3><p>宋代学者讨论治国、修身，时常回到早期典籍中寻找依据。我们把两百年划为一期。一个说法连续两期或更久未见记载，后来又有人谈起，就算一次重提。</p><p>例如，汉代贾谊论“五饵”，到宋代《二程集》中又出现了这一说法。其间的空白只限于本次收录的文献。</p>':i===1?'<p class="lite">列出早期组全部 16 条谱系。两组文献的收录范围和著录年代各有差异。</p>':'<p>Each path groups ideas by meaning. Direct quotation requires textual evidence.</p>'
 chooseRow(h.lines[i===0&&k===1?9:0]);return
 }
 if(!i){
 legend.textContent='图中为定稿前二十社群间的联系。两侧使用相同位置，连线越粗，关系越多。下方比例按全网计算。'
 b.innerHTML='<div class="kicker">从经疏到理学论辩</div><h2>哪些社群联系最密切？</h2><p>唐代前二十社群中，孔子与儒学、郑玄与经注两群间的关系最多。宋代居首的则是孔子与儒学、孟子与程学两群。</p><p class="lite">社群名是依据全期核心条目拟定的简称。连线统计文献里的关系，不能据此认定两位人物当面交往。</p>'
 for(let [p,c] of [T[0][3].Tang,T[0][3].Song].entries()){
 let links=c.top20_links.filter(x=>x[0]!==x[1]).sort((a,b)=>b[2]-a[2]);b.innerHTML+=`<h3>${p?'宋':'唐'}代　${num(c.cross)} / ${num(c.edges)} 条</h3>`+links.slice(0,6).map(([x,y,n])=>pickrow('focusEdge('+[p,x,y]+')',groupNames[0][x]+' · '+groupNames[0][y],n+' 条')).join('')}
 return}
 if(i===1){
 if(k===0){legend.textContent='每个点是一组意思相近的说法。越靠右，文献记载跨越的时间越长。竖线标出这组的中位数。'
 b.innerHTML=`<div class="kicker">如何读图</div><h2>一个说法能传多久？</h2><p>假如一部先秦典籍里有个说法，到了宋代仍有人谈起，前后就跨了一千多年。我们把这类记录按最早出现的年代分为两组。</p><p>先看上面两行。金色是早期组，蓝色是后期组。竖线标出估计还有一半思想能在文献中找到时，已经过去的年数。</p><p>以公元前 ${flag?100:200} 年为界，中文两组相差 ${flag?'1,355':'1,347'} 年，拉丁文相差 ${flag?'20':'75'} 年。</p><p class="lite">到观察结束时还在文献中出现的思想，实际可能流传得更久。部分拉丁文译作沿用底本年代。</p>`
 $('conclusion').textContent=flag?'分界后移一百年，拉丁文早期组从 2 条变为 20 条，中位差从 75 年缩至 20 年。中文两组的差距依旧明显。':lessons[1][0]}
 else{legend.textContent='每个点是一对作品。横轴为两书相距年数，纵轴为思想类别的重合程度。点选查看书名和署名。'
 b.innerHTML='<h2>成书越早，流传就越久吗？</h2><p>成书越早，后人谈论它的机会自然越多。为公平起见，我们只看每部书问世二百年后、六百年内，其他作者的书里还能找到多少同类思想。</p><p>先对每部早期著作的配对取平均，再比较两组。中文相差 0.80 个百分点，拉丁文相差 0.34 个百分点。</p><div id="pairread"></div>';lookPairs(flag)}
 return}
 if(k===0){
 legend.textContent='Band width counts lineage–argument records. Select a band or work to see its evidence.'
 b.innerHTML=`<div class="kicker">Renaissance</div><h2>From quotation to argument</h2><p>For each period, we ask how many active lineages have both a classical witness (100 BCE–100 CE) and a later argumentative use.</p><button class="stlink" onclick="argDetail(42809)">Petrarch on the limits of words</button><h3>How to read the bands</h3><p>One lineage can enter several arguments. The 47 and 22 records shown here correspond to 26 and 9 distinct lineages. One relation can involve more than one lineage.</p>`}
 else{legend.textContent='One circle per work. Filled circles identify a link to a named classical author.'
 b.innerHTML='<h2>Who is named?</h2><p>Choose a work to inspect the names of classical authors. These associations can include paraphrase and attribution.</p>'
 for(let [k,p] of ['long12','long15'].entries()){let C=T[1][3][p];b.innerHTML+='<h3>'+te[k]+'</h3>'+C.author_works.map(w=>pickrow('readAuthor('+w+')',esc(booksW[1][w][1]),booksW[1][w][0])).join('')}}
}
function chooseRow(r){
 let {i,k}=hist,j=r.j;hist.chosen=r;hist.dirty=true
 let eligible=r.vis.filter(v=>v[0]<hist.maxYear)
 if(i===0&&k===1){let C=T[0][3].Tang.reactivated.includes(r.id)?T[0][3].Tang:T[0][3].Song;eligible=[eligible.filter(v=>v[0]<C.start).at(-1),...eligible.filter(v=>v[0]>=C.start&&v[0]<C.stop)].filter(Boolean)}
 let d=i===2?hist.rows.filter(a=>a[1]===r.id).map(a=>pickrow('argDetail('+a[5]+')',a[8]+' · '+a[5],esc(booksW[1][a[2]][1]))).join(''):''
 note(`<div class="kicker">${j?'Latin · ':'中文谱系　'}${r.id}</div><h2>${esc(i===2?r.v[0].idea:r.n)}</h2>${d}${eligible.map(v=>{
 return `<h3>${j&&v[0]<0?-v[0]+' BCE':yr(v[0])}　${esc(v[1])}</h3><small>${esc(v[2])}</small><p class="quote">${esc(v[7][0].idea)}</p>`
 }).join('')}<button class="stlink" onclick="tab(3,'${langs[j]}/${r.id}')">${j?'Follow the entire lineage':'按文献逐站阅读'}</button><div class="sep"></div>`)
}
function readAuthor(w){
 let b=booksW[1][w]
 note(`<h2>${esc(b[1])}</h2><p>${esc(b[2])} · ${b[0]}</p>`+PL.extra[1].auth.filter(r=>r[0]===w).map(([,a])=>`<p>${esc(a)}</p>`).join('')+'<div class="sep"></div>')
}


function bridges(g,w,H,f,t){
 let narrow=w<570
 for(let [p,c]of[T[0][3].Tang,T[0][3].Song].entries()){
 let h=narrow?H/2:H,x=narrow?w/2:w*(.25+p*.5),y=(narrow?h*p:0)+h*.48,rad=Math.min(h*.33,(narrow?w:w/2)*.35),tint=tints[p],Z=groupNames[0].map((s,i)=>[x+Math.sin(i*.31416)*rad,y-Math.cos(i*.31416)*rad]),links=c.top20_links.filter(a=>a[0]!==a[1]).sort((a,b)=>a[2]-b[2])
 txt(g,p?'宋　960–1279':'唐　618–907',x,y-h*.43,ink,narrow?16:21,'center')
 let tot=Z.map((_,i)=>links.reduce((n,[a,b,k])=>n+((a===i||b===i)?k:0),0))
 for(let [a,b,k]of links){
 let [u,v]=Z[a],[U,V]=Z[b],q=(u+U)*.29+x*.42,r=(v+V)*.29+y*.42
 let z=Math.sqrt(k/646)
 g.strokeStyle=tint;g.lineWidth=(.35+z*12)*f+.001;g.globalAlpha=.15+z*.6;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(q,r,U,V);g.stroke();g.globalAlpha=1
 if(k>20&&!reduced){let b1=(t/4800+a*.367)%1;orb(g,u*(1-b1)**2+2*q*b1*(1-b1)+U*b1*b1,v*(1-b1)**2+2*r*b1*(1-b1)+V*b1*b1,1.75,ink)}
 }
 let placed=[];Z.forEach(([u,v],i)=>{
 let n=tot[i],r=2+Math.sqrt(n)/3;glow(g,u,v,r*2.3,tint,.36);orb(g,u,v,r,n?tint:'#40505c')
 let name=groupNames[0][i]
 if(tot.slice().sort((a,b)=>b-a)[narrow?2:4]<=n&&n>0){
 let xx=clamp(u,x-w*(narrow?.35:.17),x+w*(narrow?.35:.17))
 let yy=v+(v<=y?-1:1)*(r+11)
 if(placed.some(([a,b])=>Math.abs(a-xx)<82&&Math.abs(b-yy)<19))xx+=u>x?40:-40
 if(!placed.some(([a,b])=>Math.abs(a-xx)<75&&Math.abs(b-yy)<17)){placed.push([xx,yy]);writeGlow(g,name,xx,yy,ink,narrow?12:14,'center')}}
 target(u,v,r+9,r+9,name+' · '+n+' 条跨群关系（前二十群内）',()=>note('<h2>'+name+'</h2><p>'+(p?'宋':'唐')+'代与其他大社群的联系</p>'+links.filter(([a,b])=>a===i||b===i).reverse().map(([a,b,k])=>pickrow('focusEdge('+[p,a,b]+')',groupNames[0][a===i?b:a],k+' 条')).join('')))
 })
 txt(g,(p?'6,883 / 52,491　13.1%':'2,470 / 32,934　7.5%'),x,y+h*.46,tint,narrow?16:20,'center')
 }
}
function textPaths(g,w,H,f,t){
 let h=hist,R=h.lines,en=h.i===2,min=en?-100:-800,max=h.maxYear,L=w<600?w*.32:en?w*.33:Math.min(230,w*.25),X=y=>L+(w-L-35)*(y-min)/(max-min),D=(H-50)/R.length
 let label=y=>en?y<0?-y+' BCE':y||'CE':y?yr(y):'公元'
 for(let y=en?0:-800;y<max;y+=w<540?800:400){let x=X(y);rule(g,x,30,x,H-8);txt(g,label(y),x,17,ink,14,'center')}
 if(h.i===0)for(let [s,e,col]of[[618,907,coral],[960,1279,blue]]){g.fillStyle=col+'20';g.fillRect(X(s),31,X(e)-X(s),H-38)}
 R.forEach((r,k)=>{
 let y=39+(k+.5)*D,cur=h.chosen===r,j=r.j,clr=h.i===0?(h.k===1&&k<9?coral:blue):tints[j],a=r.vis.filter(v=>v[0]<max&&v[0]>=min),s=en?r.v[0].idea:r.n
 if(h.i===0&&h.k===1){let c=k<9?T[0][3].Tang:T[0][3].Song;a=[a.filter(v=>v[0]<c.start).at(-1),...a.filter(v=>v[0]>=c.start&&v[0]<c.stop)].filter(Boolean)}
 if(cur){g.fillStyle='#ffffff0c';g.fillRect(0,y-D*.48,w,D*.96)}
 let font=clamp(D*.79,12,16)
 if(cur||k%Math.max(1,Math.ceil(14/D))===0)txt(g,span(s,Math.floor((L-30)/(j?font*.52:font))),L-18,y,cur?clr:ink,font,'right',cur)
 let ht=Math.min(35,D*.51)
 for(let m=1;m<a.length;m++){let x=X(a[m-1][0]),u=X(a[m][0])
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2,y-ht*f,u,y);g.lineWidth=cur?2.2:1.1;g.strokeStyle=clr+(cur?'ff':'99');g.stroke()
 if(!reduced&&cur){let z=(t/2900+m*.03)%1;orb(g,x+(u-x)*z,y-2*ht*f*z*(1-z),3,ink)}}
 let last=L-14
 for(let v of a){let x=X(v[0]);if(D>44){
 let lab=span(v[1],j?15:7),len=lab.length*(j?8:13),left=clamp(x-len/2,L,w-12-len)
 if(left>last+6){writeGlow(g,lab,left,y+16,clr,13);last=left+len}}
 orb(g,x,y,clamp(D*.12,2.2,5),clr)}
 target(w/2,y,w/2,D*.5,s+'\n'+a.map(v=>label(v[0])+' '+v[1]).join(' · '),()=>chooseRow(r))
 })
}
function kmMedian(a){
 let n=a.length,s=1
 for(let v of [...new Set(a.map(r=>r.duration))].sort((a,b)=>a-b)){
 let rows=a.filter(r=>r.duration===v)
 s*=1-rows.filter(r=>!r.censored).length/n;if(s<=.500000001)return v;n-=rows.length}
 return null
}
function lifetimes(g,w,H,f,t){
 let L=w<520?83:132,M=w-L-36,dx=x=>L+M*x/2800,dy=(H-63)/4
 for(let x=0;x<=2800;x+=w<600?800:400){rule(g,dx(x),30,dx(x),H-31);txt(g,x+'',dx(x),H-15,ink,14,'center')}
 txt(g,'自首次记录起经过的年数',L,14,ink,15)
 for(let j of [0,1])for(let k of [0,1]){
 let a=tracks[j].filter(r=>+(r.s>=(hist.flag?-100:-200))===k).sort((a,b)=>a.duration-b.duration),y=38+dy*(2*j+k+.6),col=tints[k],m=kmMedian(a),p=dx(m),font=w<520?14:16
 txt(g,(j?'Latin':'中文')+(k?' 后期':' 早期'),L-12,y-8,ink,font,'right')
 txt(g,a.length+' 条',L-12,y+13,col,14,'right')
 rule(g,L,y,L+M,y,'#385266')
 let used=new Map()
 for(let r of a){let x=dx(r.duration*f),bin=Math.floor(x/6),u=used.get(bin)||0;used.set(bin,u+1)
 let vy=y+((u+1)>>1)*(u%2?1:-1)*Math.min(5,dy*.033)%(dy*.28)
 orb(g,x,vy,k?2.5:5,col+(k?'b0':'ff'))
 target(x,vy,4,5,display(r)+' · '+r.duration+' 年'+(r.censored?'（截尾）':''),()=>chooseRow(r))}
 if(m!=null){rule(g,p,y-dy*.32,p,y+dy*.33,col,2);writeGlow(g,'中位 '+num(m)+' 年',clamp(p,L+48,w-68),y-dy*.425,col,font,'center')}
 }
}
function pairedBooks(g,w,H,f,t){
 let h=hist,j=h.flag,W=booksW[j],c=T[j][3],L=h.raw[j],D=(H-48)/2,mx=Math.max(...L.map(r=>r[2]),1)
 for(let [p,s] of [c.axial,c.later].entries()){
 let u=52,M=w-96,top=D*p+46,base=top+D-61,col=tints[p]
 txt(g,(p?'后期组':'早期组')+'　'+s.recurrence_works.length+' 部起始著作　均值 '+s.S_pct.toFixed(2)+'%',u,top-24,col,w<560?14:17)
 for(let i=2;i<=6;i++){let x=u+(i-2)*M/4;rule(g,x,top,x,base);if(p)txt(g,i*100+' 年',x,base+24,ink,14,'center')}
 let y=v=>base-(base-top)*v/mx
 for(let n of [0,mx*.5,mx]){rule(g,u,y(n),u+M,y(n));txt(g,Math.round(n)+'%',u-7,y(n),ink,13,'right')}
 let sel=new Set(s.recurrence_works)
 for(let [a,b,v] of L){if(!sel.has(a))continue;let x=u+(W[b][0]-W[a][0]-200)*M/400,Y=y(v*f)
 orb(g,x,Y,2.9,col+'a0');target(x,Y,4,4,W[a][1]+' · '+W[b][1]+'　'+v.toFixed(2)+'%',()=>note('<h2>'+v.toFixed(2)+'%</h2>'+[a,b].map(i=>'<p>'+yr(W[i][0])+' 年　'+esc(W[i][1])+'<br>'+esc(W[i][2])+'</p>').join('')))}
 rule(g,u,y(s.S_pct),u+M,y(s.S_pct),col,1.25)
 }}
function argumentFlow(g,w,H,f,t){
 let h=hist,rows=h.rows,roles=['grounds','elaborates','qualifies','opposes'],ids=[...new Set(rows.map(v=>v[2]))].sort((a,b)=>booksW[1][a][0]-booksW[1][b][0]),x0=w<600?55:132,x2=w-(w<600?94:Math.min(w*.32,290)),x1=(x0+x2)*.5
 let z=(H-62-ids.length*6)/rows.length
 if(z<=0)return
 let Y=(L,idx,space)=>{let y=34+(H-56-rows.length*z-(L.length-1)*space)/2
 return L.map(v=>{let rr=rows.filter(a=>a[idx]===v),r={v,y,h:rr.length*z,t:y,b:y,rr};y+=r.h+space;return r})}
 let A=Y([0,1],0,30),B=Y(roles,8,24),C=Y(ids,2,6)
 function show(rr,title){
 note(`<h2>${esc(title)}</h2><p>${rr.length} records · ${new Set(rr.map(v=>v[1])).size} lineages</p>`+rr.map(v=>pickrow('argDetail('+v[5]+')',esc(tracks[1][v[1]].v[0].idea)+'<br><small>'+esc(booksW[1][v[2]][1])+' · '+v[8]+'</small>',v[5])).join(''))
 }
 function stream(a,b,x,u,list,col,title){
 if(!list.length)return
 let d=list.length*z,y=a.b,v=b.t;a.b+=d;b.t+=d
 g.fillStyle=col+'88';g.globalAlpha=f
 g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+(u-x)/3,y,u-(u-x)/3,v,u,v);g.lineTo(u,v+d);g.bezierCurveTo(u-(u-x)/3,v+d,x+(u-x)/3,y+d,x,y+d);g.closePath();g.fill();g.globalAlpha=1
 let p=(t/6300+v*.009)%1
 if(!reduced)orb(g,x+(u-x)*p,y+d*.5+(v-y)*p*p*(3-2*p),1.8,ink)
 h.paths.push({x,u,y:y+d/2,v:v+d/2,d:Math.max(3,d/2),s:title+' · '+list.length,fn:()=>show(list,title)})
 }
 for(let a of A)for(let b of B)stream(a,b,x0,x1,a.rr.filter(v=>v[8]===b.v),tints[a.v],te[a.v]+' · '+b.v)
 for(let b of B)for(let c of C)stream(b,c,x1,x2,c.rr.filter(v=>v[8]===b.v),['#7cd8c0','#a5b8ef','#f3c379','#ee8b87'][roles.indexOf(b.v)],b.v+' · '+booksW[1][c.v][1])
 for(let [i,L] of [A,B,C].entries()){let x=[x0,x1,x2][i]
 txt(g,['Period','Argument','Work'][i],x,17,ink,15,'center')
 for(let a of L){let y=a.y+a.h/2,s=[periodTags[a.v],a.v,booksW[1][a.v]?.[1]][i],col=i===0?tints[a.v]:i===1?ink:tints[a.rr[0][0]]
 g.fillStyle=col;g.fillRect(x-3,a.y,6,a.h)
 if(i===0){writeGlow(g,w<600?(a.v?'15th':'12th'):s,x-11,y-12,col,15,'right');txt(g,a.rr.length+'',x-12,y+10,ink,16,'right')}
 if(i===1)writeGlow(g,s+' '+a.rr.length,x,y,ink,w<600?12:16,'center')
 if(i===2)writeGlow(g,span(s,Math.max(9,Math.floor((w-x-20)/7.4))),x+10,y,ink,14)
 let anchor=i===0?x/2:i===2?(w+x)/2:x;target(anchor,y,i===1?48:i===2?(w-x)/2:x/2,Math.max(5,a.h/2),s+' · '+a.rr.length,()=>show(a.rr,s))
 }}
}
function authorFlow(g,w,H,f,t){
 for(let [p,key] of ['long12','long15'].entries()){
 let C=T[1][3][key],y=H*(p*.5+.1),r=Math.min(w/49,H/33),m=w*.075,col=tints[p]
 txt(g,te[p],m,y,ink,w<600?16:20)
 txt(g,(p?'11 / 34　32.4%':'19 / 88　21.6%'),w-m,y,col,17,'right')
 C.works.slice().sort((a,b)=>+C.author_works.includes(b)-+C.author_works.includes(a)).forEach((id,k)=>{
 let x=m+r+k%18*(w-2*m)/18,Y=y+H*.081+Math.floor(k/18)*H*.064,on=C.author_works.includes(id)
 orb(g,x,Y,r*.7*f,on?col:'#324756')
 target(x,Y,r,r,booksW[1][id][1],()=>on?readAuthor(id):note('<h2>'+esc(booksW[1][id][1])+'</h2><p>No named classical author linked in this analysis.</p>'))})
 }}


function eraChart(g,w,H,f,t){
 let h=hist,i=h.i,en=i===2,ids=[[0,1],[6,4],[2,3]][i],names=[['跨社群关系占比','间隔两期后重现的谱系占比'],['各期初见的思想能流传多久（中位年数）','作品间概念重现率'],['Lineages used in argument','Works linked to classical authors']][i]
 let S=ids.map(id=>PL.trends.slice(id,id+(i===1?2:1))),years=[...new Set(S.flat(1).flat(1).map(v=>v[0]))].sort((a,b)=>a-b)
 let x0=w<560?40:64,d=(w-x0-16)/years.length,dy=(H-48)/2
 S.forEach((L,p)=>{
 let max=Math.max(...L.flat().map(a=>a[1]||0)),suffix=i===1&&p===0?'年':'%',top=dy*p+43,base=top+dy-45
 txt(g,names[p],x0,top-21,ink,w<540?14:18)
 if(i===1&&w>530){txt(g,'中文',w-120,top-21,coral);txt(g,'Latin',w-67,top-21,blue)}
 for(let k=0;k<=2;k++){let y=base-k*(base-top)/2;rule(g,x0,y,w-15,y);txt(g,+(max*k/2).toFixed(max<10?1:0)+suffix,x0-6,y,ink,13,'right')}
 years.forEach((yr0,a)=>{
 let x=x0+a*d,bar=d*.67/L.length,show=i!==0||yr0>=700&&yr0<=1300
 if(h.chosen===a){g.fillStyle='#a9e5ff18';g.fillRect(x,top,d,base-top)}
 if(p&&a%Math.ceil(47/d)===0)txt(g,yr0?yr(yr0):'0',x+d/2,base+26,ink,14,'center')
 L.forEach((v,j)=>{let n=v.find(u=>u[0]===yr0)?.[1];if(n==null)return
 let y=base-n/max*(base-top)*f,col=tints[i===1?j:p],u=x+d*.165+bar*j
 g.fillStyle=col+(show?'bd':'44');g.fillRect(u,y,bar-1,base-y);rule(g,u,y,u+bar-1,y,col,2)
 if(show&&bar>42)txt(g,+(n.toFixed(1))+'',u+bar*.5,y-11,col,14,'center')})
 })
 })
 years.forEach((y,k)=>{
 let title=yr(y-100)+' – '+yr(y+100),r=(i===1?PL.extra:[PL.extra[+en]]).flatMap(x=>x.times.filter(v=>+v.mid===y)),v=r.map(a=>(en?'Works ':i===1?(PL.extra[0].times.includes(a)?'中文　':'Latin　'):'典籍 ')+a.works+(en?' · Blocks ':' 部　文本块 ')+a.chunks)
 let body=S.map((L,p)=>names[p]+'　'+L.map(s=>{let n=s.find(v=>v[0]===y)?.[1];return n==null?'—':+n.toFixed(2)+(i===1&&!p?' 年':'%')}).join(' / '))
 target(x0+d*(k+.5),H/2,d/2,H/2,[title,...body].join('\n'),()=>{h.chosen=k;note('<h2>'+title+'</h2>'+[...v,...body].map(x=>'<p>'+x+'</p>').join(''))})})
}


'use strict'
thesis[0]='Tang–Song transition'
const studyNames=[
 ['Connections','Revivals','Commentaries','Over time'],
 ['Duration','Equal time windows','Sources','Over time'],
 ['Argument flows','Classical authors','Close reading','Over time']]
const questions=['Did links between communities grow stronger in the Song? How often did earlier ideas resurface?','Did ideas first recorded between 800 and 200 BCE persist longer than later ones?','How did classical ideas enter new arguments during the Renaissance?']
const lessons=[
 ['About 8 in 100 Tang relations connected different communities. The figure rose to 13 in 100 in the Song.','In the Tang, 9.2% of lineages resurfaced (9 / 98), in the Song, 20.4% (22 / 108). At least two full periods separate the records.','Does the poem Jiao Tong mock a ruler? Tang and Song commentators disagreed.','Each column covers two centuries. These periods do not coincide exactly with dynasties. See the first two views for the dynastic comparison.'],
 ['The median span was 1,347 years longer for early Chinese lineages. Only two Latin lineages fall in the early group, so the cutoff matters.','We compare each work with texts by other authors 200 to just under 600 years later. Early works still show slightly more overlap with later texts.','Start with the earliest record. Each dot marks a work, which can contain several versions of a claim.','The upper chart tracks duration by first appearance. The lower chart compares recurrence within equal time windows. Later works have less time to accumulate records.'],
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
const verdicts=['Song texts show more links between communities and more returns to earlier ideas after long gaps.','Early Chinese lineages last longer in the corpus. The early Latin sample is too small to support a firm conclusion.','In the long fifteenth century, a larger share of lineages entered arguments, and a larger share of works named classical authors.']
function studyCase(k){
 let h=hist,{i}=h
 Object.assign(h,{k,flag:0,chosen:-1,hits:[],start:performance.now(),auto:false})
 let en=i===2,option=i===1&&k===0?buttons(['200 BCE','100 BCE'],0,'changeCut'):i===1&&k===1?langTabs(0,'changeCut'):''
 mount(head(thesis[i],questions[i],buttons(thesis,i,'changeCase'))+pane(`<div class="tagline">${buttons(studyNames[i].slice(0,2),k,'studyCase')}<select aria-label="Supplement" onchange="if(this.value)studyCase(+this.value)"><option value="">${i===2?'More evidence':'Supplement'}</option>${[2,3].map(n=>'<option value="'+n+'" '+(k===n?'selected':'')+'>'+studyNames[i][n]+'</option>').join('')}</select><div id="options">${option}</div></div>`+surface()+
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
 legend.textContent=i===2?'Select any period to inspect the corpus. Missing values are left blank.':'Each column spans two centuries, labeled by midpoint. Select a column to see sample sizes and measures. Gaps indicate missing values.'
 b.innerHTML='<h2>'+(i===2?'Period comparison':'Periods and samples')+'</h2><p>'+[ 'Do links between communities continue to grow over the longer term? Highlighted periods overlap the Tang or Song dynasty.','The upper chart measures time between first and last records by lineage. The lower chart compares subject overlap across works by different authors.','The panels measure different things. The first counts lineages that enter arguments. The second counts works connected with named classical authors.'][i]+'</p>';return
 }
 if(k===2||i===0&&k===1){
 h.lines=i===0?(k===1?[...T[0][3].Tang.reactivated,...T[0][3].Song.reactivated]:[81,74,1,11,15,30,57,42]).map(id=>tracks[0][id]):i===1?[tracks[0][229],tracks[0][0],tracks[1][294],tracks[1][397],...[11,16,20,78,88,94,109,110,113,123,147,261].map(id=>tracks[0][id])]:[146,269,75,1,0,21,54,222].map(id=>tracks[1][id])
 if(i===2)h.lines=h.lines.filter(r=>h.rows.some(a=>a[1]===r.id))
 h.maxYear=i===0?1279:2000
 legend.textContent=i===2?'Select a lineage to inspect the source work and later argument. Dates are analytical dates.':'Select a row to read the works and ideas in chronological order. Dates follow the study.'
 if(i===0&&k===1)legend.textContent='Nine gold rows mark Tang revivals and 22 blue rows mark Song revivals. Each line connects the last earlier record to the next surviving example.'
 b.innerHTML=i===0&&k===2?'<h3>Reading Tang and Song commentaries</h3><p>These eight lineages appear in both dynasties. Compare how commentators interpret the same passage. Names and dates follow the bibliography.</p>':i===0?'<h3>Why revisit an earlier claim?</h3><p>Song scholars often consulted earlier works on government and self-cultivation. We count a revival when a claim reappears after at least two complete 200-year periods without a record in this corpus.</p><p>For example, the Han scholar Jia Yi proposed five inducements to attract the Xiongnu. The collected works of the Cheng brothers revisit this idea in the Song. The gap concerns only the texts in our corpus.</p>':i===1?'<p class="lite">All 16 early lineages appear here. Coverage and dating differ between the two corpora.</p>':'<p>Each path groups ideas by meaning. Direct quotation requires textual evidence.</p>'
 chooseRow(h.lines[i===0&&k===1?9:0]);return
 }
 if(!i){
 legend.textContent='The same positions show the 20 largest communities in each period. Wider lines indicate more links. Percentages cover the full graph.'
 b.innerHTML='<div class="kicker">From commentary to debate</div><h2>Which communities shared the most links?</h2><p>In Tang texts, the strongest link joins the Confucius community to Zheng Xuan and classical exegesis. In Song texts, it joins the Confucius community to Mencius and the Cheng brothers.</p><p class="lite">Community names reflect prominent entries across all periods. Links record textual relations and cannot establish personal contact.</p>'
 for(let [p,c] of [T[0][3].Tang,T[0][3].Song].entries()){
 let links=c.top20_links.filter(x=>x[0]!==x[1]).sort((a,b)=>b[2]-a[2]);b.innerHTML+=`<h3>${p?'Song':'Tang'} ${num(c.cross)} / ${num(c.edges)} links</h3>`+links.slice(0,6).map(([x,y,n])=>pickrow('focusEdge('+[p,x,y]+')',groupNames[0][x]+' · '+groupNames[0][y],n+' links')).join('')}
 return}
 if(i===1){
 if(k===0){legend.textContent='Each dot represents a lineage. Dots farther right span more years. Vertical lines mark the medians.'
 b.innerHTML=`<div class="kicker">Reading the chart</div><h2>How long does an idea persist?</h2><p>A pre-Qin claim that appears again in a Song text spans more than a millennium. We separate lineages by the date of their earliest record.</p><p>The first two rows show Chinese texts. Gold marks early lineages and blue marks later ones. The vertical line estimates when half the lineages still have a record.</p><p>With a cutoff of ${flag?100:200} BCE, the median gap is ${flag?'1,355':'1,347'} years in Chinese and ${flag?'20':'75'} years in Latin.</p><p class="lite">Ideas still present at the end of observation may persist longer. Some Latin translations use the dates of their originals.</p>`
 $('conclusion').textContent=flag?'Moving the cutoff forward a century increases the early Latin sample from 2 to 20 lineages. The median gap falls from 75 to 20 years. The Chinese gap remains large.':lessons[1][0]}
 else{legend.textContent='Each dot represents two works. The axes show years apart and overlap in subject matter. Select a dot to see titles and authors.'
 b.innerHTML='<h2>Does an early start explain longer survival?</h2><p>Earlier works give later writers more time to respond. We therefore compare each work with texts by other authors at least 200 but less than 600 years later.</p><p>We average pairs for each source work before comparing groups. The gap is 0.80 percentage points in Chinese and 0.34 in Latin.</p><div id="pairread"></div>';lookPairs(flag)}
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
 note(`<div class="kicker">${j?'Latin · ':'Chinese lineage '}${r.id}</div><h2>${esc(i===2?r.v[0].idea:r.n)}</h2>${d}${eligible.map(v=>{
 return `<h3>${j&&v[0]<0?-v[0]+' BCE':yr(v[0])} ${esc(v[1])}</h3><small>${esc(v[2])}</small><p class="quote">${esc(v[7][0].idea)}</p>`
 }).join('')}<button class="stlink" onclick="tab(3,'${langs[j]}/${r.id}')">${j?'Follow the entire lineage':'Follow the sources'}</button><div class="sep"></div>`)
}
function readAuthor(w){
 let b=booksW[1][w]
 note(`<h2>${esc(b[1])}</h2><p>${esc(b[2])} · ${b[0]}</p>`+PL.extra[1].auth.filter(r=>r[0]===w).map(([,a])=>`<p>${esc(a)}</p>`).join('')+'<div class="sep"></div>')
}


function bridges(g,w,H,f,t){
 let narrow=w<570
 for(let [p,c]of[T[0][3].Tang,T[0][3].Song].entries()){
 let h=narrow?H/2:H,x=narrow?w/2:w*(.25+p*.5),y=(narrow?h*p:0)+h*.48,rad=Math.min(h*.33,(narrow?w:w/2)*.35),tint=tints[p],Z=groupNames[0].map((s,i)=>[x+Math.sin(i*.31416)*rad,y-Math.cos(i*.31416)*rad]),links=c.top20_links.filter(a=>a[0]!==a[1]).sort((a,b)=>a[2]-b[2])
 txt(g,p?'Song  960–1279':'Tang  618–907',x,y-h*.43,ink,narrow?16:21,'center')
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
 target(u,v,r+9,r+9,name+' · '+n+' links across the top 20 groups',()=>note('<h2>'+name+'</h2><p>'+(p?'Song':'Tang')+' links to other major communities</p>'+links.filter(([a,b])=>a===i||b===i).reverse().map(([a,b,k])=>pickrow('focusEdge('+[p,a,b]+')',groupNames[0][a===i?b:a],k+' links')).join('')))
 })
 txt(g,(p?'6,883 / 52,491 13.1%':'2,470 / 32,934 7.5%'),x,y+h*.46,tint,narrow?16:20,'center')
 }
}
function textPaths(g,w,H,f,t){
 let h=hist,R=h.lines,en=h.i===2,min=en?-100:-800,max=h.maxYear,L=w<600?w*.32:en?w*.33:Math.min(230,w*.25),X=y=>L+(w-L-35)*(y-min)/(max-min),D=(H-50)/R.length
 let label=y=>en?y<0?-y+' BCE':y||'CE':y?yr(y):'CE'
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
 txt(g,'Years since first record',L,14,ink,15)
 for(let j of [0,1])for(let k of [0,1]){
 let a=tracks[j].filter(r=>+(r.s>=(hist.flag?-100:-200))===k).sort((a,b)=>a.duration-b.duration),y=38+dy*(2*j+k+.6),col=tints[k],m=kmMedian(a),p=dx(m),font=w<520?14:16
 txt(g,(j?'Latin':'Chinese')+(k?' Later':' Early'),L-12,y-8,ink,font,'right')
 txt(g,a.length+' links',L-12,y+13,col,14,'right')
 rule(g,L,y,L+M,y,'#385266')
 let used=new Map()
 for(let r of a){let x=dx(r.duration*f),bin=Math.floor(x/6),u=used.get(bin)||0;used.set(bin,u+1)
 let vy=y+((u+1)>>1)*(u%2?1:-1)*Math.min(5,dy*.033)%(dy*.28)
 orb(g,x,vy,k?2.5:5,col+(k?'b0':'ff'))
 target(x,vy,4,5,display(r)+' · '+r.duration+' '+(r.censored?' (censored)':''),()=>chooseRow(r))}
 if(m!=null){rule(g,p,y-dy*.32,p,y+dy*.33,col,2);writeGlow(g,'Median '+num(m)+' ',clamp(p,L+48,w-68),y-dy*.425,col,font,'center')}
 }
}
function pairedBooks(g,w,H,f,t){
 let h=hist,j=h.flag,W=booksW[j],c=T[j][3],L=h.raw[j],D=(H-48)/2,mx=Math.max(...L.map(r=>r[2]),1)
 for(let [p,s] of [c.axial,c.later].entries()){
 let u=52,M=w-96,top=D*p+46,base=top+D-61,col=tints[p]
 txt(g,(p?'Later':'Early')+' '+s.recurrence_works.length+' works, mean '+s.S_pct.toFixed(2)+'%',u,top-24,col,w<560?14:17)
 for(let i=2;i<=6;i++){let x=u+(i-2)*M/4;rule(g,x,top,x,base);if(p)txt(g,i*100+' ',x,base+24,ink,14,'center')}
 let y=v=>base-(base-top)*v/mx
 for(let n of [0,mx*.5,mx]){rule(g,u,y(n),u+M,y(n));txt(g,Math.round(n)+'%',u-7,y(n),ink,13,'right')}
 let sel=new Set(s.recurrence_works)
 for(let [a,b,v] of L){if(!sel.has(a))continue;let x=u+(W[b][0]-W[a][0]-200)*M/400,Y=y(v*f)
 orb(g,x,Y,2.9,col+'a0');target(x,Y,4,4,W[a][1]+' · '+W[b][1]+' '+v.toFixed(2)+'%',()=>note('<h2>'+v.toFixed(2)+'%</h2>'+[a,b].map(i=>'<p>'+yr(W[i][0])+'  '+esc(W[i][1])+'<br>'+esc(W[i][2])+'</p>').join('')))}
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
 txt(g,(p?'11 / 34 32.4%':'19 / 88 21.6%'),w-m,y,col,17,'right')
 C.works.slice().sort((a,b)=>+C.author_works.includes(b)-+C.author_works.includes(a)).forEach((id,k)=>{
 let x=m+r+k%18*(w-2*m)/18,Y=y+H*.081+Math.floor(k/18)*H*.064,on=C.author_works.includes(id)
 orb(g,x,Y,r*.7*f,on?col:'#324756')
 target(x,Y,r,r,booksW[1][id][1],()=>on?readAuthor(id):note('<h2>'+esc(booksW[1][id][1])+'</h2><p>No named classical author linked in this analysis.</p>'))})
 }}


function eraChart(g,w,H,f,t){
 let h=hist,i=h.i,en=i===2,ids=[[0,1],[6,4],[2,3]][i],names=[['Relations across communities (%)','Lineages returning after a gap (%)'],['Median duration by first record (years)','Concept recurrence across works'],['Lineages used in argument','Works linked to classical authors']][i]
 let S=ids.map(id=>PL.trends.slice(id,id+(i===1?2:1))),years=[...new Set(S.flat(1).flat(1).map(v=>v[0]))].sort((a,b)=>a-b)
 let x0=w<560?40:64,d=(w-x0-16)/years.length,dy=(H-48)/2
 S.forEach((L,p)=>{
 let max=Math.max(...L.flat().map(a=>a[1]||0)),suffix=i===1&&p===0?'':'%',top=dy*p+43,base=top+dy-45
 txt(g,names[p],x0,top-21,ink,w<540?14:18)
 if(i===1&&w>530){txt(g,'Chinese',w-120,top-21,coral);txt(g,'Latin',w-67,top-21,blue)}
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
 let title=yr(y-100)+' – '+yr(y+100),r=(i===1?PL.extra:[PL.extra[+en]]).flatMap(x=>x.times.filter(v=>+v.mid===y)),v=r.map(a=>(en?'Works ':i===1?(PL.extra[0].times.includes(a)?'Chinese ':'Latin '):'Work ')+a.works+(en?' · Blocks ':' works · passages ')+a.chunks)
 let body=S.map((L,p)=>names[p]+' '+L.map(s=>{let n=s.find(v=>v[0]===y)?.[1];return n==null?'—':+n.toFixed(2)+(i===1&&!p?' ':'%')}).join(' / '))
 target(x0+d*(k+.5),H/2,d/2,H/2,[title,...body].join('\n'),()=>{h.chosen=k;note('<h2>'+title+'</h2>'+[...v,...body].map(x=>'<p>'+x+'</p>').join(''))})})
}


'use strict'
const groupNames=[
'Confucius|Mencius & the Chengs|Chan Buddhism|Wang Yangming|Zhu Xi & Zhou Dunyi|Zheng Xuan|Buddhist teachings|Early Zhou rule|Fuxi and the Changes|Laozi & Zhuangzi|Tang court|Classics and history|Cheng Yi|Wang Bi and the Changes|Yao, Shun and Yu|Northern Song reforms|Philology|Military thought|Zhan Ruoshui|Han Yu and Zhu Xi'.split('|'),
'Roman law|Imperial legislation|Christian theology|Greco-Roman myth|The Old Testament|Cicero|Greek philosophy|Caesar and the Republic|Punic wars|The Crusades|Seneca and ethics|Alexander|Imperial Rome|Classical poetry|Fathers of the Church|Kingship|Sulla and the Republic|Roman comedy|Carolingian rule|Papal law'.split('|')]
const cNames=[
'Taxes and livelihood|Ruler and minister|Frontier defense|Court ritual|Sages|Landscape|Reclusion|Divination|Non-arising|Water management|Famine relief|Learning|Mourning dress|Commerce|Political disorder|Inscriptions|Integrity|Loyalty|Tax relief|Benevolent rule|Cultivating the mind|Inquiry into things|Land tenure|Filial duty|Rule by the Way|Appointing the worthy|Grief|Warfare|Ritual|Plant names|Duty|Textual criticism|Learning of the Way|Literature|Penal law|Names and things|Rank and ritual|Moral education|Adapting to change|Power|Spirits|Scholarly debate|Seasons|Annals and judgment|Humaneness|Karma|Chan|Diplomacy|Confucianism and Buddhism|Principle and qi|Buddhist merit|Mind|Remonstrance|Examinations|Historical criticism|Practice|Authenticity|Private desire|Medicine|Knowledge|Mandate of Heaven|Ancestral rites|Sound|Family'.split('|'),
'Teaching|Food preparation|Legal objections|Seasons|Repentance|Honours|Religious deceit|Church unity|Faith|Church authority|Conspiracy|Stipulation|Prodigies|Providence|Victory|Selection|Happiness|Omens|Rhetoric|Liberty|Public worship|Restraint|Roman power|Restitution|Temperance|Possession|Cultivation|Redemption|Siege warfare|Love|Etymology|Legacies|Fortune|Oaths|Senate|Liability|Guilt|Pillage|Trinity|Civil war|Perception|God|Judgement|Kingship|Caesar|Piety|Tides|Children|Prohibitions|Torture|Animals|Immortality|Roman influence|Salvation|Peace|Poetry|Divine punishment|Corruption|Friendship|Clergy|Marriage|Deception|Luxury|Virtue'.split('|')]
const paintset='ffb665 70d5e6 e797aa 91dab3 b9adee f1cd8a 82b4ed 91dddb e38f78 9cb7db cdaa74 76ced9 a4c99c ccb3e4 f5b1aa 7ec2d7 88c8bc e58f84 81acd7 ebbf85'.split(' ').map(c=>'#'+c)
let skyO
async function sky(cluster,j,turn,acl=false){
 let l=langs[j],[pack,labels]=await Promise.all([record(l+(cluster?'sky':'groups')),record(l+'index')]);if(turn!==phase)return
 const data=[],meta=[],dates=[[],[]],names=(cluster?cNames:groupNames)[j],edges=cluster?[]:pack[1],weights=cluster?[]:pack[2]
 const groups=(cluster?pack:pack[0]).map(([info,pts],k)=>{
 let nodes=[],coords=[],stats=[]
 for(let pt of pts){
 let id=data.length;nodes.push(id)
 if(cluster){
 let [x,y,z,d,b,q]=pt,books=Array.isArray(b)?b:[b]
 coords.push(x/400,y/400,z/400);meta.push([d,...books]);dates[0].push(Math.min(...books.map(i=>booksW[j][i][0])))
 data.push([q>=0?labels[q][0]:names[k],0,q])
 }else{
 let [x,y,v,t,kind,d,q]=pt
 coords.push([x,y]);stats.push(Math.round(Math.exp(v/10)-1));dates[0].push(t);meta.push([d]);data.push([q>=0?labels[q][0]:names[k],kind,q])
 }}
 return cluster?[nodes,[],[],info,coords]:[nodes,stats,info,coords]})
 const o=skyO={weights,dates,year:2000,hover:-1,acl,cluster,j,groups,edges,data,meta,names,sel:-1,rot:0,tilt:0,spin:false,zoom:1,tx:0,ty:0,cap:groups.length,kind:'all',rev:0,axes:[],links:[],high:[],hit:[],n:0}
 mount(head(cluster?'Clusters':'Communities',cluster?(j?'Semantic clusters in the Latin corpus. Select a point to explore the group.':'Ideas grouped by meaning. Select a point to explore examples.'):(j?'People, ideas and works linked by recorded relations.':'Explore groups of people, works and ideas linked by claims, reports and arguments.'),langTabs(j,'swapSky')+(cluster?'':`<select id="cap" aria-label="Communities shown"><option value="20">${j?'Top 20':'Top 20'}</option><option value="10">${j?'Top 10':'Top 10'}</option></select>`)+`<button class="play" id="spin" onclick="spin()">${j?'Rotate':'Rotate'}</button>`)+pane(
 `<div class="tagline"><span id="skCount"></span><div class="smallbar">${cluster?`<button class="stlink" onclick="resetFilters()">${j?'Clear filters':'Clear filters'}</button>`:`<select id="rtype" aria-label="Relation type"><option value="all">${j?'All relations':'All relations'}</option><option value="cross">${j?'Between groups':'Across communities'}</option><option value="opposes">${j?'Opposes':'Opposes'}</option><option value="grounds">${j?'Grounds':'Grounds'}</option><option value="holds">${j?'Holds':'holds'}</option><option value="elaborates">${j?'Elaborates':'Elaborates'}</option><option value="reports">${j?'Reports':'reports'}</option><option value="qualifies">${j?'Qualifies':'Qualifies'}</option></select>`}</div></div>`+
 (cluster?skyControls(j):'')+surface(`<div class="chrome"><button onclick="skzoom(1.55)">＋</button><button onclick="skzoom(.65)">−</button><button onclick="skySelect(-1)">${j?'Reset':'Reset'}</button></div>`)+
 `<div class="ledge">${j?(cluster?'The three axes retain 9.4% of variance. Distances are exploratory. Dates match any source.':'Line width reflects recorded ties. Fine lines are sampled. Select a group to explore its members.'):cluster?'Three axes retain about '+(j?'9.4':'11.2')+'% of the variance. Distances are approximate. Dates match any source.':'Line width reflects total connections. Fine lines show a sample. Select a community for details.'}</div><div class="stfoot">${j?'Drag to rotate · Scroll to zoom · Shift-drag to pan · Select a point to read':'Drag to rotate, scroll to zoom or hold Shift and drag to pan.'}</div>`,
 `<div id="excerpt"></div><div id="skTop"></div><input type="search" aria-label="Search groups or entries" id="skQ" placeholder="${j?'Search by name or idea':'Search people, ideas or groups'}"><div id="skList" class="scrollbox"></div>`))
 let idx=new Int32Array(data.length).fill(-1)
 groups.forEach(([nodes,stat,books],k)=>{
  let dc=Array(9).fill(0),n=0,coord=[]
  nodes.forEach((id,i)=>{idx[id]=k;if(!data[id][1]){n++;dc[meta[id]?.[0]??8]++}})
  let color=cluster?pal[dc.indexOf(Math.max(...dc))]:paintset[k],r=(cluster?.068:.122)*Math.pow(nodes.length/(cluster?2250:3900),.36)
  o.axes.push({k,n,r,dc,color,nodes,stat,books,coord,count:nodes.length,rels:[]})
 })
 o.idx=idx
 edges.forEach((v,i)=>{let a=idx[v[0]],b=idx[v[1]];o.axes[a].rels.push(i);if(a!==b)o.axes[b].rels.push(i)})
 if(!cluster){$('cap').onchange=e=>{o.cap=+e.target.value;skySelect(-1);buildSky()};$('rtype').onchange=e=>{o.kind=e.target.value;skyEdges();skyList()}}
 $('skQ').oninput=skyList;if(!cluster)buildSky()
 if(cluster)setupCloud();let last=0,prev=0; o.drift=!reduced
 let cv=canvasLoop((g,w,h,t,res)=>{
 if(o.drift&&!o.spin&&!o.anim&&o.sel<0){o.rot=.18*Math.sin((t-o.born)*.00022);o.tilt=.12*Math.sin((t-o.born)*.00031);o.rev++}if(o.spin)o.rot+=Math.min(55,t-prev)*.000145;prev=t
 if(o.anim){let q=clamp((t-o.anim.t)/840,0,1),a=(1-Math.cos(q*Math.PI))/2
 ;['zoom','tx','ty','rot','tilt'].forEach((k,i)=>o[k]=o.anim.a[i]*(1-a)+o.anim.b[i]*a);if(q===1)o.anim=null;o.rev++}
 if(res||o.spin||o.rev!==last||!o.entered){o.entered=t-o.born>=1500;{if(cluster)pointFrame(g,w,h,t);else skFrame(g,w,h,t);last=o.rev}}},30)
 let down={},dist=0,moved=false
 cv.onpointerdown=e=>{o.drift=false;down[e.pointerId]=[e.offsetX,e.offsetY];cv.setPointerCapture(e.pointerId);moved=false;dist=0;o.anim=null}
 cv.onpointermove=e=>{
 let x=e.offsetX,y=e.offsetY,p=down[e.pointerId]
 if(p){let dx=x-p[0],dy=y-p[1];if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;down[e.pointerId]=[x,y];let touch=Object.values(down)
 if(touch.length===2){let d=Math.hypot(touch[0][0]-touch[1][0],touch[0][1]-touch[1][1]);if(dist)skzoom(d/dist);dist=d}
 else if(e.shiftKey){o.tx+=dx/o.size;o.ty+=dy/o.size}else{o.rot+=dx*.006;o.tilt=clamp(o.tilt+dy*.006,-1.5,1.5)}
 o.rev++;info();return}
 let q=skHit(x,y);if(!cluster&&o.hover!==(q?.k??-1)){o.hover=q?.k??-1;o.rev++}cv.style.cursor=q?'pointer':'grab';info(e,q? q.id!=null?data[q.id][0]:names[q.k]+' '+num(o.axes[q.k].n)+(j?' ideas':' ideas'):'')}
 cv.onpointerleave=()=>{o.hover=-1;o.rev++;info()}
 cv.onpointerup=e=>{delete down[e.pointerId];if(moved)return;let q=skHit(e.offsetX,e.offsetY);if(q?.id!=null){let k=o.idx[q.id];if(o.sel!==k)skySelect(k);inspectIdea(q.id)}else if(q)skySelect(q.k);else if(o.sel>=0)skySelect(-1)}
 cv.onpointercancel=()=>down={}
 cv.onwheel=e=>{e.preventDefault();skzoom(e.deltaY<0?1.35:1/1.35,e.offsetX-cv.clientWidth/2,e.offsetY-cv.clientHeight/2)}
}
function skyVersion(acl){tab(4,langs[skyO.j]+(acl?'/acl':''))}
function swapSky(j){tab(mode,langs[j]+(skyO.acl?'/acl':''))}
function spin(){skyO.drift=false;skyO.spin=!skyO.spin;$('spin').textContent=skyO.j?(skyO.spin?'Pause':'Rotate'):skyO.spin?'Pause rotation':'Rotate'}
function skzoom(f,x=0,y=0){let o=skyO;o.anim=null;let z=clamp(o.zoom*f,.55,17),q=z/o.zoom;o.tx=(o.tx-x/o.size)*q+x/o.size;o.ty=(o.ty-y/o.size)*q+y/o.size;o.zoom=z;o.rev++}
function buildSky(){
 const o=skyO,N=o.cap,A=o.axes.slice(0,N);o.entered=false;o.born=performance.now()
 A.forEach((a,k)=>{
 let theta=k*2.39996,d=Math.sqrt(k/N)*.84,p=o.cluster?o.groups[k][3]:[d*Math.cos(theta),d*Math.sin(theta)]
 a.x=p[0]*1.22;a.y=p[1]*.86;a.z=Math.sin(k*4.6)*.24
 })
 for(let l=0;l<160;l++)for(let a of A)for(let b of A){if(a===b)continue
 let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy),m=(a.r+b.r)*1.13+.056
 if(d<m){let f=(m-d)*.35/(d||1);a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f}}
 let xs=Math.max(...A.map(a=>Math.abs(a.x)+a.r)),ys=Math.max(...A.map(a=>Math.abs(a.y)+a.r))
 for(let a of A){
 a.x=a.x/xs*1.38;a.y=a.y/ys*.89
 let P=a.buf=new Float32Array(a.nodes.length*3),xy=o.groups[a.k][3]
 let rank=a.nodes.map((_,i)=>i).sort((i,j)=>a.stat[j]-a.stat[i])
 let R=Math.max(...xy.map(v=>Math.hypot(v[0],v[1])))||1,depth=Math.log(1+a.stat[rank[0]])||1
 a.rank=rank;rank.forEach(i=>{
 P[3*i]=xy[i][0]*a.r/R;P[3*i+1]=xy[i][1]*a.r/R;P[3*i+2]=(Math.log(1+a.stat[i])/depth-.21)*a.r*1.5})}
 o.n=A.reduce((s,a)=>s+a.n,0);skyEdges();skyList();o.rev++
}
function skyEdges(){
 let o=skyO,map=new Map();o.high=[]
 for(let [i,j,t,r] of o.edges){let a=o.idx[i],b=o.idx[j];if(r>o.year||o.dates[0][i]>o.year||o.dates[0][j]>o.year)continue;if(a>=o.cap||b>=o.cap)continue
 if(o.kind==='cross'?a===b:o.kind!=='all'&&o.kind!==t)continue
 o.high.push([i,j,t,a,b]);}
 o.total=0
 for(let [a,b,t,y,n] of o.weights){
 if(y>o.year||b>=o.cap||(o.kind==='cross'?a===b:o.kind!=='all'&&o.kind!==t))continue
 o.total+=n;if(a===b)continue
 let key=a*100+b;map.set(key,(map.get(key)||0)+n)}
 o.links=Array.from(map,([k,n])=>[Math.floor(k/100),k%100,n]).sort((a,b)=>a[2]-b[2])
 $('skCount').textContent=o.j?o.axes.slice(0,o.cap).filter(a=>a.n).length+' communities '+num(o.n)+' entities '+num(o.total)+' relations':o.axes.slice(0,o.cap).filter(a=>a.n).length+(o.cluster?' clusters':' communities')+' '+num(o.n)+(o.cluster?" ideas":" entities")+(o.cluster?'':' '+num(o.total)+' relations');o.rev++
}
function skySelect(k){
 let o=skyO;o.sel=k;o.hover=-1;o.drift=false;if(o.cluster){cloudSelect(k);return}let a=o.axes[k],z=a?Math.min(13,.81/a.r):1
 if(o.spin)spin()
 o.anim={a:[o.zoom,o.tx,o.ty,o.rot%(Math.PI*2),o.tilt],b:[z,a?-a.x*z:0,a?-a.y*z:0,0,0],t:performance.now()}
 $('skQ').value='';info();skyList();$('rail').scrollTop=0
}
const roles={holds:'holds',reports:'reports',opposes:'Opposes',qualifies:'Qualifies',grounds:'Grounds',elaborates:'Elaborates'}
function skyList(){
 let o=skyO,k=o.sel,a=o.axes[k],q=$('skQ').value.toLowerCase(),data=o.data,link=id=>`inspectIdea(${id})`,match=id=>data[id][2]>=0&&o.dates[0][id]<=o.year&&data[id][0].toLowerCase().includes(q)
 $('excerpt').innerHTML='';let top=$('skTop'),list=$('skList'),out=[];list.innerHTML=''
 if(!a){
 top.innerHTML=`<div class="kicker">${languages[o.j]} · AAAI published study</div><h2>${o.cluster?'Cluster index':'Community index'}</h2><p class="lite">${o.cluster?'K-means groups claims by meaning. Select a cluster to see its number and examples.':o.acl?'Earlier grouping with ties from the published graph.':'Ranked by total entities. Counts show ideas. Names reflect prominent figures and works.'}</p>`
 for(let v of o.axes.slice(0,o.cap)){if(!v.nodes.length||!v.n)continue;let n=v.nodes.find(id=>q&&match(id))
 if(n!=null||o.names[v.k].toLowerCase().includes(q)||v.stat.join(' ').toLowerCase().includes(q))
 out.push(pickrow('skySelect('+v.k+')',`<i style="background:${v.color}"></i>${o.names[v.k]}${n!=null?'<br><small>'+esc(span(data[n][0],20))+'</small>':''}`,num(v.n)))}
 if(q)for(let v of o.axes.slice(0,o.cap))for(let id of v.nodes)if(match(id))out.push(pickrow(link(id),esc(data[id][0]),o.names[v.k]))
 }else{
 let es=o.cluster?[]:o.high.filter(v=>v[3]===k||v[4]===k)
 let selected=o.cluster||o.kind==='all'?null:new Set(es.flatMap(v=>v.slice(0,2)))
 let ids=a.rank.map(i=>a.nodes[i]).filter(id=>match(id)&&(!selected||selected.has(id)));if(!o.cluster)ids.sort((x,y)=>data[x][1]-data[y][1]);if(ids.length)inspectIdea(ids[0],true)
 let c=a.dc.map((n,i)=>[n,i]).sort((a,b)=>b[0]-a[0]).slice(0,3)
 top.innerHTML=`<button class="stlink" onclick="skySelect(-1)">Full view</button><h2>${o.names[k]}</h2>${o.cluster?'<p class="lite">Cluster '+k+' · examples first</p>':''}<div>${num(a.n)} ideas${o.cluster?'':' '+num(es.length)+' sampled links'}</div><p class="lite">${c.map(([n,i])=>domains[i]+' '+(100*n/(a.n||1)).toFixed(1)+'%').join(' ')}</p><details><summary>Main sources</summary>${a.books.map(b=>esc(b[0])+' '+num(b[1])).join('<br>')}</details>${o.cluster?'':`<details><summary>Examples of relations</summary>${es.filter(([i,j])=>data[i][2]>=0&&data[j][2]>=0).slice(0,30).map(([i,j,t])=>pickrow(link(i),esc(data[i][0])+' <b>'+ (roles[t]||'related to')+'</b> '+esc(data[j][0]))).join('')}</details>`}<label for="skQ">${o.cluster?'Examples first':'Most connected first'} · ${num(ids.length)} entries</label>`
 out=ids.map(id=>pickrow(link(id),esc(data[id][0]),(o.j?['Idea','Person','Work']:fmt)[data[id][1]]))}
 if(o.j){
 if(!a)top.innerHTML=`<div class="kicker">Latin Corpus · AAAI</div><h2>${o.cluster?'Semantic clusters':'Communities'}</h2><p class="lite">${o.cluster?'Labels describe the representative ideas.':'Ranked by entity count. Figures show ideas.'}</p>`
 else top.innerHTML=`<button class="stlink" onclick="skySelect(-1)">Full view</button><h2>${o.names[k]}</h2><p>${num(a.n)} ideas · ${o.cluster?'Cluster '+k:'Community '+k}</p><details><summary>Principal sources</summary>${a.books.map(b=>esc(b[0])+' · '+num(b[1])).join('<br>')}</details>`
 }
 pager('skList',out.length?out:[o.year<2000?(o.j?'No records yet':'No records yet'):o.j?'No matches':'No matches'],32)
}
function skHit(x,y){
 if(skyO.cluster)return cloudHit(x,y);let o=skyO,ans=null,best=10
 for(let a of o.hit){if(x>=a.l&&x<=a.r&&Math.abs(y-a.y)<13)return a}
 if(o.sel>=0||o.zoom>2){for(let p of o.dots){let d=Math.hypot(p.x-x,p.y-y);if(d<best){best=d;ans=p}}}
 if(ans)return ans
 return o.axes.slice(0,o.cap).filter(a=>a.n&&Math.hypot(x-a.cx,y-a.cy)<a.rad+11).sort((a,b)=>b.zp-a.zp)[0]
}
function skFrame(g,w,h,t){
 let o=skyO,A=o.axes.slice(0,o.cap),size=o.size=Math.min(w/3.07,h/2.03),s=size*o.zoom
 let x=w/2+size*o.tx,y=h/2+size*o.ty,cos=Math.cos(o.rot),sin=Math.sin(o.rot),ct=Math.cos(o.tilt),st=Math.sin(o.tilt)
 let ease=reduced?1:1-Math.pow(1-clamp((t-o.born)/1300,0,1),3)
 let xy=o.xy??=new Float32Array(o.data.length*2)
 g.clearRect(0,0,w,h);o.hit=[];o.dots=[];let hot=o.sel>=0?o.sel:o.hover
 for(let a of A){
 let z=a.z*cos-a.x*sin;a.zp=a.y*st+z*ct;a.cx=x+(a.x*cos+a.z*sin)*s*ease;a.cy=y+(a.y*ct-z*st)*s*ease;a.rad=a.r*s
 let P=a.buf
 for(let i=0;i<a.nodes.length;i++){
 let id=a.nodes[i]*2,j=i*3;xy[id]=a.cx+(P[j]*cos+P[j+2]*sin)*s;xy[id+1]=a.cy+(P[j+1]*ct-(P[j+2]*cos-P[j]*sin)*st)*s}
 }
 for(let [i,j,n] of o.links){
 let a=A[i],b=A[j],hi=hot<0||i===hot||j===hot
 g.globalAlpha=hi?(hot>=0?.73:.34):.015;g.strokeStyle=a.color;g.beginPath();g.lineWidth=.35+Math.log(n+1)*.39
 g.moveTo(a.cx,a.cy);g.quadraticCurveTo((a.cx+b.cx)/2-(b.cy-a.cy)*.13,(a.cy+b.cy)/2+(b.cx-a.cx)*.13,b.cx,b.cy);g.stroke()}
 if(!o.cluster){
 let step=Math.max(1,Math.ceil(o.high.length/(o.spin?700:o.sel>=0?6200:1200)))
 for(let r=0;r<o.cap;r++){
 g.globalAlpha=o.sel<0?.09:.14;g.lineWidth=o.sel<0?.46:.65;g.strokeStyle=A[r].color;g.beginPath()
 for(let q=0;q<o.high.length;q+=step){let [i,j,,a,b]=o.high[q];if(a!==r||o.sel>=0&&a!==o.sel&&b!==o.sel)continue
 if(q%(step*50)===0){g.stroke();g.beginPath()}g.moveTo(xy[2*i],xy[2*i+1]);g.lineTo(xy[2*j],xy[2*j+1])}
 g.stroke()}}
 for(let a of [...A].sort((a,b)=>a.zp-b.zp)){
 if(!a.n)continue;let hi=hot<0||a.k===hot,r=a.rad*1.25;if(a.cx<-r||a.cy<-r||a.cx>w+r||a.cy>h+r)continue
 g.globalAlpha=hi?1:.12;glow(g,a.cx,a.cy,a.rad*1.5,a.color,.17);g.globalAlpha=hi?clamp(.52+a.zp*.32,.22,.82):.065;g.fillStyle=a.color
 let k=Math.min(3.3,.55+o.zoom*.36),sample=o.zoom<=1.4?2:1
 for(let i=0;i<a.nodes.length;i+=sample){
 let id=a.nodes[i];if(o.dates[0][id]>o.year)continue;let u=xy[2*id],v=xy[2*id+1];if(u<0||v<0||u>w||v>h)continue
 g.fillRect(u|0,v|0,Math.ceil(k),Math.ceil(k))
 if(hi&&(o.sel===a.k||o.zoom>2))o.dots.push({id,x:u,y:v})}
 if(!o.cluster){for(let i of a.rank.slice(0,8)){let id=a.nodes[i];if(o.dates[0][id]>o.year)continue;orb(g,xy[2*id],xy[2*id+1],clamp(Math.log(a.stat[i]+1)*.7,1.5,6),a.color)}}}
 g.globalAlpha=1
 function label(n,u,v,k,id){
 let f=w<590?11:14,len=0;for(let c of n)len+=c.charCodeAt(0)>255?f:f*.54
 u=clamp(u,len/2+5,w-len/2-5)
 if(v<10||v>h-11||o.hit.some(q=>Math.abs(v-q.y)<24&&u+len/2+6>q.l&&u-len/2-6<q.r))return
 writeGlow(g,n,u,v,ink,f,'center');o.hit.push({l:u-len/2-5,r:u+len/2+5,y:v,k,id})}
 if(o.sel>=0){let a=A[o.sel]
 for(let i of a.rank.slice(0,45)){let id=a.nodes[i];if(o.dates[0][id]>o.year||o.data[id][2]<0)continue;let u=xy[id*2],v=xy[id*2+1];if(u>0&&u<w)label(span(o.data[id][0],o.j?23:12),u,v-11,a.k,id)}}
 else for(let a of [...A].sort((a,b)=>b.n-a.n))if(a.n&&a.cx>0&&a.cx<w){g.globalAlpha=hot===-1||hot===a.k?1:.36;label(o.names[a.k],a.cx,a.cy-a.rad-14,a.k)}g.globalAlpha=1
}


function skyControls(j){
 let f=(n,a,id)=>`<select aria-label="${n}" id="${id}"><option value="-1">${j?'All ':'All'}${n}</option>${a.map(([i,s])=>`<option value="${i}">${esc(s)}</option>`).join('')}</select>`
 let years=Array.from({length:15},(_,i)=>i*200-800)
 return `<div class="fline filters">${f(j?'Clusters':'Cluster',cNames[j].map((s,i)=>[i,i+' · '+s]),'cluSel')}${f(j?'Domains':'Subject',(j?enDomain:domains).map((s,i)=>[i,s]),'dmSel')}${f(j?'Works':'Work',booksW[j].map((v,i)=>[i,v[1]]).sort((a,b)=>a[1].localeCompare(b[1],'zh')),'bkSel')}<div>${['y0','y1'].map((id,k)=>`<select id="${id}" aria-label="${k?'End year (exclusive)':'Start year'}">${years.map(y=>`<option value="${y}" ${k&&y===2000?'selected':''}>${j?(y<0?-y+' BCE':y||'CE'):yr(y)}</option>`).join('')}</select>`).join(j?' – ':' to ')}</div></div>`
}
function setupCloud(){
 const o=skyO;o.born=performance.now()
 for(let a of o.axes){
 a.all=a.nodes;a.rgb=paintset[a.k%20].slice(1).match(/../g).map(v=>parseInt(v,16));a.coords=new Float32Array(o.groups[a.k][4])
 }
 for(let key of ['dmSel','bkSel','y0','y1'])$(key).onchange=cloudFilter
 $('cluSel').onchange=()=>skySelect(+$('cluSel').value)
 cloudFilter()
}
function resetFilters(){for(let id of ['cluSel','dmSel','bkSel','y0'])$(id).selectedIndex=0;$('y1').value=2000;$('skQ').value='';skyO.sel=-1;cloudFilter();skySelect(-1)}
function cloudFilter(){
 let o=skyO,d=+$('dmSel').value,b=+$('bkSel').value,y0=+$('y0').value,y1=+$('y1').value
 if(y1<=y0){y1=Math.min(2000,y0+200);y0=y1-200;$('y1').value=y1;$('y0').value=y0}
 let keep=booksW[o.j].map(([y],i)=>y>=y0&&y<y1&&(b<0||b===i))
 for(let a of o.axes){
 a.nodes=[];a.which=[];a.dc=Array(9).fill(0);let bc=new Map()
 a.all.forEach((id,i)=>{let m=o.meta[id];if(d>=0&&m[0]!==d)return
 let flag=false;for(let j=1;j<m.length;j++)if(keep[m[j]]&&booksW[o.j][m[j]][0]<=o.year){flag=true;bc.set(m[j],(bc.get(m[j])||0)+1)}
 if(!flag)return;a.which.push(i);a.nodes.push(id);a.dc[m[0]]++})
 a.books=[...bc].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([i,n])=>[booksW[o.j][i][1],n])
 a.n=a.nodes.length;a.rank=a.nodes.map((_,i)=>i);a.color=paintset[a.k%20]
 }
 o.rev++;cloudCount();skyList()
}
function cloudCount(){
 let o=skyO,A=o.axes.filter(a=>a.n&&(o.sel===-1||a.k===o.sel))
 o.n=A.reduce((n,a)=>n+a.n,0)
 $('skCount').textContent=A.length+(o.j?(A.length===1?' cluster ':' clusters '):' clusters ')+num(o.n)+(o.j?' ideas':' ideas')
}
function cloudSelect(k){
 let o=skyO;$('cluSel').value=k;let [x,y]=k>=0?o.groups[k][3]:[0,0],z=k>=0?1.57:1
 if(o.spin)spin()
 o.anim={a:[o.zoom,o.tx,o.ty,o.rot%(Math.PI*2),o.tilt],b:[z,-x*z,-y*z,0,0],t:performance.now()}
 $('skQ').value='';info();cloudCount();skyList();$('rail').scrollTop=0
}
function cloudHit(x,y){let o=skyO
 let h=o.hit.find(q=>x>=q.l&&x<=q.r&&Math.abs(y-q.y)<12);if(h)return h
 let best=60,id=-1,P=o.coords
 if(!P)return null
 for(let i=0;i<o.count;i++){let u=P[i*3]-x,v=P[i*3+1]-y,d=u*u+v*v;if(d<best){best=d;id=P[i*3+2]}}
 if(id<0)return null;return {id}}
function pointFrame(g,w,h,t){
 let o=skyO,size=o.size=Math.min(w/1.08,h/.86),s=size*o.zoom,x=w/2+o.tx*size,y=h/2+o.ty*size
 let cs=Math.cos(o.rot),sn=Math.sin(o.rot),ct=Math.cos(o.tilt),st=Math.sin(o.tilt)
 let P=o.coords??=new Float32Array(o.data.length*3),i=0;o.hit=[]
 let width=g.canvas.width,height=g.canvas.height,d=width/w
 if(o.img?.width!==width||o.img.height!==height)o.img=g.createImageData(width,height)
 let pix=o.img.data;new Uint32Array(pix.buffer).fill(0)
 let entry=reduced?1:clamp((t-o.born)/1300,0,1),f=1-(1-entry)**4
 let groups=o.axes.filter(a=>a.n&&(o.sel===-1||a.k===o.sel)).sort((a,b)=>b.n-a.n)
 for(let a of groups){
 let p=a.coords,[r,b,c]=a.rgb,rad=clamp(Math.round((o.n<4200?1.9:1.08)*d*Math.sqrt(o.zoom)),1,5)
 let [c1,c2,c3]=o.groups[a.k][3]
 a.cx=x+s*(c1*cs+c3*sn);a.cy=y+s*(c2*ct-(c3*cs-c1*sn)*st)
 for(let m=0;m<a.which.length;m++){
 let k=a.which[m]*3,X=p[k],Y=p[k+1],Z=p[k+2],rot=Z*cs-X*sn,depth=rot*ct+Y*st
 let u=x+s*(X*cs+Z*sn)*f,v=y+s*(Y*ct-rot*st)*f
 if(u<2||v<2||u>w-4||v>h-4)continue
 P[i++]=u;P[i++]=v;P[i++]=a.nodes[m]
 let alpha=clamp(148+depth*270+(o.n<20000?68:0),60,245)
 for(let a1=0;a1<rad;a1++)for(let b1=0;b1<rad;b1++){let q=4*((Math.floor(v*d)+a1)*width+Math.floor(u*d)+b1);pix[q]=r;pix[q+1]=b;pix[q+2]=c;pix[q+3]=pix[q+3]*.58+alpha}
 }}
 o.count=i/3;g.putImageData(o.img,0,0)
 if(!o.n)txt(g,o.j?'No ideas recorded yet':o.year<2000?'No records yet':'No ideas match these filters.',w/2,h/2,ink,17,'center')
 function label(n,u,v,k,id){let l=Math.max(44,n.length*(8))
 if(u<l/2+5||v<15||u>w-l/2-5||v>h-16||o.hit.some(q=>Math.abs(q.y-v)<27&&u+l/2>q.l-8&&u-l/2<q.r+8))return
 writeGlow(g,n,u,v,ink,16,'center')
 o.hit.push({l:u-l/2,r:u+l/2,y:v,k,id})}
 if(o.sel<0){for(let a of groups){if(o.hit.length>Math.min(26,w/35))break;label(o.names[a.k],a.cx,a.cy,a.k)}}
 else for(let k=0;k<Math.min(o.count,18);k++){let id=P[k*3+2];if(o.data[id][2]<0)continue;orb(g,P[k*3],P[k*3+1],3.2,ink);label(span(o.data[id][0],o.j?25:13),P[k*3],P[k*3+1]-14,o.sel,id)}
}


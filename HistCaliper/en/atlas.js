'use strict'
const $=id=>document.getElementById(id),num=n=>n.toLocaleString('en-US'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),el=(s)=>document.querySelectorAll(s),fmt=['Idea','Person','Work'],verb=['','holds','reports','grounds','qualifies','opposes','elaborates','related to'],rev=['','Proponent','Reporter','Grounds','Qualifications','Objections','Elaborations','related to'];
const colors=['#ffb573','#78d5b3','#9daef5','#f399b4','#88d9ff','#77b4eb','#f9d882'],classes={zh:['黄氏日抄 · 说苑','法苑珠林 · 禅籍','宋元学案 · 二程集','阳明全书 · 陆九渊集','盛世危言 · 日知录','朱子语类 · 晦庵集','五经正义 · 淮南子'],la:['City of God · Ethics','Histories of Jerusalem','Digest · Code','Bible · Confessions','Institutio Oratoria · Etymologies','Metamorphoses · Aeneid','Roman History · Natural History']};
for(let i=0;i<8;i++)$('seal').innerHTML+='<path d="M2 '+(4+i*3)+'Q14 '+(2+i*2.2)+' 21 31Q28 '+(2+i*2.2)+' 40 '+(4+i*3)+'"/>'
let lang='zh',B=[],E=[],D=[],bookids,cloud=[],group=-1,focus=-1,hover=-1,lim=1,mode=0,serial=0,W,H,pixel=1,scale=1,ox=0,oy=0,labels=[],tween,points=[],anim=0,guiding=false,cycle=0,turn,openSerial=0,back=[],activePair,cache={},dataPromise,drag=null
let c=$('map').getContext('2d'),fx=$('spark').getContext('2d'),stage=$('stage'),drawer=$('drawer')
const small=()=>innerWidth<=760,match=i=>group<0||B[i][3]===group,book=s=>B.findIndex(b=>b[0]===s),title=i=>esc(B[i][0]),pt=i=>[B[i].x*scale+ox,B[i].y*scale+oy],color=i=>colors[B[i][3]],size=i=>Math.min(17,(2.3+Math.pow(B[i][2],.39)*.231)*Math.pow(scale,.35))*(small()?.77:1)
const span=(s,n)=>s.length>n?s.slice(0,n)+'…':s,btn=(action,html,extra='',cls='')=>'<button class="row '+cls+'" onclick="'+action+'"><span>'+html+'</span>'+(extra?'<small>'+extra+'</small>':'')+'</button>',pick=(i,txt)=>btn('entity('+i+')',esc(D[i][0]),txt||fmt[D[i][1]]),bbtn=i=>btn('goBook('+i+')',title(i),esc(span(B[i][1],16)))
async function fetchData(key){
 const a=await fetch('../views/'+key+'.gzv')
 if(!a.ok)throw Error('view '+key)
 const buf=new Uint8Array(await a.arrayBuffer())
 if(buf[0]!==31||buf[1]!==139)return JSON.parse(new TextDecoder().decode(buf))
 return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
}
function msg(s){$('status').textContent=s;$('status').hidden=!s}
function error(){msg('Loading failed. Click to retry.');$('status').style.pointerEvents='auto';$('status').onclick=()=>location.reload()}
async function language(l,then){activePair=null;
 let n=++serial;lang=l;stop();closeP();group=focus=hover=-1;scale=1;ox=oy=0;lim=$('level').value=1;lim=1;cloud=[];B=[];D=[];E=[];points=[];labels=[];cache={};$('q').value='';$('results').hidden=true
 el('#langs button').forEach((v,i)=>v.classList.toggle('on',i===+(l==='la')));msg('Loading the atlas…')
 try{
 dataPromise=record(l+'index');let r=await record(l+'books');if(n!==serial)return;[B,E]=r;
 $('stats').textContent=B.length+' works '+(l==='zh'?'141,994':'143,227')+' ideas'
 $('colors').innerHTML=classes[l].map((s,i)=>'<button onclick="filter('+i+')"><span class="sw" style="background:'+colors[i]+'"></span>'+s+'<small>'+B.filter(b=>b[3]===i).length+'</small></button>').join('')
 $('level').max=l==='zh'?60:22;resize();msg('')
 let e=await dataPromise;if(n!==serial)return;D=e;bookids=B.map(()=>[]);let seed=34561;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let data=Array.from({length:7},()=>[])
 D.forEach(([name,t,g],i)=>{g.forEach(b=>bookids[b].push(i));if(t!==0)return
 let b=g[0],x=B[b][4],y=B[b][5]
 if(g.length>1){let a=rnd()*.52+.1;x=x*(1-a)+a*g.reduce((z,k)=>z+B[k][4],0)/g.length;y=y*(1-a)+a*g.reduce((z,k)=>z+B[k][5],0)/g.length}
 let a=rnd()*Math.PI*2,r=Math.pow(rnd(),.86)*(.012+Math.pow(B[b][2],.365)*(l==='zh'?.0036:.0028))*(.45+.95*rnd())
 a=Math.round(a*3.6)/3.6+2.6*r+.135*(rnd()-.5)+b
 data[B[b][3]].push([i,b,x+Math.cos(a)*r,y+Math.sin(a)*r*1.28])
 })
 // The background dust follows the original book counts and spatial distribution.
 const shown=new Map()
 for(let layer of data)for(let [id,b] of layer){let a=shown.get(b)||[];a.push(id);shown.set(b,a)}
 for(let [b,ids] of shown){let t=B[b],layer=data[t[3]]
 for(let i=ids.length;i<t[2];i++){let a=rnd()*Math.PI*2,r=Math.pow(rnd(),.86)*(.012+Math.pow(t[2],.365)*(l==='zh'?.0036:.0028))*(.45+.95*rnd())
 a=Math.round(a*3.6)/3.6+2.6*r+.135*(rnd()-.5)+b
 layer.push([null,b,t[4]+Math.cos(a)*r,t[5]+Math.sin(a)*r*1.28])}}
 cloud=data;draw();if(then)then();else if(mode===1)tab(1);if(!$('results').hidden)search()
 }catch(e){error()}
}
function resize(){
 if(mode!==0||!B.length)return
 W=stage.clientWidth;H=stage.clientHeight;pixel=Math.min(2,window.devicePixelRatio||1)
 for(let ctx of [c,fx]){ctx.canvas.width=W*pixel;ctx.canvas.height=H*pixel;ctx.setTransform(pixel,0,0,pixel,0,0)}
 let l=small()?W*.093:Math.max(300,W*.239),w=W-l-(small()?W*.093:W*.068),t=small()?100:Math.max(50,H*.09),h=H-t-(small()?113:H*.17)
 if(small()&&h>w*1.45){t+=(h-w*1.45)/2;h=w*1.45}
 if(h<100)h=100;B.forEach(b=>{b.x=l+b[4]*w;b.y=t+b[5]*h});Object.assign(stage,{x0:l,y0:t,w,h});draw()
}
function arc(e){let [a,b]=e,[x,y]=pt(a),[u,v]=pt(b),k=((a*281+b*137)%101/100-.5)*.43
 return [x,y,(x+u)/2-(v-y)*k,(y+v)/2+(u-x)*k,u,v]}
function edge(ctx,e,hi=false){let [a,b,k]=e,[x,y,m,n,u,v]=arc(e);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(m,n,u,v);ctx.strokeStyle=hi?color(a===hover||a===focus?b:a):color(a);ctx.lineWidth=hi?1.1+Math.log(k)*.49:.42+Math.log(k)*.28;ctx.stroke()}
function draw(){
 if(mode||!B.length)return
 let {x0,y0,w,h}=stage;c.clearRect(0,0,W,H);labels=[];points=[];let count=0
 for(let e of E){let [a,b,k]=e;if(k<lim||!match(a)&&!match(b))continue
 count++;if(focus>=0&&a!==focus&&b!==focus)continue
 c.globalAlpha=focus>=0?.77:Math.min(.44,.047+.039*Math.log(k));edge(c,e,focus>=0)
 if(points.length<810)points.push([arc(e),color(a),(a+b*113)*.045,.000045+(a%17)*.000005,k])
 }
 $('ec').textContent=num(count)+' pairs of works';$('v').textContent=lim+' links'
 let r=Math.min(3,.96*scale**.42)*(small()?.75:1)
 for(let [k,arr] of cloud.entries()){
 c.fillStyle=colors[k];c.globalAlpha=group<0||group===k?.55:.055
 for(let [i,b,x,y] of arr){if(focus>=0&&(i==null?b!==focus:!D[i][2].includes(focus)))continue
 let u=(x0+w*x)*scale+ox,v=(y0+h*y)*scale+oy;if(u<0||v<0||u>W||v>H)continue;c.fillRect(u,v,r,r)}
 }
 c.globalAlpha=1;let used=[],max=(small()?11:Math.min(36,Math.round(W*H/31000)))*Math.sqrt(scale),s=0
 let bib=B.map((b,i)=>i).sort((a,b)=>B[b][2]-B[a][2]);let fav=lang==='zh'?['孟子','论语','庄子','周易','朱子语类','法苑珠林','五灯会元','宋元学案','阳明全书','史通','四书集注','老子','荀子','韩非子','墨子','日知录','黄帝内经']:['De civitate Dei','Digesta','Confessiones','Metamorphoses','Aeneid','Ab Urbe Condita','De Officiis','Ethica','Novum Organum']
 let list=[...new Set([focus,...fav.map(book),...bib])].filter(a=>a>=0)
 let linked=new Set([focus]);if(focus>=0)for(let [a,b,k] of E)if(k>=lim&&(a===focus||b===focus))linked.add(a===focus?b:a)
 for(let i of bib.slice().reverse()){
 let [x,y]=pt(i),a=size(i);if(x<-30||x>W+30||y<-30||y>H+30)continue
 c.globalAlpha=(focus>=0?!linked.has(i):!match(i))?.18:1
 c.beginPath();c.arc(x,y,a,0,7);c.fillStyle=color(i);c.fill();c.lineWidth=1.4;c.strokeStyle='#101e2d';c.stroke()
 if(i===focus){c.beginPath();c.arc(x,y,a+5,0,7);c.strokeStyle=color(i);c.lineWidth=2;c.stroke()}
 }
 c.globalAlpha=1
 for(let i of list){
 if((focus>=0?!linked.has(i):!match(i))||s>=max)continue
 let [x,y]=pt(i),a=size(i);if(x<0||x>W||y<0||y>H)continue
 let big=s<(small()?4:9),f=(small()?13:15)+(big?(small()?1:3):0)
 c.font=(big?'bold ':'')+f+'px "Times New Roman",SimSun,"Noto Serif CJK SC",serif'
 let str=span(B[i][0],lang==='zh'?15:small()?13:23),w=c.measureText(str).width
 let u=x+a+5,v=y;if(u+w>W-38||x>W*.84)u=x-a-w-5
 if(u<(small()?3:W*.03+232)||v<(small()?74:16)||v>H-71||used.some(([p,q,k])=>v>q-f-9&&v<q+f+9&&u+w+11>p&&u<p+k+11))continue
 used.push([u,v,w]);labels.push([i,u,v,w]);s++
 c.lineJoin='round';c.textBaseline='middle';c.lineWidth=4.6;c.strokeStyle='#091622fc';c.strokeText(str,u,v);c.fillStyle=i===focus?color(i):'#eef3f5';c.fillText(str,u,v)
 }
}
function paint(t){
 requestAnimationFrame(paint);if(mode||!B.length||document.hidden)return
 if(tween){let p=Math.min(1,(t-tween.t)/740),v=(1-Math.cos(Math.PI*p))*.5;[scale,ox,oy]=tween.a.map((x,i)=>x+(tween.b[i]-x)*v);draw();if(p>=1)tween=null}
 if(t-anim<36)return;anim=t;fx.clearRect(0,0,W,H)
 if(hover>=0){for(let e of E)if(e[2]>=lim&&(e[0]===hover||e[1]===hover)){fx.globalAlpha=.52;edge(fx,e,true)}}
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches||guiding)
 for(let [[x,y,m,n,u,v],col,p,s,k] of points){
 let a=(t*s+p)%1,b=1-a;fx.globalAlpha=.78*Math.sin(a*Math.PI);fx.fillStyle=col;fx.beginPath();fx.arc(x*b*b+2*m*a*b+u*a*a,y*b*b+2*n*a*b+v*a*a,Math.min(2.7,.9+.3*Math.log(k)),0,7);fx.fill()}
 fx.globalAlpha=1
}
function move(z,x,y){tween={a:[scale,ox,oy],b:[z,x,y],t:performance.now()}}
function zoom(d,x=W*.59,y=H*.48){let z=Math.min(48,Math.max(.6,scale*d));move(z,x-(x-ox)*z/scale,y-(y-oy)*z/scale)}
function locate(i,z=2.1){move(z,W*(small()?.5:drawer.hidden?.6:.47)-B[i].x*z,H*.45-B[i].y*z)}
function home(){closeP();stop();filter(-1);$('level').value=lim=1;move(1,0,0);draw()}
function filter(i){stop();closeP();group=group===i?-1:i;el('#colors button').forEach((b,i)=>b.style.opacity=matchGroup(i)?1:.36);draw()}
function matchGroup(i){return group===-1||group===i}
function hit(x,y){
 for(let [i,u,v,w] of labels)if(x>u-4&&x<u+w+4&&Math.abs(v-y)<12)return i
 let d=Infinity,a=-1;B.forEach((b,i)=>{let [u,v]=pt(i),l=Math.hypot(x-u,y-v);if(l<size(i)+6&&l<d){d=l;a=i}})
 return a
}
function dot(x,y){if(scale<2.5)return -1;let a=-1,d=8;let {x0,y0,w,h}=stage
 for(let arr of cloud)for(let [i,b,u,v] of arr){if(i==null)continue;if(focus>=0&&!D[i][2].includes(focus)||!match(b))continue;let dx=(x0+w*u)*scale+ox-x;if(Math.abs(dx)>d)continue;let l=Math.hypot(dx,(y0+h*v)*scale+oy-y);if(l<d){d=l;a=i}}return a}
function hide(){hover=-1;$('tip').hidden=true}
stage.onwheel=e=>{e.preventDefault();stop();let z=Math.min(48,Math.max(.6,scale*(e.deltaY<0?1.35:1/1.35)));tween=null;ox=e.offsetX-(e.offsetX-ox)*z/scale;oy=e.offsetY-(e.offsetY-oy)*z/scale;scale=z;hide();draw()}
stage.onpointerdown=e=>{stop();hide();tween=null;stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,ox,oy]}
stage.onpointermove=e=>{let x=e.clientX-stage.getBoundingClientRect().left,y=e.clientY-stage.getBoundingClientRect().top
 if(drag){ox=drag[2]+e.clientX-drag[0];oy=drag[3]+e.clientY-drag[1];draw();return}
 hover=hit(x,y);let i=hover>=0?-1:dot(x,y),t=$('tip');if(hover<0&&i<0){hide();return}
 t.hidden=false;t.innerHTML=i>=0?esc(D[i][0]):title(hover)+' '+esc(B[hover][1])+'<br>'+num(B[hover][2])+' ideas';t.style.left=Math.max(4,Math.min(W-t.offsetWidth-12,x+16))+'px';t.style.top=(y>H*.67?y-t.offsetHeight-16:y+16)+'px'}
stage.onpointerleave=hide;stage.onpointercancel=()=>drag=null
function pickEdge(x,y){
 if(!D.length)return
 let best=2.8,res
 for(let e of E){
 let [a,b,k]=e;if(k<lim||!match(a)&&!match(b)||focus>=0&&a!==focus&&b!==focus)continue
 let [u,v,m,n,p,q]=arc(e),dx=p-u,dy=q-v,f=dx*dx+dy*dy;if(f===0)continue
 let t=((x-u)*dx+(y-v)*dy)/f
 if(t<=0||t>=1)continue
 let z=1-t,d=Math.hypot(u*z*z+2*m*t*z+p*t*t-x,v*z*z+2*n*t*z+q*t*t-y)
 if(d<best){best=d;res=[a,b]}
 }
 if(res)compare(...res)
}
stage.onpointerup=e=>{if(!drag)return;let tap=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5;drag=null;if(!tap)return;let x=e.clientX-stage.getBoundingClientRect().left,y=e.clientY-stage.getBoundingClientRect().top,a=hit(x,y);if(a>=0)goBook(a);else{let b=dot(x,y);if(b>=0)entity(b);else if(!drawer.hidden)closeP();else pickEdge(x,y)}}
$('level').oninput=()=>{lim=+$('level').value;draw()}
function stop(){clearInterval(turn);guiding=false;$('guide').innerHTML='<svg viewBox="0 0 20 20"><path d="M4 2L18 10L4 18Z"/></svg>Take a tour';$('guidewords').textContent='';$('bar').style.visibility=''}
function closeP(){drawer.hidden=true;back=[];openSerial++;focus=-1;hide();draw()}
function panel(fn,args,content,remember=true){
 if(remember)back.push([fn,args]);drawer.hidden=false;drawer.scrollTop=0;drawer.innerHTML='<button class="x" aria-label="Close" onclick="closeP()">×</button>'+(back.length>1?'<button class="action" onclick="prior()">Back</button>':'<div class="minor">HistCaliper / '+(lang==='zh'?'Chinese texts':'Latin texts')+'</div>')+content
 $('results').hidden=true;hide()
}
function prior(){back.pop();let [f,a]=back.pop();f(...a)}
function pager(id,values,step=25){let box=$(id),i=0;if(!box)return;function more(){box.querySelector('.more')?.remove();box.insertAdjacentHTML('beforeend',values.slice(i,i+step).join(''));i+=step;if(i<values.length){let b=document.createElement('button');b.className='action more';b.textContent=id==='skList'&&skyO?.j?'More ('+(values.length-i)+')':'Show more ( '+(values.length-i)+'  left)';b.onclick=more;box.append(b)}}more()}
async function goBook(i,ty=-1,query=''){
 stop();let g=++openSerial;if(!D.length){await dataPromise;await new Promise(r=>setTimeout(r,20));if(g!==openSerial||!B.length||!D.length)return}
 if(mode!==0)tab(0);focus=i;group=-1;el('#colors button').forEach(b=>b.style.opacity=1)
 let others=E.filter(([a,b])=>a===i||b===i),kinds=[-1,0,1,2],set=ty<0?others.map(([a,b,k])=>[a===i?b:a,k]):bookids[i].filter(j=>D[j][1]===ty)
 panel(goBook,[i,ty,query],'<h2>'+title(i)+'</h2><div>'+esc(B[i][1]||'Unknown author')+' · '+num(B[i][2])+' ideas</div><p class="note">Select a related work to see which ideas the two share.</p><div class="casesnav" style="font-size:16px;gap:18px;margin:19px 0 8px">'+kinds.map(t=>'<button class="'+(ty===t?'on':'')+'" onclick="back.pop();goBook('+i+','+t+')">'+(t<0?'Related works':fmt[t])+'</button>').join('')+'</div><input id="local" placeholder="Search '+set.length+' entries" style="width:100%;border:1px solid #c9cfda;padding:8px;margin:8px 0"><div id="records"></div>')
 $('local').oninput=()=>{let s=$('local').value.toLowerCase();$('records').innerHTML='';let a=set.filter(t=>(ty<0?B[t[0]][0]:D[t][0]).toLowerCase().includes(s)).map(t=>ty<0?btn('compare('+i+','+t[0]+')',title(t[0]),t[1]+' shared ideas'):pick(t,D[t][2].length+' works'));pager('records',a.length?a:['No matches'])};$('local').oninput();locate(i,1.4);draw()
}
async function detail(i,id,g){
 if(g!==openSerial||!$(id))return
 const books=D[i][2]
 $(id).innerHTML='<h3>Sources · '+books.length+'</h3><div id="books"></div><div id="meet"></div>'
 pager('books',books.map(bbtn),6)
 let r=tracks?.[+(lang==='la')]?.find(x=>x.v.some(y=>y.entity===i))
 if(r)$('meet').innerHTML='<h3>In the same lineage</h3>'+r.vis.map(v=>'<p>'+yr(v[0])+' '+esc(v[1])+'<br>'+esc(v[7][0].idea)+'</p>').join('')
}
function entity(i){
 let g=++openSerial;stop();let [n,t,b]=D[i]
 panel(entity,[i],'<h2>'+esc(n)+'</h2><div class="minor">'+fmt[t]+' · in '+b.length+' works</div><div id="desc">Loading sources…</div>')
 if(mode===0){focus=-1;draw();if(t===0){let p=cloud[B[b[0]][3]].find(t=>t[0]===i);if(p){let z=4;move(z,W*.44-(stage.x0+stage.w*p[2])*z,H*.45-(stage.y0+stage.h*p[3])*z)}}}
 detail(i,'desc',g);trailButton(i)
}

function search(){
 let s=$('q').value.trim().toLowerCase(),u=$('results');u.hidden=false;u.innerHTML='';if(!D.length){u.textContent='Building the search index…';return}
 let bb=B.map((x,i)=>i).filter(i=>B[i].slice(0,2).join(' ').toLowerCase().includes(s))
 if(!s){u.innerHTML='<div class="minor">Selected entries</div>'+D.map((_,i)=>i).filter(i=>D[i][1]===0).slice(0,4).map(i=>pick(i)).join('')+'<h3>All works</h3>';pager('results',bb.map(bbtn),30);return}
 let items=[];D.forEach(([x,t,b],i)=>{let v=x.toLowerCase();if(v.includes(s))items.push([i,(v===s?1e6:0)+b.length])});items.sort((a,b)=>b[1]-a[1])
 let books=bb.map(bbtn),res=items.map(([i])=>pick(i,fmt[D[i][1]]+' · '+D[i][2].length+' works'))
 u.innerHTML='<div class="minor">'+bb.length+' works '+num(items.length)+' entries</div>';pager('results',books.slice(0,4).concat(res.slice(0,10),books.slice(4),res.slice(10)),24)
}
$('q').onfocus=search;$('q').oninput=search
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#field,#results'))$('results').hidden=true})
document.onkeydown=e=>{if(e.key==='Escape'){if(!$('results').hidden){$('q').blur();$('results').hidden=true}else if(!drawer.hidden)closeP();else if(guiding)freeze()}
 if(e.key==='/'&&mode===0&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('q').focus()}
 if(e.key==='Enter'&&document.activeElement===$('q'))$('results').querySelector('button')?.click()}
function options(list,i){return list.map(j=>'<option value="'+j+'"'+(i===j?' selected':'')+'>'+title(j)+' · '+esc(B[j][1])+'</option>').join('')}
function compare(a,b){activePair=[a,b];tab(1)}
function pair(a,b){
 let near=E.filter(([i,j])=>i===a||j===a).map(([i,j])=>a===i?j:i);if(!near.includes(b))b=near[0]
 activePair=[a,b];let common=bookids[a].filter(i=>D[i][1]===0&&D[i][2].includes(b)).sort((i,j)=>D[j][2].length-D[i][2].length)
 window.sharedIdeas=common; $('pair').innerHTML='<div class="pairhdr"><h2>Selected ideas shared by these works '+common.length+' ideas</h2><div id="plangs"></div></div><p class="note">Choose a work on the left. The second list ranks works by shared ideas. Select an idea to see its sources.</p><div class="compare"><div class="flow"><div class="bands"><select aria-label="First work" onchange="pair(+this.value)">'+options(B.map((b,i)=>i).filter(i=>E.some(([a,b])=>a===i||b===i)),a)+'</select><select aria-label="Second work" onchange="pair('+a+',+this.value)">'+options(near,b)+'</select></div><div id="ribbon"><svg id="paths" viewBox="0 0 1000 '+common.length*44+'" preserveAspectRatio="none" style="height:'+common.length*44+'px"></svg><div class="rlist">'+common.map((i,j)=>btn('readPair('+i+','+j+')',esc(D[i][0]))).join('')+'</div></div></div><div id="reading"></div></div>'
 $('plangs').innerHTML=['zh','la'].map((l,i)=>'<button class="'+(lang===l?'on':'')+'" onclick="switchPair(\''+l+'\')">'+(i?'Latin texts':'Chinese texts')+'</button>').join(' / ')
 $('paths').innerHTML=common.map((i,j)=>{let t=j*44+22,y=10+(j+.5)*Math.min(13,300/common.length);return '<g><path fill="none" stroke="'+color(a)+'" d="M0 '+y+' C130 '+y+' 93 '+t+' 248 '+t+'"/><path fill="none" stroke="'+color(b)+'" d="M1000 '+y+' C870 '+y+' 907 '+t+' 752 '+t+'"/></g>'}).join('')
 readPair(common[0],0)
}
function readPair(i,j){closeP();el('.rlist button').forEach((b,k)=>b.classList.toggle('on',j===k));el('#paths g').forEach((v,k)=>{v.setAttribute('opacity',j===k?1:.33);v.setAttribute('stroke-width',j===k?6:2)})
 $('reading').innerHTML='<div class="minor">Idea and sources</div><h2>'+esc(D[i][0])+'</h2><div id="pdesc"></div>';detail(i,'pdesc',++openSerial)}
function switchPair(l){if(lang===l)return;activePair=null;language(l,()=>tab(1))}
function resetAll(){tab(0);home()}
function screenmode(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>msg('Use the full-screen command in your browser.'))}
$('langs').addEventListener('click',()=>activePair=null,true)
window.onresize=resize;stop();requestAnimationFrame(paint)

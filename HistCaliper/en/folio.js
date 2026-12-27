'use strict'
let bookPass,cosmos,whoGraph
const enDomain=['Ethics','Politics','Epistemology','Metaphysics','Religion','Natural science','Art','Education','Other']
cNames[1]='Teaching|Food preparation|Legal objections|Seasons|Repentance|Honours|Religious deceit|Church unity|Faith|Church authority|Conspiracy|Stipulation|Prodigies|Providence|Victory|Selection|Happiness|Omens|Rhetoric|Liberty|Public worship|Restraint|Roman power|Restitution|Temperance|Possession|Cultivation|Redemption|Siege warfare|Love|Etymology|Legacies|Fortune|Oaths|Senate|Liability|Guilt|Pillage|Trinity|Civil war|Perception|God|Judgement|Kingship|Caesar|Piety|Tides|Children|Prohibitions|Torture|Animals|Immortality|Roman influence|Salvation|Peace|Poetry|Divine punishment|Corruption|Friendship|Clergy|Marriage|Deception|Luxury|Virtue'.split('|')
groupNames[1]='Roman law|Imperial legislation|Christian theology|Greco-Roman myth|The Old Testament|Cicero|Greek philosophy|Caesar and the Republic|Punic wars|The Crusades|Seneca and ethics|Alexander|Imperial Rome|Classical poetry|Fathers of the Church|Kingship|Sulla|Roman comedy|Carolingian rule|Papal law'.split('|')
const langTabs=(j,f)=>`<div class="switches"><button class="${j?'':'active'}" onclick="${f}(0)">Chinese texts</button><button class="lat ${j?'active':''}" onclick="${f}(1)">Latin texts</button></div>`
function glow(g,x,y,R,color,strength=.25){
 let a=g.createRadialGradient(x,y,0,x,y,R);a.addColorStop(0,color+Math.round(strength*255).toString(16).padStart(2,'0'));a.addColorStop(.37,color+Math.round(strength*82).toString(16).padStart(2,'0'));a.addColorStop(1,color+'00');g.fillStyle=a;g.fillRect(x-R,y-R,R*2,R*2)
}
function writeGlow(g,s,x,y,c=ink,f=15,al='left'){
 g.save();g.font=`${f}px "Times New Roman",SimSun,"Noto Serif CJK SC",serif`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=4.6;g.strokeStyle='#07131ff2';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);g.restore()
}
async function panorama(turn){
 mount(`<div class="pan">${surface()}<div class="intro"><div class="eyebrow">AAAI 2027</div><h1>Constellations<br><em>of Ideas</em></h1><p>Explore how AI connects ideas across more than 2,000 years of Chinese and Latin texts.</p><div class="livecount" id="totals">Loading both corpora…</div><div class="door"><button onclick="tab(4)">Communities<small>Who discusses related ideas?</small></button><button onclick="tab(5)">Clusters<small>Which claims share a meaning?</small></button><button onclick="tab(3)">Lineages<small>How do ideas change over time?</small></button></div></div><div class="credit"><div class="paperline"><a class="fulltitle" lang="en" href="https://arxiv.org/abs/2612.24578" target="_blank" rel="noopener">HistCaliper: A Scholar-Calibrated LLM Framework for Quantitative Historical Analysis via Idea Graph Induction</a><a class="readPaper" target="_blank" rel="noopener" href="https://arxiv.org/pdf/2612.24578">Read paper ↗</a></div><div class="signature"><span>Atlas by Yating Pan</span><small>Center for Digital Humanities, Peking University</small></div></div><div class="placard">Each point represents an idea. Drag to rotate or select a point to explore its cluster.</div></div>
 <div class="yearline"><button class="plain" id="eraPlay">Play by year</button><div><input id="era" aria-label="Through year" type="range" min="-800" max="2000" value="2000"><div class="dates">${['800 BCE','400 BCE','1 CE','400','800','1200','1600','2000'].map(x=>'<span>'+x+'</span>').join('')}</div></div><output id="eray">All dates</output></div>`)
 let s=await Promise.all(langs.map(l=>record(l+'stars')));if(turn!==phase)return
 let sets=s.map(A=>{
 let P=new Float32Array(A.length*6);A.forEach((r,i)=>P.set(r,i*6))
 return {P,count:0,points:new Float32Array(A.length*3)}
 })
 let angle=.27,pitch=.24,year=2000,last=performance.now(),on=false,down,moved,dirty=true,begin=last,nodes=[],stamp=0
 const panel=cosmos={lock:false,scale:1,year:v=>{year=v;dirty=true},recenter:()=>{angle=.27;pitch=.24;panel.scale=1;dirty=true}}
 const cv=canvasLoop((g,w,h,t,reset)=>{
 let dt=Math.min(100,t-last);last=t
 if(!on&&!dirty&&!reset&&(reduced||panel.lock))return
 if(!down&&!reduced&&!panel.lock)angle+=dt*.000102
 if(on){year=Math.min(2000,year+dt*.112);if(year>=2000){on=false;$('eraPlay').textContent='Replay'}$('era').value=year;dirty=true}
 let m=w<=760,ratio=g.canvas.width/w,W=g.canvas.width,H=g.canvas.height,L=Math.min(w*(m?.66:.414),h*.78),progress=reduced?1:1-(1-clamp((t-begin)/1900,0,1))**3
 let centerX=w*(m?.5:.701),centerY=h*.49
 let im=sets.img;if(!im||im.width!==W||im.height!==H)im=sets.img=g.createImageData(W,H)
 let A=im.data;new Uint32Array(A.buffer).fill(0);nodes=[]
 for(let j of [1,0]){
 let a=sets[j],P=a.P,out=a.points,sa=Math.sin(angle*(j?-.82:1)),ca=Math.cos(angle*(j?-.82:1)),cp=Math.cos(pitch),sp=Math.sin(pitch)
 let cx=centerX+(j?1:-1)*L*.29,cy=centerY+(j?-1:1)*L*.195,tilt=j?.34:.39,sz=panel.scale*L/6000*1.56*(.7+progress*.3),n=0,count=0,bins=new Float64Array(64*3)
 for(let i=0;i<P.length;i+=6){
 if(P[i+3]>year)continue
 count++;let x=P[i]*ca+P[i+2]*sa,d=P[i+2]*ca-P[i]*sa,y=P[i+1]*cp-d*sp,z=(d*cp+P[i+1]*sp)/6000
 let f=(1+z*.42)*sz,u=cx+f*(x+y*.14),v=cy+f*(y*.52-x*tilt),b=P[i+4]*3
 bins[b]+=u;bins[b+1]+=v;bins[b+2]++
 if(u<3||v<3||u>w-5||v>h-5)continue
 out[n++]=u;out[n++]=v;out[n++]=P[i+4]
 let q=4*((v*ratio|0)*W+(u*ratio|0)),lum=(.43+z*.7)*(a.count<4500?2.3:1)*progress*(i%222===0?3:1),r=j?67:240,b1=j?191:60
 A[q]+=r*lum;A[q+1]+=(j?153:137)*lum;A[q+2]+=b1*lum;A[q+3]=255
 if(a.count<4500||i%54===0){A[q+4]=A[q];A[q+5]=A[q+1];A[q+6]=A[q+2];A[q+7]=185}
 }
 a.n=n;a.count=count;a.cx=cx;a.cy=cy
 let keys=j?[6,18,23,41,59,29,63,16,55]:[46,21,15,19,57,34,1,8,30]
 for(let k of keys){let b=k*3;if(bins[b+2]<10)continue
 let x=bins[b]/bins[b+2],y=bins[b+1]/bins[b+2],s=cNames[j][k],width=(s.length*7.7)
 if(x-width/2<w*(m?.02:.475)||x+width/2>w-10||y<28||y>h-46||nodes.some(n=>Math.abs(n.x-x)<(n.width+width)/2+28&&Math.abs(n.y-y)<58))continue
 nodes.push({j,k,x,y,s,width})}
 }
 g.putImageData(im,0,0)
 g.globalCompositeOperation='lighter'
 for(let j of [0,1]){let a=sets[j],col=j?'#39a3e3':'#ec8536'
 g.save();g.translate(a.cx,a.cy);g.rotate(-.36);g.scale(1,.55);glow(g,0,0,L*.69,col,Math.min(1,a.count/96000)*.22);g.restore()
 for(let k=0;k<a.n;k+=a.count<4500?45:1533){let x=a.points[k],y=a.points[k+1],r=1.4+Math.sin(k+t/650)*.72;orb(g,x,y,r*.78,tints[j]);if(k%4599===0)glow(g,x,y,r*6,col,.42)}
 }g.globalCompositeOperation='source-over'
 if(!m){let fade=g.createLinearGradient(w*.36,0,w*.56,0);fade.addColorStop(0,'#07131f');fade.addColorStop(.38,'#07131feb');fade.addColorStop(1,'#07131f00');g.fillStyle=fade;g.fillRect(0,0,w*.56,h)}
 for(let n of nodes){orb(g,n.x,n.y,2.7,ink);rule(g,n.x,n.y-3,n.x,n.y-16,tints[n.j]);writeGlow(g,n.s,n.x,n.y-24,ink,m?13:16,'center')}
 for(let j of [0,1]){let a=sets[j],x=clamp(a.cx+(j?.27:-.28)*L,m?57:w*.54,w-72),y=clamp(a.cy+(j?-.245:.25)*L,30,h-46)
 writeGlow(g,j?'Latin texts':'Chinese texts',x,y,tints[j],m?16:20,'center')}
 if(dirty){$('eray').textContent=year>=2000?'All dates':yr(Math.floor(year))+' ';$('totals').innerHTML=sets.map((a,j)=>`<span style="color:${tints[j]}">${j?'Latin':'Chinese'} · ${num(a.count)} ${a.count===1?'idea':'ideas'}</span>`).join('');dirty=false}
 },20)
 cv.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.35:1/1.35)}
 cv.onpointerdown=e=>{down=[e.offsetX,e.offsetY];cv.setPointerCapture(e.pointerId);moved=false}
 let hit=(x,y)=>{if(cv.clientWidth>760&&x<cv.clientWidth*.438)return;for(let a of nodes)if(Math.abs(a.x-x)<a.width/2+6&&Math.abs(a.y-y-18)<22)return a
 let best=144,r;sets.forEach((a,j)=>{for(let i=0;i<a.n;i+=3){let d=(a.points[i]-x)**2+(a.points[i+1]-y)**2;if(d<best){best=d;r={j,k:a.points[i+2]}}}});return r}
 cv.onpointermove=e=>{if(down){let dx=e.offsetX-down[0],dy=e.offsetY-down[1];if(Math.abs(dx)+Math.abs(dy)>1)moved=true;angle+=dx*.006;pitch+=dy*.007;down=[e.offsetX,e.offsetY];dirty=true;info()}else if(performance.now()-stamp>90){stamp=performance.now();let a=hit(e.offsetX,e.offsetY);info(e,a?cNames[a.j][a.k]:'')}}
 cv.onpointercancel=()=>down=null
 cv.onpointerup=e=>{down=null;if(moved)return;let n=hit(e.offsetX,e.offsetY);if(n)tab(5,langs[n.j]+'/'+n.k)}
}


function trackPoints(z,X){
 const v=z.r.vis||[[z.r.s],[z.r.e]]
 return v.map((b,k)=>[X(b[0]),z.cy,k])
}
function thread(g,z,X,focus=false,o,t){
 let {r,cy,h}=z,pts=trackPoints(z,X),col=tints[r.j],up=r.j?-1:1
 for(let i=1;i<pts.length;i++){
 let [x]=pts[i-1],[y]=pts[i],big=Math.max(3,Math.abs(h)*Math.sqrt(Math.max(.005,(y-x)/(z.u-z.x))))
 if(x===y)big=8
 let mid=(x+y)*.5
 g.beginPath();g.moveTo(x,cy);g.quadraticCurveTo(mid,cy+2*big*up,y,cy);g.stroke()
 if(focus&&!reduced){
 let p=o.travel!=null?(i===o.step+1?o.travel:-1):o.auto?(i===o.step+1?clamp((t-o.next+7000)/6600,0,1):-1):((t*.00035)%(pts.length-1))-i+1
 if(p>=0&&p<=1){let u=x+(y-x)*p,v=cy+4*big*up*p*(1-p);glow(g,u,v,17,col,.75);orb(g,u,v,3.8,ink)}
 }}
 for(let [x,y,k] of pts){
 if(focus){orb(g,x,y,6,'#07131f');orb(g,x,y,k===o.step?5:3.6,col);o.dots.push({r,x,y,k})}
 else{g.fillStyle=col;g.fillRect(x-1,y-1,2,2)}
 }
}
function stations(g,w,h,t,r,o){
 let m=w<600,l=m?33:65,wd=w-2*l,y=h*.78,room=Math.floor(w/(m?125:176)),b=Math.max(2,Math.min(r.vis.length,room)),start=clamp(o.step-Math.floor(b/2),0,Math.max(0,r.vis.length-b)),a=r.vis.slice(start,start+b),dx=wd/Math.max(1,a.length-1)
 txt(g,'Source '+(o.step+1)+' / '+r.vis.length,22,h*.56,ink,15)
 if(!m)txt(g,'Equally spaced in chronological order',w-24,h*.56,'#afc6d0',14,'right')
 let col=tints[r.j]
 for(let i=1;i<a.length;i++){
 let x=l+dx*(i-1),Y=y-1,U=h*.103
 g.beginPath();g.moveTo(x,Y);g.quadraticCurveTo(x+dx/2,Y-2*U,x+dx,Y);g.strokeStyle=col;g.lineWidth=1.65;g.stroke()
 let p=o.travel!=null?(o.step===start+i-1?o.travel:-1):o.auto?(o.step===start+i-1?clamp((t-o.next+7000)/6500,0,1):-1):((t*.00039)%(a.length-1))-i+1
 if(p>=0&&p<=1&&!reduced){let xx=x+dx*p,yy=Y-4*U*p*(1-p);glow(g,xx,yy,22,col,.83);orb(g,xx,yy,4,ink)}}
 a.forEach(([year,title,author,,,,,v],i)=>{
 let x=l+dx*i,k=start+i,sel=k===o.step,al=!i?'left':i===a.length-1?'right':'center',u=!i?20:i===a.length-1?w-20:x
 if(r.j&&r.id===146){title=['De Lingua Latina','Ars Poetica','Contra Medicum Quendam'][k];author=['Varro','Horace','Petrarch'][k]}
 glow(g,x,y,sel?32:15,col,sel?.64:.3);orb(g,x,y,sel?7:4,sel?ink:col)
 let limit=Math.floor(dx/(r.j?9:17)),f=m?14:17
 writeGlow(g,yr(year)+' ',x,y-24,sel?col:ink,f,'center')
 txt(g,span(title,limit),u,y+24,sel?col:ink,f,al,sel)
 txt(g,span(author,limit+1),u,y+46,'#b0cbd9',14,al)
 o.dots.push({r,x,y,k,box:[al==='left'?u:al==='right'?u-dx*.89:x-dx*.44,y-34,dx*.89,91]})
 })
}
function lineHit(x,y){
 let o=tm;if(!o.L)return null
 for(let z of o.dots||[]){let a=z.box;if(Math.hypot(x-z.x,y-z.y)<10||a&&x>a[0]&&x<a[0]+a[2]&&y>a[1]&&y<a[1]+a[3])return z}
 let best=6,hit
 for(let z of o.L){
 if(x<z.x||x>z.u||y<z.cy&&z.h>0||y>z.cy&&z.h<0)continue
 let P=trackPoints(z,o.X)
 for(let k=1;k<P.length;k++){
 let a=P[k-1][0],b=P[k][0];if(x<a||x>b||b===a)continue
 let f=(x-a)/(b-a),hh=Math.max(3,Math.abs(z.h)*Math.sqrt(Math.max(.005,(b-a)/(z.u-z.x)))),d=Math.abs(y-z.cy-(z.r.j?-1:1)*4*hh*f*(1-f))
 if(d<best){best=d;hit={r:z.r,k:f>.5?k:k-1}}}}
 return hit
}
function manuscript(g,w,H,t,reset){
 let o=tm
 if(o.auto&&t>=o.next){if(o.step===o.sel.vis.length-1){if(o.both&&!o.sel.j){startTime(0,1,146);toggleWalk();return}o.auto=false;renderRail()}else selTime(o.sel,o.step+1,true)}
 if(o.playing){ty(Math.min(2000,Math.round(o.from+(t-o.playAt)*.105)));if(o.year>=2000)stopTime()}
 let play=o.playing||o.year<2000,r=play?null:o.sel,h=r?.vis?H*.505:H,cy=h*.5,pad=39,amp=h*.37
 if(reset||o.dirty||h!==o.h){
 o.h=h;o.dirty=false;let delta=2800/o.scale;o.lo=clamp(o.pivot-delta/2,-800,2000-delta);o.hi=o.lo+delta
 o.X=y=>pad+(w-2*pad)*(y-o.lo)/delta
 let b=o.bg=document.createElement('canvas');b.width=g.canvas.width;b.height=g.canvas.height;let c=b.getContext('2d');c.scale(b.width/w,b.height/H)
 let L=o.L=o.rows.filter(a=>a.s<=o.hi&&a.e>=o.lo).map(a=>({r:a,x:o.X(a.s),u:Math.max(o.X(a.s)+1.5,o.X(a.e)),cy:cy+(a.j?-1:1)*16,h:(a.j?-1:1)*amp*Math.pow(Math.max(1,a.e-a.s)/2800,.78)}))
 for(let j of [0,1]){
 let dir=j?-1:1,yy=cy+16*dir,R=L.filter(z=>z.r.j===j)
 if(o.density){
 let D=new Int32Array(2802);R.forEach(z=>{D[z.r.s+800]++;D[z.r.e+801]--})
 c.beginPath();c.moveTo(0,yy);for(let i=0;i<=2800;i++){if(i)D[i]+=D[i-1];c.lineTo(o.X(i-800),yy+amp*dir*D[i]/320)}
 c.lineTo(w,yy);c.closePath();c.fillStyle=tints[j]+'24';c.fill()}
 c.globalAlpha=clamp(2.3/Math.sqrt(R.length||1),.093,.42);c.lineWidth=.92;c.strokeStyle=tints[j]
 for(let z of R)thread(c,z,o.X);c.globalAlpha=1}
 $('tc').oninput=e=>{stopTime();o.auto=false;ty(+e.target.value);renderRail()}
 }
 g.clearRect(0,0,w,H)
 let x=o.X(o.year),gap=[50,100,200,400,500,1000].find(d=>d*(w-2*pad)/(o.hi-o.lo)>70)||1000
 for(let a=Math.ceil(o.lo/gap)*gap;a<=o.hi;a+=gap){rule(g,o.X(a),20,o.X(a),h-12);txt(g,a===0?'CE':yr(a),o.X(a),cy,ink,14,'center')}
 for(let d of [-1,1])rule(g,18,cy+d*16,w-18,cy+d*16,'#607682')
 g.save();g.beginPath();g.rect(0,0,play?x:w,h);g.clip();g.drawImage(o.bg,0,0,w,H)
 o.dots=[]
 for(let t0 of new Set([r,o.hover])){let z=o.L.find(z=>z.r===t0);if(!z)continue;g.strokeStyle=tints[t0.j];g.lineWidth=2.3;thread(g,z,o.X,true,o,t)}
 g.restore()
 for(let j of [1,0]){let n=o.rows.filter(a=>a.j===j&&a.s<=o.year&&(!play||a.e>=o.year)).length;writeGlow(g,(j?'Latin':'Chinese')+' '+n+' lineages '+(play?'span this year':''),22,j?17:h-14,tints[j],15)}
 if(play)rule(g,x,0,x,h,'#eed39f')
 if(r?.vis){rule(g,20,h+6,w-20,h+6);stations(g,w,H,t,r,o)}
 let text=r?.vis?gloss[langs[r.j]+r.id]?.[o.step]||r.vis[o.step][7].map(v=>v.idea).join(' · '):r?r.n+' '+yr(r.s)+' to '+yr(r.e)+' ':o.acl?'Select to explore.':'Each arc links successive works. Select one to see sources and ideas.'
 if($('tlead').textContent!==text)$('tlead').textContent=text
}


async function inspectIdea(id,automatic=false){
 let o=skyO,j=o.j,l=langs[j],u=$('excerpt'),p=Symbol();u.p=p
 let k=o.idx[id],q=o.data[id][2]
 if(q<0){if(o.sel!==k)skySelect(k);else skyList();return}
 let b=await record(l+'books'),labels=await record(l+'index')
 if(o!==skyO||p!==u.p||u!==$('excerpt'))return
 if(!automatic)$('rail').scrollTop=0
 u.innerHTML=`<div class="kicker">${o.cluster?(j?'Cluster ':'Clusters '):(j?'Community ':'Communities ')}${o.cluster?k:k+1} · ${esc(o.names[k])}</div><h2>${esc(o.data[id][0])}</h2><p>${labels[q][2].slice(0,4).map(i=>esc(b[0][i][0])+' '+esc(b[0][i][1])).join('<br>')}</p><button class="stlink" onclick="linkEntry(${j},${q})">${j?'Bibliography':'View sources'}</button> <button class="stlink" onclick="skySelect(${o.sel===k?-1:k})">${o.sel===k?(j?'Full view':'Full view'):(j?'Isolate group':'Isolate group')}</button><div class="sep"></div>`
}
async function peoplePage(j,turn){
 let l=langs[j],[D,[A,S,R]]=await Promise.all([record(l+'index'),record(l+'people')]);if(turn!==phase)return
 let o=whoGraph={j,D,A,S,R,kind:0,focus:-1,zoom:1,angle:0,off:0,auto:!reduced,hit:[]}
 mount(head('People','Which ideas do two people hold or report in common?',langTabs(j,'whoLang')+buttons(['Shared ideas','Direct links'],0,'whoKind'))+pane(
 `<div class="tagline"><div id="pcount"></div><button class="plain" onclick="whoPick(-1)">All people</button></div>`+
 surface(`<div class="chrome"><button onclick="whoGraph.zoom*=1.3">＋</button><button onclick="whoGraph.zoom*=.78">−</button><button id="pturn" onclick="whoGraph.auto=!whoGraph.auto;this.textContent=whoGraph.auto?'Pause rotation':'Rotate'">${o.auto?'Pause rotation':'Rotate'}</button></div>`)+
 `<div class="ledge" id="whoNote"></div><div class="stfoot">Choose a person to center the graph. Scroll to zoom and drag to rotate. Names follow the sources, including aliases and unnamed roles.</div>`,
 `<input type="search" id="personQ" placeholder="${j?'Find a name':'Search names, e.g. 孔子'}"><div id="whoResults"></div><div id="whoText"></div>`))
 $('personQ').oninput=e=>{let q=e.target.value.toLowerCase();$('whoResults').innerHTML=''
 if(q)pager('whoResults',o.order.filter(k=>D[k][0].toLowerCase().includes(q)).map(k=>pickrow('whoPick('+k+')',esc(D[k][0]),o.map.get(k).size+' people')),8)}
 whoKind(0)
 let v=canvasLoop((g,w,h,t)=>{
 if(o.auto&&o.hover==null)o.angle+=.002
 o.zoom=clamp(o.zoom,.44,7)
 let s=Math.min(w/2.4,h/1.9)*o.zoom,a=Math.cos(o.angle),b=Math.sin(o.angle),z=Math.sin(o.off),c=Math.cos(o.off)
 g.clearRect(0,0,w,h)
 for(let n of o.N){let d=n.z*a-n.x*b;n.u=w/2+s*(n.x*a+n.z*b);n.v=h/2+s*(n.y*c-z*d);n.Z=d*c+n.y*z}
 for(let [p,q,v] of o.show){
 let on=o.hover==null||p.id===o.hover||q.id===o.hover,st=p.id===o.focus||q.id===o.focus
 g.globalAlpha=on?(st?.31:.052)+Math.min(.24,v.length*.011):.009
 let co=p.col
 g.strokeStyle=co;g.lineWidth=.35+Math.log2(v.length+1)*.48;g.beginPath();g.moveTo(p.u,p.v)
 let x=(p.u+q.u)/2+(q.v-p.v)*.13,y=(p.v+q.v)/2-(q.u-p.u)*.13
 g.quadraticCurveTo(x,y,q.u,q.v);g.stroke()
 if(on&&v.length>=Math.max(2,o.spark)&&!reduced){let f=(t*.00014+p.id*.135)%1;orb(g,p.u*(1-f)**2+x*2*f*(1-f)+q.u*f*f,p.v*(1-f)**2+y*2*f*(1-f)+q.v*f*f,2,ink)}
 }
 g.globalAlpha=1;o.hit=[]
 for(let n of o.N){
 let r=n.r*(1+n.Z*.23);if(n.u<0||n.u>w||n.v<0||n.v>h)continue
 if(n.r>=4)glow(g,n.u,n.v,r*4.6,n.col,.32);orb(g,n.u,n.v,r,n.col)
 if(o.hit.length>Math.min(w/20,40))continue
 let name=span(D[n.id][0],j?22:9),x=n.u+r+5,y=n.v,width=name.length*(j?8:16)
 if(x+width>w-8)x=n.u-width-r-8
 if(x<0||y<16||y>h-17||o.hit.some(a=>a.l<x+width+6&&a.r>x-6&&Math.abs(a.y-y)<23))continue
 writeGlow(g,name,x,y,ink,n.r>6?18:15);o.hit.push({l:x,r:x+width,y,id:n.id})}
 },22)
 let down,dragged
 v.onwheel=e=>{e.preventDefault();o.zoom*=e.deltaY<0?1.35:1/1.35}
 v.onpointerdown=e=>{down=[e.offsetX,e.offsetY];dragged=false;o.auto=false;v.setPointerCapture(e.pointerId)}
 function near(x,y){let h=o.hit.find(a=>x>a.l&&x<a.r&&Math.abs(y-a.y)<11);return h?.id??o.N.find(n=>Math.hypot(x-n.u,y-n.v)<n.r+5)?.id}
 v.onpointermove=e=>{let x=e.offsetX,y=e.offsetY;if(down){if(!dragged&&Math.hypot(x-down[0],y-down[1])<5)return;o.angle+=(x-down[0])*.006;o.off+=(y-down[1])*.006;down=[x,y];dragged=true;return}
 o.hover=near(x,y);let i=o.hover;info(e,i==null?'':D[i][0]+' · '+o.map.get(i).size+' people')}
 v.onpointerup=e=>{down=null;let i=near(e.offsetX,e.offsetY);if(i!=null&&!dragged)whoPick(i)}
 v.onpointerleave=()=>{o.hover=null;info()}
}
function whoLang(j){tab(8,langs[j])}
function whoKind(k){
 let o=whoGraph;o.kind=k;o.map=new Map()
 let join=(x,y,v)=>{if(!o.map.has(x))o.map.set(x,new Map);let a=o.map.get(x);if(k){if(!a.has(y))a.set(y,[]);a.get(y).length+=v}else a.set(y,v)}
 for(let [x,y,v] of k?o.R:o.S){if(x!==y){join(x,y,v);join(y,x,v)}}
 o.order=[...o.map.keys()].sort((a,b)=>o.map.get(b).size-o.map.get(a).size)
 $('whoNote').textContent=k?'A line marks a recorded link between two people. An untyped link cannot establish personal contact or a teacher–student relationship.':'A line joins two people who hold or report the same idea. Its width shows how many they share. The overview shows the five strongest links for each person.'
 el('.groupCtl .switches:last-child button').forEach((v,i)=>v.classList.toggle('active',i===k))
 whoPick(-1)
}
function whoPick(id){
 let o=whoGraph,{D,map,j,kind}=o;o.focus=id;o.zoom=1;o.angle=o.off=0;o.hit=[];o.hover=null;info()
 $('personQ').value='';$('whoResults').innerHTML='';$('rail').scrollTop=0
 let ids=id===-1?o.order:[id,...[...map.get(id).keys()].sort((a,b)=>map.get(id).get(b).length-map.get(id).get(a).length)]
 let L=ids.slice(0,310),d=new Map
 let N=o.N=L.map((id,i)=>{let f=i*2.4,r=Math.sqrt(i/L.length)*.85,x=Math.cos(f)*r,y=Math.sin(f)*r
 let p={id,x,y,z:Math.sin(f*.45)*r*.6,r:Math.max(2,9-Math.log2(i+1)),col:paintset[(i%6)]};d.set(id,p);return p})
 let E=o.E=[]
 for(let p of N)for(let [b,v] of map.get(p.id))if(b>p.id&&d.has(b))E.push([p,d.get(b),v])
 E.sort((a,b)=>b[2].length-a[2].length);let ct=new Map
 o.show=E.filter(([a,b,v])=>{
 let m=ct.get(a)||0,n=ct.get(b)||0
 ct.set(a,m+1);ct.set(b,n+1)
 return a.id===id||b.id===id||Math.min(m,n)<(id<0?5:2)})
 o.spark=o.show[32]?.[2].length||2
 for(let k=0;k<60;k++){
 for(let p of N){p.dx=-p.x*.018;p.dy=-p.y*.02}
 for(let [p,q,v] of E){let x=p.x-q.x,y=p.y-q.y,f=.014*(1+Math.log2(1+v.length))/Math.sqrt(10+Math.max(ct.get(p),ct.get(q)));p.dx-=f*x;p.dy-=f*y;q.dx+=f*x;q.dy+=f*y}
 for(let i=0;i<N.length;i++)for(let a=0;a<i;a++){let p=N[i],q=N[a],x=p.x-q.x,y=p.y-q.y,r=.00018/(x*x+y*y+.00016);p.dx+=r*x;p.dy+=r*y;q.dx-=r*x;q.dy-=r*y}
 for(let n of N)if(n.id!==id){n.x+=clamp(n.dx,-.038,.038);n.y+=clamp(n.dy,-.038,.038)}
 }
 let sx=1.07/Math.max(.1,...N.map(p=>Math.abs(p.x))),sy=.83/Math.max(.1,...N.map(p=>Math.abs(p.y)))
 N.forEach(p=>{p.x*=sx;p.y*=sy})
 $('pcount').textContent='Showing '+num(N.length)+' / '+num(ids.length)+' people · '+num(E.length)+' pairs · '+num(o.show.length)+' major links'
 $('whoText').innerHTML=`<h2>${id<0?'People':esc(D[id][0])}</h2><p class="lite">${id<0?'Ranked by number of connections. Search the index or explore the 310 most connected people.':kind?'Choose a name to see the number of links.':'Choose a name to see shared ideas.'}</p><div id="pFocus"></div><div id="pList"></div>`
 pager('pList',ids.slice(id<0?0:1).map(x=>pickrow(id<0?'whoPick('+x+')':'whoPair('+x+')',esc(D[x][0]),id<0?map.get(x).size+' people':map.get(id).get(x).length+(kind?' relations':' ideas'))),30)
}
function whoPair(x){
 let o=whoGraph,{D,focus,j,kind}=o,V=o.map.get(focus).get(x)
 $('pFocus').innerHTML=`<h3>${esc(D[x][0])}</h3><button class="stlink" onclick="whoPick(${x})">Center on this person</button><div id="pRecord"></div><div class="sep"></div>`
 $('pRecord').innerHTML='<p>'+V.length+(kind?' direct links':' shared ideas')+'</p>'+(V.list||[]).map(i=>pickrow('linkEntry('+j+','+i+')',esc(D[i][0]))).join('')
 $('rail').scrollTop=0
}


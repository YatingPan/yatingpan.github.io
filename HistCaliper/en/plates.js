'use strict'
const thesis=['Tang–Song transition','Axial Age','Renaissance'],casePaths=['tang','axial','renaissance']
let hist,plate
function changeCase(i){tab(2,casePaths[i])}
function readEdge(v){let h=hist,[ip,a,b,cross,w,t]=v,r=booksW[h.j][w];$('reading').innerHTML=`<div class="kicker">${yr(r[0])} · ${h.i===0?(cross?'Across communities':'Within a community'):'Attribution'}</div><h2>${esc(r[1])}</h2><small>${esc(r[2])}</small>${pickrow(`linkEntry(${h.j},${a})`,esc(h.data[a][0]))}<p class="stlink">${roles[t]||'related to'}</p>${pickrow(`linkEntry(${h.j},${b})`,esc(h.data[b][0]))}<p class="lite">Community ${v[8]} and ${v[9]}. Select an entry to see its sources.</p><div id="edgepos"></div><div class="sep"></div>`;$('rail').scrollTop=0}
function focusEdge(p,a,b){
 let h=hist,L=h.raw.filter(v=>v[0]===p&&((v[8]===a&&v[9]===b)||(v[8]===b&&v[9]===a)))
 h.crossRows=L
 $('reading').innerHTML=`<h3>${p?'Song':'Tang'} · ${groupNames[0][a]}and${groupNames[0][b]}</h3><div id="elinks"></div>`
 pager('elinks',L.map(([p,x,y,cr,w,t],k)=>pickrow('readEdge(hist.crossRows['+k+'])',esc(h.data[x][0]+' · '+(roles[t]||'related to')+' · '+h.data[y][0]),esc(booksW[0][w][1]))),6);$('rail').scrollTop=0
}
async function lookPairs(j){
 let h=hist,L=await record(langs[j]+'pairs');if(h!==hist||!$('pairread'))return
 let W=booksW[j],a=L.filter(([x])=>W[x][0]>=-800&&W[x][0]<400).sort((a,b)=>b[2]-a[2])
 $('pairread').innerHTML=`<p>${languages[j]} ${num(a.length)} pairs, ranked by similarity</p><input type="search" id="workq" placeholder="Title or author"><div id="plist"></div>`
 let refresh=()=>{let q=$('workq').value.toLowerCase();$('plist').innerHTML='';pager('plist',a.filter(([x,y])=>(W[x][1]+W[x][2]+W[y][1]+W[y][2]).toLowerCase().includes(q)).map(([x,y,n])=>`<details><summary>${esc(W[x][1])} and ${esc(W[y][1])} ${n.toFixed(2)}%</summary>${[x,y].map(k=>yr(W[k][0])+'  '+esc(W[k][2]||'Unknown')+'“'+esc(W[k][1])+'”').join('<br>')}<p>Gap of ${W[y][0]-W[x][0]} </p></details>`),10)}
 $('workq').oninput=refresh;refresh()
}
async function argDetail(r){
 let p=phase,[raw,d]=await Promise.all([record('laargs'),record('laindex')]);if(p!==phase)return
 let [k,w,ch,id,,x,y,t]=raw.find(v=>v[4]===r),b=booksW[1][w]
 panel(argDetail,[r],`<h2>${r===42809?'Petrarch’s argument':'Argument '+r}</h2><p>${b[0]} CE ${esc(b[1])}<br>${esc(b[2])}</p>
 ${r===42809?'<p>Words change, things remain. Petrarch distinguishes the objects of learning from the terms used to describe them.</p>':''}
 ${pickrow('linkEntry(1,'+x+')',esc(d[x][0]))}<p>${t||'related to'}</p>${pickrow('linkEntry(1,'+y+')',esc(d[y][0]))}
 <button class="action" onclick="tab(3,'la/${k}')">Open Latin lineage ${k}</button><div id="argpos"></div>`)
 let m=drawer.querySelector(".minor");if(m)m.textContent="HistCaliper / Latin Corpus";
}
function drawLines(g,w,H,labs,rows,n,cols,unit,o,t,label=i=>labs[i],prec=1,stairs=false){
 let left=w<520?52:76,bottom=H-40,right=w-33,top=54,low=Math.min(0,...rows.flat().filter(Number.isFinite)),high=Math.max(...rows.flat().filter(Number.isFinite)),D=high-low||1
 let Y=y=>bottom-(bottom-top)*(y-low)/D,X=i=>left+i*(right-left)/(rows.length-1)
 let active=o.choice>=0?o.choice:Math.floor(rows.length*.53)
 if(o.play)active=Math.round(o.p*(rows.length-1))
 for(let i=0;i<5;i++){let v=i*D/4+low;rule(g,left,Y(v),right,Y(v));txt(g,+v.toFixed(D>100?0:D<1?3:1)+unit,left-8,Y(v),ink,w<520?12:14,'right')}
 if(low<0)rule(g,left,Y(0),right,Y(0),'#687584')
 let du=(right-left)/(rows.length-1)
 rule(g,X(active),top,X(active),bottom,'#efc187',1.2)
 rows.forEach((v,i)=>{
 if(i%Math.max(1,Math.ceil(52/du))===0)txt(g,labs[i],X(i),bottom+19,ink,14,'center')
 let s=label(i)+'\n'+n.map((k,j)=>k+' '+(v[j]!=null?v[j].toFixed(prec)+unit:'No records')).join('\n')
 o.hits.push({x:X(i),y:H/2,w:du/2,h:H/2,s,fn:()=>{o.choice=i;o.play=false;if($('reading'))$('reading').innerHTML=`<p>${esc(s).replaceAll('\n','<br>')}</p>`;else $('det').innerHTML=`<p>${esc(s).replaceAll('\n','<br>')}</p>`}})
 })
 let pct=reduced?1:clamp((t-o.start)/1150,0,1)
 for(let j=0;j<n.length;j++){
 let x=left+(right-left)*j/2
 txt(g,n[j]+' '+(rows[active][j]!=null?rows[active][j].toFixed(prec)+unit:'—'),x,22,cols[j],w<600?12:16)
 g.save();g.beginPath();g.rect(0,0,(w+10)*pct,H);g.clip()
 g.strokeStyle=cols[j];g.lineWidth=2.45;g.beginPath()
 let prev=null
 rows.forEach((v,i)=>{if(v[j]==null){prev=null;return}
 if(prev==null)g.moveTo(X(i),Y(v[j]));else{if(stairs)g.lineTo(X(i),Y(prev));g.lineTo(X(i),Y(v[j]))}prev=v[j]})
 g.stroke()
 rows.forEach((v,i)=>{if(v[j]!=null&&(rows.length<48||i===active))orb(g,X(i),Y(v[j]),i===active?6:3.3,cols[j])});g.restore()
 }}



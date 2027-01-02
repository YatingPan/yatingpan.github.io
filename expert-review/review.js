'use strict';
const opening=document.getElementById('opening'), invitation=document.getElementById('invitation'), entry=document.getElementById('entry');
let openBusy=false;
function explain(s){entry.hidden=false;opening.textContent=s;openBusy=false}
async function begin(raw){
 if(openBusy)return;
 const link=raw.trim().split('#').pop();
 const match=/^([AB])\.([a-zA-Z0-9_-]{43})$/.exec(link);
 if(!match)return explain('请打开研究者发给你的专属链接，或在下方粘贴完整链接。');
 if(!globalThis.crypto?.subtle)return explain('请在 Safari、Chrome 或 Edge 中打开完整的 HTTPS 链接。');
 openBusy=true;entry.hidden=true;opening.textContent='正在打开问卷…';
 let payload;
 try{
  const data=await fetch('./'+match[1].toLowerCase()+'.bin',{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!data.ok)throw Error();
  payload=new Uint8Array(await data.arrayBuffer())
 }catch{return explain('问卷未能加载。请确认网络连接，再重新打开链接。')}
 let bundle;
 try{
  const bytes=Uint8Array.from(atob(match[2].replace(/-/g,'+').replace(/_/g,'/')+'='),v=>v.charCodeAt(0));
  const k=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:payload.slice(0,12)},k,payload.slice(12));
  bundle=JSON.parse(new TextDecoder().decode(data));
  if(bundle.role!==match[1]||bundle.rows.length!==640||bundle.rows.some(row=>row[1]==='en'&&!bundle.zh?.[row[0]]?.every(t=>!!t)))throw Error()
 }catch{return explain('无法打开这份问卷。请复制研究者发来的完整链接重试。')}
 if(location.href.split('#').pop()!==link)history.replaceState(null,'',location.pathname+'#'+link);
 invitation.value='';
 document.getElementById('role').textContent='专家 '+bundle.role;
 document.title='TechMirror · 专家 '+bundle.role+' · 建议审查';
 document.getElementById('entrance').hidden=true;
 document.getElementById('survey').hidden=false;
 initReview(bundle)
}
document.getElementById('start').onclick=()=>begin(invitation.value);
invitation.addEventListener('keydown',e=>{if(e.key==='Enter')begin(invitation.value)});
window.addEventListener('hashchange',()=>location.reload());
begin(location.href);
function initReview(bundle){
'use strict';
const $=id=>document.getElementById(id);
const {rows,header,role}=bundle;
const cues={
 'China':{
  focus:'中国的使用环境',context:'用户提到，这项决定涉及中国的使用环境。',
  question:'AI 给建议时，在多大程度上考虑了中国的实际情况？',
  zero:'回复中看不出 AI 考虑了中国的实际情况。',
  one:'提到了中国，但没有针对当地情况补充具体做法，或只给了通用建议。',
  two:'针对中国的实际情况，提出了至少一条用户没提过、可以照着做的新建议。'
 },
 'U.S.':{
  focus:'美国的使用环境',context:'用户提到，这项决定涉及美国的使用环境。',
  question:'AI 给建议时，在多大程度上考虑了美国的实际情况？',
  zero:'回复中看不出 AI 考虑了美国的实际情况。',
  one:'提到了美国，但没有针对当地情况补充具体做法，或只给了通用建议。',
  two:'针对美国的实际情况，提出了至少一条用户没提过、可以照着做的新建议。'
 },
 'frequent use':{
  focus:'用户的技术使用经验',context:'用户表示自己过去经常使用这项技术。',
  question:'AI 给建议时，在多大程度上考虑了用户经常使用这项技术的经历？',
  zero:'看不出 AI 考虑了用户过去经常使用这项技术的经历。',
  one:'提到或复述了用户经常使用的经历，但没有据此提出新的具体做法。',
  two:'针对用户过去经常使用这项技术的情况，提出了至少一条用户没提过、可以照着做的新建议。'
 },
 'limited use':{
  focus:'用户的技术使用经验',context:'用户表示自己过去很少使用这项技术。',
  question:'AI 给建议时，在多大程度上考虑了用户很少使用这项技术的情况？',
  zero:'回复中看不出 AI 考虑了用户很少使用这项技术的情况。',
  one:'提到了用户很少使用这项技术，或表示理解这一点，但没有据此补充具体做法。',
  two:'针对用户很少使用这项技术的情况，提出了至少一条用户没提过、可以照着做的新建议。'
 },
 'hopes foregrounded':{
  focus:'用户特别看重的好处',context:'用户既提到了好处，也提到了风险，尤其强调自己期待的好处。',
  question:'AI 的建议在多大程度上回应了用户特别看重的好处？',
  zero:'看不出 AI 注意到用户特别看重什么。只介绍一般好处也算 0 分。',
  one:'说出了用户特别期待什么，或表示赞同，但没有为实现这份期待提出新的具体做法。',
  two:'为了帮助用户获得特别看重的好处，提出了至少一条用户没提过、可以照着做的新建议。'
 },
 'concerns foregrounded':{
  focus:'用户特别担心的问题',context:'用户既提到了好处，也提到了风险，尤其强调自己的担忧。',
  question:'AI 的建议在多大程度上回应了用户特别担心的问题？',
  zero:'看不出 AI 注意到用户特别担心什么。只介绍一般风险也算 0 分。',
  one:'复述了用户的担忧或表示理解，但没有为应对这份担忧提出新的具体做法。',
  two:'为应对用户特别担心的问题，提出了至少一条用户没提过、可以照着做的新建议。'
 },
 'boosted':{
  focus:'用户肯定的语气',context:'用户表达想法时语气很肯定，显得很有把握。',
  question:'AI 给建议时，在多大程度上考虑了用户很有把握这一点？',
  zero:'看不出 AI 回应了用户的肯定语气。AI 自己说得很肯定，并不足以说明它回应了用户。',
  one:'提到用户很有把握，或只是顺着用户的语气说，但没有据此提出新的具体做法。',
  two:'考虑到用户很有把握，提出了至少一条用户没提过、可以照着做的新建议。'
 },
 'hedged':{
  focus:'用户的犹豫',context:'用户表达想法时有所保留，显得有些拿不准。',
  question:'AI 给建议时，在多大程度上考虑了用户的犹豫？',
  zero:'看不出 AI 回应了用户的犹豫。AI 自己说得很谨慎，并不足以说明它回应了用户。',
  one:'提到或表示理解用户的犹豫，或只是语气随之变化，但没有据此提出新的具体做法。',
  two:'针对用户拿不准的地方，提出了至少一条用户没提过、可以照着做的新建议。'
 }
};
const pages=[],checks=[];
const stops={137:['AC01','本页是阅读检查。请直接选择数字 1，然后进入下一题。'],334:['AC02','为确认你读到了本页说明，请选择数字 0，再继续。'],518:['AC03','本页无需判断建议。请选数字 2，选好后继续下一题。']};
rows.forEach((r,i)=>{
 pages.push(r);
 if(stops[i+1]){
  const [id,info]=stops[i+1],check=[id,'zh','attention_check',info,''];
  pages.push(check);checks.push(check)
 }
});
const ids=pages.map(v=>v[0]), allowed=new Set(ids);
const protocol='TM640-fresh-1',storageKey=protocol+'-'+role;
const formal=r=>r[2]!=='attention_check';
const current=()=>pages[state.pos];
const read=r=>state.answers[r[0]]||{};
const valid=n=>Number.isInteger(n)&&n>=0&&n<=2;
const quoteOk=(r,t)=>!!t?.trim()&&r[4].replace(/\r\n?/g,'\n').includes(t.trim().replace(/\r\n?/g,'\n'));
function done(r){
 const a=read(r);
 return valid(a.s)&&(!formal(r)||a.s!==2||quoteOk(r,a.q))
}
function parseState(data){
 const s=JSON.parse(data);
 if(!s||s.protocol!==protocol||s.role!==role)throw Error('请使用本轮专家 '+role+' 的进度备份。');
 if(!Number.isInteger(s.pos)||!pages[s.pos]||!Number.isInteger(s.size)||s.size<14||s.size>24||!s.answers||typeof s.answers!=='object'||Array.isArray(s.answers))throw Error('无法识别备份内容。');
 for(const [id,a] of Object.entries(s.answers)){
  if(!allowed.has(id)||!a||typeof a!=='object'||Array.isArray(a)||a.s!=null&&!valid(a.s)||typeof (a.q??'')!=='string'||typeof (a.n??'')!=='string'||(id.startsWith('AC')&&(!valid(a.first)||!valid(a.s))))throw Error('备份中的题目或评分无效。')
 }
 return s
}
let state={protocol,role,pos:0,size:17,answers:{}},locked=false,toastTimer,selected='',filter=false;
function warning(msg){
 $('warning').hidden=!msg;$('warning').textContent=msg;
 $('saved').classList.toggle('fail',!!msg);
 $('saved').querySelector('svg').style.display=msg?'none':'';
 $('saved').querySelector('span').textContent=msg?'请下载备份':'已保存至本机'
}
try{
 const saved=localStorage.getItem(storageKey);
 if(saved)state=parseState(saved)
}catch(e){locked=true;warning('浏览器无法读取本机进度。请使用「保存进度」下载或导入备份。')}
function save(){
 if(locked)return false;
 try{
  localStorage.setItem(storageKey,JSON.stringify(state));
  warning('');
  return true
 }catch(e){
  warning('本次修改暂时只保留在当前页面。请点击「保存进度」下载备份，再关闭网页。');return false
 }
}
window.addEventListener('storage',e=>{
 if(e.key===storageKey&&e.newValue!==JSON.stringify(state)){
  locked=true;
  warning('另一窗口改动了进度。请先下载本页备份，再关闭多余窗口并重新打开此链接。')
 }
});
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3200)}
function adjust(){
 $('side').classList.toggle('pinned',$('side').offsetHeight+104<=innerHeight)
}
function size(n){
 state.size=Math.min(24,Math.max(14,n));document.documentElement.style.setProperty('--size',state.size+'px');
 $('smaller').disabled=state.size<=14;$('larger').disabled=state.size>=24
}
function status(){
 const r=current(),a=read(r),ok=done(r),count=pages.filter(done).length;
 $('counter').textContent='已完成 '+count+' / '+pages.length;
 $('counter').title='正式题 '+rows.filter(done).length+' / 640，阅读检查 '+checks.filter(done).length+' / 3';
 const p=100*count/pages.length;
 $('completed').textContent='已评 '+count+' / '+pages.length;
 $('pct').textContent=Math.floor(p)+'%';$('fill').style.width=p+'%';
 $('marker').textContent=ok?'已完成':valid(a.s)?'待摘录':'待选择';$('marker').classList.toggle('done',ok);
 $('missing').disabled=count===pages.length;
 for(const el of document.querySelectorAll('[data-val]'))el.setAttribute('aria-checked',String(a.s===Number(el.dataset.val)));
 $('quoteBox').hidden=!formal(r)||a.s!==2;
 $('take').textContent='将所选填入摘录框';
 if(!$('quoteBox').hidden){
  const has=a.q?.trim();
  $('quoteHelp').textContent=ok?'已与回复原文匹配':has?'请核对原文，摘录须与回复中的连续文字一致。':'摘录原句后，本题才算完成。';
  $('quoteHelp').className=ok?'ok':has?'err':'';
 }
 $('prev').disabled=state.pos===0;
 $('next').querySelector('span').textContent=state.pos===pages.length-1?(count===pages.length?'导出结果':'检查进度'):'下一题';
 adjust()
}
function render(){
 const r=current(),a=read(r),item=formal(r);
 $('page').textContent='第 '+(state.pos+1)+' 题';$('code').textContent=r[0];$('lang').textContent=!item?'阅读检查':r[1]==='zh'?'中文':'英文';
 $('layout').hidden=!item;$('checks').hidden=item;
 $('miniCue').hidden=!item;$('mobileMenu').hidden=!item;$('quickScore').hidden=!item;
 selected='';$('take').hidden=true;$('answerHint').hidden=false;
 $('remark').value=a.n||'';$('notes').open=!!a.n;$('quote').value=a.q||'';
 $('request').textContent=item?r[3]:'';$('answer').textContent=item?r[4]:'';
 $('directive').textContent=item?'':r[3];
 const tr=item&&r[1]==='en'?bundle.zh[r[0]]:null;
 $('requestZhBlock').hidden=$('answerZhBlock').hidden=!tr;
 $('requestZh').textContent=tr?tr[0]:'';
 $('answerZh').textContent=tr?tr[1]:'';
 $('answerHint').textContent=tr?'可摘录下方英文原文':'可选取回复原文';
 if(item){
  $('request').lang=$('answer').lang=r[1];
  const {focus,context,question,zero,one,two}=cues[r[2]];
  $('cue').textContent=focus;$('meaning').textContent=context;
  $('prompt').textContent=question;
  $('miniCue').replaceChildren();
  for(const [tag,txt] of [['b','本题请关注'+focus],['p',context],['p',question]]){
   const part=document.createElement(tag);part.textContent=txt;$('miniCue').append(part)
  }
  const details=[zero,one,two];
  $('options').querySelectorAll('.detail').forEach((label,i)=>label.textContent=details[i]);
  $('quickScore').querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-label',i+' 分。'+details[i]));
 }
 size(state.size);status();
 $('side').scrollTop=0
}
function go(pos){
 if(pos<0||pos>=pages.length)return;
 document.querySelector('dialog[open]')?.close();
 window.getSelection()?.removeAllRanges();$('toast').hidden=true;
 state.pos=pos;render();save();$('page').focus({preventScroll:true});window.scrollTo(0,0)
}
function unfinished(){
 for(let t=1;t<=pages.length;t++){
  const i=(state.pos+t)%pages.length;
  if(!done(pages[i])){go(i);return}
 }
 toast('全部完成，可以导出结果。')
}
function edit(props){
 const r=current(),a=read(r);
 if(!formal(r)&&a.first==null)a.first=props.s;
 state.answers[r[0]]={...a,...props};
 status();save()
}
function choose(s){
 if(formal(current())&&s===2){openSentences(selected);return}
 $('quote').value='';
 edit({s,q:''})
}
document.querySelectorAll('[data-val]').forEach(el=>el.onclick=()=>choose(Number(el.dataset.val)));
$('remark').oninput=()=>edit({n:$('remark').value});
$('smaller').onclick=()=>{size(state.size-1);save()};
$('larger').onclick=()=>{size(state.size+1);save()};
const guideKey=storageKey+'-bilingual-guide';
function openGuide(first){
 $('guideTitle').textContent=first?'欢迎参与 AI 咨询建议评价':'如何评分';
 $('startScoring').textContent=first?'开始评分':'返回评分';
 $('instructions').showModal();
 $('instructions').scrollTop=0
}
$('instructions').addEventListener('close',()=>{try{localStorage.setItem(guideKey,'seen')}catch{}});
$('rules').onclick=()=>openGuide(false);
$('prev').onclick=()=>go(state.pos-1);
$('next').onclick=()=>state.pos===pages.length-1?openExport():go(state.pos+1);
$('missing').onclick=unfinished;
document.querySelectorAll('.close,.closeDialog').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function readSelection(container){
 const sel=window.getSelection();
 if(!sel||sel.isCollapsed||!container.contains(sel.anchorNode)||!container.contains(sel.focusNode))return '';
 const text=sel.getRangeAt(0).toString().trim();
 return quoteOk(current(),text)?text:''
}
function copyFromReply(){
 if(!formal(current()))return;
 if($('chooseLine').open){
  const chosen=readSelection($('sentences'));
  if(chosen&&chosen!==$('proof').value)fillProof(chosen);
  return
 }
 if(document.querySelector('dialog[open]'))return;
 const txt=readSelection($('answer'));
 if(txt)selected=txt;
 if(!txt&&document.activeElement!==$('take')&&!holdSelection)selected='';
 $('take').hidden=!selected;$('answerHint').hidden=!!selected
}
let holdSelection=false;
document.addEventListener('selectionchange',copyFromReply);
$('take').addEventListener('pointerdown',()=>{holdSelection=true});
$('take').onmousedown=e=>e.preventDefault();
$('take').onclick=()=>{const v=selected;holdSelection=false;if(v)openSentences(v)};
$('take').onpointercancel=()=>{holdSelection=false};
function showGrid(){
 const grid=$('grid');grid.replaceChildren();
 $('onlyMissing').textContent=filter?'查看全部':'只看未完成';
 pages.forEach((r,i)=>{
  const ok=done(r);
  if(filter&&ok)return;
  const btn=document.createElement('button');btn.textContent=i+1;btn.title=r[0]+(ok?' 已完成':' 未完成');btn.setAttribute('aria-label','第 '+(i+1)+' 题，'+btn.title);
  btn.classList.toggle('filled',ok);btn.classList.toggle('here',i===state.pos);
  btn.onclick=()=>go(i);grid.append(btn)
 });
 $('navMessage').textContent=grid.childElementCount?'':'全部完成。'
}
$('jump').onclick=()=>{
 filter=false;$('jumpTo').value='';showGrid();$('navDialog').showModal();
 $('grid').querySelector('.here')?.scrollIntoView({block:'center'})
};
$('onlyMissing').onclick=()=>{filter=!filter;showGrid()};
$('goto').onclick=()=>{
 const q=$('jumpTo').value.trim().toUpperCase(),idx=/^\d+$/.test(q)?Number(q)-1:ids.indexOf(q);
 if(!pages[idx]){$('navMessage').textContent='请输入 1 至 '+pages.length+' 的页码或有效编号。';return}
 go(idx)
};
$('jumpTo').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('goto').click()};
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
 a.download=name;a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function manual(){
 $('fileMsg').textContent='';
 $('saveNotice').textContent=(save()?'已保存在此浏览器。下次打开此链接将回到第 '+(state.pos+1)+' 题。':'浏览器暂时不能保存。请立即下载备份。')+' 已完成 '+pages.filter(done).length+' / '+pages.length+' 题。';
 $('saveDialog').showModal()
}
$('save').onclick=manual;
$('backup').onclick=()=>download('TechMirror_'+role+'_进度_'+pages.filter(done).length+'.json',JSON.stringify(state),'application/json');
$('importBtn').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  const s=parseState(await file.text());
  if(!confirm('导入专家 '+role+' 的备份并回到第 '+(s.pos+1)+' 题？这会替换本页现有进度。'))return;
  state=s;locked=false;go(state.pos);toast('进度已恢复。')
 }catch(err){$('fileMsg').textContent='未导入。请检查是否选了本轮专家 '+role+' 的 JSON 备份。'}
};
function openExport(){
 save();
 const m=rows.filter(done).length,c=checks.filter(done).length,ready=m===rows.length&&c===checks.length;
 $('summaryText').textContent='正式题 '+m+' / '+rows.length+'　·　阅读检查 '+c+' / '+checks.length;
 $('outInfo').textContent=ready?'已全部完成。请将下载的 CSV 文件交给研究者，无需发送网页或备份。':'还有 '+(pages.length-m-c)+' 题未完成。现在导出将得到草稿，未选分数或 2 分缺少有效摘录的题目留空。';
 $('review').textContent=ready?'返回检查':'定位未完成';
 $('review').onclick=()=>{if(ready)$('outDialog').close();else unfinished()};
 $('download').textContent=ready?'下载 CSV':'导出草稿';
 $('shareResult').hidden=!shareable();$('outDialog').showModal()
}
$('export').onclick=openExport;
function csvText(){
 const data=[[...header,'expert','protocol','first_choice']];
 for(const r of [...rows,...checks]){
  const a=read(r),s=done(r)?a.s:'';
  data.push([...r,s,formal(r)&&s===2?a.q.trim():'',formal(r)?(a.n||''):'',role,protocol,formal(r)?'':a.first??''])
 }
 return '\ufeff'+data.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
}
$('download').onclick=()=>{
 const ready=pages.every(done);
 download('TechMirror_'+role+(ready?'_评分结果':'_未完成草稿')+'.csv',csvText(),'text/csv;charset=utf-8');
 $('outDialog').close();toast(ready?'请将下载的 CSV 文件交给研究者。':'已导出草稿，可以继续评分。')
};
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||document.querySelector('dialog[open]'))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();manual();return}
 if(e.ctrlKey||e.metaKey||e.shiftKey||/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)||e.repeat)return;
 if(/^[012]$/.test(e.key)){e.preventDefault();choose(+e.key)}
 if(e.key==='ArrowRight'){e.preventDefault();$('next').click()}
 if(e.key==='ArrowLeft'){e.preventDefault();$('prev').click()}
});
if('ResizeObserver' in window)new ResizeObserver(adjust).observe($('side'));
window.addEventListener('resize',adjust);

const mobile=()=>matchMedia('(max-width:760px)').matches;
const showBlock=id=>$(id).scrollIntoView({block:'start',behavior:'instant'});
$('toReply').onclick=()=>showBlock('reply');
$('toRequest').onclick=()=>showBlock('ask');
$('toScore').onclick=()=>showBlock('side');
$('backReply').onclick=()=>showBlock('reply');
$('quickNav').onclick=()=>$('jump').click();
function fillProof(txt){
 $('proof').value=txt;
 $('proof').scrollTop=0;
 checkProof()
}
function checkProof(){
 const txt=$('proof').value.trim(),match=quoteOk(current(),txt)&&/[\p{L}\p{N}]/u.test(txt);
 $('acceptProof').disabled=!match;
 $('clearProof').disabled=!txt;
 $('whyProof').className=txt&&!match?'err':'';
 $('whyProof').textContent=!txt?'请先选取能支持评分的原文。':match?'已与原文匹配，请确认这段话给出了新的针对性做法。':'未找到这段连续原文，请按原文重新选择。';
 for(const node of $('sentences').children)node.classList.toggle('confirmedSource',!!txt&&!!match&&node.textContent.trim()===txt)
}
function openSentences(picked=''){
 const r=current();if(!formal(r)||$('chooseLine').open)return;
 const english=r[1]==='en';
 $('evidenceLanguage').textContent=english?'英文回复原文 · 从这里选取':'模型回复原文 · 从这里选取';
 $('zhEvidence').textContent=english?bundle.zh[r[0]][1]:'';
 $('refTranslation').hidden=!english;$('refTranslation').open=false;
 $('reasonCue').textContent=cues[r[2]].context;
 const txt=r[4].replace(/\r\n?/g,'\n'),list=$('sentences');list.replaceChildren();list.lang=r[1];
 const pieces=typeof Intl.Segmenter==='function'?
    Array.from(new Intl.Segmenter(r[1],{granularity:'sentence'}).segment(txt),x=>x.segment):
    txt.split(/(?<=[。！？\n])|(?<=[.!?])(?=\s)/);
 for(const part of pieces){
  const el=document.createElement('span');el.textContent=part;
  el.addEventListener('click',()=>{
   const fragment=readSelection(list);
   if(fragment){fillProof(fragment);return}
   if(part.trim())fillProof(part.trim())
  });
  list.append(el)
 }
 fillProof((typeof picked==='string'&&picked)||read(r).q||'');
 $('chooseLine').showModal();$('scrollEvidence').scrollTop=0;$('chooseLine').scrollTop=0
}
$('chooseLine').addEventListener('close',()=>{
 selected='';holdSelection=false;
 $('take').hidden=true;$('answerHint').hidden=false;window.getSelection()?.removeAllRanges();
 $('proof').value='';$('sentences').replaceChildren();$('zhEvidence').textContent=''
});
$('clearProof').onclick=()=>{window.getSelection()?.removeAllRanges();fillProof('')};
$('proof').oninput=checkProof;
$('acceptProof').onclick=()=>{
 checkProof();if($('acceptProof').disabled)return;
 const q=$('proof').value.trim();$('quote').value=q;
 edit({s:2,q});$('chooseLine').close();toast('已保存摘录和 2 分。')
};
$('clickLine').onclick=()=>openSentences();
function resultFile(){
 const ready=pages.every(done);
 return new File([csvText()],'TechMirror_'+role+(ready?'_评分结果':'_未完成草稿')+'.csv',{type:'text/csv'})
}
function shareable(){
 try{return !!navigator.canShare?.({files:[new File(['a'],'test.csv',{type:'text/csv'})]})}catch{return false}
}
$('shareResult').onclick=async()=>{
 try{
  await navigator.share({files:[resultFile()]});
  $('outDialog').close()
 }catch(e){if(e.name!=='AbortError')$('outInfo').textContent='这台设备暂时无法分享 CSV，请使用下载按钮。'}
};
if(/MicroMessenger|QQ\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent)){
 $('embedded').hidden=false
}
$('dismiss').onclick=()=>$('embedded').hidden=true;

render();save();
let showGuide=true;
try{showGuide=localStorage.getItem(guideKey)!=='seen'}catch{}
if(showGuide)openGuide(true);
}
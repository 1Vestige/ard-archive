'use strict';
const $=id=>document.getElementById(id), storage='ard-continuity-v1', labels=['CONTINUITY','IMPOSSIBLE RECORDS','OBSERVATION'];
let answers=[],pages=[],active=-1,busy=false;
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
function norm(s){return s.trim().toUpperCase().replace(/\s+/g,'')}
async function unlock(index,answer){
  const r=RECORDS[index],salt=bytes(r.salt),a=new TextEncoder().encode(norm(answer)),b=new Uint8Array(salt.length+a.length);b.set(salt);b.set(a,salt.length);
  const digest=await crypto.subtle.digest('SHA-256',b),key=await crypto.subtle.importKey('raw',digest,{name:'AES-GCM'},false,['decrypt']);
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(r.nonce)},key,bytes(r.ct));return JSON.parse(new TextDecoder().decode(raw));
}
function save(){try{localStorage.setItem(storage,JSON.stringify(answers))}catch(e){$('status').textContent='NO LOCAL STORAGE · SESSION ONLY'}}
function el(tag,txt){let e=document.createElement(tag);e.textContent=txt;return e}
function nav(){let n=$('nodes'),h=$('history');n.replaceChildren();h.replaceChildren();for(let j=0;j<labels.length;j++){
  let first=j*3,p=el('button',labels[j]);p.disabled=pages.length<=first;p.className=active>=first&&active<first+3?'active':'';p.onclick=()=>show(Math.min(first+2,pages.length-1));n.append(p);
 }for(let i=0;i<pages.length;i++){let p=el('button',String(i+1).padStart(2,'0')+' / '+(i===9?'NULL':pages[i].node)+(i<pages.length-1?' ✓':''));p.className=i===active?'active':'';p.onclick=()=>show(i);h.append(p)}
 $('status').textContent=pages.length===10?'NULL RECORD / VERIFIED':pages.length?'RECOVERY / '+Math.max(0,pages.length-1)+'/9':'NODE 05 / SEALED';
}
function gate(prompt,index){const a=document.createElement('article');a.className='gate';const f=document.createElement('form');let label=el('label',prompt);label.htmlFor='answer';f.append(label);const row=document.createElement('div');row.className='formrow';const input=document.createElement('input');input.id='answer';input.required=true;input.maxLength=40;input.autocomplete='off';input.spellcheck=false;const submit=el('button','Проверить / Verify');submit.type='submit';row.append(input,submit);f.append(row);const feedback=el('p','');feedback.className='feedback';feedback.setAttribute('role','status');f.append(feedback);a.append(f);$('view').append(a);f.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;submit.disabled=true;const answer=norm(input.value);try{const p=await unlock(index,answer);answers.push(answer);pages.push(p);save();show(pages.length-1);$('view').scrollIntoView({block:'start'});}catch(e){feedback.textContent='RECORD MISMATCH / Несовпадение записи';}finally{busy=false;submit.disabled=false;}};}
function show(i){active=i;nav();const v=$('view');v.replaceChildren();if(i===-1){v.innerHTML='<h2>RECOVERY SIGNAL / 05</h2><article><small>18 XI 1998 / 00:01</small><p>Центральный узел не отвечает. Независимый канал восстановлен. Вход — сводный индекс закрытого дела об удалении.</p><p>Enter the final six-digit index of the closed deletion inventory. Physical records remain required.</p></article>';gate('Индекс Act IV / Act IV index',0);return}
 const p=pages[i];v.append(el('small',p.node+' / NODE 05'),el('h2',p.title));const a=document.createElement('article');a.innerHTML=p.body;v.append(a);for(const t of a.querySelectorAll('table')){const w=document.createElement('div');w.className='tablewrap';t.before(w);w.append(t)}
 if(i===0)$('analyse').onclick=drawSpectrum;
 if(i===9)return;
 if(i===pages.length-1){gate(p.prompt,i+1);for(let n=0;n<p.hints.length;n++){const d=document.createElement('details');d.append(el('summary','Подсказка / Hint '+(n+1)),el('p',p.hints[n]));v.append(d)}}else{const b=el('button','Следующая запись / Next record →');b.onclick=()=>show(i+1);v.append(b)}
}
function drawSpectrum(){// Measure energy of the 7 calibrated frequency bands directly from original PCM.
 const raw=bytes(TAPE), dv=new DataView(raw.buffer), fs=dv.getUint32(24,true), channel=+$('channel').value, start=44, stride=4, n=Math.round(fs*.26), count=Math.floor(((raw.length-start)/stride-fs)/n);const c=$('spectrum'),ctx=c.getContext('2d');const left=48,top=16,w=c.width-left-12,h=c.height-top-33,bw=w/count,bh=h/7;ctx.fillStyle='#080d0a';ctx.fillRect(0,0,c.width,c.height);
 for(let r=0;r<7;r++){const freq=2600-r*250,omega=2*Math.PI*freq/fs,coeff=2*Math.cos(omega);for(let col=0;col<count;col++){let s0=0,s1=0,s2=0;const offset=Math.round(fs/2)+col*n;for(let j=0;j<n;j++){let v=dv.getInt16(start+(offset+j)*stride+2*channel,true)/32768;s0=v+coeff*s1-s2;s2=s1;s1=s0;}const amp=Math.sqrt(Math.max(0,s1*s1+s2*s2-coeff*s1*s2))/n;const f=Math.min(1,Math.max(0,(amp-.001)*45));ctx.fillStyle=`rgb(${Math.round(11+f*128)},${Math.round(21+f*205)},${Math.round(14+f*130)})`;ctx.fillRect(left+col*bw,top+r*bh,Math.ceil(bw)-1,Math.ceil(bh)-2);}ctx.fillStyle='#9fac95';ctx.font='12px monospace';ctx.fillText(String(freq),5,top+(r+.6)*bh);}
 ctx.fillStyle='#9fac95';ctx.fillText('0.5 s',left,c.height-8);ctx.fillText('time →',c.width-80,c.height-8);
}
$('reset').onclick=()=>{if(confirm('Сбросить только Act V? / Reset Act V only?')){answers=[];pages=[];save();show(-1)}};
(async()=>{if(!globalThis.crypto?.subtle){$('view').textContent='WebCrypto unavailable. Open via HTTPS or http://localhost (see installation guide).';return}try{const cached=JSON.parse(localStorage.getItem(storage)||'[]');if(Array.isArray(cached))for(let i=0;i<Math.min(cached.length,RECORDS.length);i++){if(typeof cached[i]!=='string')break;try{pages.push(await unlock(i,cached[i]));answers.push(norm(cached[i]))}catch(e){break}}}catch(e){}save();show(pages.length-1)})();

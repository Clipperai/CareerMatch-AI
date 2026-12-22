const $=id=>document.getElementById(id);
const store={get(){try{return localStorage.getItem('cm_gemini_key')}catch{return null}},
 set(v){try{localStorage.setItem('cm_gemini_key',v);return true}catch{return false}},
 del(){try{localStorage.removeItem('cm_gemini_key')}catch{}}};
let pdfjs;
const CDNS=[['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'],
 ['https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js']];
async function getPdfjs(){if(pdfjs)return pdfjs;let err;
 for(const [src,worker] of CDNS){try{await new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=src;sc.onload=res;sc.onerror=()=>rej(Error('CDN load failed'));document.head.append(sc);});
   if(!window.pdfjsLib)throw Error('pdf.js missing');pdfjs=window.pdfjsLib;pdfjs.GlobalWorkerOptions.workerSrc=worker;return pdfjs;}catch(e){err=e;}}
 throw err||Error('pdf.js load failed');}
const zoneMsg=(b,s)=>{$('rzb').textContent=b;$('rzs').textContent=s;$('status').textContent=s;};
async function loadPdf(f){if(!f)return;
 if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf')return zoneMsg('⬆ Drop your resume PDF','Resume PDF only — please upload a .pdf file.');
 if(f.size>10e6)return zoneMsg('⬆ Drop your resume PDF','PDF too large (max 10 MB).');
 zoneMsg('⏳ Reading PDF…',f.name);
 try{const lib=await getPdfjs();
  const doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;let text='';
  for(let i=1;i<=doc.numPages;i++){const c=await (await doc.getPage(i)).getTextContent();text+=c.items.map(x=>x.str).join(' ')+'\n';}
  if(!text.trim())throw Error('no text found (scanned PDF?)');
  $('resume').value=text;zoneMsg('✅ Resume loaded',f.name+' ('+doc.numPages+' page'+(doc.numPages>1?'s':'')+') — click to change');
 }catch(e){$('resume').value='';zoneMsg('⬆ Drop your resume PDF','Could not read PDF: '+String(e.message||e).slice(0,120)+' — click to retry');}}
$('rf').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];await loadPdf(f);e.target.value='';});
const SKILLS=['python','javascript','typescript','java','c++','sql','html','css','react','node','express','flask','django','fastapi','git','github','docker','aws','azure','gcp','linux','rest api','api','mongodb','postgresql','mysql','machine learning','deep learning','nlp','llm','gemini','openai','streamlit','pandas','numpy','tensorflow','pytorch','kubernetes','ci/cd','agile','communication','problem solving','data structures','algorithms','oop','dbms','operating systems','computer networks'];
const found=t=>SKILLS.filter(s=>new RegExp('(^|[^a-z])'+s.replace(/[+]/g,'\\+')+'([^a-z]|$)','i').test(t));
function local(r,j){const R=found(r),J=found(j),m=J.filter(s=>R.includes(s)),x=J.filter(s=>!R.includes(s));
 return{score:J.length?Math.round(m.length/J.length*100):0,matched:m,missing:x,
  gaps:x.length?x.slice(0,3):['No major gaps found'],
  recommendations:x.length?x.slice(0,3).map(s=>`Learn ${s} + build one project using it`):['Tailor resume bullets to this JD']};}
const arr=a=>Array.isArray(a)?a.map(String):a?[String(a)]:[];
function show(d,note){const score=Math.max(0,Math.min(100,Math.round(+d.score)||0));
 $('out').hidden=false;document.querySelector('#out .ring').style.setProperty('--p',score);
 const t0=performance.now();(function tick(t){const k=Math.min(1,(t-t0)/700);$('score').textContent=Math.round(score*k)+'%';if(k<1)requestAnimationFrame(tick);})(t0);
 $('verdict').textContent=score>=80?'Strong match — apply with confidence.':score>=75?'In the target zone — close the small gaps.':score>=50?'Getting there — fix the missing skills below.':'Low match — build the gaps before applying.';
 for(const [id,a] of [['matched',d.matched],['missing',d.missing],['gaps',d.gaps],['recs',d.recommendations]]){
  $(id).innerHTML=(arr(a).length?arr(a):['—']).map(x=>`<li>${x.replace(/[<>&]/g,'')}</li>`).join('');
  $('n-'+id).textContent=arr(a).length?'· '+arr(a).length:'';}
 document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab==='all'));
 document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=false);
 $('status').textContent=note;$('out').scrollIntoView({behavior:'smooth',block:'start'});}
$('go').onclick=async()=>{const resume=$('resume').value.trim(),jd=$('jd').value.trim();
 if(!resume||!jd){$('out').hidden=true;$('empty').hidden=false;
  $('status').textContent='Upload your resume PDF and add the job description.';return resume?$('jd').focus():$('rf').click();}
 $('go').disabled=$('sample').disabled=true;$('empty').hidden=true;$('skel').hidden=false;$('out').hidden=true;$('status').textContent='Analyzing…';
 try{const apiKey=store.get()||undefined;
  const r=await fetch('/.netlify/functions/gemini',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({resume,jd,apiKey})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||('HTTP '+r.status));show(d,'✦ Gemini analysis');}
 catch(e){show(local(resume,jd),store.get()
   ?'Gemini failed ('+String(e.message||e).slice(0,120)+') — local skill match shown.'
   :'Gemini unavailable — add your key in ⚙ Settings. Local skill match shown.');}
 $('go').disabled=$('sample').disabled=false;$('skel').hidden=true;};
$('sample').onclick=()=>{$('resume').value='Python, SQL, Flask, Git, REST API, HTML, CSS, JavaScript. Built AI projects with Gemini.';$('jd').value='Need Python, SQL, Docker, AWS, REST API, React, Git. CI/CD experience preferred.';$('go').click();};
for(const el of document.querySelectorAll('.drop')){el.ondragover=e=>{e.preventDefault();el.classList.add('over')};
 el.ondragleave=e=>{if(!el.contains(e.relatedTarget))el.classList.remove('over')};
 el.ondrop=async e=>{e.preventDefault();el.classList.remove('over');
  if(el.dataset.t==='resume')await loadPdf(e.dataTransfer.files&&e.dataTransfer.files[0]);};}
$('fetchjd').onclick=async()=>{let url=$('jdurl').value.trim();
 if(!url){$('status').textContent='Paste a job link first.';return $('jdurl').focus();}
 if(!/^https?:\/\//i.test(url))url='https://'+url;
 $('fetchjd').disabled=true;$('status').textContent='Fetching job link…';
 try{const r=await fetch('/.netlify/functions/fetch',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||('HTTP '+r.status));
  $('jd').value=d.text;$('status').textContent='✅ Job description loaded from link.';}
 catch(e){$('status').textContent='Fetch failed: '+String(e.message||e).slice(0,160)+' — paste the JD text instead.';}
 $('fetchjd').disabled=false;};
$('jdurl').onkeydown=e=>{if(e.key==='Enter')$('fetchjd').click();};
const keyState=()=>$('keystate').textContent=store.get()?'✅ Key saved in this browser.':'No key saved — Gemini needs your key (or local match runs).';
$('gear').onclick=()=>{$('settings').hidden=!$('settings').hidden;keyState();};
$('savekey').onclick=()=>{const k=$('apikey').value.trim();
 if(!k)return $('keystate').textContent='Paste a key first.';
 if(!store.set(k))return $('keystate').textContent='Browser blocked storage — key not saved.';
 $('apikey').value='';keyState();};
$('apikey').onkeydown=e=>{if(e.key==='Enter')$('savekey').click();};
$('clearkey').onclick=()=>{store.del();$('apikey').value='';keyState();};
for(const b of document.querySelectorAll('.tabs button'))b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=b.dataset.tab!=='all'&&p.dataset.pane!==b.dataset.tab);};

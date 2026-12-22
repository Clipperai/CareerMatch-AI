const $=id=>document.getElementById(id);
for(const [f,t] of [['rf','resume'],['jf','jd']]) $(f).onchange=async e=>{if(e.target.files[0])$(t).value=await e.target.files[0].text()};
const SKILLS=['python','javascript','typescript','java','c++','sql','html','css','react','node','express','flask','django','fastapi','git','github','docker','aws','azure','gcp','linux','rest api','api','mongodb','postgresql','mysql','machine learning','deep learning','nlp','llm','gemini','openai','streamlit','pandas','numpy','tensorflow','pytorch','kubernetes','ci/cd','agile','communication','problem solving','data structures','algorithms','oop','dbms','operating systems','computer networks'];
const found=t=>SKILLS.filter(s=>new RegExp('(^|[^a-z])'+s.replace(/[+]/g,'\\+')+'([^a-z]|$)','i').test(t));
function local(r,j){const R=found(r),J=found(j),m=J.filter(s=>R.includes(s)),x=J.filter(s=>!R.includes(s));
 return{score:J.length?Math.round(m.length/J.length*100):0,matched:m,missing:x,gaps:x.slice(0,3),recommendations:x.slice(0,3).map(s=>`Learn ${s} + build one project using it`)||['Tailor resume bullets to this JD']};}
function show(d,note){$('out').hidden=false;$('score').textContent=d.score+'%';document.querySelector('.ring').style.setProperty('--p',d.score);
 for(const [id,a] of [['matched',d.matched],['missing',d.missing],['gaps',d.gaps],['recs',d.recommendations]])
  $(id).innerHTML=(a?.length?a:['—']).map(x=>`<li>${String(x).replace(/[<>&]/g,'')}</li>`).join('');
 $('status').textContent=note;}
$('go').onclick=async()=>{const resume=$('resume').value.trim(),jd=$('jd').value.trim();
 if(!resume||!jd)return $('status').textContent='Paste both resume and job description.';
 $('go').disabled=true;$('empty').hidden=true;$('skel').hidden=false;$('out').hidden=true;$('status').textContent='Analyzing with Gemini…';
 try{const apiKey=localStorage.getItem('cm_gemini_key')||undefined;const r=await fetch('/.netlify/functions/gemini',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({resume,jd,apiKey})});
  const d=await r.json();if(!r.ok)throw Error(d.error||r.status);show(d,'✦ Gemini analysis');}
 catch(e){show(local(resume,jd),'Gemini unavailable — add your key in ⚙ Settings. Local skill match shown.');}
 $('go').disabled=false;$('skel').hidden=true;};

$('sample').onclick=()=>{$('resume').value='Python, SQL, Flask, Git, REST API, HTML, CSS, JavaScript. Built AI projects with Gemini.';$('jd').value='Need Python, SQL, Docker, AWS, REST API, React, Git. CI/CD experience preferred.';$('go').click()};
for(const el of document.querySelectorAll('.drop')){el.ondragover=e=>{e.preventDefault();el.classList.add('over')};el.ondragleave=()=>el.classList.remove('over');el.ondrop=async e=>{e.preventDefault();el.classList.remove('over');const f=e.dataTransfer.files[0];if(f)$(el.dataset.t).value=await f.text()};}

for(const z of document.querySelectorAll('.zone'))z.onclick=()=>$(z.dataset.f).click();
$('fetchjd').onclick=async()=>{const url=$('jdurl').value.trim();if(!url)return;$('status').textContent='Fetching job link…';try{const r=await fetch('/.netlify/functions/fetch',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})});const d=await r.json();if(!r.ok)throw Error(d.error);$('jd').value=d.text;$('status').textContent='✅ Job description loaded from link.'}catch(e){$('status').textContent='Fetch failed: '+e.message}};
const keyState=()=>$('keystate').textContent=localStorage.getItem('cm_gemini_key')?'✅ Key saved in this browser.':'No key saved — Gemini needs your key (or local match runs).';
$('gear').onclick=()=>{$('settings').hidden=!$('settings').hidden;keyState()};
$('savekey').onclick=()=>{const k=$('apikey').value.trim();if(!k)return;localStorage.setItem('cm_gemini_key',k);$('apikey').value='';keyState()};
$('clearkey').onclick=()=>{localStorage.removeItem('cm_gemini_key');$('apikey').value='';keyState()};
for(const b of document.querySelectorAll('.tabs button'))b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=b.dataset.tab!=='all'&&p.dataset.pane!==b.dataset.tab)};

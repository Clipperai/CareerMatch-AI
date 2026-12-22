exports.handler=async e=>{
 if(e.httpMethod!=='POST')return j(405,{error:'POST only'});
 let b;try{b=JSON.parse(e.body||'{}')}catch{return j(400,{error:'Bad JSON'})}
 const resume=String(b.resume||'').trim().slice(0,20000),jd=String(b.jd||'').trim().slice(0,20000);
 if(!resume||!jd)return j(400,{error:'resume and jd required'});
 // User's own key (sent per-request, never stored/logged); env only as fallback.
 const key=String(b.apiKey||'').trim().slice(0,200)||process.env.GEMINI_API_KEY;
 if(!key)return j(400,{error:'Add your Gemini API key in Settings'});
 const prompt=`Compare resume vs job description. Reply ONLY JSON: {"score":0-100,"matched":[],"missing":[],"gaps":[],"recommendations":[]}. Max 12 items each, short.\nRESUME:\n${resume}\nJD:\n${jd}`;
 try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL||'gemini-2.5-flash'}:generateContent`,{method:'POST',signal:AbortSignal.timeout(20000),headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
  const d=await r.json().catch(()=>({}));if(!r.ok)return j(502,{error:d.error?.message||'Gemini error'});
  const text=d.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');
  if(!text)return j(502,{error:'Gemini returned no result'});
  const o=JSON.parse(text.replace(/^```(?:json)?|```$/gm,'').trim());
  const arr=a=>(Array.isArray(a)?a:[a]).filter(Boolean).map(x=>String(x).slice(0,200)).slice(0,12);
  return j(200,{score:Math.max(0,Math.min(100,Math.round(+o.score)||0)),
   matched:arr(o.matched),missing:arr(o.missing),gaps:arr(o.gaps),recommendations:arr(o.recommendations)});}
 catch(err){return j(502,{error:String(err.message||err).slice(0,200)})}};
const j=(statusCode,o)=>({statusCode,headers:{'content-type':'application/json'},body:JSON.stringify(o)});

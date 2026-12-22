exports.handler=async e=>{
 if(e.httpMethod!=='POST')return j(405,{error:'POST only'});
 let b;try{b=JSON.parse(e.body||'{}')}catch{return j(400,{error:'Bad JSON'})}
 // User's own key (sent per-request, never stored/logged); env only as fallback.
 const key=String(b.apiKey||'').trim().slice(0,200)||process.env.GEMINI_API_KEY;
 if(!key)return j(400,{error:'Add your Gemini API key in Settings'});
 const resume=String(b.resume||'').slice(0,20000),jd=String(b.jd||'').slice(0,20000);
 if(!resume||!jd)return j(400,{error:'resume and jd required'});
 const prompt=`Compare resume vs job description. Reply ONLY JSON: {"score":0-100,"matched":[],"missing":[],"gaps":[],"recommendations":[]}. Max 12 items each, short.\nRESUME:\n${resume}\nJD:\n${jd}`;
 try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL||'gemini-2.5-flash'}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
  const d=await r.json();if(!r.ok)return j(502,{error:d.error?.message||'Gemini error'});
  return j(200,JSON.parse(d.candidates[0].content.parts[0].text));}
 catch(err){return j(502,{error:String(err.message||err)})}};
const j=(statusCode,o)=>({statusCode,headers:{'content-type':'application/json'},body:JSON.stringify(o)});

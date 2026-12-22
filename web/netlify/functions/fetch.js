const dns=require('dns').promises;
const j=(s,o)=>({statusCode:s,headers:{'content-type':'application/json'},body:JSON.stringify(o)});
const priv=ip=>/^(127\.|10\.|192\.168\.|169\.254\.|0\.|::1|fc|fd|fe80)/i.test(ip)||/^172\.(1[6-9]|2\d|3[01])\./.test(ip);
exports.handler=async e=>{
 if(e.httpMethod!=='POST')return j(405,{error:'POST only'});
 let u;try{u=new URL(JSON.parse(e.body||'{}').url)}catch{return j(400,{error:'Invalid URL'})}
 if(!['http:','https:'].includes(u.protocol)||/^(localhost|.*\.local)$/i.test(u.hostname)||priv(u.hostname))return j(400,{error:'Public http/https URL only'});
 try{for(const a of await dns.lookup(u.hostname,{all:true}))if(priv(a.address))return j(400,{error:'Blocked host'})}catch{return j(400,{error:'Cannot resolve host'})}
 try{const r=await fetch(u,{redirect:'follow',signal:AbortSignal.timeout(8000),headers:{'user-agent':'CareerMatchAI/1.0'}});
  if(!r.ok)return j(502,{error:'Site returned '+r.status});
  let t=(await r.text()).slice(0,600000);
  t=t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi,' ').replace(/<[^>]+>/g,' ')
     .replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"')
     .replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim().slice(0,20000);
  if(t.length<50)return j(502,{error:'No readable text on that page (may need login/JS)'});
  return j(200,{text:t});}
 catch(err){return j(502,{error:String(err.message||err)})}};

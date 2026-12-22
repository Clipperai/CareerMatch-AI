const dns=require('dns').promises;
const j=(s,o)=>({statusCode:s,headers:{'content-type':'application/json'},body:JSON.stringify(o)});
const priv=ip=>/^(127\.|10\.|192\.168\.|169\.254\.|0\.|::|fc|fd|fe80)/i.test(ip)
 ||/^172\.(1[6-9]|2\d|3[01])\./.test(ip)||/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip);
async function check(u){ // returns error string or null; run on every redirect hop
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password
  ||!['','80','443'].includes(u.port)
  ||/^(localhost|.*\.local)$/i.test(u.hostname)||priv(u.hostname))
  return 'Public http/https URL only';
 try{for(const a of await dns.lookup(u.hostname,{all:true}))if(priv(a.address))return 'Blocked host';}
 catch{return 'Cannot resolve host';}
 return null;}
exports.handler=async e=>{
 if(e.httpMethod!=='POST')return j(405,{error:'POST only'});
 let u;try{u=new URL(JSON.parse(e.body||'{}').url)}catch{return j(400,{error:'Invalid URL'})}
 try{let r;
  for(let hop=0;;hop++){const bad=await check(u);if(bad)return j(400,{error:bad});
   r=await fetch(u,{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'user-agent':'CareerMatchAI/1.0'}});
   if(![301,302,303,307,308].includes(r.status))break;
   if(hop>=4||!r.headers.get('location'))return j(502,{error:'Too many redirects'});
   u=new URL(r.headers.get('location'),u);}
  if(!r.ok)return j(502,{error:'Site returned '+r.status});
  const ct=r.headers.get('content-type')||'';
  if(ct&&!/text\/html|text\/plain|application\/xhtml/i.test(ct))
   return j(502,{error:'That link is not a readable web page'});
  if(+r.headers.get('content-length')>2e6)return j(502,{error:'Page too large'});
  let t=(await r.text()).slice(0,600000);
  t=t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi,' ').replace(/<[^>]+>/g,' ')
     .replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"')
     .replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim().slice(0,20000);
  if(t.length<50)return j(502,{error:'No readable text on that page (may need login/JS)'});
  return j(200,{text:t});}
 catch(err){return j(502,{error:String(err.message||err).slice(0,200)})}};

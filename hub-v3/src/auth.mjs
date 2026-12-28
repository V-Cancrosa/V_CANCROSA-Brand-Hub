let keysCache;
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),x=>x.charCodeAt(0));
const json=s=>JSON.parse(new TextDecoder().decode(decode(s)));
export async function owner(request,env){
 try{
 const issuer=env.ACCESS_ISSUER, audience=env.ACCESS_AUD, emails=env.OWNER_EMAILS?.split(',').map(x=>x.trim().toLowerCase());
 if(!issuer||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!audience||!emails?.length)return false;
 const token=request.headers.get('Cf-Access-Jwt-Assertion');if(!token)return false;
 const [h,p,s,...rest]=token.split('.');if(rest.length||!s)return false;
 const header=json(h), payload=json(p),now=Date.now()/1000;
 if(header.alg!=='RS256'||typeof header.kid!=='string'||payload.iss!==issuer||!Array.isArray(payload.aud)||!payload.aud.includes(audience)||!Number.isFinite(payload.exp)||payload.exp<=now||!Number.isFinite(payload.iat)||payload.iat>now+60||(payload.nbf&&payload.nbf>now+60)||!emails.includes(String(payload.email).toLowerCase()))return false;
 if(!keysCache||keysCache.issuer!==issuer||keysCache.until<Date.now()||!keysCache.keys.some(k=>k.kid===header.kid)){const r=await fetch(issuer+'/cdn-cgi/access/certs');if(!r.ok)return false;const {keys}=await r.json();keysCache={issuer,keys,until:Date.now()+300000};}
 const jwk=keysCache.keys.find(k=>k.kid===header.kid);if(!jwk)return false;
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),new TextEncoder().encode(h+'.'+p));
 }catch{return false;}
}

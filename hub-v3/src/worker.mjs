import {characters,currencies,cents,reserve,month,planValid,random,hash} from './core.mjs';
import {owner} from './auth.mjs';
import {publicPage,ownerPage,casePage,studioPage} from './generated.mjs';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()'};
const out=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
const html=s=>new Response(s,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
const redirect=()=>new Response(null,{status:303,headers:{...headers,Location:'/'}});
const clean=(v,n)=>{if(typeof v!=='string'||!v.trim()||v.length>n)throw Error('Sprawdź wymagane pola');return v.trim();};
const email=v=>{v=clean(v,254);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))throw Error('Nieprawidłowy e-mail');return v;};
const link=v=>{let u;try{u=new URL(clean(v,1000));}catch{throw Error('Nieprawidłowy link');}if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('Wymagany link HTTP(S)');return u.href;};
const stmt=(db,q,...args)=>db.prepare(q).bind(...args);
const one=(db,q,...args)=>stmt(db,q,...args).first();
const rows=async(db,q,...args)=>(await stmt(db,q,...args).all()).results;
const run=(db,q,...args)=>stmt(db,q,...args).run();
const changed=r=>r.meta.changes>0;
const usedSQL="COALESCE((SELECT SUM(max_pln) FROM offers WHERE month=? AND status IN('accepted','completed')),0)";
const event=(db,id,actor,kind,body)=>stmt(db,'INSERT INTO events(offer_id,actor,kind,body) VALUES(?,?,?,?)',id,actor,kind,body);
async function body(req){if(!req.headers.get('Content-Type')?.startsWith('application/json'))throw Error('Wymagany JSON');const text=await req.text();if(text.length>20000)throw Error('Za długie zapytanie');return JSON.parse(text);}
async function turnstile(req,env,b){if(!env.TURNSTILE_SECRET||!b.challenge) return false;const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:b.challenge,remoteip:req.headers.get('CF-Connecting-IP')||''})});const data=await r.json();return data.success===true&&data.hostname===new URL(req.url).hostname;}
export default {async fetch(req,env){const u=new URL(req.url),p=u.pathname,method=req.method,db=env.DB;
 const secret=env.PRIVATE_PATH;const privateRoot=secret&&/^\/[A-Za-z0-9_-]{20,100}$/.test(secret)?secret:null;
 try{
 if(method==='POST'&&req.headers.get('Origin')!==u.origin)return out({error:'Nieprawidłowe źródło żądania'},403);
 if(method==='GET'&&p==='/')return html(publicPage.replaceAll('__TURNSTILE_SITE_KEY__',/^[A-Za-z0-9_-]+$/.test(env.TURNSTILE_SITE_KEY||'')?env.TURNSTILE_SITE_KEY:''));
 if(method==='GET'&&p==='/case')return html(casePage);
 if(privateRoot&&(p===privateRoot||p.startsWith(privateRoot+'/'))){
 if(!await owner(req,env))return redirect();
 const sub=p.slice(privateRoot.length);
 if(method==='GET'&&sub==='')return html(ownerPage);
 if(method==='GET'&&sub==='/studio')return html(studioPage);
 if(!db)return out({error:'Baza nieaktywna'},503);
 const m=month();
 if(method==='GET'&&sub==='/api'){return out({month:m,budget:await one(db,'SELECT * FROM budget WHERE month=?',m),used:(await one(db,'SELECT '+usedSQL+' AS total',m)).total,rates:await rows(db,'SELECT * FROM rates'),offers:await rows(db,'SELECT id,nick,email,portfolio,fursona,idea,currency,amount,kind,rate,max_pln,month,status,created FROM offers ORDER BY created DESC LIMIT 200'),leads:await rows(db,'SELECT * FROM leads ORDER BY id DESC LIMIT 100')});}
 if(method==='POST'&&sub==='/api/settings'){const b=await body(req),cap=cents(b.cap);if(b.open&&(!env.TURNSTILE_SECRET||!env.TURNSTILE_SITE_KEY))return out({error:'Najpierw skonfiguruj ochronę formularzy'},409);const r=await run(db,'INSERT INTO budget(month,cap,open) SELECT ?,?,? WHERE ?>='+usedSQL+' ON CONFLICT(month) DO UPDATE SET cap=excluded.cap,open=excluded.open',m,cap,b.open?1:0,cap,m);return changed(r)?out({ok:true}):out({error:'Limit niższy niż zajęty budżet'},409);}
 if(method==='POST'&&sub==='/api/rate'){const b=await body(req);if(!currencies.includes(b.currency)||b.currency==='PLN')throw Error('Nieprawidłowa waluta');if(typeof b.rate!=='string'||!/^\d{1,3}(\.\d{1,6})?$/.test(b.rate))throw Error('Nieprawidłowy kurs');const rate=Math.round(Number(b.rate)*1e6);if(rate<=0)throw Error('Nieprawidłowy kurs');await run(db,'INSERT INTO rates(currency,pln_micros) VALUES(?,?) ON CONFLICT(currency) DO UPDATE SET pln_micros=excluded.pln_micros,updated=CURRENT_TIMESTAMP',b.currency,rate);return out({ok:true});}
 if(sub.startsWith('/api/offer/')){const id=sub.split('/')[3],offer=await one(db,'SELECT * FROM offers WHERE id=?',id);if(!offer)return out({error:'Brak sprawy'},404);if(method==='GET')return out(await detail(db,offer,true));const b=await body(req);
 if(b.action==='accept'){const r=await run(db,"UPDATE offers SET status='accepted' WHERE id=? AND status='pending' AND month=? AND max_pln+"+usedSQL+" <= COALESCE((SELECT cap FROM budget WHERE month=?),0)",id,m,m,m);return changed(r)?out({ok:true}):out({error:'Brak dostępnego budżetu lub oferta z innego miesiąca'},409);}
 if(b.action==='reject'){await run(db,"UPDATE offers SET status='rejected' WHERE id=? AND status='pending'",id);return out({ok:true});}
 if(b.action==='complete'){await run(db,"UPDATE offers SET status='completed' WHERE id=? AND status='accepted'",id);return out({ok:true});}
 if(b.action==='approve-plan'){const r=await db.batch([stmt(db,"UPDATE plans SET approved=1 WHERE offer_id=? AND version=? AND approved=0 AND EXISTS(SELECT 1 FROM offers WHERE id=? AND status='accepted')",id,b.version,id),stmt(db,"INSERT INTO events(offer_id,actor,kind,body) SELECT ?,'owner','plan-approved',? WHERE changes()>0",id,String(b.version))]);return changed(r[0])?out({ok:true}):out({error:'Plan zmienił się lub jest zatwierdzony'},409);}
 if(b.action==='message'){await event(db,id,'owner','message',clean(b.text,4000)).run();return out({ok:true});}
 if(b.action==='milestone'){const stage=clean(b.stage,30);const state=clean(b.state,30);const plan=await one(db,'SELECT * FROM plans WHERE offer_id=? AND approved=1',id);if(!plan||offer.status!=='accepted'||!JSON.parse(plan.json).some(x=>x.name===stage)||!['received','paid'].includes(state))throw Error('Nieprawidłowy etap');await event(db,id,'owner','milestone',stage+': '+state).run();return out({ok:true});}
 if(b.action==='payment'){const text=clean(b.text,500);if(!['accepted','completed'].includes(offer.status))throw Error('Sprawa nie jest zaakceptowana');await event(db,id,'owner','payment-note',text).run();return out({ok:true});}
 }
 return out({error:'Nie znaleziono'},404);}
 if(p.startsWith('/api/')&&!db)return out({error:'Formularze jeszcze nieaktywne'},503);
 if(method==='POST'&&(p==='/api/offer'||p==='/api/business')){const b=await body(req);if(!await turnstile(req,env,b))return out({error:'Weryfikacja formularza nieudana'},403);
 if(p==='/api/business'){await run(db,'INSERT INTO leads(email,name,body) VALUES(?,?,?)',email(b.email),clean(b.name,120),clean(b.idea,5000));return out({ok:true});}
 const amount=cents(b.amount);if(!amount||!currencies.includes(b.currency)||!characters.includes(b.fursona)||!['fixed','estimate'].includes(b.kind))throw Error('Nieprawidłowe dane oferty');const m=month(),rate=await one(db,'SELECT * FROM rates WHERE currency=?',b.currency);if(!rate||(b.currency!=='PLN'&&Date.now()-Date.parse(rate.updated.replace(' ','T')+'Z')>7*86400000))return out({error:'Waluta niedostępna'},409);const max=reserve(amount,rate.pln_micros,b.kind),id=crypto.randomUUID(),token=random();
 const r=await run(db,'INSERT INTO offers(id,token_hash,nick,email,portfolio,fursona,idea,currency,amount,kind,rate,max_pln,month) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM budget WHERE month=? AND open=1 AND cap>='+usedSQL+'+?)',id,await hash(token),clean(b.nick,100),email(b.email),link(b.portfolio),b.fursona,clean(b.idea,5000),b.currency,amount,b.kind,rate.pln_micros,max,m,m,m,max);
 if(!changed(r))return out({error:'Obecnie nie możemy przyjąć tej oferty.'},409);return out({url:'/case#'+token},201);}
 if(p==='/api/case'){const token=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];if(!token)return out({error:'Brak dostępu'},401);const o=await one(db,'SELECT * FROM offers WHERE token_hash=?',await hash(token));if(!o)return out({error:'Brak dostępu'},401);if(method==='GET')return out(await detail(db,o,false));if(method==='POST'){const b=await body(req);if(b.action==='message'){await event(db,o.id,'artist','message',clean(b.text,4000)).run();return out({ok:true});}
 if(b.action==='milestone'){const stage=clean(b.stage,30);const plan=await one(db,'SELECT * FROM plans WHERE offer_id=? AND approved=1',o.id);if(!plan||o.status!=='accepted'||!JSON.parse(plan.json).some(x=>x.name===stage))throw Error('Nieprawidłowy etap');await event(db,o.id,'artist','milestone',stage+': submitted').run();return out({ok:true});}
 if(b.action==='plan'){if(o.status!=='accepted')throw Error('Najpierw akceptacja oferty');const plan=JSON.stringify(planValid(b.items,o));const r=await db.batch([stmt(db,"INSERT INTO plans(offer_id,json) SELECT ?,? WHERE EXISTS(SELECT 1 FROM offers WHERE id=? AND status='accepted') ON CONFLICT(offer_id) DO UPDATE SET json=excluded.json,version=plans.version+1 WHERE plans.approved=0",o.id,plan,o.id),stmt(db,"INSERT INTO events(offer_id,actor,kind,body) SELECT ?,'artist','plan',? WHERE changes()>0",o.id,plan)]);return changed(r[0])?out({ok:true}):out({error:'Plan został zatwierdzony lub sprawa zamknięta'},409);}}}
 return redirect();
 }catch(e){if(e instanceof SyntaxError)return out({error:'Nieprawidłowy JSON'},400);if(e.message&&/^(Nieprawidłow|Sprawdź|Wymagan|Za długie|Wybierz|Kwota|Suma|Najpierw|Sprawa)/.test(e.message))return out({error:e.message},400);console.error('Hub request failed');return out({error:'Błąd serwera'},500);}
}};
async function detail(db,o,admin){const {token_hash,email,rate,max_pln,...safe}=o;return {offer:admin?{...safe,email,rate,max_pln}:safe,events:await rows(db,'SELECT actor,kind,body,created FROM events WHERE offer_id=? ORDER BY id',o.id),plan:await one(db,'SELECT json,version,approved FROM plans WHERE offer_id=?',o.id)};}

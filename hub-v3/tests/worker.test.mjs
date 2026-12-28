import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../src/worker.mjs';
function d1(){const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../migrations/0001.sql',import.meta.url),'utf8'));return {prepare(sql){return {bind(...args){const s=db.prepare(sql);return {first:async()=>s.get(...args)||null,all:async()=>({results:s.all(...args)}),run:async()=>({meta:{changes:s.run(...args).changes}})}}}},async batch(stmts){db.exec('BEGIN');try{const results=[];for(const s of stmts)results.push(await s.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}}}
test('worker: public, authenticated admin, commission, artist isolation and audit',async()=>{
 const origin='https://hub.example.com',path='/private_test_12345678901234567890',issuer='https://test.cloudflareaccess.com',aud='test-aud',email='owner@example.com';
 const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk=await crypto.subtle.exportKey('jwk',pair.publicKey);jwk.kid='test';
 const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url'),now=Math.floor(Date.now()/1000);
 const unsigned=enc({alg:'RS256',kid:'test'})+'.'+enc({iss:issuer,aud:[aud],email,iat:now,exp:now+60});
 const signature=Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(unsigned))).toString('base64url'),jwt=unsigned+'.'+signature;
 const original=globalThis.fetch;
 globalThis.fetch=async url=>{if(url===issuer+'/cdn-cgi/access/certs')return Response.json({keys:[jwk]});if(String(url).includes('turnstile'))return Response.json({success:true,hostname:'hub.example.com'});throw Error('unexpected network')};
 try{
 const env={DB:d1(),PRIVATE_PATH:path,ACCESS_ISSUER:issuer,ACCESS_AUD:aud,OWNER_EMAILS:email,TURNSTILE_SECRET:'mock',TURNSTILE_SITE_KEY:'mock'};
 const call=(p,{body,admin=false,token,originHeader=origin}={})=>worker.fetch(new Request(origin+p,{method:body===undefined?'GET':'POST',headers:{...(admin?{'Cf-Access-Jwt-Assertion':jwt}:{}),...(token?{Authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'Content-Type':'application/json',Origin:originHeader})},body:body===undefined?undefined:JSON.stringify(body)}),env);
 assert.equal((await call('/')).status,200);
 assert.equal((await call(path+'/studio')).status,303);
 assert.equal((await call('/studio')).status,303);
 assert.equal((await call(path+'/studio',{admin:true})).status,200);
 assert.equal((await call(path+'/api/settings',{admin:true,body:{cap:'100',open:true},originHeader:'https://evil.example'})).status,403);
 assert.equal((await call(path+'/api/settings',{admin:true,body:{cap:'100',open:true}})).status,200);
 const proposal={nick:'test',email:'artist@example.com',portfolio:'https://example.com',fursona:'Vince',idea:'Test',currency:'PLN',amount:'60',kind:'estimate',challenge:'mock'};
 assert.equal((await call('/api/offer',{body:{...proposal,amount:'90'}})).status,409);
 const first=await (await call('/api/offer',{body:proposal})).json(),second=await (await call('/api/offer',{body:proposal})).json();
 assert.ok(first.url&&second.url);const token=first.url.split('#')[1];
 const data=await (await call(path+'/api',{admin:true})).json();assert.equal(data.offers.length,2);
 const id=(await (await call('/api/case',{token})).json()).offer.id,other=data.offers.find(x=>x.id!==id).id;
 assert.equal((await call('/api/case',{token:'a'.repeat(64)})).status,401);
 assert.equal((await call(path+'/api/offer/'+id,{admin:true,body:{action:'accept'}})).status,200);
 assert.equal((await call(path+'/api/offer/'+other,{admin:true,body:{action:'accept'}})).status,409);
 assert.equal((await call('/api/case',{token,body:{action:'plan',items:[{name:'Upfront',amount:'20'},{name:'Finish',amount:'52'}]}})).status,200);
 let d=await (await call('/api/case',{token})).json();assert.equal(d.plan.approved,0);assert.equal(d.events.filter(e=>e.kind==='plan').length,1);assert.equal(d.offer.max_pln,undefined);assert.equal(d.offer.email,undefined);
 assert.equal((await call(path+'/api/offer/'+id,{admin:true,body:{action:'approve-plan',version:d.plan.version}})).status,200);
 assert.equal((await call('/api/case',{token,body:{action:'milestone',stage:'Finish'}})).status,200);
 assert.equal((await call('/api/case',{token,body:{action:'message',text:'hello'}})).status,200);
 d=await (await call('/api/case',{token})).json();assert.equal(d.plan.approved,1);assert.equal(d.events.filter(e=>e.kind==='message').length,1);
 }finally{globalThis.fetch=original}
});

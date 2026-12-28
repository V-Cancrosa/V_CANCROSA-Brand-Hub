export const characters=['Vince','Chip','Ragnar','Toro','Myr','Zarin'];
export const currencies=['PLN','EUR','USD','GBP'];
export const stages=['Upfront','Lineart','Color','Shading','Finish'];
export function cents(v){ if(typeof v!=='string' || !/^\d{1,7}(\.\d{1,2})?$/.test(v)) throw Error('Nieprawidłowa kwota'); const [a,b='']=v.split('.'); return Number(a)*100+Number(b.padEnd(2,'0')); }
export function reserve(amount,rate,kind){return Number((BigInt(amount)*BigInt(rate)*BigInt(kind==='estimate'?120:100)+99999999n)/100000000n);}
export function month(now=new Date()){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit'}).formatToParts(now);return p.find(i=>i.type==='year').value+'-'+p.find(i=>i.type==='month').value;}
export function planValid(items,offer){if(!Array.isArray(items)||items.length<1||items.length>5)throw Error('Wybierz etapy');let total=0;const used=new Set;const normalized=items.map(x=>{if(!stages.includes(x.name)||used.has(x.name))throw Error('Nieprawidłowy etap');used.add(x.name);const amount=cents(x.amount);if(!amount)throw Error('Kwota musi być dodatnia');total+=amount;return {name:x.name,amount};});if(offer.kind==='fixed' && total!==offer.amount)throw Error('Suma musi być równa zaakceptowanej cenie');if(offer.kind==='estimate' && BigInt(total)*100n>BigInt(offer.amount)*120n)throw Error('Suma przekracza limit 120%');return normalized;}
export const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
export const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');

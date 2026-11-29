import {normalize} from './core.js';
function contains(text,terms){const n=normalize(text);return (terms||[]).some(term=>{const t=normalize(term);return /^[a-z ]+$/.test(t)?new RegExp('(?:^|\\s)'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|\\s)').test(n):n.includes(t);});}
export function billActionIntent(question,stage,contact,pack){
 const t=pack.billActions||{};const context=['choose','handoff'].includes(stage);const name=normalize(contact.name||'Ravi');const mentioned=normalize(question).includes(name)||contains(question,t.contactAliases);
 const sms=contains(question,t.sms),call=contains(question,t.call);const denyCall=contains(question,t.negateCall),denySms=contains(question,t.negateSms);
 if((context||mentioned)&&sms&&!denySms)return mentioned||(t.genericSms||[]).some(x=>normalize(x)===normalize(question))?'sms':'offer';
 if((context||mentioned)&&call&&!denyCall)return mentioned||(t.genericCall||[]).some(x=>normalize(x)===normalize(question))?'call':'offer';
 if((context||mentioned)&&(denyCall||denySms))return 'cancel';
 if(context&&pack.commands.no.some(w=>normalize(w)===normalize(question)))return 'cancel';
 if(context&&pack.commands.yes.some(w=>normalize(w)===normalize(question)))return 'offer';
 if(mentioned&&contains(question,t.delegate))return 'offer';
 return null;
}
export function normalizedPhone(value){let p=String(value||'').replace(/[\s().-]/g,'');if(/^\d{10}$/.test(p))p='+91'+p;if(!/^\+[1-9]\d{7,14}$/.test(p))return null;return p;}
export function callURL(phone){const p=normalizedPhone(phone);if(!p)throw Error('A valid contact number is required.');return 'tel:'+p;}
export function smsURL(phone,message){const p=normalizedPhone(phone);if(!p)throw Error('A valid contact number is required.');return 'sms:'+p+'?body='+encodeURIComponent(message);}
export function billMessage(doc,contact,pack,origin){
 const sample=doc.sample;const fields=sample?{amount:sample.amount,due:sample.due}:{amount:doc.fields?.amount,due:doc.fields?.due_date};
 const link=sample?.id==='electricity'?new URL('/sample-bill.pdf',origin).href:'';
 return (sample?pack.ui.fictionalSample+' · ':'')+pack.ui.billMessage.replace('{name}',contact.name).replace('{amount}',fields.amount||pack.ui.unknown).replace('{date}',fields.due||pack.ui.unknown)+(link?'\n'+pack.ui.billCopy+': '+link:'');
}

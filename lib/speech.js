export function matchingVoice(voices,code){
 const locale=v=>v.lang.toLowerCase().replaceAll('_','-');
 return voices.find(v=>locale(v)===code+'-in')||voices.find(v=>locale(v).split('-')[0]===code);
}
export function createSpeechPlayer({synth,Utterance,onState=()=>{}}){
 let last=null,pending=null,current=null;
 function stop(){pending=null;current=null;synth?.cancel();}
 function speak(text,code,rate=.9){
  stop();last={text,code,rate};const voice=matchingVoice(synth?.getVoices()||[],code);
  if(!synth||!voice){pending=synth?last:null;onState({state:'missing',code});return false;}
  const u=new Utterance(text);u.lang=voice.lang;u.voice=voice;u.rate=rate;current=u;
  const update=(state,error)=>{if(current===u)onState({state,error,code,voice});};
  u.onstart=()=>update('playing');u.onend=()=>{update('ended');if(current===u)current=null;};
  u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))update('error',e.error);};
  onState({state:'queued',code,voice});
  try{if(synth.paused)synth.resume();synth.speak(u);}catch{update('error','synthesis-failed');return false;}
  return u;
 }
 return {speak,stop,repeat:()=>last&&speak(last.text,last.code,last.rate),voicesChanged(){if(pending){const p=pending;if(matchingVoice(synth.getVoices(),p.code))speak(p.text,p.code,p.rate);}}};
}

import {createSpeechPlayer,matchingVoice} from '/speech.js';
import {billActionIntent,normalizedPhone,callURL,smsURL,billMessage} from '/bill-actions.js';
import {localizeInterface} from '/i18n.js';
import {commandFor,detectLanguage,sampleReply,inputSource,validateResult,spokenReply,requestedLanguage} from '/core.js';
const $=id=>document.getElementById(id);
const [packs,samples]=await Promise.all([fetch('/packs.json').then(r=>r.json()),fetch('/samples.json').then(r=>r.json())]);
let saved={};try{saved=JSON.parse(localStorage.getItem('accesssaathi.preferences')||'{}');}catch{}
const state={language:saved.language||'auto',lastLanguage:saved.lastLanguage||'en',theme:saved.theme||'light',rate:saved.rate||.9,large:saved.large!==false,document:null,result:null,turns:[],busy:false,pending:false,confirmed:false,timer:null,controller:null,version:0,source:'Typed or keyboard input',voices:[],stream:null,cameraTimer:null,cameraGeneration:0,lastGuidance:0,lastQuestion:null,lastSpoken:null,utterance:null};
let contactPhone='';try{contactPhone=JSON.parse(localStorage.getItem('accesssaathi.family-contact')||'{}').phone||'';}catch{}
state.contact={name:'Ravi',phone:contactPhone};state.taskStage='idle';state.handoffToken=0;state.sampleBillFile=null;
fetch('/sample-bill.pdf').then(r=>r.blob()).then(blob=>{state.sampleBillFile=new File([blob],'sample-electricity-bill.pdf',{type:'application/pdf'});}).catch(()=>{});
function persist(){try{localStorage.setItem('accesssaathi.preferences',JSON.stringify({language:state.language,lastLanguage:state.lastLanguage,theme:state.theme,rate:state.rate,large:state.large}));}catch{}}
const lang=()=>state.language==='auto'?state.lastLanguage:state.language;
const pack=()=>packs[lang()]||packs.en;
const ui=key=>pack().ui[key]||packs.en.ui[key]||key;
function focusQuestion(){if(!$('setup').open&&!$('camera-dialog').open&&!($('settings').hidden===false)) $('question').focus({preventScroll:true});}
function status(text){$('status').textContent=text;}
function feedback(text){status(text);$('status').dataset.spokenFeedback=text;speak(text);}
function documentReady(){feedback(ui('documentReady'));focusQuestion();}
function theme(value){state.theme=value;document.documentElement.dataset.theme=value;for(const prefix of ['theme','setup'])for(const name of ['light','dark'])$(prefix+'-'+name).setAttribute('aria-pressed',String(name===value));persist();}
function localize(){localizeInterface(document,pack(),packs);$('confirm-text').textContent=ui('confirm');$('confirm-text').lang=lang();$('input-state').textContent=ui(state.busy?'reading':'readyShort');if(!state.document)status(ui('ready'));for(const button of $('sample-list').children){const sample=samples.find(s=>s.id===button.dataset.sample);if(sample)button.textContent=ui(sample.id+'Title');}if(state.document){const doc=state.document;$('document-meta').textContent=(doc.sample?ui('fictionalSample'):ui('document'))+' · '+(doc.sample?ui(doc.sample.id+'Title'):doc.name);$('document-meta').lang=lang();}voiceCheck();}
function refreshVoices(){state.voices=window.speechSynthesis?.getVoices()||[];voiceCheck();speechPlayer.voicesChanged();}
function voiceFor(code){return matchingVoice(state.voices,code);}
function voiceCheck(){const v=voiceFor(lang());$('voice-status').classList.toggle('warning',!v);$('voice-status').textContent=v?`${ui('deviceVoice')}: ${v.name} · ${v.lang}`:ui('noVoice');$('voice-list').textContent='Available language voices: '+([...new Set(state.voices.map(v=>v.lang))].join(', ')||'None reported yet.');}
const speechPlayer=createSpeechPlayer({synth:window.speechSynthesis,Utterance:window.SpeechSynthesisUtterance,onState:event=>{
 const tamil=event.code==='ta',hindi=event.code==='hi';
 const messages={
  missing:tamil?'தமிழ் குரல் கிடைக்கவில்லை. சாதனத்தில் தமிழ் குரலை நிறுவி, மறுபடியும் படி அழுத்துங்க.':hindi?'हिंदी की आवाज़ उपलब्ध नहीं है। डिवाइस में हिंदी आवाज़ जोड़ें और फिर से पढ़ें दबाएँ।':'No voice is available for this language. Add a device voice, then press Read aloud again.',
  queued:tamil?'குரல் தயாராகிறது. சத்தம் வரவில்லை என்றால் மறுபடியும் படி அழுத்துங்க.':hindi?'आवाज़ तैयार हो रही है। सुनाई न दे तो फिर से पढ़ें दबाएँ।':'Preparing speech. If silent, press Read aloud again.',
  playing:tamil?'தமிழில் படிக்கிறது.':hindi?'हिंदी में पढ़ रहा है।':'Reading aloud.',
  ended:tamil?'படித்து முடித்தது.':hindi?'पढ़ना पूरा हुआ।':'Finished reading.',
  error:tamil?'குரலை இயக்க முடியவில்லை. மறுபடியும் படி அழுத்துங்க.':hindi?'आवाज़ नहीं चल सकी। फिर से पढ़ें दबाएँ।':'Speech could not play. Press Read aloud again.'};
 $('speech-status').textContent=messages[event.state];$('speech-status').dataset.state=event.state;$('speech-status').dataset.error=event.error||'';
 if(event.error)$('speech-status').textContent+=' ('+event.error+')';
 if(event.voice)$('voice-status').textContent=`${ui('deviceVoice')}: ${event.voice.name} · ${event.voice.lang}`;
 if(event.state==='playing')signal();
}});
function stopSpeech(){speechPlayer.stop();state.utterance=null;}
function speak(text,code=lang()){
 state.lastSpoken=text;state.lastSpokenLanguage=code;
 const utterance=speechPlayer.speak(text,code,state.rate);state.utterance=utterance||null;return !!utterance;
}
function signal(){try{navigator.vibrate?.(35);const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=new A();const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=660;g.gain.value=.025;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.06);o.onended=()=>c.close();}catch{}}
function busy(value){state.busy=value;document.body.classList.toggle('busy',value);$('input-state').textContent=value?ui('reading'):ui('readyShort');for(const id of ['camera','upload','use-sms'])$(id).disabled=value;}
function cancelTimer(){clearTimeout(state.timer);state.timer=null;$('cancel-submit').hidden=true;$('input-state').textContent=state.busy?ui('reading'):ui('readyShort');}
function setDocument(doc){state.taskStage='idle';$('task-view').hidden=true;state.document=doc;state.pending=false;state.confirmed=false;state.result=null;state.lastQuestion=null;$('answer-view').hidden=true;$('confirm-action').hidden=true;$('share-ready').hidden=true;$('document-meta').hidden=false;$('document-meta').textContent=(doc.sample?ui('fictionalSample'):ui('document'))+' · '+(doc.sample?ui(doc.sample.id+'Title'):doc.name);$('new-document').hidden=false;$('capture-actions').hidden=true;$('sample-drawer').hidden=true;$('sms-panel').hidden=true;$('samples').setAttribute('aria-expanded','false');}
function renderResult(result,question,source){document.querySelector('.reader').scrollTop=0;state.result=result;state.lastLanguage=packs[result.language]?result.language:lang();persist();localize();$('answer-view').hidden=false;$('answer-kind').textContent=ui(result.intent.name);$('key-answer').textContent=result.key_answer;$('answer').textContent=result.answer;$('answer').lang=state.lastLanguage;document.querySelector('.reader').classList.toggle('scam',result.intent.name==='scam_check');state.pending=result.intent.name==='share_summary'&&result.intent.requires_confirmation;state.confirmed=false;$('confirm-action').hidden=!state.pending;$('share-ready').hidden=true;$('last-question').textContent=source==='Automatic document read'?ui('explain'):question;$('input-state').textContent=ui('readyShort');state.turns.unshift({question,input_source:source,detected_language:result.language,language_status:packs[result.language]?.status||'unknown',...result});renderJudge();status(ui(result.source==='sample'?'offlineAnswer':'liveAnswer'));const spoken=source==='Language change'?result.answer:spokenReply(question,result.answer,packs[result.language]||pack());$('answer').dataset.spokenReply=spoken;speak(spoken,result.language);focusQuestion();}
function renderJudge(){const root=$('judge-turns');root.replaceChildren();if(!state.turns.length){root.textContent='No turns yet.';return;}for(const [i,turn]of state.turns.entries()){const details=document.createElement('details');details.className='turn';const summary=document.createElement('summary');summary.textContent=`Turn ${state.turns.length-i} · ${turn.detected_language} · ${turn.source} · ${turn.input_source}`;const pre=document.createElement('pre');pre.textContent=JSON.stringify(turn,null,2);details.append(summary,pre);root.append(details);}}
function confirm(value){if(!state.pending){status(ui('noAction'));speak(ui('noAction'));focusQuestion();return;}state.pending=false;$('confirm-action').hidden=true;state.confirmed=value;$('share-ready').hidden=!value;status(ui(value?'prepared':'cancelled'));speak(ui(value?'prepared':'cancelled'));if(value)signal();focusQuestion();}
async function submit(forcedQuestion,automatic=false){
 cancelTimer();const question=(forcedQuestion??$('question').value).trim();if(!question)return;const source=automatic?'Language change':state.source;$('question').value='';
 const wantedLanguage=!automatic?requestedLanguage(question,packs):null;if(wantedLanguage!==null){selectLanguage(wantedLanguage);return;}
 const billAction=state.document&&!automatic?billActionIntent(question,state.taskStage,state.contact,pack()):null;if(billAction){handleBillAction(billAction,question);return;}
 const command=commandFor(question,packs);
 if(command){if(command==='stop'){state.controller?.abort();state.version++;busy(false);stopSpeech();status(ui('stopped'));focusQuestion();return;}if(command==='repeat'){if(state.lastSpoken)speak(state.lastSpoken,state.lastSpokenLanguage);else feedback(ui('noDocument'));focusQuestion();return;}if(command==='slower'||command==='faster'){state.rate=Math.max(.6,Math.min(1.4,state.rate+(command==='slower'?-.1:.1)));$('speech-rate').value=state.rate;$('speed-value').textContent=state.rate.toFixed(1)+'×';persist();speak(ui('speedChanged').replace('{rate}',state.rate.toFixed(1))+' '+(state.result?.answer||''));return;}if(command==='yes'||command==='no'){confirm(command==='yes');return;}}
 if(state.busy){$('question').value=question;status('Still reading. Your next question is kept in the box. Press Enter when ready.');return;}
 if(!state.document){status(ui('noDocument'));speak(ui('noDocument'));focusQuestion();return;}
 $('task-view').hidden=true;state.taskStage='idle';if(!automatic)state.lastQuestion=question;state.pending=false;$('confirm-action').hidden=true;state.confirmed=false;$('share-ready').hidden=true;stopSpeech();busy(true);status(ui('reading'));const version=++state.version;state.controller=new AbortController();
 const detected=automatic?lang():detectLanguage(question,state.language,state.lastLanguage);state.lastLanguage=detected;persist();localize();
 try{
 let result;const sample=state.document.sample;
 if(sample&&$('sample-mode').checked&&['hi','ta','en'].includes(detected)){result=sampleReply(question,sample,detected,packs[detected]);}
 else {const response=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,language:state.language,previous_language:state.lastLanguage,document:state.document,history:state.turns.slice(0,4).map(t=>({question:t.question,answer:t.answer})),today:new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'})}),signal:state.controller.signal});const json=await response.json();if(!response.ok)throw Error(json.error||'Document reading failed. Please try again.');result=validateResult(json);}
 if(version!==state.version)return;busy(false);renderResult(result,question,source);
 }catch(error){if(version!==state.version)return;busy(false);if(error.name!=='AbortError'){feedback(ui('readFailed'));state.lastError=error.message;$('answer-view').hidden=!!state.result?false:true;}focusQuestion();}
}
$('question').addEventListener('input',event=>{state.handoffToken++;cancelTimer();state.source=inputSource(event);if(event.isComposing||!$('question').value.trim())return;stopSpeech();$('input-state').textContent=ui('sending');$('cancel-submit').hidden=false;state.timer=setTimeout(()=>submit(),1500);});
$('question').addEventListener('compositionstart',cancelTimer);$('question').addEventListener('compositionend',()=>{$('question').dispatchEvent(new InputEvent('input',{inputType:'insertCompositionText'}));});
$('question').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();submit();}if(event.key==='Escape'){cancelTimer();stopSpeech();}});
$('flow-start').onclick=()=>{cancelTimer();focusQuestion();feedback(ui('flowReady'));};
$('cancel-submit').onclick=()=>{cancelTimer();focusQuestion();};
$('repeat').onclick=()=>{if(state.lastSpoken)speak(state.lastSpoken,state.lastSpokenLanguage);else feedback(ui('noDocument'));};$('stop').onclick=()=>{state.controller?.abort();state.version++;busy(false);stopSpeech();status(ui('stopped'));focusQuestion();};
$('confirm-yes').onclick=()=>confirm(true);$('confirm-no').onclick=()=>confirm(false);
$('share-ready').onclick=async()=>{if(!state.confirmed||!state.result)return;const result=state.turns.find(t=>t.intent.name!=='share_summary')||state.result;const text=result.answer;try{if(navigator.share){await navigator.share({title:'AccessSaathi explanation',text});feedback(ui('shareClosed'));}else{await navigator.clipboard.writeText(text);feedback(ui('copyDone'));}signal();}catch(error){feedback(ui(error.name==='AbortError'?'cancelled':'shareFailed'));}focusQuestion();};
$('new-document').onclick=()=>{state.controller?.abort();state.version++;busy(false);stopSpeech();state.document=null;state.taskStage='idle';$('task-view').hidden=true;state.lastQuestion=null;$('last-question').textContent='';state.result=null;state.pending=false;state.confirmed=false;for(const id of ['answer-view','document-meta','new-document','share-ready','confirm-action'])$(id).hidden=true;$('capture-actions').hidden=false;document.querySelector('.reader').classList.remove('scam');document.querySelector('.reader').scrollTop=0;feedback(ui('noDocument'));focusQuestion();};
function toggle(id,button){cancelTimer();const open=$(id).hidden;$(id).hidden=!open;$(button).setAttribute('aria-expanded',String(open));if(open)$(id).scrollIntoView({block:'nearest'});}
$('samples').onclick=()=>toggle('sample-drawer','samples');$('close-samples').onclick=()=>{$('sample-drawer').hidden=true;$('samples').setAttribute('aria-expanded','false');focusQuestion();};
for(const sample of samples){const button=document.createElement('button');button.className='sample-item';button.dataset.sample=sample.id;button.textContent=ui(sample.id+'Title');button.onclick=()=>{setDocument({name:sample.title,type:'text/plain',text:sample.text,sample});documentReady();};$('sample-list').append(button);}
$('paste').onclick=()=>{cancelTimer();$('sms-panel').hidden=false;$('sms-text').focus();};$('close-sms').onclick=()=>{$('sms-panel').hidden=true;focusQuestion();};$('use-sms').onclick=()=>{const text=$('sms-text').value.trim();if(!text)return;if(text.length>20000){status('Please use a message under 20,000 characters.');return;}setDocument({name:'Pasted message',type:'text/plain',text});$('sms-text').value='';documentReady();};
$('upload').onclick=()=>{cancelTimer();$('file').click();};
async function loadFile(file){if(!file)return;if(file.size>6*1024*1024){status('Please use a file smaller than 6 MB.');focusQuestion();return;}if(!['application/pdf','image/jpeg','image/png','image/webp','text/plain'].includes(file.type)){status('Choose a PDF, JPG, PNG, WEBP, or plain text file.');return;}if(file.type==='text/plain'){setDocument({name:file.name,type:file.type,text:(await file.text()).slice(0,20000)});}else{const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not open this file.'));reader.readAsDataURL(file);});setDocument({name:file.name,type:file.type,data});}focusQuestion();documentReady();}
for(const id of ['file','camera-fallback'])$(id).onchange=async event=>{try{await loadFile(event.target.files[0]);}catch{status('Could not open the file. Please try another.');}event.target.value='';};

function openContactSettings(){
 $('settings').hidden=false;$('settings-button').setAttribute('aria-expanded','true');$('contact-phone').value=state.contact.phone;$('contact-phone').focus();feedback(ui('contactNeeded'));
}
function handleBillAction(action,question){
 state.controller?.abort();state.version++;busy(false);state.pending=false;$('confirm-action').hidden=true;$('answer-view').hidden=true;$('task-view').hidden=false;
 if(action==='cancel'){state.taskStage='idle';$('task-view').hidden=true;feedback(ui('cancelled'));focusQuestion();return;}
 if(action==='offer'){$('task-handoff').hidden=true;
  state.taskStage='choose';$('task-prompt').textContent=ui('offerAction');for(const id of ['device-action','prepared-message','copy-message','share-bill','bill-pdf'])$(id).hidden=true;
  feedback(spokenReply(question,ui('offerAction'),pack()));focusQuestion();return;
 }
 if(!normalizedPhone(state.contact.phone)){$('task-handoff').hidden=true;state.taskStage='choose';$('task-prompt').textContent=ui('contactNeeded');openContactSettings();return;}
 state.taskStage='handoff';$('task-handoff').hidden=false;const link=$('device-action');link.hidden=false;
 if(action==='call'){
  link.href=callURL(state.contact.phone);link.textContent=ui('callChoice');$('task-prompt').textContent=ui('callOpening');for(const id of ['prepared-message','copy-message','share-bill','bill-pdf'])$(id).hidden=true;
 }else{
  const message=billMessage({...state.document,fields:state.result?.fields},state.contact,pack(),location.origin);$('prepared-message').value=message;$('prepared-message').hidden=false;
  link.href=smsURL(state.contact.phone,message);link.textContent=ui('smsChoice');$('task-prompt').textContent=ui('smsOpening');$('copy-message').hidden=false;$('share-bill').hidden=!state.document.sample&&!state.document.data;$('bill-pdf').hidden=state.document.sample?.id!=='electricity';
 }
 feedback(ui(action==='call'?'callOpening':'smsOpening')+(action==='sms'?' '+$('prepared-message').value.split('\n')[0]:''));
 const handoffVersion=state.version;const handoffToken=++state.handoffToken;const launch=()=>{if(state.handoffToken!==handoffToken||state.version!==handoffVersion||state.taskStage!=='handoff')return;link.dataset.voiceHandoff='1';link.click();delete link.dataset.voiceHandoff;};const utterance=state.utterance;if(utterance){const ended=utterance.onend;utterance.onend=()=>{ended?.();launch();};}else launch();focusQuestion();
}
$('task-call').onclick=()=>handleBillAction('call',ui('callChoice'));
$('task-sms').onclick=()=>handleBillAction('sms',ui('smsChoice'));
$('task-repeat').onclick=()=>state.lastSpoken&&speak(state.lastSpoken,state.lastSpokenLanguage);
$('device-action').onclick=()=>{if($('device-action').dataset.voiceHandoff)return;state.handoffToken++;state.version++;feedback($('device-action').getAttribute('href').startsWith('tel:')?ui('callOpening'):ui('smsOpening'));};
$('save-contact').onclick=()=>{const phone=normalizedPhone($('contact-phone').value);if(!phone){feedback(ui('invalidPhone'));return;}state.contact.phone=phone;try{localStorage.setItem('accesssaathi.family-contact',JSON.stringify({name:'Ravi',relationship:'son',phone}));}catch{}$('settings').hidden=true;$('settings-button').setAttribute('aria-expanded','false');feedback(ui('contactSaved'));focusQuestion();};
$('copy-message').onclick=async()=>{try{await navigator.clipboard.writeText($('prepared-message').value);feedback(ui('copyDone'));}catch{feedback(ui('shareFailed'));}};
$('share-bill').onclick=async()=>{
 let file=state.document?.sample?.id==='electricity'?state.sampleBillFile:null;
 if(!file&&state.document?.data){const [header,data]=state.document.data.split(',');const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));file=new File([bytes],state.document.name,{type:state.document.type});}
 if(!file||!navigator.canShare?.({files:[file]})||!navigator.share){feedback(ui('phoneHandoff'));return;}
 try{await navigator.share({title:state.document.name,text:$('prepared-message').value,files:[file]});feedback(ui('shareClosed'));}catch(error){feedback(ui(error.name==='AbortError'?'cancelled':'shareFailed'));}
};

function selectLanguage(code){
 state.controller?.abort();state.version++;busy(false);stopSpeech();state.language=code;if(code!=='auto')state.lastLanguage=code;$('language').value=code;persist();localize();
 $('language-notice').textContent=code==='auto'?ui('autoLabel'):(packs[lang()].englishName+' — '+packs[lang()].name);
 const acknowledgement=ui(code==='auto'?'autoReply':'languageChanged');
 if(state.taskStage==='choose'){$('task-prompt').textContent=ui('offerAction');feedback(acknowledgement+' '+ui('offerAction'));focusQuestion();}
 else if(state.taskStage==='handoff'){feedback(acknowledgement);focusQuestion();}
 else if(state.document&&state.lastQuestion){state.result=null;$('answer-view').hidden=true;submit(state.lastQuestion,true);}
 else{feedback(acknowledgement);focusQuestion();}
}
$('language').value=state.language;$('language').onchange=()=>selectLanguage($('language').value);
$('settings-button').onclick=()=>{toggle('settings','settings-button');if(!$('settings').hidden)$('theme-light').focus();};$('close-settings').onclick=()=>{$('settings').hidden=true;$('settings-button').setAttribute('aria-expanded','false');focusQuestion();};
for(const prefix of ['theme','setup'])for(const name of ['light','dark'])$(prefix+'-'+name).onclick=()=>theme(name);
$('large-text').checked=state.large;document.body.classList.toggle('large',state.large);$('large-text').onchange=()=>{state.large=$('large-text').checked;document.body.classList.toggle('large',state.large);persist();};
$('speech-rate').value=state.rate;$('speed-value').textContent=state.rate.toFixed(1)+'×';$('speech-rate').oninput=()=>{state.rate=Number($('speech-rate').value);$('speed-value').textContent=state.rate.toFixed(1)+'×';persist();};
$('test-voice').onclick=()=>speak(ui('voiceTest'));$('judge-button').onclick=()=>toggle('judge','judge-button');
$('clear-session').onclick=()=>{state.turns=[];$('new-document').click();$('sms-text').value='';$('file').value='';$('question').value='';$('last-question').textContent='';cancelTimer();renderJudge();status('Session cleared. Documents removed from this page’s memory.');};
function showSetup(){cancelTimer();$('settings').hidden=true;$('setup-language').value=['en','hi','ta'].includes(lang())?lang():'en';$('setup').showModal();}
$('show-setup').onclick=showSetup;$('setup-language').onchange=()=>{state.lastLanguage=$('setup-language').value;localizeInterface(document,packs[state.lastLanguage],packs);};$('setup-read').onclick=()=>speak($('setup-copy').textContent,$('setup-language').value);
$('start').onclick=()=>{const selected=$('setup-language').value;state.lastLanguage=selected;state.language=selected==='en'?'auto':selected;$('language').value=state.language;localStorage.setItem('accesssaathi.setup','1');persist();$('setup').close();localize();speak(ui('voiceTest'));focusQuestion();};$('setup').addEventListener('close',()=>{focusQuestion();});
async function closeCamera(){state.cameraGeneration++;clearInterval(state.cameraTimer);state.cameraTimer=null;state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;$('camera-video').srcObject=null;if($('camera-dialog').open)$('camera-dialog').close();focusQuestion();}
async function capture(){const video=$('camera-video');if(!video.videoWidth)return;const canvas=document.createElement('canvas');const scale=Math.min(1,1800/video.videoWidth);canvas.width=video.videoWidth*scale;canvas.height=video.videoHeight*scale;canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.9);await closeCamera();setDocument({name:'Camera document',type:'image/jpeg',data});status(ui('captured'));signal();documentReady();}
function guide(text){$('camera-guidance').textContent=text;if(Date.now()-state.lastGuidance>5000){state.lastGuidance=Date.now();speak(text);}}
$('camera').onclick=async()=>{cancelTimer();stopSpeech();if(!navigator.mediaDevices?.getUserMedia){$('camera-fallback').click();return;}try{const generation=++state.cameraGeneration;const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920}},audio:false});if(generation!==state.cameraGeneration){stream.getTracks().forEach(t=>t.stop());return;}state.stream=stream;$('camera-video').srcObject=stream;$('camera-dialog').showModal();await $('camera-video').play();guide(ui('cameraHold'));const canvas=document.createElement('canvas');canvas.width=160;canvas.height=120;const context=canvas.getContext('2d',{willReadFrequently:true});let previous=null,stable=0;state.cameraTimer=setInterval(()=>{if(!$('camera-dialog').open)return;context.drawImage($('camera-video'),0,0,160,120);const pixels=context.getImageData(0,0,160,120).data;const gray=new Float32Array(19200);let mean=0,difference=0;for(let i=0;i<gray.length;i++){gray[i]=(pixels[i*4]+pixels[i*4+1]+pixels[i*4+2])/3;mean+=gray[i];if(previous)difference+=Math.abs(gray[i]-previous[i]);}mean/=gray.length;difference/=gray.length;let sharpness=0,weight=0,ySum=0;for(let y=1;y<119;y++)for(let x=1;x<159;x++){const i=y*160+x;const lap=gray[i-1]+gray[i+1]+gray[i-160]+gray[i+160]-4*gray[i];sharpness+=lap*lap;if(gray[i]>mean+20){weight++;ySum+=y;}}sharpness/=18644;const centered=weight>100&&Math.abs(ySum/weight-60)<30;if(sharpness>180&&difference<4&&mean>50&&centered){stable++;guide(ui('cameraSteady'));}else{stable=0;guide(mean<50||sharpness<180?ui('cameraBlur'):weight&&ySum/weight>82?ui('cameraUp'):ui('cameraHold'));}previous=gray;if(stable>=4){clearInterval(state.cameraTimer);capture();}},700);}catch(error){await closeCamera();status('Camera unavailable or permission denied. Use Upload PDF or image, or try the phone camera.');}};
$('capture-now').onclick=capture;$('close-camera').onclick=closeCamera;$('camera-dialog').addEventListener('cancel',closeCamera);window.addEventListener('pagehide',()=>{stopSpeech();closeCamera();});
theme(state.theme);localize();refreshVoices();if(window.speechSynthesis)window.speechSynthesis.addEventListener('voiceschanged',refreshVoices);
fetch('/api/status').then(r=>r.json()).then(s=>{$('connection-status').textContent=s.live?'Live document understanding configured. Sample mode also available.':'Live AI is not configured. Fictional Hindi, Tamil and English sample flows work without keys.';}).catch(()=>{$('connection-status').textContent='Cannot reach the document service.';});
if(!localStorage.getItem('accesssaathi.setup'))showSetup();else focusQuestion();

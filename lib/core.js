export const normalize = text => String(text || '').normalize('NFKC').toLowerCase().replace(/[.,!?।？！]/g, '').replace(/\s+/g, ' ').trim();
export function commandFor(text, packs) {
  const n = normalize(text);
  for (const pack of Object.values(packs)) {
    for (const [command, terms] of Object.entries(pack.commands)) {
      if (terms.some(term => normalize(term) === n)) return command;
    }
  }
  return null;
}
export function detectLanguage(text, preferred='auto', previous='en') {
  if(preferred!=='auto')return preferred;
  for (const [code, range] of Object.entries({ta:/[\u0B80-\u0BFF]/u,hi:/[\u0900-\u097F]/u,kn:/[\u0C80-\u0CFF]/u,te:/[\u0C00-\u0C7F]/u,ml:/[\u0D00-\u0D7F]/u,bn:/[\u0980-\u09FF]/u})) {
    if (range.test(text)) return code==='hi' && preferred==='mr' ? 'mr' : code;
  }
  if (/\b(enna|evlo|eppo|sollu|sollunga|idhu|ithu|billu|panam|venum|irukku|pannanum|tanglish)\b/i.test(text)) return 'ta';
  if (/\b(kya|kitna|kab|hai|hain|batao|bataiye|mujhe|mera|yeh|ye|karna|paisa|paise|hinglish)\b/i.test(text)) return 'hi';
  if (/\b(yes|no|ok|stop|repeat|slower|faster|haan|nahi|sari|aama|seri)\b/i.test(text) && text.trim().split(/\s+/).length<=2) return preferred!=='auto' ? preferred : previous;
  return preferred!=='auto' ? preferred : 'en';
}
export function sampleFields(sample) {
  return {amount:sample.amount ?? null,due_date:sample.due ?? null,reference:sample.reference ?? null,actions:sample.actions,scam_signals:sample.scam ? ['Urgent threat','Requests an OTP','Unverified link'] : []};
}
export function sampleReply(question, sample, lang, pack) {
  const normalized=normalize(question);
  const matches = name => (pack.intentTriggers?.[name]||[]).some(term=>normalized.includes(normalize(term)));
  const amount=matches('amount')||pack.documentWords.amount.some(w=>normalized.includes(normalize(w)));
  const due=matches('due_date')||pack.documentWords.due_date.some(w=>normalized.includes(normalize(w)));
  const intent = matches('share_summary') ? 'share_summary'
    : sample.scam ? 'scam_check'
    : matches('next_steps') ? 'next_steps'
    : amount && due ? 'amount_due_date'
    : due ? 'due_date' : amount ? 'amount'
    : matches('document_type') ? 'document_type'
    : matches('explain') ? 'explain' : 'clarify';
  const fallback=sample.replies.en;
  const replies=sample.replies[lang] || fallback;
  const answer=replies[intent] || replies.clarify;
  return {answer,key_answer:sample.scam ? pack.ui.scam : ['clarify','next_steps','document_type','share_summary'].includes(intent) ? pack.ui[intent] : intent==='amount_due_date' ? [sample.amount,sample.due].filter(Boolean).join(' · ') : intent==='due_date' ? (sample.due || pack.ui.unknown) : (sample.amount || pack.ui.unknown),language:lang,document_language:sample.language,intent:{name:intent,requires_confirmation:intent==='share_summary',action:intent==='share_summary'?'prepare_share':null},fields:sampleFields(sample),confidence:'sample-grounded',confidence_note:'Authored synthetic fixture, not a measured model confidence.',english_translation:fallback[intent]||fallback.explain,question_english:lang==='en'?question:'Not translated in offline sample mode',source:'sample',evidence:sample.text};
}
export function validateResult(value) {
  if (!value || typeof value.answer!=='string' || !value.answer.trim() || value.answer.length>5000 || typeof value.key_answer!=='string' || !value.fields || !value.intent || typeof value.language!=='string') throw new Error('The document response was incomplete. Please try again.');
  return value;
}
export function inputSource(event) {
  if (event.inputType==='insertFromPaste') return 'Pasted text';
  if (event.inputType==='insertText' && (!event.data || event.data.length<=2)) return 'Typed or keyboard input';
  return 'Wispr Flow / dictation inferred (unverified)';
}

export function spokenReply(question,answer,pack){
 const sensitive=(pack.privateTerms||[]).some(term=>normalize(question).includes(normalize(term)));
 const acknowledgement=sensitive?pack.ui.receivedQuestion:pack.ui.heardTemplate.replace('{question}',question.replace(/[.!?।]+$/u,''));
 return acknowledgement+' '+answer;
}

export function requestedLanguage(text,packs){
 const n=normalize(text);const polite=n.replace(/^(please|can you|could you)\s+/,'').replace(/\s+please$/,'');
 for(const [code,pack]of Object.entries(packs)){
  if((pack.autoLanguageCommands||[]).some(term=>normalize(term)===n||normalize(term)===polite))return 'auto';
  if((pack.languageCommands||[]).some(term=>normalize(term)===n||normalize(term)===polite))return code;
 }
 return null;
}

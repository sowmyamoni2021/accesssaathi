# -*- coding: utf-8 -*-
import json
from pathlib import Path
r=Path(__file__).resolve().parent.parent/'packs'
hints={
'en':'Requires Wispr Flow on your device. Select your spoken language in Flow settings.',
'hi':'डिवाइस पर Wispr Flow ज़रूरी है। Flow की सेटिंग में अपनी भाषा चुनें।',
 'ta':'உங்க சாதனத்தில் Wispr Flow தேவை. Flow அமைப்பில் பேசும் மொழியைத் தேர்ந்தெடுங்க.',
 'kn':'ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ Wispr Flow ಅಗತ್ಯ. Flow ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಮಾತನಾಡುವ ಭಾಷೆ ಆರಿಸಿ.',
 'te':'మీ పరికరంలో Wispr Flow అవసరం. Flow సెట్టింగ్‌లలో మీ భాషను ఎంచుకోండి.',
 'ml':'ഉപകരണത്തിൽ Wispr Flow വേണം. Flow ക്രമീകരണങ്ങളിൽ സംസാരിക്കുന്ന ഭാഷ തിരഞ്ഞെടുക്കൂ.',
 'bn':'ডিভাইসে Wispr Flow দরকার। Flow সেটিংসে আপনার ভাষা বেছে নিন।',
 'mr':'उपकरणावर Wispr Flow आवश्यक आहे. Flow सेटिंग्जमध्ये तुमची भाषा निवडा.'}
extra={
'kn':['ಓದುತ್ತಿದ್ದೇನೆ…','ಈ ಭಾಷೆಯ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಸಾಧನದ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸೇರಿಸಿ.','ಮೊತ್ತ','ಕೊನೆಯ ದಿನಾಂಕ','ನಿಮ್ಮ ದಾಖಲೆಯ ವಿವರಣೆ'],
 'te':['చదువుతున్నాం…','ఈ భాష స్వరం అందుబాటులో లేదు. పరికర సెట్టింగ్‌లలో స్వరాన్ని చేర్చండి.','మొత్తం','చివరి తేదీ','మీ పత్రం వివరణ'],
 'ml':['വായിക്കുകയാണ്…','ഈ ഭാഷയിലെ ശബ്ദം ലഭ്യമല്ല. ഉപകരണത്തിന്റെ ക്രമീകരണങ്ങളിൽ ശബ്ദം ചേർക്കൂ.','തുക','അവസാന തീയതി','നിങ്ങളുടെ രേഖയുടെ വിശദീകരണം'],
 'bn':['পড়ছি…','এই ভাষার কণ্ঠ নেই। ডিভাইসের সেটিংসে কণ্ঠ যোগ করুন।','পরিমাণ','শেষ তারিখ','আপনার নথির ব্যাখ্যা'],
 'mr':['वाचत आहे…','या भाषेचा आवाज उपलब्ध नाही. उपकरणाच्या सेटिंग्जमध्ये आवाज जोडा.','रक्कम','अंतिम तारीख','तुमच्या कागदपत्राचे स्पष्टीकरण']}
for code,hint in hints.items():
 p=r/(code+'.json');pack=json.loads(p.read_text());u=pack['ui'];u['flowHint']=hint;u['flowSetupInstructions']=u['flowRequirement']+(' '+pack['wisprSetup'] if code in ['hi','ta','en'] else '')
 if code in extra:u.update(dict(zip(['reading','noVoice','amount','due','explain'],extra[code])))
 u['due_date']=u['due'];u['clarify']=u['document'];p.write_text(json.dumps(pack,ensure_ascii=False,indent=2)+'\n')

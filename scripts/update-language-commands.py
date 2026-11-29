# -*- coding: utf-8 -*-
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
names={'en':['english','English'],'hi':['hindi','Hindi'],'ta':['tamil','Tamil'],'kn':['kannada','Kannada'],'te':['telugu','Telugu'],'ml':['malayalam','Malayalam'],'bn':['bengali','Bengali'],'mr':['marathi','Marathi']}
native={'en':['speak english'],'hi':['हिंदी में बोलो','हिन्दी में बोलो','हिंदी में बताओ','हिंदी में जवाब दो'],'ta':['தமிழில் பேசு','தமிழில் பேசுங்க','தமிழில் சொல்லு','தமிழில் சொல்லுங்க','தமிழ்ல சொல்லு','tamil la sollu'],'kn':['ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿ','ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ'],'te':['తెలుగులో చెప్పు','తెలుగులో మాట్లాడండి'],'ml':['മലയാളത്തിൽ പറയൂ'],'bn':['বাংলায় বলুন'],'mr':['मराठीत बोला','मराठीत सांगा']}
confirm={'en':'I’ll speak in English.','hi':'अब मैं हिंदी में बोलूँगा।','ta':'இனி தமிழில் பேசுறேன்.','kn':'ಇನ್ನು ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡುತ್ತೇನೆ.','te':'ఇక తెలుగులో మాట్లాడతాను.','ml':'ഇനി മലയാളത്തിൽ സംസാരിക്കാം.','bn':'এবার বাংলায় বলব।','mr':'आता मराठीत बोलेन.'}
auto={'en':'I’ll choose the reply language from each question.','hi':'अब हर सवाल की भाषा के अनुसार जवाब दूँगा।','ta':'இனி ஒவ்வொரு கேள்வியின் மொழியில் பதில் சொல்றேன்.','kn':'ಪ್ರತಿ ಪ್ರಶ್ನೆಯ ಭಾಷೆಯಲ್ಲಿ ಉತ್ತರಿಸುತ್ತೇನೆ.','te':'ప్రతి ప్రశ్న భాషలో సమాధానం ఇస్తాను.','ml':'ഓരോ ചോദ്യത്തിന്റെ ഭാഷയിൽ മറുപടി പറയാം.','bn':'প্রতিটি প্রশ্নের ভাষায় উত্তর দেব।','mr':'प्रत्येक प्रश्नाच्या भाषेनुसार उत्तर देईन.'}
for code,variants in names.items():
 p=root/'packs'/f'{code}.json';pack=json.loads(p.read_text());commands=[]
 for name in variants:
  commands += [prefix+name for prefix in ['speak in ','speak ','reply in ','answer in ','respond in ','read in ','switch to ','tell me in ']]
  commands += [name+' please']
 pack['languageCommands']=list(dict.fromkeys(commands+native[code]));pack['autoLanguageCommands']=['auto detect language','auto language','switch to auto','detect language automatically','हर सवाल की भाषा में बोलो','தானாக மொழியைத் தேர்ந்தெடு'];pack['ui']['languageChanged']=confirm[code];pack['ui']['autoReply']=auto[code];p.write_text(json.dumps(pack,ensure_ascii=False,indent=2)+'\n')

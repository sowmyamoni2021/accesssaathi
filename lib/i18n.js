export const LANGUAGE_CODES=['en','hi','ta','kn','te','ml','bn','mr'];
export function localizeInterface(doc,pack,packs){
 const strings=pack.ui;
 for(const element of doc.querySelectorAll('[data-i18n]')){const key=element.getAttribute('data-i18n');if(typeof strings[key]==='string'){element.textContent=strings[key];element.lang=pack.code;}}
 for(const element of doc.querySelectorAll('[data-i18n-placeholder]')){const key=element.getAttribute('data-i18n-placeholder');if(strings[key]){element.placeholder=strings[key];element.lang=pack.code;}}
 const select=doc.getElementById('language');
 if(select){select.setAttribute('aria-label',strings.languageLabel);for(const option of select.options){if(option.value==='auto')option.textContent=strings.autoLabel;else {const language=packs[option.value];if(language)option.textContent=`${language.englishName===language.name?language.name:language.englishName+' — '+language.name}${language.status==='beta'?' · beta':''}`;}}}
 const setup=doc.getElementById('setup-language');if(setup)for(const option of setup.options){const language=packs[option.value];if(language)option.textContent=`${language.englishName===language.name?language.name:language.englishName+' — '+language.name}`;}
 // Judge JSON and product names are English; translated regions declare their own language.
 doc.documentElement.lang='en';
}

import type {ContentLanguage} from './validation';
import {ICELANDIC_ORDINARY_ACTIVATION} from './icelandicOrdinaryActivation';
export const plannedLanguageOptions=[ICELANDIC_ORDINARY_ACTIVATION] as const;
export const languageOptions:{code:ContentLanguage;countryCode:string;name:string;label:string}[]=[
 {code:'sv',countryCode:'SE',name:'Svenska',label:'svenska'},
 {code:'fi',countryCode:'FI',name:'Suomi',label:'finska'},
 {code:'da',countryCode:'DK',name:'Dansk',label:'danska'},
 {code:'nb',countryCode:'NO',name:'Norsk bokmål',label:'norska'},
 {code:'en',countryCode:'GB',name:'English',label:'engelska'},
 {code:'es',countryCode:'ES',name:'Español',label:'spanska'},
 {code:'fr',countryCode:'FR',name:'Français',label:'franska'},
 {code:'de',countryCode:'DE',name:'Deutsch',label:'tyska'},
 {code:'sr',countryCode:'RS',name:'Српски',label:'serbiska'},
 {code:'zh-Hans',countryCode:'CN',name:'简体中文 · Mandarin',label:'mandarin med förenklade tecken'},
 {code:'ko',countryCode:'KR',name:'한국어',label:'koreanska'},
 {code:'ja',countryCode:'JP',name:'日本語',label:'japanska'},
];
export const languageOption=(code:ContentLanguage)=>languageOptions.find(l=>l.code===code)!;
export const isContentLanguage=(value:string|null):value is ContentLanguage=>languageOptions.some(l=>l.code===value);

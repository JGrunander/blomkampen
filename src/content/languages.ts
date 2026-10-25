import type {ContentLanguage} from './validation';
export const languageOptions:{code:ContentLanguage;countryCode:string;name:string;label:string}[]=[
 {code:'sv',countryCode:'SE',name:'Svenska',label:'svenska'},
 {code:'en',countryCode:'GB',name:'English',label:'engelska'},
 {code:'sr',countryCode:'RS',name:'Српски',label:'serbiska'},
 {code:'de',countryCode:'DE',name:'Deutsch',label:'tyska'},
 {code:'es',countryCode:'ES',name:'Español',label:'spanska'},
 {code:'zh-Hans',countryCode:'CN',name:'简体中文 · Mandarin',label:'mandarin med förenklade tecken'},
 {code:'ja',countryCode:'JP',name:'日本語',label:'japanska'},
 {code:'fr',countryCode:'FR',name:'Français',label:'franska'},
 {code:'ko',countryCode:'KR',name:'한국어',label:'koreanska'},
];
export const languageOption=(code:ContentLanguage)=>languageOptions.find(l=>l.code===code)!;
export const isContentLanguage=(value:string|null):value is ContentLanguage=>languageOptions.some(l=>l.code===value);

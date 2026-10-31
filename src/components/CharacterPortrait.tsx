import type {SVGProps} from 'react';

/**
 * Original schematic illustrations drawn for the educational character-guessing
 * prototype. They are NOT official Disney, Pixar or PAW Patrol artwork.
 * No name is embedded in the picture/accessible description to spoil a guess.
 */
export const portraitIds=[
 'simba','mufasa','timon','pumbaa','nala','scar',
 'woody','buzz','jessie','rex','hamm','bopeep',
 'chase','skye','marshall','rubble','zuma','rocky'
] as const;
export type PortraitId=typeof portraitIds[number];
export const hasCharacterPortrait=(value:string):value is PortraitId=>
 (portraitIds as readonly string[]).includes(value);
export function portraitIdForEntry(entryId:string|undefined):PortraitId|undefined {
 const found=/^pop\.image\.([a-z]+)\./.exec(entryId??'');
 return found&&hasCharacterPortrait(found[1])?found[1]:undefined;
}

const base={width:232,height:188,viewBox:'0 0 232 188',xmlns:'http://www.w3.org/2000/svg'} as const;
const eyes=<><ellipse cx="99" cy="89" rx="6" ry="9" fill="#29333D"/>
 <ellipse cx="133" cy="89" rx="6" ry="9" fill="#29333D"/>
 <circle cx="101" cy="87" r="2.1" fill="white"/><circle cx="135" cy="87" r="2.1" fill="white"/></>;
const dogEyes=<><ellipse cx="100" cy="88" rx="6" ry="8" fill="#1C2931"/>
 <ellipse cx="132" cy="88" rx="6" ry="8" fill="#1C2931"/>
 <circle cx="101" cy="86" r="2" fill="#fff"/><circle cx="133" cy="86" r="2" fill="#fff"/></>;
function Lion({variant}:{variant:PortraitId}){
 const colors:{[key:string]:{fur:string;mane:string;ears:string}}={
  simba:{fur:'#EAB35D',mane:'#F7CB74',ears:'#9A542E'},
  mufasa:{fur:'#DEA354',mane:'#8A3D27',ears:'#572D29'},
  nala:{fur:'#F4D7A0',mane:'#F4D7A0',ears:'#B98B65'},
  scar:{fur:'#B4854E',mane:'#302E35',ears:'#302E35'},
 };
 const c=colors[variant],mane=['mufasa','scar'].includes(variant);
 return <g>
  {mane&&<path d="M116 14 C155 6 192 34 192 79 L206 118 L178 148 L155 162 L120 149 L75 166 L45 139 L29 105 L44 55 L78 21 Z" fill={c.mane}/>}
  <ellipse cx="68" cy="62" rx="24" ry="27" fill={c.ears}/>
  <ellipse cx="164" cy="62" rx="24" ry="27" fill={c.ears}/>
  <ellipse cx="68" cy="62" rx="13" ry="16" fill="#E8B9A1"/>
  <ellipse cx="164" cy="62" rx="13" ry="16" fill="#E8B9A1"/>
  <path d="M116 31 C162 31 176 68 168 111 C160 147 141 156 116 155 C83 156 66 133 64 104 C58 59 76 34 116 31" fill={c.fur}/>
  <ellipse cx="98" cy="115" rx="27" ry="23" fill="#FFF0D6"/>
  <ellipse cx="134" cy="115" rx="27" ry="23" fill="#FFF0D6"/>
  {eyes}
  <path d="M108 108 Q116 101 124 108 L117 117 Z" fill="#563A38"/>
  <path d="M117 117 Q107 130 96 120 M117 117 Q125 130 137 120" fill="none" stroke="#563A38" strokeWidth="3.5" strokeLinecap="round"/>
  {variant==='scar'&&<path d="M133 72 L122 100" stroke="#812E3C" strokeWidth="4" strokeLinecap="round"/>}
  {variant==='mufasa'&&<path d="M82 47 Q117 19 149 49" stroke={c.mane} strokeWidth="15" fill="none" strokeLinecap="round"/>}
 </g>;
}
function Meerkat(){
 return <g><path d="M76 59 Q38 14 55 9 Q83 5 97 53 M152 57 Q181 1 198 14 Q210 32 169 70" fill="#B47F43" stroke="#896041" strokeWidth="4"/>
 <path d="M75 45 Q45 16 67 20 L97 58 M157 57 Q190 12 187 30 L162 66" fill="#E5BF8D"/>
 <path d="M69 78 Q73 33 117 39 Q161 32 164 80 L150 132 Q117 160 84 134 Z" fill="#C99356"/>
 <ellipse cx="91" cy="97" rx="19" ry="22" fill="#F6D4A5"/><ellipse cx="140" cy="97" rx="19" ry="22" fill="#F6D4A5"/>
 {eyes}<ellipse cx="116" cy="119" rx="11" ry="7" fill="#744B37"/>
 <path d="M111 131 Q116 135 123 129" stroke="#77483A" fill="none" strokeWidth="3"/>
 <path d="M101 146 L91 178 M130 146 L142 178" stroke="#9D673F" strokeWidth="8" strokeLinecap="round"/>
 </g>;
}
function Warthog(){
 return <g>
  <path d="M61 76 Q22 33 25 62 Q29 98 65 112 M171 75 Q206 30 211 63 Q205 104 170 111" fill="#91533C" stroke="#63392F" strokeWidth="4"/>
  <ellipse cx="115" cy="89" rx="69" ry="65" fill="#99593F"/><path d="M104 28 Q119 9 129 25 L139 38 L111 44" fill="#4D3130"/>
  <ellipse cx="100" cy="90" rx="7" ry="9" fill="#241E1C"/><ellipse cx="143" cy="90" rx="7" ry="9" fill="#241E1C"/>
  <path d="M64 113 Q40 139 69 147 L87 111 M170 111 L181 148 Q201 138 183 115" fill="#FFF1DC" stroke="#FAE3BB" strokeWidth="2"/>
  <ellipse cx="118" cy="120" rx="48" ry="28" fill="#C47C61"/>
  <ellipse cx="99" cy="118" rx="10" ry="7" fill="#613E38"/><ellipse cx="137" cy="118" rx="10" ry="7" fill="#613E38"/>
  <path d="M111 146 Q126 157 143 143" fill="none" stroke="#63392F" strokeWidth="4"/>
 </g>;
}
function Cowboy({variant}:{variant:'woody'|'jessie'|'bopeep'}){
 const girl=variant!=='woody',peep=variant==='bopeep';
 return <g>
  <path d="M57 168 L65 125 Q79 113 116 113 Q153 113 169 126 L176 168" fill={peep?'#93BDE6':girl?'#E9EBE8':'#F3C84D'} stroke="#735F66" strokeWidth="3"/>
  {!peep&&<path d="M76 121 L89 170 L105 170 L112 137 L122 170 L158 170 L155 123" fill={girl?'#DCD7CC':'#915839'}/>}
  <rect x="96" y="128" width="40" height="13" rx="5" fill={peep?'#D4E5FD':'#F0E5D3'}/>
  <ellipse cx="116" cy="85" rx="45" ry="48" fill="#F3D4B8"/>
  <path d="M76 87 Q70 31 117 31 Q159 31 157 80" fill={girl?'#A54C3D':peep?'#E1D8BC':'#6D392C'}/>
  <ellipse cx="99" cy="88" rx="5" ry="8" fill="#334258"/><ellipse cx="131" cy="88" rx="5" ry="8" fill="#334258"/>
  <path d="M101 109 Q115 119 132 108" stroke="#A55E50" strokeWidth="3" fill="none"/>
  {peep?<><path d="M51 53 Q61 13 117 24 Q164 24 180 52" fill="#D7DCE9"/><path d="M176 98 Q211 36 216 93 L204 151" stroke="#C79B6C" strokeWidth="8" fill="none" strokeLinecap="round"/></>:
  <><path d="M53 53 Q60 13 116 18 Q175 13 181 53" fill={girl?'#A34B3B':'#895733'} stroke="#68463A" strokeWidth="3"/>
  <ellipse cx="116" cy="51" rx="87" ry="13" fill={girl?'#C65849':'#996342'} stroke="#75463B" strokeWidth="3"/>
  {girl&&<><path d="M78 58 L61 133" stroke="#AC5B40" strokeWidth="13"/><path d="M155 58 L174 130" stroke="#AC5B40" strokeWidth="13"/></>}
  </>}
  <path d="M114 82 L117 96" stroke="#C38F79" strokeWidth="3" strokeLinecap="round"/>
  {variant==='woody'&&<path d="M78 129 L76 158 L92 153 L95 128 M155 127 L142 155 L161 160" fill="#FFF" stroke="#9A5B44" strokeWidth="2"/>}
 </g>;
}
function SpaceToy(){
 return <g>
  <path d="M61 166 L53 121 Q54 111 76 111 L157 111 Q179 111 184 124 L174 165" fill="#F4F9F8" stroke="#6E8E80" strokeWidth="4"/>
  <path d="M70 124 L86 132 L95 165 L70 165 M163 124 L147 134 L137 165 L164 165" fill="#5FAE56"/>
  <ellipse cx="116" cy="81" rx="51" ry="57" fill="#F6E1CE"/>
  <path d="M71 80 Q64 27 117 21 Q167 22 160 81" fill="#6855A3"/>
  <path d="M65 67 Q50 15 116 13 Q182 15 167 67" fill="none" stroke="#9DD6E1" strokeWidth="7"/>
  {eyes}<path d="M103 107 Q118 115 134 105" fill="none" stroke="#A56961" strokeWidth="3"/>
  <rect x="91" y="122" width="50" height="22" rx="5" fill="#7FBA7C"/>
  <circle cx="102" cy="133" r="5" fill="#C95555"/><circle cx="119" cy="133" r="5" fill="#F3C85F"/>
  <path d="M57 125 L24 144 L51 160 M175 125 L209 144 L183 160" fill="#8D7FC3"/>
 </g>;
}
function Rex(){
 return <g>
  <path d="M43 166 Q61 120 75 85 Q59 39 102 32 Q161 30 172 77 Q201 98 181 133 L196 166" fill="#79B36C" stroke="#447C58" strokeWidth="4"/>
  <path d="M50 145 L32 109 L48 119 L62 108 L64 147 M184 146 L199 115 L183 119" fill="#76AA68"/>
  <path d="M119 40 L139 22 L149 49" fill="#528C5E"/>
  <ellipse cx="95" cy="73" rx="5" ry="8" fill="#1D4337"/><ellipse cx="127" cy="73" rx="5" ry="8" fill="#1D4337"/>
  <path d="M88 107 Q119 132 158 108" stroke="#35614D" strokeWidth="4" fill="none"/>
  <path d="M92 109 L101 118 L108 111 L118 122 L130 113 L141 120" fill="none" stroke="white" strokeWidth="4"/>
  <path d="M78 145 L49 166 M147 145 L176 166" stroke="#4C865B" strokeWidth="12" strokeLinecap="round"/>
 </g>;
}
function Piggy(){
 return <g>
  <ellipse cx="116" cy="108" rx="79" ry="56" fill="#E89EAD" stroke="#B66D83" strokeWidth="4"/>
  <path d="M68 66 L61 29 L102 53 M166 66 L169 29 L132 53" fill="#DE8495" stroke="#B66D83" strokeWidth="3"/>
  <ellipse cx="98" cy="88" rx="5" ry="7" fill="#4A3442"/><ellipse cx="134" cy="88" rx="5" ry="7" fill="#4A3442"/>
  <ellipse cx="116" cy="113" rx="38" ry="26" fill="#F7BCC4"/>
  <circle cx="101" cy="114" r="8" fill="#BC6D85"/><circle cx="132" cy="114" r="8" fill="#BC6D85"/>
  <path d="M73 155 L69 175 M158 155 L164 175" stroke="#B66D83" strokeWidth="12" strokeLinecap="round"/>
  <path d="M191 120 Q214 120 209 137 Q197 153 187 141" fill="none" stroke="#B66D83" strokeWidth="5"/>
 </g>;
}
function Pup({variant}:{variant:PortraitId}){
 const data:{[id:string]:{coat:string;ear:string;hat:string;emblem:string;hatType:'police'|'fire'|'flight'|'builder'|'diver'|'recycle'}}={
  chase:{coat:'#C99460',ear:'#8D5939',hat:'#2F68B2',emblem:'#EFC64B',hatType:'police'},
  skye:{coat:'#C89A7A',ear:'#A76A4F',hat:'#E57BA8',emblem:'#F9E4A3',hatType:'flight'},
  marshall:{coat:'#FFF8F1',ear:'#38383F',hat:'#D84B48',emblem:'#F5C34F',hatType:'fire'},
  rubble:{coat:'#BD875C',ear:'#7E5940',hat:'#F0C844',emblem:'#5A5D5C',hatType:'builder'},
  zuma:{coat:'#A47750',ear:'#734C37',hat:'#E99245',emblem:'#F7F6E8',hatType:'diver'},
  rocky:{coat:'#A0A2A5',ear:'#565C63',hat:'#66B489',emblem:'#F7F6E8',hatType:'recycle'}
 };
 const c=data[variant];
 return <g>
  <path d="M59 157 L71 126 L161 126 L174 159" fill={c.hat} stroke="#665F64" strokeWidth="3"/>
  <path d="M72 65 Q37 15 28 52 Q20 94 65 109 M161 65 Q198 17 209 52 Q219 97 166 109" fill={c.ear} stroke="#66504A" strokeWidth="3"/>
  <ellipse cx="116" cy="92" rx="59" ry="61" fill={c.coat} stroke="#987D72" strokeWidth="2"/>
  {variant==='marshall'&&<><ellipse cx="72" cy="98" rx="12" ry="19" fill="#38383F"/><ellipse cx="153" cy="116" rx="8" ry="9" fill="#38383F"/></>}
  {dogEyes}
  <ellipse cx="116" cy="117" rx="27" ry="20" fill="#F9E6D5"/>
  <path d="M106 111 Q116 104 126 111 L117 119 Z" fill="#343037"/>
  <path d="M117 120 Q106 132 99 125 M117 120 Q130 133 137 124" fill="none" stroke="#5C4543" strokeWidth="3"/>
  <path d="M65 56 Q81 27 116 29 Q151 27 170 56 L164 64 L65 64 Z" fill={c.hat} stroke="#6B6160" strokeWidth="3"/>
  {c.hatType==='builder'?<rect x="83" y="24" width="65" height="18" rx="9" fill="#F4DB65"/>:null}
  {c.hatType==='police'?<path d="M93 42 L116 32 L139 42 L134 57 L100 57 Z" fill={c.emblem}/>:null}
  {c.hatType==='fire'?<path d="M99 34 Q116 16 134 34 L137 54 L94 54 Z" fill="#F2C96C"/>:null}
  {c.hatType==='flight'?<><ellipse cx="94" cy="49" rx="17" ry="12" fill="#F2F4FF" stroke="#7C7C99" strokeWidth="4"/><ellipse cx="134" cy="49" rx="17" ry="12" fill="#F2F4FF" stroke="#7C7C99" strokeWidth="4"/></>:null}
  {c.hatType==='diver'?<path d="M87 38 L145 38 M102 31 L102 50 M131 31 L131 50" fill="none" stroke="#FFF" strokeWidth="5"/>:null}
  {c.hatType==='recycle'?<path d="M99 43 L117 33 L135 43 L125 55 L105 55 Z" fill="#E6F3E1"/>:null}
  <circle cx="116" cy="146" r="13" fill={c.emblem} stroke="#FFF" strokeWidth="3"/>
 </g>;
}
export default function CharacterPortrait({characterId,className,...rest}:{characterId:PortraitId;className?:string}&Omit<SVGProps<SVGSVGElement>,'children'>){
 return <svg {...base} {...rest} className={className} role="presentation" aria-hidden="true">
  <rect x="1" y="1" width="230" height="186" rx="26" fill="#F6F4E9"/>
  <ellipse cx="116" cy="170" rx="85" ry="12" fill="#DFDACA"/>
  {['simba','mufasa','nala','scar'].includes(characterId)?<Lion variant={characterId}/>:null}
  {characterId==='timon'?<Meerkat/>:null}
  {characterId==='pumbaa'?<Warthog/>:null}
  {characterId==='woody'||characterId==='jessie'||characterId==='bopeep'?<Cowboy variant={characterId as 'woody'|'jessie'|'bopeep'}/>:null}
  {characterId==='buzz'?<SpaceToy/>:null}
  {characterId==='rex'?<Rex/>:null}
  {characterId==='hamm'?<Piggy/>:null}
  {['chase','skye','marshall','rubble','zuma','rocky'].includes(characterId)?<Pup variant={characterId}/>:null}
 </svg>;
}

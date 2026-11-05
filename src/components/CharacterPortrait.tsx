import type { SVGProps } from 'react';

/** Compatibility IDs for existing questions. The pictures are generic clue
 * objects/animals, NOT portraits or replicas of franchise costumes/accessories.
 * All paths are drawn for this app; no external art, logos or answer labels.
 */
export const portraitIds = ['legomasters','maskedsinger','wildkids','fortet','bastitest','helasverige','vaiana','insideout','paddington','mario','totoro','spirited','shrek','nemo','encanto','coco','simba','mufasa','timon','pumbaa','nala','scar','woody','buzz','jessie','rex','hamm','bopeep','chase','skye','marshall','rubble','zuma','rocky'] as const;
export type PortraitId = typeof portraitIds[number];
export const hasCharacterPortrait = (value:string):value is PortraitId => (portraitIds as readonly string[]).includes(value);
export function portraitIdForEntry(entryId:string|undefined):PortraitId|undefined {
  const found=/^pop\.image\.([a-z]+)\./.exec(entryId??'');
  return found&&hasCharacterPortrait(found[1])?found[1]:undefined;
}
const ink='#3E4B56';
function Hat({cowboy=false}:{cowboy?:boolean}) {
  return cowboy ? <g>
    <path d="M53 115 69 61 Q81 46 99 62 Q116 48 132 60 L150 115" fill="#B9824B"/>
    <path d="M62 96 Q104 111 144 96L150 114Q104 129 55 113Z" fill="#695447"/>
    <path d="M26 111 Q47 125 72 119 Q107 112 142 119 Q167 125 183 109 Q180 144 105 149 Q34 146 26 111Z" fill="#D6A569"/>
  </g> : <g>
    <path d="M45 105 47 77 Q100 30 157 76 L160 105Z" fill="#427CA5"/>
    <path d="M45 103 Q101 119 160 103L157 121Q103 137 48 120Z" fill="#293F5D"/>
    <path d="M49 120Q107 148 158 119Q145 155 103 159Q67 154 49 120Z" fill="#52667B"/>
    <path d="M72 74 Q105 57 132 74" fill="none" stroke="#A8C9DF" strokeWidth="5"/>
  </g>;
}
function Helmet({fire=false}:{fire?:boolean}) {
  return <g>
    <path d={fire?'M41 126 51 82Q103 34 155 82L164 126Z':'M43 124V95Q44 52 103 52Q161 52 162 95V124Z'} fill={fire?'#D86F4E':'#EBC458'}/>
    <path d="M93 55H111V119H93Z" fill={fire?'#EAA78B':'#F8E2A0'}/>
    <path d="M34 125 Q103 112 174 125L181 141H26Z" fill={fire?'#AE503C':'#C59C3E'}/>
    <path d="M64 90V112M141 90V112" fill="none" stroke={fire?'#FFD8AA':'#AE8B37'} strokeWidth="5"/>
  </g>;
}
function CowboyClue({rope=false}:{rope?:boolean}) {
  return <><g transform="translate(-8 -12) scale(.9)"><Hat cowboy/></g>
    {rope ? <g fill="none" stroke="#A9814B" strokeWidth="7"><ellipse cx="176" cy="124" rx="30" ry="40"/><path d="M173 162Q202 160 211 176Q214 185 190 181L160 174"/></g> : <g transform="translate(179 139)"><path d="M0-37 10-14 35-18 23 4 35 23 9 21 0 42-10 20-36 23-23 2-36-18-11-14Z" fill="#EBC866"/><circle r="12" fill="#FAE6A4"/></g>}
  </>;
}
function FireClue() {
  return <><g transform="translate(-9 -15) scale(.86)"><Helmet fire/></g><path d="M179 103Q219 113 205 150Q195 177 166 162Q142 148 163 132Q183 120 190 141" fill="none" stroke="#567B89" strokeWidth="12"/><path d="M188 140 176 104" stroke="#567B89" strokeWidth="10"/><path d="M170 99 183 96 190 114 175 119Z" fill="#D1B16D"/></>;
}
function FlightClue() {
  return <>
    <g fill="#E5EEF0"><path d="M40 73H133V91H40Z" fill="#9B7964"/><rect x="39" y="61" width="40" height="40" rx="14"/><rect x="94" y="61" width="40" height="40" rx="14"/><path d="M48 72 67 89M103 72 122 89" stroke="#85B8C6" strokeWidth="5"/></g>
    <path d="M126 127Q139 107 164 113Q185 116 194 141L194 153H119Z" fill="#58A4A2"/><path d="M166 116 174 137H194" fill="#DCEFF0"/><path d="M123 132 86 116 87 140 120 147" fill="#58A4A2"/><path d="M158 113V99M122 98H199M130 154V166M183 154V166M119 168H199" fill="none" strokeWidth="5"/>
  </>;
}
function BuildingClue() {
  return <><g transform="translate(-12 -5) scale(.78)"><Helmet/></g><path d="M142 99 169 58 186 67 164 113 191 145" fill="none" stroke="#788D9A" strokeWidth="15"/><path d="M180 133 210 121 211 163 170 165 156 151Z" fill="#C9A66D"/><path d="M174 165V174M190 165V174M206 163V172" strokeWidth="5"/></>;
}
function WaterClue() {
  return <><path d="M38 58 66 48 81 67 96 48 122 58 132 149 30 149Z" fill="#E39A53"/><path d="M68 65V145M94 65V145M32 104H127M32 127H130" stroke="#695950" strokeWidth="5"/><path d="M43 75 48 94M110 75 106 94" stroke="#FFE6AB" strokeWidth="6"/><circle cx="175" cy="126" r="42" fill="#F4EFDF"/><circle cx="175" cy="126" r="21" fill="#E8F2EF"/><path d="M166 85H184V104H166ZM166 149H184V167H166ZM134 117H154V135H134ZM196 117H216V135H196Z" fill="#C97360" stroke="none"/></>;
}
function RepairClue() {
  return <><path d="M42 79H119L113 168H48Z" fill="#6C9C8B"/><path d="M35 69H126V82H35ZM65 56H96V69H65Z" fill="#A3C5AC"/><path d="M68 108 82 96 95 108M96 119 102 137 83 142M71 139 57 127 65 113" fill="none" stroke="#EFF1DB" strokeWidth="5"/><path d="M156 57Q146 71 156 86L184 141Q189 152 200 146Q209 139 201 129L172 78Q177 60 164 52L165 69 157 74Z" fill="#A7B5BC"/><path d="M147 161 190 74" stroke="#9C7B59" strokeWidth="9"/><path d="M188 75 196 57" stroke="#788C9D" strokeWidth="5"/></>;
}
function SpaceClue() {
  return <><path d="M41 136V100Q42 51 91 48Q141 49 143 100V136Z" fill="#E9E4D9"/><path d="M54 112V99Q55 63 92 63Q127 63 130 99V112Q93 132 54 112Z" fill="#75A8BC"/><path d="M65 96Q66 76 87 75" fill="none" stroke="#D8EEF0" strokeWidth="5"/><path d="M35 133H149V151H35Z" fill="#96A8AF"/><path d="M174 54 180 69 197 70 184 81 188 98 174 89 160 98 164 81 151 70 168 69Z" fill="#E8C56F"/><circle cx="188" cy="143" r="21" fill="#CDA284"/><ellipse cx="188" cy="143" rx="34" ry="9" transform="rotate(-25 188 143)" fill="none" stroke="#B28F74"/></>;
}
function ShepherdClue() {
  return <><path d="M182 173V62Q184 38 202 46Q220 56 205 72" fill="none" stroke="#9A7C5B" strokeWidth="9"/><path d="M58 143V170M111 143V170" strokeWidth="8"/><path d="M53 94Q38 78 57 70Q60 53 78 63Q91 46 106 64Q129 54 135 78Q155 89 137 109Q146 132 125 137Q113 158 95 144Q73 153 64 137Q43 143 42 122Q25 103 53 94Z" fill="#F8F2DE"/><path d="M120 95Q153 87 160 113Q158 139 139 143Q123 132 120 95Z" fill="#929593"/><path d="M127 98 113 88M151 98 166 89" fill="none" strokeWidth="7"/><circle cx="144" cy="116" r="3" fill={ink}/></>;
}
function PiggyClue() {
  return <><path d="M65 139 60 168H81L88 143M141 143 147 168H167L161 137" fill="#BB877E"/><ellipse cx="113" cy="114" rx="64" ry="42" fill="#D8A496"/><path d="M65 88 63 62 86 78" fill="#D8A496"/><path d="M49 106H35V129H53" fill="#BE8A81"/><circle cx="71" cy="104" r="4" fill={ink}/><path d="M100 80H128" strokeWidth="5"/><path d="M177 106Q205 94 200 115Q191 131 183 117" fill="none" stroke="#BB877E" strokeWidth="6"/><circle cx="114" cy="43" r="16" fill="#E5C365"/><path d="M114 34V52" stroke="#AE8C3F" strokeWidth="3"/></>;
}
function DinosaurClue() {
  return <><path d="M68 143Q49 160 25 153Q33 180 79 168L115 172Q140 163 145 132L169 104Q194 106 201 88L194 62 156 55Q131 55 124 85L111 115Z" fill="#6F9C94"/><path d="M85 159 79 178H106L112 160M124 145 126 178H153L143 151" fill="#6F9C94"/><path d="M147 111 164 122 172 116" fill="none" strokeWidth="8"/><circle cx="158" cy="72" r="4" fill={ink}/><path d="M174 92H196" fill="none"/><path d="M134 91 119 79 117 97 106 95 106 112" fill="#A5BA97"/><circle cx="101" cy="143" r="9" fill="#A5BA97" stroke="none"/></>;
}
function LionClue({kind}:{kind:'cub'|'adult'|'lioness'}) {
  const adult=kind==='adult';
  return <g>
    <path d="M69 113Q47 89 34 106Q25 126 19 100" fill="none" stroke="#BA945C" strokeWidth="6"/><path d="M19 100 16 91 25 92 25 103Z" fill="#8E7051"/>
    <path d="M71 112Q101 94 137 110L160 131 154 152H69Z" fill="#CDA86B"/>
    <path d="M75 142 71 176H87L95 143M127 143 132 176H149L147 138" fill="#CDA86B"/>
    {adult&&<path d="M140 67Q153 42 179 47Q210 50 214 82Q225 107 207 127Q190 148 165 131Q139 132 137 107Q126 86 140 67Z" fill="#92734F"/>}
    <circle cx="153" cy={adult?72:80} r={kind==='cub'?14:11} fill="#CDA86B"/><circle cx="193" cy={adult?69:77} r={kind==='cub'?14:11} fill="#CDA86B"/>
    <path d={kind==='cub'?'M143 92Q146 68 176 71Q203 72 205 100L200 121Q176 139 152 120Z':'M148 82Q177 63 200 84L207 106Q204 129 181 131L153 113Z'} fill="#CDA86B"/>
    <ellipse cx="189" cy="111" rx="20" ry="13" fill="#F0DBAD" stroke="none"/><path d="M194 104 204 107 197 113Z" fill={ink}/><circle cx="174" cy="94" r="3" fill={ink}/><path d="M197 115 187 120" fill="none"/>
  </g>;
}
function MeerkatClue() {
  return <><path d="M119 157Q157 173 189 164Q172 183 123 174" fill="#C0A17A"/><path d="M102 81Q85 110 90 164L82 179H135L129 163Q142 109 124 81Z" fill="#C0A17A"/><ellipse cx="111" cy="130" rx="16" ry="33" fill="#E8D7B4" stroke="none"/><circle cx="92" cy="64" r="9" fill="#C0A17A"/><circle cx="132" cy="63" r="9" fill="#C0A17A"/><path d="M88 73Q86 51 111 50Q136 50 137 73L123 94H103Z" fill="#C0A17A"/><ellipse cx="100" cy="71" rx="7" ry="9" fill="#6C6254" stroke="none"/><ellipse cx="124" cy="71" rx="7" ry="9" fill="#6C6254" stroke="none"/><circle cx="101" cy="70" r="2" fill="#F9F2DF" stroke="none"/><circle cx="124" cy="70" r="2" fill="#F9F2DF" stroke="none"/><path d="M107 83 113 88 118 82" fill={ink}/><path d="M92 111 102 137M133 111 123 137" fill="none" strokeWidth="5"/></>;
}
function WarthogClue() {
  return <><path d="M64 131Q37 113 31 87" fill="none" stroke="#8F7B69" strokeWidth="5"/><path d="M30 86 26 77 35 79" fill="#6A5B4E"/><path d="M65 143 61 173H76L84 144M132 140 139 173H154L150 136" fill="#A58A71"/><ellipse cx="109" cy="119" rx="57" ry="37" fill="#A58A71"/><path d="M153 96 147 67 171 83 189 66 190 96" fill="#A58A71"/><path d="M146 95Q176 83 191 105L210 122 204 141 174 142 146 124Z" fill="#A58A71"/><ellipse cx="202" cy="130" rx="13" ry="12" fill="#BDA08C"/><circle cx="206" cy="129" r="3" fill={ink}/><circle cx="177" cy="106" r="3" fill={ink}/><path d="M181 135Q161 129 168 111Q165 139 193 143Z" fill="#F1E8CC"/><path d="M82 87 89 76 99 85 109 75 119 84 130 80" fill="#746252"/></>;
}
export default function CharacterPortrait({characterId,className,...rest}:{characterId:PortraitId;className?:string}&Omit<SVGProps<SVGSVGElement>,'children'>) {
  return <svg width="232" height="188" viewBox="0 0 232 188" xmlns="http://www.w3.org/2000/svg" {...rest} className={className} role="presentation" aria-hidden="true">
    <rect x="1" y="1" width="230" height="186" rx="25" fill="#F7F4E9"/>
    <ellipse cx="116" cy="173" rx="94" ry="7" fill="#DEDCCC"/>
    <g stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {characterId==='vaiana'&&<g><path d="M12 145Q39 124 66 145T120 145 174 145 220 145V172H12Z" fill="#68A9B0"/><path d="M27 128H149L128 151H50Z" fill="#A87350"/><path d="M84 128V35L128 118H84Z" fill="#F9E6AB"/><ellipse cx="181" cy="98" rx="22" ry="33" fill="#65A581"/><path d="M175 77Q197 86 178 111" fill="none" stroke="#CEEDAE" strokeWidth="5"/></g>}
      {characterId==='insideout'&&<g><path d="M25 112H208L220 159H13Z" fill="#65778E"/><path d="M53 131H178M78 144H150" stroke="#DAEAF2" strokeWidth="6"/><circle cx="45" cy="72" r="16" fill="#E9C24F"/><circle cx="82" cy="57" r="16" fill="#739ACB"/><circle cx="119" cy="71" r="16" fill="#D77C66"/><circle cx="156" cy="57" r="16" fill="#83B78A"/><circle cx="192" cy="72" r="16" fill="#AD8BB8"/></g>}
      {characterId==='paddington'&&<g><rect x="20" y="73" width="122" height="83" rx="9" fill="#AC7E5B"/><path d="M57 72V57H104V72M41 75V154M120 75V154" fill="none" strokeWidth="6"/><rect x="154" y="83" width="54" height="75" rx="11" fill="#E59B43"/><path d="M152 83H210V98H152Z" fill="#6A857A"/><path d="M161 114H201V142H161Z" fill="#F9E6BD"/><circle cx="181" cy="128" r="8" fill="#E19542"/></g>}
      {characterId==='mario'&&<g><path d="M28 48H76V103H120V143H60Q28 143 28 111Z" fill="#709E87"/><path d="M22 43H83V59H22ZM112 96H128V150H112Z" fill="#A2BD9E"/><path d="M154 39Q141 52 155 70L184 101 195 91 166 59Q177 47 167 36L163 49 156 49Z" fill="#A3AFB2"/><path d="M161 144L197 104M193 100L207 88" stroke="#946D58" strokeWidth="11"/></g>}
      {characterId==='totoro'&&<g><path d="M21 151Q72 135 109 150T211 145" fill="none" stroke="#7C9F99" strokeWidth="9"/><path d="M37 136V49M24 49H61V72H24Z" fill="#C4A26D"/><path d="M78 103Q113 46 157 103Q143 97 130 103Q118 98 106 103Q94 98 78 103Z" fill="#76869F"/><path d="M119 101V132Q119 146 131 142" fill="none" strokeWidth="5"/><path d="M90 34 81 49M120 26 111 41M151 36 142 51M179 54 170 69M198 80 189 95" stroke="#719DA8" strokeWidth="4"/></g>}
      {characterId==='spirited'&&<g><path d="M11 136H222V169H11Z" fill="#6D8495"/><path d="M52 73H180V151H52Z" fill="#AC7661"/><path d="M35 78Q65 64 72 46H161Q173 66 197 78Z" fill="#566A78"/><path d="M50 111H181M78 79V149M153 79V149" fill="none" strokeWidth="5"/><path d="M100 150V113H133V150Z" fill="#F6D58B"/><path d="M34 89V103M197 88V103" strokeWidth="4"/><ellipse cx="34" cy="114" rx="12" ry="16" fill="#F1A75D"/><ellipse cx="197" cy="114" rx="12" ry="16" fill="#F1A75D"/></g>}
      {characterId==='legomasters'&&<g><rect x="28" y="94" width="109" height="51" rx="5" fill="#6A9FAD"/><path d="M40 94V80H62V94M77 94V80H99V94M114 94V80H132V94" fill="#9AC1CB"/><rect x="123" y="62" width="80" height="47" rx="5" fill="#D59358"/><path d="M135 62V48H157V62M171 62V48H193V62" fill="#E6AB72"/></g>}
      {characterId==='maskedsinger'&&<g><path d="M26 67Q63 76 104 63L114 79Q97 127 71 116Q45 127 20 80Z" fill="#927BAF"/><ellipse cx="50" cy="89" rx="12" ry="7" fill="#F8F3E8"/><ellipse cx="87" cy="88" rx="12" ry="7" fill="#F8F3E8"/><g transform="rotate(24 164 111)"><rect x="154" y="89" width="20" height="68" rx="9" fill="#52798A"/><ellipse cx="164" cy="80" rx="21" ry="24" fill="#8DA8AF"/></g></g>}
      {characterId==='wildkids'&&<g><path d="M19 148 88 61 158 148Z" fill="#D2A363"/><path d="M66 148 89 111 111 148Z" fill="#705E52"/><path d="M171 149V90M149 114 171 66 194 114Z" fill="#739D7B"/><path d="M18 153H208" stroke="#77937C" strokeWidth="6"/></g>}
      {characterId==='fortet'&&<g><path d="M20 102H118V149H20Z" fill="#B6A48E"/><path d="M20 102V86H37V102H51V86H67V102H82V86H99V102H118" fill="#CDBBA1"/><path d="M53 149V122Q67 105 82 122V149" fill="#718185"/><circle cx="161" cy="77" r="22" fill="none" stroke="#B08747" strokeWidth="12"/><path d="M170 97 198 148M186 125 199 117M192 137 208 129" fill="none" stroke="#B08747" strokeWidth="12"/></g>}
      {characterId==='bastitest'&&<g><rect x="20" y="68" width="121" height="80" rx="6" fill="#D6A972"/><path d="M21 73 80 117 140 73" fill="none" strokeWidth="4"/><circle cx="80" cy="110" r="10" fill="#A96359"/><circle cx="178" cy="106" r="34" fill="#9CBBB9"/><path d="M178 70V59H191M178 106V86M178 106 192 115" fill="none" strokeWidth="5"/></g>}
      {characterId==='helasverige'&&<g><path d="M18 100H116Q111 146 67 152Q23 146 18 100Z" fill="#84A9AF"/><path d="M65 103 100 47" stroke="#7D6657" strokeWidth="7"/><path d="M139 117H205V149H139Z" fill="#D89976"/><path d="M137 117Q154 95 172 102Q187 92 208 117Z" fill="#F3D6C1"/><path d="M131 151H215" stroke="#8D817D" strokeWidth="6"/></g>}
      {characterId==='shrek'&&<g>
        <path d="M10 128Q68 103 116 126T222 123V171H10Z" fill="#8DA47B"/>
        <path d="M13 149Q54 132 90 147T175 152" fill="none" stroke="#627C65" strokeWidth="5"/>
        <path d="M41 128V76M48 126V91M192 124V73M200 127V89" fill="none" stroke="#5F6941" strokeWidth="4"/>
        <path d="M41 80V67M192 76V61" stroke="#7F573B" strokeWidth="10"/>
        <path d="M96 111Q74 97 78 42Q100 47 107 107M120 107Q124 50 146 42Q153 84 131 112" fill="#AA9B8B"/>
        <path d="M89 59Q92 83 101 97M137 60Q137 81 126 99" fill="none" stroke="#E7B8A9" strokeWidth="5"/>
      </g>}
      {characterId==='nemo'&&<g>
        <path d="M16 41Q102 28 216 44V151H16Z" fill="#A9DADD" stroke="none"/>
        <path d="M41 151V114M41 132 29 121M41 130 56 117M186 154V109M186 136 173 126M186 126 200 116" fill="none" stroke="#C46C77" strokeWidth="7"/>
        <path d="M61 98Q94 61 143 90L173 72V123L143 108Q97 136 61 98Z" fill="#E2964F"/>
        <path d="M96 80Q87 99 99 118M124 84Q119 96 127 113" fill="none" stroke="#FFF4DE" strokeWidth="9"/>
        <circle cx="75" cy="97" r="3" fill="#384653"/>
        <circle cx="63" cy="70" r="5" fill="#ECF9F7"/><circle cx="52" cy="57" r="4" fill="#ECF9F7"/>
      </g>}
      {characterId==='encanto'&&<g>
        <path d="M8 128 58 54 95 95 160 34 224 128Z" fill="#91B99C"/>
        <path d="M40 82 72 49 105 83Z" fill="#B76550"/>
        <path d="M48 83H98V145H48Z" fill="#F4C880"/>
        <path d="M104 105 150 72 195 105Z" fill="#B76550"/>
        <path d="M111 105H187V145H111Z" fill="#F4C880"/>
        <path d="M68 145V115Q75 103 83 115V145ZM139 145V116Q149 102 159 116V145Z" fill="#537B83"/>
        <path d="M35 157Q100 139 128 155T211 150" fill="none" stroke="#638C60" strokeWidth="6"/>
        <path d="m119 44 4 10 11 1-9 7 2 11-8-7-9 7 2-11-9-7 11-1Z" fill="#F6D66F"/>
      </g>}
      {characterId==='coco'&&<g>
        <path d="M28 165Q85 125 132 152T208 132" fill="none" stroke="#D88641" strokeWidth="6"/>
        {[38,64,93,122,152,182,202].map((x,i)=><g key={x} transform={`translate(${x} ${151+8*Math.sin(i)})`}>
          <path d="M0-9 4-5 9-4 8 2 5 8-2 9-8 5-9-2-5-7Z" fill="#EDA343" stroke="#BF682E"/>
          <circle r="2.5" fill="#F7D268" stroke="none"/>
        </g>)}
        <g transform="rotate(28 112 86)">
          <path d="M106 70V27H119V70Q136 66 136 80Q133 91 143 103Q154 126 126 137Q98 147 82 126Q73 111 87 97Q96 90 92 80Q91 69 106 70Z" fill="#CF9B62"/>
          <path d="M104 26V13H122V28Z" fill="#976849"/>
          <circle cx="113" cy="96" r="11" fill="#59463A"/>
          <path d="M111 25V119M115 25V119" stroke="#F8E8C8"/>
          <path d="M104 119H122" stroke="#59463A" strokeWidth="4"/>
        </g>
      </g>}
      {characterId==='chase'&&<g transform="translate(12 0)"><Hat/></g>}
      {characterId==='marshall'&&<FireClue/>}
      {characterId==='skye'&&<FlightClue/>}
      {characterId==='rubble'&&<BuildingClue/>}
      {characterId==='zuma'&&<WaterClue/>}
      {characterId==='rocky'&&<RepairClue/>}
      {(characterId==='woody'||characterId==='jessie')&&<CowboyClue rope={characterId==='jessie'}/>}
      {characterId==='buzz'&&<SpaceClue/>}
      {characterId==='bopeep'&&<ShepherdClue/>}
      {characterId==='rex'&&<DinosaurClue/>}
      {characterId==='hamm'&&<PiggyClue/>}
      {(characterId==='simba'||characterId==='mufasa'||characterId==='nala'||characterId==='scar')&&<LionClue kind={characterId==='simba'?'cub':characterId==='nala'?'lioness':'adult'}/>}
      {characterId==='timon'&&<MeerkatClue/>}
      {characterId==='pumbaa'&&<WarthogClue/>}
    </g>
  </svg>;
}

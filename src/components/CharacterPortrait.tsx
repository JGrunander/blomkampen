import type { SVGProps } from 'react';

/** Individually drawn vector portraits for the character questions.
 * These are stylized illustrations, not official/licensed franchise artwork.
 * Keep identity in the mapping only: never reveal an answer in SVG text/labels.
 */
export const portraitIds = [
  'simba', 'mufasa', 'timon', 'pumbaa', 'nala', 'scar',
  'woody', 'buzz', 'jessie', 'rex', 'hamm', 'bopeep',
  'chase', 'skye', 'marshall', 'rubble', 'zuma', 'rocky',
] as const;
export type PortraitId = typeof portraitIds[number];
export const hasCharacterPortrait = (value: string): value is PortraitId =>
  (portraitIds as readonly string[]).includes(value);
export function portraitIdForEntry(entryId: string | undefined): PortraitId | undefined {
  const found = /^pop\.image\.([a-z]+)\./.exec(entryId ?? '');
  return found && hasCharacterPortrait(found[1]) ? found[1] : undefined;
}
const ink = '#493F48';
function Eye({ x, y, iris = '#71462C', narrow = false }: { x: number; y: number; iris?: string; narrow?: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse rx="12" ry={narrow ? 9 : 15} fill="#FFFEF7" stroke={ink} strokeWidth="2" />
    <ellipse cx="1" cy="1" rx="6.5" ry={narrow ? 8 : 11} fill={iris} stroke="none" />
    <ellipse cx="2" cy="2" rx="3.8" ry="7" fill="#262B36" stroke="none" />
    <circle cx="4" cy="-4" r="3" fill="white" stroke="none" />
  </g>;
}
function Smile({ y = 143, width = 19 }: { y?: number; width?: number }) {
  return <path d={`M${140 - width} ${y} Q140 ${y + 14} ${140 + width} ${y}`} fill="none" stroke={ink} strokeWidth="3" />;
}
function Badge({ color = '#F8CF59', symbol = 'star' }: { color?: string; symbol?: 'star' | 'paw' | 'water' | 'wing' | 'tool' | 'leaf' }) {
  return <g transform="translate(140 187)">
    <path d="M-16-15 Q0-21 16-15 L14 5 Q8 14 0 19 Q-8 14-14 5Z" fill={color} stroke="white" strokeWidth="3" />
    {symbol === 'star' && <path d="M0-10 3-3 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-3Z" fill="#FFF9E8" stroke="none" />}
    {symbol === 'paw' && <g fill="white" stroke="none"><ellipse cy="4" rx="7" ry="5" /><circle cx="-8" cy="-4" r="3" /><circle cx="0" cy="-8" r="3" /><circle cx="8" cy="-4" r="3" /></g>}
    {symbol === 'water' && <path d="M0-10 Q-15 6 0 10 Q15 6 0-10Z" fill="white" stroke="none" />}
    {symbol === 'wing' && <path d="M-12-6 0-1 12-6 8 3 0 9-8 3Z" fill="white" stroke="none" />}
    {symbol === 'tool' && <path d="M-7 9 6-8 M2-10 10-2" stroke="white" strokeWidth="5" />}
    {symbol === 'leaf' && <path d="M-8 9 Q-14-9 10-10 Q14 10-8 9 M-8 9 5-5" fill="white" stroke="#DCEEE1" strokeWidth="2" />}
  </g>;
}

type PupId = 'chase' | 'skye' | 'marshall' | 'rubble' | 'zuma' | 'rocky';
function Pup({ variant }: { variant: PupId }) {
  const coats = { chase: '#B67A42', skye: '#C58C58', marshall: '#FFFDF4', rubble: '#BA8048', zuma: '#875337', rocky: '#929EA7' };
  const outfits = { chase: '#2464AF', skye: '#DF629C', marshall: '#D94447', rubble: '#F4C640', zuma: '#EF873C', rocky: '#53A66F' };
  const c = coats[variant], outfit = outfits[variant];
  const upright = variant === 'chase' || variant === 'rocky';
  return <g stroke={ink} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
    <path d="M78 208 85 170 Q103 155 140 157 Q178 155 195 170 L203 208Z" fill={outfit} />
    <path d="M87 175 103 164 121 211 M193 175 177 164 159 211" fill="none" stroke="#FFFFFF" strokeOpacity=".6" strokeWidth="5" />
    {upright ? <>
      <path d={variant === 'chase' ? 'M82 91 Q64 59 69 17 Q91 23 111 64Z' : 'M80 99 Q48 68 58 31 Q89 33 111 71Z'} fill={variant === 'chase' ? '#694733' : '#596670'} />
      <path d={variant === 'chase' ? 'M198 91 Q218 54 210 17 Q186 25 170 65Z' : 'M178 65 Q220 32 228 63 L213 100 191 91Z'} fill={variant === 'chase' ? '#694733' : '#596670'} />
      <path d="M81 34 91 76 103 65 M199 37 186 74 177 66" fill="#DDA78A" stroke="none" />
    </> : <>
      <path d={variant === 'skye' ? 'M87 75 Q44 60 42 105 Q40 150 72 164 Q87 161 95 119Z' : variant === 'rubble' ? 'M90 73 59 61 Q55 92 80 110Z' : 'M87 69 Q53 56 52 94 L58 138 Q64 153 80 139 L101 91Z'} fill={variant === 'marshall' ? '#37414A' : variant === 'zuma' ? '#5E3B2E' : '#986039'} />
      <path d={variant === 'skye' ? 'M193 75 Q235 61 238 105 Q241 150 209 164 Q194 159 185 119Z' : variant === 'rubble' ? 'M190 73 221 61 Q225 92 200 110Z' : 'M193 69 Q228 56 228 94 L222 138 Q216 153 200 139 L179 91Z'} fill={variant === 'marshall' ? '#37414A' : variant === 'zuma' ? '#5E3B2E' : '#986039'} />
      {variant === 'skye' && <path d="M56 107 Q52 131 68 144 M224 107 Q228 131 212 144" fill="none" stroke="#E2AD7B" strokeWidth="5" />}
    </>}
    <path d={variant === 'rubble' ? 'M82 87 Q84 52 140 53 Q194 52 198 87 L207 129 Q206 166 140 170 Q73 166 73 131Z' : variant === 'skye' ? 'M89 72 Q140 40 191 72 L190 119 Q184 161 140 167 Q96 161 90 120Z' : 'M85 74 Q140 38 195 74 L198 121 Q191 160 140 170 Q89 160 82 121Z'} fill={c} />
    {variant === 'chase' && <path d="M90 74 Q108 58 126 77 L119 113 94 123 84 111Z M190 74 Q172 58 154 77 L161 113 186 123 196 111Z" fill="#6C4A35" stroke="none" />}
    {variant === 'rocky' && <path d="M90 83 Q108 66 127 86 L120 119 89 126Z" fill="#586670" stroke="none" />}
    {variant === 'marshall' && <g fill="#37414A" stroke="none"><ellipse cx="96" cy="119" rx="10" ry="14" transform="rotate(-20 96 119)" /><ellipse cx="177" cy="81" rx="9" ry="7" /><ellipse cx="180" cy="143" rx="7" ry="5" /></g>}
    {variant === 'rubble' && <path d="M128 59 Q140 52 151 60 L157 112 177 129 Q180 157 140 162 Q100 157 103 129 L122 111Z" fill="#FFF3D7" stroke="none" />}
    <path d={variant === 'skye' ? 'M111 128 Q140 110 169 128 Q177 145 158 156 L140 164 122 156 Q103 146 111 128Z' : 'M102 126 Q117 115 140 124 Q164 115 178 128 Q190 154 140 164 Q91 154 102 126Z'} fill={variant === 'zuma' ? '#B68156' : '#F8E6C8'} stroke="none" />
    <Eye x={115} y={105} iris={variant === 'skye' ? '#9C5277' : '#70462B'} /><Eye x={165} y={105} iris={variant === 'skye' ? '#9C5277' : '#70462B'} />
    <path d="M130 129 Q140 123 150 129 Q151 138 140 141 Q129 138 130 129Z" fill="#29333E" />
    <path d="M140 141V146 M122 145 Q140 158 158 145" fill="none" />
    <path d="M102 86 119 83 M161 83 177 86" fill="none" strokeWidth="4" />
    {variant === 'chase' && <><path d="M88 69 91 48 Q139 19 189 48 L192 69Z" fill={outfit} /><path d="M89 69 Q140 83 193 69 L179 81 Q140 90 100 80Z" fill="#233E64" /><path d="M127 44 140 39 153 44 150 59 140 65 130 59Z" fill="#F9D364" /></>}
    {variant === 'marshall' && <><path d="M89 64 Q88 24 140 22 Q191 24 191 64Z" fill={outfit} /><path d="M79 65 Q140 53 201 65 L206 78 75 78Z" fill="#B83139" /><path d="M130 25V56 M150 25V56" stroke="#EE8580" /><path d="M126 44 140 38 154 44 153 65 140 71 127 65Z" fill="#F5CA60" /></>}
    {variant === 'rubble' && <><path d="M88 68 Q86 28 140 28 Q195 28 192 68Z" fill={outfit} /><rect x="132" y="26" width="16" height="39" rx="5" fill="#FFE288" /><path d="M80 70H200" stroke="#E1A72E" strokeWidth="12" /><path d="M104 46V61 M176 46V61" stroke="#D39F2C" /></>}
    {variant === 'skye' && <><path d="M95 66 Q96 34 140 37 Q184 34 185 66" fill={outfit} /><path d="M100 64H180" stroke="#A54277" strokeWidth="9" /><rect x="99" y="48" width="35" height="25" rx="10" fill="#D4EFF5" stroke="#A64E7E" strokeWidth="5" /><rect x="146" y="48" width="35" height="25" rx="10" fill="#D4EFF5" stroke="#A64E7E" strokeWidth="5" /><path d="M107 54 119 67 M154 54 166 67" stroke="white" strokeWidth="4" /><path d="M132 78 Q140 62 148 79" fill="#ECC297" stroke="none" /></>}
    {variant === 'zuma' && <><path d="M86 73 Q87 28 140 28 Q194 28 194 73 L178 70 Q140 55 103 71Z" fill={outfit} /><path d="M123 31 119 59 M156 31 161 59" stroke="#FFD8A5" strokeWidth="6" /><path d="M130 43 140 37 150 43 148 57 132 57Z" fill="#F8D37D" /></>}
    {variant === 'rocky' && <><path d="M90 65 Q89 29 137 29 Q182 31 186 62Z" fill={outfit} /><path d="M101 63 Q161 52 202 66 L215 76 Q177 83 119 76Z" fill="#307852" /><path d="M128 40 143 35 157 41 150 54 134 54Z" fill="#F0F5D9" /></>}
    <Badge color={outfit} symbol={variant === 'chase' ? 'star' : variant === 'skye' ? 'wing' : variant === 'rubble' ? 'tool' : variant === 'zuma' ? 'water' : variant === 'rocky' ? 'leaf' : 'paw'} />
  </g>;
}

function Lion({ variant }: { variant: 'simba' | 'nala' | 'mufasa' | 'scar' }) {
  const adult = variant === 'mufasa' || variant === 'scar', scar = variant === 'scar';
  const fur = { simba: '#EAB355', nala: '#E9CAA0', mufasa: '#CF8E40', scar: '#B47B43' }[variant];
  const mane = scar ? '#383139' : '#88442F';
  return <g stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    {adult && <path d={scar ? 'M140 17 170 29 184 21 193 47 218 65 209 89 225 111 211 143 218 170 183 184 172 213 141 199 110 213 95 187 68 177 72 147 56 119 71 91 66 68 93 48 102 23Z' : 'M140 17 Q195 13 208 59 L226 91 216 121 225 152 201 171 184 206 145 196 111 209 88 181 61 159 66 125 55 97 71 63 Q83 15 140 17Z'} fill={mane} />}
    {!adult && <path d="M88 208 99 173 Q140 155 181 173 L193 208" fill={fur} />}
    <circle cx={adult ? 94 : 85} cy="70" r={adult ? 22 : 26} fill={fur} /><circle cx={adult ? 186 : 195} cy="70" r={adult ? 22 : 26} fill={fur} />
    <circle cx={adult ? 94 : 85} cy="70" r="13" fill="#B9846F" stroke="none" /><circle cx={adult ? 186 : 195} cy="70" r="13" fill="#B9846F" stroke="none" />
    <path d={scar ? 'M101 65 Q140 42 177 67 L181 121 162 162 144 180 124 163 100 124Z' : adult ? 'M91 69 Q140 37 189 69 L190 118 Q182 164 140 178 Q98 164 90 118Z' : 'M84 84 Q89 47 140 47 Q191 47 196 84 L190 126 Q177 164 140 173 Q103 164 90 126Z'} fill={fur} />
    {variant === 'simba' && <path d="M119 52 121 38 137 44 149 33 153 46 166 43 161 58" fill="#BA7337" stroke="none" />}
    {adult && <path d={scar ? 'M101 64 127 40 151 51 177 67 166 43 139 31 113 40Z' : 'M91 69 Q106 29 140 38 Q174 27 189 69 L173 59 166 47 143 56 119 46 108 62Z'} fill={mane} stroke="none" />}
    <path d={scar ? 'M110 130 Q126 119 142 130 Q158 116 174 132 L165 150 143 162 119 151Z' : 'M103 132 Q115 114 140 128 Q165 114 177 132 Q183 157 140 164 Q97 157 103 132Z'} fill="#F9E5C1" stroke="none" />
    <Eye x={114} y={scar ? 102 : 104} iris={variant === 'nala' ? '#3D9290' : scar ? '#96AE46' : '#A86E27'} narrow={scar} /><Eye x={166} y={scar ? 100 : 104} iris={variant === 'nala' ? '#3D9290' : scar ? '#96AE46' : '#A86E27'} narrow={scar} />
    <path d={scar ? 'M101 88 126 94 M153 91 178 82' : 'M102 84 Q112 79 122 83 M157 83 Q167 79 177 84'} fill="none" strokeWidth={adult ? 5 : 3} />
    <path d="M128 127 Q140 121 152 127 L141 140Z" fill={scar ? '#4A3032' : '#9E5A50'} /><path d="M141 140V147 M124 147 Q140 157 157 146" fill="none" />
    <path d="M107 136 84 132 M108 144 83 146 M173 136 196 132 M172 144 197 146" stroke="#7B6450" strokeWidth="1.6" />
    {scar && <><path d="M167 83 160 115" stroke="#853D38" strokeWidth="4" /><path d="M136 164 144 186 153 164" fill={mane} /></>}
    {variant === 'nala' && <path d="M102 100 96 96 M178 100 184 96" strokeWidth="3" />}
  </g>;
}
function Meerkat() {
  return <g stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M115 146 Q92 170 99 209 H176 Q184 175 161 146Z" fill="#C78D50" /><path d="M120 154 Q108 184 118 209H160 Q172 181 155 154" fill="#F1D5A6" stroke="none" />
    <circle cx="99" cy="67" r="17" fill="#C78D50" /><circle cx="181" cy="67" r="17" fill="#C78D50" /><circle cx="99" cy="67" r="9" fill="#8B5940" stroke="none" /><circle cx="181" cy="67" r="9" fill="#8B5940" stroke="none" />
    <path d="M98 86 Q98 49 140 49 Q182 49 182 86 L170 125 Q156 154 140 161 Q124 154 110 125Z" fill="#C78D50" />
    <path d="M129 52 129 39 140 44 151 36 152 53" fill="#9D5833" stroke="none" />
    <ellipse cx="116" cy="96" rx="20" ry="26" fill="#EFE0BB" stroke="none" /><ellipse cx="164" cy="96" rx="20" ry="26" fill="#EFE0BB" stroke="none" />
    <Eye x={117} y={96} /><Eye x={163} y={96} /><path d="M105 73 124 75 M156 75 175 71" fill="none" strokeWidth="4" />
    <path d="M120 120 Q140 107 160 120 L145 133 135 133Z" fill="#8B4D33" /><path d="M121 138 Q141 152 162 133 Q152 158 136 151Z" fill="#673D36" /><path d="M127 141 151 140" stroke="white" strokeWidth="5" />
    <path d="M103 171 Q86 195 125 190 M177 171 Q192 186 157 188" fill="none" stroke="#9A623C" strokeWidth="10" />
  </g>;
}
function Warthog() {
  return <g stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M71 208 Q64 162 99 148H182 Q215 170 211 208" fill="#9D5C42" />
    <path d="M82 93 Q41 92 38 52 Q73 49 99 73 M184 85 Q203 49 239 53 Q239 90 199 99" fill="#9D5C42" /><path d="M54 61 81 78 M222 62 202 79" stroke="#CF9877" strokeWidth="10" />
    <path d="M84 73 Q140 43 194 76 L208 126 Q214 179 142 190 Q67 178 70 131Z" fill="#B7714F" />
    <path d="M112 62 116 29 129 40 142 22 153 40 168 31 169 64" fill="#4C3231" />
    <Eye x={112} y={102} /><Eye x={172} y={102} /><path d="M98 82 120 78 M162 78 184 82" strokeWidth="5" />
    <path d="M87 151 Q38 137 64 105 Q61 136 96 127 M193 151 Q242 137 216 105 Q219 136 184 127" fill="#FFF1CC" />
    <ellipse cx="140" cy="145" rx="52" ry="30" fill="#D08B69" /><ellipse cx="120" cy="143" rx="12" ry="9" fill="#603E36" stroke="none" /><ellipse cx="161" cy="143" rx="12" ry="9" fill="#603E36" stroke="none" />
    <path d="M114 178 Q143 196 170 177" fill="#663D32" /><path d="M135 181H155" stroke="#FFEDD4" strokeWidth="6" />
  </g>;
}

type HumanId = 'woody' | 'jessie' | 'bopeep';
function HumanToy({ variant }: { variant: HumanId }) {
  const woody = variant === 'woody', peep = variant === 'bopeep';
  return <g stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    {!woody && !peep && <path d="M175 92 Q205 119 187 157 L203 172 190 183 180 168 Q164 139 170 108" fill="#B9492B" stroke="#843C2C" strokeWidth="8" />}
    {peep && <><path d="M200 211 211 68 Q211 42 230 48 Q249 57 230 78" fill="none" stroke="#568FA4" strokeWidth="8" /><path d="M89 149 Q54 170 67 211H115Z" fill="#BC9ACF" /></>}
    <path d="M69 211 78 168 Q99 151 126 154H155 Q184 151 204 169 L214 211Z" fill={peep ? '#77B8DA' : woody ? '#EDBD4D' : '#FCF6E7'} />
    {woody && <><path d="M90 168H191 M80 184H202 M76 201H207 M105 161V210 M124 159V210 M146 159V210 M166 159V210 M187 166V210" stroke="#BD8135" strokeWidth="1.4" /><path d="M94 161 113 161 105 211H77Z M168 161 187 163 203 211H177Z" fill="#FFF8E7" /><path d="M92 174 103 179 94 190 83 184 M88 202 99 199 104 211H82 M181 170 192 181 179 190 176 178 M187 199 198 196 203 209 191 211" fill="#40383A" stroke="none" /><path d="M120 151 140 169 162 151 155 176 140 171 128 184Z" fill="#C94F42" /></>}
    {!woody && !peep && <><path d="M81 169 119 158 128 184 100 178 87 187Z M199 169 161 158 152 184 180 178 193 187Z" fill="#EDC74F" /><path d="M119 185 119 211 M161 185V211" stroke="#CE9E34" /><circle cx="140" cy="190" r="3" fill="#B48838" /></>}
    {peep && <><path d="M103 160 140 184 177 160 167 196H113Z" fill="#D4EBF3" /><path d="M119 194H164V211H115Z" fill="#EB9CBC" /><path d="M104 169 100 211 M179 169 184 211" stroke="#4B8BAC" /></>}
    <path d="M128 132V155 Q140 168 153 155V132" fill="#EEC3A0" />
    <ellipse cx="88" cy="105" rx="10" ry="15" fill="#F4D1AD" /><ellipse cx="192" cy="105" rx="10" ry="15" fill="#F4D1AD" />
    <path d={woody ? 'M93 72 Q140 42 187 72 L184 117 Q172 151 140 156 Q109 151 96 118Z' : 'M94 75 Q140 43 186 75 L185 113 Q175 149 140 153 Q105 149 95 113Z'} fill="#F5D4B5" />
    <path d={peep ? 'M91 98 Q72 49 109 45 Q140 24 176 48 Q202 68 188 102 L179 78 Q147 89 132 60 Q118 85 95 80Z' : woody ? 'M94 96 Q82 57 112 52 L173 54 Q197 67 185 98 L177 72 Q129 83 102 69Z' : 'M93 100 Q83 62 109 52 L174 53 Q197 70 186 100 L176 70 Q149 88 116 68 L102 85Z'} fill={peep ? '#EDCB70' : woody ? '#764932' : '#B94D30'} />
    {peep && <><path d="M89 61 Q95 37 118 44 M104 56 Q125 34 143 48" fill="none" stroke="#FFE6A2" strokeWidth="6" /><path d="M94 55 80 40 79 69 97 64 111 76 114 47Z" fill="#EAA1BC" /><circle cx="98" cy="60" r="6" fill="#CB6D96" /></>}
    <Eye x={117} y={104} iris={woody ? '#936B39' : peep ? '#528BAB' : '#4B967A'} /><Eye x={163} y={104} iris={woody ? '#936B39' : peep ? '#528BAB' : '#4B967A'} />
    <path d="M108 83 124 84 M156 84 173 83" stroke={peep ? '#B39045' : '#824730'} strokeWidth="3" />
    <path d="M141 108 137 121 145 122" fill="none" stroke="#C79477" strokeWidth="2" />
    <Smile y={134} width={woody ? 20 : 16} />
    {!woody && <><ellipse cx="107" cy="125" rx="9" ry="4" fill="#EBA197" stroke="none" /><ellipse cx="175" cy="125" rx="9" ry="4" fill="#EBA197" stroke="none" /></>}
    {!peep && <><path d={woody ? 'M79 63 91 26 Q112 18 140 31 Q168 18 189 26 L201 63Z' : 'M83 58 Q94 21 140 24 Q185 21 197 58Z'} fill={woody ? '#99613C' : '#C64F3B'} /><path d="M82 55 Q140 68 199 55L202 66 Q140 79 78 66Z" fill={woody ? '#684534' : '#9B382D'} /><path d="M43 61 Q76 62 94 68 Q140 78 186 68 Q207 61 237 61 Q225 89 140 86 Q57 89 43 61Z" fill={woody ? '#B77D4A' : '#DB6550'} /><path d="M60 68 Q140 94 219 68" fill="none" stroke={woody ? '#E4B273' : '#F4D49A'} strokeWidth="2" strokeDasharray="3 5" /></>}
    {woody && <path d="M181 180 184 188 193 188 186 194 189 202 181 197 174 202 176 194 169 188 178 188Z" fill="#F9D466" stroke="#A67E32" strokeWidth="1.5" />}
  </g>;
}
function SpaceToy() {
  return <g stroke={ink} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
    <path d="M92 156 27 132 27 176 93 190 M188 156 253 132 253 176 187 190" fill="#F4F5EC" /><path d="M27 136 40 141 40 173 27 176 M253 136 240 141 240 173 253 176" fill="#CE5355" /><path d="M49 145 68 152 M212 152 231 145" stroke="#8D80B6" strokeWidth="7" />
    <path d="M72 211 76 166 Q94 146 140 146 Q188 146 204 166 L209 211Z" fill="#F3F5ED" /><path d="M89 158 105 192 175 192 191 158 170 149 110 149Z" fill="#8BC14F" /><path d="M82 170 98 210 M198 170 183 210" stroke="#8F7DB3" strokeWidth="11" />
    <path d="M91 128 Q76 100 82 63 Q83 21 140 20 Q197 21 198 63 Q203 100 189 128" fill="#E4F6F5" fillOpacity=".6" stroke="#91BBC9" strokeWidth="4" />
    <path d="M94 73 Q93 36 140 36 Q187 36 186 73L182 133 160 157H120L98 133Z" fill="#7E63A5" />
    <path d="M105 73 Q140 56 175 73L175 118 Q170 145 140 147 Q110 145 105 118Z" fill="#F1CFAF" />
    <path d="M101 72 Q140 46 179 72 L174 84 Q140 68 106 84Z" fill="#7E63A5" />
    <Eye x={121} y={101} iris="#5C85A2" narrow /><Eye x={161} y={101} iris="#5C85A2" narrow /><path d="M108 88 130 85 M151 85 173 88" strokeWidth="4" />
    <path d="M139 103 134 118H144" fill="none" stroke="#C09274" /><Smile y={128} width={17} />
    <path d="M138 139 Q144 133 146 140 Q144 146 139 142" fill="none" stroke="#9D7767" strokeWidth="2" />
    <path d="M90 124 Q140 160 190 124L185 144 Q140 170 95 144Z" fill="#D9E6E3" />
    <path d="M97 46 Q89 62 91 80" stroke="white" strokeWidth="5" fill="none" />
    <rect x="110" y="174" width="28" height="13" rx="3" fill="#376F8A" /><circle cx="155" cy="178" r="5" fill="#D95652" /><path d="M170 173V184 M178 173V184" stroke="#D5B34C" strokeWidth="4" /><path d="M118 204H162" stroke="#72628D" strokeWidth="7" />
  </g>;
}
function Rex() {
  return <g stroke="#365E46" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    <path d="M170 167 Q209 192 240 180 Q234 213 182 205" fill="#69A65C" />
    <path d="M87 211 Q78 158 103 129L168 122 Q204 151 195 211Z" fill="#7AB568" /><path d="M115 156 Q146 145 171 160 L177 211H105Z" fill="#C0D28B" stroke="none" />
    <path d="M85 94 Q66 43 102 32 Q137 20 157 50 L179 68 Q213 73 211 105 Q204 137 152 142 L111 132Z" fill="#7AB568" />
    <ellipse cx="111" cy="62" rx="17" ry="21" fill="#F5F2CC" /><ellipse cx="145" cy="62" rx="17" ry="21" fill="#F5F2CC" /><ellipse cx="116" cy="64" rx="6" ry="10" fill="#233F32" stroke="none" /><ellipse cx="150" cy="64" rx="6" ry="10" fill="#233F32" stroke="none" /><circle cx="118" cy="60" r="2.5" fill="white" stroke="none" /><circle cx="152" cy="60" r="2.5" fill="white" stroke="none" />
    <path d="M91 39 110 34 M135 35 151 41" fill="none" /><path d="M91 104 Q144 132 204 102 Q180 143 133 132Z" fill="#42714C" />
    <path d="M102 110 111 123 121 116 131 129 141 121 152 132 163 123 173 128 184 116 192 118" fill="#FFF8DA" stroke="none" />
    <ellipse cx="183" cy="85" rx="4" ry="3" fill="#365E46" /><ellipse cx="198" cy="88" rx="3" ry="2" fill="#365E46" />
    <path d="M99 161 76 177 68 167 M178 161 196 176 205 167" fill="none" stroke="#365E46" strokeWidth="12" /><path d="M99 161 76 177 68 167 M178 161 196 176 205 167" fill="none" stroke="#7AB568" strokeWidth="7" />
    <path d="M73 177 67 181 M199 176 207 180" stroke="#F0E5BD" strokeWidth="3" /><path d="M98 208H117 M166 208H186" stroke="#47774D" strokeWidth="9" /><g fill="#5E9953" stroke="none"><circle cx="92" cy="90" r="4" /><circle cx="104" cy="96" r="3" /><circle cx="186" cy="191" r="4" /><circle cx="94" cy="193" r="3" /></g>
  </g>;
}
function Piggy() {
  return <g stroke="#955D6B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M221 145 Q248 131 244 154 Q236 174 227 158 Q222 146 238 146" fill="none" strokeWidth="6" />
    <path d="M82 185 80 211H105L111 188 M176 187 180 211H204L204 182" fill="#CE8C9C" />
    <ellipse cx="145" cy="134" rx="82" ry="64" fill="#E9ACB9" />
    <path d="M95 80 79 43 Q106 42 122 70 M166 69 Q185 41 211 49L196 88" fill="#E9ACB9" /><path d="M91 53 101 75 113 69 M178 72 197 58 190 80" fill="#C67F92" stroke="none" />
    <path d="M130 77 159 77" stroke="#754956" strokeWidth="6" /><path d="M130 74H159" stroke="#F6CDD3" strokeWidth="2" />
    <Eye x={114} y={112} iris="#4D7396" narrow /><Eye x={171} y={112} iris="#4D7396" narrow /><path d="M101 95 122 93 M161 92 181 96" stroke="#88505F" strokeWidth="3" />
    <ellipse cx="142" cy="147" rx="39" ry="27" fill="#F3C4CC" /><ellipse cx="128" cy="146" rx="6" ry="10" fill="#9E6175" stroke="none" /><ellipse cx="156" cy="146" rx="6" ry="10" fill="#9E6175" stroke="none" /><path d="M124 181 Q145 190 169 177" fill="none" /><path d="M79 206H103 M181 206H203" stroke="#9F6375" strokeWidth="5" />
  </g>;
}

export default function CharacterPortrait({ characterId, className, ...rest }: { characterId: PortraitId; className?: string } & Omit<SVGProps<SVGSVGElement>, 'children'>) {
  return <svg width="232" height="188" viewBox="0 0 280 227" xmlns="http://www.w3.org/2000/svg" {...rest} className={className} role="presentation" aria-hidden="true">
    <rect x="1" y="1" width="278" height="225" rx="28" fill="#F7F4E9" />
    <circle cx="140" cy="107" r="92" fill="#EAEADD" />
    <ellipse cx="140" cy="212" rx="91" ry="8" fill="#DCD9C9" />
    {(characterId === 'simba' || characterId === 'nala' || characterId === 'mufasa' || characterId === 'scar') && <Lion variant={characterId} />}
    {characterId === 'timon' && <Meerkat />}
    {characterId === 'pumbaa' && <Warthog />}
    {(characterId === 'woody' || characterId === 'jessie' || characterId === 'bopeep') && <HumanToy variant={characterId} />}
    {characterId === 'buzz' && <SpaceToy />}
    {characterId === 'rex' && <Rex />}
    {characterId === 'hamm' && <Piggy />}
    {(characterId === 'chase' || characterId === 'skye' || characterId === 'marshall' || characterId === 'rubble' || characterId === 'zuma' || characterId === 'rocky') && <Pup variant={characterId} />}
  </svg>;
}

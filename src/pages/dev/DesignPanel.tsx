import {hslToHex,hexToHsl} from "@/content/colours";
import { useState } from 'react';
import { defaultDesign, validDesign, type DesignSettings } from '@/content/design';
import { downloadJson } from './ContentPanel';
import PreviewFrame from './PreviewFrame';
import { previewUrl } from './previewUrl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export default function DesignPanel() {
 const [d,setD]=useState<DesignSettings>(()=>{try{const p=JSON.parse(localStorage.getItem('blomkampen.design.draft')??'null');if(validDesign(p))return p;}catch{/* Unavailable local storage/preview uses the saved defaults. */}return defaultDesign;});
 const [error,setError]=useState('');
 const update=(n:DesignSettings)=>{setD(n);try{localStorage.setItem('blomkampen.design.draft',JSON.stringify(n));}catch{setError('Kunde inte spara designen på enheten. Exportera ditt val.');}};
 return <section className="space-y-4"><h1 className="text-2xl font-bold">Design</h1><p>Prova färg och hörnradie direkt i förhandsvisningen. Exportera design.json för att föra in valet i GitHub.</p><div className="flex flex-wrap gap-4"><label>Huvudfärg<input aria-label="Huvudfärg" className="block h-12 w-24 cursor-pointer" type="color" value={hslToHex(d.primary)} onChange={e=>update({...d,primary:hexToHsl(e.target.value)})}/></label><label>Bakgrund<input aria-label="Bakgrund" className="block h-12 w-24 cursor-pointer" type="color" value={hslToHex(d.background)} onChange={e=>update({...d,background:hexToHsl(e.target.value)})}/></label><label>Hörnradie: {d.radius} rem<input className="block" aria-label="Hörnradie" type="range" min="0" max="2" step="0.1" value={d.radius} onChange={e=>update({...d,radius:Number(e.target.value)})}/></label></div>{!validDesign(d)&&<p role="alert">Ange giltiga HSL-värden, exempelvis 45 95% 55%.</p>}{error&&<p role="alert">{error}</p>}<div className="flex gap-2"><Button disabled={!validDesign(d)} onClick={()=>downloadJson('design.json',d)}>Exportera design</Button><Button variant="outline" onClick={()=>update(defaultDesign)}>Återställ</Button></div><PreviewFrame src={previewUrl('sv')} width={1024} height={768} title="Design på iPad" design={d}/></section>;
}

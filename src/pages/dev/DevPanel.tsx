import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import ContentPanel from './ContentPanel';
import {publishedCatalog} from '@/content/runtime';
import DesignPanel from './DesignPanel';
import PreviewFrame from './PreviewFrame';
import { previewUrl, PREVIEW_LANGS, isTrustedPreviewMessage, type PreviewLang } from './previewUrl';
const devices = [
 {name:'iPad liggande',w:1024,h:768},
 {name:'iPad Air',w:1180,h:820},
 {name:'iPad Pro',w:1366,h:1024},
 {name:'iPad stående',w:768,h:1024},
 {name:'Mobil',w:390,h:844},
 {name:'Mobil liggande',w:844,h:390},
 {name:'Liten mobil',w:360,h:640},
 {name:'Bärbar dator',w:1366,h:768},
 {name:'Bärbar dator – stor',w:1440,h:900},
 {name:'Dator / TV – Full HD',w:1920,h:1080},
 {name:'Dator – QHD',w:2560,h:1440},
 {name:'Ultrabred skärm',w:3440,h:1440},
 {name:'TV / storbild – 4K',w:3840,h:2160},
 {name:'Stående informationsskärm',w:1080,h:1920},
];
export default function DevPanel(){
 const [tab,setTab]=useState('content'),[lang,setLang]=useState<PreviewLang>('sv'),[device,setDevice]=useState(devices[0]),[locked,setLocked]=useState(false);
 useEffect(()=>{const onMessage=(e:MessageEvent)=>{const frames=Array.from(document.querySelectorAll('iframe')).map(f=>f.contentWindow);if(!isTrustedPreviewMessage(e,location.origin,frames))return;if(e.data.type==='preview-back'){setTab('content');setLocked(false);}if(e.data.type==='toggle-lock')setLocked(l=>!l);};window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage);},[]);
 return <div className="min-h-screen bg-background"><nav aria-label="Utvecklingspanel" className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b bg-card/95 p-3 backdrop-blur"><span className="mr-auto font-bold">Blomkampen · Kontrollpanel</span>{locked?<Button onClick={()=>setLocked(false)}>Lås upp menyer</Button>:[['content','Innehåll'],['design','Design'],['test','Testa']].map(([id,label])=><Button key={id} variant={tab===id?'default':'ghost'} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</Button>)}</nav><main className="mx-auto w-full min-w-0 max-w-[1500px] space-y-5 p-4 max-sm:[&_button]:max-w-full max-sm:[&_button]:whitespace-normal max-sm:[&_button]:h-auto max-sm:[&_button]:min-h-10 sm:p-6">{tab==='content'?<ContentPanel/>:tab==='design'?<DesignPanel/>:<section className="space-y-4"><h1 className="text-2xl font-bold">Testa spelet</h1>{!locked&&<div className="flex flex-wrap gap-2">{PREVIEW_LANGS.map(l=><Button key={l} variant={lang===l?'default':'outline'} onClick={()=>setLang(l)}>{publishedCatalog.languageVariants[l].name}</Button>)}<select aria-label="Testenhet" className="rounded border bg-background p-2" value={device.name} onChange={e=>setDevice(devices.find(d=>d.name===e.target.value)!)}>{devices.map(d=><option key={d.name} value={d.name}>{d.name} · {d.w}×{d.h}</option>)}</select></div>}<PreviewFrame src={previewUrl(lang)} width={device.w} height={device.h} title={`Test ${device.name} ${lang}`}/><p className="text-sm text-muted-foreground">Skärmvalet anger webbläsarens visningsyta i CSS-pixlar. Stora förhandsvisningar förminskas så att de ryms här, men spelets layout använder den valda storleken. Alla åtta språk kan förhandsvisas. Språk utan godkända poster visar ett tydligt tomt läge. Elevspelet använder endast publicerade poster. Förhandsvisningarna delar enhetens ljud- och storleksval.</p></section>}</main></div>;
}

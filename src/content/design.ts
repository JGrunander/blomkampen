import design from './design.json';
export type DesignSettings=typeof design;
export const defaultDesign=design;
export function validDesign(value:unknown):value is DesignSettings {
 if(!value||typeof value!=='object')return false;
 const d=value as DesignSettings;
 return [d.primary,d.background].every(s=>typeof s==='string'&&/^\d{1,3}(?:\.\d+)? \d{1,3}(?:\.\d+)?% \d{1,3}(?:\.\d+)?%$/.test(s)&&s.split(' ').every((v,i)=>parseFloat(v)<=(i===0?360:100)))&&typeof d.radius==='number'&&d.radius>=0&&d.radius<=2;
}
export function applyDesign(root:HTMLElement, d:DesignSettings){if(!validDesign(d))return;root.style.setProperty('--primary',d.primary);root.style.setProperty('--background',d.background);root.style.setProperty('--radius',d.radius+'rem');}

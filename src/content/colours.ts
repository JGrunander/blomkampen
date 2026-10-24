/** Convert the saved HSL tokens to the browser's native colour-picker format. */
export function hslToHex(value:string){
 let [h,s,l]=value.split(' ').map(parseFloat);h/=360;s/=100;l/=100;
 const hue=(p:number,q:number,t:number)=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
 const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
 const rgb=s===0?[l,l,l]:[hue(p,q,h+1/3),hue(p,q,h),hue(p,q,h-1/3)];
 return '#'+rgb.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
}
export function hexToHsl(hex:string){const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;const s=d===0?0:d/(1-Math.abs(2*l-1));let h=d===0?0:max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360;return `${Math.round(h)} ${Math.round(s*100)}% ${Math.round(l*100)}%`;}

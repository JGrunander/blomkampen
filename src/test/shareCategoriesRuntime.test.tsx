import {fireEvent,render,screen,act} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import ShareCategories from '@/components/ShareCategories';
import QRCode from 'qrcode';
const originalClipboard=Object.getOwnPropertyDescriptor(navigator,'clipboard');
const originalShare=Object.getOwnPropertyDescriptor(navigator,'share');
afterEach(()=>{
 for(const [key,descriptor] of [['clipboard',originalClipboard],['share',originalShare]] as const){
  if(descriptor)Object.defineProperty(navigator,key,descriptor);else Reflect.deleteProperty(navigator,key);
 }
 vi.restoreAllMocks();
});
const props={language:'sv' as const,support:'en' as const,ids:['animals'],label:'Djur'};
it('clears copied feedback and collapses the old link after category or language change',async()=>{
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:vi.fn().mockResolvedValue(undefined)}});
 const {rerender}=render(<ShareCategories {...props}/>);
 fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'}));
 await act(async()=>fireEvent.click(screen.getByRole('button',{name:'Kopiera länk'})));
 expect(screen.getByRole('status')).toHaveTextContent('Länken är kopierad!');
 rerender(<ShareCategories {...props} ids={['food']}/>);
 expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'}));
 expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('category=food');
 expect(screen.getByRole('status')).toBeEmptyDOMElement();
 rerender(<ShareCategories {...props} language="en" ids={['food']}/>);
 expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
});
it('does not report a delayed old copy as success for the new support language',async()=>{
 let finish!:()=>void;const writeText=vi.fn((_url:string)=>new Promise<void>(resolve=>{finish=resolve;}));
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText}});
 const {rerender}=render(<ShareCategories {...props}/>);
 fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'}));fireEvent.click(screen.getByRole('button',{name:'Kopiera länk'}));
 rerender(<ShareCategories {...props} support="fr"/>);
 fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'}));
 await act(async()=>finish());
 expect(screen.getByRole('status')).toBeEmptyDOMElement();
 expect(writeText.mock.calls[0][0]).toContain('support=en');
 expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('support=fr');
});
it('keeps the latest copy result if two attempts finish out of order',async()=>{
 let rejectOld!:(reason:Error)=>void;
 const writeText=vi.fn().mockImplementationOnce(()=>new Promise<void>((_,reject)=>{rejectOld=reject;})).mockResolvedValueOnce(undefined);
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText}});
 render(<ShareCategories {...props}/>);fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'}));
 fireEvent.click(screen.getByRole('button',{name:'Kopiera länk'}));
 await act(async()=>fireEvent.click(screen.getByRole('button',{name:'Kopiera länk'})));
 await act(async()=>rejectOld(new Error('denied')));
 expect(screen.getByRole('status')).toHaveTextContent('Länken är kopierad!');
});
it('offers a selectable current link when clipboard access fails',async()=>{
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:vi.fn().mockRejectedValue(new Error('denied'))}});
 render(<ShareCategories {...props}/>);const share=screen.getByRole('button',{name:'Dela valda kategorier'});
 expect(share).toHaveAttribute('aria-expanded','false');fireEvent.click(share);
 expect(share).toHaveAttribute('aria-expanded','true');
 expect(document.getElementById(share.getAttribute('aria-controls')!)).toContainElement(screen.getByRole('textbox'));
 await act(async()=>fireEvent.click(screen.getByRole('button',{name:'Kopiera länk'})));
 expect(screen.getByRole('status')).toHaveTextContent('Kopiera länken i fältet nedan.');
 const input=screen.getByRole('textbox') as HTMLInputElement;fireEvent.focus(input);
 expect(input.selectionEnd! - input.selectionStart!).toBe(input.value.length);
});
it('keeps native share cancellation quiet and shares the correct independent languages',async()=>{
 const share=vi.fn().mockRejectedValue(new DOMException('cancelled','AbortError'));
 Object.defineProperty(navigator,'share',{configurable:true,value:share});
 render(<ShareCategories {...props}/>);
 await act(async()=>fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'})));
 expect(screen.getByRole('status')).toBeEmptyDOMElement();
 const payload=share.mock.calls[0][0];expect(payload.url).toContain('lang=sv');expect(payload.url).toContain('support=en');expect(payload.url).toContain('category=animals');
});
it('does not offer sharing for an empty or disabled selection',()=>{
 const {rerender}=render(<ShareCategories {...props} ids={[]}/>);
 for(const name of ['Dela valda kategorier','Visa QR-kod']){
  expect(screen.getByRole('button',{name})).toBeDisabled();
 }
 rerender(<ShareCategories {...props} disabled/>);
 for(const name of ['Dela valda kategorier','Visa QR-kod']){
  expect(screen.getByRole('button',{name})).toBeDisabled();
 }
 expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
});

it('generates one identical URL for QR and copy with multiple sound choices',async()=>{
 const qr=vi.spyOn(QRCode,'toDataURL').mockResolvedValue('data:image/png;base64,abc' as never);
 render(<ShareCategories language="sv" support="en" ids={[]} label="Hitta rim, Första ljudet" soundSelections={[{mode:'rhyme'},{mode:'onset'}]} destinationPath="/dela/svenska/engelska"/>);
 fireEvent.click(screen.getByRole('button',{name:'Visa QR-kod'}));
 const url=new URL((screen.getByRole('textbox') as HTMLInputElement).value);
 expect(url.pathname).toBe('/dela/svenska/engelska');
 expect(url.searchParams.getAll('sound')).toEqual(['["rhyme",null]','["onset",null]']);
 expect(url.searchParams.has('category')).toBe(false);
 expect(await screen.findByRole('img',{name:/Visa QR-kod/})).toHaveAttribute('src',expect.stringContaining('data:image/'));
 expect(qr).toHaveBeenCalledWith(url.toString(),expect.anything());
});

it.each([false,true])('locks language by default and uses the same unlocked URL for QR and link (sound=%s)',async(sound)=>{
 const qr=vi.spyOn(QRCode,'toDataURL').mockResolvedValue('data:image/png;base64,abc' as never);
 render(<ShareCategories {...props} ids={sound?[]:props.ids} soundSelections={sound?[{mode:'rhyme'}]:undefined}/>);
 const toggle=screen.getByRole('checkbox',{name:'Tillåt ändring av språk'});
 expect(toggle).not.toBeChecked();
 fireEvent.click(screen.getByRole('button',{name:'Visa QR-kod'}));
 const original=new URL((screen.getByRole('textbox') as HTMLInputElement).value);
 expect(original.searchParams.has('changeLanguage')).toBe(false);
 expect(original.searchParams.get('lang')).toBe('sv');
 expect(original.searchParams.get('support')).toBe('en');
 await screen.findByRole('img',{name:/Visa QR-kod/});
 fireEvent.click(toggle);
 expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Visa QR-kod'}));
 const unlocked=new URL((screen.getByRole('textbox') as HTMLInputElement).value);
 expect(unlocked.searchParams.get('changeLanguage')).toBe('1');
 expect(unlocked.searchParams.get('lang')).toBe('sv');
 expect(unlocked.searchParams.get('support')).toBe('en');
 await screen.findByRole('img',{name:/Visa QR-kod/});
 expect(qr).toHaveBeenLastCalledWith(unlocked.toString(),expect.anything());
});

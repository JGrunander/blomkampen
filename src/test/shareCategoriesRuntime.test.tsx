import {fireEvent,render,screen,act} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import QRCode from 'qrcode';
import ShareCategories from '@/components/ShareCategories';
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
 const expectDisabled = () => {
  expect(screen.getByRole('button',{name:'Dela valda kategorier'})).toBeDisabled();
  expect(screen.getByRole('button',{name:'Visa QR-kod'})).toBeDisabled();
 };
 expectDisabled();
 rerender(<ShareCategories {...props} disabled/>);
 expectDisabled();
});

it('encodes the same reduced-edition URL that can be copied',async()=>{
 const png = 'data:image/png;base64,abc';
 const toDataURL = vi.spyOn(QRCode,'toDataURL').mockImplementation(async()=>png);
 render(<ShareCategories {...props} destinationPath="/dela"/>);
 fireEvent.click(screen.getByRole('button',{name:'Visa QR-kod'}));
 expect(await screen.findByRole('img')).toHaveAttribute('src',png);
 const url = screen.getByRole<HTMLInputElement>('textbox',{name:'Kopiera länk'}).value;
 expect(new URL(url).pathname).toBe('/dela');
 expect(toDataURL).toHaveBeenCalledWith(url, expect.objectContaining({margin:4}));
 expect(screen.getByRole('link',{name:'Spara QR-kod'})).toHaveAttribute('href',png);
});

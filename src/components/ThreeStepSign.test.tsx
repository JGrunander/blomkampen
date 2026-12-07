import { render, screen, fireEvent, within } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import Sign from './SignLanguageCharacter';
afterEach(()=>vi.unstubAllGlobals());
for(const [word,id] of [["SJÖSTJÄRNA","sjostjarna"],["BLÄCKFISK","blackfisk"]]) for(const route of ['/','/dela']) for(const small of [true,false]) {
  it(word+route+' tre steg, mobil='+small,()=>{
    history.replaceState({},'',route);
    // The existing narrow-landscape/step-selector behavior remains supported.
    vi.stubGlobal('matchMedia',(query:string)=>({matches:small&&!query.includes('orientation: portrait'),addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    render(<Sign category="Teckenspråk Vanliga" visible word={word}/>);
    if (small) expect(screen.getByLabelText(/Steg 1 av/).style.backgroundImage).toContain(id+"-mobile");
    else expect(screen.getByAltText('Tecknets tre steg').getAttribute('src')).toContain("words/"+id+".webp");
    if(small) fireEvent.click(screen.getByLabelText(/Steg 1 av/));
    fireEvent.click(screen.getByLabelText('Förstora tecknet'));
    const dialog=within(screen.getByRole('dialog'));
    if (small) expect(dialog.getByLabelText(/Steg 2 av/).style.backgroundImage).toContain(id+"-mobile");
    if(!small) return expect(dialog.getByAltText('Tecknets tre steg')).toBeTruthy();
    expect(dialog.getByLabelText(/Steg 2 av/)).toBeTruthy();
    fireEvent.click(dialog.getByText('3'));
    fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'});
    fireEvent.click(screen.getByLabelText(/Steg 3 av/));
    expect(screen.getByLabelText(/Steg 1 av/)).toBeTruthy();
  });
}
it('byter mobilbild och börjar på första steget vid nytt ord',()=>{
  vi.stubGlobal('matchMedia',(query:string)=>({matches:!query.includes('orientation: portrait'),addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  const card=(word:string)=><Sign category="Teckenspråk Vanliga" visible word={word}/>;
  const {rerender}=render(card("BLÄCKFISK"));
  fireEvent.click(screen.getByLabelText(/Steg 1 av/));
  rerender(card("SJÖSTJÄRNA"));
  expect(screen.getByLabelText(/Steg 1 av/).style.backgroundImage).toContain("sjostjarna-mobile");
});

for (const [word,id] of [["SJÖSTJÄRNA","sjostjarna"],["BLÄCKFISK","blackfisk"]]) for (const route of ['/','/dela']) {
  it(word+route+' stående mobil: alla tre steg och oförändrad förstoring',()=>{
    history.replaceState({},'',route);
    vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    render(<Sign category="Teckenspråk Vanliga" visible word={word}/>);
    const card=screen.getByTestId('word-sign-image');
    const region=within(screen.getByTestId('portrait-sign-scroll'));
    expect(card.getAttribute('data-sign-source')).toContain(id+'-mobile.webp');
    expect(card.querySelectorAll('.portrait-sign-transition')).toHaveLength(2);
    for(let n=1;n<=3;n++){
      const frame=region.getByRole('img',{name:'Steg '+n+' av 3'});
      expect(frame.querySelector('image')?.getAttribute('href')).toContain(id+'-mobile.webp');
      expect(frame.querySelector('svg')?.getAttribute('viewBox')).toBe(((n-1)*724)+' 0 724 724');
    }
    fireEvent.click(screen.getByLabelText('Förstora tecknet'));
    const dialog=within(screen.getByRole('dialog'));
    expect(dialog.getByLabelText(/Steg 1 av/).style.backgroundImage).toContain(id+'-mobile');
    fireEvent.click(dialog.getByText('3'));
    expect(dialog.getByLabelText(/Steg 3 av/)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'});
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(region.getAllByRole('img')).toHaveLength(3);
  });
}
it('stående mobil: nytt ord byter samtliga tre bildrutor och återställer zoom',()=>{
  vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  const card=(word:string)=><Sign category="Teckenspråk Vanliga" visible word={word}/>;
  const {rerender}=render(card("BLÄCKFISK"));
  fireEvent.click(screen.getByLabelText('Förstora tecknet'));
  fireEvent.click(within(screen.getByRole('dialog')).getByText('3'));
  fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'});
  rerender(card("SJÖSTJÄRNA"));
  const region=screen.getByTestId('portrait-sign-scroll');
  const frames=region.querySelectorAll('svg image');
  expect(frames).toHaveLength(3);
  for(const frame of frames) expect(frame.getAttribute('href')).toContain('sjostjarna-mobile');
  fireEvent.click(screen.getByLabelText('Förstora tecknet'));
  expect(within(screen.getByRole('dialog')).getByLabelText(/Steg 1 av/).style.backgroundImage).toContain('sjostjarna-mobile');
});

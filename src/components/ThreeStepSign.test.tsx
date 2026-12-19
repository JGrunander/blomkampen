import { render, screen, fireEvent, within } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import Sign, { usesThreeStepSign } from './SignLanguageCharacter';
import { useCompactThreeStepSign } from './ThreeStepSign';
afterEach(()=>vi.unstubAllGlobals());
for(const [word,id] of [["SJÖSTJÄRNA","sjostjarna"],["BLÄCKFISK","blackfisk"],["DELFIN","delfin"]]) for(const route of ['/','/dela']) for(const small of [true,false]) {
  it(word+route+' tre steg, mobil='+small,()=>{
    history.replaceState({},'',route);
    vi.stubGlobal('matchMedia',()=>({matches:small,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    render(<Sign category="Teckenspråk Vanliga" visible word={word}/>);
    if (small) expect(screen.getByLabelText(/Steg 1 av/).style.backgroundImage).toContain(id+"-mobile");
    else expect(screen.getByAltText('Tecknets tre steg').getAttribute('src')).toContain("words/"+id+".webp");
    if (small) {
      const preview = screen.getByLabelText(/Steg 1 av/);
      expect(Number.parseFloat(preview.style.backgroundSize)).toBeGreaterThan(300);
      fireEvent.click(preview);
    }
    fireEvent.click(screen.getByLabelText('Förstora tecknet'));
    const dialog=within(screen.getByRole('dialog'));
    if (small) {
      const zoomedStep = dialog.getByLabelText(/Steg 2 av/);
      expect(zoomedStep.style.backgroundImage).toContain(id+"-mobile");
      expect(zoomedStep.style.backgroundSize).toBe('300% 100%');
    }
    if(!small) return expect(dialog.getByAltText('Tecknets tre steg')).toBeTruthy();
    expect(dialog.getByLabelText(/Steg 2 av/)).toBeTruthy();
    fireEvent.click(dialog.getByText('3'));
    fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'});
    fireEvent.click(screen.getByLabelText(/Steg 3 av/));
    expect(screen.getByLabelText(/Steg 1 av/)).toBeTruthy();
  });
}
it('byter mobilbild och börjar på första steget vid nytt ord',()=>{
  vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  const card=(word:string)=><Sign category="Teckenspråk Vanliga" visible word={word}/>;
  const {rerender}=render(card("BLÄCKFISK"));
  fireEvent.click(screen.getByLabelText(/Steg 1 av/));
  rerender(card("SJÖSTJÄRNA"));
  expect(screen.getByLabelText(/Steg 1 av/).style.backgroundImage).toContain("sjostjarna-mobile");
});

for (const small of [true, false]) {
  for (const [word, category, threeStep] of [
    ['BLÄCKFISK', 'Teckenspråk Vanliga', true],
    ['SJÖSTJÄRNA', 'Teckenspråk Vanliga', true],
    ['DELFIN', 'Teckenspråk Vanliga', true],
    ['HAV', 'Teckenspråk Vanliga', false],
    ['TACK', 'Teckenspråk Vanliga', false],
    ['A', 'Teckenspråk Alfabet', false],
    ['DELFIN', 'Djur', false],
  ] as const) {
    it('letter hint placement: '+word+' / '+category+' / compact='+small, () => {
      vi.stubGlobal('matchMedia', () => ({matches:small,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
      function Probe() {
        const compact = useCompactThreeStepSign();
        return <span>{compact && usesThreeStepSign(word, category) ? 'overlay' : 'beside'}</span>;
      }
      render(<Probe />);
      expect(screen.getByText(small && threeStep ? 'overlay' : 'beside')).toBeTruthy();
    });
  }
}

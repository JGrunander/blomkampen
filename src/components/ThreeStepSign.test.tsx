import { render, screen, fireEvent, within } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import Sign from './SignLanguageCharacter';
afterEach(()=>vi.unstubAllGlobals());
for(const route of ['/','/dela']) for(const small of [true,false]) {
  it(route+' tre steg, mobil='+small,()=>{
    history.replaceState({},'',route);
    vi.stubGlobal('matchMedia',()=>({matches:small,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    render(<Sign category="Teckenspråk Vanliga" visible word="BLÄCKFISK"/>);
    if (small) expect(screen.getByLabelText(/Steg 1 av/).style.backgroundImage).toContain('blackfisk-mobile');
    else expect(screen.getByAltText('Tecknets tre steg').getAttribute('src')).toContain('words/blackfisk.webp');
    if(small) fireEvent.click(screen.getByLabelText(/Steg 1 av/));
    fireEvent.click(screen.getByLabelText('Förstora tecknet'));
    const dialog=within(screen.getByRole('dialog'));
    if (small) expect(dialog.getByLabelText(/Steg 2 av/).style.backgroundImage).toContain('blackfisk-mobile');
    if(!small) return expect(dialog.getByAltText('Tecknets tre steg')).toBeTruthy();
    expect(dialog.getByLabelText(/Steg 2 av/)).toBeTruthy();
    fireEvent.click(dialog.getByText('3'));
    fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'});
    fireEvent.click(screen.getByLabelText(/Steg 3 av/));
    expect(screen.getByLabelText(/Steg 1 av/)).toBeTruthy();
  });
}

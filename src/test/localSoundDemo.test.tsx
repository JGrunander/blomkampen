import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalSoundDemo } from '@/components/WordGameDemo';
import { SOUND_DEMO_STEP_MS } from '@/content/soundDemoCaptions';
import type { SpeechResult } from '@/utils/speechHelper';

const speech = vi.hoisted(() => ({ speakText: vi.fn(), cancelSpeech: vi.fn() }));
vi.mock('@/utils/speechHelper', () => speech);
const caption = () => document.querySelector('[data-demo-caption]');

beforeEach(() => {
 vi.useFakeTimers();
 speech.speakText.mockReset();
 speech.cancelSpeech.mockReset();
});
afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); });

describe('fixed export scenes', () => {
 it('does not advance or narrate the selected scene, and displays the selected language', async () => {
  const {rerender} = render(<LocalSoundDemo language="es" fixedScene={4}/>);
  expect(caption()).toHaveTextContent('Cae. Nieve. Son dos palabras.');
  expect(document.querySelector('[data-demo-step]')).toHaveAttribute('lang','es');
  expect(screen.queryAllByRole('button')).toHaveLength(0);
  expect(document.querySelector('[data-demo-result]')).toBeNull();
  await act(async () => { await vi.advanceTimersByTimeAsync(SOUND_DEMO_STEP_MS*3); });
  expect(caption()).toHaveTextContent('Cae. Nieve. Son dos palabras.');
  rerender(<LocalSoundDemo language="es" fixedScene={5}/>);
  expect(caption()).toHaveTextContent('¡Muy bien! Elige Siguiente para continuar.');
  expect(document.querySelector('[data-demo-result]')).toHaveTextContent('Siguiente');
  expect(speech.speakText).not.toHaveBeenCalled();
 });
});

describe('localised animation device-voice preview', () => {
 it('keeps the caption and scene until the Spanish voice finishes, then advances', async () => {
  let finish!: (result: SpeechResult) => void;
  speech.speakText.mockImplementation(() => new Promise<SpeechResult>(() => {}));
  speech.speakText.mockImplementationOnce(() => new Promise<SpeechResult>(resolve => { finish=resolve; }));
  const {unmount} = render(<LocalSoundDemo language="es"/>);
  fireEvent.click(screen.getByRole('button',{name:'Narración con la voz del dispositivo'}));
  expect(speech.speakText).toHaveBeenLastCalledWith('Elige Juegos sonoros.','es',{rate:0.85});
  await act(async () => { await vi.advanceTimersByTimeAsync(SOUND_DEMO_STEP_MS+100); });
  expect(caption()).toHaveTextContent('Elige Juegos sonoros.');
  await act(async () => { finish('spoken'); });
  expect(caption()).toHaveTextContent('Elige Cuenta palabras.');
  expect(speech.speakText).toHaveBeenLastCalledWith('Elige Cuenta palabras.','es',{rate:0.85});
  unmount();
  expect(speech.cancelSpeech).toHaveBeenCalled();
 });
 it('pauses if no matching voice exists and resumes silently only by explicit choice', async () => {
  speech.speakText.mockResolvedValue('unavailable');
  render(<LocalSoundDemo language="es"/>);
  await act(async () => {
   fireEvent.click(screen.getByRole('button',{name:'Narración con la voz del dispositivo'}));
  });
  expect(screen.getByRole('status')).toHaveTextContent('No se pudo reproducir la voz del dispositivo.');
  await act(async () => { await vi.advanceTimersByTimeAsync(SOUND_DEMO_STEP_MS*2); });
  expect(caption()).toHaveTextContent('Elige Juegos sonoros.');
  fireEvent.click(screen.getByRole('button',{name:'Narración con la voz del dispositivo'}));
  await act(async () => { await vi.advanceTimersByTimeAsync(SOUND_DEMO_STEP_MS); });
  expect(caption()).toHaveTextContent('Elige Cuenta palabras.');
  expect(speech.speakText).toHaveBeenCalledTimes(1);
 });
 it('keeps ordinary playback silent, supports manual navigation and pauses', async () => {
  render(<LocalSoundDemo language="es"/>);
  fireEvent.click(screen.getByRole('button',{name:'Pausa'}));
  await act(async () => { await vi.advanceTimersByTimeAsync(SOUND_DEMO_STEP_MS*2); });
  expect(caption()).toHaveTextContent('Elige Juegos sonoros.');
  fireEvent.click(screen.getByRole('button',{name:'5',exact:true}));
  expect(caption()).toHaveTextContent('Cae. Nieve. Son dos palabras.');
  fireEvent.click(screen.getByRole('button',{name:'Reproducir desde el principio'}));
  expect(caption()).toHaveTextContent('Elige Juegos sonoros.');
  expect(speech.speakText).not.toHaveBeenCalled();
 });
});

import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Feedback, { feedbackAddress, useFeedbackReady } from '@/components/Feedback';

const address = 'https://game.test/api/feedback';
const reply = (value: object, ok = true) => ({ ok, json: async () => value });
const send = vi.fn();
beforeEach(() => { send.mockReset(); vi.stubGlobal('fetch', send); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('is received only on the two addresses of the game', () => {
  expect(feedbackAddress('bkse.pages.dev')).toBe('https://blomkampen.joakimgrunander.workers.dev/api/feedback');
  expect(feedbackAddress('blomkampen.joakimgrunander.workers.dev')).toBe('https://blomkampen.joakimgrunander.workers.dev/api/feedback');
  expect(feedbackAddress('localhost')).toBeNull();
});
it('shows no button until the receiver is ready', async () => {
  send.mockResolvedValueOnce(reply({ ready: false })).mockResolvedValueOnce(reply({ ready: true })).mockRejectedValueOnce(new Error('offline'));
  const closed = renderHook(() => useFeedbackReady(address));
  await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
  expect(closed.result.current).toBeNull();
  const ready = renderHook(() => useFeedbackReady(address));
  await waitFor(() => expect(ready.result.current).toBe(address));
  const offline = renderHook(() => useFeedbackReady(address));
  await waitFor(() => expect(send).toHaveBeenCalledTimes(3));
  expect(offline.result.current).toBeNull();
});
it('sends what is written, without asking who the player is, and keeps the text when it fails', async () => {
  send.mockResolvedValueOnce(reply({ sent: false }, false)).mockResolvedValueOnce(reply({ sent: true }));
  render(<Feedback language="sv" game="sound" address={address} />);
  fireEvent.click(screen.getByRole('button', { name: 'Feedback' }));
  expect(screen.getAllByRole('textbox')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Skicka' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Något är fel' }));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ljudet är svagt' } });
  fireEvent.click(screen.getByRole('button', { name: 'Skicka' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Det gick inte att skicka');
  expect(screen.getByRole('textbox')).toHaveValue('Ljudet är svagt');
  fireEvent.click(screen.getByRole('button', { name: 'Skicka' }));
  expect(await screen.findByText('Din feedback har kommit fram.')).toBeInTheDocument();
  expect(JSON.parse(send.mock.calls[1][1].body)).toEqual({ kind: 'wrong', text: 'Ljudet är svagt', game: 'sound', language: 'sv', screen: expect.stringMatching(/^\d+x\d+$/) });
});
it('is in English for other languages', () => {
  render(<Feedback language="en" game="word" address={address} />);
  fireEvent.click(screen.getByRole('button', { name: 'Feedback' }));
  expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
});

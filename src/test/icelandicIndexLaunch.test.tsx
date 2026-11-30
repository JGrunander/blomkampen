import {cleanup, render} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {MemoryRouter} from 'react-router-dom';
import Index from '@/pages/Index';
import {resolveIcelandicOrdinaryLaunch} from '@/content/icelandicOrdinaryRelease';
import {bank, levels, review} from './fixtures/icelandicLaunch';

const state = vi.hoisted(() => ({
  launch: undefined as unknown,
  gameProps: vi.fn(),
}));
vi.mock('@/content/runtime', () => ({
  get publishedIcelandicOrdinaryLaunch() { return state.launch; },
}));
vi.mock('@/components/HangmanGame', () => ({
  default: (props: unknown) => {
    state.gameProps(props);
    return null;
  },
}));

afterEach(() => {
  cleanup();
  state.launch = undefined;
  state.gameProps.mockClear();
  window.history.replaceState(null, '', '/');
});

describe('Icelandic release at the normal game entry', () => {
  it('passes the resolved launch to the public game', () => {
    state.launch = resolveIcelandicOrdinaryLaunch(bank, {review, levels});
    expect(state.launch).toBeDefined();
    render(<MemoryRouter><Index /></MemoryRouter>);
    expect(state.gameProps).toHaveBeenLastCalledWith({icelandicLaunch: state.launch});
  });

  it('ignores Icelandic language and preview parameters as sources of approval', () => {
    const url = '/?lang=is&preview=1&icelandicOrdinaryRelease=approved';
    window.history.replaceState(null, '', url);
    render(<MemoryRouter initialEntries={[url]}><Index /></MemoryRouter>);
    expect(state.gameProps).toHaveBeenLastCalledWith({icelandicLaunch: undefined});
  });
});

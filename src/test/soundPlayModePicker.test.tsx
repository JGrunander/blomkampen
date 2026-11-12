import React from 'react';
import {test, expect, vi} from 'vitest';
import {render, screen, fireEvent, cleanup} from '@testing-library/react';
import SoundPlayModePicker from '../components/SoundPlayModePicker';
test('shows grouped activities and descriptions, preserves selection and closes after choosing', async () => {
  const changed = vi.fn();
  render(<SoundPlayModePicker value="course" onChange={changed}/>);
  fireEvent.click(screen.getByRole('button', {name:'Välj träning'}));
  expect(await screen.findByRole('dialog')).toBeTruthy();
  expect(screen.getByRole('heading', {name:'Välj en övning'})).toBeTruthy();
  const selected = screen.getByRole('button', {name:/Träna steg för steg Följ/});
  expect(selected.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('button', {name:/Blanda övningar Få olika/})).toBeTruthy();
  fireEvent.click(screen.getByRole('button', {name:/Hitta rim Vilket ord/}));
  expect(changed).toHaveBeenCalledWith('rhyme');
  expect(screen.queryByRole('dialog')).toBeNull();
  cleanup();
});
test('English mode names and descriptions stay in English and closing preserves the mode', async () => {
  const changed = vi.fn();
  render(<SoundPlayModePicker language="en" value="all" onChange={changed}/>);
  fireEvent.click(screen.getByRole('button', {name:'Choose your practice'}));
  expect(await screen.findByRole('heading', {name:'Choose one activity'})).toBeTruthy();
  expect(screen.getByRole('button', {name:/Mixed practice Try different/}).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByRole('button', {name:'Close'}));
  expect(changed).not.toHaveBeenCalled();
  expect(screen.queryByRole('dialog')).toBeNull();
  cleanup();
});

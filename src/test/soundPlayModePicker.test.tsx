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

test('nests the harder Swedish first-sound activity and keeps Ta bort en del separate', () => {
  const changed = vi.fn();
  render(<SoundPlayModePicker language="sv" value="onset" onChange={changed}/>);
  fireEvent.click(screen.getByRole('button', {name:'Välj träning'}));
  const group=screen.getByRole('group', {name:'Första ljudet – Vilket ord börjar annorlunda?'});
  const hard=screen.getByRole('button', {name:/Vilket ord börjar annorlunda\?/});
  const remove=screen.getByRole('button', {name:/Ta bort en del/});
  expect(group.contains(hard)).toBe(true);
  expect(group.contains(remove)).toBe(false);
  expect(screen.getAllByRole('button', {name:/Vilket ord börjar annorlunda\?/})).toHaveLength(1);
  fireEvent.click(hard);
  expect(changed).toHaveBeenCalledWith('oddOnset');
  expect(screen.queryByRole('dialog')).toBeNull();
  cleanup();
});
test('keeps the English initial-sound levels in one accessible group', () => {
  const changed=vi.fn();
  render(<SoundPlayModePicker language="en" value="oddOnset" onChange={changed}/>);
  fireEvent.click(screen.getByRole('button', {name:'Choose your practice'}));
  const group=screen.getByRole('group', {name:'First sounds – Find the different first sound'});
  const hard=screen.getByRole('button', {name:/Find the different first sound/});
  expect(group.contains(hard)).toBe(true);
  expect(hard.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getAllByRole('button', {name:/Find the different first sound/})).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', {name:/First sounds Which words/}));
  expect(changed).toHaveBeenCalledWith('onset');
  expect(screen.queryByRole('dialog')).toBeNull();
  cleanup();
});

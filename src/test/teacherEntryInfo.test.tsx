import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TeacherModeEntry } from '@/components/TeacherModeEntry';
import { teacherInfo } from '@/content/aboutTeacher';
import { teacherText } from '@/content/teacherLocale';
import { languageOptions } from '@/content/languages';
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
afterEach(cleanup);
describe('teacher entry information and navigation', () => {
 for (const {code} of languageOptions) it(`provides separate localized information and teacher navigation: ${code}`, async () => {
  const change = vi.fn();
  render(<MemoryRouter><TeacherModeEntry language={code} colors={['pink','blue','green','yellow','orange','purple']} onInfoOpenChange={change} /></MemoryRouter>);
  const trigger=screen.getByRole('button',{name:teacherText(code,'title')});
  fireEvent.click(trigger);
  const copy=teacherInfo(code);
  expect(screen.getByRole('link',{name:copy.open})).toHaveAttribute('href',`/larare?lang=${code}`);
  fireEvent.click(screen.getByRole('button',{name:copy.title}));
  const dialog=screen.getByRole('dialog',{name:copy.title});
  expect(dialog).toHaveAttribute('lang',code);
  expect(dialog.querySelectorAll('section')).toHaveLength(code === 'sv' || code === 'en' ? 12 : 4);
  if (code === 'sv' || code === 'en') {
   expect(screen.getByRole('heading', {name: code === 'sv' ? 'Ett lektionspass på 10 minuter' : 'A ten-minute lesson'})).toBeVisible();
  }
  expect(change).toHaveBeenLastCalledWith(true);
  expect(screen.queryByRole('link',{name:copy.open})).toBeNull();
  fireEvent.keyDown(dialog,{key:'Escape'});
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(change).toHaveBeenLastCalledWith(false);
 });
 it('the direct choice opens teacher mode without showing information first', () => {
  render(<MemoryRouter><Routes><Route path="/" element={<TeacherModeEntry language="sv" colors={['pink']} onInfoOpenChange={vi.fn()} />} /><Route path="/larare" element={<div>Teacher destination</div>} /></Routes></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{name:'Lärarläge'}));
  fireEvent.click(screen.getByRole('link',{name:'Öppna lärarläget'}));
  expect(screen.getByText('Teacher destination')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).toBeNull();
 });
});

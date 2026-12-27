import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import GameToolPanels from '@/components/GameToolPanels';

afterEach(cleanup);

it('gives every row in the menu the same large size, and zooms at the first press', () => {
  const zoom = vi.fn();
  render(<GameToolPanels
    about={{ label: 'Om spelet', content: <p>Information</p> }}
    teacher={{ label: 'Lärarläge', content: <p>Lärarverktyg</p> }}
    zoom={{ label: 'Zooma spelet', content: null, onOpen: zoom }}
    onActiveChange={vi.fn()}
  />);
  const [about, teacher, size] = ['Om spelet', 'Lärarläge', 'Zooma spelet'].map(name => screen.getByRole('button', { name }));
  for (const row of [about, teacher, size]) expect(row).toHaveClass('game-menu-tool', 'w-full');

  fireEvent.click(about);
  expect(about).toHaveAttribute('aria-expanded', 'true');
  fireEvent.click(teacher);
  expect(about).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByText('Lärarverktyg')).toBeVisible();

  fireEvent.click(size);
  expect(zoom).toHaveBeenCalledOnce();
  expect(teacher).toHaveAttribute('aria-expanded', 'false');
});

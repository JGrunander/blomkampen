import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import GameToolPanels from '@/components/GameToolPanels';

afterEach(cleanup);

// CHANGED CONTENT, OLD NAME. Joakim chose the large menu rows on 27 December 2026 (18.56), so there is no compact height
// any more. This now checks that every row has the same large size and that zoom opens at the first press.
// He approved keeping the old name (20.09), because the comparison with older versions does not accept a missing test.
it('uses the compact height only on collapsed settings headers', () => {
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

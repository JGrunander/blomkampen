import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import GameToolPanels from '@/components/GameToolPanels';

afterEach(cleanup);

it('uses the compact height only on collapsed settings headers', () => {
  render(<GameToolPanels
    about={{ label: 'Om spelet', content: <p>Information</p> }}
    teacher={{ label: 'Lärarläge', content: <p>Lärarverktyg</p> }}
    zoom={{ label: 'Zooma spelet', content: <p>Zoomkontroll</p> }}
    onActiveChange={vi.fn()}
  />);
  const headers = ['Om spelet', 'Lärarläge', 'Zooma spelet'].map(name =>
    screen.getByRole('button', { name, exact: true })
  );
  for (const header of headers) {
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(header).toHaveClass('min-h-[1.98rem]');
  }
  for (const header of headers) {
    fireEvent.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(header).toHaveClass('min-h-11');
    expect(header).not.toHaveClass('min-h-[1.98rem]');
    for (const other of headers.filter(item => item !== header)) {
      expect(other).toHaveAttribute('aria-expanded', 'false');
      expect(other).toHaveClass('min-h-[1.98rem]');
    }
    fireEvent.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(header).toHaveClass('min-h-[1.98rem]');
  }
});

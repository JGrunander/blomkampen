import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LeaveShared from '@/components/LeaveShared';

const onLeave = vi.fn();
const Game = ({ language = 'sv' }) => {
  const [open, setOpen] = useState(false);
  return <><button onClick={() => setOpen(true)}>Tillbaka</button><LeaveShared language={language} open={open} onOpenChange={setOpen} onLeave={onLeave} /></>;
};
const back = () => act(() => { window.dispatchEvent(new PopStateEvent('popstate')); });

describe('the question before leaving a shared exercise', () => {
  beforeEach(() => onLeave.mockClear());
  it('says that the link or the QR code is needed, and stays unless the pupil leaves', () => {
    render(<Game />);
    fireEvent.click(screen.getByText('Tillbaka'));
    expect(screen.getByRole('dialog', { name: 'Du lämnar nu övningen' })).toHaveTextContent('Du behöver länken eller QR-koden för att komma in igen.');
    expect(screen.getByRole('button', { name: 'Stanna kvar' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Stanna kvar' }));
    expect(screen.queryByRole('dialog')).toBeNull(); expect(onLeave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Tillbaka')); fireEvent.click(screen.getByRole('button', { name: 'Lämna' }));
    expect(onLeave).toHaveBeenCalledOnce();
  });
  it('also asks on the back button of the phone, every time, but not before the first tap', () => {
    const push = vi.spyOn(window.history, 'pushState');
    render(<Game language="en" />);
    back(); expect(screen.queryByRole('dialog')).toBeNull();
    for (let time = 1; time < 3; time++) {
      fireEvent.pointerUp(window); fireEvent.pointerUp(window);
      expect(push).toHaveBeenCalledTimes(time);
      back(); expect(screen.getByRole('dialog', { name: 'You are leaving the exercise' })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Stay here' }));
    }
    push.mockRestore();
  });
});

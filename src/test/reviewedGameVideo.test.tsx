import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReviewedGameVideo, ReviewedGameVideoDialog } from '@/components/ReviewedGameVideo';
import type { ContentLanguage } from '@/content/validation';
import type { GameMediaSection, ReviewedGameMedia } from '@/content/gameMedia';

function fixture(language: ContentLanguage, section: GameMediaSection): ReviewedGameMedia {
  const stem = `media/${section}/${language}`;
  return { language, section, video: stem + '.mp4', captions: stem + '.vtt',
    narrationMaster: stem + '.m4a', review: {
      sourceCommit: 'a'.repeat(40), visual: true, language: true,
      narration: true, captions: true, sync: true,
    } };
}

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('reviewed video language and lifecycle', () => {
  it('replaces the native player and stops the previous narration on a language or section change', () => {
    const stopped: HTMLMediaElement[] = [];
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function(this: HTMLMediaElement) {
      stopped.push(this);
    });
    const { container, rerender, unmount } = render(<ReviewedGameVideo media={fixture('sv','word')} label="Blomkampen"/>);
    const first = container.querySelector('video')!;
    expect(first).toHaveAttribute('lang','sv');
    expect(first.querySelector('source')).toHaveAttribute('src', import.meta.env.BASE_URL + 'media/word/sv.mp4');
    expect(first.querySelector('track')).toHaveAttribute('srclang','sv');
    rerender(<ReviewedGameVideo media={fixture('es','word')} label="Juego de palabras"/>);
    const spanish = container.querySelector('video')!;
    expect(spanish).not.toBe(first);
    expect(first.isConnected).toBe(false);
    expect(stopped).toContain(first);
    expect(spanish).toHaveAttribute('lang','es');
    expect(spanish.querySelector('source')).toHaveAttribute('src', import.meta.env.BASE_URL + 'media/word/es.mp4');
    expect(spanish.querySelector('track')).toHaveAttribute('src', import.meta.env.BASE_URL + 'media/word/es.vtt');
    expect(spanish.querySelector('track')).toHaveAttribute('srclang','es');
    expect(spanish.querySelector('track')).toHaveAttribute('label','Español');
    expect(spanish.querySelector('track')).toHaveAttribute('default');
    rerender(<ReviewedGameVideo media={fixture('es','teacher')} label="Profesorado"/>);
    const teacher = container.querySelector('video')!;
    expect(teacher).not.toBe(spanish);
    expect(stopped).toContain(spanish);
    expect(teacher).toHaveAttribute('data-game-media-section','teacher');
    expect(teacher.querySelector('source')).toHaveAttribute('src', import.meta.env.BASE_URL + 'media/teacher/es.mp4');
    unmount();
    expect(stopped).toContain(teacher);
  });

  it('closes the film, stops narration and returns to the age-choice controls without choosing', () => {
    const stopped: HTMLMediaElement[] = [];
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function(this: HTMLMediaElement) {
      stopped.push(this);
    });
    const choose = vi.fn();
    render(<div>
      <ReviewedGameVideoDialog media={fixture('es','intro')} label="Introducción" closeLabel="Cerrar">
        <button>Ver película</button>
      </ReviewedGameVideoDialog>
      <button onClick={choose}>Menos de 7 años</button>
    </div>);
    fireEvent.click(screen.getByRole('button',{name:'Ver película'}));
    const video = document.querySelector('video')!;
    expect(video).toHaveAttribute('data-game-media-language','es');
    fireEvent.click(screen.getByRole('button',{name:'Cerrar'}));
    expect(document.querySelector('video')).toBeNull();
    expect(stopped).toContain(video);
    expect(screen.getByRole('button',{name:'Menos de 7 años'})).toBeVisible();
    expect(choose).not.toHaveBeenCalled();
  });
});

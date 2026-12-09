import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useRef, type ReactElement } from "react";
import { reviewedCaptionName, reviewedGameMediaStatus, type ReviewedGameMedia } from "@/content/gameMedia";

export function ReviewedGameVideo({media, label}: {media: ReviewedGameMedia; label: string}) {
  const base = import.meta.env.BASE_URL;
  const activePlayer = useRef<HTMLVideoElement | null>(null);
  const attachPlayer = useCallback((player: HTMLVideoElement | null) => {
    // Explicitly stop a detached player: closing the dialog or changing the
    // selected language must not leave narration running in the background.
    if (activePlayer.current && activePlayer.current !== player) activePlayer.current.pause();
    activePlayer.current = player;
  }, []);
  // A changed language/section creates a new native player, so that its old
  // audio and caption tracks cannot continue after the language is changed.
  return <video ref={attachPlayer} key={media.language + ":" + media.section + ":" + media.video + ":" + media.captions}
    lang={media.language} data-game-media-section={media.section} data-game-media-language={media.language}
    controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-xl bg-[#fff8ed]" aria-label={label}>
    <source src={base + media.video} type="video/mp4"/>
    <track kind="captions" src={base + media.captions} srcLang={media.language}
      label={reviewedCaptionName(media.language)} default/>
  </video>;
}

export function ReviewedGameVideoDialog({media, label, closeLabel, children}: {
  media: ReviewedGameMedia; label: string; closeLabel: string; children: ReactElement;
}) {
  const status = reviewedGameMediaStatus(media.language);
  return <Dialog.Root>
    <Dialog.Trigger asChild>{children}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[22000] bg-purple-950/75"/>
      <Dialog.Content lang={media.language} className="fixed left-1/2 top-1/2 z-[22001] max-h-[92dvh] w-[min(94vw,800px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-[#fff8ed] p-4 text-purple-950 shadow-2xl sm:p-6">
        <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <Dialog.Title className="text-xl font-black sm:text-2xl">{label}</Dialog.Title>
          <Dialog.Close className="min-h-11 rounded-full border border-purple-300 bg-white px-4 font-bold">{closeLabel}</Dialog.Close>
        </header>
        <Dialog.Description className="mb-3 text-sm">{status}</Dialog.Description>
        <ReviewedGameVideo media={media} label={label}/>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

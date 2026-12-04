# Teacher word lists

`/larare?lang=sv` opens teacher mode. The menu, answer language and clue language support Swedish, English, Serbian, German, Spanish, Simplified Chinese, Japanese and Korean, and French. Answer and clue languages are independent.

Teachers can create, edit, duplicate, paste, delete, export and restore named lists. Existing vocabulary supplies reviewed clues; ambiguous spellings require choosing the intended meaning. Custom answers must be playable with the selected language's controls and have a clue before saving or sharing. Japanese kanji can have a separate kana answer. Chinese and Korean palettes include characters from the entire teacher list, alongside the ordinary palette.

Lists are stored in `localStorage` on the teacher's device. Exported JSON is a portable backup. Existing lists and earlier query-string links remain readable. Failed writes are reported instead of claiming that a list was saved. Lists longer than the new 100-word sharing limit remain available locally for editing and backup.

The pupil link is a self-contained, versioned snapshot in the URL fragment, optionally gzip-compressed. It needs no teacher device, server record, pupil identity, account or results registration. An old link keeps its words after a teacher edits or deletes the local list; changes require sharing a new link. QR codes can be enlarged, downloaded and printed. If a snapshot is too large for a QR code, the link can still be copied or the list shortened.

`/spela` uses the ordinary letter-guessing game, restricted to the shared list and its available difficulty levels. An invalid link shows an error; it never silently opens the ordinary word bank. The pupil can return to the main game.

Validation: teacher codec/catalog/storage tests, custom-script reachability tests, and `e2e/teacher.spec.ts` exercise creation, saving, QR sharing and anonymous play in all nine languages plus mobile layout and invalid links.

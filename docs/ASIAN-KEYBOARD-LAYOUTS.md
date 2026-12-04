# In-game East Asian keyboard layouts

The game follows language-specific computer key positions. Long press and the small arrow are touch shortcuts, as in the French game keyboard; they do not imply that a physical keyboard uses long press or that every key has four variants.

- Korean uses the standard two-set arrangement. Only ㅂ/ㅈ/ㄷ/ㄱ/ㅅ/ㅐ/ㅔ have shifted letter variants (ㅃ/ㅉ/ㄸ/ㄲ/ㅆ/ㅒ/ㅖ). Compound vowels such as ㅘ are entered by sequential component keys, not invented Shift mappings. The one-shot Shift button and long press expose the same seven shifted letters.
- Japanese uses JIS kana positions, including the number row and the separate ゛ and ゜ keys after せ. Shift gives small vowels, small や/ゆ/よ/つ, and を on わ. Select a kana, optionally apply a voicing mark, then submit the complete character. Base-key long press additionally offers related voiced/small forms as game shortcuts. The rare small ゎ/ヮ remain reachable for the existing game alphabet, without being represented as ordinary JIS Shift mappings. Hiragana/katakana is a separate mode switch. This is a kana keyboard, not a full kanji conversion engine.
- Simplified Chinese uses full pinyin on QWERTY and a separate character-candidate row. V represents ü; a touch variant on V shows ü explicitly. Chinese characters are not arbitrarily grouped four per Latin key. Candidates come from the whole published game character bank, never the current answer.

Only answer-related character keys are represented, not every punctuation or operating-system key. Confirming a composed character is a game action; intermediate components do not count as guesses.

## References checked

- Microsoft Korean IME: https://learn.microsoft.com/en-us/globalization/input/korean-ime
- Apple full-pinyin input (V for ü): https://support.apple.com/en-bn/guide/chinese-input-method/cimpys11836/mac
- Microsoft Japanese IME: https://support.microsoft.com/en-us/windows/hardware/input-devices/microsoft-japanese-ime
- XKeyboardConfig Japanese kana layout, `symbols/jp`, section `xkb_symbols "kana"` (installed source `/usr/share/X11/xkb/symbols/jp`, key positions AE01–AE13, AD01–AD12, AC01–AC12, AB01–AB11).

Regression coverage includes all modern Hangul blocks, supported kana reachability, published Hanzi coverage, exact shifted key mappings, Japanese voicing marks and ü normalization. Component interaction checks cover Shift, variants, composition and submission. Full application/deployed mobile verification remains separate.

# Project rules

- Render viewport-corner game navigation through a body portal with safe-area insets; game scaling must not clip navigation.
- Keep the size-reminder dismissal as a device-local display preference, separate from access to size settings; dismissing copy must never disable controls.
- Keep one-time audio onboarding in a device-local preference hook, separate from mute state, so returning visits preserve sound controls.
- Use the shared eligible-word selector for built-in lists and normalize localized special-category labels before filtering; empty selections must not fall back to unfiltered lists.
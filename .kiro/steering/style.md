# Style: spooky but clear

1. Scare first, then make it easy. Every ghost message has a joke AND a next step ("Check the spelling, try just the first name").
2. Real `<button>` elements, visible focus ring (orange), labels on inputs, `aria-live` for messages.
3. Tap targets at least 44px. Layout works at 360px width.
4. Contrast: light text on dark purple. Green means risen, orange means still buried or warning, red means error.
5. Animations (coffin lid, rising ghost, floating ghosts) must switch off under `prefers-reduced-motion`. The end state must still be visible.
6. Never block the desk: the rise overlay closes by itself, on click or on Escape, and the search box regains focus.
7. Keyboard first: `/` focuses search, Enter raises the only match.
8. No em dashes in UI text.

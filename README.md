# TypeGame

A minimal, dependency-free typing speed test that runs entirely in the browser.

![Vanilla JS](https://img.shields.io/badge/vanilla-JS-f7df1e) ![No build step](https://img.shields.io/badge/build-none-brightgreen)

## Features

- **Live WPM & accuracy** — updated as you type.
- **15 / 30 / 60 second** test lengths.
- **Character-level feedback** — correct chars light up, mistakes turn red.
- **Blinking caret** that follows your position, with auto-scrolling lines.
- **Backspace to fix** mistakes, `Space` to move to the next word.
- **Restart** any time with `Tab` (or `Enter` on the results screen).
- Responsive layout, works on desktop and mobile.

## Play

No install, no build. Just open the file:

```bash
# clone
git clone https://github.com/ranz98/typegame.git
cd typegame

# then open index.html in your browser (any of these works)
start index.html      # Windows
open index.html       # macOS
xdg-open index.html   # Linux
```

Or serve it locally if you prefer:

```bash
python -m http.server 8000
# visit http://localhost:8000
```

## How WPM is calculated

WPM uses the standard definition of a "word" as **5 characters**:

```
WPM = (correct characters / 5) / (minutes elapsed)
```

Accuracy is `correct / (correct + incorrect)` characters typed.

## Project structure

```
typegame/
├── index.html   # markup
├── style.css    # theming and layout
├── script.js    # game logic (no dependencies)
└── README.md
```

## License

MIT — do whatever you like.

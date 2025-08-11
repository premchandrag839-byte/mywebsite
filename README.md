## Raksha Bandhan Surprise App — Documentation

### Overview
A small single-page style web experience built with HTML, CSS, vanilla JavaScript, and GSAP animations. It guides the user through:
- An animated envelope on the home page (`index.html`)
- A heartfelt letter (`letter.html`)
- A canvas-based Rakhi designer with download support (`rakhi.html`)
- A special BGMI moment page (`moment.html`) and optional music page (`music.html`)

No build tooling is required. Open the HTML files in a modern browser.

### Quick Start
- Open `index.html` in your browser to start the experience.
- Ensure internet access for the GSAP CDN.
- Background audio (`bgmi-music.mp3`) is included; browsers might require a first click to start playback.

### Project Structure
- `index.html` — Envelope animation + entry point
- `letter.html` — Animated letter with navigation
- `rakhi.html` — Interactive canvas designer (shapes, borders, color, size); PNG download
- `moment.html` — BGMI themed moment page
- `music.html` — Optional page embedding a BGMI YouTube track
- `script.js` — All JavaScript logic (GSAP, interactions, canvas drawing, utilities)
- `styles.css` — Main styles used by pages
- `style.css` — Duplicate of `styles.css` retained for compatibility
- `bgmi-music.mp3` — Background looped music

### External Dependencies
- GSAP 3.x (CDN): loaded in each page head

### Pages and Components

#### Home (`index.html`)
- Elements
  - `#openButton` — Primary CTA, triggers ripple and envelope opening animation.
  - `#envelope`, `#flap`, `#letter` — Envelope parts used in GSAP timeline.
  - `.seal` — Decorative seal animated during opening.
  - `#bgMusic` — Autoplay looped audio with click-to-play fallback.
- Behavior
  - Click `#openButton` runs a ripple effect and an envelope open timeline, then navigates to `letter.html`.

Example HTML usage:
```html
<button class="btn" id="openButton">Click to open your surprise</button>
<div class="envelope" id="envelope">
  <div class="flap" id="flap"></div>
  <div class="body"></div>
  <div class="seal"></div>
  <div class="letter" id="letter">...</div>
</div>
```

#### Letter (`letter.html`)
- Elements
  - `#letterContent` — Container for letter paragraphs (animated in).
  - `#backButton` — Navigates back to `index.html` with a subtle exit animation.
  - `#nextButton` — Navigates to `rakhi.html` with a subtle exit animation.
- Behavior
  - On load, paragraphs in `.letter-content` are animated in using GSAP stagger.
  - Buttons animate the card out, then route.

#### Rakhi Designer (`rakhi.html`)
- Elements
  - `#rakhiCanvas` — 400×400 canvas for drawing the rakhi.
  - `.shape-options .chip[data-shape]` — Shape selectors: `circle`, `star`, `flower`, `mandala`.
  - `.border-options .chip[data-border]` — Border styles: `thin`, `thick`, `dotted`, `glow`.
  - `#swatches` — Auto-generated color swatches.
  - `#colorPicker` — Native color input to pick custom colors.
  - `#sizeRange` — Range input for size (50–300).
  - `#randomizeBtn` — Randomizes shape, border, color, size.
  - `#downloadButton` — Exports PNG from the canvas.
  - `#viewMessageBtn` — Returns to `letter.html`.
- Behavior
  - State-driven rendering. Interactions update state and re-render the canvas.
  - High-DPI support: canvas is scaled by device pixel ratio (up to 2x) and re-rendered on resize.

### JavaScript API Reference (`script.js`)
Note: Functions are organized within page-specific initializers. They are not exported globally; treat this reference as maintainer documentation and a guide for extension.

#### Shared Helper
- `sleep(ms: number): Promise<void>`
  - Async delay utility.
  - Example:
    ```js
    await sleep(700);
    ```

#### Home initializer (runs only when `#openButton` exists)
- Ripple effect (click `#openButton`)
  - Creates a temporary `span` inside the button and animates it via GSAP.
  - Customize by adjusting the span styles before the GSAP call.
- Envelope open timeline
  - Sequence:
    - Flip `#flap` around bottom edge
    - Slide `#letter` upward
    - Slight scale and lift of `#envelope`
    - Fade/scale `.seal`
    - After ~1.1s, navigate to `letter.html`

Usage tip: Ensure the IDs `openButton`, `flap`, `letter`, `envelope` exist and GSAP is available.

#### Letter initializer (runs only when `#letterContent` exists)
- Animates paragraphs in `.letter-content` with a staggered GSAP `from`.
- `#nextButton` → Exit animation then `window.location.href = 'rakhi.html'`.
- `#backButton` → Exit animation then `window.location.href = 'index.html'`.

#### Rakhi initializer (runs only when `#rakhiCanvas` exists)
- State
  - `shape: 'circle' | 'star' | 'flower' | 'mandala'`
  - `border: 'thin' | 'thick' | 'dotted' | 'glow'`
  - `color: string` (hex or rgb)
  - `size: number` (diameter-ish; used to compute radii)

- Interaction helpers
  - `pickColor(c: string): void`
    - Sets `state.color`, syncs `#colorPicker`, re-renders.
  - `animateSwatch(el: HTMLElement): void`
    - Subtle scale animation when a swatch is clicked.
  - `animatePreview(): void`
    - Brief preview bounce/rotate on shape changes.

- Core rendering
  - `render(): void`
    - Clears canvas, draws a soft glow, the selected shape, and the selected border.
  - Shapes
    - `drawCircle(x: number, y: number, size: number, color: string): void`
    - `drawStar(cx: number, cy: number, size: number, color: string): void`
    - `drawFlower(cx: number, cy: number, size: number, color: string): void`
    - `drawMandala(cx: number, cy: number, size: number, color: string): void`
  - Border
    - `drawBorder(cx: number, cy: number, size: number, style: 'thin'|'thick'|'dotted'|'glow'): void`
  - Background glow
    - `drawGlow(x: number, y: number, size: number): void`

- Utilities
  - `randomFrom<T>(arr: T[]): T`
  - `hexToRgba(hex: string, a = 1): string`
  - `rgbToHex(rgb: string): string`
  - `lighten(hex: string, amt: number 0..1): string`
  - `resizeCanvasForDPI(): void`
    - Scales the backing resolution for crispness on high-DPI displays; called on `resize` and once on init.

- Events
  - `#colorPicker input` → update color
  - `.shape-options .chip click` → update shape (and active state)
  - `.border-options .chip click` → update border (and active state)
  - `#sizeRange input` → update size
  - `#randomizeBtn click` → randomize state and re-render
  - `#downloadButton click` → download PNG (via `canvas.toDataURL('image/png')`)
  - `#viewMessageBtn click` → transition to `letter.html`
  - `window resize` → `resizeCanvasForDPI()` and re-render

### Usage Examples

#### Add the envelope interaction to another page
1) Include GSAP and `script.js`.
2) Add the required markup with the same IDs.
3) The initializer will auto-attach because it checks for `#openButton`.

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
<script src="script.js"></script>
```

#### Change default Rakhi state
In `script.js`, adjust the `state` defaults inside the Rakhi initializer:
```js
const state = { shape: 'circle', border: 'thick', color: '#e74c3c', size: 140 };
```

#### Add a new shape to the designer
1) Implement a new drawing function, e.g. `drawHexagon(cx, cy, size, color)`.
2) Update `render()` to call it when `state.shape === 'hexagon'`.
3) Add a new shape chip to `rakhi.html`:
```html
<button class="chip" data-shape="hexagon">Hexagon</button>
```
4) Optionally include it in the randomization list:
```js
state.shape = randomFrom(['circle','star','flower','mandala','hexagon']);
```

#### Programmatically trigger a download
Simulate a click on `#downloadButton` after the page loads:
```js
document.getElementById('downloadButton').click();
```

### Styling API (key classes and variables)
- CSS variables: `--accent`, `--accent-dark`, `--bg1`, `--bg2`, `--muted`, `--glass`, `--card-shadow`, `--radius`
- Buttons: `.btn`, `.btn.accent`
- Chips: `.chip`, `.chip.active`
- Swatches: `.swatches`, `.color-swatch`
- Layout helpers: `.container`, `.preview-card`, `.designer-grid`, `.control-actions`
- Visual effects: `.sparkles`, `.sparkle`

### Audio Autoplay Note
Modern browsers may block autoplay. Each page includes a fallback that attaches a one-time click listener to start playback.

### Accessibility and UX Notes
- High contrast colors for buttons and headlines
- Large interactive targets for touch friendliness
- Motion: GSAP animations are brief and ease in/out for comfort

### License
Add your license information here if needed.
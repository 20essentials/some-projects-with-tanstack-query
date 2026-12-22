# Design system

## Homepage

The homepage is an Experience surface: the code examples lead, and the interface stays quiet around them.

### Palette

- Canvas: `#000`
- Code-image ground: the existing One Dark code-typer palette
- Primary text: `#e8f2f1`
- Secondary text: `#91a6a4`
- Query coral: `#ff4154`
- Query gold: `#ffd94c`
- Focus ring: `#ff4154`

### Typography

- Use locally served Funnel Display 600 for the homepage title.
- Keep code imagery in the code-typer's existing monospace treatment.

### Composition and motion

- Use a full-viewport title opening followed by a full-viewport curved code gallery.
- Keep the supplied LumenCinch WebGL background fixed behind the homepage, toned down for text contrast, using the official Query coral and gold logo colors instead of the previous blue palette, and replaced by the canvas color when WebGL is unavailable.
- Use the official Query logo mark, cropped from `TanStack/query/media/logo-light.png`, above the homepage title.
- Cover the full viewport with a static monochrome texture overlay at low opacity. `public/assets/enterprise-texture.webp` is a 768 × 768 noise raster generated locally with FFmpeg.
- Preserve the Swell Arc projection, input, wrapping, easing, resize, and reduced-motion behavior while adapting the carousel from four supplied surf images to all 25 code examples.
- Keep each image linked to the real representative source file in this repository.
- End with a responsive project directory containing PascalCase links to all 25 GitHub source files.

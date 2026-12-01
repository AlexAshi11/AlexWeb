# AlexWeb

Personal portfolio of Alexandre El Ashi: a static site with no build step, served by GitHub Pages.

```
index.html                  page content and metadata
style.css                   design system: tokens, layout, components, responsive rules
script.js                   progressive enhancement: Fig. 1 chart, reveals, nav, accordions
Alexandre_El_Ashi_CV.pdf    CV (linked from the nav and contact section)
assets/
  img/                      project and race photography (WebP)
  fonts/                    self-hosted Newsreader, Hanken Grotesk, IBM Plex Mono (OFL)
  og.png                    social sharing image (1200×630)
  favicon.svg, apple-touch-icon.png
```

## Design system

- **Type:** Newsreader (display), Hanken Grotesk (text), IBM Plex Mono (labels, figures, data).
- **Colour:** warm paper `#f2f0eb`, graphite ink `#151514`, one drafting-red accent `#c8401c`, and a night tone for the ENQORA and contact sections. All values are tokens at the top of `style.css`.
- **Grid:** 12 columns with a numbered left rail (`01 Focus` … `07 Contact`).
- **Motion:** short, ease-out reveals and state changes. Everything is disabled under `prefers-reduced-motion`, and the page is complete without JavaScript.

## Editing content

- **Case studies** are `<article class="case">` blocks in `index.html` with Problem / Approach / Outcome, plus optional "Technical notes".
- **Fig. 1** is simulated live in the browser (Ornstein–Uhlenbeck process). Its parameters are at the top of `fanChart()` in `script.js`.
- **Run locally:** `python3 -m http.server`, then open http://localhost:8000.

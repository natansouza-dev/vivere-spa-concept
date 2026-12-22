# Vivere Spa Concept: website concept

A multi-page website proposal for Vivere Spa Concept, a beauty and wellness studio in Campo Grande, Brazil. The site copy is in Brazilian Portuguese.

> This is an unsolicited concept, not the official website. Pages are marked `noindex` until the business approves it.

## Highlights

- **Its own visual identity.** The salon's backlit oval mirrors became the frame for every photo, and they switch on as you scroll. Each service area has its own light color.
- **Seven pages.** Home, five service areas with full prices, and booking.
- **Service picker.** Visitors tap the services they want, see the running total, and send a ready-made request over WhatsApp. The selection is kept between pages with `localStorage`. No backend and no personal data stored on a server.
- **Accessible and light.** Large tap targets, keyboard support, reduced-motion support, self-hosted fonts, no runtime dependencies.

## Structure

| Path | Purpose |
| --- | --- |
| `src/content.mjs` | Services, prices and contact details |
| `src/build.mjs` | Generates the HTML pages at the repository root |
| `assets/` | Styles, script, fonts and images |

## Editing

Change `src/content.mjs`, then run:

```bash
node src/build.mjs
python3 -m http.server 8000
```

Do not edit the generated `.html` files by hand.

## Credits

Photos, logo and prices belong to Vivere Spa Concept. Fonts: Italiana and Albert Sans (SIL Open Font License).

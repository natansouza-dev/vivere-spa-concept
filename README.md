# Vivere Spa Concept: website concept

A multi-page website proposal for Vivere Spa Concept, a beauty and wellness studio in Campo Grande, Brazil. The site is available in Brazilian Portuguese and English.

> This is an unsolicited concept, not the official website. Pages are marked `noindex` until the business approves it.

## Highlights

- **Its own visual identity.** The salon's backlit oval mirrors became the frame for every photo, and they switch on as you scroll. Each service area has its own light color.
- **Eight pages.** Home, five service areas with full prices, a catalog and booking.
- **Two languages.** Every page has an English twin in `en/`. The PT/EN switch opens the same page and keeps the chosen services and the booking form. Requests sent from the English site also carry the Portuguese service names for the staff.
- **Catalog.** 30 photos and clips with filters by area, a lightbox where related services can be added to the request, and a WhatsApp message that names the chosen look.
- **Live opening hours.** Open or closed status in the salon's own time zone; booking refuses closed days.
- **No empty requests.** Booking with neither a service nor a message asks for confirmation before opening WhatsApp.
- **Service picker.** Visitors tap the services they want, see the running total, and send a ready-made request over WhatsApp. The selection is kept between pages with `localStorage`. No backend and no personal data stored on a server.
- **Accessible and light.** Large tap targets, keyboard support, reduced-motion support, self-hosted fonts, no runtime dependencies. Photos in AVIF with WebP fallback.

## Structure

| Path | Purpose |
| --- | --- |
| `src/content.mjs` | Services, prices, opening hours, contact details and catalog |
| `src/en.mjs` | English copy, keyed by the Portuguese text |
| `src/images.json` | Image dimensions, by file name |
| `src/build.mjs` | Generates the Portuguese pages at the root and the English ones in `en/` |
| `src/export_images.py` | Exports photos for the site |
| `assets/` | Styles, script, fonts, images and video clips |

## Editing

Change `src/content.mjs`, then run:

```bash
node src/build.mjs
python3 -m http.server 8000
```

Every new text also needs an entry in `src/en.mjs`; the build stops and names the one that is missing.

To add a photo, run `python3 src/export_images.py photo.png` (needs Pillow 11.3 or later). It writes AVIF in up to four widths, a WebP fallback and the size in `src/images.json`. Use the file name in `src/content.mjs`.

Clips in `assets/video` are silent H.264 at 540px wide, laid over a photo with the same name. They load only when visible, after the page is ready, and never when the visitor asked for reduced data or motion. Android browsers that open videos in their own player (Xiaomi, UC, in-app browsers) keep the photo.

Do not edit the generated `.html` files by hand.

## Credits

Photos, logo and prices belong to Vivere Spa Concept, except the illustrative waxing photo (`depilacao-cera`). Fonts: Italiana and Albert Sans (SIL Open Font License). Instagram and WhatsApp icons: Simple Icons (CC0).

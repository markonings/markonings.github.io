# marcogamers.nl

Statische site op GitHub Pages (custom domain via `CNAME`).

- `/` – showreel (`index.html` met `videos/`, `posters/`, `photos/`, `apps/`, `fonts/`). Campagnes en volgorde staan in de lijst `clients` onderaan `index.html`. Stijl en lettertypen (SIL OFL) komen van [Meet in the Middle](https://github.com/markonings/meetinthemiddle).
- `/meten.js` – Google Tag Manager en de cookiekeuze, gedeeld met Meet in the Middle, Yoto-labels en de allergenenscanner (die laden dit bestand van de hoofdsite). GTM laadt pas na akkoord, per onderdeel een eigen keuze, container en GA4-property:
  - showreel `GTM-MCHQT8GH` / `G-L30YLXRCKD`: `video_start`, `video_complete` (90%), `linkedin_click`, `app_click` (via een tag in GTM)
  - Meet in the Middle `GTM-M2PXWM6B` / `G-BCLNN8EEYC` en Yoto `GTM-N4Q84LQH` / `G-96XYCEPVFV`: events gaan rechtstreeks naar GA4 (`data-direct`)
  - allergenenscanner `GTM-TDCP7X9Q` / `G-5G71NJF93Y`: ook rechtstreeks, en bewust alleen dát een onderdeel is gebruikt. Nooit allergieën, producten of uitslagen, geen "Verbeterde meting" in GA4 en geen pixels
- `/cookies.html` – uitleg voor bezoekers. Pas die aan als er iets verandert aan wat je meet, en vóór je een marketingpixel plaatst.
- `/mkwp/` – Marco Keyword Planner, staat in eigen repo [markonings/mkwp](https://github.com/markonings/mkwp) (project site op hetzelfde domein)
- `privacy.html` – doorverwijzing van de oude privacy-URL naar `/mkwp/privacy.html`

Lokaal bekijken:

```bash
python3 -m http.server 8000
```

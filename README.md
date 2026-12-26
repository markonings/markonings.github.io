# marcogamers.nl

Statische site op GitHub Pages (custom domain via `CNAME`).

- `/` – showreel (`index.html` met `videos/`, `posters/`, `photos/`, `apps/`, `fonts/`). Campagnes en volgorde staan in de lijst `clients` onderaan `index.html`. Stijl en lettertypen (SIL OFL) komen van [Meet in the Middle](https://github.com/markonings/meetinthemiddle).
- `/meten.js` – Google Tag Manager (`GTM-MCHQT8GH`) en de cookiekeuze. GTM laadt pas na akkoord. Events: `video_start`, `video_complete` (90%), `linkedin_click`, `app_click`. Uitleg voor bezoekers staat in `/cookies.html`. Alleen de showreel wordt gemeten, de apps niet.
- `/mkwp/` – Marco Keyword Planner (incl. privacy policy)

Lokaal bekijken:

```bash
python3 -m http.server 8000
```

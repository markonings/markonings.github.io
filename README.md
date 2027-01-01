# marcogamers.nl

Statische site op GitHub Pages (custom domain via `CNAME`).

- `/` – showreel (`index.html` met `videos/`, `posters/`, `photos/`, `apps/`, `fonts/`). Campagnes en volgorde staan in de lijst `clients` onderaan `index.html`. Elke case heeft een eigen link (`/#gem-guards`, afgeleid van de naam). `uit: true` verbergt een case. Stijl en lettertypen (SIL OFL) komen van [Meet in the Middle](https://github.com/markonings/meetinthemiddle).
- `/meten.js` – Google Tag Manager en de cookiekeuze, gedeeld met Meet in the Middle, Yoto-labels, de allergenenscanner en Wijn bij je eten (die laden dit bestand van de hoofdsite). GTM laadt pas na akkoord, per onderdeel een eigen keuze, container en GA4-property:
  - showreel `GTM-MCHQT8GH` / `G-L30YLXRCKD`: `video_start`, `video_complete` (90%), `linkedin_click`, `app_click` (via een tag in GTM), en `cv_download` rechtstreeks naar GA4. Voeg `cv_download` dus niet ook toe aan de trigger in GTM, dan telt hij dubbel
  - Meet in the Middle `GTM-M2PXWM6B` / `G-BCLNN8EEYC` en Yoto `GTM-N4Q84LQH` / `G-96XYCEPVFV`: events gaan rechtstreeks naar GA4 (`data-direct`)
  - allergenenscanner `GTM-TDCP7X9Q` / `G-5G71NJF93Y`: ook rechtstreeks, en bewust alleen dát een onderdeel is gebruikt. Nooit allergieën, producten of uitslagen, geen "Verbeterde meting" in GA4 en geen pixels
  - Wijn bij je eten `GTM-K4LCKZTG` / `G-C524B5NJGS`: ook rechtstreeks. Nooit het gerecht of het recept
  - Samen boodschappen (`G-M88HTSYWVL`, zonder container) draait op Fly.io met een eigen variant van dit bestand, omdat de link van een lijst geheim is. Zie de README van `markonings/boodschappen`
  - Dinerplanner (`G-KENLYZDME4`, zonder container) draait ook op Fly.io met een eigen variant: diners en allergieën mogen niet mee. Zie de README van `markonings/recepten`
- `/wijn/` – kopie van de app uit `markonings/wijn` (privé). Wijzig hem daar en kopieer met `scripts/zet-live.sh`
- `/boodschappen/` – doorverwijzing naar https://boodschappen.marcogamers.nl/ (CNAME bij TransIP naar Fly.io), voor links van vroeger. Showreel en cv linken rechtstreeks
- `/cookies.html` – uitleg voor bezoekers, in het Engels op `/cookies-en.html` (de Yoto-app linkt daarnaar in het Engels). Houd beide gelijk. Pas die aan als er iets verandert aan wat je meet, en vóór je een marketingpixel plaatst.
- `/cv/` – `cv-marco-gamers.pdf` (download op de showreel) en de bron `cv.html`. Pas de bron aan en print hem via Chrome als pdf: A4, geen marges, achtergrond aan. Zet geen telefoonnummer of adres in dit bestand, het is openbaar.
- `/mkwp/` – Marco Keyword Planner (incl. privacy policy)

Lokaal bekijken:

```bash
python3 -m http.server 8000
```

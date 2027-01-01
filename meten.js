// Google Tag Manager met cookiekeuze, gedeeld door de showreel en de apps op marcogamers.nl.
// GTM laadt pas na akkoord. Zonder akkoord gaat er niets naar Google; daarom ook geen <noscript>-variant.
// Gebruik: <script src="/meten.js" data-gtm="GTM-…" data-ga="G-…" data-app="naam" data-vraag="…" data-direct></script>
//   data-app     eigen cookiekeuze per app (leeg = showreel)
//   data-vraag   tekst in de banner, als de pagina zelf geen #cookies heeft
//   data-direct  events gaan rechtstreeks naar GA4, zonder eigen tag in GTM (per event: meet(naam, data, true))
{
  const { gtm: GTM, ga = '', app = '', vraag = '', direct } = document.currentScript.dataset;
  const PRE = 'mg-cookiekeuze', KEY = PRE + (app && '-' + app), GELDIG = 365 * 864e5;
  const $ = id => document.getElementById(id);
  const lees = k => {
    try { const s = JSON.parse(localStorage.getItem(k)); return s && Date.now() - s.op < GELDIG ? s.keuze : null; } catch { return null; }
  };
  // De balk in de kleuren van de app: [knop, knop bij aanwijzen, vlak]
  const [KNOP, KNOP2, VLAK] = { allergenen: ['#ffd94a', '#ffc61a', '#2b0a45'], yoto: ['#bfe6ff', '#93d5ff', '#33100a'], wijn: ['#d3ec9a', '#bfe070', '#2e0613'] }[app] || ['#ffb0e0', '#ff94d5', '#0b0d2e'];
  let keuze = lees(KEY), actief = false;

  if (!$('cookies')) {
    const css = `
.mg-ck{position:fixed;z-index:2000;inset:auto 12px calc(12px + env(safe-area-inset-bottom));box-sizing:border-box;width:auto;max-width:560px;margin-inline:auto;padding:20px 22px 22px;border:3px solid ${KNOP};border-radius:28px;background:${VLAK};color:#fff;font-size:1rem;line-height:1.4}
.mg-ck[hidden]{display:none}.mg-ck p{margin:0;color:#fff}.mg-ck a{color:#fff;font-weight:700;text-underline-offset:4px}
.mg-ck div{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.mg-ck button{min-height:52px;padding:0 12px;border:0;border-radius:99px;background:${KNOP};color:${VLAK};font:inherit;font-weight:800;text-align:center;cursor:pointer}
.mg-ck button:hover{background:${KNOP2}}.mg-ck :focus-visible,.mg-ck:focus-visible{outline:3px solid #fff;outline-offset:2px}`;
    // Een CSP zonder 'unsafe-inline' (allergenenscanner) blokkeert een <style>, een stylesheet-object niet
    try {
      const blad = new CSSStyleSheet();
      blad.replaceSync(css);
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, blad];
    } catch {
      const el = document.createElement('style');
      el.textContent = css;
      document.head.append(el);
    }
    const s = document.createElement('section');
    s.id = 'cookies'; s.className = 'mg-ck'; s.hidden = true; s.tabIndex = -1;
    s.setAttribute('aria-label', 'Cookiekeuze');
    s.innerHTML = '<p><span></span> <a href="/cookies.html">Lees meer</a></p><div><button type="button" id="cookieNee">Weigeren</button><button type="button" id="cookieJa">Akkoord</button></div>';
    s.querySelector('span').textContent = vraag;
    document.body.prepend(s);
  }
  const bar = $('cookies');

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }

  const laad = () => {
    if (actief) return;
    actief = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    // Alleen het kale adres plus campagnelabels: achter het # van een app kunnen vertrekplaatsen staan
    const utm = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => /^utm_/.test(k))).toString();
    gtag('set', { page_location: location.origin + location.pathname + (utm && '?' + utm) });
    gtag('js', new Date());
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM;
    document.head.append(s);
  };

  // GTM onthoudt waarden: maak ze leeg, anders krijgt een LinkedIn-klik de titel van de vorige video mee
  // Vóór de keuze blijft een event alleen in het geheugen; bij Weigeren of weggaan is het weg
  let vorige = {}, wacht = [];
  window.meet = (event, data = {}, los = direct !== undefined) => {
    if (!actief) { if (!keuze && wacht.length < 20) wacht.push([event, data, los]); return; }
    dataLayer.push({ event, ...vorige, ...data });
    vorige = { ...vorige, ...Object.fromEntries(Object.keys(data).map(k => [k, undefined])) };
    if (los) gtag('event', event, data);
  };

  // _ga wordt gedeeld door alle onderdelen: die blijft zolang een ander onderdeel nog akkoord heeft
  const wis = () => {
    let anders = false;
    try { anders = Object.keys(localStorage).some(k => k.startsWith(PRE) && k !== KEY && lees(k) === 'ja'); } catch {}
    const eigen = '_ga_' + ga.replace('G-', '');
    document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => (anders ? n === eigen : /^_ga/.test(n))).forEach(n =>
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(d => {
        document.cookie = n + '=; path=/; max-age=0' + d;
      }));
  };

  const kies = k => {
    keuze = k;
    try { localStorage.setItem(KEY, JSON.stringify({ keuze: k, op: Date.now() })); } catch {}
    bar.hidden = true;
    if (k === 'ja') { laad(); wacht.splice(0).forEach(a => window.meet(...a)); return; }
    wacht = [];
    // Intrekken: eerst Google stoppen, dan cookies wissen en schoon herladen
    if (actief) {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      wis();
      if (location.hash === '#cookiekeuze') history.replaceState(null, '', location.pathname);
      addEventListener('pagehide', wis);
      location.reload();
    }
  };
  $('cookieJa').onclick = () => kies('ja');
  $('cookieNee').onclick = () => kies('nee');

  const open = () => { bar.hidden = false; bar.focus(); };
  if ($('cookieWijzig')) $('cookieWijzig').onclick = open;
  addEventListener('hashchange', () => { if (location.hash === '#cookiekeuze') open(); });

  if (keuze === 'ja') laad(); else wis();
  if (location.hash === '#cookiekeuze') open(); else if (!keuze) bar.hidden = false;
}

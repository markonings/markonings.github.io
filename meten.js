// Google Tag Manager, pas geladen na akkoord. Zonder akkoord gaat er niets naar Google.
// Daarom staat er bewust geen <noscript>-variant van GTM op de site.
{
  const GTM = 'GTM-MCHQT8GH', KEY = 'mg-cookiekeuze', GELDIG = 365 * 864e5;
  const bar = document.getElementById('cookies');
  let keuze = null, actief = false;
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Date.now() - s.op < GELDIG) keuze = s.keuze;
  } catch {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }

  const laad = () => {
    if (actief) return;
    actief = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM;
    document.head.append(s);
  };

  // Voor index.html: stuurt alleen iets door als er akkoord is
  // GTM onthoudt waarden: maak ze leeg, anders krijgt een LinkedIn-klik de titel van de vorige video mee
  const leeg = { video_title: undefined, video_brand: undefined, link_location: undefined, app_name: undefined };
  window.meet = (event, data) => { if (actief) dataLayer.push({ event, ...leeg, ...data }); };

  const wis = () => document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga/.test(n)).forEach(n =>
    ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(d => {
      document.cookie = n + '=; path=/; max-age=0' + d;
    }));

  const kies = k => {
    keuze = k;
    try { localStorage.setItem(KEY, JSON.stringify({ keuze: k, op: Date.now() })); } catch {}
    bar.hidden = true;
    if (k === 'ja') return laad();
    // Intrekken: eerst Google stoppen, dan cookies wissen en schoon herladen
    if (actief) {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      wis();
      history.replaceState(null, '', location.pathname);
      addEventListener('pagehide', wis);
      location.reload();
    }
  };
  document.getElementById('cookieJa').onclick = () => kies('ja');
  document.getElementById('cookieNee').onclick = () => kies('nee');

  const open = () => { bar.hidden = false; bar.focus(); };
  document.getElementById('cookieWijzig').onclick = open;
  addEventListener('hashchange', () => { if (location.hash === '#cookiekeuze') open(); });

  if (keuze === 'ja') laad(); else wis();
  if (location.hash === '#cookiekeuze') open(); else if (!keuze) bar.hidden = false;
}

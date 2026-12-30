/* De pagina: leest de invoer, laat het advies zien en houdt filters bij. Rekenen gebeurt in advies.js. */
(() => {
'use strict';
const A = window.Advies, $ = id => document.getElementById(id);
const wijnen = A.verrijk(window.WIJNEN.lijst);
const WINKELS = ['Albert Heijn', 'Jumbo', 'Lidl', 'Aldi', 'Plus', 'Dirk van den Broek', 'Hoogvliet', 'Picnic', 'Hema', 'Gall & Gall'];
const PRIJZEN = [[6, 'Tot € 6'], [10, 'Tot € 10'], [15, 'Tot € 15'], [0, 'Tot € 25']];
const SOORTEN = [['', 'Alles'], ['rood', 'Rood'], ['wit', 'Wit'], ['rose', 'Rosé'], ['bubbel', 'Bubbels'], ['zoet', 'Zoet']];
const VOORBEELDEN = ['Boerenkool met worst', 'Rode curry met kip', 'Mosselen', 'Pizza salami', 'Appeltaart'];
const PIJL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
// Alleen dát iets gebeurt, nooit het gerecht of het recept. Zonder /meten.js (lokaal) doet dit niets
const meet = (event, data) => window.meet?.(event, data);
$('meetlinks').hidden = !window.meet;
const veilig = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const euro = n => '€ ' + n.toFixed(2).replace('.', ',');
const cijfer = n => String(n).replace('.', ',');
const opsom = x => x.length < 2 ? x.join('') : x.slice(0, -1).join(', ') + ' en ' + x[x.length - 1];

let modus = 'gerecht', profiel = null, naam = '';
const filter = { winkels: [], maxPrijs: 0, kleur: '' };
try {
  const w = JSON.parse(localStorage.getItem('wijn-winkels') || '[]');
  filter.winkels = Array.isArray(w) ? w.filter(x => WINKELS.includes(x)) : [];
} catch { /* zonder opslag werkt alles ook */ }

/* ── Invoer ── */
function zetModus(m) {
  modus = m;
  for (const b of document.querySelectorAll('[data-modus]')) {
    b.classList.toggle('is-active', b.dataset.modus === m);
    b.setAttribute('aria-pressed', b.dataset.modus === m);
  }
  $('veld-gerecht').hidden = m !== 'gerecht';
  $('veld-recept').hidden = m !== 'recept';
}
for (const b of document.querySelectorAll('[data-modus]')) b.onclick = () => { zetModus(b.dataset.modus); $(modus).focus(); };

function fout(tekst) {
  for (const m of ['gerecht', 'recept']) {
    const aan = !!tekst && m === modus;
    $('veld-' + m).classList.toggle('is-error', aan);
    $('fout-' + m).hidden = !aan;
    $('fout-' + m).textContent = aan ? tekst : '';
    $(m).setAttribute('aria-invalid', aan);
  }
}
function zoek() {
  const tekst = $(modus).value.trim();
  if (!tekst) { fout(modus === 'gerecht' ? 'Vul een gerecht in, bijvoorbeeld lasagne.' : 'Plak hier een recept, met de ingrediënten onder elkaar.'); $(modus).focus(); return; }
  fout('');
  profiel = A.lees(tekst, modus);
  const eerste = tekst.split('\n')[0].trim();
  naam = modus === 'gerecht' || eerste.length < 70 ? eerste : 'je recept';
  filter.kleur = '';
  meet('advies_gevraagd', { invoer: modus, herkend: profiel.onbekend ? 'nee' : 'ja' });
  toon();
  (profiel.onbekend ? $('hoofd') : $('advies-kop')).focus({ preventScroll: true });
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('uitkomst').scrollIntoView({ behavior: rustig ? 'auto' : 'smooth', block: 'start' });
}
$('vraag').onsubmit = e => { e.preventDefault(); zoek(); };
$('voorbeelden').innerHTML = VOORBEELDEN.map(v => `<button type="button" class="mg-tag">${v}</button>`).join('');
$('voorbeelden').onclick = e => {
  const b = e.target.closest('button');
  if (b) { zetModus('gerecht'); $('gerecht').value = b.textContent; zoek(); }
};

/* ── Bijstellen ── */
$('hoofd').onchange = e => {
  const h = e.target.value;
  if (!h) return;
  // Ander hoofdingrediënt: de aannames van het herkende gerecht vervallen, de kenmerken blijven
  profiel = { ...profiel, onbekend: false, hoofd: h, zwaarte: A.HOOFD[h].z, tannine: undefined, kleur: {}, affiniteit: [],
    f: { ...Object.fromEntries(Object.keys(A.KENMERK).map(k => [k, 0])), ...profiel.f } };
  toon();
};
$('kenmerken').onclick = e => {
  const b = e.target.closest('button');
  if (!b || profiel.onbekend) return;
  const k = b.dataset.k;
  profiel = { ...profiel, f: { ...profiel.f, [k]: profiel.f[k] >= .7 ? 0 : 1.8 } };
  toon();
  document.querySelector(`[data-k="${k}"]`).focus();
};

/* ── Filters ── */
const knop = (waarde, tekst, aan) => `<button type="button" class="mg-tag${aan ? ' is-active' : ''}" aria-pressed="${aan}" data-w="${veilig(waarde)}">${veilig(tekst)}</button>`;
function toonFilters() {
  $('f-winkel').innerHTML = knop('', 'Alle winkels', !filter.winkels.length) + WINKELS.map(w => knop(w, w, filter.winkels.includes(w))).join('');
  $('f-prijs').innerHTML = PRIJZEN.map(([p, t]) => knop(p, t, filter.maxPrijs === p)).join('');
  $('f-kleur').innerHTML = SOORTEN.map(([k, t]) => knop(k, t, filter.kleur === k)).join('');
}
function bijFilter(id, zet) {
  $(id).onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const w = b.dataset.w;
    zet(w);
    meet('filter_gebruikt', { filter: id.slice(2) });
    toonFilters(); toonWijnen();
    [...$(id).children].find(x => x.dataset.w === w)?.focus();
  };
}
bijFilter('f-winkel', w => {
  filter.winkels = !w ? [] : filter.winkels.includes(w) ? filter.winkels.filter(x => x !== w) : [...filter.winkels, w];
  try { localStorage.setItem('wijn-winkels', JSON.stringify(filter.winkels)); } catch { /* geen opslag */ }
});
bijFilter('f-prijs', w => { filter.maxPrijs = +w; });
bijFilter('f-kleur', w => { filter.kleur = w; });

/* ── Uitkomst ── */
$('hoofd').innerHTML = '<option value="">Kies wat er op je bord ligt</option>' +
  Object.entries(A.HOOFD).map(([k, h]) => `<option value="${k}">${veilig(h.naam)}</option>`).join('');

function toon() {
  const p = profiel;
  $('uitkomst').hidden = false;
  $('advies').hidden = p.onbekend;
  $('naam').textContent = naam.charAt(0).toLowerCase() + naam.slice(1);
  $('hoofd').value = p.hoofd || '';
  $('kenmerken').hidden = p.onbekend;
  $('kenmerken').innerHTML = Object.entries(A.KENMERK).map(([k, t]) => {
    const aan = p.f[k] >= .7;
    return `<button type="button" class="mg-tag${aan ? ' is-active' : ''}" aria-pressed="${aan}" data-k="${k}">${t}</button>`;
  }).join('');
  const mist = p.nietHerkend.length ? ` Niet herkend: ${opsom(p.nietHerkend.slice(0, 5))}.` : '';
  $('gelezen-kop').firstChild.textContent = p.onbekend ? 'We kennen dit niet: ' : 'Dit proeven we in ';
  $('gelezen-uitleg').textContent = p.onbekend
    ? 'Kies hieronder het hoofdingrediënt, dan zoeken we alsnog een wijn.'
    : (p.herkend.length ? `Herkend: ${opsom(p.herkend.slice(0, 12))}.` : '') + mist + ' Klopt iets niet, tik het dan aan of uit.';
  if (p.onbekend) return;

  const st = A.stijlen(p, wijnen), eerste = st[0];
  const [woord1, ...rest] = eerste.naam.toLowerCase().split(' ');
  $('advies-kop').innerHTML = `Neem ${/bubbel/.test(eerste.id) ? '' : 'een '}<em>${woord1} ${rest.join(' ')}</em>`;
  $('redenen').innerHTML = A.redenen(p, eerste.id).map(r => `<li>${r}</li>`).join('');
  const ook = st.slice(1, 3).filter(s => s.passing > 70 && s.passing > eerste.passing - 14);
  const niet = st.filter(s => s.passing < 58 && (s.id !== 'zoet' || A.HOOFD[p.hoofd].dessert)).slice(-2);
  $('ook').innerHTML = [ook.length && `<b>Kan ook:</b> ${opsom(ook.map(s => s.kort))}.`, niet.length && `<b>Liever niet:</b> ${opsom(niet.map(s => s.kort))}.`].filter(Boolean).join(' ');
  toonFilters(); toonWijnen();
}

const oordeel = n => n >= 86 ? 'Past heel goed' : n >= 76 ? 'Past goed' : n >= 60 ? 'Kan erbij' : 'Past matig';
const herkomst = w => [w.jaar, w.regio || w.land, w.land !== w.regio && w.regio && w.land].filter(Boolean).join(', ');
const druiven = w => opsom(w.druiven.slice(0, 3));

function toonWijnen() {
  const top = A.kies(profiel, wijnen, { ...filter, aantal: 7 });
  $('beste').innerHTML = ''; $('lijst').innerHTML = ''; $('melding').textContent = '';
  if (!top.length) {
    $('melding').textContent = 'Geen wijn gevonden met deze keuzes. Kies meer winkels, een hogere prijs of een andere soort.';
    return;
  }
  const [{ wijn: w, passing }, ...meer] = top;
  $('tafel').dataset.wijn = w.soort;
  $('beste').innerHTML = `<a class="mg-card mg-card--pink is-interactive beste" href="${veilig(w.url)}" target="_blank" rel="noopener">
    <div class="mg-card-body">
      <span class="mg-card-eyebrow">Onze keuze. ${oordeel(passing)}</span>
      <h3 class="mg-card-title">${veilig(w.naam)}</h3>
      <div class="mg-card-text">${veilig(herkomst(w))}${w.druiven.length ? `<br>Van ${veilig(druiven(w))}` : ''}</div>
      <div class="beste-cijfers">
        <div><span class="cijfer">${cijfer(w.score)}</span><small>van Hamersma${w.ster ? ', met ster' : ''}</small></div>
        <div><span class="cijfer">${euro(w.prijs)}</span><small>bij ${veilig(opsom(w.winkels))}</small></div>
      </div>
      <div class="mg-card-text">${A.STIJL[w.stijl].naam}: ${A.STIJL[w.stijl].wat}.</div>
      <div class="mg-card-foot"><span>Lees de proefnotitie</span>${PIJL}</div>
    </div></a>`;
  $('melding').textContent = passing < 60
    ? 'Met deze keuzes past niets echt goed. Dit komt het dichtst in de buurt.'
    : meer.length ? 'Deze passen er ook bij.' : 'Meer vonden we niet met deze keuzes.';
  $('lijst').innerHTML = meer.map(({ wijn: w, passing }) => `<li><a class="wijn" href="${veilig(w.url)}" target="_blank" rel="noopener">
    <div><span class="cijfer score">${cijfer(w.score)}</span>${w.ster ? '<span class="ster">met ster</span>' : ''}</div>
    <div><h3>${veilig(w.naam)}</h3>
      <p>${A.STIJL[w.stijl].naam}. ${veilig(herkomst(w))}${w.druiven.length ? `, van ${veilig(druiven(w))}` : ''}</p>
      <p><b>${veilig(opsom(w.winkels))}</b>${passing < 86 ? `. ${oordeel(passing)}` : ''}</p></div>
    <span class="cijfer prijs">${euro(w.prijs)}</span>${PIJL}</a></li>`).join('');
}

$('uitkomst').addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a) meet('naar_wijn', { plek: a.closest('#beste') ? 'onze_keuze' : 'lijst' });
});

const [j, m, d] = window.WIJNEN.opgehaald.split('-').map(Number);
$('datum').textContent = new Date(j, m - 1, d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
$('aantal').textContent = wijnen.length;
})();

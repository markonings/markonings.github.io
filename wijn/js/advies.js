/* Het rekenmodel: van eten naar wijn. Geen netwerk, geen DOM.
   lees(tekst, modus) maakt een profiel van een gerecht of recept.
   verrijk(wijnen)    geeft elke wijn een smaakprofiel op basis van druif, streek en kleur.
   kies(profiel, wijnen, filter) zet de wijnen op volgorde. */
(function (root) {
'use strict';

/* ── Hoofdingrediënten ──
   z: zwaarte 1-5, t: gewenste tannine 0-5, k: hoe goed elke kleur past (0-1),
   a: klassieke combinaties [patroon in druif/streek/land/naam, bonus] */
const HOOFD = {
  rund:        { naam: 'Rundvlees', z: 4, t: 3.4, k: { rood: 1, rose: .35, wit: .2, bubbel: .2 }, a: [['cabernet|malbec|syrah|shiraz', 5]] },
  lam:         { naam: 'Lamsvlees', z: 4, t: 3.4, k: { rood: 1, rose: .45, wit: .2, bubbel: .2 }, a: [['cabernet|rioja|médoc|saint-|syrah|mourvèdre', 7]] },
  wild:        { naam: 'Wild', z: 4.2, t: 3, k: { rood: 1, rose: .25, wit: .2, bubbel: .2 }, a: [['syrah|pinot n|nebbiolo|barolo|châteauneuf|mourvèdre', 7]] },
  eend:        { naam: 'Eend', z: 3.4, t: 2.2, k: { rood: 1, rose: .55, wit: .5, bubbel: .4 }, a: [['pinot n|sangiovese|bourgogne', 8]] },
  varken:      { naam: 'Varkensvlees', z: 3, t: 2, k: { rood: .95, rose: .8, wit: .9, bubbel: .6 }, a: [['chenin|riesling|grenache|garnacha|pinot n', 4]] },
  worst:       { naam: 'Worst en vleeswaren', z: 2.8, t: 1.8, k: { rood: .95, rose: .9, wit: .8, bubbel: .8 }, a: [['gamay|barbera|grenache|garnacha|lambrusco|tempranillo', 5]] },
  gevogelte:   { naam: 'Kip of ander gevogelte', z: 2.8, t: 1.6, k: { rood: .82, rose: .8, wit: 1, bubbel: .75 }, a: [['chardonnay|pinot n|viognier', 5]] },
  orgaan:      { naam: 'Lever of paté', z: 3.2, t: 1.8, k: { rood: 1, rose: .6, wit: .8, bubbel: .6 }, a: [['pinot n|gamay|pinot gris', 5]] },
  witvis:      { naam: 'Witte vis', z: 2, t: .3, k: { rood: .05, rose: .65, wit: 1, bubbel: .85 }, a: [['chablis|albariño|alvarinho|picpoul|verdicchio|vermentino|sauvignon|grüner', 5]] },
  vettevis:    { naam: 'Vette vis', z: 2.9, t: .7, k: { rood: .35, rose: .85, wit: 1, bubbel: .75 }, a: [['chardonnay|pinot gris|pinot n|grüner|chenin', 5]] },
  schaal:      { naam: 'Garnalen, kreeft of krab', z: 2.4, t: .2, k: { rood: 0, rose: .8, wit: 1, bubbel: .85 }, a: [['chardonnay|albariño|alvarinho|vermentino|viognier', 5]] },
  schelp:      { naam: 'Schelpdieren', z: 1.6, t: 0, k: { rood: 0, rose: .55, wit: 1, bubbel: .92 }, a: [['chablis|muscadet|melon|picpoul|sancerre|sauvignon|albariño|champagne|cava|crémant|vinho verde', 7]] },
  zachtekaas:  { naam: 'Zachte kaas', z: 2.6, t: 1.2, k: { rood: .65, rose: .7, wit: 1, bubbel: .95 }, a: [['chardonnay|champagne|crémant|pinot n', 5]] },
  hardekaas:   { naam: 'Harde kaas', z: 3.3, t: 2.3, k: { rood: .9, rose: .5, wit: 1, bubbel: .65 }, a: [['chardonnay|cabernet|rioja|chenin', 4]] },
  geitenkaas:  { naam: 'Geitenkaas', z: 2, t: .8, k: { rood: .4, rose: .7, wit: 1, bubbel: .7 }, a: [['sauvignon blanc|sancerre|pouilly-fumé|touraine', 9]] },
  blauwekaas:  { naam: 'Blauwe kaas', z: 3.8, t: 1, k: { rood: .4, rose: .3, wit: .8, bubbel: .5, zoet: 1 }, zoet: 4, a: [['sauternes|port|sainte-croix|banyuls', 8]] },
  ei:          { naam: 'Ei', z: 2.4, t: .8, k: { rood: .5, rose: .7, wit: 1, bubbel: .95 }, a: [['chardonnay|pinot blanc|weisser burgunder|crémant|cava', 5]] },
  groente:     { naam: 'Groente', z: 2.3, t: 1, k: { rood: .65, rose: .85, wit: 1, bubbel: .75 }, a: [['sauvignon|grüner|verdejo|vermentino', 4]] },
  paddenstoel: { naam: 'Paddenstoelen', z: 3, t: 1.8, k: { rood: .95, rose: .4, wit: .95, bubbel: .6 }, a: [['pinot n|nebbiolo|bourgogne|chardonnay', 8]] },
  peul:        { naam: 'Bonen, linzen of tofu', z: 2.8, t: 1.6, k: { rood: .85, rose: .9, wit: .95, bubbel: .6 }, a: [['grenache|garnacha|verdejo|chenin', 4]] },
  dessert:     { naam: 'Zoet dessert', z: 2.8, t: 0, dessert: true, k: { rood: 0, rose: .1, wit: .1, bubbel: .15, zoet: 1 }, zoet: 4.4, a: [['sauternes|sainte-croix|muscat|beaumes', 5]] },
  fruit:       { naam: 'Fruitdessert', z: 1.9, t: 0, dessert: true, k: { rood: 0, rose: .1, wit: .1, bubbel: .15, zoet: 1 }, zoet: 4, a: [['moscato|muscat|beaumes', 6]] },
  chocolade:   { naam: 'Chocolade', z: 4.6, t: 2.5, dessert: true, k: { rood: 0, rose: 0, wit: 0, bubbel: 0, zoet: 1 }, zoet: 5, a: [['port|banyuls', 14]] },
};

/* ── Kenmerken, 0 tot 3 ── */
const KENMERK = {
  romig: 'Romig', vet: 'Vet of gefrituurd', fris: 'Fris en zuur', tomaat: 'Tomaat', pittig: 'Pittig', zoet: 'Zoetig',
  grill: 'Gegrild of gerookt', specerij: 'Specerijen', kruid: 'Groene kruiden', hartig: 'Zout en hartig',
};

/* ── Woordenlijst ──
   woord = heel woord (meervoud mag), woord* = begin van een woord, *woord = eind van een woord.
   Gerechten: h = hoofdingrediënt, std = hoofdingrediënt als er niets anders genoemd is. */
const IT = [['sangiovese|chianti|barbera|montepulciano|nero d|primitivo|negroamaro', 8], ['italië', 5]];
const ITW = [['vermentino|verdicchio|pecorino|fiano|gavi|soave|falanghina', 8], ['italië', 5]];
const ES = [['rioja|garnacha|tempranillo|verdejo|albariño', 7], ['spanje', 5]];
const OOST = [['riesling|grüner|pinot gris|viognier|chenin|muscat|torrontés', 8]];
const GERECHT = [
  // Rood vlees
  ['biefstuk|entrecote|ossenhaas|ribeye|rib-eye|steak|bavette|tournedos|cote de boeuf|picanha|tomahawk|steak frites|kogelbiefstuk', { h: 'rund', z: 4, f: { hartig: 1 } }],
  ['pepersteak|biefstuk met pepersaus', { h: 'rund', z: 4.2, f: { romig: 1, specerij: 1 }, a: [['syrah|shiraz', 8]] }],
  ['boeuf bourguignon|bourguignon', { h: 'rund', z: 3.1, t: 2.2, f: { hartig: 1.5 }, a: [['bourgogne', 12], ['pinot n', 11], ['gamay', 6]] }],
  ['hachee|stoofvlees|stoofpot|stoofpotje|draadjesvlees|sudderlapjes|stoverij|runderstoof|stoofschotel', { std: 'rund', z: 4.2, f: { hartig: 1.5 }, a: [['syrah|grenache|côtes du rhône|malbec', 6]] }],
  ['goulash|goulashsoep', { h: 'rund', z: 3.9, f: { specerij: 1.5, tomaat: 1 }, a: [['syrah|blaufränkisch|zweigelt|malbec', 6]] }],
  ['rendang', { h: 'rund', z: 4, f: { specerij: 3, pittig: 1.7, romig: 1 }, k: { rood: .9, wit: .7 }, a: [['syrah|shiraz|primitivo|grenache|carmenère', 6]] }],
  ['carpaccio', { h: 'rund', z: 2.6, t: 1.8, f: { hartig: 1, fris: .5 }, k: { rood: 1, rose: .85, wit: .75, bubbel: .75 }, a: IT }],
  ['steak tartare|tartaar|filet americain', { h: 'rund', z: 2.7, t: 1.6, f: { hartig: 1.5, fris: .5 }, k: { rood: 1, rose: .8, wit: .6, bubbel: .7 }, a: [['pinot n|gamay', 8]] }],
  ['vitello tonnato', { h: 'gevogelte', z: 2.5, f: { hartig: 1.5, romig: 1 }, a: ITW }],
  ['ossobuco|osso buco', { h: 'rund', z: 3.7, f: { tomaat: 1 }, a: [['nebbiolo|barbera|langhe', 9], ...IT] }],
  ['saltimbocca', { h: 'gevogelte', z: 2.9, f: { hartig: 2, kruid: 1 }, a: ITW }],
  ['wiener schnitzel|schnitzel|cordon bleu', { std: 'varken', z: 2.7, f: { vet: 1.5, fris: .7 }, k: { wit: 1, rood: .7 }, a: [['grüner|oostenrijk|riesling|weisser', 9]] }],
  ['hamburger|burger|cheeseburger|smashburger', { std: 'rund', z: 3.7, f: { vet: 1, hartig: 1, grill: .7 }, a: [['malbec|zinfandel|primitivo|shiraz|merlot', 6]] }],
  ['gehaktbal|gehaktballen|broodje bal|bal gehakt|slavink|gehaktbrood|meatloaf', { h: 'rund', z: 3.5, f: { vet: 1 }, a: [['merlot|tempranillo|côtes du rhône', 5]] }],
  ['chili con carne', { std: 'rund', z: 3.9, f: { pittig: 1.7, tomaat: 1.5, specerij: 1.5 }, a: [['malbec|carmenère|syrah|garnacha', 7]] }],
  ['chili sin carne', { h: 'peul', z: 3.4, f: { pittig: 1.7, tomaat: 1.5, specerij: 1.5 }, k: { rood: 1, wit: .6 }, a: [['malbec|carmenère|syrah|garnacha', 7]] }],
  ['moussaka', { std: 'lam', z: 3.7, f: { romig: 1, tomaat: 1, specerij: 1 }, a: [['griekenland|xinomavro|syrah|merlot|grenache', 6]] }],
  ['shepherds pie|filosoof', { std: 'rund', z: 3.6, f: {}, a: [['merlot|syrah', 5]] }],
  ['jachtschotel', { std: 'wild', z: 3.6, f: { zoet: .5 } }],
  ['asado|argentijnse barbecue', { h: 'rund', z: 4.3, f: { grill: 2 }, a: [['malbec', 11]] }],
  ['barbecue|bbq', { std: 'rund', z: 3.8, f: { grill: 2, zoet: .5, specerij: .7 }, k: { rood: 1, rose: .75 }, a: [['malbec|shiraz|syrah|primitivo|zinfandel|garnacha', 7]] }],
  ['gourmet|gourmetten|steengrillen|gourmetschotel', { std: 'rund', z: 3.2, t: 2, f: { vet: 1, grill: .7 }, k: { rood: 1, rose: .85, wit: .8 }, a: [['pinot n|merlot|grenache|garnacha', 6]] }],
  ['fondue bourguignonne|vleesfondue', { h: 'rund', z: 3.6, f: { vet: 1 } }],
  // Lam en wild
  ['lamsrack|lamskotelet|lamsbout|lamsschouder|lamskoteletten|lamsfilet|gigot', { h: 'lam', z: 4, f: { kruid: 1 } }],
  ['tajine|tagine|couscous royal', { std: 'lam', z: 3.5, f: { specerij: 2, zoet: 1 }, k: { rood: 1, rose: .85, wit: .75 }, a: [['grenache|syrah|viognier|carignan', 7]] }],
  ['kofta|kofte|lamsburger', { std: 'lam', z: 3.6, f: { specerij: 1.5, grill: 1 } }],
  ['doner|shoarma|kebab|gyros|souvlaki|kapsalon|shish', { std: 'lam', z: 3.3, f: { specerij: 1.7, vet: 1, grill: 1, hartig: 1 }, k: { rood: 1, rose: .9, wit: .75 }, a: [['grenache|garnacha|syrah|griekenland', 6]] }],
  ['hazenpeper|wildstoof|wildstoofpot|konijn in het zuur', { h: 'wild', z: 4.5, f: { specerij: 1.2, fris: .5, hartig: 1 } }],
  // Varken en worst
  ['spareribs|spare ribs|ribs|ribbetjes', { h: 'varken', z: 3.8, f: { grill: 1.5, zoet: 1.5, vet: 1 }, k: { rood: 1, wit: .45, rose: .7 }, a: [['shiraz|syrah|primitivo|zinfandel|malbec', 9]] }],
  ['pulled pork', { h: 'varken', z: 3.7, f: { grill: 1.5, zoet: 1.3 }, k: { rood: 1, wit: .6 }, a: [['shiraz|syrah|primitivo|zinfandel|garnacha', 8]] }],
  ['babi pangang|babi ketjap', { h: 'varken', z: 3.2, f: { zoet: 2, vet: .7, hartig: 1 }, a: OOST }],
  ['porchetta', { h: 'varken', z: 3.4, f: { kruid: 1.5, vet: 1.5 }, a: IT }],
  ['beenham|kerstham|achterham', { h: 'varken', z: 2.9, f: { zoet: 1, hartig: 1 }, a: [['riesling|chenin|pinot n|grenache', 7]] }],
  ['zuurkool|zuurkoolstamppot|zuurkoolschotel|choucroute', { std: 'worst', z: 2.9, f: { fris: 2.5, hartig: 1.5 }, k: { wit: 1, rood: .35, bubbel: .8, rose: .6 }, a: [['riesling|elzas|alsace|pinot gris|silvaner', 11]] }],
  ['boerenkool*|boerenkoolstamppot', { std: 'worst', z: 3.3, f: { hartig: 1.5, vet: .7 }, k: { rood: 1, wit: .75 }, a: [['syrah|côtes du rhône|merlot|cabernet franc', 6]] }],
  ['hutspot', { std: 'rund', z: 3.5, f: { zoet: .7 }, a: [['merlot|grenache|tempranillo', 5]] }],
  ['andijviestamppot|stamppot|stamppotje', { std: 'worst', z: 3, f: { hartig: 1 }, k: { rood: .95, wit: .85 } }],
  ['erwtensoep|snert', { std: 'worst', z: 3.6, f: { hartig: 1.7, grill: .7 }, k: { rood: 1, wit: .7 }, a: [['côtes du rhône|syrah|pinot gris|riesling', 5]] }],
  ['bruine bonensoep|capucijners|raasdonders', { std: 'peul', z: 3.4, f: { hartig: 1.5 }, k: { rood: 1, wit: .6 } }],
  ['cassoulet', { h: 'worst', z: 4.2, t: 3, f: { hartig: 1.5, vet: 1.5 }, k: { rood: 1, wit: .35, rose: .4 }, a: [['cahors|malbec|languedoc|corbières|carignan', 9]] }],
  ['bitterballen|kroket|kroketten|frikandel|kaassouffle|borrelhapjes|snacks', { std: 'rund', z: 2.5, t: 1, f: { vet: 2.5, hartig: 1 }, k: { bubbel: 1, wit: .9, rose: .85, rood: .7 }, a: [['cava|crémant|champagne', 7]] }],
  ['tapas|borrelplank|charcuterie|antipasti|antipasto|vleesplank', { std: 'worst', z: 2.6, f: { hartig: 2 }, k: { rood: .95, wit: .9, rose: .95, bubbel: 1 }, a: ES }],
  // Gevogelte
  ['coq au vin', { h: 'gevogelte', z: 3, t: 2, f: { hartig: 1.5 }, k: { rood: 1, wit: .45, rose: .3, bubbel: .2 }, a: [['bourgogne', 11], ['pinot n', 9], ['grenache', 5]] }],
  ['kip kerrie|kip kerry|kip korma|korma', { h: 'gevogelte', z: 2.8, f: { specerij: 2, romig: 1.5, zoet: .7 }, a: OOST }],
  ['tikka masala|butter chicken|chicken tikka', { h: 'gevogelte', z: 3.1, f: { specerij: 2.5, romig: 2, tomaat: 1, pittig: 1 }, a: OOST }],
  ['vindaloo|madras', { std: 'gevogelte', z: 3.4, f: { specerij: 2.5, pittig: 2.7, tomaat: .7 }, a: OOST }],
  ['tandoori', { std: 'gevogelte', z: 3, f: { specerij: 2.5, grill: 1, pittig: 1 }, a: OOST }],
  ['curry|kerrieschotel|thaise curry|groene curry|rode curry|gele curry|massaman', { std: 'groente', z: 2.9, f: { specerij: 2.5, pittig: 1.7, romig: 1.3, zoet: .5 }, k: { rood: .45 }, a: OOST }],
  ['kipsate|sate|saté|satesaus|satésaus|pindasaus|gado gado', { std: 'gevogelte', z: 3, f: { zoet: 1.3, hartig: 1, specerij: 1, pittig: .7, vet: .7 }, a: [['riesling|chenin|viognier|pinot gris|grenache|garnacha', 7]] }],
  ['fried chicken|kipnuggets|kipnugget|chicken wings|kippenvleugels|kfc', { h: 'gevogelte', z: 2.7, f: { vet: 2.3, hartig: 1 }, k: { bubbel: 1, wit: .95, rood: .6 }, a: [['cava|crémant|champagne|chardonnay', 7]] }],
  ['kip piri piri|piri piri', { std: 'gevogelte', z: 3, f: { pittig: 2, grill: 1.2, fris: .7 }, a: [['portugal|vinho verde|loureiro|arinto', 8]] }],
  ['peking eend|pekingeend', { h: 'eend', z: 3.3, f: { zoet: 1.5, specerij: 1 } }],
  ['confit de canard|eendenconfit', { h: 'eend', z: 3.8, t: 3, f: { vet: 1.5, hartig: 1 }, a: [['cahors|malbec|cabernet franc|madiran|saint-mont', 9], ['pinot n', 7]] }],
  // Vis
  ['vispan|vispannetje|vispot|visstoof|visschotel|vis uit de oven', { std: 'witvis', z: 2.4, f: {} }],
  ['bouillabaisse|vissoep', { std: 'witvis', z: 2.7, f: { tomaat: .8, kruid: .7 }, k: { rose: .92 }, a: [['provence|vermentino|rolle|roussanne|marsanne', 9]] }],
  ['kibbeling|lekkerbek|lekkerbekje|fish and chips|fish & chips|gebakken vis', { h: 'witvis', z: 2.2, f: { vet: 2.3, fris: .7, hartig: .5 }, k: { bubbel: .97 }, a: [['cava|crémant|picpoul|sauvignon|colombard|gascogne', 6]] }],
  ['sushi|sashimi|poke bowl|pokebowl|poke', { std: 'vettevis', z: 2, t: 0, f: { hartig: 1.3, fris: 1 }, k: { rood: 0, bubbel: .95 }, a: [['riesling|grüner|albariño|cava|champagne|crémant', 8]] }],
  ['ceviche', { std: 'witvis', z: 1.8, f: { fris: 3, pittig: .8, kruid: 1 }, k: { rood: 0 }, a: [['sauvignon|albariño|torrontés|verdejo|chili', 8]] }],
  ['haring|maatjesharing', { h: 'vettevis', z: 2.2, t: 0, f: { hartig: 2.5, vet: .7 }, k: { rood: 0, bubbel: .9 }, a: [['riesling|muscadet|chablis|grüner|cava', 7]] }],
  ['salade nicoise|nicoise', { h: 'vettevis', z: 2.3, f: { fris: 1.3, hartig: 1 }, k: { rood: .3, rose: 1 }, a: [['provence', 9]] }],
  ['paella', { std: 'schaal', z: 2.9, f: { specerij: 1, hartig: 1 }, k: { rose: 1, rood: .5 }, a: ES }],
  ['kreeft thermidor|coquilles st jacques', { h: 'schaal', z: 3, f: { romig: 2 }, a: [['chardonnay|bourgogne', 10]] }],
  // Pasta, pizza, rijst
  ['bolognese|spaghetti bolognese|ragu|spaghetti met gehakt|macaroni met gehakt', { std: 'rund', z: 3.5, t: 2.9, f: { tomaat: 2, hartig: 1 }, a: IT }],
  ['lasagne|lasagna|cannelloni', { std: 'rund', z: 3.6, t: 2.8, f: { tomaat: 1.7, romig: 1, hartig: 1 }, a: IT }],
  ['carbonara', { h: 'ei', z: 3, f: { romig: 1.7, hartig: 2, vet: 1 }, k: { wit: 1, rood: .55 }, a: ITW }],
  ['cacio e pepe|quattro formaggi|vier kazen|mac and cheese|mac & cheese|alfredo', { h: 'hardekaas', z: 3, f: { romig: 2, hartig: 1.5 }, k: { rood: .65 }, a: ITW }],
  ['pasta pesto|pesto', { std: 'groente', z: 2.4, f: { kruid: 2.5, hartig: 1, vet: .7 }, k: { rood: .45 }, a: [['vermentino|rolle|sauvignon', 9], ...ITW] }],
  ['vongole|spaghetti vongole', { h: 'schelp', z: 2, f: { hartig: .7, kruid: .5 }, a: ITW }],
  ['frutti di mare', { h: 'schaal', z: 2.4, f: { tomaat: .7 }, a: ITW }],
  ['arrabbiata|arrabiata', { std: 'groente', z: 2.9, t: 1.5, f: { tomaat: 2.3, pittig: 1.7 }, k: { rood: 1, wit: .55 }, a: IT }],
  ['amatriciana|puttanesca|pomodoro|napoletana|alla norma', { std: 'groente', z: 3, t: 2, f: { tomaat: 2.3, hartig: 1.3 }, k: { rood: 1, wit: .6, rose: .85 }, a: IT }],
  ['pizza|margherita|calzone', { std: 'groente', z: 3, t: 2, f: { tomaat: 1.7, hartig: 1.3, romig: .4 }, k: { rood: 1, wit: .65, rose: .85, bubbel: .7 }, a: IT }],
  ['pasta|spaghetti|penne|tagliatelle|fusilli|macaroni|gnocchi|ravioli|tortellini|linguine|orzo|pappardelle|rigatoni', { std: 'groente', z: 2.6, zwak: true, f: {}, a: [['italië', 5]] }],
  ['risotto', { std: 'groente', z: 2.9, f: { romig: 1.3, hartig: 1 }, a: [['italië', 4]] }],
  ['nasi|bami|nasi goreng|bami goreng|rijsttafel|indische rijsttafel', { std: 'gevogelte', z: 2.8, f: { specerij: 1.7, pittig: 1, zoet: .8, hartig: 1 }, k: { rood: .55, rose: .95 }, a: OOST }],
  ['wok|roerbak|noodles|mie|chow mein|chop suey|fried rice|wokschotel', { std: 'groente', z: 2.4, f: { hartig: 1.2, zoet: .7, specerij: .7 }, k: { rood: .45 }, a: OOST }],
  ['pad thai', { std: 'schaal', z: 2.5, f: { zoet: 1.5, fris: 1, pittig: 1, hartig: 1 }, a: OOST }],
  ['ramen|pho|tom kha|tom yam|laksa', { std: 'gevogelte', z: 2.5, f: { hartig: 1.7, pittig: 1, specerij: 1.3, kruid: .7 }, k: { rood: .4 }, a: OOST }],
  ['loempia|springrolls|dimsum|dim sum|gyoza|dumplings|bao', { std: 'varken', z: 2.3, f: { hartig: 1.2, zoet: .7, vet: .8 }, k: { rood: .4, bubbel: .95 }, a: OOST }],
  ['taco|burrito|enchilada|quesadilla|fajita|wrap|wraps|nachos', { std: 'rund', z: 3.1, t: 1.8, f: { pittig: 1.3, specerij: 1.3, tomaat: .8, fris: .5 }, k: { rood: 1, rose: .9, wit: .8 }, a: [['garnacha|malbec|carmenère|verdejo|torrontés', 6]] }],
  ['bobotie', { std: 'rund', z: 3.2, t: 1.7, f: { specerij: 2, zoet: 1.5 }, k: { rood: .85, wit: 1, rose: .8 }, a: [['chenin|pinotage|zuid-afrika', 9]] }],
  // Groente, kaas, ei
  ['kaasfondue|raclette', { h: 'hardekaas', z: 3, f: { vet: 2, romig: 1, hartig: 1.5 }, k: { rood: .35, wit: 1 }, a: [['riesling|savoie|chasselas|gutedel|silvaner|pinot blanc|weisser|chardonnay', 7]] }],
  ['kaasplank|kaasplankje|kaas', { h: 'hardekaas', z: 3.2, f: { hartig: 1.5 } }],
  ['quiche|quiche lorraine|hartige taart', { std: 'ei', z: 2.6, f: { romig: 1.5, hartig: 1 }, a: [['pinot blanc|weisser|chardonnay|riesling|alsace', 7]] }],
  ['omelet|frittata|tortilla espanola|shakshuka', { h: 'ei', z: 2.3, f: { hartig: .5 } }],
  ['caesar salad|caesarsalade', { h: 'gevogelte', z: 2.4, f: { hartig: 2, romig: 1, fris: .8 }, k: { rood: .4 }, a: [['chardonnay|sauvignon|verdicchio', 6]] }],
  ['caprese|bruschetta|gazpacho|panzanella|tomatensalade', { std: 'groente', z: 1.9, f: { tomaat: 2, fris: 1.3, kruid: 1 }, k: { rood: .45, rose: .95 }, a: [['vermentino|provence|verdejo', 6], ...ITW] }],
  ['griekse salade', { h: 'groente', z: 2, f: { fris: 1.7, hartig: 1.7, tomaat: 1 }, k: { rood: .3, rose: .95 }, a: [['assyrtiko|griekenland|sauvignon|vermentino', 8]] }],
  ['*salade|salade', { std: 'groente', z: 1.9, f: { fris: 1.3 }, k: { rood: .35 } }],
  ['ratatouille', { h: 'groente', z: 2.7, t: 1.6, f: { tomaat: 1.7, kruid: 1 }, k: { rood: .95, rose: 1, wit: .75 }, a: [['provence|grenache|rolle|languedoc', 8]] }],
  ['parmigiana|melanzane', { h: 'groente', z: 3.2, t: 2.2, f: { tomaat: 2, romig: 1, hartig: 1 }, k: { rood: 1, wit: .5 }, a: IT }],
  ['falafel|hummus|mezze|meze', { std: 'peul', z: 2.4, f: { specerij: 1.2, kruid: .7 }, k: { rood: .6 } }],
  ['dal|dahl|linzencurry', { h: 'peul', z: 2.8, f: { specerij: 2.2, pittig: 1, romig: .7 }, a: OOST }],
  ['tomatensoep', { std: 'groente', z: 2.3, f: { tomaat: 2.3, zoet: .5 }, k: { rood: .75, rose: .95 }, a: IT }],
  ['uiensoep', { h: 'groente', z: 2.8, f: { zoet: 1, hartig: 1.7 }, a: [['chardonnay|bourgogne|gamay|pinot', 6]] }],
  ['soep|*soep', { std: 'groente', z: 2.3, zwak: true, f: {} }],
  ['ovenschotel', { std: 'groente', z: 3, zwak: true, f: { romig: .7 } }],
  // Zoet
  ['chocoladetaart|chocoladecake|chocolademousse|chocoladefondant|chocoladepudding|chocolade ijs|brownie|sachertorte|chocomousse|lava cake|moelleux au chocolat', { h: 'chocolade', f: { zoet: 3 } }],
  ['tiramisu', { h: 'chocolade', z: 3.8, f: { zoet: 2.7, romig: 2 }, a: [['port|banyuls|sauternes', 9]] }],
  ['appeltaart|appelflap|apfelstrudel|tarte tatin|appelcrumble|crumble|perentaart|abrikozentaart', { h: 'dessert', z: 3, f: { zoet: 2.3 }, a: [['sauternes|sainte-croix|muscat|beaumes', 8]] }],
  ['cheesecake|creme brulee|crème brûlée|panna cotta|vla|custard|bavarois|flan', { h: 'dessert', z: 3.2, f: { zoet: 2.3, romig: 2 }, a: [['sauternes|sainte-croix', 9]] }],
  ['taart|gebak|cake|toetje|dessert|nagerecht|pannenkoek|pannenkoeken|poffertjes|wafel|oliebol|oliebollen|appelbeignet|appelbeignets|ijs|koek|kerststol|speculaas|baklava|pavlova|soesjes|donut', { h: 'dessert', f: { zoet: 2.5 } }],
  ['fruitsalade|sorbet|aardbeien met slagroom|sgroppino|trifle|vlaai', { h: 'fruit', f: { zoet: 1.7, fris: 1 } }],
];

/* Ingrediënten: hoofd = mogelijk hoofdingrediënt, de rest geeft alleen smaak. */
const INGREDIENT = [
  ['rund*|runder*|ossen*|biefreep|biefstukreepjes|gehakt|rundergehakt|riblap|riblappen|sukade*|klapstuk|entrecote*|kalfs*|ossenstaart|beef|brisket|wagyu|short ribs|jus', 'Rundvlees', 'rund'],
  ['lam|lams*|merguez|schapen*|geitenvlees', 'Lamsvlees', 'lam'],
  ['hert|herten*|ree|reerug|reebout|wild|wildzwijn|everzwijn|haas|hazenrug|hazenbout|fazant|struisvogel*', 'Wild', 'wild'],
  ['eend|eenden*|gans|ganzen*|duif|duivenborst|parelhoen|kwartel|kwartels', 'Eend of gans', 'eend'],
  ['varkens*|varken|speklap|speklappen|procureur|karbonade|karbonades|buikspek|half-om-half*|half om half gehakt|ham|hamlap|hamlappen|krabbetjes|pork', 'Varkensvlees', 'varken'],
  ['rookworst|worst|worstjes|braadworst|chorizo|salami|merguez|pancetta|spek|spekjes|spekblokjes|ontbijtspek|bacon|prosciutto|parmaham|serranoham|nduja|guanciale|bloedworst|pepperoni|rosbief', 'Worst of spek', 'worst', { hartig: 1.5 }],
  ['kip|kip*|kalkoen|kalkoen*|poulet|chicken|konijn|konijnen*|haantje|maiskip', 'Kip of gevogelte', 'gevogelte'],
  ['lever|kippenlever*|foie gras|pate|paté|leverworst|zwezerik|nier|niertjes', 'Lever of paté', 'orgaan'],
  ['kabeljauw*|schelvis*|heek|heekfilet|zeebaars*|dorade|schol|scholfilet|tong|zeetong|tongfilet|sliptong|zeewolf|zeeduivel|heilbot*|tarbot|griet|tilapia|pangasius*|koolvis*|victoriabaars|snoekbaars*|witvis*|vis|visfilet|rog|skrei|red snapper|inktvis|octopus|calamares|calamaris|pijlinktvis', 'Witte vis', 'witvis'],
  ['zalm*|tonijn*|makreel*|sardine|sardientjes|forel*|paling|sprot|zwaardvis', 'Vette vis', 'vettevis'],
  ['gerookte zalm|gerookte forel|gerookte makreel|gerookte paling', 'Gerookte vis', 'vettevis', { grill: 1.3, hartig: 1.3 }],
  ['garnaal|garnalen|gamba*|scampi*|kreeft|kreeft*|krab|krab*|langoustine|langoustines|rivierkreeftjes|coquille|coquilles|jakobsschelp|jakobsschelpen', 'Garnalen, kreeft of krab', 'schaal'],
  ['mossel|mosselen|oester|oesters|kokkel|kokkels|vongole|venusschelpen|scheermes|scheermessen|zeevruchten|fruits de mer', 'Schelpdieren', 'schelp', { hartig: .7 }],
  ['geitenkaas*|chevre|chèvre|geitenkaassalade', 'Geitenkaas', 'geitenkaas', { fris: .7 }],
  ['blauwe kaas|roquefort|gorgonzola|stilton|blauwschimmel*|bleu', 'Blauwe kaas', 'blauwekaas', { hartig: 2, romig: 1 }],
  ['brie|camembert|burrata|mozzarella|ricotta|mascarpone|roomkaas|vacherin|epoisses|reblochon|halloumi|buffelmozzarella', 'Zachte kaas', 'zachtekaas', { romig: 1 }],
  ['parmezaan*|parmezaanse kaas|geraspte kaas|pecorino|gruyere|gruyère|comte|cheddar|oude kaas|goudse kaas|manchego|emmentaler|grana padano|belegen kaas|*kaas', 'Harde kaas', 'hardekaas', { hartig: 1.3 }],
  ['ei|eieren|eitje|eidooier|eidooiers|gepocheerd ei', 'Ei', 'ei'],
  ['paddenstoel*|paddestoel*|champignon*|cantharel*|eekhoorntjesbrood|portobello*|shiitake|oesterzwam*|truffel*|porcini|funghi|morieljes', 'Paddenstoelen', 'paddenstoel', { hartig: 1 }],
  ['linzen*|linze|kikkererwt*|bonen|bruine bonen|witte bonen|kidneybonen|zwarte bonen|tofu|tahoe|tempeh|seitan|vegaburger|vleesvervanger|cannellinibonen', 'Bonen, linzen of tofu', 'peul'],
  ['asperge|asperges|groene asperges|witte asperges', 'Asperges', 'groente', { kruid: 1 }, [['sauvignon blanc|pinot blanc|weisser|grüner|silvaner|pinot gris|grauer', 9]]],
  ['aubergine|aubergines|courgette|courgettes|paprika|paprikas|groente|groenten|prei|spinazie|broccoli|bloemkool*|venkel|artisjok|artisjokken|wortel|wortels|wortelen|pompoen*|butternut|biet|bieten|bietjes|witlof|spruit|spruitjes|kool|spitskool|rodekool|rode kool|andijvie|sperziebonen|snijbonen|erwten|doperwten|doperwtjes|tuinbonen|knolselderij|bleekselderij|pastinaak|aardappel|aardappels|aardappelen|aardappelgratin|mais|avocado|sla|rucola|komkommer|radijs|paksoi|taugé|taugeh|snijbiet|groene kool|savooiekool|wittekool|witte kool|koolrabi|schorseneren|asperge*|okra|vegetarisch*|vegetarisch|vegan*|veganistisch*', 'Groente', 'groente'],
  // Smaakmakers
  ['zoete aardappel*|stoofpeer|stoofpeertjes|stoofperen', 'Zoete aardappel of stoofpeer', 'groente', { zoet: 1.3 }],
  ['aardbei|aardbeien|framboos|frambozen|bramen|bosbessen|blauwe bessen|rood fruit|kersen|fruit|meloen|banaan|bananen|rabarber', 'Fruit', 'fruit', { zoet: 1 }],
  ['chocola|chocolade*|cacao|cacaopoeder', 'Chocolade', 'chocolade', { zoet: 2 }],
  ['room|slagroom|kookroom|creme fraiche|crème fraîche|zure room|roomsaus|bechamel*|béchamel*|boter|roomboter|botersaus|hollandaise*|bearnaise*|mayonaise|romig|romige|kokosmelk|kokosroom|gratin|dauphinois|melk|yoghurt|kwark', 'Room of boter', null, { romig: 2 }],
  ['gefrituurd*|frituren|frituur|frituurolie|tempura|gepaneerd*|paneermeel|friet|frieten|patat|krokante', 'Gefrituurd of krokant', null, { vet: 2 }],
  ['citroen|citroensap|citroenrasp|limoen|limoensap|azijn|wijnazijn|appelazijn|balsamico*|kappertjes|kappers|augurk|augurken|vinaigrette|ingelegde|ingelegd|zilveruitjes|citrus|sinaasappel|sinaasappelsap|grapefruit|witte wijn|granny smith', 'Citroen of azijn', null, { fris: 1.7 }],
  ['tomaat|tomaten|tomaat*|tomaten*|cherrytomaten|trostomaten|passata|tomatenpuree|gepelde tomaten|marinara|ketchup', 'Tomaat', null, { tomaat: 2 }],
  ['chili*|chilipeper|chilipepers|rode peper|rode pepers|groene peper|sambal*|sriracha|jalapeno*|cayenne*|tabasco|harissa|habanero|pittig|pittige|scherp|scherpe|spicy|hete|sichuan*|szechuan*|gochujang|kimchi|rode currypasta|currypasta|wasabi', 'Pittig', null, { pittig: 2 }],
  ['honing|suiker|basterdsuiker|bruine suiker|ketjap|ketjap manis|hoisin*|teriyaki*|stroop|appelstroop|ahornsiroop|chutney|cranberry*|cranberries|vijg|vijgen|dadels|rozijnen|abrikozen|ananas|mango|zoetzure|zoetzuur|zoetzure saus|appelmoes|appelcompote|pruimen|gekarameliseerde|perziken|peer|peren|zoete|zoet|bbq-saus|barbecuesaus', 'Zoet accent', null, { zoet: 1.7 }],
  ['gegrild*|grillen|grill|grilpan|grillpan|van de grill|geroosterd*|gerookt*|roken|houtskool|gerookte paprika|chipotle|van de bbq|van de barbecue|gebrand|geblakerd', 'Gegrild of gerookt', null, { grill: 1.7 }],
  ['komijn|kurkuma|kerrie|kerriepoeder|koriander|korianderzaad|garam masala|kaneel|kardemom|kruidnagel|gember|gemberwortel|laos|citroengras|vijfkruiden*|steranijs|ras el hanout|baharat|saffraan|paprikapoeder|tikka|masala|nootmuskaat|jeneverbes|jeneverbessen|sereh|trassi|zaatar', 'Specerijen', null, { specerij: 1.7 }],
  ['basilicum|dille|bieslook|peterselie|munt|dragon|rozemarijn|tijm|salie|oregano|groene kruiden|tuinkruiden|kervel|chimichurri|salsa verde|provencaalse kruiden|italiaanse kruiden|knoflook|kruidenboter|tzatziki', 'Groene kruiden', null, { kruid: 1 }],
  ['sojasaus|soja|ansjovis*|olijven|olijf|tapenade|miso|vissaus|oestersaus|worcestersaus|worcestershire*|feta|mosterd|zuurkool|umami|zeekraal|dashi|nori', 'Zout en hartig', null, { hartig: 1.7 }],
  // Bereiding
  ['stoof|stoofschotel*|stoofgerecht*|gestoofd*|stoven|sudderen|sudder|slowcooker|slow cooker|laat trekken', 'Langzaam gestoofd', null, { stoof: 2 }],
  ['rauw|rauwe', 'Rauw', null, { rauw: 2 }],
  // Wegvangers: lijken op iets anders, zeggen niets over de wijn
  ['kippenbouillon*|kipbouillon*|runderbouillon*|groentebouillon*|groentenbouillon*|visbouillon*|visfond|kalfsfond|wildfond|bouillon*|bouillonblokje|kippenfond|eiernoedels|rode wijn|rodewijn*|port|wildrijst|botervet|cocktailsaus|jus de veau|peper|zwarte peper|zout|olijfolie|zonnebloemolie|olie|rijst|basmatirijst|jasmijnrijst|brood|stokbrood|ui|uien|uitje|sjalot|sjalotten|lente-ui|bosui|bloem|maizena|water|laurier*|bosuitjes|quinoa|couscous|bulgur|noten|walnoten|pijnboompitten|amandelen|cashewnoten|pindas|pinda|sesam*|tahin|tahini|rietsuiker|vanille*|bladerdeeg|deeg|filodeeg|hamersma|kipkruiden|gehaktkruiden|viskruiden|boterhamzakje|appel|appels', null, null],
];

const VEGA = /\b(vega|vegan|veganistische?|vegetarische?|plantaardige?|vleesvrije?)\b/;
const VLEES = new Set(['rund', 'lam', 'wild', 'eend', 'varken', 'worst', 'gevogelte', 'orgaan', 'witvis', 'vettevis', 'schaal', 'schelp']);
const STOP = new Set(('de het een en met van uit op in aan bij voor of la le les du des al alla au aux di del e il lo a the and with oven pan ' +
  'saus sausje huisgemaakte zelfgemaakte verse vers lekkere lekker oma omas mijn grootmoeders klassieke snelle makkelijke gebakken gekookte gekookt ' +
  'gevulde gevuld schotel gerecht stukje beetje wat extra kleine grote airfryer uurtje warme koude koud warm hollandse nederlandse franse spaanse ' +
  'thaise siciliaanse siciliaans provencaals provencaalse toscaanse griekse indiase chinese japanse mexicaanse marokkaanse turkse griekse italiaanse indonesische filet reepjes blokjes plakjes puree saus zonder geen op zn').split(' '));

/* ── Tekst lezen ── */
const vlak = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const REGELS = [];
function voegToe(woorden, doel) {
  for (const w0 of woorden.split('|')) {
    const w = vlak(w0), voor = w.startsWith('*'), na = w.endsWith('*'), kern = w.replace(/^\*|\*$/g, '');
    const bron = (voor ? '(?<![a-z0-9])[a-z-]*' : '(?<![a-z0-9])') + esc(kern) +
      (na ? '[a-z-]*' : '(?:s|en|n|je|jes|tje|tjes)?') + '(?![a-z0-9])';
    REGELS.push({ re: new RegExp(bron, 'g'), kern, ster: voor || na, ...doel });
  }
}
for (const [w, g] of GERECHT) voegToe(w, { gerecht: g });
for (const [w, naam, hoofd, f, a] of INGREDIENT) voegToe(w, { ing: { naam, hoofd, f: f || {}, a } });

/* Langste treffer wint; wat al gebruikt is, telt niet nog eens mee. Een exact woord gaat voor een begin of eind. */
function treffers(tekst) {
  const alle = [];
  for (const r of REGELS) for (const m of tekst.matchAll(r.re)) alle.push({ r, i: m.index, n: m[0].length, woord: m[0] });
  alle.sort((x, y) => y.n - x.n || x.r.ster - y.r.ster || y.r.kern.length - x.r.kern.length || !!y.r.gerecht - !!x.r.gerecht);
  const bezet = new Uint8Array(tekst.length), uit = [];
  for (const t of alle) {
    if (bezet.subarray(t.i, t.i + t.n).some(Boolean)) continue;
    bezet.fill(1, t.i, t.i + t.n);
    uit.push(t);
  }
  const rest = [...tekst].map((c, i) => (bezet[i] ? ' ' : c)).join('');
  return { lijst: uit.sort((x, y) => x.i - y.i), rest: rest.match(/[a-z]{3,}/g) || [] };
}

function afstand(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let vorig = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nu = [i];
    for (let j = 1; j <= b.length; j++) nu[j] = Math.min(vorig[j] + 1, nu[j - 1] + 1, vorig[j - 1] + (a[i - 1] !== b[j - 1]));
    vorig = nu;
  }
  return vorig[b.length];
}
const WOORDEN = [...new Set(REGELS.map(r => r.kern).filter(k => /^[a-z]{5,}$/.test(k)))];
function herstel(woord) {
  if (woord.length < 5) return null;
  const max = woord.length >= 8 ? 2 : 1;
  let beste = null, d = max + 1;
  for (const w of WOORDEN) {
    const x = w[0] === woord[0] ? afstand(woord, w, max) : max + 1;
    if (x < d) { d = x; beste = w; }
  }
  return beste;
}

const NIET = /\b(?:zonder|geen)\s+[a-z-]+(?:\s+(?:en|of)\s+[a-z-]+)?/g;

/* Hoe zwaar telt een regel uit een recept? 500 g is meer dan een snuf. */
function gewicht(regel) {
  const g = regel.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilo|gram|gr|g|ml|dl|liter|l)\b/);
  if (g) {
    const n = parseFloat(g[1].replace(',', '.')) * ({ kg: 1000, kilo: 1000, dl: 100, liter: 1000, l: 1000 }[g[2]] || 1);
    return { w: n >= 100 ? 1 : n >= 40 ? .7 : .4, massa: n };
  }
  if (/\b(snuf|snufje|mespunt|theelepels?|tl|scheutje|takjes?|blaadjes?|teen|tenen|teentjes?|garnering|naar smaak|optioneel)\b/.test(regel)) return { w: .35, massa: 5 };
  if (/\b(eetlepels?|el|handje|handvol)\b/.test(regel)) return { w: .55, massa: 20 };
  const n = regel.match(/^\W*(\d+)/);
  return { w: n && +n[1] >= 3 ? 1 : .8, massa: n ? +n[1] * 60 : 100 };
}

const basisGerecht = g => g && !g.zwak;
function lees(invoer, modus = 'gerecht') {
  const schoon = vlak(invoer || '').replace(/\r/g, '').trim();
  const leeg = { onbekend: true, hoofd: null, f: {}, zwaarte: 3, herkend: [], nietHerkend: [], affiniteit: [] };
  if (!schoon) return leeg;
  const vega = VEGA.test(schoon);
  let tekst = schoon.replace(NIET, m => ' '.repeat(m.length));

  // Elk stuk tekst met zijn gewicht
  let delen, nietHerkend = [];
  if (modus === 'recept') {
    const regels = tekst.split('\n').map(r => r.trim()).filter(Boolean);
    delen = regels.map((r, i) => {
      if (i === 0 && !/^\d/.test(r) && r.length < 90) return { r, w: 1, massa: 150, titel: true };
      const opsomming = /^[-•*\d½¼¾]/.test(r) && r.length < 90 || r.length < 45;
      return opsomming && !/^\d+[.)]\s+\D{25}/.test(r) ? { r, ...gewicht(r) } : { r, w: .5, massa: 0, uitleg: true };
    });
  } else {
    delen = [{ r: tekst.replace(/\n/g, ' '), w: 1, massa: 150, titel: true }];
  }

  const gerechten = [], ings = new Map();
  let gebruikt = delen.map(d => ({ ...d, ...treffers(d.r) }));
  if (modus !== 'recept') {
    const d = gebruikt[0];
    const onbekend = d.rest.filter(w => !STOP.has(w));
    let nieuw = d.r, fout = [];
    for (const w of onbekend) {
      const h = herstel(w);
      if (h) nieuw = nieuw.replace(w, h); else fout.push(w);
    }
    if (nieuw !== d.r) gebruikt = [{ ...d, r: nieuw, ...treffers(nieuw) }];
    nietHerkend = fout.filter(w => !VEGA.test(w));
  }
  for (const d of gebruikt) for (const t of d.lijst) {
    if (t.r.gerecht) {
      // In de uitleg van een recept is "voeg toe aan de soep" geen gerecht
      if (d.titel) gerechten.push({ g: t.r.gerecht, woord: t.woord });
    } else if (t.r.ing.naam) {
      const { ing } = t.r;
      if (d.uitleg && (ing.hoofd || ings.has(ing.naam))) continue;
      const was = ings.get(ing.naam) || { ing, w: 0, massa: 0, woorden: new Set() };
      was.w = Math.min(1.3, was.w ? Math.max(was.w, d.w) + .15 : d.w);
      was.massa += d.massa;
      if (d.titel) was.titel = true;
      was.woorden.add(t.woord);
      ings.set(ing.naam, was);
    }
  }
  // Recept zonder ingrediëntregels: neem de lopende tekst dan wel serieus
  if (modus === 'recept' && !gerechten.length && ![...ings.values()].some(x => x.ing.hoofd)) {
    const alles = lees(invoer.replace(/\n/g, ' '), 'gerecht');
    return { ...alles, nietHerkend: [] };
  }

  // Het meest zeggende gerecht: vast hoofdingrediënt boven algemeen, "pasta" en "soep" als laatste
  gerechten.sort((x, y) => (x.g.zwak ? 1 : 0) - (y.g.zwak ? 1 : 0) || (y.g.h ? 1 : 0) - (x.g.h ? 1 : 0) || y.woord.length - x.woord.length);
  const g = gerechten[0]?.g;

  // Hoofdingrediënt
  const RANG = { fruit: .05, chocolade: .1, groente: .15, ei: .25, hardekaas: .3, zachtekaas: .45, worst: .45, paddenstoel: .6, peul: .6 };
  const kandidaten = [...ings.values()].filter(x => x.ing.hoofd && !(vega && VLEES.has(x.ing.hoofd)))
    .map(x => ({ h: x.ing.hoofd, p: (x.massa + (x.titel ? 400 : 0)) * (RANG[x.ing.hoofd] || 1) }))
    .sort((x, y) => y.p - x.p);
  let hoofd = g?.h || kandidaten[0]?.h || g?.std || null;
  // "Biefstuk met garnalen": het gerecht wint. "Salade met een ei": het ei wint niet van niets.
  if (vega && VLEES.has(hoofd)) hoofd = kandidaten[0]?.h || 'groente';
  // Een recept met veel suiker en zonder vlees of vis is een baksel of toetje, ook als er eieren in zitten
  if (modus === 'recept' && !basisGerecht(g) && !kandidaten.some(x => VLEES.has(x.h))) {
    const suiker = delen.filter(d => /\b(suiker|basterdsuiker|poedersuiker|kristalsuiker|rietsuiker|honing)\b/.test(d.r) && !d.uitleg).reduce((n, d) => n + d.massa, 0);
    if (suiker >= 75) hoofd = ings.has('Chocolade') ? 'chocolade' : ings.has('Fruit') && !/\b(bloem|bakmeel)\b/.test(tekst) ? 'fruit' : 'dessert';
  }
  if (!hoofd && ings.size) hoofd = [...ings.values()].some(x => x.ing.f.zoet) && ings.size === 1 ? null : 'groente';
  if (!hoofd) return { ...leeg, nietHerkend };

  // Kenmerken
  const f = Object.fromEntries(Object.keys(KENMERK).map(k => [k, g?.f[k] || 0]));
  let stoof = 0, rauw = 0;
  const affiniteit = [...(g?.a || [])];
  for (const { ing, w } of ings.values()) {
    if (ing.a) affiniteit.push(...ing.a);
    for (const [k, v] of Object.entries(ing.f)) {
      if (k === 'stoof') stoof = 1; else if (k === 'rauw') rauw = 1;
      else f[k] = Math.min(3, Math.max(f[k], v * w) + .25 * Math.min(f[k], v * w));
    }
  }
  const basis = HOOFD[hoofd];
  const eigenGerecht = g && !g.zwak && (g.h === hoofd || !g.h && g.std === hoofd);
  let z = eigenGerecht ? g.z ?? basis.z : g ? ((g.z ?? basis.z) + basis.z) / 2 : basis.z;
  if (!eigenGerecht) z += .2 * f.romig + .15 * f.grill + .1 * f.specerij - .1 * f.fris;
  if (stoof && !(g && g.z >= 3.9)) z += .6;
  if (rauw) z -= .6;
  const herkend = [...new Set([...gerechten.filter(x => !x.g.zwak || gerechten.length === 1).map(x => x.woord),
    ...[...ings.values()].flatMap(x => [...x.woorden])])];
  return { onbekend: false, hoofd, f, zwaarte: Math.min(5, Math.max(1.2, z)), tannine: eigenGerecht || g?.h ? g.t : undefined,
    kleur: g?.k && (eigenGerecht || !basis.dessert) && !(g.std && VLEES.has(hoofd) && hoofd !== g.std && ['witvis', 'vettevis', 'schaal', 'schelp'].includes(hoofd)) ? g.k : {},
    herkend, nietHerkend, affiniteit };
}

/* ── Wijnprofielen: [zwaarte, zuren, tannine, zoet, geur], 0-5 ── */
const DRUIF = [
  [/riesling/, [2.3, 4.6, 0, 1.1, 4.2]], [/sauvignon blanc/, [2, 4.3, 0, .3, 3.7]], [/pinot (gris|bianco|blanc)|grauer|weisser/, [2.8, 3, 0, .5, 2.8]],
  [/pinot grigio/, [1.9, 3.3, 0, .3, 1.8]], [/chardonnay/, [3.2, 2.9, 0, .4, 2.2]], [/viognier/, [3.5, 2.3, 0, .5, 4.2]],
  [/gr[uü]ner|welschriesling/, [2.4, 4, 0, .3, 3.2]], [/chenin/, [2.8, 3.9, 0, .5, 3.1]], [/verdejo|albillo/, [2.3, 3.8, 0, .3, 3.2]],
  [/albari[nñ]o|alvarinho|loureir|treixadura|avesso|arinto|cai[nñ]o/, [2.2, 4.3, 0, .3, 3.5]], [/vermentino|rolle/, [2.4, 3.5, 0, .3, 3.1]],
  [/pecorino|fiano|greco|falanghina|verdicchio|grillo|carricante|verdeca|trebbiano di lugana|godello/, [2.7, 3.6, 0, .3, 2.9]],
  [/roussanne|marsanne|grenache (blanc|gris)|garnacha blanca|garnatxa blanca|bourboulenc|clairette/, [3.4, 2.6, 0, .3, 2.8]],
  [/s[eé]millon/, [3.1, 2.8, 0, .4, 2.4]], [/muscat|moscat|muskateller|torront|malvasia|gew/, [2.1, 2.9, 0, .8, 4.8]],
  [/colombard|gros manseng|petit courbu|arrufiac|cortese|ugni|verdelho/, [2, 4, 0, .4, 3.2]], [/silvaner|gutedel/, [2.2, 3.5, 0, .3, 2.2]],
  [/macabe|viura|xarel|parellada|fern[aã]o|ant[aã]o|tempranillo blanco/, [2.2, 3.4, 0, .4, 2.3]], [/glera|prosecco/, [1.8, 3.5, 0, 1.1, 2.8]],
  [/pinot n|pinot meunier/, [2.4, 3.7, 1.7, .3, 3]], [/gamay|grolleau/, [2.1, 3.7, 1.3, .3, 3]], [/cinsault|criolla/, [2.5, 3, 1.6, .4, 2.8]],
  [/cabernet franc/, [3.1, 3.5, 2.8, .3, 3]], [/cabernet/, [4.1, 3.1, 3.9, .4, 2.8]], [/merlot/, [3.4, 2.8, 2.5, .5, 2.4]],
  [/syrah|shiraz/, [4, 3, 3.1, .5, 3.6]], [/malbec/, [4.1, 2.9, 3.1, .5, 2.8]], [/carmen/, [3.7, 2.8, 2.9, .5, 3]], [/petit verdot|marselan|alicante/, [4.2, 3.2, 3.8, .4, 2.8]],
  [/garnacha|grenache|cannonau/, [3.5, 2.6, 2.1, .6, 3]], [/tempranillo|tinta roriz|aragonez|graciano|mazuelo/, [3.5, 3, 2.9, .4, 2.6]],
  [/primitivo/, [4.2, 2.6, 2.6, 1.2, 3]], [/negroamaro|nero di troia/, [3.9, 2.8, 2.9, .8, 2.8]], [/nero d/, [3.6, 3.1, 2.6, .6, 2.8]],
  [/sangiovese|morellino|canaiolo/, [3.3, 4, 3.2, .3, 2.6]], [/montepulciano/, [3.6, 3.2, 3, .4, 2.5]], [/barbera/, [3.1, 4.3, 1.8, .4, 2.7]],
  [/nebbiolo/, [3.8, 4.2, 4.5, .2, 3.4]], [/aglianico/, [4.2, 3.9, 4.3, .3, 2.8]], [/corvin|rondinella|molinara/, [3, 3.7, 2.1, .4, 2.6]], [/nerello/, [2.9, 3.9, 2.7, .3, 3]],
  [/monastrell|mourv/, [4.1, 2.8, 3.5, .5, 3]], [/carignan|bobal|caladoc/, [3.7, 3.3, 2.9, .4, 2.6]], [/pinotage|tinta barroca/, [3.9, 2.9, 3, .5, 3]],
  [/touriga|trincadeira|castel/, [3.8, 3.2, 3.1, .5, 3]], [/teroldego|dornfelder/, [3.3, 3.8, 2.4, .4, 2.8]],
];
const STREEK = [ // vervangt of verschuift het druifprofiel: [patroon, kleur, profiel of functie]
  [/chablis/, 'wit', [2.3, 4.3, 0, .1, 2]], [/amarone/, 'rood', [5, 3, 3.6, 1.3, 3]], [/ripasso/, 'rood', [4, 3.3, 2.7, .8, 2.8]],
  [/appassimento|passivento|doppio passo/, 'rood', [4.2, 2.7, 2.6, 1.4, 2.8]], [/barolo|barbaresco/, 'rood', [4, 4.2, 4.6, .1, 3.5]],
  [/valpolicella/, 'rood', [2.8, 3.8, 1.9, .3, 2.6]], [/chianti|nobile|brunello/, 'rood', [3.6, 4, 3.5, .2, 2.6]], [/rioja/, 'rood', [3.5, 3.2, 2.9, .2, 2.8]],
  [/m[eé]doc|saint-est|pauillac|margaux|haut-m/, 'rood', [4, 3.5, 4, .1, 2.8]], [/ch[aâ]teauneuf|gigondas|vacqueyras/, 'rood', [4.4, 2.8, 3.2, .4, 3.4]],
  [/vinho verde/, 'wit', [1.6, 4.5, 0, .6, 3]], [/sancerre|pouilly-fum/, 'wit', [2.2, 4.4, 0, .1, 3.6]], [/primitivo/, 'rood', [4.2, 2.6, 2.6, 1.2, 3]],
];
const STIJL = {
  strakwit: { naam: 'Strakke, frisse witte wijn', kort: 'strakke witte', wat: 'licht en strak, met frisse zuren' },
  aromawit: { naam: 'Geurige witte wijn', kort: 'geurige witte', wat: 'fris, met veel geur en rijp fruit' },
  volwit: { naam: 'Volle witte wijn', kort: 'volle witte', wat: 'rond en vol, met zachte zuren' },
  rose: { naam: 'Droge rosé', kort: 'droge rosé', wat: 'fris als wit, met iets meer sap' },
  lichtrood: { naam: 'Lichte rode wijn', kort: 'lichte rode', wat: 'sappig, met weinig tannine' },
  soepelrood: { naam: 'Soepele rode wijn', kort: 'soepele rode', wat: 'rond fruit en zachte tannine' },
  krachtigrood: { naam: 'Krachtige rode wijn', kort: 'krachtige rode', wat: 'vol, met stevige tannine' },
  bubbel: { naam: 'Bubbels', kort: 'bubbels', wat: 'fris, met belletjes die vet en zout opruimen' },
  zoet: { naam: 'Zoete wijn', kort: 'zoete wijn', wat: 'zoet, zodat het dessert de wijn niet wrang maakt' },
};
const BUBBEL = /cava\b|prosecco|champagne|cr[eé]mant|spumante|sparkling|\bbrut\b|frizzante|\bsekt\b/i;
const GEEN_WIJN = /spritz/i;

function verrijk(lijst) {
  return lijst.filter(w => !GEEN_WIJN.test(w.naam)).map(w => {
    const zoektekst = [w.naam, w.regio, w.land, w.druiven.join(' ')].join(' ').toLowerCase();
    const naam = `${w.naam} ${w.regio}`.toLowerCase();
    const basis = w.kleur.replace('port-', '').replace('rose', 'rose');
    const bubbel = !w.zoet && (w.bubbel || BUBBEL.test(naam));
    const soort = w.zoet ? 'zoet' : bubbel ? 'bubbel' : basis;
    let v;
    if (soort === 'zoet') {
      v = /port|banyuls/.test(naam) ? [4.8, 2.6, 2.8, 5, 3.5] : /sauternes|sainte-croix/.test(naam) ? [4, 3.3, 0, 5, 4]
        : /beaumes/.test(naam) ? [3.4, 2.8, 0, 4.6, 4.8] : [1.8, 3.2, 0, 3.8, 4.6];
    } else if (soort === 'bubbel') {
      v = /prosecco|glera/.test(zoektekst) ? [1.8, 3.6, 0, 1, 2.8] : /champagne/.test(naam) ? [2.7, 4.4, 0, .5, 3] : [2.2, 4, 0, .5, 2.4];
    } else {
      const bron = w.druiven.length ? w.druiven : [naam];
      const gevonden = bron.map(d => DRUIF.find(([re]) => re.test(d))?.[1]).filter(x => x && (basis !== 'wit' || x[2] === 0));
      v = gevonden.length ? gevonden[0].map((_, i) => gevonden.reduce((s, x) => s + x[i], 0) / gevonden.length)
        : basis === 'wit' ? [2.5, 3.4, 0, .4, 2.6] : [3.6, 3, 2.7, .5, 2.7];
      if (basis === 'rose') v = [1.9 + (v[0] - 3) * .2, 3.6, .3, .4, 2.7];
      const s = STREEK.find(([re, k]) => k === basis && re.test(naam));
      if (s) v = [...s[2]];
      if (/unwooded|unoaked|sans bois/.test(naam)) v[0] -= .4;
      else if (/reserv|riserva|barrel|oak|barrique|fermented|gran sel/.test(naam) && basis !== 'rose') { v[0] += .25; if (basis === 'rood') v[2] += .2; }
      if (/sp[aä]tlese|lieblich|feinherb|halbtrocken/.test(naam)) v[3] = 2.3;
    }
    v = v.map(x => Math.round(x * 100) / 100);
    const stijl = soort === 'wit' ? (v[0] >= 2.95 ? 'volwit' : v[4] >= 3.9 ? 'aromawit' : 'strakwit')
      : soort === 'rood' ? (v[0] < 3 ? 'lichtrood' : v[0] >= 3.75 || v[2] >= 3.4 ? 'krachtigrood' : 'soepelrood') : soort;
    return { ...w, soort, stijl, v, zoektekst };
  });
}

/* ── Passen ── */
const klem = (x, a, b) => Math.min(b, Math.max(a, x));
function doel(p) {
  const h = HOOFD[p.hoofd], f = { ...Object.fromEntries(Object.keys(KENMERK).map(k => [k, 0])), ...p.f };
  return {
    zwaarte: p.zwaarte,
    zuur: klem(2.9 + .45 * f.fris + .3 * f.tomaat + .25 * f.vet + .1 * f.hartig, 0, 4.5),
    tannine: klem((p.tannine ?? h.t) + .2 * f.grill - .7 * f.pittig - .3 * f.fris, 0, 4),
    zoet: h.zoet || klem(.3 + .35 * f.pittig + .4 * f.zoet, 0, 2),
    geur: klem(2.3 + .5 * f.specerij + .3 * f.kruid + .3 * f.pittig, 0, 4.5),
    kleur: { zoet: 0, ...h.k, ...p.kleur }, f, dessert: h.dessert,
  };
}
function pas(p, w, d = doel(p)) {
  const [zw, zu, ta, zo, ge] = w.v, { f } = d;
  let min = 9 * Math.abs(zw - d.zwaarte) + 7 * Math.max(0, d.zuur - zu) + 2 * Math.max(0, zu - d.zuur - .8);
  if (w.soort === 'rood') min += 8 * Math.max(0, ta - d.tannine) + 3 * Math.max(0, d.tannine - ta);
  min += (d.dessert ? 14 : 7) * Math.max(0, d.zoet - zo) + (HOOFD[p.hoofd].zoet ? 0 : 9) * Math.max(0, zo - d.zoet - .4);
  min += 3 * Math.max(0, d.geur - ge);
  let k = d.kleur[w.soort] ?? 0;
  if (w.soort === 'rood') k += .08 * f.tomaat + .05 * f.grill - .12 * f.pittig * (ta > 2 ? 1 : .4) - .05 * f.fris;
  if (w.soort === 'wit') k += .03 * f.romig;
  if (w.soort === 'bubbel') k += .05 * f.vet - .06 * f.tomaat;
  min += 55 * (1 - klem(k, 0, 1));
  const plus = Math.max(0, ...[...p.affiniteit, ...(HOOFD[p.hoofd].a || [])].map(([re, n]) => (new RegExp(re).test(w.zoektekst) ? n : 0)));
  return Math.max(0, 88 - min + 1.2 * plus);   // boven de 88 alleen met een klassieke combinatie
}

/* Volgorde: vooral hoe goed de wijn past, daarna de score van Hamersma en de ster. */
function kies(p, wijnen, { winkels, maxPrijs, kleur, aantal = 6 } = {}) {
  if (p.onbekend) return [];
  const d = doel(p);
  const lijst = wijnen.filter(w => (!winkels?.length || w.winkels.some(x => winkels.includes(x))) &&
      (!maxPrijs || w.prijs <= maxPrijs) && (!kleur || w.soort === kleur))
    .map(w => { const passing = pas(p, w, d); return { wijn: w, passing, punten: passing + (w.score - 8) * 6 + (w.ster ? 1.5 : 0) }; })
    .sort((a, b) => b.punten - a.punten || a.wijn.prijs - b.wijn.prijs);
  // Variatie: herhaling van naam, druif of producent zakt; een fles die niet past, komt er niet door omhoog
  const uit = [], over = lijst.slice(0, 80);
  while (uit.length < aantal && over.length) {
    let beste = 0, top = -Infinity;
    over.forEach((x, i) => {
      let n = x.punten;
      for (const u of uit) {
        if (u.wijn.naam === x.wijn.naam) n -= 200;
        if (u.wijn.druiven[0] && u.wijn.druiven[0] === x.wijn.druiven[0]) n -= 4;
        if (u.wijn.naam.split(' ')[0] === x.wijn.naam.split(' ')[0]) n -= 5;
        if (u.wijn.stijl === x.wijn.stijl) n -= 1;
      }
      if (n > top) { top = n; beste = i; }
    });
    if (top < -50) break;
    uit.push(over.splice(beste, 1)[0]);
  }
  return uit;
}

/* Beste stijlen, los van wat er toevallig in de winkel staat */
function stijlen(p, wijnen) {
  const d = doel(p), per = {};
  for (const w of wijnen) (per[w.stijl] ||= []).push(pas(p, w, d));
  return Object.entries(per).map(([id, x]) => {
    x.sort((a, b) => b - a);
    const n = Math.min(5, x.length);
    return { id, ...STIJL[id], passing: x.slice(0, n).reduce((a, b) => a + b, 0) / n };
  }).sort((a, b) => b.passing - a.passing);
}

/* Waarom deze richting, in gewone taal. Belangrijkste reden eerst. */
function redenen(p, stijl) {
  const { f } = doel(p), h = p.hoofd, uit = [], rood = /rood/.test(stijl), wit = /wit|bubbel|rose/.test(stijl);
  if (HOOFD[h].dessert) uit.push('De wijn moet minstens zo zoet zijn als het dessert. Een droge wijn smaakt er zuur en dun bij.');
  if (h === 'chocolade') uit.push('Chocolade is bitter en vol. Versterkte zoete wijn heeft genoeg kracht om daar tegenop te kunnen.');
  if (h === 'blauwekaas') uit.push('Zoet naast zout: dat haalt de scherpte van blauwe kaas.');
  if (f.pittig >= 1) uit.push('Pittig eten laat alcohol en tannine branden. Fris en fruitig blust beter dan zwaar rood.');
  if (rood && ['rund', 'lam', 'wild'].includes(h)) uit.push('Eiwit en vet in rood vlees maken de tannine in rode wijn zachter.');
  if (['witvis', 'schaal', 'schelp', 'vettevis'].includes(h)) uit.push('Tannine en vis samen smaken al snel naar metaal. Daarom wit, rosé of bubbels.');
  if (f.vet >= 1.3) uit.push(wit ? 'Frisse zuren en belletjes maken je mond weer schoon na iets vets.' : 'Bij vet eten heb je een wijn met genoeg frisheid nodig.');
  if (f.fris >= 1.2) uit.push('Er zit zuur in het gerecht. De wijn moet minstens zo fris zijn, anders smaakt hij vlak.');
  if (f.tomaat >= 1.2) uit.push('Tomaat is zuur en zoet tegelijk. Daar past een wijn met duidelijke zuren bij.');
  if (f.romig >= 1.2) uit.push(/vol/.test(stijl) ? 'Room en boter vragen om een wijn die zelf ook rond en vol is.' : 'De frisheid van de wijn houdt room en boter licht.');
  if (f.specerij >= 1.5) uit.push('Specerijen kunnen een geurige wijn aan. Een neutrale wijn verdwijnt ernaast.');
  if (f.grill >= 1.2) uit.push(rood ? 'Rook en grill passen bij rijp, kruidig rood fruit.' : 'Grill en rook vragen om een wijn met wat meer body.');
  if (f.zoet >= 1.2 && !HOOFD[h].dessert) uit.push('Er zit zoet in het gerecht. Rijp fruit in de wijn voorkomt dat hij wrang wordt.');
  if (h === 'geitenkaas') uit.push('Geitenkaas is fris en ziltig. Sauvignon blanc heeft precies die zuren.');
  if (h === 'paddenstoel') uit.push('Paddenstoelen smaken aards. Dat past bij pinot noir en bij rijpe chardonnay.');
  if (f.hartig >= 1.7) uit.push('Zout en hartig maken tannine strenger, dus liever sappig dan stroef.');
  if (p.zwaarte >= 3.9 && !HOOFD[h].dessert) uit.push('Het is een stevig gerecht. Een lichte wijn valt ernaast weg.');
  if (p.zwaarte <= 2.2 && !HOOFD[h].dessert) uit.push('Het is een licht gerecht. Een zware wijn drukt het weg.');
  if (!uit.length) uit.push('Het gerecht is mild. Zwaarte is hier het belangrijkst: niet te licht en niet te zwaar.');
  return uit.slice(0, 3);
}

const api = { HOOFD, KENMERK, STIJL, lees, verrijk, kies, stijlen, redenen, doel, pas };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Advies = api;
})(typeof window !== 'undefined' ? window : globalThis);

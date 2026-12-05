# DESIGN.md – ATOKIAI (demo, 5 poilsio nameliai prie ežero)

> Single source of truth. Būsena: **laukia galutinio patvirtinimo** (kodas nepradėtas). Analizė: ANALIZE.md.

## Business
- Offer: [DEMO] 5 individualūs nameliai prie ežero Rytų Lietuvoje; pirtis, kubilas, valtis. LT + EN.
- Goal: rezervacijos užklausos (ne momentinis užsakymas). CTA: „Rodyti laisvus namelius“ → „Siųsti užklausą“ → formoje „Pateikti rezervacijos užklausą“.
- Audience: poros, šeimos, kompanijos iš Vilniaus ir Kauno; užsienio svečiai. Telefonas, vakaras, lygina 3–4 vietas.
- Pirkėjai: 3–10 namelių kompleksai, norintys daugiau tiesioginių užklausų ir aiškesnės kainos nei konkurentai.
- Content status: **demo site** (qa mode: demo; faktai, kainos, užimtumas, nuotraukos – [DEMO]). Pavadinimas nerastas rinkoje; artimas „Atokampis“ → realiam klientui tikrinti VPB ir domreg.

## Inspiration (principai; detaliai ANALIZE.md)
| Šaltinis | Perimame |
|---|---|
| Airbnb | Datos – filtras, ne kliūtis; suma už viešnagę; lipni apatinė juosta su suma ir nuraminimu po mygtuku |
| Aesop | Redakcinis ritmas, tipografija kaip balsas; judesys tik šviesa/permatomumas |
| Unyoked | Vienas pažadas + vienas veiksmas; privatumo ir pastangų faktai; patogumai „visuose“ vs „tik šiame“ |
| Woodnest / Treehotel / Havu | „Gera žinoti“; pastovus namelio šablonas; kainos pagal dienas + paslaugos su kainomis |

## Business functionality (po komercinio audito)
| Feature | Behaviour | Data / realiam klientui | Test tag |
|---|---|---|---|
| Namelio puslapis ×5 | Straipsnis → specifikacija (m², lovos, iki vandens, iki kaimyno, terasos kryptis) → 4 kainos → „tik šiame namelyje“ → „Gera žinoti“ → CTA | cabins.json | @cabin |
| Kainos skaičiuoklė | Kiekviena naktis atskirai + paslaugos + valymas; išskaidytos eilutės; lt-LT / en EUR; namelio puslapyje ir formoje | prices.json; savininkas keičia JSON | @price |
| Teritorijos planas (signature) | SVG planas, nameliai – mygtukai; be datų rodo visus su „nuo“ kaina; pasirinkus datas ir svečius: laisvas / užimtas / per mažas; paspaudus – kortelė (apatinis lapas mobile) su suma ir CTA; aria-live rezultatas | availability.json [DEMO] → realiai iCal sinchronizacija (žr. Adaptacija) | @map |
| Datų ir svečių pasirinkimas | Datos, suaugę, vaikai, gyvūnas; min. naktų taisyklė; perduodama URL parametrais tarp puslapių ir kalbų | – | @search |
| Rezervacijos užklausa (+ dovanų kuponas) | Iš anksto užpildyta; tipas: rezervacija / dovanų kuponas; vardas, tel./el. paštas, sutikimas; demo – nesiunčiama, aiškus pranešimas | demo: nesiunčiama → realiai Formspree / el. paštas | @booking-form |
| Namelių katalogas | /nameliai/: penkios individualios asimetrinės kompozicijos (ne kortelės); pradžioje – trumpas turinio sąrašas | cabins.json | @catalogue |
| Užimtumo kalendorius | Namelio kainos bloke: mėnuo, užimtos naktys perbrauktos ir neaktyvios, 2 paspaudimai = atvykimas/išvykimas, neleidžia per užimtą naktį | availability (bendri duomenys) | @calendar |
| Sąlygos ir DUK | Atvykimas/išvykimas, atšaukimas, gyvūnai, užstatas, tylos valandos; santrauka prie formos | conditions.json | @conditions |
| LT / EN | /en/ veidrodis iš tų pačių šablonų, hreflang, perjungiklis išlaiko URL parametrus | i18n JSON | @i18n |
| Kaip atvykti | Atstumai, maršrutas, žemėlapis įkeliamas paspaudus | – | @directions |
| Navigation, a11y | Meniu, mobilus meniu, skip link | – | @navigation @a11y |
Atsisakyta: Saulės kelias, paros laiko tonas plane, rūko animacija, artimiausi laisvi savaitgaliai, plano/sąrašo perjungiklis, palyginimo lentelė, sessionStorage (žr. Decisions log).

## Adaptacija realiam verslui
- **Statinė svetainė (be serverio):** turinys, kainos, sąlygos – JSON (redaguojame mes arba Decap CMS); skaičiuoklė; planas; LT/EN; formos per Formspree / Netlify Forms; žemėlapis paspaudus.
- **Užimtumas be serverio vykdymo metu:** Booking/Airbnb/kanalų valdiklio iCal → suplanuota užduotis (GitHub Actions / Netlify scheduled, kas 30–60 min.) → availability.json → perstatymas. Duomenys gali vėluoti iki valandos, todėl lieka „užklausa“, ne užsakymas.
- **Reikia išorinės sistemos:** momentinis užsakymas, mokėjimas, dvigubų rezervacijų apsauga → kliento rezervacijų sistema / kanalų valdiklis; mygtukas „Siųsti užklausą“ keičiamas nuoroda į jos užsakymo puslapį su datomis.

## Acceptance criteria
- [ ] `npm run gate:final` exits 0; visos funkcijų lentelės žymos qa.config.json.
- [ ] 360–1920 px be horizontalaus slinkimo; tap ≥44 px; axe 0; paieška + CTA matomi 390×844 (@cta).
- [ ] Planas valdomas klaviatūra; būsena tekstu, ne tik spalva; sąrašas po planu turi tą pačią informaciją.
- [ ] Reduced-motion kiekvienai animacijai; CLS ≈ 0; tik LCP foto fetchpriority="high".
- [ ] Demo pranešimas matomas; jokių išgalvotų atsiliepimų ar įvertinimų.

## Brand
- 3 adjectives: atokus, tikslus, šviesus.
- Tone: „jūs“, ramus, faktai. Taip: „Iki artimiausio namelio – 120 m. Terasa į vakarus.“ Ne: „unikali patirtis“, „rojaus kampelis“, „pabėgimas nuo kasdienybės“.

## Concept
- **Mintis:** architektūros ir kelionių žurnalo numeris apie vieną vietą – teritorijos planas yra numerio turinys, kiekvienas namelis – atskiras straipsnis.
- **Signature:** gyvas architektūrinis planas iš viršaus; laisvi nameliai „užsidega“ kaip langai sutemus. Klausimas: „Kuris namelis laisvas mūsų datomis, kur stovi ir kiek kainuos iš viso?“
- **Registry skirtumai:** šviesus hero, tekstas virš foto (ne ant jos); Spectral + Instrument Sans (nauja pora); vėsi rūko/ežero paletė; struktūra „turinys → straipsniai“; jokių numeruotų etikečių. Persidengimas: plati foto juosta (kaip VETORA), bet be linijos ir sans H1.
- **Hero:** žurnalo viršelis – didelė Spectral antraštė (8 kol.) + trumpas tekstas ir vienas santūrus mygtukas „Pasirinkti datas“ (4 kol.) → panoraminė nuotrauka per visą plotį (desktop 21:9, mobile 4:5, ≤62svh). Paieškos forma – plano sekcijoje, šalia rezultato.
- **Struktūra:** 12 kolonų žurnalo tinklelis; namelių sąrašas – skirtingo mastelio atvartai, ne kortelių tinklelis.

## Tokens (kontrastas patikrintas)
| Token | Value | Note |
|---|---|---|
| --color-bg (Šviesa) | #F5F4F0 | fonas |
| --color-surface (Rūkas) | #E5E8E6 | blokai, plano žemė |
| --color-text (Ežeras) | #263E49 | 10.2:1; CTA fonas su bg tekstu |
| --color-muted | #5E6B63 | 5.1:1 – parašai |
| --color-moss (Samanos) | #9BAA9F | tik plotai; Ežeras ant jo 4.6:1 |
| --color-wood / --color-wood-ink | #A18A70 / #7A6249 | dekoras 3.0:1 / tekstas 5.2:1 |
| --color-lamp | #F0C776 | laisvas namelis plane; Ežeras ant jo 7.0:1 |
| --font-display / --font-body | Spectral 300/400 (tik ≥32 px) / Instrument Sans 400/500/600 | latin-ext; tikrinti ąčęėįšųūž |
| --step-0…6, --space-1…8 | clamp(), santykis 1.2 → 1.333 | |
| --radius | 4px | jokių vienodų apvalių kortelių su šešėliu |

## Art direction
- **Foto vientisumas:** vienas namelis = viena fotografo serija (fasadas, langai, interjeras, aplinka); šaltinių nemaišome. Paieška ribota 45 min.; rezultatas – kontaktinis lapas jūsų patvirtinimui; photos.json (šaltinis, autorius, licencija, focal point).
- **Jei serijų neužtenka:** šioje aplinkoje vaizdų generavimo įrankio nėra. Paruošiu nuoseklius kiekvieno namelio užklausų rinkinius (tas pats namelis, kampai, šviesa) išoriniam generatoriui; tokios nuotraukos žymimos [DEMO, vizualizacija]. Kita išeitis – mažiau kadrų ir daugiau brėžinių.
- **Brėžiniai:** grindų planas ir fasado eskizas pagal serijos nuotraukas, aiškiai iliustraciniai („Iliustracija, ne mastelis“). Stogo forma ir spalva plane atitinka eksterjerą.
- Hero: ežero horizontas ryte, horizontas apatiniame trečdalyje. Parašai po nuotraukomis; alt LT ir EN. Be veidų, be HDR, be „poros su vynu“.

## Planas 360–390 px
- Piešiamas vertikaliai (ežeras viršuje, kelias apačioje), ≤60svh, be priartinimo ir tempimo.
- Nameliai – DOM mygtukai su matomais vardais, ≥44 px; būsena tekstu („Laisvas, 2 naktys – 218 €“).
- Paspaudus – apatinis lapas (~45 %): foto, suma, CTA, ‹ › kitam nameliui; uždaroma mygtuku, Esc.
- Lipni apatinė juosta: datos, svečiai, „Keisti“. Po planu – namelių sąrašas (atvartai) su ta pačia informacija.

## Motion plan (atsakas į veiksmą + 4 parašo momentai)
| Animation | Purpose | Trigger | Tool | Reduced-motion |
|---|---|---|---|---|
| A. Planas nusibraižo, nameliai „užsidega“ (krantas → takai → medžiai → nameliai → šviesa), ~3 s | signature | planas pirmą kartą matomas (IO 30 %) | CSS stroke-dashoffset + transitions, .pre/.run klasės | iškart galutinis vaizdas |
| Žymos plane – paspaudžiamos nuo 0,35 s, animacija netrukdo | state | – | CSS | iškart |
| B. Ryto rūkas pasitraukia, H1 žodžiai iškyla (tik pagrindinis, kartą per sesiją); nuotraukos priartinimas tik ≥1024 px | atmosphere | pirmas apsilankymas | iš anksto build metu sugeneruotos rūko tekstūros (webp, kraštai įrašyti) + CSS transform/opacity | nerodoma |
| C. Katalogo nuotrauka tampa straipsnio viršeliu, pavadinimas keliauja kartu (pirmyn ir atgal) | continuity | navigacija katalogas/pagrindinis ↔ namelis | cross-document View Transitions + pageswap/pagereveal (src/assets/vt.js) | įprastas perkrovimas; nepalaikančios naršyklės – įprastas perkrovimas |
| D. „Langinės atsiveria“ – 4 didelės nuotraukos (Krantas, Toluma kataloge, interjeras straipsnyje, valtis) | rhythm | slinkimas (scroll-driven view()) | CSS animation-timeline, @supports | statiška |
| Namelio kortelė / apatinis lapas | orientation | paspaudimas plane | CSS transform | tik opacity |
| Telefono rezervacijos juosta: pasitraukia, kai matomas kainos blokas; nauja suma trumpai išryškėja | feedback | slinkimas / datos | CSS transform .32s (drawer), opacity | be perėjimo |
| Kalendoriaus naktų peržiūra po žymekliu (tik pelė) | feedback | užvedimas po atvykimo dienos | CSS fonas | tas pats (ne judesys) |
| Mygtuko paspaudimas 1px | feedback | :active | CSS transform | nėra |
| Suma perskaičiuojama | feedback | datos/paslaugos | CSS/WAAPI ≤250 ms | iškart |
Jokio scroll hijacking, netikrų krovimo ekranų, dekoratyvių ciklų. Animuojama tik transform/opacity/clip-path/stroke-dashoffset.

## Pages (LT + /en/, generuojama iš šablonų + JSON = 20 puslapių)
1. **Pradžia (trumpa):** hero → planas su paieška ir kortele → namelių turinys (5 eilutės) → poilsio anonsas → „Gera žinoti“.
2. **Nameliai** (/nameliai/, /en/cabins/): individualios kompozicijos – Rūkas (daug oro, vertikali foto), Šilas (vertikali + detalė), Krantas (per visą plotį), Liepa (dvi foto, tekstas po jomis), Toluma (didžiausia foto).
3. **Poilsis** (/poilsis, /en/stay): pirtis, kubilas, valtis – kiekviena sava kompozicija; metų laikai; vieta.
4. **Namelis ×5** – architektūrinis straipsnis: viršelis → įžanga → 6 faktai → foto pora (terasa + langas) → tik šiame namelyje → interjeras → brėžiniai → foto pora su poslinkiu → gera žinoti; šone kaina + kalendorius.
5. **Prieš atvykstant:** kelias, sąlygos, DUK.
6. **Užklausa:** santrauka su suma, forma (rezervacija / dovanų kuponas), „kas bus toliau“.
Kainos – prie namelių; patogumai „visuose nameliuose“ – vieną kartą pradžioje ir sąlygose.

## Nameliai [DEMO]
| Namelis | Talpa | Bazė €/n. | Paskirtis |
|---|---|---|---|
| Rūkas | 2 | 89 | porai; nendrynas, didžiausias privatumas |
| Šilas | 2 | 109 | porai su šunimi; pušynas, terasa į vakarus |
| Krantas | 4 | 139 | šeimai; prie vandens, lieptas, valtis |
| Liepa | 4 | 149 | šeimai su gyvūnu; 2 miegamieji, pieva |
| Toluma | 6 | 189 | kompanijai; atokiausias, sava pirtis |
Kainodara [DEMO]: kiekviena naktis = bazė + 20 € (penkt./šešt. naktis) + 20 € (vasaros naktis 06-01–08-31), antkainiai sumuojasi (pvz. Rūkas 89 / 109 / 109 / 129). Pirtis 60 €/3 val., kubilas 70 €/viešnagė, gyvūnas 15 €/n. (tik Šilas, Liepa), valymas 30 €. Minimumas: 2 naktys, jei viešnagė apima penkt. ar šešt. naktį; kitaip 1.

## Build
- Statinis HTML/CSS/JS, be karkaso; Node generatorius (scripts/build.mjs): šablonai + JSON → LT ir /en/ puslapiai; qa.config.json preview.build.
- Bendri komponentai: paieškos juosta, kainos blokas, kortelė/lapas, forma, specifikacijų lentelė.
- Struktūra: src/data.mjs (nameliai, kainos, užimtumas), src/i18n.mjs (LT/EN tekstai), src/assets (CSS, JS), scripts/build.mjs → dist/. `npm run dev` = build + serve :5173.
- Nuotraukų keitimas: įkelti 35 failus į img/src/ tais pačiais pavadinimais (perrašo placeholderius) → `npm run img -- --force` → `npm run build`. Plotis/aukštis imami iš img/images.json automatiškai.

## Decisions log
- 2026-12-06 – Pakartotinis galutinis šlifavimas: vasaros sezonas rašomas žodžiais („birželio–rugpjūčio“) vietoj „06-01–08-31“. Kita (juosta, perėjimai, slinkimo pozicija, mikrosąveikos, 360–1440 px) jau atlikta ankstesniame etape – nekeista.
- 2026-12-06 – Funkcinis auditas: artimiausios laisvos datos (tos pačios trukmės, ±3 sav., tos pačios taisyklės, tik iš užimtumo duomenų) – pagrindiniame plane, namelio kainos bloke ir užklausoje; kainų sąraše „/ naktį“; sėkmės pranešimas aiškiai sako „tai dar ne rezervacija“; kainos blokas ≥360 px (kalendoriaus langeliai 44 px ir 1024 px ekrane). Palyginimo funkcija nepridėta – katalogas ir sąrašas jau rodo talpą ir kainą, atskiras įrankis apkrautų svetainę.
- 2026-12-05 – Galutinis UX šlifavimas: namelių puslapio telefono juosta (be datų – „Pasirinkti datas“ į kainos bloką; su datomis – datos, naktys, suma ir „Siųsti užklausą“; slepiama, kai matomas kainos blokas), datos rodomos „liepos 2–5“ (Intl formatRange), kalendoriaus naktų peržiūra pele, „Kur stovi“ planas telefone platesnis (įskaitomi užrašai), pagrindinio teaser nuotrauka nuo 600 px šalia sąrašo (4:3 telefone), pirties parašas atitinka kadrą. Atsisakyta: užklausos suvestinės perkėlimo po forma telefone (dažniausiai ateinama su datomis – patvirtinimas viršuje naudingesnis), papildomų animacijų.
- 2026-12-05 – Nuotraukos be Australijos kraštovaizdžio: Rūkas – Luchik fotosesija (Baltarusija, pušynas), Krantas – Valeriya (Estija, juodas namelis su stikliniu frontonu), Toluma – Marina Zasorina (Maskvos sr., rąstinis namas rūke), kubilas – Valeriya. Visos Pexels licencija. Aprašymai ir planas pritaikyti (Kranto lauko vonia ir Tolumos hamakas/laužavietė išimti), kainos, talpa, atstumai nepakeisti. Hero nepakeistas (rizika – stačios kalvos). WebKit: pataisyta kupono pateikimo klaida (mygtuko tekstas nebeperrašomas, jei nesikeičia).
- 2026-12-05 – Galutinis šlifavimas: kalendoriaus langeliai ≥44 px ir 360 px ekrane (kainos bloko vidinė paraštė telefone 16 px), varnelių etiketė dengia visą 44 px eilutę; LCP ≤2,4 s visuose puslapiuose (vietinis serveris suspaudžia kaip GitHub Pages, preload – pagrindiniai šriftų failai, pirties kadras saugomas 3:2, kitos katalogo nuotraukos fetchpriority=low). Keistinos nuotraukos (ne Rytų Lietuvos gamta): Rūkas 01, 06; Krantas 01, 02, 05, 06; Toluma 01, 02; bendri-kubilas; rizika – hero (stačios kalvos).
- 2026-12-05 – Judesys A–D (E atmesta): įgyvendinta ir patikrinta kadrais (360/390/1440), sumažinto judesio testais ir Lighthouse. Našumas: rūko kaukės įrašytos į tekstūrą (be CSS mask-image), transform-box tik animacijos metu, nuotraukos mastelis tik kompiuteryje – mobilaus TBT mediana grįžo į ankstesnės versijos lygį (~420 ms; matavimai šiame kompiuteryje svyruoja ±400 ms).
- 2026-12-01 – Niša, pavadinimas ATOKIAI, principai iš Airbnb/Aesop/Unyoked + konkurentų (ANALIZE.md).
- 2026-12-01 – Naršymas be datų; kainos prie namelių; vienas hero variantas (šviesus, tekstas virš foto).
- 2026-12-01 – Kainodara: +20 € savaitgalio ir +20 € vasaros naktis, sumuojasi; min. 2 n. tik su penkt./šešt. naktimi.
- 2026-12-01 – Audito išvados: atsisakyta Saulės kelio (dekoras, terasos kryptis rodoma faktu), kalendoriaus ir artimiausių savaitgalių (5 nameliams maža nauda; „Neradote datų? Parašykite“), plano/sąrašo perjungiklio (sąrašas visada po planu), dinaminio palyginimo (statinė lentelė), atskiro pirties puslapio (sekcija pradžioje), dovanų kupono puslapio (formos tipas).
- 2026-12-01 – Be atskirų eskizų etapo: dizainas iškart kode, peržiūra per gate ekrano kopijas; qa-reviewer – tik kartą prieš paleidimą.
- 2026-12-01 – Infrastruktūra iš website-starter (be .git, node_modules).
- 2026-12-01 – Kūrimas: datų pasirinkimas – naršyklės datos laukai (ne atskiras kalendorius, pagal auditą); užimtumas tikrinamas plane, kortelėje, namelio kainos bloke ir formoje. Šriftai savo serveryje (@fontsource), be Google Fonts.
- 2026-12-01 – Vizualinė peržiūra: hero kaip žurnalo viršelis (paieška perkelta prie plano); planas perpieštas kaip architektūrinė iliustracija (medžių lajos su šešėliais, kalvos horizontalės, krantas su gyliais, namelių formos pagal FOTO-UZDUOTIS.md); trumpesnė pradžia; naujas katalogas ir poilsio puslapis; palyginimo lentelė pašalinta; namelio puslapis – straipsnis; grąžintas paprastas užimtumo kalendorius (vartotojo sprendimas).
- 2026-12-02 – Gautos ChatGPT nuotraukos (koliažas): aprašymai, faktai ir planas pritaikyti prie jų – Krantas ir Liepa vienšlaičiai, Liepa prie seno medžio, Toluma pievoje su laužaviete (be savos pirties), bendra pirtis – statinės formos su kubilu. Susiejimas: src/data.mjs photoMap, importas: `node scripts/photos.mjs nuotraukos`.
- 2026-12-05 – Užbaigimas: animacijos peržiūrėtos su animate (plano šviesa 250 ms, lapas – stalčiaus kreivė, kompiuteryje tik išryškėjimas); min. teksto dydis 14 px, kalendoriaus langeliai 44 px, telefone plano žymose tik pavadinimas ir būsena; Tolumos hamako nuotrauka pašalinta (palmė); Šilui ir Liepai pridėta po aplinkos kadrą iš beržyno; hreflang absoliutūs; FOTO-UZDUOTIS.md pašalinta; įrašas dizaino registre.
- 2026-12-05 – Demo turi noindex (išgalvotas verslas neturi patekti į Google), todėl Lighthouse SEO riba demo režimui – 50. Realiam klientui noindex šalinamas, riba vėl 90.
- 2026-12-05 – Nuotraukos: ChatGPT pateikė tik mažus koliažo fragmentus (~250 px), todėl naudojamos Pexels nuotraukos (Pexels licencija, nemokamai, komerciškai). Kiekvienas namelis – viena fotosesija (src/data.mjs photoMap su Pexels ID), trūkstami kadrai nerodomi (img/real.json). Aprašymai ir planas pritaikyti prie šių nuotraukų.
- 2026-12-01 – Nuotraukas generuoja vartotojas per ChatGPT pagal FOTO-UZDUOTIS.md (35 failai į img/src/), žymima [DEMO, vizualizacija]; licencijuotų serijų paieška – tik atsarginis variantas. Namelių architektūra plane ir brėžiniuose – pagal FOTO-UZDUOTIS.md aprašus.

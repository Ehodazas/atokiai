# Užduotis ChatGPT: ATOKIAI demo nuotraukos

> Įklijuokite visą šį failą į ChatGPT. Užklausos vaizdams – anglų kalba (generatoriai jas supranta tiksliau).

## Kontekstas ChatGPT
Kuriame demonstracinę svetainę išgalvotam poilsio namelių kompleksui ATOKIAI: 5 individualūs nameliai prie ežero Rytų Lietuvoje. Svetainės stilius – architektūros ir kelionių žurnalas. Reikia **nuoseklių nuotraukų serijų**: kiekvienoje serijoje turi būti matomas **tas pats namelis** (tas pats fasadas, stogas, langai, interjeras), o visos 5 serijos turi atrodyti kaip vieno fotografo darbas vienoje vietoje.

## Darbo eiga
1. **Kiekvienam nameliui – atskiras pokalbis.**
2. Pirmiausia sugeneruok kadrą 01 (eksterjeras). Jei namelis neatitinka aprašo – taisyk, kol atitiks. Tik tada tęsk.
3. Kiekvieną kitą kadrą generuok remdamasis kadru 01 (ir jau sugeneruotais interjero kadrais): pradėk užklausą žodžiais `Same cabin as in the reference image — identical facade, roof, windows and materials.`
4. Kiekvienai užklausai pridėk **bendrą stiliaus bloką** (žemiau).
5. Jei kadre namelis pasikeitė (kitas stogas, kiti langai, kita medžiaga) – generuok iš naujo, netaisyk mažomis detalėmis.

## Bendras stiliaus blokas (pridėti prie kiekvienos užklausos)
```
Photorealistic architectural travel photography, Eastern Lithuania lake landscape: pine and birch forest, reeds, calm dark lake water. Late August early morning, soft diffused light, light mist, no harsh sun, no sunset glow. Natural muted colours: fog grey, moss green, deep blue-grey lake, warm natural wood. Shot on a 35mm lens at eye level, straight verticals, editorial magazine composition, generous negative space. No people, no faces, no animals, no text, no logos, no signs, no HDR, no oversaturation, no drone shot, no fairy lights, no wine glasses, no decorative cushions clutter.
```

## Nameliai (aprašą kartoti kiekviename namelio kadre)

**Rūkas** – porai, 2 asm.
```
A small single-storey cabin, about 4 x 7 m, simple steep gable roof with black standing-seam metal, vertical black-stained spruce boards, one large square picture window on the gable end facing the lake, small low wooden deck. Stands alone among tall reeds right at the lake shore. Interior: pale birch plywood walls and ceiling, light oak floor, built-in bed under the picture window, small wood stove.
```

**Šilas** – porai su šunimi, 2 asm.
```
A small single-storey cabin, about 5 x 7 m, mono-pitch (shed) roof sloping toward the forest, weathered silver-grey larch cladding in horizontal boards, a long horizontal window strip and a covered west-facing terrace with a simple wooden bench. Stands in a dry pine forest on sandy ground with heather and moss, lake visible between pine trunks. Interior: whitewashed pine boards, dark grey linen, black steel wood stove, wide window seat.
```

**Krantas** – šeimai, 4 asm.
```
A long single-storey cabin, about 5 x 12 m, low-pitched gable roof with dark grey roof, natural larch cladding in vertical boards with a honey tone, large sliding glass doors to a wide deck on the waterline, a private wooden jetty with a small wooden rowing boat. Interior: open living space with natural larch walls, long dining table, two small bedrooms with bunk bed and double bed.
```

**Liepa** – šeimai su gyvūnu, 4 asm.
```
Two connected small gable volumes of equal size forming one cabin, pale grey painted vertical boards, white window frames, red-brown clay tile roof, stands on a mown meadow next to a large old linden tree, lake visible at the bottom of the gentle slope. Interior: painted pale grey boards, old pine floor, two bedrooms, simple country kitchen with open shelves.
```

**Toluma** – kompanijai, 6 asm.
```
The largest cabin, a long barn-like volume about 6 x 15 m, steep gable roof in dark corrugated metal, vertical black-stained boards, large gable window overlooking the lake from a gentle hill at the forest edge, with its own small separate log sauna building 10 m away. Interior: double-height living room with exposed timber roof structure, long table for 6–8, three bedrooms.
```

## Kadrų sąrašas kiekvienam nameliui
| Nr. | Kadras | Proporcija | Pastaba |
|---|---|---|---|
| 01 | Eksterjeras ¾ kampu iš ~15 m, matosi aplinka | 3:2 | Pagrindinis kadras – visi kiti remiasi juo |
| 02 | Vaizdas nuo terasos / lango į ežerą ar mišką | 3:2 | Matosi terasos kraštas arba rėmas |
| 03 | Interjeras nuo durų, visa erdvė | 3:2 | Tos pačios medžiagos kaip apraše |
| 04 | Miegamasis | 4:5 | Patalynė paprasta, lyginta, natūralūs audiniai |
| 05 | Medžiagos detalė (lentos, rankena, krosnelė) | 4:5 | Iš arti, minkšta šviesa |
| 06 | Vaizdas pro langą iš vidaus | 4:5 | Lango rėmas kaip kadro rėmas |

## Bendri kadrai (vienas pokalbis)
| Failas | Kadras | Proporcija |
|---|---|---|
| hero-ezeras-plati | Ežero horizontas ryte, rūkas virš vandens, horizontas apatiniame trečdalyje, viršuje daug dangaus | 21:9 |
| hero-ezeras-siaura | Tas pats vaizdas, siauras kadras | 4:5 |
| bendri-pirtis | Maža rąstinė pirtis prie ežero su lieptu | 3:2 |
| bendri-kubilas | Medinis kubilas lauke prie vandens, garai, be žmonių | 4:5 |
| bendri-valtis | Medinė irklinė valtis prie liepto | 3:2 |

## Failai
- Didžiausia galima raiška (bent 1600 px pločio).
- Pavadinimai: `rukas-01-eksterjeras.jpg`, `rukas-02-terasa.jpg`, `rukas-03-interjeras.jpg`, `rukas-04-miegamasis.jpg`, `rukas-05-detale.jpg`, `rukas-06-langas.jpg`; tas pats su `silas`, `krantas`, `liepa`, `toluma`; bendri – kaip lentelėje.
- Įkelti į projekto aplanką `img/src/`.
- Iš viso: 30 namelių kadrų + 5 bendri = 35 failai.

## Patikra prieš įkeliant (savikontrolė)
- [ ] Kiekvienoje serijoje stogas, fasadas ir langai sutampa su kadru 01.
- [ ] Visur ta pati paros šviesa (ankstyvas rytas, minkšta) ir tas pats sezonas.
- [ ] Nėra žmonių, tekstų, logotipų, keistų artefaktų (kreivų langų, susiliejusių baldų, neįmanomų laiptų).
- [ ] 5 nameliai aiškiai skiriasi forma, bet atrodo kaip vieno komplekso dalis.

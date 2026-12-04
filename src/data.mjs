// ATOKIAI – visi demonstraciniai duomenys vienoje vietoje. [DEMO] – išgalvota vieta, nameliai, kainos ir užimtumas.
// Realiam klientui keičiami tik šie duomenys; availability realiai generuojamas iš iCal (žr. DESIGN.md „Adaptacija“).

export const pricing = {
  weekendSurcharge: 20, // penktadienio ir šeštadienio naktis
  summerSurcharge: 20, // naktys 06-01–08-31; antkainiai sumuojasi
  summerMonths: [6, 7, 8],
  cleaning: 30,
  extras: {
    sauna: { price: 60, unit: 'once' },
    tub: { price: 70, unit: 'once' },
    pet: { price: 15, unit: 'night' },
  },
  minNightsWeekend: 2,
  maxNights: 14,
};

// Užimtumas: [atvykimas, išvykimas) – išvykimo dieną namelis vėl laisvas.
export const availability = {
  rukas: [['2026-12-24', '2026-12-27'], ['2026-12-31', '2027-01-02'], ['2027-01-15', '2027-01-17'], ['2027-06-11', '2027-06-13'], ['2027-07-02', '2027-07-09']],
  silas: [['2026-12-31', '2027-01-03'], ['2027-06-18', '2027-06-20'], ['2027-07-16', '2027-07-20']],
  krantas: [['2026-12-24', '2026-12-26'], ['2027-06-11', '2027-06-14'], ['2027-07-09', '2027-07-16']],
  liepa: [['2026-12-31', '2027-01-02'], ['2027-07-23', '2027-07-30']],
  toluma: [['2026-12-30', '2027-01-02'], ['2027-06-25', '2027-06-28'], ['2027-08-06', '2027-08-09']],
};

// plan: SVG koordinatės (viewBox 400 × 560, ežeras šiaurėje / viršuje). label: mygtuko vieta %.
// rooms: grindų plano schema (iliustracija, ne mastelis), vienetai – metrai.
// Aprašymai pritaikyti prie Pexels nuotraukų (2026-12-05): kiekvienas namelis aprašytas pagal tai, kas matyti jo fotosesijoje.
export const cabins = [
  {
    slug: 'rukas', name: 'Rūkas', cap: 2, base: 89, area: 30, bedrooms: 1, pets: false, ownSauna: false,
    toWater: 60, toNeighbour: 140, terrace: 'W', size: [4, 9],
    label: { x: 15, y: 29 },
    rooms: [[0, 0, 4, 4.5, 'living'], [0, 4.5, 4, 3, 'bed'], [0, 7.5, 4, 1.5, 'bath']],
    lt: {
      kicker: 'Porai, prie pievos',
      lead: 'Ilgas žemas namelis tarp pievos ir ežero. Vakare ant terasos – paskutinė saulė, naktį – žvaigždės pro stoglangį.',
      story: 'Tamsus dvišlaitis stogas, medinės lentos ir terasa per visą namelio ilgį. Viduje sienos tamsiai žalios, virtuvė juoda, o virš lovos – kampuotas stoglangis. Prie lango į pievą – odinė sofa ir pledas.',
      material: 'Medinės lentos, metalinis stogas',
      beds: 'Dvigulė lova 160 cm',
      unique: ['Stoglangis virš lovos', 'Terasa per visą namelio ilgį', 'Langas į pievą prie sofos'],
      know: ['Iki vandens – 60 m per pievą', 'Takas iki namelio – žvyruotas, vakare apšviestas'],
      caption: ['Rūkas vakare', 'Terasa ir žvyruotas takas', 'Virtuvė ir lova', 'Lova po stoglangiu', 'Sofa su pledu', 'Pieva pro langą'],
    },
    en: {
      kicker: 'For two, by the meadow',
      lead: 'A long, low cabin between the meadow and the lake. The last sun on the terrace in the evening, stars through the skylight at night.',
      story: 'A dark gable roof, timber boards and a terrace along the whole cabin. Inside: deep green walls, a black kitchen and an angled skylight above the bed. A leather sofa and a blanket by the window onto the meadow.',
      material: 'Timber boards, metal roof',
      beds: 'Double bed, 160 cm',
      unique: ['Skylight above the bed', 'Terrace along the whole cabin', 'Meadow window by the sofa'],
      know: ['60 m across the meadow to the water', 'Gravel path to the cabin, lit in the evening'],
      caption: ['Rūkas in the evening', 'Terrace and gravel path', 'Kitchen and bed', 'Bed under the skylight', 'Sofa with a blanket', 'The meadow through the window'],
    },
  },
  {
    slug: 'silas', name: 'Šilas', cap: 2, base: 109, area: 32, bedrooms: 1, pets: true, ownSauna: false,
    toWater: 90, toNeighbour: 120, terrace: 'W', size: [5, 7],
    label: { x: 16, y: 55 },
    rooms: [[0, 0, 5, 4.4, 'living'], [0, 4.4, 3, 2.6, 'bed'], [3, 4.4, 2, 2.6, 'bath']],
    lt: {
      kicker: 'Porai su šunimi, miške',
      lead: 'Medinis namelis tarp beržų ir pušų. Po tuo pačiu stogu – dengta terasa, kur galima sėdėti ir lyjant.',
      story: 'Dvišlaitis stogas tęsiasi virš atviros terasos, todėl pusė namelio – lauke, bet po stogu. Sienos iš vertikalių lentų, aplink – beržai, pušys ir aukšta žolė. Šuniui vietos užtenka ir viduje, ir lauke.',
      material: 'Vertikalios medžio lentos, dvišlaitis stogas',
      beds: 'Dvigulė lova 160 cm',
      unique: ['Dengta terasa po bendru stogu', 'Beržai ir pušys aplink', 'Galima atvykti su šunimi'],
      know: ['Iki vandens – 90 m per mišką', 'Šuo – vienas, mokestis 15 € už naktį'],
      caption: ['Šilas tarp beržų', 'Dengta terasa po stogu', '', '', '', 'Beržai pievos pakraštyje vasarą'],
    },
    en: {
      kicker: 'For two and a dog, in the woods',
      lead: 'A timber cabin among birches and pines. Under the same roof – a covered terrace where you can sit even in the rain.',
      story: 'The gable roof extends over an open terrace, so half of the cabin is outdoors but sheltered. Vertical board walls, birches, pines and tall grass all around. There is room for a dog inside and out.',
      material: 'Vertical timber boards, gable roof',
      beds: 'Double bed, 160 cm',
      unique: ['Covered terrace under the main roof', 'Birches and pines all around', 'Dogs welcome'],
      know: ['90 m through the woods to the water', 'One dog, €15 per night'],
      caption: ['Šilas among the birches', 'The covered terrace', '', '', '', 'Birches at the edge of the meadow in summer'],
    },
  },
  {
    slug: 'krantas', name: 'Krantas', cap: 4, base: 139, area: 54, bedrooms: 2, pets: false, ownSauna: false,
    toWater: 10, toNeighbour: 110, terrace: 'N', size: [6, 10],
    label: { x: 60, y: 25 },
    rooms: [[0, 0, 6, 5, 'living'], [0, 5, 3, 3.2, 'bed'], [3, 5, 3, 3.2, 'bed'], [0, 8.2, 6, 1.8, 'bath']],
    lt: {
      kicker: 'Šeimai, prie pat vandens',
      lead: 'Medinis namelis su stikliniu fronstonu į ežerą ir lauko vonia ant pat kranto.',
      story: 'Visas namelio galas – stiklas, todėl ežeras matyti iš svetainės ir nuo terasos. Prie vandens stovi metalinė lauko vonia su variniais čiaupais: vakare ją pripildome karštu vandeniu. Du nedideli miegamieji – vienas su dviaukšte lova vaikams.',
      material: 'Maumedžio lentos, dvišlaitis stogas',
      beds: 'Dvigulė lova ir dviaukštė lova',
      unique: ['Lauko vonia prie vandens', 'Stiklinis fronstonas į ežerą', 'Terasa su vaizdu į saulėlydį'],
      know: ['Terasa – 10 m nuo vandens; mažus vaikus prižiūrėkite', 'Lauko vonią pripildome iki 19 val.'],
      caption: ['Krantas ir terasa', 'Lauko vonia prie vandens', '', '', 'Stiklinis fronstonas vakare', 'Ežeras už lauko vonios'],
    },
    en: {
      kicker: 'For a family, right on the water',
      lead: 'A timber cabin with a glass gable facing the lake and an outdoor bath right on the shore.',
      story: 'The whole end of the cabin is glass, so the lake is in view from the living room and the terrace. By the water stands a metal outdoor bath with copper taps; we fill it with hot water in the evening. Two small bedrooms, one with a bunk bed for children.',
      material: 'Larch boards, gable roof',
      beds: 'Double bed and bunk bed',
      unique: ['Outdoor bath by the water', 'Glass gable facing the lake', 'Terrace with a sunset view'],
      know: ['The terrace is 10 m from the water; keep an eye on small children', 'We fill the outdoor bath until 7 pm'],
      caption: ['Krantas and its terrace', 'The outdoor bath by the water', '', '', 'The glass gable in the evening', 'The lake beyond the outdoor bath'],
    },
  },
  {
    slug: 'liepa', name: 'Liepa', cap: 4, base: 149, area: 40, bedrooms: 2, pets: true, ownSauna: false,
    toWater: 70, toNeighbour: 100, terrace: 'S', size: [4, 6],
    label: { x: 47, y: 62 },
    rooms: [[0, 0, 4, 3.5, 'living'], [0, 3.5, 2.5, 2.5, 'bed'], [2.5, 3.5, 1.5, 2.5, 'bath']],
    lt: {
      kicker: 'Šeimai su augintiniu, beržyne',
      lead: 'Mažas tamsus namelis beržų giraitėje. Viduje – antresolė, į kurią vaikai lipa kopėčiomis.',
      story: 'Iš lauko namelis atrodo kompaktiškas, bet viduje telpa keturi: apačioje – miegamasis ir svetainė su fotelio kampu, viršuje, po stogu, – antresolė su dviem lovomis. Stiklinės durys atsiveria į beržyną, kuriame šuniui vietos užtenka.',
      material: 'Tamsiai dažytos lentos, dvišlaitis stogas',
      beds: 'Dvigulė lova apačioje, dvi lovos antresolėje',
      unique: ['Antresolė su kopėčiomis', 'Stiklinės durys į beržyną', 'Galima atvykti su šunimi'],
      know: ['Antresolės kopėčios statokos – mažiems vaikams reikia pagalbos', 'Šuo – vienas, mokestis 15 € už naktį'],
      caption: ['Liepa beržyne', '', 'Svetainė ir kopėčios į antresolę', '', '', 'Beržynas aplink namelį rūke'],
    },
    en: {
      kicker: 'For a family with a pet, in the birches',
      lead: 'A small dark cabin in a birch grove. Inside, children climb a ladder up to the loft.',
      story: 'From outside the cabin looks compact, but it sleeps four: a bedroom and a living room with an armchair corner downstairs, and a loft with two beds under the roof. Glass doors open onto the birch grove, with plenty of space for a dog.',
      material: 'Dark-stained boards, gable roof',
      beds: 'Double bed downstairs, two beds in the loft',
      unique: ['Loft with a ladder', 'Glass doors to the birch grove', 'Dogs welcome'],
      know: ['The loft ladder is steep – small children need help', 'One dog, €15 per night'],
      caption: ['Liepa in the birch grove', '', 'Living room and the ladder to the loft', '', '', 'The birch grove around the cabin in the mist'],
    },
  },
  {
    slug: 'toluma', name: 'Toluma', cap: 6, base: 189, area: 72, bedrooms: 3, pets: false, ownSauna: false,
    toWater: 160, toNeighbour: 220, terrace: 'W', size: [5, 14],
    label: { x: 80, y: 41 },
    rooms: [[0, 0, 5, 5, 'living'], [0, 5, 5, 3, 'bed'], [0, 8, 5, 3, 'bed'], [0, 11, 3, 3, 'bed'], [3, 11, 2, 3, 'bath']],
    lt: {
      kicker: 'Kompanijai, atokiausias',
      lead: 'Atokiausias namelis atviroje pievoje – su laužaviete, hamaku ir rytiniu rūku virš žolės.',
      story: 'Tamsiai žalias, ilgas namelis stovi vienas pievos viduryje: iki artimiausių kaimynų – 220 m. Pro stumdomas stiklo duris – pieva ir medžiai. Miegamuosiuose sienos iš skirtingo pločio lentų, šviesa šilta ir prislopinta. Vakare – laužavietė, dieną – hamakas.',
      material: 'Tamsiai žalia metalinė apdaila, medis viduje',
      beds: 'Trys dvigulės lovos',
      unique: ['Laužavietė pievoje', 'Hamakas tarp medžių', 'Stumdomos stiklo durys į pievą'],
      know: ['Iki vandens – 160 m per pievą', 'Iki artimiausio namelio – 220 m'],
      caption: ['Toluma rūke', 'Laužavietė pievoje', '', 'Miegamasis', 'Šviestuvas prie lentų sienos', 'Hamakas pievoje'],
    },
    en: {
      kicker: 'For a group, the most secluded',
      lead: 'The most secluded cabin, in an open meadow, with a fire pit, a hammock and morning mist over the grass.',
      story: 'A long, dark green cabin stands alone in the middle of the meadow: the nearest neighbours are 220 m away. Sliding glass doors open onto the meadow and trees. In the bedrooms, walls of boards of different widths and warm, soft light. A fire pit for the evening, a hammock for the day.',
      material: 'Dark green metal cladding, timber inside',
      beds: 'Three double beds',
      unique: ['Fire pit in the meadow', 'Hammock between the trees', 'Sliding glass doors to the meadow'],
      know: ['160 m across the meadow to the water', '220 m to the nearest cabin'],
      caption: ['Toluma in the mist', 'Fire pit in the meadow', '', 'Bedroom', 'Lamp by the board wall', 'Hammock in the meadow'],
    },
  },
];

// Nuotraukų susiejimas: Pexels nuotraukos (Pexels licencija, nemokamai, komerciškai) → svetainės kadras.
// Kiekvienas namelis – viena fotosesija. null = kadro nėra, svetainėje nerodomas. Šaltinis: https://www.pexels.com/photo/<id>/
// Kadrai: 1 eksterjeras, 2 lauke, 3 interjeras, 4 miegamasis, 5 detalė, 6 vaizdas.
export const photoMap = {
  rukas: ['px-8112856', null, 'px-8112711', 'px-8112705', 'px-8112709', 'px-8112855'],
  silas: ['px-10849919', 'px-10849927', null, null, null, 'px-22276357'],
  krantas: ['px-8112848', 'px-8112853', null, null, 'px-8112845', 'px-8112851'],
  liepa: ['px-14466293', null, 'px-14466292', null, null, 'px-29254313'],
  toluma: ['px-33166093', 'px-33166098', null, 'px-33166092', 'px-33166095', null],
  common: { 'hero-ezeras-plati': 'px-629160', 'hero-ezeras-siaura': 'px-629160', 'bendri-pirtis': 'px-34155274', 'bendri-kubilas': 'px-14436987', 'bendri-valtis': 'px-8969926', 'bendri-takas': 'px-40100077', 'bendri-saulelydis': 'px-16822114' },
};

export const shotNames = ['eksterjeras', 'terasa', 'interjeras', 'miegamasis', 'detale', 'langas'];
export const shotRatios = ['3:2', '3:2', '3:2', '4:5', '4:5', '4:5'];

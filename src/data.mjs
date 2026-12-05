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
      kicker: 'Porai, tarp pušų',
      lead: 'Tamsus namelis pušyne su dengta veranda ir langais į mišką. Vakare viduje šilta šviesa, rytą pro langą matyti miško takas.',
      story: 'Tamsiomis lentomis apkaltas namelis stovi ant polių tarp aukštų pušų, palei sieną – dengta veranda. Svetainėje stiklo sienos, todėl miškas matyti iš kiekvieno fotelio. Lova – prie pat lango, už kurio prasideda takas per pušyną.',
      material: 'Tamsios medinės lentos, stiklo sienos',
      beds: 'Dvigulė lova 160 cm',
      unique: ['Lova prie lango į mišką', 'Dengta veranda palei namelį', 'Svetainė su stiklo sienomis'],
      know: ['Iki vandens – 60 m', 'Takas iki namelio – žvyruotas, vakare apšviestas'],
      caption: ['Rūkas pušyne sutemus', 'Dengta veranda', 'Svetainė su langais į mišką', 'Lova prie lango', '', 'Miško takas pro langą'],
    },
    en: {
      kicker: 'For two, among the pines',
      lead: 'A dark cabin in the pines with a covered veranda and windows onto the forest. Warm light inside in the evening, a forest path through the window in the morning.',
      story: 'Clad in dark boards, the cabin stands on posts among tall pines, with a covered veranda along one wall. The living room has glass walls, so the forest is in view from every armchair. The bed is right by the window, where a path into the pine forest begins.',
      material: 'Dark timber boards, glass walls',
      beds: 'Double bed, 160 cm',
      unique: ['Bed by the forest window', 'Covered veranda along the cabin', 'Living room with glass walls'],
      know: ['60 m to the water', 'Gravel path to the cabin, lit in the evening'],
      caption: ['Rūkas in the pines at dusk', 'The covered veranda', 'Living room with forest windows', 'Bed by the window', '', 'A forest path through the window'],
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
      lead: 'Juodas namelis su stikliniu frontonu ir šviesiu medžiu viduje. Terasa – 10 m nuo vandens.',
      story: 'Fasadas juodas, o stiklinį frontoną įrėmina šviesus medis – vakare jį apšviečia lempučių girlianda. Viduje sienos iš šviesių lentų, svetainėje – sofa, valgomajame – apvalus stalas prie stiklinių durų į terasą. Du nedideli miegamieji – vienas su dviaukšte lova vaikams.',
      material: 'Juoda medinė apdaila, šviesios lentos viduje',
      beds: 'Dvigulė lova ir dviaukštė lova',
      unique: ['Stiklinis frontonas', 'Valgomasis prie stiklinių durų į terasą', 'Terasa su vaizdu į saulėlydį'],
      know: ['Terasa – 10 m nuo vandens; mažus vaikus prižiūrėkite', 'Pirtį ir kubilą užsisakykite kartu su užklausa'],
      caption: ['Krantas sutemus', 'Valgomasis prie durų į terasą', 'Svetainė', 'Fotelis prie sieninių šviestuvų', 'Stalas su žvakėmis', 'Ramunėlės ant stalo'],
    },
    en: {
      kicker: 'For a family, right on the water',
      lead: 'A black cabin with a glass gable and light timber inside. The terrace is 10 m from the water.',
      story: 'The facade is black, the glass gable framed in light timber and lit by a string of bulbs in the evening. Inside, walls of pale boards, a sofa in the living room and a round table by the glass doors to the terrace. Two small bedrooms, one with a bunk bed for children.',
      material: 'Black timber cladding, pale boards inside',
      beds: 'Double bed and bunk bed',
      unique: ['Glass gable', 'Dining table by the glass doors to the terrace', 'Terrace with a sunset view'],
      know: ['The terrace is 10 m from the water; keep an eye on small children', 'Book the sauna and hot tub with your enquiry'],
      caption: ['Krantas at dusk', 'Dining table by the terrace door', 'Living room', 'Armchair by the wall lights', 'Table with candles', 'Chamomile on the table'],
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
      lead: 'Atokiausias namelis – rąstinis namas miško pakraštyje, su terasa visai kompanijai ir rytiniu rūku tarp eglių.',
      story: 'Didelis rąstinis namas stovi atokiai nuo kitų: iki artimiausių kaimynų – 220 m. Ant terasos telpa ilgas stalas visai kompanijai, o pro stiklines valgomojo duris matyti terasa ir miškas. Rytais tarp eglių dažnai laikosi rūkas.',
      material: 'Rąstai, medis viduje',
      beds: 'Trys dvigulės lovos',
      unique: ['Terasa su stalu visai kompanijai', 'Stiklinės durys iš valgomojo į terasą', 'Toliausiai nuo kitų – 220 m'],
      know: ['Iki vandens – 160 m', 'Iki artimiausio namelio – 220 m'],
      caption: ['Toluma rūke', 'Pusryčiai terasoje', 'Vaizdas pro duris į terasą', '', '', 'Eglės rūke prie namo'],
    },
    en: {
      kicker: 'For a group, the most secluded',
      lead: 'The most secluded cabin: a log house at the edge of the forest, with a terrace for the whole group and morning mist among the spruces.',
      story: 'A large log house stands apart from the others: the nearest neighbours are 220 m away. The terrace takes a long table for the whole group, and the glass doors of the dining room open onto the terrace and the forest. In the mornings the mist often lingers among the spruces.',
      material: 'Logs, timber inside',
      beds: 'Three double beds',
      unique: ['Terrace with a table for the whole group', 'Glass doors from the dining room to the terrace', 'Furthest from the others – 220 m'],
      know: ['160 m to the water', '220 m to the nearest cabin'],
      caption: ['Toluma in the mist', 'Breakfast on the terrace', 'View through the door to the terrace', '', '', 'Spruces in the mist by the house'],
    },
  },
];

// Nuotraukų susiejimas: Pexels nuotraukos (Pexels licencija, nemokamai, komerciškai) → svetainės kadras.
// Kiekvienas namelis – viena fotosesija. null = kadro nėra, svetainėje nerodomas. Šaltinis: https://www.pexels.com/photo/<id>/
// Kadrai: 1 eksterjeras, 2 lauke, 3 interjeras, 4 miegamasis, 5 detalė, 6 vaizdas.
export const photoMap = {
  rukas: ['px-39784907', 'px-39784923', 'px-39784918', 'px-39784924', null, 'px-39784926'],
  silas: ['px-10849919', 'px-10849927', null, null, null, 'px-22276357'],
  krantas: ['px-27777828', 'px-27777834', 'px-27777840', 'px-27777835', 'px-27777836', 'px-27777825'],
  liepa: ['px-14466293', null, 'px-14466292', null, null, 'px-29254313'],
  toluma: ['px-9733738', 'px-9407163', 'px-9733739', null, null, 'px-9733740'],
  common: { 'hero-ezeras-plati': 'px-629160', 'hero-ezeras-siaura': 'px-629160', 'bendri-pirtis': 'px-34155274', 'bendri-kubilas': 'px-27777826', 'bendri-valtis': 'px-8969926', 'bendri-takas': 'px-40100077', 'bendri-saulelydis': 'px-16822114' },
};

export const shotNames = ['eksterjeras', 'terasa', 'interjeras', 'miegamasis', 'detale', 'langas'];
export const shotRatios = ['3:2', '3:2', '3:2', '4:5', '4:5', '4:5'];

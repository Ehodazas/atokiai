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
export const cabins = [
  {
    slug: 'rukas', name: 'Rūkas', cap: 2, base: 89, area: 28, bedrooms: 1, pets: false, ownSauna: false,
    toWater: 15, toNeighbour: 140, terrace: 'N', size: [4, 7],
    label: { x: 15, y: 26 },
    rooms: [[0, 0, 4, 4.2, 'bed'], [0, 4.2, 2.4, 2.8, 'bath'], [2.4, 4.2, 1.6, 2.8, 'entry']],
    lt: {
      kicker: 'Porai, tarp nendrių',
      lead: 'Mažiausias namelis stovi pačiame krante, tarp aukštų nendrių. Didelis langas į ežerą – tiesiai virš lovos.',
      story: 'Rytais virš vandens dažnai laikosi rūkas, todėl namelis taip ir pavadintas. Juoda eglės lentų siena, stačias metalinis stogas ir vienas didelis kvadratinis langas. Viduje – šviesi beržo fanera, ąžuolo grindys ir maža malkinė krosnelė.',
      material: 'Juodai dažytos eglės lentos, metalinis stogas',
      beds: 'Dvigulė lova 160 cm',
      unique: ['Lova po panoraminiu langu į ežerą', 'Malkinė krosnelė', 'Žema terasa prie nendrių'],
      know: ['Iki vandens – 15 m, takas per nendres', 'Vasarą vakarais prie nendrių būna uodų'],
      caption: ['Rūkas iš kranto pusės, ankstyvas rytas', 'Vaizdas nuo terasos į ežerą', 'Vidus nuo durų', 'Lova po langu', 'Beržo fanera ir ąžuolo grindys', 'Ežeras pro didįjį langą'],
    },
    en: {
      kicker: 'For two, among the reeds',
      lead: 'Our smallest cabin sits right on the shore, among tall reeds. The big lake window is directly above the bed.',
      story: 'Morning mist often hangs over the water here, which gave the cabin its name. Black-stained spruce boards, a steep metal roof and one large square window. Inside: pale birch plywood, oak floors and a small wood stove.',
      material: 'Black-stained spruce boards, metal roof',
      beds: 'Double bed, 160 cm',
      unique: ['Bed under a lake-facing picture window', 'Wood stove', 'Low deck by the reeds'],
      know: ['15 m to the water along a path through the reeds', 'Mosquitoes near the reeds on summer evenings'],
      caption: ['Rūkas from the shore, early morning', 'View from the deck to the lake', 'Interior from the door', 'Bed under the window', 'Birch plywood and oak floors', 'The lake through the big window'],
    },
  },
  {
    slug: 'silas', name: 'Šilas', cap: 2, base: 109, area: 32, bedrooms: 1, pets: true, ownSauna: false,
    toWater: 90, toNeighbour: 120, terrace: 'W', size: [5, 7],
    label: { x: 16, y: 55 },
    rooms: [[0, 0, 5, 4.4, 'living'], [0, 4.4, 3, 2.6, 'bed'], [3, 4.4, 2, 2.6, 'bath']],
    lt: {
      kicker: 'Porai su šunimi, pušyne',
      lead: 'Namelis sausame pušyne ant smėlio ir samanų. Dengta terasa į vakarus – vakaro saulei.',
      story: 'Vienšlaitis stogas nusileidžia link miško, o ilga horizontali langų juosta atsiveria į pušų kamienus ir ežerą tarp jų. Sidabriškai pilkas maumedis, baltintos pušies lentos viduje, plati sėdynė prie lango.',
      material: 'Maumedžio lentos, vienšlaitis stogas',
      beds: 'Dvigulė lova 160 cm',
      unique: ['Dengta terasa į vakarus', 'Plati sėdynė prie lango', 'Galima atvykti su šunimi'],
      know: ['Iki vandens – 90 m per pušyną', 'Šuo – vienas, mokestis 15 € už naktį'],
      caption: ['Šilas pušyne', 'Vakaro pusės terasa', 'Vidus nuo durų', 'Miegamasis', 'Maumedžio lentos', 'Pušys pro langų juostą'],
    },
    en: {
      kicker: 'For two and a dog, in the pines',
      lead: 'A cabin in a dry pine forest on sand and moss. A covered west-facing terrace for the evening sun.',
      story: 'The single-pitch roof slopes towards the forest, and a long strip of windows opens onto pine trunks with the lake between them. Silver-grey larch outside, whitewashed pine inside and a wide window seat.',
      material: 'Larch boards, single-pitch roof',
      beds: 'Double bed, 160 cm',
      unique: ['Covered west-facing terrace', 'Wide window seat', 'Dogs welcome'],
      know: ['90 m to the water through the pines', 'One dog, €15 per night'],
      caption: ['Šilas in the pines', 'The west-facing terrace', 'Interior from the door', 'Bedroom', 'Larch boards', 'Pines through the window strip'],
    },
  },
  {
    slug: 'krantas', name: 'Krantas', cap: 4, base: 139, area: 54, bedrooms: 2, pets: false, ownSauna: false,
    toWater: 4, toNeighbour: 110, terrace: 'N', size: [5, 12],
    label: { x: 60, y: 25 },
    rooms: [[0, 0, 5, 6, 'living'], [0, 6, 2.5, 3.5, 'bed'], [2.5, 6, 2.5, 3.5, 'bed'], [0, 9.5, 5, 2.5, 'bath']],
    lt: {
      kicker: 'Šeimai, prie pat vandens',
      lead: 'Ilgas namelis ant vandens linijos: stumdomos stiklo durys, plati terasa ir savas lieptas su valtimi.',
      story: 'Žemas dvišlaitis stogas, medaus spalvos maumedžio lentos ir atvira svetainė su ilgu stalu. Du maži miegamieji – vienas su dviaukšte lova vaikams. Valtis prie liepto įskaičiuota į kainą.',
      material: 'Maumedžio lentos, dvišlaitis stogas',
      beds: 'Dvigulė lova ir dviaukštė lova',
      unique: ['Savas lieptas ir irklinė valtis', 'Stumdomos durys į terasą', 'Ilgas stalas 6 žmonėms'],
      know: ['Terasa – 4 m nuo vandens; mažus vaikus prižiūrėkite', 'Gelbėjimosi liemenės – namelyje'],
      caption: ['Krantas nuo liepto', 'Terasa ir ežeras', 'Svetainė nuo durų', 'Vaikų miegamasis', 'Maumedžio lentos', 'Ežeras pro stumdomas duris'],
    },
    en: {
      kicker: 'For a family, right on the water',
      lead: 'A long cabin on the waterline: sliding glass doors, a wide deck and a private jetty with a rowing boat.',
      story: 'A low gable roof, honey-toned larch boards and an open living room with a long table. Two small bedrooms, one with a bunk bed for children. The boat at the jetty is included.',
      material: 'Larch boards, gable roof',
      beds: 'Double bed and bunk bed',
      unique: ['Private jetty and rowing boat', 'Sliding doors to the deck', 'Long table for six'],
      know: ['The deck is 4 m from the water; keep an eye on small children', 'Life jackets in the cabin'],
      caption: ['Krantas from the jetty', 'Deck and lake', 'Living room from the door', 'Children’s bedroom', 'Larch boards', 'The lake through the sliding doors'],
    },
  },
  {
    slug: 'liepa', name: 'Liepa', cap: 4, base: 149, area: 58, bedrooms: 2, pets: true, ownSauna: false,
    toWater: 70, toNeighbour: 100, terrace: 'S', size: [8, 6],
    label: { x: 47, y: 62 },
    rooms: [[0, 0, 4, 3.4, 'bed'], [4, 0, 4, 3.4, 'bed'], [0, 3.4, 5, 2.6, 'living'], [5, 3.4, 3, 2.6, 'bath']],
    lt: {
      kicker: 'Šeimai su augintiniu, pievoje',
      lead: 'Du sujungti nedideli pastatai pievoje prie senos liepos. Ežeras – šlaito apačioje.',
      story: 'Šviesiai pilkos lentos, balti langų rėmai ir molio čerpių stogas. Du atskiri miegamieji abiejuose galuose, tarp jų – kaimiška virtuvė su atviromis lentynomis. Pieva prieš terasą – vaikams ir šuniui.',
      material: 'Dažytos lentos, molio čerpės',
      beds: 'Dvi dvigulės lovos',
      unique: ['Du atskiri miegamieji', 'Pieva prie terasos', 'Galima atvykti su šunimi'],
      know: ['Iki vandens – 70 m žemyn per pievą', 'Šuo – vienas, mokestis 15 € už naktį'],
      caption: ['Liepa ir sena liepa', 'Pieva ir ežeras šlaito apačioje', 'Virtuvė ir svetainė', 'Miegamasis', 'Senos pušies grindys', 'Pieva pro langą'],
    },
    en: {
      kicker: 'For a family with a pet, in the meadow',
      lead: 'Two small connected volumes in a meadow by an old linden tree. The lake is at the bottom of the slope.',
      story: 'Pale grey boards, white window frames and a clay tile roof. Two separate bedrooms at either end with a country kitchen and open shelves in between. The meadow in front of the terrace is for children and dogs.',
      material: 'Painted boards, clay tiles',
      beds: 'Two double beds',
      unique: ['Two separate bedrooms', 'Meadow by the terrace', 'Dogs welcome'],
      know: ['70 m down the meadow to the water', 'One dog, €15 per night'],
      caption: ['Liepa and the old linden', 'Meadow and lake below', 'Kitchen and living room', 'Bedroom', 'Old pine floors', 'The meadow through the window'],
    },
  },
  {
    slug: 'toluma', name: 'Toluma', cap: 6, base: 189, area: 92, bedrooms: 3, pets: false, ownSauna: true,
    toWater: 160, toNeighbour: 220, terrace: 'NW', size: [6, 15],
    label: { x: 80, y: 41 },
    rooms: [[0, 0, 6, 7, 'living'], [0, 7, 3, 3.5, 'bed'], [3, 7, 3, 3.5, 'bed'], [0, 10.5, 3, 4.5, 'bed'], [3, 10.5, 3, 4.5, 'bath']],
    lt: {
      kicker: 'Kompanijai, atokiausias',
      lead: 'Didžiausias ir atokiausias namelis ant kalvos miško pakraštyje, su savo rąstine pirtimi.',
      story: 'Ilgas, daržinę primenantis pastatas su stačiu juodu stogu. Svetainė – per du aukštus, su atvira stogo konstrukcija, o pro didelį langą ežeras matyti iš toli. Pirtis stovi už 10 m ir skirta tik šio namelio svečiams.',
      material: 'Juodai dažytos lentos, metalinis stogas',
      beds: 'Trys dvigulės lovos',
      unique: ['Sava rąstinė pirtis (įskaičiuota)', 'Svetainė per du aukštus', 'Stalas 6–8 žmonėms'],
      know: ['Iki vandens – 160 m nuo kalvos', 'Iki artimiausio namelio – 220 m'],
      caption: ['Toluma ant kalvos', 'Ežeras iš toli', 'Svetainė per du aukštus', 'Miegamasis', 'Atvira stogo konstrukcija', 'Vaizdas pro didįjį langą'],
    },
    en: {
      kicker: 'For a group, the most secluded',
      lead: 'The largest and most secluded cabin, on a hill at the forest edge, with its own log sauna.',
      story: 'A long barn-like volume: steep black roof planes, a double-height living room with exposed roof timbers and a large window with a distant view of the lake. The sauna is 10 m away and only for this cabin’s guests.',
      material: 'Black-stained boards, metal roof',
      beds: 'Three double beds',
      unique: ['Private log sauna (included)', 'Double-height living room', 'Table for 6–8'],
      know: ['160 m from the hill to the water', '220 m to the nearest cabin'],
      caption: ['Toluma on the hill', 'The lake from a distance', 'Double-height living room', 'Bedroom', 'Exposed roof timbers', 'View through the big window'],
    },
  },
];

export const shotNames = ['eksterjeras', 'terasa', 'interjeras', 'miegamasis', 'detale', 'langas'];
export const shotRatios = ['3:2', '3:2', '3:2', '4:5', '4:5', '4:5'];

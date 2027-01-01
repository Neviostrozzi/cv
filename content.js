// All words and positions of the tour. Positions are in metres: x right, y up, z towards the street.
export const ROOMS = [
  { id: 'aussen', name: 'Vor dem Haus', perch: [1.0, 0.985, 8.7], yaw: 0.55, hot: { at: [0.5, 1.15, 0.25], say: 'Eintreten', act: 'enter' } },
  { id: 'flur', name: 'Flur', perch: [1.2, 0.99, -3.3], yaw: -0.42, side: -1,
    title: 'Angefangen hat alles vor der Tür', where: 'Südwestpresse', when: '2022 bis 2023',
    text: 'Mit 13 habe ich Zeitungen ausgetragen, fast zwei Jahre lang. Dabei lernt man eine Straße anders kennen als jeder, der nur durchfährt. Welches Gartentor klemmt. Welcher Hund nur so tut. Wer sich über ein kurzes Hallo freut. Ich stand damals vor sehr vielen Haustüren. Irgendwann wollte ich wissen, was dahinter ist.',
    hot: { at: [1.38, 1.07, -1.75], say: 'Was ist da drin?', act: 'store' } },
  { id: 'kueche', name: 'Küche', perch: [-3.2, 0.77, -1.12], yaw: 2.35, side: 1,
    title: 'Wenn alle gleichzeitig bestellen', where: 'Barfüßer, Service im Biergarten', when: '2023 bis 2024, 2026',
    text: 'Ein warmer Abend, jeder Tisch besetzt, und alle haben Durst. Im Biergarten habe ich gelernt, dann ruhig zu bleiben. Man merkt sich Gesichter und Sonderwünsche. Man sieht schnell, wer plaudern möchte und wer einfach Hunger hat. Und wenn etwas schiefgeht, hilft nur eins: hingehen und es geradebiegen. 2026 bin ich gern noch einmal zurückgekommen.',
    hot: { at: [-2.52, 0.86, -0.9], say: 'Klingeln', act: 'bell' } },
  { id: 'vorrat', name: 'Vorrat', perch: [-1.83, 1.17, -4.16], yaw: -0.75, side: 1,
    title: 'Ein volles Regal verkauft von allein', where: 'Rewe, Ferienjob in Vollzeit', when: 'Sommer 2025',
    text: 'Paletten auspacken, Regale füllen und zwischendurch zeigen, wo der Senf steht. Das klingt unspektakulär. Aber ein Regal, in dem alles an seinem Platz liegt, verkauft von allein. Ein halb leeres verkauft gar nichts. Seitdem fällt mir in jedem Raum sofort auf, was nicht stimmt.',
    hot: { at: [-2.34, 1.28, -4.0], say: 'Bon drucken', act: 'receipt' } },
  { id: 'wohnen', name: 'Wohnzimmer', perch: [-1.3, 0.4, -7.45], yaw: -0.95, side: -1,
    title: 'Ein Sofa allein ist nur ein Sofa', where: 'Ikea, Praktikum in Marketing und Mediendesign', when: 'Juni 2025',
    text: 'Stellt man eine Lampe dazu, legt ein Buch auf den Tisch und fotografiert das Ganze im richtigen Licht, will man sich sofort hinsetzen. Im Praktikum habe ich verstanden, was das mit Häusern zu tun hat: Niemand verliebt sich in Quadratmeter. Man verliebt sich in das Leben, das man sich darin vorstellt.',
    hot: { at: [-0.15, 1.42, -5.75], say: 'Foto machen', act: 'photo' } },
  { id: 'training', name: 'Trainingsecke', perch: [-5.24, 0.625, -5.86], yaw: 1.9, side: -1,
    title: 'Dranbleiben, auch nach dem zehnten Nein', where: 'Fitnessstudio und Sportverein', when: 'bis heute',
    text: 'Im Training sieht man wochenlang keinen Unterschied und macht trotzdem weiter. Genau dann zahlt es sich aus. Im Verein kam dazu, dass man sich aufeinander verlässt, auch nach einer Niederlage. Ich glaube, beim Verkaufen ist es ähnlich: Auf viele Neins folgt irgendwann ein Ja. Aber nur, wenn man beim nächsten Anruf genauso freundlich ist.',
    hot: { at: [-3.95, 0.2, -5.75], say: 'Anstoß', act: 'ball' } },
  { id: 'buero', name: 'Büro', perch: [5.14, 0.885, -7.92], yaw: -2.0, side: 1,
    title: 'Abschluss in der Tasche, Blick nach vorn', where: 'Mittlere Reife, Christoph-Probst-Realschule Neu-Ulm', when: 'Juli 2026',
    text: 'Seit dem Abschluss arbeite ich in Teilzeit bei FaceOff. Was ich lernen will, weiß ich inzwischen genau: Immobilienkaufmann. Mit Office komme ich zurecht, den Rest bringe ich mir bei. Ich spreche Deutsch und gut Englisch, dazu ein bisschen Italienisch. Bei meinem Nachnamen fragt früher oder später sowieso jeder danach.',
    hot: { at: [4.94, 0.92, -7.18], say: 'Alles auf einen Blick', act: 'facts' } },
  { id: 'terrasse', name: 'Terrasse', perch: [-0.64, 0.448, -13.0], yaw: 1.15, side: -1, cta: true,
    title: 'Heute möchte ich aufschließen', where: 'Ausbildung zum Immobilienkaufmann', when: '',
    text: 'Mit 13 stand ich vor fremden Haustüren. Jetzt möchte ich sie für andere öffnen, als Immobilienkaufmann. In der Ausbildung will ich lernen, wie man ein Haus bewertet, ein ehrliches Exposé schreibt und Menschen durch eine der größten Entscheidungen ihres Lebens begleitet. Auf Leute zugehen und zuhören kann ich schon. Den Rest lerne ich am liebsten bei Ihnen.',
    hot: { at: [-0.47, 0.52, -12.76], say: 'Schlüssel nehmen', act: 'contact' } },
];

export const PERSON = { name: 'Nevio Strozzi', aim: 'Bewerbung um eine Ausbildung zum Immobilienkaufmann', born: '18. Dezember 2008', street: 'Münsterblickstraße 2/2', city: '89231 Neu-Ulm', mail: 'nevio.strozzi1@gmail.com' };

export const FACTS = [
  ['Arbeit', [
    ['seit 07/2026', 'FaceOff', 'Teilzeitkraft'],
    ['01/2026 bis 09/2026', 'Barfüßer', 'Service im Biergarten'],
    ['08/2025 bis 09/2025', 'Rewe', 'Ferienjob in Vollzeit'],
    ['06/2025', 'Ikea', 'Praktikum in Marketing und Mediendesign'],
    ['01/2023 bis 09/2024', 'Barfüßer', 'Service im Biergarten'],
    ['01/2022 bis 10/2023', 'Südwestpresse', 'Zeitungsausträger'],
  ]],
  ['Schule', [
    ['09/2022 bis 07/2026', 'Christoph-Probst-Realschule, Neu-Ulm', 'Mittlere Reife'],
    ['09/2019 bis 07/2022', 'Anna-Essinger-Gymnasium, Ulm', ''],
  ]],
  ['Sprachen', [['', 'Deutsch', 'Muttersprache'], ['', 'Englisch', 'gut'], ['', 'Italienisch', 'Grundkenntnisse']]],
];

export const RECEIPT = [['Ferienjob, Vollzeit', '1'], ['Regale gefüllt', 'alle'], ['Wo steht der Senf?', 'Gang 3'], ['Gute Laune', 'gratis']];

// Camera stops and the points in between. Every path runs through the middle of the open doorway.
export const STOPS = [
  { p: [3.4, 1.7, 12.6], l: [-1.9, 2.3, 0], f: 40 },
  { p: [-0.1, 1.58, -0.55], l: [0.3, 1.3, -4.5], f: 58 },
  { p: [-1.75, 1.58, -2.9], l: [-4.7, 1.1, -1.4], f: 58 },
  { p: [-3.55, 1.58, -2.1], l: [-1.9, 1.2, -4.5], f: 56 },
  { p: [-4.3, 1.58, -5.3], l: [-0.7, 1.0, -9.0], f: 58 },
  { p: [-2.9, 1.55, -7.4], l: [-5.3, 0.85, -5.1], f: 54 },
  { p: [1.95, 1.58, -8.6], l: [5.2, 1.05, -6.4], f: 58 },
  { p: [4.4, 1.6, -11.0], l: [-2.4, 1.15, -13.9], f: 52 },
];
export const STORE = { p: [0.75, 1.55, -2.1], l: [3.3, 0.8, -2.1], f: 52 };
export const PLAN = { p: [0, 17.5, -1.2], l: [0, 0, -5.6], f: 46 };
export const WAYS = [
  { s: 6.2, cam: [[[1.3, 1.7, 10.6], [-0.4, 1.9, 0]], [[0.12, 1.68, 8.3], [0, 1.7, 0]], [[0.12, 1.64, 4.2], [0, 1.5, -1]], [[0.1, 1.6, 1.5], [0.05, 1.45, -3]]],
    bird: [[0.5, 1.45, 7.6], [0.1, 1.55, 4.6], [0.1, 1.5, 1.7], [0.12, 1.5, 1.35], [0.12, 1.48, 0.1], [0.3, 1.5, -1.6]] },
  { s: 3.2, cam: [[[-0.55, 1.58, -1.75], [-2.6, 1.4, -2.9]]], bird: [[0.4, 1.45, -2.9], [-0.9, 1.55, -2.5], [-1.5, 1.55, -2.45], [-2.2, 1.4, -2.0]] },
  { s: 3.4, cam: [[[-2.7, 1.58, -2.45], [-4.2, 1.35, -4.6]]], bird: [[-3.0, 1.35, -2.2], [-2.5, 1.55, -3.3]] },
  { s: 3.2, cam: [[[-3.5, 1.58, -3.5], [-2.9, 1.3, -6.6]], [[-3.55, 1.58, -4.5], [-2.4, 1.2, -8.2]]], bird: [[-2.9, 1.5, -3.7], [-3.5, 1.55, -4.5], [-3.0, 1.4, -5.8]] },
  { s: 3.6, cam: [[[-4.0, 1.57, -6.3], [-3.6, 1.1, -9.4]], [[-3.3, 1.56, -7.1], [-5.6, 1.1, -8.0]]], bird: [[-2.4, 1.2, -7.0], [-3.8, 1.35, -6.5]] },
  { s: 4.4, cam: [[[-2.5, 1.57, -6.6], [-3.0, 1.2, -4.7]], [[-1.0, 1.58, -6.6], [0.8, 1.35, -6.8]], [[1.2, 1.58, -7.3], [4.2, 1.2, -7.4]]], bird: [[-4.2, 1.35, -6.4], [-1.6, 1.5, -6.5], [1.5, 1.5, -7.3], [3.2, 1.35, -7.9]] },
  { s: 3.8, cam: [[[2.8, 1.58, -9.1], [3.9, 1.35, -11.2]], [[3.5, 1.6, -10.2], [1.8, 1.3, -13.2]]], bird: [[4.0, 1.4, -8.9], [3.5, 1.5, -10.2], [2.4, 1.4, -11.6]] },
];

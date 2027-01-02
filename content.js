// All words and positions of the tour. Positions are in metres: x right, y up, z towards the street.
// keep: boxes [x0, y0, z0, x1, y1, z1] the visitor wants to see, the text looks for a place beside them.
export const ROOMS = [
  { id: 'aussen', name: 'Vor dem Haus', perch: [1.0, 0.98, 8.7], yaw: 0.55, spot: .8, hot: { at: [0.5, 1.15, 0.25], say: 'Eintreten', act: 'enter' } },
  { id: 'flur', name: 'Flur', perch: [1.2, 0.983, -3.3], yaw: -0.42, side: -1,
    title: 'Angefangen hat alles vor der Tür', where: 'Südwestpresse', when: '2022 bis 2023',
    text: 'Mit 13 habe ich Zeitungen ausgetragen, fast zwei Jahre lang. Ich wusste, welches Gartentor klemmt und welcher Hund nur so tut. Nur hinter die Haustüren kam ich nie. Genau das möchte ich jetzt ändern.',
    keep: [[-1.08, 1.11, -4.45, -0.63, 1.74, -4.42], [-0.3, 0.9, -4.45, 1, 1.9, -4.2]],
    hot: { at: [1.45, 1.2, -2.05], say: 'Was ist da drin?', act: 'store' } },
  { id: 'kueche', name: 'Küche', perch: [-3.2, 0.768, -1.12], yaw: 2.35, side: 1,
    title: 'Wenn alle gleichzeitig bestellen', where: 'Barfüßer, Service im Biergarten', when: '2023 bis 2024, 2026',
    text: 'Ein warmer Abend, jeder Tisch besetzt, und alle haben Durst. Im Biergarten habe ich gelernt, dann ruhig zu bleiben und schnell zu sehen, wer plaudern möchte und wer einfach Hunger hat. Geht etwas schief, hilft nur eins: hingehen und geradebiegen.',
    keep: [[-4.62, 0.05, -3.64, -4.12, 1.2, -2.84]],
    hot: { at: [-2.52, 0.86, -0.9], say: 'Klingeln', act: 'bell' } },
  { id: 'vorrat', name: 'Vorrat', perch: [-1.84, 1.005, -4.2], yaw: -0.75, side: 1,
    title: 'Ein volles Regal verkauft von allein', where: 'Rewe, Ferienjob in Vollzeit', when: 'Sommer 2025',
    text: 'Paletten auspacken, Regale füllen und zwischendurch zeigen, wo der Senf steht. Klingt unspektakulär. Aber ein Regal, in dem alles an seinem Platz liegt, verkauft von allein. Ein halb leeres verkauft gar nichts. Seitdem sehe ich in jedem Raum sofort, was nicht stimmt.',
    keep: [[-2.55, 1, -4.45, -2.1, 1.4, -4]],
    hot: { at: [-2.34, 1.28, -4.0], say: 'Bon drucken', act: 'receipt' } },
  { id: 'wohnen', name: 'Wohnzimmer', perch: [-1.28, 0.386, -7.5], yaw: -0.95, side: -1,
    title: 'Ein Sofa allein ist nur ein Sofa', where: 'Ikea, Praktikum in Marketing und Mediendesign', when: 'Juni 2025',
    text: 'Stellt man eine Lampe dazu, legt ein Buch auf den Tisch und fotografiert das Ganze im richtigen Licht, will man sich sofort hinsetzen. Mit Häusern ist es genauso: Niemand verliebt sich in Quadratmeter. Man verliebt sich in das Leben darin.',
    keep: [[-1.95, 0.3, -7.9, -1.05, 0.95, -7.2], [-0.35, 1.3, -5.95, 0.05, 1.5, -5.55]],
    hot: { at: [-0.15, 1.42, -5.75], say: 'Foto machen', act: 'photo' } },
  { id: 'training', name: 'Trainingsecke', perch: [-5.24, 0.642, -5.85], yaw: 1.57, spot: .62, side: -1,
    title: 'Dranbleiben, auch nach dem zehnten Nein', where: 'Fitnessstudio und Sportverein', when: 'bis heute',
    text: 'Im Training sieht man wochenlang keinen Unterschied und macht trotzdem weiter. Beim Verkaufen stelle ich mir das ähnlich vor: Nach vielen Neins kommt ein Ja. Aber nur, wenn man beim nächsten Anruf genauso freundlich ist wie beim ersten.',
    keep: [[-5.5, 1.15, -6.1, -5.44, 2.08, -5.4], [-5.5, 1.45, -5.27, -5.44, 2, -4.73]],
    hot: { at: [-4.35, 0.2, -5.32], say: 'Anstoß', act: 'ball' } },
  { id: 'buero', name: 'Büro', perch: [5.14, 0.878, -7.92], yaw: -2.0, side: 1,
    title: 'Abschluss in der Tasche, Blick nach vorn', where: 'Mittlere Reife, Christoph-Probst-Realschule Neu-Ulm', when: 'Juli 2026',
    text: 'Seit dem Abschluss arbeite ich in Teilzeit bei FaceOff. Was ich lernen will, weiß ich genau: Immobilienkaufmann. Ich spreche Deutsch, gut Englisch und ein bisschen Italienisch. Bei meinem Nachnamen fragt sowieso jeder danach.',
    keep: [[4.95, 0.75, -7.4, 5.2, 1, -7], [5.44, 1.4, -9.4, 5.5, 1.85, -8.8]],
    hot: { at: [4.94, 0.92, -7.18], say: 'Alles auf einen Blick', act: 'facts' } },
  { id: 'terrasse', name: 'Terrasse', perch: [-0.64, 0.445, -13.0], yaw: 1.15, side: -1, cta: true,
    title: 'Heute möchte ich aufschließen', where: 'Ausbildung zum Immobilienkaufmann', when: '',
    text: 'Mit 13 stand ich vor fremden Haustüren, jetzt möchte ich sie für andere aufschließen. Auf Leute zugehen und zuhören kann ich schon. Wie man ein Haus bewertet und ein ehrliches Exposé schreibt, lerne ich am liebsten bei Ihnen.',
    keep: [[-0.85, 0.3, -13.3, -0.1, 0.56, -12.6]],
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

export const ORDER = [['4', 'Helles'], ['2', 'Spezi'], ['1', 'Radler'], ['3', 'Maultaschen'], ['1', 'ehrliches Lächeln']];

// Furniture the football bounces off: [x0, x1, z0, z1, height]
export const SOLID = [[-2.93, -.17, -9.45, -8.42, .72], [-2.25, -1.05, -7.86, -7.24, .39], [-4.35, -3.1, -8.98, -7.77, .8], [-1.75, .25, -5.03, -4.56, .55], [-5.45, -5.05, -5.95, -4.75, .66], [-5.08, -4.57, -6.42, -6.13, .24], [-.42, .2, -6.0, -5.45, 1.45], [1.02, 1.44, -9.55, -8.4, 1.6], [.2, 1.0, -9.75, -8.98, .9], [-4.62, -4.28, -9.52, -9.18, 1.8]];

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

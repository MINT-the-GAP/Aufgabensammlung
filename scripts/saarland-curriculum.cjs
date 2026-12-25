const saarland = 'https://www.saarland.de/'
const portal = saarland + 'mbk/DE/portale/bildungsserver/schulen-und-bildungswege/lehrplaene/'
const downloads = saarland + 'SharedDocs/Downloads/DE/mbk/Lehrpl%C3%A4ne/'
const gemPortal = portal + 'lehrplaene.allgemeinbildende/gemeinschaftsschule.lehrplaene'
const gymPortal = portal + 'lehrplaene.allgemeinbildende/gymnasium.lehrplaene'
const gosPortal = portal + 'lehrplaene.allgemeinbildende/gymnasiale-oberstufe.lehrplaene/lehrplaene.GOS_node'
const gemFiles = downloads + 'Lehrplaene_Gemeinschaftsschulen/Mathematik/'
const gymFiles = downloads + 'Lehrplaene_Gymnasium_neunjaehriges_23/Mathe/'
const gosFiles = downloads + 'Lehrplaene_GOS_ab_2019_2020/Mathematik/'
const source = (title, url) => ({ title: 'Saarland · ' + title, url })

const sources = {
  gs: source('Kernlehrplan Mathematik Grundschule (2009)',
    downloads + 'Lehrplaene_Grundschule/GS_Kernlehrplan_Mathematik.pdf?__blob=publicationFile&v=3'),
  gem56Old: source('Gemeinschaftsschule · Themenfelder 5–6 (2018)', gemPortal),
  gem78Old: source('Gemeinschaftsschule · Themenfelder 7–8 G/E (2018)', gemFiles + 'LP_Ma_GemS_7_und_8_2018.pdf?__blob=publicationFile&v=3'),
  gem9GOld: source('Gemeinschaftsschule · Themenfelder 9 G (2018)', gemFiles + 'LP_Ma_GemS_9_G-Kurs_2018.pdf?__blob=publicationFile&v=3'),
  gemEAOld: source('Gemeinschaftsschule · Themenfelder 9–10 E/A (2018)', gemFiles + 'LP_Ma_GemS_9_und_10_EA-Kurs_2018.pdf?__blob=publicationFile&v=3'),
  gem56: source('Gemeinschaftsschule · Mathematik 5–6 (2025)', gemPortal),
  gem78: source('Gemeinschaftsschule · Mathematik 7–8 G/E (2025)', gemFiles + 'Lp_MA_GemS_7_8_2025.pdf?__blob=publicationFile&v=1'),
  gem9G: source('Gemeinschaftsschule · Mathematik 9 G (2026)', gemPortal),
  gemEA: source('Gemeinschaftsschule · Mathematik 9–10 E/A (2026)', gemPortal),
  gym8Old: source('Auslaufendes G8 · Mathematik 8 (historische Übungsauswahl)', gymPortal),
  gym9Old: source('Auslaufendes G8 · Mathematik 9 (historische Übungsauswahl)', gymPortal),
  gym9Adjusted: source('Auslaufendes G8 · Mathematik 9 (Anpassung 2024/25)',
    'https://www.klett.de/inhalt/media_fast_path/145/Fahrplan_Lambacher_Schweizer_Studyly_AA_Saarland.pdf#page=18'),
  gym56: source('G9 · Mathematik 5–6 (2023)', gymFiles + 'LP_MA_gym9_5und6_2023.pdf?__blob=publicationFile&v=4'),
  gym7: source('G9 · Mathematik 7 (2023)', gymFiles + 'LP_MA_gym9_7_2023.pdf?__blob=publicationFile&v=4'),
  gym8: source('G9 · Mathematik 8 (2024)', gymPortal),
  gym9: source('G9 · Mathematik 9 (2025)', gymFiles + 'LP_MA_gym9_9_2025.pdf?__blob=publicationFile&v=3'),
  gym10: source('G9 · Mathematik 10 (2026)', gymPortal),
  ep: source('GOS · Mathematik Einführungsphase (2014)', gosFiles + 'LP_Ma_EP_GOS_2014.pdf?__blob=publicationFile&v=3'),
  gk: source('GOS · Mathematik Grundkurs (2016, Stand 2020)',
    gosFiles + 'LP_Ma_GOS_HP_G-Kurs_2016_Stand_2019.pdf?__blob=publicationFile&v=4#page=11'),
  lk: source('GOS · Mathematik Leistungskurs (2019)', gosPortal),
  g8: source('GOS · Mathematik-Anpassung für das auslaufende G8 (2025)',
    gosFiles + 'LP_Anpassung_G8_MA_SekII.pdf?__blob=publicationFile&v=3'),
}

function area(id, label, focus = '', prerequisites = '', options) {
  const focusTags = focus ? focus.split(', ') : []
  return { id, label, focusTags, tags: focusTags.concat(prerequisites ? prerequisites.split(', ') : []), ...options }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function program(firstGrade, lastGrade, kind, editions, options) {
  return { firstGrade, lastGrade, kind, requireExplicitAreas: true, editions, ...options }
}

function atLevel(level, areas) {
  return areas.map(topic => ({ ...topic, level }))
}

function onlyLevel(level, areas) {
  return areas.map(topic => ({ ...topic, onlyLevel: level }))
}

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const derivatives = '05_Differentiation_und_Integration/01_Ableitungen'
const numbers = 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'
const numberLine = 'Zahlenstrahl, Zahlenverständnis'
const operations = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten'
const algebra = numbers + ', Terme, Äquivalenzumformung, Vorrangsregeln, Distributivgesetz'

// The IDs bound the exercise range and prerequisites beyond the topic tags.
const earlyNumberLine = tasks(arithmetic, 45, 46, 47, 48, 49, 50)
const additionWalls = tasks(arithmetic, 15, 17, 18)
const primaryGaps = [
  area('raum-form', 'Lagebeziehungen, Figuren, Körper und Symmetrie'),
  area('groessen', 'Größen und Messen · Geld, Zeit und Masse'),
  area('daten', 'Tabellen, Häufigkeiten, Kombinatorik und Zufall'),
]
const earlyPrimary = [...primaryGaps, area('muster', 'Muster und Strukturen')]
const latePrimary = [
  ...primaryGaps,
  area('muster', 'Additive Muster auf dem Hunderterfeld', 'Addition', 'Grundrechenarten',
    { taskIds: tasks(arithmetic, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164) }),
  area('laengen', 'Strecken in Längeneinheiten messen', 'Messen', 'Strecke', { taskIds: tasks(geometry, 11, 12) }),
]
const primary = program(1, 4, 'primar', [{
  since: 0,
  source: 'gs',
  bands: [
    band(1, 1, 'Klasse 1 · Ziele für 1–2, Auswahl nach Lernstand', 'S. 7–14', [
      area('rechnen', 'Addition und Subtraktion am Zahlenstrahl bis 20', 'Addition, Subtraktion',
        numberLine + ', Terme', { taskIds: earlyNumberLine }),
      area('zahlen', 'Zählen, Zahlen vergleichen und zerlegen'),
      ...earlyPrimary,
    ]),
    band(2, 2, 'Klasse 2 · Ziele bis Ende von Klasse 2', 'S. 7–14', [
      area('rechnen', 'Addition und Subtraktion bis 100', 'Addition, Subtraktion',
        numberLine + ', Terme', { taskIds: [...earlyNumberLine, ...additionWalls] }),
      area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 40) }),
      area('einmaleins', 'Einmaleins und zugehörige Umkehraufgaben'),
      ...earlyPrimary,
    ]),
    band(3, 3, 'Klasse 3 · Zahlenraum bis 1.000', 'S. 15–22', [
      area('rechnen', 'Rechenmauern und Rechenstrategien', operations, '',
        { taskIds: [...additionWalls, ...tasks(arithmetic, 19, 20, 21)] }),
      area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 36, 40) }),
      area('flaechen', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Fläche', 'Länge',
        { taskIds: tasks(geometry, 3, 4, 5) }),
      ...latePrimary,
    ]),
    band(4, 4, 'Klasse 4 · Zahlenraum bis 1.000.000', 'S. 23–31', [
      area('zahlen', 'Zahlen darstellen, ordnen und runden', numberLine + ', Runden', '',
        { taskIds: [...tasks(arithmetic, 36, 37, 38, 39, 40), ...tasks('01_Algebraische_Grundlagen/Runden', 1, 2, 3, 4)] }),
      area('schriftlich', 'Schriftlich addieren, subtrahieren und multiplizieren', 'Addition, Subtraktion, Multiplikation',
        'Grundrechenarten', { taskIds: tasks(arithmetic, 63, 64, 65, 66, 67, 68, 69, 70, 71, 121, 122, 123, 124, 125, 126) }),
      area('division', 'Schriftlich durch einstellige Divisoren teilen', 'Division', '',
        { taskIds: tasks(arithmetic, 72, 78, 79, 80, 81, 82, 83) }),
      area('sachaufgaben', 'Sachaufgaben zu Addition und Subtraktion', 'Sachaufgabe', 'Addition, Subtraktion, Grundrechenarten',
        { taskIds: tasks(arithmetic, 93, 94, 95, 96, 101, 102, 103, 104) }),
      area('flaechen', 'Flächeninhalt und Umfang mit Einheitsmaßen ermitteln', 'Rechteck, Fläche, Umfang', 'Länge',
        { taskIds: tasks(geometry, 3, 4, 5, 6, 7, 8) }),
      ...latePrimary,
    ]),
  ],
}])

const natural = area('natuerliche-zahlen', 'Natürliche Zahlen und Rechengesetze',
  numberLine + ', Runden, Überschlagen, ' + operations, 'Terme, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const divisibility = area('teilbarkeit', 'Teilbarkeit, Primzahlen, ggT und kgV', 'Teilbarkeiten, Primzahlen, ggT, kgV, Quersumme')
const fractionBasics = area('bruchvorstellungen', 'Einfache Bruchteile und ihre Darstellung')
const fractions = area('brueche', 'Brüche und Dezimalzahlen darstellen und berechnen', 'Bruchrechnung, Dezimalzahlen',
  'Kehrwert, Distributivgesetz, Vorrangsregeln, Runden, Sachaufgabe, ' + numberLine + ', ' + operations)
const integers = area('ganze-zahlen', 'Ganze Zahlen darstellen und ordnen', 'Ganze Zahlen, Negative Zahlen',
  'Zahlenstrahl, Zahlengerade, Betrag')
const rational = area('rationale-zahlen', 'Rationale Zahlen und Vorzeichenregeln', 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen',
  'Bruchrechnung, Dezimalzahlen, Vorrangsregeln, Zahlengerade, Betrag, ' + numberLine + ', ' + operations)
const units = area('groessen', 'Schätzen, messen und Größen umrechnen', 'Größen, Maßeinheit, Einheiten, Umrechnen, Messen',
  'Länge, Strecke, Zeit, Fläche, Volumen, Dezimalzahlen, Runden, Sachaufgabe')
const figures = area('figuren', 'Ebene Figuren, Symmetrie, Quader und Würfel',
  'Symmetrie, Rechteck, Parallele, Körper, Symmetrieachse, Quader, Würfel',
  'Fläche, Umfang, Volumen, Länge, Strecke, Messen, Winkel, Einheiten, Dezimalzahlen')
const angles = area('winkel', 'Winkel, Winkelbeziehungen und Koordinatensystem',
  'Winkel, Innenwinkelsatz, Koordinatensystem', 'Punkt, Dreiecke, Strecke, Messen')
const planar = area('ebene-figuren', 'Dreiecke und Vielecke · Flächen und Winkel',
  'Dreiecke, Parallelogramm, Trapez, Innenwinkelsatz', 'Winkel, Rechteck, Umfang, Fläche, Länge, Strecke, Einheiten, Dezimalzahlen')
const constructions = area('abbildungen', 'Grundkonstruktionen, Kongruenz und geometrische Abbildungen',
  'Kongruenz, Kongruenzsätze, Konstruktion, Spiegelung, Drehung', 'Dreiecke, Winkel, Symmetrie, Strecke')
const prisms = area('prismen', 'Prismen und Zylinder', 'Prisma, Zylinder',
  'Oberfläche, Volumen, Fläche, Einheiten, Länge, Dezimalzahlen')
const circle = area('kreis', 'Umfang und Flächeninhalt von Kreisen', 'Kreis, Kreisfläche',
  'Durchmesser, Radius, Umfang, Fläche, Einheiten, Länge, Dezimalzahlen')
const solids = area('koerper', 'Oberfläche und Volumen von Pyramide, Kegel und Kugel',
  'Pyramide, Kegel, Kugel', 'Oberfläche, Volumen, Fläche, Einheiten, Länge, Satz des Pythagoras, Dezimalzahlen')
const pythagoras = area('pythagoras', 'Satzgruppe des Pythagoras', 'Satz des Pythagoras, Kathetensatz, Höhensatz',
  'Dreiecke, Länge, Fläche, Wurzeln, Dezimalzahlen, Einheiten')
const similarity = area('strahlensaetze', 'Ähnlichkeit und Strahlensätze', 'Ähnlichkeit, Strahlensätze, Zentrische Streckung',
  'Dreiecke, Strecke, Länge, Bruchrechnung')
const trig = area('trigonometrie', 'Sinus, Kosinus und Tangens am rechtwinkligen Dreieck', 'Trigonometrie, Sinus, Kosinus, Tangens',
  'Winkel, Dreiecke, Satz des Pythagoras, Länge, Einheiten, Dezimalzahlen')
const trigAdvanced = area('sinus-kosinussatz', 'Sinus- und Kosinussatz', 'Sinussatz, Kosinussatz',
  'Trigonometrie, Sinus, Kosinus, Dreiecke, Winkel, Dezimalzahlen')
const sine = area('sinusfunktionen', 'Trigonometrische Funktionen, Bogenmaß und periodische Vorgänge',
  'Sinusfunktion, Kosinusfunktion, Bogenmaß, Periodizität', 'Funktionsgraph, Parameter, Definitionsbereich, Wertebereich')
const data = area('daten', 'Daten, Diagramme und statistische Kenngrößen',
  'Daten, Häufigkeit, Diagramm, Säulendiagramm, Kreisdiagramm, arithmetisches Mittel, Median, Spannweite',
  'Statistik, Prozente, Bruchrechnung, Dezimalzahlen, Tabelle')
const chance = area('zufall', 'Einstufige Zufallsexperimente und Laplace-Wahrscheinlichkeit', 'Wahrscheinlichkeit, Laplace',
  'Ergebnis, Ereignis, Gegenereignis, Bruchrechnung, Prozent, Dezimalzahlen')
const trees = area('baum', 'Mehrstufige Zufallsexperimente und Pfadregeln', 'Baumdiagramm, Pfadregeln',
  'Wahrscheinlichkeit, Ergebnis, Ereignis, Gegenereignis, Bruchrechnung, Prozent, Dezimalzahlen')
const percent = area('prozent', 'Prozentrechnung und prozentuale Veränderungen', 'Prozent, Prozente, Prozentrechnung',
  'Dreisatz, Proportionalität, Bruchrechnung, Dezimalzahlen, Sachaufgabe, Runden, ' + operations)
const interest = area('zinsen', 'Zinsrechnung', 'Zinsrechnung, Zinsen', 'Prozent, Prozente, Dezimalzahlen, Runden')
const compoundInterest = area('zinseszins', 'Zinseszins und Finanzierungsmodelle', 'Zinseszins',
  'Zinsrechnung, Zinsen, Prozent, Prozente, Dezimalzahlen, Runden, Potenzen')
const proportion = area('zuordnungen', 'Proportionale und antiproportionale Zuordnungen',
  'Proportional, Antiproportional, Dreisatz', 'Zuordnung, beliebige Zuordnung, Funktionsgraph, Tabelle, Bruchrechnung, Sachaufgabe, ' + operations)
const terms = area('terme', 'Terme und lineare Gleichungen', 'Terme, Äquivalenzumformung', algebra)
const identities = area('binomische-formeln', 'Produkte von Termen und binomische Formeln', 'Binomische Formeln, Ausmultiplizieren',
  'Faktorisieren, Faktorisierung, ' + algebra)
const linear = area('linear', 'Lineare Funktionen, Steigung und Achsenabschnitte', 'Lineare Funktionen, Lineare Funktion',
  'Funktionsgraph, Steigung, Steigungsdreieck, Nullstellen, Schnittpunkt, Punkt, Wertetabelle, Koordinatensystem, ' + algebra)
const linearBasic = area('linear', 'Lineare Funktionen · Punkte, Tabellen und Graphen', 'Lineare Funktionen, Lineare Funktion',
  'Funktionsgraph, Punkt, Wertetabelle, Koordinatensystem, Steigung, Steigungsdreieck, ' + algebra,
  { taskIds: tasks('04_Funktionen/03_Lineare_Funktionen', 1, 2, 3, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20) })
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme',
  'Gleichungssysteme', 'Lineare Funktionen, Schnittpunkt, ' + algebra)
const quadratic = area('quadratisch', 'Quadratische Funktionen und Gleichungen',
  'Quadratische Funktionen, Quadratische Ergänzung, Scheitelpunkt, pq-Formel, Quadratische Gleichungen',
  'Funktionsgraph, Nullstellen, Diskriminante, Wurzeln, ' + algebra)
const roots = area('quadratwurzeln', 'Reelle Zahlen und Quadratwurzeln', 'Wurzeln, Quadratwurzeln, Reelle Zahlen', numbers)
const approximation = area('naeherungsverfahren', 'Heron-Verfahren und Intervallschachtelung',
  'Heron-Verfahren, Intervallschachtelung', 'Wurzeln, Runden')
const powers = area('potenzen', 'Potenzen, Wurzeln und Rechengesetze', 'Potenzen, Wurzeln, Potenzgesetze',
  numbers + ', Wurzelgesetze, Zehnerpotenzen')
const powerFunctions = area('potenzfunktionen', 'Potenz- und Wurzelfunktionen',
  'Potenzfunktionen, Wurzelfunktion', 'Potenzen, Wurzeln, Funktionsgraph, Definitionsbereich, Wertebereich, Symmetrie')
const exponential = area('exponentialfunktionen', 'Exponentialfunktionen und Wachstumsprozesse',
  'Exponentialfunktion, Exponentialfunktionen, exponentielles Wachstum, Zerfall', 'Funktionsgraph, Potenzen, ' + numbers)
const logarithms = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmus, Logarithmen',
  'Exponentialfunktionen, Potenzen, ' + numbers)

const gemLevels = [
  { id: 'g', label: 'G · Grundebene (Hauptschulabschluss)', previousLabel: 'G · Grundkurs (Hauptschulabschluss)', lastGrade: 9 },
  { id: 'e', label: 'E · Erweiterungsebene (Mittlerer Bildungsabschluss)', previousLabel: 'E · Erweiterungskurs (Mittlerer Bildungsabschluss)' },
  { id: 'a', label: 'A · Aufbauebene (Vorbereitung auf die Oberstufe)', previousLabel: 'A · Aufbaukurs (Vorbereitung auf die Oberstufe)' },
]
const gem56 = [natural, fractionBasics, figures, units, angles, data,
  area('muster', 'Muster und Strukturen'), area('zufall-grundvorstellungen', 'Zufall einschätzen und beschreiben')]
const gem78 = [rational, fractions, proportion, terms, percent, interest, angles, planar, circle, constructions, data, chance,
  ...atLevel('e', [identities, prisms])]
const gemLinear = [...onlyLevel('g', [linearBasic]), ...atLevel('e', [linear])]
const gem9G = [percent, interest, compoundInterest, proportion, terms, roots, pythagoras, planar, prisms, solids, data, chance]
const gemEA = [roots, powers, systems, quadratic, exponential, logarithms, pythagoras, similarity, circle, trig, solids, data, trees]
const gemAdvanced = atLevel('a', [trigAdvanced, powerFunctions])
const gemLevelsSince = { 7: 2025, 8: 2025, 9: 2025, 10: 2026 }

const gemOrientation = program(5, 6, 'sek1', [
  { sinceByGrade: { 5: 2025, 6: 2025 }, source: 'gem56', bands: [
    band(1, 2, 'Klassen 5–6 · gemeinsame Orientierungsphase', 'Alle Themenfelder', gem56),
    band(2, 2, 'Klasse 6 · ganze Zahlen', 'Rechnen und Zahlvorstellungen', [integers]),
  ] },
  { since: 0, source: 'gem56Old', bands: [
    band(1, 2, 'Klassen 5–6 · gemeinsame Orientierungsphase', 'Alle Themenfelder', gem56),
  ] },
])
const gemMiddle = program(7, 8, 'sek1', [
  { sinceByGrade: { 7: 2025, 8: 2025 }, source: 'gem78', bands: [
    band(1, 2, 'Klassen 7–8 · G/E nach Unterrichtsstand', 'Alle Themenfelder', gem78),
    band(2, 2, 'Klasse 8 · lineare Funktionen bei entsprechendem Lernstand', 'Zuordnungen und Funktionen, S. 20', gemLinear),
  ] },
  { since: 0, source: 'gem78Old', bands: [
    band(1, 2, 'Klassen 7–8 · G/E nach Unterrichtsstand', 'Alle Themenfelder', gem78),
    band(2, 2, 'Klasse 8 · lineare Funktionen im E-Kurs', 'Zuordnungen und Funktionen, S. 68–69', atLevel('e', [linear])),
  ] },
], { levels: gemLevels.slice(0, 2), levelFrom: 7, levelLabelsSinceByGrade: gemLevelsSince })

function gemLeavingEdition(source, gSource, followUp = []) {
  return {
    source,
    sourcesByLevel: { g: gSource },
    bands: [
      band(1, 1, 'Klasse 9 · Themen nach Anforderungsniveau', 'Themenfelder nach Unterrichtsstand', [
        ...onlyLevel('g', gem9G), ...atLevel('e', gemEA), ...gemAdvanced, ...followUp,
      ]),
      band(2, 2, 'Klassen 9–10 · E/A nach Unterrichtsstand', 'Alle Themenfelder 9–10 E/A', [
        ...gemEA, ...gemAdvanced,
      ]),
    ],
  }
}

const gemLeaving = program(9, 10, 'sek1', [
  { sinceByGrade: { 9: 2026, 10: 2026 }, ...gemLeavingEdition('gemEA', 'gem9G', gemLinear.map(topic => ({
    ...topic, label: topic.label + ' · falls in Klasse 8 zurückgestellt',
  }))) },
  { since: 0, ...gemLeavingEdition('gemEAOld', 'gem9GOld') },
], { levels: gemLevels, levelFrom: 9, levelLabelsSinceByGrade: gemLevelsSince })

function gymLower(grade, source, areas, validity) {
  return program(grade, grade, 'sek1', [{
    since: 0,
    source,
    bands: [band(1, 1, 'Klasse ' + grade + ' · Sekundarstufe I', 'Themenfelder der Klassenstufe', areas)],
  }], { gradeLabels: ['Sekundarstufe I'], ...validity })
}

const gym8 = [terms, identities, linear, planar, prisms, circle, constructions]
const gym9 = [systems, roots, approximation, pythagoras, quadratic, similarity]
const twoWayTables = area('vierfeldertafeln', 'Vierfeldertafeln und Verknüpfungen von Ereignissen',
  'Vierfeldertafel', 'Wahrscheinlichkeit, Statistik, Häufigkeit, Prozente, Bruchrechnung, Dezimalzahlen, Tabelle')
const cavalieri = area('cavalieri', 'Prinzip von Cavalieri')
const otherNumberSystems = area('zahlensysteme', 'Zahlensysteme · Vertiefung im Informatikzweig', 'Dualsystem, Zahlensysteme', '', { optional: true })
const logic = area('aussagenlogik', 'Aussagenlogik · Vertiefung im Informatikzweig', 'Aussagenlogik', '', { optional: true })
const g9Lower = {
  gymG9Year5: gymLower(5, 'gym56', [natural, figures, units, angles, data, fractionBasics,
    area('dualsystem', 'Dualsystem und Stellenwertsysteme', 'Dualsystem, Zahlensysteme')], { firstEntryYear: 2023 }),
  gymG9Year6: gymLower(6, 'gym56', [fractions, divisibility, integers, circle, figures, angles, data], { firstEntryYear: 2023 }),
  gymG9Year7: gymLower(7, 'gym7', [rational, terms, proportion, constructions, angles, percent, interest, chance], { firstEntryYear: 2023 }),
  gymG9Year8: gymLower(8, 'gym8', [...gym8, otherNumberSystems, logic], { firstEntryYear: 2024 }),
  gymG9Year9: gymLower(9, 'gym9', gym9, { firstEntryYear: 2025 }),
  gymG9Year10: gymLower(10, 'gym10', [trig, trigAdvanced, powers, powerFunctions, trees, twoWayTables, exponential, solids, cavalieri, sine],
    { firstEntryYear: 2026 }),
}

const polynomial = area('ganzrational', 'Ganzrationale Funktionen und ihre Eigenschaften',
  'Polynomfunktion, Polynomfunktionen, Quadratische Funktionen',
  'Funktionsgraph, Nullstellen, Symmetrie, Verhalten, Definitionsbereich, Wertebereich, Potenzen, Wurzeln, ' + algebra)
const sequences = area('grenzwerte', 'Zahlenfolgen und Grenzwerte', 'Folgen, Grenzwerte',
  'Explizite Darstellung, Rekursion, Potenzen, Terme, Definitionsbereich')
const continuity = area('stetigkeit', 'Grenzwerte und Stetigkeit von Funktionen', 'Stetigkeit, Grenzwerte',
  'Definitionsbereich, Wertebereich, Funktionsgraph, Verhalten')
const derivative = area('ableitungen', 'Differenzenquotient, Ableitung und Potenz-, Summen- und Faktorregel',
  'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient', '',
  { taskIds: tasks(derivatives, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20) })
const extrema = area('extremwerte', 'Extrem- und Wendepunkte, Kurvendiskussion und Optimierung',
  'Extrempunkte, Extremwertaufgabe, Wendepunkte, Monotonie, Rekonstruktion, Tangentengleichung',
  'Ableitungen, Gleichungssysteme, Funktionsgraph, Potenzen, Wurzeln, ' + algebra)
const product = area('produktregel', 'Produktregel', 'Produktregel', 'Ableitungen',
  { taskIds: tasks(derivatives, 29, 30, 31, 32, 33, 34) })
const chain = area('kettenregel', 'Kettenregel bei verketteten Funktionen', 'Kettenregel', 'Ableitungen, Wurzeln, Produktregel',
  { taskIds: tasks(derivatives, 21, 22, 23, 24, 25, 26, 27, 28, 35, 36, 37, 38) })
const integral = area('integrale', 'Stammfunktionen, Integrale und Flächen', 'Integration, Stammfunktion, Untersumme, Obersumme',
  'Fläche, Grenzwerte, Potenzen, ' + numbers)
const vectors = area('vektoren', 'Vektoren und Vektoroperationen', 'Vektoren, Abstand',
  'Algebra, Betrag, Runden, Vorrangsregeln, Potenzen, Wurzeln, ' + numbers)
const scalar = area('skalarprodukt', 'Skalarprodukt, Betrag und Winkel von Vektoren', 'Skalarprodukt, Winkel zwischen Vektoren',
  'Vektoren, Betrag, Winkel, Abstand, Wurzeln, ' + numbers)
const analyticGeometry = area('raumgeometrie', 'Geraden und Ebenen im Raum, Lagebeziehungen und Abstände',
  'Vektorgerade, Vektorebene, Abstandsberechnung, Schnittwinkel',
  'Vektoren, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Skalarprodukt, Gleichungssysteme, ' + numbers)
const crossProduct = area('vektorprodukt', 'Vektor- und Spatprodukt', 'Vektorprodukt, Kreuzprodukt, Spatprodukt',
  'Vektoren, Skalarprodukt, Volumen, Algebra, Betrag, Runden, Potenzen, Wurzeln, Vorrangsregeln')
const conditional = area('bedingte-wahrscheinlichkeit', 'Bedingte Wahrscheinlichkeit, Unabhängigkeit und Vierfeldertafeln',
  'Bedingte Wahrscheinlichkeit, Vierfeldertafel, Unabhängigkeit', 'Wahrscheinlichkeit, Baumdiagramm, Bruchrechnung, Prozent')
const randomVariables = area('zufallsgroessen', 'Zufallsgrößen, Erwartungswert und Standardabweichung',
  'Erwartungswert, Varianz, Standardabweichung', 'Wahrscheinlichkeit, Binomialverteilung, Häufigkeit, Histogramm')
const bernoulli = area('bernoulli', 'Bernoulli-Experimente, Bernoulli-Ketten und Kombinatorik',
  'Bernoulli-Kette, Binomialkoeffizient, Fakultät', 'Baumdiagramm, Wahrscheinlichkeit, Bruchrechnung')
const binomial = area('binomial', 'Binomialverteilung', 'Binomialverteilung, Binomialkoeffizient',
  'Bernoulli-Kette, Erwartungswert, Standardabweichung, Varianz, Fakultät, Baumdiagramm, Wahrscheinlichkeit, Bruchrechnung')
const normal = area('normalverteilung', 'Stetige Zufallsgrößen und Normalverteilung', 'Normalverteilung',
  'Erwartungswert, Standardabweichung')
const hypothesis = area('hypothesentests', 'Hypothesentests und Fehlerwahrscheinlichkeiten',
  'Hypothesentest, Signifikanztest', 'Binomialverteilung, Wahrscheinlichkeit')
const induction = area('induktion', 'Vollständige Induktion', 'Vollständige Induktion')

const epAreas = [sine, prisms, solids, cavalieri, exponential, logarithms, compoundInterest, sequences,
  continuity, polynomial, derivative, extrema]
const adjustedEp = [sine, prisms, solids, cavalieri, exponential, logarithms,
  { ...compoundInterest, label: 'Zinseszins als Beispiel für diskretes Wachstum' },
  { ...sequences, label: 'Arithmetische und geometrische Folgen · fakultativ', optional: true },
  { ...continuity, label: 'Stetigkeit und Grenzwerte anschaulich' },
  polynomial, derivative, extrema]
const pending = 'Neue GOS-VO · Übungsangebot nach zuletzt veröffentlichter Mathematikfassung'

function entryBand(areas, label = 'Einführungsphase', pages = 'Themenfelder der Einführungsphase') {
  return band(1, 1, label, pages, areas)
}

const regularEp = program(11, 11, 'sek2', [
  { since: 2027, source: 'ep', bands: [entryBand(epAreas, pending + ' · Einführungsphase', 'Mathematikplan für die neue GOS im Lehrplanportal noch offen')] },
  { since: 0, source: 'ep', bands: [entryBand(epAreas)] },
], { gradeLabels: ['Einführungsphase'] })
const g8Ep = program(10, 10, 'sek2', [
  { since: 2024, source: 'g8', bands: [entryBand(adjustedEp, 'Einführungsphase · auslaufendes G8', 'G8-Anpassung S. 2 · ergänzt den Lehrplan 2014')] },
  { since: 0, source: 'ep', bands: [entryBand(epAreas, 'Einführungsphase · auslaufendes G8')] },
], { gradeLabels: ['Einführungsphase'], lastEntryYear: 2025 })
const specialEp = program(10, 10, 'sek2', [
  { since: 0, source: 'ep', bands: [entryBand(epAreas, 'Einführungsphase · Übergangsangebot 2026/27')] },
], { gradeLabels: ['Einführungsphase'], firstEntryYear: 2026, lastEntryYear: 2026 })
const g8Year9 = program(9, 9, 'sek1', [
  { since: 2024, source: 'gym9Adjusted', bands: [
    band(1, 1, 'Klasse 9 · Anpassung für auslaufendes G8', 'Themenfelder der Anpassung, S. 18–19',
      [similarity, trig, trigAdvanced, quadratic, trees, conditional, powers, powerFunctions]),
  ] },
  { since: 0, source: 'gym9Old', bands: [
    band(1, 1, 'Klasse 9 · historische Übungsauswahl', 'Themenbereiche der Sekundarstufe I',
      [quadratic, roots, pythagoras, similarity, data, trees]),
  ] },
], { gradeLabels: ['Sekundarstufe I'], lastEntryYear: 2024 })

const upperLevels = [
  { id: 'gk', label: 'Grundkurs (GK)' },
  { id: 'lk', label: 'Leistungskurs (LK)' },
]
const gkChain = area('kettenregel-linear', 'Kettenregel mit linearer innerer Funktion',
  'Kettenregel', 'Ableitungen, Wurzeln', { taskIds: tasks(derivatives, 21, 22, 23, 24) })
const geometryUpper = [vectors, scalar, analyticGeometry, crossProduct]
const firstHp = [polynomial, derivative, extrema, product, chain, sine, powerFunctions,
  integral, ...geometryUpper, chance, trees, conditional, bernoulli]
const secondHp = [exponential, logarithms, randomVariables, binomial,
  ...atLevel('lk', [normal, hypothesis])]
const adjustedFirstHp = firstHp.filter(topic => topic.id !== 'kettenregel').concat(
  onlyLevel('gk', [gkChain]), onlyLevel('lk', [chain]))
const changingTopics = [
  area('pflicht-kreis-kugel', 'Wechselnde Themen · Kreis und Kugel', 'Kreis, Kugel', 'Radius, Durchmesser, Fläche, Volumen'),
  area('pflicht-gebrochen-rational', 'Wechselnde Themen · gebrochenrationale Funktionen',
    'Gebrochen rationale Funktionen, Polstelle', 'Definitionsbereich, Wertebereich, Verhalten, Funktionsgraph, Grenzwerte'),
  { ...logarithms, id: 'pflicht-ln', label: 'Wechselnde Themen · Vertiefung der ln-Funktion' },
  { ...induction, label: 'Wechselnde Themen im LK · vollständige Induktion', onlyLevel: 'lk' },
].map(topic => ({ ...topic, optional: true }))

function mainPhaseBands(firstHalfTopics, lastHalfTopics, note, pages) {
  return [
    band(1, 1, 'Hauptphase 1–2' + note, pages || 'Hauptphase 1–2 · bereits unterrichtete Themen', firstHalfTopics),
    { ...band(2, 2, 'Hauptphase 3' + note, pages || 'Hauptphase 3 · ggf. fortgeführte Raumgeometrie',
      [...lastHalfTopics, ...geometryUpper.map(topic => ({ ...topic, optional: true }))]), term: 1 },
    { ...band(2, 2, 'Hauptphase 4' + note, pages || 'Hauptphase 4 · bereits unterrichtete Themen', lastHalfTopics), term: 2 },
  ]
}

function mainPhase(firstGrade, options) {
  const base = { source: 'gk', sourcesByLevel: { lk: 'lk' } }
  const regularTopics = secondHp.concat(changingTopics)
  const regularBands = mainPhaseBands(firstHp, regularTopics, '')
  const editions = firstGrade === 11
    ? [
      { since: 2025, ...base, bands: regularBands },
      { since: 2023, source: 'g8', bands: mainPhaseBands(adjustedFirstHp, secondHp, ' · G8-Anpassung',
        'G8-Anpassung ab S. 3 · GK 2016 bzw. LK 2019 für Abitur 2025 und 2026') },
    ]
    : [{ since: 2028, ...base, bands: mainPhaseBands(firstHp, regularTopics, ' · ' + pending,
      'Mathematikpläne für die neue GOS im Lehrplanportal noch offen') }]
  return program(firstGrade, firstGrade + 1, 'sek2', [
    ...editions,
    { since: 0, ...base, bands: regularBands },
  ], {
    gradeLabels: ['Hauptphase 1–2', 'Hauptphase 3–4'],
    levels: upperLevels,
    levelFrom: firstGrade,
    termLabels: [['Hauptphase 1', 'Hauptphase 2'], ['Hauptphase 3', 'Hauptphase 4']],
    ...options,
  })
}

function buildSaarlandCurriculum() {
  const regularUpper = ['gosEp', 'gosHp']
  return {
    jurisdiction: 'DE-SL',
    label: 'Saarland',
    source: 'scripts/saarland-curriculum.cjs',
    schoolYearBeforeGrade: true,
    planThroughSchoolYear: 2030,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      gemeinschaftsschule: {
        label: 'Gemeinschaftsschule',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'sek1', label: 'Sekundarstufe I', programs: ['gemOrientation', 'gemMiddle', 'gemLeaving'] },
          { id: 'oberstufe-eigen', label: 'Eigene gymnasiale Oberstufe', programs: regularUpper },
          { id: 'oberstufe-verbund', label: 'Gymnasiale Oberstufe im Verbund', programs: regularUpper },
        ],
      },
      gymnasium: {
        label: 'Gymnasium',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'g9', label: 'G9 · neunjähriges Gymnasium', programs: [...Object.keys(g9Lower), 'g9Ep', 'g9Hp'] },
          { id: 'g8', label: 'G8 · auslaufendes achtjähriges Gymnasium', programs: ['gymG8Year8', 'gymG8Year9', 'g8Ep', 'g8Hp'] },
          { id: 'uebergang-2026', label: 'Übergangsangebot 2026/27 · Einführungsphase und weiterlaufende G8-Hauptphase',
            programs: ['specialEp', 'specialHp'] },
          { id: 'oberstufenangebot', label: 'Oberstufengymnasium oder Oberstufenverbund · Einstieg in 11', programs: regularUpper },
        ],
      },
      beruflichesGymnasium: {
        label: 'Berufliches Oberstufengymnasium',
        branchLabel: 'Fachrichtung',
        branches: [
          { id: 'wirtschaft', label: 'Wirtschaft', programs: regularUpper },
          { id: 'technik', label: 'Technik', programs: regularUpper },
          { id: 'gesundheit-soziales', label: 'Gesundheit und Soziales', programs: regularUpper },
          { id: 'informatik', label: 'Informatik', programs: regularUpper },
        ],
      },
    },
    programs: {
      grundschule: primary,
      gemOrientation,
      gemMiddle,
      gemLeaving,
      ...g9Lower,
      gymG8Year8: gymLower(8, 'gym8Old', gym8, { lastEntryYear: 2023 }),
      gymG8Year9: g8Year9,
      g8Ep,
      g8Hp: mainPhase(11, { lastEntryYear: 2026 }),
      specialEp,
      specialHp: mainPhase(11, { firstEntryYear: 2027, lastEntryYear: 2027 }),
      gosEp: regularEp,
      gosHp: mainPhase(12),
      g9Ep: { ...regularEp, firstEntryYear: 2027 },
      g9Hp: mainPhase(12, { firstEntryYear: 2028 }),
    },
  }
}

module.exports = { buildSaarlandCurriculum }

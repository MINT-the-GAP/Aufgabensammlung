const plans = 'https://www.bildung-lsa.de/files/'
const sources = {
  gs2019: {
    title: 'Sachsen-Anhalt · Fachlehrplan Mathematik Grundschule (2019)',
    url: plans + '7c5f6ff122fa27b7eb9822ab54ee6396/lp_gs_mathe_01_08_2019.pdf',
  },
  gs2026: {
    title: 'Sachsen-Anhalt · Fachlehrplan Mathematik Grundschule (2026)',
    url: plans + '7c5f6ff122fa27b7eb9822ab54ee6396/FLP_GS_Mathe_LT_01082026.pdf',
  },
  sek2019: {
    title: 'Sachsen-Anhalt · Fachlehrplan Mathematik Sekundarschule (2019)',
    url: plans + '164f3f97e3adf65ff6f44685dd9e1ced/lp_sks_mathe_01_08_2019.pdf',
  },
  gemeinschaft: {
    title: 'Sachsen-Anhalt · Fachliche Orientierung Mathematik Gemeinschaftsschule',
    url: plans + '0cf06e8b1aa571c799b255202ea18103/Fachliche_Orientierung_Mathe.pdf',
  },
  igs: {
    title: 'Sachsen-Anhalt · Mathematik an der IGS · Fachlehrpläne Sekundarschule und Gymnasium',
    url: 'https://mb.sachsen-anhalt.de/fileadmin/Bibliothek/Landesjournal/Bildung_und_Wissenschaft/Erlasse/Unterrichtsorganisation_an_den_Gesamtschulen.pdf',
  },
  gym2022: {
    title: 'Sachsen-Anhalt · Fachlehrplan Mathematik Gymnasium (2022)',
    url: plans + 'b45de329c361a40a2f0a7211902d5815/FLP_Mathe_Gym_010822_swd.pdf',
  },
  bgy2022: {
    title: 'Sachsen-Anhalt · Fachlehrplan Mathematik Berufliches Gymnasium (2022)',
    url: plans + '308f909353050418d21ccd637b6a40c0/FLP_Mathe_BGym_010822_swd.pdf',
  },
}

function area(id, label, tags = '', taskIds) {
  return { id, label, tags: tags ? tags.split(', ') : [], ...(taskIds && { taskIds }) }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function program(firstGrade, lastGrade, kind, source, bands, options) {
  return { firstGrade, lastGrade, kind, requireExplicitAreas: true, editions: [{ since: 0, source, bands }], ...options }
}

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const derivativeFolder = '05_Differentiation_und_Integration/01_Ableitungen'
const arithmeticTags = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Zahlenstrahl, Zahlenverständnis, Terme, Sachaufgabe'
const rationalTags = 'Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'

const earlyPractice = [
  area('zahlen', 'Zählen, Zahlzerlegungen und Stellenwerte bis 100'),
  area('raum-form', 'Lagebeziehungen, Figuren und Körper'),
  area('groessen', 'Größen schätzen, vergleichen und messen'),
  area('muster', 'Muster, Beziehungen und Zählprobleme'),
  area('daten', 'Erste Tabellen und zufällige Ereignisse'),
]
const firstYearTasks = tasks(arithmetic, 45, 46, 47, 48, 49, 50)
const secondYearTasks = firstYearTasks.concat(tasks(arithmetic, 15, 17, 18))
const numberLineAndRounding = area('zahlen', 'Natürliche Zahlen darstellen und runden',
  'Zahlenstrahl, Zahlenverständnis, Runden',
  tasks(arithmetic, 8, 36, 37, 38, 39, 40).concat(tasks('01_Algebraische_Grundlagen/Runden', 1, 2, 3, 4)))
const figureMeasures = area('rechteck', 'Flächeninhalt und Umfang mit Einheitsflächen und Strecken ermitteln',
  'Rechteck, Länge, Fläche, Umfang', tasks(geometry, 3, 4, 5, 6, 7, 8))
const laterPractice = [
  numberLineAndRounding,
  figureMeasures,
  ...earlyPractice.filter(topic => topic.id !== 'zahlen' && topic.id !== 'daten'),
  area('daten', 'Daten auswerten, kombinieren und Gewinnchancen vergleichen'),
  area('teilbarkeit', 'Teilbarkeit, Vielfache und Primzahlen'),
]

function primaryBands(revised) {
  const earlyPages = revised ? 'S. 16–21' : 'S. 6–15, Schuljahrgang 2'
  const laterPages = revised ? 'S. 22–27' : 'S. 6–15, Schuljahrgang 4'
  const writingDivision = revised
    ? area('schriftliche-division', 'Schriftliche Division · einfache Aufgaben', 'Division', tasks(arithmetic, 72, 78, 79))
    : area('schriftliche-division', 'Schriftliche Division mit einstelligem Divisor oder Zehnervielfachen', 'Division',
      tasks(arithmetic, 72, 78, 79, 80, 81, 82, 83))
  const secondYearPractice = earlyPractice.map(topic => topic.id === 'zahlen'
    ? { ...topic, tags: ['Zahlenstrahl', 'Zahlenverständnis'], taskIds: tasks(arithmetic, 40) }
    : topic)
  return [
    band(1, 1, 'Schuleingangsphase · Ende Jahrgang 2', earlyPages, [
      area('rechnen', 'Addieren und Subtrahieren am Zahlenstrahl', arithmeticTags, firstYearTasks),
      ...earlyPractice,
    ]),
    band(2, 2, 'Schuleingangsphase · Ende Jahrgang 2', earlyPages, [
      area('rechnen', 'Addieren und Subtrahieren bis 100', arithmeticTags, secondYearTasks),
      ...secondYearPractice,
    ]),
    band(3, 3, 'Jahrgänge 3–4', laterPages, [
      area('rechnen', 'Kopfrechnen und Rechenstrategien', arithmeticTags,
        secondYearTasks.concat(tasks(arithmetic, 19, 20, 21, 151, 152))),
      ...laterPractice,
    ]),
    band(4, 4, 'Jahrgänge 3–4', laterPages, [
      area('rechnen', 'Addition, Subtraktion und Multiplikation im erweiterten Zahlenraum', arithmeticTags,
        tasks(arithmetic, 63, 64, 65, 66, 67, 68, 69, 70, 71, 93, 94, 95, 96, 97, 98, 121, 122, 123, 124, 125, 126)),
      writingDivision,
      ...laterPractice,
    ]),
  ]
}

const primary = program(1, 4, 'primar', 'gs2019', primaryBands(false), {
  editions: [
    { sinceByGrade: { 1: 2026, 2: 2026, 3: 2026, 4: 2026 }, source: 'gs2026', bands: primaryBands(true) },
    { since: 0, source: 'gs2019', bands: primaryBands(false) },
  ],
})

const naturalNumbers = area('natuerliche-zahlen', 'Natürliche Zahlen, Rechenregeln und Teilbarkeit',
  arithmeticTags + ', Vorrangsregeln, Distributivgesetz, Potenzen, Teilbarkeiten, ggT, kgV, Quersumme, Runden, Überschlagen')
const fractions = area('bruchrechnung', 'Brüche und Dezimalbrüche darstellen und berechnen',
  'Bruchrechnung, Dezimalzahlen, Addition, Subtraktion, Multiplikation, Division, Kehrwert, Zahlenverständnis, Zahlenstrahl, Vorrangsregeln, Sachaufgabe, Distributivgesetz, Runden')
const quantities = area('groessen', 'Mit Größen rechnen und Maßeinheiten umwandeln',
  'Einheiten, Länge, Masse, Zeit, Fläche, Volumen, Bruchrechnung, Dezimalzahlen, Runden, Messen')
const terms = area('terme', 'Terme umformen und lineare Gleichungen lösen',
  'Terme, Grundrechenarten, Vorrangsregeln, Äquivalenzumformung, Distributivgesetz, Einheiten, Sachaufgabe, ' + rationalTags)
const inequalities = area('ungleichungen', 'Ungleichungen lösen', 'Ungleichungen, Äquivalenzumformung, Mengen, Distributivgesetz, Sachaufgabe, ' + rationalTags)
const patterns = area('zuordnungen', 'Zuordnungen, direkte und indirekte Proportionalität',
  'Zuordnung, Proportional, Antiproportional, beliebige Zuordnung, Eindeutigkeit, Tabelle, Koordinatensystem, Punkt, Stelle')
const triangles = area('dreiecke', 'Winkelbeziehungen und Dreiecke untersuchen', 'Winkel, Winkelbeziehungen, Dreiecke, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen, Koordinatensystem, Punkt, Konstruktion, SSS, Kongruenz, Messen')
const quadrilaterals = area('vierecke', 'Eigenschaften und Flächen von Vierecken', 'Vierecke, Rechteck, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen, Koordinatensystem, Punkt')
const cuboids = area('quader', 'Umfang, Flächeninhalt und Volumen', 'Rechteck, Quader, Länge, Fläche, Umfang, Volumen, Einheiten, Dezimalzahlen, Strecke, Messen')
const geometryBasics = area('geometrie', 'Geometrische Grundbegriffe, Lagebeziehungen und Symmetrie', 'Lagebeziehung, Koordinatensystem, Punkt, Stelle, Strecke, Achsenspiegelung, Punktspiegelung, Verschiebung')
const data = area('kennwerte', 'Daten, arithmetisches Mittel und Spannweite', 'arithmetisches Mittel, Häufigkeit, Spannweite, Tabelle')
const descriptive = area('haeufigkeiten', 'Häufigkeitsverteilungen und ausgewählte Kenngrößen',
  'Häufigkeit, arithmetisches Mittel, Median, Spannweite, Modus, Quartil, Boxplot, Histogramm')
const practice = area('aufgabenpraktikum', 'Aufgabenpraktikum mit vernetzten Sachproblemen')
const rationalNumbers = area('rationale-zahlen', 'Rationale Zahlen und Rechengesetze',
  rationalTags + ', Addition, Subtraktion, Multiplikation, Division, Distributivgesetz, Vorrangsregeln, Kehrwert, Betrag, Signum, Zahlenstrahl, Periodizität')
const percent = area('prozent', 'Prozentrechnung und Diagramme', 'Prozent, Dezimalzahlen, Bruchrechnung')
const interest = area('zinsen', 'Zinsrechnung')
const circle = area('kreis', 'Umfang und Fläche von Kreisen und Kreisfiguren', 'Kreis')
const solids = area('koerper', 'Darstellen und Berechnen von Prismen und Zylindern',
  'Prisma, Zylinder, Quader, Körpernetze, Volumen, Fläche, Länge, Einheiten, Dezimalzahlen')
const pythagoras = area('pythagoras', 'Rechtwinklige Dreiecke und Satz des Pythagoras',
  'Satz des Pythagoras, Dreiecke, Rechteck, Wurzeln, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen')
const pythagorasExtended = area('satzgruppe', 'Höhen- und Kathetensatz', 'Höhensatz, Kathetensatz, Satz des Pythagoras, Wurzeln')
const linear = area('linear', 'Lineare Funktionen, Nullstellen und Schnittpunkte',
  'Lineare Funktionen, Funktionsgraph, Nullstellen, Schnittpunkt, Dreiecke, Fläche, ' + rationalTags)
const chances = area('wahrscheinlichkeit', 'Zufallsversuche und Wahrscheinlichkeiten', 'Häufigkeit, Chance, Wahrscheinlichkeit, Bruchrechnung')
const trees = area('baumdiagramm', 'Mehrstufige Zufallsversuche und Pfadregeln', 'Baumdiagramm, Wahrscheinlichkeit, Häufigkeit, Bruchrechnung')
const linearSystems = area('gleichungssysteme', 'Lineare Gleichungssysteme', 'Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Lineare Funktionen, Funktionsgraph, Schnittpunkt, Bruchrechnung, Negative Zahlen, Sachaufgabe')
const binomialFormula = area('binomische-formeln', 'Termumformungen und binomische Formeln', 'Binomische Formeln, Terme, Distributivgesetz, Vorrangsregeln, ' + rationalTags)
const powers = area('potenzen', 'Potenzen und Potenzgesetze', 'Potenzen, Wurzeln, Bruchrechnung, Dezimalzahlen, Negative Zahlen, Mengen, Vorrangsregeln')
const growth = area('wachstum', 'Potenzfunktionen und Wachstumsprozesse', 'Potenzfunktionen, Exponentialfunktionen, Wachstum, Potenzen, Funktionsgraph')
const pyramids = area('pyramiden', 'Pyramiden und zusammengesetzte Körper',
  'Pyramide, Volumen, Fläche, Länge, Einheiten')
const similarity = area('aehnlichkeit', 'Ähnlichkeit und Maßstabsänderungen', 'Ähnlichkeit, Strahlensätze, Maßstab')
const trigonometry = area('trigonometrie', 'Trigonometrie in Dreiecken', 'Trigonometrie, Winkel, Dreiecke, Länge, Wurzeln')
const quadratic = area('quadratisch', 'Quadratische Gleichungen und Funktionen',
  'Quadratische Funktionen, Scheitelpunktsform, Parameterform quadratischer Funktionen, Quadratische Ergänzung, Binomische Formeln, Gemischte Darstellungsformen, Lineare Funktionen, Funktionsgraph, Nullstellen, Schnittpunkt, Gleichungssysteme, ' + rationalTags)
const sine = area('sinus', 'Sinusfunktion und Periodizität', 'Sinusfunktion, Periodizität')
const volume = area('volumen', 'Berechnungen an Kegeln, Kugeln und zusammengesetzten Körpern',
  'Kegel, Kugel, Pyramide, Volumen, Fläche, Einheiten')
const logarithms = area('logarithmen', 'Potenzen und Logarithmen', 'Logarithmen, Potenzen, Wurzeln, Bruchrechnung, Negative Zahlen')

const sekEarly = [naturalNumbers, terms, fractions, quantities, geometryBasics, cuboids, triangles, patterns, data, practice]
const sekMiddle = [rationalNumbers, percent, interest, terms, quadrilaterals, circle, solids, pythagoras, linear, chances, practice]
const realschuleMiddle = [...sekMiddle, binomialFormula]
const hauptschuleEnd = [powers, terms, pyramids, linearSystems, growth, descriptive, practice]
const realschuleEnd = [...hauptschuleEnd, binomialFormula, quadratic, sine, trigonometry, similarity, volume, trees]
const gymEarly = [...sekEarly, inequalities, quadrilaterals]
const gymExtensions = [inequalities, powers, similarity, pythagorasExtended, trees,
  area('ereignisse', 'Ereignisse mit Mengen und Vierfeldertafeln darstellen', 'Mengen, Vereinigung, Durchschnitt, Vierfeldertafel')]
const gymMiddle = [...realschuleMiddle, ...gymExtensions]
const gymNinth = [logarithms, quadratic, trigonometry, descriptive, practice]

const vectors = area('vektoren', 'Vektorrechnung, Skalarprodukt und Vektorprodukt',
  'Vektoren, Algebra, Skalarprodukt, Vektorprodukt, Betrag, Potenzen, Vorrangsregeln, Abstand, Negative Zahlen, Wurzeln, Dezimalzahlen, Runden')
const functions = area('funktionen', 'Funktionsklassen, Parameter und Umkehrfunktionen',
  'Polynomfunktion, Potenzfunktionen, Exponentialfunktionen, Wurzeln, Logarithmus, Logarithmen, Quadratische Funktionen, Funktionsgraph, Funktionssymmetrie, Definitionsbereich, Wertebereich, Nullstellen, Parameter, Periodizität, Sinusfunktion, Kosinusfunktion, Verhalten, Grenzwerte, Gebrochen rationale Funktionen, Polstelle, ' + rationalTags)
const randomVariables = area('zufallsgroessen', 'Diskrete Zufallsgrößen und ihre Kenngrößen',
  'Erwartungswert, Standardabweichung, Varianz, Wahrscheinlichkeit, Häufigkeit')
const entryTopics = [functions, vectors, linearSystems, randomVariables, practice]
const bgyEntryTopics = [...entryTopics, terms, inequalities, binomialFormula, logarithms, descriptive]

const upperLevels = [
  { id: 'ga', label: 'Grundlegendes Anforderungsniveau (gAN)' },
  { id: 'ea', label: 'Erhöhtes Anforderungsniveau (eAN)' },
]
const advanced = topic => ({ ...topic, level: 'ea' })
const upperTopics = [
  area('grenzwerte', 'Grenzwerte, Stetigkeit und Veränderungsraten', 'Grenzwerte, Stetigkeit, Verhalten, Definitionsbereich, Wertebereich, Differenzenquotient, Differentialquotient, Folgen'),
  area('ableitungen', 'Differentialrechnung und Produktregel', 'Ableitungen, grafisches Ableiten, Produktregel, Differenzenquotient, Differentialquotient, Tangentengleichung, Extrempunkte, Wendepunkte, Monotonie'),
  area('extremwert', 'Extremalprobleme und funktionsbezogene Modelle', 'Extremwertaufgabe, Ableitungen, Rekonstruktion, Gleichungssysteme'),
  area('integralrechnung', 'Stammfunktionen, bestimmte Integrale, Flächen und Bestände', 'Integration, Stammfunktion, Untersumme, Obersumme, Grenzwerte'),
  area('geraden-ebenen', 'Geraden, Ebenen, Lagebeziehungen, Winkel und Abstände', 'Vektorgerade, Vektorebene, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Schnittpunkt, Gleichungssysteme, Abstandsberechnung, Schnittwinkel'),
  area('kreisgleichungen', 'Analytische Beschreibung von Kreisen und Lagebeziehungen'),
  area('bedingt', 'Bedingte Wahrscheinlichkeit, Vierfeldertafeln und Unabhängigkeit', 'bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Vierfeldertafel, Kontingenztafel, Wahrscheinlichkeit, Baumdiagramm, Häufigkeit, Chance'),
  area('binomial', 'Binomialverteilung und Kenngrößen', 'Binomialverteilung, Binomialkoeffizient, Fakultät, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Baumdiagramm, Bruchrechnung'),
  area('konfidenzintervalle', 'Konfidenzintervalle und Schätzungen', 'Konfidenzintervall, Stichprobe'),
  advanced(area('kettenregel', 'Kettenregel bei einfachen Verkettungen', 'Kettenregel, Ableitungen, Produktregel, Logarithmus')),
  advanced(area('ableitungen-logarithmus', 'Logarithmusfunktionen und Produkte ableiten', 'Ableitungen, Produktregel, Logarithmus')),
  advanced(area('scharen', 'Funktionenscharen, Ortskurven und Newtonverfahren', 'Funktionsschar, Ortskurve, Newtonverfahren')),
  advanced(area('integralrechnung-vertieft', 'Lineare Substitution und Rotationsvolumen', 'Integration, Stammfunktion, Rotationskörper, Substitution')),
  advanced(area('raumgeometrie-vertieft', 'Schnitt zweier Ebenen und Lagebeziehungen zwischen Kreisen')),
  advanced(area('normalverteilung', 'Normalverteilung und ihre Kenngrößen', 'Normalverteilung, Erwartungswert, Standardabweichung')),
  advanced(area('hypothesentests', 'Hypothesentests und Fehlerwahrscheinlichkeiten', 'Hypothesentest, Signifikanztest')),
  practice,
]

// These exercise files require procedures or function classes that their generic tags do not distinguish.
const specialisedDerivativeTasks = tasks(derivativeFolder, 10, 11, 12, 13, 14, 23, 24, 27, 28, 35, 36, 38,
  44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54)

function qualification(firstGrade, source, pages) {
  return program(firstGrade, firstGrade + 1, 'sek2', source, [
    band(1, 2, 'Qualifikationsphase · Jahrgänge ' + firstGrade + '–' + (firstGrade + 1), pages, upperTopics),
  ], {
    levels: upperLevels, levelFrom: firstGrade, gradeLabels: ['Qualifikationsphase, 1. Jahr', 'Qualifikationsphase, 2. Jahr'],
    taskIdsByArea: {
      kettenregel: tasks(derivativeFolder, 21, 22, 25, 26, 29, 30, 31, 32, 33, 34, 37, 41, 42, 43),
      'ableitungen-logarithmus': tasks(derivativeFolder, 39, 40),
    },
    excludedTaskIds: specialisedDerivativeTasks,
  })
}

const gymEntryLabel = 'Einführungsphase'
const igsLevels = [
  { id: 'g', label: 'Grundkurs (G-Kurs)' },
  { id: 'e', label: 'Erweiterungskurs (E-Kurs)' },
]
const gemeinschaftLevels = [
  { id: 'gemeinsam', label: 'Gemeinsamer Unterricht' },
  { id: 'gymnasial', label: 'Gymnasial orientierte Angebote' },
]

function onLevel(areas, level) {
  return areas.map(topic => ({ ...topic, level }))
}

const programs = {
  grundschule: primary,
  sek56: program(5, 6, 'sek1', 'sek2019', [
    band(1, 2, 'Gemeinsamer Unterricht · Jahrgänge 5–6', 'S. 21–30', sekEarly),
  ]),
  hs: program(7, 9, 'sek1', 'sek2019', [
    band(1, 2, 'Hauptschulabschluss · Jahrgänge 7–8', 'S. 47–55', sekMiddle),
    band(3, 3, 'Hauptschulabschluss · Jahrgang 9', 'S. 56–61', hauptschuleEnd),
  ]),
  rs: program(7, 10, 'sek1', 'sek2019', [
    band(1, 2, 'Realschulabschluss · Jahrgänge 7–8', 'S. 31–39', realschuleMiddle),
    band(3, 4, 'Realschulabschluss · Jahrgänge 9–10', 'S. 40–46', realschuleEnd),
  ]),
  hs9: program(9, 9, 'sek1', 'sek2019', [
    band(1, 1, 'Hauptschulabschluss · Jahrgang 9', 'S. 56–61', hauptschuleEnd),
  ]),
  rs910: program(9, 10, 'sek1', 'sek2019', [
    band(1, 2, 'Realschulabschluss · Jahrgänge 9–10', 'S. 40–46', realschuleEnd),
  ]),
  gemeinschaft78: program(7, 8, 'sek1', 'gemeinschaft', [
    band(1, 2, 'Gemeinschaftsschule · Jahrgänge 7–8', 'S. 3–9', [
      ...realschuleMiddle, ...onLevel(gymExtensions, 'gymnasial'),
    ]),
  ], { levels: gemeinschaftLevels, levelFrom: 7 }),
  igs79: program(7, 9, 'sek1', 'igs', [
    band(1, 2, 'Fachleistungskurse · Jahrgänge 7–8', 'Nr. 4.4 und 6.1, Fachlehrplan Sekundarschule S. 31–39 und 47–55', [
      ...sekMiddle, ...onLevel([binomialFormula, ...gymExtensions], 'e'),
    ]),
    band(3, 3, 'Fachleistungskurse · Jahrgang 9', 'Nr. 4.4 und 6.1, Fachlehrplan Sekundarschule S. 40–46 und 56–61', [
      ...hauptschuleEnd, ...onLevel(
        [binomialFormula, quadratic, sine, trigonometry, similarity, volume, trees, logarithms], 'e'),
    ]),
  ], { levels: igsLevels, levelFrom: 7 }),
  igs10: program(10, 10, 'sek1', 'sek2019', [
    band(1, 1, 'Jahrgang 10 · Unterricht zum Realschulabschluss', 'S. 40–46, Versetzungsverordnung § 9 Abs. 7', realschuleEnd),
  ]),
  gym58: program(5, 8, 'sek1', 'gym2022', [
    band(1, 2, 'Gymnasialer Bildungsgang · Jahrgänge 5–6', 'S. 35–42', gymEarly),
    band(3, 4, 'Gymnasialer Bildungsgang · Jahrgänge 7–8', 'S. 43–49', gymMiddle),
  ]),
  gym9: program(9, 9, 'sek1', 'gym2022', [
    band(1, 1, 'Gymnasialer Bildungsgang · Jahrgang 9', 'S. 50–52', gymNinth),
  ]),
  gym10: program(10, 10, 'sek2', 'gym2022', [
    band(1, 1, 'Einführungsphase · Jahrgang 10', 'S. 53–56', entryTopics),
  ], { gradeLabels: [gymEntryLabel] }),
  lang11: program(11, 11, 'sek2', 'gym2022', [
    band(1, 1, 'Einführungsphase · Jahrgang 11', 'S. 53–56', entryTopics),
  ], { gradeLabels: [gymEntryLabel] }),
  bgy11: program(11, 11, 'bg', 'bgy2022', [
    band(1, 1, 'Berufliches Gymnasium · Einführungsphase · Jahrgang 11', 'S. 28–32', bgyEntryTopics),
  ], { gradeLabels: [gymEntryLabel] }),
  gymq11: qualification(11, 'gym2022', 'S. 57–70'),
  gymq12: qualification(12, 'gym2022', 'S. 57–70'),
  bgyq12: qualification(12, 'bgy2022', 'S. 33–47'),
}

const sekBranches = [
  { id: 'gemeinsam', label: 'Gemeinsamer Unterricht · Jahrgänge 5–6', programs: ['sek56'] },
  { id: 'hs', label: 'Hauptschulabschlussbezogener Unterricht', programs: ['hs'] },
  { id: 'rs', label: 'Realschulabschlussbezogener Unterricht', programs: ['rs'] },
]
const gymUpperPath = ['gym9', 'gym10', 'gymq11']
const gymPath = ['gym58', ...gymUpperPath]

function buildSachsenAnhaltCurriculum() {
  return {
    jurisdiction: 'DE-ST',
    label: 'Sachsen-Anhalt',
    firstSchoolYear: 2024,
    source: 'scripts/sachsen-anhalt-curriculum.cjs',
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      sekundarschule: { label: 'Sekundarschule', branchLabel: 'Bildungsgang', branches: sekBranches },
      gemeinschaftsschule: {
        label: 'Gemeinschaftsschule',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'gemeinsam', label: 'Gemeinsamer Unterricht · Jahrgänge 5–8', programs: ['sek56', 'gemeinschaft78'] },
          { id: 'hs', label: 'Hauptschulabschluss ab Jahrgang 9', programs: ['hs9'] },
          { id: 'rs', label: 'Realschulabschluss ab Jahrgang 9', programs: ['rs910'] },
          { id: 'gymnasial', label: 'Gymnasialzweig ab Jahrgang 9 (falls eingerichtet)', programs: gymUpperPath },
          { id: 'oberstufe13', label: 'Eigene Oberstufe · Jahrgänge 11–13 (falls eingerichtet)', programs: ['lang11', 'gymq12'] },
        ],
      },
      igs: {
        label: 'Integrierte Gesamtschule (IGS)',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'integriert', label: 'Integrierter Bildungsgang · Jahrgänge 5–13', programs: ['sek56', 'igs79', 'igs10', 'lang11', 'gymq12'] },
          { id: 'gymnasial', label: 'Gymnasialzweig ab Jahrgang 9 (falls eingerichtet)', programs: gymUpperPath },
        ],
      },
      kgs: {
        label: 'Kooperative Gesamtschule (KGS)',
        branchLabel: 'Schulzweig',
        branches: [
          ...sekBranches.map(branch => ({ ...branch, label: 'Sekundarschulzweig · ' + branch.label })),
          { id: 'gymnasial', label: 'Gymnasialzweig', programs: gymPath },
        ],
      },
      gymnasium: { label: 'Gymnasium', programs: gymPath },
      bgy: { label: 'Berufliches Gymnasium', programs: ['bgy11', 'bgyq12'] },
    },
    programs,
  }
}

module.exports = { buildSachsenAnhaltCurriculum }

const ministry = 'https://kultus.hessen.de/sites/kultus.hessen.de/files/'
const sources = {
  gs: { title: 'Hessen · Kerncurriculum Mathematik Primarstufe (2011)', url: ministry + '2021-06/kc_mathematik_prst_2011.pdf' },
  hs: { title: 'Hessen · Kerncurriculum Mathematik Hauptschule (2011)', url: ministry + '2021-07/kerncurriculum_mathematik_hauptschule.pdf' },
  rs: { title: 'Hessen · Kerncurriculum Mathematik Realschule (2011)', url: ministry + '2021-07/kerncurriculum_mathematik_realschule.pdf' },
  gym: { title: 'Hessen · Kerncurriculum Mathematik Gymnasium, Sekundarstufe I (2011)', url: ministry + '2021-07/kerncurriculum_mathematik_gymnasium.pdf' },
  igs: { title: 'Hessen · Kerncurricula Mathematik Sekundarstufe I',
    url: 'https://kultus.hessen.de/unterricht/kerncurricula-und-lehrplaene/kerncurricula/sekundarstufe-i-kerncurricula' },
  kcgo2016: { title: 'Hessen · KCGO Mathematik · Ausgabe 2016', url: ministry + '2024-11/kcgo-mathematik_2016.pdf' },
  kcgo2024: { title: 'Hessen · KCGO Mathematik · Ausgabe 2024', url: ministry + '2025-10/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf' },
}

function area(id, label, focus = '', prerequisites = '', options) {
  const focusTags = focus ? focus.split(', ') : []
  const tags = focusTags.concat(prerequisites ? prerequisites.split(', ') : [])
  return { id, label, tags, focusTags, ...options }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function program(firstGrade, lastGrade, kind, source, bands, options) {
  return { firstGrade, lastGrade, kind, requireExplicitAreas: true, editions: [{ since: 0, source, bands }], ...options }
}

function onLevel(level, areas) {
  return areas.map(topic => ({ ...topic, level }))
}

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const derivatives = '05_Differentiation_und_Integration/01_Ableitungen'
const arithmeticTags = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten'
const numberTags = 'Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'

const firstAddition = tasks(arithmetic, 45, 46, 47, 48, 49, 50)
const additionWalls = tasks(arithmetic, 15, 17, 18)
const placeValue = 'Zahlenstrahl, Zahlenverständnis'
const primaryFigures = area('raum-form', 'Lagebeziehungen, Figuren und Körper')
const primaryMeasures = area('groessen', 'Größen vergleichen · Geld, Zeit, Längen und Masse')
const primaryPatterns = area('muster', 'Muster, Beziehungen und Folgen')
const primaryData = area('daten', 'Tabellen, Kombinatorik und Zufall')
const primaryEarly = [primaryFigures, primaryMeasures, primaryPatterns, primaryData]
const primaryLater = [
  primaryFigures, primaryMeasures, primaryData,
  area('muster', 'Additive Muster auf dem Hunderterfeld', 'Addition', 'Grundrechenarten',
    { taskIds: tasks(arithmetic, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164) }),
  area('messen', 'Streckenlängen in Einheiten messen', 'Messen', 'Strecke', { taskIds: tasks(geometry, 11, 12) }),
]
const primary = program(1, 4, 'primar', 'gs', [
  band(1, 1, 'Schuleingangsphase · Orientierung für Jahrgang 1', 'S. 18–21', [
    area('rechnen', 'Addieren und subtrahieren am Zahlenstrahl bis 20', 'Addition, Subtraktion',
      placeValue + ', Terme', { taskIds: firstAddition }),
    ...primaryEarly,
  ]),
  band(2, 2, 'Schuleingangsphase · Orientierung bis Ende Jahrgang 2', 'S. 18–21', [
    area('rechnen', 'Addieren und subtrahieren bis 100', 'Addition, Subtraktion',
      placeValue + ', Terme', { taskIds: [...firstAddition, ...additionWalls] }),
    area('zahlen', 'Zahlen darstellen und vergleichen', placeValue, '', { taskIds: tasks(arithmetic, 40) }),
    area('einmaleins', 'Erste Einmaleinsaufgaben und ihre Umkehrungen'),
    ...primaryEarly,
  ]),
  band(3, 3, 'Jahrgänge 3–4 · Auswahl nach Unterrichtsstand', 'S. 18–21', [
    area('rechnen', 'Rechenmauern und Rechenstrategien', arithmeticTags, '',
      { taskIds: [...additionWalls, ...tasks(arithmetic, 19, 20, 21)] }),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', placeValue, '', { taskIds: tasks(arithmetic, 36, 40) }),
    area('rechteck', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Fläche', 'Länge',
      { taskIds: tasks(geometry, 3, 4, 5) }),
    ...primaryLater,
  ]),
  band(4, 4, 'Jahrgänge 3–4 · Auswahl nach Unterrichtsstand', 'S. 18–21', [
    area('zahlen', 'Natürliche Zahlen im erweiterten Zahlenraum darstellen und runden', placeValue + ', Runden', '',
      { taskIds: [...tasks(arithmetic, 8, 36, 37, 38, 39, 40), ...tasks('01_Algebraische_Grundlagen/Runden', 1, 2, 3, 4)] }),
    area('schriftlich', 'Schriftlich addieren, subtrahieren und multiplizieren', 'Addition, Subtraktion, Multiplikation',
      'Grundrechenarten', { taskIds: tasks(arithmetic, 63, 64, 65, 66, 67, 68, 69, 70, 71, 121, 122, 123, 124, 125, 126) }),
    area('division', 'Schriftlich durch einstellige Divisoren teilen', 'Division', '',
      { taskIds: tasks(arithmetic, 72, 78, 79, 80, 81, 82, 83) }),
    area('sachaufgaben', 'Sachaufgaben zu Addition und Subtraktion', 'Sachaufgabe', 'Addition, Subtraktion, Grundrechenarten',
      { taskIds: tasks(arithmetic, 93, 94, 95, 96, 101, 102, 103, 104) }),
    area('rechteck', 'Flächeninhalt und Umfang mit Einheitsmaßen ermitteln', 'Rechteck, Fläche, Umfang', 'Länge',
      { taskIds: tasks(geometry, 3, 4, 5, 6, 7, 8) }),
    ...primaryLater,
  ]),
])

const naturalNumbers = area('natuerliche-zahlen', 'Natürliche Zahlen, Rechenregeln und Teilbarkeit',
  'Zahlenverständnis, Zahlenstrahl, Teilbarkeiten, ggT, kgV, Quersumme, Runden, Überschlagen, ' + arithmeticTags,
  'Terme, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const fractions = area('brueche', 'Brüche und Dezimalzahlen darstellen und berechnen', 'Bruchrechnung, Dezimalzahlen',
  'Kehrwert, Zahlenstrahl, Zahlenverständnis, Distributivgesetz, Vorrangsregeln, Runden, Sachaufgabe, ' + arithmeticTags)
const quantities = area('groessen', 'Größen, Maßeinheiten und Maßstab', 'Einheiten, Messen, Maßstab',
  'Länge, Strecke, Masse, Zeit, Fläche, Volumen, Bruchrechnung, Dezimalzahlen, Runden')
const figures = area('grundfiguren', 'Grundfiguren, Symmetrie und einfache Körper',
  'Achsenspiegelung, Drehsymmetrie, Würfel, Quader, Körpernetze, Rechteck, Vierecke',
  'Strecke, Messen, Länge, Fläche, Umfang, Volumen, Einheiten, Lagebeziehung, Koordinatensystem, Punkt, Stelle')
const coordinates = area('koordinaten', 'Koordinaten und Figuren im Koordinatensystem', 'Koordinatensystem',
  'Stelle, Punkt, Strecke, Lagebeziehung, Negative Zahlen, Ganze Zahlen, Dezimalzahlen')
const data = area('daten', 'Daten darstellen, Häufigkeiten und Kenngrößen bestimmen',
  'Häufigkeit, arithmetisches Mittel, Median, Spannweite, Diagramm, Boxplot, Quartil', 'Tabelle, Dezimalzahlen, Bruchrechnung')
const rational = area('rationale-zahlen', 'Rationale Zahlen und Rechengesetze',
  'Negative Zahlen, Ganze Zahlen, Bruchrechnung, Dezimalzahlen, Betrag, Signum',
  arithmeticTags + ', Zahlenverständnis, Zahlenstrahl, Distributivgesetz, Vorrangsregeln, Kehrwert, Periodizität')
const terms = area('terme', 'Terme und lineare Gleichungen', 'Terme, Gleichungen, Äquivalenzumformung',
  'Distributivgesetz, Vorrangsregeln, Sachaufgabe, ' + numberTags)
const inequalities = area('ungleichungen', 'Ungleichungen lösen', 'Ungleichungen',
  'Äquivalenzumformung, Mengen, Distributivgesetz, Sachaufgabe, ' + numberTags)
const binomialFormula = area('binomische-formeln', 'Binomische Formeln und weiterführende Termumformungen',
  'Binomische Formeln', 'Äquivalenzumformung, Distributivgesetz, Terme, ' + numberTags)
const percent = area('prozent', 'Prozentrechnung und Anteile', 'Prozent', 'Dezimalzahlen, Bruchrechnung, Sachaufgabe')
const interest = area('zinsen', 'Zinsrechnung')
const proportion = area('zuordnungen', 'Zuordnungen, Proportionalität und Dreisatz', 'Zuordnung, Proportional, Antiproportional, beliebige Zuordnung',
  'Eindeutigkeit, Koordinatensystem, Stelle, Punkt, Tabelle, Sachaufgabe, Einheiten')
const planeGeometry = area('ebene-geometrie', 'Dreiecke und Vierecke konstruieren und berechnen',
  'Dreiecke, Vierecke, Rechteck, Winkel, Winkelbeziehungen, Konstruktion, SSS, Kongruenz',
  'Länge, Strecke, Fläche, Umfang, Einheiten, Messen, Koordinatensystem, Punkt, Dezimalzahlen')
const prisms = area('prismen', 'Prismen und Zylinder darstellen und berechnen', 'Prisma, Zylinder, Quader, Körpernetze',
  'Volumen, Fläche, Länge, Einheiten, Dezimalzahlen')
const solids = area('koerper', 'Pyramiden, Kegel und Kugeln darstellen und berechnen', 'Pyramide, Kegel, Kugel',
  'Volumen, Fläche, Länge, Einheiten, Dezimalzahlen, Körpernetze')
const probability = area('zufall', 'Einfache Zufallsexperimente und Wahrscheinlichkeiten', 'Wahrscheinlichkeit, Chance',
  'Häufigkeit, Bruchrechnung')
const trees = area('baumdiagramm', 'Mehrstufige Zufallsexperimente und Pfadregeln', 'Baumdiagramm',
  'Wahrscheinlichkeit, Häufigkeit, Chance, Bruchrechnung')
const conditional = area('bedingt', 'Bedingte Wahrscheinlichkeit, Vierfeldertafeln und Unabhängigkeit',
  'bedingte Wahrscheinlichkeit, Vierfeldertafel, Kontingenztafel',
  'unbedingte Wahrscheinlichkeit, Wahrscheinlichkeit, Baumdiagramm, Häufigkeit, Chance, Bruchrechnung')
const linear = area('linear', 'Lineare Funktionen, Nullstellen und Schnittpunkte', 'Lineare Funktionen',
  'Funktionsgraph, Nullstellen, Schnittpunkt, ' + numberTags)
const quadratic = area('quadratisch', 'Quadratische Funktionen und quadratische Gleichungen',
  'Quadratische Funktionen, Quadratische Gleichungen, Quadratische Ergänzung, Scheitelpunkt, pq-Formel',
  'Funktionsgraph, Nullstellen, Wurzeln, Äquivalenzumformung, ' + numberTags)
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme', 'Gleichungssysteme',
  'Lineare Funktionen, Äquivalenzumformung, Vektoren, ' + numberTags)
const pythagoras = area('pythagoras', 'Satz des Pythagoras und rechtwinklige Dreiecke', 'Satz des Pythagoras',
  'Dreiecke, Rechteck, Wurzeln, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen')
const similarity = area('aehnlichkeit', 'Ähnlichkeit, zentrische Streckung und Strahlensätze',
  'Ähnlichkeit, zentrische Streckung, Strahlensätze', 'Dreiecke, Länge, Einheiten')
const circle = area('kreis', 'Umfang und Flächeninhalt von Kreisen', 'Kreis', 'Länge, Fläche, Umfang, Einheiten, Dezimalzahlen')
const trig = area('trigonometrie', 'Trigonometrie', 'Trigonometrie, Sinus, Kosinus, Tangens',
  'Winkel, Dreiecke, Länge, Einheiten, Dezimalzahlen, Satz des Pythagoras')
const powers = area('potenzen', 'Potenzen, Wurzeln und Rechengesetze', 'Potenzen, Wurzeln, Potenzgesetze', numberTags)
const exponential = area('wachstum', 'Exponentielles Wachstum und Exponentialfunktionen',
  'Exponentialfunktion, Exponentialfunktionen, exponentielles Wachstum, Wachstum, Zerfall', 'Funktionsgraph, Potenzen, ' + numberTags)
const logarithms = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmus, Logarithmen',
  'Exponentialfunktion, Exponentialfunktionen, Potenzen, ' + numberTags)

const introductionToMappings = area('zuordnungen-grundlagen', 'Grundvorstellungen zu Zuordnungen und ihren Darstellungen',
  'Zuordnung, Eindeutigkeit', 'Koordinatensystem, Tabelle, Stelle, Punkt')
const early = [naturalNumbers, fractions, figures, quantities, coordinates, introductionToMappings, data, probability]
const middle = [rational, terms, percent, interest, proportion, planeGeometry, prisms, data, probability]
const middleRs = [binomialFormula, linear, trees, circle]
const middleGym = [powers]
const endHs = [terms, proportion, percent, interest, quantities, pythagoras, similarity, circle, prisms, solids, data, probability, trees]
const endRs = [linear, inequalities, quadratic, systems, powers, trig, exponential]
const endGym = [logarithms, conditional]
const levelsTwo = [{ id: 'g', label: 'Grundkurs (G-Kurs)' }, { id: 'e', label: 'Erweiterungskurs (E-Kurs)' }]
const levelsThree = [{ id: 'c', label: 'C-Kurs' }, { id: 'b', label: 'B-Kurs' }, { id: 'a', label: 'A-Kurs' }]
const internalLevels = levels => levels.map(level => ({ ...level, label: level.id.toUpperCase() + '-Niveau' }))
const igsStarts = [
  { id: '7.1', label: 'Jahrgang 7 · regulärer Beginn', grade: 7, term: 1 },
  { id: '5.2', label: 'Jahrgang 5 · 2. Halbjahr', grade: 5, term: 2 },
  { id: '6.1', label: 'Jahrgang 6 · 1. Halbjahr', grade: 6, term: 1 },
  { id: '6.2', label: 'Jahrgang 6 · 2. Halbjahr', grade: 6, term: 2 },
  { id: '7.2', label: 'Jahrgang 7 · 2. Halbjahr', grade: 7, term: 2 },
  { id: '8.1', label: 'Jahrgang 8', grade: 8, term: 1 },
]

function lower(firstGrade, lastGrade, source, earlyTopics, middleTopics, endTopics, options) {
  const offset = firstGrade - 1
  const pages = source === 'hs' ? 'Abschnitt 7.3, S. 25–28' : 'Abschnitt 7.3, S. 26–29'
  const groups = [
    band(5 - offset, 6 - offset, 'Schwerpunkte für Jahrgänge 5–6', pages, earlyTopics),
    band(7 - offset, 8 - offset, 'Schwerpunkte für Jahrgänge 7–8', pages, middleTopics),
    band(9 - offset, 10 - offset, source === 'hs' ? 'Jahrgang 9 · Hauptschulabschluss' : 'Doppeljahrgang 9–10',
      pages, endTopics),
  ].filter(group => group.end >= 1 && group.start <= lastGrade - offset)
  return program(firstGrade, lastGrade, 'sek1', source, groups, options)
}

function hs(firstGrade = 5, lastGrade = 9) {
  return lower(firstGrade, lastGrade, 'hs', early, middle, endHs)
}

function rs(firstGrade = 5, lastGrade = 10) {
  return lower(firstGrade, lastGrade, 'rs', early, [...middle, ...middleRs], [...endHs, ...endRs])
}

function gymLower(lastGrade) {
  return lower(5, lastGrade, 'gym', early, [...middle, ...middleRs, ...middleGym], [...endHs, ...endRs, ...endGym])
}

function igs(levels) {
  const middleExtended = onLevel(levels[1].id, middleRs)
  const endExtended = onLevel(levels[1].id, endRs)
  const upperLevel = levels.at(-1).id
  const pages = 'Abschnitt 7.3 der Bildungsgänge · § 27 HSchG und § 34 VOBGM'
  return program(5, 10, 'sek1', 'igs', [
    band(1, 2, 'Gemeinsame Inhalte 5–6 mit Vertiefung nach Anspruchsebene', pages, [
      ...early, ...onLevel(upperLevel, [proportion, planeGeometry]),
    ]),
    band(3, 4, 'Doppeljahrgang 7–8 · Fachleistungsdifferenzierung nach Schulkonzept', pages, [
      ...middle, ...middleExtended, ...onLevel(upperLevel, middleGym),
    ]),
    band(5, 6, 'Doppeljahrgang 9–10 · Fachleistungsdifferenzierung nach Schulkonzept', pages, [
      ...endHs, ...endExtended, ...onLevel(upperLevel, endGym),
    ]),
  ], { levels, differentiationStarts: igsStarts })
}

const upperLevels = [
  { id: 'gk', label: 'Grundkurs (grundlegendes Niveau)' },
  { id: 'lk', label: 'Leistungskurs (erhöhtes Niveau)' },
]
const numericPrerequisites = numberTags + ', Potenzen, Wurzeln'
const entryFunctions = area('e1-funktionen', 'E.1 Funktionen und ihre Darstellung',
  'Lineare Funktionen, Quadratische Funktionen, Quadratische Ergänzung, Polynomfunktion, Funktionsgraph',
  'Scheitelpunkt, Definitionsbereich, Wertebereich, Funktionssymmetrie, Nullstellen, Schnittpunkt, ' + numericPrerequisites)
const entryDerivative = area('e2-ableitung', 'E.2 Änderungsraten und Ableitungsbegriff', 'Ableitungen, grafisches Ableiten',
  '', { taskIds: tasks(derivatives, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20) })
const entryApplications = area('e3-anwendungen', 'E.3 Ableitung anwenden · Monotonie und Extremwerte',
  'Extrempunkte, Extremwertaufgabe, Wendepunkte, Monotonie, Tangentengleichung',
  'Ableitungen, Funktionsgraph, Differenzenquotient, Differentialquotient, ' + numericPrerequisites)
const entryExponential = { ...exponential, id: 'e4-exponential', label: 'E.4 Exponentialfunktionen und Wachstum' }
const entryTrig = area('e5-trig', 'E.5 Trigonometrische Funktionen',
  'Sinusfunktion, Kosinusfunktion, Bogenmaß, Periodizität', 'Funktionsgraph, Parameter, Definitionsbereich, Wertebereich')
const derivativeRules = area('ableitungsregeln', 'Produkt- und Kettenregel', 'Produktregel, Kettenregel',
  'Ableitungen', { taskIds: tasks(derivatives, 21, 22, 25, 26, 29, 30, 31, 32, 33, 34, 37) })
const entryEquations = area('e-gleichungen', 'Weitere Verfahren zum Lösen von Gleichungen',
  'Quadratische Gleichungen, Gleichungssysteme, Nullstellen', 'Lineare Funktionen, Quadratische Funktionen, Äquivalenzumformung, ' + numericPrerequisites)
const sequences = area('e-folgen', 'Folgen und Reihen', 'Folgen, Reihen')
const entryCommon = [entryFunctions, entryDerivative, entryApplications, entryExponential, entryTrig]
const entryOld = [
  ...entryCommon, { ...derivativeRules, label: 'E.6 Weitere Ableitungsregeln · Produkt- und Kettenregel' },
  { ...entryEquations, label: 'E.7 ' + entryEquations.label, optional: true },
  { ...sequences, label: 'E.8 ' + sequences.label, optional: true },
]
const entryNew = [
  ...entryCommon, { ...derivativeRules, label: 'E.4/E.5 Ableitungsregeln bei Exponential- und trigonometrischen Funktionen' },
  { ...entryEquations, label: 'E.6 ' + entryEquations.label, optional: true },
  { ...sequences, label: 'E.7 ' + sequences.label, optional: true },
]

const integral = area('q1-integral', 'Q1.1 Einführung in die Integralrechnung', 'Integration, Stammfunktion, Untersumme, Obersumme',
  'Grenzwerte, Fläche, ' + numericPrerequisites)
const integralApplications = area('q1-integral-anwendungen', 'Q1.2 Anwendungen der Integralrechnung',
  'Integration, Stammfunktion, Integralmittelwert', 'Fläche, Grenzwerte, ' + numericPrerequisites)
const volume = area('q1-volumen', 'Q1.2 Rotationsvolumen · Leistungskurs', 'Rotationskörper',
  'Integration, Stammfunktion, Volumen', { level: 'lk' })
const q1Rules = { ...derivativeRules, id: 'q1-ableitungsregeln', label: 'Q1.3 Vertiefung der Differentialrechnung' }
const q1Growth = { ...exponential, id: 'q1-wachstum', label: 'Q1.3 Exponentielle und begrenzte Wachstumsmodelle' }
const q1Schar = area('q1-expschar', 'Q1.3 Exponentialfunktionen mit Parametern · Leistungskurs',
  'Funktionsschar, Exponentialfunktionen, Exponentialfunktion', 'Ableitungen, Kettenregel, Produktregel, Parameter, Logarithmus', { level: 'lk' })
const q1Approx = area('q1-approx', 'Q1.5 Approximation', 'Taylorentwicklung, lineare Approximation')
const q1MoreIntegral = area('q1-integral-weiter', 'Q1.6 Weitere Anwendungen der Integralrechnung', 'Integralmittelwert, Rotationskörper', 'Integration, Stammfunktion')
const methods = area('q1-methoden', 'Q1.4 Integrationsmethoden', 'Substitution, partielle Integration', 'Integration, Stammfunktion')
const differentialEquations = area('q1-dgl', 'Q1.5 Gewöhnliche Differentialgleichungen', 'Differentialgleichungen')
const q1Core = [integral, integralApplications, volume, q1Rules, q1Growth, q1Schar]

const q2Systems = { ...systems, id: 'q2-lgs', label: 'Q2.1 Lineare Gleichungssysteme' }
const q2Analysis = area('q2-analysis', 'Q2.1 Vertiefung der Analysis · einfache gebrochen rationale Funktionen und Wurzelfunktionen',
  'Gebrochen rationale Funktionen, Polstelle, Ableitungen, Wurzeln, Umkehrfunktion',
  'Kettenregel, Funktionsgraph, Nullstellen, Definitionsbereich, Wertebereich, ' + numberTags,
  { taskIds: tasks(derivatives, 10, 11, 12, 13, 23, 24)
    .concat(tasks('04_Funktionen/08_Gebrochen_rationale_Funktionen', 1)) })
const q2Logarithm = area('q2-logarithmus', 'Q2.1 Natürlicher Logarithmus und Verknüpfungen · Leistungskurs',
  'Logarithmus, Logarithmen', 'Ableitungen, Produktregel, Kettenregel, Potenzen, ' + numberTags,
  { level: 'lk', taskIds: tasks(derivatives, 39, 40, 41, 42, 43) })
const vectors = area('q2-vektoren', 'Q2.2 Vektoren, Abstände und Skalarprodukt',
  'Vektoren, Skalarprodukt', 'Abstand, Betrag, Runden, Algebra, Vorrangsregeln, ' + numericPrerequisites)
const planes = area('q2-geraden-ebenen', 'Q2.3 Geraden und Ebenen im Raum',
  'Vektorgerade, Vektorebene', 'Vektoren, Gleichungssysteme, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Abstandsberechnung, Schnittpunkt, Schnittwinkel, Skalarprodukt')
const advancedGeometry = area('q2-vektorprodukt', 'Q2.3 Vektorprodukt und Winkel · Leistungskurs',
  'Vektorprodukt, Schnittwinkel', 'Vektoren, Skalarprodukt, Algebra, Betrag, Vorrangsregeln, Vektorgerade, Vektorebene, ' + numericPrerequisites, { level: 'lk' })
const matrices = area('q2-matrizen-prozesse', 'Q2.4 Matrizen und Übergangsprozesse', 'Matrizen, Übergangsprozesse')
const transformations = area('q2-matrizen-abbildungen', 'Q2.5 Matrizen und lineare Abbildungen', 'Matrizen, lineare Abbildungen')
const geometryGk = area('q2-geometrie-gk', 'Q2.6 Vertiefung der Analytischen Geometrie · Grundkurs',
  'Abstandsberechnung, Schnittwinkel, Normalenform', 'Vektoren, Vektorgerade, Vektorebene, Lagebeziehung, Parameterform, Koordinatenform, Gleichungssysteme', { onlyLevel: 'gk' })

const q3Basics = { ...probability, id: 'q3-zufall', label: 'Q3.1 Grundlagen der Stochastik · Daten und Zufall' }
const q3Count = area('q3-kombinatorik', 'Q3.1 Kombinatorik', 'Fakultät, Binomialkoeffizient', 'Bruchrechnung')
const q3Combined = { ...conditional, id: 'q3-bedingt', label: 'Bedingte Wahrscheinlichkeit, Vierfeldertafeln und Pfadregeln' }
const q3Binomial = area('q3-binomial', 'Binomialverteilung und Kenngrößen',
  'Binomialverteilung, Binomialkoeffizient', 'Bernoulli-Kette, Erwartungswert, Standardabweichung, Varianz, Fakultät, Baumdiagramm, Wahrscheinlichkeit, Bruchrechnung')
const q3Normal = area('q3-normalverteilung', 'Normalverteilung · Leistungskurs', 'Normalverteilung',
  'Erwartungswert, Standardabweichung, Sigma-Regeln', { level: 'lk' })
const q3Test = area('q3-hypothesentest', 'Hypothesentests', 'Hypothesentest, Signifikanztest')
const q3Intervals = area('q3-intervalle', 'Prognose- und Konfidenzintervalle', 'Prognoseintervall, Konfidenzintervall, Stichprobe')
const q3OtherDistributions = area('q3-weitere', 'Q3.5 Statistik und weitere Verteilungen',
  'Hypergeometrische Verteilung, Regression', 'Erwartungswert, Baumdiagramm, Standardabweichung')

const family = area('funktionsscharen', 'Funktionenscharen', 'Funktionsschar, Funktionsscharen, Ortskurve',
  'Ableitungen, Kettenregel, Produktregel, Funktionsgraph, Parameter, Extrempunkte, Wendepunkte')
const q4Reasoning = area('q4-argumentieren', 'Argumentieren und Beweisen')
const q4ProblemSolving = area('q4-probleme', 'Problemlösen')
const q4Modeling = area('q4-modellieren', 'Modellieren')
const complex = area('q4-komplex', 'Komplexe Zahlen', 'Komplexe Zahlen')

function optional(topic, options) {
  return { ...topic, label: topic.label + ' · Wahlthemenfeld', optional: true, ...options }
}

function reclassified(topic, prefix) {
  return { ...topic, label: prefix + ' ' + topic.label }
}

const oldQualification = [
  [
    ...q1Core, reclassified(family, 'Q1.4'),
    optional(q1Approx, { choice: 'q1-weiteres-themenfeld' }),
    optional(q1MoreIntegral, { choice: 'q1-weiteres-themenfeld' }),
  ],
  [
    q2Systems, vectors, planes, advancedGeometry, geometryGk, { ...matrices, level: 'lk' },
    optional(transformations, { choice: 'q2-weiteres-themenfeld' }),
  ],
  [
    q3Basics, q3Count, reclassified(q3Combined, 'Q3.2'), reclassified(q3Binomial, 'Q3.3'), reclassified(q3Normal, 'Q3.3'),
    reclassified(q3Test, 'Q3.4'), optional(reclassified(q3Intervals, 'Q3.5')),
  ],
  [
    ...[q4Reasoning, q4ProblemSolving, q4Modeling].map((topic, index) => ({
      ...reclassified(topic, 'Q4.' + (index + 1)), choice: 'q4-prozess',
    })),
    ...[
      reclassified({ ...differentialEquations, label: 'Gewöhnliche Differentialgleichungen' }, 'Q4.4'),
      area('q4-optimierung', 'Q4.5 Numerische Optimierung', 'Numerische Optimierung, Newtonverfahren'),
      area('q4-kreis-kugel', 'Q4.6 Kreis und Kugel', 'Kreisgleichung, Kugelgleichung'),
      area('q4-verteilungen', 'Q4.7 Weitere Wahrscheinlichkeitsverteilungen', 'Hypergeometrische Verteilung', 'Erwartungswert, Baumdiagramm'),
      reclassified(complex, 'Q4.8'),
      area('q4-graphen', 'Q4.9 Graphentheorie', 'Graphentheorie'),
      q1Approx, q1MoreIntegral, { ...matrices, onlyLevel: 'gk' }, transformations, reclassified(q3Intervals, 'Q3.5'),
    ].map(topic => ({ ...topic, choice: 'q4-inhalt' })),
  ],
]

const newQualification = [
  [
    ...q1Core, optional(methods), optional(differentialEquations),
  ],
  [
    q2Analysis, q2Logarithm, vectors, planes, { ...q2Systems, label: 'Q2.3 Lineare Gleichungssysteme' },
    advancedGeometry, optional(matrices), optional(transformations),
  ],
  [
    q3Basics, q3Count, reclassified(q3Combined, 'Q3.1'), reclassified(q3Binomial, 'Q3.2'), reclassified(q3Normal, 'Q3.2'),
    { ...reclassified(q3Test, 'Q3.3'), level: 'lk' },
    optional(reclassified(q3Test, 'Q3.3'), { onlyLevel: 'gk' }),
    optional(reclassified(q3Intervals, 'Q3.4')), optional(q3OtherDistributions),
  ],
  [
    reclassified(family, 'Q4.1'), optional(reclassified(q4ProblemSolving, 'Q4.2')),
    optional(reclassified(complex, 'Q4.3')),
  ],
]

function shifted(areas, from) {
  return areas.filter(topic => !topic.optional).map(topic => ({
    ...topic,
    id: 'verschoben-' + topic.id,
    label: topic.label + ' · Teil aus ' + from + ' (falls verschoben)',
    optional: true,
    choice: 'verschiebung-' + from,
  }))
}

const entryPages = { kcgo2016: 'S. 24, 27–30', kcgo2024: 'S. 27, 30–34' }
const qPages = {
  kcgo2016: ['S. 24, 31–34', 'S. 24–25, 35–38', 'S. 25, 39–43', 'S. 25, 44–46'],
  kcgo2024: ['S. 27, 35–38', 'S. 28, 39–44', 'S. 28, 45–49', 'S. 28, 50–52'],
}

function upperEntry(grade) {
  return program(grade, grade, 'sek2', 'kcgo2016', [], {
    gradeLabels: ['Einführungsphase'],
    termLabels: [['1. Halbjahr · Einführungsphase', '2. Halbjahr · Einführungsphase']],
    editions: [
      { since: 2024, sinceTerm: 2, source: 'kcgo2024',
        bands: [band(1, 1, 'Einführungsphase · Themenfelder E.1–E.7', entryPages.kcgo2024, entryNew)] },
      { since: 0, source: 'kcgo2016',
        bands: [band(1, 1, 'Einführungsphase · Themenfelder E.1–E.8', entryPages.kcgo2016, entryOld)] },
    ],
  })
}

function qualificationBands(areas, source, moveBetweenTerms) {
  return areas.map((topics, index) => {
    const term = index + 1
    const year = Math.floor(index / 2) + 1
    const flexible = moveBetweenTerms ? [
      ...(index === 0 ? shifted([entryExponential, entryTrig], 'der Einführungsphase') : shifted(areas[index - 1], 'Q' + index)),
      ...(index < 3 ? shifted(areas[index + 1], 'Q' + (term + 1)) : []),
    ] : []
    return {
      ...band(year, year, 'Qualifikationsphase · Q' + term, qPages[source][index], [...topics, ...flexible]),
      term: index % 2 + 1,
    }
  })
}

function upperQualification(grade) {
  return program(grade, grade + 1, 'sek2', 'kcgo2016', [], {
    gradeLabels: ['Qualifikationsphase · Q1/Q2', 'Qualifikationsphase · Q3/Q4'],
    termLabels: [['Q1', 'Q2'], ['Q3', 'Q4']],
    levels: upperLevels, levelFrom: grade,
    editions: [
      { since: 2025, source: 'kcgo2024', bands: qualificationBands(newQualification, 'kcgo2024', true) },
      { since: 0, source: 'kcgo2016', bands: qualificationBands(oldQualification, 'kcgo2016', false) },
    ],
  })
}

const programs = {
  grundschule: primary,
  haupt: hs(),
  hauptAb7: hs(7),
  hauptAb9: hs(9),
  real: rs(),
  realAb7: rs(7),
  realAb9: rs(9),
  real10: rs(10),
  aufbau: lower(5, 7, 'igs', early, middle, []),
  aufbauHaupt: hs(6, 7),
  aufbauReal: rs(6, 7),
  foerderstufe: lower(5, 6, 'igs', early, [], []),
  igsZwei: igs(levelsTwo),
  igsDrei: igs(levelsThree),
  igsBinnenZwei: igs(internalLevels(levelsTwo)),
  igsBinnenDrei: igs(internalLevels(levelsThree)),
  gymAb9: lower(9, 10, 'gym', [], [], [...endHs, ...endRs, ...endGym]),
  gymG8: gymLower(9),
  gymG9: gymLower(10),
  eintrittG8: upperEntry(10),
  eintrittG9: upperEntry(11),
  qG8: upperQualification(11),
  qG9: upperQualification(12),
}

const g8Path = ['gymG8', 'eintrittG8', 'qG8']
const g9Path = ['gymG9', 'eintrittG9', 'qG9']
const gymBranches = [
  { id: 'g8', label: 'G8 · Einführungsphase in Jahrgang 10', programs: g8Path },
  { id: 'g9', label: 'G9 · Einführungsphase in Jahrgang 11', programs: g9Path },
]
const secondaryBranches = [
  { id: 'haupt', label: 'Hauptschulzweig', programs: ['haupt'] },
  { id: 'real', label: 'Realschulzweig', programs: ['real'] },
  { id: 'zehntes', label: 'Freiwilliger Jahrgang 10 zum mittleren Abschluss (falls eingerichtet)', programs: ['real10'] },
  { id: 'foerderstufe', label: 'Gemeinsame Förderstufe · Jahrgänge 5–6', programs: ['foerderstufe'] },
  { id: 'foerderstufe-haupt', label: 'Förderstufe mit Hauptschulzweig ab Jahrgang 7', programs: ['foerderstufe', 'hauptAb7'] },
  { id: 'foerderstufe-real', label: 'Förderstufe mit Realschulzweig ab Jahrgang 7', programs: ['foerderstufe', 'realAb7'] },
]
const igsBranches = [
  { id: 'zwei', label: 'Zwei Anspruchsebenen · G- und E-Kurse', programs: ['igsZwei'] },
  { id: 'drei', label: 'Drei Anspruchsebenen · A-, B- und C-Kurse', programs: ['igsDrei'] },
  { id: 'binnen-zwei', label: 'Binnendifferenzierung · zwei Anspruchsebenen', programs: ['igsBinnenZwei'] },
  { id: 'binnen-drei', label: 'Binnendifferenzierung · drei Anspruchsebenen', programs: ['igsBinnenDrei'] },
  { id: 'abschluss-haupt', label: 'Abschlussbezogene Klasse · Hauptschule (Jahrgang 9)', programs: ['hauptAb9'] },
  { id: 'abschluss-real', label: 'Abschlussbezogene Klasse · Realschule (Jahrgänge 9–10)', programs: ['realAb9'] },
  { id: 'abschluss-gym', label: 'Abschlussbezogene Klasse · gymnasialer Bildungsgang (Jahrgänge 9–10)', programs: ['gymAb9'] },
  { id: 'oberstufe', label: 'Eigene gymnasiale Oberstufe (falls eingerichtet)', programs: ['eintrittG9', 'qG9'] },
]

function buildHessenCurriculum() {
  return {
    jurisdiction: 'DE-HE',
    label: 'Hessen',
    source: 'scripts/hessen-curriculum.cjs',
    firstSchoolYear: 2024,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      hauptschule: { label: 'Hauptschule', branchLabel: 'Bildungsgang', branches: [
        { id: 'haupt', label: 'Hauptschulabschluss · Jahrgänge 5–9', programs: ['haupt'] },
        { id: 'zehntes', label: 'Freiwilliger Jahrgang 10 zum mittleren Abschluss', programs: ['real10'] },
      ] },
      realschule: { label: 'Realschule', programs: ['real'] },
      verbunden: { label: 'Verbundene Haupt- und Realschule', branchLabel: 'Schulzweig', branches: [
        ...secondaryBranches,
        { id: 'gemeinsam', label: 'Schulzweigübergreifender Unterricht (falls eingerichtet)', programs: ['aufbau'] },
      ] },
      mittelstufenschule: {
        label: 'Mittelstufenschule',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'aufbau', label: 'Gemeinsame Aufbaustufe (5–6 oder 5–7)', programs: ['aufbau'] },
          { id: 'aufbau-haupt', label: 'Differenzierte Aufbaustufe · Anforderungen der Hauptschule', programs: ['aufbauHaupt'] },
          { id: 'aufbau-real', label: 'Differenzierte Aufbaustufe · Anforderungen der Realschule', programs: ['aufbauReal'] },
          { id: 'praxis', label: 'Praxisorientierter Bildungsgang · Hauptschulabschluss', programs: ['hauptAb7'] },
          { id: 'mittel', label: 'Mittlerer Bildungsgang · Realschulabschluss', programs: ['realAb7'] },
        ],
      },
      igs: { label: 'Integrierte Gesamtschule (IGS)', branchLabel: 'Unterrichtsorganisation', branches: igsBranches },
      kgs: { label: 'Kooperative Gesamtschule (KGS)', branchLabel: 'Schulzweig', branches: [...secondaryBranches, ...gymBranches] },
      gymnasium: { label: 'Gymnasium', branchLabel: 'Bildungsgang', branches: gymBranches },
      bgy: { label: 'Berufliches Gymnasium', programs: ['eintrittG9', 'qG9'] },
    },
    programs,
  }
}

module.exports = { buildHessenCurriculum }

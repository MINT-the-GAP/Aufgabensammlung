const navigator = 'https://lehrplannavigator.nrw.de/system/files/media/document/file/'
const vocational = 'https://berufsbildung.nrw.de/'
const coursePdf = vocational + 'system/files/media/document/file/'
const source = (title, url) => ({ title: 'Nordrhein-Westfalen · ' + title, url })

const sources = {
  gs2008: source('Lehrplan Mathematik Grundschule (2008)', 'https://bass.schule.nrw/19449.htm'),
  gs2021: source('Lehrplan Mathematik Grundschule (2021, aufwachsend ab 2022/23)', navigator + 'ps_lp_sammelband_2021_08_02.pdf#page=72'),
  hs2011: source('Kernlehrplan Mathematik Hauptschule (2011)', navigator + 'mathe_hs_klp_0.pdf'),
  hs2022: source('Kernlehrplan Mathematik Hauptschule (2022)', navigator + 'hs_m_klp_2022_06_17_0.pdf'),
  rs2004: source('Kernlehrplan Mathematik Realschule (2004)', navigator + 'rs_mathematik_0.pdf'),
  rs2022: source('Kernlehrplan Mathematik Realschule (2022)', navigator + 'rs_m_klp_2022_06_17.pdf'),
  ge2004: source('Kernlehrplan Mathematik Gesamtschule (2004)', navigator + 'gs_mathematik.pdf'),
  ge2022: source('Kernlehrplan Mathematik Gesamtschule/Sekundarschule (2022)', navigator + 'gesk_m_klp_2022_06_17.pdf'),
  gym2019: source('Kernlehrplan Mathematik Gymnasium, Sekundarstufe I (2019)', navigator + 'g9_m_klp_3401_2019_06_23_0.pdf'),
  gost2013: source('Kernlehrplan Mathematik gymnasiale Oberstufe (2013)', 'https://bass.schule.nrw/19852.htm'),
  gost2023: source('Kernlehrplan Mathematik gymnasiale Oberstufe (2023)', navigator + 'gost_klp_m_2023_06_07.pdf'),
  gost2026: source('Kernlehrplan Mathematik gymnasiale Oberstufe (2026, gültig ab 2027/28)', navigator + 'gost_klp_m_2026_08_24.pdf'),
  wuvGk: source('Berufliches Gymnasium · Wirtschaft und Verwaltung · Mathematik GK (2008)', coursePdf + 'lp_mathe_grundkurs_wuv.pdf'),
  wuvLk: source('Berufliches Gymnasium · Wirtschaft und Verwaltung · Mathematik LK (2007)', coursePdf + 'lp_mathematik_wuv.pdf'),
  technikGk: source('Berufliches Gymnasium · Technik · Mathematik GK (2010)', coursePdf + 'teil3_mathe_technik_gk.pdf'),
  technikLk: source('Berufliches Gymnasium · Technik · Mathematik LK (2007)', vocational + 'bildungsgaenge-bildungsplaene/bildungsplaene-berufliches-gymnasium-und-fachoberschule-anlage-d-11'),
  gesundheit: source('Berufliches Gymnasium · Gesundheit und Soziales · Mathematik GK (2010)', coursePdf + 'teil3_mathe_eus_gk.pdf'),
  gestaltung: source('Berufliches Gymnasium · Gestaltung · Mathematik GK (2008)', coursePdf + 'lp_mathe_grundkurs.pdf'),
  informatik: source('Berufliches Gymnasium · Informatik · Mathematik LK (2007)', coursePdf + 'mathe_1lk_inf_lp_2.pdf'),
  ernaehrung: source('Berufliches Gymnasium · Ernährung · Mathematik GK (2010)', vocational + 'bildungsgaenge-bildungsplaene/bildungsplaene-berufliches-gymnasium-und-fachoberschule-anlage-d-7'),
}

function area(id, label, focus = '', prerequisites = '', options) {
  const focusTags = focus ? focus.split(', ') : []
  const tags = focusTags.concat(prerequisites ? prerequisites.split(', ') : [])
  return { id, label, tags, focusTags, ...options }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function program(firstGrade, lastGrade, kind, editions, options) {
  return { firstGrade, lastGrade, kind, requireExplicitAreas: true, editions, ...options }
}

function edition(sourceKey, bands, since = 0) {
  return { since, source: sourceKey, bands }
}

function onLevel(level, areas) {
  return areas.map(topic => ({ ...topic, level }))
}

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const arithmeticTags = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten'
const numberTags = 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'

// Each primary entry uses exercise files checked for the number range, operation and required notation.
const earlyArithmetic = tasks(arithmetic, 45, 46, 47, 48, 49, 50)
const additionWalls = tasks(arithmetic, 15, 17, 18)
const placeValue = 'Zahlenstrahl, Zahlenverständnis'
const figuresPrimary = area('raum-form', 'Lagebeziehungen, Figuren, Körper und Symmetrie')
const measuresPrimary = area('groessen', 'Größen und Messen · Geld, Zeit, Längen und Masse')
const dataPrimary = area('daten', 'Daten, Häufigkeiten und Wahrscheinlichkeiten')
const patternGap = area('muster', 'Muster, Zahlenbeziehungen und Strukturen')
const patternPrimary = area('muster', 'Additive Muster auf dem Hunderterfeld', 'Addition', 'Grundrechenarten',
  { taskIds: tasks(arithmetic, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164) })
const measurePrimary = area('messen', 'Strecken in Längeneinheiten messen', 'Messen', 'Strecke',
  { taskIds: tasks(geometry, 11, 12) })
const earlyPrimary = [figuresPrimary, measuresPrimary, patternGap, dataPrimary]
const latePrimary = [figuresPrimary, measuresPrimary, patternPrimary, dataPrimary, measurePrimary]

function primaryBands(section) {
  return [
    band(1, 1, 'Schuleingangsphase · Auswahl für Klasse 1', section, [
      area('rechnen', 'Addition und Subtraktion am Zahlenstrahl bis 20', 'Addition, Subtraktion',
        placeValue + ', Terme', { taskIds: earlyArithmetic }),
      area('zahlen', 'Zählen und Zahlzerlegungen erkunden'),
      ...earlyPrimary,
    ]),
    band(2, 2, 'Schuleingangsphase · Ziele bis Ende Klasse 2', section, [
      area('rechnen', 'Addition und Subtraktion bis 100', 'Addition, Subtraktion',
        placeValue + ', Terme', { taskIds: earlyArithmetic.concat(additionWalls) }),
      area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', placeValue, '', { taskIds: tasks(arithmetic, 40) }),
      area('einmaleins', 'Einmaleins und zugehörige Umkehraufgaben'),
      ...earlyPrimary,
    ]),
    band(3, 3, 'Klassen 3–4 · Auswahl nach schulinternem Lehrplan', section, [
      area('rechnen', 'Einfache Rechenketten und Rechenstrategien', arithmeticTags, '',
        { taskIds: additionWalls.concat(tasks(arithmetic, 19, 20, 21)) }),
      area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', placeValue, '', { taskIds: tasks(arithmetic, 36, 40) }),
      area('rechteck', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Fläche', 'Länge',
        { taskIds: tasks(geometry, 3, 4, 5) }),
      ...latePrimary,
    ]),
    band(4, 4, 'Klassen 3–4 · Ziele bis Ende Klasse 4', section, [
      area('zahlen', 'Natürliche Zahlen darstellen und runden', placeValue + ', Runden', '',
        { taskIds: tasks(arithmetic, 8, 36, 37, 38, 39, 40).concat(tasks('01_Algebraische_Grundlagen/Runden', 1, 2, 3, 4)) }),
      area('schriftlich', 'Schriftlich addieren, subtrahieren und multiplizieren', 'Addition, Subtraktion, Multiplikation',
        'Grundrechenarten', { taskIds: tasks(arithmetic, 63, 64, 65, 66, 67, 68, 69, 70, 71, 121, 122, 123, 124, 125, 126) }),
      area('division', 'Mit einstelligem Divisor dividieren', 'Division', '',
        { taskIds: tasks(arithmetic, 72, 78, 79, 80, 81, 82, 83) }),
      area('sachaufgaben', 'Sachaufgaben zur Addition und Subtraktion', 'Sachaufgabe', 'Addition, Subtraktion, Grundrechenarten',
        { taskIds: tasks(arithmetic, 93, 94, 95, 96, 101, 102, 103, 104) }),
      area('rechteck', 'Flächen und Umfänge mit Einheitsmaßen ermitteln', 'Rechteck, Fläche, Umfang', 'Länge',
        { taskIds: tasks(geometry, 3, 4, 5, 6, 7, 8) }),
      ...latePrimary,
    ]),
  ]
}

const primary = program(1, 4, 'primar', [
  edition('gs2021', primaryBands('Abschnitt 2 · Bereiche und Kompetenzerwartungen'), 2022),
  edition('gs2008', primaryBands('Abschnitt 3 · Schuleingangsphase und Ende Klasse 4')),
])

const naturalNumbers = area('natuerliche-zahlen', 'Natürliche Zahlen, Stellenwerte und Grundrechenarten',
  'Zahlenverständnis, Zahlenstrahl, Runden, Überschlagen, ' + arithmeticTags,
  'Terme, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const divisibility = area('teilbarkeit', 'Teilbarkeit, Primzahlen, Teiler und Vielfache',
  'Teilbarkeiten, ggT, kgV, Quersumme, Primzahlen', 'Grundrechenarten, Zahlenverständnis')
const fractions = area('brueche', 'Brüche und Dezimalzahlen', 'Bruchrechnung, Dezimalzahlen',
  'Kehrwert, Zahlenstrahl, Zahlenverständnis, Distributivgesetz, Vorrangsregeln, Runden, Sachaufgabe, ' + arithmeticTags)
const quantities = area('groessen', 'Größen, Maßeinheiten und Maßstab', 'Einheiten, Messen, Maßstab',
  'Länge, Strecke, Masse, Zeit, Fläche, Volumen, Bruchrechnung, Dezimalzahlen, Runden')
const shapes = area('grundfiguren', 'Grundfiguren, Symmetrie und einfache Körper',
  'Achsenspiegelung, Punktspiegelung, Verschiebung, Würfel, Quader, Körpernetze, Rechteck, Vierecke',
  'Strecke, Messen, Länge, Fläche, Umfang, Volumen, Einheiten, Lagebeziehung, Koordinatensystem, Punkt, Stelle')
const coordinates = area('koordinaten', 'Punkte und Figuren im Koordinatensystem', 'Koordinatensystem',
  'Stelle, Punkt, Strecke, Lagebeziehung, Negative Zahlen, Ganze Zahlen, Dezimalzahlen')
const data = area('daten', 'Statistische Daten darstellen und auswerten',
  'Häufigkeit, arithmetisches Mittel, Median, Spannweite, Diagramm, Boxplot, Quartil', 'Tabelle, Dezimalzahlen, Bruchrechnung')
const rational = area('rationale-zahlen', 'Rationale Zahlen und Rechengesetze',
  'Negative Zahlen, Ganze Zahlen, Bruchrechnung, Dezimalzahlen, Betrag, Signum',
  arithmeticTags + ', Zahlenverständnis, Zahlenstrahl, Distributivgesetz, Vorrangsregeln, Kehrwert, Periodizität')
const terms = area('terme', 'Terme und lineare Gleichungen', 'Terme, Gleichungen, Äquivalenzumformung',
  'Distributivgesetz, Vorrangsregeln, Sachaufgabe, ' + numberTags)
const binomialFormula = area('binomische-formeln', 'Binomische Formeln und algebraische Umformungen',
  'Binomische Formeln', 'Äquivalenzumformung, Distributivgesetz, Terme, ' + numberTags)
const percent = area('prozent', 'Prozentrechnung und Anteile', 'Prozent', 'Dezimalzahlen, Bruchrechnung')
const interest = area('zinsen', 'Zinsrechnung')
const proportion = area('zuordnungen', 'Zuordnungen, Proportionalität und Dreisatz',
  'Zuordnung, Proportional, Antiproportional, beliebige Zuordnung',
  'Eindeutigkeit, Koordinatensystem, Stelle, Punkt, Tabelle, Sachaufgabe, Einheiten')
const triangles = area('geometrie', 'Dreiecke und Vierecke untersuchen und konstruieren',
  'Dreiecke, Vierecke, Rechteck, Winkel, Winkelbeziehungen, Konstruktion, SSS, Kongruenz',
  'Länge, Strecke, Fläche, Umfang, Einheiten, Messen, Koordinatensystem, Punkt, Dezimalzahlen')
const prisms = area('prismen', 'Prismen und Zylinder darstellen und berechnen', 'Prisma, Zylinder, Quader, Körpernetze',
  'Volumen, Fläche, Länge, Einheiten, Dezimalzahlen')
const solids = area('koerper', 'Pyramiden, Kegel und Kugeln', 'Pyramide, Kegel, Kugel',
  'Volumen, Fläche, Länge, Einheiten, Dezimalzahlen, Körpernetze')
const probability = area('zufall', 'Einfache Zufallsexperimente und Wahrscheinlichkeiten',
  'Wahrscheinlichkeit, Chance', 'Häufigkeit, Bruchrechnung')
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
const quadraticBasics = area('quadratisch-grundlagen', 'Rein quadratische Gleichungen und einfache Parabeln')
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme', 'Gleichungssysteme',
  'Lineare Funktionen, Äquivalenzumformung, Vektoren, ' + numberTags)
const pythagoras = area('pythagoras', 'Satz des Pythagoras und rechtwinklige Dreiecke', 'Satz des Pythagoras',
  'Dreiecke, Rechteck, Wurzeln, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen')
const similarity = area('aehnlichkeit', 'Ähnlichkeit, Maßstab und Strahlensätze',
  'Ähnlichkeit, zentrische Streckung, Strahlensätze', 'Dreiecke, Länge, Einheiten')
const circle = area('kreis', 'Umfang und Flächeninhalt von Kreisen', 'Kreis', 'Länge, Fläche, Umfang, Einheiten, Dezimalzahlen')
const trig = area('trigonometrie', 'Trigonometrie', 'Trigonometrie, Sinus, Kosinus, Tangens',
  'Winkel, Dreiecke, Länge, Einheiten, Dezimalzahlen, Satz des Pythagoras')
const sinusoidal = area('sinusfunktionen', 'Sinusfunktion und periodische Vorgänge',
  'Sinusfunktion, Kosinusfunktion, Bogenmaß, Periodizität', 'Parameter, Funktionsgraph, Definitionsbereich, Wertebereich')
const powers = area('potenzen', 'Potenzen, Wurzeln und Rechengesetze', 'Potenzen, Wurzeln, Potenzgesetze', numberTags)
const exponential = area('wachstum', 'Exponentielles Wachstum und Exponentialfunktionen',
  'Exponentialfunktion, Exponentialfunktionen, exponentielles Wachstum, Wachstum, Zerfall', 'Funktionsgraph, Potenzen, ' + numberTags)
const logarithms = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmus, Logarithmen',
  'Exponentialfunktion, Exponentialfunktionen, Potenzen, ' + numberTags)

const early = [naturalNumbers, divisibility, fractions, shapes, quantities, coordinates, data]
const middle = [rational, terms, percent, interest, proportion, triangles, data, probability]
const middleExtended = [binomialFormula, linear, trees]
const endBasic = [terms, proportion, percent, interest, linear, powers, quantities, pythagoras, circle, prisms, trees, data]
const endExtended = [quadratic, systems, similarity, solids, trig, exponential]
const endGym = [logarithms, sinusoidal, conditional]
const courseLevels = [
  { id: 'g', label: 'Grundkurs (G-Kurs)' },
  { id: 'e', label: 'Erweiterungskurs (E-Kurs)' },
]
const internalLevels = [
  { id: 'g', label: 'Grundebene (G-Niveau)' },
  { id: 'e', label: 'Erweiterungsebene (E-Niveau)' },
]

function lower(sourceNew, sourceOld, lastGrade, middleTopics, endTopics, options, modernEndTopics = endTopics) {
  const bands = (newPlan) => [
    band(1, 2, 'Klassen 5–6', newPlan ? 'Abschnitt 2.3' : 'Kompetenzerwartungen am Ende der Klasse 6', early),
    band(3, 4, 'Klassen 7–8', newPlan ? 'Abschnitt 2.4' : 'Kompetenzerwartungen am Ende der Klasse 8', middleTopics),
    band(5, 6, 'Klassen 9–' + lastGrade, newPlan ? 'Abschnitt 2.5' : 'Kompetenzerwartungen zum Ende der Sekundarstufe I',
      newPlan ? modernEndTopics : endTopics),
  ]
  return program(5, lastGrade, 'sek1', [
    edition(sourceNew, bands(true), 2022),
    edition(sourceOld, bands(false)),
  ], options)
}

const commonMiddle = [...middle, ...onLevel('e', middleExtended)]
const commonEnd = [...endBasic, ...onLevel('e', endExtended)]
const hauptschule = lower('hs2022', 'hs2011', 9, commonMiddle, commonEnd,
  { levels: courseLevels, levelFrom: 7 }, [...commonEnd, { ...quadraticBasics, onlyLevel: 'g' }])
const realschule = lower('rs2022', 'rs2004', 10, [...middle, ...middleExtended, prisms],
  [...endBasic, ...endExtended, sinusoidal])

function hauptschule10(type) {
  const a = type === 'A'
  const label = a ? 'Klasse 10 Typ A · EESA' : 'Klasse 10 Typ B · MSA'
  const modernTopics = a ? [...endBasic, quadraticBasics] : [...endBasic, ...endExtended]
  const oldTopics = a ? endBasic : [...endBasic, ...endExtended, sinusoidal]
  return program(10, 10, 'sek1', [
    edition('hs2022', [band(1, 1, label, 'Abschnitt 2.5 · Ende der Doppeljahrgangsstufe 9/10', modernTopics)], 2027),
    edition('hs2011', [band(1, 1, label, 'Kompetenzerwartungen am Ende der Klasse 10 Typ ' + type, oldTopics)]),
  ])
}

function integrated(levels) {
  return lower('ge2022', 'ge2004', 10, commonMiddle, commonEnd, { levels, levelFrom: 7 },
    [...commonEnd, { ...quadraticBasics, onlyLevel: 'g' }])
}

const secCommon = lower('ge2022', 'ge2004', 6, [], [])
const secBasic = lower('ge2022', 'ge2004', 10, middle, endBasic, {}, [...endBasic, quadraticBasics])
const secExtended = lower('ge2022', 'ge2004', 10, [...middle, ...middleExtended], [...endBasic, ...endExtended])

function gymLower(g9) {
  const lastGrade = g9 ? 10 : 9
  const bands = [
    band(1, 2, 'Klassen 5–6', 'Abschnitt 2.3', early),
    band(3, lastGrade - 4, 'Erste Stufe · Reihenfolge nach schulinternem Lehrplan', 'Abschnitt 2.4.1',
      [...middle, ...middleExtended, prisms, systems]),
    band(3, lastGrade - 4, 'Zweite Stufe · Reihenfolge nach schulinternem Lehrplan', 'Abschnitt 2.4.2',
      [...endBasic, ...endExtended, ...endGym]),
  ]
  return program(5, lastGrade, 'sek1', [edition('gym2019', bands)], g9 ? { firstEntryYear: 2018 } : {})
}

function fromGrade(program, firstGrade) {
  const offset = firstGrade - program.firstGrade
  const editions = program.editions.map(entry => ({
    ...entry,
    since: entry.since ? entry.since + offset : 0,
    bands: entry.bands.filter(group => group.end > offset).map(group => ({
      ...group,
      start: Math.max(1, group.start - offset),
      end: group.end - offset,
    })),
  }))
  return {
    ...program, firstGrade, editions,
    ...(program.firstEntryYear && { firstEntryYear: program.firstEntryYear + offset }),
  }
}

const derivatives = '05_Differentiation_und_Integration/01_Ableitungen'
const upperLevels = [
  { id: 'gk', label: 'Grundkurs (grundlegendes Niveau)' },
  { id: 'lk', label: 'Leistungskurs (erhöhtes Niveau)' },
]
const numericPrerequisites = numberTags + ', Potenzen, Wurzeln'
const polynomial = area('polynome', 'Ganzrationale Funktionen, Potenzfunktionen und Transformationen',
  'Polynomfunktion, Potenzfunktionen, Funktionsgraph, Quadratische Funktionen, Quadratische Ergänzung',
  'Lineare Funktionen, Scheitelpunkt, Definitionsbereich, Wertebereich, Funktionssymmetrie, Nullstellen, Schnittpunkt, Grenzwerte, Verhalten, ' + numericPrerequisites)
const derivativeIntro = area('ableitungen', 'Änderungsraten, Ableitungsbegriff und Ableiten von Polynomen',
  'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient',
  '', { taskIds: tasks(derivatives, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20) })
const extrema = area('extremwerte', 'Extrem- und Wendestellen, Optimierung und Rekonstruktion',
  'Extrempunkte, Extremwertaufgabe, Wendepunkte, Monotonie, Rekonstruktion, Tangentengleichung',
  'Ableitungen, Gleichungssysteme, Funktionsgraph, ' + numericPrerequisites)
const vectors = area('vektoren', 'Vektoren, Koordinaten und Abstände von Punkten',
  'Vektoren, Abstand', 'Algebra, Betrag, Runden, Vorrangsregeln, ' + numericPrerequisites)
const lines = area('geraden', 'Geraden und Strecken in Parameterform',
  'Vektorgerade, Parameterform', 'Lagebeziehung, Gleichungssysteme, Vektoren, Schnittpunkt')
const planes = area('ebenen', 'Ebenen, Skalarprodukt, Lagebeziehungen und Schnittpunkte',
  'Vektorebene, Skalarprodukt, Schnittwinkel', 'Vektorgerade, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Gleichungssysteme, Vektoren, Schnittpunkt')
const advancedGeometry = area('raumgeometrie-vertieft', 'Abstände und Schnittwinkel bei Geraden und Ebenen',
  'Abstandsberechnung, Schnittwinkel', 'Vektorgerade, Vektorebene, Vektoren, Parameterform, Koordinatenform, Normalenform, Skalarprodukt, Algebra, Betrag, Vorrangsregeln, Lagebeziehung, ' + numericPrerequisites)
const productAndChain = area('ableitungsregeln', 'Produktregel und Kettenregel bei einfachen Verkettungen',
  'Produktregel, Kettenregel', 'Ableitungen',
  { taskIds: tasks(derivatives, 21, 22, 25, 26, 29, 30, 31, 32, 33, 34, 37) })
const advancedRules = area('ableitungen-vertieft', 'Weiterführende Ableitungen und Umkehrfunktionen',
  'Ableitungen, Kettenregel, Logarithmus, Logarithmen, Umkehrfunktion',
  'Produktregel, Wurzeln, Potenzen', { taskIds: tasks(derivatives, 23, 24, 27, 28, 39, 40, 41, 42, 43) })
const integral = area('integrale', 'Stammfunktionen, Integrale, Flächen und Bestände',
  'Integration, Stammfunktion, Untersumme, Obersumme', 'Fläche, Grenzwerte, ' + numericPrerequisites)
const advancedIntegral = area('integrale-vertieft', 'Weiterführende Integration und Rotationsvolumen',
  'Rotationskörper, Substitution, uneigentliches Integral', 'Integration, Stammfunktion, Volumen, Grenzwerte')
const regression = area('regression', 'Statistische Daten, Regression und Ausgleichsfunktionen',
  'Regression, Regressionsgerade, Korrelation', 'Häufigkeit, arithmetisches Mittel, Median, Spannweite, Tabelle')
const randomVariables = area('zufallsgroessen', 'Zufallsgrößen und ihre Kenngrößen',
  'Erwartungswert, Varianz, Standardabweichung', 'Wahrscheinlichkeit, Häufigkeit, Histogramm')
const binomial = area('binomial', 'Bernoulli-Ketten und Binomialverteilung',
  'Binomialverteilung, Binomialkoeffizient', 'Bernoulli-Kette, Erwartungswert, Standardabweichung, Varianz, Fakultät, Baumdiagramm, Wahrscheinlichkeit, Bruchrechnung')
const prognosis = area('prognose', 'Prognoseintervalle und Sigma-Regeln',
  'Prognoseintervall, Sigma-Regeln', 'Binomialverteilung, Erwartungswert, Standardabweichung')
const confidence = area('intervalle', 'Konfidenzintervalle und Stichprobenumfang',
  'Konfidenzintervall, Stichprobe', 'Binomialverteilung, Standardabweichung, Wahrscheinlichkeit')
const normal = area('normalverteilung', 'Normalverteilung', 'Normalverteilung', 'Erwartungswert, Standardabweichung')
const tests = area('hypothesentests', 'Hypothesentests und Fehlerwahrscheinlichkeiten', 'Hypothesentest, Signifikanztest')
const matrices = area('matrizen', 'Matrizen und mehrstufige Prozesse',
  'Matrizen, Übergangsprozesse, Leontief-Modell', 'Gleichungssysteme')
const analyticMatrices = area('abbildungen', 'Matrizen für geometrische Abbildungen',
  'Matrizen, lineare Abbildungen', 'Vektoren, Gleichungssysteme')
const series = area('folgen', 'Folgen und Reihen', 'Folgen, Reihen', 'Potenzen, Terme')
const furtherPolynomials = area('ganzrational-vertieft', 'Verknüpfungen und Darstellung ganzrationaler Funktionen',
  'Polynomfunktion, Polynomfunktionen, Polynomdivision', 'Nullstellen, Funktionsgraph, Potenzen, Terme, ' + numberTags)
const rationalFunctions = area('gebrochen-rationale-funktionen', 'Gebrochen rationale Funktionen und Polstellen',
  'Gebrochen rationale Funktionen, Polstelle', 'Definitionsbereich, Wertebereich, Verhalten, Funktionsgraph, Grenzwerte')
const quotients = area('quotientenregel', 'Quotientenregel bei gebrochen rationalen Funktionen',
  'Quotientenregel', 'Ableitungen, Produktregel, Kettenregel',
  { taskIds: tasks(derivatives, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54) })
const curveFamilies = area('funktionsscharen', 'Funktionenscharen und ihre Parameter',
  'Funktionsschar, Funktionsscharen, Ortskurve', 'Ableitungen, Kettenregel, Produktregel, Parameter')
const divisibilityUpper = area('zahlentheorie', 'Teilbarkeit, Primzahlen und Zahlentheorie',
  'Primzahlen, Teilbarkeiten, ggT, kgV', 'Quersumme, Grundrechenarten, Zahlenverständnis')

const ef = [polynomial, sinusoidal, derivativeIntro, extrema, vectors, lines, systems]
const qCommon = [polynomial, exponential, productAndChain, extrema, integral, vectors, lines, planes, systems,
  data, probability, trees, conditional, randomVariables, binomial]
const qAdvanced = onLevel('lk', [advancedRules, logarithms, curveFamilies, advancedIntegral,
  advancedGeometry, prognosis, confidence, normal])
const modernQ = [...qCommon, sinusoidal, ...qAdvanced]
const olderEf = [polynomial, derivativeIntro, extrema, vectors, conditional, probability, trees]
const olderQ = [...qCommon, matrices,
  ...onLevel('lk', [advancedRules, logarithms, advancedIntegral, advancedGeometry, prognosis, normal, tests])]

function upper(firstGrade, regularG9 = false) {
  const upperBands = (older, efPages, qPages) => [
    band(1, 1, 'Einführungsphase · Klasse ' + firstGrade, efPages, older ? olderEf : ef),
    band(2, 3, 'Qualifikationsphase · Q1 und Q2', qPages, older ? olderQ : modernQ),
  ]
  return program(firstGrade, firstGrade + 2, 'sek2', [
    edition('gost2026', upperBands(false, 'Abschnitt 2.3, S. 23–25', 'Abschnitt 2.4, S. 26–34'), 2027),
    edition('gost2023', upperBands(false, 'Abschnitt 2.3', 'Abschnitt 2.4'), 2023),
    edition('gost2013', upperBands(true, 'Abschnitt 2.2', 'Abschnitt 2.3')),
  ], {
    ...(regularG9 && { firstEntryYear: 2024 }),
    levels: upperLevels, levelFrom: firstGrade + 1,
    gradeLabels: ['Einführungsphase', 'Qualifikationsphase Q1', 'Qualifikationsphase Q2'],
  })
}

const commercialEntry = [linear, quadratic, polynomial, data, regression, derivativeIntro]
const commercialQ1 = [polynomial, rationalFunctions, productAndChain, extrema, exponential, integral]
const commercialQ2 = [matrices, systems, probability, trees, conditional, randomVariables, binomial]
const technicalEntry = [linear, quadratic, polynomial, regression, systems, data, sinusoidal]
const technicalQ1 = [derivativeIntro, productAndChain, extrema, integral, exponential, logarithms]
const technicalQ2 = [matrices, systems, probability, trees, conditional, binomial, randomVariables]
const technicalLkQ1 = [...technicalQ1, advancedRules, quotients, advancedIntegral]
const technicalLkQ2 = [vectors, lines, planes, advancedGeometry, matrices, binomial, randomVariables, tests]

function vocationalProgram(sourceKey, areas, switchYear, options = {}) {
  const labels = ['Einführungsphase · Klasse 11', 'Qualifikationsphase Q1 · Klasse 12', 'Qualifikationsphase Q2 · Klasse 13']
  const editions = [edition(sourceKey, areas.map((topics, index) =>
    band(index + 1, index + 1, labels[index], 'Teil III · Themen und Inhalte der Kurshalbjahre', topics)
  ))]
  if (switchYear) {
    const pending = 'Teil III · Übungsangebot nach zuletzt veröffentlichtem Fachlehrplan. Der neue Bildungsplan ist angekündigt und im Landesportal noch nicht einsehbar.'
    editions.unshift(edition(sourceKey, areas.map((topics, index) =>
      band(index + 1, index + 1, labels[index] + ' · neue Anlage D', pending, topics)
    ), switchYear))
    if (switchYear > 2027) {
      const current = 'Teil III · bisheriger Fachlehrplan im neuen Bildungsgang. Neuer Bildungsplan angekündigt ab ' + switchYear + '/' + String(switchYear + 1).slice(-2) + '.'
      editions.splice(1, 0, edition(sourceKey, areas.map((topics, index) =>
        band(index + 1, index + 1, labels[index] + ' · neue Anlage D', current, topics)
      ), 2027))
    }
  }
  return program(11, 13, 'bg', editions, {
    gradeLabels: ['Einführungsphase', 'Qualifikationsphase Q1', 'Qualifikationsphase Q2'],
    ...options,
  })
}

const programs = {
  grundschule: primary,
  hauptschule,
  haupt10a: hauptschule10('A'),
  haupt10b: hauptschule10('B'),
  realschule,
  gesamtschule: integrated(courseLevels),
  sekIntegriert: integrated(internalLevels),
  sekTeilintegriert: integrated(courseLevels),
  sekGemeinsam: secCommon,
  sekGrund: fromGrade(secBasic, 7),
  sekErweitert: fromGrade(secExtended, 7),
  sekHaupt: fromGrade(hauptschule, 7),
  sekReal: fromGrade(realschule, 7),
  sekGym: fromGrade(gymLower(true), 7),
  gymG8: gymLower(false),
  gymG9: gymLower(true),
  oberstufeG8: upper(10),
  oberstufeG9: upper(11, true),
  oberstufeGesamtschule: upper(11),
  wuvGk: vocationalProgram('wuvGk', [commercialEntry, commercialQ1, commercialQ2], 2027),
  wuvLk: vocationalProgram('wuvLk', [
    [...commercialEntry, furtherPolynomials],
    [...commercialQ1, advancedRules, quotients, advancedIntegral],
    [...commercialQ2, normal, tests, confidence],
  ], 2027),
  technikGk: vocationalProgram('technikGk', [technicalEntry, technicalQ1, technicalQ2], 2027),
  technikLk: vocationalProgram('technikLk', [technicalEntry, technicalLkQ1, technicalLkQ2], 2027),
  gesundheit: vocationalProgram('gesundheit', [
    [linear, quadratic, data, derivativeIntro, extrema],
    [extrema, productAndChain, exponential, integral, matrices, systems],
    [probability, trees, conditional, randomVariables, binomial, derivativeIntro, extrema],
  ], 2028),
  gestaltung: vocationalProgram('gestaltung', [
    [vectors, linear, quadratic, polynomial, data, regression, derivativeIntro],
    [polynomial, productAndChain, extrema, exponential, integral, rationalFunctions],
    [vectors, lines, planes, matrices, analyticMatrices, systems],
  ], 2030),
  informatik: vocationalProgram('informatik', [
    [linear, quadratic, polynomial, series, derivativeIntro, systems],
    [polynomial, productAndChain, extrema, integral, advancedIntegral, rationalFunctions, regression],
    [divisibilityUpper, matrices, analyticMatrices, systems, probability, binomial],
  ], 2030),
  ernaehrung: vocationalProgram('ernaehrung', [technicalEntry, technicalQ1, technicalQ2], 0, { lastEntryYear: 2026 }),
}

const secondaryBranches = [
  { id: 'integriert', label: 'Integriert · Grund- und Erweiterungsebene', programs: ['sekIntegriert'] },
  { id: 'teilintegriert', label: 'Teilintegriert · Grund- und Erweiterungskurs', programs: ['sekTeilintegriert'] },
  { id: 'kooperativ-grund', label: 'Kooperativ · Grundebene (zwei Bildungsgänge)', programs: ['sekGemeinsam', 'sekGrund'] },
  { id: 'kooperativ-erweitert', label: 'Kooperativ · Erweiterungsebene (zwei Bildungsgänge)', programs: ['sekGemeinsam', 'sekErweitert'] },
  { id: 'kooperativ-haupt', label: 'Kooperativ · Hauptschulbildungsgang mit 10 Typ A', programs: ['sekGemeinsam', 'sekHaupt', 'haupt10a'] },
  { id: 'kooperativ-real', label: 'Kooperativ · Realschulbildungsgang', programs: ['sekGemeinsam', 'sekReal'] },
  { id: 'kooperativ-gym', label: 'Kooperativ · gymnasialer Bildungsgang G9', programs: ['sekGemeinsam', 'sekGym'] },
]

function buildNordrheinWestfalenCurriculum() {
  return {
    jurisdiction: 'DE-NW',
    label: 'Nordrhein-Westfalen',
    source: 'scripts/nordrhein-westfalen-curriculum.cjs',
    firstSchoolYear: 2022,
    schoolYearBeforeGrade: true,
    planThroughSchoolYear: 2030,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      hauptschule: {
        label: 'Hauptschule', branchLabel: 'Bildungsgang',
        branches: [
          { id: 'bis9', label: 'Klassen 5–9 · ESA', programs: ['hauptschule'] },
          { id: '10a', label: 'Klasse 10 Typ A · EESA', programs: ['haupt10a'] },
          { id: '10b', label: 'Klasse 10 Typ B · MSA', programs: ['haupt10b'] },
        ],
      },
      realschule: { label: 'Realschule', programs: ['realschule'] },
      sekundarschule: { label: 'Sekundarschule', branchLabel: 'Organisationsform und Bildungsgang', branches: secondaryBranches },
      gesamtschule: {
        label: 'Gesamtschule',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'sek1', label: 'Sekundarstufe I', programs: ['gesamtschule'] },
          { id: 'oberstufe', label: 'Gymnasiale Oberstufe (falls eingerichtet)', programs: ['oberstufeGesamtschule'] },
        ],
      },
      gymnasium: {
        label: 'Gymnasium',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'g9', label: 'G9 · Einführungsphase in Klasse 11', programs: ['gymG9', 'oberstufeG9'] },
          { id: 'g8', label: 'G8 · Einführungsphase in Klasse 10', programs: ['gymG8', 'oberstufeG8'] },
        ],
      },
      bgy: {
        label: 'Berufliches Gymnasium',
        branchLabel: 'Fachbereich und Kursart',
        branches: [
          { id: 'wirtschaft-gk', label: 'Wirtschaft und Verwaltung · Mathematik GK', programs: ['wuvGk'] },
          { id: 'wirtschaft-lk', label: 'Wirtschaft und Verwaltung · Mathematik LK', programs: ['wuvLk'] },
          { id: 'technik-gk', label: 'Technik · Mathematik GK', programs: ['technikGk'] },
          { id: 'technik-lk', label: 'Technik · Mathematik LK', programs: ['technikLk'] },
          { id: 'gesundheit', label: 'Gesundheit und Soziales · Mathematik GK', programs: ['gesundheit'] },
          { id: 'gestaltung', label: 'Gestaltung · Mathematik GK', programs: ['gestaltung'] },
          { id: 'informatik', label: 'Informatik · Mathematik LK', programs: ['informatik'] },
          { id: 'ernaehrung', label: 'Ernährung · Mathematik GK (bisherige Anlage D)', programs: ['ernaehrung'] },
        ],
      },
    },
    programs,
  }
}

module.exports = { buildNordrheinWestfalenCurriculum }

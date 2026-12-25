const sourceFile = 'scripts/hamburg-curriculum.cjs'

const sources = {
  grundschule: {
    title: 'Hamburg · Mathematik Grundschule (2022)',
    url: 'https://dokumente.hamburg.de/resource/blob/122898/35b9d1599f2fa43cc76f979697addfe3/mathematik-gs-2022-data.pdf',
  },
  stadtteilschule: {
    title: 'Hamburg · Mathematik Stadtteilschule 5–11 (2022)',
    url: 'https://dokumente.hamburg.de/resource/blob/122968/91ab0af4949763ef650814c06a77d127/mathematik-sts-2022-data.pdf',
  },
  gymnasium: {
    title: 'Hamburg · Mathematik Gymnasium Sekundarstufe I (2022)',
    url: 'https://dokumente.hamburg.de/resource/blob/122944/62db046dc3abf1ed671370d8c8b36c65/mathematik-gym-seki-2022-data.pdf',
  },
  studienstufe: {
    title: 'Hamburg · Mathematik Studienstufe (2022)',
    url: 'https://www.hamburg.de/resource/blob/123074/23276415bdfb32ba8bb652f7c1998a4c/mathematik-gyo-2022-data.pdf',
  },
  beruflichesGymnasium: {
    title: 'HIBB · Mathematik im Beruflichen Gymnasium',
    url: 'https://hibb.hamburg.de/beratung-recht/bildungsplaene/',
  },
}

const twoLevels = [
  { id: 'ga', label: 'Grundlegende Anforderungen' },
  { id: 'ea', label: 'Erhöhte Anforderungen' },
]
const completionLevels = [
  { id: 'esa', label: 'Erster allgemeinbildender Schulabschluss (ESA)' },
  { id: 'msa', label: 'Mittlerer Schulabschluss (MSA)' },
  { id: 'ahr', label: 'Übergang in die gymnasiale Oberstufe' },
]

function area(id, label, tags, options) {
  return { id, label, tags: tags ? tags.split(', ') : [], ...options }
}

function band(start, end, label, pages, areas, taskIds) {
  return { start, end, label, pages, areas, ...(taskIds && { taskIds }) }
}

function program(firstGrade, lastGrade, kind, source, pages, bands, options) {
  return {
    firstGrade, lastGrade, kind,
    editions: [{ since: 0, source, pages, bands }],
    ...options,
  }
}

function arithmeticTasks(numbers) {
  return numbers.map(number =>
    '01_Algebraische_Grundlagen/01_Grundrechenarten/Aufgabe_' + String(number).padStart(4, '0') + '.md'
  )
}

// Each school year has its own verified number range (pp. 30, 37, 45, 53).
const primary = [
  area('zahlen', 'Zahldarstellung und Zahlbeziehungen', 'Zahlenstrahl, Zahlenverständnis'),
  area('grundrechenarten', 'Addition und Subtraktion', 'Zahlenstrahl, Zahlenverständnis, Terme, Addition, Subtraktion, Grundrechenarten'),
  area('groessen', 'Größen und Messen', 'Messen, Einheiten, Zeit, Länge'),
  area('muster', 'Muster und Strukturen', 'Addition, Grundrechenarten'),
  area('figuren', 'Grundformen, Körper und Lagebeziehungen', 'Rechteck, Dreiecke, Vierecke, Kreis, Lagebeziehung, Quader'),
  area('daten', 'Daten und erste Zufallserfahrungen', 'Tabelle, Häufigkeit, Chance'),
]
const primaryExtended = primary.map(entry => entry.id === 'grundrechenarten'
  ? area(entry.id, 'Rechnen mit natürlichen Zahlen', entry.tags.concat(['Multiplikation', 'Division', 'Runden', 'Überschlagen', 'Sachaufgabe']).join(', '))
  : entry)

const primaryBands = [
  band(1, 1, 'Jahrgang 1 · Zahlenraum bis 20', 'S. 30–36', primary,
    arithmeticTasks([45, 46, 47, 48, 49, 50])),
  band(2, 2, 'Jahrgang 2 · Zahlenraum bis 100', 'S. 37–44', primaryExtended,
    arithmeticTasks([15, 17, 18, 40])),
  band(3, 3, 'Jahrgang 3 · Zahlenraum bis 1 000', 'S. 45–52', primaryExtended,
    arithmeticTasks([16, 19, 20, 21, 36, 37, 38, 39, 72, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164])),
  band(4, 4, 'Jahrgang 4 · Zahlenraum bis 1 000 000', 'S. 53–61', [
    ...primaryExtended,
    area('flaechen', 'Flächeninhalt und Umfang', 'Rechteck, Länge, Fläche, Umfang'),
  ], arithmeticTasks([22, 63, 64, 65, 66, 67, 68, 69, 70, 71, 73, 74, 78, 79, 80, 81, 93, 94, 95, 96, 97, 98, 99, 100])
    .concat([3, 4, 5, 6, 7, 8].map(number => '02_Geometrie/01_Grundlagen/Aufgabe_000' + number + '.md'))),
]

// The two secondary plans use the same core modules in 5/6 (StS pp. 62–77, Gym pp. 44–59).
const earlySecondary = [
  area('statistik-1', 'Erste Statistik', 'Tabelle, Häufigkeit, Balkendiagramm, Säulendiagramm, arithmetisches Mittel, Durchschnitt, Median, Spannweite'),
  area('natuerliche-zahlen', 'Natürliche Zahlen', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Differenz, Distributivgesetz, Vorrangsregeln, Runden, Überschlagen, Zahlenverständnis, Zahlenstrahl, Potenzen, Terme'),
  area('teilbarkeit', 'Teilbarkeit', 'Teilbarkeiten, ggT, kgV, Quersumme'),
  area('figuren', 'Ebene Figuren und Koordinatensystem', 'Punkt, Strecke, Lagebeziehung, Koordinatensystem, Rechteck, Vierecke, Dreiecke'),
  area('koerper', 'Geometrische Körper', 'Quader, Würfel, Körpernetze'),
  area('brueche', 'Brüche, Anteile und Prozente', 'Bruchrechnung, Prozent, Gemischte Darstellungsformen'),
  area('dezimalzahlen', 'Dezimalzahlen und Rechnen mit Dezimalzahlen', 'Dezimalzahlen, Runden, Zahlenstrahl, Addition, Subtraktion, Multiplikation, Division'),
  area('groessen', 'Größen in Sachzusammenhängen', 'Einheiten, Messen, Länge, Masse, Zeit, Sachaufgabe'),
  area('flaechen', 'Flächeninhalt', 'Fläche, Umfang, Rechteck, Länge, Einheiten'),
  area('rauminhalt', 'Rauminhalt', 'Volumen, Quader, Einheiten'),
  area('bruchrechnen', 'Mit Brüchen rechnen', 'Bruchrechnung, Gemischte Darstellungsformen, Kehrwert, Addition, Subtraktion, Multiplikation, Division'),
  area('winkel', 'Winkel und Kreis', 'Winkel, Kreis, Konstruktion, Punkt, Strecke'),
  area('symmetrie', 'Abbildungen und Symmetrie', 'Achsenspiegelung, Konstruktion, Lagebeziehung'),
  area('schaubilder', 'Tabellen und Schaubilder', 'Tabelle, Zuordnung, Koordinatensystem, Balkendiagramm, Säulendiagramm'),
  area('zufall', 'Zufall und Statistik', 'Chance, Wahrscheinlichkeit, Häufigkeit, Tabelle'),
]

const rational = area('rationale-zahlen', 'Rationale Zahlen', 'Negative Zahlen, Ganze Zahlen, Betrag, Zahlenstrahl, Bruchrechnung, Dezimalzahlen, Vorrangsregeln, Distributivgesetz')
const proportions = area('dreisatz', 'Funktionen und Dreisatz', 'Proportional, Antiproportional, Zuordnung, beliebige Zuordnung, Tabelle, Funktionsgraph, Koordinatensystem')
const percent = area('prozent', 'Prozentrechnung und Zinsen', 'Prozent, Prozentrechnung, Zinsrechnung, Sachaufgabe, Proportional')
const triangles = area('dreiecke', 'Dreiecksgeometrie', 'Dreiecke, Konstruktion, Kongruenz, SSS, Eindeutigkeit, Winkel, Winkelbeziehungen')
const expressions = area('terme', 'Terme und Gleichungen', 'Terme, Algebra, Äquivalenzumformung, Distributivgesetz, Binomische Formeln, Ungleichungen')
const chance = area('wahrscheinlichkeit-1', 'Wahrscheinlichkeiten I', 'Wahrscheinlichkeit, Chance, Häufigkeit, Baumdiagramm, Tabelle')
const quadrilaterals = area('vierecke', 'Vierecke', 'Vierecke, Rechteck, Konstruktion, Winkel, Winkelbeziehungen, Fläche, Umfang')
const circles = area('kreis', 'Kreis', 'Kreis, Fläche, Umfang, Einheiten, Länge')
const prism = area('prisma-zylinder', 'Prisma und Zylinder', 'Volumen, Fläche, Einheiten, Prisma, Zylinder')
const linear = area('lineare-funktionen', 'Lineare Funktionen', 'Lineare Funktionen, Funktionsgraph, Schnittpunkt, Nullstellen, Tabelle, Stelle, Parameter')
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme', 'Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Äquivalenzumformung, Lineare Funktionen')
const realNumbers = area('reelle-zahlen', 'Reelle Zahlen und Wurzeln', 'Wurzeln, Intervall, Reelle Zahlen, Runden')
const statistics = area('statistik-2', 'Daten und Kenngrößen', 'Tabelle, Häufigkeit, arithmetisches Mittel, Durchschnitt, Median, Spannweite, Kreisdiagramm, Boxplot')
const pythagoras = area('pythagoras', 'Satz des Pythagoras', 'Satz des Pythagoras, Dreiecke, Wurzeln, Länge, Einheiten, Fläche')
const solids = area('pyramide', 'Pyramiden und zusammengesetzte Körper', 'Pyramide, Volumen, Fläche, Einheiten, Länge')
const cones = area('kegel-kugel', 'Kegel und Kugel', 'Kegel, Kugel, Volumen, Fläche, Einheiten, Kreis')
const quadratic = area('quadratik', 'Quadratische Funktionen und Gleichungen', 'Quadratische Funktionen, Scheitelpunktsform, Parameterform quadratischer Funktionen, Quadratische Ergänzung, Binomische Formeln, Funktionsgraph, Nullstellen, Schnittpunkt, Parameter')
const similarity = area('aehnlichkeit', 'Ähnlichkeit und Strahlensätze', 'Ähnlichkeit, Strahlensatz, Zentrische Streckung, Proportional, Dreiecke, Länge')
const trigonometry = area('trigonometrie', 'Trigonometrie', 'Trigonometrie, Winkel, Dreiecke, Länge, Satz des Pythagoras, Wurzeln')
const periodic = area('periodische-vorgaenge', 'Periodische Vorgänge', 'Periodizität, Trigonometrische Funktionen, Funktionsgraph, Parameter, Bogenmaß')
const exponential = area('exponential', 'Exponentielles Wachstum', 'Exponentialfunktion, Logarithmus, Logarithmen, Potenzen, Funktionsgraph, Parameter')
const powers = area('potenzen', 'Potenzgesetze', 'Potenzen, Wurzeln, Terme')
const chanceAdvanced = area('wahrscheinlichkeit-2', 'Wahrscheinlichkeiten II', 'Baumdiagramm, Wahrscheinlichkeit, Häufigkeit, Chance, Tabelle, Fakultät, Binomialkoeffizient')
const functions = area('funktionsklassen', 'Funktionsklassen und ihre Eigenschaften', 'Lineare Funktionen, Quadratische Funktionen, Funktionsgraph, Definitionsbereich, Wertebereich, Nullstellen, Schnittpunkt, Parameter, Polynomfunktion, Verhalten, Potenzen')
const differential = area('differentialrechnung', 'Einführung in die Differentialrechnung', 'Ableitungen, grafisches Ableiten, Differenzenquotient, Grenzwerte, Tangentengleichung, Extrempunkte, Wendepunkte, Monotonie, konkav, konvex, Funktionsgraph, Nullstellen, Stelle, Verhalten, Runden')

function minimum(area, level) {
  return { ...area, level }
}

const stadtteilschule = [
  band(1, 2, 'Stadtteilschule · Jahrgänge 7–8', 'S. 78–95', [
    rational, proportions, triangles, expressions, percent, quadrilaterals, circles, prism, chance, linear,
    area('zinseszins', 'Zinseszins', 'Zinsrechnung, Potenzen, Prozent, Sachaufgabe', { level: 'msa' }),
    area('thales', 'Satz des Thales', 'Satz des Thales, Dreiecke, Kreis, Konstruktion', { level: 'msa' }),
  ]),
  band(3, 4, 'Stadtteilschule · Jahrgänge 9–10', 'S. 96–109', [
    realNumbers, pythagoras, solids, statistics, linear, minimum(cones, 'msa'), minimum(systems, 'msa'),
    minimum(similarity, 'msa'), minimum(quadratic, 'msa'), minimum(trigonometry, 'msa'), minimum(chanceAdvanced, 'msa'),
    area('wachstum-erkennen', 'Periodische Vorgänge und Wachstumsmodelle erkennen', 'Periodizität, Funktionsgraph', { level: 'ahr' }),
  ]),
]

const gymnasium = [
  band(1, 2, 'Gymnasium · Jahrgänge 5–6', 'S. 44–59', earlySecondary),
  band(3, 4, 'Gymnasium · Jahrgänge 7–8', 'S. 60–79', [
    rational, proportions, percent, chance, triangles, expressions, quadrilaterals, linear, circles, prism, statistics, systems, realNumbers,
  ]),
  band(5, 6, 'Gymnasium · Jahrgänge 9–10', 'S. 80–96', [
    pythagoras, solids, cones, quadratic, powers, chanceAdvanced, similarity, trigonometry, periodic, exponential, functions, differential,
  ]),
]

const vorstufe = [
  band(1, 1, 'Vorstufe · Jahrgang 11', 'S. 110–116', [
    periodic, exponential, powers, functions, differential,
  ]),
]

const binomial = area('binomial', 'Binomialverteilung', 'Binomialverteilung, Binomialkoeffizient, Fakultät, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Baumdiagramm, Runden')
const analysis = area('aenderungsrate-bestand', '1.1 · Ableitungen, Integrale und Funktionsuntersuchung', 'Ableitungen, grafisches Ableiten, Integration, Grenzwerte, Funktionsgraph, Gebrochen rationale Funktionen, Polstelle, Wurzeln, Polynomfunktion, Parameter, Definitionsbereich, Wertebereich, Nullstellen, Extrempunkte, Wendepunkte, Tangentengleichung, Stelle, Verhalten, Fläche, Runden')
const families = area('funktionenscharen', 'Vertiefung · Funktionenscharen und Rotationskörper', 'Funktionsschar, Rotationskörper', { level: 'ea' })
const study = [
  band(1, 1, 'Studienstufe · erstes Jahr (S1/S2)', 'S. 25–32, 35', [
    analysis, families,
    area('trigonometrische-analysis', '1.2 · Periodische Funktionen und Änderungsraten', 'Trigonometrische Funktionen, Periodizität, Funktionsgraph, Ableitungen, grafisches Ableiten, Kettenregel, Integration, Parameter'),
    area('stochastisches-modell', '2 · Zufallsgrößen und bedingte Wahrscheinlichkeit', 'Wahrscheinlichkeit, Baumdiagramm, bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Kontingenztafel, Vierfeldertafel, Erwartungswert, arithmetisches Mittel, Häufigkeit, Standardabweichung, Tabelle'),
    area('koordinatengeometrie', '3 · Vektoren und Skalarprodukt', 'Vektoren, Algebra, Skalarprodukt, Abstand, Betrag, Koordinatensystem, Punkt, Strecke, Winkel'),
    { ...binomial, label: 'Binomialverteilung (optional vorgezogen)', optional: true },
  ]),
  band(2, 2, 'Studienstufe · zweites Jahr (S3/S4)', 'S. 25, 33–39', [
    area('aenderungsraten', '4 · Exponentialfunktionen, Änderungsraten und Bestände', 'Ableitungen, grafisches Ableiten, Produktregel, Kettenregel, Integration, Exponentialfunktion, Logarithmus, Logarithmen, Funktionsgraph, Grenzwerte, Parameter, Stelle, Verhalten'),
    binomial,
    area('testverfahren', 'Vertiefung · Hypothesentests und Normalverteilung', 'Hypothesentest, Normalverteilung', { level: 'ea' }),
    area('analytische-geometrie', '6 · Wahlpflicht Analytische Geometrie', 'Vektoren, Vektorgerade, Vektorebene, Normalenform, Koordinatenform, Skalarprodukt, Lagebeziehung, Schnittpunkt, Abstand, Winkel, Punkt, Gleichungssysteme', { choice: 'studienstufe-wahlpflicht' }),
    area('lineare-algebra', '7 · Wahlpflicht Lineare Algebra', 'Matrizen, Übergangsmatrix, Fixvektor, Vektoren, Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren', { choice: 'studienstufe-wahlpflicht' }),
  ]),
]

function buildHamburgCurriculum() {
  const upperLabels = ['Studienstufe S1/S2', 'Studienstufe S3/S4']
  return {
    jurisdiction: 'DE-HH',
    source: sourceFile,
    firstSchoolYear: 2024,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['primar'] },
      stadtteilschule: { label: 'Stadtteilschule', programs: ['sts56', 'sts710', 'vorstufe', 'studium13'] },
      gymnasium: { label: 'Gymnasium', programs: ['gym', 'studium12'] },
      bgy: { label: 'Berufliches Gymnasium', programs: ['berufliche-vorstufe', 'studium13'] },
    },
    programs: {
      primar: program(1, 4, 'primar', 'grundschule', 'S. 14–23, 29–61', primaryBands),
      sts56: program(5, 6, 'sek1', 'stadtteilschule', 'S. 20–29, 60–77', [
        band(1, 2, 'Stadtteilschule · Jahrgänge 5–6', 'S. 20–29, 60–77', [
          ...earlySecondary,
          area('negative-zahlen', 'Vertiefung · Negative Zahlen in Alltagskontexten', 'Negative Zahlen, Ganze Zahlen, Zahlenstrahl', { level: 'ea' }),
          area('punktsymmetrie', 'Vertiefung · Punktspiegelung und Drehsymmetrie', 'Punktspiegelung, Drehung', { level: 'ea' }),
        ]),
      ], { levels: twoLevels }),
      sts710: program(7, 10, 'sek1', 'stadtteilschule', 'S. 29–44, 60–61, 78–109', stadtteilschule, {
        levels: completionLevels,
      }),
      gym: program(5, 10, 'sek1', 'gymnasium', 'S. 43–96', gymnasium, {
        gradeLabels: ['', '', '', '', '', 'Einführung in die Oberstufe'],
      }),
      vorstufe: program(11, 11, 'vorstufe', 'stadtteilschule', 'S. 45–52, 110–116', vorstufe, {
        gradeLabels: ['Vorstufe'],
      }),
      'berufliche-vorstufe': program(11, 11, 'vorstufe', 'beruflichesGymnasium', 'Gemeinsame Mathematikthemen der Vorstufe · Orientierung am Rahmenplan Stadtteilschule, S. 110–116', vorstufe.map(entry => ({
        ...entry,
        pages: 'Gemeinsame Mathematikthemen der Vorstufe · Orientierung am Rahmenplan Stadtteilschule, S. 110–116',
      })), { gradeLabels: ['Vorstufe'] }),
      studium12: program(11, 12, 'sek2', 'studienstufe', 'S. 25–39', study, { gradeLabels: upperLabels }),
      studium13: program(12, 13, 'sek2', 'studienstufe', 'S. 25–39', study, { gradeLabels: upperLabels }),
    },
  }
}

module.exports = { buildHamburgCurriculum }

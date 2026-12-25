const lis = 'https://www.lis.bremen.de/sixcms/media.php/13/'
const sources = {
  grundschule2004: {
    title: 'Bremen · Rahmenlehrplan Mathematik Grundschule (2004)',
    url: 'https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/rp-mathe-gs.pdf',
  },
  grundschule2025: {
    title: 'Bremen · Mathematik Grundschule (2025)',
    url: lis + '2025_BP%20Mathematik.pdf',
  },
  oberschule2010: {
    title: 'Bremen · Mathematik Oberschule (2010)',
    url: lis + 'OSch_Mathematik_2010.pdf',
  },
  oberschule2026: {
    title: 'Bremen · Mathematik Oberschule (2026)',
    url: lis + '20260801_%20Mathematik%20BP%20OS_final_Druck.pdf',
  },
  gymnasium2006: {
    title: 'Bremen · Mathematik Gymnasium (2006, ab 2022 für 5–9)',
    url: lis + '06-12-06_mathe_gy.pdf',
  },
  gymnasium2026: {
    title: 'Bremen · Mathematik Gymnasium (2026)',
    url: lis + '20260730_Mathematik%20BP%20GY_final_Druck.32236.pdf',
  },
  oberstufe2022: {
    title: 'Bremen · Mathematik gymnasiale Oberstufe (2022)',
    url: 'https://www.bildung.bremen.de/sixcms/media.php/13/9885-220317%20BP%20Mathematik%20GyO_final.pdf',
  },
}

const lowerLevels = [
  { id: 'g', label: 'Grundlegende Anforderungen (G)' },
  { id: 'e', label: 'Erweiterte Anforderungen (E)' },
]
const upperLevels = [
  { id: 'ga', label: 'Grundkurs (grundlegendes Anforderungsniveau)' },
  { id: 'ea', label: 'Leistungskurs (erhöhtes Anforderungsniveau)' },
]

function area(id, label, tags) {
  return { id, label, tags: tags.split(', ') }
}

function minimum(topic, level) {
  return { ...topic, level }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages: 'S. ' + pages, areas }
}

function edition(since, source, bands) {
  return { since, source, bands }
}

function arithmetic(numbers) {
  return numbers.map(number =>
    '01_Algebraische_Grundlagen/01_Grundrechenarten/Aufgabe_' + String(number).padStart(4, '0') + '.md'
  )
}

const primaryTopics = [
  area('zahlen', 'Zahldarstellung und Zahlbeziehungen', 'Zahlenstrahl, Zahlenverständnis, Runden, Überschlagen'),
  area('rechnen', 'Grundrechenarten und Rechenstrategien', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Terme, Zahlenstrahl, Zahlenverständnis, Sachaufgabe'),
  area('muster', 'Muster, Strukturen und Zusammenhänge', 'Addition, Grundrechenarten, Zahlenverständnis, Zahlenstrahl, Tabelle, Zuordnung'),
  area('groessen', 'Größen und Messen', 'Messen, Einheiten, Zeit, Masse, Länge, Geld'),
  area('figuren', 'Raum und Form', 'Rechteck, Dreiecke, Vierecke, Kreis, Lagebeziehung, Quader, Körpernetze, Achsenspiegelung'),
  area('daten', 'Daten, Zufall und Kombinatorik', 'Tabelle, Häufigkeit, Chance, Kombinatorik'),
]

function primaryBands(pages, writtenDivision) {
  return [
    {
      ...band(1, 2, 'Jahrgänge 1–2 · Kompetenzen bis Ende Jahrgang 2', pages, primaryTopics),
      taskIdsByYear: {
        1: arithmetic([45, 46, 47, 48, 49, 50]),
        2: arithmetic([15, 17, 18, 40]),
      },
    },
    {
      ...band(3, 4, 'Jahrgänge 3–4 · Kompetenzen bis Ende Jahrgang 4', pages, [
        ...primaryTopics,
        area('flaechen', 'Flächeninhalte und Umfang vergleichen', 'Länge, Fläche, Umfang, Rechteck'),
        ...(writtenDivision ? [area('schriftliche-division', 'Schriftliche Division', 'Division')] : []),
      ]),
      taskIdsByYear: {
        3: arithmetic([16, 19, 20, 21, 36, 37, 38, 39, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164]),
        4: arithmetic([22, 63, 64, 65, 66, 67, 68, 69, 70, 71, 93, 94, 95, 96, 97, 98, 99, 100])
          .concat([3, 4, 5, 6, 7, 8].map(number => '02_Geometrie/01_Grundlagen/Aufgabe_000' + number + '.md'))
          .concat(writtenDivision ? arithmetic([72, 73, 74, 78, 79, 80, 81]) : []),
      },
    },
  ]
}

const naturalNumbers = area('natuerliche-zahlen', 'Natürliche Zahlen und Grundrechenarten', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Differenz, Distributivgesetz, Vorrangsregeln, Runden, Überschlagen, Zahlenverständnis, Zahlenstrahl, Terme, Potenzen, Teilbarkeiten, ggT, kgV, Quersumme, Sachaufgabe')
const fractions = area('brueche', 'Brüche und Anteile', 'Bruchrechnung, Gemischte Darstellungsformen, Prozent, Zahlenstrahl, Zahlenverständnis, Addition, Subtraktion, Multiplikation')
const decimals = area('dezimalzahlen', 'Dezimalzahlen', 'Dezimalzahlen, Runden, Zahlenstrahl, Zahlenverständnis, Bruchrechnung, Addition, Subtraktion, Multiplikation, Division')
const measures = area('groessen', 'Größen und Maßstab', 'Einheiten, Messen, Länge, Masse, Zeit, Maßstab, Sachaufgabe')
const shapes = area('figuren-koerper', 'Figuren, Körper und Lagebeziehungen', 'Rechteck, Vierecke, Dreiecke, Kreis, Quader, Würfel, Körpernetze, Punkt, Strecke, Lagebeziehung, Koordinatensystem')
const rectangle = area('umfang-flaeche-quader', 'Umfang, Flächen und Rauminhalt von Rechtecken und Quadern', 'Rechteck, Quader, Länge, Umfang, Fläche, Volumen, Einheiten')
const angle = area('winkel', 'Winkel und geometrische Grundbegriffe', 'Winkel, Konstruktion, Punkt, Strecke, Lagebeziehung')
const angles = area('winkelsaetze', 'Winkelsumme und Winkelsätze', 'Winkel, Winkelbeziehungen, Dreiecke, Vierecke')
const mappings = area('abbildungen', 'Geometrische Abbildungen und Symmetrie', 'Achsenspiegelung, Punktspiegelung, Verschiebung, Drehung')
const diagrams = area('diagramme-graphen', 'Tabellen, Koordinaten und Zeit-Weg-Diagramme', 'Tabelle, Funktionsgraph, Koordinatensystem, Linie, Punkt, Zuordnung, Zeit, Länge')
const statistics = area('statistik', 'Statistische Erhebungen, Darstellungen und Kennwerte', 'Häufigkeit, Tabelle, Säulendiagramm, Balkendiagramm, Kreisdiagramm, arithmetisches Mittel, Durchschnitt, Median, Spannweite, Boxplot, Quartil')
const chance = area('zufall', 'Häufigkeiten und einfache Zufallsexperimente', 'Chance, Wahrscheinlichkeit, Häufigkeit, Tabelle')
const negativeNumbers = area('negative-zahlen', 'Negative Zahlen darstellen und vergleichen', 'Negative Zahlen, Ganze Zahlen, Betrag, Zahlenstrahl')
const rational = area('rationale-zahlen', 'Mit rationalen Zahlen rechnen', 'Negative Zahlen, Ganze Zahlen, Betrag, Zahlenstrahl, Dezimalzahlen, Bruchrechnung, Addition, Subtraktion, Multiplikation, Division, Distributivgesetz, Vorrangsregeln')
const fractionProducts = area('brueche-vertieft', 'Vertiefte Bruchrechnung', 'Bruchrechnung, Multiplikation, Division, Gemischte Darstellungsformen')
const fractionQuotients = area('bruchdivision', 'Brüche durch Brüche dividieren', 'Bruchrechnung, Division, Kehrwert')
const percent = area('prozent', 'Prozentrechnung', 'Prozent, Prozentrechnung, Sachaufgabe, Proportional')
const algebra = area('terme', 'Terme aufstellen und auswerten', 'Terme, Algebra, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const equations = area('lineare-gleichungen', 'Lineare Gleichungen', 'Äquivalenzumformung, Algebra, Terme, Sachaufgabe')
const binomialFormulas = area('binomische-formeln', 'Klammerterme und binomische Formeln', 'Binomische Formeln, Terme, Distributivgesetz')
const triangles = area('dreieckskonstruktion', 'Dreieckskonstruktionen und Kongruenz', 'Konstruktion, Kongruenz, SSS, Eindeutigkeit, Dreiecke, Winkel, Winkelbeziehungen, Mittelsenkrechte, Winkelhalbierende')
const prism = area('prismen', 'Flächeninhalte und Prismen', 'Fläche, Umfang, Dreiecke, Rechteck, Vierecke, Länge, Volumen, Prisma, Einheiten')
const proportions = area('zuordnungen', 'Proportionale und antiproportionale Zuordnungen', 'Zuordnung, beliebige Zuordnung, Proportional, Antiproportional, Tabelle, Funktionsgraph, Koordinatensystem, Sachaufgabe')
const sequences = area('zahlenfolgen', 'Muster in Zahlenfolgen', 'Folgen, Zahlenverständnis')
const linear = area('lineare-funktionen', 'Lineare Funktionen', 'Lineare Funktionen, Funktionsgraph, Koordinatensystem, Parameter, Stelle, Verhalten, Steigung, Steigungsdreieck, Ordinatenabschnitt, Nullstellen, Schnittpunkt, Punkt, Tabelle')
const multiStep = area('baumdiagramm', 'Mehrstufige Zufallsexperimente und Baumdiagramme', 'Chance, Wahrscheinlichkeit, Baumdiagramm, Häufigkeit, Tabelle')
const interest = area('zinsrechnung', 'Zinsen als Anwendung der Prozentrechnung', 'Zinsrechnung')
const powers = area('potenzen-wurzeln', 'Potenzen, Wurzeln und reelle Zahlen', 'Potenzen, Wurzeln, Zahlenstrahl, Zahlenverständnis')
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme', 'Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Gleichsetzungsverfahren, Äquivalenzumformung, Koeffizientenmatrix, Lineare Funktionen, Schnittpunkt, Funktionsgraph, Punkt')
const quadratic = area('quadratische-funktionen', 'Quadratische Funktionen und ihre Graphen', 'Quadratische Funktionen, Funktionsgraph, Nullstellen, Parameter, Punkt, Koordinatensystem, Stelle, Verhalten, Definitionsbereich, Wertebereich, Wurzeln')
const quadraticEquations = area('quadratische-gleichungen', 'Quadratische Gleichungen und Darstellungsformen', 'Quadratische Funktionen, Quadratische Ergänzung, Scheitelpunktsform, Parameterform quadratischer Funktionen, Binomische Formeln, Nullstellen, Äquivalenzumformung')
const exponential = area('exponential', 'Exponentielle Zusammenhänge und Gleichungen', 'Exponentialfunktion, Potenzen, Logarithmus, Logarithmen, Funktionsgraph, Parameter, Sachaufgabe')
const periodic = area('sinus', 'Sinusfunktion und periodische Vorgänge', 'Periodizität, Trigonometrische Funktionen, Sinus, Kosinus, Funktionsgraph, Stelle, Verhalten, Parameter')
const similarity = area('aehnlichkeit', 'Vergrößern, Verkleinern und Ähnlichkeit', 'Ähnlichkeit, Strahlensatz, Zentrische Streckung, Dreiecke, Länge, Konstruktion')
const circles = area('kreis-koerper', 'Kreise und Körper berechnen', 'Kreis, Zylinder, Pyramide, Fläche, Umfang, Volumen, Einheiten, Länge, Körpernetze')
const solids = area('kegel-kugel', 'Kegel und Kugeln berechnen', 'Kegel, Kugel, Fläche, Volumen, Länge, Körpernetze')
const pythagoras = area('pythagoras', 'Satz des Pythagoras', 'Satz des Pythagoras, Dreiecke, Wurzeln, Länge')
const thales = area('thales', 'Satz des Thales', 'Satz des Thales')
const trig = area('trigonometrie', 'Trigonometrische Beziehungen', 'Trigonometrie, Winkel, Dreiecke, Länge, Sinus, Kosinus, Tangens')
const counting = area('kombinatorik', 'Kombinatorisches Zählen', 'Kombinatorik, Fakultät, Binomialkoeffizient')
const contingency = area('vierfeldertafel', 'Vierfeldertafeln und bedingte Wahrscheinlichkeit', 'Vierfeldertafel, Kontingenztafel, bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Baumdiagramm, Wahrscheinlichkeit, Häufigkeit, Tabelle')

const early = [naturalNumbers, fractions, decimals, measures, shapes, rectangle, angle, diagrams, statistics, chance]
const middle = [rational, fractionProducts, percent, algebra, prism, proportions, chance, statistics, multiStep]
const middleAdvanced = [equations, triangles, angles, linear]
const lateGeometry = [similarity, pythagoras, circles]
const advancedGeometry = [solids, thales, trig]
const oldEarly = [...early, negativeNumbers, sequences]

const obs2010 = [
  band(1, 2, 'Jahrgänge 5–6', '10–17', oldEarly),
  band(3, 4, 'Jahrgänge 7–8 · G/E', '10–12, 19–24', [
    ...middle, fractionQuotients, { ...linear, label: 'Lineare Funktionen (im G-Kurs ggf. vorgezogen)', optional: true },
    ...[equations, triangles, angles].map(topic => minimum(topic, 'e')),
  ]),
  band(5, 6, 'Jahrgänge 9–10 · Berufsbildungsreife, MSA und Oberstufenübergang', '10–12, 25–31', [
    equations, linear, powers, similarity, pythagoras, circles, multiStep, statistics,
    ...[systems, quadratic, quadraticEquations, exponential, periodic, solids, trig, counting].map(topic => minimum(topic, 'e')),
  ]),
]

const obs2026 = [
  band(1, 2, 'Jahrgänge 5–6', '10–12, 19–25', [...early, mappings]),
  band(3, 4, 'Jahrgänge 7–8 · G/E', '10–12, 26–31', [
    rational, fractionProducts, percent, interest, algebra, equations, prism, sequences, proportions, linear, statistics, chance, triangles, angles,
    ...[fractionQuotients, binomialFormulas, multiStep].map(topic => minimum(topic, 'e')),
  ]),
  band(5, 6, 'Jahrgänge 9–10 · Berufsbildungsreife, MSA und Oberstufenübergang', '10–12, 32–39', [
    powers, equations, linear, quadratic, percent, ...lateGeometry, statistics, counting, multiStep,
    ...[systems, quadraticEquations, exponential, periodic, ...advancedGeometry].map(topic => minimum(topic, 'e')),
  ]),
]

const gym2006 = [
  band(1, 2, 'Jahrgänge 5–6', '9–16', oldEarly),
  band(3, 4, 'Jahrgänge 7–8', '9–10, 17–21', [
    ...middle, ...middleAdvanced, fractionQuotients, binomialFormulas, systems, quadratic,
  ]),
  band(5, 5, 'Jahrgang 9 · Übergang in die Einführungsphase', '9–10 und Anlage zur Einschränkung von 2022', [
    powers, quadratic, quadraticEquations, circles, solids, trig, counting, contingency,
  ]),
]

const gym2026 = [
  band(1, 2, 'Jahrgänge 5–6', '10–12, 19–27', [
    ...early, rational, fractionProducts, fractionQuotients, angles, mappings,
  ]),
  band(3, 5, 'Jahrgänge 7–9 · Kompetenzen bis zum Oberstufenübergang', '10–12, 28–36', [
    ...middle, ...middleAdvanced, ...lateGeometry, ...advancedGeometry, sequences, binomialFormulas, powers, systems, quadratic, quadraticEquations, counting, contingency,
  ]),
]

const introduction = [
  { ...powers, label: 'BM 1 · Zahlbereiche, Potenzen und Gleichungen', tags: [...powers.tags, ...equations.tags, ...quadraticEquations.tags, ...systems.tags] },
  { ...trig, label: 'BM 2 · Koordinaten und Trigonometrie', tags: [...trig.tags, 'Koordinatensystem', 'Punkt', 'Strecke'] },
  area('funktionenlehre', 'BM 3 · Funktionen und Funktionsgraphen', 'Polynomfunktion, Potenzen, Wurzeln, Lineare Funktionen, Quadratische Funktionen, Exponentialfunktion, Trigonometrische Funktionen, Periodizität, Logarithmus, Logarithmen, Gebrochen rationale Funktionen, Polstelle, Parameter, Funktionsgraph, Nullstellen, Definitionsbereich, Wertebereich, Stelle, Verhalten, Grenzwerte, Umkehrfunktion'),
  area('ableitungen', 'A1 · Ableitungen, Tangenten und Funktionsuntersuchung', 'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient, Tangentengleichung, Potenzen, Funktionsgraph, Nullstellen, Stelle, Verhalten, Extrempunkte, Wendepunkte, Monotonie, Krümmung, Parameter, Sachaufgabe'),
]

const vectorTags = 'Vektoren, Algebra, Skalarprodukt, Abstand, Betrag, Punkt, Strecke, Winkel, Koordinatensystem, Negative Zahlen, Wurzeln, Potenzen, Dezimalzahlen, Runden, Vorrangsregeln'
const linAlg = area('lineare-algebra', 'Wahlbereich LA · Lineare Algebra und dynamische Prozesse', vectorTags + ', Gleichungssysteme, Einsetzungsverfahren, Additionsverfahren, Matrizen, Übergangsmatrix, Grenzmatrix, Eigenwert, Eigenvektor, Fixvektor, Populationsmatrix')
const geom = area('analytische-geometrie', 'Wahlbereich AG · Analytische Geometrie', vectorTags + ', Vektorprodukt, Gleichungssysteme, Einsetzungsverfahren, Additionsverfahren, Matrizen, Vektorgerade, Vektorebene, Normalenform, Koordinatenform, Parameterform, Lagebeziehung, Schnittpunkt, Schnittwinkel')
const estimation = area('parameterschaetzung', 'Wahlbereich SP · Parameterschätzung und Konfidenzintervalle', 'Konfidenzintervall, Vertrauensintervall')
const hypothesisTest = area('hypothesentests', 'Wahlbereich HY · Hypothesentests', 'Hypothesentest, Signifikanztest, Signifikanzniveau')
const qualification = [
  area('integralrechnung', 'A2 · Integralrechnung', 'Integration, Stammfunktion, Untersumme, Obersumme'),
  area('analysis-vertieft', 'A3 · Vertiefung der Analysis', 'Ableitungen, grafisches Ableiten, Produktregel, Kettenregel, Exponentialfunktion, Gebrochen rationale Funktionen, Polstelle, Potenzen, Wurzeln, Funktionsgraph, Grenzwerte, Funktionssymmetrie, Nullstellen, Definitionsbereich, Wertebereich, Parameter, Stelle, Verhalten, Begrenztes Wachstum, Sachaufgabe'),
  { ...area('quotientenregel', 'A3 · Quotientenregel (optional)', 'Quotientenregel'), optional: true },
  minimum(area('analysis-lk', 'A2/A3 · Vertiefungen im Leistungskurs', 'Rotationskörper, Integralmittelwert, Funktionsschar, Logistisches Wachstum, Partielle Integration, Substitution'), 'ea'),
  { ...contingency, label: 'S1 · Zufallsgrößen und bedingte Wahrscheinlichkeit', tags: [...contingency.tags, 'Erwartungswert', 'Standardabweichung', 'Fakultät', 'Mengen', 'Vereinigung', 'Binomialkoeffizient'] },
  area('binomial', 'S2 · Binomialverteilung', 'Binomialverteilung, Binomialkoeffizient, Fakultät, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Baumdiagramm, Runden'),
  minimum(area('normalverteilung', 'S3 · Normalverteilung', 'Normalverteilung'), 'ea'),
  { ...minimum(estimation, 'ea'), choice: 'stochastik' },
  { ...minimum(hypothesisTest, 'ea'), choice: 'stochastik' },
  { ...linAlg, choice: 'algebra-geometrie' },
  { ...geom, choice: 'algebra-geometrie' },
]

function upper(firstGrade, levels = upperLevels) {
  return {
    firstGrade, lastGrade: firstGrade + 2, kind: 'sek2',
    gradeLabels: ['Einführungsphase', 'Qualifikationsphase, 1. Jahr', 'Qualifikationsphase, 2. Jahr'],
    levels, levelFrom: firstGrade + 1,
    editions: [edition(0, 'oberstufe2022', [
      band(1, 1, 'Einführungsphase', '17–23', introduction),
      band(2, 3, 'Qualifikationsphase', '23–43', qualification),
    ])],
  }
}

function buildBremenCurriculum() {
  return {
    jurisdiction: 'DE-HB',
    source: 'scripts/bremen-curriculum.cjs',
    firstSchoolYear: 2025,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['primar'] },
      oberschule: { label: 'Oberschule', programs: ['obs', 'oberstufe11'] },
      gymnasium: { label: 'Gymnasium', programs: ['gym', 'oberstufe10'] },
      bgy: {
        label: 'Berufliches Gymnasium',
        branchLabel: 'Fachrichtung',
        branches: [
          { id: 'gestaltung', label: 'Gestaltung', programs: ['oberstufe11-grundkurs'] },
          { id: 'gesundheit-soziales', label: 'Gesundheit und Soziales', programs: ['oberstufe11'] },
          { id: 'technik', label: 'Technik', programs: ['oberstufe11'] },
          { id: 'wirtschaft', label: 'Wirtschaft', programs: ['oberstufe11'] },
        ],
      },
    },
    programs: {
      primar: {
        firstGrade: 1, lastGrade: 4, kind: 'primar',
        editions: [
          edition(2025, 'grundschule2025', primaryBands('37–44', false)),
          edition(0, 'grundschule2004', primaryBands('18–19, 27–33', true)),
        ],
      },
      obs: {
        firstGrade: 5, lastGrade: 10, kind: 'sek1', levels: lowerLevels, levelFrom: 7,
        editions: [edition(2027, 'oberschule2026', obs2026), edition(0, 'oberschule2010', obs2010)],
      },
      gym: {
        firstGrade: 5, lastGrade: 9, kind: 'sek1',
        editions: [edition(2027, 'gymnasium2026', gym2026), edition(0, 'gymnasium2006', gym2006)],
      },
      oberstufe10: upper(10),
      oberstufe11: upper(11),
      'oberstufe11-grundkurs': upper(11, [upperLevels[0]]),
    },
  }
}

module.exports = { buildBremenCurriculum }

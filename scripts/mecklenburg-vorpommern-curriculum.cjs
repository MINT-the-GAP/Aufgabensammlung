const plans = 'https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/'

function source(title, filename) {
  return { title: 'Mecklenburg-Vorpommern · ' + title, url: plans + filename }
}

const sources = {
  grundschule2004: source('Mathematik Grundschule (2004)', 'rp-mathe-gs.pdf'),
  grundschule2024: source('Mathematik Grundschule (2024)', 'RP_AB_Ma_1-4_2024.pdf'),
  orientierung2020: {
    title: 'Mecklenburg-Vorpommern · Mathematik Orientierungsstufe (2020, archivierte Endfassung)',
    url: 'https://raw.githubusercontent.com/enpasos/skillpilot/main/curricula/DE/Gymnasium/input/MV/Mathematik_Orientierungsstufe_5_6_2020.pdf',
  },
  orientierung2026: source('Mathematik Orientierungsstufe (2026)', 'RP_Mathematik_5-6_OS_12_2026.pdf'),
  regionalschule2019: source('Mathematik Regionale Schule und Gesamtschule (2019)', 'RP_MA_MR_7-10.pdf'),
  regionalschule2026: source('Mathematik Regionale Schule und Gesamtschule (2026)', 'RP-Mathematik-Sekundarbereich-I-RegS-2026.pdf'),
  gymnasium2019: source('Mathematik Gymnasium und Gesamtschule 7–10 (2019)', 'RP_MA_AHR_7-10.pdf'),
  gymnasium2026: source('Mathematik Gymnasium und Gesamtschule 7–10 (2026)', 'RP-Mathematik-Sekundarbereich-I-Gym-2026.pdf'),
  qualifikation2019: source('Mathematik gymnasiale Oberstufe (2019)', 'RP_MA_SEK2.pdf'),
  fachgymnasium2020: source('Mathematik Fachgymnasium und Abendgymnasium (2020)', 'RP_MA-FG-AG.pdf'),
  fachoberschule2021: source('Mathematik Fachoberschule (2021)', 'rp_2021_Mathematik_FOS.pdf'),
}

const regionalLevels = [
  { id: 'br', label: 'Berufsreife' },
  { id: 'mr', label: 'Mittlere Reife' },
]
const upperLevels = [
  { id: 'ga', label: 'Grundkurs (grundlegendes Anforderungsniveau)' },
  { id: 'ea', label: 'Leistungskurs (erhöhtes Anforderungsniveau)' },
]
const secondaryStartYear = 2027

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

function program(firstGrade, lastGrade, kind, editions, options) {
  return { firstGrade, lastGrade, kind, editions, ...options }
}

function arithmetic(numbers) {
  return numbers.map(number =>
    '01_Algebraische_Grundlagen/01_Grundrechenarten/Aufgabe_' + String(number).padStart(4, '0') + '.md'
  )
}

const primary = [
  area('zahlen', 'Zahldarstellung und Zahlbeziehungen', 'Zahlenstrahl, Zahlenverständnis, Runden, Überschlagen'),
  area('rechnen', 'Grundrechenarten und Rechenstrategien', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Terme, Zahlenstrahl, Zahlenverständnis, Sachaufgabe'),
  area('muster', 'Muster, Strukturen und Zusammenhänge', 'Addition, Grundrechenarten, Zahlenverständnis, Zahlenstrahl, Tabelle, Zuordnung'),
  area('groessen', 'Größen und Messen', 'Messen, Einheiten, Zeit, Masse, Länge, Geld'),
  area('figuren', 'Raum und Form', 'Rechteck, Dreiecke, Vierecke, Kreis, Lagebeziehung, Quader, Körpernetze, Achsenspiegelung'),
  area('daten', 'Daten, Zufall und Kombinatorik', 'Tabelle, Häufigkeit, Chance, Kombinatorik'),
]
const primaryArea = area('flaechen', 'Flächeninhalte und Umfang vergleichen', 'Länge, Fläche, Umfang, Rechteck')

function primaryBands(earlyPages, thirdPages, fourthPages, establishedDivision) {
  const writtenDivision = {
    ...area('schriftliche-division', establishedDivision ? 'Schriftliche Division' : 'Schriftliche Division (Differenzierung)', 'Division'),
    optional: !establishedDivision,
    taskIds: arithmetic(establishedDivision ? [72, 73, 74, 78, 79, 80, 81] : [72, 78, 79, 80, 81]),
  }
  // The actual exercises and results determine the grade at which each file is first offered.
  return [
    {
      ...band(1, 2, 'Schuleingangsphase · Jahrgänge 1–2', earlyPages, primary),
      taskIdsByYear: {
        1: arithmetic([45, 46, 47, 48, 49, 50]),
        2: arithmetic([15, 17, 18, 40]),
      },
    },
    {
      ...band(3, 3, 'Jahrgang 3', thirdPages, primary),
      taskIds: arithmetic([16, 19, 20, 21, 36, 37, 38, 39, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164]),
    },
    {
      ...band(4, 4, 'Jahrgang 4', fourthPages, [...primary, primaryArea, writtenDivision]),
      taskIds: arithmetic([22, 63, 64, 65, 66, 67, 68, 69, 70, 71, 93, 94, 95, 96, 97, 98, 99, 100])
        .concat([3, 4, 5, 6, 7, 8].map(number => '02_Geometrie/01_Grundlagen/Aufgabe_000' + number + '.md')),
    },
  ]
}

const natural = area('natuerliche-zahlen', 'Natürliche Zahlen und Grundrechenarten', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Differenz, Distributivgesetz, Vorrangsregeln, Runden, Überschlagen, Zahlenverständnis, Zahlenstrahl, Terme, Potenzen, Teilbarkeiten, ggT, kgV, Quersumme, Sachaufgabe')
const fractions = area('brueche', 'Brüche und Anteile darstellen und vergleichen', 'Bruchrechnung, Gemischte Darstellungsformen, Prozent, Zahlenstrahl, Zahlenverständnis')
const decimals = area('dezimalzahlen', 'Dezimalzahlen und Größen', 'Dezimalzahlen, Runden, Zahlenstrahl, Zahlenverständnis, Addition, Subtraktion, Multiplikation, Division, Einheiten, Länge, Masse, Zeit, Messen, Sachaufgabe')
const fractionArithmetic = area('bruchrechnen', 'Rechnen mit Brüchen und Dezimalzahlen', 'Bruchrechnung, Gemischte Darstellungsformen, Dezimalzahlen, Addition, Subtraktion, Multiplikation, Division, Kehrwert, Distributivgesetz, Vorrangsregeln, Periodische Dezimalzahl')
const terms = area('terme', 'Terme und einfache Gleichungen', 'Terme, Algebra, Vorrangsregeln, Distributivgesetz, Äquivalenzumformung, Sachaufgabe')
const equations = area('gleichungen', 'Terme umformen und lineare Gleichungen lösen', 'Terme, Algebra, Äquivalenzumformung, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const inequalities = area('ungleichungen', 'Lineare Ungleichungen', 'Ungleichungen, Terme, Äquivalenzumformung')
const binomialFormulas = area('binomische-formeln', 'Binomische Formeln', 'Binomische Formeln, Terme, Distributivgesetz')
const rectangles = area('vierecke', 'Rechtecke, Flächen und Umfänge', 'Rechteck, Vierecke, Fläche, Umfang, Länge, Einheiten')
const planar = area('ebene-geometrie', 'Geometrische Grundbegriffe, Winkel und Koordinaten', 'Winkel, Winkelbeziehungen, Punkt, Strecke, Lagebeziehung, Koordinatensystem, Konstruktion, Länge')
const triangles = area('dreiecke', 'Dreiecke und Konstruktionen', 'Dreiecke, Winkel, Winkelbeziehungen, Fläche, Umfang, Länge, Konstruktion, SSS, Eindeutigkeit')
const congruence = area('kongruenz', 'Kongruenz und besondere Linien', 'Kongruenz, Konstruktion, SSS, Eindeutigkeit, Mittelsenkrechte, Winkelhalbierende, Dreiecke, Winkel')
const symmetry = area('symmetrie', 'Symmetrien und Abbildungen', 'Achsenspiegelung, Punktspiegelung, Drehung, Verschiebung')
const cuboid = area('quader-wuerfel', 'Würfel und Quader', 'Quader, Würfel, Körpernetze, Volumen, Fläche, Rechteck, Länge, Einheiten')
const statistics = area('statistik', 'Statistische Erhebungen, Darstellungen und Kennwerte', 'Häufigkeit, Tabelle, arithmetisches Mittel, Durchschnitt, Median, Spannweite, Kreisdiagramm, Balkendiagramm, Säulendiagramm, Modalwert')
const boxPlot = area('boxplot', 'Stichproben, Quartile und Boxplots', 'Stichprobe, Boxplot, Quartil')
const proportional = area('proportional', 'Proportionale Zuordnungen', 'Proportional, Zuordnung, beliebige Zuordnung, Tabelle, Koordinatensystem, Funktionsgraph, Sachaufgabe')
const proportions = area('zuordnungen', 'Zuordnungen und Dreisatz', 'Proportional, Antiproportional, Zuordnung, beliebige Zuordnung, Tabelle, Koordinatensystem, Funktionsgraph, Sachaufgabe')
const inverseProportional = area('antiproportional', 'Antiproportionale Zuordnungen', 'Antiproportional, Zuordnung, beliebige Zuordnung, Tabelle, Koordinatensystem, Funktionsgraph, Sachaufgabe')
const chances = area('zufall', 'Einstufige Zufallsexperimente', 'Chance, Wahrscheinlichkeit, Häufigkeit, Tabelle')
const tree = area('baumdiagramm', 'Mehrstufige Zufallsexperimente und Pfadregeln', 'Chance, Wahrscheinlichkeit, Häufigkeit, Baumdiagramm, Tabelle')
const counting = area('kombinatorik', 'Kombinatorische Zählverfahren', 'Kombinatorik, Binomialkoeffizient, Fakultät')
const rational = area('rationale-zahlen', 'Ganze und rationale Zahlen', 'Negative Zahlen, Ganze Zahlen, Betrag, Zahlenstrahl, Bruchrechnung, Dezimalzahlen, Addition, Subtraktion, Multiplikation, Division, Distributivgesetz, Vorrangsregeln')
const percent = area('prozent', 'Prozentrechnung', 'Prozent, Prozentrechnung, Proportional, Sachaufgabe')
const interest = area('zinsrechnung', 'Zinsrechnung', 'Zinsrechnung')
const linear = area('lineare-funktionen', 'Lineare und konstante Funktionen', 'Lineare Funktionen, Funktionsgraph, Koordinatensystem, Punkt, Parameter, Stelle, Verhalten, Steigung, Steigungsdreieck, Ordinatenabschnitt, Nullstellen, Tabelle')
const intersections = area('geraden-schnitt', 'Schnittpunkte und Lagebeziehungen von Geraden', 'Schnittpunkt, Lineare Funktionen, Lagebeziehung')
const systemsBasic = area('lgs-grafisch', 'Lineare Gleichungssysteme grafisch lösen', 'Gleichungssysteme, Lineare Funktionen, Funktionsgraph, Koordinatensystem, Schnittpunkt, Punkt')
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme algebraisch lösen', 'Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Gleichsetzungsverfahren, Äquivalenzumformung, Lineare Funktionen, Schnittpunkt, Punkt')
const pythagoras = area('pythagoras', 'Satz des Pythagoras', 'Satz des Pythagoras, Dreiecke, Wurzeln, Länge')
const pythagorasExtended = area('pythagoras-vertieft', 'Umkehrung, Höhen- und Kathetensatz', 'Kathetensatz, Höhensatz, Satz des Pythagoras')
const circle = area('kreis', 'Umfang und Flächeninhalt des Kreises', 'Kreis, Fläche, Umfang, Länge, Einheiten')
const sectors = area('kreis-sektor', 'Kreisring und Kreissektor', 'Kreisring, Kreissektor, Kreisabschnitt')
const prism = area('prismen', 'Prismen und Zylinder', 'Quader, Prisma, Zylinder, Volumen, Fläche, Länge, Einheiten, Körpernetze')
const pyramids = area('pyramiden', 'Pyramiden und zusammengesetzte Körper', 'Pyramide, Volumen, Fläche, Länge, Einheiten, Körpernetze')
const solids = area('koerper', 'Pyramiden, Kegel und Kugeln', 'Pyramide, Kegel, Kugel, Volumen, Fläche, Länge, Einheiten, Körpernetze')
const scaling = area('aehnlichkeit', 'Ähnlichkeit und Strahlensätze', 'Ähnlichkeit, Strahlensatz, Zentrische Streckung, Dreiecke, Konstruktion, Länge')
const powers = area('potenzen-wurzeln', 'Potenzen und Wurzeln', 'Potenzen, Wurzeln, Zahlenverständnis')
const reals = area('reelle-zahlen', 'Reelle Zahlen und Zahlbereiche', 'Wurzeln, Mengen, Vereinigung, Zahlenstrahl, Zahlenverständnis')
const quadratic = area('quadratisch', 'Quadratische Funktionen und Gleichungen', 'Quadratische Funktionen, Nullstellen, Parameterform quadratischer Funktionen, Quadratische Ergänzung, Scheitelpunktsform, Binomische Formeln, Funktionsgraph, Parameter, Punkt, Stelle, Verhalten, Schnittpunkt, Wurzeln, Potenzen, Äquivalenzumformung')
const powerFunctions = area('potenzfunktionen', 'Potenz- und Wurzelfunktionen', 'Potenzfunktion, Wurzelfunktion, Wurzeln, Potenzen, Funktionsgraph, Definitionsbereich, Wertebereich, Parameter, Stelle, Verhalten')
const log = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmen, Logarithmus, Exponentialfunktion, Potenzen, Äquivalenzumformung, Funktionsgraph, Parameter')
const growth = area('exponential', 'Exponentielle Zusammenhänge', 'Exponentialfunktion, Potenzen, Funktionsgraph, Parameter, Stelle, Verhalten, Sachaufgabe, Zinsrechnung')
const trig = area('trigonometrie', 'Trigonometrie, Sinus- und Kosinussatz', 'Trigonometrie, Winkel, Dreiecke, Länge, Sinus, Kosinus, Tangens, Sinussatz, Kosinussatz')
const sinus = area('sinus', 'Sinusfunktion und periodische Vorgänge', 'Periodizität, Trigonometrische Funktionen, Funktionsgraph, Parameter, Stelle, Verhalten, Sinus, Kosinus')
const mathsSoftware = area('mathematiksystem', 'Digitales Mathematiksystem', 'Computeralgebrasystem, Modulares Mathematiksystem')

const orientation5 = [natural, terms, planar, rectangles, fractions, decimals, statistics]
const orientation6 = [fractionArithmetic, symmetry, triangles, planar, proportional, cuboid]
const orientationOld6 = [natural, fractionArithmetic, statistics, chances, tree, planar, symmetry, triangles, cuboid]

function orientation(grade, oldTopics, currentTopics, oldPages, currentPages) {
  const label = 'Orientierungsstufe · Jahrgang ' + grade
  return program(grade, grade, 'sek1', [
    edition(2026, 'orientierung2026', [band(1, 1, label, currentPages, currentTopics)]),
    edition(0, 'orientierung2020', [band(1, 1, label, oldPages, oldTopics)]),
  ], { gradeLabels: ['Orientierungsstufe'] })
}

const regionalCommon7 = [rational, percent, interest, planar, triangles, rectangles]
const regionalCommon8 = [equations, linear, pythagoras, prism, chances]
const regionalOld = [
  band(1, 1, 'Jahrgang 7', '15–20', [...regionalCommon7, proportions, cuboid, minimum(congruence, 'mr')]),
  band(2, 2, 'Jahrgang 8', '21–26', [
    ...regionalCommon8, ...[intersections, inequalities, binomialFormulas, tree].map(topic => minimum(topic, 'mr')),
  ]),
  band(3, 3, 'Jahrgang 9 · Berufsreife und Vorbereitung auf die Mittlere Reife', '27–32', [
    statistics, powers, systemsBasic, ...[reals, scaling, systems, quadratic].map(topic => minimum(topic, 'mr')),
  ]),
  band(4, 4, 'Jahrgang 10 · Mittlere Reife', '33–40', [powers, powerFunctions, growth, trig, sinus, solids, tree, counting]),
]
const regionalNew = [
  band(1, 1, 'Jahrgang 7', '17–25', [...regionalCommon7, terms, inverseProportional, statistics, circle, minimum(sectors, 'mr')]),
  band(2, 2, 'Jahrgang 8', '26–33', [
    ...regionalCommon8, inequalities, pyramids, ...[intersections, tree, pythagorasExtended].map(topic => minimum(topic, 'mr')),
  ]),
  band(3, 3, 'Jahrgang 9 · Berufsreife und Vorbereitung auf die Mittlere Reife', '34–41', [
    powers, statistics, systemsBasic, solids, ...[reals, boxPlot, systems, scaling].map(topic => minimum(topic, 'mr')),
  ]),
  band(4, 4, 'Jahrgang 10 · Mittlere Reife', '42–50', [quadratic, powers, powerFunctions, growth, trig, sinus, tree, counting]),
]

function regional(lastGrade) {
  const length = lastGrade - 6
  return program(7, lastGrade, 'sek1', [
    edition(secondaryStartYear, 'regionalschule2026', regionalNew.slice(0, length)),
    edition(0, 'regionalschule2019', regionalOld.slice(0, length)),
  ], { levels: regionalLevels, gradeLabels: ['', '', 'Berufsreife', 'Mittlere Reife'] })
}

const gymEarly = [rational, percent, interest, planar, triangles, rectangles, congruence]
const gymMiddle = [linear, intersections, equations, inequalities, binomialFormulas, pythagoras, pythagorasExtended, prism, tree, scaling]
const gymLate = [statistics, powers, reals, systems, quadratic, powerFunctions]
const gymIntroduction = [mathsSoftware, log, growth, trig, sinus, solids, tree, counting, chances]
const gymOld = [
  band(1, 1, 'Jahrgang 7', '15–20', [...gymEarly, proportions, cuboid]),
  band(2, 2, 'Jahrgang 8', '21–26', gymMiddle),
  band(3, 3, 'Jahrgang 9', '27–33', gymLate),
  band(4, 4, 'Jahrgang 10 · Einführungsphase', '34–41', gymIntroduction),
]
const gymNew = [
  band(1, 1, 'Jahrgang 7', '17–26', [...gymEarly, terms, inverseProportional, statistics, circle, sectors]),
  band(2, 2, 'Jahrgang 8', '27–34', [...gymMiddle.filter(topic => topic !== scaling), pyramids]),
  band(3, 3, 'Jahrgang 9', '35–43', [...gymLate, boxPlot, scaling]),
  band(4, 4, 'Jahrgang 10 · Einführungsphase', '44–53', gymIntroduction),
]

const polynomial = area('ganzrationale-funktionen', 'Ganzrationale Funktionen und Potenzfunktionen', 'Polynomfunktion, Potenzen, Funktionsgraph, Nullstellen, Parameter, Definitionsbereich, Wertebereich, Funktionssymmetrie, Stelle, Verhalten, Quadratische Funktionen, Wurzeln')
const limits = area('grenzwerte', 'Grenzwerte und Stetigkeit', 'Grenzwerte, Stetigkeit, Gebrochen rationale Funktionen, Funktionsgraph, Verhalten, Stelle, Polstelle, Definitionsbereich, Potenzen, Folgen')
const derivatives = area('ableitungen', 'Ableitungen und Funktionsuntersuchung', 'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient, Tangentengleichung, Produktregel, Potenzen, Funktionsgraph, Nullstellen, Extrempunkte, Wendepunkte, Stelle, Verhalten, Parameter, Krümmung, Monotonie, Sachaufgabe')
const chainRule = { ...area('kettenregel', 'Kettenregel', 'Kettenregel, Ableitungen, Wurzeln, Produktregel, Logarithmus'),
  focusTags: ['Kettenregel'] }
const optimization = area('anwendungen-differentialrechnung', 'Extremwertprobleme und Rekonstruktion', 'Extremwertaufgabe, Rekonstruktion, Ableitungen, Gleichungssysteme, Funktionsgraph, Parameter, Stelle, Verhalten, Sachaufgabe')
const family = area('funktionenscharen', 'Funktionenscharen mit einem Parameter', 'Funktionsschar')
const advancedFamily = area('funktionenscharen-vertieft', 'Funktionenscharen mit mehreren Parametern und Ortskurven', 'Ortskurve, Mehrparametrige Funktionenschar')
const vectors = area('vektoren', 'Vektoren und Skalarprodukt', 'Vektoren, Algebra, Skalarprodukt, Abstand, Betrag, Punkt, Strecke, Winkel, Koordinatensystem, Negative Zahlen, Wurzeln, Potenzen, Dezimalzahlen, Runden, Vorrangsregeln')
const crossProduct = { ...area('vektorprodukt', 'Vektorprodukt (im Grundkurs als Vertiefung)',
  'Vektorprodukt, Vektoren, Skalarprodukt, Algebra, Betrag, Potenzen, Vorrangsregeln'), focusTags: ['Vektorprodukt'] }
const vectorGeometry = area('geraden-ebenen', 'Geraden und Ebenen im Raum', 'Vektorgerade, Vektorebene, Parameterform, Koordinatenform, Lagebeziehung, Schnittpunkt, Gleichungssysteme')
const matrix = area('matrizen', 'Matrizen und Abbildungsmatrizen', 'Matrizen, Abbildungsmatrix')
const distances = area('abstaende-winkel', 'Abstände und Schnittwinkel bei Geraden und Ebenen', 'Normalenform, Abstandsberechnung, Schnittwinkel')
const probability = area('bedingte-wahrscheinlichkeit', 'Bedingte Wahrscheinlichkeit und Vierfeldertafeln', 'Chance, Wahrscheinlichkeit, Häufigkeit, Tabelle, Baumdiagramm, Vierfeldertafel, Kontingenztafel, bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit')
const binomial = area('binomial', 'Binomialverteilung und Kenngrößen', 'Binomialverteilung, Binomialkoeffizient, Fakultät, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Baumdiagramm, Runden')
const hypothesis = area('hypothesentest', 'Hypothesentests', 'Hypothesentest, Signifikanztest')
const normal = area('normalverteilung', 'Normalverteilung', 'Normalverteilung')
const integral = area('integralrechnung', 'Integralrechnung und Flächen', 'Integration, Stammfunktion, Untersumme, Obersumme')
const integralAdvanced = area('integralrechnung-vertieft', 'Weiterführende Integrationsregeln und Rotationskörper', 'Partielle Integration, Substitution, Rotationskörper, Bogenlänge, Mantelfläche')

const qualification = [
  limits, derivatives, family, optimization, vectors, crossProduct, vectorGeometry, probability, binomial, integral,
  ...[chainRule, advancedFamily, matrix, distances, hypothesis, normal, integralAdvanced].map(topic => minimum(topic, 'ea')),
]
const qualificationLabels = ['Qualifikationsphase, 1. Jahr', 'Qualifikationsphase, 2. Jahr']
const orientationPrograms = ['orientierung5', 'orientierung6']
const gymPrograms = ['gym', 'qualifikation']

function branch(id, label, programs, lowerLevel) {
  return { id, label, programs, ...(lowerLevel && { lowerLevel }) }
}

function buildMecklenburgVorpommernCurriculum() {
  return {
    jurisdiction: 'DE-MV',
    source: 'scripts/mecklenburg-vorpommern-curriculum.cjs',
    firstSchoolYear: 2024,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['primar'] },
      orientierungsstufe: { label: 'Schulartunabhängige Orientierungsstufe', programs: orientationPrograms },
      regionalschule: {
        label: 'Regionale Schule',
        branchLabel: 'Bildungsgang oder Anspruchsniveau',
        branches: [
          branch('orientierung', 'Orientierungsstufe (5–6)', orientationPrograms),
          branch('berufsreife', 'Berufsreife (BR-Niveau)', ['regional79'], 'br'),
          branch('mittlere-reife', 'Mittlere Reife (MR-Niveau)', ['regional710'], 'mr'),
        ],
      },
      igs: {
        label: 'Integrierte Gesamtschule (IGS)',
        branchLabel: 'Anspruchsebene oder Bildungsgang',
        branches: [
          branch('orientierung', 'Orientierungsstufe (5–6)', orientationPrograms),
          branch('basiskurs', 'Basiskurs (untere Anspruchsebene, 7–9)', ['regional79'], 'br'),
          branch('erweiterungskurs', 'Erweiterungskurs (mittlere Anspruchsebene, 7–9)', ['regional79'], 'mr'),
          branch('untere-ebene', 'Untere Anspruchsebene bei zwei Niveaus (7–9)', ['regional79'], 'mr'),
          branch('gymnasialkurs', 'Gymnasialkurs (obere Anspruchsebene, 7–9)', ['gym79']),
          branch('mittlere-reife', 'Bildungsgang Mittlere Reife (ab 10)', ['regional10'], 'mr'),
          branch('gymnasial', 'Gymnasialer Bildungsgang (ab 10)', ['gym10', 'qualifikation']),
        ],
      },
      kgs: {
        label: 'Kooperative Gesamtschule (KGS)',
        branchLabel: 'Bildungsgang oder Anspruchsniveau',
        branches: [
          branch('orientierung', 'Orientierungsstufe (5–6)', orientationPrograms),
          branch('berufsreife', 'Regionalschulbildungsgang · Berufsreife (BR)', ['regional79'], 'br'),
          branch('mittlere-reife', 'Regionalschulbildungsgang · Mittlere Reife (MR)', ['regional710'], 'mr'),
          branch('gymnasial', 'Gymnasialer Bildungsgang (7–12)', gymPrograms),
        ],
      },
      gymnasium: { label: 'Gymnasium', programs: gymPrograms },
      bgy: { label: 'Berufliches Gymnasium (Fachgymnasium)', programs: ['fachgymnasium'] },
      abendgymnasium: { label: 'Abendgymnasium', programs: ['fachgymnasium'] },
      fachoberschule: { label: 'Fachoberschule', programs: ['fachoberschule'] },
    },
    programs: {
      primar: program(1, 4, 'primar', [
        edition(2024, 'grundschule2024', primaryBands('14–35', '36–53', '54–70', false)),
        edition(0, 'grundschule2004', primaryBands('26–28', '28–31', '28–31', true)),
      ]),
      orientierung5: orientation(5, orientation5, orientation5, '14–19', '17–24'),
      orientierung6: orientation(6, orientationOld6, orientation6, '20–25', '25–31'),
      regional79: regional(9),
      regional710: regional(10),
      regional10: program(10, 10, 'sek1', [
        edition(secondaryStartYear + 3, 'regionalschule2026', [{ ...regionalNew[3], start: 1, end: 1 }]),
        edition(0, 'regionalschule2019', [{ ...regionalOld[3], start: 1, end: 1 }]),
      ], { levels: regionalLevels, gradeLabels: ['Mittlere Reife'] }),
      gym79: program(7, 9, 'sek1', [
        edition(secondaryStartYear, 'gymnasium2026', gymNew.slice(0, 3)),
        edition(0, 'gymnasium2019', gymOld.slice(0, 3)),
      ]),
      gym: program(7, 10, 'sek1', [
        edition(secondaryStartYear, 'gymnasium2026', gymNew),
        edition(0, 'gymnasium2019', gymOld),
      ], { gradeLabels: ['', '', '', 'Einführungsphase'] }),
      gym10: program(10, 10, 'sek1', [
        edition(secondaryStartYear + 3, 'gymnasium2026', [{ ...gymNew[3], start: 1, end: 1 }]),
        edition(0, 'gymnasium2019', [{ ...gymOld[3], start: 1, end: 1 }]),
      ], { gradeLabels: ['Einführungsphase'] }),
      qualifikation: program(11, 12, 'sek2', [
        edition(0, 'qualifikation2019', [band(1, 2, 'Qualifikationsphase · Jahrgänge 11–12', '16–25', qualification)]),
      ], { levels: upperLevels, levelFrom: 11, gradeLabels: qualificationLabels }),
      fachgymnasium: program(11, 13, 'bg', [
        edition(0, 'fachgymnasium2020', [
          band(1, 1, 'Einführungsphase · Jahrgang 11', '16–24', [mathsSoftware, polynomial, systems, log, growth, sinus, probability, counting, binomial]),
          band(2, 3, 'Qualifikationsphase · Jahrgänge 12–13', '25–34', qualification),
        ]),
      ], { levels: upperLevels, levelFrom: 12, gradeLabels: ['Einführungsphase', ...qualificationLabels] }),
      fachoberschule: program(12, 12, 'fachoberschule', [
        edition(0, 'fachoberschule2021', [
          band(1, 1, 'Fachoberschule · Jahrgang 12', '15–22', [linear, quadratic, polynomial, powerFunctions, growth, derivatives, family, optimization, integral, probability]),
        ]),
      ]),
    },
  }
}

module.exports = { buildMecklenburgVorpommernCurriculum }

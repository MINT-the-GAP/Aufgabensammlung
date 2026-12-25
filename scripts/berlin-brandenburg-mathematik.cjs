const plans = 'https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/Rahmenlehrplanprojekt/amtliche_Fassung/'

const sources = {
  rlp2015: {
    title: 'Berlin-Brandenburg · Teil C Mathematik 1–10 (2015)',
    url: 'https://bildungsserver.berlin-brandenburg.de/mathematik/rahmenlehrplaene-und-bildungsstandards-1',
  },
  rlp2023: {
    title: 'Berlin-Brandenburg · Teil C Mathematik 1–10 (2023)',
    url: plans + 'Teil_C_Mathematik_2015_10_13_Ma_14.08.2023_Berlin_23_11.pdf',
  },
}

function area(id, label, tags = '', taskIds) {
  return { id, label, tags: tags ? tags.split(', ') : [], ...(taskIds && { taskIds }) }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function jointEditions(sinceByGrade, bands) {
  return [
    { sinceByGrade, source: 'rlp2023', bands: bands(true) },
    { since: 0, source: 'rlp2015', bands: bands(false) },
  ]
}

function tasks(folder, ...numbers) {
  return numbers.flatMap(number => {
    const [first, last] = Array.isArray(number) ? number : [number, number]
    return Array.from({ length: last - first + 1 }, (_, index) =>
      folder + '/Aufgabe_' + String(first + index).padStart(4, '0') + '.md')
  })
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const fractions = '01_Algebraische_Grundlagen/04_Bruchrechnung'
const decimals = '01_Algebraische_Grundlagen/05_Dezimalzahlen'
const divisibility = '01_Algebraische_Grundlagen/03_Teilbarkeiten'
const geometry = '02_Geometrie/01_Grundlagen'
const rectangles = '02_Geometrie/04_Rechtecke'
const angles = '02_Geometrie/05_Winkel'
const quadrilaterals = '02_Geometrie/08_Vierecke'
const data = '06_Stochastik/01_Grundlagen'
const basicOperations = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Zahlenstrahl, Zahlenverständnis, Terme, Sachaufgabe'
const rationalPrerequisites = 'Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'

// Task selections for primary school stay tied to the exercise, including untagged prerequisites.
const earlyArithmetic = area('rechnen', 'Addieren und Subtrahieren am Zahlenstrahl', basicOperations,
  tasks(arithmetic, [45, 50]))
const hundredArithmetic = area('rechnen', 'Grundrechenarten bis 100', basicOperations,
  tasks(arithmetic, 15, 17, 18, [45, 50]))
const millionArithmetic = area('rechnen', 'Kopfrechnen und schriftliche Rechenverfahren', basicOperations,
  tasks(arithmetic, [63, 71], [93, 98], [121, 126], [151, 164]))
const earlyGeometry = area('figuren', 'Ebene Figuren, Körper und Lagebeziehungen')
const measuresGap = area('groessen', 'Größen vergleichen und messen')
const earlyData = area('daten', 'Einfache Datenerhebungen, Zufall und Zählprobleme')
const patterns = area('muster', 'Muster, Beziehungen und Platzhalter')
const earlyNumbers = area('zahlen', 'Zählen, Zahlzerlegungen und Stellenwerte')
const primaryEarly = [earlyNumbers, earlyGeometry, measuresGap, earlyData, patterns]
const primaryC = [
  area('zahlen', 'Stellenwerte, Zahlenstrahl und Runden', 'Zahlenstrahl, Zahlenverständnis, Runden',
    tasks(arithmetic, [36, 40]).concat(tasks('01_Algebraische_Grundlagen/Runden', [1, 4]))),
  area('flaechen', 'Länge, Umfang und Flächeninhalt von Rechtecken', 'Länge, Strecke, Messen, Rechteck, Umfang, Fläche, Einheiten',
    tasks(geometry, [3, 8])),
  earlyGeometry, measuresGap, earlyData, patterns,
]
const levelD = [
  area('bruchdarstellung', 'Brüche erkennen, vergleichen, kürzen und erweitern', 'Bruchrechnung, Zahlenverständnis',
    tasks(fractions, [1, 10], [95, 99], 161, 162)),
  area('bruchrechnen', 'Mit Brüchen rechnen und Anteile bestimmen',
    'Bruchrechnung, Addition, Subtraktion, Multiplikation, Division, Kehrwert, Zahlenverständnis, Vorrangsregeln, Sachaufgabe',
    tasks(fractions, [11, 46], 90, [101, 106], 163, 164)),
  area('dezimalzahlen', 'Dezimalzahlen darstellen und berechnen',
    'Dezimalzahlen, Bruchrechnung, Zahlenstrahl, Zahlenverständnis, Runden, Addition, Subtraktion, Multiplikation, Division, Vorrangsregeln',
    tasks(decimals, [1, 3], [7, 34], [39, 44])),
  area('teilbarkeit', 'Teilbarkeit, Vielfache und gemeinsame Teiler', 'Teilbarkeiten, ggT, kgV, Quersumme, Vorrangsregeln',
    tasks(divisibility, [1, 8])),
  area('schriftliche-division', 'Schriftliche Division natürlicher Zahlen', 'Division',
    tasks(arithmetic, [72, 74], [78, 81])),
  area('winkel', 'Winkel messen, zeichnen und Winkelbeziehungen nutzen', 'Winkel, Winkelbeziehungen, Messen', tasks(angles, 1, 2)),
  area('flaechen-d', 'Umfang, Flächeninhalt und Volumen', 'Rechteck, Quader, Volumen, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen, Strecke, Messen',
    tasks(geometry, [3, 8]).concat(tasks(rectangles, [1, 6]))),
  area('vierecke', 'Vierecke erkennen und beschreiben', 'Vierecke', tasks(quadrilaterals, [7, 10])),
  area('kennwerte-d', 'Minimum, Maximum und Spannweite', 'Spannweite', tasks(data, 1, 2)),
  area('wuerfelnetze', 'Körpernetze, Ansichten und Symmetrie'),
  area('zuordnungen-d', 'Zuordnungen darstellen, Tabellen und Diagramme lesen'),
  area('zufall-d', 'Einfache Zufallsexperimente und Zählstrategien'),
]

const levelE = [
  area('rationale-zahlen', 'Mit rationalen Zahlen rechnen', rationalPrerequisites + ', Addition, Subtraktion, Multiplikation, Division, Vorrangsregeln, Distributivgesetz, Betrag, Signum, Zahlenstrahl, Periodizität, Kehrwert'),
  area('prozent', 'Prozentrechnung und Verhältnisgleichungen', 'Prozent, Dezimalzahlen, Bruchrechnung, Äquivalenzumformung, Sachaufgabe'),
  area('zuordnungen', 'Proportionale und antiproportionale Zuordnungen', 'Zuordnung, Proportional, Antiproportional, beliebige Zuordnung, Eindeutigkeit, Tabelle, Koordinatensystem, Punkt, Stelle'),
  area('terme', 'Terme umformen und lineare Gleichungen lösen', 'Terme, Grundrechenarten, Vorrangsregeln, Äquivalenzumformung, Distributivgesetz, Einheiten, Sachaufgabe, ' + rationalPrerequisites),
  area('dreiecke', 'Winkelbeziehungen, Dreiecke und zusammengesetzte Flächen', 'Winkel, Winkelbeziehungen, Dreiecke, Vierecke, Rechteck, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen, Koordinatensystem, Punkt, Messen'),
  area('konstruktion', 'Dreieckskonstruktion und Kongruenz', 'Konstruktion, Kongruenz, Dreiecke, SSS'),
  area('pythagoras', 'Satz des Pythagoras und seine Umkehrung', 'Satz des Pythagoras, Dreiecke, Wurzeln, Länge'),
  area('kreis', 'Umfang und Flächeninhalt des Kreises', 'Kreis'),
  area('koerper-e', 'Netze und Volumen gerader Prismen und Zylinder'),
  area('massstab', 'Maßstab und geometrische Ähnlichkeit'),
  area('zufall', 'Einstufige Zufallsexperimente und Häufigkeiten', 'Wahrscheinlichkeit, Chance, Häufigkeit, Bruchrechnung'),
  area('diagramme-e', 'Häufigkeitstabellen und Diagramme vergleichen'),
  area('kennwerte', 'Mittelwerte, Median und weitere Kennwerte', 'arithmetisches Mittel, Median, Spannweite, Häufigkeit'),
]
const levelF = [
  area('lineare-funktionen', 'Lineare Funktionen und grafische Lösungen', 'Lineare Funktionen, Funktionsgraph, Nullstellen, Schnittpunkt, Dreiecke, Fläche, ' + rationalPrerequisites),
  area('gleichungssysteme-grafisch', 'Lineare Gleichungssysteme grafisch lösen und systematisch prüfen', 'Gleichungssysteme, Lineare Funktionen, Funktionsgraph, Schnittpunkt, Koordinatensystem, Punkt'),
  area('potenzen-f', 'Potenzen und Wurzeln', 'Potenzen, Wurzeln, Dezimalzahlen, Bruchrechnung'),
  area('zinsrechnung', 'Prozentrechnung mit Zinsen und Rabatten', 'Zinsrechnung'),
  area('geometrie-f', 'Zusammengesetzte Körper und gerade quadratische Pyramiden'),
  area('boxplots', 'Stichproben und Boxplots', 'Boxplot, Quartil'),
  area('baum', 'Mehrstufige Experimente und Pfadregeln', 'Baumdiagramm, Wahrscheinlichkeit'),
]
const levelG = [
  area('gleichungssysteme', 'Lineare Gleichungssysteme rechnerisch lösen', 'Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Bruchrechnung, Negative Zahlen, Sachaufgabe'),
  area('quadratisch', 'Quadratische Funktionen und Gleichungen', 'Quadratische Funktionen, Scheitelpunktsform, Parameterform quadratischer Funktionen, Quadratische Ergänzung, Binomische Formeln, Gemischte Darstellungsformen, Lineare Funktionen, Funktionsgraph, Nullstellen, Schnittpunkt, Gleichungssysteme, ' + rationalPrerequisites),
  area('potenzen-g', 'Reelle Zahlen und Potenzgesetze', 'Potenzen, Wurzeln, Bruchrechnung, Dezimalzahlen, Negative Zahlen, Mengen, Vorrangsregeln'),
  area('trigonometrie', 'Trigonometrie einschließlich Sinus- und Kosinussatz', 'Trigonometrie, Winkel, Dreiecke, Wurzeln, Länge'),
  area('funktionen-g', 'Einfache Sinus- und Exponentialfunktionen', 'Sinusfunktion, Exponentialfunktionen'),
  area('koerper-g', 'Volumen und Oberfläche von Pyramide, Kegel und Kugel'),
  area('zaehlverfahren', 'Kombinatorische Zählverfahren', 'Fakultät, Binomialkoeffizient, Bruchrechnung'),
]
const levelH = [
  area('logarithmen', 'Potenz- und Exponentialgleichungen, Logarithmen', 'Logarithmen, Potenzen, Wurzeln, Bruchrechnung, Negative Zahlen'),
  area('funktionen-h', 'Potenz-, Exponential- und ganzrationale Funktionen', 'Polynomfunktion, Funktionsgraph, Nullstellen, Parameter, Definitionsbereich, Wertebereich, Verhalten, Funktionssymmetrie'),
  area('trigonometrische-funktionen', 'Sinus- und Kosinusfunktionen mit Parametern', 'Sinusfunktion, Kosinusfunktion, Periodizität'),
  area('geometrie-h', 'Raumgeometrie und zusammengesetzte Körper'),
  area('daten-h', 'Verteilungen und das Gesetz der großen Zahlen auswerten'),
]

function primaryAreas(grade) {
  if (grade === 1) return [earlyArithmetic, ...primaryEarly]
  if (grade === 2) return [hundredArithmetic, ...primaryEarly]
  if (grade === 3) {
    const arithmeticC = { ...millionArithmetic, taskIds: tasks(arithmetic, [15, 21], [45, 50], [151, 164]) }
    return [arithmeticC, ...primaryC.filter(topic => topic.id !== 'flaechen')]
  }
  if (grade === 4) return [millionArithmetic, ...primaryC]
  return [millionArithmetic, ...primaryC, ...levelD]
}

const areasByLevel = { D: levelD, E: levelE, F: levelF, G: levelG, H: levelH }

function secondaryAreas(level, revised, firstLevel = 'D') {
  const areas = Object.entries(areasByLevel)
    .filter(([stage]) => stage >= firstLevel && stage <= level)
    .flatMap(([stage, topics]) => topics.map(({ taskIds, ...topic }) => ({
      ...topic,
      label: topic.label + ' (' + stage + ')',
    })))
  if (revised && firstLevel <= 'E' && level >= 'E') {
    areas.push(area('relative-haeufigkeit-simulation', 'Zweistufige Zufallsexperimente simulieren (E)'))
  }
  if (revised && firstLevel <= 'F' && level >= 'F') {
    areas.push(area('histogramme', 'Daten in Histogrammen darstellen (F)', 'Histogramm'))
  }
  return areas
}

module.exports = { area, band, jointEditions, primaryAreas, secondaryAreas, sources, tasks }

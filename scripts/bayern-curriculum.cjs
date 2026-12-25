const lehrplanPlus = 'https://www.lehrplanplus.bayern.de/'
const fachlehrplan = lehrplanPlus + 'fachlehrplan/'
const g8Archive = 'https://www.gym8-lehrplan.bayern.de/contentserv/3.1.neu/g8.de/'
const businessArchive = 'https://www.wsalp.de/fileadmin/Redaktion/04_Unsere_Schule/LehrplanPLUS_Wirtschaftsschule_-_August_2014.pdf'
const sources = {}
const programs = {}

function source(id, title, url) {
  sources[id] = { title: 'Bayern · ' + title, url }
  return id
}

function subjectUrl(school, grade, variant = '') {
  return fachlehrplan + school + '/' + grade + '/mathematik' + (variant ? '/' + variant : '')
}

function area(id, label, focus = '', prerequisites = '', options) {
  const focusTags = focus ? focus.split(', ') : []
  return { id, label, focusTags, tags: focusTags.concat(prerequisites ? prerequisites.split(', ') : []), ...options }
}

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function gradeEdition(sourceId, label, areas, since = 0, pages = 'Fachlehrplan · Lernbereiche nach Unterrichtsstand') {
  return { since, source: sourceId, bands: [band(1, 1, label, pages, areas)] }
}

function registerProgram(id, firstGrade, lastGrade, kind, editions, options) {
  programs[id] = { firstGrade, lastGrade, kind, requireExplicitAreas: true, editions, ...options }
  return id
}

function subjectGrade(id, school, grade, title, areas, options = {}) {
  const { variant, label = 'Jahrgangsstufe ' + grade, pages, kind = 'sek1', ...availability } = options
  const sourceId = source(id, title, subjectUrl(school, grade, variant))
  return registerProgram(id, grade, grade, kind, [gradeEdition(sourceId, label, areas, 0, pages)], availability)
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const derivatives = '05_Differentiation_und_Integration/01_Ableitungen'
const numberLine = 'Zahlenstrahl, Zahlenverständnis'
const operations = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten'
const numbers = 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'
const algebra = numbers + ', Terme, Äquivalenzumformung, Vorrangsregeln, Distributivgesetz'

// Task IDs keep whole worksheets within the intended number range.
const earlyNumberLine = tasks(arithmetic, 45, 46, 47, 48, 49, 50)
const additionWalls = tasks(arithmetic, 15, 17, 18)
const primaryGaps = [
  area('raum-form', 'Lagebeziehungen, Figuren, Körper und Symmetrie'),
  area('groessen', 'Größen und Messen · Geld, Zeit und Masse'),
  area('daten', 'Tabellen, Kombinatorik und einfacher Zufall'),
]
const earlyPrimary = [...primaryGaps, area('muster', 'Muster und Strukturen')]
const latePrimary = [
  ...primaryGaps,
  area('muster', 'Additive Muster auf dem Hunderterfeld', 'Addition', 'Grundrechenarten',
    { taskIds: tasks(arithmetic, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164) }),
  area('laengen', 'Strecken in Längeneinheiten messen', 'Messen', 'Strecke', { taskIds: tasks(geometry, 11, 12) }),
]
const primarySources = [
  source('gs12', 'LehrplanPLUS Grundschule · Mathematik 1/2', subjectUrl('grundschule', '1_2')),
  source('gs34', 'LehrplanPLUS Grundschule · Mathematik 3/4', subjectUrl('grundschule', '3_4')),
]
const primaryAreas = [
  [
    area('rechnen', 'Addition und Subtraktion am Zahlenstrahl bis 20', 'Addition, Subtraktion',
      numberLine + ', Terme', { taskIds: earlyNumberLine }),
    area('zahlen', 'Zählen, Zahlen vergleichen und zerlegen'),
    ...earlyPrimary,
  ],
  [
    area('rechnen', 'Addition und Subtraktion bis 100', 'Addition, Subtraktion',
      numberLine + ', Terme', { taskIds: [...earlyNumberLine, ...additionWalls] }),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 40) }),
    area('einmaleins', 'Einmaleins und zugehörige Umkehraufgaben'),
    ...earlyPrimary,
  ],
  [
    area('rechnen', 'Rechenmauern und Rechenstrategien', operations, '',
      { taskIds: [...additionWalls, ...tasks(arithmetic, 19, 20, 21)] }),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 36, 40) }),
    area('flaechen', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Fläche', 'Länge',
      { taskIds: tasks(geometry, 3, 4, 5) }),
    ...latePrimary,
  ],
  [
    area('zahlen', 'Zahlen bis 1.000.000 darstellen, ordnen und runden', numberLine + ', Runden', '',
      { taskIds: [...tasks(arithmetic, 36, 37, 38, 39, 40), ...tasks('01_Algebraische_Grundlagen/Runden', 1, 2, 3)] }),
    area('schriftlich', 'Schriftlich addieren, subtrahieren und multiplizieren', 'Addition, Subtraktion, Multiplikation',
      'Grundrechenarten', { taskIds: tasks(arithmetic, 63, 64, 65, 66, 67, 68, 69, 70, 71, 121, 122, 123, 124, 125, 126) }),
    area('division', 'Schriftlich durch einstellige Divisoren teilen', 'Division', '',
      { taskIds: tasks(arithmetic, 72, 78, 79, 80, 81, 82, 83) }),
    area('sachaufgaben', 'Sachaufgaben zu Addition und Subtraktion', 'Sachaufgabe', 'Addition, Subtraktion, Grundrechenarten',
      { taskIds: tasks(arithmetic, 93, 94, 95, 96, 101, 102, 103, 104) }),
    area('flaechen', 'Flächeninhalt und Umfang mit Einheitsmaßen ermitteln', 'Rechteck, Fläche, Umfang', 'Länge',
      { taskIds: tasks(geometry, 3, 4, 5, 6, 7, 8) }),
    ...latePrimary,
  ],
]
const primary = primaryAreas.map((areas, index) => {
  const grade = index + 1
  const doubleGrade = grade <= 2 ? '1/2' : '3/4'
  return registerProgram('grundschule' + grade, grade, grade, 'primar', [
    gradeEdition(primarySources[grade <= 2 ? 0 : 1], 'Klasse ' + grade + ' · Auswahl nach Lernstand',
      areas, 0, 'Lernbereiche des Doppeljahrgangs ' + doubleGrade),
  ])
})

const natural = area('natuerliche-zahlen', 'Natürliche Zahlen und Rechengesetze',
  numberLine + ', Runden, Überschlagen, ' + operations, 'Terme, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const numeralSystems = area('zahlensysteme', 'Andere Zahlensysteme', 'Dualsystem, Zahlensysteme')
const divisibility = area('teilbarkeit', 'Teilbarkeit, Primzahlen, ggT und kgV', 'Teilbarkeiten, Primzahlen, ggT, kgV, Quersumme')
const fractions = area('brueche', 'Brüche und Dezimalzahlen darstellen und berechnen', 'Bruchrechnung, Dezimalzahlen',
  'Kehrwert, Distributivgesetz, Vorrangsregeln, Runden, Sachaufgabe, ' + numberLine + ', ' + operations)
const integers = area('ganze-zahlen', 'Ganze Zahlen darstellen und berechnen', 'Ganze Zahlen, Negative Zahlen',
  'Zahlenstrahl, Zahlengerade, Betrag, Vorrangsregeln, ' + operations)
const rational = area('rationale-zahlen', 'Rationale Zahlen und Vorzeichenregeln', 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen',
  'Bruchrechnung, Dezimalzahlen, Vorrangsregeln, Zahlengerade, Betrag, ' + numberLine + ', ' + operations)
const units = area('groessen', 'Schätzen, messen und Größen umrechnen', 'Größen, Maßeinheit, Einheiten, Umrechnen, Messen',
  'Länge, Strecke, Zeit, Fläche, Volumen, Dezimalzahlen, Runden, Sachaufgabe')
const figures = area('figuren', 'Ebene Figuren, Körper, Symmetrie und Koordinaten',
  'Symmetrie, Rechteck, Parallele, Körper, Symmetrieachse, Quader, Würfel, Koordinatensystem',
  'Fläche, Umfang, Volumen, Länge, Strecke, Messen, Winkel, Einheiten, Dezimalzahlen, Punkt')
const angles = area('winkel', 'Winkel und Winkelbeziehungen', 'Winkel, Innenwinkelsatz', 'Punkt, Dreiecke, Strecke, Messen')
const planar = area('ebene-figuren', 'Dreiecke und Vielecke · Flächen und Winkel',
  'Dreiecke, Parallelogramm, Trapez, Innenwinkelsatz', 'Winkel, Rechteck, Umfang, Fläche, Länge, Strecke, Einheiten, Dezimalzahlen')
const congruence = area('konstruktionen', 'Dreieckskonstruktionen, Ortslinien und Kongruenz',
  'Kongruenz, Kongruenzsätze, Konstruktion, Mittelsenkrechte, Winkelhalbierende', 'Dreiecke, Winkel, Symmetrie, Strecke')
const transformations = area('abbildungen', 'Spiegelung, Verschiebung und Drehung',
  'Spiegelung, Drehung, Parallelverschiebung', 'Vektor, Vektoren, Symmetrie, Winkel, Strecke, Koordinatensystem')
const reflection = area('spiegelung', 'Achsenspiegelung und Symmetrie', 'Spiegelung, Symmetrie, Symmetrieachse',
  'Strecke, Winkel, Koordinatensystem')
const translation = area('parallelverschiebung', 'Parallelverschiebung', 'Parallelverschiebung', 'Vektoren, Koordinatensystem')
const prisms = area('prismen', 'Oberfläche und Volumen von Prismen und Zylindern', 'Prisma, Zylinder',
  'Oberfläche, Volumen, Fläche, Einheiten, Länge, Dezimalzahlen')
const circle = area('kreis', 'Umfang und Flächeninhalt von Kreisen und Kreisteilen', 'Kreis, Kreisfläche',
  'Durchmesser, Radius, Umfang, Fläche, Einheiten, Länge, Dezimalzahlen')
const solids = area('koerper', 'Oberfläche und Volumen von Pyramide, Kegel und Kugel',
  'Pyramide, Kegel, Kugel', 'Oberfläche, Volumen, Fläche, Einheiten, Länge, Satz des Pythagoras, Dezimalzahlen')
const pythagoras = area('pythagoras', 'Satz des Pythagoras', 'Satz des Pythagoras',
  'Dreiecke, Länge, Fläche, Wurzeln, Dezimalzahlen, Einheiten')
const similarity = area('strahlensaetze', 'Ähnlichkeit, zentrische Streckung und Strahlensätze',
  'Ähnlichkeit, Strahlensätze, Zentrische Streckung', 'Dreiecke, Strecke, Länge, Bruchrechnung')
const trig = area('trigonometrie', 'Sinus, Kosinus und Tangens am rechtwinkligen Dreieck', 'Trigonometrie, Sinus, Kosinus, Tangens',
  'Winkel, Dreiecke, Satz des Pythagoras, Länge, Einheiten, Dezimalzahlen')
const trigAdvanced = area('sinus-kosinussatz', 'Sinus- und Kosinussatz', 'Sinussatz, Kosinussatz',
  'Trigonometrie, Sinus, Kosinus, Dreiecke, Winkel, Dezimalzahlen')
const sine = area('sinusfunktionen', 'Trigonometrische Funktionen, Bogenmaß und periodische Vorgänge',
  'Sinusfunktion, Kosinusfunktion, Bogenmaß, Periodizität', 'Funktionsgraph, Parameter, Definitionsbereich, Wertebereich')
const data = area('daten', 'Daten, Diagramme und statistische Kenngrößen',
  'Daten, Häufigkeit, Diagramm, Säulendiagramm, Kreisdiagramm, arithmetisches Mittel, Median, Spannweite, Boxplot',
  'Statistik, Prozente, Bruchrechnung, Dezimalzahlen, Tabelle')
const chance = area('zufall', 'Einstufige Zufallsexperimente und Laplace-Wahrscheinlichkeit', 'Wahrscheinlichkeit, Laplace',
  'Ergebnis, Ereignis, Gegenereignis, Bruchrechnung, Prozent, Dezimalzahlen')
const trees = area('baum', 'Mehrstufige Zufallsexperimente und Pfadregeln', 'Baumdiagramm, Pfadregeln',
  'Wahrscheinlichkeit, Ergebnis, Ereignis, Gegenereignis, Bruchrechnung, Prozent, Dezimalzahlen')
const conditional = area('bedingte-wahrscheinlichkeit', 'Bedingte Wahrscheinlichkeit, Unabhängigkeit und Vierfeldertafeln',
  'Bedingte Wahrscheinlichkeit, Vierfeldertafel, Unabhängigkeit', 'Wahrscheinlichkeit, Baumdiagramm, Bruchrechnung, Prozent')
const events = area('ereignisse', 'Ereignisse verknüpfen und mithilfe von Vierfeldertafeln darstellen',
  'Vierfeldertafel, Ereignis, Gegenereignis', 'Wahrscheinlichkeit, Häufigkeit, Bruchrechnung, Prozent')
const percent = area('prozent', 'Prozentrechnung und prozentuale Veränderungen', 'Prozent, Prozente, Prozentrechnung',
  'Dreisatz, Proportional, Bruchrechnung, Dezimalzahlen, Sachaufgabe, Runden, ' + operations)
const interest = area('zinsen', 'Zinsrechnung', 'Zinsrechnung, Zinsen', 'Prozent, Prozente, Dezimalzahlen, Runden')
const finance = area('finanzmathematik', 'Zinseszins, Rentenrechnung und Tilgung',
  'Zinseszins, Rentenrechnung, Tilgung, Annuität', 'Zinsrechnung, Zinsen, Prozent, Potenzen, Dezimalzahlen, Runden')
const proportion = area('zuordnungen', 'Direkte und indirekte Proportionalität',
  'Proportional, Antiproportional, Dreisatz',
  'Zuordnung, beliebige Zuordnung, Funktionsgraph, Tabelle, Bruchrechnung, Sachaufgabe, ' + operations)
const directProportion = area('direkte-proportionalitaet', 'Direkte Proportionalität', 'Proportional, Dreisatz',
  'Zuordnung, Funktionsgraph, Tabelle, Sachaufgabe, Bruchrechnung, ' + operations)
const terms = area('terme', 'Terme und lineare Gleichungen', 'Terme, Äquivalenzumformung', algebra)
const inequalities = area('ungleichungen', 'Lineare Ungleichungen', 'Ungleichungen, Lineare Ungleichungen', algebra)
const identities = area('binomische-formeln', 'Terme, Produkte und binomische Formeln', 'Binomische Formeln, Ausmultiplizieren',
  'Faktorisieren, Faktorisierung, ' + algebra)
const linear = area('linear', 'Lineare Funktionen, Steigung und Achsenabschnitte', 'Lineare Funktionen, Lineare Funktion',
  'Funktionsgraph, Steigung, Steigungsdreieck, Nullstellen, Schnittpunkt, Punkt, Wertetabelle, Koordinatensystem, ' + algebra)
const basicLinear = { ...linear, label: 'Lineare Funktionen · Tabellen, Schaubilder und einfache Anwendungen',
  taskIds: tasks('04_Funktionen/03_Lineare_Funktionen', 1, 2, 3, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20) }
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme',
  'Gleichungssysteme', 'Lineare Funktionen, Schnittpunkt, ' + algebra)
const quadratic = area('quadratisch', 'Quadratische Funktionen und Gleichungen',
  'Quadratische Funktionen, Quadratische Ergänzung, Scheitelpunkt, pq-Formel, Quadratische Gleichungen',
  'Funktionsgraph, Nullstellen, Diskriminante, Wurzeln, ' + algebra)
const roots = area('quadratwurzeln', 'Quadratzahlen, Quadratwurzeln und reelle Zahlen', 'Wurzeln, Quadratwurzeln, Reelle Zahlen', numbers)
const powers = area('potenzen', 'Potenzen, Wurzeln und Rechengesetze', 'Potenzen, Wurzeln, Potenzgesetze',
  numbers + ', Wurzelgesetze, Zehnerpotenzen')
const powerFunctions = area('potenzfunktionen', 'Potenz- und Wurzelfunktionen',
  'Potenzfunktionen, Wurzelfunktion', 'Potenzen, Wurzeln, Funktionsgraph, Definitionsbereich, Wertebereich, Symmetrie')
const rationalFunctions = area('gebrochen-rational', 'Gebrochen-rationale Funktionen, Grenzwerte und Polstellen',
  'Gebrochen rationale Funktionen, Polstelle', 'Definitionsbereich, Wertebereich, Verhalten, Funktionsgraph, Grenzwerte')
const rationalTerms = area('bruchgleichungen', 'Bruchterme und Bruchgleichungen',
  'Bruchterme, Bruchgleichungen', 'Definitionsbereich, Äquivalenzumformung, Bruchrechnung, Terme')
const exponential = area('exponentialfunktionen', 'Exponentialfunktionen und Wachstumsprozesse',
  'Exponentialfunktion, Exponentialfunktionen, exponentielles Wachstum, Zerfall', 'Funktionsgraph, Potenzen, ' + numbers)
const logarithms = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmus, Logarithmen',
  'Exponentialfunktionen, Potenzen, ' + numbers)

const polynomial = area('ganzrational', 'Ganzrationale Funktionen, Nullstellen und Verhalten',
  'Polynomfunktion, Polynomfunktionen, Quadratische Funktionen',
  'Funktionsgraph, Nullstellen, Symmetrie, Verhalten, Definitionsbereich, Wertebereich, Potenzen, Wurzeln, ' + algebra)
const limits = area('grenzwerte', 'Grenzwerte, Stetigkeit und Verhalten im Unendlichen', 'Grenzwerte, Stetigkeit',
  'Definitionsbereich, Wertebereich, Funktionsgraph, Verhalten, Polstelle')
const derivative = area('ableitungen', 'Änderungsraten, grafisches Ableiten und erste Ableitungsregeln',
  'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient', '',
  { taskIds: tasks(derivatives, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20) })
const product = area('produktregel', 'Produktregel', 'Produktregel', 'Ableitungen',
  { taskIds: tasks(derivatives, 29, 30, 31, 32, 33, 34, 39, 40) })
const chain = area('kettenregel', 'Kettenregel bei verketteten Funktionen', 'Kettenregel',
  'Ableitungen, Wurzeln, Produktregel',
  { taskIds: tasks(derivatives, 21, 22, 23, 24, 25, 26, 27, 28, 35, 36, 37, 38, 41, 42, 43, 44) })
const quotient = area('quotientenregel', 'Quotientenregel', 'Quotientenregel', 'Ableitungen, Produktregel, Kettenregel')
const extrema = area('extremwerte', 'Extrem- und Wendepunkte, Kurvendiskussion und Optimierung',
  'Extrempunkte, Extremwertaufgabe, Wendepunkte, Monotonie, Rekonstruktion, Tangentengleichung',
  'Ableitungen, Gleichungssysteme, Funktionsgraph, Potenzen, Wurzeln, ' + algebra)
const integral = area('integrale', 'Stammfunktionen, Integrale, Flächen und Bestände', 'Integration, Stammfunktion, Untersumme, Obersumme',
  'Fläche, Grenzwerte, Potenzen, ' + numbers)
const advancedIntegral = area('integrale-vertieft', 'Vertiefte Integralrechnung, uneigentliche Integrale und Rotationsvolumen',
  'Rotationskörper, Substitution, Partielle Integration, Uneigentliches Integral', 'Integration, Stammfunktion, Volumen, Grenzwerte')
const inverse = area('umkehrfunktionen', 'Umkehrfunktionen', 'Umkehrfunktion',
  'Funktionsgraph, Definitionsbereich, Wertebereich, Logarithmus, Wurzeln')
const differentialEquations = area('differenzialgleichungen', 'Gewöhnliche Differenzialgleichungen',
  'Differentialgleichungen, Anfangswertproblem', 'Ableitungen, Exponentialfunktionen, Integration')
const vectors = area('vektoren', 'Vektoren, Abstände und Rechnen mit Vektoren', 'Vektoren, Abstand',
  'Algebra, Betrag, Runden, Vorrangsregeln, Potenzen, Wurzeln, ' + numbers)
const scalar = area('skalarprodukt', 'Skalarprodukt, Betrag und Winkel von Vektoren', 'Skalarprodukt, Winkel zwischen Vektoren',
  'Vektoren, Betrag, Winkel, Abstand, Wurzeln, ' + numbers)
const crossProduct = area('vektorprodukt', 'Kreuzprodukt', 'Vektorprodukt, Kreuzprodukt',
  'Vektoren, Skalarprodukt, Algebra, Betrag, Runden, Potenzen, Wurzeln, Vorrangsregeln')
const scalarTripleProduct = area('spatprodukt', 'Spatprodukt und Volumen', 'Spatprodukt',
  'Vektorprodukt, Kreuzprodukt, Vektoren, Skalarprodukt, Betrag, Volumen')
const analyticGeometry = area('raumgeometrie', 'Geraden und Ebenen im Raum, Lagebeziehungen und Abstände',
  'Vektorgerade, Vektorebene, Abstandsberechnung, Schnittwinkel',
  'Vektoren, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Skalarprodukt, Gleichungssysteme, ' + numbers)
const combinatorics = area('kombinatorik', 'Kombinatorische Zählverfahren', 'Kombinatorik, Fakultät, Binomialkoeffizient',
  'Wahrscheinlichkeit, Baumdiagramm')
const randomVariables = area('zufallsgroessen', 'Zufallsgrößen, Erwartungswert und Standardabweichung',
  'Erwartungswert, Varianz, Standardabweichung', 'Wahrscheinlichkeit, Binomialverteilung, Häufigkeit, Histogramm')
const binomial = area('binomial', 'Bernoulli-Ketten und Binomialverteilung', 'Binomialverteilung, Binomialkoeffizient',
  'Bernoulli-Kette, Erwartungswert, Standardabweichung, Varianz, Fakultät, Baumdiagramm, Wahrscheinlichkeit, Bruchrechnung')
const normal = area('normalverteilung', 'Normalverteilung und stetige Zufallsgrößen', 'Normalverteilung',
  'Erwartungswert, Standardabweichung')
const hypothesis = area('hypothesentests', 'Hypothesentests mit binomialverteilter Testgröße',
  'Hypothesentest, Signifikanztest', 'Binomialverteilung, Wahrscheinlichkeit')

const middleCommon = [
  subjectGrade('ms5', 'mittelschule', 5, 'LehrplanPLUS Mittelschule · Mathematik 5',
    [natural, integers, figures, units, data, terms]),
  subjectGrade('ms6', 'mittelschule', 6, 'LehrplanPLUS Mittelschule · Mathematik 6',
    [fractions, rational, figures, reflection, angles, units, data, terms]),
]
const msR7 = [percent, rational, figures, planar, prisms, data, terms, directProportion]
const msR8 = [percent, roots, figures, circle, prisms, chance, terms, basicLinear, directProportion]
const msR9 = [percent, interest, powers, figures, planar, pythagoras, prisms, solids, chance, trees, terms, basicLinear, proportion]
const msM10 = [powers, roots, exponential, similarity, trig, solids, data, chance, trees, systems, quadratic]
const middleRegular = [
  ...middleCommon,
  ...[msR7, msR8, msR9].map((areas, index) => {
    const grade = index + 7
    return subjectGrade('r' + grade, 'mittelschule', grade, 'LehrplanPLUS Mittelschule · R' + grade, areas,
      { variant: 'regelklasse', label: grade === 9 ? 'R9 · erfolgreicher oder qualifizierender Abschluss' : 'Klasse R' + grade })
  }),
]
const middleExtended = [
  [...msR7, congruence, proportion],
  msR8.map(topic => topic.id === 'linear' ? linear : topic).concat(trees),
  msR9.map(topic => topic.id === 'linear' ? linear : topic).concat(systems),
  msM10,
].map((areas, index) => {
  const grade = index + 7
  return subjectGrade('m' + grade, 'mittelschule', grade, 'LehrplanPLUS Mittelschule · M' + grade, areas,
    { variant: 'mittlere-reife-klasse', label: grade === 10 ? 'M10 · mittlerer Schulabschluss' : 'Klasse M' + grade })
})
const preparationSource = source('msV12', 'LehrplanPLUS Mittelschule · Vorbereitungsklassen 9+2 (Ziel M10)',
  lehrplanPlus + 'bildungs-und-erziehungsauftrag/mittelschule/10/mathematik')
const middlePreparation = registerProgram('mittelV12', 10, 11, 'sek1', [{
  since: 0,
  source: preparationSource,
  bands: [band(1, 2, 'Vorbereitungsklassen 9+2 · nach Unterrichtsstand',
    'Kompetenzen der M10 am Ende von V2 · Verteilung auf beide Vorbereitungsjahre schulisch', msM10)],
}], { gradeLabels: ['Vorbereitungsklasse V1', 'Vorbereitungsklasse V2'] })

const realCommon = [
  subjectGrade('rs5', 'realschule', 5, 'LehrplanPLUS Realschule · Mathematik 5',
    [natural, integers, numeralSystems, figures, units, data, combinatorics, terms]),
  subjectGrade('rs6', 'realschule', 6, 'LehrplanPLUS Realschule · Mathematik 6',
    [fractions, rational, reflection, planar, figures, terms, directProportion]),
]
const rs7 = [powers, translation, congruence, terms, inequalities, percent, proportion, data]
const rs8 = [planar, prisms, terms, identities, rationalTerms, linear, chance, data]
const rs9 = [roots, similarity, pythagoras, circle, systems, trees, events]
const rs10 = [trig, exponential, logarithms, trees, chance, events]
function realschule(option, label, years) {
  return years.map((areas, index) => {
    const grade = index + 7
    return subjectGrade(option + grade, 'realschule', grade, 'LehrplanPLUS Realschule · Mathematik ' + grade + ' (' + label + ')',
      areas, { variant: option, label: 'Klasse ' + grade + ' · Wahlpflichtfächergruppe ' + label })
  })
}
const realI = realschule('wpfg1', 'I', [
  [...rs7, figures, planar],
  [...rs8, transformations, inequalities],
  [...rs9, prisms, solids, quadratic],
  [...rs10, transformations, powers, powerFunctions, sine],
])
const realIIIII = realschule('wpfg2-3', 'II/III', [
  rs7,
  rs8,
  [...rs9, linear],
  [...rs10, quadratic, prisms, solids],
])

const gymLowerAreas = [
  [natural, integers, figures, angles, units, combinatorics, terms],
  [fractions, rational, planar, figures, prisms, percent, data, directProportion],
  [terms, identities, reflection, angles, percent, data, congruence],
  [linear, rationalTerms, rationalFunctions, chance, systems, circle, prisms],
  [roots, quadratic, events, similarity, powers, powerFunctions, pythagoras, trig, trigAdvanced],
  [exponential, logarithms, trees, sine, polynomial, solids],
]
const gymLower = gymLowerAreas.map((areas, index) => {
  const grade = index + 5
  return subjectGrade('g9Year' + grade, 'gymnasium', grade, 'LehrplanPLUS G9 · Mathematik ' + grade,
    areas, { firstEntryYear: grade + 2012 })
})
const g9EntryTopics = [powerFunctions, rationalFunctions, limits, conditional, derivative, extrema, polynomial]
const gymEntry = subjectGrade('g9Year11', 'gymnasium', 11, 'LehrplanPLUS G9 · Mathematik 11',
  g9EntryTopics, { kind: 'sek2', label: 'Einführungsphase', gradeLabels: ['Einführungsphase'], firstEntryYear: 2023 })
const introduction = registerProgram('gymEinfuehrungsklasse', 11, 11, 'sek2', [
  gradeEdition(source('gymEinfuehrungsklasse', 'Einführungsklasse zum G9 (Fachlehrpläne 10 und 11)',
    'https://www.km.bayern.de/lernen/schularten/gymnasium/eignung-und-uebertritt/einfuehrungsklassen'),
  'Einführungsklasse nach dem mittleren Schulabschluss',
  [...gymLowerAreas[5].filter(topic => topic.id !== 'ganzrational'), ...g9EntryTopics],
  0, 'LehrplanPLUS G9 · Klassen 10 und 11 nach Unterrichtsstand'),
], { gradeLabels: ['Einführungsklasse nach mittlerem Schulabschluss'], firstEntryYear: 2023 })

const gymG8Entry = registerProgram('gymG8Entry', 10, 10, 'sek2', [
  gradeEdition(source('gymG8Entry', 'Archivierter G8-Fachlehrplan Mathematik 10', g8Archive + 'id_26221.html'),
    'G8 · Einführungsphase', [circle, solids, sine, exponential, logarithms, trees, polynomial, limits, rationalFunctions]),
], { gradeLabels: ['Einführungsphase'], lastEntryYear: 2021 })
const gymG8UpperSource = source('gymG8Upper', 'Archivierter G8-Fachlehrplan Mathematik 11/12', g8Archive + 'id_26192.html')
const gymG8UpperBands = [
  band(1, 1, 'G8 · Q11 · nach Unterrichtsstand', 'M 11.1–11.6', [
    rationalFunctions, limits, derivative, extrema, vectors, scalar, product, chain, quotient,
    exponential, logarithms, sine, chance, combinatorics, conditional,
  ]),
  band(2, 2, 'G8 · Q12 · nach Unterrichtsstand', 'M 12.1–12.4', [
    integral, extrema, analyticGeometry, binomial, randomVariables, hypothesis,
  ]),
]
const gymG8Upper = registerProgram('gymG8Upper', 11, 12, 'sek2', [
  { since: 0, source: gymG8UpperSource, bands: gymG8UpperBands },
], { gradeLabels: ['Q11', 'Q12'], lastEntryYear: 2022 })
const gymG8Transition = registerProgram('gymG8Transition', 11, 12, 'sek2', [
  { since: 0, source: gymG8UpperSource, bands: gymG8UpperBands },
], { gradeLabels: ['Q11 · Abitur 2025', 'Q12 · Abitur 2025'], firstEntryYear: 2023, lastEntryYear: 2023 })

const g9Levels = [
  { id: 'ga', label: 'Grundlegende Übungen zum Fachplan' },
  { id: 'ea', label: 'Erhöhtes Anforderungsniveau (Fachplan)' },
]
// GSO prescribes eA. The basic selection uses a subset of the same official plan.
const g9Q12 = [derivative, extrema, product, chain, exponential, logarithms, integral, binomial, randomVariables, vectors, scalar]
const g9Q12Advanced = [rationalFunctions, inverse, quotient, sine, crossProduct, hypothesis]
const geometryReview = { ...vectors, label: 'Grundlagen der Raumgeometrie · Vektorlängen und Punktabstände',
  taskIds: tasks('07_Vektoren/01_Vektoralgebra', 5, 6, 7, 8, 9, 10, 11, 12) }
const g9Q13 = [integral, extrema, analyticGeometry, scalar, geometryReview]
const g9Q13Advanced = [advancedIntegral, normal]
const bayerischeKurshalbjahre = [['12/1', '12/2'], ['13/1', '13/2']]
const gymG9Upper = [g9Q12, g9Q13].map((topics, index) => {
  const grade = index + 12
  const id = 'gymG9Q' + grade
  const sourceId = source(id, 'LehrplanPLUS G9 · Mathematik ' + grade + ' (erhöhtes Anforderungsniveau)',
    subjectUrl('gymnasium', grade, grade === 12 ? 'regulaer' : ''))
  const advanced = (grade === 12 ? g9Q12Advanced : g9Q13Advanced).map(topic => ({ ...topic, level: 'ea' }))
  return registerProgram(id, grade, grade, 'sek2', [
    gradeEdition(sourceId, 'Qualifikationsphase · Jahrgangsstufe ' + grade, [...topics, ...advanced], 0,
      'LehrplanPLUS · Jahrgangsinhalte nach Unterrichtsstand'),
  ], { firstEntryYear: grade + 2012, levelFrom: grade, levels: g9Levels,
    termLabels: [bayerischeKurshalbjahre[index]], gradeLabels: ['Qualifikationsphase'] })
})

const w6 = subjectGrade('ws6', 'wirtschaftsschule', 6, 'LehrplanPLUS Wirtschaftsschule · Mathematik 6',
  [natural, integers, fractions, figures, planar, reflection, directProportion, terms, data],
  { label: 'Klasse 6 · vierstufige Wirtschaftsschule' })
const wsCurrent = [
  [percent, terms, figures, planar, prisms, data, chance],
  [interest, powers, roots, pythagoras, planar, prisms, linear, systems, data, trees],
  [exponential, similarity, trig, prisms, solids, quadratic],
  [finance, solids, trig, trigAdvanced, linear, quadratic, systems, data, trees],
]
const wsFormer = [
  [percent, figures, planar, congruence, prisms, terms, data, chance],
  [powers, interest, circle, prisms, linear, systems, data],
  [exponential, linear, logarithms, roots, similarity, pythagoras, trig, prisms, solids, quadratic, chance],
  [finance, solids, trig, trigAdvanced, linear, quadratic, systems, trees],
]
const wsFormLabels = {
  vierstufig: 'vierstufige Wirtschaftsschule',
  dreistufig: 'dreistufige Wirtschaftsschule',
  zweistufig: 'zweistufige Wirtschaftsschule',
}
const wsArchivePages = { vierstufig: { 10: 304 }, dreistufig: { 10: 528 }, zweistufig: { 10: 667, 11: 671 } }
function businessGrade(form, grade, since, currentAreas, formerAreas, currentVariant, formerVariant) {
  const id = 'ws' + form + grade
  const label = 'Klasse ' + grade + ' · ' + wsFormLabels[form]
  const title = 'LehrplanPLUS Wirtschaftsschule · ' + grade + ' (' + form + ')'
  const current = source(id + 'Neu', title + ' · ab ' + schoolYearLabel(since), subjectUrl('wirtschaftsschule', grade, currentVariant))
  const archivePage = wsArchivePages[form][grade]
  const formerUrl = archivePage ? businessArchive + '#page=' + archivePage : subjectUrl('wirtschaftsschule', grade, formerVariant)
  const former = source(id + 'Alt', title + ' · bis ' + schoolYearLabel(since - 1), formerUrl)
  return registerProgram(id, grade, grade, 'sek1', [
    gradeEdition(current, label, currentAreas, since),
    gradeEdition(former, label, formerAreas),
  ])
}

function schoolYearLabel(year) {
  return year + '/' + String(year + 1).slice(-2)
}

function businessMultiYear(form, grades) {
  return grades.map(grade => {
    const since = grade + 2016
    const previous = String(since - 1).slice(-2) + String(since).slice(-2)
    const currentVariant = grade === 10 ? form + '_gueltig_ab_2627' : form
    const formerVariant = form + '_gueltig_bis_' + previous
    return businessGrade(form, grade, since, wsCurrent[grade - 7], wsFormer[grade - 7], currentVariant, formerVariant)
  })
}

const businessFour = [w6, ...businessMultiYear('vierstufig', [7, 8, 9, 10])]
const businessThree = businessMultiYear('dreistufig', [8, 9, 10])
const businessTwo = [
  businessGrade('zweistufig', 10, 2025, [linear, systems, quadratic, similarity, trig, prisms, solids],
    [natural, rational, powers, percent, interest, pythagoras, linear, systems, planar, prisms, data], 'zweistufig', ''),
  businessGrade('zweistufig', 11, 2026, wsCurrent[3], wsFormer[3], 'zweistufig_gueltig_ab_2627', ''),
]

const logic = area('aussagenlogik', 'Aussagenlogik, Mengen und Zahlenmengen',
  'Aussagenlogik, Mengen, Mengenlehre', 'Zahlenmengen, Rationale Zahlen')
const preparatoryTopics = [logic, rational, powers, terms, inequalities, linear, quadratic, systems, congruence, pythagoras,
  trig, planar, units, prisms, solids, data, chance, exponential, logarithms]
const preparatoryFos = subjectGrade('fosVorklasse', 'fos', 10, 'LehrplanPLUS FOS · Mathematik Vorklasse (seit 2017/18)',
  preparatoryTopics, { variant: 'vorklasse', kind: 'bg', gradeLabels: ['Vorklasse'], label: 'FOS · Vorklasse' })
const preparatoryBos = subjectGrade('bosVorklasse', 'bos', 10, 'LehrplanPLUS BOS · Mathematik Vorklasse (seit 2017/18)',
  preparatoryTopics, { variant: 'vorklasse', kind: 'bg', gradeLabels: ['Vorklasse'], label: 'BOS · Vorklasse' })

const piecewise = area('abschnittsweise', 'Abschnittsweise definierte Funktionen, Stetigkeit und Differenzierbarkeit',
  'Abschnittsweise definierte Funktionen, Stetigkeit', 'Ableitungen, Grenzwerte, Funktionsgraph, Definitionsbereich')
const sequences = area('folgen-reihen', 'Folgen und Reihen', 'Folgen, Reihen, Geometrische Reihe', 'Potenzen, Grenzwerte')
const approximations = area('naeherungsverfahren', 'Numerische Näherungsverfahren',
  'Newton-Verfahren, Intervallschachtelung, Numerische Integration', 'Ableitungen, Nullstellen, Runden')
const matrix = area('matrizen', 'Matrizen und Determinanten', 'Matrizen, Determinanten', 'Matrixmultiplikation, Gleichungssysteme')
const additum12Tech = [piecewise, sine, rationalFunctions, quotient]
const additum12NonTech = [
  { ...sine, label: 'Trigonometrie und trigonometrische Funktionen · Pflichtbereich des Additums', tags: [...sine.tags, ...trig.tags],
    focusTags: [...sine.focusTags, ...trig.focusTags] },
  systems, vectors, sequences, rationalFunctions, data, approximations, area('projekt', 'Freies Projekt'),
]
const additum13 = [
  area('komplexe-zahlen', 'Komplexe Zahlen', 'Komplexe Zahlen'),
  area('beweisverfahren', 'Beweisverfahren', 'Vollständige Induktion, Beweisverfahren'),
  hypothesis, matrix,
  area('sphaerische-geometrie', 'Sphärische Geometrie', 'Sphärische Geometrie'),
  area('taylorpolynome', 'Taylorpolynome', 'Taylorpolynom, Taylorreihe', 'Ableitungen'),
  area('boole-algebra', 'Boolesche Algebra', 'Boolesche Algebra, Aussagenlogik'),
  area('kurvenparametrisierung', 'Kurvenparametrisierung', 'Kurvenparametrisierung', 'Vektoren'),
  area('projekt', 'Freies Projekt'),
]
const vocational11 = [linear, quadratic, polynomial, derivative, extrema]
const vocational12 = [polynomial, derivative, extrema, exponential, logarithms, integral]
const vocational13Tech = [inverse, integral, advancedIntegral, extrema, differentialEquations, chance, events,
  combinatorics, binomial, randomVariables, hypothesis]
const vocational13NonTech = [rationalFunctions, limits, inverse, logarithms, exponential, extrema, product, chain, quotient,
  vectors, scalar, crossProduct, systems, analyticGeometry]
const exponentialChain = area('kettenregel', 'Kettenregel bei Exponentialfunktionen mit linearem Exponenten',
  'Kettenregel', 'Ableitungen, Exponentialfunktionen', { taskIds: [] })
const vocationalFormer = {
  11: {
    tech: [...vocational11, vectors, systems, scalar, crossProduct],
    other: [...vocational11, chance, events, combinatorics, conditional],
  },
  12: {
    tech: [...vocational12, product, chain, scalar, scalarTripleProduct, analyticGeometry],
    other: [...vocational12, product, binomial, randomVariables, hypothesis],
  },
  13: {
    tech: [...vocational13Tech, conditional],
    other: vocational13NonTech,
  },
}
const vocationalCurrent = {
  11: {
    tech: [...vocational11, vectors, systems, scalar, crossProduct, scalarTripleProduct],
    other: [...vocational11, chance, events, conditional, combinatorics],
  },
  12: {
    tech: [...vocational12, product, chain, analyticGeometry],
    other: [...vocational12, exponentialChain, binomial, randomVariables, hypothesis],
  },
  13: {
    tech: [...vocational13Tech, conditional],
    other: vocational13NonTech,
  },
}

function additumBand(grade, key, revised) {
  if (grade === 11) return []
  if (grade === 12 && key === 'tech') {
    const topics = revised ? [sine, piecewise, rationalFunctions, quotient] : additum12Tech
    return [band(1, 1, 'Mathematik-Additum · verpflichtendes Profilfach', 'Additum 12 (T) · Lernbereiche 1–3',
      topics.map(topic => ({ ...topic, id: 'additum-' + topic.id, label: 'Pflicht-Additum · ' + topic.label })))]
  }
  const topics = grade === 12 ? additum12NonTech : additum13
  const selection = grade === 12 ? 'Pflichtbereich Trigonometrie plus drei von sieben Wahlbereichen' : 'Vier von neun Lernbereichen nach schulischer Auswahl'
  return [band(1, 1, 'Mathematik-Additum · Wahlpflichtfach', 'Additum ' + grade + ' · ' + selection,
    topics.map(topic => ({ ...topic, id: 'additum-' + topic.id, label: 'Wahlpflicht-Additum · ' + topic.label, optional: true })))]
}

function vocationalGrade(school, grade, key) {
  const id = school + grade + key
  const since = grade + 2015
  const schoolLabel = school.toUpperCase()
  const profile = key === 'tech' ? 'Technik' : 'nichttechnische Ausbildungsrichtungen'
  const variant = key === 'tech' ? 't' : school === 'fos' ? 'abu-g-s-w-gh-iw' : 'abu-s-w-gh-iw'
  const revisedVariant = grade === 13 && school === 'fos' && key === 'other' ? 'abu-g_s-w-gh-iw' : variant
  const suffix = String(since).slice(-2) + '_' + String(since + 1).slice(-2)
  const title = 'LehrplanPLUS ' + schoolLabel + ' · Mathematik ' + grade + ' (' + profile + ')'
  const prior = source(id + 'Alt', title + ' · bisherige Fassung bis ' + schoolYearLabel(since - 1),
    subjectUrl(school, grade, variant))
  const revision = source(id + 'Neu', title + ' · überarbeitete Fassung ab ' + schoolYearLabel(since),
    subjectUrl(school, grade, revisedVariant + '_gueltig_ab_' + suffix))
  const label = schoolLabel + ' ' + grade + ' · ' + profile
  const previous = gradeEdition(prior, label, vocationalFormer[grade][key])
  const current = gradeEdition(revision, label, vocationalCurrent[grade][key], since)
  previous.bands.push(...additumBand(grade, key, false))
  current.bands.push(...additumBand(grade, key, true))
  return registerProgram(id, grade, grade, 'bg', [current, previous], {
    gradeLabels: [grade === 12 ? 'Fachabitur' : grade === 13 ? 'Abitur' : 'fachpraktische Ausbildung und Unterricht'],
  })
}

const vocationalDirections = [
  { id: 'technik', label: 'Technik' },
  { id: 'agrar-bio-umwelt', label: 'Agrarwirtschaft, Bio- und Umwelttechnologie' },
  { id: 'gestaltung', label: 'Gestaltung' },
  { id: 'sozialwesen', label: 'Sozialwesen' },
  { id: 'wirtschaft', label: 'Wirtschaft und Verwaltung' },
  { id: 'gesundheit', label: 'Gesundheit' },
  { id: 'internationale-wirtschaft', label: 'Internationale Wirtschaft' },
]

function vocationalBranches(school, firstGrade, preparatory) {
  const grades = firstGrade === 11 ? [11, 12, 13] : [12, 13]
  const tech = grades.map(grade => vocationalGrade(school, grade, 'tech'))
  const other = grades.map(grade => vocationalGrade(school, grade, 'other'))
  return [
    { id: 'vorklasse', label: 'Vorklasse · alle Ausbildungsrichtungen', programs: [preparatory] },
    ...vocationalDirections.filter(direction => school === 'fos' || direction.id !== 'gestaltung').map(direction => ({
      ...direction,
      programs: direction.id === 'technik' ? tech : other,
    })),
  ]
}

const fosBranches = vocationalBranches('fos', 11, preparatoryFos)
const bosBranches = vocationalBranches('bos', 12, preparatoryBos)

function buildBayernCurriculum() {
  return {
    jurisdiction: 'DE-BY',
    label: 'Bayern',
    source: 'scripts/bayern-curriculum.cjs',
    schoolYearBeforeGrade: true,
    firstSchoolYear: 2021,
    planThroughSchoolYear: 2029,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: primary },
      mittelschule: {
        label: 'Mittelschule', branchLabel: 'Bildungsgang',
        branches: [
          { id: 'regel', label: 'Regelklasse', programs: middleRegular },
          { id: 'm-zug', label: 'Mittlere-Reife-Zug (M-Zug)', programs: middleExtended },
          { id: '9-plus-2', label: 'Vorbereitungsklassen 9+2', programs: [middlePreparation] },
        ],
      },
      realschule: {
        label: 'Realschule', branchLabel: 'Bildungsgang oder Wahlpflichtfächergruppe',
        branches: [
          { id: 'gemeinsam', label: 'Klassen 5–6 · gemeinsamer Lehrplan', programs: realCommon },
          { id: 'wpfg-i', label: 'I · mathematisch-naturwissenschaftlich-technisch', programs: realI },
          { id: 'wpfg-ii-iii', label: 'II/III · gemeinsamer Mathematikplan', programs: realIIIII },
        ],
      },
      wirtschaftsschule: {
        label: 'Wirtschaftsschule', branchLabel: 'Organisationsform',
        branches: [
          { id: 'vierstufig', label: 'Vierstufige Wirtschaftsschule (mit Angebot in Klasse 6)', programs: businessFour },
          { id: 'dreistufig', label: 'Dreistufige Wirtschaftsschule', programs: businessThree },
          { id: 'zweistufig', label: 'Zweistufige Wirtschaftsschule', programs: businessTwo },
        ],
      },
      gymnasium: {
        label: 'Gymnasium', branchLabel: 'Bildungsgang',
        branches: [
          { id: 'g9', label: 'G9 · neunjähriges Gymnasium', programs: [...gymLower, gymEntry, ...gymG9Upper] },
          { id: 'einfuehrungsklasse', label: 'G9 · Einführungsklasse nach mittlerem Schulabschluss', programs: [introduction, ...gymG9Upper] },
          { id: 'g8', label: 'G8 · auslaufendes achtjähriges Gymnasium', programs: [gymG8Entry, gymG8Upper] },
          { id: 'g8-uebergang-2025', label: 'G8-Rahmenbedingungen · Übergangskohorte Abitur 2025', programs: [gymG8Transition] },
        ],
      },
      fos: { label: 'Fachoberschule (FOS)', branchLabel: 'Ausbildungsrichtung oder Vorklasse', branches: fosBranches },
      bos: { label: 'Berufsoberschule (BOS)', branchLabel: 'Ausbildungsrichtung oder Vorklasse', branches: bosBranches },
    },
    programs,
  }
}

module.exports = { buildBayernCurriculum }

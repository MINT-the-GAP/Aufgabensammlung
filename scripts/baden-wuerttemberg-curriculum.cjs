const portal = 'https://www.bildungsplaene-bw.de/'
const general = portal + ',Lde/LS/BP2016BW/ALLG/'
const source = (title, url) => ({ title: 'Baden-Württemberg · ' + title, url })

const sources = {
  gs1: source('Mathematik Grundschule · V1 (2016)', general + 'GS/M'),
  gs2: source('Mathematik Grundschule · V2 (29. Februar 2024)', general + 'GS/M.V2'),
  sek1: source('Gemeinsamer Bildungsplan Sekundarstufe I · V1 (2016)', general + 'SEK1/M'),
  sek2: source('Gemeinsamer Bildungsplan Sekundarstufe I · V2 (29. Februar 2024)', general + 'SEK1/M.V2'),
  gym1: source('Mathematik Gymnasium · V1 (2016, Kursstufe mit Basisfach von 2019)', general + 'GYM/M'),
  gym2: source('Mathematik Gymnasium · V2 (29. Februar 2024)', general + 'GYM/M.V2'),
  gym3: source('Mathematik Gymnasium · V3.0 (21. Mai 2026)',
    portal + ',Lde/DE_BW_BILDUNGSPLAENE_GEN2X_BPBW_ALLG_GYM_M%28V3.0%29'),
  gms1: source('Mathematik Oberstufe an Gemeinschaftsschulen · V1 (2016, Kursstufe mit Basisfach von 2019)', general + 'GMSO/M'),
  gms2: source('Mathematik Oberstufe an Gemeinschaftsschulen · V2 (29. Februar 2024)', general + 'GMSO/M.V2'),
  bgMiddle: source('Bildungsplan 2021 · Mathematik Mittelstufe des 6BG', portal + 'M_MS'),
  bgEntry: source('Bildungsplan 2021 · Mathematik Eingangsklasse des Beruflichen Gymnasiums', portal + 'M_OS_gN'),
  bgBasic: source('Bildungsplan 2021 · Mathematik Berufliches Gymnasium (gAN)', portal + 'M_OS_gN'),
  bgAdvanced: source('Bildungsplan 2021 · Mathematik Berufliches Gymnasium (eAN)', portal + 'M_OS_eN'),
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

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const derivatives = '05_Differentiation_und_Integration/01_Ableitungen'
const numberLine = 'Zahlenstrahl, Zahlenverständnis'
const operations = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten'
const numbers = 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'
const algebra = numbers + ', Terme, Äquivalenzumformung, Vorrangsregeln, Distributivgesetz'

// Tasks use individually checked number ranges and procedures within the plan's double grades.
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
const primaryBands = [
  band(1, 1, 'Klasse 1 · Auswahl nach Lernstand', 'Abschnitt 3.1 · Klassen 1/2', [
    area('rechnen', 'Addition und Subtraktion am Zahlenstrahl bis 20', 'Addition, Subtraktion',
      numberLine + ', Terme', { taskIds: earlyNumberLine }),
    area('zahlen', 'Zählen, Zahlen vergleichen und zerlegen'),
    ...earlyPrimary,
  ]),
  band(2, 2, 'Klasse 2 · Ziele bis Ende von Klasse 2', 'Abschnitt 3.1 · Klassen 1/2', [
    area('rechnen', 'Addition und Subtraktion bis 100', 'Addition, Subtraktion',
      numberLine + ', Terme', { taskIds: [...earlyNumberLine, ...additionWalls] }),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 40) }),
    area('einmaleins', 'Einmaleins und zugehörige Umkehraufgaben'),
    ...earlyPrimary,
  ]),
  band(3, 3, 'Klasse 3 · Auswahl nach Lernstand', 'Abschnitt 3.2 · Klassen 3/4', [
    area('rechnen', 'Rechenmauern und Rechenstrategien', operations, '',
      { taskIds: [...additionWalls, ...tasks(arithmetic, 19, 20, 21)] }),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 36, 40) }),
    area('flaechen', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Fläche', 'Länge',
      { taskIds: tasks(geometry, 3, 4, 5) }),
    ...latePrimary,
  ]),
  band(4, 4, 'Klasse 4 · Ziele bis Ende der Grundschule', 'Abschnitt 3.2 · Klassen 3/4', [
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
  ]),
]
const primary = program(1, 4, 'primar', [
  { sinceByGrade: { 1: 2024, 2: 2024, 3: 2025, 4: 2026 }, source: 'gs2', bands: primaryBands },
  { since: 0, source: 'gs1', bands: primaryBands },
])

const natural = area('natuerliche-zahlen', 'Natürliche Zahlen und Rechengesetze',
  numberLine + ', Runden, Überschlagen, ' + operations, 'Terme, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const divisibility = area('teilbarkeit', 'Teilbarkeit, Primzahlen, ggT und kgV', 'Teilbarkeiten, Primzahlen, ggT, kgV, Quersumme')
const fractions = area('brueche', 'Brüche und Dezimalzahlen darstellen und berechnen', 'Bruchrechnung, Dezimalzahlen',
  'Kehrwert, Distributivgesetz, Vorrangsregeln, Runden, Sachaufgabe, ' + numberLine + ', ' + operations)
const rational = area('rationale-zahlen', 'Ganze und rationale Zahlen, Vorzeichenregeln', 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen',
  'Bruchrechnung, Dezimalzahlen, Vorrangsregeln, Zahlengerade, Betrag, ' + numberLine + ', ' + operations)
const units = area('groessen', 'Schätzen, messen und Größen umrechnen', 'Größen, Maßeinheit, Einheiten, Umrechnen, Messen',
  'Länge, Strecke, Zeit, Fläche, Volumen, Dezimalzahlen, Runden, Sachaufgabe')
const figures = area('figuren', 'Ebene Figuren, Körper, Symmetrie und Koordinaten',
  'Symmetrie, Rechteck, Parallele, Körper, Symmetrieachse, Quader, Würfel, Koordinatensystem',
  'Fläche, Umfang, Volumen, Länge, Strecke, Messen, Winkel, Einheiten, Dezimalzahlen, Punkt')
const angles = area('winkel', 'Winkel und Winkelbeziehungen', 'Winkel, Innenwinkelsatz', 'Punkt, Dreiecke, Strecke, Messen')
const planar = area('ebene-figuren', 'Dreiecke und Vielecke · Flächen und Winkel',
  'Dreiecke, Parallelogramm, Trapez, Innenwinkelsatz', 'Winkel, Rechteck, Umfang, Fläche, Länge, Strecke, Einheiten, Dezimalzahlen')
const constructions = area('abbildungen', 'Konstruktionen, Kongruenz und geometrische Abbildungen',
  'Kongruenz, Kongruenzsätze, Konstruktion, Spiegelung, Drehung', 'Dreiecke, Winkel, Symmetrie, Strecke')
const prisms = area('prismen', 'Prismen und Zylinder', 'Prisma, Zylinder',
  'Oberfläche, Volumen, Fläche, Einheiten, Länge, Dezimalzahlen')
const circle = area('kreis', 'Umfang und Flächeninhalt von Kreisen und Kreisteilen', 'Kreis, Kreisfläche',
  'Durchmesser, Radius, Umfang, Fläche, Einheiten, Länge, Dezimalzahlen')
const solids = area('koerper', 'Oberfläche und Volumen von Pyramide, Kegel und Kugel',
  'Pyramide, Kegel, Kugel', 'Oberfläche, Volumen, Fläche, Einheiten, Länge, Satz des Pythagoras, Dezimalzahlen')
const pythagoras = area('pythagoras', 'Satz des Pythagoras', 'Satz des Pythagoras',
  'Dreiecke, Länge, Fläche, Wurzeln, Dezimalzahlen, Einheiten')
const similarity = area('strahlensaetze', 'Ähnlichkeit und Strahlensätze', 'Ähnlichkeit, Strahlensätze, Zentrische Streckung',
  'Dreiecke, Strecke, Länge, Bruchrechnung')
const trig = area('trigonometrie', 'Sinus, Kosinus und Tangens am rechtwinkligen Dreieck', 'Trigonometrie, Sinus, Kosinus, Tangens',
  'Winkel, Dreiecke, Satz des Pythagoras, Länge, Einheiten, Dezimalzahlen')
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
const percent = area('prozent', 'Prozentrechnung und prozentuale Veränderungen', 'Prozent, Prozente, Prozentrechnung',
  'Dreisatz, Proportional, Bruchrechnung, Dezimalzahlen, Sachaufgabe, Runden, ' + operations)
const interest = area('zinsen', 'Zinsrechnung', 'Zinsrechnung, Zinsen', 'Prozent, Prozente, Dezimalzahlen, Runden')
const proportion = area('zuordnungen', 'Proportionale und antiproportionale Zuordnungen',
  'Proportional, Antiproportional, Dreisatz',
  'Zuordnung, beliebige Zuordnung, Funktionsgraph, Tabelle, Bruchrechnung, Sachaufgabe, ' + operations)
const terms = area('terme', 'Terme und lineare Gleichungen', 'Terme, Äquivalenzumformung', algebra)
const identities = area('binomische-formeln', 'Terme, Produkte und binomische Formeln', 'Binomische Formeln, Ausmultiplizieren',
  'Faktorisieren, Faktorisierung, ' + algebra)
const linear = area('linear', 'Lineare Funktionen, Steigung und Achsenabschnitte', 'Lineare Funktionen, Lineare Funktion',
  'Funktionsgraph, Steigung, Steigungsdreieck, Nullstellen, Schnittpunkt, Punkt, Wertetabelle, Koordinatensystem, ' + algebra)
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme',
  'Gleichungssysteme', 'Lineare Funktionen, Schnittpunkt, ' + algebra)
const quadratic = area('quadratisch', 'Quadratische Funktionen und Gleichungen',
  'Quadratische Funktionen, Quadratische Ergänzung, Scheitelpunkt, pq-Formel, Quadratische Gleichungen',
  'Funktionsgraph, Nullstellen, Diskriminante, Wurzeln, ' + algebra)
const powers = area('potenzen', 'Potenzen, Wurzeln und Rechengesetze', 'Potenzen, Wurzeln, Potenzgesetze',
  numbers + ', Wurzelgesetze, Zehnerpotenzen')
const powerFunctions = area('potenzfunktionen', 'Potenz- und Wurzelfunktionen',
  'Potenzfunktionen, Wurzelfunktion', 'Potenzen, Wurzeln, Funktionsgraph, Definitionsbereich, Wertebereich, Symmetrie')
const rationalFunctions = area('gebrochen-rational', 'Kehrwertfunktion und gebrochenrationale Funktionen',
  'Gebrochen rationale Funktionen, Polstelle', 'Definitionsbereich, Wertebereich, Verhalten, Funktionsgraph, Grenzwerte')
const exponential = area('exponentialfunktionen', 'Exponentialfunktionen und Wachstumsprozesse',
  'Exponentialfunktion, Exponentialfunktionen, exponentielles Wachstum, Zerfall', 'Funktionsgraph, Potenzen, ' + numbers)
const logarithms = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmus, Logarithmen',
  'Exponentialfunktionen, Potenzen, ' + numbers)

const polynomial = area('ganzrational', 'Ganzrationale Funktionen, Nullstellen und Verhalten',
  'Polynomfunktion, Polynomfunktionen, Quadratische Funktionen',
  'Funktionsgraph, Nullstellen, Symmetrie, Verhalten, Definitionsbereich, Wertebereich, Potenzen, Wurzeln, ' + algebra)
const derivative = area('ableitungen', 'Änderungsraten, grafisches Ableiten und erste Ableitungsregeln',
  'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient', '',
  { taskIds: tasks(derivatives, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20) })
const graphicDerivative = { ...derivative, label: 'Mittlere und momentane Änderungsrate, grafisches Ableiten',
  taskIds: tasks(derivatives, 1, 2, 3, 4, 5, 15, 16, 17, 18, 19, 20) }
const product = area('produktregel', 'Produktregel', 'Produktregel', 'Ableitungen',
  { taskIds: tasks(derivatives, 29, 30, 31, 32, 33, 34) })
const chain = area('kettenregel', 'Kettenregel bei verketteten Funktionen', 'Kettenregel',
  'Ableitungen, Wurzeln, Produktregel',
  { taskIds: tasks(derivatives, 21, 22, 23, 24, 25, 26, 27, 28, 35, 36, 37, 38, 41, 42, 43, 44) })
const linearChain = { ...chain, label: 'Kettenregel mit linearer innerer Funktion',
  taskIds: tasks(derivatives, 21, 22, 23, 24) }
const extrema = area('extremwerte', 'Extrem- und Wendepunkte, Kurvendiskussion und Optimierung',
  'Extrempunkte, Extremwertaufgabe, Wendepunkte, Monotonie, Rekonstruktion, Tangentengleichung',
  'Ableitungen, Gleichungssysteme, Funktionsgraph, Potenzen, Wurzeln, ' + algebra)
const integral = area('integrale', 'Stammfunktionen, Integrale, Flächen und Bestände', 'Integration, Stammfunktion, Untersumme, Obersumme',
  'Fläche, Grenzwerte, Potenzen, ' + numbers)
const advancedIntegral = area('integrale-vertieft', 'Vertiefte Integralrechnung, Mittelwerte und Rotationsvolumen',
  'Rotationskörper, Substitution, Uneigentliches Integral', 'Integration, Stammfunktion, Volumen, Grenzwerte')
const vectors = area('vektoren', 'Vektoren, Abstände und Rechnen mit Vektoren', 'Vektoren, Abstand',
  'Algebra, Betrag, Runden, Vorrangsregeln, Potenzen, Wurzeln, ' + numbers)
const lines = area('geraden-im-raum', 'Geraden im Raum und ihre Lagebeziehungen', 'Vektorgerade, Lagebeziehung',
  'Vektoren, Parameterform, Gleichungssysteme, Punkt, Schnittpunkt, ' + numbers)
const analyticGeometry = area('raumgeometrie', 'Geraden und Ebenen im Raum, Lagebeziehungen und Abstände',
  'Vektorgerade, Vektorebene, Abstandsberechnung, Schnittwinkel',
  'Vektoren, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Skalarprodukt, Gleichungssysteme, ' + numbers)
const scalar = area('skalarprodukt', 'Skalarprodukt, Betrag und Winkel von Vektoren', 'Skalarprodukt, Winkel zwischen Vektoren',
  'Vektoren, Betrag, Winkel, Abstand, Wurzeln, ' + numbers)
const crossProduct = area('vektorprodukt', 'Vektorprodukt und Normalenvektor', 'Vektorprodukt, Kreuzprodukt',
  'Vektoren, Skalarprodukt, Algebra, Betrag, Runden, Potenzen, Wurzeln, Vorrangsregeln')
const randomVariables = area('zufallsgroessen', 'Zufallsgrößen, Erwartungswert und Standardabweichung',
  'Erwartungswert, Varianz, Standardabweichung', 'Wahrscheinlichkeit, Binomialverteilung, Häufigkeit, Histogramm')
const binomial = area('binomial', 'Bernoulli-Ketten und Binomialverteilung', 'Binomialverteilung, Binomialkoeffizient',
  'Bernoulli-Kette, Erwartungswert, Standardabweichung, Varianz, Fakultät, Baumdiagramm, Wahrscheinlichkeit, Bruchrechnung')
const normal = area('normalverteilung', 'Normalverteilung und stetige Zufallsgrößen', 'Normalverteilung',
  'Erwartungswert, Standardabweichung')
const hypothesis = area('hypothesentests', 'Hypothesentests und Fehlerwahrscheinlichkeiten',
  'Hypothesentest, Signifikanztest', 'Binomialverteilung, Wahrscheinlichkeit')
const levels = [
  { id: 'g', label: 'G · grundlegendes Niveau (Hauptschulabschluss)' },
  { id: 'm', label: 'M · mittleres Niveau (Realschulabschluss)' },
  { id: 'e', label: 'E · erweitertes Niveau (Vorbereitung auf die Oberstufe)' },
]
const orientation = [natural, divisibility, fractions, units, figures, angles, data]
const orientationTerms = area('terme-stufe-5-6', 'Terme · Rechenregeln und Klammern', 'Vorrangsregeln, Distributivgesetz', 'Terme, Grundrechenarten')
const orientationOnM = [...orientation, orientationTerms]
const orientationMiddle = [...orientation, ...atLevel('m', [orientationTerms])]
const linearG = { ...linear,
  label: 'Lineare Funktionen · Punkte, Tabellen und Graphen',
  taskIds: tasks('04_Funktionen/03_Lineare_Funktionen', 1, 2, 3, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20) }
const lowerBase = [rational, fractions, percent, interest, proportion, terms, linearG, angles, planar,
  circle, prisms, pythagoras, data, chance, trees]
const lowerMiddle = [linear, identities, quadratic, systems, powers, constructions, solids, similarity, trig]
const lowerAdvanced = [rationalFunctions]
const lowerDifferentiated = [
  ...lowerBase,
  ...atLevel('m', lowerMiddle),
  ...atLevel('e', lowerAdvanced),
]
// MSA entries in the G column belong to the Werkrealschulabschluss, not the Hauptschulabschluss in Klasse 10.
const gMsaYear10 = [powers, systems, quadratic, similarity, exponential, sine, trig, solids, trees]
const level10 = [
  ...lowerBase.map(topic => ({ ...topic, onlyLevel: 'g' })),
  ...atLevel('m', [powers, systems, quadratic, exponential, sine, trig, solids, trees]),
  ...atLevel('e', [powerFunctions, rationalFunctions, logarithms, conditional, randomVariables]),
]
const v2Since = { 5: 2024, 6: 2024, 7: 2025, 8: 2026, 9: 2027, 10: 2028, 11: 2029, 12: 2030, 13: 2031 }

function regionalSecondary(first, last, groups, options) {
  const bands = groups.map(group => band(group.first - first + 1, group.last - first + 1, group.label, group.section, group.areas))
  return program(first, last, 'sek1', [
    { sinceByGrade: v2Since, source: 'sek2', bands },
    { since: 0, source: 'sek1', bands },
  ], { levels, ...options })
}

const sharedMiddle = { first: 7, last: 9, label: 'Klassen 7–9 · nach Unterrichtsstand', section: 'Abschnitt 3.2', areas: lowerDifferentiated }
const sharedUpper = { first: 10, last: 10, label: 'Klasse 10 · nach Abschlussziel und Niveau',
  section: 'Abschnitte 3.2 (Hauptschulabschluss) und 3.3', areas: level10 }
const common5 = regionalSecondary(5, 5, [{
  first: 5, last: 5, label: 'Klasse 5 · Orientierungsphase auf M-Niveau', section: 'Abschnitt 3.1 · Klassen 5/6',
  areas: orientationOnM,
}])
const gem56 = regionalSecondary(5, 6, [{
  first: 5, last: 6, label: 'Klassen 5–6 · nach Lernstand und Niveau', section: 'Abschnitt 3.1', areas: orientationMiddle,
}], { levelFrom: 5 })
const lowerYears = regionalSecondary(7, 9, [sharedMiddle], { levelFrom: 7 })
const gem10 = regionalSecondary(10, 10, [sharedUpper], { levelFrom: 10 })
const realMiddle = { ...lowerYears, levels: levels.slice(0, 2) }
const real10 = { ...gem10, levels: [levels[1]] }
const hsa10 = regionalSecondary(10, 10, [{
  first: 10, last: 10, label: 'Klasse 10 · Hauptschulabschluss', section: 'Abschnitt 3.2 · Anforderungen zum Hauptschulabschluss', areas: lowerBase,
}], { lastEntryYear: 2029 })
const wrs10 = regionalSecondary(10, 10, [{
  first: 10, last: 10, label: 'Klasse 10 · Werkrealschulabschluss',
  section: 'Abschnitt 3.3 · MSA-Anforderungen in der G-Spalte', areas: gMsaYear10,
}], { lastEntryYear: 2029 })
const real6 = program(6, 6, 'sek1', [
  { since: 2026, source: 'sek2', bands: [
    band(1, 1, 'Klasse 6 · G/M nach der Orientierungsphase', 'Abschnitt 3.1 · Klassen 5/6', orientationMiddle),
  ] },
  { since: 2024, source: 'sek2', bands: [
    band(1, 1, 'Klasse 6 · bisherige Orientierungsstufe', 'Abschnitt 3.1 · Klassen 5/6', orientationOnM),
  ] },
  { since: 0, source: 'sek1', bands: [
    band(1, 1, 'Klasse 6 · bisherige Orientierungsstufe', 'Abschnitt 3.1 · Klassen 5/6', orientationOnM),
  ] },
], { levels: levels.slice(0, 2) })

const gym56 = [...orientation, rational, proportion]
const gym78 = [rational, proportion, terms, identities, linear, systems, angles, planar, constructions, percent, interest, chance, trees]
const gymBeforeEp = [powers, quadratic, similarity, trig, pythagoras, circle, solids, exponential, conditional]
const gym910 = [...gymBeforeEp, powerFunctions, sine, polynomial, derivative, extrema, vectors, randomVariables, binomial]
const gym910G9 = [powers, quadratic, similarity, trig, pythagoras, circle, prisms, solids, exponential, sine,
  polynomial, conditional, randomVariables, trees]
const gymEntryG9 = [powerFunctions, polynomial, sine, exponential, derivative, extrema, vectors, lines, binomial]
const gymKurs = [systems, polynomial, exponential, sine, derivative, product, linearChain, extrema, integral,
  vectors, scalar, analyticGeometry, conditional, randomVariables, binomial]
const gymKursAdvanced = [chain, logarithms, advancedIntegral, crossProduct, hypothesis]
const courseLevels = [
  { id: 'bf', label: 'Basisfach' },
  { id: 'lf', label: 'Leistungsfach' },
]

function gymLower(first, last, oldBands, newBands, options) {
  return program(first, last, 'sek1', [
    ...(newBands ? [{ since: 2026, source: 'gym3', bands: newBands }] : []),
    { sinceByGrade: v2Since, source: 'gym2', bands: oldBands },
    { since: 0, source: 'gym1', bands: oldBands },
  ], options)
}

const gymGrade5 = [band(1, 1, 'Klasse 5 · nach Unterrichtsstand', 'Abschnitt 3.1 · Klassen 5/6', gym56)]
const gymBeforeEntry = [
  band(1, 1, 'Klasse 6 · nach Unterrichtsstand', 'Abschnitt 3.1 · Klassen 5/6', gym56),
  band(2, 3, 'Klassen 7–8 · nach Unterrichtsstand', 'Abschnitt 3.2', gym78),
  band(4, 4, 'Klasse 9 · nach Unterrichtsstand', 'Abschnitt 3.3 · Kompetenzen vor der Einführungsphase', gymBeforeEp),
]
const modelBeforeEntry = [
  gymBeforeEntry[0],
  band(2, 3, 'G9-Modellversuch · Klassen 7–8', 'Abschnitt 3.2 · Stoffverteilung nach Schulcurriculum', gym78),
  band(4, 5, 'G9-Modellversuch · Klassen 9–10', 'Abschnitte 3.2–3.3 · Stoffverteilung nach Schulcurriculum',
    [...gym78, ...gymBeforeEp]),
]
const newGymLower = program(6, 10, 'sek1', [
  { sinceByGrade: { 6: 2026, 7: 2026, 8: 2027, 9: 2028, 10: 2029 }, source: 'gym3', bands: [
    band(1, 1, 'Klasse 6 · nach Unterrichtsstand', 'Abschnitt 3.1 · Klassen 5/6', gym56),
    band(2, 3, 'Klassen 7–8 · nach Unterrichtsstand', 'Abschnitt 3.2', gym78),
    band(4, 5, 'Klassen 9–10 · nach Unterrichtsstand', 'Abschnitt 3.3', gym910G9),
  ] },
  { since: 0, source: 'gym2', bands: [gymBeforeEntry[0]] },
], { firstEntryYear: 2025 })

function gymEntry(grade, sourceBefore, sourceAfter, transition, topics, section, options) {
  const bands = [band(1, 1, 'Einführungsphase', section, topics)]
  return program(grade, grade, 'sek2', [
    { since: transition, source: sourceAfter, bands },
    { since: 0, source: sourceBefore, bands },
  ], { gradeLabels: ['Einführungsphase'], ...options })
}

const termsOfCourse = [
  ['1. Kurshalbjahr', '2. Kurshalbjahr'],
  ['3. Kurshalbjahr', '4. Kurshalbjahr'],
]

function academicCourse(grade, sourcesByEdition, options) {
  const editions = sourcesByEdition.map(({ since, source, section, additions = [] }) => ({
    since,
    source,
    bands: [band(1, 2, 'Kursstufe · nach Unterrichtsstand', section,
      [...gymKurs, ...atLevel('lf', gymKursAdvanced), ...additions])],
  }))
  return program(grade, grade + 1, 'sek2', editions, {
    gradeLabels: ['Jahrgangsstufe 1', 'Jahrgangsstufe 2'],
    levels: courseLevels,
    levelFrom: grade,
    termLabels: termsOfCourse,
    ...options,
  })
}

const bgMiddle = program(8, 10, 'sek1', [{
  since: 0,
  source: 'bgMiddle',
  bands: [
    band(1, 1, '6BG · Klasse 8', 'BPE 1–5', [terms, identities, linear, systems, constructions]),
    band(2, 2, '6BG · Klasse 9', 'BPE 6–10', [similarity, powers, quadratic, planar, pythagoras, circle, data]),
    band(3, 3, '6BG · Klasse 10', 'BPE 11–15', [chance, trees, powers, powerFunctions, prisms, solids, exponential, logarithms, trig]),
  ],
}])
const bgEntry = program(11, 11, 'bg', [{
  since: 0,
  source: 'bgEntry',
  bands: [band(1, 1, 'Eingangsklasse', 'BPE 1–7 · gemeinsamer Plan für beide Niveaus', [
    linear, quadratic, powers, powerFunctions, polynomial, exponential, logarithms, graphicDerivative, vectors, lines,
  ])],
}], { gradeLabels: ['Eingangsklasse'] })
const bgLevels = [
  { id: 'gan', label: 'Grundlegendes Anforderungsniveau (gAN)' },
  { id: 'ean', label: 'Erhöhtes Anforderungsniveau (eAN)' },
]
const matrixProduction = area('matrix-produktion', 'WG · Produktionsprozesse mit Matrizen (BPE 19)',
  'Produktionsprozesse, Produktionsmatrix, Verflechtungsmatrix',
  'Matrizen, Matrixmultiplikation, Vektoren, Gleichungssysteme')
const matrixTransformations = area('matrix-abbildungen', 'TG · Affine Abbildungen mit Matrizen (BPE 20)',
  'Abbildungsmatrix, Affine Abbildungen, Transformationsmatrix', 'Matrizen, Matrixmultiplikation, Vektoren, Spiegelung, Drehung')
const matrixTransitions = area('matrix-austausch', 'AG, BTG, EG und SGG · Austausch- und Populationsprozesse (BPE 21)',
  'Übergangsprozesse, Übergangsmatrix, Populationsentwicklung, Leslie-Matrix', 'Matrizen, Matrixmultiplikation, Vektoren')
const bgChoice = { ...chain, id: 'kettenregel-wahlgebiet', onlyLevel: 'gan', optional: true,
  label: 'Vertiefung der Differentialrechnung · Wahlgebiet BPE 19' }
const bgHypothesis = { ...hypothesis, label: 'Hypothesentests · Wahlgebiet BPE 22', optional: true }
const bgLeontief = area('leontief-wahlgebiet', 'Leontief-Modell · Wahlgebiet BPE 22', 'Leontief-Modell',
  'Matrizen, Matrixmultiplikation, Vektoren, Gleichungssysteme', { optional: true })

function vocationalCourse(matrixArea) {
  return program(12, 13, 'bg', [{
    since: 0,
    source: 'bgBasic',
    sourcesByLevel: { ean: 'bgAdvanced' },
    bands: [band(1, 2, 'Jahrgangsstufen 1 und 2 · nach Unterrichtsstand', 'BPE 8–19 (gAN) bzw. BPE 8–22 (eAN)', [
      systems, polynomial, sine, exponential, derivative, product, extrema, integral, vectors, analyticGeometry, scalar,
      randomVariables, binomial, conditional, bgChoice,
      ...atLevel('ean', [chain, advancedIntegral, crossProduct, normal, bgHypothesis, bgLeontief, matrixArea]),
    ])],
  }], { gradeLabels: ['Jahrgangsstufe 1', 'Jahrgangsstufe 2'], termLabels: termsOfCourse, levels: bgLevels, levelFrom: 12 })
}

function buildBadenWuerttembergCurriculum() {
  const realStandard = ['common5', 'real6', 'realMiddle', 'real10']
  const commonG = ['gem56', 'lowerYears']
  const generalCourseSections = 'Abschnitte 3.4–3.5 · Basis- und Leistungsfach'
  return {
    jurisdiction: 'DE-BW',
    label: 'Baden-Württemberg',
    source: 'scripts/baden-wuerttemberg-curriculum.cjs',
    schoolYearBeforeGrade: true,
    planThroughSchoolYear: 2033,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      hauptschule: { label: 'Hauptschule', lowerLevel: 'g', programs: [...commonG, 'hsa10'] },
      werkrealschule: {
        label: 'Werkrealschule', branchLabel: 'Abschlussziel',
        branches: [
          { id: 'hsa', label: 'Hauptschulabschluss', lowerLevel: 'g', programs: [...commonG, 'hsa10'] },
          { id: 'wrs', label: 'Werkrealschulabschluss · auslaufend', lowerLevel: 'g',
            programs: ['wrs56', 'wrs79', 'wrs10'] },
        ],
      },
      realschule: {
        label: 'Realschule', branchLabel: 'Angebot',
        branches: [
          { id: 'regulaer', label: 'Reguläres G/M-Angebot', programs: realStandard },
          { id: 'verbund', label: 'Verbundstandort · M-Angebot ab Klasse 6', lowerLevel: 'm', programs: realStandard },
        ],
      },
      gemeinschaftsschule: {
        label: 'Gemeinschaftsschule', branchLabel: 'Bildungsgang',
        branches: [
          { id: 'sek1', label: 'Sekundarstufe I', programs: ['gem56', 'lowerYears', 'gem10'] },
          { id: 'oberstufe', label: 'Gymnasiale Oberstufe (falls eingerichtet)', programs: ['gemEntry', 'gemCourse'] },
        ],
      },
      gymnasium: {
        label: 'Gymnasium', branchLabel: 'Bildungsgang',
        branches: [
          { id: 'g9', label: 'G9 neu · neunjähriges Gymnasium', programs: ['g9Grade5', 'g9Lower', 'g9Entry', 'g9Course'] },
          { id: 'g8', label: 'G8 · auslaufendes achtjähriges Gymnasium', programs: ['oldGrade5', 'g8Lower', 'g8Entry', 'g8Course'] },
          { id: 'g9-modell', label: 'G9-Modellversuch · auslaufend', programs: ['oldGrade5', 'modelLower', 'modelEntry', 'modelCourse'] },
        ],
      },
      beruflichesGymnasium: {
        label: 'Berufliches Gymnasium', branchLabel: 'Aufbauform und Fachrichtung',
        branches: [
          ...[
            ['agrar', 'Agrarwissenschaft (AG)', 'lifeCourse'],
            ['biotechnologie', 'Biotechnologie (BTG)', 'lifeCourse'],
            ['ernaehrung', 'Ernährungswissenschaft (EG)', 'lifeCourse'],
            ['soziales-gesundheit', 'Sozial- und Gesundheitswissenschaft (SGG)', 'lifeCourse'],
            ['technik', 'Technik (TG)', 'techCourse'],
            ['wirtschaft', 'Wirtschaft (WG)', 'businessCourse'],
          ].map(([id, label, course]) => ({ id: '3bg-' + id, label: '3BG · ' + label, programs: ['bgEntry', course] })),
          { id: '6bg-esg', label: '6BG · Ernährung, Soziales und Gesundheit', programs: ['bgMiddle', 'bgEntry', 'lifeCourse'] },
          { id: '6bg-technik', label: '6BG · Technik', programs: ['bgMiddle', 'bgEntry', 'techCourse'] },
          { id: '6bg-wirtschaft', label: '6BG · Wirtschaft', programs: ['bgMiddle', 'bgEntry', 'businessCourse'] },
        ],
      },
    },
    programs: {
      grundschule: primary,
      common5, gem56, lowerYears, gem10, hsa10, wrs10, real6, realMiddle, real10,
      wrs56: { ...gem56, lastEntryYear: 2024 },
      wrs79: { ...lowerYears, lastEntryYear: 2026 },
      oldGrade5: gymLower(5, 5, gymGrade5, null, { lastEntryYear: 2024 }),
      g9Grade5: gymLower(5, 5, gymGrade5, gymGrade5, { firstEntryYear: 2025 }),
      g8Lower: gymLower(6, 9, gymBeforeEntry, null, { lastEntryYear: 2024 }),
      modelLower: gymLower(6, 10, modelBeforeEntry, null, { lastEntryYear: 2024 }),
      g9Lower: newGymLower,
      g8Entry: gymEntry(10, 'gym1', 'gym2', 2028, gym910, 'Abschnitt 3.3 · Klassen 9/10', { lastEntryYear: 2028 }),
      modelEntry: gymEntry(11, 'gym1', 'gym2', 2029, gym910, 'Abschnitt 3.3 · Stoffverteilung im Modellversuch', { lastEntryYear: 2029 }),
      g9Entry: program(11, 11, 'sek2', [{
        since: 0,
        source: 'gym3',
        bands: [band(1, 1, 'Einführungsphase', 'Abschnitt 3.4 · Klasse 11', gymEntryG9)],
      }], { firstEntryYear: 2030, gradeLabels: ['Einführungsphase'] }),
      gemEntry: gymEntry(11, 'gms1', 'gms2', 2029, gym910, 'Abschnitt 3.3 · Klasse 11'),
      g8Course: academicCourse(11, [
        { since: 2029, source: 'gym2', section: generalCourseSections, additions: atLevel('lf', [normal]) },
        { since: 0, source: 'gym1', section: generalCourseSections },
      ], { lastEntryYear: 2029 }),
      modelCourse: academicCourse(12, [
        { since: 2030, source: 'gym2', section: generalCourseSections, additions: atLevel('lf', [normal]) },
        { since: 0, source: 'gym1', section: generalCourseSections },
      ], { lastEntryYear: 2030 }),
      g9Course: academicCourse(12, [
        { since: 0, source: 'gym3', section: 'Abschnitte 3.5–3.6 · Basis- und Leistungsfach',
          additions: atLevel('lf', [normal]) },
      ], { firstEntryYear: 2031 }),
      gemCourse: academicCourse(12, [
        { since: 2030, source: 'gms2', section: generalCourseSections, additions: atLevel('lf', [normal]) },
        { since: 0, source: 'gms1', section: generalCourseSections },
      ]),
      bgMiddle, bgEntry,
      businessCourse: vocationalCourse(matrixProduction),
      techCourse: vocationalCourse(matrixTransformations),
      lifeCourse: vocationalCourse(matrixTransitions),
    },
  }
}

module.exports = { buildBadenWuerttembergCurriculum }

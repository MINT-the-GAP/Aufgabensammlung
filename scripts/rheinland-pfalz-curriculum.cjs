const portal = 'https://bildung.rlp.de/'
const source = (title, url) => ({ title: 'Rheinland-Pfalz · ' + title, url })

const sources = {
  gs: source('Teilrahmenplan Mathematik Grundschule (Dezember 2014, ab 2015)', portal +
    'fileadmin/user_upload/grundschule.bildung.rlp.de/Rechtsgrundlagen/Rahmenplaene/Rahmenplan_Grundschule_TRP_Mathe_01_08_2015.pdf'),
  s1: source('Rahmenlehrplan Mathematik Sekundarstufe I (Mai 2007)',
    'https://angewandte-didaktik.mathematik.uni-mainz.de/files/2019/05/LP_Mathe-5_10-2007.pdf'),
  g8: source('Mathematik-Richtlinien G8GTS zum Rahmenlehrplan und MSS-Lehrplan',
    'https://gymnasium.bildung-rp.de/fileadmin/user_upload/gymnasium.bildung-rp.de/G8GTS/Endfassung_Ma.pdf#page=5'),
  mss: source('Lehrplan Mathematik Mainzer Studienstufe (1998, Anpassung März 2015)',
    'https://static.bildung-rp.de/lehrplaene/mathematik/Mathematik_LPErgaenzung_SekII.pdf'),
  bgy: source('Lehrplan Mathematik Berufliches Gymnasium (19. Dezember 2014)', portal +
    'fileadmin/user_upload/bbs/Informationen_und_Materialien/Lehrplaene/Berufliches_Gymnasium/2015-01-08_LP_BG_Mathe.pdf'),
}

function area(id, label, focus = '', prerequisites = '', options) {
  const focusTags = focus ? focus.split(', ') : []
  return { id, label, tags: focusTags.concat(prerequisites ? prerequisites.split(', ') : []), focusTags, ...options }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function program(firstGrade, lastGrade, kind, source, bands, options) {
  return { firstGrade, lastGrade, kind, requireExplicitAreas: true, editions: [{ since: 0, source, bands }], ...options }
}

function atLevel(level, topics) {
  return topics.map(topic => ({ ...topic, level }))
}

function option(topic, id, label, choice, onlyLevel) {
  return { ...topic, id, label, choice, optional: true, ...(onlyLevel && { onlyLevel }) }
}

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const derivatives = '05_Differentiation_und_Integration/01_Ableitungen'
const operations = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten'
const numberLine = 'Zahlenstrahl, Zahlenverständnis'
const numbers = 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'
const algebra = numbers + ', Terme, Äquivalenzumformung, Vorrangsregeln, Distributivgesetz'

// Use reviewed exercise IDs for primary school. The topic tag alone does not specify the number range.
const earlyNumberLine = tasks(arithmetic, 45, 46, 47, 48, 49, 50)
const additionWalls = tasks(arithmetic, 15, 17, 18)
const primaryFigures = area('raum-form', 'Lagebeziehungen, ebene Figuren, Körper und Symmetrie')
const primaryMeasures = area('groessen', 'Größen und Messen · Geld, Zeit, Längen und Masse')
const primaryData = area('daten', 'Tabellen, Häufigkeiten, Kombinatorik und Zufall')
const earlyPrimary = [primaryFigures, primaryMeasures, primaryData, area('muster', 'Muster und Strukturen')]
const latePrimary = [primaryFigures, primaryMeasures, primaryData,
  area('muster', 'Additive Muster auf dem Hunderterfeld', 'Addition', 'Grundrechenarten',
    { taskIds: tasks(arithmetic, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164) }),
  area('laengen', 'Strecken in Längeneinheiten messen', 'Messen', 'Strecke', { taskIds: tasks(geometry, 11, 12) }),
]

const primaryPages = 'Kapitel 4 · S. 18–33'
const primary = program(1, 4, 'primar', 'gs', [
  band(1, 1, 'Klasse 1 · Auswahl nach Lernstand', primaryPages, [
    area('rechnen', 'Addition und Subtraktion am Zahlenstrahl bis 20', 'Addition, Subtraktion',
      numberLine + ', Terme', { taskIds: earlyNumberLine }),
    area('zahlen', 'Zählen, Zahlen vergleichen und zerlegen'),
    ...earlyPrimary,
  ]),
  band(2, 2, 'Klasse 2 · Auswahl nach Lernstand', primaryPages, [
    area('rechnen', 'Addition und Subtraktion bis 100', 'Addition, Subtraktion', numberLine + ', Terme',
      { taskIds: [...earlyNumberLine, ...additionWalls] }),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 40) }),
    area('einmaleins', 'Einmaleins und zugehörige Umkehraufgaben'),
    ...earlyPrimary,
  ]),
  band(3, 3, 'Klasse 3 · Auswahl nach Lernstand', primaryPages, [
    area('rechnen', 'Rechenmauern und Rechenstrategien', operations, '',
      { taskIds: [...additionWalls, ...tasks(arithmetic, 19, 20, 21)] }),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLine, '', { taskIds: tasks(arithmetic, 36, 40) }),
    area('flaechen', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Fläche', 'Länge',
      { taskIds: tasks(geometry, 3, 4, 5) }),
    ...latePrimary,
  ]),
  band(4, 4, 'Klasse 4 · Ziele bis Ende der Grundschule', primaryPages, [
    area('zahlen', 'Zahlen darstellen, ordnen und runden', numberLine + ', Runden', '',
      { taskIds: [...tasks(arithmetic, 36, 37, 38, 39, 40), ...tasks('01_Algebraische_Grundlagen/Runden', 1, 2, 3, 4)] }),
    area('schriftlich', 'Schriftlich addieren, subtrahieren und multiplizieren', 'Addition, Subtraktion, Multiplikation', 'Grundrechenarten',
      { taskIds: tasks(arithmetic, 63, 64, 65, 66, 67, 68, 69, 70, 71, 121, 122, 123, 124, 125, 126) }),
    area('division', 'Schriftlich durch einstellige Divisoren teilen', 'Division', '',
      { taskIds: tasks(arithmetic, 72, 78, 79, 80, 81, 82, 83) }),
    area('sachaufgaben', 'Sachaufgaben zu Addition und Subtraktion', 'Sachaufgabe', 'Addition, Subtraktion, Grundrechenarten',
      { taskIds: tasks(arithmetic, 93, 94, 95, 96, 101, 102, 103, 104) }),
    area('flaechen', 'Flächeninhalt und Umfang mit Einheitsmaßen ermitteln', 'Rechteck, Fläche, Umfang', 'Länge',
      { taskIds: tasks(geometry, 3, 4, 5, 6, 7, 8) }),
    ...latePrimary,
  ]),
])

const natural = area('natuerliche-zahlen', 'Natürliche Zahlen, Rechenregeln und Teilbarkeit',
  numberLine + ', Teilbarkeiten, ggT, kgV, Quersumme, Runden, Überschlagen, ' + operations,
  'Terme, Vorrangsregeln, Distributivgesetz, Sachaufgabe')
const fractions = area('brueche', 'Brüche und Dezimalzahlen darstellen und berechnen', 'Bruchrechnung, Dezimalzahlen',
  'Kehrwert, Distributivgesetz, Vorrangsregeln, Runden, Sachaufgabe, ' + numberLine + ', ' + operations)
const rational = area('rationale-zahlen', 'Rationale Zahlen und Vorzeichenregeln', 'Rationale Zahlen, Negative Zahlen, Ganze Zahlen',
  'Bruchrechnung, Dezimalzahlen, Vorrangsregeln, Zahlengerade, Betrag, ' + numberLine + ', ' + operations)
const units = area('groessen', 'Schätzen, messen und Größen umrechnen', 'Größen, Maßeinheit, Einheiten, Umrechnen, Messen',
  'Länge, Strecke, Zeit, Fläche, Volumen, Dezimalzahlen, Runden, Sachaufgabe')
const figures = area('figuren', 'Ebene Figuren, Symmetrie, Parallelen und Körpernetze',
  'Symmetrie, Rechteck, Parallelogramm, Parallele, Körper, Symmetrieachse, Quader, Würfel',
  'Fläche, Umfang, Volumen, Länge, Strecke, Messen, Winkel, Einheiten, Dezimalzahlen')
const coordinates = area('koordinaten', 'Koordinatensystem und Winkel', 'Koordinatensystem, Winkel', 'Punkt, Dreiecke, Strecke, Messen')
const data = area('daten', 'Daten, Diagramme und statistische Kenngrößen',
  'Daten, Häufigkeit, Diagramm, Säulendiagramm, Kreisdiagramm, arithmetisches Mittel, Median, Spannweite',
  'Statistik, Prozente, Bruchrechnung, Dezimalzahlen, Tabelle')
const twoWayTables = area('vierfeldertafeln', 'Vierfeldertafeln lesen, erstellen und auswerten',
  'Vierfeldertafel', 'Statistik, Häufigkeit, Prozente, Bruchrechnung, Dezimalzahlen, Tabelle')
const chance = area('zufall', 'Einstufige Zufallsexperimente und Laplace-Wahrscheinlichkeit', 'Wahrscheinlichkeit, Laplace',
  'Ergebnis, Ereignis, Gegenereignis, Bruchrechnung, Prozent, Dezimalzahlen')
const trees = area('baum', 'Mehrstufige Zufallsexperimente und Pfadregeln', 'Baumdiagramm, Pfadregeln',
  'Wahrscheinlichkeit, Ergebnis, Ereignis, Gegenereignis, Bruchrechnung, Prozent, Dezimalzahlen')
const percent = area('prozent', 'Prozentrechnung und prozentuale Veränderungen', 'Prozent, Prozente, Prozentrechnung',
  'Dreisatz, Proportionalität, Bruchrechnung, Dezimalzahlen, Sachaufgabe, Runden, ' + operations)
const interest = area('zinsen', 'Zinsrechnung', 'Zinsrechnung, Zinsen, Zinseszins', 'Prozent, Prozente, Dezimalzahlen, Runden')
const proportion = area('zuordnungen', 'Proportionale und antiproportionale Zuordnungen',
  'Proportional, Antiproportional, Proportionalität, Proportionale Zuordnung, Antiproportionalität, Antiproportionale Zuordnung, Dreisatz',
  'Zuordnung, beliebige Zuordnung, Funktionsgraph, Tabelle, Bruchrechnung, Sachaufgabe, ' + operations)
const terms = area('terme', 'Einfache Terme und Gleichungen', 'Terme, Äquivalenzumformung', algebra)
const linear = area('linear', 'Lineare Funktionen, Steigung und Achsenabschnitte', 'Lineare Funktionen, Lineare Funktion',
  'Funktionsgraph, Steigung, Steigungsdreieck, Nullstellen, Schnittpunkt, ' + algebra)
const identities = area('binomische-formeln', 'Produkte von Termen und binomische Formeln', 'Binomische Formeln, Ausmultiplizieren',
  'Faktorisieren, Faktorisierung, ' + algebra)
const planar = area('ebene-figuren', 'Winkel, Dreiecke, Vielecke und Kreisberechnungen',
  'Dreiecke, Kreis, Kreisfläche, Innenwinkelsatz, Umfang',
  'Winkel, Rechteck, Fläche, Länge, Strecke, Einheiten, Dezimalzahlen')
const constructions = area('abbildungen', 'Grundkonstruktionen, Kongruenz und geometrische Abbildungen',
  'Kongruenz, Kongruenzsätze, Konstruktion, Spiegelung, Drehung', 'Dreiecke, Winkel, Symmetrie, Strecke')
const prisms = area('prismen', 'Berechnungen an Prismen und Zylindern',
  'Prisma, Zylinder', 'Oberfläche, Volumen, Fläche, Einheiten, Länge, Dezimalzahlen')
const solids = area('koerper', 'Berechnungen an Prismen, Zylindern, Pyramiden, Kegeln und Kugeln',
  'Prisma, Zylinder, Pyramide, Kegel, Kugel, Oberfläche, Volumen',
  'Fläche, Einheiten, Länge, Satz des Pythagoras, Dezimalzahlen')
const pythagoras = area('pythagoras', 'Satzgruppe des Pythagoras', 'Satz des Pythagoras, Kathetensatz, Höhensatz',
  'Dreiecke, Länge, Fläche, Wurzeln, Dezimalzahlen, Einheiten')
const similarity = area('strahlensaetze', 'Ähnlichkeit und Strahlensätze', 'Ähnlichkeit, Strahlensätze, Zentrische Streckung',
  'Dreiecke, Strecke, Länge, Bruchrechnung')
const powers = area('potenzen', 'Potenzen, Wurzeln und Rechengesetze', 'Potenzen, Wurzeln, Potenzgesetze',
  numbers + ', Wurzelgesetze, Zehnerpotenzen')
const approximation = area('naeherungsverfahren', 'Näherungsverfahren für Quadratwurzeln',
  'Heron-Verfahren, Intervallschachtelung', 'Wurzeln, Runden')
const quadratic = area('quadratisch', 'Quadratische Funktionen und Gleichungen',
  'Quadratische Funktionen, Quadratische Ergänzung, Scheitelpunkt, pq-Formel, Quadratische Gleichungen',
  'Funktionsgraph, Nullstellen, Diskriminante, Wurzeln, ' + algebra)
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme',
  'Gleichungssysteme', 'Lineare Funktionen, Schnittpunkt, ' + algebra)
const exponential = area('exponentialfunktionen', 'Exponentialfunktionen und Wachstumsprozesse',
  'Exponentialfunktion, Exponentialfunktionen, exponentielles Wachstum, Zerfall', 'Funktionsgraph, Potenzen, ' + numbers)
const logarithms = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmus, Logarithmen',
  'Exponentialfunktionen, Potenzen, ' + numbers)
const trig = area('trigonometrie', 'Trigonometrische Beziehungen im Dreieck', 'Trigonometrie, Sinus, Kosinus, Tangens',
  'Winkel, Dreiecke, Satz des Pythagoras, Länge, Einheiten, Dezimalzahlen')
const sine = area('sinusfunktionen', 'Trigonometrische Funktionen, Bogenmaß und periodische Vorgänge',
  'Sinusfunktion, Kosinusfunktion, Bogenmaß, Periodizität', 'Funktionsgraph, Parameter, Definitionsbereich, Wertebereich')
const powerFunctions = area('potenzfunktionen', 'Potenz- und Wurzelfunktionen',
  'Potenzfunktionen, Wurzelfunktion', 'Potenzen, Wurzeln, Funktionsgraph, Definitionsbereich, Wertebereich, Symmetrie')
const inequalities = area('ungleichungen-vertieft', 'Vertiefung · lineare Ungleichungen und Gleichungen mit Parametern',
  'Lineare Ungleichungen, Gleichungen mit Parametern', algebra)

const orientation = [natural, fractions, figures, units, coordinates, data]
const middleBasic = [rational, percent, interest, proportion, terms, planar, prisms, figures, data, chance]
const middleExtended = [linear, identities, constructions]
const middleAdvanced = [inequalities]
const ninthBasic = [powers, planar, pythagoras, solids, data, twoWayTables, chance]
const periodic = area('periodisch', 'Periodische Funktionen in Sachzusammenhängen',
  'Sinusfunktion, Kosinusfunktion, Periodizität', 'Funktionsgraph, Parameter, Definitionsbereich, Wertebereich')
const mSa = [...ninthBasic, linear, quadratic, similarity, systems, exponential, powerFunctions, trig, periodic, trees]
const advancedMsa = [approximation, logarithms, sine]
const gLevel = { id: 'g', label: 'G · grundlegende Leistungsebene (Berufsreife)', lastGrade: 9 }
const e1Level = { id: 'e1', label: 'E1 · erweiterte Leistungsebene (qualifizierter Sekundarabschluss I)' }
const eLevel = { id: 'e', label: 'E · erweiterte Leistungsebene (qualifizierter Sekundarabschluss I)' }
const e2Level = { id: 'e2', label: 'E2 · zweite erweiterte Leistungsebene' }
const classLevels = [
  { ...gLevel, label: 'G · abschlussbezogene Klasse Berufsreife' },
  { ...e1Level, label: 'E1 · abschlussbezogene Klasse qualifizierter Sekundarabschluss I' },
]

function secondary(levels, firstGrade = 5, lastGrade = 10) {
  const isDifferentiated = Boolean(levels)
  const extension = levels?.[1].id
  const advanced = levels?.[2]?.id
  const middle = isDifferentiated
    ? [...middleBasic, ...atLevel(extension, middleExtended), ...(advanced ? atLevel(advanced, middleAdvanced) : [])]
    : [...middleBasic, ...middleExtended, ...middleAdvanced]
  const msaTopics = isDifferentiated
    ? [...atLevel(extension, mSa), ...(advanced ? atLevel(advanced, advancedMsa) : [])]
    : [...mSa, ...advancedMsa]
  const leaving = isDifferentiated
    ? [band(9, 9, 'Klasse 9 · Lernbereiche nach Leistungsebene', 'Kapitel 8–9 · S. 65–110', [
      ...ninthBasic.map(topic => ({ ...topic, onlyLevel: 'g' })), ...msaTopics,
    ]),
    band(10, 10, 'Klasse 10 · qualifizierter Sekundarabschluss I', 'Kapitel 9 · S. 81–110', msaTopics)]
    : [band(9, 10, 'Klassen 9–10 · mittlerer Abschluss und Oberstufenübergang', 'Kapitel 9 · S. 81–110', msaTopics)]
  const bands = [
    band(5, 6, 'Orientierungsstufe · Klassen 5–6', 'Kapitel 6 · Orientierungsstufe', orientation),
    band(7, 8, 'Klassen 7–8', 'Kapitel 7 · S. 39–64', middle),
    ...leaving,
  ].filter(group => group.start <= lastGrade && group.end >= firstGrade).map(group => ({
    ...group,
    start: Math.max(group.start, firstGrade) - firstGrade + 1,
    end: Math.min(group.end, lastGrade) - firstGrade + 1,
  }))
  return program(firstGrade, lastGrade, 'sek1', 's1', bands, isDifferentiated ? { levels, levelFrom: 7 } : {})
}

const g8Lower = program(7, 9, 'sek1', 'g8', [
  band(1, 2, 'Klassen 7–8 · Stoffverteilung G8GTS', 'Richtlinien S. 6–8', [
    ...middleBasic, ...middleExtended, ...middleAdvanced, similarity,
  ]),
  band(3, 3, 'Klasse 9 · Stoffverteilung G8GTS', 'Richtlinien S. 6 und 9–10', [
    area('quadratwurzeln', 'Quadratwurzeln und reelle Zahlen', 'Wurzeln, Quadratwurzeln, Reelle Zahlen', numbers),
    approximation, solids, pythagoras, quadratic, powerFunctions, systems,
  ]),
])

const polynomial = area('ganzrational', 'Ganzrationale Funktionen und ihre Eigenschaften',
  'Polynomfunktion, Polynomfunktionen, Quadratische Funktionen',
  'Funktionsgraph, Nullstellen, Symmetrie, Verhalten, Definitionsbereich, Wertebereich, Potenzen, Wurzeln, ' + algebra)
const rationalFunctions = area('gebrochen-rational', 'Gebrochenrationale Funktionen, Grenzwerte und Polstellen',
  'Gebrochen rationale Funktionen, Polstelle', 'Definitionsbereich, Wertebereich, Verhalten, Funktionsgraph, Grenzwerte')
const sequences = area('grenzwerte', 'Zahlenfolgen und Grenzwerte', 'Folgen, Grenzwerte',
  'Explizite Darstellung, Rekursion, Potenzen, Terme, Definitionsbereich')
const derivative = area('ableitungen', 'Differenzenquotient, Ableitung und Potenz-, Summen- und Faktorregel',
  'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient', '',
  { taskIds: tasks(derivatives, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20) })
const extrema = area('extremwerte', 'Extrem- und Wendepunkte, Kurvendiskussion und Optimierung',
  'Extrempunkte, Extremwertaufgabe, Wendepunkte, Monotonie, Rekonstruktion, Tangentengleichung',
  'Ableitungen, Gleichungssysteme, Funktionsgraph, Potenzen, Wurzeln, ' + algebra)
const product = area('produktregel', 'Produktregel', 'Produktregel', 'Ableitungen',
  { taskIds: tasks(derivatives, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30) })
const chain = area('kettenregel', 'Kettenregel bei verketteten Funktionen', 'Kettenregel', 'Ableitungen, Produktregel',
  { taskIds: tasks(derivatives, 31, 32, 33, 34, 37, 39, 40, 41, 42, 43) })
const quotient = area('quotientenregel', 'Quotientenregel', 'Quotientenregel', 'Ableitungen, Produktregel, Kettenregel',
  { taskIds: tasks(derivatives, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54) })
const integral = area('integrale', 'Stammfunktionen, Integrale, Flächen und Bestände', 'Integration, Stammfunktion, Untersumme, Obersumme',
  'Fläche, Grenzwerte, Potenzen, ' + numbers)
const advancedIntegral = area('integrale-vertieft', 'Vertiefte Integration und Rotationsvolumen',
  'Rotationskörper, Substitution, Partielle Integration, Uneigentliches Integral', 'Integration, Stammfunktion, Volumen, Grenzwerte')
const vectors = area('vektoren', 'Vektoren und Vektoroperationen', 'Vektoren, Abstand',
  'Algebra, Betrag, Runden, Vorrangsregeln, Potenzen, Wurzeln, ' + numbers)
const scalar = area('skalarprodukt', 'Skalarprodukt, Betrag und Winkel von Vektoren', 'Skalarprodukt, Winkel zwischen Vektoren',
  'Vektoren, Betrag, Winkel, Abstand, Wurzeln, ' + numbers)
const matrices = area('matrizen', 'Matrizen in mehrdimensionalen Zusammenhängen',
  'Matrizen, Übergangsprozesse, Leontief-Modell', 'Gleichungssysteme')
const matrixOperations = area('matrizen-vertieft', 'Matrizenverknüpfungen und mehrstufige Prozesse',
  'Matrixmultiplikation, Übergangsmatrix, Matrizen, Leontief-Modell', 'Gleichungssysteme')
const analyticGeometry = area('raumgeometrie', 'Geraden und Ebenen im Raum, Lagebeziehungen und Abstände',
  'Vektorgerade, Vektorebene, Abstandsberechnung, Schnittwinkel',
  'Vektoren, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Skalarprodukt, Gleichungssysteme, ' + numbers)
const conditional = area('bedingte-wahrscheinlichkeit', 'Bedingte Wahrscheinlichkeit, Unabhängigkeit und Vierfeldertafeln',
  'Bedingte Wahrscheinlichkeit, Vierfeldertafel, Unabhängigkeit', 'Wahrscheinlichkeit, Baumdiagramm, Bruchrechnung, Prozent')
const binomial = area('binomial', 'Bernoulli-Ketten und Binomialverteilung', 'Binomialverteilung, Binomialkoeffizient',
  'Bernoulli-Kette, Erwartungswert, Standardabweichung, Varianz, Fakultät, Baumdiagramm, Wahrscheinlichkeit, Bruchrechnung')
const randomVariables = area('zufallsgroessen', 'Zufallsgrößen, Erwartungswert und Standardabweichung',
  'Erwartungswert, Varianz, Standardabweichung', 'Wahrscheinlichkeit, Binomialverteilung, Häufigkeit, Histogramm')
const normal = area('normalverteilung', 'Normalverteilung', 'Normalverteilung', 'Erwartungswert, Standardabweichung')
const estimates = area('konfidenz', 'Konfidenzintervalle für unbekannte Wahrscheinlichkeiten',
  'Konfidenzintervall, Stichprobe', 'Binomialverteilung, Normalverteilung, Standardabweichung')
const hypothesis = area('hypothesentests', 'Hypothesentests und Fehlerwahrscheinlichkeiten',
  'Hypothesentest, Signifikanztest', 'Binomialverteilung, Wahrscheinlichkeit')
const differentialEquations = area('differenzialgleichungen', 'Differenzialgleichungen und Anfangsbedingungen',
  'Differentialgleichungen, Anfangswertproblem', 'Ableitungen, Exponentialfunktionen, Integration')
const numerics = area('numerik', 'Numerik · Näherungsverfahren und Algorithmen',
  'Numerische Integration, Trapezregel, Simpsonregel, Iterationsverfahren',
  'Integration, Grenzwerte, Gleichungssysteme, Näherungsverfahren')
const courseLevels = [
  { id: 'gf', label: 'Grundfach (GF)' },
  { id: 'lf', label: 'Leistungsfach (LF)' },
]
const stochasticBasics = [chance, trees, conditional, binomial]
const stochastic = [...stochasticBasics, data, randomVariables]
const calculus = [polynomial, sequences, derivative, product, extrema, exponential, integral]
const mssContent = [
  ...calculus, ...stochastic, systems, vectors,
  option(matrices, 'mss-a1', 'Wahlpflichtgebiet A1 · Matrizen in Anwendungen', 'mss-geometrie'),
  option(analyticGeometry, 'mss-a2', 'Wahlpflichtgebiet A2 · Geraden und Ebenen im Raum', 'mss-geometrie'),
  option(estimates, 'mss-b1', 'Grundfach · Wahlpflichtgebiet B1 · Wahrscheinlichkeiten schätzen', 'mss-statistik', 'gf'),
  option(hypothesis, 'mss-b2', 'Grundfach · Wahlpflichtgebiet B2 · Hypothesen testen', 'mss-statistik', 'gf'),
  ...atLevel('lf', [chain, rationalFunctions, logarithms, sine, advancedIntegral, scalar, normal, estimates, hypothesis]),
]
const mssPages = 'S. 12–13, 19–56 · Grund- und Leistungsfach nach Unterrichtsstand'
const mssEntry = [...mssContent, { ...linear, label: 'Wiederholung · lineare Funktionen' },
  { ...quadratic, label: 'Wiederholung · quadratische Funktionen und Gleichungen' }]
const mssG9 = program(11, 13, 'sek2', 'mss', [
  { ...band(1, 1, '11/1 · Einführungsphase', mssPages, mssEntry), term: 1 },
  { ...band(1, 1, '11/2 · Einführungs- und Qualifikationsphase', mssPages, mssEntry), term: 2 },
  { ...band(2, 2, '12/1 · Qualifikationsphase', mssPages, mssContent), term: 1 },
  { ...band(2, 2, '12/2 · Qualifikationsphase', mssPages, mssContent), term: 2 },
  band(3, 3, '13 · Qualifikationsphase bis zum Abitur', mssPages, mssContent),
], {
  levels: courseLevels, levelFrom: 11,
  gradeLabels: ['Einführungsphase und Beginn der Qualifikationsphase', 'Qualifikationsphase', 'Qualifikationsphase bis zum Abitur'],
  termLabels: [['11/1 · Einführungsphase', '11/2 · Einführungs- und Qualifikationsphase'],
    ['12/1 · Qualifikationsphase', '12/2 · Qualifikationsphase'], []],
})

const g8Entry = [powers, trig, powerFunctions, exponential, logarithms, sine, ...stochasticBasics,
  ...atLevel('lf', [sequences, polynomial, derivative, extrema])]
const g8EntryPages = 'Richtlinien S. 6 und 10–11 · mittlerer Abschluss und Einführungsphase'
const g8Mss = program(10, 12, 'sek2', 'g8', [
  { ...band(1, 1, '10/1 · Einführungsphase mit Abschlussinhalten', g8EntryPages, g8Entry), term: 1 },
  { ...band(1, 1, '10/2 · Einführungsphase mit Abschlussinhalten', g8EntryPages, g8Entry), term: 2 },
  ...[11, 12].flatMap(grade => [1, 2].map(term => ({
    ...band(grade - 9, grade - 9, grade + '/' + term + ' · Qualifikationsphase',
      'Richtlinien S. 11 · in Verbindung mit dem MSS-Lehrplan (März 2015)', mssContent),
    term,
  }))),
], {
  levels: courseLevels, levelFrom: 10,
  gradeLabels: ['Einführungsphase und Inhalte zum mittleren Abschluss', 'Qualifikationsphase', 'Qualifikationsphase'],
  termLabels: [['10/1 · Einführungsphase', '10/2 · Einführungsphase'],
    ['11/1 · Qualifikationsphase', '11/2 · Qualifikationsphase'],
    ['12/1 · Qualifikationsphase', '12/2 · Qualifikationsphase']],
})

const vocationalEntry = [polynomial, rationalFunctions, powerFunctions, exponential, logarithms, sine, sequences,
  area('umkehrfunktionen', 'Umkehrfunktionen', 'Umkehrfunktion', 'Definitionsbereich, Wertebereich, Funktionsgraph'),
  derivative, extrema]
const vocationalQ = [systems, vectors, scalar, matrices, polynomial, rationalFunctions, exponential, logarithms, sine,
  product, chain, quotient, extrema, integral, advancedIntegral, ...stochastic,
  option(matrixOperations, 'bgy-a1', 'Lernbereich 3 · A1 · Matrizenverknüpfungen und Prozesse', 'bgy-geometrie'),
  option(analyticGeometry, 'bgy-a2', 'Lernbereich 3 · A2 · Geraden, Ebenen und Abstände', 'bgy-geometrie'),
  ...atLevel('lf', [normal]),
  option(estimates, 'bgy-b1', 'Leistungsfach · Lernbereich 6 · B1 · Parameter schätzen', 'bgy-statistik', 'lf'),
  option(hypothesis, 'bgy-b2', 'Leistungsfach · Lernbereich 6 · B2 · Hypothesen testen', 'bgy-statistik', 'lf'),
  option(differentialEquations, 'bgy-7a', 'Wahlpflichtlernbereich 7a · Differenzialgleichungen', 'bgy-lernbereich-7'),
  option(numerics, 'bgy-7b', 'Wahlpflichtlernbereich 7b · Numerische Mathematik', 'bgy-lernbereich-7'),
]
const vocational = program(11, 13, 'bg', 'bgy', [
  band(1, 1, 'Einführungsphase · Klasse 11', 'Lernbereiche 1–2 · S. 12–13', vocationalEntry),
  band(2, 3, 'Qualifikationsphase · Klassen 12–13', 'Lernbereiche 3–7 · S. 14–19', vocationalQ),
], { levels: courseLevels, levelFrom: 12, gradeLabels: ['Einführungsphase', 'Qualifikationsphase', 'Qualifikationsphase'] })

function buildRheinlandPfalzCurriculum() {
  return {
    jurisdiction: 'DE-RP',
    label: 'Rheinland-Pfalz',
    source: 'scripts/rheinland-pfalz-curriculum.cjs',
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      realschuleplus: {
        label: 'Realschule plus',
        branchLabel: 'Organisationsform',
        branches: [
          { id: 'kooperativ', label: 'Kooperativ · abschlussbezogene Klassen ab 7', programs: ['rsKlassenAb7'] },
          { id: 'integrativ', label: 'Integrativ · Kurse oder klasseninterne Lerngruppen', programs: ['rsKurse', 'rsKlasse10'] },
          { id: 'integrativ-abschluss-8', label: 'Integrativ · abschlussbezogene Klassen ab 8', programs: ['rsKurseBis7', 'rsKlassenAb8'] },
          { id: 'integrativ-abschluss-9', label: 'Integrativ · abschlussbezogene Klassen ab 9', programs: ['rsKurseBis8', 'rsKlassenAb9'] },
        ],
      },
      igs: {
        label: 'Integrierte Gesamtschule (IGS)',
        branchLabel: 'Bildungsgang und Leistungsdifferenzierung',
        branches: [
          { id: 'zwei', label: 'Sekundarstufe I · zwei Leistungsebenen (G/E)', programs: ['igsZwei'] },
          { id: 'drei', label: 'Sekundarstufe I · drei Leistungsebenen (G/E1/E2)', programs: ['igsDrei'] },
          { id: 'oberstufe', label: 'Gymnasiale Oberstufe (falls eingerichtet)', programs: ['mssG9'] },
        ],
      },
      gymnasium: {
        label: 'Gymnasium',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'g9', label: 'G9 · Mainzer Studienstufe ab Klasse 11', programs: ['gymG9', 'mssG9'] },
          { id: 'g8gts', label: 'G8GTS · Mainzer Studienstufe ab Klasse 10', programs: ['orientierung', 'gymG8', 'mssG8'] },
        ],
      },
      bgy: {
        label: 'Berufliches Gymnasium',
        branchLabel: 'Fachrichtung',
        branches: [
          { id: 'technik', label: 'Technik', programs: ['beruflichesGymnasium'] },
          { id: 'wirtschaft', label: 'Wirtschaft', programs: ['beruflichesGymnasium'] },
          { id: 'gesundheit-soziales', label: 'Gesundheit und Soziales', programs: ['beruflichesGymnasium'] },
        ],
      },
    },
    programs: {
      grundschule: primary,
      rsKlassenAb7: secondary(classLevels),
      rsKlassenAb8: secondary(classLevels, 8),
      rsKlassenAb9: secondary(classLevels, 9),
      rsKlasse10: secondary(classLevels, 10),
      rsKurse: secondary([gLevel, e1Level], 5, 9),
      rsKurseBis7: secondary([gLevel, e1Level], 5, 7),
      rsKurseBis8: secondary([gLevel, e1Level], 5, 8),
      igsZwei: secondary([gLevel, eLevel]),
      igsDrei: secondary([gLevel, e1Level, e2Level]),
      orientierung: secondary(null, 5, 6),
      gymG9: secondary(null),
      gymG8: g8Lower,
      mssG9,
      mssG8: g8Mss,
      beruflichesGymnasium: vocational,
    },
  }
}

module.exports = { buildRheinlandPfalzCurriculum }

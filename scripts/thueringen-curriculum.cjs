const portal = 'https://www.schulportal-thueringen.de'
const detail = id => portal + '/media/detail?tspi=' + id
const source = (title, url) => ({ title: 'Thüringen · ' + title, url })

const sources = {
  gs2010: source('Lehrplan Mathematik Grundschule (2010)', detail(1262)),
  gs2026: source('Lehrplan Mathematik Grundschule (Erprobungsfassung 2026)', portal + '/web/guest/media/detail?tspi=20583'),
  rs2011: source('Lehrplan Mathematik Regelschule (2011)', detail(1386)),
  rs2026: source('Lehrplan Mathematik Regelschule (Erprobungsfassung 2026)', detail(20531)),
  gym2018: source('Lehrplan Mathematik Gymnasium (2018, in Kraft ab 2019/20)', detail(1392)),
  gym2025: source('Lehrplan Mathematik Gymnasium (Entwurfsfassung 2025)', detail(18835)),
  gym2026: source('Lehrplan Mathematik Gymnasium (Erprobungsfassung 2026)', detail(20558)),
  tgs2026: source('Lehrplan Mathematik Gemeinschaftsschule (Erprobungsfassung 2026)',
    portal + '/mint_unterricht/mathematik/lehrplan_tgs'),
  bgy2019: source('Berufliches Gymnasium · Lehrplan Mathematik (Fassung 2018, in Kraft ab 2019/20)', detail(1392)),
  bgy2025: source('Berufliches Gymnasium · Lehrplan Mathematik (Entwurfsfassung 2025)', detail(18835)),
}

function area(id, label, tags = '', taskIds) {
  return { id, label, tags: tags ? tags.split(', ') : [], ...(taskIds && { taskIds }) }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function program(firstGrade, lastGrade, kind, editions, options) {
  const mappedEditions = kind === 'primar' ? editions : editions.map(entry => ({
    ...entry,
    bands: entry.bands.map(group => ({
      ...group,
      areas: group.areas.map(topic => focus[topic.id]
        ? { ...topic, focusTags: focus[topic.id].split(', ') }
        : topic),
    })),
  }))
  return { firstGrade, lastGrade, kind, requireExplicitAreas: true, editions: mappedEditions, ...options }
}

function edition(source, bands, sinceByGrade) {
  return sinceByGrade ? { sinceByGrade, source, bands } : { since: 0, source, bands }
}

function tasks(folder, ...numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

function onLevel(level, ...areas) {
  return areas.map(topic => ({ ...topic, level }))
}

const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'
const derivatives = '05_Differentiation_und_Integration/01_Ableitungen'
const arithmeticTags = 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten'
const numberTags = 'Rationale Zahlen, Ganze Zahlen, Negative Zahlen, Dezimalzahlen, Bruchrechnung, Zahlenverständnis'

const numberLine20 = tasks(arithmetic, 45, 46, 47, 48, 49, 50)
const additionWalls = tasks(arithmetic, 15, 17, 18)
const earlyMeasurement = area('messen', 'Strecken messen', 'Strecke, Messen', tasks(geometry, 11, 12))
const measurement = area('groessen', 'Größen vergleichen und mit Maßangaben rechnen')
const space = area('raum-form', 'Lagebeziehungen, ebene Figuren und Körper')
const patterns = area('muster', 'Muster, Zahlenfolgen und Beziehungen')
const dataPrimary = area('daten', 'Tabellen, Kombinatorik und Zufall')
const hundredChart = area('muster', 'Additive Muster auf dem Hunderterfeld', 'Addition, Grundrechenarten',
  tasks(arithmetic, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164))
const wordProblems = area('sachaufgaben', 'Sachaufgaben zur Addition und Subtraktion',
  'Addition, Subtraktion, Grundrechenarten, Sachaufgabe', tasks(arithmetic, 93, 94, 95, 96, 101, 102, 103, 104))
const writtenAddition = area('schriftlich-plus-minus', 'Schriftlich addieren und subtrahieren', arithmeticTags,
  tasks(arithmetic, 63, 64, 65, 66, 67, 68, 121, 122, 123, 124, 125, 126))
const writtenMultiplication = area('schriftlich-multiplikation', 'Schriftlich multiplizieren', 'Multiplikation',
  tasks(arithmetic, 69, 70, 71))
const writtenDivision = area('schriftlich-division', 'Schriftlich dividieren', 'Division',
  tasks(arithmetic, 72, 78, 79, 80, 81, 82, 83))

function primaryBands(revised) {
  const early = revised ? 'Zahl und Operation und weitere Leitideen · Ende Klasse 2' : 'Abschnitt 2 · Schuleingangsphase'
  const later = revised ? 'Zahl und Operation und weitere Leitideen · Ende Klasse 4' : 'Abschnitt 2 · Ende Klasse 4'
  return [
    band(1, 1, 'Schuleingangsphase · Klassen 1–2', early, [
      area('rechnen', 'Addieren und subtrahieren bis 20 am Zahlenstrahl',
        'Addition, Subtraktion, Zahlenstrahl, Zahlenverständnis, Terme', numberLine20),
      area('zahlen', 'Zählen, Zahlen ordnen und zerlegen'), space, measurement, patterns, dataPrimary,
    ]),
    band(2, 2, 'Schuleingangsphase · Klassen 1–2', early, [
      area('rechnen', 'Addieren und subtrahieren im Zahlenraum bis 100',
        'Addition, Subtraktion, Zahlenstrahl, Zahlenverständnis, Terme', [...numberLine20, ...additionWalls]),
      area('zahlen', 'Zahlen darstellen und vergleichen', 'Zahlenstrahl, Zahlenverständnis', tasks(arithmetic, 40)),
      area('einmaleins', 'Erste Aufgaben zum Einmaleins und zur Umkehrung'),
      space, measurement, patterns, dataPrimary,
    ]),
    band(3, 3, 'Klassen 3–4', later, [
      area('rechnen', 'Kopfrechnen und Rechenstrategien', arithmeticTags,
        [...additionWalls, ...tasks(arithmetic, 19, 20, 21)]),
      area('zahlen', 'Natürliche Zahlen darstellen und ordnen',
        'Zahlenstrahl, Zahlenverständnis', tasks(arithmetic, 36, 40)),
      area('rechteck', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Länge, Fläche', tasks(geometry, 3, 4, 5)),
      earlyMeasurement, space, measurement, hundredChart, dataPrimary,
    ]),
    band(4, 4, 'Klassen 3–4', later, [
      area('zahlen', 'Natürliche Zahlen darstellen und runden',
        'Zahlenstrahl, Zahlenverständnis, Runden',
        [...tasks(arithmetic, 8, 36, 37, 38, 39, 40), ...tasks('01_Algebraische_Grundlagen/Runden', 1, 2, 3, 4)]),
      writtenAddition, writtenMultiplication, writtenDivision, wordProblems,
      area('rechteck', 'Flächeninhalt und Umfang mit Einheitsmaßen ermitteln',
        'Rechteck, Länge, Fläche, Umfang', tasks(geometry, 3, 4, 5, 6, 7, 8)),
      earlyMeasurement, space, measurement, hundredChart, dataPrimary,
    ]),
  ]
}

const primary = program(1, 4, 'primar', [
  edition('gs2026', primaryBands(true), { 1: 2026, 2: 2027, 3: 2026, 4: 2027 }),
  edition('gs2010', primaryBands(false)),
])

// Focus tags identify the main subject of a task. The other area tags also permit
// prerequisites, for example fractions in an exercise on conditional probability.
const focus = {
  'natuerliche-zahlen': arithmeticTags + ', Zahlenverständnis, Zahlenstrahl, Teilbarkeiten, ggT, kgV, Quersumme, Potenzen, Runden, Überschlagen',
  brueche: 'Bruchrechnung, Dezimalzahlen',
  groessen: 'Einheiten, Strecke, Messen, Maßstab',
  'figuren-koerper': 'Würfel, Quader, Körpernetze, Rechteck, Vierecke, Achsenspiegelung, Verschiebung',
  'dreiecke-kreise': 'Winkel, Winkelbeziehungen, Dreiecke, Kreis, Konstruktion, SSS, Kongruenz',
  daten: 'Häufigkeit, Tabelle, Diagramm',
  kenngroessen: 'arithmetisches Mittel, Median, Quartil, Spannweite, Boxplot, Wahrscheinlichkeit, Chance',
  proportional: 'Proportional',
  zuordnungen: 'Zuordnung, Proportional, Antiproportional, beliebige Zuordnung',
  'rationale-zahlen': 'Rationale Zahlen, Ganze Zahlen, Negative Zahlen, Dezimalzahlen, Bruchrechnung, Betrag, Signum',
  terme: 'Terme, Gleichungen, Äquivalenzumformung',
  'binomische-formeln': 'Binomische Formeln',
  ungleichungen: 'Ungleichungen',
  prozent: 'Prozent',
  flaechen: 'Dreiecke, Vierecke, Rechteck',
  zufall: 'Wahrscheinlichkeit, Chance',
  pfadregeln: 'Baumdiagramm',
  prismen: 'Prisma, Quader, Körpernetze',
  koerper: 'Quader, Prisma, Zylinder, Pyramide, Kegel, Kugel, Körpernetze',
  'runde-koerper': 'Zylinder, Kegel, Kugel',
  'reelle-zahlen': 'Wurzeln, Quadratwurzeln',
  kreis: 'Kreis',
  'linear-grundlagen': 'Lineare Funktionen',
  linear: 'Lineare Funktionen',
  pythagoras: 'Satz des Pythagoras',
  gleichungssysteme: 'Gleichungssysteme',
  aehnlichkeit: 'Ähnlichkeit, zentrische Streckung, Strahlensätze',
  ereignisse: 'Vierfeldertafel, Kontingenztafel',
  bedingt: 'bedingte Wahrscheinlichkeit, Vierfeldertafel',
  quadratisch: 'Quadratische Funktionen, Quadratische Gleichungen, Scheitelpunkt, Quadratische Ergänzung, pq-Formel',
  potenzen: 'Potenzen, Potenzgesetze',
  potenzfunktionen: 'Potenzfunktionen, Wurzeln, Umkehrfunktion',
  trigonometrie: 'Trigonometrie, Sinus, Kosinus, Tangens',
  sinusfunktionen: 'Sinusfunktion, Kosinusfunktion, Bogenmaß',
  wachstum: 'Exponentialfunktionen, Exponentialfunktion, exponentielles Wachstum, Wachstum, Zerfall',
  logarithmen: 'Logarithmus, Logarithmen',
  zufallsgroessen: 'Erwartungswert, Standardabweichung, Varianz, Histogramm',
  matrizen: 'Matrizen',
  ableitungen: 'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient',
  extremwert: 'Extremwertaufgabe, Rekonstruktion',
  integrale: 'Integration, Stammfunktion, Untersumme, Obersumme',
  vektoren: 'Vektoren, Skalarprodukt',
  vektorprodukt: 'Vektorprodukt',
  'geraden-ebenen': 'Vektorgerade, Vektorebene',
  binomial: 'Binomialverteilung, Binomialkoeffizient',
  normalverteilung: 'Normalverteilung',
  kettenregel: 'Kettenregel, Logarithmus',
  funktionsscharen: 'Funktionsschar, Ortskurve',
  'integrale-vertieft': 'Rotationskörper, Substitution',
  'raumgeometrie-vertieft': 'Abstandsberechnung, Schnittwinkel',
  intervalle: 'Prognoseintervall, Konfidenzintervall',
  tests: 'Hypothesentest, Signifikanztest',
}

const naturalNumbers = area('natuerliche-zahlen', 'Natürliche Zahlen, Rechenregeln und Teilbarkeit',
  arithmeticTags + ', Zahlenverständnis, Zahlenstrahl, Vorrangsregeln, Distributivgesetz, Potenzen, Teilbarkeiten, ggT, kgV, Quersumme, Runden, Überschlagen, Sachaufgabe')
const fractions = area('brueche', 'Brüche und Dezimalzahlen',
  arithmeticTags + ', Bruchrechnung, Dezimalzahlen, Distributivgesetz, Vorrangsregeln, Kehrwert, Zahlenstrahl, Zahlenverständnis, Runden, Sachaufgabe')
const quantities = area('groessen', 'Größen, Maßeinheiten und Maßstab',
  'Einheiten, Länge, Zeit, Masse, Fläche, Volumen, Maßstab, Dezimalzahlen, Bruchrechnung, Runden, Messen, Strecke')
const figures = area('figuren-koerper', 'Ebene Figuren, räumliche Körper und ihre Darstellungen',
  'Würfel, Quader, Körpernetze, Rechteck, Vierecke, Strecke, Messen, Länge, Fläche, Umfang, Volumen, Einheiten, Lagebeziehung, Koordinatensystem, Punkt, Stelle, Achsenspiegelung, Verschiebung')
const triangles = area('dreiecke-kreise', 'Dreiecke, Kreise, Winkel und Konstruktionen',
  'Winkel, Winkelbeziehungen, Dreiecke, Kreis, Konstruktion, SSS, Kongruenz, Länge, Fläche, Umfang, Einheiten, Strecke, Messen, Dezimalzahlen')
const drawings = area('daten', 'Daten erfassen und in Tabellen oder Diagrammen darstellen',
  'Häufigkeit, Tabelle, Diagramm')
const statistics = area('kenngroessen', 'Statistische Kenngrößen und einfache Zufallsexperimente',
  'arithmetisches Mittel, Median, Quartil, Spannweite, Boxplot, Häufigkeit, Tabelle, Wahrscheinlichkeit, Chance, Bruchrechnung')
const proportion = area('proportional', 'Direkt proportionale Zuordnungen und Dreisatz',
  'Zuordnung, Proportional, Tabelle, Koordinatensystem, Punkt, Stelle, Sachaufgabe, Einheiten')
const inverseProportion = area('zuordnungen', 'Zuordnungen und umgekehrt proportionale Zusammenhänge',
  'Zuordnung, Proportional, Antiproportional, beliebige Zuordnung, Eindeutigkeit, Tabelle, Koordinatensystem, Punkt, Stelle, Sachaufgabe')
const rational = area('rationale-zahlen', 'Rationale Zahlen und Rechengesetze',
  numberTags + ', ' + arithmeticTags + ', Zahlenstrahl, Betrag, Signum, Distributivgesetz, Vorrangsregeln, Kehrwert, Runden')
const terms = area('terme', 'Terme umformen und lineare Gleichungen lösen',
  'Terme, Gleichungen, Äquivalenzumformung, Distributivgesetz, Vorrangsregeln, Sachaufgabe, ' + numberTags)
const binomialFormula = area('binomische-formeln', 'Binomische Formeln und weiterführende Termumformungen',
  'Binomische Formeln, Äquivalenzumformung, Distributivgesetz, Terme, ' + numberTags)
const inequalities = area('ungleichungen', 'Lineare Ungleichungen', 'Ungleichungen, Äquivalenzumformung, Mengen, Distributivgesetz, Sachaufgabe, ' + numberTags)
const percent = area('prozent', 'Prozentrechnung und Anteile', 'Prozent, Dezimalzahlen, Bruchrechnung')
const interest = area('zinsen', 'Zinsrechnung, Rabatt und Mehrwertsteuer')
const polygons = area('flaechen', 'Flächeninhalte und Umfang von Dreiecken und Vierecken',
  'Dreiecke, Vierecke, Rechteck, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen, Koordinatensystem, Punkt')
const probability = area('zufall', 'Zufallsversuche und Wahrscheinlichkeiten',
  'Wahrscheinlichkeit, Chance, Häufigkeit, Bruchrechnung')
const trees = area('pfadregeln', 'Baumdiagramme und Pfadregeln', 'Baumdiagramm, Wahrscheinlichkeit, Häufigkeit, Chance, Bruchrechnung')
const prisms = area('prismen', 'Prismen berechnen und darstellen',
  'Prisma, Quader, Körpernetze, Volumen, Fläche, Länge, Einheiten, Dezimalzahlen')
const solids = area('koerper', 'Oberflächen und Volumen von Körpern',
  'Quader, Prisma, Zylinder, Pyramide, Kegel, Kugel, Körpernetze, Volumen, Fläche, Länge, Einheiten, Dezimalzahlen')
const roundSolids = area('runde-koerper', 'Zylinder, Kegel und Kugeln',
  'Zylinder, Kegel, Kugel, Körpernetze, Volumen, Fläche, Länge, Einheiten, Dezimalzahlen')
const roots = area('reelle-zahlen', 'Wurzeln und reelle Zahlen', 'Wurzeln, Quadratwurzeln, Dezimalzahlen, Potenzen')
const circle = area('kreis', 'Umfang und Flächeninhalt von Kreisen', 'Kreis, Länge, Fläche, Umfang, Einheiten')
const linear = area('linear', 'Lineare Funktionen, Nullstellen und Schnittpunkte',
  'Lineare Funktionen, Funktionsgraph, Nullstellen, Schnittpunkt, ' + numberTags)
const linearBasics = area('linear-grundlagen', 'Lineare Funktionen · Tabellen und Graphen',
  'Lineare Funktionen, Funktionsgraph, ' + numberTags,
  tasks('04_Funktionen/03_Lineare_Funktionen',
    4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30))
const pythagoras = area('pythagoras', 'Satz des Pythagoras', 'Satz des Pythagoras, Dreiecke, Rechteck, Wurzeln, Länge, Fläche, Umfang, Einheiten, Dezimalzahlen')
const systems = area('gleichungssysteme', 'Lineare Gleichungssysteme', 'Gleichungssysteme, Lineare Funktionen, Äquivalenzumformung, ' + numberTags)
const similarity = area('aehnlichkeit', 'Ähnlichkeit, zentrische Streckung und Strahlensätze',
  'Ähnlichkeit, zentrische Streckung, Strahlensätze, Dreiecke, Länge, Einheiten')
const combinedEvents = area('ereignisse', 'Verknüpfte Ereignisse und Vierfeldertafeln',
  'Vierfeldertafel, Kontingenztafel, Wahrscheinlichkeit, Häufigkeit, Chance, Bruchrechnung')
const conditional = area('bedingt', 'Bedingte Wahrscheinlichkeit und stochastische Unabhängigkeit',
  'bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Vierfeldertafel, Kontingenztafel, Wahrscheinlichkeit, Baumdiagramm, Häufigkeit, Chance, Bruchrechnung')
const quadratic = area('quadratisch', 'Quadratische Funktionen und quadratische Gleichungen',
  'Quadratische Funktionen, Quadratische Gleichungen, Scheitelpunkt, Quadratische Ergänzung, pq-Formel, Funktionsgraph, Nullstellen, Wurzeln, Äquivalenzumformung, ' + numberTags)
const powers = area('potenzen', 'Potenzgesetze und rationale Exponenten', 'Potenzen, Wurzeln, Potenzgesetze, ' + numberTags)
const powerFunctions = area('potenzfunktionen', 'Potenz- und Wurzelfunktionen, Umkehrfunktionen',
  'Potenzfunktionen, Wurzeln, Umkehrfunktion, Definitionsbereich, Wertebereich, Funktionssymmetrie, Funktionsgraph, Grenzwerte, Verhalten, ' + numberTags)
const trig = area('trigonometrie', 'Trigonometrie im rechtwinkligen Dreieck',
  'Trigonometrie, Sinus, Kosinus, Tangens, Satz des Pythagoras, Dreiecke, Winkel, Länge, Einheiten, Dezimalzahlen')
const trigFunctions = area('sinusfunktionen', 'Sinus- und Kosinusfunktionen, Bogenmaß und Periodizität',
  'Sinusfunktion, Kosinusfunktion, Periodizität, Bogenmaß, Parameter, Funktionsgraph, Definitionsbereich, Wertebereich, Nullstellen')
const exponential = area('wachstum', 'Exponentielles Wachstum und Exponentialfunktionen',
  'Exponentialfunktionen, Exponentialfunktion, exponentielles Wachstum, Wachstum, Zerfall, Funktionsgraph, Potenzen, ' + numberTags)
const logarithms = area('logarithmen', 'Logarithmen und Exponentialgleichungen', 'Logarithmus, Logarithmen, Exponentialfunktionen, Potenzen, ' + numberTags)
const randomVariables = area('zufallsgroessen', 'Zufallsgrößen und ihre Kenngrößen',
  'Erwartungswert, Standardabweichung, Varianz, Histogramm, Wahrscheinlichkeit, Häufigkeit')

const earlyNew = [drawings, naturalNumbers, quantities, figures, fractions, triangles, statistics, proportion]
const earlyOld = [naturalNumbers, fractions, quantities, figures, triangles, drawings, proportion, probability]
const middleBasic = [inverseProportion, rational, terms, percent, interest, polygons, probability, prisms,
  roots, circle, pythagoras, linearBasics]
const middleAdvanced = [binomialFormula, linear, trees]
const middleGymNew = [...middleBasic.filter(topic => topic !== linearBasics), ...middleAdvanced, solids]
const gymNinth = [systems, similarity, quadratic, conditional, solids]
const gymTenth = [powers, powerFunctions, trig, trigFunctions, randomVariables, exponential, logarithms]
const rsTenth = [powers, powerFunctions, trig, trigFunctions, conditional, exponential]
const gymTenthOptions = [
  { ...area('matrizen', 'Gleichungssysteme und Matrizen', 'Gleichungssysteme, Matrizen'), optional: true },
  { ...area('darstellende-geometrie', 'Darstellende Geometrie'), optional: true },
]
const rsEndOld = [systems, similarity, quadratic, solids, roundSolids, linear, trig, trigFunctions,
  powerFunctions, exponential, powers, trees, combinedEvents]
const basicEndOld = [percent, interest, terms, linearBasics, systems, quantities, similarity, pythagoras, circle, solids, probability]

const sekRollout = { 5: 2026, 6: 2026, 7: 2026, 8: 2027, 9: 2028, 10: 2029 }
const courseLevels = [
  { id: 'i', label: 'Kurs I · Hauptschulabschluss', lastGrade: 9 },
  { id: 'ii', label: 'Kurs II · Realschulabschluss' },
]
const igsLevels = [...courseLevels, { id: 'iii', label: 'Kurs III bzw. G-Klasse (falls angeboten)' }]
const tgsLevels = [
  { id: 'i', label: 'Anspruchsebene I · Hauptschulabschluss', lastGrade: 9 },
  { id: 'ii', label: 'Anspruchsebene II · Realschulabschluss' },
  { id: 'iii', label: 'Anspruchsebene III · gymnasialer Bildungsgang' },
]

function lowerSchool(newSource, levels, isTgs = false) {
  const gymExtension = levels.length === 3
  const upperOptions = gymExtension ? onLevel('iii', roundSolids) : []
  const upperTenth = gymExtension ? onLevel('iii', randomVariables, logarithms, ...gymTenthOptions) : []
  return program(5, 10, 'sek1', [
    edition(newSource, [
      band(1, 2, 'Klassen 5–6', 'Fachlehrplan · Lernbereiche 5/6', earlyNew),
      band(3, 4, 'Klassen 7–8', 'Fachlehrplan · Lernbereiche 7/8', [
        ...middleBasic, ...onLevel('ii', ...middleAdvanced), ...upperOptions,
      ]),
      band(5, 5, 'Klasse 9', 'Fachlehrplan · Lernbereiche 9', [
        systems, similarity, solids, probability, ...onLevel('ii', quadratic, combinedEvents),
        ...(gymExtension ? onLevel('iii', conditional) : []),
      ]),
      band(6, 6, 'Klasse 10', 'Fachlehrplan · Lernbereiche 10', [
        ...onLevel('ii', ...rsTenth), ...upperTenth,
      ]),
    ], sekRollout),
    edition('rs2011', [
      band(1, 2, 'Klassen 5–6', 'Abschnitt 2.1', earlyOld),
      band(3, 4, 'Klassen 7–8', 'Abschnitt 2.2' + (isTgs ? ' · Anspruchsebene III mit gymnasialen Vertiefungen' : ''), [
        ...middleBasic, ...onLevel('ii', ...middleAdvanced, triangles), ...upperOptions,
        ...(gymExtension ? onLevel('iii', inequalities) : []),
      ]),
      band(5, 5, 'Klasse 9', 'Abschnitte 2.3–2.4', [
        ...basicEndOld, ...onLevel('ii', ...rsEndOld.filter(topic => !basicEndOld.includes(topic))),
        ...(gymExtension ? onLevel('iii', conditional, logarithms) : []),
      ]),
      band(6, 6, 'Klasse 10', 'Abschnitt 2.4', [...onLevel('ii', ...rsEndOld), ...upperTenth]),
    ]),
  ], { levels, levelFrom: 7 })
}

const gymLower = program(5, 9, 'sek1', [
  edition('gym2026', [
    band(1, 2, 'Klassen 5–6', 'Abschnitt 2.1', earlyNew),
    band(3, 4, 'Klassen 7–8', 'Abschnitt 2.2', middleGymNew),
    band(5, 5, 'Klasse 9', 'Abschnitt 2.3', gymNinth),
  ], sekRollout),
  edition('gym2025', [band(1, 2, 'Klassen 5–6', 'Abschnitt zu den Klassen 5/6 der Entwurfsfassung', earlyNew)],
    { 5: 2025, 6: 2025 }),
  edition('gym2018', [
    band(1, 2, 'Klassen 5–6', 'Abschnitt 2.1 · Kompetenzen am Ende von Klasse 6', earlyOld),
    band(3, 4, 'Klassen 7–8', 'Abschnitt 2.2 · Kompetenzen am Ende von Klasse 8', [...middleGymNew, inequalities]),
    band(5, 5, 'Klassen 9–10 · Doppeljahrgang', 'Abschnitt 2.3 · Kompetenzen am Ende von Klasse 10',
      [...gymNinth, ...gymTenth, inequalities]),
  ]),
])
const entry10 = program(10, 10, 'sek2', [
  edition('gym2026', [band(1, 1, 'Einführungsphase · Klasse 10', 'Abschnitt 2.4', [...gymTenth, ...gymTenthOptions])], sekRollout),
  edition('gym2018', [band(1, 1, 'Einführungsphase · Doppeljahrgang 9–10', 'Abschnitt 2.3',
    [...gymNinth, ...gymTenth, inequalities])]),
], { gradeLabels: ['Einführungsphase'] })

const tgsEntry10 = program(10, 10, 'sek2', [
  edition('tgs2026', [band(1, 1, 'Einführungsphase · Klasse 10 · Anspruchsebene III',
    'Fachlehrplan · Lernbereiche 10', [...rsTenth, logarithms, ...gymTenthOptions])], sekRollout),
  edition('gym2018', [band(1, 1, 'Einführungsphase · Klasse 10 · Anspruchsebene III',
    'Abschnitt 2.3 · Gymnasiale Vertiefung', [...gymNinth, ...gymTenth, inequalities])]),
], { gradeLabels: ['Einführungsphase · Anspruchsebene III'] })

const entry11Topics = [linear, systems, quadratic, powers, powerFunctions, trig, trigFunctions,
  exponential, logarithms, conditional, randomVariables]
const entry11 = program(11, 11, 'sek2', [
  edition('gym2026', [band(1, 1, 'Einführungsphase · Klasse 11 bzw. 11S',
    'Lernbereiche der gesonderten Einführungsphase', entry11Topics)], { 11: 2026 }),
  edition('gym2018', [band(1, 1, 'Einführungsphase · Klasse 11 bzw. 11S',
    'Abschnitt zur gesonderten Einführungsphase', entry11Topics)]),
], { gradeLabels: ['Einführungsphase'] })
const bgyEntry = program(11, 11, 'bg', [
  edition('bgy2019', [band(1, 1, 'Einführungsphase · Klasse 11',
    'Lernbereiche zur Vorbereitung auf die Qualifikationsphase', entry11Topics)]),
], { gradeLabels: ['Einführungsphase'] })

const upperLevels = [
  { id: 'ga', label: 'Grundlegendes Anforderungsniveau (gA)' },
  { id: 'ea', label: 'Erhöhtes Anforderungsniveau (eA)' },
]
const analysis = area('ableitungen', 'Differentialrechnung, Änderungsraten und Produktregel',
  'Ableitungen, grafisches Ableiten, Produktregel, Differenzenquotient, Differentialquotient, Tangentengleichung, Extrempunkte, Wendepunkte, Monotonie, Stetigkeit, Grenzwerte')
const integral = area('integrale', 'Stammfunktionen, bestimmte Integrale, Flächen und Bestände',
  'Integration, Stammfunktion, Untersumme, Obersumme, Grenzwerte, Fläche')
const vectors = area('vektoren', 'Vektorrechnung und Skalarprodukt',
  'Vektoren, Algebra, Skalarprodukt, Betrag, Abstand, Potenzen, Negative Zahlen, Dezimalzahlen, Wurzeln, Vorrangsregeln, Runden')
const vectorProduct = area('vektorprodukt', 'Vektorprodukt',
  'Vektorprodukt, Vektoren, Skalarprodukt, Algebra, Fläche, Wurzeln, Negative Zahlen, Dezimalzahlen, Betrag, Potenzen, Vorrangsregeln')
const linePlanes = area('geraden-ebenen', 'Geraden und Ebenen, Lage, Schnittpunkte und Schnittwinkel',
  'Vektorgerade, Vektorebene, Vektoren, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Schnittpunkt, Schnittwinkel, Gleichungssysteme, Skalarprodukt')
const binomial = area('binomial', 'Bernoulli-Ketten und Binomialverteilung',
  'Binomialverteilung, Binomialkoeffizient, Fakultät, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Bruchrechnung')
const normal = area('normalverteilung', 'Normalverteilung', 'Normalverteilung, Erwartungswert, Standardabweichung')
const chain = area('kettenregel', 'Kettenregel und natürliche Logarithmusfunktion', 'Kettenregel, Ableitungen, Produktregel, Logarithmus')
const advancedUpper = [
  chain,
  area('funktionsscharen', 'Funktionenscharen und lineare Näherung', 'Funktionsschar, Ableitungen, Ortskurve, Tangentengleichung'),
  area('integrale-vertieft', 'Integration mit linearer innerer Funktion und Rotationsvolumen', 'Integration, Stammfunktion, Rotationskörper, Substitution, Volumen'),
  area('raumgeometrie-vertieft', 'Ebenenschnitte, Abstände und Scharen', 'Vektorgerade, Vektorebene, Abstandsberechnung, Schnittpunkt, Schnittwinkel, Lagebeziehung, Gleichungssysteme'),
  normal,
  area('intervalle', 'Prognose- und Konfidenzintervalle', 'Prognoseintervall, Konfidenzintervall, Stichprobe, Binomialverteilung, Standardabweichung'),
]
const commonUpper = [
  analysis,
  area('extremwert', 'Extremalprobleme und Rekonstruktion', 'Extremwertaufgabe, Ableitungen, Rekonstruktion, Gleichungssysteme, Funktionsgraph'),
  integral, vectors, linePlanes, randomVariables, binomial,
]
const legacyUpper = [...commonUpper, conditional, ...onLevel('ea', vectorProduct, ...advancedUpper,
  area('tests', 'Hypothesentests und Fehlerwahrscheinlichkeiten', 'Hypothesentest, Signifikanztest'))]
const revisedUpper = [...commonUpper, vectorProduct, ...onLevel('ea', ...advancedUpper)]

function qualification(firstGrade, beruflich = false) {
  const label = 'Qualifikationsphase · Klassen ' + firstGrade + '–' + (firstGrade + 1)
  const section = 'Qualifikationsphase · Analysis, Analytische Geometrie und Stochastik'
  const editions = [
    edition(beruflich ? 'bgy2025' : 'gym2025', [band(1, 2, label, section, revisedUpper)],
      { [firstGrade]: 2025, [firstGrade + 1]: 2025 }),
    edition(beruflich ? 'bgy2019' : 'gym2018', [band(1, 2, label, section, legacyUpper)]),
  ]
  // The vocational portal explicitly lists the 2025 edition for both qualification years.
  if (!beruflich) {
    editions.unshift(edition('gym2026', [band(1, 2, label, section, revisedUpper)],
      { [firstGrade]: 2026, [firstGrade + 1]: 2026 }))
  }
  return program(firstGrade, firstGrade + 1, beruflich ? 'bg' : 'sek2', editions, {
    levels: upperLevels,
    levelFrom: firstGrade,
    gradeLabels: ['Qualifikationsphase, 1. Jahr', 'Qualifikationsphase, 2. Jahr'],
    taskIdsByArea: { kettenregel: tasks(derivatives, 21, 22, 25, 26, 37, 39, 40, 41, 42, 43) },
    excludedTaskIds: tasks(derivatives, 10, 11, 12, 13, 14, 23, 24, 27, 28, 35, 36, 38,
      44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54),
  })
}

const programs = {
  grundschule: primary,
  regelschule: lowerSchool('rs2026', courseLevels),
  gemeinschaft: lowerSchool('tgs2026', tgsLevels, true),
  igs: lowerSchool('rs2026', igsLevels),
  gymnasium: gymLower,
  gym10: entry10,
  tgs10: tgsEntry10,
  gym11: entry11,
  gym11s: { ...entry11, gradeLabels: ['Einführungsphase 11S'] },
  gymq11: qualification(11),
  gymq12: qualification(12),
  bgy11: bgyEntry,
  bgyq12: qualification(12, true),
}

const gymPath = ['gymnasium', 'gym10', 'gymq11']
const entryPath = ['gym11s']

function buildThueringenCurriculum() {
  return {
    jurisdiction: 'DE-TH',
    label: 'Thüringen',
    source: 'scripts/thueringen-curriculum.cjs',
    firstSchoolYear: 2024,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      regelschule: { label: 'Regelschule', programs: ['regelschule'] },
      gemeinschaftsschule: {
        label: 'Thüringer Gemeinschaftsschule',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'sek1', label: 'Klassen 1–10', programs: ['grundschule', 'gemeinschaft'] },
          { id: 'oberstufe', label: 'Eigene gymnasiale Oberstufe (falls eingerichtet)',
            programs: ['tgs10', 'gymq11'] },
          { id: '11s', label: 'Einstieg über 11S (falls angeboten)', programs: entryPath },
        ],
      },
      igs: { label: 'Integrative Gesamtschule (IGS)', programs: ['igs', 'gym11', 'gymq12'] },
      kgs: {
        label: 'Kooperative Gesamtschule (KGS)',
        branchLabel: 'Schulzweig',
        branches: [
          { id: 'regelschule', label: 'Regelschulzweig', programs: ['regelschule'] },
          { id: 'gymnasium', label: 'Gymnasialzweig', programs: gymPath },
          { id: '11s', label: 'Gymnasialzweig · Einstieg über 11S (falls angeboten)', programs: entryPath },
        ],
      },
      gymnasium: {
        label: 'Gymnasium',
        branchLabel: 'Bildungsgang',
        branches: [
          { id: 'regulaer', label: 'Regulärer gymnasialer Bildungsgang', programs: gymPath },
          { id: '11s', label: 'Einstieg über 11S (falls angeboten)', programs: entryPath },
        ],
      },
      bgy: { label: 'Berufliches Gymnasium', programs: ['bgy11', 'bgyq12'] },
    },
    programs,
  }
}

module.exports = { buildThueringenCurriculum }

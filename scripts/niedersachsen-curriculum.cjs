function source(title, upload) {
  return {
    title: 'Niedersachsen · ' + title,
    url: 'https://cuvo.nibis.de/index.php?p=download&upload=' + upload,
  }
}

const sources = {
  grundschule: source('Mathematik Grundschule (2025)', 737),
  hauptschule: source('Mathematik Hauptschule (2021)', 344),
  realschule: source('Mathematik Realschule (2020)', 255),
  oberschule: source('Mathematik Oberschule 5–6 (2021)', 345),
  igs: source('Mathematik Integrierte Gesamtschule (2020)', 235),
  gymnasium: source('Mathematik Gymnasium 5–10 (2015)', 63),
  oberstufe: source('Mathematik gymnasiale Oberstufe (2018)', 208),
}

const lowerLevels = [
  { id: 'g', label: 'Grundlegende Anforderungen (G)' },
  { id: 'e', label: 'Erhöhte Anforderungen (E)' },
]
const upperLevels = [
  { id: 'ga', label: 'Grundlegendes Anforderungsniveau (gA)' },
  { id: 'ea', label: 'Erhöhtes Anforderungsniveau (eA)' },
]

function area(id, label, tags, level) {
  return { id, label, tags: tags.split(', '), ...(level && { level }) }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages: 'S. ' + pages, areas }
}

function program(firstGrade, lastGrade, kind, source, bands, options) {
  return { firstGrade, lastGrade, kind, editions: [{ since: 0, source, bands }], ...options }
}

function arithmetic(numbers) {
  return numbers.map(number =>
    '01_Algebraische_Grundlagen/01_Grundrechenarten/Aufgabe_' + String(number).padStart(4, '0') + '.md'
  )
}

const primary = [
  area('zahlen', 'Zahldarstellung und Zahlbeziehungen', 'Zahlenstrahl, Zahlenverständnis, Runden'),
  area('rechnen', 'Grundrechenarten und Rechenstrategien', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Zahlenstrahl, Zahlenverständnis, Terme, Sachaufgabe, Überschlagen'),
  area('muster', 'Muster, Strukturen und Zusammenhänge', 'Zahlenverständnis, Addition, Grundrechenarten, Tabelle, Zuordnung'),
  area('groessen', 'Größen und Messen', 'Messen, Einheiten, Zeit, Masse, Länge'),
  area('figuren', 'Raum und Form', 'Rechteck, Dreiecke, Vierecke, Kreis, Lagebeziehung, Quader, Körpernetze, Achsenspiegelung'),
  area('daten', 'Daten, Zufall und Kombinatorik', 'Tabelle, Häufigkeit, Chance, Kombinatorik'),
]

// The curriculum specifies outcomes for the ends of grades 2 and 4. File-level
// checks account for the actual operands, results and prerequisites in each grade.
const primaryBands = [
  {
    ...band(1, 2, 'Jahrgänge 1–2 · Kompetenzen bis Ende Jahrgang 2', '21–32', primary),
    taskIdsByYear: {
      1: arithmetic([45, 46, 47, 48, 49, 50]),
      2: arithmetic([15, 17, 18, 40]),
    },
  },
  {
    ...band(3, 4, 'Jahrgänge 3–4 · Kompetenzen bis Ende Jahrgang 4', '21–32', [
      ...primary,
      area('flaechen', 'Flächeninhalte und Umfang vergleichen', 'Länge, Fläche, Umfang, Rechteck'),
    ]),
    taskIdsByYear: {
      3: arithmetic([16, 19, 20, 21, 36, 37, 38, 39, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164]),
      4: arithmetic([22, 63, 64, 65, 66, 67, 68, 69, 70, 71, 93, 94, 95, 96, 97, 98, 99, 100])
        .concat([3, 4, 5, 6, 7, 8].map(number => '02_Geometrie/01_Grundlagen/Aufgabe_000' + number + '.md')),
    },
  },
]

const natural = area('natuerliche-zahlen', 'Mit natürlichen Zahlen rechnen', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Differenz, Distributivgesetz, Vorrangsregeln, Runden, Überschlagen, Zahlenverständnis, Zahlenstrahl, Terme, Potenzen, Teilbarkeiten, ggT, kgV, Quersumme, Sachaufgabe')
const decimals = area('dezimalzahlen', 'Dezimalzahlen in Rechnungen und Größen', 'Dezimalzahlen, Runden, Addition, Subtraktion, Multiplikation, Division, Zahlenstrahl, Einheiten, Länge, Masse, Zeit, Sachaufgabe')
const fractions = area('brueche', 'Brüche und Anteile', 'Bruchrechnung, Gemischte Darstellungsformen, Prozent, Zahlenstrahl, Zahlenverständnis')
const fractionSums = area('brueche-addieren', 'Brüche addieren und subtrahieren', 'Bruchrechnung, Gemischte Darstellungsformen, Addition, Subtraktion')
const fractionProducts = area('brueche-multiplizieren', 'Brüche multiplizieren und dividieren', 'Bruchrechnung, Kehrwert, Multiplikation, Division')
const shapes = area('figuren', 'Ebene Figuren, Körper und Lagebeziehungen', 'Dreiecke, Rechteck, Vierecke, Quader, Würfel, Körpernetze, Punkt, Strecke, Lagebeziehung')
const measures = area('daten-groessen', 'Daten und Größen', 'Tabelle, Häufigkeit, Säulendiagramm, Balkendiagramm, Messen, Einheiten, Zeit, Masse, Länge')
const coordinate = area('koordinaten', 'Koordinatensystem und Graphen', 'Punkt, Strecke, Koordinatensystem, Stelle, Funktionsgraph, Tabelle, Zuordnung')
const angles = area('winkel', 'Winkel und geometrische Konstruktionen', 'Winkel, Winkelbeziehungen, Konstruktion, Punkt, Strecke')
const circle = area('kreis', 'Kreis', 'Kreis, Punkt, Konstruktion, Länge')
const symmetry = area('symmetrie', 'Symmetrien an Figuren', 'Achsenspiegelung, Punktspiegelung, Drehung')
const rectangle = area('flaechen-quader', 'Umfang, Flächen- und Rauminhalt einfacher Figuren und Körper', 'Rechteck, Vierecke, Quader, Würfel, Länge, Fläche, Umfang, Volumen, Einheiten')
const stats = area('statistik', 'Statistische Erhebungen und Kennwerte', 'Tabelle, Häufigkeit, Säulendiagramm, Balkendiagramm, Kreisdiagramm, arithmetisches Mittel, Durchschnitt, Median, Spannweite')
const laplace = area('laplace', 'Einfache Zufallsexperimente und Laplace-Wahrscheinlichkeiten', 'Chance, Wahrscheinlichkeit, Häufigkeit, Tabelle')
const negatives = area('negative-zahlen', 'Ganze und rationale Zahlen', 'Negative Zahlen, Ganze Zahlen, Betrag, Zahlenstrahl, Addition, Subtraktion, Multiplikation, Division, Bruchrechnung, Dezimalzahlen, Vorrangsregeln, Distributivgesetz')
const algebra = area('terme', 'Terme umformen und lineare Gleichungen lösen', 'Terme, Algebra, Äquivalenzumformung, Distributivgesetz, Vorrangsregeln, Sachaufgabe')
const binomials = area('binomische-formeln', 'Binomische Formeln', 'Binomische Formeln, Terme')
const proportions = area('zuordnungen', 'Proportionale und antiproportionale Zuordnungen', 'Zuordnung, beliebige Zuordnung, Antiproportional, Proportional, Koordinatensystem, Funktionsgraph, Tabelle, Sachaufgabe')
const percent = area('prozent', 'Prozentrechnung', 'Prozent, Prozentrechnung, Proportional, Sachaufgabe')
const interest = area('zinsen', 'Zinsrechnung', 'Zinsrechnung')
const triangles = area('dreiecke', 'Winkelbeziehungen und Dreieckskonstruktionen', 'Dreiecke, Winkel, Winkelbeziehungen, Konstruktion, Kongruenz, SSS, Eindeutigkeit, Mittelsenkrechte, Winkelhalbierende')
const thales = area('thales', 'Satz des Thales', 'Satz des Thales')
const prism = area('prismen', 'Flächen und Prismen', 'Vierecke, Dreiecke, Rechteck, Fläche, Umfang, Länge, Einheiten, Prisma, Volumen')
const tree = area('baumdiagramm', 'Mehrstufige Zufallsexperimente und Baumdiagramme', 'Wahrscheinlichkeit, Chance, Häufigkeit, Baumdiagramm, Tabelle')
const contingency = area('vierfeldertafel', 'Vierfeldertafeln und bedingte Wahrscheinlichkeit', 'Wahrscheinlichkeit, Baumdiagramm, Tabelle, Häufigkeit, bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Vierfeldertafel, Kontingenztafel')
const linear = area('lineare-funktionen', 'Lineare Zusammenhänge und Funktionen', 'Lineare Funktionen, Funktionsgraph, Koordinatensystem, Äquivalenzumformung, Parameter, Steigung, Steigungsdreieck, Ordinatenabschnitt, Schnittpunkt, Punkt, Tabelle, Stelle, Verhalten, Sachaufgabe')
const linearSystems = area('lgs', 'Lineare Gleichungssysteme', 'Gleichungssysteme, Einsetzungsverfahren, Gleichsetzungsverfahren, Lineare Funktionen, Schnittpunkt, Äquivalenzumformung, Punkt, Sachaufgabe')
const additionMethod = area('additionsverfahren', 'Additionsverfahren für lineare Gleichungssysteme', 'Additionsverfahren')
const quadraticBasic = area('quadratisch', 'Quadratische Funktionen und einfache quadratische Gleichungen', 'Quadratische Funktionen, Funktionsgraph, Nullstellen, Koordinatensystem, Parameter, Punkt, Wurzeln, Potenzen, Äquivalenzumformung, Definitionsbereich, Wertebereich, Stelle, Verhalten')
const quadraticForms = area('quadratische-formen', 'Scheitelpunktform und allgemeine Form', 'Scheitelpunktsform, Parameterform quadratischer Funktionen, Quadratische Ergänzung, Binomische Formeln')
const powers = area('potenzen', 'Potenzen, Wurzeln und reelle Zahlen', 'Potenzen, Wurzeln, Zahlenstrahl, Zahlenverständnis')
const exponential = area('exponential', 'Exponentielle Zusammenhänge und Wachstum', 'Exponentialfunktion, Potenzen, Logarithmus, Logarithmen, Zinsrechnung, Funktionsgraph, Parameter, Sachaufgabe')
const periodic = area('periodisch', 'Periodische Vorgänge und Sinusfunktionen', 'Periodizität, Trigonometrische Funktionen, Sinus, Kosinus, Funktionsgraph, Parameter, Stelle, Verhalten')
const pythagoras = area('pythagoras', 'Satz des Pythagoras', 'Satz des Pythagoras, Dreiecke, Länge, Wurzeln')
const similar = area('aehnlichkeit', 'Ähnlichkeit und zentrische Streckung', 'Ähnlichkeit, Strahlensatz, Zentrische Streckung, Konstruktion, Dreiecke, Länge')
const trig = area('trigonometrie', 'Trigonometrie am rechtwinkligen Dreieck', 'Trigonometrie, Winkel, Dreiecke, Länge, Sinus, Kosinus, Tangens')
const trigAdvanced = area('sinus-kosinussatz', 'Sinus- und Kosinussatz', 'Sinussatz, Kosinussatz')
const cylinder = area('kreis-zylinder', 'Kreis- und Zylinderberechnungen', 'Kreis, Zylinder, Länge, Umfang, Fläche, Volumen, Einheiten')
const solids = area('koerperberechnung', 'Kegel, Pyramiden, Kugeln und zusammengesetzte Körper', 'Kegel, Pyramide, Kugel, Körpernetze, Fläche, Volumen, Einheiten, Länge, Masse')
const limits = area('grenzprozesse', 'Näherungsverfahren und Grenzprozesse', 'Grenzwerte, Folgen, Wurzeln, Zahlenverständnis')

function minimum(entry, level) {
  return { ...entry, level }
}

// Hauptschule 2021 pp. 39–56, Realschule 2020 pp. 39–56 and
// jahrgangsbezogene Oberschule 2021 pp. 32–37 share these early modules.
const early = [natural, decimals, fractions, fractionSums, shapes, coordinate, angles, symmetry, rectangle, stats, laplace]
const middle = [negatives, fractionProducts, algebra, proportions, percent, interest, triangles, similar, prism, stats, tree]
const late = [linear, linearSystems, quadraticBasic, exponential, periodic, pythagoras, thales, similar, trig, cylinder, solids, tree]
const extensions = [quadraticForms, additionMethod, trigAdvanced, contingency]
const hsLate = [...late, ...extensions.map(entry => minimum(entry, 'e'))]
const gymEarly = [...early, fractionProducts]

const hsBands = [
  band(1, 2, 'Jahrgänge 5–6', '27–44', early),
  band(3, 4, 'Jahrgänge 7–8', '27–36, 45–50', middle),
  band(5, 6, 'Jahrgänge 9–10 · Hauptschulabschluss und Sekundarabschluss I', '27–36, 51–56', hsLate),
]
const rsBands = [
  band(1, 2, 'Jahrgänge 5–6', '27–44', early),
  band(3, 4, 'Jahrgänge 7–8', '27–36, 45–51', [...middle, linear, thales, binomials]),
  band(5, 6, 'Jahrgänge 9–10 · Realschulabschluss und möglicher Oberstufenübergang', '27–36, 52–56', [...late, ...extensions]),
]
const gymBands = [
  band(1, 2, 'Jahrgänge 5–6', '23–35, 37–43', gymEarly),
  band(3, 4, 'Jahrgänge 7–8', '23–35, 44–51', [
    negatives, algebra, proportions, percent, interest, prism, laplace, tree, triangles, thales, binomials, linear, linearSystems,
  ]),
  band(5, 6, 'Jahrgänge 9–10 · Übergang in die Oberstufe', '23–35, 52–58', [
    contingency, similar, pythagoras, trig, trigAdvanced, quadraticBasic, quadraticForms, cylinder, solids, exponential, periodic, limits,
  ]),
]

const igsBands = [
  band(1, 1, 'Jahrgang 5', '36–41', [measures, coordinate, natural, shapes, fractions, symmetry]),
  band(2, 2, 'Jahrgang 6', '42–47', [decimals, angles, laplace, fractionSums, circle, symmetry, rectangle]),
  band(3, 3, 'Jahrgang 7', '48–54', [fractionProducts, triangles, negatives, proportions, algebra, percent, stats]),
  band(4, 4, 'Jahrgang 8', '55–60', [algebra, laplace, minimum(tree, 'e'), interest, linear, prism]),
  band(5, 5, 'Jahrgang 9', '61–69', [similar, pythagoras, linearSystems, cylinder, minimum(powers, 'e'), minimum(additionMethod, 'e')]),
  band(5, 6, 'Jahrgänge 9–10 · Quadratische Funktionen', '70–71', [quadraticBasic, minimum(quadraticForms, 'e')]),
  band(6, 6, 'Jahrgang 10 · Sekundarabschlüsse und möglicher Oberstufenübergang', '72–79', [
    solids, tree, trig, minimum(contingency, 'e'), minimum(exponential, 'e'), minimum(periodic, 'e'),
  ]),
]

const functions = area('funktionenlehre', 'Potenz-, Wurzel- und ganzrationale Funktionen', 'Polynomfunktion, Potenzen, Wurzeln, Funktionsgraph, Parameter, Nullstellen, Definitionsbereich, Wertebereich, Funktionssymmetrie, Stelle, Verhalten, Gleichungssysteme')
const derivatives = area('ableitungen', 'Ableitungen und Funktionsuntersuchung', 'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient, Tangentengleichung, Potenzen, Funktionsgraph, Nullstellen, Stelle, Verhalten, Extrempunkte, Wendepunkte, Monotonie, Krümmung, Parameter, Sachaufgabe')
const fit = area('kurvenanpassung', 'Kurvenanpassung mit ganzrationalen Funktionen', 'Polynomfunktion, Rekonstruktion, Ableitungen, Funktionsgraph, Parameter, Nullstellen, Stelle, Verhalten, Extrempunkte, Wendepunkte, Gleichungssysteme, Einsetzungsverfahren, Additionsverfahren, Sachaufgabe')
const functionFamilies = area('funktionenscharen', 'Funktionsscharen und Ortskurven', 'Funktionsschar, Ortskurve', 'ea')
const integral = area('integralrechnung', 'Integralrechnung und Bestände', 'Integration, Stammfunktion, Untersumme, Obersumme, Integralmittelwert')
const volumes = area('rotationskoerper', 'Vertiefung der Integralrechnung und Rotationskörper', 'Rotationskörper, Mantelfläche, Bogenlänge', 'ea')
const eFunction = area('e-funktion', 'e-Funktion, Ableitungsregeln und Wachstumsmodelle', 'Exponentialfunktion, Ableitungen, Produktregel, Kettenregel, Funktionsgraph, grafisches Ableiten, Nullstellen, Parameter, Stelle, Verhalten, Logarithmus, Logarithmen, Grenzwerte, Sachaufgabe')
const growth = area('wachstumsmodelle', 'Begrenztes und logistisches Wachstum', 'Begrenztes Wachstum, Logistisches Wachstum, Quotientenregel', 'ea')
const vectors = area('vektoren', 'Vektoren, Abstände von Punkten und Skalarprodukt', 'Vektoren, Algebra, Skalarprodukt, Abstand, Betrag, Koordinatensystem, Punkt, Strecke, Winkel, Negative Zahlen, Wurzeln, Dezimalzahlen, Potenzen, Runden, Vorrangsregeln')
const lines = area('geraden-ebenen', 'Vektorgeraden und Ebenen in Parameterform', 'Vektorgerade, Vektorebene, Parameterform, Lagebeziehung, Schnittpunkt, Gleichungssysteme')
const geometryAdvanced = area('geometrie-erhoeht', 'Normalenform, Abstände und Schnittwinkel', 'Normalenform, Koordinatenform, Schnittwinkel, Abstandsberechnung', 'ea')
const crossProduct = area('vektorprodukt', 'Vektorprodukt und Projektionen',
  'Vektorprodukt, Projektionsmatrix, Vektoren, Algebra, Skalarprodukt, Betrag, Potenzen, Vorrangsregeln', 'ea')
const matrices = area('matrizen', 'Mehrstufige Prozesse und Matrizenrechnung', 'Matrizen, Übergangsmatrix, Fixvektor')
const binomial = area('binomial', 'Binomialverteilung und Kenngrößen', 'Binomialverteilung, Binomialkoeffizient, Fakultät, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Baumdiagramm, Runden')
const normal = area('normalverteilung', 'Normalverteilung', 'Normalverteilung', 'ea')
const prediction = area('prognoseintervalle', 'Prognoseintervalle und Prüfung vermuteter Anteile', 'Prognoseintervall')
const inference = area('konfidenzintervalle', 'Konfidenzintervalle für Anteile', 'Konfidenzintervall, Vertrauensintervall', 'ea')

const introduction = [
  band(1, 1, 'Einführungsphase · Jahrgang 11', '21–23, 38–42', [
    { ...stats, tags: [...stats.tags, 'Standardabweichung', 'Boxplot'] }, functions, exponential, periodic, derivatives,
  ]),
]
const qualification = [
  fit, functionFamilies, integral, volumes, eFunction, growth, vectors, contingency, binomial, normal, prediction, inference,
]
const qualificationOptions = { levels: upperLevels, levelFrom: 12, gradeLabels: ['Qualifikationsphase Q1', 'Qualifikationsphase Q2'] }

function upper(kind, pages, topics) {
  return program(12, 13, kind, 'oberstufe', [
    band(1, 2, 'Qualifikationsphase · Jahrgänge 12–13', pages, topics),
  ], qualificationOptions)
}

function branch(id, label, programs, lowerLevel) {
  return { id, label, programs, ...(lowerLevel && { lowerLevel }) }
}

function buildNiedersachsenCurriculum() {
  return {
    jurisdiction: 'DE-NI',
    source: 'scripts/niedersachsen-curriculum.cjs',
    firstSchoolYear: 2025,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['primar'] },
      hauptschule: { label: 'Hauptschule', programs: ['hs'] },
      realschule: { label: 'Realschule', programs: ['rs'] },
      oberschule: {
        label: 'Oberschule',
        branchLabel: 'Schulzweig oder Kursform',
        branches: [
          branch('gemeinsam', 'Jahrgangsbezogener gemeinsamer Unterricht (5–6)', ['obs56']),
          branch('g', 'Jahrgangsbezogen · G-Niveau', ['obs6', 'obs710-g'], 'g'),
          branch('e', 'Jahrgangsbezogen · E-Niveau', ['obs6', 'obs710-e'], 'e'),
          branch('z', 'Gymnasiales Angebot · Z-Niveau', ['obs-z']),
          branch('hauptschule', 'Hauptschulzweig', ['hs']),
          branch('realschule', 'Realschulzweig', ['rs']),
          branch('gymnasium', 'Gymnasialzweig', ['gym']),
        ],
      },
      gymnasium: { label: 'Gymnasium', programs: ['gym', 'einfuehrung', 'qualifikation'] },
      igs: { label: 'Integrierte Gesamtschule (IGS)', programs: ['igs', 'einfuehrung', 'qualifikation'] },
      kgs: {
        label: 'Kooperative Gesamtschule (KGS)',
        branchLabel: 'Schulzweig oder Kursform',
        branches: [
          branch('hauptschule', 'Hauptschulzweig', ['hs']),
          branch('realschule', 'Realschulzweig', ['rs']),
          branch('gymnasium', 'Gymnasialzweig', ['gym']),
          branch('gemeinsam', 'Schulzweigübergreifend · IGS-Kerncurriculum', ['igs']),
          branch('gymnasialer-kurs', 'Schulzweigübergreifend · gymnasialer Fachleistungskurs (5–8)', ['kgs-gym']),
          branch('oberstufe', 'Gymnasiale Oberstufe (sofern vorhanden)', ['einfuehrung', 'qualifikation']),
        ],
      },
      bgy: {
        label: 'Berufliches Gymnasium',
        branchLabel: 'Mathematik-Schwerpunkt',
        branches: [
          branch('technik', 'Technik', ['einfuehrung', 'bg-technik']),
          branch('wirtschaft', 'Wirtschaft', ['einfuehrung', 'bg-wirtschaft']),
          branch('gesundheit-soziales', 'Gesundheit und Soziales · wie Wirtschaft', ['einfuehrung', 'bg-wirtschaft']),
        ],
      },
    },
    programs: {
      primar: program(1, 4, 'primar', 'grundschule', primaryBands),
      hs: program(5, 10, 'sek1', 'hauptschule', hsBands, { levels: lowerLevels, levelFrom: 9 }),
      rs: program(5, 10, 'sek1', 'realschule', rsBands),
      obs56: program(5, 6, 'sek1', 'oberschule', [band(1, 2, 'Jahrgänge 5–6', '25–37', early)]),
      obs6: program(6, 6, 'sek1', 'oberschule', [band(1, 1, 'Jahrgang 6 · Fachleistungsdifferenzierung nach Schulbeschluss', '25–37', early)]),
      'obs710-g': program(7, 10, 'sek1', 'hauptschule', [
        band(1, 2, hsBands[1].label, '27–36, 45–50', middle),
        band(3, 4, hsBands[2].label, '27–36, 51–56', hsLate),
      ], { levels: lowerLevels }),
      'obs710-e': program(7, 10, 'sek1', 'realschule', [
        band(1, 2, rsBands[1].label, '27–36, 45–51', rsBands[1].areas),
        band(3, 4, rsBands[2].label, '27–36, 52–56', rsBands[2].areas),
      ]),
      'obs-z': program(6, 10, 'sek1', 'gymnasium', [
        band(1, 1, 'Jahrgang 6 · Z-Niveau nach Schulbeschluss', '23–35, 37–43', gymEarly),
        band(2, 3, gymBands[1].label, '23–35, 44–51', gymBands[1].areas),
        band(4, 5, gymBands[2].label, '23–35, 52–58', gymBands[2].areas),
      ]),
      gym: program(5, 10, 'sek1', 'gymnasium', gymBands),
      igs: program(5, 10, 'sek1', 'igs', igsBands, { levels: lowerLevels, levelFrom: 7 }),
      'kgs-gym': program(5, 8, 'sek1', 'gymnasium', gymBands.slice(0, 2)),
      einfuehrung: program(11, 11, 'vorstufe', 'oberstufe', introduction, { gradeLabels: ['Einführungsphase'] }),
      qualifikation: upper('sek2', '24–29, 43–54', [...qualification, lines, geometryAdvanced]),
      'bg-technik': upper('bg', '30–35, 55–71', [...qualification, lines, geometryAdvanced, crossProduct]),
      'bg-wirtschaft': upper('bg', '30–35, 55–71', [...qualification, matrices]),
    },
  }
}

module.exports = { buildNiedersachsenCurriculum }

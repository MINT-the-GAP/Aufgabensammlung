const sourceFile = 'scripts/schleswig-holstein-curriculum.cjs'
const iqsh = 'https://fachportal.lernnetz.de/sh/faecher/mathematik/fachanforderungen.html'
const bgPortal = 'https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal/BeruflichesGymnasium/BeruflichesGymnasium_fi'

const sources = {
  erlass: {
    title: 'Einführungserlass vom 25. Juni 2024',
    url: 'https://www.schleswig-holstein.de/DE/fachinhalte/S/schulrecht/Downloads/Erlasse/Downloads/Fachanforderungen_2024.pdf?__blob=publicationFile&v=2',
  },
  primar2024: { title: 'Fachanforderungen Mathematik Primarstufe (2024)', url: iqsh },
  primar2018: { title: 'Fachanforderungen Mathematik Primarstufe (2018)', url: iqsh },
  sek2024: { title: 'Fachanforderungen Mathematik Sekundarstufe I/II (2024)', url: iqsh },
  sek2014: { title: 'Fachanforderungen Mathematik Sekundarstufe I/II (2014)', url: iqsh },
  bg2014: { title: 'Lehrplan Mathematik Berufliches Gymnasium (2014)', url: bgPortal },
  bg2021: { title: 'Fachanforderungen Mathematik Berufliches Gymnasium ab Abitur 2021', url: bgPortal },
  bg2026: { title: 'Fachanforderungen Mathematik Berufliches Gymnasium ab Abitur 2026 (03/2025)', url: bgPortal },
}

function area(id, label, tags, level) {
  return { id, label, tags: tags.split(', ').filter(Boolean), ...(level && { level }) }
}

// Offizielle Zeiträume verwenden relative Jahrgänge innerhalb des jeweiligen Bildungsgangs.
function band(start, end, label, areas, taskIds) {
  return { start, end, label, areas, ...(taskIds && { taskIds }) }
}

function edition(since, source, pages, bands) {
  return { since, source, pages, bands }
}

function arithmeticTasks(numbers) {
  return numbers.map(number =>
    '01_Algebraische_Grundlagen/01_Grundrechenarten/Aufgabe_' + String(number).padStart(4, '0') + '.md'
  )
}

const primary = [
  band(1, 2, 'Eingangsphase (1–2)', [
    area('grundrechenarten', 'Zählen, Zahlen und erste Rechenoperationen', 'Zahlenverständnis, Zahlenstrahl, Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Terme'),
    area('formen', 'Formen und Lage', 'Rechteck, Dreiecke, Vierecke, Lagebeziehung'),
    area('messen', 'Erste Erfahrungen mit Größen', 'Messen, Länge, Zeit, Einheiten'),
    area('daten', 'Einfache Datenerhebungen', 'Tabelle, Häufigkeit'),
  ], arithmeticTasks([15, 45, 46, 47, 48, 49, 50])),
  band(3, 4, 'Jahrgänge 3–4', [
    area('rechnen', 'Stellenwerte und Rechnen mit natürlichen Zahlen', 'Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Zahlenverständnis, Zahlenstrahl, Runden, Überschlagen, Sachaufgabe, Vorrangsregeln'),
    area('muster', 'Muster und Strukturen', 'Addition, Grundrechenarten'),
    area('formen', 'Figuren und Körper', 'Rechteck, Dreiecke, Vierecke, Quader, Lagebeziehung, Konstruktion, Strecke'),
    area('messen', 'Größen, Umfang und Flächeninhalt', 'Messen, Einheiten, Länge, Masse, Zeit, Fläche, Umfang'),
    area('daten', 'Daten und einfache Zufallsversuche', 'Tabelle, Häufigkeit, Chance'),
  ], arithmeticTasks([
    16, 17, 18, 19, 20, 21, 22, 36, 37, 38, 39, 40,
    57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74,
    78, 79, 80, 81, 93, 94, 95, 96, 97, 98, 99, 100,
    151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164,
  ])),
]

const lowerIntro = [
  area('zahlen', 'Natürliche Zahlen und Rechenoperationen', 'Zahlenverständnis, Zahlenstrahl, Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Differenz, Distributivgesetz, Vorrangsregeln, Runden, Überschlagen, Quersumme, Teilbarkeiten, ggT, kgV, Terme, Sachaufgabe'),
  area('brueche', 'Positive Bruchzahlen und Dezimalzahlen', 'Bruchrechnung, Dezimalzahlen, Gemischte Darstellungsformen, Kehrwert'),
  area('groessen', 'Grundgrößen, Rechtecke und Quader', 'Einheiten, Messen, Länge, Masse, Zeit, Fläche, Umfang, Volumen, Rechteck, Quader'),
  area('figuren', 'Grundformen, Symmetrie und Konstruktionen', 'Punkt, Strecke, Winkel, Lagebeziehung, Konstruktion, Dreiecke, Vierecke, Rechteck, Kreis, Quader'),
  area('erste-zuordnungen', 'Zuordnungen in Tabellen und Diagrammen', 'Zuordnung, beliebige Zuordnung, Tabelle, Koordinatensystem'),
  area('einfacher-zufall', 'Daten und einstufige Zufallsversuche', 'Tabelle, Häufigkeit, Chance, Wahrscheinlichkeit'),
]
const signedNumbers = area('ganze-zahlen', 'Ganze und rationale Zahlen', 'Ganze Zahlen, Negative Zahlen, Betrag, Zahlenstrahl, Bruchrechnung, Dezimalzahlen')
const quadratic = area('quadratik', 'Quadratische Funktionen und Gleichungen', 'Quadratische Funktionen, Scheitelpunktsform, Parameterform quadratischer Funktionen, Quadratische Ergänzung, Binomische Formeln, Nullstellen, Schnittpunkt, Funktionsgraph, Parameter', 'msa')
const numberPowers = area('potenzen', 'Reelle Zahlen und Potenzen', 'Potenzen, Wurzeln', 'msa')
const intermediate = [
  signedNumbers,
  area('prozent', 'Prozente und Zinsen', 'Prozent, Sachaufgabe, Proportional, Bruchrechnung'),
  area('terme', 'Terme, lineare Gleichungen und einfache Ungleichungen', 'Terme, Äquivalenzumformung, Ungleichungen, Algebra, Vorrangsregeln, Distributivgesetz'),
  area('zuordnungen', 'Proportionale und antiproportionale Zuordnungen', 'Zuordnung, beliebige Zuordnung, Antiproportional, Proportional, Tabelle, Funktionsgraph, Koordinatensystem'),
  area('lineare-funktionen', 'Lineare Funktionen', 'Lineare Funktionen, Funktionsgraph'),
  area('lineare-funktionen-msa', 'Lineare Funktionen vertiefen', 'Lineare Funktionen, Funktionsgraph, Nullstellen, Schnittpunkt, Definitionsbereich, Wertebereich, Stelle, Parameter', 'msa'),
  area('gleichungssysteme', 'Lineare Gleichungssysteme', 'Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Äquivalenzumformung', 'msa'),
  area('messung', 'Flächen, Kreis und Körper', 'Fläche, Umfang, Kreis, Einheiten, Volumen, Länge, Quader, Rechteck, Vierecke, Dreiecke, Sachaufgabe'),
  area('geometrie', 'Dreiecke, Kongruenz und Satz des Pythagoras', 'Dreiecke, Vierecke, Konstruktion, Kongruenz, SSS, Eindeutigkeit, Winkel, Winkelbeziehungen, Satz des Pythagoras, Wurzeln'),
  area('zufall', 'Mehrstufige Zufallsversuche', 'Wahrscheinlichkeit, Häufigkeit, Baumdiagramm, Chance, Tabelle'),
  area('statistik', 'Beschreibende Statistik', 'arithmetisches Mittel, Durchschnitt, Median, Spannweite, Häufigkeit, Tabelle'),
]
const trigonometry = area('trigonometrie', 'Trigonometrie', 'Trigonometrie, Winkel, Dreiecke, Länge, Satz des Pythagoras, Wurzeln', 'msa')
const logarithms = area('exponential', 'Exponentialfunktionen und Logarithmen', 'Exponentialfunktion, Logarithmen, Logarithmus, Potenzen, Parameter, Funktionsgraph', 'msa')
const sinus = area('sinus', 'Sinusfunktionen und periodische Vorgänge', 'Trigonometrische Funktionen, Periodizität, Funktionsgraph', 'msa')
const sinusParameters = area('sinus-ahr', 'Bogenmaß und Parameter der Sinusfunktion', 'Bogenmaß, Parameter, Trigonometrische Funktionen', 'ahr')
const scale = area('strahlensaetze', 'Zentrische Streckung oder Strahlensätze', 'Zentrische Streckung, Strahlensatz', 'msa')
const finalLower = [
  trigonometry,
  logarithms,
  sinus,
  sinusParameters,
  area('kreise-koerper', 'Vertiefung zu Kreisen und Körpern', 'Kreis, Fläche, Umfang, Volumen, Einheiten, Länge', 'msa'),
]
const similarity = area('aehnlichkeit', 'Ähnlichkeit', 'Ähnlichkeit, Dreiecke, Konstruktion', 'msa')
const lower2024 = [
  band(1, 2, 'Jahrgänge 5–6', lowerIntro),
  band(3, 5, 'Jahrgänge 7–9', [...intermediate, numberPowers, quadratic, scale]),
  band(6, 6, 'Jahrgang 10', [...finalLower, quadratic, scale, similarity]),
]
const lower2014 = [
  lower2024[0],
  band(3, 5, 'Jahrgänge 7–9', [...intermediate, numberPowers, quadratic, scale, similarity]),
  band(6, 6, 'Jahrgang 10', finalLower),
]
const lowerG8 = [
  edition(2024, 'sek2024', 'S. 28–45, G8-Hinweis auf S. 45', [
    band(1, 2, 'G8, Jahrgänge 5–6', [...lowerIntro, signedNumbers]),
    band(2, 5, 'G8, Jahrgänge 6–9', [...intermediate, numberPowers, quadratic, scale, similarity, ...finalLower]),
  ]),
  edition(0, 'sek2014', 'S. 21–35, 38', [
    band(1, 2, 'G8, Jahrgänge 5–6', [...lowerIntro, signedNumbers]),
    band(3, 5, 'G8, Jahrgänge 7–9', [...intermediate, numberPowers, quadratic, scale, similarity, ...finalLower]),
  ]),
]

const derivatives = area('ableitungen', 'Differenzialrechnung und Untersuchung von Funktionen', 'Ableitungen, grafisches Ableiten, Produktregel, Kettenregel, Funktionsgraph, Grenzwerte, Nullstellen, Parameter, Stelle, Verhalten, Runden')
const vectorBasics = area('vektoren', 'Vektoren und Geraden', 'Vektoren, Vektorgerade, Parameterform, Algebra, Lagebeziehung, Punkt, Schnittpunkt, Parameter')
const conditional = area('bedingte-wahrscheinlichkeit', 'Bedingte Wahrscheinlichkeit', 'bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Vierfeldertafel, Kontingenztafel, Wahrscheinlichkeit, Baumdiagramm')
const expectedValue = area('zufallsgroessen', 'Zufallsgrößen und Kenngrößen', 'Erwartungswert, Standardabweichung, Häufigkeit, Wahrscheinlichkeit')
const integrals = area('integrale', 'Integralrechnung und e-Funktion', 'Integration, Exponentialfunktion')
const extendedIntegrals = area('integrale-ea', 'Partielle Integration und Substitution', 'Partielle Integration, Substitution, Logarithmus', 'ea')
const vectors = area('skalarprodukt', 'Skalarprodukt, Ebenen und Lagebeziehungen', 'Vektoren, Skalarprodukt, Algebra, Abstand, Lagebeziehung, Winkel, Punkt, Schnittpunkt, Parameter, Parameterform, Vektorgerade, Vektorebene, Normalenform')
const crossProduct = area('vektorprodukt', 'Vektorprodukt', 'Vektorprodukt, Vektoren, Algebra, Skalarprodukt, Betrag, Potenzen, Vorrangsregeln')
const binomial = area('binomial', 'Binomialverteilung', 'Fakultät, Binomialkoeffizient, Binomialverteilung, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Runden')
const hypergeometric = area('hypergeometrisch', 'Hypergeometrische Verteilung', 'Hypergeometrische Verteilung, Binomialkoeffizient, Fakultät, Wahrscheinlichkeit, Runden')
const families = area('funktionenscharen', 'Funktionenscharen', 'Funktionsschar', 'ea')
const normalDistribution = area('normalverteilung', 'Normalverteilung', 'Normalverteilung', 'ea')
const hypothesisTests = area('hypothesentests', 'Hypothesentests und Konfidenzintervalle', 'Hypothesentest, Konfidenzintervall', 'ea')
const stochasticBasics = area('stochastik', 'Grundbegriffe der Stochastik', 'Wahrscheinlichkeit, Baumdiagramm, Tabelle, Häufigkeit')

function upperBands(legacy) {
  return [
    band(1, 1, 'Einführungsphase', [
      derivatives, vectorBasics, stochasticBasics, conditional,
      ...(legacy ? [area('ebenen', 'Ebenen im Raum', 'Vektorebene, Koordinatenform, Parameterform'), expectedValue] : []),
    ]),
    band(2, 3, 'Qualifikationsphase (Q1–Q2)', [
      integrals, extendedIntegrals, vectors, legacy ? { ...crossProduct, level: 'ea' } : crossProduct,
      expectedValue, binomial, hypergeometric, normalDistribution, families, hypothesisTests,
    ]),
  ]
}

const bgIntro = band(1, 1, 'Einführungsphase (schulinterne Reihenfolge)', [
  area('wiederholen', 'Vorkenntnisse zu Termen, Gleichungen und Funktionen', 'Terme, Äquivalenzumformung, Addition, Subtraktion, Multiplikation, Division, Grundrechenarten, Bruchrechnung, Negative Zahlen, Zahlenstrahl, Dezimalzahlen, Lineare Funktionen, Quadratische Funktionen, Nullstellen, Funktionsgraph, Gleichungssysteme, Proportional, Antiproportional, Tabelle, Koordinatensystem'),
  derivatives, stochasticBasics,
])
const bgUpper = band(2, 3, 'Qualifikationsphase (Q1–Q2)', [
  derivatives, integrals,
  { ...vectors, label: 'Analytische Geometrie (Alternative AG)' },
  area('funktionenscharen', 'Funktionenscharen', 'Funktionsschar'),
  stochasticBasics, expectedValue, binomial, conditional, normalDistribution, hypothesisTests,
  area('matrizen', 'Lineare Algebra (Alternative LA)', 'Matrizen, Übergangsmatrix, Fixvektor'),
])

function program(firstGrade, lastGrade, kind, editions) {
  return { firstGrade, lastGrade, kind, editions }
}

const upperEditions = [
  edition(2024, 'sek2024', 'S. 58–74', upperBands(false)),
  edition(0, 'sek2014', 'S. 55–65', upperBands(true)),
]

function buildSchleswigHolsteinCurriculum() {
  return {
    jurisdiction: 'DE-SH',
    source: sourceFile,
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['primar'] },
      gemeinschaftsschule: { label: 'Gemeinschaftsschule ohne Oberstufe', programs: ['sek1'] },
      'gemeinschaftsschule-oberstufe': { label: 'Gemeinschaftsschule mit Oberstufe', programs: ['sek1', 'sek2'] },
      gymnasium: { label: 'Gymnasium (G9)', programs: ['sek1', 'sek2'], lowerLevel: 'ahr' },
      'gymnasium-g8': { label: 'Gymnasium (G8)', programs: ['sek1-g8', 'sek2-g8'], lowerLevel: 'ahr' },
      bgy: { label: 'Berufliches Gymnasium', programs: ['bg'] },
    },
    programs: {
      primar: program(1, 4, 'primar', [
        edition(2024, 'primar2024', 'S. 22–23, 30–53', primary),
        edition(0, 'primar2018', 'Teil II, Kap. 3.2, Eingangsphase und Jahrgänge 3–4', primary),
      ]),
      sek1: program(5, 10, 'sek1', [
        edition(2024, 'sek2024', 'S. 28–45', lower2024),
        edition(0, 'sek2014', 'S. 21–37', lower2014),
      ]),
      'sek1-g8': program(5, 9, 'sek1', lowerG8),
      sek2: program(11, 13, 'sek2', upperEditions),
      'sek2-g8': program(10, 12, 'sek2', upperEditions),
      bg: program(11, 13, 'bg', [
        edition(2023, 'bg2026', 'Lehrplan 2014, S. 21, 25–30, 39–44; Fachanforderungen ab 2026, S. 10–38', [bgIntro, bgUpper]),
        edition(0, 'bg2021', 'Lehrplan 2014, S. 21, 25–30, 39–44; Fachanforderungen ab 2021, Themenkorridore', [bgIntro, bgUpper]),
      ]),
    },
  }
}

module.exports = { buildSchleswigHolsteinCurriculum, sourceFile }

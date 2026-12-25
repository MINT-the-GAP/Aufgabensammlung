const {
  area, band, jointEditions, primaryAreas, secondaryAreas, sources: sharedSources, tasks,
} = require('./berlin-brandenburg-mathematik.cjs')

const sources = {
  ...sharedSources,
  gost: {
    title: 'Berlin · Mathematik gymnasiale Oberstufe (Fachteil C 2014, Ausgabe 2022)',
    url: 'https://www.berlin.de/sen/bildung/unterricht/faecher-rahmenlehrplaene/rahmenlehrplaene/rahmenlehrplan-mathematik_go-teil-c.pdf',
  },
}
const revisedStartByGrade = {
  1: 2024, 2: 2024, 3: 2024, 4: 2025, 5: 2025,
  6: 2025, 7: 2024, 8: 2024, 9: 2025, 10: 2025,
}

const primaryLabels = [
  'Schulanfangsphase · Stufen A/B',
  'Schulanfangsphase · Stufen A/B',
  'Jahrgänge 3–4 · Stufe C',
  'Jahrgänge 3–4 · Stufe C',
  'Jahrgang 5 · Stufen C/D',
  'Jahrgang 6 · Stufe D mit Teilen von E',
]
// This extension uses representations only. The percentage problem sets require further procedures.
const sixthGradePercent = area('prozentdarstellung', 'Prozent als Darstellungsform · Vertiefung (E)',
  'Prozent, Bruchrechnung, Dezimalzahlen',
  tasks('01_Algebraische_Grundlagen/09_Prozentrechnung', 1, 2, 4, 7))

function primary(firstGrade) {
  return {
    kind: 'primar',
    firstGrade,
    lastGrade: 6,
    requireExplicitAreas: true,
    editions: jointEditions(revisedStartByGrade, revised =>
      primaryLabels.slice(firstGrade - 1).map((label, index) => {
        const grade = firstGrade + index
        const areas = primaryAreas(grade)
        const pages = revised ? 'S. 14–16 und 38–65' : 'Abschnitte 2 und 3'
        return band(index + 1, index + 1, label, pages,
          grade === 6 ? [...areas, sixthGradePercent] : areas)
      })),
  }
}

const lowerLevels = [
  { id: 'gr', label: 'Grundniveau (GR) · BBR und eBBR' },
  { id: 'gr-vertiefung', label: 'Grundniveau (GR) mit bereits behandelten Vertiefungen' },
  { id: 'er', label: 'Erweiterungsniveau (ER) · MSA und Oberstufenübergang' },
]
const derivativeFolder = '05_Differentiation_und_Integration/01_Ableitungen'

const lower = {
  kind: 'sek1',
  firstGrade: 7,
  lastGrade: 10,
  requireExplicitAreas: true,
  levels: lowerLevels,
  levelFrom: 7,
  editions: jointEditions(revisedStartByGrade, revised =>
    ['7–8', '7–8', '9–10', '9–10'].map((years, index) => {
      const early = index < 2
      const core = secondaryAreas(early ? 'E' : 'F', revised)
      const extension = early ? 'F' : 'G'
      const deeper = secondaryAreas(extension, revised, extension).map(topic => ({
        ...topic, level: 'gr-vertiefung',
      }))
      const pages = revised ? 'S. 13–16 und 40–65' : 'Abschnitte 2 und 3'
      return band(index + 1, index + 1, 'Jahrgänge ' + years, pages, [...core, ...deeper])
    })),
}

const gymnasium = {
  kind: 'sek1',
  firstGrade: 7,
  lastGrade: 10,
  requireExplicitAreas: true,
  gradeLabels: ['', '', '', 'Einführungsphase'],
  editions: jointEditions(revisedStartByGrade, revised =>
    ['E', 'F', 'G', 'H'].map((stage, index) => {
      const firstYear = index < 2 ? 7 : 9
      const label = index === 3 ? 'Jahrgang 10 · Einführungsphase · Stufe H'
        : 'Jahrgänge ' + firstYear + '–' + (firstYear + 1) + ' · Regelziel ' + stage
      // The standards are taught across each double year. The learning area still has to be chosen explicitly.
      const ceiling = index < 2 ? 'F' : 'H'
      const pages = revised ? 'S. 15–16 und 40–65' : 'Abschnitte 2 und 3'
      return band(index + 1, index + 1, label, pages, secondaryAreas(ceiling, revised))
    })),
}

const introduction = {
  kind: 'sek2',
  firstGrade: 11,
  lastGrade: 11,
  requireExplicitAreas: true,
  gradeLabels: ['Einführungsphase'],
  excludedTaskIds: tasks(derivativeFolder, [6, 14], [21, 54]),
  editions: [{
    since: 0,
    source: 'gost',
    bands: [band(1, 1, 'Jahrgang 11 · Einführungsphase', 'S. 5–7 und 16–19', [
      ...secondaryAreas('H', false),
      area('grafisches-ableiten', 'Änderungsraten und grafisches Ableiten', 'Ableitungen, grafisches Ableiten, Differenzenquotient'),
      area('rekonstruktion', 'Zusammenhänge mit quadratischen Funktionen modellieren', 'Rekonstruktion, Extremwertaufgabe'),
      area('irrationalitaet', 'Irrationalität von Wurzeln begründen'),
    ])],
  }],
}

const upperLevels = [
  { id: 'ga', label: 'Grundkurs (grundlegendes Anforderungsniveau)' },
  { id: 'ea', label: 'Leistungskurs (erhöhtes Anforderungsniveau)' },
]
const advanced = topic => ({ ...topic, level: 'ea' })

const q1 = [
  area('funktionen', 'Funktionsklassen, Eigenschaften und Änderungsraten', 'Potenzen, Funktionsgraph, Nullstellen, Funktionssymmetrie, Definitionsbereich, Wertebereich, Verhalten, Polynomfunktion, Exponentialfunktionen, Differenzenquotient, Differentialquotient, Tangentengleichung'),
  area('ableitungen', 'Ableitungen, Produktregel und einfache Kettenregel', 'Ableitungen, grafisches Ableiten, Produktregel, Kettenregel, Extrempunkte, Wendepunkte, Monotonie'),
  area('extremalprobleme', 'Extremalprobleme und Rekonstruktion', 'Extremwertaufgabe, Rekonstruktion, Gleichungssysteme, Ableitungen'),
  advanced(area('ableitungen-vertieft', 'Quotientenregel und weiterführende Ableitungen', 'Ableitungen, Quotientenregel, Kettenregel, Produktregel, Logarithmus, Wurzeln')),
  advanced(area('funktionen-vertieft', 'Gebrochenrationale Funktionen, Grenzwerte und Asymptoten', 'Gebrochen rationale Funktionen, Polstelle, Grenzwerte, Verhalten, Definitionsbereich, Wertebereich')),
  advanced(area('scharen', 'Funktionenscharen und Verkettungen', 'Funktionsschar, Ortskurve, Verkettung')),
]
const q2 = [
  area('integralrechnung', 'Integralrechnung, Flächen und Bestände', 'Integration, Stammfunktion, Untersumme, Obersumme, Grenzwerte'),
  area('bedingt', 'Pfadregeln, bedingte Wahrscheinlichkeit und Urnenmodelle', 'Baumdiagramm, Vierfeldertafel, Kontingenztafel, bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Wahrscheinlichkeit, Häufigkeit, Chance'),
  area('kennwerte', 'Lage- und Streumaße', 'arithmetisches Mittel, Median, Spannweite, Quartil, Varianz, Standardabweichung'),
  area('zaehlverfahren', 'Kombinatorische Zählverfahren und Ereignisse', 'Fakultät, Binomialkoeffizient, Bruchrechnung, Mengen, Vereinigung, Durchschnitt'),
  area('simulation', 'Statistische Erhebungen und Simulationen'),
  advanced(area('zufallsgroessen', 'Zufallsgrößen und weitere diskrete Verteilungen', 'Hypergeometrische Verteilung, Erwartungswert, Baumdiagramm')),
  advanced(area('integralrechnung-vertieft', 'Uneigentliche Integrale und Produktintegration', 'Partielle Integration, Integration, Stammfunktion')),
]
const q3 = [
  area('vektoren', 'Vektoren, Skalarprodukt und Abstände', 'Vektoren, Algebra, Skalarprodukt, Betrag, Potenzen, Vorrangsregeln, Abstand, Negative Zahlen, Wurzeln, Dezimalzahlen, Runden'),
  area('geraden-ebenen', 'Geraden und Ebenen sowie lineare Gleichungssysteme', 'Vektorgerade, Vektorebene, Parameterform, Koordinatenform, Normalenform, Lagebeziehung, Schnittpunkt, Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Bruchrechnung, Negative Zahlen, Sachaufgabe'),
  advanced(area('abstaende-winkel', 'Windschiefe Geraden und vertiefte Lagebeziehungen', 'Abstandsberechnung, Schnittwinkel')),
]
const q4 = [
  area('binomial', 'Binomialverteilung und Kenngrößen', 'Binomialverteilung, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Baumdiagramm'),
  area('stichproben', 'Stichproben und Schätzen von Wahrscheinlichkeiten'),
  advanced(area('rotationskoerper', 'Volumen von Rotationskörpern', 'Rotationskörper')),
  advanced(area('hypothesentests', 'Hypothesentests und Normalverteilung', 'Hypothesentest, Signifikanztest, Normalverteilung')),
]

// Some files only carry the generic Ableitungen, Kettenregel or Produktregel tags.
// The exercises also use roots, trig functions, logarithms, nested compositions or the quotient rule.
const taskIdsByArea = {
  'ableitungen-vertieft': tasks(derivativeFolder, [12, 14], [21, 28], [33, 36], [38, 54]),
  'funktionen-vertieft': tasks('04_Funktionen/08_Gebrochen_rationale_Funktionen', 1),
}

function qualification(firstGrade) {
  return {
    kind: 'sek2',
    firstGrade,
    lastGrade: firstGrade + 1,
    requireExplicitAreas: true,
    gradeLabels: ['Qualifikationsphase, 1. Jahr', 'Qualifikationsphase, 2. Jahr'],
    levels: upperLevels,
    levelFrom: firstGrade,
    taskIdsByArea,
    editions: [{
      since: 0,
      source: 'gost',
      bands: [
        band(1, 1, 'Qualifikationsphase · Kurshalbjahre 1–2', 'S. 24–30', [...q1, ...q2]),
        band(2, 2, 'Qualifikationsphase · Kurshalbjahre 3–4 und Wiederholung', 'S. 24–31',
          [...q3, ...q4, ...q1, ...q2]),
      ],
    }],
  }
}

function buildBerlinCurriculum() {
  const beyondGradeTen = ['einfuehrung', 'qualifikation13']
  return {
    jurisdiction: 'DE-BE',
    label: 'Berlin',
    firstSchoolYear: 2023,
    source: 'scripts/berlin-curriculum.cjs',
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      iss: { label: 'Integrierte Sekundarschule (ISS)', programs: ['sekundarstufe'] },
      'iss-gost': { label: 'Integrierte Sekundarschule mit Oberstufe', programs: ['sekundarstufe', ...beyondGradeTen] },
      gemeinschaftsschule: { label: 'Gemeinschaftsschule', programs: ['grundschule', 'sekundarstufe'] },
      'gemeinschaftsschule-gost': { label: 'Gemeinschaftsschule mit Oberstufe', programs: ['grundschule', 'sekundarstufe', ...beyondGradeTen] },
      gymnasium: { label: 'Gymnasium', programs: ['gymnasium', 'qualifikation12'] },
      'gymnasium-grundstaendig': { label: 'Grundständiges Gymnasium (ab Jahrgang 5)', programs: ['grundstaendig', 'gymnasium', 'qualifikation12'] },
      bgy: { label: 'Berufliches Gymnasium', programs: beyondGradeTen },
    },
    programs: {
      grundschule: primary(1),
      grundstaendig: primary(5),
      sekundarstufe: lower,
      gymnasium,
      einfuehrung: introduction,
      qualifikation12: qualification(11),
      qualifikation13: qualification(12),
    },
  }
}

module.exports = { buildBerlinCurriculum }

const { area, band, jointEditions, primaryAreas, secondaryAreas, sources: sharedSources } = require('./berlin-brandenburg-mathematik.cjs')

const sources = {
  ...sharedSources,
  gost2018: {
    title: 'Brandenburg · Rahmenlehrplan Mathematik gymnasiale Oberstufe (2018)',
    url: 'https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/gymnasiale_oberstufe/curricula/2018/RLP_GOST_Mathematik_BB_2018.pdf',
  },
  gost2022: {
    title: 'Brandenburg · Teil C Mathematik gymnasiale Oberstufe (2022)',
    url: 'https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/gymnasiale_oberstufe/curricula/2022/Teil_C_RLP_GOST_2022_Mathematik.pdf',
  },
}

const revisedStartByGrade = {
  1: 2023, 2: 2023, 3: 2024, 4: 2024, 5: 2024,
  6: 2024, 7: 2023, 8: 2023, 9: 2024, 10: 2024,
}

const oberschuleLevels = [
  { id: 'a', label: 'Grundkurs (G-Kurs) / EBR-Klasse', previousLabel: 'A-Kurs / EBR-Klasse' },
  { id: 'b', label: 'Erweiterungskurs (E-Kurs) / FOR-Klasse', previousLabel: 'B-Kurs / FOR-Klasse' },
  { id: 'klasse', label: 'Klassenverband vor der Differenzierung', lastGrade: 7 },
]
const gesamtschuleLevels = [
  { id: 'g', label: 'Grundkurs (G-Kurs)' },
  { id: 'e', label: 'Erweiterungskurs (E-Kurs)' },
  { id: 'klasse', label: 'Klassenverband vor der Differenzierung', lastGrade: 7 },
]
const upperLevels = [
  { id: 'ga', label: 'Grundkurs (grundlegendes Anforderungsniveau)' },
  { id: 'ea', label: 'Leistungskurs (erhöhtes Anforderungsniveau)' },
]

function jointProgram(kind, firstGrade, lastGrade, bands, options) {
  return {
    kind, firstGrade, lastGrade, requireExplicitAreas: true, ...options,
    editions: jointEditions(revisedStartByGrade, bands),
  }
}

const primaryLabels = [
  'Jahrgänge 1–2 · Stufen A/B', 'Jahrgänge 1–2 · Stufen A/B',
  'Jahrgänge 3–4 · Stufe C', 'Jahrgänge 3–4 · Stufe C',
  'Jahrgänge 5–6 · Stufe D', 'Jahrgänge 5–6 · Stufe D',
]
const primary = jointProgram('primar', 1, 6, revised => primaryLabels.map((label, index) => {
  const grade = index + 1
  const pages = revised ? 'S. 18–20 und 38–65' : 'Abschnitte 2 und 3'
  return band(grade, grade, label, pages, primaryAreas(grade))
}))

function secondaryBands(revised, labels, basic, higher, higherId) {
  const pages = revised ? 'S. 18–20 und 40–65' : 'Abschnitte 2 und 3'
  return labels.map((label, index) => {
    const topics = secondaryAreas(basic[index], revised)
    if (higher) {
      const basicIds = new Set(topics.map(topic => topic.id))
      const extended = secondaryAreas(higher[index], revised)
        .filter(topic => !basicIds.has(topic.id))
        .map(topic => ({ ...topic, level: higherId }))
      topics.push(...extended)
    }
    return band(index + 1, index + 1, label, pages, topics)
  })
}

const lowerLabels = ['Jahrgänge 7–8', 'Jahrgänge 7–8', 'Jahrgänge 9–10', 'Jahrgänge 9–10']
const gymLabels = [...lowerLabels.slice(0, 3), 'Jahrgang 10 · Einführungsphase · Stufen G/H']
const oberschule = jointProgram('sek1', 7, 10, revised =>
  secondaryBands(revised, lowerLabels, ['E', 'F', 'F', 'G'], ['E', 'F', 'G', 'G'], 'b'), {
  levels: oberschuleLevels,
  levelFrom: 7,
  // § 59 Sek I-V keeps the previous names in grades 9–10 in 2026 and grade 10 in 2027.
  levelLabelsSinceByGrade: { 7: 2026, 8: 2026, 9: 2027, 10: 2028 },
})
const gesamtschule = jointProgram('sek1', 7, 10, revised =>
  secondaryBands(revised, lowerLabels, ['E', 'F', 'G', 'G'], ['E', 'F', 'G', 'H'], 'e'), {
  levels: gesamtschuleLevels,
  levelFrom: 7,
})
const gymnasium = jointProgram('sek1', 7, 10, revised =>
  secondaryBands(revised, gymLabels, ['F', 'F', 'H', 'H']), {
  gradeLabels: ['', '', '', 'Einführungsphase'],
})

const higher = topic => ({ ...topic, level: 'ea' })
const topicsQ1 = [
  area('funktionen', 'Funktionsklassen, Grenzwerte und Eigenschaften', 'Potenzen, Wurzeln, Grenzwerte, Definitionsbereich, Wertebereich, Verhalten, Polynomfunktion, Funktionsgraph, Nullstellen, Funktionssymmetrie, Exponentialfunktionen, Sinusfunktion, Kosinusfunktion, Logarithmus'),
  area('ableitungen', 'Differentialrechnung und Ableitungsregeln', 'Ableitungen, grafisches Ableiten, Differenzenquotient, Differentialquotient, Tangentengleichung, Produktregel, Kettenregel, Wurzeln, Logarithmus, Extrempunkte, Wendepunkte, Monotonie'),
  area('extremwert', 'Extremalprobleme und Rekonstruktion', 'Extremwertaufgabe, Rekonstruktion, Ableitungen, Gleichungssysteme'),
  area('lineare-algebra', 'Lineare Gleichungssysteme und Matrizen', 'Gleichungssysteme, Additionsverfahren, Einsetzungsverfahren, Matrizen, Bruchrechnung, Negative Zahlen, Sachaufgabe'),
  higher(area('scharen', 'Funktionenscharen und Ortskurven', 'Funktionsschar, Ortskurve')),
]
const topicsQ2 = [
  area('integralrechnung', 'Integralrechnung, Flächen und Bestände', 'Integration, Stammfunktion, Untersumme, Obersumme, Grenzwerte'),
  area('binomial', 'Binomialverteilung und Kenngrößen', 'Binomialverteilung, Erwartungswert, Standardabweichung, Wahrscheinlichkeit, Baumdiagramm'),
  area('hypergeometrisch', 'Ziehen ohne Zurücklegen und kombinatorische Verfahren', 'Hypergeometrische Verteilung, Erwartungswert, Fakultät, Binomialkoeffizient, Bruchrechnung'),
  area('bedingt', 'Bedingte Wahrscheinlichkeit, Pfadregeln und Vierfeldertafel', 'bedingte Wahrscheinlichkeit, unbedingte Wahrscheinlichkeit, Vierfeldertafel, Kontingenztafel, Wahrscheinlichkeit, Baumdiagramm, Häufigkeit, Chance'),
  area('ereignisse', 'Ereignisse und Mengenoperationen', 'Mengen, Vereinigung, Durchschnitt'),
  higher(area('uneigentlich', 'Uneigentliche Integrale')),
]
const topicsQ3 = [
  area('vektoren', 'Vektoren und Skalarprodukt im Raum', 'Vektoren, Algebra, Skalarprodukt, Betrag, Potenzen, Vorrangsregeln, Abstand, Negative Zahlen, Wurzeln, Dezimalzahlen, Runden'),
  area('geraden-ebenen', 'Geraden und Ebenen im Raum', 'Vektorgerade, Vektorebene, Parameterform, Koordinatenform, Lagebeziehung, Schnittpunkt, Gleichungssysteme'),
  area('abstaende-winkel', 'Abstände und Schnittwinkel im Raum', 'Abstandsberechnung, Schnittwinkel, Normalenform'),
  higher(area('raumgeometrie-vertieft', 'Windschiefe Geraden und Schnitt zweier Ebenen')),
]
const topicsQ4 = [
  area('stichproben', 'Von der Stichprobe auf die Grundgesamtheit schließen'),
  higher(area('rotationskoerper', 'Volumen von Rotationskörpern', 'Rotationskörper')),
  higher(area('hypothesentests', 'Hypothesentests und Normalverteilung', 'Hypothesentest, Signifikanztest, Normalverteilung')),
]
const qualificationLabels = ['Qualifikationsphase, 1. Jahr', 'Qualifikationsphase, 2. Jahr']

function qualification(firstGrade) {
  return {
    kind: 'sek2',
    firstGrade,
    lastGrade: firstGrade + 1,
    gradeLabels: qualificationLabels,
    levels: upperLevels,
    levelFrom: firstGrade,
    requireExplicitAreas: true,
    editions: ['gost2022', 'gost2018'].map(source => ({
      since: source === 'gost2022' ? 2023 : 0,
      source,
      bands: [
        band(1, 1, 'Qualifikationsphase · Kurshalbjahre 1–2',
          source === 'gost2022' ? 'S. 23–28' : 'S. 25–30', [...topicsQ1, ...topicsQ2]),
        band(2, 2, 'Qualifikationsphase · Kurshalbjahre 3–4 und Wiederholung',
          source === 'gost2022' ? 'S. 23–31' : 'S. 25–33', [
          ...topicsQ3, ...topicsQ4, ...topicsQ1, ...topicsQ2,
        ]),
      ],
    })),
  }
}

const introduction = {
  kind: 'sek2',
  firstGrade: 11,
  lastGrade: 11,
  gradeLabels: ['Einführungsphase'],
  requireExplicitAreas: true,
  editions: [{
    since: 0,
    source: 'gost2022',
    bands: [band(1, 1, 'Einführungsphase · Jahrgang 11 · Stufe H', 'S. 5, 15–16', secondaryAreas('H', true))],
  }],
}

function buildBrandenburgCurriculum() {
  return {
    jurisdiction: 'DE-BB',
    label: 'Brandenburg',
    firstSchoolYear: 2023,
    source: 'scripts/brandenburg-curriculum.cjs',
    sources,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      oberschule: { label: 'Oberschule', programs: ['oberschule'] },
      gesamtschule: { label: 'Gesamtschule (Sekundarstufe I)', programs: ['gesamtschule'] },
      'gesamtschule-gost': { label: 'Gesamtschule mit gymnasialer Oberstufe', programs: ['gesamtschule', 'einfuehrung', 'qualifikation13'] },
      gymnasium: { label: 'Gymnasium', programs: ['gymnasium', 'qualifikation12'] },
      bgy: { label: 'Berufliches Gymnasium', programs: ['einfuehrung', 'qualifikation13'] },
    },
    programs: {
      grundschule: primary,
      oberschule,
      gesamtschule,
      gymnasium,
      einfuehrung: introduction,
      qualifikation12: qualification(11),
      qualifikation13: qualification(12),
    },
  }
}

module.exports = { buildBrandenburgCurriculum }

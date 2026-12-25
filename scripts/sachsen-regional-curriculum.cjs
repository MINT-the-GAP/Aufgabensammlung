const portal = 'https://www.schulportal.sachsen.de/lplandb/lehrplan/'
const sources = {
  gs2019: { title: 'Sachsen · Grundschule Mathematik (2019)', url: portal + 'file/68/nv0hYG3sQEQY1EYQ2Ykx' },
  gs2025: { title: 'Sachsen · Grundschule Mathematik (2025, Lesefassung 2026)', url: portal + '912' },
  os2019: { title: 'Sachsen · Oberschule Mathematik (2019)', url: portal + '67' },
  gym2019: { title: 'Sachsen · Gymnasium Mathematik (2019)', url: portal + 'file/121/galmOUYkLcTVJh8Sk6g9' },
  gym2021: { title: 'Sachsen · Gymnasium Mathematik (2021, aufwachsend bis 2025/26)', url: portal + '461' },
  bgy2021: { title: 'Sachsen · Berufliches Gymnasium Mathematik (2021)', url: portal + '183' },
  bgy2026: { title: 'Sachsen · Berufliches Gymnasium Mathematik (2026)', url: portal + '931' },
}

const levels = [{ id: 'gk', label: 'Grundkurs' }, { id: 'lk', label: 'Leistungskurs' }]
const arithmetic = '01_Algebraische_Grundlagen/01_Grundrechenarten'
const geometry = '02_Geometrie/01_Grundlagen'

function worksheets(folder, numbers) {
  return numbers.map(number => folder + '/Aufgabe_' + String(number).padStart(4, '0') + '.md')
}

function area(id, label, tags = '', taskIds) {
  return { id, label, tags: tags ? tags.split(', ') : [], ...(taskIds && { taskIds }) }
}

function band(start, end, label, pages, areas) {
  return { start, end, label, pages, areas }
}

function program(firstGrade, lastGrade, kind, source, bands, options = {}) {
  return { firstGrade, lastGrade, kind, editions: [{ since: 0, source, bands }], ...options }
}

const earlyNumberLine = worksheets(arithmetic, [45, 46, 47, 48, 49, 50])
const mentalAddition = earlyNumberLine.concat(worksheets(arithmetic, [15, 17, 18]))
const numberLineTags = 'Zahlenstrahl, Zahlenverständnis'
const mentalTags = numberLineTags + ', Terme, Addition, Subtraktion'
const primaryGaps = [
  area('raum-form', 'Lagebeziehungen, Figuren und Körper'),
  area('groessen', 'Größen und Messen · Geld, Zeit, Masse und Hohlmaße'),
  area('daten', 'Tabellen, Diagramme, Kombinatorik und einfacher Zufall'),
]
const yearPractice = [
  [area('rechnen', 'Addieren und Subtrahieren am Zahlenstrahl bis 20', mentalTags, earlyNumberLine)],
  [
    area('rechnen', 'Addition und Subtraktion bis 100', mentalTags, mentalAddition),
    area('zahlen', 'Zahlen am Zahlenstrahl bis 100', numberLineTags, worksheets(arithmetic, [40])),
    area('einmaleins', 'Einmaleins und zugehörige Umkehraufgaben'),
  ],
  [
    area('rechnen', 'Rechenmauern und additive Muster im Zahlenraum bis 1.000', mentalTags + ', Grundrechenarten',
      mentalAddition.concat(worksheets(arithmetic, [19, 20, 151, 152, 153, 154]))),
    area('zahlen', 'Natürliche Zahlen am Zahlenstrahl', numberLineTags, worksheets(arithmetic, [36, 40])),
    area('flaechen', 'Flächen mit Einheitsflächen vergleichen', 'Rechteck, Länge, Fläche', worksheets(geometry, [3, 4, 5])),
  ],
  [
    area('zahlen', 'Natürliche Zahlen bis 1.000.000 darstellen und runden', numberLineTags + ', Runden',
      worksheets(arithmetic, [36, 37, 38, 39, 40]).concat(worksheets('01_Algebraische_Grundlagen/Runden', [1, 2, 3]))),
    area('schriftlich', 'Schriftlich addieren, subtrahieren und multiplizieren', 'Addition, Subtraktion, Multiplikation, Grundrechenarten',
      worksheets(arithmetic, [63, 64, 65, 66, 67, 68, 69, 70, 71, 121, 122, 123, 124, 125, 126])),
    area('division', 'Einblick in die schriftliche Division durch einstellige Divisoren', 'Division', worksheets(arithmetic, [72, 78, 79])),
    area('flaechen', 'Flächen und Umfänge mit Einheitsmaßen ermitteln', 'Rechteck, Länge, Fläche, Umfang', worksheets(geometry, [3, 4, 5, 6, 7, 8])),
  ],
]

function primaryBands(revised) {
  return yearPractice.map((areas, index) => {
    const grade = index + 1
    const planGrade = grade <= 2 ? 'Klassenstufen 1/2' : 'Klassenstufe ' + grade
    const numberArea = revised ? 'Zahl und Operation' : 'Arithmetik'
    return band(grade, grade, planGrade + ' · Übungen für Klasse ' + grade,
      planGrade + ' · ' + numberArea + ', Geometrie, Größen und Daten', [...areas, ...primaryGaps])
  })
}

const primary = program(1, 4, 'primar', 'gs2019', primaryBands(false), {
  requireExplicitAreas: true,
  editions: [{ sinceByGrade: { 1: 2025, 2: 2025, 3: 2025, 4: 2025 }, source: 'gs2025', bands: primaryBands(true) },
    { since: 0, source: 'gs2019', bands: primaryBands(false) }],
})

const supplementaryTags = {
  'Integralrechnung': ['Integration'],
  'Vektoren, Geraden und Ebenen': ['Vektorgerade', 'Vektorebene'],
  'Lineare Gleichungssysteme und Matrizen': ['Gleichungssysteme', 'Matrizen'],
  'Matrizen': ['Matrizen'],
}

function legacyAreas(legacy, school, key, level) {
  const themes = legacy.themes[school][key]
  const main = Object.entries(legacy.lbTitles[school][key]).map(([id, title]) => {
    const tags = [...new Set([...(themes[id] || []), ...(supplementaryTags[title] || [])])]
    return { id, label: 'LB ' + id + ' · ' + title, tags, ...(level && { onlyLevel: level }) }
  })
  const options = (legacy.optionalAreas[school]?.[key] || []).map(option => {
    const geometryTags = option.id === 'wahlpflicht-1' ? ['Vektorgerade', 'Vektorebene'] : []
    const matrixTags = option.id === 'wahlpflicht-2' ? ['Matrizen'] : []
    return { ...option, tags: [...new Set([...option.tags, ...geometryTags, ...matrixTags])], optional: true,
      ...(level && { onlyLevel: level }) }
  })
  return [...main, ...options]
}

function grades(legacy, school, first, last, suffix = '') {
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const grade = first + index
    return band(index + 1, index + 1, 'Klassenstufe ' + grade, 'Lernbereiche Klasse ' + grade,
      legacyAreas(legacy, school, String(grade) + suffix))
  })
}

function upper(legacy, school, firstGrade, oldSource, newSource, firstNewYear) {
  const areas = levels.flatMap(level => legacyAreas(legacy, school, firstGrade + level.id.toUpperCase(), level.id))
  const lastGrade = firstGrade + 1
  const bands = [band(1, 2, 'Qualifikationsphase · Jahrgänge ' + firstGrade + '–' + lastGrade,
    'Gemeinsame Lernbereiche des Grund- und Leistungskurses', areas)]
  return program(firstGrade, lastGrade, 'sek2', oldSource, bands, {
    levels, levelFrom: firstGrade, gradeLabels: ['Qualifikationsphase 1', 'Qualifikationsphase 2'],
    editions: [{ sinceByGrade: { [firstGrade]: firstNewYear, [lastGrade]: school === 'bgy' ? firstNewYear : firstNewYear + 1 },
      source: newSource, bands }, { since: 0, source: oldSource, bands }],
  })
}

function buildSachsenRegionalCurriculum(legacy) {
  const entryBands = [band(1, 1, 'Einführungsphase', 'Lernbereiche Klassenstufe 11', legacyAreas(legacy, 'bgy', '11'))]
  const oberschuleThemes = classKeys => [...new Set(classKeys.flatMap(key => Object.values(legacy.themes.oberschule[key]).flat()))]
  const lowerPrerequisites = oberschuleThemes(['5', '6'])
  const upperPrerequisites = oberschuleThemes(['5', '6', '7RS', '8RS', '9RS', '10RS'])
  return {
    jurisdiction: 'DE-SN', label: 'Sachsen', source: 'Lehrplan.md', firstSchoolYear: 2023,
    schools: {
      grundschule: { label: 'Grundschule', programs: ['grundschule'] },
      oberschule: { label: 'Oberschule', branchLabel: 'Bildungsgang', branches: [
        { id: 'gemeinsam', label: 'Klassen 5–6 · gemeinsamer Lehrplan', programs: ['oberschule'] },
        { id: 'hs', label: 'Hauptschulbildungsgang', programs: ['oberschule-hs'] },
        { id: 'rs', label: 'Realschulbildungsgang', programs: ['oberschule-rs'] },
      ] },
      gymnasium: { label: 'Gymnasium', programs: ['gymnasium', 'gymnasium-oberstufe'] },
      bgy: { label: 'Berufliches Gymnasium', programs: ['bgy', 'bgy-oberstufe'] },
    },
    sources,
    programs: {
      grundschule: primary,
      oberschule: program(5, 6, 'sek1', 'os2019', grades(legacy, 'oberschule', 5, 6)),
      'oberschule-hs': program(7, 9, 'sek1', 'os2019', grades(legacy, 'oberschule', 7, 9, 'HS'), { prerequisiteTags: lowerPrerequisites }),
      'oberschule-rs': program(7, 10, 'sek1', 'os2019', grades(legacy, 'oberschule', 7, 10, 'RS'), { prerequisiteTags: lowerPrerequisites }),
      gymnasium: program(5, 10, 'sek1', 'gym2021', grades(legacy, 'gymnasium', 5, 10)),
      'gymnasium-oberstufe': upper(legacy, 'gymnasium', 11, 'gym2019', 'gym2021', 2024),
      bgy: program(11, 11, 'sek2', 'bgy2021', entryBands, {
        prerequisiteTags: upperPrerequisites,
        editions: [{ since: 2026, source: 'bgy2026', bands: entryBands }, { since: 0, source: 'bgy2021', bands: entryBands }],
      }),
      'bgy-oberstufe': { ...upper(legacy, 'bgy', 12, 'bgy2021', 'bgy2026', 2026), prerequisiteTags: upperPrerequisites },
    },
  }
}

module.exports = { buildSachsenRegionalCurriculum }

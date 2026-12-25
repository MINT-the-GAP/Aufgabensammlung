const assert = require('node:assert/strict')
const path = require('node:path')
const generator = require('../assets/course-generator.js')
const catalog = require('../assets/course-catalog.js')
const {
  buildSachsenCurriculum,
  resolveClassRange,
} = require('../scripts/sachsen-curriculum.cjs')
const { buildSachsenRegionalCurriculum } = require('../scripts/sachsen-regional-curriculum.cjs')
const { buildSchleswigHolsteinCurriculum } = require('../scripts/schleswig-holstein-curriculum.cjs')
const { buildHamburgCurriculum } = require('../scripts/hamburg-curriculum.cjs')
const { buildNiedersachsenCurriculum } = require('../scripts/niedersachsen-curriculum.cjs')
const { buildBremenCurriculum } = require('../scripts/bremen-curriculum.cjs')
const { buildMecklenburgVorpommernCurriculum } = require('../scripts/mecklenburg-vorpommern-curriculum.cjs')
const { buildBrandenburgCurriculum } = require('../scripts/brandenburg-curriculum.cjs')
const { buildBerlinCurriculum } = require('../scripts/berlin-curriculum.cjs')
const { buildSachsenAnhaltCurriculum } = require('../scripts/sachsen-anhalt-curriculum.cjs')
const { buildThueringenCurriculum } = require('../scripts/thueringen-curriculum.cjs')
const { buildHessenCurriculum } = require('../scripts/hessen-curriculum.cjs')
const { buildNordrheinWestfalenCurriculum } = require('../scripts/nordrhein-westfalen-curriculum.cjs')
const { buildRheinlandPfalzCurriculum } = require('../scripts/rheinland-pfalz-curriculum.cjs')
const { buildSaarlandCurriculum } = require('../scripts/saarland-curriculum.cjs')
const { buildBadenWuerttembergCurriculum } = require('../scripts/baden-wuerttemberg-curriculum.cjs')
const { buildBayernCurriculum } = require('../scripts/bayern-curriculum.cjs')

const root = path.resolve(__dirname, '..')
const fromSource = buildSachsenCurriculum(path.join(root, 'Lehrplan.md'))

assert.deepEqual(catalog.curriculum, fromSource, 'Der Katalog muss direkt aus Lehrplan.md gebaut sein')
const sn = catalog.curricula['DE-SN']
assert.deepEqual(sn, buildSachsenRegionalCurriculum(fromSource))
const snGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-SN', { schoolType, grade, schoolYear: 2026, ...settings })
const snGrades = (schoolType, branch) =>
  generator.curriculumGradeOptions(catalog, 'DE-SN', schoolType, branch, 2026).map(option => Number(option.id))
assert.deepEqual(snGrades('grundschule'), [1, 2, 3, 4])
assert.deepEqual(snGrades('oberschule', 'gemeinsam'), [5, 6])
assert.deepEqual(snGrades('oberschule', 'hs'), [7, 8, 9])
assert.deepEqual(snGrades('oberschule', 'rs'), [7, 8, 9, 10])
assert.deepEqual(snGrades('gymnasium'), [5, 6, 7, 8, 9, 10, 11, 12])
assert.deepEqual(snGrades('bgy'), [11, 12, 13])
for (const grade of [1, 2, 3, 4]) {
  assert.match(snGrade('grundschule', grade, { schoolYear: 2024 }).source.title, /2019/)
  assert.match(snGrade('grundschule', grade, { schoolYear: 2025 }).source.title, /2025/)
}
assert.match(snGrade('oberschule', 10, { branch: 'rs', schoolYear: 2023 }).source.title, /2019/)
for (const [grade, firstYear] of [[11, 2024], [12, 2025]]) {
  assert.match(snGrade('gymnasium', grade, { schoolYear: firstYear - 1, level: 'gk' }).source.title, /2019/)
  assert.match(snGrade('gymnasium', grade, { schoolYear: firstYear, level: 'gk' }).source.title, /2021/)
}
for (const grade of [11, 12, 13]) {
  assert.match(snGrade('bgy', grade, { schoolYear: 2025 }).source.title, /2021/)
  assert.match(snGrade('bgy', grade, { schoolYear: 2026 }).source.title, /2026/)
}
for (const [grade, id] of [[2, 'rechnen'], [4, 'schriftlich']]) {
  const resolved = snGrade('grundschule', grade, { areas: [id] })
  assert.equal(generator.filterTasks(catalog, { ...resolved, themes: ['Addition'] }).length, 6)
  assert.ok(resolved.taskIds.every(path => path.startsWith('01_Algebraische_Grundlagen/01_Grundrechenarten/')))
}
assert.equal(generator.filterTasks(catalog, snGrade('grundschule', 2, { areas: ['daten'] })).length, 0)
assert.equal(generator.filterTasks(catalog, snGrade('grundschule', 3, { areas: ['schriftlich'] })).length, 0)
for (const [level, area, theme] of [
  ['gk', '3', 'Integration'], ['lk', 'wahlpflicht-1', 'Vektorgerade'],
  ['lk', 'wahlpflicht-1', 'Vektorebene'], ['lk', '5', 'Hypothesentest'],
]) {
  assert.ok(generator.filterTasks(catalog, { ...snGrade('bgy', 13, { areas: [area], level }), themes: [theme] }).length >= 5)
}
assert.deepEqual(snGrade('bgy', 13, { level: 'gk' }).areas.filter(area => area.choice).map(area => area.id), ['wahlpflicht-1', 'wahlpflicht-2'])
assert.equal(catalog.curriculum.schema, 'schullia-sachsen-curriculum')
assert.equal(catalog.curriculum.version, 1)
assert.equal(catalog.curriculum.jurisdiction, 'DE-SN')
assert.ok(Object.isFrozen(catalog.curriculum) && Object.isFrozen(catalog.curriculum.themes))
assert.deepEqual(resolveClassRange('11/12 LK'), { startGrade: 11, endGrade: 12 })
assert.deepEqual(catalog.curriculum.classRanges.bgy['12GK'], { startGrade: 12, endGrade: 13 })

function context(observedThemes, options) {
  return generator.deriveCurriculumContext(catalog, {
    observedThemes,
    ...(options || {}),
  })
}

function keys(themes) {
  return new Set(themes.map(generator.normalizeTag))
}

let result = context(['Addition'])
assert.equal(result.grade, 5)
assert.equal(result.gradeSource, 'themes')
assert.deepEqual(result.priorThemes, [])
assert.deepEqual(result.allowedThemes, ['Addition'])

result = context(['Bruchrechnung'])
assert.equal(
  result.grade,
  5,
  'Ohne Schulart gilt die fruehestmoegliche Einfuehrung (Oberschule 5 statt Gymnasium 6)'
)
assert.deepEqual(result.priorThemes, [], 'Andere Themen derselben Klassenstufe sind nicht automatisch bekannt')

result = context(['Natürliche Zahlen'])
assert.equal(result.grade, 5)

result = context(['Ganze Zahlen'])
assert.equal(result.grade, 7)

result = context(['SSS'], { schoolType: 'Gymnasium' })
assert.equal(result.grade, 6)

for (const theme of ['Parameterform quadratischer Funktionen', 'Gemischte Darstellungsformen']) {
  result = context([theme], { schoolType: 'Gymnasium' })
  assert.equal(result.grade, 9, theme + ' gehört bei quadratischen Funktionen in Klasse 9')
}

result = context(['Parameterform'], { schoolType: 'Gymnasium' })
assert.equal(result.grade, 11, 'Die Parameterform von Ebenen darf nicht mit der Parabelform kollidieren')

result = context(['Negative Zahlen'])
let prior = keys(result.priorThemes)
assert.equal(result.grade, 7)
for (const theme of ['Addition', 'Bruchrechnung', 'Dezimalzahlen']) {
  assert.ok(prior.has(generator.normalizeTag(theme)), theme + ' muss vor Klasse 7 in allen plausiblen Pfaden liegen')
}
assert.ok(!prior.has(generator.normalizeTag('Algebra')), 'Ein Thema aus Klasse 7 ist noch kein Vorkenntnis')

result = context(['Addition'], { grade: 6 })
prior = keys(result.priorThemes)
assert.ok(prior.has('dezimalzahlen'))
assert.ok(!prior.has('bruchrechnung'), 'Bruchrechnung liegt im Gymnasium erst in Klasse 6')
assert.ok(!prior.has('negative zahlen'))

result = context(['Addition'], { grade: 7 })
prior = keys(result.priorThemes)
assert.ok(prior.has('bruchrechnung'), 'Bruchrechnung liegt in beiden plausiblen Pfaden vor Klasse 7')
assert.ok(!prior.has('negative zahlen'))

result = context(['Addition'], { grade: 6, schoolType: 'Oberschule' })
assert.equal(result.schoolType, 'oberschule')
assert.ok(keys(result.priorThemes).has('bruchrechnung'), 'Mit expliziter Oberschule gilt deren eigener Pfad')

result = context(['Addition'], { grade: 9, schoolType: 'Oberschule' })
assert.ok(
  !keys(result.priorThemes).has('baumdiagramm'),
  'Ein nur im RS-Zweig belegtes Thema ist bei unbekanntem Oberschulzweig kein sicheres Vorwissen'
)

result = context(['Addition'], { grade: 6, schoolType: 'Gymnasium' })
assert.equal(result.schoolType, 'gymnasium')
assert.ok(!keys(result.priorThemes).has('bruchrechnung'), 'Im Gymnasium ist Bruchrechnung in Klasse 6 noch aktuell')

result = context(['Ableitungen'], { schoolType: 'Berufliches Gymnasium' })
assert.equal(result.schoolType, 'bgy')
assert.equal(result.grade, 12)
prior = keys(result.priorThemes)
assert.ok(prior.has('logarithmen'), 'Der BGY-Pfad nimmt BGY-Themen frueherer Jahrgaenge auf')
assert.ok(prior.has('addition'), 'Der BGY-Pfad nimmt Oberschul-Voraussetzungen auf')

result = context(['Addition'], { grade: 13, schoolType: 'bgy' })
assert.ok(
  !keys(result.priorThemes).has('ableitungen'),
  'Ein Thema aus 12/13 ist auch in Klasse 13 noch nicht sicher abgeschlossen'
)

result = context(['Negative Zahlen'], { grade: 5 })
assert.equal(result.grade, 5)
assert.equal(result.gradeSource, 'explicit')
assert.deepEqual(result.priorThemes, [])
assert.deepEqual(result.allowedThemes, ['Negative Zahlen'], 'Beobachtete Themen bleiben trotz Klassenkonflikt erlaubt')
assert.deepEqual(result.gradeConflicts, ['Negative Zahlen'])

result = context(['Nicht im Lehrplan'])
assert.equal(result.grade, null)
assert.equal(result.gradeSource, 'unavailable')
assert.deepEqual(result.priorThemes, [])
assert.deepEqual(result.allowedThemes, ['Nicht im Lehrplan'])
assert.deepEqual(result.unmappedObservedThemes, ['Nicht im Lehrplan'])

result = context(['Vierfeldertafeln'])
assert.equal(result.grade, null, 'Ein nur im BGY belegtes Thema darf ohne Schulart keine Klasse freischalten')
assert.deepEqual(result.priorThemes, [])
assert.deepEqual(result.unmappedObservedThemes, ['Vierfeldertafeln'])

const addition = context(['Addition'])
const safeAddition = generator.filterTasks(catalog, {
  themes: ['Addition'],
  allowedThemes: addition.allowedThemes,
  curriculumThemes: addition.curriculumThemes,
})
assert.ok(safeAddition.length >= 4)
assert.ok(safeAddition.every(task => task.topics.every(topic =>
  keys(addition.allowedThemes).has(generator.normalizeTag(generator.canonicalTopic(topic)))
)), 'Unbeobachtete aktuelle, spaetere und unbekannte Katalog-Tags bleiben ausgeschlossen')

const synthetic = {
  schema: generator.catalogSchema,
  version: generator.catalogVersion,
  curriculum: catalog.curriculum,
  tasks: [{
    id: 'synthetic/Aufgabe_0001.md',
    url: 'https://raw.githubusercontent.com/MINT-the-GAP/Aufgabensammlung/refs/heads/main/synthetic/Aufgabe_0001.md',
    title: 'Unbekanntes Co-Tag',
    tags: ['Addition', 'Nicht katalogisiert'],
    topics: ['Addition', 'Nicht katalogisiert'],
    difficulty: 1,
    network: 1,
    operator: 'berechnen',
  }],
}
assert.equal(generator.filterTasks(synthetic, {
  themes: ['Addition'],
  allowedThemes: ['Addition'],
  curriculumThemes: ['Addition'],
}).length, 0, 'Auch unbekannte Co-Tags muessen explizit erlaubt sein')
assert.equal(generator.filterTasks(synthetic, {
  themes: ['Addition'],
  allowedThemes: ['Addition', 'Nicht katalogisiert'],
  curriculumThemes: ['Addition'],
}).length, 1, 'Ein beobachtetes unbekanntes Tag bleibt explizit erlaubt')

assert.throws(
  () => generator.validateCurriculum({ ...catalog.curriculum, version: 2 }),
  error => error.code === 'INVALID_CURRICULUM'
)
assert.throws(
  () => generator.deriveCurriculumContext({
    schema: generator.catalogSchema,
    version: generator.catalogVersion,
    tasks: catalog.tasks,
  }, { observedThemes: ['Addition'] }),
  error => error.code === 'CURRICULUM_MISSING'
)

const schleswigHolstein = catalog.curricula['DE-SH']
const shVectors = generator.resolveCurriculumSelection(catalog, 'DE-SH', {
  schoolType: 'gymnasium', grade: 11, schoolYear: 2026, areas: ['vektoren'],
})
assert.ok(generator.filterTasks(catalog, { ...shVectors, themes: ['Vektorgerade'] }).length >= 5)
assert.deepEqual(schleswigHolstein, buildSchleswigHolsteinCurriculum())
assert.ok(Object.isFrozen(schleswigHolstein.programs))
const taskIds = new Set(catalog.tasks.map(task => task.id))
for (const program of Object.values(schleswigHolstein.programs)) {
  for (const edition of program.editions) {
    assert.ok(Object.hasOwn(schleswigHolstein.sources, edition.source) && edition.pages)
    for (let year = 1; year <= program.lastGrade - program.firstGrade + 1; year++) {
      assert.ok(edition.bands.some(band => band.start <= year && band.end >= year), 'Jahrgang ohne Lehrplan')
    }
    for (const band of edition.bands) {
      assert.ok((band.taskIds || []).every(id => taskIds.has(id)), 'Grundschulaufgabe fehlt im Katalog')
    }
  }
}

function regional(schoolType, grade, settings) {
  return generator.resolveCurriculumSelection(catalog, 'DE-SH', { schoolType, grade, schoolYear: 2026, ...settings })
}

assert.deepEqual(generator.curriculumGradeOptions(catalog, 'DE-SH', 'grundschule').map(option => option.id), ['1', '2', '3', '4'])
assert.equal(regional('gemeinschaftsschule', 11), null)
assert.equal(regional('gemeinschaftsschule-oberstufe', 11).bands[0], 'Einführungsphase')
assert.equal(regional('gymnasium-g8', 10).bands[0], 'Einführungsphase')
assert.match(regional('gymnasium-g8', 6, { schoolYear: 2025 }).bands.join(', '), /Jahrgänge 6–9/)
assert.equal(regional('bgy', 10), null)
assert.match(regional('bgy', 13, { schoolYear: 2024 }).source.title, /2021/)
assert.match(regional('bgy', 13, { schoolYear: 2025 }).source.title, /2026/)
assert.match(regional('grundschule', 4).source.title, /2018/)
assert.match(regional('grundschule', 4, { schoolYear: 2027 }).source.title, /2024/)
assert.match(regional('gemeinschaftsschule', 9).source.title, /2014/)
assert.match(regional('gemeinschaftsschule', 7).source.title, /2024/)
assert.match(regional('gymnasium', 13).source.title, /2024/)
assert.ok(regional('gemeinschaftsschule', 7).needsLevel)
assert.deepEqual(regional('gemeinschaftsschule', 7).allowedThemes, [])

const esa = regional('gemeinschaftsschule', 8, { level: 'esa', areas: ['lineare-funktionen', 'gleichungssysteme', 'exponential'] })
const msa = regional('gemeinschaftsschule', 8, { level: 'msa', areas: ['lineare-funktionen', 'gleichungssysteme', 'exponential'] })
assert.ok(esa.allowedThemes.includes('lineare funktionen'))
assert.ok(!esa.allowedThemes.includes('gleichungssysteme'))
assert.ok(msa.allowedThemes.includes('gleichungssysteme'))
assert.ok(!msa.allowedThemes.includes('logarithmen'))
assert.ok(msa.allowedThemes.includes('bruchrechnung'), 'Vollständig früherer Jahrgangsbereich ist freigegeben')
assert.ok(!regional('gemeinschaftsschule', 8, { level: 'msa' }).allowedThemes.includes('lineare funktionen'))

const upperAreas = ['binomial', 'hypergeometrisch', 'vektorprodukt', 'normalverteilung']
const ga = regional('gymnasium', 12, { level: 'ga', areas: upperAreas })
const ea = regional('gymnasium', 12, { level: 'ea', areas: upperAreas })
assert.ok(ga.allowedThemes.includes('binomialverteilung'))
assert.ok(ga.allowedThemes.includes('hypergeometrische verteilung'))
assert.ok(ga.allowedThemes.includes('vektorprodukt'))
assert.ok(!ga.allowedThemes.includes('normalverteilung'))
assert.ok(ea.allowedThemes.includes('normalverteilung'))
assert.ok(!regional('gymnasium', 12, { schoolYear: 2024, level: 'ga', areas: upperAreas }).allowedThemes.includes('vektorprodukt'))

const beginning = regional('grundschule', 2, { areas: ['grundrechenarten'] })
const primaryTasks = generator.filterTasks(catalog, {
  themes: ['Addition'],
  allowedThemes: beginning.allowedThemes,
  taskIds: beginning.taskIds,
})
assert.ok(primaryTasks.length >= 2 && primaryTasks.every(task => beginning.taskIds.includes(task.id)))
assert.ok(!primaryTasks.some(task => task.id.endsWith('/Aufgabe_0063.md')), 'Großer Zahlenraum bleibt ausgeschlossen')
assert.throws(
  () => generator.selectTasks(catalog, {
    themes: ['Addition'], allowedThemes: beginning.allowedThemes,
    taskIds: beginning.taskIds, count: primaryTasks.length + 1, strictCount: true,
  }),
  { code: 'INSUFFICIENT_TASKS' }
)

const hamburg = catalog.curricula['DE-HH']
assert.deepEqual(hamburg, buildHamburgCurriculum())
assert.ok(Object.isFrozen(hamburg.programs))
const hamburgGrade = (schoolType, grade, settings) =>
  generator.resolveCurriculumSelection(catalog, 'DE-HH', { schoolType, grade, schoolYear: 2026, ...settings })
for (const [schoolType, school] of Object.entries(hamburg.schools)) {
  for (const option of generator.curriculumGradeOptions(catalog, 'DE-HH', schoolType)) {
    const selection = hamburgGrade(schoolType, option.id, { level: 'ea' })
    assert.ok(selection.bands.length && selection.source.pages, school.label + ' ' + option.label)
    assert.ok((selection.taskIds || []).every(id => taskIds.has(id)), 'Hamburger Grundschulaufgabe fehlt')
  }
}
assert.equal(hamburgGrade('grundschule', 2, { schoolYear: 2023 }), null)
assert.equal(hamburgGrade('gymnasium', 13), null)
assert.match(hamburgGrade('stadtteilschule', 11).bands[0], /Vorstufe/)
assert.match(hamburgGrade('bgy', 11).bands[0], /Vorstufe/)
assert.match(hamburgGrade('stadtteilschule', 12).bands[0], /S1\/S2/)
assert.match(hamburgGrade('gymnasium', 11).bands[0], /S1\/S2/)
assert.match(hamburgGrade('bgy', 13).bands[0], /S3\/S4/)
assert.deepEqual(hamburgGrade('stadtteilschule', 5).levelOptions.map(option => option.id), ['ga', 'ea'])
assert.deepEqual(hamburgGrade('stadtteilschule', 9).levelOptions.map(option => option.id), ['esa', 'msa', 'ahr'])
assert.ok(hamburgGrade('stadtteilschule', 5, { level: 'ea', areas: ['negative-zahlen'] }).allowedThemes.includes('negative zahlen'))
assert.ok(!hamburgGrade('stadtteilschule', 5, { level: 'ga', areas: ['negative-zahlen'] }).allowedThemes.includes('negative zahlen'))

const hamburgLower = { areas: ['lineare-funktionen', 'gleichungssysteme', 'quadratik', 'wachstum-erkennen'] }
assert.ok(hamburgGrade('stadtteilschule', 8, { level: 'msa', ...hamburgLower }).allowedThemes.includes('lineare funktionen'))
assert.ok(!hamburgGrade('stadtteilschule', 8, { level: 'msa', ...hamburgLower }).allowedThemes.includes('gleichungssysteme'))
assert.ok(!hamburgGrade('stadtteilschule', 9, { level: 'esa', ...hamburgLower }).allowedThemes.includes('gleichungssysteme'))
assert.ok(hamburgGrade('stadtteilschule', 9, { level: 'msa', ...hamburgLower }).allowedThemes.includes('gleichungssysteme'))
assert.ok(!hamburgGrade('stadtteilschule', 9, { level: 'msa', ...hamburgLower }).allowedThemes.includes('periodizitat'))
assert.ok(hamburgGrade('stadtteilschule', 9, { level: 'ahr', ...hamburgLower }).allowedThemes.includes('periodizitat'))
assert.ok(!hamburgGrade('stadtteilschule', 9, { level: 'ahr', ...hamburgLower }).allowedThemes.includes('logarithmen'))
assert.ok(hamburgGrade('stadtteilschule', 11, { areas: ['exponential'] }).allowedThemes.includes('logarithmen'))

const hamburgUpper = { areas: ['binomial', 'testverfahren', 'analytische-geometrie', 'lineare-algebra'] }
assert.ok(hamburgGrade('gymnasium', 12, { level: 'ga', ...hamburgUpper }).allowedThemes.includes('binomialverteilung'))
assert.ok(!hamburgGrade('gymnasium', 12, { level: 'ga', ...hamburgUpper }).allowedThemes.includes('normalverteilung'))
assert.ok(hamburgGrade('gymnasium', 12, { level: 'ea', ...hamburgUpper }).allowedThemes.includes('normalverteilung'))
assert.ok(!hamburgGrade('gymnasium', 12, { level: 'ea', ...hamburgUpper }).allowedThemes.includes('matrizen'))
assert.ok(hamburgGrade('gymnasium', 12, { level: 'ea', areas: ['lineare-algebra'] }).allowedThemes.includes('matrizen'))
assert.ok(!hamburgGrade('gymnasium', 12, { level: 'ea' }).allowedThemes.includes('binomialverteilung'))
assert.ok(hamburgGrade('gymnasium', 11, { level: 'ga', areas: ['binomial'] }).allowedThemes.includes('binomialverteilung'))

const hamburgFirst = hamburgGrade('grundschule', 1, { areas: ['grundrechenarten'] })
const hamburgFirstTasks = generator.filterTasks(catalog, {
  allowedThemes: hamburgFirst.allowedThemes, taskIds: hamburgFirst.taskIds,
})
assert.equal(hamburgFirstTasks.length, 6, 'Klasse 1 erhält die sechs geprüften Zahlenstrahl-Aufgaben im Zahlenraum bis 20')
assert.ok(!hamburgGrade('grundschule', 3).taskIds.some(id => id.endsWith('/Aufgabe_0022.md')))
assert.ok(hamburgGrade('grundschule', 4).taskIds.some(id => id.endsWith('/Aufgabe_0022.md')))

const niedersachsen = catalog.curricula['DE-NI']
assert.deepEqual(niedersachsen, buildNiedersachsenCurriculum())
assert.ok(Object.isFrozen(niedersachsen.schools.oberschule.branches))
const niGrade = (schoolType, grade, settings) =>
  generator.resolveCurriculumSelection(catalog, 'DE-NI', { schoolType, grade, schoolYear: 2026, ...settings })
const niOptions = (schoolType, branch) =>
  generator.curriculumGradeOptions(catalog, 'DE-NI', schoolType, branch).map(option => Number(option.id))

for (const [schoolType, school] of Object.entries(niedersachsen.schools)) {
  for (const curriculum of school.branches || [school]) {
    const grades = niOptions(schoolType, curriculum.id)
    assert.ok(grades.length)
    assert.equal(new Set(grades).size, grades.length)
    for (const grade of grades) {
      const settings = { branch: curriculum.id }
      const selection = niGrade(schoolType, grade, settings)
      assert.ok(selection.bands.length && selection.areas.length && selection.source.pages)
      assert.ok((selection.taskIds || []).every(id => taskIds.has(id)), 'Niedersächsische Grundschulaufgabe fehlt')
      for (const { id } of selection.levelOptions) assert.equal(niGrade(schoolType, grade, { ...settings, level: id }).needsLevel, false)
    }
  }
}
assert.deepEqual(niOptions('kgs'), [])
assert.deepEqual(niOptions('kgs', 'oberstufe'), [11, 12, 13])
assert.deepEqual(niOptions('oberschule', 'gemeinsam'), [5, 6])
assert.deepEqual(niOptions('oberschule', 'z'), [6, 7, 8, 9, 10])
assert.equal(niGrade('oberschule', 8), null)
assert.equal(niGrade('bgy', 12, { branch: 'unbekannt' }), null)
assert.match(niGrade('kgs', 8, { branch: 'gemeinsam' }).source.title, /Integrierte Gesamtschule/)
assert.match(niGrade('kgs', 8, { branch: 'gymnasialer-kurs' }).source.title, /Gymnasium 5–10/)
assert.match(niGrade('oberschule', 8, { branch: 'g' }).source.title, /Hauptschule.*2021/)
assert.match(niGrade('oberschule', 8, { branch: 'e' }).source.title, /Realschule.*2020/)
assert.equal(niGrade('hauptschule', 8).needsLevel, false)
assert.deepEqual(niGrade('hauptschule', 9).levelOptions.map(option => option.id), ['g', 'e'])
assert.ok(niGrade('igs', 7).needsLevel)
assert.equal(niGrade('igs', 6).needsLevel, false)
assert.match(niGrade('igs', 11).bands[0], /Einführungsphase/)
assert.equal(niGrade('igs', 11).needsLevel, false)
assert.deepEqual(niGrade('gymnasium', 12).levelOptions.map(option => option.id), ['ga', 'ea'])
assert.deepEqual(niGrade('gymnasium', 12).bands, niGrade('gymnasium', 13).bands)

const igsSelected = { areas: ['baumdiagramm', 'lineare-funktionen'] }
const igsG = niGrade('igs', 8, { ...igsSelected, level: 'g' })
const igsE = niGrade('igs', 8, { ...igsSelected, level: 'e' })
assert.ok(igsG.allowedThemes.includes('lineare funktionen'))
assert.ok(!igsG.allowedThemes.includes('baumdiagramm'))
assert.ok(igsE.allowedThemes.includes('baumdiagramm'))
assert.ok(!niGrade('igs', 8, { level: 'e' }).allowedThemes.includes('lineare funktionen'))
const niUpper = { areas: ['vektoren', 'vektorprodukt', 'matrizen', 'binomial', 'normalverteilung'] }
const niTechEa = niGrade('bgy', 13, { ...niUpper, branch: 'technik', level: 'ea' })
assert.ok(niTechEa.allowedThemes.includes('vektorprodukt'))
assert.ok(generator.filterTasks(catalog, {
  ...niGrade('bgy', 13, { areas: ['vektorprodukt'], branch: 'technik', level: 'ea' }), themes: ['Vektorprodukt'],
}).length > 0)
assert.ok(generator.filterTasks(catalog, {
  ...niGrade('gymnasium', 5, { areas: ['koordinaten'] }), themes: ['Koordinatensystem'],
}).length > 0)
assert.ok(!niTechEa.allowedThemes.includes('matrizen'))
assert.ok(!niGrade('bgy', 13, { ...niUpper, branch: 'technik', level: 'ga' }).allowedThemes.includes('vektorprodukt'))
assert.ok(niGrade('bgy', 13, { ...niUpper, branch: 'wirtschaft', level: 'ga' }).allowedThemes.includes('matrizen'))
assert.ok(niGrade('bgy', 13, { ...niUpper, branch: 'gesundheit-soziales', level: 'ga' }).allowedThemes.includes('matrizen'))
assert.ok(!niGrade('gymnasium', 12, { ...niUpper, level: 'ga' }).allowedThemes.includes('normalverteilung'))
assert.ok(niGrade('gymnasium', 12, { ...niUpper, level: 'ea' }).allowedThemes.includes('normalverteilung'))
assert.ok(!niGrade('gymnasium', 13, { level: 'ea' }).allowedThemes.includes('binomialverteilung'))

for (const schoolYear of [2025, 2026, 2027]) {
  for (const grade of [1, 2, 3, 4]) assert.match(niGrade('grundschule', grade, { schoolYear }).source.title, /2025/)
}
const niPrimary = niGrade('grundschule', 1, { areas: ['rechnen'] })
assert.equal(generator.filterTasks(catalog, { allowedThemes: niPrimary.allowedThemes, taskIds: niPrimary.taskIds }).length, 6)
assert.ok(!niGrade('grundschule', 3).taskIds.some(id => id.endsWith('/Aufgabe_0022.md')))
assert.ok(niGrade('grundschule', 4).taskIds.some(id => id.endsWith('/Aufgabe_0022.md')))
assert.ok(!niGrade('grundschule', 4).taskIds.some(id => /Aufgabe_00(72|73|74|78|79|80|81)\.md$/.test(id)))

const bremen = catalog.curricula['DE-HB']
assert.deepEqual(bremen, buildBremenCurriculum())
assert.ok(Object.isFrozen(bremen.programs.obs.editions))
const hbGrade = (schoolType, grade, settings) =>
  generator.resolveCurriculumSelection(catalog, 'DE-HB', { schoolType, grade, schoolYear: 2026, ...settings })

for (const [schoolType, school] of Object.entries(bremen.schools)) {
  for (const profile of school.branches || [school]) {
    const options = generator.curriculumGradeOptions(catalog, 'DE-HB', schoolType, profile.id)
    assert.ok(options.length)
    for (const option of options) {
      for (const schoolYear of [2025, 2027, 2032]) {
        const selection = hbGrade(schoolType, option.id, { schoolYear, branch: profile.id })
        assert.ok(selection.bands.length && selection.areas.length && selection.source.pages, school.label + ' ' + option.label)
        assert.ok((selection.taskIds || []).every(id => taskIds.has(id)), 'Bremer Grundschulaufgabe fehlt')
      }
    }
  }
}

for (const [schoolType, former, lastGrade] of [['oberschule', /2010/, 10], ['gymnasium', /2006/, 9]]) {
  for (let grade = 5; grade <= lastGrade; grade++) {
    const changeYear = 2027 + grade - 5
    assert.match(hbGrade(schoolType, grade, { schoolYear: changeYear - 1 }).source.title, former)
    assert.match(hbGrade(schoolType, grade, { schoolYear: changeYear }).source.title, /2026/)
  }
}
assert.equal(hbGrade('oberschule', 6, { schoolYear: 2028 }).levelOptions.length, 0)
assert.deepEqual(hbGrade('oberschule', 7).levelOptions.map(option => option.id), ['g', 'e'])
assert.ok(hbGrade('oberschule', 10).needsLevel)
assert.match(hbGrade('oberschule', 11).bands[0], /Einführungsphase/)
assert.equal(hbGrade('oberschule', 11).needsLevel, false)
assert.match(hbGrade('gymnasium', 10).bands[0], /Einführungsphase/)
assert.equal(hbGrade('gymnasium', 13), null)
assert.equal(hbGrade('bgy', 10, { branch: 'technik' }), null)
assert.equal(hbGrade('bgy', 12), null)
for (const branch of ['technik', 'wirtschaft', 'gesundheit-soziales']) {
  assert.deepEqual(hbGrade('bgy', 12, { branch }).levelOptions.map(option => option.id), ['ga', 'ea'])
}
assert.deepEqual(hbGrade('bgy', 12, { branch: 'gestaltung' }).levelOptions.map(option => option.id), ['ga'])
assert.ok(hbGrade('bgy', 12, { branch: 'gestaltung', level: 'ea' }).needsLevel)

const hbLower = { areas: ['lineare-gleichungen', 'baumdiagramm'] }
assert.ok(!hbGrade('oberschule', 8, { ...hbLower, level: 'g' }).allowedThemes.includes('aquivalenzumformung'))
assert.ok(hbGrade('oberschule', 8, { ...hbLower, level: 'e' }).allowedThemes.includes('aquivalenzumformung'))
assert.ok(!hbGrade('oberschule', 8, { ...hbLower, level: 'g', schoolYear: 2030 }).allowedThemes.includes('baumdiagramm'))
assert.ok(hbGrade('oberschule', 8, { ...hbLower, level: 'e', schoolYear: 2030 }).allowedThemes.includes('baumdiagramm'))

const hbUpper = { branch: 'technik', areas: ['binomial', 'normalverteilung', 'parameterschaetzung', 'hypothesentests'] }
const hbGrundkurs = hbGrade('bgy', 12, { ...hbUpper, level: 'ga' })
assert.ok(hbGrundkurs.allowedThemes.includes('binomialverteilung'))
assert.ok(!hbGrundkurs.allowedThemes.includes('normalverteilung'))
const hbLeistungskurs = hbGrade('bgy', 13, { ...hbUpper, level: 'ea' })
assert.ok(hbLeistungskurs.allowedThemes.includes('normalverteilung'))
assert.ok(hbLeistungskurs.allowedThemes.includes('konfidenzintervall'))
assert.ok(!hbLeistungskurs.allowedThemes.includes('hypothesentest'))
assert.ok(hbGrade('bgy', 13, { ...hbUpper, level: 'ea', areas: ['hypothesentests'] }).allowedThemes.includes('hypothesentest'))
assert.ok(!hbGrade('bgy', 13, { ...hbUpper, level: 'ea', areas: [] }).allowedThemes.includes('binomialverteilung'))
const hbGeometry = hbGrade('gymnasium', 11, { level: 'ga', areas: ['lineare-algebra', 'analytische-geometrie'] })
assert.ok(hbGeometry.allowedThemes.includes('ubergangsmatrix'))
assert.ok(!hbGeometry.allowedThemes.includes('vektorprodukt'))
assert.ok(hbGrade('gymnasium', 11, { level: 'ga', areas: ['analytische-geometrie'] }).allowedThemes.includes('vektorprodukt'))

for (const grade of [1, 2, 3, 4]) {
  assert.match(hbGrade('grundschule', grade, { schoolYear: 2024 + grade }).source.title, /2025/)
  if (grade > 1) assert.match(hbGrade('grundschule', grade, { schoolYear: 2023 + grade }).source.title, /2004/)
}
const hbFirst = hbGrade('grundschule', 1, { areas: ['rechnen'] })
assert.equal(generator.filterTasks(catalog, { allowedThemes: hbFirst.allowedThemes, taskIds: hbFirst.taskIds }).length, 6)
const hbWrittenDivision = id => id.endsWith('/Aufgabe_0072.md')
assert.ok(hbGrade('grundschule', 4, { schoolYear: 2027 }).taskIds.some(hbWrittenDivision))
assert.ok(!hbGrade('grundschule', 4, { schoolYear: 2028 }).taskIds.some(hbWrittenDivision))
assert.ok(!hbGrade('grundschule', 3).taskIds.some(id => id.endsWith('/Aufgabe_0022.md')))

const mecklenburgVorpommern = catalog.curricula['DE-MV']
assert.deepEqual(mecklenburgVorpommern, buildMecklenburgVorpommernCurriculum())
assert.ok(Object.isFrozen(mecklenburgVorpommern.programs.primar.editions))
const mvGrade = (schoolType, grade, settings) =>
  generator.resolveCurriculumSelection(catalog, 'DE-MV', { schoolType, grade, schoolYear: 2026, ...settings })
const mvOptions = (schoolType, branch) =>
  generator.curriculumGradeOptions(catalog, 'DE-MV', schoolType, branch).map(option => Number(option.id))

for (const [schoolType, school] of Object.entries(mecklenburgVorpommern.schools)) {
  for (const profile of school.branches || [school]) {
    const grades = mvOptions(schoolType, profile.id)
    assert.ok(grades.length)
    assert.equal(new Set(grades).size, grades.length)
    for (const grade of grades) {
      for (const schoolYear of [2024, 2026, 2027, 2030]) {
        const selection = mvGrade(schoolType, grade, { schoolYear, branch: profile.id })
        assert.ok(selection.bands.length && selection.areas.length && selection.source.pages)
        const available = (selection.taskIds || []).concat(selection.areas.flatMap(entry => entry.taskIds || []))
        assert.ok(available.every(id => taskIds.has(id)), 'Grundschulaufgabe aus Mecklenburg-Vorpommern fehlt')
      }
    }
  }
}

for (const grade of [1, 2, 3, 4]) {
  assert.match(mvGrade('grundschule', grade, { schoolYear: 2023 + grade }).source.title, /2024/)
  if (grade > 1) assert.match(mvGrade('grundschule', grade, { schoolYear: 2022 + grade }).source.title, /2004/)
}
for (const grade of [5, 6]) {
  assert.match(mvGrade('orientierungsstufe', grade, { schoolYear: 2025 }).source.title, /2020/)
  assert.match(mvGrade('orientierungsstufe', grade).source.title, /2026/)
}
assert.ok(!mvGrade('orientierungsstufe', 6, { schoolYear: 2025 }).areas.some(entry => entry.id === 'proportional'))
assert.ok(mvGrade('orientierungsstufe', 6).areas.some(entry => entry.id === 'proportional'))

for (const [schoolType, branch] of [['regionalschule', 'mittlere-reife'], ['gymnasium'], ['kgs', 'gymnasial']]) {
  for (const grade of [7, 8, 9, 10]) {
    const changeYear = 2027 + grade - 7
    assert.match(mvGrade(schoolType, grade, { branch, schoolYear: changeYear - 1 }).source.title, /2019/)
    assert.match(mvGrade(schoolType, grade, { branch, schoolYear: changeYear }).source.title, /2026/)
  }
}
assert.deepEqual(mvOptions('regionalschule', 'berufsreife'), [7, 8, 9])
assert.deepEqual(mvOptions('igs', 'gymnasialkurs'), [7, 8, 9])
assert.deepEqual(mvOptions('igs', 'untere-ebene'), [7, 8, 9])
assert.deepEqual(mvOptions('igs', 'mittlere-reife'), [10])
assert.deepEqual(mvOptions('igs', 'gymnasial'), [10, 11, 12])
assert.match(mvGrade('igs', 10, { branch: 'gymnasial', schoolYear: 2029 }).source.title, /2019/)
assert.match(mvGrade('igs', 10, { branch: 'gymnasial', schoolYear: 2030 }).source.title, /2026/)
assert.match(mvGrade('igs', 10, { branch: 'mittlere-reife', schoolYear: 2030 }).source.title, /Regionale Schule.*2026/)
assert.match(mvGrade('gymnasium', 10).bands[0], /Einführungsphase/)
assert.equal(mvGrade('gymnasium', 10).needsLevel, false)
assert.deepEqual(mvGrade('gymnasium', 11).levelOptions.map(option => option.id), ['ga', 'ea'])
assert.match(mvGrade('bgy', 11).bands[0], /Einführungsphase/)
assert.match(mvGrade('abendgymnasium', 12).bands[0], /Qualifikationsphase/)
assert.deepEqual(mvOptions('fachoberschule'), [12])

const mvRegionalAreas = { areas: ['lgs-grafisch', 'gleichungssysteme', 'quadratisch'] }
const mvBR = mvGrade('regionalschule', 9, { ...mvRegionalAreas, branch: 'berufsreife' })
const mvMR = mvGrade('regionalschule', 9, { ...mvRegionalAreas, branch: 'mittlere-reife' })
assert.ok(mvBR.allowedThemes.includes('gleichungssysteme'))
assert.ok(!mvBR.allowedThemes.includes('einsetzungsverfahren'))
assert.ok(!mvBR.allowedThemes.includes('quadratische funktionen'))
assert.ok(mvMR.allowedThemes.includes('einsetzungsverfahren'))
assert.ok(mvMR.allowedThemes.includes('quadratische funktionen'))
assert.ok(!mvGrade('igs', 8, { schoolYear: 2028, branch: 'basiskurs', areas: ['baumdiagramm'] }).allowedThemes.includes('baumdiagramm'))
assert.ok(mvGrade('igs', 8, { schoolYear: 2028, branch: 'erweiterungskurs', areas: ['baumdiagramm'] }).allowedThemes.includes('baumdiagramm'))

const mvUpperAreas = { areas: ['ableitungen', 'kettenregel', 'normalverteilung', 'matrizen', 'binomial'] }
const mvGA = mvGrade('bgy', 12, { ...mvUpperAreas, level: 'ga' })
const mvEA = mvGrade('bgy', 12, { ...mvUpperAreas, level: 'ea' })
assert.ok(mvGA.allowedThemes.includes('binomialverteilung'))
for (const topic of ['kettenregel', 'normalverteilung', 'matrizen']) {
  assert.ok(!mvGA.allowedThemes.includes(topic))
  assert.ok(mvEA.allowedThemes.includes(topic))
}
const mvMixedAreas = mvGrade('bgy', 12, { areas: ['kettenregel', 'binomial'], level: 'ea' })
for (const theme of ['Kettenregel', 'Binomialverteilung']) {
  assert.ok(generator.filterTasks(catalog, { ...mvMixedAreas, themes: [theme] }).length > 0)
}
assert.ok(generator.filterTasks(catalog, {
  ...mvGrade('bgy', 12, { areas: ['vektorprodukt'], level: 'ea' }), themes: ['Vektorprodukt'],
}).length > 0)

const mvPrimary = mvGrade('grundschule', 1, { areas: ['rechnen'] })
assert.equal(generator.filterTasks(catalog, { allowedThemes: mvPrimary.allowedThemes, taskIds: mvPrimary.taskIds }).length, 6)
const writtenDivision = id => id.endsWith('/Aufgabe_0072.md')
assert.ok(!mvGrade('grundschule', 3, { areas: ['schriftliche-division'] }).taskIds.some(writtenDivision))
assert.ok(!mvGrade('grundschule', 4, { schoolYear: 2027, areas: ['rechnen'] }).taskIds.some(writtenDivision))
assert.ok(mvGrade('grundschule', 4, { schoolYear: 2027, areas: ['schriftliche-division'] }).taskIds.some(writtenDivision))
assert.ok(mvGrade('grundschule', 4, { schoolYear: 2026, areas: ['schriftliche-division'] }).taskIds.some(writtenDivision))

assert.deepEqual(catalog.curricula['DE-BB'], buildBrandenburgCurriculum())
const bbGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-BB', { schoolType, grade, schoolYear: 2026, ...settings })

for (let grade = 1; grade <= 10; grade++) {
  const schoolType = grade <= 6 ? 'grundschule' : 'gymnasium'
  assert.match(bbGrade(schoolType, grade, { schoolYear: 2023 }).source.title,
    [1, 2, 7, 8].includes(grade) ? /2023/ : /2015/)
  for (const schoolYear of [2024, 2025]) {
    assert.match(bbGrade(schoolType, grade, { schoolYear }).source.title, /2023/)
  }
}
assert.equal(bbGrade('gesamtschule', 11), null)
assert.match(bbGrade('gesamtschule-gost', 11).bands[0], /Einführungsphase/)
assert.match(bbGrade('gymnasium', 10).bands[0], /Einführungsphase/)
assert.match(bbGrade('gymnasium', 11, { schoolYear: 2023 }).source.title, /2022/)
assert.match(bbGrade('bgy', 13, { schoolYear: 2023 }).source.title, /2018/)
assert.match(bbGrade('bgy', 13, { schoolYear: 2024 }).source.title, /2022/)

assert.ok(bbGrade('oberschule', 7).levelOptions.some(option => option.id === 'klasse'))
assert.match(bbGrade('oberschule', 7, { schoolYear: 2025 }).levelOptions[0].label, /A-Kurs/)
assert.match(bbGrade('oberschule', 7).levelOptions[0].label, /G-Kurs/)
assert.ok(bbGrade('oberschule', 9).needsLevel)
assert.match(bbGrade('oberschule', 9).levelOptions[0].label, /A-Kurs/)
assert.match(bbGrade('oberschule', 10, { schoolYear: 2027 }).levelOptions[1].label, /B-Kurs/)
assert.match(bbGrade('oberschule', 9, { schoolYear: 2027 }).levelOptions[0].label, /G-Kurs/)
assert.match(bbGrade('oberschule', 10, { schoolYear: 2028 }).levelOptions[1].label, /E-Kurs/)
assert.ok(!bbGrade('oberschule', 9, { level: 'a', areas: ['quadratisch'] }).allowedThemes.length)
assert.ok(bbGrade('oberschule', 9, { level: 'b', areas: ['quadratisch'] }).allowedThemes.includes('quadratische funktionen'))
assert.ok(!bbGrade('gesamtschule', 10, { level: 'g', areas: ['logarithmen'] }).allowedThemes.length)
assert.ok(bbGrade('gesamtschule', 10, { level: 'e', areas: ['logarithmen'] }).allowedThemes.includes('logarithmen'))
assert.ok(bbGrade('bgy', 12, { level: 'ga', areas: ['ableitungen'] }).allowedThemes.includes('kettenregel'))
assert.ok(!bbGrade('bgy', 12, { level: 'ea', areas: ['vektoren'] }).allowedThemes.length)
assert.ok(!bbGrade('bgy', 13, { level: 'ga', areas: ['hypothesentests'] }).allowedThemes.length)
assert.ok(bbGrade('bgy', 13, { level: 'ea', areas: ['hypothesentests'] }).allowedThemes.includes('normalverteilung'))

const bbSixth = bbGrade('grundschule', 6, { areas: ['bruchdarstellung', 'schriftliche-division'] })
assert.ok(bbSixth.taskIds.some(writtenDivision))
assert.ok(!bbGrade('grundschule', 4, { areas: ['schriftliche-division'] }).taskIds.some(writtenDivision))
const bbFractionTasks = generator.filterTasks(catalog, {
  themes: ['Bruchrechnung'], allowedThemes: bbSixth.allowedThemes, taskIds: bbSixth.taskIds,
})
assert.ok(bbFractionTasks.length >= 2)
assert.ok(bbFractionTasks.every(task => !task.topics.includes('Addition') && !task.id.endsWith('/Aufgabe_0093.md')))
const bbTaskIds = new Set(catalog.tasks.map(task => task.id))
for (let grade = 1; grade <= 6; grade++) {
  const allTopics = bbGrade('grundschule', grade).areas.map(topic => topic.id)
  const resolved = bbGrade('grundschule', grade, { areas: allTopics })
  assert.ok(resolved.taskIds.every(id => bbTaskIds.has(id)))
}

const berlin = catalog.curricula['DE-BE']
assert.deepEqual(berlin, buildBerlinCurriculum())
const beGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-BE', { schoolType, grade, schoolYear: 2026, ...settings })

for (let grade = 1; grade <= 10; grade++) {
  const schoolType = grade <= 6 ? 'grundschule' : 'gymnasium'
  assert.match(beGrade(schoolType, grade, { schoolYear: 2023 }).source.title, /2015/)
  assert.match(beGrade(schoolType, grade, { schoolYear: 2024 }).source.title,
    [1, 2, 3, 7, 8].includes(grade) ? /2023/ : /2015/)
  assert.match(bbGrade(schoolType, grade, { schoolYear: 2024 }).source.title, /2023/)
  assert.match(beGrade(schoolType, grade, { schoolYear: 2025 }).source.title, /2023/)
}
assert.equal(beGrade('iss', 11), null)
assert.equal(beGrade('gemeinschaftsschule', 11), null)
assert.match(beGrade('iss-gost', 11).bands[0], /Einführungsphase/)
assert.match(beGrade('gemeinschaftsschule-gost', 12, { level: 'ga' }).bands[0], /Kurshalbjahre 1–2/)
assert.match(beGrade('gymnasium', 10).bands[0], /Einführungsphase/)
assert.match(beGrade('gymnasium', 11, { level: 'ga' }).source.title, /^Berlin.*2014/)
assert.match(beGrade('bgy', 13, { level: 'ga' }).bands[0], /Kurshalbjahre 3–4/)

const bePrimary = { areas: ['bruchdarstellung', 'prozentdarstellung'] }
const beSixth = beGrade('grundschule', 6, bePrimary)
assert.deepEqual(beSixth.taskIds, beGrade('gemeinschaftsschule', 6, bePrimary).taskIds)
assert.deepEqual(beSixth.taskIds, beGrade('gymnasium-grundstaendig', 6, bePrimary).taskIds)
assert.ok(!beGrade('grundschule', 5, bePrimary).allowedThemes.includes('prozent'))
assert.equal(generator.filterTasks(catalog, { ...beSixth, themes: ['Prozent'] }).length, 4)
assert.ok(!beSixth.taskIds.some(id => /Prozentrechnung\/(?:Aufgabe_0011|Aufgabe_9900)\.md$/.test(id)))
assert.ok(generator.filterTasks(catalog, { ...beSixth, themes: ['Bruchrechnung'] }).every(task =>
  !task.topics.includes('Addition') && !task.id.endsWith('/Aufgabe_0093.md')))

for (const schoolType of ['iss', 'gemeinschaftsschule']) {
  assert.ok(beGrade(schoolType, 7).needsLevel)
  assert.ok(!beGrade(schoolType, 9, { level: 'gr', areas: ['quadratisch'] }).allowedThemes.length)
  for (const level of ['gr-vertiefung', 'er']) {
    assert.ok(beGrade(schoolType, 9, { level, areas: ['quadratisch'] }).allowedThemes.includes('quadratische funktionen'))
  }
  const histogram = { level: 'er', schoolYear: 2024, areas: ['histogramme'] }
  assert.ok(beGrade(schoolType, 8, histogram).allowedThemes.includes('histogramm'))
  assert.ok(!beGrade(schoolType, 9, histogram).allowedThemes.includes('histogramm'))
}

const beIntro = beGrade('bgy', 11, { areas: ['grafisches-ableiten'] })
const beGraphical = generator.filterTasks(catalog, beIntro)
assert.ok(beGraphical.length > 0)
assert.ok(beGraphical.every(task => task.topics.includes('grafisches Ableiten')))

const beChosenQ = ['ableitungen', 'ableitungen-vertieft', 'funktionen-vertieft', 'binomial']
const beGa = beGrade('bgy', 12, { level: 'ga', areas: beChosenQ })
assert.ok(beGa.allowedThemes.includes('kettenregel'))
assert.ok(!beGa.allowedThemes.includes('quotientenregel'))
assert.ok(!beGa.allowedThemes.includes('binomialverteilung'))
const beEa = beGrade('bgy', 12, { level: 'ea', areas: beChosenQ })
assert.ok(beEa.allowedThemes.includes('quotientenregel'))
assert.ok(!beEa.allowedThemes.includes('binomialverteilung'))
assert.ok(beGrade('bgy', 13, { level: 'ga', areas: ['binomial'] }).allowedThemes.includes('binomialverteilung'))
const derivativeOfRoot = task => task.id.endsWith('/01_Ableitungen/Aufgabe_0012.md')
assert.ok(!generator.filterTasks(catalog, beGa).some(derivativeOfRoot))
assert.ok(generator.filterTasks(catalog, beEa).some(derivativeOfRoot))
const beCommonEa = beGrade('bgy', 12, { level: 'ea', areas: ['ableitungen'] })
assert.ok(!generator.filterTasks(catalog, beCommonEa).some(derivativeOfRoot))

for (const program of Object.values(berlin.programs)) {
  const scopedTasks = Object.values(program.taskIdsByArea || {}).flat()
  assert.ok(scopedTasks.concat(program.excludedTaskIds || []).every(id => bbTaskIds.has(id)))
}

const sachsenAnhalt = catalog.curricula['DE-ST']
assert.deepEqual(sachsenAnhalt, buildSachsenAnhaltCurriculum())
const stGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-ST', { schoolType, grade, schoolYear: 2026, ...settings })
const stGradeOptions = (schoolType, branch) =>
  generator.curriculumGradeOptions(catalog, 'DE-ST', schoolType, branch)
const stTasks = (schoolType, grade, settings, themes) =>
  generator.filterTasks(catalog, { ...stGrade(schoolType, grade, settings), themes })

for (let grade = 1; grade <= 4; grade++) {
  assert.match(stGrade('grundschule', grade, { schoolYear: 2025 }).source.title, /2019/)
  assert.match(stGrade('grundschule', grade, { schoolYear: 2026 }).source.title, /2026/)
}
const stDivision = { areas: ['schriftliche-division'] }
const oldDivision = stTasks('grundschule', 4, { schoolYear: 2025, ...stDivision }, ['Division'])
const revisedDivision = stTasks('grundschule', 4, stDivision, ['Division'])
assert.equal(oldDivision.length, 7)
assert.equal(revisedDivision.length, 3)
assert.ok(oldDivision.every(task => !/Aufgabe_00(?:73|74|86|87)\.md$/.test(task.id)))
assert.ok(stTasks('grundschule', 1, { areas: ['rechnen'] }, ['Addition']).length === 3)
assert.equal(stTasks('grundschule', 1, { areas: ['rechnen'] }, ['Bruchrechnung']).length, 0)
assert.equal(stTasks('grundschule', 2, { areas: ['zahlen'] }, ['Zahlenstrahl']).length, 1)

assert.deepEqual(stGradeOptions('sekundarschule', 'gemeinsam').map(option => option.id), ['5', '6'])
assert.deepEqual(stGradeOptions('sekundarschule', 'hs').map(option => option.id), ['7', '8', '9'])
assert.deepEqual(stGradeOptions('sekundarschule', 'rs').map(option => option.id), ['7', '8', '9', '10'])
assert.equal(stGrade('sekundarschule', 10, { branch: 'hs' }), null)
assert.match(stGrade('sekundarschule', 9, { branch: 'rs', schoolYear: 2027 }).source.title, /2019/)
assert.equal(stTasks('sekundarschule', 9, { branch: 'hs', areas: ['quadratisch'] }).length, 0)
assert.ok(stTasks('sekundarschule', 9, { branch: 'rs', areas: ['quadratisch'] }).length >= 2)

assert.ok(stGrade('gemeinschaftsschule', 7, { branch: 'gemeinsam' }).needsLevel)
assert.ok(stGrade('gemeinschaftsschule', 8, {
  branch: 'gemeinsam', level: 'gymnasial', areas: ['ungleichungen'],
}).allowedThemes.includes('ungleichungen'))
assert.match(stGrade('gemeinschaftsschule', 9, { branch: 'gymnasial' }).source.title, /Gymnasium \(2022\)/)
assert.match(stGrade('gemeinschaftsschule', 13, { branch: 'oberstufe13', level: 'ga' }).bands[0], /12–13/)

assert.equal(stTasks('igs', 9, { branch: 'integriert', level: 'g', areas: ['quadratisch'] }).length, 0)
assert.ok(stTasks('igs', 9, { branch: 'integriert', level: 'e', areas: ['quadratisch'] }).length >= 2)
assert.equal(stGrade('igs', 10, { branch: 'integriert' }).levelOptions.length, 0)
assert.match(stGrade('igs', 10, { branch: 'integriert' }).bands[0], /Realschulabschluss/)
assert.match(stGrade('igs', 11, { branch: 'integriert' }).bands[0], /Einführungsphase/)
assert.match(stGrade('igs', 10, { branch: 'gymnasial' }).bands[0], /Einführungsphase/)
assert.match(stGrade('kgs', 10, { branch: 'gymnasial' }).bands[0], /Einführungsphase/)
assert.match(stGrade('kgs', 10, { branch: 'rs' }).source.title, /Sekundarschule/)
assert.match(stGrade('gymnasium', 12, { level: 'ga' }).bands[0], /11–12/)
assert.match(stGrade('bgy', 11).source.title, /Berufliches Gymnasium \(2022\)/)
assert.match(stGrade('bgy', 13, { level: 'ea' }).bands[0], /12–13/)

const stAnalysis = { areas: ['ableitungen', 'kettenregel', 'normalverteilung'] }
const stGa = stGrade('bgy', 13, { level: 'ga', ...stAnalysis })
const stEa = stGrade('bgy', 13, { level: 'ea', ...stAnalysis })
assert.ok(!stGa.allowedThemes.includes('kettenregel') && !stGa.allowedThemes.includes('normalverteilung'))
assert.ok(stEa.allowedThemes.includes('kettenregel') && stEa.allowedThemes.includes('normalverteilung'))
assert.equal(stTasks('bgy', 13, { level: 'ga', ...stAnalysis }, ['Kettenregel']).length, 0)
assert.ok(stTasks('bgy', 13, { level: 'ea', ...stAnalysis }, ['Kettenregel']).length >= 2)
const needsChainRule = task => task.id.endsWith('/01_Ableitungen/Aufgabe_0029.md')
assert.ok(!generator.filterTasks(catalog, stGa).some(needsChainRule))
assert.ok(generator.filterTasks(catalog, stEa).some(needsChainRule))

for (const program of Object.values(sachsenAnhalt.programs)) {
  const scopedTasks = Object.values(program.taskIdsByArea || {}).flat()
  assert.ok(scopedTasks.concat(program.excludedTaskIds || []).every(id => bbTaskIds.has(id)))
}

const thueringen = catalog.curricula['DE-TH']
assert.deepEqual(thueringen, buildThueringenCurriculum())
const thGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-TH', { schoolType, grade, schoolYear: 2026, ...settings })
const thOptions = (schoolType, branch) => generator.curriculumGradeOptions(catalog, 'DE-TH', schoolType, branch)
const thTasks = (schoolType, grade, settings, themes) =>
  generator.filterTasks(catalog, { ...thGrade(schoolType, grade, settings), themes })

for (const [grade, rollout] of [[1, 2026], [2, 2027], [3, 2026], [4, 2027]]) {
  assert.match(thGrade('grundschule', grade, { schoolYear: rollout - 1 }).source.title, /2010/)
  assert.match(thGrade('grundschule', grade, { schoolYear: rollout }).source.title, /Erprobungsfassung 2026/)
}
for (const [grade, rollout] of [[7, 2026], [8, 2027], [9, 2028], [10, 2029]]) {
  for (const [schoolType, branch, legacy] of [
    ['regelschule', undefined, /2011/],
    ['gemeinschaftsschule', 'sek1', /2011/],
    ['igs', undefined, /2011/],
    ['kgs', 'regelschule', /2011/],
    ['gymnasium', 'regulaer', /2018/],
    ['kgs', 'gymnasium', /2018/],
  ]) {
    assert.match(thGrade(schoolType, grade, { branch, schoolYear: rollout - 1 }).source.title, legacy)
    assert.match(thGrade(schoolType, grade, { branch, schoolYear: rollout }).source.title, /Erprobungsfassung 2026/)
  }
}
assert.match(thGrade('gymnasium', 6, { branch: 'regulaer', schoolYear: 2025 }).source.title, /Entwurfsfassung 2025/)
assert.match(thGrade('gymnasium', 12, { branch: 'regulaer', level: 'ga', schoolYear: 2025 }).source.title, /Entwurfsfassung 2025/)
assert.match(thGrade('gymnasium', 12, { branch: 'regulaer', level: 'ga' }).source.title, /Erprobungsfassung 2026/)
assert.deepEqual(thOptions('gymnasium', '11s').map(option => option.id), ['11'])
assert.match(thGrade('gymnasium', 11, { branch: '11s' }).bands[0], /Einführungsphase/)
assert.match(thGrade('gymnasium', 11, { branch: 'regulaer', level: 'ga' }).bands[0], /Qualifikationsphase.*11–12/)
assert.match(thGrade('gemeinschaftsschule', 10, { branch: 'oberstufe' }).bands[0], /Einführungsphase/)
assert.match(thGrade('igs', 11).bands[0], /Einführungsphase/)
assert.match(thGrade('igs', 12, { level: 'ga' }).bands[0], /Qualifikationsphase.*12–13/)
assert.match(thGrade('bgy', 11).source.title, /Berufliches Gymnasium.*2019/)
assert.match(thGrade('bgy', 13, { level: 'ea' }).source.title, /Berufliches Gymnasium.*Entwurfsfassung 2025/)
assert.deepEqual(thGrade('regelschule', 9).levelOptions.map(option => option.id), ['i', 'ii'])
assert.deepEqual(thGrade('regelschule', 10).levelOptions.map(option => option.id), ['ii'])
assert.deepEqual(thGrade('igs', 10).levelOptions.map(option => option.id), ['ii', 'iii'])

const thAddition = thTasks('grundschule', 1, { areas: ['rechnen'] }, ['Addition'])
assert.equal(thAddition.length, 3)
assert.ok(thAddition.every(task => /Aufgabe_004[5-7]\.md$/.test(task.id)))
assert.equal(thTasks('grundschule', 1, { areas: ['daten'] }).length, 0)
const basicLinear = thTasks('regelschule', 7, { level: 'i', areas: ['linear-grundlagen'] })
assert.ok(basicLinear.length >= 2 && basicLinear.every(task => task.id.includes('/03_Lineare_Funktionen/')))
assert.equal(thTasks('regelschule', 7, { level: 'i', areas: ['linear'] }).length, 0)
assert.ok(thTasks('regelschule', 7, { level: 'ii', areas: ['linear'] }, ['Nullstellen']).length >= 2)
assert.ok(!thGrade('gemeinschaftsschule', 7, { branch: 'sek1', level: 'ii' }).areas.some(topic => topic.id === 'runde-koerper'))
assert.ok(thGrade('gemeinschaftsschule', 7, { branch: 'sek1', level: 'iii' }).areas.some(topic => topic.id === 'runde-koerper'))
const thProbability = thTasks('regelschule', 7, { level: 'i', areas: ['zufall'] })
assert.ok(thProbability.length >= 2 && thProbability.every(task => task.topics.includes('Wahrscheinlichkeit')))
assert.equal(thTasks('bgy', 13, { level: 'ga', areas: ['ableitungen', 'kettenregel'] }, ['Kettenregel']).length, 0)
assert.ok(thTasks('bgy', 13, { level: 'ea', areas: ['kettenregel'] }, ['Kettenregel']).length >= 2)

for (const thProgram of Object.values(thueringen.programs)) {
  const taskIds = thProgram.editions.flatMap(entry =>
    entry.bands.flatMap(group => group.areas.flatMap(topic => topic.taskIds || [])))
  taskIds.push(...Object.values(thProgram.taskIdsByArea || {}).flat(), ...(thProgram.excludedTaskIds || []))
  assert.ok(taskIds.every(id => bbTaskIds.has(id)), 'Alle referenzierten Thüringer Aufgaben liegen im Katalog')
}

const hessen = catalog.curricula['DE-HE']
assert.deepEqual(hessen, buildHessenCurriculum())
const heGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-HE', { schoolType, grade, schoolYear: 2026, ...settings })
const heOptions = (schoolType, branch) => generator.curriculumGradeOptions(catalog, 'DE-HE', schoolType, branch)
const heTasks = (schoolType, grade, settings, themes) =>
  generator.filterTasks(catalog, { ...heGrade(schoolType, grade, settings), themes })
const heAreaIds = selection => selection.areas.map(area => area.id)

assert.deepEqual(heOptions('grundschule').map(option => option.id), ['1', '2', '3', '4'])
assert.equal(heTasks('grundschule', 1, { areas: ['rechnen'] }, ['Addition']).length, 3)
assert.equal(heTasks('grundschule', 1, { areas: ['daten'] }).length, 0)
assert.equal(heTasks('grundschule', 3, { areas: ['division'] }).length, 0)
assert.ok(heTasks('grundschule', 4, { areas: ['division'] }, ['Division']).length >= 2)
assert.match(heGrade('hauptschule', 10, { branch: 'zehntes' }).source.title, /Realschule/)
assert.deepEqual(heOptions('mittelstufenschule', 'praxis').map(option => option.id), ['7', '8', '9'])
assert.match(heGrade('mittelstufenschule', 9, { branch: 'praxis' }).source.title, /Hauptschule/)
assert.match(heGrade('mittelstufenschule', 10, { branch: 'mittel' }).source.title, /Realschule/)
assert.match(heGrade('kgs', 9, { branch: 'real' }).source.title, /Realschule/)
assert.match(heGrade('kgs', 10, { branch: 'g8', term: 1 }).bands[0], /Einführungsphase/)
assert.match(heGrade('kgs', 10, { branch: 'g9' }).bands[0], /Doppeljahrgang 9–10/)

assert.deepEqual(heGrade('igs', 7, { branch: 'zwei' }).levelOptions.map(option => option.id), ['g', 'e'])
assert.deepEqual(heGrade('igs', 7, { branch: 'drei' }).levelOptions.map(option => option.id), ['c', 'b', 'a'])
assert.equal(heGrade('igs', 7, { branch: 'zwei', differentiationStart: '8.1' }).levelOptions.length, 0)
assert.ok(heGrade('igs', 8, { branch: 'zwei', differentiationStart: '8.1' }).needsLevel)
const earlyIgs = { branch: 'drei', differentiationStart: '5.2' }
assert.ok(heGrade('igs', 5, earlyIgs).needsTerm)
assert.equal(heGrade('igs', 5, { ...earlyIgs, term: 1 }).levelOptions.length, 0)
assert.ok(heGrade('igs', 5, { ...earlyIgs, term: 2 }).needsLevel)
assert.match(heGrade('igs', 8, { branch: 'binnen-drei' }).levelOptions[2].label, /A-Niveau/)
assert.match(heGrade('igs', 9, { branch: 'abschluss-haupt' }).source.title, /Hauptschule/)
assert.match(heGrade('igs', 10, { branch: 'abschluss-real' }).source.title, /Realschule/)
assert.ok(!heAreaIds(heGrade('igs', 8, { branch: 'drei', level: 'c' })).includes('linear'))
assert.ok(heAreaIds(heGrade('igs', 8, { branch: 'drei', level: 'a' })).includes('linear'))

for (const [schoolType, branch, entryGrade] of [
  ['gymnasium', 'g8', 10],
  ['gymnasium', 'g9', 11],
  ['igs', 'oberstufe', 11],
  ['bgy', undefined, 11],
]) {
  const entrySelection = { branch, schoolYear: 2024 }
  assert.ok(heGrade(schoolType, entryGrade, entrySelection).needsTerm)
  assert.match(heGrade(schoolType, entryGrade, { ...entrySelection, term: 1 }).source.title, /Ausgabe 2016/)
  assert.match(heGrade(schoolType, entryGrade, { ...entrySelection, term: 2 }).source.title, /Ausgabe 2024/)
  assert.match(heGrade(schoolType, entryGrade, { branch, schoolYear: 2025, term: 1 }).source.title, /Ausgabe 2024/)
  const q = { branch, schoolYear: 2025, term: 1, level: 'gk' }
  assert.match(heGrade(schoolType, entryGrade + 1, q).source.title, /Ausgabe 2024/)
  assert.match(heGrade(schoolType, entryGrade + 2, q).source.title, /Ausgabe 2016/)
  assert.match(heGrade(schoolType, entryGrade + 2, { ...q, schoolYear: 2026 }).source.title, /Ausgabe 2024/)
  assert.deepEqual(heGrade(schoolType, entryGrade + 1, q).termOptions.map(term => term.label), ['Q1', 'Q2'])
  assert.deepEqual(heGrade(schoolType, entryGrade + 2, q).termOptions.map(term => term.label), ['Q3', 'Q4'])
}
assert.equal(heTasks('bgy', 12, { level: 'gk', areas: ['q1-ableitungsregeln'] }).length, 0)
assert.equal(heTasks('bgy', 12, { term: 2, level: 'gk', areas: ['q1-ableitungsregeln'] }).length, 0)
assert.ok(heTasks('bgy', 12, { term: 2, level: 'gk', areas: ['verschoben-q1-ableitungsregeln'] }).length >= 2)
const heGk = heGrade('bgy', 13, { term: 1, level: 'gk' })
const heLk = heGrade('bgy', 13, { term: 1, level: 'lk' })
assert.equal(heGk.areas.find(area => area.id === 'q3-hypothesentest').optional, true)
assert.ok(!heLk.areas.find(area => area.id === 'q3-hypothesentest').optional)
assert.ok(!heAreaIds(heGk).includes('q3-normalverteilung'))
assert.ok(heAreaIds(heLk).includes('q3-normalverteilung'))
assert.ok(heAreaIds(heGrade('bgy', 13, { term: 2, level: 'gk' })).includes('funktionsscharen'))
assert.ok(heTasks('bgy', 13, { term: 1, level: 'gk', areas: ['q3-binomial'] }, ['Binomialverteilung']).length >= 2)

for (const program of Object.values(hessen.programs)) {
  const ids = program.editions.flatMap(edition =>
    edition.bands.flatMap(band => band.areas.flatMap(topic => topic.taskIds || [])))
  assert.ok(ids.every(id => bbTaskIds.has(id)), 'Alle referenzierten hessischen Aufgaben liegen im Katalog')
}

const nrw = catalog.curricula['DE-NW']
assert.deepEqual(nrw, buildNordrheinWestfalenCurriculum())
const nwGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-NW', { schoolType, grade, schoolYear: 2026, ...settings })
const nwOptions = (schoolType, branch, schoolYear) =>
  generator.curriculumGradeOptions(catalog, 'DE-NW', schoolType, branch, schoolYear).map(option => option.id)
const nwTasks = (schoolType, grade, settings, themes) =>
  generator.filterTasks(catalog, { ...nwGrade(schoolType, grade, settings), themes })

for (let grade = 1; grade <= 4; grade++) {
  const firstYear = 2021 + grade
  assert.match(nwGrade('grundschule', grade, { schoolYear: firstYear }).source.title, /2021/)
  if (firstYear > 2022) {
    assert.match(nwGrade('grundschule', grade, { schoolYear: firstYear - 1 }).source.title, /2008/)
  }
}
assert.equal(nwTasks('grundschule', 1, { areas: ['rechnen'] }, ['Addition']).length, 3)
assert.equal(nwTasks('grundschule', 1, { areas: ['daten'] }).length, 0)
assert.equal(nwTasks('grundschule', 1, { areas: ['division'] }).length, 0)

for (const [schoolType, branch, old] of [
  ['hauptschule', 'bis9', /2011/],
  ['realschule', undefined, /2004/],
  ['gesamtschule', 'sek1', /2004/],
  ['sekundarschule', 'integriert', /2004/],
  ['sekundarschule', 'kooperativ-real', /2004/],
]) {
  assert.match(nwGrade(schoolType, 7, { branch, schoolYear: 2023 }).source.title, old)
  assert.match(nwGrade(schoolType, 7, { branch, schoolYear: 2024 }).source.title, /2022/)
  assert.match(nwGrade(schoolType, 9, { branch }).source.title, /2022/)
  if (schoolType !== 'hauptschule') {
    assert.match(nwGrade(schoolType, 10, { branch }).source.title, old)
    assert.match(nwGrade(schoolType, 10, { branch, schoolYear: 2027 }).source.title, /2022/)
  }
}
for (const [branch, qualification] of [['10a', /EESA/], ['10b', /MSA/]]) {
  assert.deepEqual(nwOptions('hauptschule', branch), ['10'])
  assert.match(nwGrade('hauptschule', 10, { branch }).bands[0], qualification)
  assert.match(nwGrade('hauptschule', 10, { branch }).source.title, /2011/)
  assert.match(nwGrade('hauptschule', 10, { branch, schoolYear: 2027 }).source.title, /2022/)
}
assert.ok(nwTasks('hauptschule', 10, { branch: '10a', areas: ['linear'] }, ['Lineare Funktionen']).length >= 2)
assert.equal(nwTasks('hauptschule', 10, { branch: '10a', areas: ['quadratisch'] }).length, 0)
assert.ok(nwGrade('hauptschule', 10, { branch: '10a', schoolYear: 2027 }).areas.some(area => area.id === 'quadratisch-grundlagen'))
assert.ok(nwTasks('hauptschule', 10, { branch: '10b', areas: ['quadratisch'] }).length >= 2)
assert.deepEqual(nwGrade('hauptschule', 8, { branch: 'bis9' }).levelOptions.map(level => level.id), ['g', 'e'])
assert.equal(nwGrade('hauptschule', 6, { branch: 'bis9' }).levelOptions.length, 0)
assert.match(nwGrade('sekundarschule', 8, { branch: 'integriert', level: 'g' }).levelOptions[0].label, /Grundebene/)
assert.match(nwGrade('sekundarschule', 8, { branch: 'teilintegriert', level: 'g' }).levelOptions[0].label, /Grundkurs/)
assert.match(nwGrade('sekundarschule', 6, { branch: 'kooperativ-real' }).source.title, /Gesamtschule/)
assert.match(nwGrade('sekundarschule', 8, { branch: 'kooperativ-real' }).source.title, /Realschule/)
assert.equal(nwGrade('sekundarschule', 8, { branch: 'kooperativ-grund' }).levelOptions.length, 0)
assert.equal(nwTasks('gesamtschule', 8, { branch: 'sek1', level: 'g', areas: ['linear'] }).length, 0)
assert.ok(nwTasks('gesamtschule', 8, { branch: 'sek1', level: 'e', areas: ['linear'] }).length >= 2)

assert.ok(!nwOptions('gymnasium', 'g9', 2025).includes('13'))
assert.equal(nwGrade('gymnasium', 13, { branch: 'g9', schoolYear: 2025, level: 'gk' }), null)
assert.ok(nwOptions('gymnasium', 'g9', 2026).includes('13'))
assert.ok(nwOptions('gymnasium', 'g8', 2025).includes('12'))
assert.match(nwGrade('gymnasium', 9, { branch: 'g8' }).source.title, /Sekundarstufe I \(2019\)/)
assert.match(nwGrade('gymnasium', 10, { branch: 'g8' }).bands[0], /Einführungsphase/)
assert.match(nwGrade('gymnasium', 10, { branch: 'g9' }).source.title, /Sekundarstufe I \(2019\)/)
for (const [schoolType, branch, entry] of [
  ['gymnasium', 'g8', 10], ['gymnasium', 'g9', 11], ['gesamtschule', 'oberstufe', 11],
]) {
  assert.match(nwGrade(schoolType, entry, { branch, schoolYear: 2027 }).source.title, /2026/)
  assert.match(nwGrade(schoolType, entry + 1, { branch, schoolYear: 2027, level: 'gk' }).source.title, /2023/)
  assert.match(nwGrade(schoolType, entry + 2, { branch, schoolYear: 2028, level: 'lk' }).source.title, /2023/)
  assert.match(nwGrade(schoolType, entry + 2, { branch, schoolYear: 2029, level: 'gk' }).source.title, /2026/)
}
assert.match(nwGrade('gesamtschule', 13, { branch: 'oberstufe', schoolYear: 2024, level: 'gk' }).source.title, /2013/)
assert.equal(nwTasks('gymnasium', 12, { branch: 'g9', areas: ['binomial'] }).length, 0)
assert.ok(nwTasks('gymnasium', 12, { branch: 'g9', level: 'gk', areas: ['binomial'] }, ['Binomialverteilung']).length >= 2)
assert.ok(nwGrade('gymnasium', 12, { branch: 'g9', level: 'gk' }).areas.some(area => area.id === 'sinusfunktionen'))
assert.ok(!nwGrade('gymnasium', 12, { branch: 'g9', level: 'gk' }).areas.some(area => area.id === 'prognose'))
assert.ok(nwGrade('gymnasium', 12, { branch: 'g9', level: 'lk' }).areas.some(area => area.id === 'prognose'))

assert.match(nwGrade('bgy', 12, { branch: 'wirtschaft-gk' }).source.title, /Wirtschaft.*GK \(2008\)/)
assert.match(nwGrade('bgy', 13, { branch: 'technik-lk' }).source.title, /Technik.*LK \(2007\)/)
assert.ok(nwTasks('bgy', 13, { branch: 'technik-lk', areas: ['vektoren'] }).length >= 2)
assert.equal(nwTasks('bgy', 13, { branch: 'wirtschaft-gk', areas: ['vektoren'] }).length, 0)
assert.match(nwGrade('bgy', 11, { branch: 'wirtschaft-gk', schoolYear: 2027 }).source.pages, /noch nicht einsehbar/)
assert.doesNotMatch(nwGrade('bgy', 12, { branch: 'wirtschaft-gk', schoolYear: 2027 }).source.pages, /noch nicht einsehbar/)
assert.match(nwGrade('bgy', 11, { branch: 'gesundheit', schoolYear: 2027 }).source.pages, /2028\/29/)
assert.match(nwGrade('bgy', 11, { branch: 'informatik', schoolYear: 2029 }).source.pages, /2030\/31/)
assert.equal(nwGrade('bgy', 11, { branch: 'ernaehrung', schoolYear: 2027 }), null)
assert.ok(nwGrade('bgy', 12, { branch: 'ernaehrung', schoolYear: 2027 }))

for (const program of Object.values(nrw.programs)) {
  const ids = program.editions.flatMap(edition =>
    edition.bands.flatMap(band => band.areas.flatMap(topic => topic.taskIds || [])))
  assert.ok(ids.every(id => bbTaskIds.has(id)), 'Alle referenzierten NRW-Aufgaben liegen im Katalog')
}

const rp = catalog.curricula['DE-RP']
assert.deepEqual(rp, buildRheinlandPfalzCurriculum())
const rpGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-RP', { schoolType, grade, schoolYear: 2026, ...settings })
const rpLevels = (schoolType, grade, branch) => rpGrade(schoolType, grade, { branch }).levelOptions.map(level => level.id)
const rpTasks = (schoolType, grade, settings, themes) =>
  generator.filterTasks(catalog, { ...rpGrade(schoolType, grade, settings), themes })

assert.equal(rpTasks('grundschule', 1, { areas: ['rechnen'] }, ['Addition']).length, 3)
assert.equal(rpTasks('grundschule', 1, { areas: ['daten'] }).length, 0)
assert.equal(rpTasks('grundschule', 3, { areas: ['division'] }).length, 0)
assert.ok(rpTasks('grundschule', 4, { areas: ['division'] }, ['Division']).length >= 2)

for (const branch of ['kooperativ', 'integrativ', 'integrativ-abschluss-8', 'integrativ-abschluss-9']) {
  assert.deepEqual(rpLevels('realschuleplus', 6, branch), [])
  assert.deepEqual(rpLevels('realschuleplus', 7, branch), ['g', 'e1'])
  assert.deepEqual(rpLevels('realschuleplus', 10, branch), ['e1'])
  assert.ok(rpGrade('realschuleplus', 10, { branch, level: 'g' }).needsLevel)
}
for (const grade of [8, 9]) {
  const branch = 'integrativ-abschluss-' + grade
  assert.match(rpGrade('realschuleplus', grade - 1, { branch }).levelOptions[0].label, /Leistungsebene/)
  assert.match(rpGrade('realschuleplus', grade, { branch }).levelOptions[0].label, /abschlussbezogene Klasse/)
}
assert.equal(rpTasks('realschuleplus', 8, { branch: 'kooperativ', level: 'g', areas: ['linear'] }).length, 0)
assert.ok(rpTasks('realschuleplus', 8, { branch: 'integrativ', level: 'e1', areas: ['linear'] }, ['Lineare Funktionen']).length >= 2)
assert.ok(rpTasks('realschuleplus', 8, { branch: 'kooperativ', level: 'g', areas: ['zuordnungen'] }, ['Antiproportional']).length >= 3)
assert.deepEqual(rpLevels('igs', 9, 'zwei'), ['g', 'e'])
assert.deepEqual(rpLevels('igs', 10, 'zwei'), ['e'])
assert.deepEqual(rpLevels('igs', 9, 'drei'), ['g', 'e1', 'e2'])
assert.deepEqual(rpLevels('igs', 10, 'drei'), ['e1', 'e2'])
assert.equal(rpGrade('igs', 11, { branch: 'zwei' }), null)

for (const [schoolType, branch] of [['gymnasium', 'g9'], ['igs', 'oberstufe']]) {
  assert.equal(rpGrade(schoolType, 11, { branch }).needsTerm, true)
  assert.deepEqual(rpGrade(schoolType, 11, { branch, term: 1, level: 'gf' }).bands, ['11/1 · Einführungsphase'])
  assert.deepEqual(rpGrade(schoolType, 11, { branch, term: 2, level: 'gf' }).bands, ['11/2 · Einführungs- und Qualifikationsphase'])
  assert.match(rpGrade(schoolType, 13, { branch, level: 'lf' }).bands[0], /Qualifikationsphase bis zum Abitur/)
}
const rpG8 = grade => rpGrade('gymnasium', grade, { branch: 'g8gts', term: 1, level: 'lf' })
assert.match(rpG8(8).source.title, /G8GTS/)
assert.ok(rpG8(8).areas.some(area => area.id === 'strahlensaetze'))
assert.match(rpG8(10).bands[0], /Einführungsphase mit Abschlussinhalten/)
assert.match(rpG8(11).bands[0], /11\/1 · Qualifikationsphase/)
assert.equal(rpGrade('gymnasium', 13, { branch: 'g8gts', term: 1 }), null)

for (const branch of ['technik', 'wirtschaft', 'gesundheit-soziales']) {
  const entry = rpGrade('bgy', 11, { branch })
  assert.match(entry.source.title, /19\. Dezember 2014/)
  assert.match(entry.bands[0], /Einführungsphase/)
  assert.deepEqual(entry.levelOptions, [])
  assert.deepEqual(rpLevels('bgy', 12, branch), ['gf', 'lf'])
  assert.equal(rpGrade('bgy', 12, { branch, level: 'gf' }).areas.filter(area => area.choice === 'bgy-statistik').length, 0)
  const qualification = rpGrade('bgy', 13, { branch, level: 'lf' })
  assert.match(qualification.bands[0], /Qualifikationsphase/)
  assert.deepEqual(qualification.areas.filter(area => area.choice === 'bgy-lernbereich-7').map(area => area.id),
    ['bgy-7a', 'bgy-7b'])
  assert.deepEqual(qualification.areas.filter(area => area.choice === 'bgy-statistik').map(area => area.id),
    ['bgy-b1', 'bgy-b2'])
}
assert.ok(rpTasks('bgy', 12, { branch: 'technik', level: 'gf', areas: ['binomial'] }, ['Binomialverteilung']).length >= 2)

const rpTaskIds = new Set(catalog.tasks.map(task => task.id))
for (const program of Object.values(rp.programs)) {
  for (const edition of program.editions) {
    assert.ok(Object.hasOwn(rp.sources, edition.source))
    for (const group of edition.bands) {
      for (const topic of group.areas) {
        assert.ok((topic.taskIds || []).every(id => rpTaskIds.has(id)), 'Alle referenzierten RLP-Aufgaben liegen im Katalog')
      }
    }
  }
}

const sl = catalog.curricula['DE-SL']
assert.deepEqual(sl, buildSaarlandCurriculum())
const slGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-SL', { schoolType, grade, schoolYear: 2026, ...settings })
const slGem = (grade, settings) => slGrade('gemeinschaftsschule', grade, { branch: 'sek1', ...settings })
const slGym = (branch, grade, schoolYear, settings) => slGrade('gymnasium', grade, { branch, schoolYear, ...settings })
const slLevelIds = selection => selection.levelOptions.map(option => option.id)
const slGymGrades = (branch, schoolYear) => generator.curriculumGradeOptions(catalog, 'DE-SL', 'gymnasium', branch, schoolYear)
  .map(option => Number(option.id))

const slFirstGrade = slGrade('grundschule', 1, { areas: ['rechnen'] })
assert.equal(generator.filterTasks(catalog, { ...slFirstGrade, themes: ['Addition'] }).length, 3)
assert.equal(generator.filterTasks(catalog, slGrade('grundschule', 2, { areas: ['einmaleins'] })).length, 0)
assert.equal(generator.filterTasks(catalog, slGrade('grundschule', 3, { areas: ['division'] })).length, 0)
assert.equal(generator.filterTasks(catalog, slGrade('grundschule', 4, { areas: ['division'] })).length, 7)
assert.deepEqual(slLevelIds(slGem(6)), [])
assert.deepEqual(slLevelIds(slGem(7)), ['g', 'e'])
assert.deepEqual(slLevelIds(slGem(8)), ['g', 'e'])
assert.deepEqual(slLevelIds(slGem(9)), ['g', 'e', 'a'])
assert.deepEqual(slLevelIds(slGem(10)), ['e', 'a'])
assert.ok(slGem(10, { level: 'g' }).needsLevel)
for (const grade of [5, 6, 7, 8]) {
  assert.match(slGem(grade, { schoolYear: 2024 }).source.title, /2018/)
  assert.match(slGem(grade, { schoolYear: 2025 }).source.title, /2025/)
}
assert.match(slGem(9, { schoolYear: 2025, level: 'g' }).source.title, /9 G \(2018\)/)
assert.match(slGem(9, { schoolYear: 2026, level: 'g' }).source.title, /9 G \(2026\)/)
assert.match(slGem(9, { schoolYear: 2026, level: 'a' }).source.title, /9–10 E\/A \(2026\)/)
assert.ok(slGem(9, { level: 'constructor' }).needsLevel)
assert.match(slGem(10, { schoolYear: 2025, level: 'e' }).levelOptions[0].label, /Erweiterungskurs/)
assert.match(slGem(10, { schoolYear: 2026, level: 'e' }).levelOptions[0].label, /Erweiterungsebene/)
assert.ok(!slGem(7, { level: 'e' }).areas.some(area => area.id === 'linear'))
assert.ok(!slGem(8, { schoolYear: 2024, level: 'g' }).areas.some(area => area.id === 'linear'))
assert.ok(slGem(8, { schoolYear: 2024, level: 'e' }).areas.some(area => area.id === 'linear'))
const slLinearG = generator.filterTasks(catalog, slGem(8, { level: 'g', areas: ['linear'] }))
const slLinearE = generator.filterTasks(catalog, slGem(8, { level: 'e', areas: ['linear'] }))
assert.ok(slLinearG.length >= 2 && slLinearE.length > slLinearG.length)
assert.match(slGem(9, { level: 'g' }).areas.find(area => area.id === 'linear').label, /zurückgestellt/)
assert.equal(generator.filterTasks(catalog, slGem(9, { level: 'g', areas: ['quadratisch'] })).length, 0)
assert.ok(generator.filterTasks(catalog, slGem(9, { level: 'a', areas: ['quadratisch'] })).length >= 2)
assert.ok(slGem(10, { level: 'a' }).areas.some(area => area.id === 'sinus-kosinussatz'))
assert.ok(!slGem(10, { level: 'e' }).areas.some(area => area.id === 'sinus-kosinussatz'))

assert.deepEqual(slGymGrades('g9', 2023), [5, 6, 7])
assert.deepEqual(slGymGrades('g8', 2023), [8, 9, 10, 11, 12])
assert.deepEqual(slGymGrades('g8', 2026), [11, 12])
assert.deepEqual(slGymGrades('g8', 2027), [12])
assert.deepEqual(slGymGrades('uebergang-2026', 2026), [10])
assert.deepEqual(slGymGrades('uebergang-2026', 2027), [11])
assert.deepEqual(slGymGrades('uebergang-2026', 2028), [12])
assert.deepEqual(slGymGrades('uebergang-2026', 2029), [])
assert.match(slGym('g8', 9, 2023).source.title, /historische Übungsauswahl/)
assert.match(slGym('g8', 9, 2024).source.title, /Anpassung 2024\/25/)
assert.ok(slGym('g8', 9, 2024).areas.some(area => area.id === 'bedingte-wahrscheinlichkeit'))
assert.match(slGym('g8', 10, 2025).source.title, /Anpassung/)
assert.equal(slGym('g8', 10, 2026), null)
assert.match(slGym('uebergang-2026', 10, 2026).bands[0], /Übergangsangebot/)
assert.match(slGym('g9', 10, 2026).bands[0], /Sekundarstufe I/)
assert.ok(!slGym('g9', 10, 2026).areas.some(area => area.id === 'ableitungen'))
assert.equal(slGym('g9', 11, 2026), null)
assert.match(slGym('g9', 11, 2027).bands[0], /Neue GOS-VO/)
assert.match(slGym('g8', 12, 2025, { term: 1, level: 'gk' }).source.title, /Anpassung/)
assert.match(slGym('g8', 12, 2026, { term: 1, level: 'gk' }).source.title, /Grundkurs/)
assert.equal(slGym('g8', 11, 2024, { term: 1, level: 'gk' }).areas.find(area => area.id === 'kettenregel-linear').taskIds.length, 4)
assert.match(slGym('oberstufenangebot', 11, 2026).bands[0], /Einführungsphase/)

const slUpperBranches = [
  ...['oberstufe-eigen', 'oberstufe-verbund'].map(branch => ['gemeinschaftsschule', branch]),
  ...['wirtschaft', 'technik', 'gesundheit-soziales', 'informatik'].map(branch => ['beruflichesGymnasium', branch]),
]
for (const [schoolType, branch] of slUpperBranches) {
  assert.match(slGrade(schoolType, 11, { branch }).source.title, /Einführungsphase \(2014\)/)
  assert.equal(slGrade(schoolType, 12, { branch }).needsTerm, true)
  assert.deepEqual(slLevelIds(slGrade(schoolType, 12, { branch, term: 1 })), ['gk', 'lk'])
  const first = slGrade(schoolType, 12, { branch, term: 2, level: 'gk' })
  const third = slGrade(schoolType, 13, { branch, term: 1, level: 'lk' })
  const fourth = slGrade(schoolType, 13, { branch, term: 2, level: 'gk' })
  assert.match(first.source.title, /Grundkurs \(2016, Stand 2020\)/)
  assert.match(third.source.title, /Leistungskurs \(2019\)/)
  assert.ok(first.areas.some(area => area.id === 'vektoren'))
  assert.ok(!first.areas.some(area => area.id === 'binomial'))
  assert.ok(third.areas.some(area => area.id === 'normalverteilung'))
  assert.ok(!fourth.areas.some(area => area.id === 'normalverteilung' || area.id === 'vektoren'))
  assert.match(slGrade(schoolType, 11, { branch, schoolYear: 2027 }).bands[0], /Neue GOS-VO/)
  assert.doesNotMatch(slGrade(schoolType, 12, { branch, schoolYear: 2027, term: 1 }).bands[0], /Neue GOS-VO/)
  assert.match(slGrade(schoolType, 12, { branch, schoolYear: 2028, term: 1 }).bands[0], /Neue GOS-VO/)
  assert.doesNotMatch(slGrade(schoolType, 13, { branch, schoolYear: 2028, term: 1 }).bands[0], /Neue GOS-VO/)
  assert.match(slGrade(schoolType, 13, { branch, schoolYear: 2029, term: 1 }).bands[0], /Neue GOS-VO/)
}

for (const program of Object.values(sl.programs)) {
  for (const edition of program.editions) {
    for (const source of [edition.source, ...Object.values(edition.sourcesByLevel || {})]) {
      assert.ok(Object.hasOwn(sl.sources, source))
    }
    for (const band of edition.bands) {
      for (const area of band.areas) {
        assert.ok((area.taskIds || []).every(id => rpTaskIds.has(id)), 'Alle referenzierten Saarland-Aufgaben liegen im Katalog')
      }
    }
  }
}

const bw = catalog.curricula['DE-BW']
assert.deepEqual(bw, buildBadenWuerttembergCurriculum())
const bwGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-BW', { schoolType, grade, schoolYear: 2026, ...settings })
const bwGym = (branch, grade, schoolYear, settings) => bwGrade('gymnasium', grade, { branch, schoolYear, ...settings })
const bwReal = (grade, settings) => bwGrade('realschule', grade, { branch: 'regulaer', ...settings })
const bwGms = (grade, settings) => bwGrade('gemeinschaftsschule', grade, { branch: 'oberstufe', ...settings })
const bwLevels = selection => selection.levelOptions.map(option => option.id)
const bwAreas = selection => selection.areas.map(area => area.id)
const bwGrades = (schoolType, branch, schoolYear) => generator.curriculumGradeOptions(catalog, 'DE-BW', schoolType, branch, schoolYear)
  .map(option => Number(option.id))

for (const [schoolYear, version2] of [[2023, 0], [2024, 2], [2025, 3], [2026, 4]]) {
  for (const grade of [1, 2, 3, 4]) {
    assert.match(bwGrade('grundschule', grade, { schoolYear }).source.title, grade <= version2 ? /V2/ : /V1/)
  }
}
assert.equal(generator.filterTasks(catalog, { ...bwGrade('grundschule', 1, { areas: ['rechnen'] }), themes: ['Addition'] }).length, 3)
assert.equal(generator.filterTasks(catalog, bwGrade('grundschule', 2, { areas: ['einmaleins'] })).length, 0)
assert.equal(generator.filterTasks(catalog, bwGrade('grundschule', 3, { areas: ['division'] })).length, 0)
assert.equal(generator.filterTasks(catalog, bwGrade('grundschule', 4, { areas: ['division'] })).length, 7)
assert.equal(generator.filterTasks(catalog, { ...bwGrade('grundschule', 4, { areas: ['zahlen'] }), themes: ['Runden'] }).length, 3)
assert.deepEqual(bwLevels(bwReal(5)), [])
assert.deepEqual(bwLevels(bwReal(6, { schoolYear: 2025 })), [])
assert.deepEqual(bwLevels(bwReal(6)), ['g', 'm'])
assert.deepEqual(bwLevels(bwReal(10)), ['m'])
assert.ok(bwReal(10, { level: 'g' }).needsLevel)
assert.deepEqual(bwLevels(bwReal(6, { branch: 'verbund' })), [])
assert.ok(bwAreas(bwReal(8, { branch: 'verbund' })).includes('quadratisch'))
assert.ok(!bwAreas(bwReal(8, { level: 'g' })).includes('quadratisch'))
assert.ok(bwAreas(bwReal(8, { level: 'm' })).includes('quadratisch'))
assert.match(bwReal(8, { level: 'm' }).source.title, /V2/)
assert.match(bwReal(9, { level: 'm' }).source.title, /V1/)
for (const grade of [5, 8, 10]) {
  assert.deepEqual(bwLevels(bwGrade('gemeinschaftsschule', grade, { branch: 'sek1' })), ['g', 'm', 'e'])
}
assert.ok(bwAreas(bwGrade('gemeinschaftsschule', 8, { branch: 'sek1', level: 'e' })).includes('gebrochen-rational'))
assert.ok(!bwAreas(bwGrade('gemeinschaftsschule', 8, { branch: 'sek1', level: 'm' })).includes('gebrochen-rational'))
assert.match(bwGrade('hauptschule', 10, { schoolYear: 2029 }).bands[0], /Hauptschulabschluss/)
assert.equal(bwGrade('hauptschule', 10, { schoolYear: 2030 }), null)
assert.ok(!bwAreas(bwGrade('hauptschule', 10, { schoolYear: 2029 })).includes('exponentialfunktionen'))
assert.ok(bwAreas(bwGrade('werkrealschule', 10, { schoolYear: 2029, branch: 'wrs' })).includes('exponentialfunktionen'))
assert.equal(bwGrade('werkrealschule', 10, { schoolYear: 2030, branch: 'wrs' }), null)
assert.deepEqual(bwGrades('werkrealschule', 'wrs', 2025), [6, 7, 8, 9, 10])

assert.deepEqual(bwGrades('gymnasium', 'g9', 2024), [])
assert.deepEqual(bwGrades('gymnasium', 'g9', 2025), [5, 6])
assert.deepEqual(bwGrades('gymnasium', 'g9', 2026), [5, 6, 7])
assert.deepEqual(bwGrades('gymnasium', 'g8', 2026), [8, 9, 10, 11, 12])
assert.match(bwGym('g9', 7, 2026).source.title, /V3\.0/)
assert.match(bwGym('g8', 8, 2026).source.title, /V2/)
assert.match(bwGym('g8', 9, 2026).source.title, /V1/)
assert.match(bwGym('g8', 10, 2028).source.title, /V2/)
assert.match(bwGym('g8', 10, 2028).bands[0], /Einführungsphase/)
assert.equal(bwGym('g8', 10, 2029), null)
assert.match(bwGym('g9-modell', 11, 2029).source.title, /V2/)
assert.equal(bwGym('g9-modell', 11, 2030), null)
assert.deepEqual(bwGrades('gymnasium', 'g9-modell', 2031), [13])
assert.deepEqual(bwGrades('gymnasium', 'g9-modell', 2032), [])
assert.equal(bwGym('g9', 11, 2029), null)
assert.ok(!bwAreas(bwGym('g9', 10, 2029)).includes('ableitungen'))
assert.ok(bwAreas(bwGym('g9', 11, 2030)).includes('binomial'))
assert.match(bwGym('g9', 12, 2031, { term: 1, level: 'lf' }).source.title, /V3\.0/)

assert.match(bwGms(11, { schoolYear: 2029 }).source.title, /V2/)
assert.match(bwGms(12, { schoolYear: 2029 }).source.title, /V1/)
assert.match(bwGms(12, { schoolYear: 2030 }).source.title, /V2/)
assert.match(bwGms(13, { schoolYear: 2030 }).source.title, /V1/)
assert.match(bwGms(13, { schoolYear: 2031 }).source.title, /V2/)
assert.ok(bwGms(12).needsTerm)
assert.deepEqual(bwLevels(bwGms(12, { term: 1 })), ['bf', 'lf'])

const matrixTopics = new Map([
  ['3bg-agrar', 'matrix-austausch'], ['3bg-biotechnologie', 'matrix-austausch'], ['3bg-ernaehrung', 'matrix-austausch'],
  ['3bg-soziales-gesundheit', 'matrix-austausch'], ['3bg-technik', 'matrix-abbildungen'], ['3bg-wirtschaft', 'matrix-produktion'],
  ['6bg-esg', 'matrix-austausch'], ['6bg-technik', 'matrix-abbildungen'], ['6bg-wirtschaft', 'matrix-produktion'],
])
for (const [branch, matrixTopic] of matrixTopics) {
  const vocational = (grade, term, level) => bwGrade('beruflichesGymnasium', grade, { branch, term, level })
  assert.match(vocational(11).bands[0], /Eingangsklasse/)
  assert.deepEqual(bwLevels(vocational(11)), [])
  assert.equal(vocational(8) !== null, branch.startsWith('6bg'))
  assert.deepEqual(bwLevels(vocational(12, 1)), ['gan', 'ean'])
  assert.match(vocational(12, 1, 'gan').source.title, /gAN/)
  assert.match(vocational(13, 2, 'ean').source.title, /eAN/)
  assert.deepEqual(bwAreas(vocational(12, 1, 'gan')).filter(id => id.startsWith('matrix-')), [])
  assert.deepEqual(bwAreas(vocational(13, 2, 'ean')).filter(id => id.startsWith('matrix-')), [matrixTopic])
}
const sixYear = grade => bwGrade('beruflichesGymnasium', grade, { branch: '6bg-technik' })
assert.match(sixYear(8).source.title, /Mittelstufe des 6BG/)
assert.ok(bwAreas(sixYear(8)).includes('gleichungssysteme'))
assert.ok(bwAreas(sixYear(9)).includes('quadratisch'))
assert.ok(!bwAreas(sixYear(9)).includes('exponentialfunktionen'))
assert.ok(bwAreas(sixYear(10)).includes('exponentialfunktionen'))

for (const program of Object.values(bw.programs)) {
  for (const edition of program.editions) {
    for (const source of [edition.source, ...Object.values(edition.sourcesByLevel || {})]) {
      assert.ok(Object.hasOwn(bw.sources, source))
    }
    for (const band of edition.bands) {
      for (const area of band.areas) {
        assert.ok((area.taskIds || []).every(id => rpTaskIds.has(id)), 'Alle referenzierten BW-Aufgaben liegen im Katalog')
      }
    }
  }
}

const by = catalog.curricula['DE-BY']
assert.deepEqual(by, buildBayernCurriculum())
const byGrade = (schoolType, grade, settings = {}) =>
  generator.resolveCurriculumSelection(catalog, 'DE-BY', { schoolType, grade, schoolYear: 2026, ...settings })
const byGrades = (schoolType, branch, schoolYear = 2026) =>
  generator.curriculumGradeOptions(catalog, 'DE-BY', schoolType, branch, schoolYear).map(option => Number(option.id))
const byAreaIds = selection => selection.areas.map(area => area.id)
const byTopics = (schoolType, branch, grade, schoolYear, areas, themes) =>
  generator.filterTasks(catalog, { ...byGrade(schoolType, grade, { branch, schoolYear, areas }), themes })

assert.deepEqual(byGrades('grundschule', null), [1, 2, 3, 4])
for (const grade of [1, 2]) assert.match(byGrade('grundschule', grade).source.title, /Mathematik 1\/2/)
for (const grade of [3, 4]) assert.match(byGrade('grundschule', grade).source.title, /Mathematik 3\/4/)
assert.equal(byTopics('grundschule', null, 1, 2026, ['rechnen'], ['Addition']).length, 3)
assert.equal(byTopics('grundschule', null, 2, 2026, ['einmaleins']).length, 0)
assert.equal(byTopics('grundschule', null, 3, 2026, ['division']).length, 0)
assert.equal(byTopics('grundschule', null, 4, 2026, ['division']).length, 7)
assert.equal(byTopics('grundschule', null, 4, 2026, ['zahlen'], ['Runden']).length, 3)

assert.deepEqual(byGrades('mittelschule', 'regel'), [5, 6, 7, 8, 9])
assert.deepEqual(byGrades('mittelschule', 'm-zug'), [7, 8, 9, 10])
assert.deepEqual(byGrades('mittelschule', '9-plus-2'), [10, 11])
assert.ok(byTopics('mittelschule', 'm-zug', 8, 2026, ['linear']).length > byTopics('mittelschule', 'regel', 8, 2026, ['linear']).length)
assert.deepEqual(byAreaIds(byGrade('mittelschule', 10, { branch: 'm-zug' })),
  byAreaIds(byGrade('mittelschule', 11, { branch: '9-plus-2' })))

assert.deepEqual(byGrades('realschule', 'gemeinsam'), [5, 6])
assert.deepEqual(byGrades('realschule', 'wpfg-i'), [7, 8, 9, 10])
assert.deepEqual(byGrades('realschule', 'wpfg-ii-iii'), [7, 8, 9, 10])
assert.match(byGrade('realschule', 9, { branch: 'wpfg-i' }).source.title, /\(I\)/)
assert.match(byGrade('realschule', 9, { branch: 'wpfg-ii-iii' }).source.title, /\(II\/III\)/)
assert.ok(byAreaIds(byGrade('realschule', 9, { branch: 'wpfg-i' })).includes('quadratisch'))
assert.ok(!byAreaIds(byGrade('realschule', 9, { branch: 'wpfg-ii-iii' })).includes('quadratisch'))
assert.ok(byAreaIds(byGrade('realschule', 10, { branch: 'wpfg-ii-iii' })).includes('quadratisch'))

assert.deepEqual(byGrades('wirtschaftsschule', 'vierstufig'), [6, 7, 8, 9, 10])
assert.deepEqual(byGrades('wirtschaftsschule', 'dreistufig'), [8, 9, 10])
assert.deepEqual(byGrades('wirtschaftsschule', 'zweistufig'), [10, 11])
for (const branch of ['vierstufig', 'dreistufig']) {
  assert.match(byGrade('wirtschaftsschule', 9, { branch, schoolYear: 2024 }).source.title, /bis 2024\/25/)
  assert.match(byGrade('wirtschaftsschule', 9, { branch, schoolYear: 2025 }).source.title, /ab 2025\/26/)
  assert.match(byGrade('wirtschaftsschule', 10, { branch, schoolYear: 2025 }).source.title, /bis 2025\/26/)
  assert.match(byGrade('wirtschaftsschule', 10, { branch, schoolYear: 2026 }).source.title, /ab 2026\/27/)
}
assert.match(byGrade('wirtschaftsschule', 10, { branch: 'zweistufig', schoolYear: 2025 }).source.title, /ab 2025\/26/)
assert.match(byGrade('wirtschaftsschule', 11, { branch: 'zweistufig', schoolYear: 2025 }).source.title, /bis 2025\/26/)
assert.match(byGrade('wirtschaftsschule', 11, { branch: 'zweistufig' }).source.title, /ab 2026\/27/)

assert.deepEqual(byGrades('gymnasium', 'g8', 2021), [10, 11, 12])
assert.deepEqual(byGrades('gymnasium', 'g8', 2023), [12])
assert.deepEqual(byGrades('gymnasium', 'g8', 2024), [])
assert.deepEqual(byGrades('gymnasium', 'g8-uebergang-2025', 2023), [11])
assert.deepEqual(byGrades('gymnasium', 'g8-uebergang-2025', 2024), [12])
assert.deepEqual(byGrades('gymnasium', 'g8-uebergang-2025', 2025), [])
assert.match(byGrade('gymnasium', 12, { branch: 'g8-uebergang-2025', schoolYear: 2024 }).source.title, /Archivierter G8/)
assert.ok(byAreaIds(byGrade('gymnasium', 12, { branch: 'g8-uebergang-2025', schoolYear: 2024 })).includes('binomial'))
assert.deepEqual(byGrades('gymnasium', 'g9', 2024), [5, 6, 7, 8, 9, 10, 11, 12])
assert.ok(byGrades('gymnasium', 'g9', 2025).includes(13))
assert.ok(byAreaIds(byGrade('gymnasium', 11, { branch: 'einfuehrungsklasse' })).includes('exponentialfunktionen'))
assert.ok(byAreaIds(byGrade('gymnasium', 11, { branch: 'einfuehrungsklasse' })).includes('ableitungen'))
assert.ok(byGrade('gymnasium', 12, { branch: 'g9' }).needsTerm)
assert.deepEqual(byGrade('gymnasium', 12, { branch: 'g9', term: 1 }).levelOptions.map(level => level.id), ['ga', 'ea'])
assert.match(byGrade('gymnasium', 12, { branch: 'g9', term: 1 }).levelOptions[0].label, /Übungen zum Fachplan/)
assert.ok(!byAreaIds(byGrade('gymnasium', 12, { branch: 'g9', term: 2, level: 'ga' })).includes('quotientenregel'))
assert.ok(byAreaIds(byGrade('gymnasium', 12, { branch: 'g9', term: 2, level: 'ea' })).includes('quotientenregel'))
assert.ok(byAreaIds(byGrade('gymnasium', 13, { branch: 'g9', term: 1, level: 'ea' })).includes('normalverteilung'))

assert.deepEqual(byGrades('fos', 'vorklasse'), [10])
assert.deepEqual(byGrades('bos', 'vorklasse'), [10])
assert.deepEqual(byGrades('fos', 'technik'), [11, 12, 13])
assert.deepEqual(byGrades('bos', 'technik'), [12, 13])
assert.equal(byGrade('bos', 11, { branch: 'technik' }), null)
assert.ok(by.schools.fos.branches.some(branch => branch.id === 'gestaltung'))
assert.ok(!by.schools.bos.branches.some(branch => branch.id === 'gestaltung'))
for (const schoolType of ['fos', 'bos']) {
  for (const grade of schoolType === 'fos' ? [11, 12, 13] : [12, 13]) {
    for (const branch of ['technik', 'wirtschaft']) {
      const firstYear = grade + 2015
      assert.match(byGrade(schoolType, grade, { branch, schoolYear: firstYear - 1 }).source.title, /bisherige Fassung/)
      assert.match(byGrade(schoolType, grade, { branch, schoolYear: firstYear }).source.title, /überarbeitete Fassung/)
    }
  }
  const tech12 = byGrade(schoolType, 12, { branch: 'technik', schoolYear: 2027 })
  const other12 = byGrade(schoolType, 12, { branch: 'wirtschaft', schoolYear: 2027 })
  assert.ok(byAreaIds(byGrade(schoolType, 12, { branch: 'technik', schoolYear: 2026 })).includes('spatprodukt'))
  assert.ok(!byAreaIds(tech12).includes('spatprodukt'))
  assert.ok(byAreaIds(other12).includes('kettenregel'))
  assert.ok(byAreaIds(tech12).includes('raumgeometrie'))
  assert.ok(!byAreaIds(tech12).includes('binomial'))
  assert.ok(byAreaIds(other12).includes('binomial'))
  assert.ok(!byAreaIds(other12).includes('raumgeometrie'))
  assert.match(tech12.areas.find(area => area.id === 'additum-abschnittsweise').label, /Pflicht-Additum/)
  assert.ok(other12.areas.find(area => area.id === 'additum-sinusfunktionen').optional)
  assert.ok(byAreaIds(byGrade(schoolType, 13, { branch: 'technik', schoolYear: 2028 })).includes('binomial'))
  assert.ok(byAreaIds(byGrade(schoolType, 13, { branch: 'wirtschaft', schoolYear: 2028 })).includes('raumgeometrie'))
}
assert.ok(!byAreaIds(byGrade('fos', 11, { branch: 'technik', schoolYear: 2025 })).includes('spatprodukt'))
assert.ok(byAreaIds(byGrade('fos', 11, { branch: 'technik', schoolYear: 2026 })).includes('spatprodukt'))

for (const program of Object.values(by.programs)) {
  for (const edition of program.editions) {
    assert.ok(Object.hasOwn(by.sources, edition.source))
    for (const band of edition.bands) {
      for (const area of band.areas) {
        assert.ok((area.taskIds || []).every(id => rpTaskIds.has(id)), 'Alle referenzierten Bayern-Aufgaben liegen im Katalog')
      }
    }
  }
}

console.log('Lehrplankontext: alle 16 Bundesländer bestanden.')

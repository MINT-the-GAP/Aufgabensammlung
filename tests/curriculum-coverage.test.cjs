const assert = require('node:assert/strict')
const catalog = require('../assets/course-catalog.json')
const generator = require('../assets/course-generator.js')

const coverageYear = 2026
const report = process.argv.includes('--report')
const catalogTaskIds = new Set(catalog.tasks.map(task => task.id))
const jurisdictions = new Map()
const errors = []
const topicKey = tag => generator.normalizeTag(generator.canonicalTopic(tag))

function referenceEdition(program, grade, schoolYear, term) {
  const entryYear = schoolYear - grade + program.firstGrade
  return program.editions.filter(edition => {
    if (edition.sinceByGrade) return schoolYear >= edition.sinceByGrade[grade]
    return entryYear > edition.since || (entryYear === edition.since && term >= (edition.sinceTerm || 1))
  }).reduce((latest, edition) => {
    const start = value => value.sinceByGrade?.[grade] ?? value.since
    if (!latest || start(edition) > start(latest)) return edition
    if (start(edition) === start(latest) && (edition.sinceTerm || 1) > (latest.sinceTerm || 1)) return edition
    return latest
  }, null)
}

for (const [jurisdiction, curriculum] of Object.entries(catalog.curricula)) {
  const result = { label: curriculum.label, configurations: 0, current: 0, empty: [], gaps: [] }
  jurisdictions.set(jurisdiction, result)
  const resolve = settings => generator.resolveCurriculumSelection(catalog, jurisdiction, settings)
  const { first, last } = generator.curriculumSchoolYearRange(curriculum, coverageYear)
  const measured = new Map()
  for (const [schoolType, school] of Object.entries(curriculum.schools)) {
    for (const branch of school.branches || [school]) {
      const programs = branch.programs.map(id => curriculum.programs[id])
      for (let schoolYear = first; schoolYear <= last; schoolYear++) {
        const grades = generator.curriculumGradeOptions(catalog, jurisdiction, schoolType, branch.id, schoolYear)
        assert.equal(new Set(grades.map(grade => grade.id)).size, grades.length, jurisdiction + ' ' + schoolType + ' ' + branch.id + ' ' + schoolYear)
        for (const option of grades) {
          const grade = Number(option.id)
          const program = programs.find(entry => grade >= entry.firstGrade && grade <= entry.lastGrade)
          const settings = { schoolType, branch: branch.id, grade, schoolYear }
          try {
            const initial = resolve(settings)
            for (const start of initial.differentiationOptions.length ? initial.differentiationOptions : [{}]) {
              const differentiated = { ...settings, differentiationStart: start.id }
              const choice = resolve(differentiated)
              for (const term of choice.termOptions.length ? choice.termOptions : [{}]) {
                const timed = { ...differentiated, term: term.id }
                const withTerm = resolve(timed)
                for (const level of withTerm.levelOptions.length ? withTerm.levelOptions : [{}]) {
                  const context = { ...timed, level: level.id }
                  const selection = resolve(context)
                  assert.ok(!selection.needsTerm && !selection.needsLevel, 'Unvollständige Auswahl')
                  assert.ok(selection.bands.length, 'Kein Lernbereich für die Auswahl')
                  const edition = referenceEdition(program, grade, schoolYear, Number(term.id) || 1)
                  const source = curriculum.sources[edition.sourcesByLevel?.[level.id] || edition.source]
                  assert.equal(selection.source.url, source.url, 'Abweichende Fassungszuordnung')
                  assert.equal(selection.source.title, source.title, 'Abweichender Fassungsname')
                  assert.equal(new Set(selection.areas.map(area => area.id)).size, selection.areas.length)
                  result.configurations++
                  if (schoolYear !== coverageYear) continue
                  result.current++
                  if (!report) continue
                  const location = [school.label, branch.id && branch.label, option.label, start.label, term.label, level.label].filter(Boolean).join(' / ')
                  const key = JSON.stringify([branch.programs, branch.lowerLevel, grade, start.id, term.id, level.id])
                  if (!measured.has(key)) {
                    measured.set(key, measure(selection, area => resolve({ ...context, areas: [area.id] })))
                  }
                  record(result, location, measured.get(key))
                }
              }
            }
          } catch (error) {
            errors.push({ jurisdiction, settings, error: error.message })
          }
        }
      }
    }
  }
}

function measure(selection, withArea) {
  const baseline = new Set(generator.filterTasks(catalog, selection).map(task => task.id))
  let available = baseline.size > 0
  const gaps = []
  for (const area of selection.areas) {
    assert.ok((area.taskIds || []).every(id => catalogTaskIds.has(id)), 'Ungültige Aufgabenreferenz in ' + area.id)
    const tasks = generator.filterTasks(catalog, withArea(area))
    const focus = new Set((area.focusTags || area.tags).map(topicKey))
    const hasMatch = tasks.some(task => task.topics.some(tag => focus.has(topicKey(tag))) || !baseline.has(task.id))
    if (!hasMatch) gaps.push(area.label)
    available ||= tasks.length > 0
  }
  return { available, gaps }
}

function record(result, context, measurement) {
  if (!measurement.available) result.empty.push(context)
  measurement.gaps.forEach(area => result.gaps.push({ context, area }))
}

assert.equal(jurisdictions.size, 16)
assert.deepEqual(errors, [], 'Auflösungsfehler in den Lehrplänen')
if (report) console.log(JSON.stringify(Object.fromEntries(jurisdictions), null, 2))
else console.log('Lehrplanmatrix: ' + [...jurisdictions.values()].reduce((sum, entry) => sum + entry.configurations, 0) + ' Auswahlen für alle 16 Länder geprüft.')

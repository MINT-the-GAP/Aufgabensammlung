const assert = require('node:assert/strict')
const { withCurriculumBrowser } = require('./schleswig-holstein.cjs')

withCurriculumBrowser('DE-SL', async ({ page, control, area, open, chooseTheme, generate, generateInEditor }) => {
  const land = control('BundeslandSelect')
  const schoolType = control('SchulartSelect')
  const branch = control('CurriculumBranchSelect')
  const year = control('SchuljahrSelect')
  const grade = control('KlasseSelect')
  const term = control('HalbjahrSelect')
  const level = control('AnforderungsniveauSelect')
  const source = control('CurriculumSource')
  const options = select => select.locator('option:not([value=""])').evaluateAll(entries => entries.map(entry => entry.value))

  async function school(type, schoolYear, selectedGrade, selectedBranch) {
    await schoolType.selectOption(type)
    if (selectedBranch) await branch.selectOption(selectedBranch)
    await year.selectOption(String(schoolYear))
    await grade.selectOption(String(selectedGrade))
  }

  async function checkAlert(button, message) {
    const alert = page.waitForEvent('dialog').then(async dialog => {
      const actual = dialog.message()
      await dialog.accept()
      return actual
    })
    await control(button).click()
    assert.match(await alert, message)
  }

  async function course(context, topic, theme, editor = false) {
    await area(topic).check()
    await chooseTheme(theme)
    const settings = { ...context, areas: [topic] }
    if (editor) await generateInEditor(settings, 2, [theme])
    else await generate(settings, 2)
  }

  await open()
  await land.selectOption('saarland')
  await school('grundschule', 2026, 1)
  assert.match(await source.textContent(), /Kernlehrplan Mathematik Grundschule \(2009\)/)
  await area('rechnen').check()
  await chooseTheme('Addition')
  await control('TaskCountInput').fill('4')
  await checkAlert('GeneratorDirectSubmit', /nur 3 statt 4 .*Aufgaben verfügbar/i)
  await area('rechnen').uncheck()
  await area('daten').check()
  await checkAlert('GeneratorSubmit', /0 passende Aufgaben verfügbar/i)
  await area('daten').uncheck()
  await course({ schoolType: 'grundschule', grade: 1 }, 'rechnen', 'Addition')

  const gem = { schoolType: 'gemeinschaftsschule', branch: 'sek1' }
  await open()
  await school(gem.schoolType, 2025, 9, gem.branch)
  await level.selectOption('g')
  assert.match(await source.textContent(), /9 G \(2018\)/)
  await year.selectOption('2026')
  assert.match(await source.textContent(), /9 G \(2026\)/)
  assert.deepEqual(await options(level), ['g', 'e', 'a'])
  await course({ ...gem, grade: 9, level: 'g' }, 'prozent', 'Prozent')

  await open()
  await grade.selectOption('10')
  assert.equal(await level.inputValue(), '')
  assert.deepEqual(await options(level), ['e', 'a'])
  await level.selectOption('e')
  assert.equal(await area('sinus-kosinussatz').count(), 0)
  await course({ ...gem, grade: 10, level: 'e' }, 'quadratisch', 'Quadratische Funktionen')

  await open()
  await level.selectOption('a')
  assert.equal(await area('sinus-kosinussatz').count(), 1)
  await course({ ...gem, grade: 10, level: 'a' }, 'quadratisch', 'Quadratische Funktionen')

  await open()
  await school('gymnasium', 2025, 10, 'g8')
  assert.match(await source.textContent(), /Einführungsphase · auslaufendes G8/)
  await course({ schoolType: 'gymnasium', branch: 'g8', grade: 10, schoolYear: 2025 }, 'ableitungen', 'Ableitungen')

  await open()
  await year.selectOption('2026')
  assert.equal(await grade.inputValue(), '')
  assert.deepEqual(await options(grade), ['11', '12'])
  await grade.selectOption('11')
  assert.deepEqual(await options(term), ['1', '2'])
  await term.selectOption('2')
  await level.selectOption('gk')
  assert.match(await source.textContent(), /Hauptphase 1–2.*Grundkurs/)
  await branch.selectOption('uebergang-2026')
  assert.deepEqual(await options(grade), ['10'])
  await grade.selectOption('10')
  assert.match(await source.textContent(), /Einführungsphase · Übergangsangebot 2026\/27/)

  await branch.selectOption('g9')
  await grade.selectOption('10')
  assert.match(await source.textContent(), /Sekundarstufe I/)
  assert.equal(await area('ableitungen').count(), 0)
  await course({ schoolType: 'gymnasium', branch: 'g9', grade: 10 }, 'potenzen', 'Potenzen')

  await open()
  await year.selectOption('2027')
  await grade.selectOption('11')
  assert.match(await source.textContent(), /Neue GOS-VO/)
  await course({ schoolType: 'gymnasium', branch: 'g9', grade: 11, schoolYear: 2027 }, 'ableitungen', 'Ableitungen')

  await open()
  await school('beruflichesGymnasium', 2026, 13, 'informatik')
  assert.deepEqual(await options(branch), ['wirtschaft', 'technik', 'gesundheit-soziales', 'informatik'])
  await term.selectOption('2')
  await level.selectOption('lk')
  assert.match(await source.textContent(), /Hauptphase 4.*Leistungskurs \(2019\)/)
  await course({ schoolType: 'beruflichesGymnasium', branch: 'informatik', grade: 13, term: 2, level: 'lk' },
    'binomial', 'Binomialverteilung', true)

  await land.selectOption('rheinland-pfalz')
  assert.equal(await schoolType.inputValue(), '')
  assert.ok((await options(schoolType)).includes('realschuleplus'))
  await land.selectOption('anderes')
  assert.equal(await control('SchulartWrap').isVisible(), false)
  await land.selectOption('saarland')
  assert.equal(await schoolType.inputValue(), '')
  assert.equal(await grade.inputValue(), '')
  assert.equal(await level.inputValue(), '')
  assert.equal(await area('binomial').count(), 0)
  console.log('Saarland: sieben Direktkurse, ein LiveEditor-Kurs, Fassungs- und Niveauwechsel sowie null und zu wenige Treffer geprüft.')
}).catch(error => {
  console.error(error)
  process.exitCode = 1
})

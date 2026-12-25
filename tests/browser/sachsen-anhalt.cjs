const assert = require('node:assert/strict')
const { withCurriculumBrowser } = require('./schleswig-holstein.cjs')

withCurriculumBrowser('DE-ST', async ({ page, control, area, open, school, chooseTheme, generate, generateInEditor }) => {
  const land = control('BundeslandSelect')
  const year = control('SchuljahrSelect')
  const grade = control('KlasseSelect')
  const level = control('AnforderungsniveauSelect')
  const source = control('CurriculumSource')

  await open()
  await land.selectOption('sachsen-anhalt')
  await school('grundschule', 4)
  await year.selectOption('2025')
  assert.match(await source.textContent(), /Grundschule \(2019\)/)
  assert.match(await area('schriftliche-division').locator('..').textContent(), /Zehnervielfachen/)
  await year.selectOption('2026')
  assert.match(await source.textContent(), /Grundschule \(2026\)/)
  assert.match(await area('schriftliche-division').locator('..').textContent(), /einfache Aufgaben/)
  await area('schriftliche-division').check()
  await chooseTheme('Division')
  await generate({ schoolType: 'grundschule', grade: 4, areas: ['schriftliche-division'] }, 2)

  for (const [branch, topic, theme] of [
    ['hs', 'gleichungssysteme', 'Gleichungssysteme'],
    ['rs', 'quadratisch', 'Quadratische Funktionen'],
  ]) {
    await open()
    await school('sekundarschule', 9, null, branch)
    assert.match(await source.textContent(), /Sekundarschule \(2019\)/)
    assert.equal(await grade.locator('option[value="10"]').count(), branch === 'hs' ? 0 : 1)
    assert.equal(await area('quadratisch').count(), branch === 'hs' ? 0 : 1)
    await area(topic).check()
    await chooseTheme(theme)
    await generate({ schoolType: 'sekundarschule', branch, grade: 9, areas: [topic] }, 2)
  }

  await open()
  await school('gemeinschaftsschule', 8, 'gemeinsam', 'gemeinsam')
  assert.equal(await area('ungleichungen').count(), 0)
  await level.selectOption('gymnasial')
  assert.equal(await area('ungleichungen').count(), 1)
  await school('gemeinschaftsschule', 9, null, 'gymnasial')
  assert.match(await source.textContent(), /Gymnasium \(2022\)/)
  await area('logarithmen').check()
  await chooseTheme('Logarithmen')
  await generate({ schoolType: 'gemeinschaftsschule', branch: 'gymnasial', grade: 9, areas: ['logarithmen'] }, 2)

  for (const [course, topic, theme] of [
    ['g', 'gleichungssysteme', 'Gleichungssysteme'],
    ['e', 'quadratisch', 'Quadratische Funktionen'],
  ]) {
    await open()
    await school('igs', 9, course, 'integriert')
    assert.equal(await area('quadratisch').count(), course === 'g' ? 0 : 1)
    await area(topic).check()
    await chooseTheme(theme)
    await generate({ schoolType: 'igs', branch: 'integriert', grade: 9, level: course, areas: [topic] }, 2)
  }

  await open()
  await school('igs', 10, null, 'integriert')
  assert.match(await source.textContent(), /Realschulabschluss/)
  assert.equal(await control('AnforderungsniveauWrap').isVisible(), false)
  await grade.selectOption('11')
  assert.match(await grade.locator('option:checked').textContent(), /Einführungsphase/)
  await school('kgs', 10, null, 'gymnasial')
  assert.match(await grade.locator('option:checked').textContent(), /Einführungsphase/)
  await area('vektoren').check()
  await chooseTheme('Vektoren')
  await generate({ schoolType: 'kgs', branch: 'gymnasial', grade: 10, areas: ['vektoren'] }, 2)

  await open()
  await school('gymnasium', 12, 'ga')
  assert.match(await source.textContent(), /Qualifikationsphase.*11–12/)
  assert.equal(await area('kettenregel').count(), 0)
  await area('ableitungen').check()
  await chooseTheme('Ableitungen')
  await generate({ schoolType: 'gymnasium', grade: 12, level: 'ga', areas: ['ableitungen'] }, 2)

  await open()
  await school('bgy', 13, 'ea')
  assert.match(await source.textContent(), /Qualifikationsphase.*12–13.*Berufliches Gymnasium \(2022\)/)
  assert.equal(await area('normalverteilung').count(), 1)
  await area('kettenregel').check()
  await chooseTheme('Kettenregel')
  const bgy = { schoolType: 'bgy', grade: 13, level: 'ea', areas: ['kettenregel'] }
  await generate(bgy, 2)

  await open()
  await chooseTheme('Kettenregel')
  await generateInEditor(bgy, 2, ['Kettenregel'])
  if (await control('GeneratorOverlay').isVisible()) await control('GeneratorCloseButton').click()

  async function checkAlert(button, message) {
    const alert = page.waitForEvent('dialog').then(async dialog => {
      const actual = dialog.message()
      await dialog.accept()
      return actual
    })
    await control(button).click()
    assert.match(await alert, message)
  }

  await open()
  await school('grundschule', 1)
  await area('rechnen').check()
  await chooseTheme('Addition')
  await control('TaskCountInput').fill('4')
  await checkAlert('GeneratorDirectSubmit', /nur 3 statt 4 .*Aufgaben verfügbar/i)
  await area('rechnen').uncheck()
  await area('daten').check()
  await checkAlert('GeneratorSubmit', /0 passende Aufgaben verfügbar/i)

  await school('igs', 9, 'e', 'integriert')
  await area('quadratisch').check()
  await chooseTheme('Quadratische Funktionen')
  for (const option of ['sachsen', 'berlin', 'brandenburg', 'anderes', 'sachsen-anhalt']) {
    await land.selectOption(option)
    for (const name of ['SchulartSelect', 'CurriculumBranchSelect', 'KlasseSelect', 'AnforderungsniveauSelect']) {
      assert.equal(await control(name).inputValue(), '')
    }
    assert.equal(await control('ThemeChips').textContent(), '')
  }
  console.log('Sachsen-Anhalt: neun Direktkurse, LiveEditor, Grundschulwechsel, Schulzweige, Niveaus und Treffermeldungen geprüft.')
}).catch(error => { console.error(error); process.exitCode = 1 })

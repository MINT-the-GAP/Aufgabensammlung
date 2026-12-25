const assert = require('node:assert/strict')
const { withCurriculumBrowser } = require('./schleswig-holstein.cjs')

withCurriculumBrowser('DE-NW', async ({ page, control, area, open, school, chooseTheme, generate, generateInEditor }) => {
  const land = control('BundeslandSelect')
  const year = control('SchuljahrSelect')
  const grade = control('KlasseSelect')
  const level = control('AnforderungsniveauSelect')
  const source = control('CurriculumSource')

  async function checkAlert(button, message) {
    const alert = page.waitForEvent('dialog').then(async dialog => {
      const actual = dialog.message()
      await dialog.accept()
      return actual
    })
    await control(button).click()
    assert.match(await alert, message)
  }

  async function course(options, topic, theme) {
    await area(topic).check()
    await chooseTheme(theme)
    await generate({ ...options, areas: [topic] }, 2)
  }

  await open()
  await land.selectOption('nordrhein-westfalen')
  await school('grundschule', 1)
  assert.match(await source.textContent(), /Grundschule \(2021/)
  await area('rechnen').check()
  await chooseTheme('Addition')
  await control('TaskCountInput').fill('4')
  await checkAlert('GeneratorDirectSubmit', /nur 3 statt 4 .*Aufgaben verfügbar/i)
  await area('rechnen').uncheck()
  await area('daten').check()
  await checkAlert('GeneratorSubmit', /0 passende Aufgaben verfügbar/i)
  await area('daten').uncheck()
  await course({ schoolType: 'grundschule', grade: 1 }, 'rechnen', 'Addition')

  await open()
  await school('hauptschule', 9, 'g', 'bis9')
  assert.match(await source.textContent(), /Hauptschule \(2022\)/)
  await school('hauptschule', 10, null, '10a')
  assert.match(await source.textContent(), /Typ A · EESA.*Hauptschule \(2011\)/)
  assert.equal(await area('quadratisch').count(), 0)
  await course({ schoolType: 'hauptschule', branch: '10a', grade: 10 }, 'linear', 'Lineare Funktionen')

  await open()
  await school('hauptschule', 10, null, '10b')
  assert.match(await source.textContent(), /Typ B · MSA.*Hauptschule \(2011\)/)
  await year.selectOption('2027')
  assert.equal(await grade.inputValue(), '10')
  assert.match(await source.textContent(), /Hauptschule \(2022\)/)
  await course({ schoolType: 'hauptschule', branch: '10b', grade: 10, schoolYear: 2027 }, 'quadratisch', 'Quadratische Funktionen')

  await open()
  await school('gesamtschule', 8, 'g', 'sek1')
  assert.equal(await area('linear').count(), 0)
  await level.selectOption('e')
  await course({ schoolType: 'gesamtschule', branch: 'sek1', grade: 8, level: 'e' }, 'linear', 'Lineare Funktionen')

  await open()
  await school('sekundarschule', 8, null, 'kooperativ-real')
  assert.match(await source.textContent(), /Realschule \(2022\)/)
  await school('sekundarschule', 8, 'g', 'integriert')
  assert.match(await level.locator('option:checked').textContent(), /Grundebene/)
  assert.equal(await area('linear').count(), 0)
  await course({ schoolType: 'sekundarschule', branch: 'integriert', grade: 8, level: 'g' }, 'prozent', 'Prozent')

  await open()
  await school('gymnasium', 10, null, 'g8')
  assert.match(await grade.locator('option:checked').textContent(), /Einführungsphase/)
  await course({ schoolType: 'gymnasium', branch: 'g8', grade: 10 }, 'ableitungen', 'Ableitungen')

  await open()
  await school('gymnasium', 13, 'gk', 'g9')
  await year.selectOption('2025')
  assert.equal(await grade.inputValue(), '')
  assert.equal(await grade.locator('option[value="13"]').count(), 0)
  assert.equal(await level.inputValue(), '')
  await year.selectOption('2027')
  await grade.selectOption('12')
  await level.selectOption('lk')
  assert.match(await source.textContent(), /Qualifikationsphase.*\(2023\)/)
  await grade.selectOption('11')
  assert.match(await source.textContent(), /Einführungsphase.*\(2026, gültig ab 2027\/28\)/)
  await course({ schoolType: 'gymnasium', branch: 'g9', grade: 11, schoolYear: 2027 }, 'ableitungen', 'Ableitungen')

  await open()
  await school('bgy', 11, null, 'wirtschaft-gk')
  await year.selectOption('2027')
  assert.match(await source.textContent(), /neue Anlage D.*Wirtschaft und Verwaltung.*noch nicht einsehbar/)
  await grade.selectOption('12')
  assert.doesNotMatch(await source.textContent(), /neue Anlage D/)
  await course({ schoolType: 'bgy', branch: 'wirtschaft-gk', grade: 12, schoolYear: 2027 }, 'ableitungsregeln', 'Produktregel')

  await open()
  await school('bgy', 13, null, 'technik-lk')
  assert.match(await source.textContent(), /Berufliches Gymnasium · Technik · Mathematik LK/)
  const technique = { schoolType: 'bgy', branch: 'technik-lk', grade: 13 }
  await course(technique, 'vektoren', 'Vektoren')

  await open()
  await chooseTheme('Vektoren')
  await generateInEditor({ ...technique, areas: ['vektoren'] }, 2, ['Vektoren'])
  if (await control('GeneratorOverlay').isVisible()) await control('GeneratorCloseButton').click()

  await open()
  await year.selectOption('2030')
  await land.selectOption('hessen')
  await school('gymnasium', 11, null, 'g9')
  await control('HalbjahrSelect').selectOption('1')
  assert.match(await source.textContent(), /Hessen.*Ausgabe 2024/)
  for (const option of ['thueringen', 'sachsen', 'anderes', 'nordrhein-westfalen']) {
    await land.selectOption(option)
    for (const name of ['SchulartSelect', 'CurriculumBranchSelect', 'KlasseSelect',
      'HalbjahrSelect', 'AnforderungsniveauSelect']) {
      assert.equal(await control(name).inputValue(), '')
    }
    assert.equal(await control('ThemeChips').textContent(), '')
  }

  console.log('Nordrhein-Westfalen: neun Direktkurse, LiveEditor, Fassungswechsel, G8/G9 und Treffermeldungen geprüft.')
}).catch(error => { console.error(error); process.exitCode = 1 })

const assert = require('node:assert/strict')
const { withCurriculumBrowser } = require('./schleswig-holstein.cjs')

withCurriculumBrowser('DE-BE', async ({ page, control, area, open, school, chooseTheme, generate, generateInEditor }) => {
  const land = control('BundeslandSelect')
  const grade = control('KlasseSelect')
  const year = control('SchuljahrSelect')
  const level = control('AnforderungsniveauSelect')
  const source = control('CurriculumSource')

  await open()
  for (const option of ['berlin', 'brandenburg', 'berlin']) {
    await land.selectOption(option)
    if (await grade.inputValue()) assert.fail('Ein Jahrgang blieb beim Bundeslandwechsel ausgewählt.')
    await school('grundschule', 3)
    await year.selectOption('2024')
    assert.match(await source.textContent(), /2023/)
    await grade.selectOption('4')
    const transition = option === 'berlin' ? /2015/ : /2023/
    assert.match(await source.textContent(), transition)
    await school('gymnasium', 8)
    await year.selectOption('2024')
    assert.match(await source.textContent(), /2023/)
    await grade.selectOption('9')
    assert.match(await source.textContent(), transition)
    await year.selectOption('2025')
    assert.match(await source.textContent(), /2023/)
  }

  await school('gymnasium-grundstaendig', 6)
  assert.equal(await area('prozentdarstellung').count(), 1)
  await school('grundschule', 6)
  await area('bruchdarstellung').check()
  await chooseTheme('Bruchrechnung')
  await generate({ schoolType: 'grundschule', grade: 6, areas: ['bruchdarstellung'] }, 2)

  for (const course of ['gr', 'er']) {
    await open()
    await school('iss', 9, course)
    assert.equal(await grade.locator('option[value="11"]').count(), 0)
    assert.equal(await area('quadratisch').count(), course === 'gr' ? 0 : 1)
    const topic = course === 'gr' ? 'lineare-funktionen' : 'quadratisch'
    await area(topic).check()
    await chooseTheme(course === 'gr' ? 'Lineare Funktionen' : 'Quadratische Funktionen')
    await generate({ schoolType: 'iss', grade: 9, level: course, areas: [topic] }, 2)
  }

  await open()
  await school('gemeinschaftsschule-gost', 11)
  assert.match(await source.textContent(), /Einführungsphase/)
  await school('iss-gost', 12, 'ga')
  assert.match(await source.textContent(), /Qualifikationsphase/)
  await school('gemeinschaftsschule', 8, 'gr-vertiefung')
  assert.equal(await grade.locator('option[value="1"]').count(), 1)
  assert.match(await level.locator('option:checked').textContent(), /Grundniveau.*Vertiefungen/)
  await area('lineare-funktionen').check()
  await chooseTheme('Lineare Funktionen')
  await generate({
    schoolType: 'gemeinschaftsschule', grade: 8, level: 'gr-vertiefung', areas: ['lineare-funktionen'],
  }, 2)

  await open()
  await school('gymnasium', 10)
  assert.match(await grade.locator('option:checked').textContent(), /Einführungsphase/)
  await area('logarithmen').check()
  await chooseTheme('Logarithmen')
  await generate({ schoolType: 'gymnasium', grade: 10, areas: ['logarithmen'] }, 2)

  await open()
  await school('bgy', 12, 'ga')
  assert.match(await source.locator('a').textContent(), /^Berlin.*2014/)
  assert.equal(await area('binomial').count(), 0)
  assert.equal(await area('ableitungen-vertieft').count(), 0)
  await level.selectOption('ea')
  await area('ableitungen-vertieft').check()
  await chooseTheme('Quotientenregel')
  await generate({ schoolType: 'bgy', grade: 12, level: 'ea', areas: ['ableitungen-vertieft'] }, 2)

  await open()
  await school('bgy', 13, 'ga')
  assert.equal(await area('hypothesentests').count(), 0)
  await area('binomial').check()
  await chooseTheme('Binomialverteilung')
  const bgy = { schoolType: 'bgy', grade: 13, level: 'ga', areas: ['binomial'] }
  await generate(bgy, 2)

  await open()
  await chooseTheme('Binomialverteilung')
  await generateInEditor(bgy, 2, ['Binomialverteilung'])
  if (await control('GeneratorOverlay').isVisible()) await control('GeneratorCloseButton').click()

  const acceptAlert = () => page.waitForEvent('dialog').then(async dialog => {
    const message = dialog.message()
    await dialog.accept()
    return message
  })

  await open()
  await school('grundschule', 1)
  await area('rechnen').check()
  await chooseTheme('Addition')
  await control('TaskCountInput').fill('4')
  const shortage = acceptAlert()
  await control('GeneratorDirectSubmit').click()
  assert.match(await shortage, /nur 3 statt 4 .*Aufgaben verfügbar/i)
  await area('rechnen').uncheck()
  await area('daten').check()
  const empty = acceptAlert()
  await control('GeneratorSubmit').click()
  assert.match(await empty, /0 passende Aufgaben verfügbar/i)

  for (const option of ['brandenburg', 'mecklenburg-vorpommern', 'bremen', 'niedersachsen', 'hamburg', 'schleswig-holstein', 'sachsen', 'anderes', 'berlin']) {
    await land.selectOption(option)
    assert.equal(await control('SchulartSelect').inputValue(), '')
    assert.equal(await grade.inputValue(), '')
    assert.equal(await level.inputValue(), '')
    assert.equal(await control('ThemeChips').textContent(), '')
  }
  console.log('Berlin: sieben Direktkurse, LiveEditor, Wechsel zu Brandenburg, Niveaus und Treffermeldungen geprüft.')
}).catch(error => { console.error(error); process.exitCode = 1 })

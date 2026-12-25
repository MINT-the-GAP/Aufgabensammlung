const assert = require('node:assert/strict')
const { withCurriculumBrowser } = require('./schleswig-holstein.cjs')

withCurriculumBrowser('DE-BB', async ({ page, control, area, open, school, chooseTheme, generate, generateInEditor }) => {
  const land = control('BundeslandSelect')
  const year = control('SchuljahrSelect')
  const grade = control('KlasseSelect')
  const source = control('CurriculumSource')
  const level = control('AnforderungsniveauSelect')

  await open()
  await land.selectOption('brandenburg')
  await school('grundschule', 2)
  await year.selectOption('2023')
  assert.match(await source.textContent(), /2023/)
  for (const primaryGrade of ['3', '4']) {
    await grade.selectOption(primaryGrade)
    assert.match(await source.textContent(), /2015/)
    for (const newYear of ['2024', '2025']) {
      await year.selectOption(newYear)
      assert.match(await source.textContent(), /2023/)
    }
    await year.selectOption('2023')
  }
  await school('grundschule', 6)
  await area('bruchdarstellung').check()
  await chooseTheme('Bruchrechnung')
  await generate({ schoolType: 'grundschule', grade: 6, areas: ['bruchdarstellung'] }, 2)

  for (const course of ['a', 'b']) {
    await open()
    await school('oberschule', 9, course)
    await year.selectOption('2023')
    assert.match(await source.textContent(), /2015/)
    assert.match(await level.locator('option:checked').textContent(), course === 'a' ? /A-Kurs/ : /B-Kurs/)
    assert.equal(await area('quadratisch').count(), course === 'a' ? 0 : 1)
    await year.selectOption('2026')
    assert.match(await level.locator('option:checked').textContent(), course === 'a' ? /A-Kurs/ : /B-Kurs/)
    await year.selectOption('2027')
    assert.match(await level.locator('option:checked').textContent(), course === 'a' ? /G-Kurs/ : /E-Kurs/)
    assert.equal(await level.inputValue(), course)
    const topic = course === 'a' ? 'lineare-funktionen' : 'quadratisch'
    await area(topic).check()
    await chooseTheme(course === 'a' ? 'Lineare Funktionen' : 'Quadratische Funktionen')
    await generate({ schoolType: 'oberschule', grade: 9, level: course, schoolYear: 2027, areas: [topic] }, 2)
  }

  for (const course of ['g', 'e']) {
    await open()
    await school('gesamtschule', 10, course)
    assert.equal(await grade.locator('option[value="11"]').count(), 0)
    assert.equal(await area('logarithmen').count(), course === 'g' ? 0 : 1)
    const topic = course === 'g' ? 'quadratisch' : 'logarithmen'
    await area(topic).check()
    await chooseTheme(course === 'g' ? 'Quadratische Funktionen' : 'Logarithmen')
    await generate({ schoolType: 'gesamtschule', grade: 10, level: course, areas: [topic] }, 2)
  }

  await open()
  await school('gymnasium', 8)
  await year.selectOption('2023')
  assert.match(await source.textContent(), /2023/)
  await grade.selectOption('9')
  assert.match(await source.textContent(), /2015/)
  for (const newYear of ['2024', '2025']) {
    await year.selectOption(newYear)
    assert.match(await source.textContent(), /2023/)
  }
  await school('gymnasium', 10)
  assert.match(await grade.locator('option:checked').textContent(), /Einführungsphase/)
  await area('logarithmen').check()
  await chooseTheme('Logarithmen')
  await generate({ schoolType: 'gymnasium', grade: 10, areas: ['logarithmen'] }, 2)

  await open()
  await school('gesamtschule-gost', 11)
  assert.match(await source.textContent(), /Einführungsphase.*2022/)
  await school('bgy', 13, 'ga')
  assert.match(await source.textContent(), /Qualifikationsphase.*2022/)
  assert.equal(await area('hypothesentests').count(), 0)
  await level.selectOption('ea')
  assert.equal(await area('hypothesentests').count(), 1)
  await area('binomial').check()
  await chooseTheme('Binomialverteilung')
  const bgy = { schoolType: 'bgy', grade: 13, level: 'ea', areas: ['binomial'] }
  await generate(bgy, 2)

  await open()
  await chooseTheme('Binomialverteilung')
  await generateInEditor(bgy, 2, ['Binomialverteilung'])
  if (await control('GeneratorOverlay').isVisible()) await control('GeneratorCloseButton').click()

  await open()
  await school('grundschule', 1)
  await area('rechnen').check()
  await chooseTheme('Addition')
  await control('TaskCountInput').fill('4')
  const alert = page.waitForEvent('dialog').then(async dialog => {
    const message = dialog.message()
    await dialog.accept()
    return message
  })
  await control('GeneratorDirectSubmit').click()
  assert.match(await alert, /nur 3 statt 4 .*Aufgaben verfügbar/i)

  await area('rechnen').uncheck()
  await area('daten').check()
  const empty = page.waitForEvent('dialog').then(async dialog => {
    const message = dialog.message()
    await dialog.accept()
    return message
  })
  await control('GeneratorSubmit').click()
  assert.match(await empty, /0 passende Aufgaben verfügbar/i)

  for (const option of ['mecklenburg-vorpommern', 'bremen', 'niedersachsen', 'hamburg', 'schleswig-holstein', 'sachsen', 'anderes', 'brandenburg']) {
    await land.selectOption(option)
    assert.equal(await control('SchulartSelect').inputValue(), '')
    assert.equal(await grade.inputValue(), '')
    assert.equal(await level.inputValue(), '')
    assert.equal(await control('ThemeChips').textContent(), '')
  }
  console.log('Brandenburg: sieben Direktkurse, LiveEditor, Fassungen, Kursniveaus und zu wenige Treffer geprüft.')
}).catch(error => { console.error(error); process.exitCode = 1 })

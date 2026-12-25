const assert = require('node:assert/strict')
const { withCurriculumBrowser } = require('./schleswig-holstein.cjs')

withCurriculumBrowser('DE-HE', async ({ page, control, area, open, school, chooseTheme, generate, generateInEditor }) => {
  const land = control('BundeslandSelect')
  const branch = control('CurriculumBranchSelect')
  const grade = control('KlasseSelect')
  const year = control('SchuljahrSelect')
  const term = control('HalbjahrSelect')
  const level = control('AnforderungsniveauSelect')
  const start = control('DifferenzierungsbeginnSelect')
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
  await land.selectOption('hessen')
  await school('grundschule', 1)
  assert.equal(await control('HalbjahrWrap').isVisible(), false)
  assert.match(await source.textContent(), /Primarstufe \(2011\)/)
  await area('rechnen').check()
  await chooseTheme('Addition')
  await control('TaskCountInput').fill('4')
  await checkAlert('GeneratorDirectSubmit', /nur 3 statt 4 .*Aufgaben verfügbar/i)
  await area('rechnen').uncheck()
  await area('daten').check()
  await checkAlert('GeneratorSubmit', /0 passende Aufgaben verfügbar/i)
  await area('daten').uncheck()
  await course({ schoolType: 'grundschule', grade: 1 }, 'rechnen', 'Addition')

  for (const [path, gradeNumber, plan, topic, theme] of [
    ['praxis', 8, /Hauptschule/, 'prozent', 'Prozent'],
    ['mittel', 9, /Realschule/, 'quadratisch', 'Quadratische Funktionen'],
  ]) {
    await open()
    await school('mittelstufenschule', gradeNumber, null, path)
    assert.match(await source.textContent(), plan)
    await course({ schoolType: 'mittelstufenschule', grade: gradeNumber, branch: path }, topic, theme)
  }

  await open()
  await school('igs', 8, 'g', 'zwei')
  assert.equal(await start.inputValue(), '7.1')
  assert.deepEqual(await level.locator('option:not([value=""])').evaluateAll(options => options.map(option => option.value)), ['g', 'e'])
  assert.equal(await area('linear').count(), 0)
  await level.selectOption('e')
  await course({ schoolType: 'igs', branch: 'zwei', grade: 8, level: 'e' }, 'linear', 'Lineare Funktionen')

  await open()
  await school('igs', 8, 'a', 'drei')
  assert.deepEqual(await level.locator('option:not([value=""])').evaluateAll(options => options.map(option => option.value)), ['c', 'b', 'a'])
  await grade.selectOption('5')
  await start.selectOption('5.2')
  assert.equal(await control('HalbjahrWrap').isVisible(), true)
  await term.selectOption('1')
  assert.equal(await control('AnforderungsniveauWrap').isVisible(), false)
  await term.selectOption('2')
  assert.equal(await control('AnforderungsniveauWrap').isVisible(), true)
  await grade.selectOption('7')
  await start.selectOption('8.1')
  assert.equal(await control('HalbjahrWrap').isVisible(), false)
  assert.equal(await control('AnforderungsniveauWrap').isVisible(), false)
  await start.selectOption('7.1')
  await level.selectOption('a')
  await course({ schoolType: 'igs', branch: 'drei', grade: 7, level: 'a' }, 'potenzen', 'Potenzen')

  await open()
  await school('igs', 8, 'a', 'binnen-drei')
  assert.match(await level.locator('option:checked').textContent(), /A-Niveau/)
  await school('igs', 9, null, 'abschluss-haupt')
  assert.match(await source.textContent(), /Hauptschule \(2011\)/)
  await school('kgs', 9, null, 'real')
  assert.match(await source.textContent(), /Realschule \(2011\)/)
  await course({ schoolType: 'kgs', branch: 'real', grade: 9 }, 'quadratisch', 'Quadratische Funktionen')

  await open()
  await school('gymnasium', 10, null, 'g8')
  await year.selectOption('2024')
  assert.equal(await term.inputValue(), '')
  await checkAlert('GeneratorDirectSubmit', /Halbjahr wählen/)
  await term.selectOption('1')
  assert.match(await source.textContent(), /Ausgabe 2016/)
  await term.selectOption('2')
  assert.match(await source.textContent(), /Ausgabe 2024/)
  await course({ schoolType: 'gymnasium', branch: 'g8', grade: 10, schoolYear: 2024, term: 2 },
    'e2-ableitung', 'Ableitungen')

  await open()
  await school('gymnasium', 11, null, 'g8')
  await year.selectOption('2025')
  await term.selectOption('1')
  await level.selectOption('gk')
  assert.match(await source.textContent(), /Q1.*Ausgabe 2024/)
  await area('q1-ableitungsregeln').check()
  await chooseTheme('Produktregel')
  await term.selectOption('2')
  assert.match(await source.textContent(), /Q2.*Ausgabe 2024/)
  assert.equal(await area('q1-ableitungsregeln').count(), 0)
  assert.equal(await control('ThemeChips').textContent(), '')
  assert.equal(await area('verschoben-q1-ableitungsregeln').count(), 1)
  await grade.selectOption('12')
  assert.equal(await term.inputValue(), '')
  await term.selectOption('1')
  await level.selectOption('gk')
  assert.match(await source.textContent(), /Q3.*Ausgabe 2016/)
  assert.equal(await area('verschoben-q2-analysis').count(), 0)
  await branch.selectOption('g9')
  assert.equal(await term.inputValue(), '')
  await school('gymnasium', 11, null, 'g9')
  assert.match(await grade.locator('option:checked').textContent(), /Einführungsphase/)
  await term.selectOption('1')
  await course({ schoolType: 'gymnasium', branch: 'g9', grade: 11, term: 1 }, 'e2-ableitung', 'Ableitungen')

  await open()
  await school('bgy', 13)
  await term.selectOption('1')
  await level.selectOption('gk')
  assert.match(await source.textContent(), /Q3.*Ausgabe 2024/)
  assert.equal(await area('q3-normalverteilung').count(), 0)
  await level.selectOption('lk')
  assert.equal(await area('q3-normalverteilung').count(), 1)
  const bgy = { schoolType: 'bgy', grade: 13, term: 1, level: 'lk' }
  await course(bgy, 'q3-binomial', 'Binomialverteilung')

  await open()
  await chooseTheme('Binomialverteilung')
  await generateInEditor({ ...bgy, areas: ['q3-binomial'] }, 2, ['Binomialverteilung'])
  if (await control('GeneratorOverlay').isVisible()) await control('GeneratorCloseButton').click()

  await open()
  for (const option of ['thueringen', 'sachsen', 'anderes', 'hessen']) {
    await land.selectOption(option)
    for (const name of ['SchulartSelect', 'CurriculumBranchSelect', 'KlasseSelect', 'HalbjahrSelect',
      'AnforderungsniveauSelect', 'DifferenzierungsbeginnSelect']) {
      assert.equal(await control(name).inputValue(), '')
    }
    assert.equal(await control('ThemeChips').textContent(), '')
  }
  console.log('Hessen: neun Direktkurse, LiveEditor, Halbjahre, Fassungswechsel, Schulzweige und Treffermeldungen geprüft.')
}).catch(error => { console.error(error); process.exitCode = 1 })

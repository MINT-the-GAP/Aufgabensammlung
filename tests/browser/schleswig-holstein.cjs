const assert = require('node:assert/strict')
const path = require('node:path')
const { gunzipSync } = require('node:zlib')
const { chromium } = require(process.env.SCHULLIA_PLAYWRIGHT_PATH || 'playwright')
const root = path.resolve(__dirname, '../..')
const site = path.resolve(process.argv[2] || root)
const catalog = require('../../assets/course-catalog.json')
const generator = require('../../assets/course-generator.js')
const base = 'https://schullia.test/Aufgabensammlung/'
const raw = 'https://raw.githubusercontent.com/MINT-the-GAP/Aufgabensammlung/refs/heads/main/'
const types = { '.js': 'application/javascript', '.html': 'text/html', '.css': 'text/css' }

async function withCurriculumBrowser(jurisdiction, test) {
  const browser = await chromium.launch({ headless: true })
  try {
    const context = await browser.newContext()
    const fetchedTasks = []
    await context.route('**/*', async route => {
      const url = route.request().url()
      if (url.startsWith(raw)) {
        if (route.request().resourceType() !== 'fetch') return route.abort()
        const file = decodeURIComponent(new URL(url).pathname).slice(new URL(raw).pathname.length)
        const task = catalog.tasks.find(entry => entry.id === file)
        assert.ok(task, 'Kursquelle fehlt im lokalen Aufgabenkatalog: ' + file)
        fetchedTasks.push(task.url)
        return route.fulfill({
          path: path.join(root, task.id),
          headers: { 'access-control-allow-origin': '*' },
        })
      }
      if (url === base + 'index.html' || url.startsWith(base + 'assets/') || url.startsWith(base + 'course.html')) {
        const file = path.join(site, new URL(url).pathname.slice(new URL(base).pathname.length))
        return route.fulfill({ path: file, contentType: (types[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' })
      }
      if (url.startsWith(base + 'course-frame.html?')) {
        // Verify the exact LiaScript handed off by the production launcher.
        return route.fulfill({ contentType: 'text/html', body: `
          <pre id="source"></pre>
          <script>
            addEventListener('message', event => {
              if (event.source === parent && event.data.cmd === 'lia-course') {
                document.getElementById('source').textContent = event.data.param.body
              }
            })
            parent.postMessage({ cmd: 'lia-course', param: { uri: location.search.slice(1) } }, location.origin)
          </script>
        ` })
      }
      if (url.startsWith('https://liascript.github.io/LiveEditor/?')) {
        return route.fulfill({ contentType: 'text/html', body: '<title>LiaScript LiveEditor</title>' })
      }
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(10000)
    const errors = []
    page.on('pageerror', error => {
      // The exporter loads MiniSearch from an external CDN, which the offline route blocks.
      if (error.message !== 'MiniSearch is not defined') errors.push(error.message)
    })
    await page.goto(base + 'index.html')
    const control = name => page.locator('#course' + name)
    const area = name => page.locator('input[name="courseLb"][value="' + name + '"]')
    const open = () => control('GeneratorOpenButton').click()
    const school = async (id, grade, level, branch) => {
      await control('SchulartSelect').selectOption(id)
      if (branch) await control('CurriculumBranchSelect').selectOption(branch)
      await control('KlasseSelect').selectOption(String(grade))
      await control('SchuljahrSelect').selectOption('2026')
      if (level) await control('AnforderungsniveauSelect').selectOption(level)
    }
    const chooseTheme = async label => {
      await control('ThemeToggle').click()
      const menu = control('ThemeMenu')
      const option = menu.locator('button').filter({ hasText: new RegExp('^' + label + '$', 'i') })
      assert.equal(await option.count(), 1, label + ' fehlt im Themenmenü: ' + (await menu.locator('button').allTextContents()).join(', '))
      await option.click()
    }
    const verifyTasks = (options, count, urls, themes) => {
      assert.equal(urls.length, count)
      const resolved = generator.resolveCurriculumSelection(catalog, jurisdiction, { schoolYear: 2026, ...options })
      const matching = new Set(generator.filterTasks(catalog, {
        themes,
        allowedThemes: resolved.allowedThemes,
        taskIds: resolved.taskIds,
      }).map(task => task.url))
      assert.ok(urls.every(url => matching.has(url)))
    }
    const generate = async (options, count) => {
      await control('TaskCountInput').fill(String(count))
      const opened = context.waitForEvent('page')
      await control('GeneratorDirectSubmit').click()
      const popup = await opened
      await popup.waitForURL(/\/course\.html\?v=/)
      const url = new URL(popup.url())
      const manifest = JSON.parse(new URLSearchParams(url.hash.slice(1)).get('course'))
      verifyTasks(options, count, manifest.urls, manifest.themes)
      const source = popup.frameLocator('#courseFrame').locator('#source')
      await source.filter({ hasText: /<!--/ }).waitFor()
      assert.match(await source.textContent(), /\n# /)
      await popup.close()
      return { url, urls: manifest.urls }
    }
    const generateInEditor = async (options, count, themes) => {
      await control('TaskCountInput').fill(String(count))
      const offset = fetchedTasks.length
      const opened = context.waitForEvent('page')
      await control('GeneratorSubmit').click()
      const popup = await opened
      const source = await Promise.race([
        control('GeneratorSource').waitFor({ state: 'attached' }).then(() => control('GeneratorSource').inputValue()),
        popup.waitForURL(/\/LiveEditor\/\?/).then(() => {
          const route = decodeURIComponent(new URL(popup.url()).search.slice(1))
          assert.ok(route.startsWith('/show/code/'))
          return gunzipSync(Buffer.from(route.slice('/show/code/'.length), 'base64')).toString('utf8')
        }).catch(error => {
          if (!popup.isClosed()) throw error
          return control('GeneratorSource').inputValue()
        }),
      ])
      const urls = fetchedTasks.slice(offset)
      verifyTasks(options, count, urls, themes)
      assert.match(source, /\n# /)
      if (!popup.isClosed()) await popup.close()
      return urls
    }

    await test({ page, control, area, open, school, chooseTheme, generate, generateInEditor })
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

async function main() {
  await withCurriculumBrowser('DE-SH', async ({ page, control, area, open, school, chooseTheme, generate }) => {
    await open()
    await control('BundeslandSelect').selectOption('schleswig-holstein')
    await school('gemeinschaftsschule', 8, 'msa')
    assert.match(await control('CurriculumSource').textContent(), /2014/)
    await control('SchuljahrSelect').selectOption('2027')
    assert.match(await control('CurriculumSource').textContent(), /2024/)
    await control('SchuljahrSelect').selectOption('2026')
    await area('lineare-funktionen').check()
    await chooseTheme('Lineare Funktionen')
    await generate({ schoolType: 'gemeinschaftsschule', grade: 8, level: 'msa', areas: ['lineare-funktionen'] }, 2)

    await open()
    await school('gymnasium', 12, 'ea')
    assert.match(await control('CurriculumSource').textContent(), /Qualifikationsphase/)
    await area('binomial').check()
    await chooseTheme('Binomialverteilung')
    await generate({ schoolType: 'gymnasium', grade: 12, level: 'ea', areas: ['binomial'] }, 2)

    await open()
    await school('bgy', 12, 'ga')
    assert.match(await control('CurriculumSource').textContent(), /ab Abitur 2026/)
    await area('ableitungen').check()
    await chooseTheme('Ableitungen')
    await generate({ schoolType: 'bgy', grade: 12, level: 'ga', areas: ['ableitungen'] }, 2)

    await open()
    await school('grundschule', 2)
    assert.equal(await control('AnforderungsniveauWrap').isVisible(), false)
    assert.match(await control('CurriculumSource').textContent(), /Eingangsphase/)
    await area('grundrechenarten').check()
    await chooseTheme('Addition')
    await control('TaskCountInput').fill('999')
    const alert = page.waitForEvent('dialog').then(async dialog => {
      const message = dialog.message()
      await dialog.accept()
      return message
    })
    await control('GeneratorDirectSubmit').click()
    assert.match(await alert, /Aufgaben.*verfügbar/i)
    await generate({ schoolType: 'grundschule', grade: 2, areas: ['grundrechenarten'] }, 2)

    await open()
    await school('gemeinschaftsschule-oberstufe', 7, 'esa')
    await area('lineare-funktionen').check()
    await chooseTheme('Lineare Funktionen')
    await control('BundeslandSelect').selectOption('sachsen')
    assert.equal(await control('SchulartSelect').inputValue(), '')
    assert.equal(await area('lineare-funktionen').count(), 0)
    await control('SchulartSelect').selectOption('gymnasium')
    await control('KlasseSelect').selectOption('8')
    assert.equal(await area('3').count(), 1)
    await control('BundeslandSelect').selectOption('anderes')
    assert.equal(await control('SchulartWrap').isVisible(), false)
    await control('BundeslandSelect').selectOption('schleswig-holstein')
    assert.equal(await control('SchulartSelect').inputValue(), '')
    assert.equal(await control('KlasseSelect').inputValue(), '')
    console.log('Schleswig-Holstein: vier erzeugte Kurse, Fassungswechsel, Bundeslandwechsel und zu wenige Treffer geprüft.')
  })
}

if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1 })
module.exports = { withCurriculumBrowser }

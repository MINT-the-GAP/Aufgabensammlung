const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const { buildSachsenCurriculum: parseSachsenCurriculum } = require('./scripts/sachsen-curriculum.cjs')

const TARGET_FILE = 'ziel.html'
const SCRIPT_START = '<!-- SCHULLIA_CUSTOM_SCRIPT_START -->'
const SCRIPT_END = '<!-- SCHULLIA_CUSTOM_SCRIPT_END -->'
const STYLE_START = '<!-- SCHULLIA_THEME_START -->'
const STYLE_END = '<!-- SCHULLIA_THEME_END -->'
const NAVBAR_FIX_SCRIPT_START = '<!-- SCHULLIA_NAVBAR_FIX_SCRIPT_START -->'
const NAVBAR_FIX_SCRIPT_END = '<!-- SCHULLIA_NAVBAR_FIX_SCRIPT_END -->'
const NAVBAR_FIX_STYLE_START = '<!-- SCHULLIA_NAVBAR_FIX_STYLE_START -->'
const NAVBAR_FIX_STYLE_END = '<!-- SCHULLIA_NAVBAR_FIX_STYLE_END -->'
const CARD_DECORATION_STYLE_START = '<!-- SCHULLIA_CARD_DECORATION_STYLE_START -->'
const CARD_DECORATION_STYLE_END = '<!-- SCHULLIA_CARD_DECORATION_STYLE_END -->'
const CARD_DECORATION_SCRIPT_START = '<!-- SCHULLIA_CARD_DECORATION_SCRIPT_START -->'
const CARD_DECORATION_SCRIPT_END = '<!-- SCHULLIA_CARD_DECORATION_SCRIPT_END -->'
const SECTION_COLLAPSE_STYLE_START = '<!-- SCHULLIA_SECTION_COLLAPSE_STYLE_START -->'
const SECTION_COLLAPSE_STYLE_END = '<!-- SCHULLIA_SECTION_COLLAPSE_STYLE_END -->'
const SECTION_COLLAPSE_SCRIPT_START = '<!-- SCHULLIA_SECTION_COLLAPSE_SCRIPT_START -->'
const SECTION_COLLAPSE_SCRIPT_END = '<!-- SCHULLIA_SECTION_COLLAPSE_SCRIPT_END -->'
const SECTION_META_STYLE_START = '<!-- SCHULLIA_SECTION_META_STYLE_START -->'
const SECTION_META_STYLE_END = '<!-- SCHULLIA_SECTION_META_STYLE_END -->'
const SECTION_META_SCRIPT_START = '<!-- SCHULLIA_SECTION_META_SCRIPT_START -->'
const SECTION_META_SCRIPT_END = '<!-- SCHULLIA_SECTION_META_SCRIPT_END -->'

// Shared aliases for generated card metadata, filters and course headers.
const THEME_TAG_ALIASES = {
  dreieck: 'dreiecke',
  dreiecke: 'dreiecke',
  bruche: 'bruchrechnung',
  brueche: 'bruchrechnung',
  bruchrechnung: 'bruchrechnung',
}

const NAVBAR_FIX_SCRIPT = String.raw`<!-- SCHULLIA_NAVBAR_FIX_SCRIPT_START -->
<script src="assets/course-generator.js?v=1.0.21"></script>
<script src="assets/course-catalog.js?v=1.0.21"></script>
<script src="assets/course-source.js?v=1.0.21"></script>
<script>
  (function () {
    function normalizeText(value) {
      return String(value == null ? '' : value)
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim()
    }

    function normalizeThemeText(value) {
      return normalizeText(canonicalThemeTag(value))
    }

    var SCHULLIA_SACHSEN = /* SCHULLIA_SACHSEN_LB_START */{"themes":{"oberschule":{"5":{"1":["addition","assoziativgesetz","differenz","distributivgesetz","division","ggt","gleichung","grundrechenarten","kgv","kommutativgesetz","multiplikation","potenzen","quersumme","runden","subtraktion","teilbarkeiten","teilermengen","überschlagen","ungleichungen","variable","vielfachmengen","vorrangsregeln","wurzeln","zahlenstrahl","zahlenverständnis"],"2":["arithmetische mittelwert","arithmetisches mittel","bruchrechnung","dezimalzahlen","durchschnitt","einheiten","länge","masse","periodizität","prozent","sachaufgabe","zeit"],"3":["fläche","koordinatensystem","lagebeziehung","punkt","rechteck","umfang","volumen","winkel"],"extra":["zahlensysteme","häufigkeit","kombinatorik","tabelle"]},"6":{"1":["kehrwert","mengen","verhältnisse"],"2":["antiproportional","beliebige zuordnung","proportional","zuordnung"],"3":["dreieck","dreiecke","eindeutigkeit","vierecke","winkelbeziehungen"],"4":["quader"],"5":["chance","wahrscheinlichkeit"]},"7HS":{"2":["prozentrechnung"],"3":["algebra","betrag","negative zahlen","term","terme"]},"8HS":{"2":["äquivalenzumformung"]},"9HS":{"1":["trigonometrie"],"3":["lineare funktionen"],"extra":["median","spannweite"]},"7RS":{"1":["prozentrechnung"],"2":["wahrscheinlichkeit"],"3":["algebra","äquivalenzumformung","betrag","negative zahlen","terme"]},"8RS":{"2":["additionsverfahren","definitionsbereich","einsetzungsverfahren","gleichungssysteme","lineare funktionen","parameter","stelle","wertebereich"],"5":["baumdiagramm","fakultät"]},"9RS":{"1":["trigonometrie"],"3":["quadratische ergänzung","quadratische funktionen","scheitelpunktsform","verhalten"],"4":["median","spannweite"]},"10RS":{"3":["erwartungswert"]}},"bgy":{"11":{"1":["bedingte wahrscheinlichkeit","kontingenztafel","kontingenztafeln","unbedingte wahrscheinlichkeit","vereinigung","vierfeldertafel","vierfeldertafeln"],"3":["logarithmen","logarithmus"]},"12GK":{"1":["binomialkoeffizient","binomialverteilung","standardabweichung"],"2":["ableitungen","grafisches ableiten","grenzwerte"],"5":["skalarprodukt","vektoren"],"6":["abstand"],"extra":["vektorprodukt"]},"12LK":{}},"gymnasium":{"5":{"1":["addition","assoziativgesetz","differenz","distributivgesetz","division","folgen","ggt","gleichung","grundrechenarten","kgv","kommutativgesetz","multiplikation","potenzen","quersumme","runden","sachaufgabe","subtraktion","teilbarkeiten","teilermengen","terme","überschlagen","vielfachmengen","vorrangsregeln","zahlenstrahl","zahlenverständnis"],"2":["arithmetisches mittel","dezimalzahlen","durchschnitt","periodizität","prozent"],"3":["koordinatensystem","lagebeziehung","punkt","winkel","winkelbeziehungen"],"4":["fläche","quader","rechteck","umfang","volumen"],"5":["einheiten","länge","masse","zeit"],"extra":["zahlensysteme"]},"6":{"1":["bruchrechnung","kehrwert","mengen","variable"],"2":["antiproportional","beliebige zuordnung","chance","eindeutigkeit","häufigkeit","proportional","tabelle","verhältnisse","zuordnung"],"3":["dreieck","dreiecke","vierecke"]},"7":{"2":["algebra","äquivalenzumformung","betrag","negative zahlen","prozentrechnung","wurzeln"]},"8":{"1":["terme","ungleichungen"],"2":["baumdiagramm","kombinatorik","median","spannweite","unbedingte wahrscheinlichkeit","vereinigung","wahrscheinlichkeit"],"3":["additionsverfahren","definitionsbereich","einsetzungsverfahren","gleichungssysteme","lineare funktionen","parameter","stelle","verhalten","wertebereich"]},"9":{"1":["quadratische ergänzung","quadratische funktionen","scheitelpunktsform"],"3":["trigonometrie"],"4":["standardabweichung"]},"10":{"2":["erwartungswert"],"4":["grenzwerte","infimum","logarithmen","logarithmus","supremum"]},"11GK":{"1":["ableitungen","grafisches ableiten","signum"],"3":["vektoren"],"4":["bedingte wahrscheinlichkeit","binomialkoeffizient","binomialverteilung","fakultät","hypergeometrische verteilung","kontingenztafel","kontingenztafeln","vierfeldertafel"],"7":["abstand","skalarprodukt","vektorprodukt"]},"11LK":{"1":["ableitungen","grafisches ableiten","signum"],"3":["vektoren"],"4":["bedingte wahrscheinlichkeit","binomialkoeffizient","binomialverteilung","fakultät","hypergeometrische verteilung","kontingenztafel","kontingenztafeln","vierfeldertafel"],"8":["abstand","skalarprodukt","vektorprodukt"]}}},"lbCount":{"oberschule":{"5":4,"6":5,"7HS":4,"8HS":5,"9HS":4,"7RS":4,"8RS":6,"9RS":4,"10RS":4},"bgy":{"11":4,"12GK":6,"12LK":7},"gymnasium":{"5":5,"6":5,"7":4,"8":5,"9":5,"10":5,"11GK":8,"11LK":9}},"lbTitles":{"oberschule":{"5":{"1":"Natürliche Zahlen","2":"Gemeine Brüche, Dezimalzahlen und Größen","3":"Geometrische Grundformen","4":"Symmetrie und deckungsgleiche Figuren"},"6":{"1":"Gebrochene Zahlen","2":"Zuordnungen in der Umwelt","3":"Geometrie in der Ebene","4":"Geometrische Körper","5":"Mathematik im Alltag"},"7HS":{"1":"Zusammengesetzte Flächen und Körper","2":"Anteile und Prozente","3":"Rationale Zahlen","4":"Vielecke und Prismen"},"8HS":{"1":"Wirtschaftliches Rechnen","2":"Formeln und Gleichungen","3":"Vom Vieleck zum Kreis","4":"Kreiszylinder und Hohlzylinder","5":"Mathematik im Alltag"},"9HS":{"1":"Rechtwinklige Dreiecke","2":"Körperdarstellung und Körperberechnung","3":"Funktionale Zusammenhänge","4":"Mathematik im Alltag"},"7RS":{"1":"Prozent- und Zinsrechnung","2":"Elemente der Stochastik","3":"Rationale Zahlen und Gleichungen","4":"Vielecke und Prismen"},"8RS":{"1":"Lineare Gleichungen","2":"Lineare Funktionen und Gleichungssysteme","3":"Kreis und Kreiszylinder","4":"Ähnlichkeit","5":"Zufällige Ereignisse","6":"Mathematik im Alltag"},"9RS":{"1":"Rechtwinklige Dreiecke","2":"Pyramiden, Kreiskegel, Kugel","3":"Quadratische Funktionen und quadratische Gleichungen","4":"Beschreibende Statistik"},"10RS":{"1":"Dreiecke und Vierecke","2":"Funktionale Zusammenhänge","3":"Zufallsgrößen","4":"Mathematik im Alltag"}},"bgy":{"11":{"1":"Ermitteln von Wahrscheinlichkeiten bei mehrstufigen Zufallsversuchen","2":"Beschreiben und Lösen inner- und außermathematischer Probleme","3":"Funktionale Zusammenhänge","4":"Lineare Gleichungssysteme und Matrizen"},"12GK":{"1":"Diskrete Zufallsgrößen","2":"Differenzialrechnung","3":"Integralrechnung","4":"Beurteilende Statistik","5":"Vektorgeometrie","6":"Weitere Anwendungen"},"12LK":{"1":"Diskrete Zufallsgrößen","2":"Differenzialrechnung","3":"Integralrechnung","4":"Normalverteilte Zufallsgrößen","5":"Beurteilende Statistik","6":"Vektorgeometrie","7":"Weitere Anwendungen"}},"gymnasium":{"5":{"1":"Arbeiten mit natürlichen Zahlen","2":"Gemeine Brüche und Dezimalzahlen","3":"Lagebeziehungen geometrischer Objekte","4":"Rechtecke und Quader","5":"Vernetzung: Mathematik im Alltag"},"6":{"1":"Arbeiten mit gebrochenen Zahlen","2":"Zuordnungen in der Umwelt","3":"Dreiecke und Vierecke","4":"Prismen","5":"Vernetzung: Anteile"},"7":{"1":"Geometrie in der Ebene","2":"Arbeiten mit rationalen Zahlen","3":"Darstellen und Berechnen von Prismen und Pyramiden","4":"Vernetzung: Darstellen von Daten"},"8":{"1":"Arbeiten mit Termen und Gleichungen","2":"Zufallsversuche","3":"Funktionen und lineare Gleichungssysteme","4":"Ähnlichkeit","5":"Vernetzung: Heuristische Strategien"},"9":{"1":"Funktionen und Potenzen","2":"Kreise, Kreiszylinder und Kugeln","3":"Rechtwinklige Dreiecke","4":"Auswerten von Daten","5":"Vernetzung: Mathematik und moderne Rechentechnik"},"10":{"1":"Wachstumsvorgänge und periodische Vorgänge","2":"Diskrete Zufallsgrößen","3":"Algebraisches Lösen geometrischer Probleme","4":"Funktionale Zusammenhänge","5":"Vernetzung: Zinsrechnung"},"11GK":{"1":"Differentialrechnung","2":"Matrizen","3":"Vektoren, Geraden und Ebenen","4":"Binomialverteilte Zufallsgrößen","5":"Integralrechnung","6":"Beurteilende Statistik","7":"Abstände und Winkel","8":"Weitere Anwendungen"},"11LK":{"1":"Differentialrechnung","2":"Matrizen","3":"Vektoren, Geraden und Ebenen","4":"Binomialverteilte Zufallsgrößen","5":"Integralrechnung","6":"Normalverteilte Zufallsgrößen","7":"Beurteilende Statistik","8":"Abstände und Winkel","9":"Weitere Anwendungen"}}}}/* SCHULLIA_SACHSEN_LB_END */;

    function schulliaSchoolThemes(schoolType) {
      return (SCHULLIA_SACHSEN.themes && SCHULLIA_SACHSEN.themes[schoolType]) || {}
    }

    function schulliaThemesForClassKey(schoolType, classKey) {
      var lbs = schulliaSchoolThemes(schoolType)[classKey]
      var out = []
      if (!lbs) return out
      Object.keys(lbs).forEach(function (lbKey) {
        lbs[lbKey].forEach(function (theme) { out.push(theme) })
      })
      return out
    }

    function schulliaThemesForClassKeyLb(schoolType, classKey, lbNumber) {
      var lbs = schulliaSchoolThemes(schoolType)[classKey]
      if (!lbs) return []
      const option = schulliaOptionalAreas(schoolType, classKey).find(function (area) { return area.id === lbNumber })
      return option ? option.tags : lbs[String(lbNumber)] || []
    }

    function schulliaOptionalAreas(schoolType, classKey) {
      return SCHULLIA_SACHSEN.optionalAreas?.[schoolType]?.[classKey] || []
    }

    function schulliaLbCount(schoolType, classKey) {
      var counts = (SCHULLIA_SACHSEN.lbCount && SCHULLIA_SACHSEN.lbCount[schoolType]) || {}
      return counts[classKey] || 0
    }

    function schulliaLbTitle(schoolType, classKey, lbNumber) {
      var titlesBySchool = (SCHULLIA_SACHSEN.lbTitles && SCHULLIA_SACHSEN.lbTitles[schoolType]) || {}
      var titlesByClass = titlesBySchool[classKey] || {}
      return titlesByClass[String(lbNumber)] || ''
    }

    function schulliaResolveClassKey(schulart, klasse, zweig, kursart) {
      if (schulart === 'oberschule') {
        if (klasse === '5' || klasse === '6') return klasse
        if (klasse === '10') return '10RS'
        if (klasse === '7' || klasse === '8' || klasse === '9') {
          if (zweig === 'hs') return klasse + 'HS'
          if (zweig === 'rs') return klasse + 'RS'
          return null
        }
        return null
      }
      if (schulart === 'bgy') {
        if (klasse === '11') return '11'
        if (klasse === '12' || klasse === '13') {
          if (kursart === 'gk') return '12GK'
          if (kursart === 'lk') return '12LK'
          return null
        }
        return null
      }
      if (schulart === 'gymnasium') {
        if (['5', '6', '7', '8', '9', '10'].indexOf(klasse) !== -1) return klasse
        if (klasse === '11' || klasse === '12') {
          if (kursart === 'gk') return '11GK'
          if (kursart === 'lk') return '11LK'
          return null
        }
        return null
      }
      return null
    }

    // Returns lower-class prerequisite references as [schoolType, classKey] pairs.
    function schulliaLowerClassRefs(schulart, klasse, zweig) {
      var refs = []
      var n = Number.parseInt(klasse, 10)
      if (schulart === 'oberschule') {
        if (n >= 6) refs.push(['oberschule', '5'])
        if (n >= 7) refs.push(['oberschule', '6'])
        var z = (klasse === '10') ? 'RS' : (zweig === 'hs' ? 'HS' : 'RS')
        for (var g = 7; g < n; g++) refs.push(['oberschule', String(g) + z])
      } else if (schulart === 'bgy') {
        Object.keys(schulliaSchoolThemes('oberschule')).forEach(function (ck) {
          refs.push(['oberschule', ck])
        })
        if (n >= 12) refs.push(['bgy', '11'])
      } else if (schulart === 'gymnasium') {
        for (var gy = 5; gy < n && gy <= 10; gy++) refs.push(['gymnasium', String(gy)])
      }
      return refs
    }

    function schulliaCurriculumUniverse() {
      if (window.__schulliaCurriculumUniverse) return window.__schulliaCurriculumUniverse
      var set = new Set()
      var allThemes = SCHULLIA_SACHSEN.themes || {}
      Object.keys(allThemes).forEach(function (schoolType) {
        var classes = allThemes[schoolType]
        Object.keys(classes).forEach(function (classKey) {
          var lbs = classes[classKey]
          Object.keys(lbs).forEach(function (lbKey) {
            lbs[lbKey].forEach(function (theme) { set.add(normalizeThemeText(theme)) })
          })
        })
      })
      window.__schulliaCurriculumUniverse = set
      return set
    }

    function schulliaCheckedLbNumbers() {
      var checks = document.querySelectorAll('#courseLbGroup input[name="courseLb"]:checked')
      return Array.from(checks).map(function (cb) { return String(cb.value) })
    }

    function schulliaSelectedRadioValue(name) {
      var checked = document.querySelector('input[name="' + name + '"]:checked')
      return checked ? String(checked.value) : ''
    }

    function schulliaCourseValue(id) {
      var element = document.getElementById(id)
      return element ? String(element.value || '') : ''
    }

    function schulliaSelectedSachsenClassKey() {
      return schulliaResolveClassKey(
        schulliaCourseValue('courseSchulartSelect'), schulliaCourseValue('courseKlasseSelect'),
        schulliaSelectedRadioValue('courseZweig'), schulliaSelectedRadioValue('courseKursart')
      )
    }

    var SCHULLIA_REGIONAL_CURRICULA = {
      sachsen: 'DE-SN',
      'schleswig-holstein': 'DE-SH', hamburg: 'DE-HH', niedersachsen: 'DE-NI', bremen: 'DE-HB',
      'mecklenburg-vorpommern': 'DE-MV',
      brandenburg: 'DE-BB', berlin: 'DE-BE', 'sachsen-anhalt': 'DE-ST', thueringen: 'DE-TH', hessen: 'DE-HE',
      'nordrhein-westfalen': 'DE-NW', 'rheinland-pfalz': 'DE-RP', saarland: 'DE-SL',
      'baden-wuerttemberg': 'DE-BW', bayern: 'DE-BY'
    }

    function schulliaRegionalJurisdiction() {
      var land = schulliaCourseValue('courseBundeslandSelect')
      if (land === 'sachsen' && !window.SchulLiaCourseCatalog?.curricula?.['DE-SN']) return null
      return Object.hasOwn(SCHULLIA_REGIONAL_CURRICULA, land) ? SCHULLIA_REGIONAL_CURRICULA[land] : null
    }

    function schulliaRegionalSelection() {
      var jurisdiction = schulliaRegionalJurisdiction()
      if (!jurisdiction) return null
      var generator = window.SchulLiaCourseGenerator
      if (!generator || !generator.resolveCurriculumSelection) return null
      return generator.resolveCurriculumSelection(window.SchulLiaCourseCatalog, jurisdiction, {
        schoolType: schulliaCourseValue('courseSchulartSelect'),
        branch: schulliaCourseValue('courseCurriculumBranchSelect'),
        grade: schulliaCourseValue('courseKlasseSelect'),
        schoolYear: schulliaCourseValue('courseSchuljahrSelect'),
        term: schulliaCourseValue('courseHalbjahrSelect'),
        differentiationStart: schulliaCourseValue('courseDifferenzierungsbeginnSelect'),
        level: schulliaCourseValue('courseAnforderungsniveauSelect'),
        areas: schulliaCheckedLbNumbers(),
      })
    }

    function computeCurriculumAllowedSet() {
      var bundesland = schulliaCourseValue('courseBundeslandSelect')
      if (schulliaRegionalJurisdiction()) {
        var selection = schulliaRegionalSelection()
        return new Set(selection && !selection.needsLevel ? selection.allowedThemes : [])
      }
      if (bundesland !== 'sachsen') return null
      var schulart = schulliaCourseValue('courseSchulartSelect')
      var klasse = schulliaCourseValue('courseKlasseSelect')
      var classKey = schulliaSelectedSachsenClassKey()
      if (!classKey) return new Set()

      var allowed = new Set()
      schulliaLowerClassRefs(schulart, klasse, schulliaSelectedRadioValue('courseZweig')).forEach(function (ref) {
        schulliaThemesForClassKey(ref[0], ref[1]).forEach(function (theme) {
          allowed.add(normalizeThemeText(theme))
        })
      })
      schulliaCheckedLbNumbers().forEach(function (lbNumber) {
        schulliaThemesForClassKeyLb(schulart, classKey, lbNumber).forEach(function (theme) {
          allowed.add(normalizeThemeText(theme))
        })
      })
      return allowed
    }

    function selectableCourseThemes() {
      var allowed = computeCurriculumAllowedSet()
      if (!allowed || !allowed.size || !window.SchulLiaCourseCatalog) return allowed
      var tasks = window.SchulLiaCourseGenerator.filterTasks(window.SchulLiaCourseCatalog, {
        allowedThemes: Array.from(allowed),
        taskIds: schulliaRegionalSelection()?.taskIds,
      })
      return new Set(tasks.flatMap(function (task) { return task.topics.map(normalizeThemeText) }))
    }

    function updateCourseAvailability() {
      const status = document.getElementById('courseTaskAvailability')
      const catalog = window.SchulLiaCourseCatalog
      const generator = window.SchulLiaCourseGenerator
      if (!status || !catalog || !generator) return

      const land = schulliaCourseValue('courseBundeslandSelect')
      const regional = schulliaRegionalSelection()
      const themes = getSelectedCourseThemes()
      let ready = themes.length > 0
      if (land === 'sachsen') ready = !!schulliaSelectedSachsenClassKey()
      if (schulliaRegionalJurisdiction()) ready = regional && !regional.needsTerm && !regional.needsLevel
      if (!ready) {
        status.hidden = true
        status.textContent = ''
        return
      }

      const request = courseSelectionRequest(themes, getBlockedCourseThemes(), undefined, undefined, computeCurriculumAllowedSet(), regional)
      const available = generator.filterTasks(catalog, request).length
      status.textContent = available === 1 ? '1 passende Aufgabe verfügbar.' : available + ' passende Aufgaben verfügbar.'
      status.hidden = false
    }

    function pruneCurriculumChips(allowed) {
      if (!allowed) return
      var selected = (window.selectedCourseThemes || []).slice()
      selected.forEach(function (theme) {
        if (!allowed.has(normalizeThemeText(theme)) && typeof removeCourseThemeChip === 'function') {
          removeCourseThemeChip(theme)
        }
      })
      var blocked = (window.blockedCourseThemes || []).slice()
      blocked.forEach(function (theme) {
        if (!allowed.has(normalizeThemeText(theme)) && typeof removeBlockedCourseThemeChip === 'function') {
          removeBlockedCourseThemeChip(theme)
        }
      })
    }

    function refreshCourseCurriculumFilter() {
      var allowed = selectableCourseThemes()
      pruneCurriculumChips(allowed)
      populateCourseThemeOptions(allowed)
    }

    function getHeaderColumn() {
      return (
        document.querySelector('section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto') ||
        document.querySelector('section.py-5.text-center.container .row.py-lg-5 > .col-12')
      )
    }

        function populateCourseThemeOptions(allowed) {
            const sourceSelect = document.getElementById('categorySelect')
            const themeSelect = document.getElementById('courseThemeSelect')
            const blockedThemeSelect = document.getElementById('courseBlockedThemeSelect')
            if (!themeSelect || !blockedThemeSelect) return

      const seen = new Set()
      const options = []
      const curriculumAllowed = allowed === undefined ? selectableCourseThemes() : allowed

      function addThemeOption(value, text) {
        const key = normalizeThemeTagKey(value || text)

        if (!value) return
        if (!key || key === 'alle themen') return
        if (key === 'erklaerung' || key === 'erklaerungen') return
        if (isOperatorTag(value || text)) return
        if (curriculumAllowed && !curriculumAllowed.has(normalizeThemeText(value))) return
        if (seen.has(key)) return

        seen.add(key)
        options.push({ value: value, text: text || value })
      }

      const regionalCatalog = schulliaRegionalJurisdiction() && window.SchulLiaCourseCatalog
      if (regionalCatalog) {
        regionalCatalog.tasks.forEach(function (task) {
          task.topics.forEach(function (theme) { addThemeOption(theme, theme) })
        })
      } else if (sourceSelect) {
        const taskThemes = new Set()
        getCourseTaskCards().forEach(function (card) {
          String(card.dataset.category || '').split('|').forEach(function (category) {
            taskThemes.add(normalizeThemeText(category))
          })
        })
        Array.from(sourceSelect.options).forEach(function (opt) {
          const value = String(opt.value || '').trim()
          if (taskThemes.has(normalizeThemeText(value))) addThemeOption(value, String(opt.textContent || '').trim())
        })
      }

      options.sort(function (a, b) {
        var umlautKey = function(s) { return s.replace(/ä/gi, 'a').replace(/ö/gi, 'o').replace(/ü/gi, 'u').replace(/ß/g, 's') }
        return umlautKey(a.text).localeCompare(umlautKey(b.text))
      })

            function fillThemeSelect(selectEl) {
                selectEl.innerHTML = ''
                const placeholder = document.createElement('option')
                placeholder.value = ''
                placeholder.textContent = 'Thema wählen'
                placeholder.selected = true
                selectEl.appendChild(placeholder)

                options.forEach(function (entry) {
                    const option = document.createElement('option')
                    option.value = entry.value
                  option.textContent = entry.text
                    selectEl.appendChild(option)
                })
            }

            function buildOverlayThemeMenu(selectEl, menuId, handler) {
                const menu = document.getElementById(menuId)
                if (!menu) return

                menu.innerHTML = ''
                Array.from(selectEl.options).forEach(function (opt) {
                    const normalizedValue = normalizeTag(opt.value)
                    const text = String(opt.textContent || '').trim()
                    const normalizedText = normalizeTag(text)

                    if (!normalizedValue && normalizedText !== normalizeTag('Thema wählen')) {
                        return
                    }

                    const item = document.createElement('button')
                    item.type = 'button'
                    item.className = 'difficulty-item'
                    item.dataset.value = opt.value
                    item.textContent = text || 'Thema wählen'
                    item.disabled = !!opt.disabled
                    item.addEventListener('click', function (event) {
                        event.preventDefault()
                        event.stopPropagation()
                        handler(opt.value)
                    })
                    menu.appendChild(item)
                })
            }

            fillThemeSelect(themeSelect)
            fillThemeSelect(blockedThemeSelect)
            buildOverlayThemeMenu(themeSelect, 'courseThemeMenu', setCourseThemeValue)
            buildOverlayThemeMenu(blockedThemeSelect, 'courseBlockedThemeMenu', setBlockedCourseThemeValue)

            setCustomToggleLabel('courseThemeSelectedLabel', '', 'Thema wählen')
            setCustomToggleLabel('courseBlockedThemeSelectedLabel', '', 'Thema wählen')
            updateCourseThemeSelectionState()
            updateCourseThemeChipsDisplay()
            updateBlockedCourseThemeChipsDisplay()
            updateCourseAvailability()
        }

        function getSelectedCourseThemes() {
            if (!Array.isArray(window.selectedCourseThemes)) {
                window.selectedCourseThemes = []
            }
            return window.selectedCourseThemes
        }

        function getBlockedCourseThemes() {
            if (!Array.isArray(window.blockedCourseThemes)) {
                window.blockedCourseThemes = []
            }
            return window.blockedCourseThemes
        }

        function updateCourseThemeSelectionState() {
            const includeSelect = document.getElementById('courseThemeSelect')
            const blockSelect = document.getElementById('courseBlockedThemeSelect')
            if (!includeSelect || !blockSelect) return

            const includeSet = new Set(getSelectedCourseThemes().map(normalizeText))
            const blockSet = new Set(getBlockedCourseThemes().map(normalizeText))

            Array.from(includeSelect.options).forEach(function (opt) {
                const key = normalizeThemeText(opt.value)
                if (!key) {
                    opt.disabled = false
                    return
                }
                opt.disabled = includeSet.has(key) || blockSet.has(key)
            })

            Array.from(blockSelect.options).forEach(function (opt) {
                const key = normalizeThemeText(opt.value)
                if (!key) {
                    opt.disabled = false
                    return
                }
                opt.disabled = includeSet.has(key) || blockSet.has(key)
            })

            syncCustomMenuDisabledState('courseThemeSelect', 'courseThemeMenu')
            syncCustomMenuDisabledState('courseBlockedThemeSelect', 'courseBlockedThemeMenu')
        }

        function updateCourseThemeChipsDisplay() {
            const chipsContainer = document.getElementById('courseThemeChips')
            if (!chipsContainer) return

            chipsContainer.innerHTML = ''
            getSelectedCourseThemes().forEach(function (theme) {
                const chip = document.createElement('span')
                chip.className = 'badge rounded-pill me-2 schullia-filter-chip'
                chip.textContent = getCategoryDisplayLabel(theme) + ' ×'
                chip.onclick = function () {
                    removeCourseThemeChip(theme)
                }
                chipsContainer.appendChild(chip)
            })
        }

        function updateBlockedCourseThemeChipsDisplay() {
            const chipsContainer = document.getElementById('courseBlockedThemeChips')
            if (!chipsContainer) return

            chipsContainer.innerHTML = ''
            getBlockedCourseThemes().forEach(function (theme) {
                const chip = document.createElement('span')
                chip.className = 'badge rounded-pill me-2 schullia-filter-chip schullia-filter-chip-blocked'
                chip.textContent = getCategoryDisplayLabel(theme) + ' ×'
                chip.onclick = function () {
                    removeBlockedCourseThemeChip(theme)
                }
                chipsContainer.appendChild(chip)
            })
        }

        function addCourseThemeChip(themeValue) {
            const value = String(themeValue || '').trim()
            if (!value) return

            const selectedThemes = getSelectedCourseThemes()
            const blockedThemes = getBlockedCourseThemes()
            const normalized = normalizeThemeText(value)

            if (blockedThemes.some(function (entry) { return normalizeThemeText(entry) === normalized })) return
            if (selectedThemes.some(function (entry) { return normalizeThemeText(entry) === normalized })) return

            selectedThemes.push(value)
            updateCourseThemeSelectionState()
            updateCourseThemeChipsDisplay()
            setCustomToggleLabel('courseThemeSelectedLabel', '', 'Thema wählen')
            updateCourseAvailability()
        }

        function addBlockedCourseThemeChip(themeValue) {
            const value = String(themeValue || '').trim()
            if (!value) return

            const selectedThemes = getSelectedCourseThemes()
            const blockedThemes = getBlockedCourseThemes()
            const normalized = normalizeThemeText(value)

            if (selectedThemes.some(function (entry) { return normalizeThemeText(entry) === normalized })) return
            if (blockedThemes.some(function (entry) { return normalizeThemeText(entry) === normalized })) return

            blockedThemes.push(value)
            updateCourseThemeSelectionState()
            updateBlockedCourseThemeChipsDisplay()
            setCustomToggleLabel('courseBlockedThemeSelectedLabel', '', 'Thema wählen')
            updateCourseAvailability()
        }

        function removeCourseThemeChip(themeValue) {
            const selectedThemes = getSelectedCourseThemes()
            const normalized = normalizeThemeText(themeValue)
            const index = selectedThemes.findIndex(function (entry) {
                return normalizeThemeText(entry) === normalized
            })
            if (index < 0) return

            selectedThemes.splice(index, 1)
            updateCourseThemeSelectionState()
            updateCourseThemeChipsDisplay()
            updateCourseAvailability()
        }

        function removeBlockedCourseThemeChip(themeValue) {
            const blockedThemes = getBlockedCourseThemes()
            const normalized = normalizeThemeText(themeValue)
            const index = blockedThemes.findIndex(function (entry) {
                return normalizeThemeText(entry) === normalized
            })
            if (index < 0) return

            blockedThemes.splice(index, 1)
            updateCourseThemeSelectionState()
            updateBlockedCourseThemeChipsDisplay()
            updateCourseAvailability()
        }

        function setCourseThemeValue(themeValue) {
            addCourseThemeChip(themeValue)
            closeCustomMenu('courseThemeToggle', 'courseThemeMenu')
        }

        function setBlockedCourseThemeValue(themeValue) {
            addBlockedCourseThemeChip(themeValue)
            closeCustomMenu('courseBlockedThemeToggle', 'courseBlockedThemeMenu')
        }

        function getCourseTaskCards() {
            return Array.from(document.querySelectorAll('.card.shadow-sm[data-category]')).filter(function (card) {
                const categories = String(card.dataset.category || '').split('|').map(normalizeTag)
                if (categories.some(function (category) {
                    return category === 'erklaerung' || category === 'erklaerungen'
                })) return false

                const section = card.parentElement && card.parentElement.closest('.card')
                if (section && section.querySelector('.card-header #erklaerungen, .card-header #aufgabensets')) return false

                const rawUrl = extractRawTaskUrl(card)
                if (!rawUrl) return false
                try {
                    const pathname = normalizeTag(decodeURIComponent(new URL(rawUrl).pathname))
                    return !/\/erklaerungen?\//.test(pathname)
                } catch (error) {
                    return false
                }
            })
        }

        function getCandidateCardsForThemes(themeValues, blockedThemeValues) {
            const normalizedThemes = new Set(
                (Array.isArray(themeValues) ? themeValues : [themeValues])
                    .map(function (entry) {
                        return normalizeThemeText(entry)
                    })
                    .filter(Boolean)
            )
            if (!normalizedThemes.size) return []

            const blockedThemes = new Set(
                (Array.isArray(blockedThemeValues) ? blockedThemeValues : [blockedThemeValues])
                    .map(function (entry) {
                        return normalizeThemeText(entry)
                    })
                    .filter(Boolean)
            )

            const requiredThemes = Array.from(normalizedThemes)

            return getCourseTaskCards().filter(function (card) {
                const categories = String(card.dataset.category || '')
                    .split('|')
                    .map(function (entry) {
                        return normalizeThemeText(entry)
                    })

                const hasAllRequired = requiredThemes.every(function (requiredTheme) {
                    return categories.indexOf(requiredTheme) !== -1
                })

                if (!hasAllRequired) return false

                return !Array.from(blockedThemes).some(function (blockedTheme) {
                    return categories.indexOf(blockedTheme) !== -1
                })
            })
        }

        function getCurriculumCandidateCards(allowedSet, manualIncludes, manualBlocks) {
            const allowed = allowedSet
            const universe = schulliaCurriculumUniverse()
            const blockedComplement = new Set()
            universe.forEach(function (theme) {
                if (!allowed.has(theme)) blockedComplement.add(theme)
            })

            const manualBlockSet = new Set(
                (Array.isArray(manualBlocks) ? manualBlocks : [])
                    .map(function (entry) { return normalizeThemeText(entry) })
                    .filter(Boolean)
            )
            const manualIncludeList = (Array.isArray(manualIncludes) ? manualIncludes : [])
                .map(function (entry) { return normalizeThemeText(entry) })
                .filter(Boolean)

            return getCourseTaskCards().filter(function (card) {
                const categories = String(card.dataset.category || '')
                    .split('|')
                    .map(function (entry) { return normalizeThemeText(entry) })

                if (!categories.some(function (cat) { return allowed.has(cat) })) return false
                if (categories.some(function (cat) { return blockedComplement.has(cat) })) return false
                if (categories.some(function (cat) { return manualBlockSet.has(cat) })) return false

                if (manualIncludeList.length) {
                    const hasAllIncludes = manualIncludeList.every(function (inc) {
                        return categories.indexOf(inc) !== -1
                    })
                    if (!hasAllIncludes) return false
                }

                return true
            })
        }

    function extractRawTaskUrl(card) {
      if (!card) return ''

      const link = card.querySelector('a.stretched-link[href], a[href]')
      if (!link) return ''

      const href = String(link.getAttribute('href') || '').trim()
      if (!href) return ''

      try {
        const url = new URL(href, window.location.href)
        if (url.pathname.toLowerCase().includes('/course/') && url.search.length > 1) {
          const embedded = decodeURIComponent(url.search.slice(1))
          const cleaned = embedded.split('#')[0].split('?')[0].trim()
          return cleaned
        }

        if (url.href.toLowerCase().endsWith('.md')) {
          return url.href.split('#')[0].split('?')[0]
        }
      } catch (error) {
        return ''
      }

      return ''
    }

    function sharedCourseGenerator() {
      const generator = window.SchulLiaCourseGenerator
      const catalog = window.SchulLiaCourseCatalog
      if (!generator || generator.schema !== 'schullia-course-generator' ||
          generator.version !== 1 || !catalog) {
        throw new Error('Der gemeinsame Kursgenerator konnte nicht geladen werden. Bitte die Seite neu laden.')
      }
      generator.validateCatalog(catalog)
      return { generator: generator, catalog: catalog }
    }

    function courseSelectionRequest(themeValues, blockedThemeValues, requestedCount, groupValue, curriculumAllowed, regional = schulliaRegionalSelection()) {
      const request = {
        themes: themeValues,
        blockedThemes: blockedThemeValues,
        count: requestedCount,
        group: groupValue,
      }
      if (curriculumAllowed) {
        request.allowedThemes = Array.from(curriculumAllowed)
        request.strictCount = true
        request.taskIds = regional?.taskIds
      }
      return request
    }

    function selectCourseTaskUrls(themeValues, blockedThemeValues, requestedCount, groupValue, curriculumAllowed) {
      const shared = sharedCourseGenerator()
      return shared.generator.selectTasks(
        shared.catalog,
        courseSelectionRequest(
          themeValues, blockedThemeValues, requestedCount, groupValue, curriculumAllowed
        )
      ).map(function (task) { return task.url })
    }

    async function buildCourseSource(themeValues, blockedThemeValues, requestedCount, groupValue, curriculumAllowed) {
      const shared = sharedCourseGenerator()
      const selectedUrls = selectCourseTaskUrls(
        themeValues, blockedThemeValues, requestedCount, groupValue, curriculumAllowed
      )
      const byUrl = new Map(shared.catalog.tasks.map(function (task) { return [task.url, task] }))
      const tasks = selectedUrls.map(function (url) { return byUrl.get(url) })
      const documents = await shared.generator.loadDocuments(tasks, { fetch: fetch })
      return shared.generator.buildCourse(documents, {
        assembler: window.SchulLiaCourseSource,
        sourceOptions: { group: groupValue, themes: themeValues },
      })
    }

    function buildDirectCourseUrl(manifest) {
      return sharedCourseGenerator().generator.buildDirectCourseUrl(window.location.href, manifest)
    }
    const LIVE_EDITOR_EMPTY_URL = 'https://liascript.github.io/LiveEditor/?/edit'
    // Stay below the server's request-URL limit, including encoding overhead.
    const LIVE_EDITOR_MAX_URL_LENGTH = 6000
    let courseDownloadUrl = null

    async function copyTextToClipboard(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(text)
          return
        } catch (error) {
          // Some browsers deny Clipboard API access but still allow selection copying.
        }
      }

      const helper = document.createElement('textarea')
      helper.value = text
      helper.setAttribute('readonly', '')
      helper.style.position = 'fixed'
      helper.style.left = '-9999px'
      helper.style.top = '-9999px'
      document.body.appendChild(helper)
      helper.focus()
      helper.select()

      let ok = false
      try {
        ok = document.execCommand('copy')
      } finally {
        document.body.removeChild(helper)
      }

      if (!ok) {
        throw new Error('Zwischenablage konnte nicht beschrieben werden.')
      }
    }

    async function gzipToBase64(text) {
      if (typeof CompressionStream !== 'function') {
        throw new Error('CompressionStream ist nicht verfügbar.')
      }

      const stream = new CompressionStream('gzip')
      const writer = stream.writable.getWriter()
      writer.write(new TextEncoder().encode(text))
      writer.close()

      const compressed = new Uint8Array(await new Response(stream.readable).arrayBuffer())
      let binary = ''

      const chunkSize = 0x8000
      for (let i = 0; i < compressed.length; i += chunkSize) {
        const chunk = compressed.subarray(i, i + chunkSize)
        binary += String.fromCharCode.apply(null, Array.from(chunk))
      }

      return btoa(binary)
    }

    async function buildLiveEditorShowCodeUrl(content) {
      const zipCode = await gzipToBase64(content)
      const route = '/show/code/' + zipCode
      const url = 'https://liascript.github.io/LiveEditor/?' + encodeURIComponent(route)
      return url.length <= LIVE_EDITOR_MAX_URL_LENGTH ? url : null
    }

    function setManualOpenFallback(url, message) {
      const holder = document.getElementById('courseGeneratorManualOpen')
      if (!holder) return

      holder.style.display = 'block'
      holder.innerHTML =
        '<p style="margin:0.6rem 0 0.45rem 0;">' + (message || 'Browser blockiert Auto-Tab. Bitte manuell öffnen:') + '</p>' +
        '<a href="' + url + '" target="_blank" rel="noopener" class="schullia-course-submit-btn" style="display:inline-block;text-decoration:none;">Kurs im neuen Tab öffnen</a>'
    }

    function clearManualOpenFallback() {
      if (courseDownloadUrl) {
        URL.revokeObjectURL(courseDownloadUrl)
        courseDownloadUrl = null
      }
      const holder = document.getElementById('courseGeneratorManualOpen')
      if (!holder) return
      holder.style.display = 'none'
      holder.innerHTML = ''
    }

    function setCourseSourceFallback(content) {
      clearManualOpenFallback()
      const holder = document.getElementById('courseGeneratorManualOpen')
      if (!holder) return

      holder.style.display = 'block'
      holder.innerHTML =
        '<p>Dein Kurs ist fertig. Übertrage ihn in drei Schritten:</p>' +
        '<div class="schullia-course-transfer-actions">' +
        '<button type="button" id="courseGeneratorCopy" class="schullia-course-submit-btn">1. Kurstext kopieren</button>' +
        '<a id="courseGeneratorEditor" class="schullia-course-submit-btn" target="_blank" rel="noopener">2. LiveEditor öffnen</a>' +
        '</div>' +
        '<p>3. Ersetze im LiveEditor den vorhandenen Quelltext durch den kopierten Kurs. Tastatur: Strg+A, dann Strg+V (Mac: Cmd+A, Cmd+V). Smartphone/Tablet: Text gedrückt halten, „Alles auswählen“, dann „Einfügen“.</p>' +
        '<p id="courseGeneratorCopyStatus" role="status" aria-live="polite"></p>' +
        '<a id="courseGeneratorDownload" class="schullia-course-submit-btn" download="SchulLia-Kurs.md">Markdown herunterladen</a>' +
        '<details id="courseGeneratorSourceDetails"><summary>Kurstext anzeigen / manuell kopieren</summary>' +
        '<textarea id="courseGeneratorSource" class="form-control schullia-course-source" aria-label="Erzeugter Kurstext" readonly spellcheck="false" rows="8"></textarea>' +
        '</details>'

      const source = document.getElementById('courseGeneratorSource')
      const sourceDetails = document.getElementById('courseGeneratorSourceDetails')
      const editorLink = document.getElementById('courseGeneratorEditor')
      source.value = content
      editorLink.href = LIVE_EDITOR_EMPTY_URL
      courseDownloadUrl = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }))
      document.getElementById('courseGeneratorDownload').href = courseDownloadUrl

      const copyButton = document.getElementById('courseGeneratorCopy')
      const status = document.getElementById('courseGeneratorCopyStatus')
      copyButton.addEventListener('click', async function () {
        copyButton.disabled = true
        try {
          await copyTextToClipboard(content)
          status.textContent = 'Kurstext kopiert. Öffne jetzt den LiveEditor und füge ihn dort ein.'
          editorLink.focus()
        } catch (error) {
          status.textContent = 'Automatisches Kopieren ist gesperrt. Kopiere den markierten Text über das Auswahlmenü oder mit Strg+C (Mac: Cmd+C). Alternativ kannst du die Markdown-Datei herunterladen.'
          sourceDetails.open = true
          source.focus()
          source.select()
        } finally {
          copyButton.disabled = false
        }
      })

      copyButton.focus()
    }

    async function openLiveEditorWithCourseSource(content, popup) {
      let targetUrl = null
      try {
        targetUrl = await buildLiveEditorShowCodeUrl(content)
      } catch (error) {
        // Browsers without gzip support use the same lossless text handoff.
      }

      if (targetUrl) {
        if (popup && !popup.closed) {
          popup.location.href = targetUrl
          return true
        }
        setManualOpenFallback(targetUrl, 'Dein Kurs ist fertig. Bitte hier öffnen:')
      } else {
        if (popup && !popup.closed) popup.close()
        setCourseSourceFallback(content)
      }
      return false
    }

    function closeCourseGeneratorOverlay() {
      const overlay = document.getElementById('courseGeneratorOverlay')
      if (!overlay) return
      overlay.classList.remove('is-open')
      document.body.classList.remove('schullia-modal-open')
    }

    function openCourseGeneratorOverlay() {
      const overlay = document.getElementById('courseGeneratorOverlay')
      if (!overlay) return
        window.selectedCourseThemes = []
        window.blockedCourseThemes = []
      populateCourseThemeOptions()
      overlay.classList.add('is-open')
      document.body.classList.add('schullia-modal-open')

      const amountInput = document.getElementById('courseTaskCountInput')
      if (amountInput) amountInput.focus()
    }

    function ensureCourseGeneratorUI() {
      const host = getHeaderColumn()
      if (!host) return

      let launchContainer = document.getElementById('courseGeneratorLaunchContainer')
      if (!launchContainer) {
        launchContainer = document.createElement('div')
        launchContainer.id = 'courseGeneratorLaunchContainer'
        launchContainer.className = 'schullia-course-launch-wrap'

        const openButton = document.createElement('button')
        openButton.type = 'button'
        openButton.id = 'courseGeneratorOpenButton'
        openButton.className = 'schullia-course-launch-btn'
        openButton.textContent = 'Erzeuge Kurs'
        openButton.addEventListener('click', openCourseGeneratorOverlay)

        launchContainer.appendChild(openButton)
      }

      const category = document.getElementById('categorySelectCustom')
      if (category && launchContainer.parentElement !== host) {
        host.insertBefore(launchContainer, category)
      } else if (!launchContainer.parentElement) {
        host.appendChild(launchContainer)
      }

      let overlay = document.getElementById('courseGeneratorOverlay')
      if (!overlay) {
        overlay = document.createElement('div')
        overlay.id = 'courseGeneratorOverlay'
        overlay.className = 'schullia-course-overlay'
        overlay.innerHTML =
          '<div class="schullia-course-modal" role="dialog" aria-modal="true" aria-labelledby="courseGeneratorTitle">' +
          '<button type="button" class="schullia-course-close" id="courseGeneratorCloseButton" aria-label="Schließen">&times;</button>' +
          '<h3 id="courseGeneratorTitle">Kurs Erzeugen</h3>' +
          '<label for="courseBundeslandSelect">Bundesland:</label>' +
          '<select id="courseBundeslandSelect" class="form-select" aria-label="Bundesland">' +
          '<option value="sachsen" selected>Sachsen</option>' +
          '<option value="schleswig-holstein">Schleswig-Holstein</option>' +
          '<option value="hamburg">Hamburg</option>' +
          '<option value="niedersachsen">Niedersachsen</option>' +
          '<option value="bremen">Bremen</option>' +
          '<option value="mecklenburg-vorpommern">Mecklenburg-Vorpommern</option>' +
          '<option value="brandenburg">Brandenburg</option>' +
          '<option value="berlin">Berlin</option>' +
          '<option value="sachsen-anhalt">Sachsen-Anhalt</option>' +
          '<option value="thueringen">Thüringen</option>' +
          '<option value="hessen">Hessen</option>' +
          '<option value="nordrhein-westfalen">Nordrhein-Westfalen</option>' +
          '<option value="rheinland-pfalz">Rheinland-Pfalz</option>' +
          '<option value="saarland">Saarland</option>' +
          '<option value="baden-wuerttemberg">Baden-Württemberg</option>' +
          '<option value="bayern">Bayern</option>' +
          '<option value="anderes">anderes Bundesland</option>' +
          '</select>' +
          '<div id="courseSchulartWrap" class="schullia-course-conditional">' +
          '<label for="courseSchulartSelect">Schulart:</label>' +
          '<select id="courseSchulartSelect" class="form-select" aria-label="Schulart">' +
          '<option value="" selected>Schulart w\u00e4hlen</option>' +
          '</select>' +
          '</div>' +
          '<div id="courseCurriculumBranchWrap" class="schullia-course-conditional">' +
          '<label for="courseCurriculumBranchSelect" id="courseCurriculumBranchLabel"></label>' +
          '<select id="courseCurriculumBranchSelect" class="form-select"></select>' +
          '</div>' +
          '<div id="courseKlasseWrap" class="schullia-course-conditional">' +
          '<label for="courseKlasseSelect">Zielklasse:</label>' +
          '<select id="courseKlasseSelect" class="form-select" aria-label="Zielklasse">' +
          '<option value="" selected>Klasse w\u00e4hlen</option>' +
          '</select>' +
          '</div>' +
          '<div id="courseSchuljahrWrap" class="schullia-course-conditional">' +
          '<label for="courseSchuljahrSelect">Schuljahr:</label>' +
          '<select id="courseSchuljahrSelect" class="form-select"></select>' +
          '</div>' +
          '<div id="courseDifferenzierungsbeginnWrap" class="schullia-course-conditional">' +
          '<label for="courseDifferenzierungsbeginnSelect">Beginn der Fachleistungsdifferenzierung:</label>' +
          '<select id="courseDifferenzierungsbeginnSelect" class="form-select"></select>' +
          '</div>' +
          '<div id="courseHalbjahrWrap" class="schullia-course-conditional">' +
          '<label for="courseHalbjahrSelect">Halbjahr:</label>' +
          '<select id="courseHalbjahrSelect" class="form-select"></select>' +
          '</div>' +
          '<div id="courseZweigWrap" class="schullia-course-conditional">' +
          '<label>Schulzweig:</label>' +
          '<div id="courseZweigGroup" class="schullia-course-radio-row" role="radiogroup" aria-label="Schulzweig">' +
          '<label class="schullia-course-radio"><input type="radio" name="courseZweig" value="hs" /> HS</label>' +
          '<label class="schullia-course-radio"><input type="radio" name="courseZweig" value="rs" /> RS</label>' +
          '</div>' +
          '</div>' +
          '<div id="courseKursartWrap" class="schullia-course-conditional">' +
          '<label>Kursart:</label>' +
          '<div id="courseKursartGroup" class="schullia-course-radio-row" role="radiogroup" aria-label="Kursart">' +
          '<label class="schullia-course-radio"><input type="radio" name="courseKursart" value="gk" /> GK</label>' +
          '<label class="schullia-course-radio"><input type="radio" name="courseKursart" value="lk" /> LK</label>' +
          '</div>' +
          '</div>' +
          '<div id="courseAnforderungsniveauWrap" class="schullia-course-conditional">' +
          '<label for="courseAnforderungsniveauSelect">Anforderungsniveau:</label>' +
          '<select id="courseAnforderungsniveauSelect" class="form-select"></select>' +
          '</div>' +
          '<div id="courseLbWrap" class="schullia-course-conditional">' +
          '<label>Welche Lernbereiche wurden schon unterrichtet?</label>' +
          '<small id="courseCurriculumSource" hidden></small>' +
          '<div id="courseLbGroup" class="schullia-course-lb-row"></div>' +
          '</div>' +
                                        '<div id="courseThemeChips" class="schullia-theme-chip-container"></div>' +
                                        '<div id="courseBlockedThemeChips" class="schullia-theme-chip-container"></div>' +
                    '<label for="courseThemeToggle">Thema hinzufügen:</label>' +
                    '<div id="courseThemeSelectCustom" class="difficulty-dropdown">' +
                    '<button type="button" id="courseThemeToggle" class="btn difficulty-toggle form-select text-start d-flex justify-content-between align-items-center" aria-haspopup="listbox" aria-expanded="false">' +
                    '<span id="courseThemeSelectedLabel">Thema wählen</span><span aria-hidden="true">&#9662;</span>' +
                    '</button>' +
                    '<div id="courseThemeMenu" class="difficulty-menu" role="listbox" aria-label="Thema hinzufügen"></div>' +
                    '</div>' +
                    '<select id="courseThemeSelect" class="form-select native-select-source" aria-label="Thema hinzufügen"></select>' +
                    '<label for="courseBlockedThemeToggle">Thema sperren:</label>' +
                    '<div id="courseBlockedThemeSelectCustom" class="difficulty-dropdown">' +
                    '<button type="button" id="courseBlockedThemeToggle" class="btn difficulty-toggle form-select text-start d-flex justify-content-between align-items-center" aria-haspopup="listbox" aria-expanded="false">' +
                    '<span id="courseBlockedThemeSelectedLabel">Thema wählen</span><span aria-hidden="true">&#9662;</span>' +
                    '</button>' +
                    '<div id="courseBlockedThemeMenu" class="difficulty-menu" role="listbox" aria-label="Thema sperren"></div>' +
                    '</div>' +
                    '<select id="courseBlockedThemeSelect" class="form-select native-select-source" aria-label="Thema sperren"></select>' +
          '<label for="courseTargetGroupSelect">Zielgruppe:</label>' +
          '<select id="courseTargetGroupSelect" class="form-select" aria-label="Zielgruppe">' +
          '<option value="einsteiger">Einsteiger</option>' +
          '<option value="fortgeschrittene" selected>Fortgeschrittene</option>' +
          '<option value="experten">Experten</option>' +
          '</select>' +
          '<label for="courseTaskCountInput">Anzahl Aufgaben:</label>' +
          '<input id="courseTaskCountInput" type="number" min="1" step="1" value="5" class="form-control" aria-label="Anzahl Aufgaben" />' +
          '<small id="courseTaskAvailability" role="status" hidden></small>' +
          '<button type="button" id="courseGeneratorSubmit" class="schullia-course-submit-btn">Kurs im LiveEditor generieren</button>' +
          '<button type="button" id="courseGeneratorDirectSubmit" class="schullia-course-submit-btn">Kurs direkt generieren</button>' +
          '<div id="courseGeneratorManualOpen" style="display:none;"></div>' +
          '</div>'

        overlay.addEventListener('click', function (event) {
          if (event.target === overlay) {
            closeCourseGeneratorOverlay()
          }
        })

        document.body.appendChild(overlay)
      }

      const closeButton = document.getElementById('courseGeneratorCloseButton')
      if (closeButton && !closeButton.dataset.bound) {
        closeButton.addEventListener('click', closeCourseGeneratorOverlay)
        closeButton.dataset.bound = '1'
      }

      const bundeslandSelect = document.getElementById('courseBundeslandSelect')
      const schulartSelect = document.getElementById('courseSchulartSelect')
      const schulartWrap = document.getElementById('courseSchulartWrap')
      const branchSelect = document.getElementById('courseCurriculumBranchSelect')
      const branchWrap = document.getElementById('courseCurriculumBranchWrap')
      const branchLabel = document.getElementById('courseCurriculumBranchLabel')
      const klasseSelect = document.getElementById('courseKlasseSelect')
      const klasseWrap = document.getElementById('courseKlasseWrap')
      const zweigWrap = document.getElementById('courseZweigWrap')
      const kursartWrap = document.getElementById('courseKursartWrap')
      const schuljahrSelect = document.getElementById('courseSchuljahrSelect')
      const schuljahrWrap = document.getElementById('courseSchuljahrWrap')
      const differentiationSelect = document.getElementById('courseDifferenzierungsbeginnSelect')
      const differentiationWrap = document.getElementById('courseDifferenzierungsbeginnWrap')
      const termSelect = document.getElementById('courseHalbjahrSelect')
      const termWrap = document.getElementById('courseHalbjahrWrap')
      const anforderungsniveauSelect = document.getElementById('courseAnforderungsniveauSelect')
      const anforderungsniveauWrap = document.getElementById('courseAnforderungsniveauWrap')
      const curriculumSource = document.getElementById('courseCurriculumSource')
      const lbWrap = document.getElementById('courseLbWrap')
      const lbGroup = document.getElementById('courseLbGroup')

      const SCHULART_KLASSEN = {
        gymnasium: ['5', '6', '7', '8', '9', '10', '11', '12'],
        bgy: ['11', '12', '13'],
        oberschule: ['5', '6', '7', '8', '9', '10']
      }

      function replaceSelectOptions(select, options, placeholder) {
        select.replaceChildren()
        if (placeholder) {
          const option = document.createElement('option')
          option.value = ''
          option.textContent = placeholder
          select.appendChild(option)
        }
        options.forEach(function (entry) {
          const option = document.createElement('option')
          option.value = entry.id
          option.textContent = entry.label
          select.appendChild(option)
        })
      }

      function updateSchuljahrOptions(curriculum) {
        const previous = Number(schuljahrSelect.value)
        const today = new Date()
        const currentSchoolYear = today.getFullYear() - (today.getMonth() < 7 ? 1 : 0)
        const { first: firstYear, last: lastYear } = window.SchulLiaCourseGenerator.curriculumSchoolYearRange(curriculum, currentSchoolYear)
        const optionsKey = firstYear + ':' + lastYear
        if (schuljahrSelect.dataset.optionsKey === optionsKey) return
        const years = []
        for (let year = firstYear; year <= lastYear; year++) {
          years.push({ id: String(year), label: year + '/' + String(year + 1).slice(-2) })
        }
        replaceSelectOptions(schuljahrSelect, years)
        schuljahrSelect.value = String(previous >= firstYear && previous <= lastYear
          ? previous : Math.max(firstYear, currentSchoolYear))
        schuljahrSelect.dataset.optionsKey = optionsKey
      }

      function getSelectedKursart() {
        const checked = document.querySelector('input[name="courseKursart"]:checked')
        return checked ? String(checked.value) : ''
      }

      function getSelectedZweig() {
        const checked = document.querySelector('input[name="courseZweig"]:checked')
        return checked ? String(checked.value) : ''
      }

      function hideAllLbTooltips() {
        var tips = document.querySelectorAll('#courseLbGroup .schullia-lb-tooltip')
        Array.prototype.forEach.call(tips, function (t) {
          t.classList.remove('is-visible')
          t.dataset.pinned = ''
        })
      }

      function positionLbTooltip(tip) {
        var modal = document.querySelector('.schullia-course-modal')
        if (!modal) return
        tip.style.left = '0px'
        tip.style.right = 'auto'
        var tipRect = tip.getBoundingClientRect()
        var modalRect = modal.getBoundingClientRect()
        var margin = 8
        var rightEdge = modalRect.right - margin
        var leftEdge = modalRect.left + margin
        var shift = 0
        if (tipRect.right > rightEdge) shift = tipRect.right - rightEdge
        if (tipRect.left - shift < leftEdge) shift = tipRect.left - leftEdge
        if (shift !== 0) tip.style.left = (-shift) + 'px'
      }

      if (!window.__schulliaLbTooltipDocBound) {
        document.addEventListener('click', hideAllLbTooltips)
        window.__schulliaLbTooltipDocBound = true
      }

      function renderLbCheckboxes(count, schoolType, classKey, areas) {
        if (!lbGroup) return
        lbGroup.innerHTML = ''
        const items = areas || Array(count).fill(null).concat(schulliaOptionalAreas(schoolType, classKey))
        for (const [index, area] of items.entries()) {
          const i = index + 1
          const wrap = document.createElement('span')
          wrap.className = 'schullia-course-lb-wrap'

          const item = document.createElement('label')
          item.className = 'schullia-course-lb-item'
          const checkbox = document.createElement('input')
          checkbox.type = 'checkbox'
          checkbox.value = area ? area.id : String(i)
          if (area && area.choice) checkbox.dataset.choice = area.choice
          checkbox.name = 'courseLb'
          item.appendChild(checkbox)
          item.appendChild(document.createTextNode(area ? ' ' + area.label : ' LB ' + i))
          wrap.appendChild(item)

          const title = (!area && schoolType && classKey) ? schulliaLbTitle(schoolType, classKey, i) : ''
          if (title) {
            const info = document.createElement('button')
            info.type = 'button'
            info.className = 'schullia-lb-info'
            info.setAttribute('aria-label', 'Info zu Lernbereich ' + i)
            info.textContent = 'i'
            wrap.appendChild(info)

            const tip = document.createElement('span')
            tip.className = 'schullia-lb-tooltip'
            tip.setAttribute('role', 'tooltip')
            tip.textContent = 'Lernbereich ' + i + ': ' + title
            wrap.appendChild(tip)

            info.addEventListener('mouseenter', function () {
              positionLbTooltip(tip)
              tip.classList.add('is-visible')
            })
            info.addEventListener('mouseleave', function () {
              if (tip.dataset.pinned !== '1') tip.classList.remove('is-visible')
            })
            info.addEventListener('click', function (event) {
              event.preventDefault()
              event.stopPropagation()
              const wasPinned = tip.dataset.pinned === '1'
              hideAllLbTooltips()
              if (!wasPinned) {
                tip.dataset.pinned = '1'
                positionLbTooltip(tip)
                tip.classList.add('is-visible')
              }
            })
          }

          lbGroup.appendChild(wrap)
        }
      }

      function updateCourseCascade() {
        const bundesland = bundeslandSelect ? String(bundeslandSelect.value || '') : ''
        const jurisdiction = schulliaRegionalJurisdiction()
        const isSachsen = bundesland === 'sachsen' && !jurisdiction
        const regional = window.SchulLiaCourseGenerator && window.SchulLiaCourseCatalog && window.SchulLiaCourseCatalog.curricula &&
          window.SchulLiaCourseCatalog.curricula[jurisdiction]
        const hasCurriculum = isSachsen || !!jurisdiction
        if (regional) updateSchuljahrOptions(regional)
        if (schulartSelect.dataset.bundesland !== bundesland) {
          if (hasCurriculum && schulartSelect.dataset.bundesland) pruneCurriculumChips(new Set())
          const schoolOptions = isSachsen ? [
            { id: 'gymnasium', label: 'Gymnasium' },
            { id: 'bgy', label: 'Berufliches Gymnasium' },
            { id: 'oberschule', label: 'Oberschule' },
          ] : regional ? Object.entries(regional.schools).map(function (entry) {
            return { id: entry[0], label: entry[1].label }
          }) : []
          replaceSelectOptions(schulartSelect, schoolOptions, 'Schulart wählen')
          schulartSelect.dataset.bundesland = bundesland
        }
        const schulart = String(schulartSelect.value || '')
        if (schulartWrap) schulartWrap.style.display = hasCurriculum ? 'grid' : 'none'

        const regionalSchool = regional && Object.hasOwn(regional.schools, schulart) && regional.schools[schulart]
        const branches = regionalSchool && regionalSchool.branches
        const branchKey = bundesland + ':' + schulart
        if (branchSelect.dataset.schoolKey !== branchKey) {
          const label = regionalSchool && regionalSchool.branchLabel || 'Schulzweig'
          branchLabel.textContent = label
          replaceSelectOptions(branchSelect, branches || [], label + ' wählen')
          branchSelect.dataset.schoolKey = branchKey
        }
        branchWrap.style.display = branches ? 'grid' : 'none'

        const schoolKey = branchKey + ':' + branchSelect.value
        const gradeOptions = regional && window.SchulLiaCourseGenerator && window.SchulLiaCourseGenerator.curriculumGradeOptions
          ? window.SchulLiaCourseGenerator.curriculumGradeOptions(
            window.SchulLiaCourseCatalog, jurisdiction, schulart, branchSelect.value, schuljahrSelect.value)
          : (SCHULART_KLASSEN[schulart] || []).map(function (grade) {
            return { id: grade, label: 'Klasse ' + grade }
          })
        const gradeOptionsKey = schoolKey + ':' + gradeOptions.map(function (option) { return option.id + '=' + option.label }).join(',')
        if (klasseSelect.dataset.optionsKey !== gradeOptionsKey) {
          const previousGrade = klasseSelect.value
          const sameSchool = klasseSelect.dataset.schoolKey === schoolKey
          replaceSelectOptions(klasseSelect, gradeOptions, jurisdiction ? 'Jahrgang wählen' : 'Klasse wählen')
          if (sameSchool && gradeOptions.some(function (option) { return option.id === previousGrade })) {
            klasseSelect.value = previousGrade
          }
          klasseSelect.dataset.optionsKey = gradeOptionsKey
          klasseSelect.dataset.schoolKey = schoolKey
        }

        const klasse = klasseSelect ? String(klasseSelect.value || '') : ''
        const showKlasse = hasCurriculum && !!schulart && (!branches || !!branchSelect.value)
        if (klasseWrap) klasseWrap.style.display = showKlasse ? 'grid' : 'none'
        schuljahrWrap.style.display = jurisdiction && (klasse || (regional && regional.schoolYearBeforeGrade && showKlasse))
          ? 'grid' : 'none'
        const gradeKey = schoolKey + ':' + klasse
        const gradeChanged = klasseSelect.dataset.gradeKey !== gradeKey
        klasseSelect.dataset.gradeKey = gradeKey

        const isOberschule = schulart === 'oberschule'
        const needsZweig = isSachsen && isOberschule && (klasse === '7' || klasse === '8' || klasse === '9')
        if (zweigWrap) zweigWrap.style.display = needsZweig ? 'grid' : 'none'

        const needsKursart = isSachsen && (schulart === 'gymnasium' && (klasse === '11' || klasse === '12') ||
          schulart === 'bgy' && (klasse === '12' || klasse === '13'))
        if (kursartWrap) kursartWrap.style.display = needsKursart ? 'grid' : 'none'

        if (gradeChanged) {
          if (!needsZweig || !isOberschule) zweigWrap.querySelectorAll('input:checked').forEach(function (input) { input.checked = false })
          if (!needsKursart || schulartSelect.dataset.previousSchool !== schoolKey) {
            kursartWrap.querySelectorAll('input:checked').forEach(function (input) { input.checked = false })
          }
          schulartSelect.dataset.previousSchool = schoolKey
        }

        const zweig = getSelectedZweig()
        const kursart = getSelectedKursart()
        const classKey = (isSachsen && schulart) ? schulliaResolveClassKey(schulart, klasse, zweig, kursart) : null
        let selection = schulliaRegionalSelection()
        const starts = selection && selection.differentiationOptions || []
        const startKey = schoolKey + ':' + starts.map(function (entry) { return entry.id }).join(',')
        if (differentiationSelect.dataset.optionsKey !== startKey) {
          replaceSelectOptions(differentiationSelect, starts)
          differentiationSelect.dataset.optionsKey = startKey
          selection = schulliaRegionalSelection()
        }
        differentiationWrap.style.display = starts.length ? 'grid' : 'none'

        const terms = selection && selection.termOptions || []
        const termKey = gradeKey + ':' + terms.map(function (entry) { return entry.label }).join(',')
        if (termSelect.dataset.optionsKey !== termKey) {
          replaceSelectOptions(termSelect, terms, 'Halbjahr wählen')
          termSelect.dataset.optionsKey = termKey
          selection = schulliaRegionalSelection()
        }
        termWrap.style.display = terms.length ? 'grid' : 'none'

        const levels = selection ? selection.levelOptions : []
        const levelKey = gradeKey + ':' + levels.map(function (level) { return level.id + '=' + level.label }).join(',')
        if (anforderungsniveauSelect.dataset.levelKey !== levelKey) {
          const previousLevel = anforderungsniveauSelect.value
          const sameGrade = anforderungsniveauSelect.dataset.gradeKey === gradeKey
          replaceSelectOptions(anforderungsniveauSelect, levels, 'Niveau wählen')
          if (sameGrade && levels.some(function (level) { return level.id === previousLevel })) {
            anforderungsniveauSelect.value = previousLevel
          }
          anforderungsniveauSelect.dataset.levelKey = levelKey
          anforderungsniveauSelect.dataset.gradeKey = gradeKey
          selection = schulliaRegionalSelection()
        }
        anforderungsniveauWrap.style.display = levels.length ? 'grid' : 'none'

        const areas = selection && !selection.needsLevel ? selection.areas : null
        const lbCount = areas ? areas.length : classKey ? schulliaLbCount(schulart, classKey) : 0
        const areaKey = jurisdiction
          ? [gradeKey, schuljahrSelect.value, differentiationSelect.value, termSelect.value, anforderungsniveauSelect.value].join(':')
          : schoolKey + ':' + classKey
        if (lbGroup.dataset.areaKey !== areaKey) {
          renderLbCheckboxes(lbCount, schulart, classKey, areas)
          lbGroup.dataset.areaKey = areaKey
        }
        lbWrap.style.display = lbCount ? 'grid' : 'none'
        curriculumSource.hidden = !selection || selection.needsTerm
        if (selection && !selection.needsTerm) {
          const link = document.createElement('a')
          link.href = selection.source.url
          link.target = '_blank'
          link.rel = 'noopener'
          link.textContent = selection.source.title
          curriculumSource.replaceChildren(selection.bands.join(' · ') + ' · ', link, ' · ' + selection.source.pages)
        }

        refreshCourseCurriculumFilter()
      }

      if (bundeslandSelect && !bundeslandSelect.dataset.bound) {
        bundeslandSelect.addEventListener('change', updateCourseCascade)
        bundeslandSelect.dataset.bound = '1'
      }
      if (schulartSelect && !schulartSelect.dataset.bound) {
        schulartSelect.addEventListener('change', updateCourseCascade)
        schulartSelect.dataset.bound = '1'
      }
      if (klasseSelect && !klasseSelect.dataset.bound) {
        klasseSelect.addEventListener('change', updateCourseCascade)
        klasseSelect.dataset.bound = '1'
      }
      for (const select of [branchSelect, schuljahrSelect, differentiationSelect, termSelect, anforderungsniveauSelect]) {
        if (!select.dataset.bound) {
          select.addEventListener('change', updateCourseCascade)
          select.dataset.bound = '1'
        }
      }
      const zweigGroup = document.getElementById('courseZweigGroup')
      if (zweigGroup && !zweigGroup.dataset.bound) {
        zweigGroup.addEventListener('change', updateCourseCascade)
        zweigGroup.dataset.bound = '1'
      }
      const kursartGroup = document.getElementById('courseKursartGroup')
      if (kursartGroup && !kursartGroup.dataset.bound) {
        kursartGroup.addEventListener('change', updateCourseCascade)
        kursartGroup.dataset.bound = '1'
      }
      if (lbGroup && !lbGroup.dataset.bound) {
        lbGroup.addEventListener('change', function (event) {
          const changed = event.target
          if (changed.checked && changed.dataset.choice) {
            lbGroup.querySelectorAll('input[name="courseLb"]:checked').forEach(function (input) {
              if (input !== changed && input.dataset.choice === changed.dataset.choice) input.checked = false
            })
          }
          refreshCourseCurriculumFilter()
        })
        lbGroup.dataset.bound = '1'
      }

      updateCourseCascade()

            const themeToggle = document.getElementById('courseThemeToggle')
            const themeMenu = document.getElementById('courseThemeMenu')
            if (themeToggle && themeMenu && !themeToggle.dataset.bound) {
                themeToggle.addEventListener('click', function () {
                    const isOpen = themeMenu.classList.toggle('show')
                    themeToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false')
                })

                document.addEventListener('click', function (event) {
                    if (!themeToggle.contains(event.target) && !themeMenu.contains(event.target)) {
                        closeCustomMenu('courseThemeToggle', 'courseThemeMenu')
                    }
                })

                themeToggle.dataset.bound = '1'
            }

            const blockedThemeToggle = document.getElementById('courseBlockedThemeToggle')
            const blockedThemeMenu = document.getElementById('courseBlockedThemeMenu')
            if (blockedThemeToggle && blockedThemeMenu && !blockedThemeToggle.dataset.bound) {
                blockedThemeToggle.addEventListener('click', function () {
                    const isOpen = blockedThemeMenu.classList.toggle('show')
                    blockedThemeToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false')
                })

                document.addEventListener('click', function (event) {
                    if (!blockedThemeToggle.contains(event.target) && !blockedThemeMenu.contains(event.target)) {
                        closeCustomMenu('courseBlockedThemeToggle', 'courseBlockedThemeMenu')
                    }
                })

                blockedThemeToggle.dataset.bound = '1'
            }

      const generationButtons = [
        { button: document.getElementById('courseGeneratorSubmit'), direct: false },
        { button: document.getElementById('courseGeneratorDirectSubmit'), direct: true },
      ]
      generationButtons.forEach(function (entry) {
        const submitButton = entry.button
        if (!submitButton || submitButton.dataset.bound) return
        submitButton.addEventListener('click', async function () {
          const targetGroup = document.getElementById('courseTargetGroupSelect')
          const taskCount = document.getElementById('courseTaskCountInput')
          const selectedThemes = getSelectedCourseThemes().slice()
          const blockedThemes = getBlockedCourseThemes().slice()
          const targetGroupValue = targetGroup ? String(targetGroup.value || 'fortgeschrittene').trim() : 'fortgeschrittene'
          const requestedCount = taskCount ? Number(taskCount.value) : 5
          const curriculumAllowed = computeCurriculumAllowedSet()

          if (schulliaRegionalJurisdiction()) {
            if (branchWrap.style.display !== 'none' && !branchSelect.value) {
              window.alert('Bitte die Auswahl „' + branchLabel.textContent + '“ treffen.')
              return
            }
            const selection = schulliaRegionalSelection()
            if (selection && selection.needsTerm) {
              window.alert('Bitte das Halbjahr wählen.')
              return
            }
            if (!selection || selection.needsLevel) {
              window.alert('Bitte Schulart, Jahrgang und gegebenenfalls das Anforderungsniveau wählen.')
              return
            }
          }
          if (bundeslandSelect.value === 'sachsen' && !schulliaRegionalJurisdiction() && !schulliaSelectedSachsenClassKey()) {
            window.alert('Bitte Schulart, Klasse und gegebenenfalls Bildungsgang oder Kursart wählen.')
            return
          }
          if (!curriculumAllowed && !selectedThemes.length) {
            window.alert('Bitte zuerst mindestens ein Thema hinzufügen.')
            return
          }
          if (curriculumAllowed && curriculumAllowed.size === 0) {
            window.alert(schulliaCheckedLbNumbers().length > 0
              ? 'Für die gewählten Lernbereiche sind 0 passende Aufgaben verfügbar.'
              : 'Für die aktuelle Klassen- und Lernbereichsauswahl sind noch keine Themen freigegeben.')
            return
          }

          generationButtons.forEach(function (item) { if (item.button) item.button.disabled = true })
          const oldText = submitButton.textContent
          submitButton.textContent = 'Kurs wird erzeugt...'
          clearManualOpenFallback()
          let popup = null
          try {
            if (entry.direct) {
              const urls = selectCourseTaskUrls(
                selectedThemes, blockedThemes,
                requestedCount,
                targetGroupValue, curriculumAllowed
              )
              const url = buildDirectCourseUrl({
                v: 1, urls: urls, group: targetGroupValue, themes: selectedThemes,
              })
              // Open synchronously during the click; the new page loads the sources.
              popup = window.open('about:blank', '_blank')
              if (popup && !popup.closed) {
                popup.opener = null
                popup.location.href = url
                closeCourseGeneratorOverlay()
              } else {
                setManualOpenFallback(url)
              }
              return
            }

            // Reserve a tab during the click; large editor courses use the existing fallback.
            popup = window.open('about:blank', '_blank')
            if (popup) popup.opener = null
            const courseSource = await buildCourseSource(
              selectedThemes, blockedThemes,
              requestedCount,
              targetGroupValue, curriculumAllowed
            )
            if (await openLiveEditorWithCourseSource(courseSource, popup)) {
              closeCourseGeneratorOverlay()
            }
          } catch (error) {
            if (popup && !popup.closed) popup.close()
            window.alert('Kurs konnte nicht erzeugt werden. ' + (error && error.message ? error.message : ''))
          } finally {
            generationButtons.forEach(function (item) { if (item.button) item.button.disabled = false })
            submitButton.textContent = oldText
          }
        })
        submitButton.dataset.bound = '1'
      })

      if (!window.__schulliaCourseOverlayEscBound) {
        document.addEventListener('keydown', function (event) {
          if (event.key === 'Escape') {
            closeCourseGeneratorOverlay()
          }
        })
        window.__schulliaCourseOverlayEscBound = true
      }

      populateCourseThemeOptions()
    }

    function reorderHeaderFilters() {
      const category = document.getElementById('categorySelectCustom')
      const blocked = document.getElementById('blockedCategorySelectCustom')
      const operator = document.getElementById('operatorSelectCustom')
      const difficulty = document.getElementById('difficultySelect')
      const networking = document.getElementById('networkingSelect')

      if (!category || !blocked || !operator || !difficulty || !networking) return

      const parent = category.parentElement
      if (!parent) return

      parent.append(category, blocked, operator, difficulty, networking)
    }

    function normalizeTypeaheadText(value) {
      return normalizeText(value)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    }

    function setupCustomDropdownKeyboard(toggleId, menuId) {
      const toggle = document.getElementById(toggleId)
      const menu = document.getElementById(menuId)
      if (!toggle || !menu || toggle.dataset.schulliaKeyboardBound === '1') return

      toggle.dataset.schulliaKeyboardBound = '1'
      toggle.setAttribute('aria-haspopup', 'menu')
      toggle.setAttribute('aria-controls', menuId)
      menu.setAttribute('role', 'menu')
      menu.setAttribute('aria-labelledby', toggleId)
      menu.removeAttribute('aria-label')

      let typeaheadBuffer = ''
      let typeaheadTime = 0

      function getItems() {
        const items = Array.from(menu.querySelectorAll('.difficulty-item'))
        items.forEach(function (item) {
          item.setAttribute('role', 'menuitem')
        })
        return items.filter(function (item) {
          return !item.disabled && item.getAttribute('aria-disabled') !== 'true'
        })
      }

      function openMenu() {
        menu.classList.add('show')
        toggle.setAttribute('aria-expanded', 'true')
      }

      function closeMenuAndFocusToggle() {
        menu.classList.remove('show')
        toggle.setAttribute('aria-expanded', 'false')
        toggle.focus()
      }

      function focusItem(item) {
        if (!item) return false
        item.focus()
        if (typeof item.scrollIntoView === 'function') {
          item.scrollIntoView({ block: 'nearest' })
        }
        return true
      }

      function focusByIndex(index) {
        const items = getItems()
        if (!items.length) return false
        const normalizedIndex = (index + items.length) % items.length
        return focusItem(items[normalizedIndex])
      }

      function focusByTypeahead(key) {
        const items = getItems()
        if (!items.length) return false

        const now = Date.now()
        const normalizedKey = normalizeTypeaheadText(key)
        if (!normalizedKey) return false

        if (now - typeaheadTime > 700) typeaheadBuffer = ''
        typeaheadTime = now
        typeaheadBuffer += normalizedKey

        const repeatedCharacter = typeaheadBuffer
          .split('')
          .every(function (character) { return character === normalizedKey })
        const query = repeatedCharacter ? normalizedKey : typeaheadBuffer
        const activeIndex = items.indexOf(document.activeElement)

        for (let offset = 1; offset <= items.length; offset += 1) {
          const candidate = items[(activeIndex + offset + items.length) % items.length]
          if (normalizeTypeaheadText(candidate.textContent).startsWith(query)) {
            return focusItem(candidate)
          }
        }

        return false
      }

      function isPrintableKey(event) {
        return (
          event.key &&
          event.key.length === 1 &&
          !/\s/.test(event.key) &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey
        )
      }

      toggle.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown' || event.key === 'Home') {
          event.preventDefault()
          openMenu()
          focusByIndex(0)
          return
        }

        if (event.key === 'ArrowUp' || event.key === 'End') {
          event.preventDefault()
          openMenu()
          focusByIndex(-1)
          return
        }

        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          closeMenuAndFocusToggle()
          return
        }

        if (isPrintableKey(event)) {
          event.preventDefault()
          openMenu()
          focusByTypeahead(event.key)
        }
      })

      menu.addEventListener('keydown', function (event) {
        const items = getItems()
        const activeIndex = items.indexOf(document.activeElement)

        if (event.key === 'ArrowDown') {
          event.preventDefault()
          focusByIndex(activeIndex + 1)
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          focusByIndex(activeIndex - 1)
        } else if (event.key === 'Home') {
          event.preventDefault()
          focusByIndex(0)
        } else if (event.key === 'End') {
          event.preventDefault()
          focusByIndex(-1)
        } else if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          closeMenuAndFocusToggle()
        } else if (event.key === 'Tab') {
          menu.classList.remove('show')
          toggle.setAttribute('aria-expanded', 'false')
        } else if (isPrintableKey(event)) {
          event.preventDefault()
          focusByTypeahead(event.key)
        }
      })

      const observer = new MutationObserver(getItems)
      observer.observe(menu, { childList: true })
      getItems()
    }

    function setupAllCustomDropdownKeyboards() {
      ;[
        ['categoryToggle', 'categoryMenu'],
        ['blockedCategoryToggle', 'blockedCategoryMenu'],
        ['operatorToggle', 'operatorMenu'],
        ['difficultyToggle', 'difficultyMenu'],
        ['networkingToggle', 'networkingMenu'],
        ['courseThemeToggle', 'courseThemeMenu'],
        ['courseBlockedThemeToggle', 'courseBlockedThemeMenu'],
      ].forEach(function (pair) {
        setupCustomDropdownKeyboard(pair[0], pair[1])
      })
    }

    function applyNavbarFix() {
      const navbar =
        document.getElementById('mainNavbar') ||
        document.querySelector('nav.navbar.sticky-top')
      if (navbar) {
        navbar.style.background = '#147375'
        navbar.style.backgroundColor = '#147375'

        const brand = navbar.querySelector('.navbar-brand')
        if (brand) {
          brand.style.fontWeight = '700'

          if (!brand.querySelector('img')) {
            const img = document.createElement('img')
            img.src = './pics/grad/SchulLia.png'
            img.alt = 'SchulLia Icon'
            img.style.height = '1.1em'
            img.style.width = '1.1em'
            img.style.marginRight = '0.35em'
            img.style.verticalAlign = '-0.12em'
            brand.prepend(img)
          }
        }

        navbar.querySelectorAll('.nav-link, .btn.nav-link').forEach(function (link) {
          link.style.fontWeight = '700'
        })
      }

      reorderHeaderFilters()
      ensureCourseGeneratorUI()
      setupAllCustomDropdownKeyboards()
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', applyNavbarFix)
    } else {
      applyNavbarFix()
    }

    window.addEventListener('load', applyNavbarFix)
    window.setTimeout(applyNavbarFix, 600)
  })()
</script>
<!-- SCHULLIA_NAVBAR_FIX_SCRIPT_END -->`

const NAVBAR_FIX_STYLE = `<!-- SCHULLIA_NAVBAR_FIX_STYLE_START -->
<style>
  #mainNavbar,
  nav.navbar.sticky-top {
    background: #147375 !important;
    background-color: #147375 !important;
  }

  #mainNavbar .navbar-brand,
  nav.navbar.sticky-top .navbar-brand,
  #mainNavbar .nav-link,
  nav.navbar.sticky-top .nav-link,
  #mainNavbar .btn.nav-link,
  nav.navbar.sticky-top .btn.nav-link {
    font-weight: 700 !important;
  }

  #mainNavbar .navbar-brand img,
  nav.navbar.sticky-top .navbar-brand img {
    height: 1.1em;
    width: 1.1em;
    margin-right: 0.35em;
    vertical-align: -0.12em;
  }

  #categorySelectCustom,
  #blockedCategorySelectCustom,
  #operatorSelectCustom,
  #difficultySelect,
  #networkingSelect,
  #chipsContainer {
    width: 100%;
  }

  #categoryMenu,
  #operatorMenu,
  #difficultyMenu,
  #networkingMenu {
    width: 100%;
    min-width: 100%;
    box-sizing: border-box;
  }

    #chipsContainer {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        justify-content: center;
    }

    .schullia-theme-chip-container {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        justify-content: center;
        min-height: 1.8rem;
    }

    .schullia-filter-chip {
        cursor: pointer;
        font-size: 1rem;
        font-weight: 700;
        background: linear-gradient(135deg, #2cb8bb, #15888b);
        color: #ffffff;
        border: 1px solid rgba(17, 109, 111, 0.75);
        box-shadow: 0 6px 14px rgba(8, 34, 40, 0.18);
        padding: 0.43rem 0.75rem;
    }

    .schullia-filter-chip:hover,
    .schullia-filter-chip:focus {
        filter: brightness(1.05);
    }

    .schullia-filter-chip-blocked {
        background: linear-gradient(135deg, #db4b5f, #b52238);
        border-color: rgba(124, 15, 28, 0.82);
    }

  .card.shadow-sm .card-body > p:last-child {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: flex-start;
  }

  .card.shadow-sm .card-body .badge {
    white-space: nowrap !important;
  }

  .card.shadow-sm .card-body .badge:empty {
    display: none !important;
  }

  .header-icon-strip {
    display: flex;
    flex-wrap: nowrap !important;
    justify-content: center;
    align-items: flex-start;
    overflow: hidden;
  }

  .header-icon-item {
    flex: 0 0 auto;
  }

  .schullia-course-launch-wrap {
    width: 100%;
    display: flex;
    justify-content: center;
    margin: 0.15rem 0 0.4rem;
  }

  .schullia-course-launch-btn {
    border: 2px solid rgba(255, 255, 255, 0.55);
    border-radius: 12px;
    background: linear-gradient(135deg, #1a9b9e, #147375);
    color: #ffffff;
    font-weight: 800;
    padding: 0.48rem 1.15rem;
    letter-spacing: 0.01em;
    box-shadow: 0 10px 22px rgba(8, 34, 40, 0.2);
    transition: transform 130ms ease, box-shadow 130ms ease, filter 130ms ease;
  }

  .schullia-course-launch-btn:hover,
  .schullia-course-launch-btn:focus {
    transform: translateY(-1px);
    box-shadow: 0 14px 26px rgba(8, 34, 40, 0.27);
    filter: brightness(1.03);
  }

  .schullia-course-overlay {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: rgba(0, 0, 0, 0.58);
    backdrop-filter: blur(4px);
  }

  .schullia-course-overlay.is-open {
    display: flex;
  }

  .schullia-course-modal {
    width: min(560px, 94vw);
    max-height: calc(100vh - 2rem);
    overflow-y: auto;
    overflow-x: hidden;
    background: rgba(0, 0, 0, 0.9);
    color: #eefcfc;
    border: 1px solid rgba(133, 243, 243, 0.35);
    border-radius: 16px;
    box-shadow: 0 26px 54px rgba(0, 0, 0, 0.35);
    padding: 1rem 1rem 1.1rem;
    position: relative;
    display: grid;
    gap: 0.62rem;
  }

  .schullia-course-modal h3 {
    margin: 0 2rem 0.2rem 0;
    font-size: 1.25rem;
    font-weight: 800;
    color: #ffffff;
  }

  .schullia-course-modal label {
    font-weight: 700;
    color: #dff6f6;
  }

  .schullia-course-modal .form-select,
  .schullia-course-modal .form-control {
    border: 1px solid rgba(133, 243, 243, 0.42);
    background: rgba(245, 255, 255, 0.95);
    color: #134648;
    font-weight: 700;
  }

  .schullia-course-submit-btn {
    margin-top: 0.35rem;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #36b9bb, #1b7f82);
    color: #ffffff;
    font-weight: 800;
    padding: 0.6rem 0.95rem;
    box-shadow: 0 12px 24px rgba(6, 26, 31, 0.28);
  }

  .schullia-course-submit-btn:hover,
  .schullia-course-submit-btn:focus {
    filter: brightness(1.05);
  }

  .schullia-course-transfer-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
  }

  #courseGeneratorManualOpen a.schullia-course-submit-btn {
    display: inline-block;
    text-decoration: none;
    color: #ffffff;
  }

  #courseGeneratorSourceDetails {
    margin-top: 1rem;
  }

  .schullia-course-source {
    width: 100%;
    margin-top: 0.5rem;
    font-family: monospace;
    resize: vertical;
  }

  .schullia-course-conditional {
    display: none;
    gap: 0.4rem;
  }

  .schullia-course-radio-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
  }

  .schullia-course-radio {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-weight: 700;
    color: #dff6f6;
    cursor: pointer;
  }

  .schullia-course-lb-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.9rem;
    align-items: center;
  }

  .schullia-course-lb-item {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;
    font-weight: 700;
    color: #eefcfc;
    cursor: pointer;
  }

  .schullia-course-lb-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.28rem;
  }

  .schullia-lb-info {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.05rem;
    height: 1.05rem;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: #2bd4d4;
    color: #06363a;
    font-size: 0.72rem;
    font-weight: 800;
    font-style: italic;
    line-height: 1;
    cursor: pointer;
    flex: 0 0 auto;
  }

  .schullia-lb-info:hover,
  .schullia-lb-info:focus {
    background: #5ce8e8;
    outline: none;
  }

  .schullia-lb-tooltip {
    position: absolute;
    left: 0;
    bottom: calc(100% + 0.4rem);
    z-index: 20;
    min-width: 11rem;
    max-width: 16rem;
    padding: 0.45rem 0.6rem;
    border-radius: 8px;
    background: rgba(8, 40, 44, 0.97);
    border: 1px solid rgba(133, 243, 243, 0.5);
    color: #eefcfc;
    font-size: 0.82rem;
    font-weight: 600;
    font-style: normal;
    line-height: 1.25;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4);
    opacity: 0;
    visibility: hidden;
    transform: translateY(4px);
    transition: opacity 0.12s ease, transform 0.12s ease;
    pointer-events: none;
    white-space: normal;
  }

  .schullia-lb-tooltip.is-visible {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .schullia-course-close {
    position: sticky;
    top: 0;
    justify-self: end;
    margin-bottom: -2.2rem;
    z-index: 5;
    border: none;
    background: transparent;
    color: #d6f8f8;
    font-size: 1.7rem;
    line-height: 1;
    padding: 0.1rem 0.45rem;
    border-radius: 10px;
  }

  .schullia-course-close:hover,
  .schullia-course-close:focus {
    background: rgba(255, 255, 255, 0.12);
  }

  body.schullia-modal-open main {
    filter: blur(3px);
  }

  body.schullia-modal-open {
    overflow: hidden;
  }

  @media (min-width: 1200px) {
    main {
      width: 94vw !important;
      max-width: none !important;
    }

    .album .container {
      max-width: 94vw !important;
      width: 94vw !important;
    }

    section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto {
      max-width: 100% !important;
      flex: 0 0 100% !important;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: flex-start;
      column-gap: 1%;
      row-gap: 0.65rem;
    }

    section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto > .project-title,
    section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto > .project-title-sub,
    section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto > br,
    section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto > .header-icon-strip,
    section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto > .schullia-course-launch-wrap,
    section.py-5.text-center.container .row.py-lg-5 > .col-lg-6.col-md-8.mx-auto > #chipsContainer {
      flex: 0 0 100%;
      width: 100%;
    }

    #categorySelectCustom,
    #blockedCategorySelectCustom {
      flex: 0 0 calc((100% - 1%) / 2) !important;
      width: calc((100% - 1%) / 2) !important;
      min-width: 0;
      margin-top: 0 !important;
    }

    #operatorSelectCustom,
    #difficultySelect,
    #networkingSelect {
      flex: 0 0 calc((100% - 2%) / 3) !important;
      width: calc((100% - 2%) / 3) !important;
      min-width: 0;
      margin-top: 0 !important;
    }

    #categorySelectCustom {
      order: 1;
    }

    #blockedCategorySelectCustom {
      order: 2;
    }

    #operatorSelectCustom {
      order: 3;
    }

    #difficultySelect {
      order: 4;
    }

    #networkingSelect {
      order: 5;
    }

    #categoryToggle,
    #difficultyToggle,
    #networkingToggle,
    #operatorToggle {
      width: 100% !important;
      white-space: nowrap;
    }

    #categoryToggle span,
    #difficultyToggle span,
    #networkingToggle span,
    #operatorToggle span,
    .difficulty-item span {
      white-space: nowrap;
    }
  }
</style>
<!-- SCHULLIA_NAVBAR_FIX_STYLE_END -->`

const CARD_DECORATION_STYLE = `${CARD_DECORATION_STYLE_START}
<style>
  .card.shadow-sm .card-body {
    position: relative;
  }

  .card.shadow-sm .card-body h6.card-title {
    display: inline-flex;
    align-items: center;
    gap: 0.35em;
  }

  .card.shadow-sm .card-body.schullia-card-has-difficulty h6.card-title {
    padding-right: 3.4em !important;
    margin-top: 0.45em;
    margin-bottom: 1.05em;
  }

  .card.shadow-sm .card-body h6.card-title .schullia-network-icon {
    display: inline-block;
    height: 1.25em;
    width: auto;
    flex: 0 0 auto;
  }

  .card.shadow-sm .card-body .schullia-card-difficulty-badge {
    position: absolute;
    top: 0.55em;
    right: 0.35em;
    z-index: 2;
    pointer-events: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .card.shadow-sm .card-body .schullia-card-difficulty-badge img {
    display: block;
    height: 0.75em;
    width: auto;
  }

  .card.shadow-sm .card-body.schullia-card-has-difficulty p.card-text {
    margin-top: 1.9em !important;
  }
</style>
${CARD_DECORATION_STYLE_END}`

const CARD_DECORATION_SCRIPT = String.raw`${CARD_DECORATION_SCRIPT_START}
<script>
  (function () {
    const difficultyMap = new Map([
      ['sehr leicht', 1],
      ['leicht', 2],
      ['mittel', 3],
      ['schwer', 4],
      ['sehr schwer', 5],
    ])

    const networkMap = new Map([
      ['sehr niedrig', 1],
      ['niedrig', 2],
      ['normal', 3],
      ['hoch', 4],
      ['sehr hoch', 5],
    ])

    const operatorAliasToKey = new Map([
      ['angeben', 'angeben'],
      ['gib an', 'angeben'],
      ['ausfullen', 'angeben'],
      ['fulle aus', 'angeben'],
      ['auswahlen', 'angeben'],
      ['wahle aus', 'angeben'],
      ['ankreuzen', 'angeben'],
      ['kreuze an', 'angeben'],
      ['ordnen', 'ordnen'],
      ['ordne', 'ordnen'],
      ['skizzieren', 'skizzieren'],
      ['skizziere', 'skizzieren'],
      ['zeichnen', 'zeichnen'],
      ['zeichne', 'zeichnen'],
      ['abschatzen', 'abschaetzen'],
      ['schatze ab', 'abschaetzen'],
      ['vergleichen', 'vergleichen'],
      ['vergleiche', 'vergleichen'],
      ['aufstellen', 'aufstellen'],
      ['stelle auf', 'aufstellen'],
      ['ermitteln', 'ermitteln_bestimmen'],
      ['ermittle', 'ermitteln_bestimmen'],
      ['bestimmen', 'ermitteln_bestimmen'],
      ['bestimme', 'ermitteln_bestimmen'],
      ['berechnen', 'berechnen'],
      ['berechne', 'berechnen'],
      ['planen', 'planen'],
      ['plane', 'planen'],
      ['untersuchen', 'untersuchen'],
      ['untersuche', 'untersuchen'],
      ['ableiten', 'ableiten'],
      ['leite ab', 'ableiten'],
      ['herleiten', 'herleiten'],
      ['leite her', 'herleiten'],
      ['beschreiben', 'beschreiben'],
      ['beschreibe', 'beschreiben'],
      ['erklaren', 'erklaeren'],
      ['erklare', 'erklaeren'],
      ['erlautern', 'erlaeutern'],
      ['erlautere', 'erlaeutern'],
      ['erortern', 'eroertern'],
      ['erortere', 'eroertern'],
      ['diskutieren', 'diskutieren'],
      ['diskutiere', 'diskutieren'],
      ['beurteilen', 'beurteilen'],
      ['beurteile', 'beurteilen'],
      ['bewerten', 'bewerten'],
      ['bewerte', 'bewerten'],
      ['begruenden', 'begruenden'],
      ['begrunden', 'begruenden'],
      ['begrunde', 'begruenden'],
      ['interpretieren', 'interpretieren_deuten'],
      ['interpretiere', 'interpretieren_deuten'],
      ['deuten', 'interpretieren_deuten'],
      ['deute', 'interpretieren_deuten'],
      ['analysieren', 'analysieren'],
      ['analysiere', 'analysieren'],
      ['auswerten', 'auswerten'],
      ['werte aus', 'auswerten'],
      ['darstellen', 'darstellen'],
      ['stelle dar', 'darstellen'],
    ])

    function normalize(value) {
      return String(value == null ? '' : value)
        .toLowerCase()
        .replace(/ß/g, 'ss')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    }

    function getOperatorKey(label) {
      const normalized = normalize(label)
      return normalized ? operatorAliasToKey.get(normalized) || null : null
    }

    function removeEmptyBadgeParagraphs(cardBody) {
      cardBody.querySelectorAll('p').forEach(function (paragraph) {
        if (!paragraph.querySelector('.badge') && normalize(paragraph.textContent) === '') {
          paragraph.remove()
        }
      })
    }

    function decorateCard(cardBody) {
      if (!cardBody) return

      const title = cardBody.querySelector('h6.card-title')
      if (!title) return

      const badgeNodes = [...cardBody.querySelectorAll('.badge')]
      let difficultyLevel = null
      let networkLevel = null
      let operatorKey = String(cardBody.dataset.schulliaOperatorKey || '').trim()

      const storedDifficultyLevel = Number.parseInt(cardBody.dataset.schulliaDifficultyLevel || '', 10)
      const storedNetworkLevel = Number.parseInt(cardBody.dataset.schulliaNetworkLevel || '', 10)

      badgeNodes.forEach(function (badge) {
        const label = normalize(badge.textContent)

        if (difficultyMap.has(label)) {
          difficultyLevel = difficultyLevel || difficultyMap.get(label)
          badge.remove()
          return
        }

        if (networkMap.has(label)) {
          networkLevel = networkLevel || networkMap.get(label)
          badge.remove()
          return
        }

        const resolvedOperator = getOperatorKey(label)
        if (resolvedOperator) {
          operatorKey = operatorKey || resolvedOperator
          badge.remove()
        }
      })

      if (!difficultyLevel && Number.isFinite(storedDifficultyLevel) && storedDifficultyLevel > 0) {
        difficultyLevel = storedDifficultyLevel
      }

      if (!networkLevel && Number.isFinite(storedNetworkLevel) && storedNetworkLevel > 0) {
        networkLevel = storedNetworkLevel
      }

      if (difficultyLevel) {
        cardBody.dataset.schulliaDifficultyLevel = String(difficultyLevel)
      }

      if (networkLevel) {
        cardBody.dataset.schulliaNetworkLevel = String(networkLevel)
      }

      if (operatorKey) {
        cardBody.dataset.schulliaOperatorKey = operatorKey
      }

      cardBody.classList.toggle('schullia-card-has-difficulty', !!difficultyLevel)

      removeEmptyBadgeParagraphs(cardBody)

      const titleFontSize = getComputedStyle(title).fontSize || '1em'
      const titleFontPx = Number.parseFloat(titleFontSize) || 16
      const desiredDifficultyHeight = titleFontPx * 0.75
      const desiredNetworkHeight = titleFontPx * 1.25

      const existingDifficultyImg = cardBody.querySelector('.schullia-card-difficulty-badge img')
      const existingNetworkImg = title.querySelector('img.schullia-network-icon')
      const hasMatchingDifficulty =
        !!existingDifficultyImg &&
        !!difficultyLevel &&
        existingDifficultyImg.getAttribute('src') === './pics/sgrad/' + difficultyLevel + '.png'
      const hasMatchingNetwork =
        !!existingNetworkImg &&
        !!networkLevel &&
        existingNetworkImg.getAttribute('src') === './pics/grad/' + networkLevel + '.png'

      if ((difficultyLevel ? hasMatchingDifficulty : !existingDifficultyImg) && (networkLevel ? hasMatchingNetwork : !existingNetworkImg)) {
        if (existingDifficultyImg) existingDifficultyImg.style.height = desiredDifficultyHeight + 'px'
        if (existingNetworkImg) existingNetworkImg.style.height = desiredNetworkHeight + 'px'
        cardBody.dataset.schulliaDecorated = '1'
        return
      }

      cardBody.querySelectorAll('.schullia-card-difficulty-badge').forEach(function (node) {
        node.remove()
      })

      cardBody.querySelectorAll('h6.card-title .schullia-network-icon').forEach(function (node) {
        node.remove()
      })

      if (difficultyLevel) {
        const difficultyBadge = document.createElement('span')
        difficultyBadge.className = 'schullia-card-difficulty-badge'
        difficultyBadge.style.fontSize = titleFontSize

        const difficultyImg = document.createElement('img')
        difficultyImg.src = './pics/sgrad/' + difficultyLevel + '.png'
        difficultyImg.alt = 'Schwierigkeitsgrad'
        difficultyImg.loading = 'lazy'
        difficultyImg.decoding = 'async'
        difficultyImg.style.height = desiredDifficultyHeight + 'px'
        difficultyImg.style.width = 'auto'
        difficultyBadge.appendChild(difficultyImg)

        cardBody.insertBefore(difficultyBadge, cardBody.firstChild)
      }

      if (networkLevel) {
        const networkImg = document.createElement('img')
        networkImg.className = 'schullia-network-icon'
        networkImg.src = './pics/grad/' + networkLevel + '.png'
        networkImg.alt = 'Vernetzungsgrad'
        networkImg.loading = 'lazy'
        networkImg.decoding = 'async'
        networkImg.style.height = desiredNetworkHeight + 'px'
        networkImg.style.width = 'auto'
        title.prepend(networkImg)
      }

      cardBody.dataset.schulliaDecorated = '1'
    }

    function decorateAllCards() {
      document.querySelectorAll('.card.shadow-sm .card-body').forEach(decorateCard)
    }

    let decorateTimer = null
    function queueDecorate() {
      if (decorateTimer) window.clearTimeout(decorateTimer)
      decorateTimer = window.setTimeout(function () {
        decorateAllCards()
      }, 60)
    }

    function start() {
      decorateAllCards()
      window.requestAnimationFrame(decorateAllCards)
      window.setTimeout(decorateAllCards, 250)
      window.setTimeout(decorateAllCards, 800)

      const observer = new MutationObserver(queueDecorate)
      observer.observe(document.body, { childList: true, subtree: true })
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start)
    } else {
      start()
    }

    window.addEventListener('load', decorateAllCards)
  })()
</script>
${CARD_DECORATION_SCRIPT_END}`

const SECTION_COLLAPSE_STYLE = `${SECTION_COLLAPSE_STYLE_START}
<style>
  .album .card > .card-header.schullia-collapsible-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
  }

  .album .card > .card-header.schullia-collapsible-header > h4 {
    margin-bottom: 0;
    flex: 1 1 auto;
  }

  .schullia-collapse-chevron {
    flex: 0 0 auto;
    width: 1.15em;
    height: 1.15em;
    transform: rotate(0deg);
    transition: transform 0.2s ease;
    color: inherit;
  }

  .album .card.schullia-section-collapsed > .card-header.schullia-collapsible-header .schullia-collapse-chevron {
    transform: rotate(-90deg);
  }

  .album .card.schullia-section-collapsed > .card-body {
    display: none !important;
  }

  .album .card > .card-header.schullia-collapsible-header:focus-visible {
    outline: 2px solid rgba(20, 115, 117, 0.65);
    outline-offset: 2px;
  }
</style>
${SECTION_COLLAPSE_STYLE_END}`

const SECTION_COLLAPSE_SCRIPT = String.raw`${SECTION_COLLAPSE_SCRIPT_START}
<script>
  (function () {
    const SVG_NS = 'http://www.w3.org/2000/svg'

    function buildChevron() {
      const svg = document.createElementNS(SVG_NS, 'svg')
      svg.setAttribute('viewBox', '0 0 24 24')
      svg.setAttribute('fill', 'none')
      svg.setAttribute('stroke', 'currentColor')
      svg.setAttribute('stroke-width', '2.5')
      svg.setAttribute('stroke-linecap', 'round')
      svg.setAttribute('stroke-linejoin', 'round')
      svg.setAttribute('aria-hidden', 'true')
      svg.classList.add('schullia-collapse-chevron')

      const path = document.createElementNS(SVG_NS, 'path')
      path.setAttribute('d', 'M6 9l6 6 6-6')
      svg.appendChild(path)
      return svg
    }

    function setupHeader(header) {
      if (!header || header.dataset.schulliaCollapsible === '1') return

      const card = header.closest('.card')
      if (!card || card.classList.contains('shadow-sm')) return
      if (!header.querySelector('h4')) return

      const body = card.querySelector(':scope > .card-body')
      if (!body) return

      header.dataset.schulliaCollapsible = '1'
      header.classList.add('schullia-collapsible-header')
      header.setAttribute('role', 'button')
      header.setAttribute('tabindex', '0')
      header.setAttribute('aria-expanded', 'true')

      if (!header.querySelector('.schullia-collapse-chevron')) {
        header.appendChild(buildChevron())
      }

      // Default state: collapse all main sections except "Aufgabensets".
      const h4 = header.querySelector('h4')
      const sectionId = h4 ? String(h4.id || '').trim() : ''
      if (sectionId !== 'aufgabensets') {
        card.classList.add('schullia-section-collapsed')
        header.setAttribute('aria-expanded', 'false')
      }

      function toggle() {
        const collapsed = card.classList.toggle('schullia-section-collapsed')
        header.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
      }

      header.addEventListener('click', function (event) {
        if (event.target.closest('a')) return
        toggle()
      })

      header.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
          event.preventDefault()
          toggle()
        }
      })
    }

    function setupAll() {
      document.querySelectorAll('.album .card > .card-header').forEach(setupHeader)
    }

    function expandFromHash() {
      const hash = String(window.location.hash || '').replace(/^#/, '')
      if (!hash) return

      const target = document.getElementById(hash)
      if (!target) return

      const card = target.closest('.card.schullia-section-collapsed')
      if (!card) return

      card.classList.remove('schullia-section-collapsed')
      const header = card.querySelector(':scope > .card-header.schullia-collapsible-header')
      if (header) header.setAttribute('aria-expanded', 'true')
    }

    function start() {
      setupAll()
      window.setTimeout(setupAll, 250)
      window.setTimeout(setupAll, 800)
      expandFromHash()
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start)
    } else {
      start()
    }

    window.addEventListener('load', setupAll)
    window.addEventListener('hashchange', expandFromHash)
  })()
</script>
${SECTION_COLLAPSE_SCRIPT_END}`

const SECTION_META_STYLE = `${SECTION_META_STYLE_START}
<style>
  .album .card > .card-header h4 .schullia-section-meta {
    display: block;
    margin-top: 0.15rem;
    font-size: 10pt;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: 0;
    opacity: 0.72;
  }

  .album .card > .card-header .schullia-collection-summary {
    display: block;
    margin-top: 0.5rem;
    text-align: left;
    font-family: inherit;
    font-size: inherit;
    font-weight: inherit;
    line-height: inherit;
    letter-spacing: inherit;
    color: inherit;
  }

  .album .card:not(.shadow-sm) > .card-body.schullia-has-subsections {
    display: flex !important;
    flex-wrap: wrap;
    column-gap: 0;
    row-gap: 0.55rem;
    align-items: stretch;
  }

  .album .card.schullia-section-collapsed > .card-body.schullia-has-subsections {
    display: none !important;
  }

  .album .card:not(.shadow-sm) > .card-body.schullia-has-subsections > .card-text {
    flex: 0 0 100%;
    max-width: 100%;
    margin-bottom: 0.3rem;
  }

  .schullia-subsection {
    flex: 0 0 100%;
    width: 100%;
    max-width: 100%;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(0, 0, 0, 0.18);
    overflow: hidden;
  }

  .schullia-subsection-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.42rem;
    padding: 0.42rem 0.65rem;
    cursor: pointer;
    user-select: none;
    color: rgba(255, 255, 255, 0.92);
    background: rgba(0, 0, 0, 0.25);
    font-size: 0.9rem;
    font-weight: 700;
  }

  .schullia-subsection-title-wrap {
    flex: 1 1 auto;
    min-width: 0;
  }

  .schullia-subsection-title {
    display: block;
  }

  .schullia-subsection-header .schullia-section-meta {
    display: block;
    margin-top: 0.08rem;
    font-size: 8pt;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: 0;
    opacity: 0.76;
  }

  .schullia-subsection-chevron {
    flex: 0 0 auto;
    width: 0.9em;
    height: 0.9em;
    margin-top: 0.2em;
    transition: transform 0.18s ease;
  }

  .schullia-subsection-collapsed .schullia-subsection-chevron {
    transform: rotate(-90deg);
  }

  .schullia-subsection-header:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.65);
    outline-offset: -2px;
  }

  .schullia-subsection-body {
    display: flex;
    flex-wrap: wrap;
    padding: 0.2rem;
  }

  .schullia-subsection-collapsed .schullia-subsection-body {
    display: none;
  }
</style>
${SECTION_META_STYLE_END}`

const SECTION_META_SCRIPT = String.raw`${SECTION_META_SCRIPT_START}
<script>
  (function () {
    var SCHULLIA_TASK_DATES = /* SCHULLIA_TASK_DATES_START */{}/* SCHULLIA_TASK_DATES_END */

    // Sections that should be excluded from the overall collection totals.
    var SUMMARY_EXCLUDED_IDS = { aufgabensets: true, erklaerungen: true }
    const AUTO_EXPAND_THRESHOLD = 30
    var filterSessionActive = false
    var expandedForFilterThreshold = false

    function rawPathFromHref(href) {
      if (!href) return ''
      var m = String(href).match(/raw\.githubusercontent\.com\/[^\/]+\/[^\/]+\/(?:refs\/heads\/)?[^\/]+\/([^?#]+?\.md)/i)
      if (!m) return ''
      try { return decodeURIComponent(m[1]) } catch (e) { return m[1] }
    }

    function formatDE(iso) {
      var parts = String(iso || '').slice(0, 10).split('-')
      if (parts.length !== 3) return ''
      return parts[2] + '.' + parts[1] + '.' + parts[0]
    }

    function sectionLabel(sectionId, count) {
      if (sectionId === 'aufgabensets') return count === 1 ? 'Set' : 'Sets'
      if (sectionId === 'erklaerungen') return count === 1 ? 'Erklärung' : 'Erklärungen'
      return count === 1 ? 'Aufgabe' : 'Aufgaben'
    }

    function maxDateForCards(taskCards, dateSink) {
      var maxISO = ''
      Array.prototype.forEach.call(taskCards, function (tc) {
        var link = tc.querySelector('a[href]')
        if (!link) return
        var p = rawPathFromHref(link.getAttribute('href'))
        if (!p) return
        if (dateSink) dateSink.paths[p] = true
        var d = SCHULLIA_TASK_DATES[p]
        if (d && d > maxISO) maxISO = d
      })
      return maxISO
    }

    function filtersAreActive() {
      return !!(
        (window.selectedCategories && window.selectedCategories.length) ||
        (window.blockedCategories && window.blockedCategories.length) ||
        window.selectedDifficulty ||
        window.selectedNetworking ||
        window.selectedOperator
      )
    }

    function mainAccordions() {
      return document.querySelectorAll('.album .card:not(.shadow-sm)')
    }

    function subsectionAccordions() {
      return document.querySelectorAll('.schullia-subsection')
    }

    function rememberAccordionState(accordion, collapsedClass) {
      accordion.dataset.schulliaFilterDisplay = accordion.style.display || ''
      accordion.dataset.schulliaFilterCollapsed = accordion.classList.contains(collapsedClass) ? '1' : '0'
    }

    function rememberMetaText(meta) {
      if (meta) meta.dataset.schulliaFilterOriginalText = meta.textContent || ''
    }

    function rememberFilterState() {
      Array.prototype.forEach.call(mainAccordions(), function (accordion) {
        rememberAccordionState(accordion, 'schullia-section-collapsed')
        rememberMetaText(accordion.querySelector(':scope > .card-header h4 .schullia-section-meta'))
      })
      Array.prototype.forEach.call(subsectionAccordions(), function (accordion) {
        rememberAccordionState(accordion, 'schullia-subsection-collapsed')
        rememberMetaText(accordion.querySelector(':scope > .schullia-subsection-header .schullia-section-meta'))
      })
    }

    function setAccordionCollapsed(accordion, collapsedClass, collapsed, headerSelector) {
      accordion.classList.toggle(collapsedClass, collapsed)
      var header = accordion.querySelector(headerSelector)
      if (header) header.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    }

    function restoreAccordionState(accordion, collapsedClass, headerSelector) {
      var savedDisplay = accordion.dataset.schulliaFilterDisplay
      if (savedDisplay !== undefined) accordion.style.display = savedDisplay

      var savedCollapsed = accordion.dataset.schulliaFilterCollapsed
      if (savedCollapsed !== undefined) {
        setAccordionCollapsed(accordion, collapsedClass, savedCollapsed === '1', headerSelector)
      }

      delete accordion.dataset.schulliaFilterDisplay
      delete accordion.dataset.schulliaFilterCollapsed
    }

    function restoreMetaText(meta) {
      if (!meta || meta.dataset.schulliaFilterOriginalText === undefined) return
      meta.textContent = meta.dataset.schulliaFilterOriginalText
      delete meta.dataset.schulliaFilterOriginalText
    }

    function restoreFilterState() {
      Array.prototype.forEach.call(mainAccordions(), function (accordion) {
        restoreAccordionState(
          accordion,
          'schullia-section-collapsed',
          ':scope > .card-header.schullia-collapsible-header'
        )
        restoreMetaText(accordion.querySelector(':scope > .card-header h4 .schullia-section-meta'))
      })
      Array.prototype.forEach.call(subsectionAccordions(), function (accordion) {
        restoreAccordionState(
          accordion,
          'schullia-subsection-collapsed',
          ':scope > .schullia-subsection-header'
        )
        restoreMetaText(accordion.querySelector(':scope > .schullia-subsection-header .schullia-section-meta'))
      })
      filterSessionActive = false
      expandedForFilterThreshold = false
    }

    function cardIsFilterVisible(taskCard) {
      var wrapper = taskCard.parentElement
      return !wrapper || wrapper.style.display !== 'none'
    }

    function visibleCardsWithin(container) {
      return Array.prototype.filter.call(
        container.querySelectorAll('.card.shadow-sm[data-category]'),
        cardIsFilterVisible
      )
    }

    function updateMetaCount(meta, count, label) {
      if (!meta) return
      var original = meta.dataset.schulliaFilterOriginalText
      if (original === undefined) {
        original = meta.textContent || ''
        meta.dataset.schulliaFilterOriginalText = original
      }

      var match = original.match(/^\(\d+\s+(?:Aufgabe(?:n)?|Set(?:s)?|Erkl\u00e4rung(?:en)?)(.*)\)$/)
      var suffix = match ? match[1] : ''
      meta.textContent = '(' + count + ' ' + label + suffix + ')'
    }

    function showAccordionForCount(accordion, count) {
      var savedDisplay = accordion.dataset.schulliaFilterDisplay
      accordion.style.display = count > 0 ? (savedDisplay || '') : 'none'
    }

    function restoreCollapsedStatesAfterAutoExpand() {
      Array.prototype.forEach.call(mainAccordions(), function (accordion) {
        var saved = accordion.dataset.schulliaFilterCollapsed
        if (saved !== undefined) {
          setAccordionCollapsed(
            accordion,
            'schullia-section-collapsed',
            saved === '1',
            ':scope > .card-header.schullia-collapsible-header'
          )
        }
      })
      Array.prototype.forEach.call(subsectionAccordions(), function (accordion) {
        var saved = accordion.dataset.schulliaFilterCollapsed
        if (saved !== undefined) {
          setAccordionCollapsed(
            accordion,
            'schullia-subsection-collapsed',
            saved === '1',
            ':scope > .schullia-subsection-header'
          )
        }
      })
    }

    function updateFilteredAccordions() {
      if (!filtersAreActive()) {
        if (filterSessionActive) restoreFilterState()
        if (document.body) {
          document.body.dataset.schulliaVisibleTaskCount = String(
            document.querySelectorAll('.album .card.shadow-sm[data-category]').length
          )
        }
        return
      }

      if (!filterSessionActive) {
        rememberFilterState()
        filterSessionActive = true
      }

      var allTaskCards = document.querySelectorAll('.album .card.shadow-sm[data-category]')
      var visibleTotal = Array.prototype.filter.call(allTaskCards, cardIsFilterVisible).length
      var shouldExpandAll = visibleTotal <= AUTO_EXPAND_THRESHOLD

      Array.prototype.forEach.call(mainAccordions(), function (accordion) {
        var header = accordion.querySelector(':scope > .card-header')
        var h4 = header && header.querySelector('h4')
        var body = accordion.querySelector(':scope > .card-body')
        if (!h4 || !body) return

        var count = visibleCardsWithin(body).length
        var sectionId = (h4.getAttribute('id') || '').toLowerCase()
        showAccordionForCount(accordion, count)
        updateMetaCount(h4.querySelector('.schullia-section-meta'), count, sectionLabel(sectionId, count))

        if (count && shouldExpandAll) {
          setAccordionCollapsed(
            accordion,
            'schullia-section-collapsed',
            false,
            ':scope > .card-header.schullia-collapsible-header'
          )
        }
      })

      Array.prototype.forEach.call(subsectionAccordions(), function (accordion) {
        var count = visibleCardsWithin(accordion).length
        showAccordionForCount(accordion, count)
        updateMetaCount(
          accordion.querySelector(':scope > .schullia-subsection-header .schullia-section-meta'),
          count,
          sectionLabel('', count)
        )

        if (count && shouldExpandAll) {
          setAccordionCollapsed(
            accordion,
            'schullia-subsection-collapsed',
            false,
            ':scope > .schullia-subsection-header'
          )
        }
      })

      if (!shouldExpandAll && expandedForFilterThreshold) {
        restoreCollapsedStatesAfterAutoExpand()
      }

      expandedForFilterThreshold = shouldExpandAll
      if (document.body) document.body.dataset.schulliaVisibleTaskCount = String(visibleTotal)
    }

    function buildSectionMeta() {
      var headers = document.querySelectorAll('.album .card > .card-header')
      Array.prototype.forEach.call(headers, function (header) {
        var h4 = header.querySelector('h4')
        if (!h4) return
        var card = header.closest('.card')
        if (!card || card.classList.contains('shadow-sm')) return
        var body = card.querySelector(':scope > .card-body')
        if (!body) return

        var taskCards = body.querySelectorAll('.card.shadow-sm')
        var count = taskCards.length
        if (!count) return

        var sectionId = (h4.getAttribute('id') || '').toLowerCase()
        var maxISO = maxDateForCards(taskCards, null)

        var text = '(' + count + ' ' + sectionLabel(sectionId, count)
        if (maxISO) text += ' - letztes Update am ' + formatDE(maxISO)
        text += ')'

        var existing = h4.querySelector('.schullia-section-meta')
        if (existing && existing.textContent === text) return
        if (existing) existing.remove()

        var meta = document.createElement('span')
        meta.className = 'schullia-section-meta'
        meta.textContent = text
        h4.appendChild(meta)
      })
    }

    function findIntroHeader() {
      var headers = document.querySelectorAll('.album .card > .card-header')
      for (var i = 0; i < headers.length; i++) {
        if (headers[i].querySelector('h4')) continue
        var t = (headers[i].textContent || '').replace(/\s+/g, ' ').trim()
        if (t.indexOf('In dieser Aufgabensammlung sind mehrere Schwierigkeitsgrade') === 0) {
          return headers[i]
        }
      }
      return null
    }

    function buildCollectionSummary() {
      var introHeader = findIntroHeader()
      if (!introHeader) return

      var headers = document.querySelectorAll('.album .card > .card-header')
      var distinctPaths = {}
      var unresolvedCount = 0
      var maxISO = ''

      Array.prototype.forEach.call(headers, function (header) {
        var h4 = header.querySelector('h4')
        if (!h4) return
        var card = header.closest('.card')
        if (!card || card.classList.contains('shadow-sm')) return
        var body = card.querySelector(':scope > .card-body')
        if (!body) return

        var sectionId = (h4.getAttribute('id') || '').toLowerCase()
        if (SUMMARY_EXCLUDED_IDS[sectionId]) return

        var taskCards = body.querySelectorAll('.card.shadow-sm')
        Array.prototype.forEach.call(taskCards, function (tc) {
          var link = tc.querySelector('a[href]')
          var p = link ? rawPathFromHref(link.getAttribute('href')) : ''
          if (p) {
            distinctPaths[p] = true
            var d = SCHULLIA_TASK_DATES[p]
            if (d && d > maxISO) maxISO = d
          } else {
            unresolvedCount++
          }
        })
      })

      var total = Object.keys(distinctPaths).length + unresolvedCount
      if (!total) return

      var text = 'Die Aufgabensammlung umfasst ' + total + ' Aufgaben'
      if (maxISO) text += ' und wurde am ' + formatDE(maxISO) + ' das letzte mal aktualisiert.'
      else text += '.'

      var existing = introHeader.querySelector('.schullia-collection-summary')
      if (existing && existing.textContent === text) return
      if (existing) existing.remove()

      var summary = document.createElement('span')
      summary.className = 'schullia-collection-summary'
      summary.textContent = text
      introHeader.appendChild(summary)
    }

    function normalizeSubsectionLabel(raw) {
      var label = String(raw || '')
        .replace(/^\d+_/, '')
        .replace(/_/g, ' ')
        .replace(/Ae/g, 'Ä')
        .replace(/Oe/g, 'Ö')
        .replace(/Ue/g, 'Ü')
        .replace(/ae/g, 'ä')
        .replace(/oe/g, 'ö')
        .replace(/ue/g, 'ü')
        .trim()

      if (label === 'Kongrünz') return 'Kongruenz'
      if (label === 'FakulBinomial') return 'Fakultät und Binomialkoeffizient'
      return label
    }

    function extractSubsectionKey(taskCard) {
      var link = taskCard.querySelector('a[href]')
      if (!link) return '__root__'
      var p = rawPathFromHref(link.getAttribute('href'))
      if (!p) return '__root__'
      var parts = p.split('/')
      if (parts.length < 3) return '__root__'
      return parts[parts.length - 2] || '__root__'
    }

    function buildSubSections() {
      var mainCards = document.querySelectorAll('.album .card:not(.shadow-sm)')
      Array.prototype.forEach.call(mainCards, function (mainCard) {
        var body = mainCard.querySelector(':scope > .card-body')
        if (!body || body.dataset.schulliaSubsections === '1') return
        var row = body.querySelector(':scope > .row')
        if (!row) return

        var cols = Array.prototype.filter.call(
          row.querySelectorAll(':scope > [class*="col-"]'),
          function (col) { return !!col.querySelector('.card.shadow-sm') }
        )
        if (cols.length < 2) return

        var grouped = {}
        var order = []
        cols.forEach(function (col) {
          var card = col.querySelector('.card.shadow-sm')
          if (!card) return
          var key = extractSubsectionKey(card)
          if (!grouped[key]) {
            grouped[key] = []
            order.push(key)
          }
          grouped[key].push(col)
        })

        var namedGroups = order.filter(function (k) { return k !== '__root__' })
        if (namedGroups.length < 2) return

        body.dataset.schulliaSubsections = '1'
        body.classList.add('schullia-has-subsections')
        row.remove()

        var svgNS = 'http://www.w3.org/2000/svg'
        order.forEach(function (key) {
          var tile = document.createElement('div')
          tile.className = 'schullia-subsection schullia-subsection-collapsed'

          var header = document.createElement('div')
          header.className = 'schullia-subsection-header'
          header.setAttribute('role', 'button')
          header.setAttribute('tabindex', '0')
          header.setAttribute('aria-expanded', 'false')

          var titleWrap = document.createElement('span')
          titleWrap.className = 'schullia-subsection-title-wrap'

          var title = document.createElement('span')
          title.className = 'schullia-subsection-title'
          title.textContent = key === '__root__' ? 'Sonstige' : normalizeSubsectionLabel(key)

          var count = grouped[key].length
          var maxISO = ''
          grouped[key].forEach(function (col) {
            var c = col.querySelector('.card.shadow-sm')
            if (!c) return
            var l = c.querySelector('a[href]')
            if (!l) return
            var p = rawPathFromHref(l.getAttribute('href'))
            if (!p) return
            var d = SCHULLIA_TASK_DATES[p]
            if (d && d > maxISO) maxISO = d
          })

          var meta = document.createElement('span')
          meta.className = 'schullia-section-meta'
          var label = count === 1 ? 'Aufgabe' : 'Aufgaben'
          var text = '(' + count + ' ' + label
          if (maxISO) text += ' - letztes Update am ' + formatDE(maxISO)
          text += ')'
          meta.textContent = text

          titleWrap.appendChild(title)
          titleWrap.appendChild(meta)

          var chevron = document.createElementNS(svgNS, 'svg')
          chevron.setAttribute('viewBox', '0 0 24 24')
          chevron.setAttribute('fill', 'none')
          chevron.setAttribute('stroke', 'currentColor')
          chevron.setAttribute('stroke-width', '2.5')
          chevron.setAttribute('stroke-linecap', 'round')
          chevron.setAttribute('stroke-linejoin', 'round')
          chevron.setAttribute('aria-hidden', 'true')
          chevron.classList.add('schullia-subsection-chevron')

          var path = document.createElementNS(svgNS, 'path')
          path.setAttribute('d', 'M6 9l6 6 6-6')
          chevron.appendChild(path)

          header.appendChild(titleWrap)
          header.appendChild(chevron)

          var subBody = document.createElement('div')
          subBody.className = 'schullia-subsection-body'
          grouped[key].forEach(function (col) { subBody.appendChild(col) })

          header.addEventListener('click', function (event) {
            if (event.target.closest('a')) return
            var collapsed = tile.classList.toggle('schullia-subsection-collapsed')
            header.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
          })

          header.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
              event.preventDefault()
              var collapsed = tile.classList.toggle('schullia-subsection-collapsed')
              header.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
            }
          })

          tile.appendChild(header)
          tile.appendChild(subBody)
          body.appendChild(tile)
        })
      })
    }

    function refresh() {
      buildSectionMeta()
      buildCollectionSummary()
      buildSubSections()
      if (filtersAreActive()) updateFilteredAccordions()
    }

    function start() {
      refresh()
      window.setTimeout(refresh, 300)
      window.setTimeout(refresh, 900)
      window.setTimeout(refresh, 2200)
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start)
    } else {
      start()
    }

    window.addEventListener('load', refresh)
    document.addEventListener('schullia:cards-filtered', updateFilteredAccordions)
  })()
</script>
${SECTION_META_SCRIPT_END}`

function replaceOnce(html, regex, replacer) {
  return regex.test(html) ? html.replace(regex, replacer) : html
}

function normalizeBuildTag(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\u00df/g, 'ss')
    .trim()
    .toLowerCase()
}

function canonicalBuildTheme(value) {
  const trimmed = String(value || '').trim()
  return THEME_TAG_ALIASES[normalizeBuildTag(trimmed)] || trimmed
}

function canonicalizeCardCategoryAttributes(html) {
  return html.replace(/data-category=(['\x22])(.*?)\1/gi, function (_match, quote, rawValue) {
    const categories = String(rawValue || '')
      .split('|')
      .map(canonicalBuildTheme)
      .filter(Boolean)
    return 'data-category=' + quote + Array.from(new Set(categories)).join('|') + quote
  })
}

function escapeHtmlAttribute(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeHtmlText(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function rebuildCategorySelectFromCards(html) {
  const collected = new Map()
  const categoryPattern = /data-category=(['\x22])(.*?)\1/gi
  let match

  while ((match = categoryPattern.exec(html)) !== null) {
    String(match[2] || '').split('|').forEach(function (rawCategory) {
      const value = canonicalBuildTheme(rawCategory)
      const key = normalizeBuildTag(value)
      if (key && !collected.has(key)) collected.set(key, value)
    })
  }

  const options = Array.from(collected.entries())
    .sort(function (a, b) { return a[0].localeCompare(b[0], 'de') })
    .map(function (entry) {
      return '                    <option value=\'' + escapeHtmlAttribute(entry[1]) + '\'>' + escapeHtmlText(entry[1]) + '</option>'
    })

  const optionHtml = ['                    <option value=\'\' selected>Alle Themen</option>']
    .concat(options)
    .join('\n')

  return html.replace(
    /(<select\b[^>]*\bid=(?:'categorySelect'|\x22categorySelect\x22)[^>]*>)[\s\S]*?(<\/select>)/i,
    '$1\n' + optionHtml + '\n                $2'
  )
}

function enhanceOperatorDropdownScript(script) {
  const categorySyncFunction = `            function normalizeThemeTagKey(value) {
                return normalizeTag(canonicalThemeTag(value))
            }

            function canonicalThemeTag(value) {
                const trimmed = String(value || '').trim()
                const aliases = ${JSON.stringify(THEME_TAG_ALIASES)}
                return aliases[normalizeTag(trimmed)] || trimmed
            }

            function syncCategoryDropdownFromCards() {
                const categorySelect = document.getElementById('categorySelect')
                if (!categorySelect) return

                const collected = new Map()
                document.querySelectorAll('.card.shadow-sm[data-category]').forEach(function (card) {
                    const canonicalCategories = String(card.dataset.category || '')
                        .split('|')
                        .map(canonicalThemeTag)
                        .filter(Boolean)

                    card.dataset.category = Array.from(new Set(canonicalCategories)).join('|')
                    card.querySelectorAll('.badge').forEach(function (badge) {
                        if (normalizeTag(badge.textContent) === 'brueche') badge.textContent = 'Bruchrechnung'
                    })
                    canonicalCategories.forEach(function (value) {
                        const key = normalizeThemeTagKey(value)
                        if (key && !collected.has(key)) collected.set(key, value)
                    })
                })

                categorySelect.innerHTML = ''
                const placeholder = document.createElement('option')
                placeholder.value = ''
                placeholder.textContent = 'Alle Themen'
                placeholder.selected = true
                categorySelect.appendChild(placeholder)

                Array.from(collected.entries())
                    .sort(function (a, b) {
                        return a[0].localeCompare(b[0], 'de')
                    })
                    .forEach(function (entry) {
                        const option = document.createElement('option')
                        option.value = entry[1]
                        option.textContent = entry[1]
                        categorySelect.appendChild(option)
                    })
            }

`

  const existingSyncPattern = /(?:[ \t]*function (?:normalizeThemeTagKey|canonicalThemeTag)\(value\) \{[\s\S]*?\n[ \t]*\}\r?\n\r?\n)*[ \t]*function (?:enrich|sync)CategoryDropdownFromCards\(\) \{[\s\S]*?\n[ \t]*\}\r?\n\r?\n(?=[ \t]*function setupOperatorDropdown\(\))/
  if (existingSyncPattern.test(script)) {
    script = script.replace(existingSyncPattern, categorySyncFunction)
  } else {
    script = script.replace(
      '            function setupOperatorDropdown() {',
      categorySyncFunction + '            function setupOperatorDropdown() {'
    )
  }

  script = script.replace(/enrichCategoryDropdownFromCards\(\)/g, 'syncCategoryDropdownFromCards()')

  if (!/syncCategoryDropdownFromCards\(\)\s*setupOperatorDropdown\(\)/.test(script)) {
    script = script.replace(
      /^([ \t]*)setupOperatorDropdown\(\)\r?\n[ \t]*prettifyCategoryDropdown\(\)/m,
      '$1syncCategoryDropdownFromCards()\n$1setupOperatorDropdown()\n$1prettifyCategoryDropdown()'
    )
  }

  if (!script.includes('if (!key || !isOperatorTag(category) || collected.has(key)) return')) {
    script = script.replace(
      "                operatorSelect.innerHTML = '<option value=\"\" selected>Alle Operatoren</option>'",
      `                document.querySelectorAll('.card.shadow-sm[data-category]').forEach(function (card) {
                    String(card.dataset.category || '').split('|').forEach(function (category) {
                        const key = normalizeOperatorTagKey(category)
                        if (!key || !isOperatorTag(category) || collected.has(key)) return

                        collected.set(key, {
                            value: key,
                            label: formatTagLabel(category)
                        })
                    })
                })

                operatorSelect.innerHTML = '<option value="" selected>Alle Operatoren</option>'`
    )
  }

  if (!script.includes('const normalizedCardOperators = cardCategories.map')) {
    script = script.replace(
      /(const normalizedCardCategories = cardCategories\.map\(function \(entry\) \{\s*return normalizeTag\(entry\)\s*\}\))/,
      `$1
                    const normalizedCardOperators = cardCategories.map(function (entry) {
                        return normalizeOperatorTagKey(entry)
                    })`
    )
  }

  script = script
    .replace('option.textContent = entry.label', 'option.textContent = label')
    .replace(
      "setCustomToggleLabel('operatorSelectedLabel', category, 'Alle Operatoren')",
      `const operatorLabel = OPERATOR_LABELS.find(function (label) {
                    return normalizeOperatorTagKey(label) === normalizeOperatorTagKey(category)
                }) || category
                setCustomToggleLabel('operatorSelectedLabel', operatorLabel, 'Alle Operatoren')`
    )
    .replace(
      'normalizedCardCategories.indexOf(normalizeTag(window.selectedOperator)) !== -1',
      'normalizedCardOperators.indexOf(normalizeOperatorTagKey(window.selectedOperator)) !== -1'
    )

  if (!script.includes("new CustomEvent('schullia:cards-filtered')")) {
    script = script.replace(
      /([ \t]*\}\)\r?\n)([ \t]*\}\r?\n[ \t]*<\/script>\s*)$/,
      "$1        document.dispatchEvent(new CustomEvent('schullia:cards-filtered'))\n$2"
    )
  }

  if (script.includes('normalizedCardOperators.indexOf') &&
      !script.includes('const normalizedCardOperators = cardCategories.map')) {
    throw new Error('Operatorfilter konnte nicht vollständig erweitert werden.')
  }

  if (!script.includes('function syncCategoryDropdownFromCards()') ||
      !/syncCategoryDropdownFromCards\(\)\s*setupOperatorDropdown\(\)/.test(script)) {
    throw new Error('Themenliste konnte nicht aus den Karten-Tags ergänzt werden.')
  }

  if (!script.includes("new CustomEvent('schullia:cards-filtered')")) {
    throw new Error('Filterereignis fuer die Akkordeon-Aktualisierung konnte nicht ergaenzt werden.')
  }

  return script
}

function repairKnownEncoding(text) {
  return text
    .replace(/Ãœben/g, 'Üben')
    .replace(/äâ†’a, öâ†’o, üâ†’u, ßâ†’ss/g, 'ä→a, ö→o, ü→u, ß→ss')
    .replace(/Ã„quivalenzumformung/g, 'Äquivalenzumformung')
    .replace(/Ãœberschlagen/g, 'Überschlagen')
    .replace(/ Ã—/g, ' ×')
}

function extractTargetParts(targetHtml) {
  const styleMatch = targetHtml.match(/<style>[\s\S]*?--color-background[\s\S]*?<\/style>/i)
  const heroMatch = targetHtml.match(
    /<div class="col-lg-6 col-md-8 mx-auto">[\s\S]*?<\/div>\s*(?=<\/div>\s*<\/section>)/i
  )
  const scriptEnd = targetHtml.indexOf(SCRIPT_END)
  const scriptStart = targetHtml.lastIndexOf(SCRIPT_START, scriptEnd)
  const markedScript = scriptStart >= 0 && scriptEnd > scriptStart
    ? targetHtml.slice(scriptStart + SCRIPT_START.length, scriptEnd)
    : ''
  const openScript = markedScript.indexOf('<script>')
  const closeScript = markedScript.lastIndexOf('</script>')
  const script = openScript >= 0 && closeScript > openScript
    ? markedScript.slice(openScript, closeScript + '</script>'.length)
    : ''

  if (!styleMatch || !heroMatch || !script || !script.includes('buildCustomMenuFromSelect')) {
    throw new Error('Konnte Design-Blöcke in ziel.html nicht eindeutig finden.')
  }

  return {
    style: `${STYLE_START}\n${styleMatch[0]}\n${STYLE_END}`,
    hero: heroMatch[0],
    script: `${SCRIPT_START}\n${enhanceOperatorDropdownScript(script)}\n${SCRIPT_END}`,
  }
}

function applyFallbackPatch(html) {
  html = html.replace(
    /<option value="" selected>All categories<\/option>/i,
    '<option value="" selected>Alle Themen</option>'
  )

  html = replaceOnce(
    html,
    /<h1 class="fw-light">[\s\S]*?<\/h1>/i,
    '<h1 class="fw-light"><img src="./pics/grad/SchulLia.png" alt="LiaScript Icon" style="height: 1em; width: 1em; margin-right: 0.28em; vertical-align: -0.12em;">SchulLia</h1>'
  )

  return html
}

function patchIndexHtml(html, targetParts) {
  if (!/<meta\s+charset=/i.test(html)) {
    html = html.replace(/<head>/i, '<head>\n        <meta charset="utf-8">')
  }
  if (!/<meta\b[^>]*\bname\s*=\s*["']viewport["']/i.test(html)) {
    html = html.replace(/<head>/i, '<head>\n        <meta name="viewport" content="width=device-width, initial-scale=1">')
  }

  html = html.replace(
    /<option value="" selected>All categories<\/option>/i,
    '<option value="" selected>Alle Themen</option>'
  )

  html = replaceOnce(
    html,
    /<div class="col-lg-6 col-md-8 mx-auto">[\s\S]*?<\/div>\s*(?=<\/div>\s*<\/section>)/i,
    targetParts.hero
  )

  html = replaceOnce(
    html,
    /(<section class="py-5 text-center container">[\s\S]*?<div class="row py-lg-5">\s*)<div class="col-12">/i,
    '$1<div class="col-lg-6 col-md-8 mx-auto">'
  )

  html = replaceOnce(
    html,
    /<p>In dieser Aufgabensammlung[\s\S]*?Sekundarstufe I und II\.<\/p>/,
    `<div class="card">
                  <div class="card-header">In dieser Aufgabensammlung sind mehrere Schwierigkeitsgrade, Vernetzungsgrade und Anforderungsbereiche abgedeckt. Sie wird kontinuierlich weiterentwickelt und bietet eine Vielzahl an Aufgaben für die Sekundarstufe I und II.</div>
                </div>`
  )

  // Ensure category section headers are bold (e.g. #### Aufgabensets).
  html = html.replace(
    /<div class="card-header">\s*<h4 id='([^']+)'>(?:<strong>)*(.*?)(?:<\/strong>)*<\/h4>\s*<\/div>/g,
    `<div class="card-header">
                                     <h4 id='$1'><strong>$2</strong></h4>

                                </div>`
  )

  // Keep the introductory card text bold as requested.
  html = html.replace(
    /<p class="card-text">\s*In dieser Kachel befinden sich zusammengestellte Aufgaben zum Ueben fuer Abschlusspruefungen\.\s*<\/p>/g,
    '<p class="card-text"><strong>In dieser Kachel befinden sich zusammengestellte Aufgaben zum Üben für Abschlussprüfungen.</strong></p>'
  )
  html = html.replace(
    /<p class="card-text">\s*In dieser Kachel befinden sich zusammengestellte Aufgaben zum Üben für Abschlussprüfungen\.\s*<\/p>/g,
    '<p class="card-text"><strong>In dieser Kachel befinden sich zusammengestellte Aufgaben zum Üben für Abschlussprüfungen.</strong></p>'
  )

  // Ensure native select class and category label are always correct.
  html = html.replace(
    /<select id="categorySelect" class="form-select"/i,
    '<select id="categorySelect" class="form-select native-select-source"'
  )
  html = html.replace(
    /<select id="operatorSelect" class="form-select mt-2"/i,
    '<select id="operatorSelect" class="form-select native-select-source"'
  )

  // The generated cards are authoritative. This removes stale template options
  // and maps synonymous topic spellings to the same filter value.
  html = canonicalizeCardCategoryAttributes(html)
  html = rebuildCategorySelectFromCards(html)

  // Remove previous injected blocks to keep patch idempotent.
  html = html.replace(
    new RegExp(`${SCRIPT_START}[\\s\\S]*?${SCRIPT_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${STYLE_START}[\\s\\S]*?${STYLE_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${NAVBAR_FIX_SCRIPT_START}[\\s\\S]*?${NAVBAR_FIX_SCRIPT_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${NAVBAR_FIX_STYLE_START}[\\s\\S]*?${NAVBAR_FIX_STYLE_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${CARD_DECORATION_STYLE_START}[\\s\\S]*?${CARD_DECORATION_STYLE_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${CARD_DECORATION_SCRIPT_START}[\\s\\S]*?${CARD_DECORATION_SCRIPT_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${SECTION_COLLAPSE_STYLE_START}[\\s\\S]*?${SECTION_COLLAPSE_STYLE_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${SECTION_COLLAPSE_SCRIPT_START}[\\s\\S]*?${SECTION_COLLAPSE_SCRIPT_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${SECTION_META_STYLE_START}[\\s\\S]*?${SECTION_META_STYLE_END}`, 'g'),
    ''
  )
  html = html.replace(
    new RegExp(`${SECTION_META_SCRIPT_START}[\\s\\S]*?${SECTION_META_SCRIPT_END}`, 'g'),
    ''
  )

  // Remove legacy literal template blocks that were previously injected as text.
  html = html.replace(
    /`?\$\{CARD_DECORATION_STYLE_START\}[\s\S]*?\$\{CARD_DECORATION_STYLE_END\}`?/g,
    ''
  )
  html = html.replace(
    /`?\$\{CARD_DECORATION_SCRIPT_START\}[\s\S]*?\$\{CARD_DECORATION_SCRIPT_END\}`?/g,
    ''
  )

  if (html.includes('</head>')) {
    html = html.replace(
      '</head>',
      `\n${targetParts.script}\n${targetParts.style}\n${NAVBAR_FIX_STYLE}\n${NAVBAR_FIX_SCRIPT_FINAL}\n${CARD_DECORATION_STYLE}\n${CARD_DECORATION_SCRIPT}\n${SECTION_COLLAPSE_STYLE}\n${SECTION_COLLAPSE_SCRIPT}\n${SECTION_META_STYLE}\n${SECTION_META_SCRIPT_FINAL}\n</head>`
    )
  }

  // Rename category placeholder text globally, including script literals.
  html = html.replace(/Alle Kategorien/g, 'Alle Themen')
  html = html.replace(/alle kategorien/g, 'alle themen')

  return repairKnownEncoding(html)
    .replace(/[ \t]+(?=\r?$)/gm, '')
    .replace(/(?:\r?\n[ \t]*){3,}/g, '\n\n')
}

// Resolve a class label like "5", "7 HS", "10 RS", "12/13 GK", "11/12 LK"
// into a normalized curriculum class key ("5", "7HS", "10RS", "12GK", "11GK").
// Parse Lehrplan.md at build time so the embedded curriculum stays in sync.
// Produces a structure keyed by school type:
//   { themes: { oberschule|bgy|gymnasium: { classKey: { lbKey: [themes] } } },
//     lbCount: { oberschule|bgy|gymnasium: { classKey: maxLbNumber } } }
function buildSachsenCurriculum() {
  try {
    const lehrplanPath = path.join(__dirname, 'Lehrplan.md')
    return parseSachsenCurriculum(lehrplanPath)
  } catch (error) {
    return null
  }
}

const SACHSEN_CURRICULUM_DATA = buildSachsenCurriculum()
const NAVBAR_FIX_SCRIPT_FINAL = SACHSEN_CURRICULUM_DATA
  ? NAVBAR_FIX_SCRIPT.replace(
      /\/\* SCHULLIA_SACHSEN_LB_START \*\/[\s\S]*?\/\* SCHULLIA_SACHSEN_LB_END \*\//,
      '/* SCHULLIA_SACHSEN_LB_START */' + JSON.stringify(SACHSEN_CURRICULUM_DATA) + '/* SCHULLIA_SACHSEN_LB_END */'
    )
  : NAVBAR_FIX_SCRIPT

// Build a map of repo-relative .md paths -> ISO date the file was last changed
// (added or modified) in git. Used to show "letztes Update am ..." per section
// and the overall collection summary. Requires full git history (the CI checkout
// sets fetch-depth: 0). Falls back to an empty map.
function buildTaskUpdatedDates() {
  try {
    const out = execFileSync(
      'git',
      ['log', '--name-only', '--format=C%aI'],
      { cwd: __dirname, encoding: 'utf8', maxBuffer: 1024 * 1024 * 256 }
    )
    const map = {}
    let currentDate = null
    out.split(/\r?\n/).forEach(function (line) {
      if (line.charAt(0) === 'C' && /^C\d{4}-\d{2}-\d{2}T/.test(line)) {
        currentDate = line.slice(1).trim()
        return
      }
      const p = line.trim()
      if (!p || !/\.md$/i.test(p)) return
      // git log is newest-first, so the first time we see a path is its most
      // recent commit that touched it (= last update, add or modify).
      if (currentDate && !Object.prototype.hasOwnProperty.call(map, p)) {
        map[p] = currentDate
      }
    })
    return map
  } catch (error) {
    return {}
  }
}

const TASK_ADDED_DATES = buildTaskUpdatedDates()
const SECTION_META_SCRIPT_FINAL = SECTION_META_SCRIPT.replace(
  /\/\* SCHULLIA_TASK_DATES_START \*\/[\s\S]*?\/\* SCHULLIA_TASK_DATES_END \*\//,
  '/* SCHULLIA_TASK_DATES_START */' + JSON.stringify(TASK_ADDED_DATES) + '/* SCHULLIA_TASK_DATES_END */'
)

function resolveConfiguredPath(envName, fallbackFile) {
  const configured = String(process.env[envName] || '').trim()
  return configured ? path.resolve(configured) : path.join(__dirname, fallbackFile)
}

const indexPath = resolveConfiguredPath('SCHULLIA_INDEX_PATH', 'index.html')
const targetPath = resolveConfiguredPath('SCHULLIA_TEMPLATE_PATH', TARGET_FILE)
const html = fs.readFileSync(indexPath, 'utf8')

let patchedHtml = html

if (!fs.existsSync(targetPath)) {
  patchedHtml = applyFallbackPatch(html)
  fs.writeFileSync(indexPath, patchedHtml, 'utf8')
  console.log(path.basename(indexPath) + ' wurde mit Fallback gepatcht (' + path.basename(targetPath) + ' nicht gefunden).')
} else {
  try {
    const targetHtml = fs.readFileSync(targetPath, 'utf8')
    const targetParts = extractTargetParts(targetHtml)
    patchedHtml = patchIndexHtml(html, targetParts)
    fs.writeFileSync(indexPath, patchedHtml, 'utf8')
    console.log(path.basename(indexPath) + ' wurde gepatcht (SchulLia-Design aus ' + path.basename(targetPath) + ').')
  } catch (error) {
    patchedHtml = applyFallbackPatch(html)
    fs.writeFileSync(indexPath, patchedHtml, 'utf8')
    console.log(path.basename(indexPath) + ' wurde mit Fallback gepatcht (' + path.basename(targetPath) + ' konnte nicht ausgewertet werden).')
  }
}

/* Shared, versioned task selection and course generation for SchulLia. */
(function (root, factory) {
  const api = factory(root)
  if (typeof module === 'object' && module.exports) module.exports = api
  if (root) root.SchulLiaCourseGenerator = api
})(typeof window === 'object' ? window : typeof globalThis === 'object' ? globalThis : this, function (root) {
  'use strict'

  const RELEASE = '1.0.21'
  const CATALOG_SCHEMA = 'schullia-course-catalog'
  const CATALOG_VERSION = 1
  const CURRICULUM_SCHEMA = 'schullia-sachsen-curriculum'
  const CURRICULUM_VERSION = 1
  const GROUPS = ['einsteiger', 'fortgeschrittene', 'experten']
  const MATHPATH_RELEASE = '0.0.26'
  const MATHPATH_IMPORT = 'https://raw.githubusercontent.com/MINT-the-GAP/lia-mathpath/refs/heads/master/README.md?v=' + MATHPATH_RELEASE
  const profiles = {
    einsteiger: {
      difficulty: { 1: 0.35, 2: 0.25, 3: 0.15, 4: 0.15, 5: 0.1 },
      network: { 1: 0.6, 2: 0.3, 3: 0.05, 4: 0.05, 5: 0.0 },
    },
    fortgeschrittene: {
      difficulty: { 1: 0.1, 2: 0.25, 3: 0.4, 4: 0.15, 5: 0.1 },
      network: { 1: 0.1, 2: 0.25, 3: 0.4, 4: 0.15, 5: 0.1 },
    },
    experten: {
      difficulty: { 1: 0.1, 2: 0.2, 3: 0.35, 4: 0.2, 5: 0.15 },
      network: { 1: 0.1, 2: 0.2, 3: 0.3, 4: 0.2, 5: 0.2 },
    },
  }
  const difficultyTags = new Map([
    ['sehr leicht', 1], ['leicht', 2], ['mittel', 3], ['schwer', 4], ['sehr schwer', 5],
  ])
  const networkTags = new Map([
    ['sehr niedrig', 1], ['niedrig', 2], ['normal', 3], ['hoch', 4], ['sehr hoch', 5],
  ])
  const nonTopicTags = new Set([
    'erklaerung', 'erklaerungen', 'vokabeln', 'random', 'sammlung',
  ])
  const operatorAliases = new Map()
  const operatorRules = [
    ['angeben', 0.05, 0.15], ['ordnen', 0, 0.05], ['skizzieren', 0, 0.2],
    ['zeichnen', 0, 0.4], ['abschaetzen', 0, 0.1], ['vergleichen', 0, 0.1],
    ['aufstellen', 0, 0.05], ['ermitteln_bestimmen', 0.2, 0.5],
    ['berechnen', 0.3, 0.75], ['planen', 0, 0.05], ['untersuchen', 0, 0.1],
    ['ableiten', 0, 0.1], ['herleiten', 0, 0.1], ['beschreiben', 0, 0.1],
    ['erklaeren', 0, 0.1], ['erlaeutern', 0, 0.05], ['eroertern', 0, 0.05],
    ['diskutieren', 0, 0.05], ['beurteilen', 0, 0.1], ['bewerten', 0, 0.1],
    ['begruenden', 0, 0.1], ['interpretieren_deuten', 0, 0.1],
    ['analysieren', 0, 0.1], ['auswerten', 0, 0.1], ['darstellen', 0, 0.1],
  ].map(function (entry) { return { key: entry[0], min: entry[1], max: entry[2] } })

  function addOperator(key, aliases) {
    aliases.forEach(function (alias) { operatorAliases.set(alias, key) })
  }
  addOperator('angeben', ['angeben', 'gib an', 'ausfullen', 'fulle aus', 'auswahlen', 'wahle aus', 'ankreuzen', 'kreuze an'])
  addOperator('ordnen', ['ordnen', 'ordne'])
  addOperator('skizzieren', ['skizzieren', 'skizziere'])
  addOperator('zeichnen', ['zeichnen', 'zeichne'])
  addOperator('abschaetzen', ['abschatzen', 'schatze ab'])
  addOperator('vergleichen', ['vergleichen', 'vergleiche'])
  addOperator('aufstellen', ['aufstellen', 'stelle auf'])
  addOperator('ermitteln_bestimmen', ['ermitteln', 'ermittle', 'bestimmen', 'bestimme'])
  addOperator('berechnen', ['berechnen', 'berechne'])
  addOperator('planen', ['planen', 'plane'])
  addOperator('untersuchen', ['untersuchen', 'untersuche'])
  addOperator('ableiten', ['ableiten', 'leite ab'])
  addOperator('herleiten', ['herleiten', 'leite her'])
  addOperator('beschreiben', ['beschreiben', 'beschreibe'])
  addOperator('erklaeren', ['erklaren', 'erklare'])
  addOperator('erlaeutern', ['erlautern', 'erlautere'])
  addOperator('eroertern', ['erortern', 'erortere'])
  addOperator('diskutieren', ['diskutieren', 'diskutiere'])
  addOperator('beurteilen', ['beurteilen', 'beurteile'])
  addOperator('bewerten', ['bewerten', 'bewerte'])
  addOperator('begruenden', ['begrunden', 'begrunde', 'begruenden'])
  addOperator('interpretieren_deuten', ['interpretieren', 'interpretiere', 'deuten', 'deute'])
  addOperator('analysieren', ['analysieren', 'analysiere'])
  addOperator('auswerten', ['auswerten', 'werte aus'])
  addOperator('darstellen', ['darstellen', 'stelle dar'])

  class CourseGeneratorError extends Error {
    constructor(code, message, details) {
      super(message)
      this.name = 'CourseGeneratorError'
      this.code = code
      if (details !== undefined) this.details = details
    }
  }

  function normalizeTag(value) {
    return String(value == null ? '' : value)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ß/g, 'ss').replace(/\u00a0/g, ' ')
      .toLowerCase().replace(/\s+/g, ' ').trim()
  }

  function canonicalTopic(value) {
    const topic = String(value == null ? '' : value).trim()
    const key = normalizeTag(topic)
    if (key === 'bruch' || key === 'bruche' || key === 'brueche' || key === 'bruchrechnung') return 'Bruchrechnung'
    if (key === 'dreieck' || key === 'dreiecke') return 'Dreiecke'
    return topic
  }

  function topicKey(value) { return normalizeTag(canonicalTopic(value)) }

  function classifyTags(values) {
    const tags = []
    const topics = []
    const seenTags = new Set()
    const seenTopics = new Set()
    let difficulty = null
    let network = null
    let operator = null
    ;(Array.isArray(values) ? values : []).forEach(function (value) {
      const tag = String(value == null ? '' : value).trim()
      const key = normalizeTag(tag)
      if (!key) return
      if (!seenTags.has(key)) { seenTags.add(key); tags.push(tag) }
      if (difficultyTags.has(key)) { if (difficulty === null) difficulty = difficultyTags.get(key); return }
      if (networkTags.has(key)) { if (network === null) network = networkTags.get(key); return }
      if (operatorAliases.has(key)) { if (operator === null) operator = operatorAliases.get(key); return }
      if (nonTopicTags.has(key)) return
      const topic = canonicalTopic(tag)
      const canonicalKey = topicKey(topic)
      if (canonicalKey && !seenTopics.has(canonicalKey)) {
        seenTopics.add(canonicalKey)
        topics.push(topic)
      }
    })
    return { tags: tags, topics: topics, difficulty: difficulty, network: network, operator: operator }
  }

  function validTaskUrl(value) {
    try {
      const url = new URL(value)
      return url.protocol === 'https:' && url.hostname === 'raw.githubusercontent.com' && !url.port &&
        !url.username && !url.password && !url.search && !url.hash &&
        /^\/MINT-the-GAP\/Aufgabensammlung\/.+\/Aufgabe_[^/]+\.md$/i.test(url.pathname)
    } catch (_) { return false }
  }

  function validateCatalog(catalog) {
    if (!catalog || typeof catalog !== 'object' || catalog.schema !== CATALOG_SCHEMA ||
        catalog.version !== CATALOG_VERSION || !Array.isArray(catalog.tasks)) {
      throw new CourseGeneratorError('INVALID_CATALOG', 'Der Aufgabenkatalog hat ein unbekanntes Format.')
    }
    const ids = new Set()
    const urls = new Set()
    catalog.tasks.forEach(function (task, index) {
      const prefix = 'Aufgabe ' + (index + 1)
      if (!task || typeof task !== 'object' || typeof task.id !== 'string' || !task.id || ids.has(task.id)) {
        throw new CourseGeneratorError('INVALID_CATALOG', prefix + ' hat keine eindeutige ID.')
      }
      if (typeof task.url !== 'string' || !validTaskUrl(task.url) || urls.has(task.url)) {
        throw new CourseGeneratorError('INVALID_CATALOG', prefix + ' hat keine eindeutige gültige Quelle.')
      }
      if (!Array.isArray(task.tags) || !Array.isArray(task.topics) ||
          task.tags.some(function (tag) { return typeof tag !== 'string' }) ||
          task.topics.some(function (tag) { return typeof tag !== 'string' })) {
        throw new CourseGeneratorError('INVALID_CATALOG', prefix + ' hat ungültige Tags.')
      }
      if (task.difficulty !== null && task.difficulty !== undefined &&
          (!Number.isInteger(task.difficulty) || task.difficulty < 1 || task.difficulty > 5)) {
        throw new CourseGeneratorError('INVALID_CATALOG', prefix + ' hat einen ungültigen Schwierigkeitsgrad.')
      }
      if (task.network !== null && task.network !== undefined &&
          (!Number.isInteger(task.network) || task.network < 1 || task.network > 5)) {
        throw new CourseGeneratorError('INVALID_CATALOG', prefix + ' hat einen ungültigen Vernetzungsgrad.')
      }
      ids.add(task.id)
      urls.add(task.url)
    })
    if (catalog.curriculum !== undefined) validateCurriculum(catalog.curriculum)
    return catalog
  }

  function validateCurriculum(curriculum) {
    if (!curriculum || typeof curriculum !== 'object' ||
        curriculum.schema !== CURRICULUM_SCHEMA ||
        curriculum.version !== CURRICULUM_VERSION ||
        !curriculum.themes || typeof curriculum.themes !== 'object' ||
        !curriculum.classRanges || typeof curriculum.classRanges !== 'object') {
      throw new CourseGeneratorError('INVALID_CURRICULUM', 'Der Lehrplankatalog hat ein unbekanntes Format.')
    }
    ;['oberschule', 'gymnasium', 'bgy'].forEach(function (school) {
      const classes = curriculum.themes[school]
      const ranges = curriculum.classRanges[school]
      if (!classes || typeof classes !== 'object' || Array.isArray(classes)) {
        throw new CourseGeneratorError('INVALID_CURRICULUM', 'Im Lehrplankatalog fehlt der Bildungsgang ' + school + '.')
      }
      if (!ranges || typeof ranges !== 'object' || Array.isArray(ranges)) {
        throw new CourseGeneratorError('INVALID_CURRICULUM', 'Im Lehrplankatalog fehlen Klassenbereiche fuer ' + school + '.')
      }
      Object.keys(classes).forEach(function (classKey) {
        if (!/^\d+(?:HS|RS|GK|LK)?$/.test(classKey)) {
          throw new CourseGeneratorError('INVALID_CURRICULUM', 'Der Lehrplankatalog enthaelt eine ungueltige Klassenstufe.')
        }
        const areas = classes[classKey]
        const range = ranges[classKey]
        if (!range || !Number.isInteger(range.startGrade) || !Number.isInteger(range.endGrade) ||
            range.startGrade < 1 || range.endGrade > 13 || range.startGrade > range.endGrade) {
          throw new CourseGeneratorError('INVALID_CURRICULUM', 'Der Lehrplankatalog enthaelt einen ungueltigen Klassenbereich.')
        }
        if (!areas || typeof areas !== 'object' || Array.isArray(areas)) {
          throw new CourseGeneratorError('INVALID_CURRICULUM', 'Der Lehrplankatalog enthaelt einen ungueltigen Lernbereich.')
        }
        Object.keys(areas).forEach(function (area) {
          if (!Array.isArray(areas[area]) ||
              areas[area].some(function (theme) { return typeof theme !== 'string' || !theme.trim() })) {
            throw new CourseGeneratorError('INVALID_CURRICULUM', 'Der Lehrplankatalog enthaelt ungueltige Themen.')
          }
        })
      })
    })
    return curriculum
  }

  function normalizeSchoolType(value) {
    const key = normalizeTag(value).replace(/[._-]+/g, ' ')
    if (key === 'oberschule' || key === 'os' || key === 'hauptschule' || key === 'realschule') {
      return 'oberschule'
    }
    if (key === 'gymnasium' || key === 'gym') return 'gymnasium'
    if (key === 'bgy' || key === 'berufliches gymnasium' || key === 'berufliche gymnasium') return 'bgy'
    return null
  }

  function normalizeGrade(value) {
    if (Number.isInteger(value) && value >= 1 && value <= 13) return value
    const match = String(value == null ? '' : value).match(/(?:^|\D)(1[0-3]|[1-9])(?:\D|$)/)
    return match ? Number(match[1]) : null
  }

  function introductionMap(curriculum, school, branch) {
    const result = new Map()
    const classes = curriculum.themes[school] || {}
    Object.keys(classes).forEach(function (classKey) {
      const suffix = classKey.match(/(HS|RS)$/)
      if (school === 'oberschule' && branch && suffix &&
          suffix[1].toLowerCase() !== branch) return
      const range = curriculum.classRanges[school] && curriculum.classRanges[school][classKey]
      if (!range) return
      const areas = classes[classKey] || {}
      Object.keys(areas).forEach(function (area) {
        ;(areas[area] || []).forEach(function (theme) {
          const key = topicKey(theme)
          const current = result.get(key)
          if (key && (!current ||
              range.startGrade < current.startGrade ||
              range.startGrade === current.startGrade && range.endGrade < current.endGrade)) {
            result.set(key, {
              startGrade: range.startGrade,
              endGrade: range.endGrade,
              theme: canonicalTopic(theme),
            })
          }
        })
      })
    })
    return result
  }

  function mergeIntroductionMaps(maps) {
    const result = new Map()
    maps.forEach(function (map) {
      map.forEach(function (entry, key) {
        const current = result.get(key)
        if (!current ||
            entry.startGrade < current.startGrade ||
            entry.startGrade === current.startGrade && entry.endGrade < current.endGrade) {
          result.set(key, entry)
        }
      })
    })
    return result
  }

  function addCompletedIntersection(target, maps, grade) {
    if (!maps.length) return
    maps[0].forEach(function (entry, key) {
      if (entry.endGrade >= grade) return
      if (maps.slice(1).every(function (map) {
        const candidate = map.get(key)
        return candidate && candidate.endGrade < grade
      })) target.add(key)
    })
  }

  function uniqueTopics(values) {
    const list = Array.isArray(values) ? values : values == null ? [] : [values]
    const seen = new Set()
    const result = []
    list.forEach(function (value) {
      const theme = canonicalTopic(value)
      const key = topicKey(theme)
      if (!key || seen.has(key)) return
      seen.add(key)
      result.push(theme)
    })
    return result
  }

  function deriveCurriculumContext(catalog, options) {
    const validated = validateCatalog(catalog)
    const curriculum = validated.curriculum
    if (!curriculum) {
      throw new CourseGeneratorError(
        'CURRICULUM_MISSING',
        'Der Aufgabenkatalog enthaelt keine Lehrplandaten.'
      )
    }
    validateCurriculum(curriculum)
    const settings = options || {}
    const observedThemes = uniqueTopics(settings.observedThemes)
    const observedKeys = new Set(observedThemes.map(topicKey))
    const schoolType = normalizeSchoolType(settings.schoolType)
    const explicitGrade = normalizeGrade(settings.grade)
    const maps = {
      oberschuleHs: introductionMap(curriculum, 'oberschule', 'hs'),
      oberschuleRs: introductionMap(curriculum, 'oberschule', 'rs'),
      gymnasium: introductionMap(curriculum, 'gymnasium'),
      bgy: introductionMap(curriculum, 'bgy'),
    }
    const oberschule = mergeIntroductionMaps([maps.oberschuleHs, maps.oberschuleRs])
    const bgyHsPath = mergeIntroductionMaps([maps.oberschuleHs, maps.bgy])
    const bgyRsPath = mergeIntroductionMaps([maps.oberschuleRs, maps.bgy])
    const bgy = mergeIntroductionMaps([bgyHsPath, bgyRsPath])
    const inferenceMap = schoolType === 'oberschule'
      ? oberschule
      : schoolType === 'gymnasium'
        ? maps.gymnasium
        : schoolType === 'bgy'
          ? bgy
          : mergeIntroductionMaps([maps.oberschuleHs, maps.oberschuleRs, maps.gymnasium])
    const knownObservedGrades = []
    const unmappedObservedThemes = []
    observedThemes.forEach(function (theme) {
      const entry = inferenceMap.get(topicKey(theme))
      if (entry) knownObservedGrades.push({ theme: theme, grade: entry.startGrade })
      else unmappedObservedThemes.push(theme)
    })
    const inferredGrade = knownObservedGrades.length
      ? Math.max.apply(null, knownObservedGrades.map(function (entry) { return entry.grade }))
      : null
    const grade = explicitGrade === null ? inferredGrade : explicitGrade
    const gradeSource = explicitGrade !== null ? 'explicit' : inferredGrade !== null ? 'themes' : 'unavailable'
    const catalogTopics = new Map()
    validated.tasks.forEach(function (task) {
      ;(task.topics || []).forEach(function (theme) {
        const key = topicKey(theme)
        if (key && !catalogTopics.has(key)) catalogTopics.set(key, canonicalTopic(theme))
      })
    })
    const priorKeys = new Set()
    if (grade !== null) {
      if (schoolType === 'oberschule') {
        addCompletedIntersection(priorKeys, [maps.oberschuleHs, maps.oberschuleRs], grade)
      } else if (schoolType === 'gymnasium') {
        maps.gymnasium.forEach(function (entry, key) {
          if (entry.endGrade < grade) priorKeys.add(key)
        })
      } else if (schoolType === 'bgy') {
        addCompletedIntersection(priorKeys, [bgyHsPath, bgyRsPath], grade)
      } else {
        addCompletedIntersection(
          priorKeys,
          [maps.oberschuleHs, maps.oberschuleRs, maps.gymnasium],
          grade
        )
      }
    }
    observedKeys.forEach(function (key) { priorKeys.delete(key) })
    const priorThemes = Array.from(priorKeys)
      .filter(function (key) { return catalogTopics.has(key) })
      .map(function (key) { return catalogTopics.get(key) })
      .sort(function (left, right) { return left.localeCompare(right, 'de') })
    const allowedThemes = observedThemes.concat(priorThemes)
    const gradeConflicts = explicitGrade === null
      ? []
      : knownObservedGrades.filter(function (entry) { return entry.grade > explicitGrade })
        .map(function (entry) { return entry.theme })
    return {
      observedThemes: observedThemes,
      priorThemes: priorThemes,
      allowedThemes: allowedThemes,
      curriculumThemes: Array.from(catalogTopics.values()),
      grade: grade,
      gradeSource: gradeSource,
      schoolType: schoolType,
      unmappedObservedThemes: unmappedObservedThemes,
      gradeConflicts: gradeConflicts,
    }
  }

  function taskList(catalog) {
    if (Array.isArray(catalog)) return catalog
    return validateCatalog(catalog).tasks
  }

  const lowerLevels = [
    { id: 'esa', label: 'Erster allgemeinbildender Schulabschluss (ESA)' },
    { id: 'msa', label: 'Mittlerer Schulabschluss (MSA)' },
    { id: 'ahr', label: 'Anschluss an die Oberstufe (AHR)' },
  ]
  const upperLevels = [
    { id: 'ga', label: 'Grundlegendes Anforderungsniveau' },
    { id: 'ea', label: 'Erhöhtes Anforderungsniveau' },
  ]

  function regionalSchool(catalog, jurisdiction, schoolType, branch) {
    const curriculum = catalog && catalog.curricula && catalog.curricula[jurisdiction]
    const school = curriculum && Object.hasOwn(curriculum.schools, schoolType)
      ? curriculum.schools[schoolType]
      : null
    return school && school.branches
      ? school.branches.find(function (entry) { return entry.id === branch }) || null
      : school
  }

  function programAvailable(program, grade, schoolYear) {
    if (!schoolYear) return true
    const entryYear = schoolYear - (grade - program.firstGrade)
    return (!program.firstEntryYear || entryYear >= program.firstEntryYear) &&
      (!program.lastEntryYear || entryYear <= program.lastEntryYear)
  }

  function curriculumSchoolYearRange(curriculum, currentSchoolYear) {
    const first = curriculum.firstSchoolYear || 2023
    let last = Math.max(first, curriculum.planThroughSchoolYear || 2027, currentSchoolYear + 1)
    Object.values(curriculum.programs).forEach(function (program) {
      const lastOffset = program.lastGrade - program.firstGrade
      last = Math.max(last, (program.firstEntryYear || 0) + lastOffset, (program.lastEntryYear || 0) + lastOffset)
      program.editions.forEach(function (edition) {
        const rollout = edition.sinceByGrade ? Object.values(edition.sinceByGrade)
          : [edition.since + lastOffset]
        last = Math.max(last, ...rollout.filter(Number.isFinite))
      })
    })
    return { first: first, last: last }
  }

  function curriculumGradeOptions(catalog, jurisdiction, schoolType, branch, schoolYear) {
    const school = regionalSchool(catalog, jurisdiction, schoolType, branch)
    if (!school) return []
    const programs = catalog.curricula[jurisdiction].programs
    return school.programs.flatMap(function (id) {
      const program = programs[id]
      const { firstGrade, lastGrade, kind, gradeLabels } = program
      return Array.from({ length: lastGrade - firstGrade + 1 }, function (_, index) {
        const grade = firstGrade + index
        if (!programAvailable(program, grade, Number(schoolYear))) return null
        let label = 'Jahrgang ' + grade
        if (gradeLabels) {
          if (gradeLabels[index]) label += ' (' + gradeLabels[index] + ')'
        } else if (kind === 'sek2' || kind === 'bg') {
          label += index === 0 ? ' (Einführungsphase)' : ' (Q' + index + ')'
        }
        return { id: String(grade), label: label }
      }).filter(Boolean)
    })
  }

  function selectEdition(program, grade, schoolYear, term = 1) {
    // Both the school year and the grade move forward by one for the same cohort.
    const entryYear = schoolYear - (grade - program.firstGrade)
    return program.editions.find(function (edition) {
      if (edition.sinceByGrade) return schoolYear >= edition.sinceByGrade[grade]
      return entryYear >= edition.since &&
        (entryYear > edition.since || term >= (edition.sinceTerm || 1))
    })
  }

  function regionalAreaAllowed(area, levels, level) {
    if (area.onlyLevel) return area.onlyLevel === level
    if (!area.level) return true
    const minimum = levels.findIndex(function (entry) { return entry.id === area.level })
    return minimum >= 0 && minimum <= levels.findIndex(function (entry) { return entry.id === level })
  }

  function resolveCurriculumSelection(catalog, jurisdiction, options) {
    const settings = options || {}
    const school = regionalSchool(catalog, jurisdiction, settings.schoolType, settings.branch)
    const grade = Number(settings.grade)
    const schoolYear = Number(settings.schoolYear)
    if (!school || !Number.isInteger(grade) || !Number.isInteger(schoolYear)) return null

    const curriculum = catalog.curricula[jurisdiction]
    if (schoolYear < (curriculum.firstSchoolYear || 2023)) return null
    const programs = school.programs.map(function (id) { return curriculum.programs[id] })
    const position = programs.findIndex(function (program) {
      return grade >= program.firstGrade && grade <= program.lastGrade
    })
    if (position === -1) return null
    const program = programs[position]
    if (!programAvailable(program, grade, schoolYear)) return null
    const yearInProgram = grade - program.firstGrade + 1
    const differentiationOptions = program.differentiationStarts || []
    const differentiation = differentiationOptions.find(function (option) {
      return option.id === settings.differentiationStart
    }) || differentiationOptions[0]
    const termLabels = program.termLabels
      ? program.termLabels[yearInProgram - 1]
      : differentiation && differentiation.grade === grade && differentiation.term === 2
        ? ['1. Halbjahr', '2. Halbjahr'] : []
    const termOptions = termLabels.map(function (label, index) {
      return { id: String(index + 1), label: label }
    })
    const needsTerm = termOptions.length > 0 && !termOptions.some(function (entry) {
      return entry.id === String(settings.term)
    })
    const term = termOptions.length && !needsTerm ? Number(settings.term) : 1
    const edition = selectEdition(program, grade, schoolYear, term)
    const currentBands = edition.bands.filter(function (band) {
      return band.start <= yearInProgram && band.end >= yearInProgram &&
        (!band.term || band.term === term)
    })
    const currentAreas = currentBands.flatMap(function (band) { return band.areas })
    const levels = program.levels || (program.kind === 'sek1' ? lowerLevels : upperLevels)
    const fixedLevel = program.kind === 'sek1' ? school.lowerLevel : null
    const requiresLevel = differentiation
      ? grade > differentiation.grade || (grade === differentiation.grade && term >= differentiation.term)
      : (program.levelFrom && grade >= program.levelFrom) ||
        currentAreas.some(function (area) { return area.level || area.onlyLevel })
    const levelOptions = fixedLevel || !requiresLevel || needsTerm
      ? []
      : levels.filter(function (entry) {
        return !entry.lastGrade || grade <= entry.lastGrade
      }).map(function (entry) {
        const label = entry.previousLabel && schoolYear < program.levelLabelsSinceByGrade[grade]
          ? entry.previousLabel
          : entry.label
        return { id: entry.id, label: label }
      })
    const level = fixedLevel || (requiresLevel && settings.level) || levels[0].id
    const needsLevel = levelOptions.length > 0 &&
      !levelOptions.some(function (entry) { return entry.id === settings.level })

    const areas = Array.from(new Map(currentAreas.filter(function (area) {
      return regionalAreaAllowed(area, levels, level)
    }).map(function (area) { return [area.id, area] })).values())
    const priorBands = program.requireExplicitAreas ? [] : edition.bands.filter(function (band) {
      return band.end < yearInProgram
    })
    const priorAreas = priorBands.flatMap(function (band) { return band.areas }).filter(function (area) {
      return !area.optional && !area.choice && regionalAreaAllowed(area, levels, level)
    })
    const earlierPrograms = program.requireExplicitAreas ? [] : programs.slice(0, position)
    earlierPrograms.forEach(function (earlierProgram) {
      const earlierYear = schoolYear - (grade - earlierProgram.lastGrade)
      const earlierEdition = selectEdition(earlierProgram, earlierProgram.lastGrade, earlierYear)
      const earlierLevels = earlierProgram.levels
      const earlierLevel = earlierLevels && (
        earlierLevels.find(function (entry) { return entry.id === level || entry.id === 'ahr' }) || earlierLevels[0]
      )
      priorAreas.push(...earlierEdition.bands.flatMap(function (band) { return band.areas }).filter(function (area) {
        return !area.optional && !area.choice && (!earlierLevel || regionalAreaAllowed(area, earlierLevels, earlierLevel.id))
      }))
    })

    const checked = new Set(settings.areas || [])
    const choices = new Set()
    const selectedAreas = areas.filter(function (area) {
      if (!checked.has(area.id) || choices.has(area.choice)) return false
      if (area.choice) choices.add(area.choice)
      return true
    })
    const allowedThemes = needsLevel || needsTerm ? [] : Array.from(normalizedSet(
      (program.prerequisiteTags || []).concat(priorAreas.concat(selectedAreas).flatMap(function (area) { return area.tags }))
    ))
    let taskIds
    if (program.kind === 'primar') {
      const bandTaskIds = priorBands.concat(currentBands).flatMap(function (band) {
        const byYear = Object.entries(band.taskIdsByYear || {}).filter(function (entry) {
          return Number(entry[0]) <= yearInProgram
        })
        return (band.taskIds || []).concat(byYear.flatMap(function (entry) { return entry[1] }))
      })
      const areaTaskIds = selectedAreas.flatMap(function (area) { return area.taskIds || [] })
      taskIds = Array.from(new Set(bandTaskIds.concat(areaTaskIds)))
    } else if (program.taskIdsByArea || program.excludedTaskIds) {
      const selectedIds = new Set(selectedAreas.map(function (area) { return area.id }))
      const restrictedIds = Object.entries(program.taskIdsByArea || {}).flatMap(function ([id, ids]) {
        return selectedIds.has(id) ? [] : ids
      })
      const excludedIds = new Set((program.excludedTaskIds || []).concat(restrictedIds))
      taskIds = taskList(catalog).filter(function (task) {
        return !excludedIds.has(task.id)
      }).map(function (task) { return task.id })
    }
    if (selectedAreas.some(function (area) { return area.focusTags })) {
      const focusedFilters = selectedAreas.map(function (area) {
        return { tags: normalizedSet(area.focusTags || area.tags), ids: area.taskIds ? new Set(area.taskIds) : null }
      })
      taskIds = filterTasks(catalog, {
        allowedThemes: allowedThemes, taskIds: taskIds,
      }).filter(function (task) {
        const topics = normalizedSet(task.topics)
        return focusedFilters.some(function (filter) {
          return (!filter.ids || filter.ids.has(task.id)) &&
            Array.from(filter.tags).some(function (tag) { return topics.has(tag) })
        })
      }).map(function (task) { return task.id })
    }
    const sourcesByLevel = edition.sourcesByLevel
    const sourceId = sourcesByLevel && Object.hasOwn(sourcesByLevel, level) ? sourcesByLevel[level] : edition.source
    const source = curriculum.sources[sourceId]
    return {
      areas: needsTerm ? [] : areas,
      allowedThemes: allowedThemes,
      taskIds: taskIds,
      needsLevel: needsLevel,
      levelOptions: levelOptions,
      termOptions: termOptions,
      needsTerm: needsTerm,
      differentiationOptions: differentiationOptions,
      differentiationStart: differentiation && differentiation.id,
      bands: currentBands.map(function (band) { return band.label }),
      source: {
        title: source.title,
        url: source.url,
        pages: currentBands.map(function (band) { return band.pages }).filter(Boolean).join(' · ') || edition.pages,
      },
    }
  }

  function normalizedSet(values) {
    const list = Array.isArray(values) ? values : values == null ? [] : [values]
    return new Set(list.map(topicKey).filter(Boolean))
  }

  function filterTasks(catalog, request) {
    const settings = request || {}
    const required = normalizedSet(settings.themes)
    const distributedThemes = settings.themeMode === 'distributed'
    const blocked = normalizedSet(settings.blockedThemes)
    const allowed = normalizedSet(settings.allowedThemes)
    const useCurriculum = Array.isArray(settings.allowedThemes)
    const taskIds = Array.isArray(settings.taskIds) ? new Set(settings.taskIds) : null
    const seen = new Set()
    return taskList(catalog).filter(function (task) {
      if (!task || seen.has(task.url)) return false
      seen.add(task.url)
      if (taskIds && !taskIds.has(task.id)) return false
      const topics = new Set((task.topics || []).map(topicKey).filter(Boolean))
      if (required.size && !(distributedThemes
        ? Array.from(required).some(function (key) { return topics.has(key) })
        : Array.from(required).every(function (key) { return topics.has(key) }))) return false
      if (Array.from(blocked).some(function (key) { return topics.has(key) })) return false
      if (useCurriculum) {
        if (!Array.from(topics).some(function (key) { return allowed.has(key) })) return false
        if (!Array.from(topics).every(function (key) { return allowed.has(key) })) return false
      }
      return true
    })
  }

  function createSeededRandom(seed) {
    let state = 2166136261
    const text = String(seed == null ? '' : seed)
    for (let index = 0; index < text.length; index++) {
      state ^= text.charCodeAt(index)
      state = Math.imul(state, 16777619)
    }
    state >>>= 0
    return function () {
      state += 0x6D2B79F5
      let value = state
      value = Math.imul(value ^ value >>> 15, value | 1)
      value ^= value + Math.imul(value ^ value >>> 7, value | 61)
      return ((value ^ value >>> 14) >>> 0) / 4294967296
    }
  }

  function shuffle(items, random) {
    const pool = items.slice()
    for (let index = pool.length - 1; index > 0; index--) {
      const target = Math.floor(random() * (index + 1))
      const value = pool[index]
      pool[index] = pool[target]
      pool[target] = value
    }
    return pool
  }

  function allocateTargets(total, weights, availability) {
    const targets = new Map()
    const active = Object.keys(weights).map(Number).filter(function (level) {
      return Number(availability.get(level) || 0) > 0 && Number(weights[level] || 0) > 0
    })
    const weightSum = active.reduce(function (sum, level) { return sum + Number(weights[level]) }, 0)
    if (!active.length || !weightSum) return targets
    const bucket = []
    let assigned = 0
    active.forEach(function (level) {
      const available = Number(availability.get(level) || 0)
      const expected = total * Number(weights[level]) / weightSum
      const base = Math.min(available, Math.floor(expected))
      targets.set(level, base)
      assigned += base
      bucket.push({ level: level, rest: expected - base, room: Math.max(0, available - base) })
    })
    let remaining = total - assigned
    while (remaining > 0) {
      bucket.sort(function (a, b) { return b.rest !== a.rest ? b.rest - a.rest : b.room - a.room })
      const entry = bucket.find(function (item) { return item.room > 0 })
      if (!entry) break
      targets.set(entry.level, Number(targets.get(entry.level) || 0) + 1)
      entry.room--
      entry.rest = 0
      remaining--
    }
    return targets
  }

  function buildOperatorConstraints(total, availability, random) {
    const entries = operatorRules.map(function (rule) {
      const available = Number(availability.get(rule.key) || 0)
      if (!available) {
        return { key: rule.key, min: 0, max: 0, preferredMax: 0, maxShare: rule.max }
      }
      let min = Math.min(available, Math.floor(rule.min * total + 1e-9))
      const max = Math.min(available, Math.ceil(rule.max * total - 1e-9))
      if (max < min) min = max
      let preferredMax = max
      if (rule.min > 0) {
        const exact = ((rule.min + rule.max) / 2) * total
        preferredMax = Math.max(min, Math.min(max, available,
          Math.floor(exact) + (random() < exact - Math.floor(exact) ? 1 : 0)))
      }
      return {
        key: rule.key,
        min: min,
        max: max,
        preferredMax: preferredMax,
        maxShare: rule.max,
      }
    })
    const sum = entries.reduce(function (value, entry) { return value + entry.min }, 0)
    if (sum > total) {
      const scaled = entries.filter(function (entry) { return entry.min > 0 }).map(function (entry) {
        const exact = entry.min * total / sum
        return { entry: entry, base: Math.floor(exact), rest: exact - Math.floor(exact) }
      })
      let remaining = total - scaled.reduce(function (value, item) { return value + item.base }, 0)
      scaled.sort(function (a, b) { return b.rest - a.rest })
      scaled.forEach(function (item) {
        item.entry.min = item.base + (remaining > 0 ? 1 : 0)
        if (remaining > 0) remaining--
      })
    }
    return new Map(entries.map(function (entry) { return [entry.key, entry] }))
  }

  function selectTasks(catalog, request) {
    const settings = request || {}
    const requested = Number(settings.count)
    if (!Number.isInteger(requested) || requested < 1) {
      throw new CourseGeneratorError('INVALID_REQUEST', 'Die Aufgabenanzahl muss eine positive ganze Zahl sein.')
    }
    const requestedThemes = Array.from(normalizedSet(settings.themes))
    if (settings.themeMode === 'distributed' && requestedThemes.length > 1) {
      if (requestedThemes.length > requested) {
        throw new CourseGeneratorError(
          'INVALID_REQUEST',
          'Es können nicht mehr Themen als Aufgaben verteilt werden.',
          { themes: requestedThemes.length, required: requested }
        )
      }
      const candidates = filterTasks(catalog, settings)
      if (!candidates.length) {
        throw new CourseGeneratorError('NO_TASKS', 'Keine Aufgaben für die gewählten Themen und das Niveau gefunden.')
      }
      if (settings.strictCount && candidates.length < requested) {
        throw new CourseGeneratorError(
          'INSUFFICIENT_TASKS',
          'Für diese Auswahl sind nur ' + candidates.length + ' statt ' + requested + ' verschiedener Aufgaben verfügbar.',
          { available: candidates.length, required: requested }
        )
      }
      const random = typeof settings.random === 'function'
        ? settings.random
        : settings.seed !== undefined ? createSeededRandom(settings.seed) : Math.random
      const topicCount = function (task) {
        const topics = normalizedSet(task.topics)
        return requestedThemes.reduce(function (count, key) { return count + (topics.has(key) ? 1 : 0) }, 0)
      }
      const pools = requestedThemes.map(function (key, index) {
        return {
          key: key,
          index: index,
          tasks: shuffle(candidates.filter(function (task) {
            return normalizedSet(task.topics).has(key)
          }), random).sort(function (left, right) {
            return topicCount(left) - topicCount(right)
          }),
        }
      }).sort(function (left, right) {
        return left.tasks.length - right.tasks.length || right.index - left.index
      })
      const assigned = new Map()
      const used = new Set()
      function assign(position) {
        if (position >= pools.length) return true
        const entry = pools[position]
        for (let index = 0; index < entry.tasks.length; index++) {
          const task = entry.tasks[index]
          if (used.has(task.url)) continue
          used.add(task.url)
          assigned.set(entry.key, task)
          if (assign(position + 1)) return true
          assigned.delete(entry.key)
          used.delete(task.url)
        }
        return false
      }
      if (!assign(0)) {
        const missingThemes = pools.filter(function (entry) { return !entry.tasks.length })
          .map(function (entry) { return entry.key })
        throw new CourseGeneratorError(
          'INSUFFICIENT_TASKS',
          'Nicht für jedes gewählte Thema ist eine eigene Aufgabe verfügbar.',
          { available: candidates.length, required: requested, missingThemes: missingThemes }
        )
      }
      const selected = requestedThemes.map(function (key) { return assigned.get(key) })
      const remaining = Math.min(requested, candidates.length) - selected.length
      if (remaining > 0) {
        const available = candidates.filter(function (task) { return !used.has(task.url) })
        const mainTopic = requestedThemes[0]
        const mainCandidates = available.filter(function (task) {
          return normalizedSet(task.topics).has(mainTopic)
        })
        const mainCount = Math.min(remaining, mainCandidates.length)
        const additions = mainCount ? selectTasks(mainCandidates, {
          count: mainCount,
          group: settings.group,
          strictCount: true,
          random: random,
        }) : []
        additions.forEach(function (task) { selected.push(task) })
        const rest = remaining - additions.length
        if (rest > 0) {
          const additionUrls = new Set(additions.map(function (task) { return task.url }))
          selectTasks(available.filter(function (task) { return !additionUrls.has(task.url) }), {
            count: rest,
            group: settings.group,
            strictCount: Boolean(settings.strictCount),
            random: random,
          }).forEach(function (task) { selected.push(task) })
        }
      }
      return selected.sort(function (a, b) {
        const difficulty = (Number.isInteger(a.difficulty) ? a.difficulty : 99) -
          (Number.isInteger(b.difficulty) ? b.difficulty : 99)
        return difficulty || (Number.isInteger(a.network) ? a.network : 99) -
          (Number.isInteger(b.network) ? b.network : 99)
      })
    }
    const candidates = filterTasks(catalog, settings)
    if (!candidates.length) {
      throw new CourseGeneratorError('NO_TASKS', 'Keine Aufgaben für das gewählte Thema und Niveau gefunden.')
    }
    if (settings.strictCount && candidates.length < requested) {
      throw new CourseGeneratorError(
        'INSUFFICIENT_TASKS',
        'Für diese Auswahl sind nur ' + candidates.length + ' statt ' + requested + ' verschiedener Aufgaben verfügbar.',
        { available: candidates.length, required: requested }
      )
    }
    const count = Math.min(requested, candidates.length)
    const group = GROUPS.includes(settings.group) ? settings.group : 'fortgeschrittene'
    const profile = profiles[group]
    const random = typeof settings.random === 'function'
      ? settings.random
      : settings.seed !== undefined ? createSeededRandom(settings.seed) : Math.random
    const pool = shuffle(candidates, random)
    const selected = []
    const availability = { difficulty: new Map(), network: new Map(), operator: new Map() }
    candidates.forEach(function (task) {
      if (Number.isInteger(task.difficulty)) {
        availability.difficulty.set(task.difficulty, Number(availability.difficulty.get(task.difficulty) || 0) + 1)
      }
      if (Number.isInteger(task.network)) {
        availability.network.set(task.network, Number(availability.network.get(task.network) || 0) + 1)
      }
      if (task.operator) {
        availability.operator.set(task.operator, Number(availability.operator.get(task.operator) || 0) + 1)
      }
    })
    const targets = {
      difficulty: allocateTargets(count, profile.difficulty, availability.difficulty),
      network: allocateTargets(count, profile.network, availability.network),
    }
    const constraints = buildOperatorConstraints(count, availability.operator, random)
    const counts = { difficulty: new Map(), network: new Map(), operator: new Map() }

    function increment(map, key) {
      if (key !== null && key !== undefined) map.set(key, Number(map.get(key) || 0) + 1)
    }
    function register(task) {
      selected.push(task)
      pool.splice(pool.indexOf(task), 1)
      if (Number.isInteger(task.difficulty)) increment(counts.difficulty, task.difficulty)
      if (Number.isInteger(task.network)) increment(counts.network, task.network)
      if (task.operator) increment(counts.operator, task.operator)
    }
    function score(task) {
      let value = random() * 0.05
      if (Number.isInteger(task.difficulty)) {
        value += Number(counts.difficulty.get(task.difficulty) || 0) <
          Number(targets.difficulty.get(task.difficulty) || 0) ? 22 : -6
      }
      if (Number.isInteger(task.network)) {
        value += Number(counts.network.get(task.network) || 0) <
          Number(targets.network.get(task.network) || 0) ? 16 : -4
      }
      return value
    }
    function respectsMax(task) {
      const rule = task.operator && constraints.get(task.operator)
      return !rule || Number(counts.operator.get(task.operator) || 0) < rule.preferredMax
    }
    function overflowPenalty(task) {
      const rule = task.operator && constraints.get(task.operator)
      if (!rule) return 0
      const next = Number(counts.operator.get(task.operator) || 0) + 1
      const preference = next > rule.preferredMax ? (next - rule.preferredMax) * 100 : 0
      if (next <= rule.max) return preference
      return preference + Math.max(0, next / count - rule.maxShare) * 1000 +
        (next - rule.max) * 10
    }
    function pick(predicate, bonus, penalty) {
      let best = null
      let bestScore = -Infinity
      pool.forEach(function (task) {
        if (!predicate(task)) return
        const value = score(task) + (bonus || 0) - (penalty ? penalty(task) : 0)
        if (value > bestScore) { best = task; bestScore = value }
      })
      return best
    }

    Array.from(constraints.values())
      .filter(function (rule) { return rule.min > 0 })
      .sort(function (a, b) { return b.min - a.min })
      .forEach(function (rule) {
        while (selected.length < count && Number(counts.operator.get(rule.key) || 0) < rule.min) {
          const task = pick(function (entry) { return entry.operator === rule.key }, 35)
          if (!task) break
          register(task)
        }
      })
    Array.from(targets.difficulty.keys()).sort().forEach(function (level) {
      while (selected.length < count &&
          Number(counts.difficulty.get(level) || 0) < Number(targets.difficulty.get(level) || 0)) {
        const task = pick(function (entry) { return entry.difficulty === level && respectsMax(entry) }, 18)
        if (!task) break
        register(task)
      }
    })
    Array.from(targets.network.keys()).sort().forEach(function (level) {
      while (selected.length < count &&
          Number(counts.network.get(level) || 0) < Number(targets.network.get(level) || 0)) {
        const task = pick(function (entry) { return entry.network === level && respectsMax(entry) }, 14)
        if (!task) break
        register(task)
      }
    })
    while (selected.length < count && pool.length) {
      const task = pick(respectsMax, 0) ||
        pick(function () { return true }, 0, overflowPenalty)
      if (!task) break
      register(task)
    }
    return selected.sort(function (a, b) {
      const difficulty = (Number.isInteger(a.difficulty) ? a.difficulty : 99) -
        (Number.isInteger(b.difficulty) ? b.difficulty : 99)
      return difficulty || (Number.isInteger(a.network) ? a.network : 99) -
        (Number.isInteger(b.network) ? b.network : 99)
    })
  }

  async function loadCatalog(url, options) {
    const fetcher = options && options.fetch || root && root.fetch
    if (typeof fetcher !== 'function') {
      throw new CourseGeneratorError('FETCH_FAILED', 'Der Aufgabenkatalog kann in dieser Umgebung nicht geladen werden.')
    }
    let response
    try {
      response = await fetcher(url, options && options.signal ? { signal: options.signal } : undefined)
    } catch (error) {
      throw new CourseGeneratorError('FETCH_FAILED', 'Der Aufgabenkatalog konnte nicht geladen werden.', { cause: error })
    }
    if (!response.ok) {
      throw new CourseGeneratorError(
        'FETCH_FAILED',
        'Der Aufgabenkatalog konnte nicht geladen werden (HTTP ' + response.status + ').'
      )
    }
    let catalog
    try { catalog = await response.json() } catch (error) {
      throw new CourseGeneratorError(
        'INVALID_CATALOG',
        'Der Aufgabenkatalog enthält kein gültiges JSON.',
        { cause: error }
      )
    }
    return validateCatalog(catalog)
  }

  async function loadDocuments(tasks, options) {
    const fetcher = options && options.fetch || root && root.fetch
    if (typeof fetcher !== 'function') {
      throw new CourseGeneratorError('FETCH_FAILED', 'Aufgaben können in dieser Umgebung nicht geladen werden.')
    }
    return Promise.all(tasks.map(async function (task, index) {
      let response
      try {
        response = await fetcher(task.url, options && options.signal ? { signal: options.signal } : undefined)
      } catch (error) {
        throw new CourseGeneratorError(
          'FETCH_FAILED',
          'Aufgabe ' + (index + 1) + ' konnte nicht geladen werden.',
          { task: task, cause: error }
        )
      }
      if (!response.ok) {
        throw new CourseGeneratorError(
          'FETCH_FAILED',
          'Aufgabe ' + (index + 1) + ' konnte nicht geladen werden (HTTP ' + response.status + ').',
          { task: task }
        )
      }
      return { url: task.url, content: await response.text() }
    }))
  }

  function buildCourse(documents, options) {
    const assembler = options && options.assembler || root && root.SchulLiaCourseSource
    if (!assembler || typeof assembler.build !== 'function') {
      throw new CourseGeneratorError('ASSEMBLER_MISSING', 'Der Kursgenerator konnte nicht geladen werden.')
    }
    try {
      return assembler.build(documents, options && options.sourceOptions || {})
    } catch (error) {
      if (error instanceof CourseGeneratorError) throw error
      throw new CourseGeneratorError(
        'BUILD_FAILED',
        String(error && error.message || 'Der Kurstext konnte nicht erstellt werden.'),
        { cause: error }
      )
    }
  }

  async function generate(catalog, request, options) {
    const tasks = selectTasks(catalog, request)
    const documents = await loadDocuments(tasks, options)
    const source = buildCourse(documents, options)
    return { tasks: tasks, documents: documents, source: source }
  }

  function isNotFreezeResource(key, url) {
    return key !== 'import' ||
      !/(?:\/lia-freeze(?:-v2)?\/|\/Freeze\/|FreezeREADME\.md)/i.test(String(url || ''))
  }

  function isMathPathReadme(url) {
    let parsed
    try { parsed = new URL(String(url || '').trim()) } catch (_) { return false }
    return parsed.hostname.toLowerCase() === 'raw.githubusercontent.com' &&
      /^\/MINT-the-GAP\/lia-mathpath\/.+\/README\.md$/i.test(parsed.pathname)
  }

  const LEARNING_PATH_TUTORIAL_URL = 'https://liascript.github.io/course/?https://raw.githubusercontent.com/MINT-the-GAP/Aufgabensammlung/refs/heads/main/Repetitorium/Erklaerungen/00_00_00_Tutorial.md'
  const LEARNING_PATH_SPACER = ['---', '---', '---', '---'].join('\n\n')
  const LEARNING_PATH_COMMON_INTRO = 'Am besten nimmst du dir ein Blatt Papier oder nutzt die Schrifterkennung und arbeitest die Aufgaben Schritt für Schritt durch. Danach trägst du deine Lösungen ein und bekommst eine Musterlösung zum Vergleichen. Wenn du dich ein paar Mal vertan hast, kannst du dir auch die komplette Lösung anzeigen lassen. Versuche, ohne Hilfsmittel wie andere Apps zu arbeiten. Du kannst die Aufgaben auf deinem Handy, Tablet oder Laptop öffnen und jederzeit neu starten. Viel Erfolg!'

  function learningPathIntro(offer) {
    const introductions = {
      'schwaechen-ueben': 'Hier findest du vier Aufgaben, mit denen du wichtige Grundlagen noch einmal wiederholen und festigen kannst. Die Aufgaben sind als Einstieg ausgewählt, damit du das Thema Schritt für Schritt sicherer bearbeiten kannst.',
      'weitere-uebungen': 'Hier findest du vier weitere Aufgaben zum gleichen Thema auf deinem bisherigen Schwierigkeitsniveau. Damit kannst du weiterüben, dein Wissen festigen und bei ähnlichen Aufgaben sicherer werden.',
      vertiefungen: 'Hier findest du vier Aufgaben zum gleichen Thema auf der nächsten Schwierigkeitsstufe. Damit kannst du dein Wissen vertiefen und dich Schritt für Schritt an anspruchsvollere Aufgaben heranwagen.',
    }
    const introduction = introductions[offer] || introductions['weitere-uebungen']
    return '> ' + introduction + ' ' + LEARNING_PATH_COMMON_INTRO + '\n\n' +
      LEARNING_PATH_SPACER + '\n\n' +
      '> [!CAUTION]\n> <h2>[Tutorial öffnen](' + LEARNING_PATH_TUTORIAL_URL + ')</h2>\n\n' +
      LEARNING_PATH_SPACER
  }

  function learningPathComment(offer, topic) {
    const normalizedTopic = String(topic || '').trim().replace(/\s+/g, ' ')
    const topicText = normalizedTopic ? ' „' + normalizedTopic + '“' : ''
    const comments = {
      'schwaechen-ueben': 'Wiederhole wichtige Grundlagen zum Thema' + topicText + ' und festige Inhalte, bei denen du noch unsicher bist.',
      'weitere-uebungen': 'Übe das Thema' + topicText + ' auf deinem bisherigen Niveau weiter und gewinne mehr Sicherheit.',
      vertiefungen: 'Stelle dich neuen Herausforderungen und vertiefe das Thema' + topicText + ' auf der nächsten Schwierigkeitsstufe.',
    }
    return comments[offer] || comments['weitere-uebungen']
  }

  function learningPathSourceOptions(manifest, options) {
    const settings = options || {}
    const mathPathImport = String(settings.mathPathImport || MATHPATH_IMPORT).trim()
    const labels = {
      'schwaechen-ueben': 'Grundlagen wiederholen',
      'weitere-uebungen': 'Weitere Übungen',
      vertiefungen: 'Vertiefungen',
    }
    const levelLabels = {
      einsteiger: 'Einsteiger',
      fortgeschrittene: 'Fortgeschritten',
      experten: 'Experte',
    }
    const schoolLabels = {
      oberschule: 'Oberschule',
      gymnasium: 'Gymnasium',
      bgy: 'Berufliches Gymnasium',
    }
    const grade = normalizeGrade(manifest.grade)
    const schoolType = normalizeSchoolType(manifest.schoolType)
    const contextTags = ['Mathematik']
    if (grade !== null) contextTags.push('Klasse ' + grade)
    if (schoolType) contextTags.push(schoolLabels[schoolType])
    return {
      edit: false,
      mode: 'Presentation',
      title: (labels[manifest.offer] || 'Lernpfad') + ': ' + String(manifest.topic || '').trim(),
      comment: learningPathComment(manifest.offer, manifest.topic),
      tags: contextTags,
      imports: [mathPathImport],
      header: ['lernpfad-level: ' + (levelLabels[manifest.level] || manifest.level)],
      resourceFilter: function (key, url) {
        if (!isNotFreezeResource(key, url)) return false
        return key !== 'import' || !isMathPathReadme(url) || String(url || '').trim() === mathPathImport
      },
      prependBody: learningPathIntro(manifest.offer),
      appendBody: '# Dein weiterer Lernpfad\n\n@MathePfad',
    }
  }

  function buildDirectCourseUrl(base, manifest) {
    const url = new URL('course.html', base)
    url.searchParams.set('v', RELEASE)
    url.hash = 'course=' + encodeURIComponent(JSON.stringify(manifest))
    return url.href
  }

  return {
    schema: 'schullia-course-generator',
    version: 1,
    release: RELEASE,
    mathPathRelease: MATHPATH_RELEASE,
    mathPathImport: MATHPATH_IMPORT,
    catalogSchema: CATALOG_SCHEMA,
    catalogVersion: CATALOG_VERSION,
    groups: GROUPS.slice(),
    profiles: profiles,
    CourseGeneratorError: CourseGeneratorError,
    normalizeTag: normalizeTag,
    canonicalTopic: canonicalTopic,
    classifyTags: classifyTags,
    validateCatalog: validateCatalog,
    validateCurriculum: validateCurriculum,
    deriveCurriculumContext: deriveCurriculumContext,
    curriculumSchoolYearRange: curriculumSchoolYearRange,
    curriculumGradeOptions: curriculumGradeOptions,
    resolveCurriculumSelection: resolveCurriculumSelection,
    filterTasks: filterTasks,
    selectTasks: selectTasks,
    createSeededRandom: createSeededRandom,
    loadCatalog: loadCatalog,
    loadDocuments: loadDocuments,
    buildCourse: buildCourse,
    generate: generate,
    learningPathSourceOptions: learningPathSourceOptions,
    buildDirectCourseUrl: buildDirectCourseUrl,
  }
})

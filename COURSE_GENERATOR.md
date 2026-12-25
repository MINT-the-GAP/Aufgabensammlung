# Gemeinsamer SchulLia-Kursgenerator

Die Aufgabensammlung veröffentlicht Katalog, Auswahl und Kursaufbau als
versionierte, buildfreie Browser-Schnittstelle. Die Website und externe
Verbraucher wie MathPath verwenden dadurch dieselbe Auswahlpolitik.

## Öffentliche Assets

Basis: `https://mint-the-gap.github.io/Aufgabensammlung/`

- `assets/course-source.js`: `window.SchulLiaCourseSource`
- `assets/course-generator.js`: `window.SchulLiaCourseGenerator`
- `assets/course-catalog.js`: `window.SchulLiaCourseCatalog`
- `assets/course-catalog.json`: derselbe Katalog als JSON
- `assets/vendor/fflate-0.8.2.min.js`: lokal vendorter, deterministischer gzip-Codec
- `course.html`: direkter, aus einem Hash-Manifest erzeugter LiaScript-Kurs

Die Pages-Assets werden mit JavaScript-/JSON-MIME-Typ und
`Access-Control-Allow-Origin: *` ausgeliefert. Für klassische Scripts soll
die Pages-URL verwendet werden. Die Raw-GitHub-URL liefert JavaScript als
`text/plain` mit `nosniff` und ist dafür ungeeignet.

Empfohlene Ladereihenfolge:

1. `course-source.js`
2. `course-generator.js`
3. `course-catalog.js`

Die Generator-Runtime trägt
`schema: 'schullia-course-generator'`, `version: 1` und das gemeinsame
Runtime-Release `release: '1.0.21'`. Der Katalog trägt
`schema: 'schullia-course-catalog'` und `version: 1`.

Alle eigenen, von `index.html` und `course.html` geladenen Runtime-Scripts tragen
denselben Cache-Parameter `?v=1.0.21`; der gepinnte Codec trägt
`?v=0.8.2`. Auch
`buildDirectCourseUrl(...)` versieht `course.html` damit; das Kursmanifest
bleibt ausschließlich im Hash.

## Auswahl und Build

Ein minimaler Request für vier Aufgaben zu genau einem Thema lautet:

```js
const request = {
  themes: ['Bruchrechnung'],
  blockedThemes: [],
  count: 4,
  group: 'einsteiger',
  strictCount: true,
  seed: 'optional-reproduzierbar'
}

const result = await SchulLiaCourseGenerator.generate(
  SchulLiaCourseCatalog,
  request,
  {
    fetch,
    assembler: SchulLiaCourseSource,
    sourceOptions: { edit: false }
  }
)
```

`result` enthält `tasks`, `documents` und `source`. Themen werden nach
kanonischer Normalisierung exakt gefiltert; es gibt keinen unsichtbaren
Themen-Fallback. Bei `strictCount: true` führt ein Bestand unter vier zu
`CourseGeneratorError` mit `code: 'INSUFFICIENT_TASKS'`.

Mehrere Lernpfad-Themen werden ausdrücklich verteilt statt miteinander
verknüpft:

```js
request.themes = ['Addition', 'Subtraktion']
request.themeMode = 'distributed'
```

In diesem Modus genügt für den Filter eines der Themen (ODER). Gleichzeitig
reserviert die Auswahl für jedes Thema eine eigene Aufgabe und füllt erst danach
die übrigen Plätze. Daher dürfen bei vier Aufgaben höchstens vier Themen – ein
Hauptthema und bis zu drei Nebenthemen – übergeben werden. Ohne
`themeMode: 'distributed'` bleibt die bisherige UND-Semantik erhalten.

Für Lernpfade leitet die Runtime den zulässigen Themenkontext zentral aus den
beobachteten Tags und den aus `Lehrplan.md` erzeugten Katalogdaten ab:

```js
const context = SchulLiaCourseGenerator.deriveCurriculumContext(
  SchulLiaCourseCatalog,
  {
    observedThemes: ['Addition', 'Grundrechenarten'],
    grade: 7,                 // optional; sonst konservativ aus Tags abgeleitet
    schoolType: 'gymnasium'  // optional
  }
)

request.allowedThemes = context.allowedThemes
request.curriculumThemes = context.curriculumThemes
```

`allowedThemes` enthält die beobachteten Themen sowie ausschließlich Themen,
die in der ermittelten Schulart in einer früheren Klassenstufe eingeführt und
abgeschlossen wurden. Ohne Schulart wird die Klassenstufe aus der
frühestmöglichen Einführung eines beobachteten Tags abgeleitet; neue
Vorkenntnisthemen müssen aber in Hauptschul-, Realschul- und Gymnasialpfad
jeweils strikt früher abgeschlossen sein. Ein Thema der aktuellen oder einer
höheren Klassenstufe wird nur zugelassen, wenn es bereits beobachtet wurde.
Unbekannte Co-Tags werden ebenfalls gesperrt. Für „Grundlagen wiederholen“
verwendet MathPath statt `context.allowedThemes` bewusst nur
`context.observedThemes`.

Die Rückgabe dokumentiert zusätzlich `priorThemes`, `grade`,
`gradeSource`, `schoolType`, `unmappedObservedThemes` und
`gradeConflicts`. Ein zu kleiner Trefferbestand bleibt ein Fehler; der
Generator lockert den Lernkontext nicht.

## Lernpfad-Direktkurs

```js
const manifest = {
  v: 1,
  kind: 'lernpfad',
  offer: 'weitere-uebungen',
  topic: 'Bruchrechnung',
  secondaryTopics: ['Addition', 'Subtraktion'], // optional, höchstens drei
  level: 'fortgeschrittene',
  grade: 7,                 // optional
  schoolType: 'gymnasium', // optional: oberschule | gymnasium | bgy
  urls: result.tasks.map(task => task.url)
}

const url = SchulLiaCourseGenerator.buildDirectCourseUrl(
  'https://mint-the-gap.github.io/Aufgabensammlung/index.html',
  manifest
)
```

Zulässige Angebote sind `schwaechen-ueben`, `weitere-uebungen` und
`vertiefungen`; zulässige Niveaus sind `einsteiger`,
`fortgeschrittene` und `experten`. Ein Lernpfad-Manifest muss genau vier
verschiedene Aufgaben-URLs enthalten.

Optionale `grade`- und `schoolType`-Felder werden vom Launcher validiert und
in den erzeugten Kurskopf übernommen, beispielsweise als
`tags: Mathematik, Klasse 7, Gymnasium`. Dadurch bleibt der explizite Kontext
auch für das erneut enthaltene `@MathePfad` erhalten.

Die sichtbaren Angebote heißen „Grundlagen wiederholen“, „Weitere Übungen“
und „Vertiefungen“; die stabilen Manifestwerte ändern sich dadurch nicht. Die
Startfolie erklärt das jeweilige Lernziel, übernimmt das Bedienmuster der
Wochenaufgaben und verweist in einem CAUTION-Block auf den LiaScript-Tutorialkurs.
Zusätzlich ersetzt der Generator die geerbten Aufgabenkommentare durch genau
einen verständlichen Kurs-Infotext, der zum Angebot und gewählten Thema passt.

`course.html` lädt die gemeinsamen Runtime-Scripts, entfernt Freeze-Importe
und ersetzt alle aus Aufgaben geerbten MathPath-README-Importe durch genau den
cache-stabilen Import `README.md?v=0.0.26`. Der Direktkurs setzt den Lernpfad ausdrücklich auf
`mode: Presentation`, ergänzt `lernpfad-level` und hängt eine Abschlussfolie
mit `@MathePfad` an. Danach wird der Quelltext mit dem lokal ausgelieferten
`fflate` 0.8.2 und dem vollständig festgelegten Optionssatz
`{ level: 6, mem: 8, mtime: 0 }` gzip-komprimiert und
als LiaScript-Data-URI direkt im offiziellen
`https://liascript.github.io/course/?...`-Viewer geöffnet. Die Data-URI wird
nicht als Ganzes URL-kodiert. Überschreitet die fertige Viewer-URL 6.000
Zeichen oder fehlt der lokale Codec, bleibt der vorhandene
gleichursprüngliche `parent:`-Player als Kompatibilitätsfallback erhalten.
Auswahl und Kursquellen werden an keinen zusätzlichen Server übertragen. Der
gefixte Codec erzeugt für denselben UTF-8-Quelltext in Chromium, Firefox und
WebKit dieselben gzip-Bytes und damit dieselbe Viewer-URL.

`fflate` ist unter der MIT-Lizenz von Arjun Barrett veröffentlicht. Die
offizielle UMD-Distribution und der vollständige Lizenztext werden als
`assets/vendor/fflate-0.8.2.min.js` beziehungsweise
`assets/vendor/fflate-LICENSE.txt` mit ausgeliefert.

## Runtime-Veröffentlichung

Der Pages-Workflow veröffentlicht `course.html`, `course-frame.html`, die
benötigten `assets/course-*`-Dateien und den gepinnten Codec samt Lizenz direkt
nach den Kernprüfungen. Dieser
kleine Publish verwendet `keep_files: true`, damit die bestehende Website
erhalten bleibt, und läuft vor dem langsameren Liaex-Export. Dadurch wird das
Zeitfenster zwischen Quelländerung und verfügbarer Runtime deutlich verkürzt.
Anschließend ersetzt der vollständige Deploy die Website samt frisch erzeugter
`index.html`. Eine Workflow-Concurrency-Gruppe bricht überholte Läufe ab.

## Katalog aktualisieren

```sh
node scripts/build-course-catalog.cjs
node scripts/build-course-catalog.cjs --check
```

Der Builder liest `project.yml`, die LiaScript-Dokumentköpfe, `Lehrplan.md` und
die Zuordnungen für Schleswig-Holstein, Hamburg, Niedersachsen, Bremen und
Mecklenburg-Vorpommern. Er erzeugt beide Katalog-Assets
deterministisch. Der Deployment-Workflow prüft das Ergebnis.

## Fachanforderungen für Schleswig-Holstein

| Auswahl im Kursgenerator | Jahrgänge und Phasen |
|---|---|
| Grundschule | 1–4, mit den Jahrgangsbereichen 1–2 und 3–4 |
| Gemeinschaftsschule ohne Oberstufe | 5–10, bei entsprechenden Inhalten mit ESA, MSA oder Anschluss an die Oberstufe |
| Gemeinschaftsschule mit Oberstufe | 5–10 sowie 11–13 mit Einführungs- und Qualifikationsphase |
| Gymnasium G9 | 5–10 sowie 11–13 mit Einführungs- und Qualifikationsphase |
| Gymnasium G8 | 5–9 sowie 10–12 mit Einführungs- und Qualifikationsphase |
| Berufliches Gymnasium | 11–13 mit Einführungs- und Qualifikationsphase. Themen, die schulintern früher oder später liegen können, werden ausdrücklich ausgewählt. |

Die Fassungen 2018 für die Primarstufe und 2014 für die allgemeinbildende
Sekundarstufe laufen mit den jeweiligen Kohorten aus. Die Fassungen 2024
gelten seit 2024/25 aufwachsend ab Klasse 1, Klasse 5 und der
Einführungsphase. Beispielsweise fällt 2026/27 in Klasse 7 bereits unter
die Fassung 2024, Klasse 8 noch unter die Fassung 2014.
Die Schuljahrauswahl beginnt bei 2023/24.
[Fachanforderungen beim IQSH](https://fachportal.lernnetz.de/sh/faecher/mathematik/fachanforderungen.html),
[Einführungserlass vom 25. Juni 2024](https://www.schleswig-holstein.de/DE/fachinhalte/S/schulrecht/Downloads/Erlasse/Downloads/Fachanforderungen_2024.pdf?__blob=publicationFile&v=2)

Für das Berufliche Gymnasium gelten der Landeslehrplan von 2014 und die
Fachanforderungen für das jeweilige Abitur, im angebotenen Schuljahrbereich
die Prüfungsfassungen ab 2021 bzw. 2026. Die Alternative Analytische Geometrie
oder Lineare Algebra richtet sich nach dem Unterricht der Schule.
[Lehrpläne und Fachanforderungen beim SHIBB](https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal/BeruflichesGymnasium/BeruflichesGymnasium_fi)

Die Zuordnungen mit Dokument, Seitenbereich und Anforderungsebene stehen in
[`scripts/schleswig-holstein-curriculum.cjs`](scripts/schleswig-holstein-curriculum.cjs).
Der Katalog veröffentlicht sie unter `catalog.curricula['DE-SH']` und die
sächsischen Daten unter `catalog.curriculum`.
Ein Aufruf für die optionale Lehrplanauswahl kann so aussehen.

```js
const selection = SchulLiaCourseGenerator.resolveCurriculumSelection(
  SchulLiaCourseCatalog,
  'DE-SH',
  {
    schoolType: 'gemeinschaftsschule',
    grade: 7,
    schoolYear: 2026, // Beginn des Schuljahres 2026/27
    level: 'msa',
    areas: ['lineare-funktionen'],
  }
)

const tasks = SchulLiaCourseGenerator.selectTasks(SchulLiaCourseCatalog, {
  themes: ['Lineare Funktionen'],
  allowedThemes: selection.allowedThemes,
  taskIds: selection.taskIds,
  count: 2,
  strictCount: true,
})
```

`curriculumGradeOptions(catalog, 'DE-SH', schoolType)` liefert die Jahrgänge
für die Auswahl. Eine vollständige Auswahl schaltet die markierten Themen
und die Themen abgeschlossener Jahrgangsbereiche frei. In der allgemeinbildenden
Oberstufe gilt die Qualifikationsphase als gemeinsamer Bereich, weil die
Fachkonferenz die Reihenfolge innerhalb dieser Phase festlegen kann. Für
die Grundschule begrenzt eine Liste geprüfter Aufgabendateien den Bestand
zusätzlich nach Zahlenraum und Inhalt. Die Anforderungsebenen filtern
Inhalte. Die getrennte Zielgruppe steuert die Aufgabenschwierigkeit der Sammlung.

### Abdeckung des Aufgabenbestands

- **Grundschule:** Vor allem Rechnen und Zahlvorstellungen. Für die
  Eingangsphase liegen Aufgaben für einen Teil des Bereichs 1–2 vor, etwa
  zum Zahlenstrahl und zur Rechenmauer. Der Bestand für den Anfangsunterricht,
  für Größen, Geometrie sowie Daten und Zufall ist deutlich kleiner bzw.
  im Grundschulfilter noch nicht erschlossen.
- **Sekundarstufe I:** Gute Abdeckung etwa bei Brüchen, Dezimalzahlen, linearen
  und quadratischen Funktionen. Eigenständige Aufgaben-Pools fehlen unter
  anderem zu Symmetrieabbildungen, Ähnlichkeit und Strahlensätzen, Zinsrechnung
  sowie zur vollständigen Auswertung einfacher statistischer Erhebungen.
- **Oberstufe:** Ableitungen und diskrete Wahrscheinlichkeitsverteilungen sind
  vertreten. Unter anderem Integralrechnung, Funktionenscharen, Normalverteilung,
  Hypothesentests und das Rechnen mit Übergangsmatrizen haben im Kurskatalog
  keine eigenen Aufgaben-Pools.

Für Fachober- und Berufsoberschule sowie Berufsfachschule III gibt es eigene
Mathematikvorgaben mit Überschneidungen in Analysis und Stochastik. Für
Berufsfachschule I und Ausbildungsvorbereitung gibt es Übungsmaterial zu
Grundrechenarten und Algebra, berufsspezifische Lernfeldbezüge fehlen als
Auswahlkriterium. Diese Bildungsgänge sind noch nicht als Auswahlprofile
hinterlegt.
[Fachoberschule](https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal/Fachoberschule/_documents/_downloads/fachrichtungs%C3%BCbergreifend/fos_fach_mathematik_lp.pdf?__blob=publicationFile&v=1),
[Berufsoberschule](https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal/Berufsoberschule/_documents/_downloads/fachrichtungsuebergreifend/bos_fach_mathematik_lp.pdf?__blob=publicationFile&v=1),
[Berufsfachschule III](https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal/Berufsfachschule/BFS3/_documents/_downloads/fachrichtungs%C3%BCbergreifend/bfs_iii_Mathematik_lp.pdf?__blob=publicationFile&v=1),
[Berufsfachschule I](https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal/Berufsfachschule/BFS1/_documents/_downloads/bfs_i_mathematik_lp.pdf?__blob=publicationFile&v=1),
[Ausbildungsvorbereitung](https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal/Berufsschule/_documents/ausbildungsvorbereitung_SH)

Förderzentren planen auf der Grundlage individueller Förderziele. Für eine
solche Auswahl fehlen im Katalog die Förderziele der einzelnen Aufgaben.
Berufsschulen und Fachschulen haben je nach Ausbildung bzw. Fachrichtung
eigene Lernfelder, die der Katalog ebenfalls noch nicht erfasst.
[IQSH Sonderpädagogik](https://fachportal.lernnetz.de/sh/themen/sonderpaedagogik.html),
[SHIBB-Lehrplanportal](https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/SHIBB/Themen/Themenfelder/Lehrplanportal)

Der Browsertest `node tests/browser/schleswig-holstein.cjs` nutzt Playwright
und lokal geladene Aufgaben. Optional kann der Pfad eines gepatchten Exports
mit `index.html`, `course.html` und `assets` übergeben werden.

## Mathematik-Bildungspläne für Hamburg

| Schulform | Jahrgänge und Phasen im Kursgenerator |
|---|---|
| Grundschule | 1–4, mit jahrgangsbezogen geprüften Aufgaben |
| Stadtteilschule | 5–10, Vorstufe 11, Studienstufe 12–13 |
| Gymnasium | 5–10, Studienstufe 11–12 |
| Berufliches Gymnasium | Vorstufe 11, Studienstufe 12–13 für Wirtschaft, Technik sowie Pädagogik und Psychologie |

Grundlage sind die Mathematik-Rahmenpläne von 2022, die zum 1. August 2023
in Kraft getreten sind. Für Hamburger Kurse kann das Schuljahr ab 2024/25
gewählt werden. Ab diesem Schuljahr haben beide Jahrgänge der Studienstufe
unter der Fassung von 2022 begonnen. Die vor dem August 2023 eingetretenen
Studienstufenkohorten unterlagen einer Übergangsregel.
[Geltende Bildungspläne](https://www.hamburg.de/politik-und-verwaltung/behoerden/bsfb/veroeffentlichungen/bildungsplaene),
[Einführungsleitfaden, S. 32](https://dokumente.hamburg.de/resource/blob/123130/2a51fe69ddc3d11318b66ba18fa79776/sic-dl-data.pdf#page=32)

- **Grundschule:** Die Freigabe berücksichtigt den Zahlenraum des
  ausgewählten Jahrgangs. Beispielsweise stammen die Aufgaben für Jahrgang 1
  aus dem Rechnen am Zahlenstrahl bis 20. [Rahmenplan Grundschule, S. 29–61](https://dokumente.hamburg.de/resource/blob/122898/35b9d1599f2fa43cc76f979697addfe3/mathematik-gs-2022-data.pdf#page=29)
- **Stadtteilschule und Gymnasium:** Die Module erscheinen in den
  Doppeljahrgängen 5–6, 7–8 und 9–10 sowie in der Vorstufe der
  Stadtteilschule. Die Auswahl der bereits unterrichteten Module bildet
  die schulinterne Reihenfolge ab. In der Stadtteilschule gibt es für 5–6
  grundlegende und erhöhte Anforderungen, für 7–10 die Perspektiven ESA,
  MSA und Übergang in die Oberstufe. [Rahmenplan Stadtteilschule, S. 60–116](https://dokumente.hamburg.de/resource/blob/122968/91ab0af4949763ef650814c06a77d127/mathematik-sts-2022-data.pdf#page=60),
  [Rahmenplan Gymnasium, S. 43–96](https://dokumente.hamburg.de/resource/blob/122944/62db046dc3abf1ed671370d8c8b36c65/mathematik-gym-seki-2022-data.pdf#page=43)
- **Studienstufe:** Das erste Jahr enthält die Module 1.1, 1.2, 2 und 3,
  das zweite die Module 4 und 5 sowie eines der Wahlpflichtmodule 6 und 7.
  Eine vorgezogene Binomialverteilung kann im ersten Jahr ausgewählt werden.
  Inhalte wie Normalverteilung und Hypothesentests liegen auf erhöhtem
  Anforderungsniveau. [Rahmenplan Studienstufe, S. 25–39](https://www.hamburg.de/resource/blob/123074/23276415bdfb32ba8bb652f7c1998a4c/mathematik-gyo-2022-data.pdf#page=25)
- **Berufliches Gymnasium:** Für Mathematik verweist das HIBB auf den
  Bildungsplan der gymnasialen Oberstufe. Die drei Fachrichtungen prägen
  die Profilfächer. Die Vorstufe des Generators bietet die gemeinsamen
  Mathematikthemen in Anlehnung an die dokumentierten Hamburger
  Vorstufenmodule an. [HIBB zu Fachrichtungen und Aufbau](https://hibb.hamburg.de/bildungswege-abschluesse/abitur-und-fachhochschulreife/berufliches-gymnasium/),
  [Bildungspläne beim HIBB](https://hibb.hamburg.de/beratung-recht/bildungsplaene/)

Die Zuordnungen liegen in [`scripts/hamburg-curriculum.cjs`](scripts/hamburg-curriculum.cjs)
und werden unter `catalog.curricula['DE-HH']` bereitgestellt. Beide
Erzeugungswege verwenden die gemeinsame Aufgabenauswahl. Der Browsertest
`node tests/browser/hamburg.cjs` prüft vier direkte Kurse, den LiveEditor
und den Bundeslandwechsel. Als optionaler Parameter dient der Pfad eines
gepatchten Pages-Artefakts.

### Abdeckung des Hamburger Aufgabenbestands

- **Grundschule:** Im ersten Jahrgang sind sechs Aufgaben zur Addition und
  Subtraktion am Zahlenstrahl geprüft. Ab Jahrgang 2 wächst die Auswahl
  insbesondere bei Rechenaufgaben und Zahlvorstellungen. Für die
  Grundschulbereiche Größen, Zufall und frühe Geometrie sind erst wenige
  Aufgaben nach Jahrgang geprüft.
- **Sekundarstufe I:** Der Bestand deckt etwa Brüche, Dezimalzahlen, Terme,
  lineare und quadratische Funktionen gut ab. Eigene Aufgabenbestände zu
  Zinsrechnung, Strahlensätzen und Symmetrieabbildungen fehlen im Kurskatalog.
- **Studienstufe:** Für Ableitungen, Vektoren, bedingte Wahrscheinlichkeit
  und Binomialverteilung gibt es Aufgaben. Zu Integralrechnung,
  Funktionenscharen, Normalverteilung, Hypothesentests und Matrizen bzw.
  Übergangsmatrizen fehlen eigene Aufgabenbestände. Die Wahlpflicht
  Lineare Algebra greift bisher vor allem auf Gleichungssysteme zurück.

## Mathematik-Kerncurricula für Niedersachsen

| Schulform | Jahrgänge und Auswahl im Generator | Kerncurriculum und Fundstelle |
|---|---|---|
| Grundschule | 1–4, Kompetenzziele bis Ende 2 und 4 | 2025, verbindlich seit 01.08.2025. [S. 21–32](https://cuvo.nibis.de/index.php?p=download&upload=737#page=21) |
| Hauptschule | 5–10, G und E in 9–10 | 2021, verbindlich seit 01.09.2021. [S. 27–56](https://cuvo.nibis.de/index.php?p=download&upload=344#page=27) |
| Realschule | 5–10 | 2020, verbindlich seit 01.08.2020. [S. 27–56](https://cuvo.nibis.de/index.php?p=download&upload=255#page=27) |
| Oberschule | 5–6 für gemeinsamen Unterricht. G und E ab 6 nach Schulbeschluss, regulär ab 7. Z ab 6 nach Schulbeschluss am gymnasialen Angebot. Eigene Auswahl für schulzweigbezogenen Unterricht bis 10. | Oberschule 2021 für 5–6, ab 7 im G- und E-Profil an Hauptschule und Realschule orientiert. Für Z gilt das Gymnasium. Im schulzweigbezogenen Unterricht gelten die Kerncurricula des gewählten Zweigs. [Oberschule S. 25–37](https://cuvo.nibis.de/index.php?p=download&upload=345#page=25), [Grundsatzerlass Nr. 3.2, 5.5–5.6 und 12–13](https://www.mk.niedersachsen.de/download/231264/Grundsatzerlass_Die_Arbeit_in_der_Oberschule_.pdf) |
| Gymnasium | 5–10, Einführungsphase 11, Qualifikationsphase 12–13 mit gA und eA | Sekundarbereich I 2015, verbindlich seit 01.08.2015. Oberstufe 2018. [Sekundarbereich I S. 23–58](https://cuvo.nibis.de/index.php?p=download&upload=63#page=23), [Oberstufe S. 21–29, 38–54](https://cuvo.nibis.de/index.php?p=download&upload=208#page=21) |
| Integrierte Gesamtschule (IGS) | 5–10, G und E ab 7, an Schulen mit Oberstufe auch 11–13 | Sekundarbereich I 2020, verbindlich seit 01.08.2020. Oberstufe 2018. [IGS S. 35–79](https://cuvo.nibis.de/index.php?p=download&upload=235#page=35), [Grundsatzerlass Nr. 6.3](https://www.mk.niedersachsen.de/download/230362/Erlass_Die_Arbeit_in_den_Schuljahrgaengen_5_bis_10_der_Integrierten_Gesamtschule_IGS_Stand_01.08.2026.pdf) |
| Kooperative Gesamtschule (KGS) | 5–10 nach Schulzweig oder schulzweigübergreifend, Auswahl für den gymnasialen Fachleistungskurs 5–8, an Schulen mit Oberstufe auch 11–13 | Je nach Unterrichtsorganisation Hauptschule, Realschule, Gymnasium oder IGS. Bei zwei Fachleistungskursen in der schulzweigübergreifenden Organisation gelten die Kerncurricula von Gymnasium und IGS, bei drei Kursen die der jeweiligen Zweige. Oberstufe 2018. [Grundsatzerlass von 2023, Nr. 2.3 und 6.2.1](https://www.mk.niedersachsen.de/download/79152/Erlass_Die_Arbeit_in_den_Schuljahrgaengen_5_bis_10_der_Kooperativen_Gesamtschule_-_Stand_1.8.2023.pdf) |
| Berufliches Gymnasium | Einführungsphase 11, Qualifikationsphase 12–13 mit gA und eA. Mathematik-Schwerpunkte Technik und Wirtschaft mit eigener Auswahl für Gesundheit und Soziales nach dem Wirtschaftsprofil. | Gemeinsames Kerncurriculum Oberstufe 2018 mit fachspezifischen Vorgaben. [Abschnitte 3.2.2.2 und 3.3.2.2, S. 30–35 und 55–71](https://cuvo.nibis.de/index.php?p=download&upload=208#page=55), [Abiturhinweise 2027 für berufsbildende Schulen](https://bildungsportal-niedersachsen.de/fileadmin/4_Allgemeinbildung/Zentrale_Arbeiten/2027/14_Mathematik_Hinweise_2027_BBS.pdf) |

Der Generator bietet Schuljahre ab 2025/26 an. Das Kerncurriculum von 2025
ersetzte das Grundschulcurriculum von 2017 zum 1. August 2025 für alle vier
Jahrgänge. Der Generator verwendet in diesem Zeitraum die Vorgaben von 2025
und lässt Division als Aufteilen und Verteilen zu. Aufgabenserien, deren
Musterlösung das vollständige schriftliche Divisionsverfahren voraussetzt,
bleiben im Primarprofil ausgefiltert. [Einführungserlass im SVBl. 8/2025, S. 420](https://www.mk.niedersachsen.de/download/219965/MK_SVBl_8_25_Amtl._Teil_S.418_-_428_.pdf#page=4),
[Ministerium zur Division](https://www.mk.niedersachsen.de/startseite/aktuelles/presseinformationen/niedersachsen-schafft-die-schriftliche-division-nicht-ab-land-setzt-kmk-vorgaben-mathematik-um-247783.html)

Der Lehrplanerlass vom 1. Oktober 2026 führt die Mathematikfassungen der
Hauptschule von 2021 und der Realschule von 2020 weiter. Mit Ablauf des
1. Oktober 2026 endete der Anpassungserlass von 2018 zur Umstellung auf G9.
Für die jahrgangsbezogene Oberschule bildet Jahrgang 5 den gemeinsamen
Unterricht ab, der ab 2027/28 vorgeschrieben ist. Frühere schulbezogene
Differenzierungsmodelle in Jahrgang 5 sind im Generator über den gemeinsamen
Aufgabenbestand abgedeckt. [Amtlicher Lehrplanerlass 2026/27](https://www.mk.niedersachsen.de/download/232415#page=1),
[Oberschulerlass, Nr. 12–13](https://www.mk.niedersachsen.de/download/231264/Grundsatzerlass_Die_Arbeit_in_der_Oberschule_.pdf#page=28)

Die Fassung der Oberstufe von 2018 gilt seit August 2018 für die
Einführungsphase, seit August 2019 für Q1 und seit August 2020 für Q2.
Im Generator sind die Lernbereiche der Qualifikationsphase in 12 und 13
auswählbar, weil die Fachkonferenz die Reihenfolge festlegt. Die Differenzierung
im Beruflichen Gymnasium umfasst Matrizen und mehrstufige Prozesse für
Wirtschaft beziehungsweise Gesundheit und Soziales sowie Geraden, Ebenen
und auf eA unter anderem das Vektorprodukt für Technik. Bei Schulen mit
mehreren Fachrichtungen ist der für Mathematik festgelegte Schwerpunkt
maßgeblich. [CuVo zur Einführung](https://cuvo.nibis.de/index.php?docid=1647&f0=ma_go_kc&p=detail_view),
[Kerncurriculum S. 36–37, 55–71](https://cuvo.nibis.de/index.php?p=download&upload=208#page=36),
[Abiturhinweise 2027, S. 1](https://bildungsportal-niedersachsen.de/fileadmin/4_Allgemeinbildung/Zentrale_Arbeiten/2027/14_Mathematik_Hinweise_2027_BBS.pdf#page=1)

In der Sekundarstufe I richtet sich die Auswahl nach Einzeljahrgängen oder
Doppeljahrgängen des jeweiligen Kerncurriculums. Die Auswahl der bereits
unterrichteten Lernbereiche trägt der schulinternen Reihenfolge Rechnung.
Die Niveaus folgen den Schulformen und Bildungsgängen. Der Hauptschulabschluss,
der Sekundarabschluss I und der Oberstufenübergang sind an den jeweiligen
Jahrgangsbereichen ausgewiesen. [Hauptschulerlass, Nr. 5.5](https://www.mk.niedersachsen.de/download/231455/Die_Arbeit_in_der_Hauptschule_RdErl._d.MK_vom_18.08.2026.pdf#page=15),
[Ministerium zu den Schulformen](https://www.mk.niedersachsen.de/startseite/schule/unsere_schulen/unsere-schulen-6470.html)

### Abdeckung des niedersächsischen Aufgabenbestands

- **Grundschule.** Sechs Aufgaben zum Rechnen am Zahlenstrahl für Jahrgang 1
  und zehn geprüfte Aufgaben insgesamt bis Ende Jahrgang 2. Bis Jahrgang 4 sind
  56 Aufgaben freigegeben, darunter Einheitsflächen, Einheitsrandstrecken und
  Sachaufgaben zur Division. Größen und Einheiten, Geometrie im Anfangsunterricht,
  Datenerhebungen, Zufall und Kombinatorik benötigen weitere geprüfte Aufgaben.
- **Sekundarstufe I.** Bruch- und Dezimalrechnung sowie lineare und
  quadratische Funktionen sind gut vertreten. Eigene Aufgaben zu
  Symmetrieabbildungen, Ähnlichkeit und Strahlensätzen, Zinsrechnung,
  dem Satz des Thales sowie Sinus- und Kosinussatz fehlen.
- **Oberstufe.** Aufgaben zu Ableitungen, Vektoren, bedingter Wahrscheinlichkeit
  und Binomialverteilung sind verfügbar. Aufgaben zu Integralrechnung,
  Funktionsscharen, Normalverteilung, Prognose- und Konfidenzintervallen
  sowie zur Matrizenrechnung im Wirtschaftsprofil fehlen. Bei der
  analytischen Geometrie fehlen insbesondere Aufgaben zu Geraden und
  Ebenen sowie zu Abständen zwischen diesen Objekten. Der Bestand
  enthält primär fachübergreifend einsetzbare Mathematikaufgaben.
  Berufsspezifische Anwendungen sind selten.

Die gepflegte Datenquelle ist [`scripts/niedersachsen-curriculum.cjs`](scripts/niedersachsen-curriculum.cjs).
Der Build veröffentlicht die Zuordnungen in beiden Katalog-Assets unter
`catalog.curricula['DE-NI']`. Bei Schulen mit `branches` liefert
`curriculumGradeOptions(catalog, 'DE-NI', schoolType, branch)` die Jahrgänge
des gewählten Profils. Dessen Kennung geht als `branch` auch an
`resolveCurriculumSelection`. Direktkurse und LiveEditor verwenden denselben
Lehrplanfilter und melden, wie viele passende Aufgaben verfügbar sind.
Der Browsertest `node tests/browser/niedersachsen.cjs` prüft fünf direkte
Kurse, den LiveEditor, Schulzweige, Niveaus und den Bundeslandwechsel.

## Mathematik-Bildungspläne für Bremen und Bremerhaven

| Schulform | Jahrgänge und Phasen im Kursgenerator | Verwendete Fassungen |
|---|---|---|
| Grundschule | 1–4, mit Standards am Ende von 2 und 4 | Rahmenlehrplan 2004 für auslaufende Jahrgänge und Bildungsplan 0–10 von 2025 für neue Kohorten. [Rahmenlehrplan 2004, S. 18–19 und 27–33](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/rp-mathe-gs.pdf), [Bildungsplan 2025, S. 37–44](https://www.lis.bremen.de/sixcms/media.php/13/2025_BP%20Mathematik.pdf#page=37) |
| Oberschule | 5–10, G und E ab 7. Bei vorhandener Oberstufe im neunjährigen Bildungsgang Einführungsphase 11 und Qualifikationsphase 12–13. | Bildungsplan 2010 und Neufassung 2026 für Sekundarstufe I, Oberstufenplan 2022. [Plan 2010, S. 10–31](https://www.lis.bremen.de/sixcms/media.php/13/OSch_Mathematik_2010.pdf#page=10), [Plan 2026, S. 10–12 und 19–39](https://www.lis.bremen.de/sixcms/media.php/13/20260801_%20Mathematik%20BP%20OS_final_Druck.pdf#page=10) |
| Gymnasium | 5–9, Einführungsphase 10, Qualifikationsphase 11–12 | Plan 2006 in der ab August 2022 auf 5–9 eingeschränkten Fassung und Neufassung 2026 für Sekundarstufe I, Oberstufenplan 2022. [Plan 2006](https://www.lis.bremen.de/sixcms/media.php/13/06-12-06_mathe_gy.pdf), [Einschränkung 2022](https://www.lis.bremen.de/sixcms/media.php/13/Gy_Mathe_2006_inhalt_Einschr%C3%A4nkungen.pdf), [Plan 2026, S. 10–12 und 19–36](https://www.lis.bremen.de/sixcms/media.php/13/20260730_Mathematik%20BP%20GY_final_Druck.32236.pdf#page=10) |
| Berufliches Gymnasium | Einführungsphase 11, Qualifikationsphase 12–13. Mathematik als Grundkurs in Gestaltung, als Grund- oder Leistungskurs je nach Schulangebot in Gesundheit und Soziales, Technik sowie Wirtschaft. | Gemeinsamer Oberstufenplan 2022. [Geltungsbereich laut Mitteilung 111/2022](https://www.bildung.bremen.de/sixcms/media.php/13/9885-Mitteilung%20111-2022.pdf#page=1), [Leistungsfachwahl 2027/28, Abschnitt 2.3](https://www.bildung.bremen.de/sixcms/media.php/13/Wege%20zum%20Abitur_2027_28_.pdf#page=14) |

Der Katalog bietet Schuljahre ab 2025/26 an. Der Grundschulrahmenplan von 2004
galt erstmals ab 2004/05. Der Bildungsplan von 2025 übernimmt ab 2025/26
jahrgangsweise, beginnend mit Jahrgang 1. Im Schuljahr 2026/27 gilt die neue
Fassung für 1–2 und die frühere für 3–4. Ab 2028/29 arbeiten alle vier
Grundschuljahrgänge nach dem neuen Plan. Der neue Plan sieht halbschriftliches
Dividieren vor. Die geprüften Reihen zum schriftlichen Dividieren sind
für Jahrgang 4 unter dem auslaufenden Rahmenplan freigegeben.
[Erlass 9/2004](https://www.bildung.bremen.de/sixcms/media.php/13/e09_2004.pdf#page=1),
[Erlass 3/2025](https://www.bildung.bremen.de/sixcms/media.php/13/11118-Erlass%20003-2025%20BP%200-10%20Jahre.pdf#page=1),
[Antwort des Senats zur Division und Einführung, S. 4–5](https://www.bremische-buergerschaft.de/drs_abo/2026-03-11_Drs-21-1683_27e26.pdf#page=4)

Der bisherige Oberschulplan gilt seit August 2010, der bisherige
Gymnasialplan seit Dezember 2006 und seit August 2022 inhaltlich
eingeschränkt auf 5–9. Die neuen Sekundarstufenpläne wurden zum 1. August 2026
erlassen. Das Schuljahr 2026/27 dient der Vorbereitung. Die Umsetzung
beginnt 2027/28 mit Jahrgang 5 und wächst jährlich bis zum jeweiligen Ende
der Sekundarstufe I auf. Die Oberschulprofile bilden die
einfache Berufsbildungsreife in 9–10 sowie die erweiterte
Berufsbildungsreife, den Mittleren Schulabschluss und den Übergang in die
Oberstufe am Ende von Jahrgang 10 über die Jahrgangsbereiche und
G/E-Standards ab. Die Auswahl der Oberschule gilt für den regulären
neunjährigen Bildungsgang.
[LIS-Übersicht zur Gültigkeit der älteren Pläne, S. 4](https://www.lis.bremen.de/sixcms/media.php/13/2023_08_25_Bildungsplan%C3%BCbersicht_Ref03.pdf#page=4),
[Erlass 3/2026, S. 1](https://www.lis.bremen.de/sixcms/media.php/13/2026_03.pdf#page=1),
[Ministerium zu den Bildungsgängen](https://www.bildung.bremen.de/schulwechsel-18071)

Der Oberstufenplan gilt ab Eintritt in die Einführungsphase zum
1. August 2022 aufwachsend. In der Qualifikationsphase können bereits
unterrichtete Module über beide Jahrgänge hinweg ausgewählt werden.
In Lineare Algebra/Analytische Geometrie und im Leistungskurs bei
Parameterschätzung/Hypothesentests setzt der Generator jeweils eine
Wahl zwischen den vorgesehenen Alternativen um.
Am Beruflichen Gymnasium entscheidet die Fachrichtung über die mögliche
Wahl von Mathematik als Leistungsfach. Die Mathematikinhalte folgen auch
dort dem gemeinsamen Oberstufenplan.
[Oberstufenplan, S. 17–43](https://www.bildung.bremen.de/sixcms/media.php/13/9885-220317%20BP%20Mathematik%20GyO_final.pdf#page=17),
[Mitteilung 111/2022](https://www.bildung.bremen.de/sixcms/media.php/13/9885-Mitteilung%20111-2022.pdf#page=1),
[Wege zum Abitur 2027/28, S. 10](https://www.bildung.bremen.de/sixcms/media.php/13/Wege%20zum%20Abitur_2027_28_.pdf#page=14)

### Abdeckung des Bremer Aufgabenbestands

- **Grundschule.** Sechs geprüfte Aufgaben zur Addition und Subtraktion
  am Zahlenstrahl für Jahrgang 1, zehn bis Jahrgang 2 und bis zu 56 in
  Jahrgang 4 nach dem neuen Plan. Nach dem alten Plan kommen in Jahrgang 4
  sieben Aufgabenserien zur schriftlichen Division hinzu. Für Geld, Zeit,
  Messen, frühe Geometrie sowie Daten und Zufall fehlen weitere
  jahrgangsbezogen geprüfte Aufgaben.
- **Sekundarstufe I.** Bruch- und Dezimalrechnung, lineare Funktionen und
  quadratische Funktionen sind gut vertreten. Für Zinsrechnung, geometrische
  Abbildungen, Ähnlichkeit, Maßstab und den Satz des Thales fehlen eigene
  Aufgabenbestände. Die Tags erfassen das Thema einer Aufgabe. Innerhalb
  eines Tags lassen sich einzelne Verfahrensvarianten und die Komplexität
  der Aufgaben nur teilweise den Standards G und E zuordnen.
- **Oberstufe.** Ableitungen, Vektoroperationen, bedingte Wahrscheinlichkeit
  und Binomialverteilung sind vertreten. Für Integrale, Rotationskörper,
  Funktionsscharen, Konfidenzintervalle, Hypothesentests, Normalverteilung
  und Matrizenrechnung fehlen eigene Bestände. Auch Aufgaben zu Geraden
  und Ebenen im Raum sind eine Lücke.

Die Datenquelle [`scripts/bremen-curriculum.cjs`](scripts/bremen-curriculum.cjs)
wird als `catalog.curricula['DE-HB']` in beide Katalog-Assets gebaut.
Direktkurse und LiveEditor verwenden denselben Lehrplanfilter. Der
Browsertest `node tests/browser/bremen.cjs` prüft die Kurserzeugung,
den Fassungswechsel, die Fachrichtung, die Wahlbereiche und die
Meldung bei zu wenigen Treffern.

## Mathematik-Rahmenpläne für Mecklenburg-Vorpommern

| Schulart | Jahrgänge und Auswahl im Generator | Rahmenplan |
|---|---|---|
| Grundschule | 1–4, mit gemeinsamer Schuleingangsphase 1–2 und jahrgangsbezogen geprüften Aufgaben | [2004, S. 26–31](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/rp-mathe-gs.pdf), [2024, S. 14–70](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_AB_Ma_1-4_2024.pdf) |
| Schulartunabhängige Orientierungsstufe | 5–6, jeweils mit eigenem Themenumfang | [2020, S. 14–25, archivierte amtliche Endfassung](https://raw.githubusercontent.com/enpasos/skillpilot/main/curricula/DE/Gymnasium/input/MV/Mathematik_Orientierungsstufe_5_6_2020.pdf), [2026, S. 17–31](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_Mathematik_5-6_OS_12_2026.pdf) |
| Regionale Schule | Orientierungsstufe 5–6, Berufsreife 7–9 und Mittlere Reife 7–10 | [2019, S. 15–40](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_MA_MR_7-10.pdf), [2026, S. 17–50](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP-Mathematik-Sekundarbereich-I-RegS-2026.pdf) |
| Integrierte Gesamtschule (IGS) | Orientierungsstufe 5–6, Fachleistungsdifferenzierung 7–9, Mittlere Reife in 10 oder Einführungsphase in 10 mit anschließender Qualifikationsphase 11–12, sofern angeboten | Je nach Anspruchsebene oder Bildungsgang der Regionalschul- bzw. Gymnasialplan und in 11–12 der Oberstufenplan. [Versetzungsverordnung 2026, §§ 13–14](https://land-mv.de/sites/default/files/2026-10/2.AK_Mitteilungsblatt_7_2026.pdf#page=17) |
| Kooperative Gesamtschule (KGS) | Orientierungsstufe 5–6, Regionalschulbildungsgang 7–9/10 oder gymnasialer Bildungsgang 7–10 mit Einführungsphase in 10 und Qualifikationsphase 11–12, sofern angeboten | Regionalschul- bzw. Gymnasialplan und in 11–12 der Oberstufenplan. [Bildungsportal zu den Gesamtschulen](https://bildung-mv.de/schule/schularten/gesamtschule/) |
| Gymnasium | 7–9, Einführungsphase in 10, Qualifikationsphase 11–12 mit Grund- und Leistungskurs | [2019, S. 15–41](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_MA_AHR_7-10.pdf), [2026, S. 17–53](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP-Mathematik-Sekundarbereich-I-Gym-2026.pdf), [Qualifikationsphase 2019, S. 16–25](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_MA_SEK2.pdf) |
| Berufliches Gymnasium (Fachgymnasium) und Abendgymnasium | Einführungsphase 11 und Qualifikationsphase 12–13 mit Grund- und Leistungskurs | [Gemeinsamer Rahmenplan 2020, S. 16–34](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_MA-FG-AG.pdf) |
| Fachoberschule | 12 | [Rahmenplan 2021, S. 15–22](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/rp_2021_Mathematik_FOS.pdf), [Einführung ab 2021/22](https://www.regierung-mv.de/serviceassistent/download?id=1636818#page=6) |

Der Katalog bietet Schuljahre ab 2024/25 an. Der Grundschulrahmenplan von
2024 gilt aufwachsend ab Klasse 1. Der letzte Jahrgang nach dem früheren
Plan beendet im Sommer 2027 die Grundschule. Klasse 3 reicht im neuen Plan
bis 1.000, Klasse 4 bis 1.000.000. Schriftliche Division steht in Klasse 4
unter dem neuen Plan als Differenzierung zur Wahl. Die zugehörigen
Übungsserien werden erst bei Auswahl dieses Lernbereichs freigegeben.
[Amtliche Übersicht der Planfassungen](https://www.bildung-mv.de/unterricht/rahmenplaene/rahmenplaene-fuer-die-allgemein-bildenden-faecher/mathematik/),
[Grundschulrahmenplan 2024, S. 36–56](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_AB_Ma_1-4_2024.pdf#page=36)

Der Rahmenplan der Orientierungsstufe gilt seit 2026/27 für beide
Jahrgänge. Für die früheren Schuljahre ist die Endfassung von 2020
hinterlegt. Die amtliche Datei dieser Endfassung ist in einer öffentlich
zugänglichen Archivkopie abrufbar. Die Pläne der Regionalen Schule und
des Gymnasiums von 2026 beginnen aufwachsend in Jahrgang 7 zum
Schuljahr 2027/28. Im selben Schuljahr arbeiten 8–10 nach den früheren
Fassungen von 2019. Ab 2030/31 umfasst die Einführung die Jahrgänge 7–10
vollständig. [Einführungserlass Nr. 2, 4 und 5](https://mecklenburg-vorpommern.de/sites/default/files/2026-10/2.AK_Mitteilungsblatt_8_2026.pdf#page=6),
[Amtliche Übersicht mit Enddatum der auslaufenden Pläne](https://www.bildung-mv.de/unterricht/rahmenplaene/rahmenplaene-fuer-die-allgemein-bildenden-faecher/mathematik/)

An der Regionalen Schule und im Regionalschulbildungsgang der KGS
schaltet das MR-Profil die im jeweiligen Plan zusätzlich gekennzeichneten
Inhalte frei. In der IGS gilt derselbe Bezug für Basis- und
Erweiterungskurs, während der Gymnasialkurs den gymnasialen Rahmenplan
verwendet. Bei zwei Anspruchsebenen bündelt die untere Ebene die
Anforderungen der sonst getrennten BR- und MR-Niveaus. Ab Jahrgang 10
bestimmt der Bildungsgang den Plan. Bei der Auswahl der Lernbereiche gilt
die Reihenfolge der einzelnen Schule.
[Bildungsportal zu Aufbau und Differenzierung an Gesamtschulen](https://www.bildung-mv.de/abc-schule),
[Versetzungsverordnung, § 13](https://land-mv.de/sites/default/files/2026-10/2.AK_Mitteilungsblatt_7_2026.pdf#page=17)

Für die Qualifikationsphase stehen die Lernbereiche in beiden
Jahrgängen zur Auswahl. Die Rahmenpläne kennzeichnen Zusatzinhalte für
den Leistungskurs, etwa Kettenregel und Normalverteilung. Der gemeinsame
Mathematikplan des Fach- und Abendgymnasiums gilt für die Fachrichtungen
des Beruflichen Gymnasiums. Die Fachoberschule hat einen eigenen
fachrichtungsübergreifenden Mathematikplan für Jahrgang 12.
[Oberstufenbroschüre, S. 7](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/schule/Broschuere-zur-Oberstufen-und-Abiturpruefung.pdf#page=7),
[Mathematik Fachgymnasium und Abendgymnasium](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_MA-FG-AG.pdf),
[Mathematik Fachoberschule](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/rp_2021_Mathematik_FOS.pdf)

### Abdeckung des Aufgabenbestands in Mecklenburg-Vorpommern

- **Grundschule.** Sechs Aufgaben zum Rechnen am Zahlenstrahl für
  Jahrgang 1, zehn geprüfte Aufgaben bis Jahrgang 2 und 56 bis
  Jahrgang 4 zuzüglich der wählbaren Übungsserien zur schriftlichen Division.
  Für Messen, Geld, Zeit, frühe Geometrie, Daten und Zufall fehlen weitere
  nach Zahlenraum und Voraussetzungen geprüfte Aufgaben.
- **Orientierungsstufe und Sekundarstufe I.** Bruch- und Dezimalrechnung,
  lineare und quadratische Funktionen sind gut vertreten. Für Zinsrechnung,
  Ähnlichkeit, Strahlensätze, geometrische Abbildungen, Boxplots und die
  Arbeit mit dem modularen Mathematiksystem fehlen eigene Aufgabenbestände.
  Potenz-, Wurzel- und Exponentialfunktionen sind vor allem über einzelne
  Teilfertigkeiten wie Potenzieren und Logarithmieren abgedeckt. Die Themen-Tags
  bilden Verfahrensvarianten und die Komplexität der Anspruchsebenen nur
  teilweise ab.
- **Oberstufe und Fachoberschule.** Ableitungen, Vektoroperationen,
  bedingte Wahrscheinlichkeit und Binomialverteilung sind vertreten.
  Aufgaben zu Integralrechnung, Funktionenscharen, Matrizen, Geraden
  und Ebenen im Raum, Hypothesentests und Normalverteilung fehlen als
  eigene Bestände.

Die Datenquelle [`scripts/mecklenburg-vorpommern-curriculum.cjs`](scripts/mecklenburg-vorpommern-curriculum.cjs)
wird als `catalog.curricula['DE-MV']` in beide Katalog-Assets gebaut.
Direktkurse und LiveEditor verwenden denselben Lehrplanfilter. Der
Browsertest `node tests/browser/mecklenburg-vorpommern.cjs` prüft
die Kurserzeugung, die Fassungswechsel, die Anspruchsebenen und
Bildungsgänge sowie die Meldung bei zu wenigen Treffern.

## Mathematik-Rahmenlehrpläne für Brandenburg

| Schulform | Jahrgänge und Kurswahl |
| --- | --- |
| Grundschule | 1–6, Niveaustufen A/B in 1–2, C in 3–4 und D in 5–6 |
| Oberschule | 7–10, grundlegender Kurs bzw. EBR-Klasse und erweiterter Kurs bzw. FOR-Klasse. In Jahrgang 7 steht auch der gemeinsame Klassenverband vor der Differenzierung zur Wahl. |
| Gesamtschule | 7–10 mit Grund- und Erweiterungskurs ab Jahrgang 7, spätestens ab dem zweiten Halbjahr |
| Gesamtschule mit gymnasialer Oberstufe | 7–10 wie an der Gesamtschule, Einführungsphase in 11, Qualifikationsphase in 12–13 |
| Gymnasium | 7–10, Regelziele E/F/G/H, mit Einführungsphase in 10 und Qualifikationsphase in 11–12 |
| Berufliches Gymnasium | Einführungsphase in 11, Qualifikationsphase in 12–13 |

Der Fachteil Mathematik **2015** war ab 2017/18 unterrichtswirksam. Für das
auswählbare Übergangsschuljahr **2023/24** gilt er in den Jahrgängen **3–6
und 9–10** weiter. Die Fassung **2023** gilt in Brandenburg 2023/24 für
**1–2 und 7–8** und ab **2024/25 für 1–10**. Die Zuordnung für 2015 stützt
sich auf die amtliche Einführung und den Vergleich im Fachbrief. Die
ursprüngliche PDF-Adresse ist bibliografisch belegt. [Bildungsserver zur Einführung ab 2017/18](https://bildungsserver.berlin-brandenburg.de/mathematik/rahmenlehrplaene-und-bildungsstandards-1),
[Bibliografischer Nachweis der Ausgabe 2015](https://uni.heiko-etzold.de/stoffdidaktik/2022-23/B-vollst%C3%A4ndiges-literaturverzeichnis.html),
[Fassung 2023, Impressum und Kapitel 2–3](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/Rahmenlehrplanprojekt/amtliche_Fassung/Teil_C_Mathematik_2015_10_13_Ma_14.08.2023_Berlin_23_11.pdf#page=2),
[Fachbrief Mathematik Nr. 7, S. 9–17](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/fachbriefe_brandenburg/Mathematik/Fachbrief_Mathematik_BB_07.pdf#page=9)

Die Oberschule differenziert in Mathematik ab dem zweiten Halbjahr von
Jahrgang 7. Die grundlegende Ausrichtung umfasst A-Kurs bzw. G-Kurs und
EBR-Klasse, die erweiterte Ausrichtung B-Kurs bzw. E-Kurs und FOR-Klasse.
Die Verordnung von 2026 führt an der integrativen Oberschule die Bezeichnungen
G/E ein. A/B gelten noch in 9–10 im Schuljahr 2026/27 und in 10 im Schuljahr
2027/28. Der fachliche Bezug für die grundlegende Ausrichtung reicht in
Jahrgang 9 bis F und der für die erweiterte bis G. Jahrgang 10 reicht in
beiden Ausrichtungen bis G. Die Kurswahl der Gesamtschule berücksichtigt auch
die Durchlässigkeit zum jeweils anderen Niveau. [Sek I-V von 2007, §§ 51, 55 und 57](https://bravors.brandenburg.de/verordnungen/sek_i_v_2007),
[Sek I-V von 2026, §§ 33, 47, 51 und 59](https://bravors.brandenburg.de/verordnungen/sek_i_v),
[Niveaustufen und Abschlussbezüge, S. 18–20](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/Rahmenlehrplanprojekt/amtliche_Fassung/Teil_C_Mathematik_2015_10_13_Ma_14.08.2023_Berlin_23_11.pdf#page=18)

Leistungs- und Begabungsklassen können ab Jahrgang 5 zusätzlich
Schwerpunktunterricht anbieten. Für Mathematik stehen die gemeinsamen
Lernbereiche 5/6 in der Grundschulauswahl zur Verfügung. Die konkrete
Vertiefung richtet sich nach dem Schulprofil. [Sek I-V, §§ 31 und 47](https://bravors.brandenburg.de/verordnungen/sek_i_v)

Für Gesamtschule und Berufliches Gymnasium gilt der Oberstufenplan **2022**
in der Einführungsphase ab 2022/23. In der Qualifikationsphase gilt er ab
Eintritt **2023/24**. Ein Jahrgang im zweiten Qualifikationsjahr 2023/24
verwendet noch den Plan **2018**. Die Auswahl unterscheidet Grund- und
Leistungskurs in der Qualifikationsphase. Jahrgang 11 an Gesamtschule und
Beruflichem Gymnasium verwendet die gemeinsamen Eingangsvoraussetzungen auf
Stufe H. Die ausdrücklich ausgewiesenen Kursunterschiede im Fachplan werden
in der Qualifikationsphase berücksichtigt. Die berufsorientierten Schwerpunkte
regeln unter anderem die Wahl des zweiten Leistungskursfachs. Die
Mathematik-Aufgabenauswahl folgt an allen drei Schulformen demselben Fachplan.
[BbgSchulG § 25](https://bravors.brandenburg.de/gesetze/bbgschulg/25),
[GOSTV §§ 3, 7–9](https://bravors.brandenburg.de/verordnungen/gostv),
[Oberstufenplan 2018, S. 2 und 25–33](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/gymnasiale_oberstufe/curricula/2018/RLP_GOST_Mathematik_BB_2018.pdf#page=2),
[Oberstufenplan 2022, S. 2, 5 und 23–31](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/gymnasiale_oberstufe/curricula/2022/Teil_C_RLP_GOST_2022_Mathematik.pdf#page=2)

In jedem Jahrgang werden die bereits unterrichteten Lernbereiche ausdrücklich
ausgewählt. Die Schulart, der Kurs und die Stufenbuchstaben geben den Rahmen
vor. Die Fachkonferenzen legen die Reihenfolge innerhalb der Doppeljahrgänge
fest. Die Grundschule gleicht zusätzlich die konkreten Aufgabendateien mit
Zahlenraum und Verfahren ab. Der Übergang von der Bruchdarstellung zum
Bruchrechnen ist getrennt auswählbar. Aufgaben zu periodischen Dezimalzahlen
und Doppelbrüchen liegen außerhalb der Grundschulauswahl.
[Planungshinweise im Fachbrief Nr. 8, S. 16–17](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/fachbriefe_brandenburg/Mathematik/Fachbrief_Mathematik_BB_08.pdf#page=16)

### Abdeckung des Brandenburger Aufgabenbestands

- **Grundschule.** Der Bestand deckt vor allem Rechenaufgaben und
  Zahlendarstellungen ab. In 5–6 kommen Brüche, Dezimalzahlen, Teilbarkeit,
  schriftliche Division, grundlegende Geometrie und Spannweite hinzu. Lücken
  bestehen bei handelndem Unterrichtsmaterial, einfachen Datenerhebungen und
  Zufallsexperimenten, Geld, Zeit, Masse, Symmetrie und Körpernetzen.
- **Sekundarstufe I.** Rationale Zahlen, Terme, lineare und quadratische
  Funktionen, Gleichungssysteme, Dreieckskonstruktion und Trigonometrie sind
  vertreten. Eigene Aufgaben fehlen unter anderem zu Zinsrechnung, Maßstab
  und Ähnlichkeit, zentralen Körperberechnungen, Boxplots und Histogrammen,
  Zufallssimulationen und zur Untersuchung von Sinus- und Exponentialgraphen.
- **Oberstufe.** Ableitungen, Vektoroperationen, bedingte Wahrscheinlichkeit
  sowie Binomial- und hypergeometrische Verteilung sind vertreten. Lücken
  bestehen bei Integralrechnung, Matrizen, Funktionenscharen, analytischen
  Geraden- und Ebenenlagen, Hypothesentests und Normalverteilung. Bei
  Lagebeziehungen und Abständen decken allgemeine Tags nur Teilfertigkeiten ab.

Die länderübergreifenden Lernbereiche stehen in
[`scripts/berlin-brandenburg-mathematik.cjs`](scripts/berlin-brandenburg-mathematik.cjs).
Brandenburgs Schulformen und Geltungsregeln stehen in
[`scripts/brandenburg-curriculum.cjs`](scripts/brandenburg-curriculum.cjs).
Beide Katalog-Assets enthalten den Datensatz als `catalog.curricula['DE-BB']`.
Der Playwright-Test `node tests/browser/brandenburg.cjs` prüft Direktkurse,
LiveEditor, Fassungen, Kursniveaus, zu wenige Treffer und Bundeslandwechsel.

## Mathematik-Rahmenlehrpläne für Berlin

| Schulart | Jahrgänge und Kurswahl |
| --- | --- |
| Grundschule | 1–6, mit Aufgabenfreigaben für Schuleingangsphase, Jahrgänge 3–4 und 5–6 |
| Integrierte Sekundarschule (ISS) | 7–10, GR- und ER-Niveau, mit Oberstufe zusätzlich 11–13 |
| Gemeinschaftsschule | 1–10, GR- und ER-Niveau ab 7, mit Oberstufe zusätzlich 11–13 |
| Gymnasium | 7–12, am grundständigen Gymnasium ab 5, Einführungsphase in 10 und Qualifikationsphase in 11–12 |
| Berufliches Gymnasium | Einführungsphase in 11 und Qualifikationsphase in 12–13 |

Die **Fassung 2023** des gemeinsamen Fachteils C gilt in Berlin im Schuljahr
**2024/25 für 1–3 und 7–8** und ab **2025/26 für alle Jahrgänge 1–10**.
Im Übergangsschuljahr gilt in **4–6 und 9–10** weiter die **Fassung 2015**.
Die historische Zuordnung stützt sich auf die Berliner Fachbriefe zum
Fassungswechsel und das amtliche Impressum. [Fachbrief Mathematik Nr. 28, S. 6](https://schulportal.berlin.de/get-data/ac56bb6d-2fef-4f96-b1a8-c142aa5bf5b4/Fachbrief_Ma_28.pdf#page=6),
[Teil C Mathematik 1–10, S. 2 und 13–16](https://www.berlin.de/sen/bildung/unterricht/faecher-rahmenlehrplaene/rahmenlehrplaene/rahmenlehrplan-teil-c_mathe-1-10.pdf#page=2)

ISS und Gemeinschaftsschule differenzieren in Mathematik ab Jahrgang 7,
spätestens zum zweiten Halbjahr. In der Gemeinschaftsschule findet die
Differenzierung innerhalb der Lerngruppe statt. Der Generator bietet GR
für die BBR und eBBR sowie ER für den MSA und zur Vorbereitung auf den
Oberstufenübergang an. In 7–8 deckt GR die Stufen D/E und Teile von F ab.
ER umfasst E und ebenfalls Teile von F. In 9–10 reicht GR von F bis in
Teile von G und ER über F und G. Für bereits behandelte Inhalte der jeweils
höheren Stufe gibt es die Auswahl „Grundniveau mit bereits behandelten
Vertiefungen“. An Gymnasien sind E, F, G und H die Regelziele der Jahrgänge
7, 8, 9 und 10. Lernbereiche aus dem jeweiligen Doppeljahrgang können nach
Unterrichtsstand ausgewählt werden. [§ 27 Sek I-VO](https://schulgesetz-berlin.de/sekundarstufe-i-verordnung/paragraph-27_leistungsdifferenzierung-leistungsbewertung.php),
[Teil C Mathematik 1–10, S. 14–16](https://www.berlin.de/sen/bildung/unterricht/faecher-rahmenlehrplaene/rahmenlehrplaene/rahmenlehrplan-teil-c_mathe-1-10.pdf#page=14)

Die gemeinsame Aufgabenauswahl für Jahrgang 5–6 gilt auch am grundständigen
Gymnasium. Schnelllernerklassen bearbeiten verbindliche Inhalte in
schnellerer Folge und haben schulische Zusatzangebote. Für diese Klassen
richtet sich die Auswahl der verfügbaren Bereiche wie für andere Klassen
nach den tatsächlich unterrichteten Inhalten. Grundschulaufgaben werden
zusätzlich nach dem Zahlenraum, den Rechenverfahren und ihren Voraussetzungen
geprüft. In Jahrgang 6 steht eine kleine Auswahl zum Darstellungswechsel
zwischen Bruch, Dezimalzahl und Prozent als Vertiefung zur Verfügung.
[Berliner Schulsystem](https://www.berlin.de/sen/bildung/schule/bildungswege/berliner-schulsystem/),
[Schnelllernerklassen](https://www.berlin.de/sen/bildung/schule/foerderung/begabungsfoerderung/schnelllerner/),
[Teil C Mathematik 1–10, S. 14 und 40–41](https://www.berlin.de/sen/bildung/unterricht/faecher-rahmenlehrplaene/rahmenlehrplaene/rahmenlehrplan-teil-c_mathe-1-10.pdf#page=40)

Der Berliner **Fachteil C Mathematik von 2014** ist in der **Ausgabe 2022**
mit den Teilen A und B verknüpft. Diese gelten für die Einführungsphase
seit 2022/23 und für die Qualifikationsphase seit 2023/24. Für die
Qualifikationsphase unterscheidet der Generator Grund- und Leistungskurs.
Das erste Qualifikationsjahr enthält Differentialrechnung in Q1 und
Integralrechnung sowie Stochastik in Q2. Im zweiten folgen analytische
Geometrie in Q3 und unter anderem die Binomialverteilung in Q4.
Aufgaben zur Quotientenregel, zu weiterführenden Ableitungen und
gebrochenrationalen Funktionen werden beim zugehörigen LK-Lernbereich
freigegeben. Die Fachrichtungen am Beruflichen Gymnasium beeinflussen
die Fächerkombinationen. Für die Mathematik-Aufgabenauswahl gilt der
Berliner Fachteil C mit Grund- und Leistungskurs. [Teil C der gymnasialen Oberstufe, S. 2 und 24–31](https://www.berlin.de/sen/bildung/unterricht/faecher-rahmenlehrplaene/rahmenlehrplaene/rahmenlehrplan-mathematik_go-teil-c.pdf),
[Auf Kurs zum Abitur, S. 11 und 28](https://www.berlin.de/sen/bildung/schule/bildungswege/gymnasium/broschuere-auf-kurs-zum-abitur.pdf),
[Ausführungsvorschriften zu Prüfungen, Fachrichtungen am beruflichen Gymnasium](https://www.berlin.de/sen/bildung/schule/rechtsvorschriften/av-pruefungen.pdf#page=184)

### Abdeckung des Berliner Aufgabenbestands

- **Grundschule.** Zahlenstrahl und Grundrechenarten sind vertreten. In
  5–6 kommen Brüche, Dezimalzahlen, Teilbarkeit, schriftliche Division,
  Winkel und einfache Größenberechnungen hinzu. Lücken bestehen bei
  frühen Datenerhebungen, Zufallsexperimenten, Geld, Zeit, Masse, Symmetrie
  und Körpernetzen.
- **Sekundarstufe I.** Rationale Zahlen, Terme, lineare und quadratische
  Funktionen, Gleichungssysteme, Dreieckskonstruktion und Trigonometrie
  sind vertreten. Eigene Aufgaben fehlen unter anderem zu Zinsrechnung,
  Maßstab und Ähnlichkeit, Boxplots und Histogrammen, Zufallssimulationen
  und zur Untersuchung von Sinus- und Exponentialgraphen.
- **Oberstufe.** Der Bestand enthält Aufgaben zu Ableitungen, grundlegenden
  Vektoroperationen, bedingter Wahrscheinlichkeit und Binomialverteilung.
  Es fehlen unter anderem Aufgaben zu Integralrechnung, Funktionenscharen,
  Geraden- und Ebenenlagen im Raum, Hypothesentests und Normalverteilung.

Die gemeinsamen Lernbereiche kommen aus
[`scripts/berlin-brandenburg-mathematik.cjs`](scripts/berlin-brandenburg-mathematik.cjs).
[`scripts/berlin-curriculum.cjs`](scripts/berlin-curriculum.cjs) ergänzt die
Berliner Schularten, Geltungszeiten und Oberstufenthemen. Berlin wird in
beiden Katalog-Assets als `catalog.curricula['DE-BE']` veröffentlicht.
Der Playwright-Test `node tests/browser/berlin.cjs` prüft Direktkurse,
LiveEditor, Fassungen, Niveauwechsel und Treffermeldungen.

## Mathematik-Fachlehrpläne für Sachsen-Anhalt

| Schulform | Jahrgänge und Bildungsgänge |
| --- | --- |
| Grundschule | 1–4, mit Schuleingangsphase und Doppeljahrgang 3–4 |
| Sekundarschule | Gemeinsam in 5–6, abschlussbezogener Unterricht in 7–9 für den Hauptschulabschluss und in 7–10 für den Realschulabschluss |
| Gemeinschaftsschule | Gemeinsam in 5–8, gymnasial orientierte Mathematikangebote in 7–8, Haupt-, Realschul- oder Gymnasialzweig ab 9. Modell für eine eigene Oberstufe in 11–13, sofern eingerichtet. |
| Integrierte Gesamtschule (IGS) | Gemeinsam in 5–6, G- und E-Kurse in 7–9, Unterricht zum Realschulabschluss in 10, Einführungsphase in 11 und Qualifikationsphase in 12–13. Ein gegebenenfalls eingerichteter Gymnasialzweig führt über Jahrgang 10 als Einführungsphase zum Abitur in 12. |
| Kooperative Gesamtschule (KGS) | Sekundarschulzweig in 5–10 und Gymnasialzweig in 5–12 mit Einführungsphase in 10 |
| Gymnasium | 5–12, Einführungsphase in 10 und Qualifikationsphase in 11–12 |
| Berufliches Gymnasium | Einführungsphase in 11 und Qualifikationsphase in 12–13 |

Der Schuljahreswähler beginnt bei **2024/25**. Der Mathematik-Fachlehrplan
**2019** für die Grundschule gilt im auswählbaren Zeitraum bis
**2025/26**. Am **1. August 2026** trat die neue Fassung in allen vier
Jahrgängen in Kraft. Die Freigabelisten berücksichtigen den Zahlenraum
und die tatsächlichen Rechenverfahren der Aufgabendateien. In der neuen
Fassung ist schriftliche Division für einfache Aufgaben vorgesehen. Die
Auswahl hierfür umfasst Aufgaben mit einstelligem Divisor und schließt
die Dateien mit größeren Dividenden aus der Auswahl der Fassung 2019 aus.
[Grundschulplan 2019, S. 6–15](https://www.bildung-lsa.de/files/7c5f6ff122fa27b7eb9822ab54ee6396/lp_gs_mathe_01_08_2019.pdf),
[Grundschulplan 2026, S. 23](https://www.bildung-lsa.de/files/7c5f6ff122fa27b7eb9822ab54ee6396/FLP_GS_Mathe_LT_01082026.pdf#page=23),
[Bildungsserver zur Inkraftsetzung](https://www.bildung-lsa.de/informationsportal/unterricht/grundschule/schulformbezogene_informationen/lehrplan.html)

Für die Sekundarschule ist im Schuljahr **2026/27** der Fachlehrplan
**2019** ausgewiesen. LISA kündigt eine Neufassung für **2027/28** an.
Bis Lehrplan und Inkraftsetzung veröffentlicht sind, bleibt die Fassung
2019 im Generator ausgewählt. Die Zuordnung unterscheidet den gemeinsamen
Doppeljahrgang 5–6, die beiden Abschlusswege in 7–8 sowie Jahrgang 9 im
Hauptschulzweig und 9–10 im Realschulzweig. [Fachlehrplan Sekundarschule 2019, S. 19–61](https://www.bildung-lsa.de/files/164f3f97e3adf65ff6f44685dd9e1ced/lp_sks_mathe_01_08_2019.pdf),
[Geltende Lehrpläne für 2026/27, Anlage 2](https://recht.nulegal.eu/verwaltungsvorschriften/lehrplaene-rahmenrichtlinien-curricula-rahmenlehrplaene-2026),
[LISA zur angekündigten Neufassung](https://lisa.sachsen-anhalt.de/news-modul/news-details?tx_news_pi1%5Bnews%5D=2306546)

Die Gemeinschaftsschule orientiert sich am Sekundarschullehrplan. Die
gymnasial orientierte Auswahl in 7–8 ergänzt unter anderem Ungleichungen,
Ähnlichkeit und mehrstufige Zufallsversuche. Für den Gymnasialzweig ab 9
gelten die Fachlehrpläne des Gymnasiums. Findet die Oberstufe bei einem
Kooperationspartner statt, bestimmt dessen Schulform den Weg zum Abitur.
Für die KGS gelten die Vorgaben des ausgewählten Sekundar- oder
Gymnasialzweigs. [Fachliche Orientierung Mathematik an Gemeinschaftsschulen](https://www.bildung-lsa.de/files/0cf06e8b1aa571c799b255202ea18103/Fachliche_Orientierung_Mathe.pdf),
[Schulgesetz, § 5b](https://www.landesrecht.online/ST/SchulG/5b),
[Unterrichtsorganisation an Gesamtschulen](https://mb.sachsen-anhalt.de/fileadmin/Bibliothek/Landesjournal/Bildung_und_Wissenschaft/Erlasse/Unterrichtsorganisation_an_den_Gesamtschulen.pdf)

Für die G- und E-Kurse an der IGS stützt sich die Themenauswahl auf die
abschlussbezogenen Schwerpunkte der Sekundarschule. Der E-Kurs bietet
zusätzlich bereits behandelte Vertiefungen aus den Fachlehrplänen von
Sekundarschule und Gymnasium. Die Schulen legen die Differenzierung
innerhalb des Rahmens fest. In Jahrgang 10 orientieren sich auch gesonderte
Lerngruppen am Realschulabschluss. [Versetzungsverordnung, §§ 8–9](https://www.mb.sachsen-anhalt.de/fileadmin/Bibliothek/Landesjournal/Bildung_und_Wissenschaft/Versetzungsverordnung.pdf#page=5),
[Gesamtschulerlass, Nr. 4.4 und 6](https://mb.sachsen-anhalt.de/fileadmin/Bibliothek/Landesjournal/Bildung_und_Wissenschaft/Erlasse/Unterrichtsorganisation_an_den_Gesamtschulen.pdf)

Die Fachlehrpläne für Gymnasium und Berufliches Gymnasium liegen in der
Fassung vom **1. August 2022** vor. Gymnasiale Sekundarstufe I und
Einführungsphase verwenden diese Fassung seit 2022/23. In der
Qualifikationsphase gilt sie für die Kohorten ab der Einführungsphase
2022/23. Der früheste im Generator wählbare Jahrgang der Qualifikationsphase
2024/25 fällt in diesen Geltungsbereich.
In beiden Jahren der Qualifikationsphase sind die Themen des jeweiligen
Doppeljahrgangs nach Unterrichtsstand wählbar. Im erhöhten
Anforderungsniveau kommen unter anderem Kettenregel, Funktionenscharen und
Normalverteilung hinzu. Der eigene Fachlehrplan am Beruflichen Gymnasium
enthält im Jahrgang 11 zusätzlich einen Schwerpunkt zu Termen,
Gleichungen und Ungleichungen. Die beruflichen Fachrichtungen teilen die
allgemeinbildenden Mathematikanforderungen. [Fachlehrplan Gymnasium 2022, S. 33–70](https://www.bildung-lsa.de/files/b45de329c361a40a2f0a7211902d5815/FLP_Mathe_Gym_010822_swd.pdf),
[Fachlehrplan Berufliches Gymnasium 2022, S. 27–47](https://www.bildung-lsa.de/files/308f909353050418d21ccd637b6a40c0/FLP_Mathe_BGym_010822_swd.pdf),
[Geltungsregeln des Gymnasiums](https://www.bildung-lsa.de/informationsportal/unterricht/gymnasium/schulformbezogene_informationen/lehrplan.htm),
[Berufliches Gymnasium und Fachrichtungen](https://mb.sachsen-anhalt.de/themen/schulsystem/berufsbildendes-schulwesen/page/berufliches-gymnasium)

### Abdeckung des Aufgabenbestands in Sachsen-Anhalt

- **Grundschule.** Zahlenstrahl, Grundrechenarten, schriftliche
  Rechenverfahren sowie Flächen- und Umfangsbestimmung sind vertreten.
  Geeignete Dateien fehlen unter anderem zu einfachen Datenerhebungen,
  Musterfolgen, Symmetrie, Geld, Zeit, Masse und einfachen
  Teilbarkeitsaufgaben. Die vorhandenen Aufgaben zum ggT und kgV werden
  dem weiterführenden Unterricht zugeordnet.
- **Sekundarstufe I.** Dezimal- und Bruchrechnung, Prozentrechnung, Terme,
  Gleichungssysteme, lineare und quadratische Funktionen sowie
  Dreiecksgeometrie sind vertreten. Lücken bestehen bei Zinsen, Maßstab
  und Ähnlichkeit, Körperdarstellung und Körperberechnung, Diagrammformen,
  Sinus- und Wachstumsgraphen und vernetzten Aufgabenpraktika.
- **Oberstufe.** Ableitungen, grundlegende Vektoroperationen, bedingte
  Wahrscheinlichkeit und Binomialverteilung sind vertreten. Analytische
  Kreisgleichungen, Integralrechnung, Funktionenscharen, Konfidenzintervalle,
  Normalverteilung und Hypothesentests haben keinen eigenen passenden
  Aufgabenbestand.

Die Datenquelle [`scripts/sachsen-anhalt-curriculum.cjs`](scripts/sachsen-anhalt-curriculum.cjs)
wird als `catalog.curricula['DE-ST']` in beide Katalog-Assets gebaut.
Direktkurse und LiveEditor verwenden denselben Lehrplanfilter. Der
Playwright-Test `node tests/browser/sachsen-anhalt.cjs` prüft
Schulzweige, Einführungsphasen, den Grundschulwechsel und Treffermeldungen.

## Mathematik-Lehrpläne für Thüringen

| Schulart | Jahrgänge und Auswahl im Generator |
| --- | --- |
| Grundschule | 1–4, mit Schuleingangsphase und Doppeljahrgang 3–4 |
| Regelschule | Gemeinsam in 5–6, ab Klasse 7 Kurs I zum Hauptschulabschluss oder Kurs II zum Realschulabschluss. Klasse 10 führt zum Realschulabschluss. |
| Thüringer Gemeinschaftsschule | 1–10 mit Anspruchsebenen I–III ab Klasse 7 und abschlussbezogener Auswahl ab Klasse 9. Klasse 10 bietet die Ebenen II und III an. Bei eigener Oberstufe liegt die Einführungsphase in Klasse 10 auf Ebene III und die Qualifikationsphase in 11–12. |
| Integrative Gesamtschule (IGS) | 5–10 mit Fachleistungskursen ab Klasse 7. Kurs III bzw. die G-Klasse ist dort wählbar, wo die Schule dieses Angebot eingerichtet hat. Einführungsphase in 11 und Qualifikationsphase in 12–13. |
| Kooperative Gesamtschule (KGS) | Regelschulzweig 5–10 oder Gymnasialzweig 5–12 mit Einführungsphase in 10 und Qualifikationsphase in 11–12 |
| Gymnasium | 5–12, Einführungsphase in 10 und Qualifikationsphase in 11–12 |
| Berufliches Gymnasium | Einführungsphase in 11 und Qualifikationsphase in 12–13 |

Der gesonderte Einstieg in **11S** ist im Gymnasium, in der
Gemeinschaftsschule mit Oberstufe und im Gymnasialzweig der KGS
auswählbar, sofern er eingerichtet ist. Nach 11S folgt im Generator
die Qualifikationsphase des regulären gymnasialen Bildungsgangs. Die
Qualifikationsphasen bieten das grundlegende (gA) und das erhöhte
Anforderungsniveau (eA). [Thüringer Schulgesetz](https://bildung.thueringen.de/fileadmin/ministerium/publikationen/thueringer_schulgesetz.pdf#page=12),
[ThürSchulO § 45 für die Regelschule](https://www.landesrecht.online/TH/Th%C3%BCrSchulO/45),
[Schulordnung zur Gemeinschaftsschule](https://www.landesrecht.online/TH/Th%C3%BCrSchulO/147a),
[Regelungen zur KGS und IGS, §§ 148–149](https://parldok.thueringer-landtag.de/ParlDok/dokument/99106/gesetz_und_verordnungsblatt_nr_10_2024.pdf#page=44),
[Aufbau der gymnasialen Oberstufe](https://bildung.thueringen.de/fileadmin/ministerium/publikationen/gymnasiale_oberstufe.pdf#page=10)

### Fassungen und Geltung

| Bereich | Auswahl nach Schuljahr und Klasse |
| --- | --- |
| Grundschule | **2010** bis zur jeweiligen Umstellung. Die **Erprobungsfassung 2026** gilt ab **2026/27** in Klasse 1 und 3 und ab **2027/28** auch in Klasse 2 und 4. [Fassung 2010](https://www.schulportal-thueringen.de/media/detail?tspi=1262), [Fassung 2026](https://www.schulportal-thueringen.de/web/guest/media/detail?tspi=20583) |
| Regelschule, Gemeinschaftsschule, Gesamtschulen und Gymnasium bis Klasse 10 | Die **Erprobungsfassungen 2026** gelten ab **2026/27** in 5–7, ab **2027/28** auch in 8, ab **2028/29** auch in 9 und ab **2029/30** auch in 10. Die Vorgänger sind der Regelschulplan **2011**, der Gymnasialplan **2018** (in Kraft ab **2019/20**) und der Entwurf **2025** für Gymnasium 5–6 im Schuljahr 2025/26. [Regelschulplan 2011](https://www.schulportal-thueringen.de/media/detail?tspi=1386), [Regelschulplan 2026](https://www.schulportal-thueringen.de/media/detail?tspi=20531), [Gemeinschaftsschulplan 2026](https://www.schulportal-thueringen.de/mint_unterricht/mathematik/lehrplan_tgs), [Gymnasialpläne 2018 und 2025 samt Inkraftsetzung](https://www.schulportal-thueringen.de/lehrplaene/gymnasium), [Gymnasialplan 2026](https://www.schulportal-thueringen.de/media/detail?tspi=20558), [Übersicht zur jahrgangsweisen Einführung](https://geschichtedermathematik.de/lehrplan-mathe-thueringen/) |
| Allgemeinbildende Qualifikationsphase | Der Gymnasialplan **2018/19** wird im Schuljahr **2025/26** in beiden Jahren der Qualifikationsphase durch den **Entwurf 2025** abgelöst. Ab **2026/27** wird die **Erprobungsfassung 2026** verwendet. Die IGS verwendet die Inhalte der gymnasialen Qualifikationsphase in 12–13. [Übersicht des Thüringer Schulportals](https://www.schulportal-thueringen.de/lehrplaene/gymnasium), [Entwurf 2025](https://www.schulportal-thueringen.de/media/detail?tspi=18835), [Einführung der Erprobungsfassung](https://geschichtedermathematik.de/lehrplan-mathe-thueringen/) |
| Berufliches Gymnasium | Das Schulportal verweist für alle Fachrichtungen auf den gemeinsamen Mathematikplan ab **2019/20**. In der Qualifikationsphase 12–13 gilt laut Fachübersicht ab **2025/26** der **Entwurf 2025**. Für Jahrgang 11 gilt im Katalog weiter die Fassung ab 2019/20. Eine Übernahme der Erprobungsfassung 2026 für das Berufliche Gymnasium bleibt bis zur Bestätigung in der Fachübersicht offen. [Fachübersicht Berufliches Gymnasium](https://www.schulportal-thueringen.de/lehrplaene/berufsbildende_schulen/berufliches_gymnasium) |

Für die Sekundarstufe I der IGS gilt der Regelschullehrplan als
Grundlage. Kurs III ergänzt gymnasial orientierte Inhalte gemäß § 149.
An der KGS bestimmt der gewählte Schulzweig den Lehrplan. In der
Gemeinschaftsschule verwendet der Generator für die Übergangsjahrgänge
den Regelschulplan mit gymnasialen Vertiefungen für Ebene III. Die
Themenzuordnung folgt den amtlichen Fachdokumenten und den
veröffentlichten Übersichten zur Einführung. [Unterrichtsorganisation an IGS und KGS, §§ 148–149](https://parldok.thueringer-landtag.de/ParlDok/dokument/99106/gesetz_und_verordnungsblatt_nr_10_2024.pdf#page=44),
[Anspruchsebenen an Gemeinschaftsschulen](https://bildung.thueringen.de/fileadmin/bildung/schularten/gemeinschaftsschule/2024-05-23_TGS_Empfehlung_Klassenkonferenz_7_8.pdf#page=1),
[Thüringer Lehrpläne, Übersicht zur Einführung](https://geschichtedermathematik.de/lehrplan-mathe-thueringen/)

### Aufgabenauswahl und Abdeckung

Die Auswahl beginnt im Schuljahr 2024/25. Innerhalb eines amtlichen
Doppeljahrgangs oder einer Qualifikationsphase wählen Nutzer die bereits
behandelten Lernbereiche. Die Grundschulauswahl verwendet geprüfte
Aufgaben-IDs, damit Zahlenraum, Rechenverfahren und mathematische
Voraussetzungen zur Klassenstufe passen. In den weiterführenden Klassen
muss eine Aufgabe mindestens ein zum ausgewählten Lernbereich gehörendes
Hauptthema abdecken. Weitere Tags können passende Voraussetzungen
beschreiben. Die beiden Kurswege nutzen dieselbe Auswahl.

- **Grundschule.** Zahlenstrahl, einfache Rechenmauern, schriftliche
  Verfahren, additive Muster auf dem Hunderterfeld und Arbeiten mit
  Einheitsflächen sind vertreten. Lücken bestehen beim Einmaleins für
  die Schuleingangsphase, bei Geld, Uhrzeit und Kalender, Lageplänen,
  Körperdarstellungen, Tabellen und einfachen Zufallsexperimenten.
- **Sekundarstufe I.** Bruch- und Dezimalrechnung, Prozentrechnung,
  Terme, lineare und quadratische Funktionen sowie ausgewählte
  Wahrscheinlichkeitsaufgaben sind vertreten. Bestand fehlt unter
  anderem für reine Pythagoras-Aufgaben in 7–8, direkte Proportionalität
  ohne vorausgesetzte Antiproportionalität, Zinsrechnung, Strahlensätze
  und periodische Funktionen. Vorhandene vernetzte Pythagoras-Aufgaben
  setzen unter anderem quadratische Funktionen voraus.
- **Oberstufe.** Ableitungen, grundlegende Vektorrechnung und
  Binomialverteilung sind vertreten. Lücken bleiben bei Integralrechnung,
  Extremalproblemen und Rekonstruktion, Geraden und Ebenen im Raum,
  Funktionenscharen, Rotationskörpern, Normalverteilung sowie Prognose-
  und Konfidenzintervallen.

Die Daten stehen in [scripts/thueringen-curriculum.cjs](scripts/thueringen-curriculum.cjs)
und werden als `catalog.curricula['DE-TH']` in beide Katalogdateien
geschrieben. Der Playwright-Test
`node tests/browser/thueringen.cjs` prüft sieben Direktkurse, die
Übergabe an den LiveEditor, Fassungswechsel, Schulzweige, Niveaus und
Treffermeldungen.

## Mathematik-Kerncurricula für Hessen

| Schulform | Jahrgänge und Auswahl im Generator |
| --- | --- |
| Grundschule | 1–4, mit Auswahl nach Lernstand innerhalb der Schuleingangsphase und der Jahrgänge 3–4 |
| Hauptschule | 5–9 zum Hauptschulabschluss und, sofern angeboten, Jahrgang 10 zum mittleren Abschluss mit dem Kerncurriculum der Realschule |
| Realschule | 5–10 zum mittleren Abschluss |
| Verbundene Haupt- und Realschule | Haupt- und Realschulzweig, gemeinsame Förderstufe in 5–6 sowie schulzweigübergreifender Unterricht bis 7, sofern eingerichtet |
| Mittelstufenschule | Gemeinsame Aufbaustufe in 5–6 oder 5–7, differenzierte Aufbaustufe ab 6, praxisorientierter Bildungsgang bis 9 und mittlerer Bildungsgang bis 10 |
| Integrierte Gesamtschule (IGS) | 5–10 mit G-/E- oder A-/B-/C-Anspruchsebenen in Kursen oder binnendifferenziert. Abschlussbezogene Klassen in 9–10 entsprechend ihrem Bildungsgang. Eigene Oberstufe in 11–13, sofern eingerichtet. |
| Kooperative Gesamtschule (KGS) | Förderstufe in 5–6, Hauptschulzweig 5–9, Realschulzweig 5–10 und Gymnasialzweig in G8 oder G9 |
| Gymnasium | G8 mit Einführungsphase in 10 und Qualifikationsphase in 11–12, G9 mit Einführungsphase in 11 und Qualifikationsphase in 12–13 |
| Berufliches Gymnasium | Fachrichtungsübergreifendes KCGO Mathematik mit Einführungsphase in 11 und Qualifikationsphase in 12–13 |

Die IGS verwendet die drei Kerncurricula der Sekundarstufe I als Basis
für die gestuften Themenangebote. Die Auswahl der Anspruchsebene richtet
sich nach der Einstufung der Schule. Als regulärer Beginn der
Fachleistungsdifferenzierung ist Jahrgang 7 voreingestellt. Je nach
Schulbeschluss kann sie ab dem zweiten Halbjahr von Jahrgang 5 früher
beginnen oder auf Jahrgang 8 verschoben werden. Beim Beginn im zweiten
Halbjahr kann die Auswahl für beide Halbjahre des Einstiegsjahrgangs
getrennt getroffen werden. [§ 27 HSchG](https://landesgesetze.online/HE/HSchG/27),
[§ 34 VOBGM](https://recht.nulegal.eu/landesrecht/hessen/72-170/34),
[§ 25 VOBGM für das zehnte Hauptschuljahr](https://recht.nulegal.eu/landesrecht/hessen/72-170/25),
[Organisation der Mittelstufenschule](https://kultus.hessen.de/schulsystem/schulformen-und-bildungsgaenge/mittelstufenschule-0),
[Organisationsformen der Gesamtschule](https://kultus.hessen.de/schulsystem/gesamtschule),
[G8 und G9](https://kultus.hessen.de/Schulsystem/Schulformen-und-Bildungsgaenge/Gymnasium/G8-und-G9)

### Fassungen und Halbjahre

Die Kerncurricula von **2011** geben in der Primarstufe und Sekundarstufe I
verbindliche Kompetenzen und Inhaltsfelder vor. Die Orientierung für
Klasse 2 und 4 in der Primarstufe und die Schwerpunkte der Doppeljahrgänge
5–6 und 7–8 in der Sekundarstufe I dienen als Bezugsrahmen für die
Themenwahl. Schulen konkretisieren die Reihenfolge im Schulcurriculum.
Die ergänzenden Lehrpläne gelten laut Ministerium dort, wo die Schule
kein Schulcurriculum beschlossen hat. Im Generator werden die bereits
behandelten Themen innerhalb des angebotenen Rahmens ausgewählt.
[Primarstufe (2011), S. 18–21](https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-06/kc_mathematik_prst_2011.pdf#page=18),
[Hauptschule (2011), S. 25–28](https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-07/kerncurriculum_mathematik_hauptschule.pdf#page=25),
[Realschule (2011), S. 26–29](https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-07/kerncurriculum_mathematik_realschule.pdf#page=26),
[Gymnasium Sekundarstufe I (2011), S. 26–29](https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-07/kerncurriculum_mathematik_gymnasium.pdf#page=26),
[Geltung der ergänzenden Lehrpläne](https://kultus.hessen.de/Unterricht/Kerncurricula-und-Lehrplaene/Lehrplaene)

In der Oberstufe beginnt die Auswahl im Schuljahr **2024/25**. Für die
Einführungsphase dieses Schuljahrs gilt im ersten Halbjahr die Ausgabe
**2016** und ab dem zweiten Halbjahr die Ausgabe **2024**. Frühere
Eintrittskohorten bleiben bis zum Ende ihrer Qualifikationsphase bei der
Ausgabe 2016. Damit verwendet der Generator im Schuljahr **2025/26** für
**Q1/Q2** die Ausgabe 2024 und für **Q3/Q4** die Ausgabe 2016. Ab
**2026/27** verwendet auch Q3/Q4 die Ausgabe 2024. Im Beruflichen
Gymnasium gilt dieselbe Regelung für Mathematik. [Verordnung vom 5. November 2024, Übergangsregelung auf S. 2](https://verkuendung.hessen.de/sites/verkuendung.hessen.de/files/veroeffentlichungsplattform_plugin/published/515/GVBl_2024_Nr_62_Regelungstext.pdf#page=2),
[Kultusministerium zu den KCGO und Landesabitur 2027](https://kultus.hessen.de/unterricht/kerncurricula-und-lehrplaene/kerncurricula/kerncurricula-fuer-die-gymnasiale-oberstufe-kcgo),
[Allgemeinbildende Fächer am Beruflichen Gymnasium](https://kultus.hessen.de/unterricht/kerncurricula-und-lehrplaene/kerncurricula/berufliches-gymnasium-ab-schuljahr-202425-kerncurricula)

| Halbjahr | Ausgabe 2016 | Ausgabe 2024 |
| --- | --- | --- |
| Einführungsphase | E.1–E.6 sind verbindlich, E.7–E.8 sind Wahlthemenfelder. | E.1–E.5 sind verbindlich, E.6–E.7 sind Wahlthemenfelder. Teile von E.4 oder E.5 können nach Q1 verschoben werden. |
| Q1 | Analysis mit Integralrechnung und Vertiefung. Die Erlasse 2025 und 2026 führen zusätzlich Q1.4 Funktionenscharen für beide Niveaus. | Analysis mit Integralrechnung und Vertiefung als verbindliche Themenfelder. Integrationsmethoden und gewöhnliche Differentialgleichungen sind Wahlthemenfelder. |
| Q2 | Lineare Gleichungssysteme, Vektoren, Geraden und Ebenen. Die Erlasse 2025 und 2026 führen zusätzlich Q2.6 im Grundkurs und Q2.4 im Leistungskurs. | Vertiefung der Analysis, Vektoren sowie Geraden und Ebenen sind verbindlich. Matrizen zur Beschreibung von Prozessen oder Abbildungen sind Wahlthemenfelder. |
| Q3 | Grundlagen, Wahrscheinlichkeitsberechnung und Verteilungen. Die Erlasse 2025 und 2026 führen zusätzlich Hypothesentests (Q3.4). | Grundlagen und Verteilungen in beiden Niveaus, Hypothesentests (Q3.3) im Leistungskurs verbindlich. Im Grundkurs sind Hypothesentests ein Wahlthemenfeld. |
| Q4 | Auswahl eines prozessbezogenen Feldes sowie eines inhaltsbezogenen oder eines zuvor für das Abitur nicht festgelegten Feldes. | Funktionenscharen (Q4.1) sind verbindlich. Problemlösen und Argumentieren sowie komplexe Zahlen sind Wahlthemenfelder. |

Die Einführungsphase hat über beide Halbjahre gemeinsame Themenfelder.
In der Qualifikationsphase unterscheiden sich die Themen nach Halbjahr
und nach Grund- oder Leistungskurs. Die Ausgabe 2024 erlaubt Teile
jeweils eines Themenfelds zwischen benachbarten Q-Halbjahren. Im Generator
lassen sich dazu ausdrücklich als verschoben gekennzeichnete Teilinhalte
auswählen. Die Prüfungsfestlegungen für die Ausgabe 2016 sind bei den
betroffenen Themenfeldern berücksichtigt. [KCGO Mathematik 2016, S. 22–25](https://kultus.hessen.de/sites/kultus.hessen.de/files/2024-11/kcgo-mathematik_2016.pdf#page=24),
[KCGO Mathematik 2024, S. 25–28](https://kultus.hessen.de/sites/kultus.hessen.de/files/2025-10/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf#page=27),
[Abiturerlass 2025, Mathematik](https://kultus.hessen.de/sites/kultus.hessen.de/files/2023-06/la25-abiturerlass.pdf#page=78),
[Abiturerlass 2026, Mathematik](https://kultus.hessen.de/sites/kultus.hessen.de/files/2024-06/la26-abiturerlass.pdf#page=79)

### Aufgabenbestand und Abnahme

- **Grundschule.** Zahlenstrahl, einfache Rechenmauern, schriftliche
  Verfahren, das Hunderterfeld und Einheitsflächen sind vertreten.
  Geprüfte Aufgaben-IDs beschränken den Zahlenraum und die vorausgesetzten
  Verfahren. Lücken bestehen unter anderem beim frühen Einmaleins, bei
  Geld und Zeit, Körperdarstellungen, Tabellen und einfachen Zufallsexperimenten.
- **Sekundarstufe I.** Bruch- und Dezimalrechnung, Prozentrechnung, Terme,
  Funktionen und einfache Wahrscheinlichkeitsaufgaben sind vertreten.
  Passende Aufgaben fehlen unter anderem zur Zinsrechnung, zu Strahlensätzen,
  zu isolierten Anwendungen des Satzes des Pythagoras und zu Exponentialfunktionen.
- **Oberstufe.** Ableitungen, grundlegende Vektorrechnung, bedingte
  Wahrscheinlichkeit und Binomialverteilung sind vertreten. Lücken bestehen
  unter anderem bei Integralrechnung, Funktionenscharen, Geraden und Ebenen
  im Raum, Matrizen, Normalverteilung, Hypothesentests und Konfidenzintervallen.

Die Daten stehen in [scripts/hessen-curriculum.cjs](scripts/hessen-curriculum.cjs)
und werden als `catalog.curricula['DE-HE']` in beide Katalogdateien
geschrieben. Direktkurs und LiveEditor verwenden denselben Filter.
`node tests/browser/hessen.cjs` prüft neun Direktkurse, den LiveEditor,
Fassungs- und Bundeslandwechsel sowie Fälle mit null und zu wenigen Treffern.

## Mathematik-Lehrpläne für Nordrhein-Westfalen

| Schulform | Klassen und Auswahl im Generator |
| --- | --- |
| Grundschule | 1–4 mit Übungen für den jeweiligen Lernstand in der Schuleingangsphase und in 3–4 |
| Hauptschule | 5–9 mit G- und E-Kursen ab Klasse 7, Klasse 10 Typ A zum EESA und Typ B zum MSA |
| Realschule | 5–10 zum MSA |
| Sekundarschule | 5–10, integriert mit G- und E-Anspruchsebene, teilintegriert mit G- und E-Kursen und kooperativ mit zwei oder drei Bildungsgängen |
| Gesamtschule | 5–10 mit G- und E-Anspruchsebene ab Klasse 7, bei eingerichteter Oberstufe EF in 11 und Q1/Q2 in 12–13 |
| Gymnasium | G8 mit EF in 10 und Q1/Q2 in 11–12, G9 mit EF in 11 und Q1/Q2 in 12–13 |
| Berufliches Gymnasium | EF in 11 und Q1/Q2 in 12–13, Fachbereich und Kursart nach Anlage D |

An kooperativen Sekundarschulen gilt in 5–6 der Kernlehrplan der Gesamtschule.
Ab Klasse 7 orientieren sich die beiden Anspruchsebenen am Gesamtschulplan.
Bei drei getrennten Bildungsgängen gilt der Plan der jeweiligen Bezugsschulform.
Die Aufgabenauswahl bildet die Anforderungen für den Ersten Schulabschluss
(ESA), den Erweiterten Ersten Schulabschluss (EESA) und den Mittleren Schulabschluss
(MSA) über Bildungsgang, Jahrgang und Anspruchsebene ab. Die Berechtigung für
die gymnasiale Oberstufe richtet sich nach den schulrechtlichen Leistungsbedingungen.
[APO-S I, §§ 14, 19–20 und 39–43](https://bass.schule.nrw/12691.htm),
[Kernlehrpläne der Sekundarschule](https://bass.schule.nrw/19659.htm)

### Fassungen und Übergänge

| Bereich | Auswahl der Fassung |
| --- | --- |
| Grundschule | **2021** für Einschulungen ab 2022/23. In den übrigen Klassen des Übergangs gilt **2008**. Seit 2025/26 verwenden alle vier Klassen die Ausgabe 2021. [Einführungserlass](https://bass.schule.nrw/19449.htm), [Mathematikplan 2021, S. 72–98](https://lehrplannavigator.nrw.de/system/files/media/document/file/ps_lp_sammelband_2021_08_02.pdf#page=72) |
| Hauptschule, Realschule, Gesamt- und Sekundarschule | **2022** für Eintritte in Klasse 5 ab 2022/23. Im Schuljahr 2026/27 gelten für Klasse 10 noch **2011** an der Hauptschule und **2004** in den anderen betroffenen Bildungsgängen. Seit 2027/28 reicht die neue Fassung bis Klasse 10. [Hauptschule](https://bass.schule.nrw/19656.htm), [Realschule](https://bass.schule.nrw/19657.htm), [Gesamt- und Sekundarschule](https://bass.schule.nrw/19658.htm) |
| Gymnasium, Sekundarstufe I | **2019** für G8 und G9 im angebotenen Zeitraum ab 2022/23. Der frühere G8-Kernlehrplan lief zum Ende von 2021/22 aus. [Einführungserlass](https://bass.schule.nrw/18579.htm), [Mathematikplan, Abschnitte 2.3–2.4](https://lehrplannavigator.nrw.de/system/files/media/document/file/g9_m_klp_3401_2019_06_23_0.pdf#page=23) |
| Gymnasium und Gesamtschule, gymnasiale Oberstufe | **2013** für Eintritte in die EF vor 2023/24, **2023** für die Eintrittsjahrgänge 2023/24 bis 2026/27 und **2026** für Eintritte ab 2027/28. Im Schuljahr 2027/28 gilt in der EF die Fassung 2026 und in Q1 und Q2 die Fassung 2023. [Einführungserlass 2023 und Fundstelle 2013](https://bass.schule.nrw/19852.htm), [Einführungserlass 2026](https://bass.schule.nrw/20322.htm) |

Der erste reguläre G9-Jahrgang erreicht 2024/25 die EF und legt 2027 das
Abitur ab. Die Auswahl der regulären G9-Oberstufe folgt diesem Aufbau.
Für verbliebene G8-Angebote gibt es einen eigenen Bildungsgang. Besondere
Übergangsangebote einzelner Bündelungsgymnasien werden im Generator ohne
eigene Schulauswahl geführt. [Schulministerium zu G8 und G9](https://msb.xn--broschren-v9a.nrw/sekundarstufe-1/das-gymnasium),
[Bündelungsgymnasien](https://www.schulministerium.nrw/system/files/media/document/file/uebersichtsliste_buendelungsgymnasien.pdf)

Die Themenwahl folgt den Doppeljahrgängen oder curricularen Stufen. Nach
der Erprobungsstufe stehen am Gymnasium die Lernbereiche beider Stufen zur
Auswahl. Welche Inhalte schon behandelt wurden, wählen Nutzer nach dem
schulinternen Lehrplan. In der Qualifikationsphase von Gymnasium und Gesamtschule gilt
das jeweilige Grund- oder Leistungskursangebot für die gesamte Phase.
[Oberstufenplan 2023, Abschnitte 2.3–2.4](https://lehrplannavigator.nrw.de/system/files/media/document/file/gost_klp_m_2023_06_07.pdf#page=22),
[Oberstufenplan 2026, Abschnitte 2.3–2.4](https://lehrplannavigator.nrw.de/system/files/media/document/file/gost_klp_m_2026_08_24.pdf#page=23)

### Berufliches Gymnasium

| Fachbereich | Amtliche Mathematikpläne im Generator |
| --- | --- |
| Wirtschaft und Verwaltung | GK **2008**, LK **2007** für die Bildungsgänge mit Mathematik als Leistungskurs. [Fachbereich](https://berufsbildung.nrw.de/bildungsgaenge-bildungsplaene/bildungsplaene-berufliches-gymnasium-und-fachoberschule-anlage-d-12) |
| Technik | GK **2010** oder LK **2007** je nach Profil. [Fachbereich](https://berufsbildung.nrw.de/bildungsgaenge-bildungsplaene/bildungsplaene-berufliches-gymnasium-und-fachoberschule-anlage-d-11) |
| Gesundheit und Soziales | GK **2010**. [Fachbereich](https://berufsbildung.nrw.de/bildungsgaenge-bildungsplaene/bildungsplaene-berufliches-gymnasium-und-fachoberschule-anlage-d-9) |
| Gestaltung | GK **2008**. [Fachbereich](https://berufsbildung.nrw.de/bildungsgaenge-bildungsplaene/bildungsplaene-berufliches-gymnasium-und-fachoberschule-anlage-d-8) |
| Informatik | LK **2007**. [Fachlehrplan](https://berufsbildung.nrw.de/system/files/media/document/file/mathe_1lk_inf_lp_2.pdf) |
| Ernährung | GK **2010** nach der bisherigen Anlage D für Eintritte bis 2026/27. [Fachbereich](https://berufsbildung.nrw.de/bildungsgaenge-bildungsplaene/bildungsplaene-berufliches-gymnasium-und-fachoberschule-anlage-d-7) |

Die neue Anlage D gilt ab Eintritt in die EF im Schuljahr 2027/28.
Frühere Eintrittsjahrgänge schließen nach der bisherigen Regelung ab.
Das Landesportal kündigt neue Bildungspläne für Wirtschaft und Technik
ab **2027/28**, für Gesundheit und Soziales ab **2028/29** und für
Informatik und Gestaltung ab **2030/31** an. Stand Dezember 2026 sind die
neuen Fachpläne noch nicht einsehbar. Für diese Jahrgänge kennzeichnet
der Generator deshalb das Übungsangebot nach dem zuletzt veröffentlichten
Fachlehrplan. Die Kurshalbjahre werden hier pro Schuljahr gebündelt.
[Übergangsregelung der APO-BK](https://recht.nrw.de/gvnrw/2026-s774/),
[Zeitplan im Landesportal](https://berufsbildung.nrw.de/bildungsgaenge-und-bildungsplaene/berufliches-gymnasium-anlage-d/das-neue-berufliche-gymnasium)

### Aufgabenbestand und Abnahme

- **Grundschule.** Zahlenstrahl, einfache Rechenmauern, Hunderterfeld, Längen und Einheitsflächen sind vertreten. Zugelassene Aufgaben wurden nach Zahlenraum, Rechenverfahren und Voraussetzungen geprüft. Lücken bestehen beim frühen Einmaleins, bei Geld und Zeit, Körperdarstellungen, Tabellen und einfachen Zufallsexperimenten.
- **Sekundarstufe I.** Bruch- und Dezimalrechnung, Prozentrechnung, Terme, lineare Funktionen und einfache Wahrscheinlichkeitsaufgaben sind vertreten. Passende Aufgaben fehlen unter anderem zur Zinsrechnung, zu Strahlensätzen, zu isolierten Anwendungen des Satzes des Pythagoras sowie zu Exponentialfunktionen.
- **Oberstufe.** Ableitungen, grundlegende Vektorrechnung, bedingte Wahrscheinlichkeit und Binomialverteilung sind vertreten. Lücken bestehen unter anderem bei Integralrechnung, Geraden und Ebenen im Raum, fachbereichsspezifischen Matrizenaufgaben und Konfidenzintervallen.

Die Daten in [scripts/nordrhein-westfalen-curriculum.cjs](scripts/nordrhein-westfalen-curriculum.cjs)
werden für beide Katalogdateien als `catalog.curricula['DE-NW']` erzeugt.
Direktkurs und LiveEditor verwenden denselben Filter. `node tests/browser/nordrhein-westfalen.cjs`
prüft neun Direktkurse und die Erzeugung im LiveEditor, die Übergangsjahrgänge,
den Wechsel der Bundesländer sowie Fälle mit null und zu wenigen Treffern.

## Mathematik-Lehrpläne für Rheinland-Pfalz

| Schulart | Jahrgänge und Auswahl im Generator |
| --- | --- |
| Grundschule | 1–4, mit am Lernstand orientierten Übungen zum Teilrahmenplan |
| Realschule plus | 5–6 in der Orientierungsstufe, G und E1 in 7–9 und abschlussbezogene E1-Klassen in 10. Kooperativ mit abschlussbezogenen Klassen ab 7, integrativ mit Kursen oder klasseninternen Lerngruppen. In der integrativen Form ist ein Wechsel in abschlussbezogene Klassen ab 8 oder 9 abgebildet. |
| Integrierte Gesamtschule (IGS) | 5–10, ab 7 mit G/E oder G/E1/E2. In Klasse 10 entfällt G. Die Leistungsebenen gelten auch für klasseninterne Lerngruppen. Bei eigener Oberstufe ist die MSS in 11–13 wählbar. |
| Gymnasium | G9 mit Sekundarstufe I in 5–10 und MSS in 11–13. G8GTS mit Sekundarstufe I in 5–9 und MSS in 10–12. |
| Berufliches Gymnasium | Technik, Wirtschaft sowie Gesundheit und Soziales. Einführungsphase in 11, Grund- und Leistungsfach in der Qualifikationsphase in 12–13. |

### Fassungen und Geltungsbereiche

- **Grundschule.** Der Bildungsserver führt den im Dezember 2014 veröffentlichten und seit 2015 verwendeten Teilrahmenplan weiter. Kapitel 4 beschreibt die Anforderungen bis zum Ende der Grundschule. Die jahrgangsbezogene Übungsauswahl orientiert sich am Zahlenraum und an den vorausgesetzten Rechenverfahren der einzelnen Aufgaben. [Teilrahmenplan, Kapitel 4](https://bildung.rlp.de/fileadmin/user_upload/grundschule.bildung.rlp.de/Rechtsgrundlagen/Rahmenplaene/Rahmenplan_Grundschule_TRP_Mathe_01_08_2015.pdf#page=20), [Aktuelle Fachseite](https://bildung.rlp.de/grundschule/fortbildung-und-beratung-1/l)
- **Sekundarstufe I.** Die Fachberatung führt den gemeinsamen Rahmenlehrplan vom **Mai 2007** für die Klassenstufen 5–9/10. Die Zuordnung folgt seinen Kapiteln für die Orientierungsstufe, Klassen 7–8, Berufsreife in Klasse 9 und mittleren Abschluss in 9–10. Die Basisinhalte bilden das Angebot für G. Die Erweiterungen kommen auf E beziehungsweise E1 hinzu. E2 und das Gymnasium erhalten zusätzlich die Vertiefungen mit Bezug zum Oberstufenübergang. Die Reihenfolge innerhalb der Bereiche wird schulintern festgelegt. [Amtlicher Rahmenlehrplan, Kapitel 6–9](https://angewandte-didaktik.mathematik.uni-mainz.de/files/2019/05/LP_Mathe-5_10-2007.pdf), [Aktuelle Fachberatung](https://bildung.rlp.de/rfb/faecher/mathematik/materialien), [Übergreifende Schulordnung, §§ 23–27](https://bildung.rlp.de/fileadmin/user_upload/schulemedienrecht.bildung.rlp.de/Downloads/Broschuere_Schulordnung_LAY_07102022.pdf#page=17)
- **Mainzer Studienstufe.** Grundlage ist der Lehrplan von **1998**, angepasst an die Bildungsstandards in der Fassung **März 2015**. Für G9 und die IGS ist **11/1** die Einführungsphase, **11/2** zählt zur Einführungs- und Qualifikationsphase. Für G8GTS gehören **10/1–10/2** zur Einführungsphase, die Qualifikationsphase beginnt in **11/1**. Die Fachrichtlinien für G8GTS sehen unter anderem Strahlensätze in 7–8 und Anteile der Stochastik schon in Klasse 10 vor. In Klasse 10 enthält die Auswahl auch Themen für den mittleren Abschluss. [MSS-Broschüre, S. 5](https://bildung.rlp.de/fileadmin/user_upload/gymnasium.bildung.rlp.de/Downloads/MSS_Webseite_Stand_Februar_2025.pdf#page=5), [MSS-Lehrplan, S. 12–13 und 19–56](https://static.bildung-rp.de/lehrplaene/mathematik/Mathematik_LPErgaenzung_SekII.pdf#page=13), [G8GTS-Richtlinien, S. 5–11](https://gymnasium.bildung-rp.de/fileadmin/user_upload/gymnasium.bildung-rp.de/G8GTS/Endfassung_Ma.pdf#page=5)
- **Berufliches Gymnasium.** Der Mathematikplan vom **19. Dezember 2014** gilt fachrichtungsübergreifend. Die Fächerkombinationstafeln erlauben in allen drei Fachrichtungen Mathematik als Grund- oder Leistungsfach ab Klasse 12. Der Plan legt die Lernbereiche 1–2 für die Einführungsphase und 3–7 für die Qualifikationsphase fest. Die Reihenfolge innerhalb der Qualifikationsphase richtet sich nach dem schulinternen Arbeitsplan. [Fachlehrplan, S. 10–19](https://bildung.rlp.de/fileadmin/user_upload/bbs/Informationen_und_Materialien/Lehrplaene/Berufliches_Gymnasium/2015-01-08_LP_BG_Mathe.pdf#page=16), [Fächerkombination Technik](https://bm.rlp.de/fileadmin/09/01_Schule/Bilder/BGY/250217-Faecherkombinationtafel-Technik.pdf), [Wirtschaft](https://bm.rlp.de/fileadmin/09/01_Schule/Bilder/BGY/250217-Faecherkombinationtafel-Wirtschaft.pdf), [Gesundheit und Soziales](https://bm.rlp.de/fileadmin/09/01_Schule/Bilder/BGY/250217-Faecherkombinationtafel-Sozi-Ge.pdf)

In der MSS wählen Nutzer innerhalb der Phase bereits behandelte
Themenbereiche aus. Für Lineare Algebra und Analytische Geometrie kann
eines der beiden Wahlpflichtgebiete gewählt werden. Im Grundfach gilt
das auch für Schätzen und Testen in der Stochastik. Im Leistungsfach der
MSS gehören beide Statistikthemen zum Lehrplan. Am Beruflichen Gymnasium
sind die Alternativen zu Lernbereich 3, die Alternativen zu Lernbereich 6
im Leistungsfach und die Wahlpflichtlernbereiche 7a und 7b jeweils als
Auswahl hinterlegt. Für einen Übungskurs genügt die Auswahl der benötigten
Lernbereiche. [MSS-Lehrplan, S. 19, 34–36 und 53–56](https://static.bildung-rp.de/lehrplaene/mathematik/Mathematik_LPErgaenzung_SekII.pdf#page=20),
[Berufliches Gymnasium, S. 10–11 und 14–19](https://bildung.rlp.de/fileadmin/user_upload/bbs/Informationen_und_Materialien/Lehrplaene/Berufliches_Gymnasium/2015-01-08_LP_BG_Mathe.pdf#page=16)

### Aufgabenbestand und Abnahme

- **Grundschule.** Zahlenstrahl, einfache Rechenmauern, Hunderterfeld, schriftliche Verfahren, Streckenlängen sowie Einheitsflächen und Einheitsrandstrecken sind vertreten. Lücken bestehen beim frühen Einmaleins, bei Geld und Zeit, Körperdarstellungen, Tabellen und einfachen Zufallsexperimenten.
- **Sekundarstufe I.** Bruch- und Dezimalrechnung, Prozentrechnung, Terme, lineare und quadratische Funktionen sowie einfache Wahrscheinlichkeit sind vertreten. Es fehlen insbesondere Aufgaben zu Zinsrechnung, Strahlensätzen, Anwendungen des Satzes des Pythagoras und Exponentialfunktionen.
- **Oberstufe.** Einfache Ableitungen, grundlegende Vektorrechnung und Binomialverteilung sind vertreten. Es fehlen unter anderem Aufgaben zu Extremwertproblemen, Integralrechnung, Matrizen, Geraden und Ebenen im Raum, Konfidenzintervallen und Hypothesentests sowie zu den beruflichen Wahlpflichtlernbereichen 7a und 7b.

Die Daten stehen in [scripts/rheinland-pfalz-curriculum.cjs](scripts/rheinland-pfalz-curriculum.cjs)
und werden in beide Katalogdateien als `catalog.curricula['DE-RP']` geschrieben.
`node tests/browser/rheinland-pfalz.cjs` prüft elf Direktkurse, die Erzeugung
im LiveEditor, die Phasen- und Niveauwechsel sowie Fälle mit null und zu wenigen Treffern.

## Mathematik-Lehrpläne für das Saarland

| Schulart | Auswahl im Kursgenerator |
|---|---|
| Grundschule | Klassen 1–4. Die Lernziele für 1–2 werden gemeinsam ausgewiesen. Die Aufgabenauswahl richtet sich nach dem Lernstand der jeweiligen Klasse. |
| Gemeinschaftsschule | Klassen 5–10. G und E in 7–8, G, E und A in 9, E und A in 10. Die eigene oder im Verbund organisierte Oberstufe hat die Einführungsphase in 11 und die Hauptphase in 12–13. |
| Gymnasium | G9 in 5–10, danach Einführungsphase in 11 und Hauptphase in 12–13. Für auslaufendes G8 werden die im gewählten Schuljahr noch belegbaren Klassen bis 12 angeboten. Das regionale Übergangsangebot 2026/27 und der Einstieg in Klasse 11 am Oberstufengymnasium oder Oberstufenverbund sind separat wählbar. |
| Berufliches Oberstufengymnasium | Wirtschaft, Technik, Gesundheit und Soziales sowie Informatik. Einführungsphase in 11, Hauptphase mit Grund- oder Leistungskurs in 12–13. |

### Fassungen und Geltung

- **Grundschule.** Kernlehrplan Mathematik von 2009, S. 7–14 für 1–2, S. 15–22 für 3 und S. 23–31 für 4. In der Aufgabenauswahl gelten bis 20 für die ersten Zahlenstrahlaufgaben in Klasse 1, bis 100 für Klasse 2, bis 1.000 für Klasse 3 und bis 1.000.000 für Klasse 4. Die hinterlegten Aufgaben wurden anhand von Zahlenraum, Verfahren und Voraussetzungen ausgewählt. [Kernlehrplan Mathematik](https://www.saarland.de/SharedDocs/Downloads/DE/mbk/Lehrpl%C3%A4ne/Lehrplaene_Grundschule/GS_Kernlehrplan_Mathematik.pdf?__blob=publicationFile&v=3)
- **Gemeinschaftsschule.** Bis 2024/25 sind die früheren Themenfeldpläne hinterlegt. In 5–8 gilt die Fassung von 2025 ab 2025/26. In 9 G und 9–10 E/A gilt die neue Fassung ab 2026/27. Klasse 9 verwendet 2025/26 bereits die Ebenen der neuen Verordnung mit dem Fachplan von 2018. Klasse 10 verwendet in diesem Schuljahr noch die Kursbezeichnungen nach der früheren Verordnung und den Fachplan von 2018. G bezieht sich auf den Hauptschulabschluss, E auf den Mittleren Bildungsabschluss und A auf die Vorbereitung auf die Oberstufe. Lineare Funktionen sind nach dem Plan von 2025 in Klasse 8 auf G- und E-Ebene möglich und können nach Klasse 9 verschoben werden. Die G-Auswahl umfasst Aufgaben zu Punkten, Tabellen und Graphen. [Amtliches Lehrplanportal der Gemeinschaftsschule](https://www.saarland.de/mbk/DE/portale/bildungsserver/schulen-und-bildungswege/lehrplaene/lehrplaene.allgemeinbildende/gemeinschaftsschule.lehrplaene), [Gemeinschaftsschulverordnung, § 37 und Anlage 2](https://www.saarland.de/SharedDocs/Downloads/DE/mbk/Schwerpunktthemen/Gemeinschaftsschulverordnung/dld_Gemeinschaftsschulverordnung.pdf?__blob=publicationFile&v=1), [Mathematikplan 7/8 von 2025, S. 20](https://www.saarland.de/SharedDocs/Downloads/DE/mbk/Lehrpl%C3%A4ne/Lehrplaene_Gemeinschaftsschulen/Mathematik/Lp_MA_GemS_7_8_2025.pdf?__blob=publicationFile&v=1#page=20)
- **Gymnasium.** G9 begann 2023/24 gleichzeitig in 5, 6 und 7 mit den Plänen von 2023. Klasse 8 folgt ab 2024/25 mit dem Plan von 2024, Klasse 9 ab 2025/26 mit dem Plan von 2025 und Klasse 10 ab 2026/27 mit dem Plan von 2026. Für G8 in 8 und 9 im Schuljahr 2023/24 sind historische Übungsauswahlen hinterlegt. Die amtlichen Altfassungen für diese zwei Klassen waren bei der Recherche nicht direkt abrufbar. Die Zuordnung für G8 in Klasse 9 im Folgejahr stützt sich auf die dokumentierten Anpassungen für 2024/25. [Amtliches Lehrplanportal des Gymnasiums](https://www.saarland.de/mbk/DE/portale/bildungsserver/schulen-und-bildungswege/lehrplaene/lehrplaene.allgemeinbildende/gymnasium.lehrplaene), [Stundentafel G9, § 5](https://www.gsglebach.de/wp-content/uploads/2024/05/ads_30-2023_teil_I_468-519-Artikel-VO-G9.pdf#page=5), [Zuordnung der G8-Anpassung für Klasse 9](https://www.klett.de/inhalt/media_fast_path/145/Fahrplan_Lambacher_Schweizer_Studyly_AA_Saarland.pdf#page=18)
- **G8/G9-Übergang.** Die letzte reguläre G8-Einführungsphase liegt 2025/26 in Klasse 10 und führt zum Abitur 2028. 2026/27 ist Klasse 10 im G9 Teil der Sekundarstufe I. Das besondere Einführungsangebot 2026/27 mit Abitur 2029 folgt dem ministeriellen Rundschreiben. Die reguläre G9-Einführungsphase beginnt 2027/28 in Klasse 11 und führt erstmals 2030 zum Abitur. [Rundschreiben vom 7. November 2025](https://www.gsglebach.de/wp-content/uploads/2026/02/RS_Einfuehrungsphase_Schuljahr_2026_27.pdf)
- **Gymnasiale Oberstufe Saar.** Die hinterlegten Fassungen sind 2014 für die Einführungsphase, 2016 mit Stand 2020 für den Grundkurs und 2019 für den Leistungskurs. Die G8-Anpassung betrifft die Einführungsphase 2024/25 und 2025/26 sowie die Hauptphase für Abitur 2025 und 2026. Die Themenblöcke der Hauptphase folgen der amtlichen Zuordnung zu den Halbjahren 1–2 und 3–4. Raumgeometrie kann im dritten Halbjahr fortgeführt werden. Die wechselnden Themen der Hauptphase stehen nach Maßgabe der Schulaufsicht zur Auswahl, soweit die jeweilige Fassung sie vorsieht. [Amtliches Lehrplanportal der GOS](https://www.saarland.de/mbk/DE/portale/bildungsserver/schulen-und-bildungswege/lehrplaene/lehrplaene.allgemeinbildende/gymnasiale-oberstufe.lehrplaene/lehrplaene.GOS_node), [Grundkurs, Stoffverteilungsplan](https://www.saarland.de/SharedDocs/Downloads/DE/mbk/Lehrpl%C3%A4ne/Lehrplaene_GOS_ab_2019_2020/Mathematik/LP_Ma_GOS_HP_G-Kurs_2016_Stand_2019.pdf?__blob=publicationFile&v=4#page=11), [G8-Anpassung](https://www.saarland.de/SharedDocs/Downloads/DE/mbk/Lehrpl%C3%A4ne/Lehrplaene_GOS_ab_2019_2020/Mathematik/LP_Anpassung_G8_MA_SekII.pdf?__blob=publicationFile&v=3#page=2)
- **Berufliches Oberstufengymnasium.** Die vier Fachrichtungen verwenden für die Auswahl den gemeinsamen Mathematikplan der GOS. Mathematik kann in der Hauptphase als Grund- oder Leistungskurs gewählt werden. Fachrichtungsbezogene Ergänzungen werden bei der Auswahl berücksichtigt, sobald eine einschlägige Mathematikvorgabe vorliegt. [GOS-VO, § 17](https://junoda.de/de/gesetze/gos-vo/17), [Fachrichtungen des Günter-Wöhe-Gymnasiums](https://www.regionalverband-saarbruecken.de/bildung/schulen/gymnasien/guenter-woehe-gymnasium)
- **Neue GOS-VO.** Sie gilt für Eintritte ab 2027/28. Die erste betroffene Hauptphase beginnt 2028/29, während ältere Kohorten nach der bisherigen GOS weiterlaufen. Stand 25. Dezember 2026 waren im Fachportal keine neuen Mathematikpläne für diese Kohorten und keine eigenen fachlichen Vorgaben für den Mathematik-Vertiefungsunterricht auffindbar. Die Oberfläche kennzeichnet die Auswahl für diese Jahrgänge als Übungsangebot nach den zuletzt veröffentlichten Fassungen. [Verkündungsportal des Saarlandes, Amtsblatt vom 17. Dezember 2026](https://www.amtsblatt.saarland.de/), [Erlassübersicht des GSG Lebach](https://www.gsglebach.de/erlasse/), [Ministerium zur neuen GOS](https://www.saarland.de/mbk/DE/aktuelles/medieninformationen/2026/09/260929_pm_gos-vo)

### Aufgabenbestand und Abnahme

- **Grundschule.** Es gibt Aufgaben zum Zahlenstrahl, zu Rechenmauern, zum Hunderterfeld, zu schriftlichen Verfahren und zum Messen von Längen und Flächen. Es fehlen insbesondere Grundaufgaben zum Einmaleins, zu Geld, Zeit, Masse, Lagebeziehungen, Tabellen und einfachen Zufallsexperimenten.
- **Sekundarstufe I.** Der Bestand deckt unter anderem Bruch- und Prozentrechnung, Terme, lineare und quadratische Funktionen sowie einfache Wahrscheinlichkeit ab. Bei Zinsrechnung, Strahlensätzen, Pythagoras-Anwendungen, Exponentialfunktionen, Potenzfunktionen und Körperberechnungen bestehen Lücken. Zu proportionalen und antiproportionalen Zuordnungen sowie zur Trigonometrie sind jeweils drei Aufgaben einzeln verwendbar.
- **Oberstufe.** In der Hauptphase sind unter anderem einfache Ableitungen, Vektoroperationen und Binomialverteilung vertreten. Aufgaben zu Extremwertproblemen, Integralrechnung, analytischer Geometrie im Raum, Normalverteilung und Hypothesentests fehlen in der passenden Auswahl.

Die gemeinsame Datenquelle ist [scripts/saarland-curriculum.cjs](scripts/saarland-curriculum.cjs).
Der Katalog veröffentlicht sie als `catalog.curricula['DE-SL']`. Direktkurse
und LiveEditor nutzen dieselbe filterbare Themenauswahl nach Unterrichtsstand.
`node tests/browser/saarland.cjs` prüft sieben Direktkurse, einen LiveEditor-Kurs,
den G8/G9-Übergang, den Niveau- und Bundeslandwechsel sowie Fälle mit null und
zu wenigen Treffern.

## Mathematik-Bildungspläne für Baden-Württemberg

| Schulart | Auswahl im Kursgenerator |
|---|---|
| Grundschule | Klassen 1–4. Der Plan weist Ziele für die Doppeljahrgänge 1/2 und 3/4 aus. |
| Hauptschule | Klassen 5–9 auf G-Niveau. Klasse 10 für den Hauptschulabschluss gemäß Übergangsregelung bis einschließlich 2029/30. |
| Werkrealschule | G-Niveau mit Hauptschulabschluss oder auslaufendem Werkrealschulabschluss. Letzter Jahrgang für den Werkrealschulabschluss ist die Eingangskohorte 2024/25, die Klasse 10 im Schuljahr 2029/30 erreicht. |
| Realschule | Klasse 5 zur Orientierung, Klasse 6 je nach Eintrittskohorte zur Orientierung oder auf G/M. Klassen 7–9 auf G/M und Klasse 10 auf M. Verbundstandorte mit M-Angebot ab Klasse 6 sind separat wählbar. |
| Gemeinschaftsschule | Klassen 5–10 auf G, M oder E. Bei eingerichteter Oberstufe folgt die Einführungsphase in 11 und die Kursstufe in 12–13 mit Basis- oder Leistungsfach. |
| Gymnasium | Auslaufendes G8 mit Einführungsphase in 10 und Kursstufe in 11–12. G9-Modellversuch und G9 neu mit Einführungsphase in 11 und Kursstufe in 12–13. |
| Berufliches Gymnasium | 3BG mit Eingangsklasse und zwei Jahrgangsstufen in AG, BTG, EG, SGG, TG oder WG. 6BG zusätzlich mit Klassen 8–10 in Ernährung, Soziales und Gesundheit, Technik oder Wirtschaft. In der Qualifikationsphase stehen gAN und eAN zur Auswahl. |

### Fassungen und Geltung

- **Grundschule und gemeinsamer Sekundarstufenplan.** V1 vom 23. März 2016 und V2 vom 29. Februar 2024. V2 startet **2024/25** in Klasse 1 und 2 sowie in Klasse 5 und 6. In der Grundschule folgen Klasse 3 ab 2025/26 und Klasse 4 ab 2026/27. In der Sekundarstufe I sind bis 2026/27 die Klassen 5–8 erfasst, Klasse 9 folgt 2027/28 und Klasse 10 2028/29. Die Angebote für den Hauptschulabschluss in Klasse 10 beziehen sich auf dessen G-Anforderungen. Beim Werkrealschulabschluss kommen die als MSA gekennzeichneten Kompetenzen der G-Spalte hinzu. [Implementierungstabellen](https://www.bildungsplaene-bw.de/25863460), [Grundschulplan V2](https://www.bildungsplaene-bw.de/,Lde/BP2016BW_ALLG_GS_M.V2), [Gemeinsamer Sek-I-Plan V2](https://www.bildungsplaene-bw.de/,Lde/BP2016BW_ALLG_SEK1_M.V2), [Haupt- und Werkrealschule](https://km.baden-wuerttemberg.de/de/schule/werkrealschule/hauptschule/paedagogisches-konzept)
- **Realschule und Gemeinschaftsschule.** Die Realschule differenziert nach der Orientierung zwischen G und M. Die letzte Klasse 6 im bisherigen Modell der zweijährigen Orientierung besucht die Schule 2025/26. Ab der Eingangskohorte 2025/26 beginnt die Einstufung in Klasse 6, erstmals also 2026/27. Bei einem Realschulstandort mit M-Angebot im Verbund führt der G-Weg zum entsprechenden Partnerstandort. Die Gemeinschaftsschule bietet G zum Hauptschulabschluss, M zum Realschulabschluss und E zum Übergang in die gymnasiale Oberstufe. [FAQ zur Bildungsreform](https://km.baden-wuerttemberg.de/de/schule/schulartuebergreifend/faq-bildungsreform), [Schullaufbahnentscheidung an der Gemeinschaftsschule](https://km.baden-wuerttemberg.de/de/schule/gemeinschaftsschule/schullaufbahnentscheidung)
- **Gymnasium.** V1 von 2016 enthält in der Kursstufe das Basisfach in der Fassung von 2019. V2 beginnt 2024/25 in 5 und 6. Die Umstellung auf G9 beginnt 2025/26 gleichzeitig in Klasse 5 und 6. **V3.0 vom 21. Mai 2026** beginnt 2026/27 in Klasse 5–7. Die weiterlaufenden G8-Kohorten nutzen 2026/27 in Klasse 8 die V2 und in Klasse 9–12 die V1. Die letzte G8-Kohorte tritt 2029/30 in Jahrgangsstufe 1 ein. Der alte G9-Modellversuch läuft einschließlich Kursstufe 2031/32 aus. Die Modellschulen verteilen die Inhalte des gymnasialen Plans auf ihren Bildungsgang. Die Auswahl der bereits unterrichteten Themen trägt dieser Verteilung Rechnung. [Amtliche Inkrafttretensregeln](https://bildungsplaene-bw.de/,Lde/32504781), [Gymnasialer Fachplan V3.0, Abschnitte 3.1–3.6](https://www.bildungsplaene-bw.de/%2CLde/DE_BW_BILDUNGSPLAENE_GEN2X_BPBW_ALLG_GYM_M%28V3.0%29), [G9-Modellschulen](https://km.baden-wuerttemberg.de/de/schule/gymnasium/g9-modellschulen)
- **Gemeinschaftsschuloberstufe.** Der eigene Fachplan V1 gilt für Eintritte in Klasse 11 bis 2028/29. Ab Eintritt 2029/30 gilt V2 aufwachsend. Dadurch gelten 2029/30 in Klasse 11 V2 und in den Klassen 12 und 13 V1. [Amtliche Umsetzungstabelle](https://www.bildungsplaene-bw.de/25863460), [Fachplan V2 der Gemeinschaftsschuloberstufe](https://www.bildungsplaene-bw.de/,Lde/LS/BP2016BW/ALLG/GMSO/M.V2)
- **Berufliches Gymnasium.** Bildungsplan 2021 mit eigenem Mathematikplan für die Mittelstufe des 6BG in Klasse 8–10 (BPE 1–5, 6–10 und 11–15). Die Eingangsklasse hat gemeinsame Inhalte aus BPE 1–7. In der Qualifikationsphase gilt der Plan des gewählten Niveaus. Im eAN gehören für WG Produktionsprozesse (BPE 19), für TG affine Abbildungen (BPE 20) und für AG, BTG, EG und SGG Austausch- und Populationsprozesse (BPE 21) zur Profilierung durch Matrizen. Die drei Mittelstufenrichtungen des 6BG führen in die entsprechenden Oberstufenpläne. [Fachplan Mittelstufe des 6BG](https://www.bildungsplaene-bw.de/M_MS), [Fachplan gAN](https://www.bildungsplaene-bw.de/M_OS_gN), [Fachplan eAN](https://www.bildungsplaene-bw.de/M_OS_eN), [Ausbildungs- und Prüfungsordnung](https://www.landesrecht-bw.de/bsbw/document/jlr-NNLBW00007BC5/part/X)

In der gymnasialen und beruflichen Kursstufe weist die Oberfläche die vier
Kurshalbjahre aus. Bei gemeinsam für beide Jahrgangsstufen ausgewiesenen
Kompetenzen wählen Nutzer die bereits behandelten Themen. Als Wahlgebiet
ausgewiesene Themen sind entsprechend gekennzeichnet.

### Aufgabenbestand und Abnahme

- **Grundschule.** Aufgabe für Aufgabe sind Rechenverfahren, Voraussetzungen und Zahlenräume geprüft. Für Klasse 4 ist der Zahlenraum bis 1.000.000 hinterlegt. Vertreten sind Zahlenstrahl, einfache Rechenmauern, Hunderterfeld, schriftliche Verfahren sowie Streckenlängen und Einheitsflächen. Lücken bestehen beim Einmaleins, bei Geld, Zeit und Masse, bei Lagebeziehungen und Körperdarstellungen sowie bei Tabellen und einfachen Zufallsexperimenten. [Grundschulplan V2, Zahldarstellungen und Zahlbeziehungen](https://www.bildungsplaene-bw.de/,Lde/LS/BP2016BW/ALLG/GS/M.V2/IK/3-4/01/01)
- **Sekundarstufe I.** Bruch- und Prozentrechnung, Terme, lineare und quadratische Funktionen sowie einfache Wahrscheinlichkeit sind gut vertreten. Für Zinsrechnung, Strahlensätze, Pythagoras-Anwendungen, Körperberechnungen und Exponentialfunktionen fehlen einzeln passende Übungen.
- **Oberstufe.** Ableitungen, grundlegende Vektoroperationen und Binomialverteilung sind vertreten. Bei Integralrechnung, analytischer Geometrie im Raum, Normalverteilung und Hypothesentests bestehen Lücken. Für alle drei richtungsabhängigen Matrizen-Themen des beruflichen eAN gibt es im verfügbaren Katalog derzeit keine passenden Übungen.

Die Daten stehen in [scripts/baden-wuerttemberg-curriculum.cjs](scripts/baden-wuerttemberg-curriculum.cjs)
und werden in beide Katalogdateien als `catalog.curricula['DE-BW']` geschrieben.
`node tests/browser/baden-wuerttemberg.cjs` prüft acht Direktkurse, einen
LiveEditor-Kurs, Fassungs-, Niveau- und Bundeslandwechsel sowie Fälle mit null
und zu wenigen Treffern.

## Mathematik-Lehrpläne für Bayern

| Schulart | Auswahl im Kursgenerator |
|---|---|
| Grundschule | Klassen 1–4 mit den Lernzielen der Doppeljahrgänge 1/2 und 3/4. Die Aufgaben sind nach Lernstand und Zahlenraum der einzelnen Klasse eingegrenzt. |
| Mittelschule | Regelklassen 5–9 mit erfolgreichem oder qualifizierendem Abschluss in R9. Mittlere-Reife-Zug 7–10 mit mittlerem Schulabschluss in M10. Vorbereitungsklassen 9+2 mit V1 und V2. |
| Realschule | Gemeinsamer Mathematikplan in 5–6, ab Klasse 7 Wahlpflichtfächergruppe I oder II/III. |
| Wirtschaftsschule | Vierstufig in 7–10 mit zusätzlichem Angebot in Klasse 6, dreistufig in 8–10 und zweistufig in 10–11. |
| Gymnasium | G9 in 5–13, Einführungsphase in 11, Qualifikationsphase in 12–13. Die Einführungsklasse nach mittlerem Schulabschluss ist ein eigener Einstieg. G8 umfasst historisch die Einführungsphase in 10 und Q11/Q12. Der Abiturjahrgang 2025 ist als eigener Übergangsweg auswählbar. |
| Fachoberschule (FOS) | Vorklasse und Klassen 11–13 in Technik, Agrarwirtschaft/Bio- und Umwelttechnologie, Gestaltung, Sozialwesen, Wirtschaft und Verwaltung, Gesundheit sowie Internationale Wirtschaft. |
| Berufsoberschule (BOS) | Vorklasse und Klassen 12–13 in den gleichen Ausbildungsrichtungen wie an der FOS mit Ausnahme von Gestaltung. |

### Fassungen und Geltung

- **Grundschule und Mittelschule.** Grundlage sind die jahrgangsbezogenen Fachpläne des LehrplanPLUS. Für die Grundschulauswahl wurden Zahlenraum, Rechenverfahren und Voraussetzungen pro Aufgabe geprüft. Die Auswahl reicht in Klasse 1 bis 20, in Klasse 2 bis 100 und in Klasse 4 bis 1.000.000. In 9+2 gelten die Kompetenzerwartungen der M10 bis Ende der V2. Die Schule verteilt die Inhalte auf beide Vorbereitungsjahre. [Grundschule 1/2](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1_2/mathematik), [Grundschule 3/4](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3_4/mathematik), [Mittelschule und 9+2](https://www.lehrplanplus.bayern.de/bildungs-und-erziehungsauftrag/mittelschule/10/mathematik)
- **Realschule.** Die jahrgangsbezogenen LehrplanPLUS-Fassungen unterscheiden ab Klasse 7 die Gruppen I und II/III. Quadratische Funktionen sind beispielsweise in Gruppe I in Klasse 9 und in Gruppe II/III in Klasse 10 auswählbar. [Fachprofil](https://www.lehrplanplus.bayern.de/fachprofil/realschule/mathematik), [Klasse 9, Gruppe I](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/9/mathematik/wpfg1), [Klasse 10, Gruppen II/III](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/10/mathematik/wpfg2-3)
- **Wirtschaftsschule.** Die überarbeiteten Fachpläne gelten in der vierstufigen Form ab 2023/24 für Klasse 7, ab 2024/25 für 8, ab 2025/26 für 9 und ab 2026/27 für 10. Die dreistufige Form verwendet die gleichen Startjahre in 8–10. In der zweistufigen Form gelten die neuen Pläne in Klasse 10 ab 2025/26 und in Klasse 11 ab 2026/27. In den früheren Schuljahren verwendet der Generator die vorherigen Fachpläne. Für den Schulversuch ab Klasse 5 regelt das Ministerium die Stundentafel und verweist auf vom ISB zur Verfügung gestellte Lehrpläne. Ein öffentlicher Mathematik-Fachplan für diese Klasse war bei der Recherche nicht auffindbar. Die vierstufige Auswahl beginnt daher mit dem veröffentlichten Fachplan für Klasse 6. [Schulformen und Klasse 6](https://www.km.bayern.de/lernen/schularten/wirtschaftsschule), [Fachplan Klasse 7](https://www.lehrplanplus.bayern.de/fachlehrplan/wirtschaftsschule/7/mathematik/vierstufig), [Vierstufig, Klasse 10 ab 2026/27](https://www.lehrplanplus.bayern.de/fachlehrplan/wirtschaftsschule/10/mathematik/vierstufig_gueltig_ab_2627), [Zweistufig, Klasse 11 ab 2026/27](https://www.lehrplanplus.bayern.de/fachlehrplan/wirtschaftsschule/11/mathematik/zweistufig_gueltig_ab_2627), [Archivfassung Juli 2014](https://edumedia-depot.gei.de/items/00807720-bf00-4e42-ac83-2220523eba98), [Bekanntmachung zum Schulversuch, Abschnitt 3](https://www.verkuendung-bayern.de/baymbl/2024-95/)
- **Gymnasium.** Für G8 stehen die archivierten Pläne ab dem im Generator erfassten Schuljahr 2021/22 zur Verfügung. Die reguläre Q12 endet 2023/24 mit Abitur 2024. Die Übergangskohorte verwendet den G8-Plan in Q11 2023/24 und in Q12 2024/25. G9 beginnt mit dem LehrplanPLUS in Klasse 5 im Schuljahr 2017/18. Die erste G9-Q12 liegt 2024/25, die erste Q13 2025/26. Die besondere Einführungsklasse verwendet Lernbereiche aus den Fachplänen 10 und 11 nach Unterrichtsstand. In der G9-Qualifikationsphase ist Mathematik für alle auf erhöhtem Anforderungsniveau vorgeschrieben. Die Einstellung „Grundlegende Übungen zum Fachplan“ bietet eine Teilmenge dieser Inhalte für den Übungskurs. Die Halbjahre 12/1, 12/2, 13/1 und 13/2 verwenden die Inhalte des jeweiligen Jahrgangsplans nach Unterrichtsstand. [G8-Archiv Klasse 10](https://www.gym8-lehrplan.bayern.de/contentserv/3.1.neu/g8.de/id_26221.html), [G8-Archiv Q11/Q12](https://www.gym8-lehrplan.bayern.de/contentserv/3.1.neu/g8.de/id_26192.html), [G8/G9-Übergang](https://www.km.bayern.de/lernen/schularten/gymnasium/foerderung-und-persoenlichkeitsentwicklung), [Einführungsklasse](https://www.km.bayern.de/lernen/schularten/gymnasium/eignung-und-uebertritt/einfuehrungsklassen), [G9 Klasse 12](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/12/mathematik/regulaer), [G9 Klasse 13](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/13/mathematik), [GSO § 19](https://www.gesetze-bayern.de/Content/Document/BayGSO-19)
- **FOS und BOS.** Die eigenen Vorklassenpläne gelten seit 2017/18. Die überarbeiteten Fachpläne beginnen in FOS 11 ab 2026/27, in FOS und BOS 12 ab 2027/28 sowie in FOS und BOS 13 ab 2028/29. Vor dem jeweils einschlägigen Startjahr gilt die bisherige Fassung. Im Profil Technik liegen Analytische Geometrie in 11 und 12 (BOS in 12) und Stochastik in 13. In den übrigen Richtungen liegen Stochastik in 11 und 12 (BOS in 12) und Analytische Geometrie in 13. Spatprodukte in Technik sind in der bisherigen Fassung für Klasse 12 und in der neuen FOS-Fassung für Klasse 11 ausgewiesen. [Bisheriges Fachprofil](https://www.lehrplanplus.bayern.de/fachprofil/fos/mathematik/gueltig_bis_2526), [Überarbeitetes Fachprofil](https://www.lehrplanplus.bayern.de/fachprofil/fos/mathematik/gueltig_ab_26_27), [Übersicht der einzelnen Fachpläne](https://www.lehrplanplus.bayern.de/serviceinformation/l344131), [FOS Vorklasse](https://www.lehrplanplus.bayern.de/fachlehrplan/fos/10/mathematik/vorklasse), [BOS Vorklasse](https://www.lehrplanplus.bayern.de/fachlehrplan/bos/10/mathematik/vorklasse)
- **Addita an FOS und BOS.** Das Mathematik-Additum in Technik 12 ist verpflichtend und umfasst trigonometrische Funktionen, abschnittsweise definierte Funktionen und gebrochen-rationale Funktionen. In den anderen Richtungen enthält das Wahlpflicht-Additum in Klasse 12 Trigonometrie und drei Wahlbereiche aus sieben. Das Wahlpflicht-Additum in Klasse 13 umfasst vier aus neun Lernbereichen. Nutzer wählen daraus die in ihrer Schule bereits behandelten Themen für den Übungskurs. [Bisherige Addita](https://www.lehrplanplus.bayern.de/serviceinformation/l344131), [Additum Technik ab 2027/28](https://www.lehrplanplus.bayern.de/fachlehrplan/bos/12/mathematik/wahl-t_gueltig_ab_27_28), [Wahlpflicht-Additum Jahrgang 13](https://www.lehrplanplus.bayern.de/fachlehrplan/fos/13/mathematik/wahl-abu-g-s-w-t)

### Aufgabenbestand und Abnahme

- **Grundschule.** Zahlenstrahl, einfache Rechenmauern, Hunderterfeld, schriftliche Rechenverfahren sowie Längen- und Flächenmessung sind vertreten. Lücken bestehen beim Einmaleins, bei Geld, Zeit und Masse, bei Lagebeziehungen und Körperdarstellungen sowie bei Tabellen und einfachen Zufallsexperimenten.
- **Sekundarstufe I.** Bruch- und Prozentrechnung, Terme, lineare und quadratische Funktionen sowie einfache Wahrscheinlichkeit sind vertreten. Bei Zinseszins, Rentenrechnung und Tilgung, bei Strahlensätzen und Pythagoras-Anwendungen sowie bei Körperberechnungen und Exponentialfunktionen fehlen einzeln passende Übungen.
- **Oberstufe und berufliche Schulen.** Ableitungsregeln, grundlegende Vektoroperationen und Binomialverteilung sind vertreten. Lücken bestehen bei Integralrechnung, Geraden und Ebenen im Raum, Spatprodukten, Normalverteilung und Hypothesentests. Die passende Auswahl für die Addita ist vor allem bei abschnittsweise definierten Funktionen, komplexen Zahlen und Matrizen lückenhaft.

Die gemeinsame Datenquelle ist [scripts/bayern-curriculum.cjs](scripts/bayern-curriculum.cjs).
Beide Katalogdateien veröffentlichen Bayern als `catalog.curricula['DE-BY']`.
Direktkurse und LiveEditor verwenden denselben Filter für die ausgewählten Lernbereiche.
`node tests/browser/bayern.cjs` prüft zehn Direktkurse, einen LiveEditor-Kurs,
die Übergangskohorte, Fassungs-, Niveau- und Bundeslandwechsel sowie die
Meldungen bei null und zu wenigen Treffern.

## Bundesweite Abnahme

Die Länderkataloge wurden anhand ihrer verfügbaren Schularten, Bildungsgänge,
Jahrgänge, Halbjahre und Niveaus aufgelöst. Die Matrix umfasst 11.075 Auswahlen
einschließlich der hinterlegten Fassungswechsel. Die Länder-Browsertests erzeugen
in jedem Bundesland Kurse aus den lokalen Aufgabenquellen. Sie prüfen den
Direktkurs, den LiveEditor und die Meldungen bei zu wenigen Treffern.
Im Schuljahr 2026/27 gibt es für jede der 1.818 angebotenen Kombinationen
mindestens eine verwendbare Aufgabe, wenn passende Lernbereiche ausgewählt sind.

### Korrekturen

- Die Trefferzahl aktualisiert sich unmittelbar bei Änderungen der Auswahl und entspricht dem Aufgabenpool beider Erzeugungswege. Lehrplankurse melden einen zu kleinen Pool nun auch in Sachsen. Bei einer noch unvollständigen Schulwahl fordert Sachsen zur Auswahl von Schulart, Klasse und gegebenenfalls Bildungsgang oder Kursart auf.
- Die Schuljahrauswahl reicht bis zum letzten in den Daten hinterlegten Übergangsjahr. Damit sind beispielsweise in Mecklenburg-Vorpommern bei Klasse 10 der Regionalschule 2029/30 und 2030/31 mit den jeweils gültigen Plänen erreichbar. Beim Wechsel aktualisiert der Generator neben der Auswahl auch die Jahrgangsbezeichnungen. [Amtliche Mathematik-Rahmenpläne Mecklenburg-Vorpommerns](https://www.bildung-mv.de/unterricht/rahmenplaene/rahmenplaene-fuer-die-allgemein-bildenden-faecher/mathematik/)
- Bei der gemeinsamen Auswahl von Lernbereichen mit und ohne Aufgabenschwerpunkt berücksichtigt der Filter Aufgaben aus beiden Bereichen. Dazu kommen konkrete Zuordnungskorrekturen für Koordinatensystem und Vektorprodukt in Niedersachsen, Kettenregel und Vektorprodukt in Mecklenburg-Vorpommern sowie proportionale und antiproportionale Zuordnungen in Rheinland-Pfalz.
- In Bayern gibt es für die G9-Qualifikationsphase in Jahrgang 13 acht Übungen zu Vektorlängen und Punktabständen. Diese sind als Grundlagen der Raumgeometrie gekennzeichnet. Die weiterführenden Themen der Phase haben eigene Lernbereiche. [Bayerischer Fachplan Mathematik 13](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/13/mathematik)

### Sachsen

Der Generator verwendet `catalog.curricula['DE-SN']` für die Schuljahrauswahl
ab 2023/24. Die Themen der Sekundarstufen kommen aus den gemeinsamen
Lernbereichen in `Lehrplan.md`. `catalog.curriculum` bleibt die kompatible
Schnittstelle für bestehende Verbraucher und Kursmanifeste behalten Schema-Version 1.

| Schulart | Jahrgänge und Fassungen |
|---|---|
| Grundschule | Klassen 1–4. Ziele für 1/2 gemeinsam, danach für Klasse 3 und 4 einzeln. Fassung 2019 bis 2024/25 und überarbeiteter Fachplan ab 1. August 2025 für alle vier Klassen. [Fassung 2019](https://www.schulportal.sachsen.de/lplandb/lehrplan/file/68/nv0hYG3sQEQY1EYQ2Ykx), [Fachplan ab 2025, Lesefassung 2026](https://www.schulportal.sachsen.de/lplandb/lehrplan/912) |
| Oberschule | Gemeinsames Angebot in 5–6, Hauptschulbildungsgang in 7–9 und Realschulbildungsgang in 7–10. Die Fassung 2019 gilt im angebotenen Zeitraum für alle Jahrgänge. Ihre Einführung in 7–8 begann 2019/20, in 9 folgte sie 2020/21 und in 10 2021/22. [Fachplan Oberschule](https://www.schulportal.sachsen.de/lplandb/lehrplan/67) |
| Gymnasium | Klassen 5–10 und Qualifikationsphase 11–12 mit Grund- oder Leistungskurs. Die Fassung 2021 gilt für 5–8 ab 2021/22, für 9 ab 2022/23 und für 10 ab 2023/24. In der Qualifikationsphase wechselt Klasse 11 ab 2024/25 und Klasse 12 ab 2025/26. Davor gilt dort die Fassung 2019. [Frühere Fassung](https://www.schulportal.sachsen.de/lplandb/lehrplan/file/121/galmOUYkLcTVJh8Sk6g9), [Überarbeiteter Fachplan und Inkrafttreten](https://www.schulportal.sachsen.de/lplandb/lehrplan/461) |
| Berufliches Gymnasium | Einführungsphase in 11 und gemeinsame Lernbereiche für 12–13 mit Grund- und Leistungskurs. In 12–13 ist Analytische Geometrie oder Anwendungen der Matrizenrechnung als Wahlpflichtbereich auswählbar. Bis 2025/26 gilt im angebotenen Zeitraum die Fassung 2021. Der überarbeitete Fachplan gilt ab 1. August 2026 für alle drei Jahrgänge. [Fassung 2021](https://www.schulportal.sachsen.de/lplandb/lehrplan/183), [Fassung 2026](https://www.schulportal.sachsen.de/lplandb/lehrplan/931) |

Die Grundschulauswahl verwendet einzeln geprüfte Aufgaben. Beim Rechnen am
Zahlenstrahl in Klasse 1 reicht der Übungsbereich bis 20. In Klasse 2 kommen
Rechenmauern bis 100 hinzu. Klasse 3 übt ausgewählte Aufgaben bis 1.000, Klasse 4
im Fachplanzahlenraum bis 1.000.000. Das schriftliche Dividieren in Klasse 4 ist
als Einblick mit einstelligen Divisoren hinterlegt. In Klasse 2 und 4 stehen in
beiden Fassungen je sechs passende Übungen zur Addition zur Verfügung.

Der Sachsen-Browsertest prüft Grundschulkurse für 2 und 4, Jahrgang 13 des
Beruflichen Gymnasiums, die Fassungswechsel, beide Erzeugungswege und alte
Kurslinks. Ein vollständiger Aufgabenpool in Klasse 2 stimmt für Direktkurs
und LiveEditor überein.

### Eingangsstufe der Wirtschaftsschule in Bayern

Der Schulversuch startete 2024/25. Staatliche, kommunale und staatlich anerkannte
vierstufige Wirtschaftsschulen mit Vorklasse in Klasse 6 können nach Genehmigung
teilnehmen. Die letzte vorgesehene Aufnahme in Klasse 5 liegt 2027/28. Für
2025/26 meldete das Kultusministerium sechs weitere einzügige Standorte in
Fürth, Bayreuth, Schwabach, Amberg, Nördlingen und Bad Windsheim. In derselben
Meldung stehen die Kapazitätsregelungen für die beiden Münchner Schulen und Senden.
Die Bekanntmachung veröffentlicht die Stundentafel und verweist auf ISB-Lehrpläne.
Die öffentliche Recherche im ISB-Verzeichnis und in LehrplanPLUS ergab keinen
Mathematik-Fachplan für diese Klasse. Für die lehrplanbezogene Auswahl ist daher
weiterhin Klasse 6 der früheste Jahrgang. [Bekanntmachung](https://www.verkuendung-bayern.de/baymbl/2024-95/),
[Änderung zum 1. April 2025](https://www.verkuendung-bayern.de/baymbl/2025-101/),
[Amtliche Standortmeldung](https://www.bayern.de/erfolgreicher-schulversuch-wird-ausgebaut/),
[ISB-Lehrplanverzeichnis](https://www.isb.bayern.de/schularten/berufliche-schulen/wirtschaftsschule/lehrplan/)

### Neue Oberstufenaufgaben

Der Katalog enthält jetzt je fünf Aufgaben zur Integralrechnung, zu Geraden im
Raum, zu Ebenen im Raum und zu binomialen Hypothesentests. Die Übungen decken
unter anderem Stammfunktionen, bestimmte Integrale, Flächen und Bestände,
Parameterform und Punktproben sowie kritische Werte und Fehlerwahrscheinlichkeiten ab.
Die Aufgaben sind über `project.yml` registriert. Die gemeinsame Themenzuordnung
verwendet sie in den passenden Länderlehrplänen. In Schleswig-Holstein wurde die
Zuordnung der Geraden um den vorhandenen Katalogtag `Vektorgerade` ergänzt.
Die Eingabe und Lösungsanzeige aller 20 Aufgaben wurden im LiaScript-Interpreter geprüft.

Im Schuljahr 2026/27 lassen sich in allen 16 Ländern Kurse mit fünf Aufgaben je
Grundlagenthema zu Integration, Geraden und Ebenen in mindestens einer passenden
Auswahl erzeugen. Das gilt für binomiale Hypothesentests in 14 Ländern.
Niedersachsen prüft vermutete Anteile mit Prognoseintervallen. Die aktuellen
thüringischen Oberstufenfassungen enthalten Prognose- und Konfidenzintervalle.
Die thüringischen Altfassungen mit Hypothesentests können die neuen Übungen verwenden.

### Verbleibende Aufgabenlücken im Schuljahr 2026/27

Die Tabelle nennt unterrepräsentierte Lernbereiche in der jeweiligen Schulstufe.
`node tests/curriculum-coverage.test.cjs --report` listet zusätzlich die ermittelten
Lücken je Schulart, Bildungsgang, Jahrgang, Halbjahr und Niveau im JSON-Format.
Der Bericht prüft die Lernbereiche einzeln gegen den bestehenden Aufgabenpool.
Reine Wiederholungsaufgaben zu anderen Lernbereichen zählen dabei nicht als
Abdeckung des geprüften Bereichs.

| Bundesland | Grundschule und Sekundarstufe I | Oberstufe und berufliche Bildungsgänge |
|---|---|---|
| Baden-Württemberg | G/M/E und Gymnasium. Pythagoras-Anwendungen, Körperberechnungen und Exponentialfunktionen | Kursstufe und Berufliches Gymnasium. Vertiefte Integralrechnung, Abstände und Schnittwinkel sowie profilbezogene Anwendungen von Matrizen |
| Bayern | Grundschule. Geld, Zeit, Masse und Einmaleins. Mittelschule und Wirtschaftsschule. Zinseszins, Tilgung und Körperberechnungen | G9 in Klasse 13. Uneigentliche Integrale, Rotationsvolumen und Normalverteilung. Mathematik-Addita an FOS/BOS. Abschnittsweise definierte Funktionen, komplexe Zahlen und Matrizen |
| Berlin | Grundschule, ISS und Gemeinschaftsschule. Körpernetze, Daten und Zufall. Sekundarstufe I. Pythagoras und Berechnungen an Prismen und Zylindern | Studienstufe und Berufliches Gymnasium. Vertiefte Integralrechnung, Normalverteilung und Konfidenzintervalle |
| Brandenburg | Klassen 5–10. Körpernetze, Maßstab, Pythagoras und zweistufige Zufallsexperimente | Qualifikationsphase. Funktionenscharen, Normalverteilung und Schätzverfahren der beurteilenden Statistik |
| Bremen | Grundschule. Raum, Größen und erste Zufallsexperimente. Oberschule. Tabellen und Zeit-Weg-Diagramme | Qualifikationsphase. Integrationsverfahren des Leistungskurses, Normalverteilung, Parameterschätzung und Konfidenzintervalle |
| Hamburg | Grundschule. Lagebeziehungen, Größen und Zufall. Stadtteilschule und Gymnasium. Körper und Rauminhalt | Studienstufe. Rotationskörper, Funktionenscharen und Normalverteilung |
| Hessen | Haupt-, Real-, Mittelstufen- und Gesamtschulen. Zinsen, Strahlensätze, Pythagoras und Körperberechnungen | E-Phase. Wachstum und Extremwertanwendungen. Qualifikationsphase. Rotationsvolumen und Abstände im Raum |
| Mecklenburg-Vorpommern | Grundschule. Größen und Daten. Regionale Schule und Gymnasium. Zinsrechnung und Körperberechnungen | Qualifikationsphase. Funktionenscharen, weiterführende Integrationsregeln, Matrizen sowie Abstände und Schnittwinkel |
| Niedersachsen | Sekundarstufe I. Satz des Thales, Symmetrien, Zinsrechnung und Additionsverfahren für lineare Gleichungssysteme | Qualifikationsphase. Prognoseintervalle, Ortskurven und Rotationskörper |
| Nordrhein-Westfalen | Haupt-, Real-, Gesamt- und Sekundarschulen. Zinsen, Strahlensätze, Körperberechnungen. Gymnasium. Sinus und exponentielles Wachstum | Qualifikationsphase und Berufliches Gymnasium. Modellierungsaufgaben zu Extremwerten, Abstände im Raum und Konfidenzintervalle |
| Rheinland-Pfalz | Grundschule. Einmaleins und Größen. Realschule plus und IGS. Zinsrechnung, Pythagoras, Prismen und Zylinder | MSS und Berufliches Gymnasium. Exponentialmodelle, vertiefte Integration, Schnittwinkel im Raum und Matrizen |
| Saarland | Gemeinschaftsschule und Gymnasium. Zinsrechnung, Pythagoras-Anwendungen und Potenzfunktionen | Hauptphase der GOS. Anwendungen des Skalarprodukts, Abstände und Winkel im Raum, vertiefte Integration und Normalverteilung |
| Sachsen | Grundschule. Einmaleins, Geld, Zeit, Masse und Datenerhebung. Oberschule. Zinsen und Raumgeometrie | Gymnasium und Berufliches Gymnasium. Matrizen und Schätzverfahren. Im Leistungskurs fehlen Aufgaben zur Normalverteilung |
| Sachsen-Anhalt | Sekundar- und Gemeinschaftsschulen. Aufgabenpraktika mit vernetzten Sachproblemen, Ähnlichkeit und Zinsen | Gymnasium und Berufliches Gymnasium. Rotationsvolumen, Ebenenschnitte, Lagebeziehungen und Konfidenzintervalle |
| Schleswig-Holstein | Grundschule. Formen, Größen und einfache Datenerhebungen. Sekundarstufe I. Strahlensätze und zentrische Streckung | Oberstufe und Berufliches Gymnasium. Integrationsverfahren, Funktionenscharen, Normalverteilung und Konfidenzintervalle |
| Thüringen | Regelschule und Gemeinschaftsschule. Zinsen, Quadratwurzeln und Anwendungen des Satzes des Pythagoras | Qualifikationsphase. Zufallsgrößen und Kenngrößen, Exponential- und trigonometrische Funktionen, vertiefte Integration und Rekonstruktion |

Für die Wiederholung der Abnahme dienen die Generator- und Lehrplankontext-Tests,
`node tests/curriculum-coverage.test.cjs`, die Skripte in `tests/browser/` und
`node scripts/build-course-catalog.cjs --check`.

Der zusätzliche Website-Test ist mit einem isolierten Neuexport des in
`.github/workflows/deploy.yaml` festgelegten Exporters **3.3.8--1.1.0** bestanden.
Der Export las die Markdown-Arbeitskopien unter ihren Projektadressen und
verwendete einen zwischengespeicherten öffentlichen Metadatenkontext.
`scripts/test-site.js` prüfte 1.717 Karten, 269 Themenwerte und 8 Inline-Skripte.
Auch der Generator-Test für diesen Index, die 16 Länder-Browsertests und die
Pages-Browsertests in Chromium, Firefox und WebKit sind bestanden.

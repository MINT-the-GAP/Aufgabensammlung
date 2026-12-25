<!--
author: Martin Lommatzsch
version: 1.0.0
language: de
narrator: Deutsch Female
mode: Presentation
edit: true
comment: Berechne die Polstellen von sechs einfachen gebrochenrationalen Funktionen.

import: https://raw.githubusercontent.com/MINT-the-GAP/lia-board-mode/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-DynFlex/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-timer/main/README.md
import: https://raw.githubusercontent.com/LiaTemplates/Algebrite/master/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-canvas-ocr/main/README.md
import: https://raw.githubusercontent.com/LiaTemplates/JSXGraph/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-coordinate/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-annotation/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-marker/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-orthography/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-Mathe/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-kachel/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-llm/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-resetter/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-freeze-v2/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-mathpath/refs/heads/master/README.md

tags: Gebrochen rationale Funktionen, Polstelle, sehr leicht, sehr niedrig, Berechnen
-->

# Polstellen gebrochenrationaler Funktionen berechnen

<img alt="Vernetzungsgrad 1" src="https://raw.githubusercontent.com/MINT-the-GAP/Aufgabensammlung/refs/heads/main/pics/grad/1.png" width="30" height="30"> <img alt="Schwierigkeitsgrad 1" src="https://raw.githubusercontent.com/MINT-the-GAP/Aufgabensammlung/refs/heads/main/pics/sgrad/1.png" width="120" height="30">

**Berechne** die Polstellen der gegebenen Funktionen. Trage jeweils den $x$-Wert ein.

<section class="dynFlex">

<div class="flex-child">

**$a)\;\;$** $f(x)=\dfrac{1}{x}$

<!-- data-hint-button="1" data-solution-button="3" -->
$x_\mathrm{P}=$ [[ 0 ]] @canvas
@Algebrite.check(0)
[[?]] Setze den Nenner gleich null und prüfe den Zähler an dieser Stelle.
[[?]] @Explain
****************
Der Nenner wird bei $x=0$ null. Der Zähler ist dort $1$ und damit von null verschieden. Also ist $x_\mathrm{P}=0$ die Polstelle.
****************

@resetter

@ADetails(1=BE; Gebrochen rationale Funktionen, Polstelle, Gleichung)

</div>

<div class="flex-child">

**$b)\;\;$** $g(x)=\dfrac{2}{x-3}$

<!-- data-hint-button="1" data-solution-button="3" -->
$x_\mathrm{P}=$ [[ 3 ]] @canvas
@Algebrite.check(3)
[[?]] Addiere in der Nennergleichung auf beiden Seiten $3$.
[[?]] @Explain
****************
$$
\begin{aligned}
x-3 &= 0 &&\quad |+3 \\
x &= 3
\end{aligned}
$$

Der Zähler ist bei $x=3$ von null verschieden, denn er ist konstant $2$. Also ist $x_\mathrm{P}=3$ die Polstelle.
****************

@resetter

@ADetails(1=BE; Gebrochen rationale Funktionen, Polstelle, Äquivalenzumformung)

</div>

<div class="flex-child">

**$c)\;\;$** $h(x)=\dfrac{3}{x+2}$

<!-- data-hint-button="1" data-solution-button="3" -->
$x_\mathrm{P}=$ [[ -2 ]] @canvas
@Algebrite.check(-2)
[[?]] Subtrahiere in der Nennergleichung auf beiden Seiten $2$.
[[?]] @Explain
****************
$$
\begin{aligned}
x+2 &= 0 &&\quad |-2 \\
x &= -2
\end{aligned}
$$

Der Zähler ist bei $x=-2$ von null verschieden, denn er ist konstant $3$. Also ist $x_\mathrm{P}=-2$ die Polstelle.
****************

@resetter

@ADetails(1=BE; Gebrochen rationale Funktionen, Polstelle, Äquivalenzumformung)

</div>

<div class="flex-child">

**$d)\;\;$** $k(x)=\dfrac{4}{2x-8}$

<!-- data-hint-button="1" data-solution-button="3" -->
$x_\mathrm{P}=$ [[ 4 ]] @canvas
@Algebrite.check(4)
[[?]] Addiere in der Nennergleichung auf beiden Seiten $8$.
[[?]] @Explain
****************
$$
\begin{aligned}
2x-8 &= 0 &&\quad |+8 \\
2x &= 8 &&\quad |:2 \\
x &= 4
\end{aligned}
$$

Der Zähler ist bei $x=4$ von null verschieden, denn er ist konstant $4$. Also ist $x_\mathrm{P}=4$ die Polstelle.
****************

@resetter

@ADetails(1=BE; Gebrochen rationale Funktionen, Polstelle, Äquivalenzumformung)

</div>

<div class="flex-child">

**$e)\;\;$** $p(x)=\dfrac{x+1}{x-2}$

<!-- data-hint-button="1" data-solution-button="3" -->
$x_\mathrm{P}=$ [[ 2 ]] @canvas
@Algebrite.check(2)
[[?]] Löse zuerst $x-2=0$. Setze den gefundenen Wert in den Zähler ein.
[[?]] @Explain
****************
$$
\begin{aligned}
x-2 &= 0 &&\quad |+2 \\
x &= 2
\end{aligned}
$$

Bei $x=2$ ergibt der Zähler $2+1=3$. Damit ist der Zähler an dieser Stelle von null verschieden und $x_\mathrm{P}=2$ ist die Polstelle.
****************

@resetter

@ADetails(1=BE; Gebrochen rationale Funktionen, Polstelle, Äquivalenzumformung)

</div>

<div class="flex-child">

**$f)\;\;$** $r(x)=\dfrac{2}{(x-1)^2}$

<!-- data-hint-button="1" data-solution-button="3" -->
$x_\mathrm{P}=$ [[ 1 ]] @canvas
@Algebrite.check(1)
[[?]] Ein Quadrat ist null, wenn seine Basis null ist.
[[?]] @Explain
****************
$$
(x-1)^2=0\quad\Longleftrightarrow\quad x-1=0\quad\Longleftrightarrow\quad x=1
$$

Der Zähler ist bei $x=1$ von null verschieden, denn er ist konstant $2$. Also ist $x_\mathrm{P}=1$ die Polstelle.
****************

@resetter

@ADetails(1=BE; Gebrochen rationale Funktionen, Polstelle, Gleichung)

</div>

</section>

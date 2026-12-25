<!--
version: 1.0.0
language: de
narrator: Deutsch Female
mode: Presentation
edit: true

tags: Hypothesentest, mittel, niedrig, Berechne
comment: Kritischen Wert eines rechtsseitigen Tests bestimmen
-->

# Kritischen Wert eines rechtsseitigen Tests bestimmen

<img src="https://raw.githubusercontent.com/MINT-the-GAP/Aufgabensammlung/refs/heads/main/pics/grad/2.png" alt="Vernetzung: niedrig" width="30" height="30"> <img src="https://raw.githubusercontent.com/MINT-the-GAP/Aufgabensammlung/refs/heads/main/pics/sgrad/3.png" alt="Schwierigkeit: mittel" width="120" height="30">

Eine Münze soll auf eine erhöhte Kopfwahrscheinlichkeit getestet werden. Es gilt $H_0\colon p\le0{,}5$ gegen $H_1\colon p>0{,}5$. Die Münze wird zehnmal unabhängig geworfen. Verworfen wird $H_0$ bei mindestens $k$ Köpfen. Berechne den kleinsten ganzzahligen Wert $k$, bei dem das Signifikanzniveau von $5\,\%$ eingehalten wird.

$k=$ [[ 9 ]]
***************
Die Ablehnungswahrscheinlichkeit ist am Rand $p=0{,}5$ am größten. Für $X\sim B(10;0{,}5)$ gilt $P(X\ge8)=56/1024>0{,}05$ und $P(X\ge9)=11/1024<0{,}05$.
***************

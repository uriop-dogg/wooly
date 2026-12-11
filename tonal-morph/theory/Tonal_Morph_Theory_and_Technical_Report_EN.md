---
title: "Tonal Morph"
subtitle: "Audio Transformation for Transposition, Modes, and Negative Harmony Using Parameterized Exponential Pitch-Class Coordinates"
author: "Wooly"
date: "2026-12-12"
lang: "en"
version: "0.1.0"
document-status: "Published edition"
license-code: "MIT"
license-documentation: "CC BY 4.0"
---

# Tonal Morph

## Audio Transformation for Transposition, Modes, and Negative Harmony Using Parameterized Exponential Pitch-Class Coordinates

**Theory and Technical Report**  
**Document version: 0.1.0 (English edition)**  
**Author: Wooly**  
**Publication date: December 12, 2026**

---

## Document information

| Item | Description |
|---|---|
| Document type | A living technical report integrating a theoretical proposal, numerical experiments, and the current application specification |
| Audience | Tonal Morph users, music-theory researchers, and developers in audio signal processing and music information processing |
| Corresponding application | Tonal Morph v0.1.0 (published December 12, 2026) |
| SHA-256 of the ZIP examined during research | `e936b414a2ebdc74149a07d6e7fe3ba3c7060ca3f9242f3a32f7bc1afc21df00` |
| Implementation status | Simple mode supports shortest-path transformations among seven modes, transposition, and generalized pitch-class-circle reflection |
| Revision policy | Distinguish changes to theory, implementation, numerical validation, and perceptual evaluation |
| Licenses | Source code: MIT License; report and original figures by the author: CC BY 4.0 |

### Licenses

Copyright © 2026 Wooly.

- Tonal Morph source code is distributed under the **MIT License** in `LICENSE` in the application folder.
- Unless stated otherwise, this report and original figures created by Wooly are licensed under **Creative Commons Attribution 4.0 International (CC BY 4.0)**. Reuse requires appropriate attribution, the work's title, a license link, and an indication of any changes.
- Third-party libraries, fonts, quotations, images, audio, and other material retain their own licenses or rights conditions. This notice does not grant rights that Wooly does not hold.
- User-supplied audio and transformed output derived from it are outside the scope of both the source-code and report licenses. Copyright and other rights applicable to the source material still apply.

Official CC BY 4.0 URL: <https://creativecommons.org/licenses/by/4.0/>

> **Abstract**  
> Tonal Morph directly remaps short-time Fourier transform (STFT) amplitudes using a continuous pitch-class coordinate, rather than recognizing frequencies as notes and replacing those notes. Octave-equivalent frequencies are represented as continuous positions on a circle, which is deformed by a small number of parameters derived from exponential functions. A Griffin–Lim-family phase-estimation method reconstructs audio from the transformed amplitude spectrum. Without an intermediate MIDI score or transcription, this produces audio that perceptually evokes transposition, modal changes, and negative harmony while retaining some of the original temporal structure.

---

## 1. Central claim of this report

Tonal Morph does not implement music-theoretic pitch-class operations simply as discrete note-substitution rules. Its central proposal unifies three stages:

1. Map frequencies onto a continuous pitch-class circle with octave equivalence.
2. Continuously deform that circle using parameterized coordinates with exponential density.
3. Apply the deformation directly to STFT amplitudes and reconstruct a waveform through phase estimation.

“Approximation” here is not merely a distance in cents from target notes in twelve-tone equal temperament (12-EDO). Nor does it mean exact agreement with a new arrangement performed in another key or mode. This report uses **perceptual approximation** to mean:

> Constructing audio through spectral transformation that sufficiently evokes the target key, mode, or reflected harmonic relationships, while retaining some temporal characteristics, articulation, rhythm, and timbre of the original audio.

After listening to transformations of multiple pieces, the author considers the current method to have reached a level that offers listeners an interesting musical experience, beyond a numerical demonstration. This judgment motivates the research, but remains the author's empirical assessment and is distinct from future controlled listening experiments.

Evaluation must distinguish at least three levels:

| Level | Question | Current status |
|---|---|---|
| Numerical accuracy at scale points | How many cents separate the transformed pitch-class set from the target mode? | Shortest paths in all 42 directions numerically validated |
| Amplitude-remapping implementation | Are STFT amplitudes remapped according to the defined mapping? | Inverse mappings, interpolation, and audio output automatically tested |
| Perceptual musical effect | Are the musical character, mode, and reflection perceived musically? | Promising in the author's listening examples; systematic listening experiments remain future work |

---

## 2. Continuous pitch class and the octave circle

### 2.1 Pitch represented by logarithmic frequency

For positive frequency $f$ and reference frequency $f_0$, define logarithmic frequency as

\[
x=\log_2\frac{f}{f_0}
\]

Doubling the frequency gives

\[
\log_2\frac{2f}{f_0}=x+1
\]

Thus, identifying pitches separated by octaves, the pitch-class position is the fractional part

\[
h=\{x\}=x-\lfloor x\rfloor\in[0,1)
\]

This report calls this quantity **continuous pitch class**.

The circular representation is consistent with the psychoacoustic distinction between pitch height and pitch chroma, the quality that repeats within each octave. Shepard experimentally demonstrated circularity in relative-pitch judgments and discussed why a simple line is insufficient to represent perceived pitch. The particular exponential coordinates and audio transformation defined here, however, are the construction proposed in this research.

### 2.2 What “pitch class” means in this report

The Japanese term translated here as pitch class is not restricted to note spelling in classical theory or a role in functional harmony. Names such as C, C♯/D♭, and D are **discrete display labels** for 12-EDO positions within the continuous quantity $h$.

The same framework therefore accommodates:

- Tuning with A4 other than 440 Hz
- Fractional-cent offsets from 12-EDO notes
- Just-intonation ratios
- Microtones
- Continuous pitch positions between 12-EDO note labels

For example, a frequency ratio $r$ relative to the reference has pitch-class position

\[
h=\{\log_2 r\}
\]

The position in cents, measured upward around the circle from the reference, is

\[
c_{\mathrm{ref}}=1200h\qquad (0\le c_{\mathrm{ref}}<1200)
\]

This is a **position relative to the reference**, not itself the deviation from the nearest 12-EDO note. Define the index of the nearest 12-EDO note as

\[
q=\left\lfloor 12h+\frac12\right\rfloor\pmod {12}
\]

Its signed deviation can then be written, for example, as

\[
\delta_{\mathrm{12EDO}}
=1200\left(\left\{h-\frac q{12}+\frac12\right\}-\frac12\right)
\]

The usual range is $-50\le\delta_{\mathrm{12EDO}}<50$ cents. At an exact halfway position of 50 cents, these equations round to the upper note.

### 2.3 Distinguishing the circle from actual frequency

Continuous pitch class $h$ is a position on the circle, not an actual frequency. Returning to actual frequency requires the integer octave number

\[
n=\left\lfloor\log_2\frac{f}{f_0}\right\rfloor
\]

and the reconstruction

\[
f=f_0\,2^{n+h}
\]

This research distinguishes **a mapping on the circle** from **the implementation rule that lifts it into a particular octave interval**. This distinction is essential to within-octave cyclic transposition, ordinary frequency transposition, and fixed-octave mode transformations.

---

## 3. Starting point of the discovery: $M$ and $m$ coordinates

### 3.1 Pitch-class coordinates that return toward frequency ratios

The conventional continuous pitch class $h$ is uniformly spaced in logarithmic frequency. Consider instead these two functions:

\[
M(h)=2^h-1
\]

\[
m(h)=2\left(1-2^{-h}\right)
\]

Both are strictly increasing and satisfy

\[
M(0)=m(0)=0,\qquad M(1)=m(1)=1
\]

The $M$ coordinate returns the logarithmically equalized pitch positions toward a frequency-ratio representation; $m$ is its reflected counterpart.

### 3.2 Equal divisions produce rational ratios

Divide the $M$ coordinate into $n$ equal parts:

\[
M(h_k)=\frac{k}{n}
\]

Then

\[
2^{h_k}=1+\frac{k}{n}
\]

Equal divisions in this coordinate therefore give low-order rational frequency ratios directly.

Similarly,

\[
m(h_k)=\frac{k}{n}
\]

implies

\[
2^{h_k}=\frac{2n}{2n-k}
\]

These expressions describe the corresponding ratios.

Representative examples follow.

| Coordinate | Divisions | Ratios in one octave (including endpoint 2) | Musical interpretation |
|---|---:|---|---|
| $M$ | 3 | $1,\,4/3,\,5/3,\,2$ | An inversion of a major triad |
| $m$ | 3 | $1,\,6/5,\,3/2,\,2$ | A minor triad |
| $M$ | 4 | $1,\,5/4,\,3/2,\,7/4,\,2$ | A major-triad-based tetrad with the harmonic seventh |
| $m$ | 4 | $1,\,8/7,\,4/3,\,8/5,\,2$ | The circle-reflected counterpart of the preceding arrangement |

This phenomenon inspired Tonal Morph. In equal temperament, equal divisions of an octave mean equal divisions of logarithmic frequency $h$. Changing the coordinate itself makes just-intonation-like rational chords appear as equal divisions.

### 3.3 Unifying $M$, $h$, and $m$ in one family

The coordinates $M$ and $m$ become special cases of the exponential family defined in the next section:

\[
X_{+1}=M,\qquad X_0=h,\qquad X_{-1}=m
\]

This unification permits continuous exploration between major and minor, and beyond, starting from coordinates that generate just-intonation-like chords.

---

## 4. Exponential morph coordinates

### 4.1 Basic exponential mapping

For a real parameter $V$, define a function on $[0,1]$ by

\[
X_V(x)=
\begin{cases}
\dfrac{2^{Vx}-1}{2^V-1}, & V\neq0,\\[8pt]
x, & V=0
\end{cases}
\]

Its inverse is

\[
I_V(y)=
\begin{cases}
\dfrac{\log_2\!\left(1+(2^V-1)y\right)}{V}, & V\neq0,\\[8pt]
y, & V=0
\end{cases}
\]

These definitions include the identity at zero.

For $V\neq0$,

\[
X_V'(x)=\frac{V\ln2\,2^{Vx}}{2^V-1}>0
\]

so $X_V$ is strictly increasing and never reverses direction. At the endpoints,

\[
X_V(0)=0,\qquad X_V(1)=1
\]

always holds.

### 4.2 Harmonic Value $V$

The parameter $V$ controls the direction and strength of the exponential pitch-class density. This research calls it **Harmonic Value**.

| $V$ | Coordinate |
|---:|---|
| $+1$ | $M(h)=2^h-1$ |
| $0$ | Conventional logarithmic pitch class $h$ |
| $-1$ | $m(h)=2(1-2^{-h})$ |

No claim is made that musical “brightness” increases monotonically as $V$ grows without bound. It is useful as a deformation axis including major/minor coloration, but is not psychological brightness itself. Optimized mode transformations can require values beyond ±4. The current Advanced view permits $-16\le V\le16$.

### 4.3 A real-line lift with joining position ι

Let ι (iota) rotate the joining position of the exponential density. For real $u$, define

\[
L_{V,\iota}(u)
=
\lfloor u-\iota\rfloor
+X_V\!\left(\{u-\iota\}\right)
\]

The inverse lift is

\[
Q_{V,\iota}(y)
=
\iota+\lfloor y\rfloor
+I_V\!\left(\{y\}\right)
\]

These lifts are related by inversion.

The lift $L_{V,\iota}$ satisfies

\[
L_{V,\iota}(u+1)=L_{V,\iota}(u)+1
\]

It is therefore a degree-one lift of a circle map to the real line. Values are continuous at the joining point, although for general $V\neq0$ the left and right derivatives need not agree. The coordinate is continuous and monotone on the circle, but generally only piecewise smooth.

The application labels ι the inversion parameter (Japanese: inversion coefficient), because changing it can produce pitch-class correspondences resembling chord inversions. Mathematically, it specifies the joining position or phase of the exponential density, rather than solely a conventional chord inversion. It is distinct from the reflection controlled by σ.

### 4.4 The four-variable morph coordinate

Represent a coordinate state by

\[
p=(V,\sigma,\tau,\iota)
\]

where

\[
V\in\mathbb R,\qquad
\sigma\in\{+1,-1\},\qquad
\tau\in\mathbb R/\mathbb Z,\qquad
\iota\in\mathbb R/\mathbb Z
\]

specifies the parameter domains.

First shift the input pitch class $h$ to

\[
u_p(h)=\{\sigma(h-\tau)\}
\]

and define the coordinate function as

\[
C_p(h)
=L_{V,\iota}\!\left(u_p(h)\right)-L_{V,\iota}(0)
\]

The inverse coordinate is

\[
C_p^{-1}(z)
=
\left\{
\tau+\sigma\,
Q_{V,\iota}\!\left(L_{V,\iota}(0)+z\right)
\right\}
\]

This completes the coordinate pair.

For source state $p_a$ and target state $p_b$, the basic Tonal Morph mapping is

\[
T_{p_a\to p_b}(h)
=C_{p_b}^{-1}\!\left(C_{p_a}(h)\right)
\]

Its inverse is obtained simply by exchanging the parameter pair:

\[
T_{p_a\to p_b}^{-1}=T_{p_b\to p_a}
\]

### 4.5 Roles of the parameters

| Variable | Name | Mathematical role | Musical use |
|---|---|---|---|
| $V$ | Harmonic Value | Direction and strength of exponential density | Major/minor character, mode shape, chord color |
| ι | Inversion parameter | Joining position or phase of exponential density | Scale shaping and inversion-like correspondences |
| τ | Tonal position / transposition amount | Rotation of the circle | Transposition and relocation of reflection |
| σ | Reflection | Preserve or reverse orientation | Switch between ordinary orientation and negative harmony |

For a **single direct transformation** changing only $V$ and ι, the mapping is continuous and monotone on the pitch-class circle and fixes the global origin $h=0$, so its usual lift to actual frequency is also continuous at octave endpoints. Lifting a τ rotation or σ reflection into a fixed octave interval can, however, introduce wrap discontinuities in actual frequency, even though the circle map is single-valued and continuous. Moreover, **cyclic mode transformations composing several locally re-referenced maps** may not fix the global origin exactly, even when each basic mapping uses only $V$ and ι. Section 8.1 discusses this boundary issue.

---

## 5. Transposition and generalized negative harmony

### 5.1 Within-octave cyclic transposition

A rotation on the pitch-class circle is

\[
R_\tau(h)=\{h+\tau\}
\]

It is single-valued on the circle, not a multivalued function. When lifted into the fixed octave interval $[f_0 2^n,f_0 2^{n+1})$, a position passing the upper endpoint wraps to the lower endpoint of that same interval. The application calls this **within-octave cyclic transposition**.

### 5.2 Ordinary frequency transposition

Multiplying all actual frequencies by $2^\tau$ is called **ordinary frequency transposition**:

\[
f'=f\,2^\tau
\]

This method crosses octave boundaries freely, rather than wrapping from one endpoint to the other within a fixed interval.

### 5.3 General pitch-class-circle reflection

This research treats negative harmony as a general reflection of the pitch-class circle,

\[
N_a(h)=\{a-h\}
\]

rather than restricting it to a particular fixed axis.

Combining reflection about the origin (σ=-1) with rotation τ in Tonal Morph gives

\[
h'=\{-h+\tau\}
\]

Thus $a=\tau$ constructs any $N_a$. Its geometric fixed points are the two antipodal circle positions satisfying $2h=a\pmod1$.

Rules commonly presented as negative harmony often fix the reflection position to one particular tonal relationship. This method includes such rules as special cases of general pitch-class-circle reflection. Exponential deformation or mode mappings can also precede reflection, allowing continuous audio transformations beyond simple pitch-class reflection.

---

## 6. Two basic mappings that produce modal transformations

### 6.1 The seven modes considered

Set the common tonic to zero and express positions in 12-EDO semitones.

| Mode | Semitone set |
|---|---|
| Ionian | 0, 2, 4, 5, 7, 9, 11 |
| Dorian | 0, 2, 3, 5, 7, 9, 10 |
| Phrygian | 0, 1, 3, 5, 7, 8, 10 |
| Lydian | 0, 2, 4, 6, 7, 9, 11 |
| Mixolydian | 0, 2, 4, 5, 7, 9, 10 |
| Aeolian | 0, 2, 3, 5, 7, 8, 10 |
| Locrian | 0, 1, 3, 5, 6, 8, 10 |

### 6.2 Mapping A found by numerical search

Let $A$ map Ionian to Aeolian. The source and target $(V,\iota)$ values are:

\[
p_{I,A}=(-4.093270388803786,\ 0.875650258731518)
\]

\[
p_A=(2.931047940241621,\ 0.248391230279876)
\]

\[
A=T_{p_{I,A}\to p_A}
\]

Across the seven 12-EDO scale notes, RMSE is approximately 0.707 cents and maximum single-note error approximately 1.234 cents.

### 6.3 Mapping P found by numerical search

Let $P$ map Ionian to Phrygian:

\[
p_{I,P}=(4.073475503695127,\ 0.457685542662845)
\]

\[
p_P=(-2.917211103405939,\ 0.001604653043310)
\]

\[
P=T_{p_{I,P}\to p_P}
\]

Across the seven 12-EDO scale notes, RMSE is approximately 0.610 cents and maximum single-note error approximately 1.110 cents.

### 6.4 An important interpretation

The Ionian-side parameters used by $A$ differ from those used by $P$. This is therefore not a model representing seven modes as seven points on a single $(V,\iota)$ plane.

The basic objects are two highly accurate **inter-coordinate mappings** $A,P$, their inverses, reference shifts, and compositions. The unusually high accuracy of Ionian↔Aeolian and Ionian↔Phrygian using few parameters led to the discovery of the cyclic structure in the next section.

---

## 7. Cyclic mode transformation

### 7.1 Local reference shifts

Define the conjugated action of a circle mapping $T$ at reference position $r\in[0,1)$ by

\[
T^{[r]}(h)
=\left\{r+T\!\left(\{h-r\}\right)\right\}
\]

This defines the local-reference operation.

It is not transposition of the entire actual-frequency axis. It changes the local origin used to compute exponential deformation while preserving the pitch-class set during re-referencing. The required reference positions relative to the tonic are

\[
r\in\left\{0,\frac5{12},\frac7{12},\frac{10}{12}\right\}
\]

For tonic C, these correspond to C, F, G, and B♭.

### 7.2 A heptagram-shaped cycle

Applying $A,P$ and their inverses to pitch-class sets with appropriate reference shifts produces the following seven-step cycle:

\[
\boxed{
\mathrm{Ionian}
\to\mathrm{Phrygian}
\to\mathrm{Mixolydian}
\to\mathrm{Locrian}
\to\mathrm{Dorian}
\to\mathrm{Lydian}
\to\mathrm{Aeolian}
\to\mathrm{Ionian}
}
\]

Relative to the conventional modal rotation order

\[
I,\ Dor,\ Phr,\ Lyd,\ Mix,\ Aeo,\ Loc
\]

the cycle advances by two vertices at a time, giving the same ordering as the star polygon \(\{7/2\}\).

```mermaid
flowchart LR
    I[Ionian] --> P[Phrygian]
    P --> M[Mixolydian]
    M --> Lc[Locrian]
    Lc --> D[Dorian]
    D --> Ly[Lydian]
    Ly --> A[Aeolian]
    A --> I
```

### 7.3 Forward edges

| Source | Operation | Local reference | Target | Single-step RMSE |
|---|---:|---:|---|---:|
| Ionian | $P$ | 0 | Phrygian | 0.610 cent |
| Phrygian | $A^{-1}$ | 5/12 | Mixolydian | 1.377 cent |
| Mixolydian | $P$ | 5/12 | Locrian | 0.610 cent |
| Locrian | $A^{-1}$ | 10/12 | Dorian | 1.377 cent |
| Dorian | $A^{-1}$ | 7/12 | Lydian | 1.377 cent |
| Lydian | $P$ | 7/12 | Aeolian | 0.610 cent |
| Aeolian | $A^{-1}$ | 0 | Ionian | 1.377 cent |

Three edges use $P$ and four use re-referenced $A^{-1}$; together they close the cycle.

### 7.4 Reverse edges

| Source | Operation | Local reference | Target | Single-step RMSE |
|---|---:|---:|---|---:|
| Ionian | $A$ | 0 | Aeolian | 0.707 cent |
| Aeolian | $P^{-1}$ | 7/12 | Lydian | 1.066 cent |
| Lydian | $A$ | 7/12 | Dorian | 0.707 cent |
| Dorian | $A$ | 10/12 | Locrian | 0.707 cent |
| Locrian | $P^{-1}$ | 5/12 | Mixolydian | 1.066 cent |
| Mixolydian | $A$ | 5/12 | Phrygian | 0.707 cent |
| Phrygian | $P^{-1}$ | 0 | Ionian | 1.066 cent |

### 7.5 Shortest paths

Let $(i,j)$ be vertex indices on the seven-cycle. Define forward and reverse distances as

\[
d_+=(j-i)\bmod7,
\qquad
d_-=(i-j)\bmod7
\]

Because seven is odd, the two distances between distinct modes cannot tie. Choosing the smaller gives a unique shortest path of at most three edges. The current application uses this shortest path.

### 7.6 Numerical accuracy

Shortest paths in all 42 directions were checked against the seven-note 12-EDO scale sets.

| Metric | Worst value | Example |
|---|---:|---|
| Scale RMSE | 2.501315686 cent | Lydian → Mixolydian |
| Maximum single-note error | 6.258432871 cent | Lydian → Mixolydian |

This is numerical validation at a finite set of 12-EDO scale points, not an analytical error bound for the entire continuous mapping. Nevertheless, the worst single-note error is about 6.26 cents, indicating very accurate scale-point correspondence.

### 7.7 Research-side numerical experiment: seven-step composition

At each step, the approximate output of the preceding step was used directly, without replacing it with an ideal mode. Returning to Ionian after seven steps gave:

| Direction | RMSE after seven steps | Maximum error after seven steps |
|---|---:|---:|
| Forward | 0.921437347 cent | 1.334733010 cent |
| Reverse | 1.332828219 cent | 2.240224225 cent |

Errors do not increase proportionally with the number of steps; some cancel along the path. These values were recalculated as research-side experiments when preparing the report. Application tests cover shortest paths in all 42 directions; the seven-step cycle values are not a product-test guarantee.

### 7.8 Paths prioritizing scale-point accuracy

Between any two modes are two simple paths around the seven-cycle, one in each direction. Choosing by lower target scale-point RMSE instead of fewer steps improves the worst values across all 42 directions to:

| Metric | Worst value, accuracy-prioritized paths |
|---|---:|
| Scale RMSE | 1.377105423 cent |
| Maximum single-note error | 2.924413612 cent |

In 11 of the 42 directions, the longer path gives smaller scale-point errors. However, accurate scale points alone do not ensure a natural deformation of the continuous spectrum between them. The current application uses shortest paths to limit the number of mappings and avoid unnecessary complexity between scale points. Accuracy-prioritized paths remain research results and are not implemented in the application.

---

---

## 8. Lifting circle mappings to actual frequency

### 8.1 Fixed octave numbers and boundary considerations

For reference frequency $f_0$, define

\[
x=\log_2\frac{f}{f_0},\qquad
n=\lfloor x\rfloor,\qquad
h=x-n
\]

If $\mathcal M$ is the composed mode mapping on the circle, applying only the modal transformation yields

\[
f'=f_0\,2^{n+\mathcal M(h)}
\]

as the output frequency.

Crucially, the integer octave number $n$ is not updated when a local mode-map reference shifts to C, F, G, B♭, or another position. Local reference shifts are used only in conjugation on the pitch-class circle; actual frequencies return to the fixed octave intervals defined by the initial $f_0$.

This is an implementation rule adopted for audio transformation, not the unique lift determined automatically by the circle mapping. It returns output to the interval with octave number $n$ obtained from the original fixed reference. However, **continuity on the circle and continuity on the actual-frequency axis are different conditions**.

The implementation normalizes $\mathcal M(h)$ to a representative in $[0,1)$ at every step. Composing basic mappings with local reference shifts may produce a circle map that does not fix the initial global origin $h=0$ exactly. Even if the circle mapping is continuous, its representative wraps from one to zero where it crosses the origin. In

\[
f'=f_0\,2^{n+\mathcal M(h)}
\]

using this representative while holding $n$ fixed wraps actual frequency across an octave boundary at that position, creating a discontinuity on the ordinary real line.

For example, the current shortest-path Ionian-to-Mixolydian composition gives

\[
1200\,\mathcal M(0)=1198.1564821919906\ \mathrm{cent}
\]

which is approximately $-1.843518$ cents from the origin in circular distance. Ionian to Dorian gives approximately $+0.135752$ cents. Thus, not updating $n$ during local reference shifts does not guarantee boundary continuity in actual frequency for general composed mode mappings.

An alternative that strictly requires actual-frequency continuity can use a continuous real-valued lift satisfying $\widetilde{\mathcal M}(h+1)=\widetilde{\mathcal M}(h)+1$. That permits output outside the fixed octave interval and differs from the current application rule. This report describes the current method as **continuous on the pitch-class circle, but using fixed intervals that may introduce wrap boundaries in actual frequency**.

### 8.2 Processing order in Simple mode

Simple mode performs the circular operations in this order:

1. Cyclic mode transformation $\mathcal M$
2. Reflection about the origin using σ
3. Transposition using τ

For within-octave cyclic transposition,

\[
h'=\{\sigma\mathcal M(h)+\tau\}
\]

\[
f'=f_0\,2^{n+h'}
\]

For ordinary frequency transposition,

\[
h'=\{\sigma\mathcal M(h)\}
\]

\[
f'=f_0\,2^{n+h'+\tau}
\]

Only ordinary frequency transposition crosses the fixed octave boundaries by applying the final factor $2^\tau$.

### 8.3 Direct transformation in Advanced mode

Advanced mode specifies source and target four-variable states

\[
p_a=(V_a,\sigma_a,\tau_a,\iota_a),
\qquad
p_b=(V_b,\sigma_b,\tau_b,\iota_b)
\]

for a direct transformation.

Within-octave cyclic transposition uses

\[
f'=f_0\,2^{n+T_{p_a\to p_b}(h)}
\]

as its frequency mapping.

For ordinary frequency transposition, τ is taken outside the circular coordinate. First compute

\[
x_a=\log_2\frac{f}{f_0}-\tau_a,
\qquad
n=\lfloor x_a\rfloor,
\qquad
h=\{x_a\}
\]

Then use the states with τ set to zero,

\[
\bar p_a=(V_a,\sigma_a,0,\iota_a),
\qquad
\bar p_b=(V_b,\sigma_b,0,\iota_b)
\]

to obtain

\[
f'=f_0\,2^{\tau_b+n+T_{\bar p_a\to\bar p_b}(h)}
\]

as the output frequency.

Simple mode composes several basic mappings, whereas Advanced mode applies a single pair of four-variable states. It is not assumed that every multistep modal path in Simple mode can be replaced by one such parameter pair.

---

## 9. Transforming the audio spectrum

### 9.1 Why MIDI is not an intermediate representation

One possible approach to changing keys or modes is to infer notes from audio, convert them to MIDI or a score, substitute notes, and resynthesize. This requires note recognition, source separation, performance estimation, and a new performance with another sound source.

Tonal Morph instead moves the input's frequency components directly, without recognizing notes. Voices, instruments, reverberation, harmonics, inharmonic partials, and noise are all subject to the same mapping. Harmonic series and timbre therefore change too. This timbral change is both a side effect and part of Tonal Morph's distinctive sound.

### 9.2 STFT

Let the input waveform be $x[\ell]$ and use the periodic Hann window

\[
w[j]=\frac12-\frac12\cos\left(\frac{2\pi j}{N}\right),
\qquad j=0,\ldots,N-1
\]

For frame index $t$ and FFT bin $k$, write the STFT as

\[
X[t,k]=\operatorname{STFT}_w(x)[t,k]
\]

and its amplitude as

\[
A[t,k]=|X[t,k]|
\]

These define the frame-wise amplitude representation.

The implementation defaults are

\[
N=8192,\qquad H=2048=N/4
\]

for window length and hop size.

### 9.3 Inverse lookup from output positions

Let the forward frequency mapping be

\[
f_{\mathrm{out}}=\Phi(f_{\mathrm{in}})
\]

For the amplitude at output FFT-bin center frequency $f_k$, use the inverse mapping

\[
f_{\mathrm{src}}=\Phi^{-1}(f_k)
\]

to locate the input position, then linearly interpolate its amplitude.

Let the real-valued input bin position be

\[
b=\frac{Nf_{\mathrm{src}}}{f_s}
\]

With $j=\lfloor b\rfloor$ and $r=b-j$, the target amplitude is

\[
\widetilde A[t,k]
=(1-r)A[t,j]+rA[t,j+1]
\]

This is linear interpolation between neighboring FFT bins.

The key implementation decisions are:

- Remap amplitude, not power.
- Do not apply a Jacobian-based amplitude correction.
- Compose multistep mode mappings mathematically first.
- Retrieve the amplitude only once through the composed inverse map, rather than interpolating or resynthesizing at each step.
- Obtain output DC from input DC.
- Set amplitude to zero when the inverse lookup exceeds the input Nyquist frequency.

Consequently, this is not an energy-preserving transformation. It is a musical mapping that places input amplitude values at output positions, rather than compensating amplitude density for stretching or compression of frequency intervals.

### 9.4 A spectrum that need not correspond to any waveform

An arbitrarily constructed STFT amplitude $\widetilde A$ need not be exactly realizable by a real waveform. The modified STFT and modified STFT magnitude studied by Griffin and Lim likewise need not themselves be valid signal STFTs; the problem is to estimate a signal with a nearby STFT.

Tonal Morph uses precisely this property: first design target amplitudes by musical rules, then iteratively find a waveform with a consistent STFT close to that target.

```mermaid
flowchart TD
    A[Input audio] --> B[STFT amplitude]
    B --> C[Remap amplitudes using the pitch-class map]
    C --> D[Target amplitude spectrogram]
    D --> E[GLA / FGLA / AGLA phase estimation]
    E --> F[Transformed audio]
```

---

## 10. Phase estimation and waveform reconstruction

### 10.1 Griffin–Lim projection

Let the target amplitude be \(\widetilde A\). The projection that retains the current waveform $x_r$'s STFT phase while replacing its amplitude by the target is

\[
P_A(x_r)
=
\operatorname{iSTFT}
\left(
\widetilde A\,
e^{i\arg\operatorname{STFT}(x_r)}
\right)
\]

Griffin–Lim-family methods recover phase by alternating this amplitude constraint with projection onto consistent STFTs arising from waveforms.

Initial phases use a fixed-seed pseudorandom generator. This supports deterministic results for the same input and settings; it does not guarantee bitwise agreement across browsers or implementations in other languages.

### 10.2 Updates in the current AGLA implementation

The application implements the two-inertial-sequence structure of Nenov et al.'s Accelerated Griffin–Lim Algorithm (AGLA) in the waveform domain. If $P_A(x_r)$ is the projected waveform at that iteration and $(t_r,d_r)$ are auxiliary sequences, the code updates them as follows:

\[
\widehat x_{r+1}=P_A(x_r)
\]

\[
t_{r+1}=(1-\gamma)d_r+\gamma\widehat x_{r+1}
\]

\[
\Delta_{r+1}=t_{r+1}-t_r
\]

\[
x_{r+1}=t_{r+1}+\alpha\Delta_{r+1}
\]

\[
d_{r+1}=t_{r+1}+\beta\Delta_{r+1}
\]

The coefficients are

\[
\alpha=0.95,\qquad
\beta=1,\qquad
\gamma=1.3
\]

The final output uses $\widehat x$ from the last amplitude projection and inverse STFT. The default iteration count is 24.

These coefficients are experimental settings evaluated by listening in the current application. No claim is made that this coefficient tuple satisfies Nenov et al.'s sufficient convergence conditions. Accordingly, the application must not be described as having convergence guaranteed for these coefficients by the paper's theorem. The bundled tests check finite values, reproducibility, silence, multiple window lengths, and shared stereo scaling.

### 10.3 GLA and FGLA

Ordinary GLA and FGLA remain selectable for comparison.

The FGLA acceleration coefficient displayed in the UI is

\[
m=0.99
\]

but its effective internal coefficient is

\[
\frac{m}{1+m}
=\frac{0.99}{1.99}
\approx0.497487
\]

Reimplementations must distinguish the displayed value from the coefficient used in the update.

### 10.4 Inverse STFT and output

Each inverse-FFT frame is multiplied by the same Hann window and overlap-added. Each sample is normalized by the sum of squared window values.

The input is zero-padded by half a window at the beginning. The end receives sufficient zero padding to align the frame count with the hop, and the final signal is cropped to the same sample count as the decoded input.

Channels are reconstructed independently. Only when the global peak exceeds −1 dBFS is a common gain applied to all channels; the result is saved as 16-bit PCM WAV.

This processing does not preserve the original left/right phase relationships. Channel count is maintained, but preservation of the original stereo image is not claimed. It uses the sample rate after browser decoding, which need not always match the sample rate recorded in the source file container.

---

## 11. Current application interaction model

### 11.1 Simple view

Simple mode lets users choose musically meaningful operations without entering the numerical deformation parameters directly.

| Control | Description |
|---|---|
| Octave Reference (Tonic) | A4 tuning, reference note, cents offset |
| Mode | Source and target modes, selected from seven modes |
| Transposition target | Note, cents offset, within-octave cyclic or ordinary frequency transposition |
| Negative harmony | Change σ from +1 to −1 |
| Reconstruction | AGLA, FGLA, GLA, window length, hop size, iteration count |

The mode path compares forward and reverse distances on the seven-cycle and chooses the shorter. Identical modes give the identity map. Reflection and transposition follow the mode map; amplitude remapping and phase estimation each run only once.

### 11.2 Advanced view

Advanced mode directly specifies the source and target values of

\[
V,\ \sigma,\ \tau,\ \iota
\]

It explores a continuous musical space not limited to existing key or mode names.

The direct transformation is not surjective onto all possible $n$-note chord sets. It explores a structured family of mappings generated by a few parameters. A distinctive feature is that this space includes ordinary logarithmic pitch class, just-intonation-like $M,m$ coordinates, major/minor and Phrygian transformations, reflection, and transposition.

### 11.3 Graph

The before/after graphs show a pitch-class distribution derived from the full-recording FFT amplitudes and a **prediction** of their remapping under the current transformation. They are not a reanalysis of the output audio generated by AGLA.

The all-octave average gives equal weight to each octave's amplitude at the same pitch-class position. Single-octave display uses only the selected frequency interval beginning at A. Left and right channel amplitudes are averaged so that opposite phases do not cancel.

Gaussian smoothing affects only the graph display, not audio transformation or scale-reference markers.

### 11.4 Boundary-amplitude search

Combining reflection with within-octave cyclic transposition produces wrapping at fixed octave boundaries. The helper evaluates full-recording FFT amplitudes at input frequencies inverse-mapped from positions within 10 cents on either side of each boundary. It finds target positions with low average amplitude, or high amplitude for comparison.

This does not directly optimize frame-wise STFT amplitudes or actual beating. It proposes candidates from the full-recording FFT and does not guarantee the perceptual result after reconstruction.

---

## 12. Validation results

### 12.1 Automated tests

All 14 bundled Node.js test files passed for the version examined on December 12, 2026.

| Category | Main checks |
|---|---|
| morph | 19,026 inverse-map cases, circular error, original Negallel compatibility, V=±16 |
| mode | 49 mode pairs, shortest paths, fixed octaves, forward/inverse maps, reflection and both transposition methods |
| simple controls | 3,456 combinations, scale sets, tuning, finite bins |
| natural | Octave crossings, signed τ, peak frequencies |
| AGLA | Four window lengths, determinism, finite values, silence, hop ranges, WAV |
| FGLA | First iteration, determinism, finite values, silence, four window lengths |
| FFT / GLA | FFT round trip, 64 iterations, short inputs, common stereo gain |
| graph | Identity map, octave display, averaging, transposition, logarithmic display |
| spectrum | Full-recording FFT versus independent DFT; no cancellation of opposite-phase stereo |
| boundary | Known valleys/peaks, all mapping directions, round-trip conversion, silent/flat inputs |
| input | Numeric ranges, note spellings, ordinary frequency transposition input rules |

The maximum observed circular error in forward/inverse morph-coordinate mapping was

\[
4.4408920985\times10^{-16}
\]

which is at the scale of double-precision floating-point rounding error.

### 12.2 Mode accuracy

Across all 42 shortest-path directions used by the application, maximum RMSE was approximately 2.501 cents and maximum single-note error approximately 6.258 cents, as above. Tests cover path lengths, inverses, fixed octaves, reflection, and both transposition methods for all 49 pairs including identity pairs.

### 12.3 Audio output check

A development smoke test applied multistep mode mappings to stereo audio and confirmed finite WAV output with 24 AGLA iterations. That check used a window length of 4096, distinct from the current default of 8192.

This checks successful audio-file generation. It is not a listening experiment guaranteeing audio quality or mode perception in all 42 directions.

### 12.4 The author's listening observations

The author observed the following in multiple pieces, including major- and minor-key music:

- Changing only (V,ι) can evoke parallel major/minor or Phrygian relationships while retaining the original temporal structure.
- Transformations using τ can produce clearly perceived transposition.
- Circular reflection using σ and τ can produce the same kind of negative-harmony audio as the original Negallel application.
- Cyclic mode transformations can audibly change musical character in ways distinct from simple pitch shifting.
- In multiple tested examples, transformed audio remained recognizable as the original piece and musically coherent.

This perceptual musical effect is central to the method's utility. Its strength need not be the same for every piece: tonic, chord progression, melodic emphasis, timbre, percussion, and recording density all affect the result. Future listening experiments should separately evaluate target perception, naturalness, resemblance to the original, and musical interest, rather than relying only on scale-point error.

---

## 13. Significance and core contribution

### 13.1 Applying music theory directly to audio

The method applies continuous pitch-class mappings directly to spectra rather than MIDI or transcription results. It therefore also applies to complex musical audio for which note sequences cannot be obtained.

### 13.2 From just-intonation-like coordinates to general coordinates

The exponential coordinates are not based on assuming an arbitrary deformation function first. The starting point is the musical observation that equal divisions of $M,m$ produce low-order rational chords. These coordinates and conventional logarithmic pitch class $h$ are unified as

\[
X_{+1},\ X_0,\ X_{-1}
\]

within one function family.

### 13.3 A few mappings connect seven modes

Composing the two accurate Ionian↔Aeolian and Ionian↔Phrygian mappings with local reference shifts creates a closed cycle joining all seven modes. Crucially, this is not the result of independently interpolating every mode pair.

### 13.4 A transformation space beyond existing music-theory labels

The continuous parameters in Advanced mode also include regions that do not match existing mode or chord names. Such regions need not be musically incoherent. The possibility of perceptually natural transformations not yet named by existing theory makes Tonal Morph an exploratory musical instrument.

### 13.5 Relationship to prior work

This research connects to established concepts including:

- Octave repetition and circular pitch-chroma representations
- Modification of STFT amplitudes
- Phase recovery by Griffin–Lim, FGLA, and AGLA
- Transposition, modes, and reflection of pitch-class sets

The core proposal is the integrated use of exponentially parameterized continuous pitch-class coordinates, a seven-mode cycle arising from two basic mappings, and direct amplitude remapping for audio. A comprehensive prior-art review has not established a “world first”; appropriate claims are “the method proposed here” and “to the author's knowledge.”

---

## 14. Scope of interpretation

The following distinctions clarify the method's scope.

1. **It does not exactly reproduce a rearrangement.**  
   It differs from a musician performing the piece in another mode: one frequency mapping is applied to the original audio.

2. **It does not recognize notes.**  
   Chords and melodies are not extracted and processed separately. In principle, all components, including percussion, undergo the transformation.

3. **Harmonic structure and timbre change.**  
   A fundamental and its overtones are not guaranteed to remain an integer harmonic series after transformation.

4. **Energy preservation is not the objective.**  
   Amplitude values are retrieved according to the musical map without a Jacobian correction.

5. **Phase and the stereo image are not preserved.**  
   Phase is re-estimated, and left and right channels are processed independently.

6. **Numerical scale accuracy and perception are distinct.**  
   A few cents of error do not ensure a clear musical character; conversely, strong modal impressions can occur despite numerical errors.

These points describe specification boundaries: which properties are retained and which are deliberately transformed. They are not a list of conditions under which Tonal Morph has failed.

---

## 15. Current specification for reproducibility

| Item | Current value or rule |
|---|---|
| Window | Periodic Hann |
| Default window length | 8192 |
| Default hop size | 2048, one quarter of the window length |
| Default phase estimation | AGLA |
| Default iterations | 24 |
| AGLA coefficients | α=0.95, β=1, γ=1.3 |
| FGLA UI value | $m=0.99$ |
| Internal FGLA coefficient | (m/(1+m)) |
| Initial phase | Fixed-seed pseudorandom phases |
| Amplitude interpolation | Linear interpolation between FFT bins |
| Jacobian correction | None |
| Channels | Independent reconstruction, shared output gain |
| Output | 16-bit PCM WAV |
| Output length | Same sample count as browser-decoded input |
| Peak handling | Shared attenuation across channels only above −1 dBFS |
| Filename | Append `_morphed.wav` to the source stem |

For each public version, record:

- Application version
- Report version
- Git commit ID
- Publication date
- SHA-256 of the ZIP and PDF
- Automated test results
- Input settings used in listening examples

The main prototype files examined for this report have the following hashes. Hashes of current distribution artifacts are in the bundled SHA256SUMS.txt.

| File | SHA-256 |
|---|---|
| `morph.js` | `b6cc3b4c38f75083b850da47949da7a5f60379446261ae7b64500f0743d7594f` |
| `simple-morph.js` | `6afb7e8ff6b4dcbdbb74f155c4611561cd8f35ee3d17e41190196316807297ef` |
| `dsp.js` | `a8ca9b0c3670fa729c1cc9fec0899c163c5e78603844207060784e91d164afc4` |
| `worker-II.js` | `e2dd4ebcfec6bafcf3a0a87952236bdf6ae91f71f857805eed790109e9ead70a` |

---

## 16. Minimal implementation pseudocode

### 16.1 Morph coordinates

```js
function frac(x) {
  return x - Math.floor(x);
}

function X(V, x) {
  if (V === 0) return x;
  return Math.expm1(V * Math.LN2 * x) /
         Math.expm1(V * Math.LN2);
}

function inverseX(V, y) {
  if (V === 0) return y;
  return Math.log1p(Math.expm1(V * Math.LN2) * y) /
         (V * Math.LN2);
}

function L(u, p) {
  const a = u - p.iota;
  const n = Math.floor(a);
  return n + X(p.V, a - n);
}

function Q(y, p) {
  const n = Math.floor(y);
  return p.iota + n + inverseX(p.V, y - n);
}

function coordinate(h, p) {
  const u = frac(p.sigma * (h - p.tau));
  return L(u, p) - L(0, p);
}

function inverseCoordinate(z, p) {
  return frac(
    p.tau + p.sigma * Q(L(0, p) + z, p)
  );
}

function morph(h, before, after) {
  return inverseCoordinate(coordinate(h, before), after);
}
```

### 16.2 Shortest mode paths

```js
const starModes = [
  "ionian",
  "phrygian",
  "mixolydian",
  "locrian",
  "dorian",
  "lydian",
  "aeolian"
];

const forwardEdges = [
  { op: "P",    ref: 0  },
  { op: "Ainv", ref: 5  },
  { op: "P",    ref: 5  },
  { op: "Ainv", ref: 10 },
  { op: "Ainv", ref: 7  },
  { op: "P",    ref: 7  },
  { op: "Ainv", ref: 0  }
];
```

For any pair of modes, calculate forward and reverse distances on the seven-cycle and compose at most three edges in the shorter direction. At each edge's local reference $r=\mathrm{ref}/12$, apply

```js
h = frac(r + transform(frac(h - r)));
```

When returning to actual frequency, retain the integer octave number obtained from the original fixed reference.

---

## 17. Future research

Future research aims to turn the musical effects already obtained into a more explainable and reproducible technique, rather than merely seeking shortcomings to question the method's value.

### 17.1 Theory

- Analyze why $A,P$ have high-accuracy solutions with few parameters.
- Explain why $P$ and re-referenced $A^{-1}$ close a seven-step cycle.
- Study conditions under which the full seven-step composition approaches the identity.
- Examine the same structure in non-12-EDO temperaments, just intonation, and microtonality.
- Explore perceptually natural coordinate regions without established names.

### 17.2 Audio processing

- Systematically compare AGLA coefficients, window lengths, hop sizes, and iteration counts.
- Reanalyze output audio to measure differences between target and realized amplitudes.
- Examine suitability for percussion, voice, bass, reverberation, and other components.
- Investigate reconstruction that takes stereo phase relationships into account.
- Optimize boundary discontinuities using time-frequency distributions rather than only the full-recording FFT.

### 17.3 Perceptual evaluation

- Target-mode identification rate
- Resemblance to the original piece
- Audio naturalness
- Musical interest
- Comparison with conventional arrangements, MIDI reperformance, and simple pitch shifting

Evaluate these separately. In particular, correctly identifying a mode and having an interesting musical experience are not the same criterion.

---

## 18. Figure-production specification

The following figures are recommended for public editions. This is a production plan, not a claim that all seven figures are already included.

| Figure | Content | Plotting requirements |
|---:|---|---|
| 1 | Continuous pitch-class circle | $h=0$ to 1, with 12-EDO note labels |
| 2 | Family of $X_V$ curves | $V=-4,-1,0,1,4$; horizontal axis $h$, vertical axis $X_V(h)$ |
| 3 | Comparison of $M,h,m$ | Emphasize $V=1,0,-1$ and mark thirds and quarters |
| 4 | Density shift with ι | Hold $V$ fixed and set ι to 0, 1/4, 1/2 |
| 5 | Heptagram-shaped mode cycle | Show seven modes, $A,P$ on edges, and local references |
| 6 | Audio-processing flow | STFT, inverse map, amplitude interpolation, AGLA, WAV |
| 7 | Transformation examples | Overlay source and target positions on the same circle or horizontal axis |

Figure 2 should show that monotonicity holds even for extreme $V$. Figure 3 should center on the discovery that equal coordinate divisions produce rational frequency ratios. Figure 5 should show this method's cycle rather than the conventional order of church modes.

---

## 19. Glossary

| Term | Meaning in this report |
|---|---|
| Continuous pitch class | Fractional part of logarithmic frequency, $h=\{\log_2(f/f_0)\}$ |
| Pitch-class circle | Continuous pitch-class space identifying 0 and 1 |
| Morph coordinate | Exponential morph coordinate specified by (V,σ,τ,ι) |
| Harmonic Value | $V$, controlling exponential density |
| Inversion parameter | ι, the joining position of exponential density |
| Tonal position / transposition amount | τ, rotation on the pitch-class circle |
| Reflection | σ=-1, reversal of the circle's orientation |
| Within-octave cyclic transposition | A lift that wraps between endpoints of a fixed octave interval |
| Ordinary frequency transposition | A lift multiplying actual frequencies by $2^\tau$ |
| Cyclic mode transformation | Seven-mode transformation composing $A,P$ and inverses with local reference shifts |
| Perceptual approximation | Audio evoking the target musical character, rather than exactly reproducing an arrangement |

---

## 20. References

1. Roger N. Shepard, “Circularity in Judgments of Relative Pitch,” *The Journal of the Acoustical Society of America*, vol. 36, no. 12, pp. 2346–2353, 1964. DOI: [10.1121/1.1919362](https://doi.org/10.1121/1.1919362)
2. Daniel W. Griffin and Jae S. Lim, “Signal Estimation from Modified Short-Time Fourier Transform,” *IEEE Transactions on Acoustics, Speech, and Signal Processing*, vol. 32, no. 2, pp. 236–243, 1984. DOI: [10.1109/TASSP.1984.1164317](https://doi.org/10.1109/TASSP.1984.1164317)
3. Nathanaël Perraudin, Péter Balázs, and Peter L. Søndergaard, “A Fast Griffin–Lim Algorithm,” *2013 IEEE Workshop on Applications of Signal Processing to Audio and Acoustics*, pp. 1–4, 2013. DOI: [10.1109/WASPAA.2013.6701851](https://doi.org/10.1109/WASPAA.2013.6701851)
4. Rossen Nenov, Dang-Khoa Nguyen, Peter Balazs, and Radu Ioan Bot, “Accelerated Griffin-Lim Algorithm: A Fast and Provably Converging Numerical Method for Phase Retrieval,” 2023. [arXiv:2306.12504](https://arxiv.org/abs/2306.12504)

---

## 21. Recommended citation

Use the following citation, also provided in the application's `CITATION.cff`. The English edition corresponds to Japanese version 0.1.0.

```text
Wooly. Tonal Morph: Audio Transformation for Transposition, Modes,
and Negative Harmony Using Parameterized Exponential Pitch-Class
Coordinates. Version 0.1.0, English edition, 2026.
```

Web edition: <https://uriop-dogg.github.io/wooly/tonal-morph/theory/en.html>

---

## 22. Revision history

### 0.1.0 — December 12, 2026

- Organized continuous pitch class, $M,m$, and exponential morph coordinates into a unified derivation.
- Specified the four variables (V,σ,τ,ι) and inverse mapping.
- Defined negative harmony as general pitch-class-circle reflection.
- Integrated the basic mappings $A,P$ with the heptagram-shaped mode cycle.
- Specified fixed octave intervals and the two transposition methods.
- Documented STFT amplitude remapping, linear interpolation, and absence of Jacobian correction.
- Documented GLA, FGLA, and the current AGLA settings.
- Recorded application test results and distribution hashes.
- Defined perceptual approximation as the research objective and evaluation concept.
- Distinguished reference-relative cents from nearest-12-EDO-note deviation following pre-publication review.
- Distinguished circle continuity from actual-frequency boundary discontinuities under the fixed-octave-number rule.
- Confirmed MIT for code and CC BY 4.0 for the report and original figures.

---

## Appendix A: Definition of scale error

Let the transformed seven-note set be $Y=\{y_k\}$ and the target mode be $S=\{s_k\}$. Define signed circular distance in cents as

\[
d(a,b)=1200\left(\{a-b+1/2\}-1/2\right)
\]

This gives the shortest signed circular displacement.

Among the seven cyclic correspondences that preserve pitch order, choose the one minimizing squared error. RMSE is

\[
\operatorname{RMSE}(Y,S)
=
\sqrt{
\frac17\sum_{k=0}^{6}d(y_k,s_k)^2
}
\]

for that correspondence.

This evaluates accuracy at seven discrete pitch positions. Deformation between scale points, STFT amplitude agreement, reconstruction quality, and perceived mode are separate evaluation targets.

---

## Appendix B: Eleven directions benefiting from a longer accuracy-prioritized path

| Transformation | Shortest steps | Accuracy-prioritized steps | Shortest-path RMSE | Accuracy-prioritized RMSE |
|---|---:|---:|---:|---:|
| Mixolydian → Dorian | 2 | 5 | 1.012 | 0.746 |
| Mixolydian → Lydian | 3 | 4 | 1.795 | 0.900 |
| Locrian → Dorian | 1 | 6 | 1.377 | 0.829 |
| Locrian → Lydian | 2 | 5 | 1.658 | 0.581 |
| Locrian → Aeolian | 3 | 4 | 1.449 | 1.040 |
| Dorian → Locrian | 1 | 6 | 0.707 | 0.671 |
| Dorian → Lydian | 1 | 6 | 1.377 | 0.387 |
| Lydian → Mixolydian | 3 | 4 | 2.501 | 1.286 |
| Lydian → Locrian | 2 | 5 | 1.818 | 0.597 |
| Lydian → Dorian | 1 | 6 | 0.707 | 0.618 |
| Aeolian → Locrian | 3 | 4 | 1.728 | 0.814 |

---

## Appendix C: Publication information

- Publication date: December 12, 2026
- Application and report version: 0.1.0
- Repository: https://github.com/uriop-dogg/wooly
- Application: https://uriop-dogg.github.io/wooly/tonal-morph/
- Source code: MIT License
- Report and original figures by Wooly: CC BY 4.0
- Reports and application are available in Japanese and English. This English report corresponds to Japanese version 0.1.0.

To avoid self-reference, each PDF's SHA-256 is recorded in the bundled SHA256SUMS.txt and the publication-information page. The source commit of a fixed distribution is recorded by its GitHub tag and Release. No Release or DOI has been created at the time of this edition.

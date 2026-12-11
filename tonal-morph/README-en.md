# Tonal Morph

**Audio transformation for transposition, modes, and negative harmony**

Load an audio file, transform its tonal character, and compare the original and converted audio. No installation or account is required.

**[Open the app](https://uriop-dogg.github.io/wooly/tonal-morph/en.html)** · [日本語アプリ](https://uriop-dogg.github.io/wooly/tonal-morph/) · [日本語README](README.md)

Version **0.1.0** · Published **December 12, 2026** · Author **Wooly**

## Documentation

Start with the illustrated tutorial. You choose which tonic and mode to treat the source piece as belonging to; the app does not detect them automatically.

| English | 日本語 |
|---|---|
| [Tutorial](https://uriop-dogg.github.io/wooly/tonal-morph/tutorial-en.html) | [チュートリアル](https://uriop-dogg.github.io/wooly/tonal-morph/tutorial.html) |
| [Technical Guide](https://uriop-dogg.github.io/wooly/tonal-morph/help-en.html) | [技術ガイド](https://uriop-dogg.github.io/wooly/tonal-morph/help.html) |
| [Theory Report](https://uriop-dogg.github.io/wooly/tonal-morph/theory/en.html) | [理論報告書](https://uriop-dogg.github.io/wooly/tonal-morph/theory/index.html) |

## Quick start

1. Choose an audio file or drag it into the upload area.
2. In Simple, set Octave Reference (Tonic), source and target modes, the transposition target, and optional negative harmony.
3. Click Convert audio. After conversion, switch between Original and After at the same playback position.
4. Use Save converted audio to download a WAV file.

Advanced exposes the four parameters directly. Graph predicts the pitch-class distribution under the selected transformation; it is not a reanalysis of the output audio. Longer recordings, larger windows, and more iterations require more time and memory. Supported input formats depend on the browser.

## Features and processing

- Shortest-path transformations among seven modes, within-octave cyclic transposition, ordinary frequency transposition, and pitch-class reflection.
- Advanced control of V (warping), σ (reflection), τ (tonal position), and ι (inversion parameter).
- STFT amplitudes remapped once through a composite inverse mapping, without note transcription.
- GLA, FGLA, or AGLA phase estimation. Defaults: window 8192, hop 2048, AGLA with 24 iterations.
- Original channel count retained; common gain attenuates only when needed to limit peaks to −1 dBFS. Output is 16-bit PCM WAV.
- Japanese and English interfaces; processing takes place in the browser.

Tonal Morph aims at perceptual approximation: audio that evokes a changed tonal character. It does not exactly reproduce a new arrangement or performance. Harmonics and timbre also change, and the input phase relationships are not preserved. The AGLA coefficients are experimental listening-based settings, not a claimed convergence guarantee.

## Theory report and citation

Both editions correspond to report version 0.1.0:

- [English Web report](https://uriop-dogg.github.io/wooly/tonal-morph/theory/en.html), [PDF](https://uriop-dogg.github.io/wooly/tonal-morph/theory/Tonal_Morph_Theory_and_Technical_Report_EN.pdf), [Markdown](theory/Tonal_Morph_Theory_and_Technical_Report_EN.md)
- [Japanese Web report](https://uriop-dogg.github.io/wooly/tonal-morph/theory/index.html), [PDF](https://uriop-dogg.github.io/wooly/tonal-morph/theory/Tonal_Morph_Theory_and_Technical_Report_JA.pdf)
- [Version and publication information](https://uriop-dogg.github.io/wooly/tonal-morph/release-info.html)

Wooly. *Tonal Morph: Audio Transformation for Transposition, Modes, and Negative Harmony Using Parameterized Exponential Pitch-Class Coordinates*. Version 0.1.0, 2026-12-12. English edition corresponding to the Japanese report.

Machine-readable citation: [CITATION.cff](CITATION.cff).

## Licenses

Source code: [MIT License](LICENSE). Report and original figures by Wooly: [CC BY 4.0](LICENSE-DOCUMENTATION.md). Third-party libraries, fonts, and materials retain their own licenses. Input audio and converted outputs are outside the scope of these two project licenses.

## Local development and tests

In the tonal-morph directory, with Node.js installed:

```sh
node tools/serve.cjs
```

Open the printed local URL. Use an HTTP server rather than opening HTML files directly, because the app uses Web Workers. No additional packages are required to run the app.

```sh
node tools/run-tests.cjs
```

The 14 test files cover mappings, mode paths, phase reconstruction, WAV output, graphs, and boundary search. See [test results](VALIDATION-RELEASE.txt), [report generation](tools/report/README.md), [changes](CHANGELOG.md), and [development history](DEVELOPMENT_LOG.md).

[Wooly on X](https://x.com/Woolymusicurimp) · [YouTube](https://www.youtube.com/@Woolymusic_shrimp33333/featured)

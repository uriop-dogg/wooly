# Tonal Morph

**転調・モード奏法・ネガティブハーモニーの音声変換**

Tonal Morphは、音声ファイルを読み込み、転調・モード変更・ネガティブハーモニーによる曲調の変化を聴き比べられるWebアプリです。インストールやアカウント登録は不要です。

**[アプリを使う](https://uriop-dogg.github.io/wooly/tonal-morph/)** · [English](https://uriop-dogg.github.io/wooly/tonal-morph/en.html)

Version **0.1.0** · 公開日 **2026年12月12日** · 作者 **Wooly**

[English README](README-en.md)

## 資料

初めての方はチュートリアルから、詳しい設定は技術ガイドからお読みください。主音とモードは利用者が指定します。自動判定は行いません。

| 日本語 | English |
|---|---|
| [チュートリアル](https://uriop-dogg.github.io/wooly/tonal-morph/tutorial.html) | [Tutorial](https://uriop-dogg.github.io/wooly/tonal-morph/tutorial-en.html) |
| [技術ガイド](https://uriop-dogg.github.io/wooly/tonal-morph/help.html) | [Technical Guide](https://uriop-dogg.github.io/wooly/tonal-morph/help-en.html) |
| [理論報告書](https://uriop-dogg.github.io/wooly/tonal-morph/theory/index.html) | [Theory Report](https://uriop-dogg.github.io/wooly/tonal-morph/theory/en.html) |

## 基本的な使い方

1. 音声ファイルを選択するか、入力欄へドラッグ＆ドロップします。
2. 「シンプル」でオクターブ基準（主音）、変換前後のモード、転調先、ネガティブハーモニーを設定します。
3. 「音声を変換」を押します。完了後は元音声と変換後を同じ再生位置で切り替えて聴けます。
4. 「変換後を保存」からWAVファイルを保存します。

「詳細」では4変数を直接指定でき、「グラフ」では設定した変換による音名分布の予測を確認できます。詳しくは[技術ガイド](https://uriop-dogg.github.io/wooly/tonal-morph/help.html)をご覧ください。

長い音源、大きな窓長、多い反復回数ほど処理時間とメモリが必要です。対応する入力形式はブラウザによって異なります。

## 主な機能と技術的特徴

- 七つのモード間の変換、二種類の転調方式、音名円周上の反転。
- 詳細画面でV（歪み）、σ（反転）、τ（調位置）、ι（転回係数）を指定。
- 音符認識を経由せず、STFTの振幅を合成写像から一度だけ逆引きして再配置。
- GLA・FGLA・AGLAで位相を推定。初期設定は窓長8192、ホップ2048、AGLA24回。
- 元のチャンネル数を維持し、必要な場合だけ左右共通ゲインで減衰して16-bit PCM WAVを出力。
- 日本語・英語の画面を用意。音声処理はブラウザ内で実行。

実際の編曲や再演奏を完全に再現する方式ではなく、曲調を聴感的に連想できる音声変換を目指しています。倍音構造と音色も変化し、入力の位相関係は保存しません。グラフは設定した写像による予測であり、変換後音声の再解析ではありません。

## 理論・技術報告書

- [Web版（日本語）](https://uriop-dogg.github.io/wooly/tonal-morph/theory/index.html)
- [PDF版](https://uriop-dogg.github.io/wooly/tonal-morph/theory/Tonal_Morph_Theory_and_Technical_Report_JA.pdf)
- [Markdown原本](theory/Tonal_Morph_Theory_and_Technical_Report_JA.md)
- [版・公開情報](https://uriop-dogg.github.io/wooly/tonal-morph/release-info.html)

報告書は日本語版・英語版とも0.1.0です。[英語PDF](https://uriop-dogg.github.io/wooly/tonal-morph/theory/Tonal_Morph_Theory_and_Technical_Report_EN.pdf)と[英語Markdown](theory/Tonal_Morph_Theory_and_Technical_Report_EN.md)も用意しています。英語版アプリも同じ計算処理を使用します。

## 引用

Wooly. *Tonal Morph: パラメータ化された指数的音名座標による転調・モード奏法・ネガティブハーモニーの音声変換*. Version 0.1.0, 2026-12-12.

[CITATION.cff](CITATION.cff)に引用情報を収録しています。

## ライセンス

ソースコードは[MIT License](LICENSE)、報告書とWooly作成の独自図版は[CC BY 4.0](LICENSE-DOCUMENTATION.md)です。第三者のライブラリ・フォント・素材には各素材固有のライセンスを適用します。入力音声と変換出力は、この二つのライセンスの対象外です。

## 開発・テスト

リポジトリを取得し、tonal-morphフォルダでNode.jsを使って実行します。アプリの実行に追加パッケージは不要です。

```sh
node tools/serve.cjs
```

表示されたローカルURLをブラウザで開きます。Web Workerを使用するため、HTMLファイルを直接開くのではなくHTTPサーバー経由で起動してください。

```sh
node tools/run-tests.cjs
```

14本のテストで写像、モード経路、位相推定、WAV出力、グラフなどを確認します。[検証結果](VALIDATION-RELEASE.txt)、[報告書の生成手順](tools/report/README.md)、[変更履歴](CHANGELOG.md)、[開発記録](DEVELOPMENT_LOG.md)も参照できます。

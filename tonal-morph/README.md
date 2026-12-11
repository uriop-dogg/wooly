# Tonal Morph v0.1.0（公開準備版）

転調・モード奏法・ネガティブハーモニーの音声変換。

音声のSTFT振幅を連続音名座標に従って再配置し、Griffin–Lim系の位相推定で音声へ戻す静的Webアプリです。音符認識や再演奏を経由せず、曲調の変化を聴き比べられます。著者による聴感的評価と、体系的な聴取実験は区別しています。

## 利用と文書

- [公開アプリ](https://uriop-dogg.github.io/wooly/tonal-morph/)
- [アプリ入口（同梱HTML）](index.html) / [English](en.html)
- [GitHub](https://github.com/uriop-dogg/wooly)
- [原理と使い方](help.html)
- [理論・技術報告書 Web版](theory/index.html)
- [日本語報告書PDF](theory/Tonal_Morph_Theory_and_Technical_Report_JA.pdf)
- [編集可能なMarkdown原本](theory/Tonal_Morph_Theory_and_Technical_Report_JA.md)
- [公開情報と原稿の確認事項](release-info.html)

報告書は日本語0.1.0のみです。アプリの日本語版・英語版は共通の計算処理を使用します。英語版アプリからの報告書リンクも日本語原稿へ移動します。

## 主な機能

- 7モード間を最短経路（最大3段）で変換。同一モードは恒等写像。
- 局所基準変更は音名円周上だけで計算し、最初の固定オクターブ区間を維持。
- モード変換 → 原点反転 → 転調。区間内循環と自然な移調を選択可能。
- 詳細画面でV・σ・τ・ιを入力。
- 元音声と変換後の再生切替、16-bit PCM WAV保存。
- 全区間FFTに基づく予測グラフと境界振幅探索。
- 初期設定：周期的Hann窓8192、ホップ2048、AGLA24回。

入力位相とステレオ位相関係は保存しません。各チャンネルを独立処理し、ピークが−1 dBFSを超える場合のみ共通ゲインで減衰します。合成写像による振幅取得は一度だけで、ヤコビアン補正はありません。グラフは出力音声の再解析ではありません。

## ローカル実行

このフォルダでNode.jsを使って実行します。依存パッケージは不要です。

    node tools/serve.cjs

表示された http://localhost:8766/ を開きます。file:// での直接起動はWeb Worker等の制限があるため使いません。公開時はこのフォルダの中身を静的配信します。サブディレクトリ配信に対応しています。

## テスト

    node tools/run-tests.cjs

tests/*test.cjs を順次実行し、失敗時に非ゼロ終了します。音声ファイルの追加取得は不要です。今回のテスト結果は VALIDATION-RELEASE.txt を参照してください。

## 報告書の生成

Markdownが原本です。生成手順と依存関係は tools/report/README.md を参照してください。Web版は数式・図版を同梱し、CDNや実行時ライブラリ取得を必要としません。

## 引用

Wooly. Tonal Morph: パラメータ化された指数的音名座標による転調・モード奏法・ネガティブハーモニーの音声変換. Version 0.1.0, 2026. 公開準備稿.

[CITATION.cff](CITATION.cff) を使用できます。正式公開日・対応コミット・Release・DOIは未確定です。原稿の配布物ハッシュは研究側が確認した旧配布物の識別子として保持し、今回の成果物ハッシュは別のSHA256SUMS.txtで管理します。

## ライセンス

ソースコードは[MIT License](LICENSE)、報告書とWooly作成の独自図版は[CC BY 4.0](LICENSE-DOCUMENTATION.md)です。第三者のライブラリ・フォント・素材には各素材固有のライセンスを適用します。入力音声と変換出力は、この二つのライセンスの対象外です。

## 版管理

アプリ0.1.0／報告書0.1.0の公開準備版です。この作業フォルダにはGitメタデータがないため、Buildは「未確定」と表示します。公開済みコミットを推測して設定していません。未確定情報は release-metadata.json にまとめています。

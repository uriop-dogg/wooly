# 報告書の生成

アプリの実行には不要な開発用ツールです。Markdown原本から静的HTML・SVGとPDFを生成します。本文の自動修正はしません。

リポジトリ直下で実行：

    npm install --prefix tools/report
    python -m pip install -r tools/report/requirements.txt
    node tools/report/build.cjs
    python tools/report/pdf.py

PDFはYu Minchoフォントを使用します。Windows以外ではREPORT_FONTとREPORT_BOLD_FONTに日本語を収録したTrueTypeフォントの絶対パスを指定してください。フォントの利用・埋め込み許諾を確認してください。

中間データ・PDFページ画像は .report-build/ に生成します。これは配布対象ではありません。PDFは全ページを画像確認してから配布してください。PDF生成後、release-info.htmlとSHA256SUMS.txtのハッシュも更新します。

数式はMathJaxのSVG（フォントキャッシュなし）を使用します。Web版の図は原稿の2つのMermaidフローを同じノード・辺で静的SVGへ描画しています。PDFでは同じフローをベクター描画します。Mermaid一般変換器ではないため、図の原稿を変えた場合はbuild.cjs内の図定義も合わせて更新してください。将来の追加図7種はまだ制作していません。

PDF本文は日本語対応のReportLab組版です。行末の数式画像を扱うCJK折り返しの空文字判定を補っています。コードは原文を保持し、Markdownの見出し・表・番号付きリストを描画します。

MathJax由来の数式字形については theory/figures/MathJax-LICENSE.txt を同梱しています。

## 英語版

英語Markdown原稿は theory/Tonal_Morph_Theory_and_Technical_Report_EN.md です。日本語版を生成した後、環境変数 REPORT_LANG=en を設定して同じ2つの生成コマンドを実行します。英語版では既存と同一の数式SVGを共有し、固有の図を en-flow-*.svg に生成します。

PowerShellの例（tonal-morph内で実行）：

    $env:REPORT_LANG='en'
    node tools/report/build.cjs
    python tools/report/pdf.py
    Remove-Item Env:REPORT_LANG

英語PDFの既定フォントはTimes New Romanです。必要に応じてREPORT_FONT / REPORT_BOLD_FONTを指定します。中間ファイルの保存先はREPORT_BUILD_DIRでも変更できます。数式は言語間で同じ内容を保持してください。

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

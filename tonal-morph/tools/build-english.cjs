// Regenerate the English entry page after changing index.html or ui-language.js.
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const {translate}=require(path.join(root,'ui-language.js'));
let h=fs.readFileSync(path.join(root,'index.html'),'utf8');
h=h.replace(/lang="ja"/,'lang="en"').replace(/>([^<>]+)</g,(_,s)=>'>'+translate(s)+'<').replace(/(aria-label|title|alt)="([^"]*)"/g,(_,key,s)=>`${key}="${translate(s)}"`);
h=h.replace('Tonal Morph:転調・モード奏法・ネガティブハーモニーの音声変換','Tonal Morph: Audio transformation for transposition, modes, and negative harmony');
h=h.replace('href="./help.html"','href="./help-en.html"').replace('href="./en.html" lang="en" hreflang="en">English','href="./index.html" lang="ja" hreflang="ja">日本語');
h=h.replaceAll('https://x.com/Fmajorflatseven','https://x.com/Woolymusicurimp').replaceAll('href="./theory/index.html"','href="./theory/en.html"').replaceAll('Tonal_Morph_Theory_and_Technical_Report_JA.pdf','Tonal_Morph_Theory_and_Technical_Report_EN.pdf').replaceAll('href="./tutorial.html"','href="./tutorial-en.html"');
h=h.replace(/<details class="other-docs">[\s\S]*?<\/details>/,'<details class="other-docs"><summary>日本語の資料</summary><nav><a href="./tutorial.html">日本語チュートリアル</a><a href="./help.html">日本語の技術ガイド</a><a href="./theory/index.html">日本語の理論報告書</a></nav></details>');
fs.writeFileSync(path.join(root,'en.html'),h);

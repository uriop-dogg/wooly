// Regenerate the English entry page after changing index.html or ui-language.js.
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const {translate}=require(path.join(root,'ui-language.js'));
let h=fs.readFileSync(path.join(root,'index.html'),'utf8');
h=h.replace(/lang="ja"/,'lang="en"').replace(/>([^<>]+)</g,(_,s)=>'>'+translate(s)+'<').replace(/(aria-label|title|alt)="([^"]*)"/g,(_,key,s)=>`${key}="${translate(s)}"`);
h=h.replace('Tonal Morph:転調・モード奏法・ネガティブハーモニーの音声変換','Tonal Morph: Audio transformation for transposition, modes, and negative harmony');
h=h.replace('href="./help.html"','href="./help-en.html"').replace('href="./en.html" lang="en" hreflang="en">English','href="./index.html" lang="ja" hreflang="ja">日本語');
fs.writeFileSync(path.join(root,'en.html'),h);

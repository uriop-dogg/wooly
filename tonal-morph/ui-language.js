/* Shared English UI vocabulary; DSP and parameter values are language-independent. */
(function(root){
'use strict';
const entries={
'技術ガイド':'Technical Guide',
'チュートリアル':'Tutorial',
'ライセンス':'Licenses','関連リンク':'Related links','Woolyのホームページ':"Wooly’s homepage",'WoolyのX':'Wooly on X','WoolyのYouTube':'Wooly on YouTube',
'理論・技術報告書':'Theory and Technical Report',
'PDF版':'PDF',
'公開日：2026-12-12':'Published: 2026-12-12',
'モード':'Mode','変換前のモード':'Mode before transformation','変換後のモード':'Mode after transformation',
'イオニア（長調）':'Ionian (major)','ドリアン':'Dorian','フリギア':'Phrygian','リディア':'Lydian','ミクソリディア':'Mixolydian','エオリアン（短調）':'Aeolian (minor)','ロクリア':'Locrian',
'最短経路でモードを変換します。同じモード同士では変形しません。':'Modes use the shortest transformation path. Matching modes apply no warping.',

'境界付近の振幅が大きい転調先を探す':'Find a target with high boundary amplitudes',
'境界付近の振幅が小さい転調先を探す':'Find a target with low boundary amplitudes',
'音声を読み込み、反転と区間内循環を選ぶと使えます。':'Load audio and enable reflection with within-octave rotation to use this helper.',
'境界付近の振幅を解析しています…':'Analyzing amplitudes near octave boundaries…',
'探索を停止しました。':'Search stopped.',
'探索できませんでした。音声を短くしてお試しください。':'Search failed. Try a shorter audio file.',

'転調・モード奏法・ネガティブハーモニーの音声変換':'Audio transformation for transposition, modes, and negative harmony',
'コーヒーカップ':'Coffee cup','音声ファイルを選択':'Choose an audio file','または、ここにドラッグ＆ドロップ':'or drag and drop it here','MP3 / WAV / M4A など':'MP3 / WAV / M4A and more','ファイル未選択':'No file selected','聴き比べる音声':'Audio comparison','元音声':'Original','変換後':'After','元音声を保存':'Save original','変換後を保存':'Save converted audio','再生':'Play','▶ 再生':'▶ Play','一時停止':'Pause','Ⅱ 一時停止':'Ⅱ Pause','再生位置':'Playback position','音量':'Volume','音声を読み込むと再生できます。':'Load an audio file to play it.',
'設定方法':'Settings mode','シンプル':'Simple','詳細':'Advanced','シンプルの設定で変換':'Using Simple settings','詳細の設定で変換':'Using Advanced settings','オクターブ基準（主音）':'Octave Reference (Tonic)','チューニング (Hz)':'Tuning (Hz)','音名':'Note','セント値ずれ':'Cents offset','伸縮変形':'Pitch-coordinate warping','伸縮変形の種類':'Warp type','伸縮変形の方向':'Warp direction','変形なし':'No warping','変形1':'Warp 1','変形2':'Warp 2','長調 → 短調':'Major → Minor','短調 → 長調':'Minor → Major','長調 → フリギア':'Major → Phrygian','フリギア → 長調':'Phrygian → Major','転調先':'Transposition target','転調先の音名':'Target note','転調先のセント値ずれ':'Target cents offset','転調方式':'Transposition mode','移調方式':'Transposition mode','区間内循環':'Within-octave cyclic transposition','自然な移調':'Ordinary frequency transposition','ネガティブハーモニー':'Negative harmony','反転させる':'Apply reflection','基本設定':'Basic settings','τ・ιは0〜1。1は0に戻ります。':'τ and ι: 0–1; 1 wraps to 0.','τ・ιは0〜1。1は0と同じ位置です。':'τ and ι: 0–1; 1 is the same position as 0.','τ：負の値・1を超える値も入力できます。':'τ also accepts negative values and values above 1.',
'変換前':'Before','初期化':'Reset','歪み':'Warp','反転':'Reflection','調位置':'Tonal position','転回係数':'Inversion parameter','変換前後をすべて入れ替え':'Swap all before/after parameters','再合成':'Resynthesis','方式':'Method','窓長':'Window size','ホップ長':'Hop size','反復回数':'Iterations','初期設定：AGLA・24回':'Default: AGLA, 24 iterations','音声ファイルを選択してください。':'Choose an audio file.','変換後はWAV形式で保存できます。':'Converted audio can be saved as WAV.','停止':'Stop','音声を変換':'Convert audio','原理と使い方':'How it works & guide','WoolyのX ↗':"Wooly on X ↗",'ホームページ ↗':'Homepage ↗','WoolyのYoutube ↗':"Wooly on YouTube ↗",
'値を入力してください。':'Enter a value.','数値を入力してください。':'Enter a number.','数値または音名（C、F#、B♭など）を入力してください。':'Enter a number or a note name (C, F#, B♭, etc.).','−1 または 1 を入力してください。':'Enter −1 or 1.','入力できる刻み幅を確認してください。':'Check the allowed input step.',
'停止しました。設定を変更して再実行できます。':'Stopped. You can change the settings and try again.','音声を読み込んでいます…':'Loading audio…','変換できます。':'Ready to convert.','音声ファイルを1つドロップしてください。':'Drop one audio file at a time.','設定を確認してください。ホップ長は窓長の1/16〜1/2、反復は1〜256、A4は100〜1000 Hz、偏差は±1200 centです。':'Check the settings: hop size must be 1/16–1/2 of the window size, iterations 1–256, A4 100–1000 Hz, and cents offset within ±1200.','必要メモリが900 MBを超えます。音源を短くするか、ホップ長を大きくしてください。':'Estimated memory exceeds 900 MB. Use a shorter file or a larger hop size.','初期設定：24回。反復回数は変更できます。':'Default: 24 iterations. You can change this value.','加速係数 0.99 · 少ない反復回数でも比較できます。':'Momentum: 0.99. Try comparing fewer iterations.','従来方式で再合成します。':'Resynthesis using the original Griffin–Lim method.','再生できませんでした。もう一度再生ボタンを押してください。':'Playback failed. Press Play to try again.','再生中も同じ位置で切り替えられます。':'Switch tracks at the same position, even during playback.','変換が完了すると聴き比べできます。':'Compare tracks once conversion is complete.','音声を再生できません。ファイルを読み込み直してください。':'Unable to play audio. Load the file again.',
'ガウス平滑化':'Gaussian smoothing','標準偏差 (cent)':'Std. deviation (cents)','グラフ':'Graph','音名分布グラフ':'Pitch-class distribution graphs','表示範囲':'Range','全オクターブ平均':'Average across octaves','1オクターブ':'One octave','オクターブ番号':'Octave number','対数スケール':'Log scale','スケールリファレンス':'Scale reference','主音':'Tonic','スケール主音のセント値ずれ':'Scale tonic cents offset','メジャースケール':'Major scale','変換前の連続音名分布':'Continuous pitch-class distribution before transformation','変換後の連続音名分布':'Continuous pitch-class distribution after transformation','音声を読み込むと分布を表示できます。':'Load audio to view its distribution.','各グラフの最大振幅を1に正規化。変換後は現在の設定による振幅再配置の予測（位相再合成前）です。':'Each graph is normalized to a peak amplitude of 1. After shows the predicted amplitude remapping for the current settings, before phase reconstruction.','選択中の設定に入力エラーがあります。設定画面で修正してください。':'The selected settings contain invalid input. Return to the settings to correct it.','オクターブ番号を整数で入力してください。':'Enter an integer octave number.','分布を計算中…':'Calculating distribution…','音声変換の完了後にグラフを更新できます。':'The graph can be updated after audio conversion finishes.','音声全体のFFTを解析中…':'Analyzing the full-recording FFT…','グラフ解析に失敗しました。音声を短くしてお試しください。':'Graph analysis failed. Try a shorter audio file.','この音声はグラフ解析の上限（FFT 2^24点）を超えます。短い音声でお試しください。':'This file exceeds the graph analysis limit (2^24 FFT points). Try a shorter file.','音声解析が完了していません。':'Audio analysis is not complete.'
};
for(const [side,label] of [['変換前','Before'],['変換後','After']])for(const [key,jp,en] of [['V','歪み','Warp'],['σ','反転','Reflection'],['τ','調位置','Tonal position'],['ι','転回係数','Inversion parameter']])entries[`${side} ${key} ${jp}`]=`${label}: ${key} ${en}`;
function translate(value){const text=String(value),trim=text.trim();if(Object.hasOwn(entries,trim))return text.replace(trim,entries[trim]);
 let m;
 if((m=trim.match(/^高振幅候補：(.*) cent に設定しました。(?: 境界付近の平均振幅：(.*)% 増加（推定）。)?$/)))return 'High-amplitude target set to '+m[1]+' cents.'+(m[2]===undefined?'':' Mean amplitude near boundaries increased by '+m[2]+'% (estimate).');

 if(trim.startsWith('探索できませんでした：'))return 'Search failed: '+translate(trim.slice('探索できませんでした：'.length));
 if((m=trim.match(/^転調先を (.+) \/ (.+) cent に設定しました。境界付近の平均振幅：(.+)% 減少（推定）。$/)))return 'Target set to '+m[1]+' / '+m[2]+' cents. Mean amplitude near boundaries reduced by '+m[3]+'% (estimate).';

 if((m=trim.match(/^(.+)〜(.+)の範囲で入力してください。$/)))return `Enter a value between ${m[1]} and ${m[2]}.`;
 if((m=trim.match(/^基準周波数 (.+) Hz$/)))return `Reference frequency: ${m[1]} Hz`;
 if((m=trim.match(/^処理用メモリの目安：約 (\d+) MB ＋ブラウザ・読込音声。窓長や反復回数が大きいほど時間がかかります。$/)))return `Estimated processing memory: ${m[1]} MB, plus the browser and loaded audio. Larger windows or more iterations take longer.`;
 if((m=trim.match(/^(.*) · ([\d.]+)秒 · (\d+) Hz · (\d+) ch$/)))return `${m[1]} · ${m[2]} s · ${m[3]} Hz · ${m[4]} ch`;
 if((m=trim.match(/^完了 · ([\d.]+)秒$/)))return `Done · ${m[1]} s`;
 if((m=trim.match(/^(\d+\/\d+) ch · (振幅を再配置中|位相推定 \d+\/\d+) · (\d+)秒$/)))return `${m[1]} ch · ${m[2].replace('振幅を再配置中','Remapping amplitudes').replace('位相推定','Phase reconstruction')} · ${m[3]} s`;
 if((m=trim.match(/^(\w+) · (\d+)回 · 16-bit PCM WAV · (\d+) ch · (\d+) Hz · 共通ゲイン (.+) dB$/)))return `${m[1]} · ${m[2]} iterations · 16-bit PCM WAV · ${m[3]} ch · ${m[4]} Hz · Shared gain ${m[5]} dB`;
 for(const [jp,en] of [['読み込めませんでした：','Unable to load audio: '],['変換エラー：','Conversion error: '],['変換を終了しました：','Conversion ended: ']])if(trim.startsWith(jp))return en+translate(trim.slice(jp.length));
 if(trim.startsWith('音声全体を解析中… '))return trim.replace('音声全体を解析中…','Analyzing the full recording…');
 if(trim.includes(' · 平滑化なし')||trim.includes(' · ガウス平滑化')||trim.includes(' · 平滑化の幅を確認してください。'))return trim.replace('全オクターブの同じ音名位置の振幅を平均','Amplitude averaged at matching pitch-class positions across octaves').replace(' · 平均・正規化後に対数化（−80〜0 dB）',' · Log after averaging and normalization (−80 to 0 dB)').replace(' · ガウス平滑化 σ = ',' · Gaussian smoothing σ = ').replace(' · 平滑化の幅を確認してください。',' · Check the smoothing width.').replace(' · 対数表示（−80〜0 dB）',' · Log scale (−80 to 0 dB)').replace(' · 平滑化なし',' · No smoothing').replace('〜','–');
 return text;
}
root.EnglishUI={translate,entries};
if(typeof module!=='undefined')module.exports=root.EnglishUI;
if(typeof document==='undefined')return;
root.uiText=text=>document.documentElement.lang==='en'?translate(text):text;
// Translate newly rendered UI, including graph controls and live status text.
// Only display text and accessible labels are touched; input values and URLs are not.
if(document.documentElement.lang!=='en')return;
function localize(node){if(node.nodeType===3){if(node.parentElement?.closest('script,style'))return;const next=translate(node.data);if(next!==node.data)node.data=next;return;}if(node.nodeType!==1&&node.nodeType!==9)return;if(node.nodeType===1){for(const attr of ['aria-label','title','alt'])if(node.hasAttribute(attr)){const old=node.getAttribute(attr),next=translate(old);if(next!==old)node.setAttribute(attr,next);}}for(const child of node.childNodes)localize(child);}
localize(document);
new MutationObserver(records=>{for(const record of records){if(record.type==='childList')for(const node of record.addedNodes)localize(node);else if(record.type==='attributes'){const old=record.target.getAttribute(record.attributeName),next=translate(old);if(next!==old)record.target.setAttribute(record.attributeName,next);}else localize(record.target);}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','alt']});
})(globalThis);

'use strict';
const $=id=>document.getElementById(id),mod=x=>((x%1)+1)%1;
const names=['C','C♯/D♭','D','D♯/E♭','E','F','F♯/G♭','G','G♯/A♭','A','A♯/B♭','B'];
const degrees=['Ⅰ','♯Ⅰ/♭Ⅱ','Ⅱ','♯Ⅱ/♭Ⅲ','Ⅲ','Ⅳ','♯Ⅳ/♭Ⅴ','Ⅴ','♯Ⅴ/♭Ⅵ','Ⅵ','♯Ⅵ/♭Ⅶ','Ⅶ'];
const neutral=()=>({v:0,iota:0,tau:0,sigma:1}),states=[neutral(),neutral()];let active=0;let vMin=-4,vMax=4;
let decoded=null,worker=null,spectrumWorker=null,weights=null,sourceURL=null,resultURL=null,loadVersion=0,started=0,sourceFileName='audio';
names.forEach((name,i)=>$('note').add(new Option(name,i)));
function convertedFileName(name){const dot=name.lastIndexOf('.');return (dot>0?name.slice(0,dot):name)+'_morphed.wav';}
function f0(){return +$('tuning').value*2**((+$('note').value-9)/12+(+$('cents').value)/1200);}
function parseRatio(s){const m=String(s).trim().match(/^(?:1\/(\d+)|(\d+))$/);if(!m)return null;const n=Number(m[1]||m[2]);return n>=1&&n<=9999&&n%2===1?(m[1]?1/n:n):null;}
const ratioText=k=>k>=1?String(Math.round(k)):'1/'+Math.round(1/k);
function anchors(){const min=parseRatio($('ratioMin').value),max=parseRatio($('ratioMax').value);if(min===null||max===null||min>max)throw Error('目盛り範囲は正の奇数またはその逆数を小さい順で指定してください。');const a=[];for(let k=9999;k>=3;k-=2)if(1/k>=min&&1/k<=max)a.push(1/k);for(let k=1;k<=9999;k+=2)if(k>=min&&k<=max)a.push(k);if(a.length>80)throw Error('表示する倍音位置は80個以内にしてください。');return a;}
const natural=()=>$('translationMode').value==='natural';
const circleValue=(id,value)=>{const c=mod(value);return id==='tau'&&natural()&&c>0.5?c-1:c;};
$('translationMode').onchange=()=>{if(!natural())for(const p of states)p.tau=mod(p.tau);sync();};
const offset=id=>id==='tau'?+$('note').value/12:0;
function sync(editingId=null){
 const input=$('tauValue');if(natural()){input.removeAttribute('min');input.removeAttribute('max');}else{input.min=0;input.max=1;}
 I18n.text($('tauScale'),natural()?'1＝1 oct':'0–1');
 I18n.attr(input,'aria-label',natural()?'τの移調量 (1＝1オクターブ)':'τの音名座標 (0〜1)');
 I18n.attr(input,'title',natural()?'負の値や1を超える値も入力できます。':'1で一周し、0と同じ位置になります。');
 $('tauPosition').setAttribute('aria-valuemin',natural()?-600:0);$('tauPosition').setAttribute('aria-valuemax',natural()?600:1200);
const p=states[active];$('warp').value=$('warpNumber').value=p.v;$('sigmaNegative').checked=p.sigma===-1;$('sigmaPositive').checked=p.sigma===1;
 for(const id of ['tau','iota']){const pos=mod(p[id]+offset(id));$(id+'Needle').style.transform=`rotate(${pos*360}deg)`;$(id+'Position').setAttribute('aria-valuenow',(circleValue(id,p[id])*1200).toFixed(3));$(id+'Position').setAttribute('aria-valuetext',(p[id]*1200).toFixed(3)+' cent');if(editingId!==id)$(id+'Value').value=Number(p[id].toFixed(9));}
 I18n.text($('frequency'),`基準周波数 ${f0().toFixed(4)} Hz`);
 $('parameterSummary').textContent=states.map(p=>`V ${p.v} · σ ${p.sigma>0?'+1':'−1'} · τ ${(p.tau*1200).toFixed(1)} · ι ${(p.iota*1200).toFixed(1)}`).join(' → ');
}
function activate(i){if(worker)return;active=i;['before','after'].forEach((id,j)=>{const b=$(id+'Tab');b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1;});$('parameterBody').setAttribute('aria-labelledby',(i===0?'before':'after')+'Tab');sync();}
['before','after'].forEach((id,i)=>{$(id+'Tab').onclick=()=>activate(i);$(id+'Tab').onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?1:1-active;activate(next);$((next?'after':'before')+'Tab').focus();}};});
$('warp').oninput=()=>{states[active].v=+$('warp').value;sync();};
$('warpNumber').oninput=()=>{const raw=$('warpNumber').value;if(raw==='')return;const v=+raw;if(Number.isFinite(v)&&v>=vMin&&v<=vMax){states[active].v=v;$('warp').value=v;}};
$('warpNumber').onchange=sync;
$('warpNumber').onblur=sync;
for(const id of ['sigmaNegative','sigmaPositive'])$(id).onchange=()=>{if(worker)return;states[active].sigma=+$(id).value;sync();};
$('resetState').onclick=()=>{states[active]=neutral();vMin=Math.min(vMin,0);vMax=Math.max(vMax,0);syncRange();sync();};
function syncRange(){for(const id of ['warp','warpNumber']){$(id).min=vMin;$(id).max=vMax;}$('warp').step='any';$('vMin').value=vMin;$('vMax').value=vMax;const signed=v=>v>0?'＋'+v:String(v).replace('-','−');$('vMinLabel').textContent=signed(vMin);$('vMidLabel').textContent=signed(Number(((vMin+vMax)/2).toFixed(6)));$('vMaxLabel').textContent=signed(vMax);}
function updateRange(){if(worker)return;const lo=+$('vMin').value,hi=+$('vMax').value;if($('vMin').value===''||$('vMax').value===''||!Number.isFinite(lo)||!Number.isFinite(hi)||lo>=hi||lo< -16||hi>16){I18n.text($('status'),'Vの範囲は−16〜＋16で、下限を上限より小さくしてください。');syncRange();return;}vMin=lo;vMax=hi;let clipped=false;for(const p of states){const v=Math.max(lo,Math.min(hi,p.v));clipped ||= v!==p.v;p.v=v;}syncRange();sync();if(clipped)I18n.text($('status'),'範囲外のVを、新しい範囲の端に合わせました。');}
$('applyVRange').onclick=updateRange;for(const id of ['vMin','vMax'])$(id).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();updateRange();}};syncRange();

for(const key of ['v','sigma','tau','iota'])$('swap-'+key).onclick=()=>{if(worker)return;[states[0][key],states[1][key]]=[states[1][key],states[0][key]];sync();};
const morphPresets={
 presetParallel:[{v:-4.093270,iota:0.875650},{v:2.931048,iota:0.248391}],
 presetPseudoReflection:[{v:4.073475,iota:0.457686},{v:-2.917211,iota:0.001605}]
};
for(const [id,pair] of Object.entries(morphPresets))$(id).onclick=()=>{
 if(worker)return;
 pair.forEach((p,i)=>{states[i].v=p.v;states[i].iota=p.iota;});
 vMin=Math.min(vMin,...pair.map(p=>Math.floor(p.v)));vMax=Math.max(vMax,...pair.map(p=>Math.ceil(p.v)));
 syncRange();sync();
};
function drawAnchors(){let list;try{list=anchors();}catch(e){I18n.text($('status'),e.message);return;}
 for(const id of ['tau','iota']){const area=$(id+'Anchors');area.replaceChildren();const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('class','anchor-arrows');svg.setAttribute('aria-hidden','true');area.append(svg);const placed=[],size=$(id+'Dial').clientWidth||240;
 for(const k of list){const a=mod(offset(id)+Math.log2(k))*Math.PI*2,sx=Math.sin(a),sy=-Math.cos(a),x=50+60*sx,y=50+60*sy,label='×'+ratioText(k),w=label.length*8+12;
 const make=()=>{const b=document.createElement('button');b.textContent=label;b.disabled=!!worker;b.onclick=()=>{if(worker)return;states[active][id]=circleValue(id,Math.log2(k));sync();};return b;};
 if(placed.some(q=>Math.abs(q.x-x)*size/100<(q.w+w)/2+3&&Math.abs(q.y-y)*size/100<24))continue;
 placed.push({x,y,w});const line=document.createElementNS(ns,'path');const tx=50+49*sx,ty=50+49*sy;line.setAttribute('d',`M ${50+55*sx} ${50+55*sy} L ${tx} ${ty} M ${tx+2*sx-sy} ${ty+2*sy+sx} L ${tx} ${ty} L ${tx+2*sx+sy} ${ty+2*sy-sx}`);svg.append(line);const b=make();b.className='anchor';b.style.left=x+'%';b.style.top=y+'%';area.append(b);
 }}
}
for(const id of ['tau','iota']){
 (id==='tau'?names:degrees).forEach((name,i)=>{const el=document.createElement('span');el.className='note-medallion'+(name.includes('/')?' enharmonic':'');el.setAttribute('aria-label',name);for(const text of name.split('/')){const b=document.createElement('b');b.className='note-spelling';b.textContent=text;el.append(b);}const a=i/12*Math.PI*2;el.style.left=(50+41*Math.sin(a))+'%';el.style.top=(50-41*Math.cos(a))+'%';$(id+'Notes').append(el);});
 for(let i=0;i<60;i++){const t=document.createElement('i');t.className=i%5===0?'major':'';t.style.transform=`rotate(${i*6}deg)`;$(id+'Ticks').append(t);}
 const numeric=$(id+'Value');
 numeric.oninput=()=>{if(worker||numeric.value==='')return;const value=Number(numeric.value);if(!Number.isFinite(value)||(!(id==='tau'&&natural())&&(value<0||value>1)))return;states[active][id]=id==='tau'&&natural()?value:(value===1?0:value);sync(id);};
 numeric.onblur=()=>sync();numeric.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();sync();}};
 const control=$(id+'Position');let pointer=null;
 const move=e=>{const box=$(id+'Dial').getBoundingClientRect(),dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2;if(Math.hypot(dx,dy)<box.width*.08)return;let options=[];try{options=anchors();}catch{}const snap=resolvePositionSnap(mod(Math.atan2(dx,-dy)/(Math.PI*2)),offset(id),options,$('snap').checked,$('snapEdo').checked);states[active][id]=circleValue(id,snap.c);sync();};
 control.onpointerdown=e=>{if(worker||!e.isPrimary||e.button!==0)return;e.preventDefault();control.focus();pointer=e.pointerId;control.setPointerCapture(pointer);move(e);};
 control.onpointermove=e=>{if(!worker&&e.pointerId===pointer)move(e);};for(const ev of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(ev,e=>{if(pointer===e.pointerId)pointer=null;});
 control.onkeydown=e=>{if(worker)return;const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:100,PageDown:-100}[e.key];if(!d&&e.key!=='Home')return;e.preventDefault();states[active][id]=e.key==='Home'?0:circleValue(id,states[active][id]+d*(e.shiftKey?10:1)/1200);sync();};
}
function adjacent(k,d){return d>0?(k<1?(Math.round(1/k)===3?1:1/(Math.round(1/k)-2)):k+2):(k>1?k-2:1/(Math.round(1/k)+2));}
for(const id of ['ratioMin','ratioMax']){for(const [suffix,d] of [['Prev',-1],['Next',1]])$(id+suffix).onclick=()=>{const old=$(id).value,k=parseRatio(old);if(k===null)return;$(id).value=ratioText(adjacent(k,d));try{anchors();drawAnchors();}catch(e){$(id).value=old;I18n.text($('status'),e.message);}};$(id).onchange=drawAnchors;}
$('note').onchange=()=>{sync();drawAnchors();};for(const id of ['tuning','cents'])$(id).oninput=sync;
window.addEventListener('resize',drawAnchors);sync();drawAnchors();
function estimate(){if(!decoded)return;let n=+$('window').value,h=+$('hop').value,frames=Math.ceil(decoded.length/h)+1;let mb=(frames*(n/2+1)*($('method').value==='fgla'?20:4)+(Math.ceil(decoded.length/h)*h+n)*($('method').value==='agla'?40:24)+n*44+decoded.length*decoded.numberOfChannels*8)/1048576;I18n.text($('estimate'),`処理用メモリの目安：約 ${Math.ceil(mb)} MB ＋ブラウザ・読込音声。窓長や反復回数が大きいほど時間がかかります。`);return mb;}
$('window').onchange=()=>{$('hop').value=+$('window').value/4;estimate();};$('hop').oninput=estimate;
function colorize(){NegallelGlow.update(weights,+$('colorMode').value);}
$('colorMode').onchange=colorize;
function clearResult(){$('resultInfo').hidden=true;if(resultURL)URL.revokeObjectURL(resultURL);resultURL=null;$('result').removeAttribute('src');$('result').load();$('download').hidden=true;}
function stop(){if(worker){worker.terminate();worker=null;I18n.text($('status'),'停止しました。設定を変更して再実行できます。');}setBusy(false);}
function setBusy(b){document.querySelectorAll('.morph-layout input,.morph-layout select,.morph-layout button').forEach(el=>el.disabled=b);for(const id of ['tau','iota'])$(id+'Position').setAttribute('aria-disabled',String(b));$('stop').disabled=!b;$('run').disabled=b||!decoded;for(const id of ['method','file','window','hop','iterations'])$(id).disabled=b;}
$('stop').onclick=stop;
async function loadAudio(file){if(!file||worker)return;let version=++loadVersion;$('original').pause();$('result').pause();$('original').removeAttribute('src');$('original').load();stop();decoded=null;clearResult();$('run').disabled=true;if(spectrumWorker)spectrumWorker.terminate();weights=null;colorize();I18n.text($('status'),'音声を読み込んでいます…');let context;try{context=new AudioContext();let buffer=await context.decodeAudioData(await file.arrayBuffer());if(version!==loadVersion)return;decoded=buffer;sourceFileName=file.name;if(sourceURL)URL.revokeObjectURL(sourceURL);sourceURL=URL.createObjectURL(file);$('original').src=sourceURL;$('originalDownload').href=sourceURL;$('originalDownload').download=file.name;$('originalDownload').hidden=false;I18n.text($('fileInfo'),`${file.name} · ${buffer.duration.toFixed(2)}秒 · ${buffer.sampleRate} Hz · ${buffer.numberOfChannels} ch`);I18n.text($('status'),'変換できます。');$('run').disabled=false;estimate();I18n.text($('backgroundStatus'),'水晶と後光の色を全体FFTで解析中…');spectrumWorker=new Worker('./spectrum-worker.js');spectrumWorker.onmessage=e=>{if(version!==loadVersion)return;weights=e.data.weights;I18n.text($('backgroundStatus'),e.data.error||'');colorize();spectrumWorker.terminate();spectrumWorker=null;};spectrumWorker.onerror=()=>{I18n.text($('backgroundStatus'),'水晶と後光の色の解析に失敗しました。変換は可能です。');};spectrumWorker.postMessage({channels:Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i)),sr:buffer.sampleRate});}catch(e){I18n.text($('status'),'読み込めませんでした：'+e.message);}finally{if(context)await context.close();}};
$('file').onchange=()=>loadAudio($('file').files[0]);
let dragDepth=0;const dropZone=$('dropZone');
for(const event of ['dragenter','dragover','dragleave','drop'])window.addEventListener(event,e=>{e.preventDefault();});
dropZone.addEventListener('dragenter',()=>{dragDepth++;if(!worker)dropZone.classList.add('drag-over');});
dropZone.addEventListener('dragleave',()=>{if(--dragDepth<=0)dropZone.classList.remove('drag-over');});
dropZone.addEventListener('drop',e=>{dragDepth=0;dropZone.classList.remove('drag-over');if(worker)return;const files=e.dataTransfer.files;if(files.length!==1){I18n.text($('status'),'音声ファイルを1つドロップしてください。');return;}loadAudio(files[0]);});
$('run').onclick=()=>{if(!decoded)return;let settings={n:+$('window').value,hop:+$('hop').value,iterations:+$('iterations').value,f0:f0(),translationMode:$('translationMode').value,before:{...states[0]},after:{...states[1]},method:$('method').value,momentum:.99};if(!Number.isInteger(settings.hop)||settings.hop<settings.n/16||settings.hop>settings.n/2||!Number.isInteger(settings.iterations)||settings.iterations<1||settings.iterations>256||!Number.isFinite(settings.f0)||+$('tuning').value<100||+$('tuning').value>1000||!Number.isFinite(+$('cents').value)||Math.abs(+$('cents').value)>1200){I18n.text($('status'),'設定を確認してください。ホップ長は窓長の1/16〜1/2、反復は1〜256、A4は100〜1000 Hz、偏差は±1200 centです。');return;}if(estimate()>900){I18n.text($('status'),'必要メモリが900 MBを超えます。音源を短くするか、ホップ長を大きくしてください。');return;}clearResult();if(spectrumWorker){spectrumWorker.terminate();spectrumWorker=null;I18n.text($('backgroundStatus'),'変換を優先するため背景解析を停止しました。');}setBusy(true);$('progress').value=0;started=performance.now();worker=new Worker('./worker-II.js');worker.onmessage=e=>{const d=e.data;if(d.type==='progress'){let frac=(d.iteration+d.fraction)/(settings.iterations+1);$('progress').value=(d.ch+frac)/decoded.numberOfChannels;I18n.text($('status'),`${d.ch+1}/${decoded.numberOfChannels} ch · ${d.iteration===0?'振幅を再配置中':`位相推定 ${d.iteration}/${settings.iterations}`} · ${((performance.now()-started)/1000).toFixed(0)}秒`);}else if(d.type==='done'){resultURL=URL.createObjectURL(new Blob([d.buffer],{type:'audio/wav'}));$('result').src=resultURL;$('download').href=resultURL;$('download').download=convertedFileName(sourceFileName);$('download').hidden=false;$('progress').value=1;I18n.text($('status'),`完了 · ${((performance.now()-started)/1000).toFixed(1)}秒`);$('resultInfo').hidden=false;I18n.text($('resultInfo'),`${settings.method.toUpperCase()} · ${settings.iterations}回 · 16-bit PCM WAV · ${decoded.numberOfChannels} ch · ${decoded.sampleRate} Hz · 共通ゲイン ${(20*Math.log10(d.gain)).toFixed(2)} dB`);worker.terminate();worker=null;setBusy(false);}else{I18n.text($('status'),'変換エラー：'+d.message);worker.terminate();worker=null;setBusy(false);}};worker.onerror=e=>{I18n.text($('status'),'変換を終了しました：'+e.message);worker.terminate();worker=null;setBusy(false);};worker.postMessage({channels:Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i)),sr:decoded.sampleRate,settings});};
$('method').onchange=()=>{I18n.text($('methodHelp'),$('method').value==='agla'?'初期設定：24回。反復回数は変更できます。':$('method').value==='fgla'?'加速係数 0.99 · 少ない反復回数でも比較できます。':'従来方式で再合成します。');estimate();};

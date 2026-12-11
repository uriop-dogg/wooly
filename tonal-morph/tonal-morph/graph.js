'use strict';
(()=>{
 let open=false,engine=null,loaded=null,loading=false,ready=false,job=0,timer=null,curves=null;
 const button=document.createElement('button');button.id='graphToggle';button.type='button';button.textContent='グラフ';button.setAttribute('aria-pressed','false');button.setAttribute('aria-controls','graphPanel');document.querySelector('.view-tabs').insertAdjacentElement('afterend',button);
 const panel=document.createElement('section');panel.id='graphPanel';panel.hidden=true;panel.setAttribute('aria-label','音名分布グラフ');panel.innerHTML=`<div class="graph-options"><label>表示範囲<select id="graphRange"><option value="all">全オクターブ平均</option><option value="one">1オクターブ</option></select></label><label id="graphOctaveLabel" hidden>オクターブ番号<input id="graphOctave" type="number" min="-10" max="12" step="1" value="4"></label><label class="graph-check"><input id="graphLog" type="checkbox">対数スケール</label><label class="graph-check"><input id="graphSmooth" type="checkbox">ガウス平滑化</label><label class="graph-sigma">標準偏差 (cent)<input id="graphSigma" type="number" required min="0.5" max="100" step="any" value="10" disabled></label><label class="graph-check"><input id="graphReference" type="checkbox">スケールリファレンス</label><label>主音<select id="graphTonic" disabled></select></label><label class="graph-tonic-cents">セント値ずれ<input id="graphTonicCents" type="number" required min="-1200" max="1200" step="any" value="0" disabled aria-label="スケール主音のセント値ずれ"></label><span>メジャースケール</span></div><div class="graph-pair"><section><h3>変換前</h3><div class="plot-scroll"><svg id="graphBefore" role="img" aria-label="変換前の連続音名分布" viewBox="0 0 720 300"></svg></div></section><span class="graph-arrow" aria-hidden="true">→</span><section><h3>変換後</h3><div class="plot-scroll"><svg id="graphAfter" role="img" aria-label="変換後の連続音名分布" viewBox="0 0 720 300"></svg></div></section></div><p id="graphStatus" role="status">音声を読み込むと分布を表示できます。</p><p class="graph-note">各グラフの最大振幅を1に正規化。変換後は現在の設定による振幅再配置の予測（位相再合成前）です。</p>`;
 $('detailPanel').insertAdjacentElement('afterend',panel);
 names.forEach((name,i)=>$('graphTonic').add(new Option(name,i)));
 const axisNames=['A','A♯/B♭','B','C','C♯/D♭','D','D♯/E♭','E','F','F♯/G♭','G','G♯/A♭','A'];
 function show(){button.setAttribute('aria-pressed',String(open));panel.hidden=!open;$('simplePanel').hidden=open||view!=='simple';$('detailPanel').hidden=open||view!=='detail';}
 window.closeGraph=()=>{open=false;show();};
 button.onclick=()=>{open=!open;show();if(open)update();};
 function release(){if(engine)engine.terminate();engine=null;ready=false;loading=false;loaded=null;job++;}
 window.releaseGraph=release;
 function settings(){const controls=document.querySelectorAll('#'+view+'Panel input');if(Array.from(controls).some(el=>!el.validity.valid))throw Error('選択中の設定に入力エラーがあります。設定画面で修正してください。');return conversionSettings();}
 function a4(){return +(view==='simple'?$('simple-tuning'):$('tuning')).value;}
 function refs(after){if(!$('graphReference').checked||!validateNumber($('graphTonicCents')))return[];const tuning=a4(),tonic=+$('graphTonic').value,s=settings(),o=$('graphRange').value==='one'?+$('graphOctave').value:4;
  return [0,2,4,5,7,9,11].map(n=>{const h=mod((tonic+n-9)/12+(+$('graphTonicCents').value)/1200),f=tuning*2**(o-4+h),out=after?GraphMath.forward(f,s):f;const x=Math.log2(out/tuning);return {x:((x%1)+1)%1,outside:after&&$('graphRange').value==='one'&&(out<tuning*2**(o-4)*(1-1e-10)||out>=tuning*2**(o-3)*(1-1e-10))};}).filter(p=>!p.outside);
 }
 function draw(svg,values,reference){const left=14,right=706,top=20,bottom=250,width=right-left,height=bottom-top;let text=`<path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="black" stroke-width="1"/>`;
  for(let i=0;i<=12;i++){const x=left+width*i/12,anchor=i===0?'start':i===12?'end':'middle';text+=`<path d="M${x} ${bottom}v6" stroke="black"/><text x="${x}" y="${bottom+24}" text-anchor="${anchor}" font-size="12">${axisNames[i]}</text>`;}
  if(values&&(!$('graphSmooth').checked||validateNumber($('graphSigma')))){const amplitudes=$('graphSmooth').checked?GraphMath.gaussian(values,+$('graphSigma').value,$('graphRange').value==='all'):values;const normalized=GraphMath.normalize(amplitudes,$('graphLog').checked),points=Array.from(normalized,(v,i)=>(left+width*i/(normalized.length-1)).toFixed(2)+','+(bottom-v*height).toFixed(2)).join(' ');text+=`<polyline points="${points}" fill="none" stroke="black" stroke-width="1" ${$('graphReference').checked?'stroke-dasharray="2 3"':''}/>`;}
  for(const point of reference){const x=left+width*point.x,y=top+8;text+=`<path d="M${x} ${bottom}V${y}" stroke="black" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="4" fill="white" stroke="black" stroke-width="1"/>`;}
  svg.innerHTML=text;
 }
 function paint(){try{draw($('graphBefore'),curves?.before,refs(false));draw($('graphAfter'),curves?.after,refs(true));}catch(e){draw($('graphBefore'),null,[]);draw($('graphAfter'),null,[]);$('graphStatus').textContent=e.message;}}
 function plotStatus(){if(!curves)return;const range=$('graphRange').value==='one'?'A'+$('graphOctave').value+'〜G♯'+(+$('graphOctave').value+1):'全オクターブの同じ音名位置の振幅を平均';const smooth=$('graphSmooth').checked;const description=smooth?($('graphSigma').validity.valid?' · ガウス平滑化 σ = '+$('graphSigma').value+' cent':' · 平滑化の幅を確認してください。'):' · 平滑化なし';$('graphStatus').textContent=range+description+($('graphLog').checked?' · 対数表示（−80〜0 dB）':'');}
 function requestPlot(){if(!ready)return;try{const s=settings(),single=$('graphRange').value==='one',octave=+$('graphOctave').value;if(single&&!$('graphOctave').validity.valid)throw Error('オクターブ番号を整数で入力してください。');const id=++job;engine.postMessage({type:'plot',id,settings:s,options:{a4:a4(),octave:single?octave:null}});$('graphStatus').textContent='分布を計算中…';}catch(e){curves=null;paint();$('graphStatus').textContent=e.message;}}
 function update(){if(!open)return;if(worker){$('graphStatus').textContent='音声変換の完了後にグラフを更新できます。';return;}if(!decoded){curves=null;paint();$('graphStatus').textContent='音声を読み込むと分布を表示できます。';return;}
  if(loaded!==decoded){release();loaded=decoded;loading=true;engine=new Worker('./graph-worker.js');const id=++job;engine.onmessage=e=>{const d=e.data;if(d.type==='plot'){if(d.id!==job)return;curves=d;paint();plotStatus();}else if(d.id===id&&d.type==='ready'){loading=false;ready=true;requestPlot();}else if(d.id===id&&d.type==='progress')$('graphStatus').textContent=d.text;else if(d.type==='error'){loading=false;$('graphStatus').textContent=d.message;}};engine.onerror=()=>{$('graphStatus').textContent='グラフ解析に失敗しました。音声を短くしてお試しください。';release();};engine.postMessage({type:'load',id,channels:Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i)),sr:decoded.sampleRate});$('graphStatus').textContent='音声全体のFFTを解析中…';
  }else if(!loading)requestPlot();
 }
 $('graphRange').onchange=()=>{$('graphOctaveLabel').hidden=$('graphRange').value!=='one';update();};
 $('graphOctave').oninput=()=>{clearTimeout(timer);timer=setTimeout(update,150);};
 $('graphLog').onchange=()=>{paint();plotStatus();};
 $('graphSmooth').onchange=()=>{window.syncGraphControls(!!worker);if(!$('graphSmooth').checked)feedback($('graphSigma'),'');paint();plotStatus();};
 $('graphSigma').oninput=()=>{paint();plotStatus();};
 $('graphReference').onchange=()=>{window.syncGraphControls(!!worker);if(!$('graphReference').checked)feedback($('graphTonicCents'),'');paint();};$('graphTonic').onchange=paint;
 $('graphTonicCents').oninput=paint;
 document.addEventListener('graph-audio-reset',()=>{release();curves=null;paint();if(open)$('graphStatus').textContent='音声を読み込んでいます…';});
 document.addEventListener('graph-audio-loaded',()=>{if(open)update();});
 document.addEventListener('graph-conversion-done',()=>{if(open)update();});
 $('graphOctave').required=true;
 window.syncGraphControls=busy=>{for(const id of ['graphTonic','graphTonicCents'])$(id).disabled=busy||!$('graphReference').checked;$('graphSigma').disabled=busy||!$('graphSmooth').checked;};
 paint();
})();

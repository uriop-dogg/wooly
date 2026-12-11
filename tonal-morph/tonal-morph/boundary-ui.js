'use strict';
(()=>{
 let searchWorker=null,serial=0;
 const row=document.createElement('div');row.className='boundary-helper';row.innerHTML='<button id="boundaryFind" type="button" disabled>境界付近の振幅が小さい転調先を探す</button><button id="boundaryFindHigh" type="button" disabled>境界付近の振幅が大きい転調先を探す</button><button id="boundaryCancel" type="button" hidden>停止</button><p id="boundaryStatus" role="status">音声を読み込み、反転と区間内循環を選ぶと使えます。</p>';
 $('simple-negative').closest('.question-row').append(row);
 function sync(){ $('boundaryFindHigh').disabled=$('boundaryFind').disabled=!!worker||!!searchWorker||!decoded||!$('simple-negative').checked||$('simple-translation').value!=='cyclic';$('boundaryCancel').hidden=!searchWorker; }
 function end(){if(searchWorker)searchWorker.terminate();searchWorker=null;serial++;$('run').disabled=!!worker||!decoded;sync();}
 function cancel(){if(!searchWorker)return;end();I18n.text($('boundaryStatus'),'探索を停止しました。');}
 window.cancelBoundarySearch=cancel;
 $('boundaryCancel').onclick=cancel;for(const id of ['detailTab','graphToggle'])$(id).addEventListener('click',cancel);
 function start(mode){
  if(searchWorker||worker||!decoded||!$('simple-negative').checked||$('simple-translation').value!=='cyclic')return;
  if(!validInputs())return;
  const settings=simpleSettings(),audio=decoded,ticket=++serial;
  if(window.releaseGraph)window.releaseGraph();
  searchWorker=new Worker('./graph-worker.js');$('run').disabled=true;sync();
  I18n.text($('boundaryStatus'),'境界付近の振幅を解析しています…');
  searchWorker.onmessage=e=>{if(ticket!==serial)return;const d=e.data;
   if(d.type==='ready'){searchWorker.postMessage({type:'boundary',id:ticket,settings,mode});return;}
   if(d.type==='progress'){I18n.text($('boundaryStatus'),d.text);return;}
   if(d.type==='error'){end();I18n.text($('boundaryStatus'),'探索できませんでした：'+d.message);return;}
   if(d.type==='boundary'){
    if(audio!==decoded||JSON.stringify(settings)!==JSON.stringify(simpleSettings())){cancel();return;}
    end();$('simple-target').value=d.target;$('simple-target-cents').value=d.targetCents;validateNumber($('simple-target-cents'));
    if(mode==='high'){I18n.text($('boundaryStatus'),`高振幅候補：${names[d.target]} / ${d.targetCents>=0?'+':''}${d.targetCents} cent に設定しました。`+(d.increase===null?'':` 境界付近の平均振幅：${(d.increase*100).toFixed(1)}% 増加（推定）。`));}else I18n.text($('boundaryStatus'),`転調先を ${names[d.target]} / ${d.targetCents>=0?'+':''}${d.targetCents} cent に設定しました。境界付近の平均振幅：${(d.improvement*100).toFixed(1)}% 減少（推定）。`);
   }
  };
  searchWorker.onerror=()=>{end();I18n.text($('boundaryStatus'),'探索できませんでした。音声を短くしてお試しください。');};
  searchWorker.postMessage({type:'load',id:ticket,channels:Array.from({length:audio.numberOfChannels},(_,i)=>audio.getChannelData(i)),sr:audio.sampleRate});
 };
 $('boundaryFind').onclick=()=>start('low');$('boundaryFindHigh').onclick=()=>start('high');
 for(const event of ['input','change'])$('simplePanel').addEventListener(event,()=>{cancel();sync();});
 for(const event of ['graph-audio-reset','graph-audio-loaded'])document.addEventListener(event,()=>{cancel();I18n.text($('boundaryStatus'),'音声を読み込み、反転と区間内循環を選ぶと使えます。');sync();});
 document.addEventListener('graph-conversion-done',sync);
 // Also keep the button disabled during conversion and restore it after stop/error.
 const originalSync=window.syncGraphControls;window.syncGraphControls=busy=>{originalSync(busy);sync();if(busy)$('boundaryFindHigh').disabled=$('boundaryFind').disabled=true;};
 sync();
})();

'use strict';
const I18n={text:(e,t)=>{e.textContent=uiText(t);},attr:(e,k,t)=>e.setAttribute(k,uiText(t))};
const $=id=>document.getElementById(id),mod=x=>((x%1)+1)%1;
const names=['C','C♯ / D♭','D','D♯ / E♭','E','F','F♯ / G♭','G','G♯ / A♭','A','A♯ / B♭','B'];
const degrees=['Ⅰ','♯Ⅰ / ♭Ⅱ','Ⅱ','♯Ⅱ / ♭Ⅲ','Ⅲ','Ⅳ','♯Ⅳ / ♭Ⅴ','Ⅴ','♯Ⅴ / ♭Ⅵ','Ⅵ','♯Ⅵ / ♭Ⅶ','Ⅶ'];
const neutral=()=>({v:0,sigma:1,tau:0,iota:0}),states=[neutral(),neutral()];
let decoded=null,worker=null,spectrumWorker=null,weights=null,sourceURL=null,resultURL=null,loadVersion=0,started=0,sourceFileName='audio';
const natural=()=>$('translationMode').value==='natural';
function f0(){return +$('tuning').value*2**((+$('note').value-9)/12+(+$('cents').value)/1200);}
function convertedFileName(name){const dot=name.lastIndexOf('.');return(dot>0?name.slice(0,dot):name)+'_morphed.wav';}
names.forEach((name,i)=>$('note').add(new Option(name,i)));
function feedback(el,message){message=uiText(message);let node=$(el.id+'-message');if(!node){node=document.createElement('small');node.id=el.id+'-message';node.className='validation-message';node.setAttribute('aria-live','polite');el.insertAdjacentElement('afterend',node);el.setAttribute('aria-describedby',node.id);}node.textContent=message;el.setAttribute('aria-invalid',String(!!message));el.setCustomValidity(message);}
function readParameter(side,i,key){const el=$(side+'-'+key),result=DetailInput.parse(key,el.value,+$('note').value,natural());feedback(el,result.error||'');if(!result.error)states[i][key]=result.value;return !result.error;}
function validateParameters(){let valid=true;['before','after'].forEach((side,i)=>{for(const key of ['v','sigma','tau','iota'])if(!readParameter(side,i,key))valid=false;});return valid;}
function refreshReference(){const frequency=f0();$('frequency').textContent=Number.isFinite(frequency)?'基準周波数 '+frequency.toFixed(4)+' Hz':'';$('modeHelp').textContent=natural()?'τ：負の値・1を超える値も入力できます。':'τ・ιは0〜1。1は0と同じ位置です。';}
function sync(sideOnly=null){['before','after'].forEach((side,i)=>{if(sideOnly&&side!==sideOnly)return;for(const key of ['v','sigma','tau','iota']){const el=$(side+'-'+key);el.value=states[i][key];feedback(el,'');}});refreshReference();}
for(const [i,side] of ['before','after'].entries()){
 for(const key of ['v','sigma','tau','iota'])$(side+'-'+key).oninput=()=>{if(!worker)readParameter(side,i,key);};
 $('reset-'+side).onclick=()=>{states[i]=neutral();sync(side);};
}
$('translationMode').onchange=()=>{refreshReference();validateParameters();};
$('note').onchange=()=>{refreshReference();validateParameters();};
for(const id of ['tuning','cents'])$(id).addEventListener('input',refreshReference);
$('swapAll').onclick=()=>{if(!validateParameters())return;[states[0],states[1]]=[states[1],states[0]];for(const key of ['v','sigma','tau','iota']){const a=$('before-'+key),b=$('after-'+key);[a.value,b.value]=[b.value,a.value];}validateParameters();};
function validateNumber(el){el.setCustomValidity('');let message='';if(el.value===''||el.validity.badInput)message='数値を入力してください。';else if(el.validity.rangeUnderflow||el.validity.rangeOverflow)message=el.min+'〜'+el.max+'の範囲で入力してください。';else if(el.validity.stepMismatch)message='入力できる刻み幅を確認してください。';feedback(el,message);return !message;}
document.querySelectorAll('input[type=number]').forEach(el=>el.addEventListener('input',()=>validateNumber(el)));
sync();

let view='simple';
function simpleSettings(){return {reference:+$('simple-reference').value,target:+$('simple-target').value,targetCents:+$('simple-target-cents').value,...SimpleMorph.modePair($('simple-mode-before').value,$('simple-mode-after').value),negative:$('simple-negative').checked,tuning:+$('simple-tuning').value,cents:+$('simple-cents').value,translationMode:$('simple-translation').value};}
names.forEach((name,i)=>{for(const id of ['simple-reference','simple-target'])$(id).add(new Option(name,i));});
const modeLabels=['イオニア（長調）','ドリアン','フリギア','リディア','ミクソリディア','エオリアン（短調）','ロクリア'];
for(const id of ['simple-mode-before','simple-mode-after'])SimpleMorph.modes.forEach((mode,i)=>$(id).add(new Option(uiText(modeLabels[i]),mode)));
function paintSimple(busy=!!worker){const before=$('simple-mode-before'),after=$('simple-mode-after');before.disabled=after.disabled=busy;for(const option of after.options)option.disabled=!SimpleMorph.modePair(before.value,option.value);if(!SimpleMorph.modePair(before.value,after.value))after.value=before.value;}
$('simple-mode-before').onchange=()=>paintSimple();
function activateView(next){if(worker)return;view=next;if(window.closeGraph)window.closeGraph();for(const name of ['simple','detail']){const selected=name===view;$(name+'Panel').hidden=!selected;$(name+'Tab').setAttribute('aria-selected',String(selected));$(name+'Tab').tabIndex=selected?0:-1;}$('activeSettings').textContent=(view==='simple'?'シンプル':'詳細')+'の設定で変換';}
for(const name of ['simple','detail']){$(name+'Tab').onclick=()=>activateView(name);$(name+'Tab').onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?'simple':e.key==='End'?'detail':view==='simple'?'detail':'simple';activateView(next);$(next+'Tab').focus();}};}
function conversionSettings(){if(view==='simple')return {stages:SimpleMorph.compile(simpleSettings())};return {f0:f0(),translationMode:$('translationMode').value,before:{...states[0]},after:{...states[1]}};}
function validInputs(){let valid=view==='detail'?validateParameters():true;document.querySelectorAll('#'+view+'Panel input[type=number],.precision input[type=number]').forEach(el=>{if(!validateNumber(el))valid=false;});if(!valid){const first=document.querySelector('#'+view+'Panel [aria-invalid=true],.precision [aria-invalid=true]');if(first)first.focus();}return valid;}
paintSimple();

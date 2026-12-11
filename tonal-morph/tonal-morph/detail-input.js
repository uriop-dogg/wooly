(function(root){
'use strict';
const normalize=s=>String(s).normalize('NFKC').trim().replace(/[−–]/g,'-');
const numeric=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
function pitch(text){const parts=text.split('/').map(s=>s.trim());if(parts.length>2)return null;const notes=parts.map(s=>{const m=s.match(/^([A-G])([#♯b♭]?)$/i);if(!m)return null;return (({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()]+(['#','♯'].includes(m[2])?1:['b','♭'].includes(m[2])?-1:0))+12)%12;});return notes.some(n=>n===null)||notes.some(n=>n!==notes[0])?null:notes[0];}
function parse(key,raw,reference=0,natural=false){
 const text=normalize(raw);if(!text)return {error:'値を入力してください。'};
 let value=numeric.test(text)?Number(text):NaN,isNote=false;
 if(key==='tau'&&!Number.isFinite(value)){const note=pitch(text);if(note!==null){value=((note-reference+12)%12)/12;if(natural&&value>.5)value-=1;isNote=true;}}
 if(!Number.isFinite(value))return {error:key==='tau'?'数値または音名（C、F#、B♭など）を入力してください。':'数値を入力してください。'};
 if(key==='v'&&(value< -16||value>16))return {error:'−16〜16の範囲で入力してください。'};
 if(key==='sigma'&&value!==-1&&value!==1)return {error:'−1 または 1 を入力してください。'};
 if((key==='iota'||key==='tau'&&!natural)&&(value<0||value>1))return {error:'0〜1の範囲で入力してください。'};
 if((key==='iota'||key==='tau'&&!natural)&&value===1)value=0;
 return {value,isNote};
}
root.DetailInput={parse};
})(typeof self!=='undefined'?self:globalThis);

/* Musical controls compile to frequency maps. Reconstruction runs only once. */
(function(root){
'use strict';
const neutral=()=>({v:0,iota:0,tau:0,sigma:1});
const parallel=[{v:-4.093270,iota:.875650},{v:2.931048,iota:.248391}];
const pseudo=[{v:4.073475,iota:.457686},{v:-2.917211,iota:.001605}];
function compile({reference=0,target=0,targetCents=0,deformation='none',direction='forward',negative=false,tuning=440,cents=0,translationMode='cyclic'}){
 if(!Number.isFinite(targetCents)||Math.abs(targetCents)>1200)throw Error('Invalid target cents');
 if(![reference,target].every(x=>Number.isInteger(x)&&x>=0&&x<12)||!['none','1','2'].includes(deformation)||!['forward','reverse'].includes(direction)||!['cyclic','natural'].includes(translationMode)||!Number.isFinite(tuning)||tuning<100||tuning>1000||!Number.isFinite(cents)||Math.abs(cents)>1200)throw Error('Invalid simple settings');
 let pair=deformation==='1'?parallel:deformation==='2'?pseudo:[{},{}];
 if(direction==='reverse')pair=[pair[1],pair[0]];
 let shift=((target-reference)%12+12)%12/12;if(translationMode==='natural'&&shift>.5)shift-=1;
 shift+=targetCents/1200;
 if(translationMode==='cyclic')shift=((shift%1)+1)%1;
 // All controls specify one ordinary before/after pair, in the chosen octave reference.
 return [{kind:'parameters',key:reference,f0:tuning*2**((reference-9)/12+cents/1200),before:{...neutral(),...pair[0]},after:{...neutral(),...pair[1],tau:shift,sigma:negative?-1:1},translationMode}];
}
function sourceFrequency(f,stages){
 for(let i=stages.length-1;i>=0;i--){if(f===0||!Number.isFinite(f))return f;const s=stages[i];f=root.TonalMorph.sourceFrequency(f,s.f0,s.before,s.after,s.translationMode);}
 return f;
}
function sourceBins(n,sr,stages){
 if(!Array.isArray(stages)||stages.length>3)throw Error('Invalid stages');
 for(const s of stages){root.TonalMorph.validate(s.before);root.TonalMorph.validate(s.after);if(!(s.f0>0&&Number.isFinite(s.f0))||!['cyclic','natural'].includes(s.translationMode))throw Error('Invalid stage');}
 return Float64Array.from({length:n/2+1},(_,k)=>{const bin=sourceFrequency(k*sr/n,stages)*n/sr;return Number.isFinite(bin)?bin:n/2+1;});
}
const modes=['ionian','dorian','phrygian','lydian','mixolydian','aeolian','locrian'];
function modePair(before,after){
 if(!modes.includes(before)||!modes.includes(after))return null;
 if(before===after)return {deformation:'none',direction:'forward'};
 if(before==='ionian'&&after==='aeolian')return {deformation:'1',direction:'forward'};
 if(before==='aeolian'&&after==='ionian')return {deformation:'1',direction:'reverse'};
 if(before==='ionian'&&after==='phrygian')return {deformation:'2',direction:'forward'};
 if(before==='phrygian'&&after==='ionian')return {deformation:'2',direction:'reverse'};
 return null;
}
root.SimpleMorph={compile,sourceFrequency,sourceBins,modePair,modes};
})(typeof self!=='undefined'?self:globalThis);

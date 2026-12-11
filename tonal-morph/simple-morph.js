/* Musical controls compile to frequency maps. Reconstruction runs only once. */
(function(root){
'use strict';
const neutral=()=>({v:0,iota:0,tau:0,sigma:1});
const parallel=[{v:-4.093270,iota:.875650},{v:2.931048,iota:.248391}];
const pseudo=[{v:4.073475,iota:.457686},{v:-2.917211,iota:.001605}];
function compile({reference=0,target=0,targetCents=0,deformation='none',direction='forward',negative=false,tuning=440,cents=0,translationMode='cyclic',modeBefore,modeAfter}){
 if(!Number.isFinite(targetCents)||Math.abs(targetCents)>1200)throw Error('Invalid target cents');
 if(![reference,target].every(x=>Number.isInteger(x)&&x>=0&&x<12)||!['none','1','2'].includes(deformation)||!['forward','reverse'].includes(direction)||!['cyclic','natural'].includes(translationMode)||!Number.isFinite(tuning)||tuning<100||tuning>1000||!Number.isFinite(cents)||Math.abs(cents)>1200)throw Error('Invalid simple settings');
 let pair=deformation==='1'?parallel:deformation==='2'?pseudo:[{},{}];
 if(direction==='reverse')pair=[pair[1],pair[0]];
 let shift=((target-reference)%12+12)%12/12;if(translationMode==='natural'&&shift>.5)shift-=1;
 shift+=targetCents/1200;
 if(translationMode==='cyclic')shift=((shift%1)+1)%1;
 if(modeBefore!==undefined||modeAfter!==undefined)return [{kind:'mode',key:reference,f0:tuning*2**((reference-9)/12+cents/1200),path:shortestPath(modeBefore,modeAfter),before:neutral(),after:{...neutral(),tau:shift,sigma:negative?-1:1},translationMode}];
 // All controls specify one ordinary before/after pair, in the chosen octave reference.
 return [{kind:'parameters',key:reference,f0:tuning*2**((reference-9)/12+cents/1200),before:{...neutral(),...pair[0]},after:{...neutral(),...pair[1],tau:shift,sigma:negative?-1:1},translationMode}];
}
function sourceFrequency(f,stages){
 for(let i=stages.length-1;i>=0;i--){if(f===0||!Number.isFinite(f))return f;const s=stages[i];f=s.kind==='mode'?modeFrequency(f,s,true):root.TonalMorph.sourceFrequency(f,s.f0,s.before,s.after,s.translationMode);}
 return f;
}
function sourceBins(n,sr,stages){
 if(!Array.isArray(stages)||stages.length>3)throw Error('Invalid stages');
 for(const s of stages){if(s.kind==='mode'&&(!Array.isArray(s.path)||s.path.length>3||s.path.some(e=>!['A','Ainv','P','Pinv'].includes(e.op)||![0,5,7,10].includes(e.ref)||typeof e.inverse!=='boolean')))throw Error('Invalid mode path');root.TonalMorph.validate(s.before);root.TonalMorph.validate(s.after);if(!(s.f0>0&&Number.isFinite(s.f0))||!['cyclic','natural'].includes(s.translationMode))throw Error('Invalid stage');}
 return Float64Array.from({length:n/2+1},(_,k)=>{const bin=sourceFrequency(k*sr/n,stages)*n/sr;return Number.isFinite(bin)?bin:n/2+1;});
}
const modes=['ionian','dorian','phrygian','lydian','mixolydian','aeolian','locrian'];
const star=['ionian','phrygian','mixolydian','locrian','dorian','lydian','aeolian'];
const edges=[['P',0],['Ainv',5],['P',5],['Ainv',10],['Ainv',7],['P',7],['Ainv',0]];
const presets={A:[{v:-4.093270388803786,iota:.875650258731518},{v:2.931047940241621,iota:.248391230279876}],P:[{v:4.073475503695127,iota:.457685542662845},{v:-2.917211103405939,iota:.001604653043310}]};
const frac=x=>{const r=x-Math.floor(x);return r<1e-12||1-r<1e-12?0:r;};
function shortestPath(a,b){let i=star.indexOf(a),j=star.indexOf(b);if(i<0||j<0)throw Error('Unknown mode');const d=(j-i+7)%7,forward=d<=3,path=[];for(let k=0;k<(forward?d:7-d);k++){const edge=edges[forward?i:(i+6)%7];path.push({op:edge[0],ref:edge[1],inverse:!forward});i=(i+(forward?1:6))%7;}return path;}
function mapPitch(h,path,inverse=false){for(const step of inverse?path.slice().reverse():path){const pair=presets[step.op[0]],reverse=(step.op.endsWith('inv')!==step.inverse)!==inverse;const a={...neutral(),...pair[reverse?1:0]},b={...neutral(),...pair[reverse?0:1]},r=step.ref/12;h=frac(r+root.TonalMorph.forward(frac(h-r),a,b));}return h;}
// Local reference changes never alter the fixed-reference octave number.
function modeFrequency(f,s,inverse=false){if(f===0)return 0;const tau=s.after.tau,sigma=s.after.sigma;let x=Math.log2(f/s.f0);if(inverse&&s.translationMode==='natural')x-=tau;const n=Math.floor(x);let h=x-n;if(inverse){h=frac(sigma*(h-(s.translationMode==='cyclic'?tau:0)));h=mapPitch(h,s.path,true);}else{h=frac(sigma*mapPitch(h,s.path));if(s.translationMode==='cyclic')h=frac(h+tau);}return s.f0*2**(n+h+(!inverse&&s.translationMode==='natural'?tau:0));}
function forwardFrequency(f,stages){for(const s of stages)f=s.kind==='mode'?modeFrequency(f,s):root.TonalMorph.sourceFrequency(f,s.f0,s.after,s.before,s.translationMode);return f;}
function modePair(before,after){return modes.includes(before)&&modes.includes(after)?{modeBefore:before,modeAfter:after}:null;}
root.SimpleMorph={compile,sourceFrequency,sourceBins,modePair,modes,shortestPath,mapPitch,forwardFrequency};
})(typeof self!=='undefined'?self:globalThis);

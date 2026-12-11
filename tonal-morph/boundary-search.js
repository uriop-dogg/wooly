/* Search the fixed octave boundaries of within-octave rotation. */
(function(root){
'use strict';
const frac=x=>x-Math.floor(x);
function score(mag,sr,n,stage,tau){
 const df=sr/n,nyquist=sr/2,first=Math.ceil(Math.log2(df/stage.f0))+1,last=Math.floor(Math.log2(nyquist/stage.f0))-1;
 const after={...stage.after,tau};let sum=0,count=0;
 for(let o=first;o<=last;o++)for(let cents=-10;cents<=10;cents++){if(cents===0)continue;const f=stage.f0*2**(o+cents/1200),source=root.TonalMorph.sourceFrequency(f,stage.f0,stage.before,after,'cyclic'),bin=source/df;
 if(bin<1||bin>mag.length-1)continue;const k=Math.floor(bin),r=bin-k;sum+=mag[k]*(1-r)+mag[Math.min(k+1,mag.length-1)]*r;count++;}
 return count?sum/count:Infinity;
}
function search(mag,sr,n,settings,mode='low'){
 if(!['low','high'].includes(mode))throw Error('Invalid search mode');
 const stage=root.SimpleMorph.compile(settings)[0];if(!settings.negative||settings.translationMode!=='cyclic')throw Error('Boundary search requires cyclic reflection');
 let peak=0;for(const value of mag)peak=Math.max(peak,value);if(!(peak>0))throw Error('No measurable spectrum');
 const original=frac(stage.after.tau),baseline=score(mag,sr,n,stage,original);let best=original,bestScore=baseline;
 const distance=t=>Math.abs(((t-original+.5)%1+1)%1-.5);
 function consider(t){t=frac(t);const value=score(mag,sr,n,stage,t),tolerance=peak*1e-12;if((mode==='high'?value>bestScore+tolerance:value<bestScore-tolerance)||(Math.abs(value-bestScore)<=tolerance&&distance(t)<distance(best))){best=t;bestScore=value;}}
 for(let cents=0;cents<1200;cents+=10)consider(cents/1200);
 const coarse=best;for(let cents=-10;cents<=10;cents+=.5)consider(coarse+cents/1200);
 if(!Number.isFinite(bestScore))throw Error('No usable octave boundaries');
 const absolute=frac(settings.reference/12+best)*12,nearest=Math.round(absolute),target=nearest%12,targetCents=Math.round((absolute-nearest)*100*1000)/1000;
 return {mode,increase:baseline>0?Math.max(0,bestScore/baseline-1):null,target,targetCents,tau:best,baseline,score:bestScore,improvement:baseline>0?Math.max(0,1-bestScore/baseline):0};
}
root.BoundarySearch={score,search};
})(typeof self!=='undefined'?self:globalThis);

(function(root){
'use strict';
function stages(settings){return settings.stages||[{f0:settings.f0,before:settings.before,after:settings.after,translationMode:settings.translationMode}];}
function pull(f,settings){if(settings.stages)return root.SimpleMorph.sourceFrequency(f,settings.stages);for(const s of stages(settings).slice().reverse())f=root.TonalMorph.sourceFrequency(f,s.f0,s.before,s.after,s.translationMode);return f;}
function forward(f,settings){if(settings.stages)return root.SimpleMorph.forwardFrequency(f,settings.stages);for(const s of stages(settings))f=root.TonalMorph.sourceFrequency(f,s.f0,s.after,s.before,s.translationMode);return f;}
function sample(magnitude,f,sr,n){const bin=f*n/sr;if(!Number.isFinite(bin)||bin<1||bin>magnitude.length-1)return 0;const k=Math.floor(bin),r=bin-k;return magnitude[k]*(1-r)+magnitude[Math.min(k+1,magnitude.length-1)]*r;}
function distribution(magnitude,sr,n,settings,{a4=440,octave=null,points=2400}={}){
 const df=sr/n,nyquist=sr/2,min=Math.floor(Math.log2(df/a4))+4,max=Math.floor(Math.log2(nyquist/a4))+4;
 const first=octave===null?min:octave,last=octave===null?max:octave,before=new Float64Array(points+1),after=new Float64Array(points+1);
 for(let j=0;j<=points;j++){let count=0;for(let o=first;o<=last;o++){const f=a4*2**(o-4+j/points);if(f<df||f>nyquist)continue;before[j]+=sample(magnitude,f,sr,n);after[j]+=sample(magnitude,pull(f,settings),sr,n);count++;}if(count){before[j]/=count;after[j]/=count;}}
 return {before,after,min,max};
}
function normalize(values,log=false){const peak=values.reduce((m,x)=>Math.max(m,x),0);return Float64Array.from(values,v=>{if(!peak||v<=0)return 0;const y=v/peak;return log?Math.max(0,1+20*Math.log10(y)/80):y;});}
// sigma is in cents on a 1200-cent axis. The last sample is the right endpoint.
// Pitch-class averages wrap; a single octave uses a truncated, renormalized kernel.
function gaussian(values,sigmaCents,circular=true){
 if(!Number.isFinite(sigmaCents)||sigmaCents<=0)throw new RangeError('Invalid Gaussian width');
 const intervals=values.length-1;if(intervals<1)return Float64Array.from(values);
 const sigma=sigmaCents*intervals/1200,radius=Math.ceil(4*sigma),kernel=Float64Array.from({length:2*radius+1},(_,i)=>Math.exp(-.5*((i-radius)/sigma)**2));
 const count=circular?intervals:values.length,out=new Float64Array(values.length);
 for(let i=0;i<count;i++){let sum=0,weight=0;for(let d=-radius;d<=radius;d++){let k=i+d;if(circular)k=((k%count)+count)%count;else if(k<0||k>=count)continue;const w=kernel[d+radius];sum+=values[k]*w;weight+=w;}out[i]=sum/weight;}
 if(circular)out[intervals]=out[0];return out;
}
root.GraphMath={pull,forward,distribution,normalize,gaussian};
})(typeof self!=='undefined'?self:globalThis);

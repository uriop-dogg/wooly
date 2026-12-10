'use strict';
const assert=require('node:assert/strict');require('../morph.js');require('../dsp.js');const M=global.TonalMorph,D=global.NHDSP;
const circle=(a,b)=>Math.min(M.frac(a-b),M.frac(b-a));let error=0,count=0;
for(const v of [-4,-1,-1e-10,0,1e-10,1,4])for(const iota of [0,.27,.8])for(const tau of [0,.17,.7])for(const sigma of [-1,1]){
 const p={v,iota,tau,sigma};for(let i=0;i<151;i++){const h=i/151;error=Math.max(error,circle(M.inverseCoordinate(M.coordinate(h,p),p),h));count++;}}
assert(error<1e-12,`inverse error ${error}`);
const a={v:0,iota:0,tau:0,sigma:1},b={...a,tau:Math.log2(3)%1,sigma:-1};
for(const f0 of [261.625565,440,493.8833])for(const n of [4096,8192,16384,32768])for(let k=0;k<=n/2;k++){const f=k*48000/n;assert.equal(M.sourceFrequency(f,f0,a,b),D.mappedFrequency(f,f0,b.tau));assert.equal(M.sourceFrequency(f,f0,a,a),f);}
for(let j=0;j<1000;j++){const h=j/1000;assert(circle(M.forward(h,a,{...a,tau:1/3}),h+1/3)<1e-14);assert(circle(M.coordinate(h,{...a,iota:.73}),h)<1e-14);const p={v:2.1,iota:.37,tau:.18,sigma:-1},q={v:-1.3,iota:.11,tau:.91,sigma:1};assert(circle(M.pull(M.forward(h,p,q),p,q),h)<1e-12);}
assert.throws(()=>M.validate({...a,v:Infinity}));assert.throws(()=>M.validate({...a,sigma:0}));
const input=Float32Array.from({length:6000},(_,i)=>.3*Math.sin(i*.037));
for(const method of ['gla','fgla','agla']){const s={n:4096,hop:1024,iterations:3,f0:440,c:b.tau,method};assert.deepEqual(D.convertChannel(input,48000,s),D.convertChannel(input,48000,{...s,sourceBins:M.sourceBins(s.n,48000,s.f0,a,b)}));}
console.log(JSON.stringify({inverseCases:count,maxCircularError:error,legacyMapping:'exact at every bin in four FFT sizes',waveformCompatibility:'exact: GLA, FGLA, AGLA',result:'PASS'},null,2));

for(const v of [-16,-8,8,16]){const p={v,iota:.27,tau:.17,sigma:-1};for(let j=0;j<1001;j++){const h=j/1001;assert(circle(M.inverseCoordinate(M.coordinate(h,p),p),h)<1e-9);}const bins=M.sourceBins(4096,48000,440,a,p);const output=D.convertChannel(input,48000,{n:4096,hop:1024,iterations:2,f0:440,method:'agla',sourceBins:bins});assert(output.every(Number.isFinite));}assert.throws(()=>M.validate({...a,v:17}));console.log('PASS extended V range ±16: inverse and finite audio output');

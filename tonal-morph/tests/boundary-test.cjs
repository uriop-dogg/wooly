const assert=require('node:assert/strict');require('../morph.js');require('../simple-morph.js');require('../boundary-search.js');
const sr=65536,n=65536,settings={reference:0,target:0,negative:true,translationMode:'cyclic'},stage=SimpleMorph.compile(settings)[0];
const mag=Float64Array.from({length:n/2+1},(_,k)=>k>=64?1-Math.cos(2*Math.PI*(Math.log2(k/stage.f0)-.3))+.02:1);
const result=BoundarySearch.search(mag,sr,n,settings);assert.ok(Math.abs(result.tau-.3)<2/1200,JSON.stringify(result));assert.ok(result.improvement>.3);
for(const deformation of ['none','1','2'])for(const direction of ['forward','reverse']){const s={...settings,deformation,direction,target:5,targetCents:12.5};const r=BoundarySearch.search(mag,sr,n,s);assert.ok(r.score<=r.baseline+1e-12);const applied=SimpleMorph.compile({...s,target:r.target,targetCents:r.targetCents})[0];assert.ok(Math.abs(applied.after.tau-r.tau)<1e-6);}
const flat=BoundarySearch.search(new Float64Array(n/2+1).fill(1),sr,n,{...settings,target:3,targetCents:13});assert.equal(flat.target,3);assert.equal(flat.targetCents,13);
assert.throws(()=>BoundarySearch.search(new Float64Array(n/2+1),sr,n,settings));assert.throws(()=>BoundarySearch.search(mag,sr,n,{...settings,translationMode:'natural'}));
console.log('PASS boundary search: known valley, improvement, all warps/directions, target round trip, flat/silent spectra, natural-mode guard');


const high=BoundarySearch.search(mag,sr,n,settings,'high');assert.ok(Math.abs(high.tau-.8)<2/1200);assert.ok(high.score>=high.baseline);assert.ok(high.score>result.score);assert.ok(high.increase>0);for(const deformation of ['none','1','2']){const highResult=BoundarySearch.search(mag,sr,n,{...settings,deformation},'high');assert.ok(highResult.score>=highResult.baseline);}
assert.throws(()=>BoundarySearch.search(mag,sr,n,settings,'invalid'));console.log('PASS high search: known peak, increases boundary amplitude, all warps, mode validation');

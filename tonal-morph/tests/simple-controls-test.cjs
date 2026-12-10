const assert=require('node:assert/strict');require('../morph.js');require('../simple-morph.js');
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10],phrygian=[0,1,3,5,7,8,10];
const distance=(a,b)=>Math.abs(((a-b+6)%12+12)%12-6);
let cases=0;
for(let reference=0;reference<12;reference++)for(let target=0;target<12;target++)for(const deformation of ['none','1','2'])for(const direction of ['forward','reverse'])for(const negative of [false,true])for(const translationMode of ['cyclic','natural']){
 const [s]=SimpleMorph.compile({reference,target,deformation,direction,negative,translationMode});assert.equal(s.key,reference);assert.equal(s.before.tau,0);assert.equal(s.before.sigma,1);assert.equal(s.after.sigma,negative?-1:1);
 const other=deformation==='1'?minor:deformation==='2'?phrygian:major;
 const source=direction==='forward'?major:other,dest=direction==='forward'?other:major;
 for(const note of source){const f=s.f0*2**(note/12);const out=TonalMorph.sourceFrequency(f,s.f0,s.after,s.before,s.translationMode);const pitch=((12*Math.log2(out/s.f0))%12+12)%12;const expected=dest.map(n=>((negative?-n:n)+target-reference+24)%12);assert.ok(Math.min(...expected.map(n=>distance(pitch,n)))<.04,JSON.stringify({reference,target,deformation,direction,negative,translationMode,note,pitch,expected}));}
 const f=s.f0*2**.371,out=TonalMorph.sourceFrequency(f,s.f0,s.after,s.before,s.translationMode);assert.ok(Math.abs(SimpleMorph.sourceFrequency(out,[s])/f-1)<1e-9);cases++;
}
assert.equal(SimpleMorph.sourceFrequency(440,SimpleMorph.compile({})),440);
const [tuned]=SimpleMorph.compile({reference:9,tuning:442,cents:12.5});assert.equal(tuned.f0,442*2**(12.5/1200));
for(const deformation of ['1','2'])for(const direction of ['forward','reverse'])assert.ok(SimpleMorph.sourceBins(4096,48000,SimpleMorph.compile({deformation,direction,negative:true,target:7})).every(Number.isFinite));
assert.throws(()=>SimpleMorph.compile({deformation:'invalid'}));
console.log('PASS',cases,'combinations: scale sets, inverse, tuning, finite bins');

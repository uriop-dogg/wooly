const assert=require('node:assert/strict');require('../morph.js');require('../simple-morph.js');require('../graph-math.js');
const n=8192,sr=8192,mag=Float64Array.from({length:n/2+1},(_,i)=>i),identity={stages:SimpleMorph.compile({})};
const original=GraphMath.distribution(mag,sr,n,identity,{a4:256,octave:4,points:12});assert.deepEqual(original.before,original.after);assert.equal(original.before[0],256);assert.equal(original.before[12],512);
const shifted={stages:SimpleMorph.compile({targetCents:1200,translationMode:'natural'})};const trans=GraphMath.distribution(mag,sr,n,shifted,{a4:256,octave:4,points:12});for(let i=0;i<=12;i++)assert.ok(Math.abs(trans.after[i]*2-trans.before[i])<1e-9);
const avg=GraphMath.distribution(mag,sr,n,identity,{a4:256,points:12});assert.equal(avg.before[0],8191/13);assert.deepEqual(GraphMath.normalize(new Float64Array(4),true),new Float64Array(4));assert.deepEqual(Array.from(GraphMath.normalize([1,.01,.0001,0],true)),[1,.5,0,0]);
for(const deformation of ['none','1','2'])for(const negative of [false,true]){const s={stages:SimpleMorph.compile({deformation,negative,target:7})};const f=331.13;assert.ok(Math.abs(GraphMath.pull(GraphMath.forward(f,s),s)/f-1)<1e-9);}
console.log('PASS graph identity, octave slice, equal-octave amplitude mean, transposition, log scale, reference forward map');

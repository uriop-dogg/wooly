const assert=require('node:assert/strict');require('../morph.js');const M=globalThis.TonalMorph;
const a={v:0,sigma:1,iota:0,tau:0};
for(const tau of [-2,-.5,0,.5,1.25,2])for(const f of [80,261.625565,440,1000,18000])assert.ok(Math.abs(M.sourceFrequency(f,261.625565,a,{...a,tau},'natural')-f*2**(-tau))<1e-8);
for(let i=1;i<2000;i++){const f=40+i*10.17,A={v:-4.09327,iota:.87565,sigma:-1,tau:-.2},B={v:2.931048,iota:.248391,sigma:1,tau:1.25};const source=M.sourceFrequency(f,261.625565,A,B,'natural');assert.ok(Math.abs(M.sourceFrequency(source,261.625565,B,A,'natural')/f-1)<1e-9);}
for(const tau of [-2000,2000])assert.ok(M.sourceBins(4096,48000,440,a,{...a,tau},'natural').every(Number.isFinite));
assert.equal(M.sourceFrequency(0,440,a,{...a,tau:1},'natural'),0);
assert.equal(M.sourceFrequency(880,440,a,{...a,tau:.5},'natural'),880*2**(-.5));
console.log('PASS natural transposition: octave crossings, signed values, general inverse, DC, extreme finite bins');
require('../dsp.js');const sr=16384,n=4096,input=Float32Array.from({length:sr},(_,i)=>.2*Math.sin(2*Math.PI*640*i/sr));
for(const tau of [-1,1]){const out=NHDSP.convertChannel(input,sr,{n,hop:n/4,iterations:24,f0:256,c:0,method:'agla',sourceBins:M.sourceBins(n,sr,256,a,{...a,tau},'natural')});const re=Float64Array.from(out),im=new Float64Array(sr);new NHDSP.FFT(sr).run(re,im);let peak=1;for(let k=2;k<sr/2;k++)if(Math.hypot(re[k],im[k])>Math.hypot(re[peak],im[peak]))peak=k;assert.ok(Math.abs(peak-640*2**tau)<=3);console.log('PASS natural audio peak:',peak,'Hz; expected',640*2**tau);}

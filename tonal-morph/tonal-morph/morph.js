/* Four-variable Tonal Morph. Independent of phase reconstruction and color analysis. */
(function(root){
'use strict';
const frac=x=>x-Math.floor(x);
function validate(p){if(!p||!['v','iota','tau'].every(k=>Number.isFinite(p[k]))||Math.abs(p.v)>16||![-1,1].includes(p.sigma))throw Error('Invalid Tonal Morph parameters');return p;}
function X(v,x){return v===0?x:Math.expm1(v*Math.LN2*x)/Math.expm1(v*Math.LN2);}
function inverseX(v,y){return v===0?y:Math.log1p(Math.expm1(v*Math.LN2)*y)/(v*Math.LN2);}
function L(u,p){const a=u-p.iota,n=Math.floor(a);return n+X(p.v,a-n);}
function Q(y,p){const n=Math.floor(y);return p.iota+n+inverseX(p.v,y-n);}
function coordinate(h,p){const u=frac(p.sigma*(h-p.tau));return p.v===0?u:L(u,p)-L(0,p);}
function inverseCoordinate(z,p){return frac(p.tau+p.sigma*(p.v===0?z:Q(L(0,p)+z,p)));}
function forward(h,a,b){return inverseCoordinate(coordinate(h,a),b);}
function pull(h,a,b){return inverseCoordinate(coordinate(h,b),a);}
function sourceFrequency(f,f0,a,b,mode='cyclic'){
 if(f===0)return 0;
 if(!(f>0&&f0>0&&Number.isFinite(f)&&Number.isFinite(f0)))throw Error('Invalid frequency');
 if(['v','iota','tau','sigma'].every(k=>a[k]===b[k]))return f;
 if(mode==='natural'){
  if(['v','iota','sigma'].every(k=>a[k]===b[k]))return f*2**(a.tau-b.tau);
  const u=Math.log2(f/f0)-b.tau,n=Math.floor(u);
  return f0*2**(a.tau+n+pull(u-n,{...a,tau:0},{...b,tau:0}));
 }
 const x=Math.log2(f/f0),n=Math.floor(x),h=x-n;
 // Match the original Negallel arithmetic exactly for its special case.
 if(a.v===0&&b.v===0&&a.tau===0&&a.sigma===1&&b.sigma===-1)return f0*2**(n+((b.tau-h)%1+1)%1);
 return f0*2**(n+pull(h,a,b));
}
function sourceBins(n,sr,f0,a,b,mode='cyclic'){validate(a);validate(b);if(!['cyclic','natural'].includes(mode))throw Error('Invalid translation mode');return Float64Array.from({length:n/2+1},(_,k)=>{const bin=sourceFrequency(k*sr/n,f0,a,b,mode)*n/sr;return Number.isFinite(bin)?bin:n/2+1;});}
root.TonalMorph={frac,X,inverseX,L,Q,coordinate,inverseCoordinate,forward,pull,sourceFrequency,sourceBins,validate};
})(typeof self!=='undefined'?self:globalThis);

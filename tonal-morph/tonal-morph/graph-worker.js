importScripts('./morph.js','./graph-math.js','./simple-morph.js','./boundary-search.js');
let magnitude=null,sampleRate=0,fftLength=0;
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){const a=re[i];re[i]=re[j];re[j]=a;}}
 for(let len=2;len<=n;len*=2){const half=len/2;for(let j=0;j<half;j++){const angle=-2*Math.PI*j/len,c=Math.cos(angle),s=Math.sin(angle);for(let base=0;base<n;base+=len){const a=base+j,b=a+half,tr=re[b]*c-im[b]*s,ti=re[b]*s+im[b]*c;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;}}}}
onmessage=e=>{const {type,id}=e.data;try{
 if(type==='load'){magnitude=null;const {channels,sr}=e.data,count=channels[0].length,n=2**Math.ceil(Math.log2(Math.max(2,count)));if(n>16777216)throw Error('この音声はグラフ解析の上限（FFT 2^24点）を超えます。短い音声でお試しください。');const re=new Float32Array(n),im=new Float32Array(n),mag=new Float64Array(n/2+1);for(let ch=0;ch<channels.length;ch++){re.fill(0);im.fill(0);re.set(channels[ch]);fft(re,im);for(let k=1;k<mag.length;k++)mag[k]+=Math.hypot(re[k],im[k])/channels.length;postMessage({type:'progress',id,text:`音声全体を解析中… ${ch+1}/${channels.length} ch`});}magnitude=mag;sampleRate=sr;fftLength=n;postMessage({type:'ready',id});
 }else if(type==='boundary'){if(!magnitude)throw Error('Audio analysis is not complete');postMessage({type:'boundary',id,...BoundarySearch.search(magnitude,sampleRate,fftLength,e.data.settings,e.data.mode)});
 }else if(type==='plot'){if(!magnitude)throw Error('音声解析が完了していません。');const result=GraphMath.distribution(magnitude,sampleRate,fftLength,e.data.settings,e.data.options);postMessage({type:'plot',id,...result},[result.before.buffer,result.after.buffer]);}
 }catch(error){postMessage({type:'error',id,message:error.message});}};

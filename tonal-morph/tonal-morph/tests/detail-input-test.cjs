const assert=require('node:assert/strict');require('../detail-input.js');const parse=DetailInput.parse;
for(const [text,note] of [['C',0],['c#',1],['D♭',1],['F#',6],['B♭',10],['C♯ / D♭',1],['Ｃ＃',1],['B#',0],['Cb',11]])for(let ref=0;ref<12;ref++){const value=((note-ref+12)%12)/12;assert.equal(parse('tau',text,ref,false).value,value);assert.equal(parse('tau',text,ref,true).value,value>.5?value-1:value);}
for(const s of ['', 'C4','H','C/D','Infinity','0x10','0.3junk'])assert.ok(parse('tau',s).error);
for(const s of ['0','2','-2','no'])assert.ok(parse('sigma',s).error);
assert.equal(parse('sigma','−1').value,-1);assert.equal(parse('sigma','＋１').value,1);
assert.equal(parse('tau','1').value,0);assert.equal(parse('tau','1.25',0,true).value,1.25);assert.ok(parse('tau','1.25').error);
assert.ok(parse('iota','Ⅰ').error);assert.ok(parse('iota','-0.1').error);assert.ok(parse('v','16.1').error);assert.equal(parse('v','-4.093270').value,-4.093270);
console.log('PASS detail numeric limits, strict parsing, note spellings, reference offsets, natural mode');

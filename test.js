const assert=require('node:assert/strict');
const fs=require('node:fs');
const {prepare,search}=require('./search');
const rows=JSON.parse(fs.readFileSync('data.js','utf8').split(' = ')[1].trim().slice(0,-1));
const index=prepare(rows);
const find=(...args)=>search(index,...args);
assert.equal(find('').length,600);
assert.equal(find('  ').length,600);
assert.equal(find('Aarohan Aarohan').length,0);
assert.equal(find('Aarohn Agro').length,3);
assert.equal(find('aarohan agro','Telangana','Amalgamated').length,1);
assert.equal(find('aarohan agro','Telangana','Active').length,0);
assert.equal(find('Aarohan Agro Pvt. Ltd.').filter(m=>m.score===0).length,2);
assert.equal(find('Everlien Foods')[0].row.name,'Quillon Agro India Private Limited');
assert.equal(find('Everline Foods')[0].source,'former');
assert.equal(find('U63241UP2023PTC100001')[0].source,'number');
assert.equal(find('x'.repeat(121)).length,0);
assert.equal(find('???').length,0);
assert.equal(find('zzzzxyz').length,0);
for(const row of rows) {
  assert.equal(find(row.company_number)[0].row,row);
  assert.ok(find(row.name).some(m=>m.row===row && m.score===0));
  if(row.old_name) assert.ok(find(row.old_name).some(m=>m.row===row && m.score<=1));
}
for(const s of new Set(rows.map(r=>r.state))) {
  for(const t of new Set(rows.map(r=>r.status))) {
    assert.equal(find('',s,t).length,rows.filter(r=>r.state===s&&r.status===t).length);
  }
}
console.log('Passed all CIN, current name, former name, filter and edge-case checks.');

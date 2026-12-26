'use strict';
const g=require('./model.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path');
const solve=v=>g.solve({...g.defaults,...v});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
const fields=['mean','coverage','worst'];
const r=solve({});
assert.equal(g.ids(r.base.p),'BEFI');
assert.equal(g.ids(r.best.p),'BFHI');
near(r.best.mean,5.938401863477656);
near(r.base.mean,7.273606686801676);
const csv=rows=>rows.map(row=>row.join(',')).join('\n')+'\n';
const files={
  'zones.csv':csv([['x','y','district','weight'],...g.zones.map(z=>[z.x,z.y,g.names[z.area],z.weight])]),
  'placements.csv':csv([['sites','mean_min','coverage','worst_min'],...r.ranked.map(p=>[g.ids(p.p),...fields.map(f=>p[f])])])
};
for(const [name,content] of Object.entries(files)){
  const file=path.join(__dirname,name);
  if(process.argv.includes('--write'))fs.writeFileSync(file,content);
  else assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),content);
}
for(const k of [2,3,4,5,6]){
  for(const busy of [0,.15,.5]){
    const c={fleet:k,busy}, x=solve(c), y=solve({...c,goal:'balance'}), z=solve({...c,goal:'worst'});
    assert.equal(new Set(x.ranked.map(p=>g.ids(p.p))).size,[66,220,495,792,924][k-2]);
    assert.ok(x.best.mean<=x.base.mean+1e-9);
    assert.ok(y.best.mean<=x.best.mean*1.01+1e-9);
    assert.ok(y.best.worst<=x.best.worst+1e-9 && y.best.worst>=z.best.worst-1e-9);
    near(x.w.reduce((a,b)=>a+b),1);
    for(const p of x.ranked){
      assert.ok(p.coverage>=0 && p.coverage<=1-busy**k+1e-9);
      assert.ok(p.mean<=p.worst+1e-9);
      assert.ok(p.mean>=1+59*busy**k-1e-9);
    }
    if(!busy)x.best.local.forEach((d,i)=>near(d.v,Math.min(...x.best.p.map(j=>x.time[i][j]))));
    const ranges=g.intervals({...g.defaults,...c});
    near(ranges[0].lo,.5);near(ranges.at(-1).up,2);
    ranges.forEach(({lo,up,id},i)=>{
      if(i)near(ranges[i-1].up,lo);
      assert.equal(id,g.ids(solve({...c,east:(lo+up)/2}).best.p));
    });
  }
}
const allBusy=solve({busy:1});
near(allBusy.best.mean,60);near(allBusy.best.coverage,0);
const ranges=g.intervals(g.defaults);
near(ranges[0].up,1.08188940673);near(ranges[1].up,1.97543721196);
for(const goal of ['mean','worst','balance']){
  const c={...g.defaults,goal},a=solve(c),mc=g.simulate(c,a);
  assert.deepEqual(mc,g.simulate(c,a));
  assert.ok(Math.abs(mc.diff-(a.base.mean-a.best.mean))<=mc.half);
  console.log(goal,g.ids(a.best.p),mc);
}
console.log('PASS: checks on fleet sizes, availability, probabilities, thresholds, goals and paired simulations.');

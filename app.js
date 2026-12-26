'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const paths={
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3Z M9 2v17M15 5v17',
 chart:'M4 20V10m8 10V4m8 16v-7',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 sliders:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 target:'M22 12a10 10 0 1 1-10-10M18 12a6 6 0 1 1-6-6M12 12l9-9m-1 5h-4V4',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 shield:'M12 2l8 3v7q0 6-8 10-8-4-8-10V5ZM8 12l3 3 5-6'
};
const icon=n=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';
all('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const {sites,zones,names,solve,simulate,ids}=Grid;
let c={...Grid.defaults},r,view='best',page='planner',selected=-1;
const fmt=(v,n=2)=>v.toFixed(n), pct=v=>fmt(100*v,1)+'%', letters=p=>ids(p.p).split('').join(', ');
function city(){
  // Blocks are illustrative. The thick avenues follow the actual grid links.
  let state=89;
  const rnd=()=>((state=48271*state%2147483647)/2147483647);
  let land='<rect width="1200" height="900" fill="#fbfbf7"/>',roads='';
  for(let i=0;i<12;i++)for(let j=0;j<9;j++){
    const x=100*i,y=100*j,n=rnd()<.52?3:4,m=rnd()<.55?3:5;
    for(let a=0;a<n;a++)for(let b=0;b<m;b++){
      const fill=rnd()<.048?'#c8dfc1':['#e2e5e3','#e7e9e6','#e9eae6','#dedfdf','#ecece8'][Math.floor(rnd()*5)];
      land+='<rect x="'+(x+a*100/n+2)+'" y="'+(y+b*100/m+2)+'" width="'+(100/n-4)+'" height="'+(100/m-4)+'" fill="'+fill+'" rx="2"/>';
    }
  }
  for(const d of ['M0 0H237L176 100 76 122 0 210Z','M1060 0H1200V215L1130 164Z','M698 620l73-36 41 91-86 65Z','M277 827l73-134 100 35-41 172H260Z','M334 59h97v112h-97Z','M821 361l78-7 17 89-65 7Z','M0 510l118 87-50 93H0Z','M1037 865l163-135v170h-155Z']){
    land+='<path d="'+d+'" fill="#bedbb7" stroke="#aaceaa" stroke-width="3"/>';
  }
  land+='<path fill="#9ecfe8" d="M337 900Q303 831 355 810T385 747Q459 768 430 846L419 900Z"/>';
  for(let x=50;x<1200;x+=100)roads+='M'+x+' 0v900';
  for(let y=50;y<900;y+=100)roads+='M0 '+y+'h1200';
  function line(d,stroke,width){return '<path fill="none" d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'}
  const ring='M-20 80C110 310 190 228 295 390S470 522 440 940M64 920L164 643 466 260 518 -20M670 -10Q710 243 881 370T1155 940M650 921L757 551Q817 447 975 408T1210 225';
  const river='M580 -20C548 120 655 169 601 298S628 458 610 566 553 733 619 930';
  roads=line(roads,'#ffffff',6)+line(ring,'#d0cec2',14)+line(ring,'#fff8d9',10)+line(river,'#f9faf3',54)+line(river,'#92c9e5',43)+line(river,'#addaf0',36);
  for(const b of Grid.bridges){
    const path='M550 '+b*100+'h100';
    roads+=line(path,'#7a94a3',16)+line(path,'#fff9e5',10);
  }
  $('#land').innerHTML=land;
  $('#roads').innerHTML=roads;
}
function drawHeat(){
  const demand=$('#layer').value==='demand',ctx=$('#heat').getContext('2d');
  const max=Math.max(...r.w);
  const vals=demand?r.w.map(w=>w/max):r[view].local.map(z=>Math.min(1,z.v/20));
  const colors=demand?[[255,225,127,0],[255,202,95,68],[255,157,50,130],[255,92,45,165],[222,26,68,208]]:[[34,174,158,166],[120,203,140,147],[255,197,68,163],[251,119,56,177],[204,21,76,199]];
  // Interpolate the 12 x 9 cell-center samples for visualization only.
  const im=ctx.createImageData(300,225);
  for(let j=0;j<225;j++)for(let i=0;i<300;i++){
    const x=Math.min(10.99999,Math.max(0,(i+.5)/25-.5)),y=Math.min(7.99999,Math.max(0,(j+.5)/25-.5));
    const k=Math.floor(x)+12*Math.floor(y),a=x%1,b=y%1;
    const v=((vals[k]*(1-a)+vals[k+1]*a)*(1-b)+(vals[k+12]*(1-a)+vals[k+13]*a)*b)*3.99999;
    const l=Math.floor(v);
    for(let h=0;h<4;h++)im.data[(j*300+i)*4+h]=colors[l][h]*(1-v%1)+colors[l+1][h]*(v%1);
  }
  ctx.canvas.width=300;ctx.canvas.height=225;ctx.putImageData(im,0,0);
  $('#low').textContent=demand?'Low':'0 min';$('#high').textContent=demand?'High':'20+ min';
  $('#scale').style.background=demand?'':'linear-gradient(90deg,#22ae9e,#ffca44,#cc154c)';
}
function district(plan,a){
  return plan.local.reduce((s,z,i)=>s+(zones[i].area===a?r.w[i]*z.v:0),0)/r.shares[a];
}
function inspect(){
  const box=$('#inspect');
  box.hidden=selected<0;
  all('.pin').forEach((el,i)=>{el.classList.toggle('selected',i===selected);el.setAttribute('aria-pressed',i===selected)});
  if(selected<0)return;
  const i=selected;
  box.innerHTML='<div><b>'+sites[i].id+' · '+names[i]+'</b> &nbsp; '+pct(r.shares[i])+' of calls · District mean '+fmt(district(r[view],i))+' min · '+(r[view].p.includes(i)?'Deployed':'Unoccupied')+'</div><button aria-label="Close district details">✕</button>';
  box.querySelector('button').onclick=()=>{selected=-1;inspect()};
}
function paintMap(){
  const p=r[view];
  drawHeat();
  $('#pins').innerHTML=sites.map(({x,y,id},i)=>{
    const pos='left:'+x/12*100+'%;top:'+y/9*100+'%',on=p.p.includes(i);
    return '<div class="place" style="left:'+x/12*100+'%;top:'+(y+.84)/9*100+'%">'+names[i]+'</div><button class="pin '+(on?'on':'')+'" style="'+pos+'" aria-label="'+id+' '+names[i]+(on?' deployed':' unoccupied')+'"><span>'+id+'</span></button>';
  }).join('');
  all('.pin').forEach((el,i)=>el.onclick=()=>{selected=i===selected?-1:i;inspect()});
  inspect();
}
function metrics(){
  const p=r[view],q=r[view==='best'?'base':'best'];
  $('#metrics').innerHTML=[['clock','Average response','mean'],['shield','Within 8 minutes','coverage'],['pin','Worst-zone mean','worst']].map(([symbol,label,key])=>{
    const cov=key==='coverage',v=p[key],d=v-q[key],better=cov?d>=0:d<=0;
    return '<div class="card metric"><div class="metricLabel">'+icon(symbol)+label+'</div><div class="value">'+(cov?fmt(100*v,1):fmt(v))+'<span>'+(cov?'%':' min')+'</span></div><div class="delta"><b class="'+(better?'':'bad')+'">'+(Math.abs(d)<1e-9?'No change':(d>0?'↑ ':'↓ ')+(cov?fmt(Math.abs(d)*100,1)+' pp':pct(Math.abs(d)/q[key])))+'</b> vs '+(view==='best'?'baseline':'optimized')+'</div></div>';
  }).join('');
}
function showPlan(){
  all('[data-plan]').forEach(el=>active(el,el.dataset.plan===view));
  metrics();paintMap();
  const {best:p,base:b}=r,metric=c.goal==='mean'?'mean':'worst';
  const diff=b[metric]-p[metric],avg=metric==='mean';
  const desc=c.goal==='balance'?'Lowest worst-zone mean among plans averaging at most '+fmt(1.01*r.minMean,3)+' min (1% above the minimum).':diff<1e-8?'Both plans tie on the selected goal.':'The optimized plan reduces '+(avg?'average response':'the worst-zone mean')+' by <b>'+fmt(diff)+' min</b> compared with '+letters(b)+'.';
  $('#rec').innerHTML='<h2>Recommended sites · '+letters(p)+'</h2><p>'+desc+' Evaluated all '+r.ranked.length+' placements.</p>';
}
function active(el,on){el.classList.toggle('active',on);el.setAttribute('aria-pressed',on)}
function update(){
  r=solve(c);
  $('#less').disabled=c.fleet===2;$('#more').disabled=c.fleet===6;$('#fleet').textContent=c.fleet;
  for(const el of all('input[type=range]')){
    el.value=c[el.id];
    el.style.setProperty('--pct',100*(el.value-el.min)/(el.max-el.min)+'%');
    $('output[for='+el.id+']').textContent=el.id==='busy'?Math.round(el.value*100)+'%':fmt(+el.value)+'×';
  }
  all('[name=goal]').forEach(el=>el.checked=el.value===c.goal);
  $('#hint').textContent=c.goal==='mean'?'Weights each zone by its share of calls.':c.goal==='balance'?'Minimizes the worst zone within 1% of the fastest mean.':'Protects the slowest zone, even if it has few calls.';
  showPlan();
  if(page==='analysis')analysis();
}
const table=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function analysis(){
  const {best:p,base:b}=r,mc=simulate(c,r),ranges=Grid.intervals(c);
  const panel=(title,s)=>'<article class="card panel"><h2>'+title+'</h2>'+s+'</article>';
  const stats=u=>[ids(u.p),fmt(u.mean),pct(u.coverage),fmt(u.worst)];
  const cols=['Sites','Mean (min)','≤ 8 min','Worst zone (min)'];
  const options=[['mean','Lowest average'],['balance','Balance · 1% limit'],['worst','Lowest worst zone']].map(([goal,label])=>[label+(goal===c.goal?' (selected)':''),...stats(solve({...c,goal}).best)]);
  const colors=['#213f66','#da4953','#138478','#8d638e','#be7135','#486e99'];
  let s=panel('Deployment comparison','<p>'+c.fleet+' ambulances · '+fmt(c.traffic)+'× travel time · '+pct(c.busy)+' busy · '+fmt(c.east)+'× east demand · '+r.ranked.length+' possible placements</p>'+table(['Strategy',...cols],[['Baseline · busiest districts',...stats(b)],...options])+'<p>The selected goal is optimized exactly over these sites. Eight-minute coverage is reported separately. Differences in coverage use percentage points (pp). The all-busy probability is '+fmt(100*r.fallback,4)+'% for every placement.</p>');
  s+=panel('When does the fastest plan change?', '<p>For this fleet and busy probability, the following placements minimize average time as east-bank demand varies. Each segment spans the multipliers where that plan wins. Neighboring plans tie at a switch. Boundaries are rounded.</p><div class="strip">'+ranges.map((a,i)=>'<span style="background:'+colors[i%6]+';width:'+((a.up-a.lo)/1.5*100)+'%"></span>').join('')+'</div>'+table(['Fastest sites','East demand from','To'],ranges.map((a,i)=>['<b style="color:'+colors[i%6]+'">●</b> '+a.id,fmt(a.lo,4)+'×',fmt(a.up,4)+'×']))+'<p>For each placement, unnormalized expected cost is W + xE, where W and E sum the original demand weights times expected minutes on each bank. The normalizing denominator is shared. Intersecting all pairwise linear inequalities gives these intervals without a slider sweep.</p>');
  const data=names.map((name,i)=>({name,a:district(b,i),v:district(p,i),i}));
  const lost=data.filter(d=>d.v>d.a+1e-8).sort((x,y)=>(y.v-y.a)-(x.v-x.a));
  const max=Math.max(...data.flatMap(d=>[d.a,d.v]));
  const bar=(x,k)=>'<div class="bar '+k+'"><i style="width:'+x/max*100+'%"></i><b>'+fmt(x)+'</b></div>';
  s+=panel('Who waits longer?','<p>'+(lost.length?lost.length+' of 12 districts have a higher mean under the selected plan. The largest increase is in <b>'+lost[0].name+' (+'+fmt(lost[0].v-lost[0].a)+' min)</b>.':'No district has a higher mean under the selected plan.')+' Each district combines nine zones, weighted by local demand.</p><div class="chart"><b>District</b><b>Baseline (min)</b><b>Optimized (min)</b></div>'+data.map(d=>'<div class="chart"><span>'+sites[d.i].id+' · '+d.name+'</span>'+bar(d.a,'')+bar(d.v,'best')+'</div>').join(''));
  const changes=[['Current',{}],['Traffic 1.80×',{traffic:1.8}],['Busy 35%',{busy:.35}],['East demand 0.50×',{east:.5}],['East demand 1.50×',{east:1.5}],['East demand 2.00×',{east:2}],['One fewer',{fleet:c.fleet-1}],['One more',{fleet:c.fleet+1}]].filter(([,v])=>!v.fleet||v.fleet>=2&&v.fleet<=6);
  s+=panel('Sensitivity analysis','<p>Change one input at a time and solve again. The last two columns show mean and worst-zone minutes under the changed conditions if you keep the current sites. A fleet change makes that comparison infeasible.</p>'+table(['Scenario',...cols,'Kept mean','Kept worst'],changes.map(([title,change])=>{
    const a=solve({...c,...change});
    const same=a.ranked.find(d=>ids(d.p)===ids(p.p));
    return [title,...stats(a.best),same?fmt(same.mean):'—',same?fmt(same.worst):'—'];
  }))+'<p>Uniform traffic scales all travel times equally, preserving the average and worst-zone rankings. The relative 1% budget can change which plans qualify. Coverage can still change sharply when travel crosses the threshold.</p>');
  s+=panel('Monte Carlo check','<p>50,000 paired synthetic calls · Seed '+mc.seed+' · Positive differences favor the selected plan. This simulation checks the average even when minimizing the worst zone.</p>'+table(['Mean response','Optimized','Baseline','Saved per call'],[['Exact',fmt(p.mean,3),fmt(b.mean,3),fmt(b.mean-p.mean,3)],['Simulated',fmt(mc.best,3),fmt(mc.base,3),fmt(mc.diff,3)]])+'<p>Approximate 95% interval for the simulated mean saving is <b>'+fmt(mc.diff-mc.half,3)+' to '+fmt(mc.diff+mc.half,3)+' minutes</b>. This quantifies sampling error conditional on the assumed model. It does not measure uncertainty about an actual city.</p>');
  s+=panel('Top five placements',table(['Rank',...cols],r.ranked.slice(0,5).map((a,i)=>[i+1,...stats(a)]))+'<p>Export CSV includes every placement. Balance ranks eligible placements first, then lists excluded plans by mean. Download the zone inputs from Method.</p>');
  $('#analysis').innerHTML=s;
}
function go(v){
  page=v;
  all('[data-page]').forEach(el=>active(el,el.dataset.page===v));
  for(const id of ['planner','analysis','method'])$('#'+id).hidden=id!==v;
  $('h1').textContent={planner:'Deployment planner',analysis:'Scenario analysis',method:'Model & assumptions'}[v];
  $('#subtitle').innerHTML=icon('pin')+'Port Alder · Synthetic city · 108 zones · 12 sites';
  if(v==='analysis')analysis();
  window.scrollTo(0,0);
}
function download(name,rows){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([rows.map(a=>a.join(',')).join('\r\n')],{type:'text/csv'}));
  link.download=name+'.csv';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}
$('#export').onclick=()=>download('RescueGrid-placements',[['rank','sites','mean_min','coverage_fraction','worst_zone_min','baseline','within_1pct','fleet','traffic','east','busy','goal'],...r.ranked.map((p,i)=>[i+1,ids(p.p),p.mean,p.coverage,p.worst,ids(p.p)===ids(r.base.p),p.mean<=1.01*r.minMean+1e-10,c.fleet,c.traffic,c.east,c.busy,c.goal])]);
$('#zones').onclick=()=>download('RescueGrid-zones',[['x','y','district','site','raw_weight','call_share','optimized_min','baseline_min','optimized_coverage','baseline_coverage'],...zones.map((z,i)=>[z.x,z.y,names[z.area],sites[z.area].id,z.weight,r.w[i],r.best.local[i].v,r.base.local[i].v,r.best.local[i].h,r.base.local[i].h])]);
$('#less').onclick=()=>{c.fleet--;update()};
$('#more').onclick=()=>{c.fleet++;update()};
$('#reset').onclick=()=>{c={...Grid.defaults};view='best';selected=-1;$('#layer').value='demand';update()};
$('#layer').onchange=drawHeat;
all('[data-page]').forEach(el=>el.onclick=()=>go(el.dataset.page));
$('#details').onclick=()=>go('analysis');
all('[data-plan]').forEach(el=>el.onclick=()=>{view=el.dataset.plan;showPlan()});
all('input[type=range]').forEach(el=>el.oninput=()=>{c[el.id]=+el.value;update()});
all('[name=goal]').forEach(el=>el.onchange=()=>{c.goal=el.value;update()});
city();update();go('planner');

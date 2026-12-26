// RescueGrid | dimensionless grid coordinates, minutes, km. No dependencies.
const Grid = (() => {
  const bridges=[1.5,4.5,7.5], km=.85, seed=20261226, trials=50000;
  const defaults={fleet:4,traffic:1.2,east:1,busy:.15,goal:'mean'};
  const sites=Array.from('ABCDEFGHIJKL',(id,i)=>({id,x:1.5+3*(i%4),y:1.5+3*Math.floor(i/4)}));
  const names=['Westhaven','North Park','Eastwood','Hillcrest','Oakfield','Midtown','Riverside','Belmont','Southgate','Lakeside','Brookside','Fairview'];
  const zones=Array.from({length:108},(_,i)=>{
    const x=i%12+.5,y=Math.floor(i/12)+.5;
    const bump=(a,b,s)=>Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s));
    const weight=Math.round(4+40*bump(4,3.5,1.55)+35*bump(1,7,1.2)+27*bump(9,3,1.6)+20*bump(10,8,1));
    return {x,y,weight,area:Math.floor(x/3)+4*Math.floor(y/3)};
  });
  function distance(a,b){
    const dy=(a.x<6)===(b.x<6)?Math.abs(a.y-b.y):Math.min(...bridges.map(y=>Math.abs(y-a.y)+Math.abs(y-b.y)));
    return Math.abs(a.x-b.x)+dy;
  }
  const lengths=zones.map(z=>sites.map(s=>distance(z,s)));
  const ids=p=>p.map(i=>sites[i].id).join('');
  function combinations(k,start=0){
    if(!k)return [[]];
    const out=[];
    for(let i=start;i<=12-k;i++)for(const tail of combinations(k-1,i+1))out.push([i,...tail]);
    return out;
  }
  const cache=new Map();
  function plans(k){
    if(!cache.has(k))cache.set(k,combinations(k).map(p=>({p,order:lengths.map(row=>p.slice().sort((a,b)=>row[a]-row[b]))})));
    return cache.get(k);
  }
  function solve(c=defaults){
    const {fleet:k,busy:q,traffic,east,goal}=c;
    const weights=zones.map(z=>z.weight*(z.x>6?east:1));
    const total=weights.reduce((a,b)=>a+b);
    const w=weights.map(a=>a/total);
    const shares=names.map((_,a)=>w.reduce((s,v,i)=>s+(zones[i].area===a?v:0),0));
    const baseline=shares.map((_,i)=>i).sort((a,b)=>Math.round((shares[b]-shares[a])*1e12)||a-b).slice(0,k).sort((a,b)=>a-b);
    const time=lengths.map(row=>row.map(d=>1+d*km*60/36*traffic));
    const probs=Array.from({length:k},(_,j)=>(1-q)*q**j);
    const fallback=q**k;
    function score(plan,details=false){
      let mean=0,worst=0,coverage=0;
      const local=[];
      for(let i=0;i<w.length;i++){
        let v=60*fallback,h=0;
        for(let j=0;j<k;j++){
          const t=time[i][plan.order[i][j]];
          v+=probs[j]*t;
          if(t<=8+1e-10)h+=probs[j];
        }
        mean+=w[i]*v;
        worst=Math.max(v,worst);
        coverage+=w[i]*h;
        if(details)local.push({v,h});
      }
      return {mean,worst,coverage,p:plan.p,order:plan.order,local};
    }
    const main=goal==='worst'?'worst':'mean',alt=main==='mean'?'worst':'mean';
    const ranked=plans(k).map(p=>score(p)).sort((a,b)=>Math.round((a[main]-b[main])*1e9)||Math.round((a[alt]-b[alt])*1e9)||ids(a.p).localeCompare(ids(b.p)));
    const minMean=Math.min(...ranked.map(a=>a.mean));
    if(goal==='balance'){
      const limit=1.01*minMean+1e-10;
      // Eligible plans first, ordered by their worst zone. Others retain mean order.
      const eligible=ranked.filter(p=>p.mean<=limit).sort((a,b)=>Math.round((a.worst-b.worst)*1e9));
      ranked.splice(0,eligible.length,...eligible);
    }
    const best=score(ranked[0],true),base=score(ranked.find(s=>ids(s.p)===ids(baseline)),true);
    return {best,base,w,time,shares,fallback,ranked,minMean};
  }
  // Intersect all pairwise cost inequalities for average-optimal placements.
  function intervals(c){
    const left=solve({...c,east:.5,goal:'mean'}),right=solve({...c,east:2,goal:'mean'});
    const mass=t=>zones.reduce((v,z)=>v+z.weight*(z.x>6?t:1),0);
    const hi=new Map(right.ranked.map(p=>[ids(p.p),p.mean*mass(2)]));
    const lines=left.ranked.map(p=>{
      const id=ids(p.p),v=p.mean*mass(.5),s=(hi.get(id)-v)/1.5;
      return {id,v,s};
    });
    const ranges=[];
    for(const a of lines){
      let lo=.5,up=2;
      for(const b of lines){
        const ds=a.s-b.s,dv=b.v-a.v;
        if(Math.abs(ds)<1e-8){
          if(dv < -1e-8 || (Math.abs(dv)<1e-8 && b.id<a.id)){up=0;break}
        } else if(ds>0)up=Math.min(up,.5+dv/ds);
        else lo=Math.max(lo,.5+dv/ds);
        if(lo>=up)break;
      }
      if(up-lo>1e-9)ranges.push({id:a.id,lo,up});
    }
    return ranges.sort((a,b)=>a.lo-b.lo);
  }
  function simulate(c,r,n=trials){
    // Uniform draws per candidate site shared by the two policies.
    let seedState=seed;
    function random(){
      let t=seedState=(seedState+0x6D2B79F5)>>>0;
      t=Math.imul(t^(t>>>15),t|1);
      t^=t+Math.imul(t^(t>>>7),t|61);
      return ((t^(t>>>14))>>>0)/4294967296;
    }
    let sum=0,a=0,b=0,d2=0;
    const cdf=r.w.map(v=>sum+=v),free=Array(12);
    for(let t=0;t<n;t++){
      const u=random();
      let i=0;
      while(i<cdf.length-1&&u>=cdf[i])i++;
      for(let j=0;j<12;j++)free[j]=random()>=c.busy;
      const dispatch=plan=>{
        for(const j of plan.order[i])if(free[j])return r.time[i][j];
        return 60;
      };
      const x=dispatch(r.best),y=dispatch(r.base);
      a+=x;b+=y;d2+=(y-x)**2;
    }
    const diff=(b-a)/n;
    return {best:a/n,base:b/n,diff,half:1.96*Math.sqrt(Math.max(0,d2/n-diff**2)/(n-1)),n,seed};
  }
  return {defaults,sites,zones,names,km,bridges,distance,ids,solve,intervals,simulate,seed,trials};
})();
if(typeof module!=='undefined')module.exports=Grid;

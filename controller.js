// Orbit Relay: each objective broadcasts a walkable distance field.
// Vehicles choose between capturing, defending, and reinforcing from those distances.
const TILE = 65536;
const heading = (dx, dy) => Math.round(Math.atan2(dy, dx) * 2048 / Math.PI) & 4095;
const delta = (a, b) => ((b - a + 6144) & 4095) - 2048;
let map, rules, side, fields;
function tile(x,y) { return Math.floor(y / TILE) * map.width + Math.floor(x / TILE); }
function flood(goal) {
  const size = map.width * map.height;
  const distance = new Int32Array(size).fill(100000);
  const next = new Int32Array(size).fill(-1);
  const queue = new Int32Array(size);
  const root = tile(goal.x,goal.y);
  queue[0] = root;
  distance[root] = 0;
  let end = 1;
  for (let head = 0; head < end; head++) {
    const cell = queue[head];
    for (const step of [-map.width,map.width,-1,1]) {
      const n = cell + step;
      if (n < 0 || n >= size || Math.abs(n % map.width - cell % map.width) > 1) continue;
      if (distance[n] !== 100000 || !rules.terrainSpeed[map.terrain[n]]) continue;
      next[n] = cell;
      distance[n] = distance[cell] + 1;
      queue[end++] = n;
    }
  }
  return {distance,next};
}
globalThis.controller = {
  draft() { return ['mbt','mbt','mbt']; },
  hello(h) { map=h.map; rules=h.rules; side=h.side; fields=h.objectives.map(flood); },
  tick(o) {
    const units=[], assigned=fields.map(()=>0);
    for(const u of o.units) {
      if(!u.alive) continue;
      const cell=tile(u.x,u.y);
      let best=-Infinity, index=0;
      for(let j=0;j<fields.length;j++){
        const g=o.objectives[j];
        const value=g.weight*(g.owner===side ? (fields[j].distance[cell]<5 ? 2:0.28):1)/((12+fields[j].distance[cell])*(1+0.65*assigned[j]));
        if(value>best){best=value;index=j;}
      }
      assigned[index]++;
      const goal=o.objectives[index], order={id:u.id};
      if(goal && o.canMove && Math.hypot(u.x-goal.x,u.y-goal.y)>goal.radius*0.55){
        let n=fields[index].next[cell];
        let tx=goal.x, ty=goal.y;
        if(n>=0){
          const step=n-cell;
          for(let k=0;k<4 && fields[index].next[n]===n+step;k++) n+=step;
          tx=(n%map.width+0.5)*TILE; ty=(Math.floor(n/map.width)+0.5)*TILE;
        }
        const turn=delta(u.heading,heading(tx-u.x,ty-u.y));
        order.steer=Math.max(-TILE,Math.min(TILE,Math.round(turn*TILE/rules.units[u.kind].turnRate)));
        order.throttle=Math.abs(turn)<520 ? TILE : 0;
      }
      let nearest=null, range=Infinity;
      for(const c of o.contacts){
        const d=Math.hypot(c.x-u.x,c.y-u.y);
        if(d<range){range=d;nearest=c;}
      }
      if(nearest){
        const gun=rules.units[u.kind].gun;
        order.aimAt=[nearest.x,nearest.y];
        order.fire=u.reload===0 && range<=gun.maxRange && Math.abs(delta(u.turret,heading(nearest.x-u.x,nearest.y-u.y)))<=gun.aimTolerance;
      }
      units.push(order);
    }
    return {units};
  }
};

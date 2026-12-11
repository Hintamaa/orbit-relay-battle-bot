import {readFileSync} from 'node:fs';
import {runMatch, verifyReplay, urbanFamilyFor} from './sdk/arena-sim.mjs';
function load(path) {
  const source=readFileSync(new URL(path,import.meta.url),'utf8');
  return ()=>new Function(source+'\nreturn globalThis.controller;')();
}
const rules=JSON.parse(readFileSync(new URL('evidence/rules.json',import.meta.url))).rules;
const ours=load('controller.js'), starter=load('sdk/controller.js');
let wins=0, draws=0, games=0, verified=0;
for(let i=Number(process.argv[2]||501);i<=Number(process.argv[3]||550);i++){
  const seed=Math.imul(i,2654435761)>>>0;
  for(const side of [0,1]){
    const players=side===0?[ours(),starter()]:[starter(),ours()];
    const r=runMatch(seed,...players,{rules});
    if(r.final.winner===side)wins++;
    else if(r.final.winner!==1-side)draws++;
    if(verifyReplay(r.replay,{rules}).ok)verified++;
    games++;
    console.log(JSON.stringify({seed,side,family:urbanFamilyFor(seed,rules.urban.families),winner:r.final.winner}));
  }
}
console.log(JSON.stringify({games,wins,draws,losses:games-wins-draws,verified}));

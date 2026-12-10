import {EVENTS,POP_TYPES,CAMERA} from '../src/config.ts';
const P=EVENTS.filter(e=>POP_TYPES.includes(e.type));
let bad=0;
for(let t=0;t<266;t+=0.05){const a=P.filter(e=>t>=e.t0&&t<e.t0+e.d);if(a.length>2){bad++;if(bad<12)console.log(t.toFixed(2),a.map(e=>e.type+':'+(e.text||e.lines?.[0]||e.day||'')).join(' | '))}}
console.log('events',EVENTS.length,'violations(>2 popup-class)',bad);
for(let i=1;i<CAMERA.length;i++) if(CAMERA[i].t<=CAMERA[i-1].t) console.log('camera order',CAMERA[i].t);

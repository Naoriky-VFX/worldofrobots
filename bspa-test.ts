import {wings,team} from './client/src/world/sim/bspa';
import {renderCharacter,POSE_FRAMES} from './client/src/art/character/render';
import assert from 'node:assert/strict';
const s:any={rooms:[{id:'p',name:'P',slot:0,seed:1}],agents:Array.from({length:15},(_,i)=>({roomId:'p',id:String(i),status:'working'}))};
const result=wings(s,new Set());
assert.deepEqual(result.rooms.map(r=>result.agents.filter(a=>a.roomId===r.id).length),[6,6,3]);
assert.equal(s.rooms.length,1);
let count=0;
for(const [bspa,account] of ['bspa-lider','bspa-t2','bspa-t3','bspa-aux','bspa-t4'].entries()){
assert.equal(team({account} as any),bspa);
const appearance={bspa,eyes:'#60F5FF',top:'#555555',topAccent:'#555555',hair:'#555555',skin:'#555555',bottom:'#555555',shoes:'#555555',accessoryColor:'#555555'};
for(const [pose,n] of Object.entries(POSE_FRAMES))for(let frame=0;frame<n;frame++)for(const dir of ['up','down','left','right']){
const sprite=renderCharacter({appearance,pose,dir,frame} as any);
assert(sprite.buf.data.some(x=>x));count++;
}}
console.log(count,'frames OK');


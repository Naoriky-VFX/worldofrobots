import { describe, expect, it } from 'vitest';
import { FURNITURE, type Dir, type RideKind, type Pose, type FloorKind } from './api';
import { appearanceFromSeed } from './character/appearance';
import { POSE_FRAMES, renderCharacter } from './character/render';
import { rideSeats } from './parque';
import { floorChunk } from './surfaces/floor';
import { renderFurniture } from './furniture/index';
describe('Etapa B · lazer',()=>{
 it('retorna à plataforma e não altera o número de lugares durante a volta',()=>{
   for(const k of ['carousel','ferris_wheel','roller_coaster'] as RideKind[]){
    const first=rideSeats(k,0);
    expect(first.length).toBeGreaterThan(1);
    expect(rideSeats(k,18000)).toEqual(first);
    for(let t=0;t<18000;t+=125){
     const seats=rideSeats(k,t);
     expect(seats.length).toBe(first.length);
     expect(new Set(seats.map(s=>[s.x,s.y].join(','))).size).toBe(first.length);
    }
   }
 });
 it('desenha as duas roupas de praia nas sete poses novas e nas quatro direções',()=>{
   for(const look of ['f','m'] as const)for(const pose of ['swim','float','sunbathe','kick','dance','tennis','ride'] as Pose[]){
    for(const dir of ['up','down','left','right'] as Dir[])for(let frame=0;frame<POSE_FRAMES[pose];frame++){
     const s=renderCharacter({appearance:appearanceFromSeed(15,{look}),dir,frame,pose,costume:'praia'});
     expect([s.buf.w,s.buf.h,s.ax,s.ay]).toEqual([24,34,12,31]);expect(s.buf.countOpaque()).toBeGreaterThan(30)
    }
   }
 });
 it('mantém âncoras, variantes dos fliperamas e regiões dinâmicas de monitor e placar',()=>{
  for(const v of FURNITURE.arcade.variants??[])expect(renderFurniture('arcade',v).base.rects?.screen).toBeDefined();
  expect(renderFurniture('bot_station','#2965be').base.rects?.screen).toBeDefined();
  expect(renderFurniture('scoreboard').base.rects?.board).toBeDefined();
  for(const kind of ['pool_deck','court_tennis','court_futsal','park_path','sand'] as FloorKind[]){
   const b=floorChunk(kind,1,2,{seed:63});expect(b.countOpaque()).toBe(b.w*b.h)
  }
 })
});

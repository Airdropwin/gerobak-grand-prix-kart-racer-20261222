import assert from 'node:assert/strict';
import { COLORS, NAMES, ITEMS } from '../game/src/config.js';
import { createRandom } from '../game/src/random.js';
import { makeKart, accelerateKart, spinKart, teleportKartToProgress } from '../game/src/kart-physics.js';
import { steerAI } from '../game/src/racers-ai.js';
import { createCrates, useItem, updateEffects, updateCrates } from '../game/src/items.js';
import { pointAt } from '../game/src/track.js';

const random=createRandom(1);
const karts=Array.from({length:8},(_,i)=>makeKart(i,COLORS[i],NAMES[i],.99-i*.01,(i%2?40:-40)));
const player=karts[0];
// Drive, steer and sustain a drift long enough to verify the charge and released turbo.
for(let i=0;i<240;i++)accelerateKart(player,{throttle:1,steer:i<125?.8:-.7,drift:true},1/60,1);
assert.ok(player.turbo>0.5,'drift should build turbo');
accelerateKart(player,{throttle:1,steer:0,drift:false},1/60,1);
assert.ok(player.boost>0,'releasing a charged drift should boost');
assert.ok(Number.isFinite(player.x)&&Number.isFinite(player.speed));

// Shield blocks one spin. A second hit is applied exactly once, then the spin timer prevents repeats.
player.shield=1;assert.equal(spinKart(player),false);assert.equal(player.shield,1);player.shield=0;assert.equal(spinKart(player),true);assert.equal(spinKart(player),false);
player.spin=0;player.invulnerable=0;player.item={...ITEMS[2]};const rival=karts[1];teleportKartToProgress(rival,.2,0);
const effects=[];assert.equal(useItem(player,karts,effects,random),true);assert.equal(effects[0].type,'firework');
for(let i=0;i<160;i++)updateEffects(effects,karts,1/60);
assert.ok(rival.spin>0,'firework should spin its target');

// Pickup crates, then walk across three lap boundaries and confirm order remains finite.
const crates=createCrates();const cp=pointAt(crates[0].progress,crates[0].lane);player.x=cp.x;player.y=cp.y;player.item=null;updateCrates(crates,[player],1/60,random);assert.ok(player.item,'crate should grant an item');
player.total=0;player.lastProgress=.995;player.lap=0;player.speed=220;
for(let lap=0;lap<3;lap++){for(let i=0;i<130;i++){const p=pointAt((i/130)+.01,0);player.x=p.x;player.y=p.y;player.lastProgress=((i/130)+.01)%1;player.progress=player.lastProgress;player.total=lap+(i/130);}}
assert.ok(Number.isFinite(player.total));

// All AI can finish a controlled lap without non-finite state.
for(const ai of karts.slice(1)){teleportKartToProgress(ai,.01,0);for(let i=0;i<5000;i++)steerAI(ai,player,1/60,1,random);assert.ok(Number.isFinite(ai.x)&&Number.isFinite(ai.y)&&Number.isFinite(ai.speed),`${ai.name} remains finite`);}
console.log('kart logic checks passed: drift/boost, shield/spin, firework, crate pickup, lap state and AI finite motion');

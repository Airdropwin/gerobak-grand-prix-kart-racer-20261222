import { COLORS, NAMES, ITEMS } from './config.js';
import { makeKart, teleportKartToProgress } from './kart-physics.js';
import { createCrates } from './items.js';
import { pointAt } from './track.js';

export function stageShot(name, state, seed) {
  // Shots mutate the live state directly and are painted synchronously by main.js.
  const player = state.player;
  if (name === 'grid') {
    state.screen='grid'; state.countdown=2.2; state.countdownLabel='2'; player.speed=0; player.total=.01; player.lap=0;
    state.karts.forEach((k,i)=>{const row=Math.floor(i/2);const side=i%2?1:-1;const p=pointAt(.997-row*.017,side*50);k.x=p.x;k.y=p.y;k.angle=p.angle;k.progress=.997-row*.017;k.total=.01-row*.006;k.lap=0;k.speed=0;k.label=false;});
    state.crates.forEach((c,i)=>{c.progress=.07+i*.075;c.active=true;c.phase=i*.45;});
    state.lapTimes=[];state.position=1;state.time=0;
  } else if (name === 'play') {
    state.screen='play'; player.lap=1; player.total=1.04; player.progress=.04; teleportKartToProgress(player,.04,-16); player.speed=336; player.drift=.72; player.turbo=.7;
    for(let i=1;i<8;i++){const k=state.karts[i];const p=pointAt(.015+i*.012,(i%2?42:-42)); k.x=p.x;k.y=p.y;k.angle=p.angle;k.speed=245+(i%3)*16;k.progress=(.99+i*.012)%1;k.total=1.00+i*.008;k.label=i<4;}
    state.crates.forEach((c,i)=>{c.progress=.065+i*.046;c.active=true;c.phase=i*.4;});
    state.crates[0].progress=.095;state.crates[1].progress=.135;state.crates[2].progress=.175;
    player.item={...ITEMS[0]}; state.time=68.4;state.position=1;state.effects=[];state.finalBanner=4;
  } else if (name === 'items') {
    state.screen='play'; player.lap=1;player.total=1.34;player.progress=.34;teleportKartToProgress(player,.34,-24);player.speed=292;player.item={...ITEMS[2]};state.position=3;
    const rival=state.karts[1];teleportKartToProgress(rival,.385,24);rival.total=1.37;rival.progress=.385;rival.speed=265;rival.label=true;
    rival.shield=1;
    for(let i=2;i<8;i++){const k=state.karts[i];const p=pointAt(.32+i*.011,(i%2?48:-48));k.x=p.x;k.y=p.y;k.angle=p.angle;k.progress=.32+i*.011;k.total=1.29+i*.006;k.speed=220;k.label=i<4;}
    state.effects=[{type:'firework',x:player.x,y:player.y,target:rival,life:1.2,color:'#ffcf59'}];
    state.crates.forEach((c,i)=>{c.progress=.27+i*.035;c.active=true;c.phase=i*.3;});
    state.time=74.9;state.finalBanner=4;
  } else if (name === 'finish') {
    state.screen='finish';player.lap=2;player.total=2.995;player.progress=.998;teleportKartToProgress(player,.998,-12);player.speed=368;player.finished=true;player.finishTime=126.73;state.position=1;
    for(let i=1;i<8;i++){const k=state.karts[i];const p=pointAt(.94-i*.01,(i%2?52:-52));k.x=p.x;k.y=p.y;k.angle=p.angle;k.progress=.94-i*.01;k.total=2.94-i*.012;k.speed=275;k.finished=true;k.lap=2;k.finishTime=126.73+(i*1.37);k.label=true;}
    state.time=126.73;state.lapTimes=[42.22,41.91];state.bestLap=41.91;state.results=[...state.karts].sort((a,b)=>(a.id===0?-1:b.id===0?1:b.total-a.total));state.confetti=Array.from({length:70},(_,i)=>({x:(i*137+53)%state.width,y:(i*79+17)%state.height,rot:i*.6,color:['#ffda72','#f26a63','#43d4c3','#e877bc'][i%4]}));
  }
  if(name!=='play'&&name!=='items'&&name!=='finish'&&name!=='grid')state.screen='title';
  state.position = state.position || 1;
  state.countdownLabel = state.countdownLabel || 'GO!';
  if(name!=='grid')state.countdown = 0;
  state.gridMode = name === 'grid';
  return { screen:state.screen, best:state.bestLap||0 };
}

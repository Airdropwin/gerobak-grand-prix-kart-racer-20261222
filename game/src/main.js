// Gerobak Grand Prix — Pasar Malam Kart Cup
import { STEP, WORLD, COLORS, NAMES } from './config.js';
import { createRandom } from './random.js';
import { makeKart, accelerateKart, spinKart, teleportKartToProgress } from './kart-physics.js';
import { steerAI } from './racers-ai.js';
import { createCrates, updateCrates, updateEffects, useItem } from './items.js';
import { projectToTrack, pointAt } from './track.js';
import { drawTrack } from './render-track.js';
import { drawKart, drawEffects } from './render-karts.js';
import { drawHUD } from './hud.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params=new URLSearchParams(location.search);
const seedValue=Number.parseInt(params.get('seed')||'',10);
const seed=Number.isFinite(seedValue)?seedValue:Math.floor(Math.random()*4294967296);
const random=createRandom(seed);
const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
const status=document.getElementById('status');
const state={width:WORLD.width,height:WORLD.height,karts:[],player:null,crates:createCrates(),effects:[],time:0,lapTimes:[],bestLap:0,position:8,countdown:0,countdownLabel:'3',finalBanner:0,screen:'title',results:[],confetti:[],gridMode:false};
for(let i=0;i<8;i++)state.karts.push(makeKart(i,COLORS[i],NAMES[i],.99-i*.012,(i%2?44:-44)));
state.player=state.karts[0];
let camera={x:0,y:0},view={width:1280,height:800,scale:1,dpr:1};
let screen='title',difficulty=1,difficultyName='NORMAL',help=false,muted=false;
const audio=createAudio();
const input=createInput(canvas);
let last=performance.now(),accumulator=0,elapsed=0,lapStart=0,goTimer=0;
const shot=params.get('shot');

function resize(){const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);view={width:canvas.width/dpr,height:canvas.height/dpr,scale:1,dpr};ctx.setTransform(dpr,0,0,dpr,0,0);if(typeof draw==='function'&&shot){draw();window.__shotReady=true;}}
window.addEventListener('resize',resize);resize();

function resetRace(){state.karts.forEach((k,i)=>{const p=pointAt(0.995-i*.012,(i%2?51:-51));teleportKartToProgress(k,0.995-i*.012,(i%2?51:-51));k.speed=0;k.total=0;k.lap=0;k.checkpoint=0;k.drift=0;k.turbo=0;k.boost=0;k.spin=0;k.spinTotal=0;k.shield=0;k.item=null;k.invulnerable=0;k.finished=false;k.finishTime=0;k.wrongWay=0;k.lastProgress=k.progress;k.label=i<4;});state.crates=createCrates();state.effects=[];state.time=0;state.lapTimes=[];state.bestLap=0;state.position=8;state.countdown=3.2;state.countdownLabel='3';state.finalBanner=0;state.results=[];state.confetti=[];state.gridMode=true;screen='play';lapStart=0;goTimer=0;audio.unlock();announce('Starting grid. Three laps to go.');}
function announce(msg){status.textContent=msg;}
function setDifficulty(){const options=[[.84,'SANTAI'],[1,'NORMAL'],[1.17,'NGEBUT']];let i=options.findIndex(x=>x[1]===difficultyName);i=(i+1)%options.length;[difficulty,difficultyName]=options[i];}

function raceStep(dt,keys){
  state.time+=dt;elapsed+=dt;
  if(state.countdown>0){state.countdown-=dt;const next=state.countdown>2.25?'3':state.countdown>1.25?'2':state.countdown>.25?'1':'GO!';if(next!==state.countdownLabel){state.countdownLabel=next;audio.event(next==='GO!'?'go':'count');}if(state.countdown<=0){state.countdown=0;state.gridMode=false;goTimer=.65;}}
  if(state.countdown===0){
    const live=state.player;
    accelerateKart(live,{steer:keys.steer,throttle:keys.throttle?1:0,brake:keys.brake?1:0,drift:keys.drift},dt,difficulty);
    if(keys.item){if(useItem(live,state.karts,state.effects,random))audio.event('boost');}
    for(let i=1;i<state.karts.length;i++)steerAI(state.karts[i],live,dt,difficulty,random);
    // Solid body bumps nudge rivals apart; shield and spin protection prevent repeat hits.
    for(let i=0;i<state.karts.length;i++)for(let j=i+1;j<state.karts.length;j++){const a=state.karts[i],b=state.karts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<37&&d>0){const nx=(a.x-b.x)/d,ny=(a.y-b.y)/d;const push=(37-d)*.32;a.x+=nx*push;a.y+=ny*push;b.x-=nx*push;b.y-=ny*push;if(d<22&&Math.abs(a.speed-b.speed)>120){const struck=a.speed<b.speed?a:b;if(struck.shield){struck.shield=0;}else if(spinKart(struck,.86))audio.event('spin');}}}
    updateCrates(state.crates,state.karts,dt,random);updateEffects(state.effects,state.karts,dt);
    updateProgress(dt);
    const ranking=[...state.karts].sort((a,b)=>b.total-a.total);state.position=ranking.findIndex(k=>k.id===0)+1;
    if(live.speed<-15)live.wrongWay+=dt;else live.wrongWay=Math.max(0,live.wrongWay-dt*1.5);
    if(goTimer>0)goTimer-=dt;
    audio.update(live);
  }
}

function updateProgress(dt){
  for(const kart of state.karts){if(kart.finished)continue;const p=projectToTrack(kart.x,kart.y).progress;let delta=p-kart.lastProgress;if(delta<-.5)delta+=1;if(delta>.5)delta-=1;if(delta>0.0001){kart.total+=delta;if(kart.total-kart.lap>=1){kart.lap++;kart.checkpoint=0;if(kart.lap>=3){kart.finished=true;kart.finishTime=state.time;}}kart.progress=p;}kart.lastProgress=p;}
  const player=state.player;if(player.lapTimes.length<player.lap&&player.lap>0){}
  if(player.lap>state.lapTimes.length&&player.lap<=3){const lap=state.time-lapStart;state.lapTimes.push(lap);state.bestLap=state.bestLap?Math.min(state.bestLap,lap):lap;lapStart=state.time;if(player.lap===2){state.finalBanner=2.2;announce('Final lap!');}}
  state.finalBanner=Math.max(0,state.finalBanner-dt);
  if(state.karts.every(k=>k.finished)||player.finished){state.screen='finish';screen='finish';state.results=[...state.karts].sort((a,b)=>{if(a.finished!==b.finished)return a.finished?-1:1;return a.finishTime-b.finishTime||b.total-a.total;});for(let i=0;i<state.results.length;i++){const racer=state.results[i];if(!racer.finishTime)racer.finishTime=player.finishTime+1.25*(i+1);}state.confetti=Array.from({length:80},(_,i)=>({x:random()*view.width,y:random()*view.height,rot:random()*6,color:['#ffd56c','#f46d63','#44d8c4','#e678bf'][i%4]}));audio.event('finish');announce(`Finish. You placed ${state.position}.`);}
}

function followCamera(){
  const p=state.player;
  const visibleW=view.width,visibleH=view.height;
  if(state.gridMode){
    const zoom=Math.min(visibleW/1280,visibleH/820);
    view.scale=zoom;
    const w=visibleW/zoom,h=visibleH/zoom;
    camera.x=Math.max(0,Math.min(WORLD.width-w,p.x+60-w/2));
    camera.y=Math.max(0,Math.min(WORLD.height-h,p.y+90-h/2));
    return;
  }
  const look=160;
  const tx=p.x+Math.sin(p.angle)*look;
  const ty=p.y-Math.cos(p.angle)*look;
  const fit=Math.min(visibleW/1280,visibleH/820);
  view.scale=fit;
  const w=visibleW/fit,h=visibleH/fit;
  camera.x=Math.max(0,Math.min(WORLD.width-w,tx-w/2));
  camera.y=Math.max(0,Math.min(WORLD.height-h,ty-h/2));
}
function draw(){followCamera();const s=view.scale,ox=0,oy=0;ctx.setTransform(view.dpr,0,0,view.dpr,0,0);ctx.fillStyle='#0f1729';ctx.fillRect(0,0,view.width,view.height);ctx.save();ctx.translate(ox,oy);ctx.scale(s,s);ctx.translate(-camera.x,-camera.y);drawTrack(ctx,state,camera,state.time);if(!state.gridMode){for(const e of state.effects)if(e.type==='firework'||e.type==='typhoon')drawEffects(ctx,[e],state.time);}for(const k of state.karts){k.label=!state.gridMode&&k.id!==0&&Math.abs(k.total-state.player.total)<.11;drawKart(ctx,k,state.time,k.id===0);}ctx.restore();
  const hudState=state.gridMode?{...state,player:{...state.player,lap:0}}:state;
  const logical={width:view.width,height:view.height,scale:s};drawHUD(ctx,hudState,logical,{screen,difficultyName,help});
}

function loop(now){requestAnimationFrame(loop);const frame=Math.min(.25,(now-last)/1000);last=now;accumulator+=frame;const keys=input.sample();if(keys.mute){muted=audio.toggle();announce(muted?'Sound muted.':'Sound on.');}if(keys.help)help=!help;if(keys.pause&&screen==='play'&&state.countdown===0)screen='paused';else if(keys.pause&&screen==='paused')screen='play';if(keys.restart&&(screen==='finish'||screen==='paused'))resetRace();if(keys.start){audio.unlock();if(screen==='title')resetRace();else if(screen==='paused')screen='play';else if(screen==='finish')resetRace();}
  if(screen==='title'){state.time+=frame;}else if(screen==='play'){while(accumulator>=STEP){raceStep(STEP,keys);accumulator-=STEP;}}else{accumulator=0;}draw();}

if(shot){stageShot(shot,state,seed);screen=state.screen;draw();window.__shotReady=true;}else{announce('Gerobak Grand Prix. Press Enter to race.');draw();requestAnimationFrame(loop);}

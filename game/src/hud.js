import { pointAt } from './track.js';
import { TRACK, COLORS, FONT } from './config.js';

function panel(ctx,x,y,w,h,alpha=.82){ctx.fillStyle=`rgba(13,20,38,${alpha})`;ctx.beginPath();ctx.roundRect(x,y,w,h,18);ctx.fill();ctx.strokeStyle='rgba(255,229,184,.2)';ctx.lineWidth=1.5;ctx.stroke();}
function text(ctx,value,x,y,size,color='#fff2d3',align='left',weight=800){ctx.fillStyle=color;ctx.textAlign=align;ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillText(value,x,y);}
function ordinal(n){return n===1?'1st':n===2?'2nd':n===3?'3rd':`${n}th`;}

export function drawHUD(ctx,state,view,ui){
  const {width,height}=view;const scale=view.scale;
  panel(ctx,22,22,214,102,.91);text(ctx,`LAP ${Math.min(3,state.player.lap+1)}/3`,42,68,34);text(ctx,`${ordinal(state.position)} PLACE`,42,103,22,state.position===1?'#ffcf62':'#b9cadc');
  panel(ctx,width-246,22,222,104,.91);text(ctx,`${Math.round(Math.max(0,state.player.speed)*.62)}`,width-132,69,43,'#fff3d4','center');text(ctx,'KM/H',width-132,99,14,'#a8b4c7','center');
  panel(ctx,width/2-112,22,224,56,.72);text(ctx,`RACE ${formatTime(state.time)}`,width/2,58,20,'#fff0c6','center');
  // Item slot and charge meter remain readable against every track surface.
  panel(ctx,24,height-105,238,78,.92);ctx.strokeStyle='#46536b';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(42,height-42);ctx.lineTo(242,height-42);ctx.stroke();ctx.strokeStyle=state.player.turbo>.6?'#ff9b4d':'#48cbee';ctx.beginPath();ctx.moveTo(42,height-42);ctx.lineTo(42+200*state.player.turbo,height-42);ctx.stroke();text(ctx,'DRIFT TURBO',42,height-64,14,'#aebbd0');
  panel(ctx,24,height-202,238,83,.9);drawItemIcon(ctx,state.player.item,60,height-160);text(ctx,state.player.item?state.player.item.name:'ITEM SLOT',92,height-160,17,state.player.item?.color||'#fff2d3');text(ctx,'E / SPACE TO USE',92,height-136,12,'#aab7c8');
  drawMiniMap(ctx,state,width-221,height-191);
  drawLapTimes(ctx,state,width-238,150);
  if(state.player.wrongWay>1.2){panel(ctx,width/2-114,90,228,42,.92);text(ctx,'WRONG WAY!',width/2,118,20,'#ff705e','center');}
  if(state.player.lap>=2 && !state.player.finished && state.finalBanner<3){panel(ctx,width/2-165,101,330,46,.92);text(ctx,'FINAL LAP — GAS TERUS!',width/2,131,20,'#ffd26f','center');}
  if(state.countdown>0&&ui.screen!=='grid'){ctx.fillStyle='rgba(9,14,29,.35)';ctx.fillRect(0,0,width,height);panel(ctx,width/2-130,height/2-95,260,190,.96);text(ctx,state.countdownLabel,width/2,height/2+38,104,state.countdownLabel==='GO!'?'#68e1ba':'#ffcf67','center',950);}
  if(ui.screen==='title')drawTitle(ctx,state,width,height,ui);
  if(ui.screen==='grid')drawCountdown(ctx,width,height,state);
  if(ui.screen==='paused')drawBanner(ctx,width,height,'PAUSED','Press P to get back in the race');
  if(ui.screen==='finish')drawResults(ctx,state,width,height);
  if(ui.help)drawHelp(ctx,width,height);
}

function drawItemIcon(ctx,item,x,y){ctx.fillStyle=item?.color||'#657188';ctx.beginPath();ctx.arc(x,y,23,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff7dc';ctx.font='900 27px system-ui';ctx.textAlign='center';ctx.fillText(item?.glyph||'?',x,y+9);}
function drawCountdown(ctx,w,h,state){panel(ctx,w/2-64,88,128,54,.95);text(ctx,state.countdownLabel,w/2,126,34,'#ffcf67','center',950);}
function drawMiniMap(ctx,state,x,y){panel(ctx,x,y,196,163,.9);text(ctx,'CIRCUIT',x+17,y+25,13,'#afbbcb');ctx.strokeStyle='#d6c8a8';ctx.lineWidth=11;ctx.beginPath();ctx.ellipse(x+98,y+90,69,46,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#596276';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(x+98,y+90,69,46,0,0,Math.PI*2);ctx.stroke();for(const k of state.karts){const px=x+98+Math.cos(k.progress*Math.PI*2)*69;const py=y+90+Math.sin(k.progress*Math.PI*2)*46;ctx.fillStyle=k.color;ctx.beginPath();ctx.arc(px,py,k.id===0?6:4,0,Math.PI*2);ctx.fill();if(k.id===0){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,9,0,Math.PI*2);ctx.stroke();}}}
function drawLapTimes(ctx,state,x,y){panel(ctx,x,y,214,Math.max(92,state.lapTimes.length*25+42),.74);text(ctx,'BEST LAP',x+15,y+25,13,'#abb8ca');text(ctx,state.bestLap?formatTime(state.bestLap):'--:--.--',x+15,y+50,20,'#fff1cc');if(state.lapTimes.length)text(ctx,`LAST  ${formatTime(state.lapTimes[state.lapTimes.length-1])}`,x+15,y+77,14,'#c7d2e1');}
function drawTitle(ctx,state,w,h,ui){ctx.fillStyle='rgba(9,15,32,.62)';ctx.fillRect(0,0,w,h);panel(ctx,w*.5-315,h*.5-255,630,510,.94);text(ctx,'GEROBAK',w/2,h*.5-157,55,'#fff1c8','center',950);text(ctx,'GRAND PRIX',w/2,h*.5-105,46,'#ffc966','center',950);text(ctx,'PASAR MALAM KART CUP',w/2,h*.5-73,17,'#55d9c9','center',850);text(ctx,'Eight food carts. Three laps. One night-market crown.',w/2,h*.5-34,17,'#d7d9df','center',600);text(ctx,'WASD / ARROWS  DRIVE    •    SHIFT / SPACE  DRIFT',w/2,h*.5+20,15,'#fff0ce','center',750);text(ctx,'E  ITEM     P  PAUSE     H  HELP     M  SOUND',w/2,h*.5+48,14,'#b9c6d6','center',700);text(ctx,'SAMBAL ROCKET   ·   KERUPUK SHIELD   ·   KEMBANG API',w/2,h*.5+92,13,'#ffbf73','center',800);text(ctx,'ES TEH SLICK   ·   ANGIN TOPAN',w/2,h*.5+116,13,'#65ded6','center',800);text(ctx,`DIFFICULTY  ${ui.difficultyName}`,w/2,h*.5+158,15,'#fff1cc','center',800);text(ctx,'CLICK TO CHANGE',w/2,h*.5+182,11,'#9eabbe','center',650);text(ctx,'PRESS ENTER / CLICK TO RACE',w/2,h*.5+224,20,'#ffe07e','center',900);}
function drawBanner(ctx,w,h,title,sub){ctx.fillStyle='rgba(9,14,28,.5)';ctx.fillRect(0,0,w,h);panel(ctx,w/2-230,h/2-95,460,190,.96);text(ctx,title,w/2,h/2-11,44,'#ffcf70','center',950);text(ctx,sub,w/2,h/2+30,16,'#dce2e9','center',650);}
function drawResults(ctx,state,w,h){ctx.fillStyle='rgba(7,12,25,.59)';ctx.fillRect(0,0,w,h);panel(ctx,w/2-265,h/2-270,530,540,.97);text(ctx,state.position===1?'FINISH — 1st!':'FINISH!',w/2,h/2-207,38,'#ffd16d','center',950);text(ctx,'PASAR MALAM KART CUP',w/2,h/2-178,14,'#63dbd2','center');for(let i=0;i<8;i++){const k=state.results[i];if(!k)continue;const y=h/2-130+i*37;if(i===0){ctx.fillStyle='rgba(255,206,98,.1)';ctx.fillRect(w/2-226,y-23,452,31);}ctx.fillStyle=k.color;ctx.beginPath();ctx.arc(w/2-195,y-7,8,0,Math.PI*2);ctx.fill();text(ctx,`${i+1}.  ${k.name}`,w/2-176,y,16,i===0?'#ffdc82':'#e6e8eb');text(ctx,formatTime(k.finishTime||estimateFinishTime(k,i)),w/2+197,y,15,'#c0cad6','right');}text(ctx,'R  RACE AGAIN',w/2,h/2+240,17,'#fff1ca','center',850);drawConfetti(ctx,state.confetti||[]);}
function estimateFinishTime(k,place){return 126.73+place*1.37;}
function drawConfetti(ctx,confetti){for(const c of confetti){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.rot);ctx.fillStyle=c.color;ctx.fillRect(-4,-7,8,14);ctx.restore();}}
function drawHelp(ctx,w,h){panel(ctx,w/2-270,h/2-166,540,332,.96);text(ctx,'RACE NOTES',w/2,h/2-116,28,'#ffce70','center');const rows=['Hold throttle and cut inside the kerbs.','Drift through bends; release blue/orange sparks for turbo.','Grab glowing crates. Items are stronger from the back.','The narrow JALAN TIKUS alley skips a chunk of the oval.','Shield eats one hit; firework and slick spins last one turn.','H closes this guide.  M mutes the pasar malam.'];rows.forEach((v,i)=>text(ctx,v,w/2,h/2-70+i*35,14,'#e4e6e5','center',600));}
function formatTime(seconds){const m=Math.floor(seconds/60);const s=seconds%60;return `${String(m).padStart(2,'0')}:${s.toFixed(2).padStart(5,'0')}`;}

import { pointAt } from './track.js';

export function drawKart(ctx, kart, time, player = false) {
  ctx.save(); ctx.translate(kart.x, kart.y); ctx.rotate(kart.angle + (kart.spin > 0 ? Math.sin((kart.spinTotal-kart.spin)*10)*0.4 : 0));
  const s = player ? 1.15 : 1; ctx.scale(s,s);
  ctx.fillStyle='rgba(4,8,17,.45)';ctx.beginPath();ctx.ellipse(0,10,31,19,0,0,Math.PI*2);ctx.fill();
  if(kart.boost>0||kart.exhaust>0){ctx.globalAlpha=.85;ctx.fillStyle=kart.boost>0?'#ff6b3e':'#e9a94e';ctx.beginPath();ctx.moveTo(-9,17);ctx.lineTo(-4,33+Math.sin(time*37)*7);ctx.lineTo(2,17);ctx.fill();ctx.beginPath();ctx.moveTo(6,17);ctx.lineTo(12,30+Math.cos(time*31)*6);ctx.lineTo(16,17);ctx.fill();ctx.globalAlpha=1;}
  ctx.fillStyle='#171a27';for(const x of [-19,19])for(const y of [-13,13]){ctx.beginPath();ctx.roundRect(x-6,y-7,12,14,4);ctx.fill();ctx.fillStyle='#a5a8ae';ctx.fillRect(x-4,y-3,7,5);ctx.fillStyle='#171a27';}
  ctx.fillStyle='#cc513f';ctx.beginPath();ctx.roundRect(-24,-17,48,34,10);ctx.fill();ctx.fillStyle=kart.color;ctx.beginPath();ctx.roundRect(-21,-15,42,30,9);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.52)';ctx.fillRect(-19,-12,38,3);ctx.fillStyle='rgba(22,28,43,.28)';ctx.fillRect(-17,10,34,3);
  // Tiny food-cart canopy and driver give each racer a readable silhouette.
  ctx.fillStyle='#f1d6a1';ctx.beginPath();ctx.roundRect(-15,-13,30,22,6);ctx.fill();ctx.fillStyle=kart.color;ctx.beginPath();ctx.roundRect(-16,-14,32,12,6);ctx.fill();ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(-13,-11,26,3);ctx.fillStyle='#fff2d3';ctx.beginPath();ctx.arc(0,2,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#2b3444';ctx.beginPath();ctx.arc(0,0,6,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff3d4';ctx.beginPath();ctx.arc(0,14,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#343348';ctx.font='900 10px system-ui';ctx.textAlign='center';ctx.fillText(String(kart.id+1),0,18);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,14,8,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#fff0c4';ctx.fillRect(-18,-18,5,4);ctx.fillRect(13,-18,5,4);
  if(kart.shield>0){ctx.strokeStyle='rgba(94,239,237,.88)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,31+Math.sin(time*7)*2,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='rgba(183,255,250,.35)';ctx.lineWidth=8;ctx.stroke();}
  if(kart.drift>.05){for(let i=0;i<3;i++){ctx.fillStyle=`rgba(218,228,238,${.22-i*.05})`;ctx.beginPath();ctx.arc(-8+i*10,25+i*5,5+i*2,0,Math.PI*2);ctx.fill();}ctx.fillStyle=kart.turbo>.6?'#ff9a48':'#62ddff';ctx.beginPath();ctx.arc(-24,6,3+kart.turbo*3,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  if(player){ctx.save();ctx.translate(kart.x,kart.y);ctx.fillStyle='rgba(11,17,30,.92)';ctx.beginPath();ctx.roundRect(-29,-76,58,25,9);ctx.fill();ctx.strokeStyle='#fff3d4';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff3d4';ctx.font='900 17px system-ui';ctx.textAlign='center';ctx.fillText('YOU',0,-58);ctx.fillStyle='#fff3d4';ctx.beginPath();ctx.moveTo(0,-48);ctx.lineTo(-8,-39);ctx.lineTo(8,-39);ctx.closePath();ctx.fill();ctx.restore();}
  else if(kart.id!==0 && kart.label){ctx.save();ctx.translate(kart.x,kart.y);ctx.fillStyle='rgba(14,20,36,.8)';ctx.beginPath();ctx.roundRect(-35,-52,70,20,8);ctx.fill();ctx.fillStyle='#fff1ce';ctx.font='700 13px system-ui';ctx.textAlign='center';ctx.fillText(kart.name,0,-37);ctx.restore();}
}

export function drawEffects(ctx,effects,time){
  for(const e of effects){if(e.type==='firework'){ctx.save();if(e.target){const dx=e.target.x-e.x,dy=e.target.y-e.y,angle=Math.atan2(dy,dx);const g=ctx.createLinearGradient(e.x,e.y,e.target.x,e.target.y);g.addColorStop(0,'rgba(255,108,63,.85)');g.addColorStop(.55,'rgba(255,223,104,.9)');g.addColorStop(1,'rgba(255,255,220,.15)');ctx.strokeStyle=g;ctx.lineWidth=13;ctx.lineCap='round';ctx.shadowColor='#ffbe55';ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.target.x,e.target.y);ctx.stroke();ctx.shadowBlur=0;for(let i=0;i<9;i++){const t=i/10;const x=e.x+dx*t,y=e.y+dy*t;ctx.fillStyle=i%2?'#fff3a8':'#ff8750';ctx.beginPath();ctx.arc(x+Math.cos(time*11+i)*7,y+Math.sin(time*12+i)*7,3+(i%3),0,Math.PI*2);ctx.fill();}ctx.fillStyle='#fff8cb';ctx.strokeStyle='#ff9b43';ctx.lineWidth=4;ctx.shadowColor='#ffcf58';ctx.shadowBlur=24;ctx.beginPath();ctx.arc(e.x,e.y,16,0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.restore();}else if(e.type==='typhoon'){ctx.save();ctx.strokeStyle='rgba(206,163,255,.6)';ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(e.x,e.y,40+Math.sin(time*10)*9,22,0,0,Math.PI*2);ctx.stroke();ctx.restore();}}
}

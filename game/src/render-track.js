import { TRACK, PALETTE, WORLD } from './config.js';
import { pointAt } from './track.js';

function ellipsePath(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function label(ctx, text, x, y, size, color, align = 'center') { ctx.fillStyle = color; ctx.textAlign = align; ctx.font = `700 ${size}px system-ui, sans-serif`; ctx.fillText(text, x, y); }

function drawStall(ctx, x, y, w, h, tone, stripe = false) {
  ctx.fillStyle = '#151c30'; ctx.fillRect(x - 5, y + h - 8, w + 10, 12);
  ctx.fillStyle = '#8b5d48'; ctx.fillRect(x, y + 21, w, h - 21);
  ctx.fillStyle = '#3b2833'; ctx.fillRect(x + 5, y + 31, w - 10, h - 39);
  ctx.fillStyle = tone; ctx.fillRect(x - 5, y, w + 10, 27);
  if (stripe) { for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f3d6a3' : tone; ctx.beginPath(); ctx.moveTo(x - 5 + i * (w + 10) / 6, y); ctx.lineTo(x - 5 + (i + 1) * (w + 10) / 6, y); ctx.lineTo(x - 5 + (i + 1) * (w + 10) / 6 - 5, y + 27); ctx.lineTo(x - 5 + i * (w + 10) / 6 - 5, y + 27); ctx.fill(); } }
  ctx.fillStyle = '#ffc96a'; ctx.fillRect(x + 9, y + 37, 4, 4); ctx.fillRect(x + w - 13, y + 37, 4, 4);
}

export function drawTrack(ctx, state, camera, time) {
  ctx.fillStyle = PALETTE.ink; ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.fillStyle = PALETTE.night; ctx.fillRect(80, 100, 2240, 1600);
  ctx.fillStyle = '#232d43';
  for (let i = 0; i < 135; i++) { const x = (i * 197 + 71) % WORLD.width; const y = (i * 313 + 39) % WORLD.height; ctx.globalAlpha = 0.18 + (i % 5) * 0.04; ctx.beginPath(); ctx.arc(x, y, 2 + i % 3, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
  drawFerris(ctx);
  drawMarket(ctx);
  // The road is an oval ribbon: bright outer and inner lips frame the dark tarmac.
  ctx.fillStyle = '#ead8b2'; ellipsePath(ctx, TRACK.cx, TRACK.cy, TRACK.rx + 118, TRACK.ry + 87); ctx.fill();
  ctx.fillStyle = '#ae4c4b'; ellipsePath(ctx, TRACK.cx, TRACK.cy, TRACK.rx + 107, TRACK.ry + 78); ctx.fill();
  ctx.fillStyle = PALETTE.road; ellipsePath(ctx, TRACK.cx, TRACK.cy, TRACK.rx + 94, TRACK.ry + 66); ctx.fill();
  ctx.fillStyle = '#ead8b2'; ellipsePath(ctx, TRACK.cx, TRACK.cy, TRACK.innerRx - 6, TRACK.innerRy - 5); ctx.fill();
  ctx.fillStyle = '#ae4c4b'; ellipsePath(ctx, TRACK.cx, TRACK.cy, TRACK.innerRx + 5, TRACK.innerRy + 6); ctx.fill();
  ctx.fillStyle = PALETTE.plaza; ellipsePath(ctx, TRACK.cx, TRACK.cy, TRACK.innerRx - 18, TRACK.innerRy - 18); ctx.fill();
  // Track lane marks, kerbs, puddles and the racing-line dashes.
  ctx.save(); ctx.setLineDash([17, 22]); ctx.lineWidth = 4; ctx.strokeStyle = '#e6d8b2'; ellipsePath(ctx, TRACK.cx, TRACK.cy, TRACK.rx + 1, TRACK.ry + 1); ctx.stroke(); ctx.restore();
  drawKerbs(ctx); drawPads(ctx); drawPuddles(ctx); drawCrowd(ctx); drawShortcut(ctx); drawStartLine(ctx); drawLights(ctx, time);
  for (const crate of state.crates) if (crate.active) { const p = pointAt(crate.progress, crate.lane); drawCrate(ctx, p.x, p.y, crate.phase); }
  for (const e of state.effects) if (e.type === 'slick') { ctx.fillStyle = 'rgba(95,208,235,.55)'; ellipsePath(ctx,e.x,e.y,50,25); ctx.fill(); ctx.strokeStyle='#bcf5ff'; ctx.lineWidth=3; ctx.stroke(); }
  ctx.fillStyle = 'rgba(12,17,31,.16)'; ctx.fillRect(0,0,WORLD.width,WORLD.height);
}

function drawFerris(ctx) {
  ctx.save(); ctx.translate(360, 400); ctx.strokeStyle='#48546b'; ctx.lineWidth=11; ctx.beginPath(); ctx.arc(0,0,158,0,Math.PI*2); ctx.stroke(); ctx.lineWidth=4;
  for(let i=0;i<12;i++){ const a=i*Math.PI/6; ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*158,Math.sin(a)*158);ctx.stroke(); ctx.fillStyle=i%2?'#e99b64':'#45c8bb'; ctx.beginPath();ctx.arc(Math.cos(a)*158,Math.sin(a)*158,10,0,Math.PI*2);ctx.fill(); }
  ctx.strokeStyle='#636d7c';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(-90,160);ctx.lineTo(0,0);ctx.lineTo(90,160);ctx.stroke(); ctx.restore();
  label(ctx,'PASAR MALAM',360,608,23,'#798397');
}

function drawMarket(ctx) {
  const stalls = [[1440,160,190,116,PALETTE.teal],[1690,255,195,120,PALETTE.pink],[1910,480,184,113,PALETTE.teal],[1870,1230,205,120,PALETTE.pink],[1540,1500,190,116,PALETTE.teal],[1150,1510,195,120,PALETTE.pink],[510,1270,196,116,PALETTE.teal],[275,960,190,116,PALETTE.pink],[300,650,192,117,PALETTE.teal],[500,300,180,110,PALETTE.pink]];
  for (let i=0;i<stalls.length;i++) { const [x,y,w,h,t]=stalls[i]; drawStall(ctx,x,y,w,h,t,i%2===0); }
  // Small tree clusters sit on the infield and far plaza.
  for(let i=0;i<26;i++){ const x=930+(i*101)%540; const y=625+(i*83)%540; if(Math.hypot((x-1200)/455,(y-900)/270)<.83) continue; ctx.fillStyle='#10192a';ctx.beginPath();ctx.ellipse(x,y+13,24,12,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=i%2?'#287d69':'#349075';ctx.beginPath();ctx.arc(x,y,19+i%6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b68053';ctx.fillRect(x-3,y+12,6,19); }
}

function drawKerbs(ctx){
  for(let i=0;i<64;i++){const p=pointAt(i/64,109);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=i%2?'#f5e3bd':'#cf5b53';ctx.fillRect(-19,-13,38,16);ctx.restore();}
  for(let i=0;i<48;i++){const p=pointAt(i/48,-106);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=i%2?'#f5e3bd':'#cf5b53';ctx.fillRect(-20,-4,40,15);ctx.restore();}
}
function drawPads(ctx){for(const prog of [.08,.32,.57,.83]){const p=pointAt(prog,-8);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle='rgba(255,67,47,.22)';ctx.fillRect(-81,-40,162,80);for(let i=0;i<3;i++){ctx.fillStyle='#ff6845';ctx.beginPath();ctx.moveTo(-43+i*38,-20);ctx.lineTo(-25+i*38,0);ctx.lineTo(-43+i*38,20);ctx.lineTo(-32+i*38,20);ctx.lineTo(-14+i*38,0);ctx.lineTo(-32+i*38,-20);ctx.fill();}ctx.restore();}}
function drawPuddles(ctx){for(const [x,y] of [[990,365],[1520,1160],[520,860],[1290,1390]]){ctx.fillStyle='rgba(79,175,202,.2)';ellipsePath(ctx,x,y,39,17);ctx.fill();ctx.strokeStyle='rgba(154,224,229,.45)';ctx.lineWidth=2;ctx.stroke();}}
function drawCrowd(ctx){for(let i=0;i<180;i++){const p=pointAt(i/180,142);ctx.fillStyle=['#efbc72','#42cbbd','#e5669b','#d7d6c4'][i%4];ctx.beginPath();ctx.arc(p.x,p.y,3+(i%3),0,Math.PI*2);ctx.fill();}}
function drawShortcut(ctx){
  // A compact row of food stalls now flanks the alley, keeping the sign clear of the HUD timer.
  ctx.save();ctx.translate(1714,884);ctx.rotate(-.36);
  for(let i=0;i<4;i++){const x=-212+i*108;const tone=i%2?PALETTE.pink:PALETTE.teal;drawStall(ctx,x,-76,96,125,tone,true);ctx.fillStyle='#3d292f';ctx.fillRect(x+10,-29,76,70);ctx.fillStyle=i%2?'#f2bd79':'#e9d19d';ctx.fillRect(x+15,-24,66,4);ctx.fillStyle='#f5d394';ctx.fillRect(x+17,-15,5,5);ctx.fillRect(x+72,-15,5,5);}
  ctx.fillStyle='#75563c';ctx.fillRect(-225,52,450,26);ctx.fillStyle='#56402f';ctx.fillRect(-214,57,428,16);ctx.setLineDash([15,11]);ctx.strokeStyle='#d7aa6c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-215,65);ctx.lineTo(215,65);ctx.stroke();ctx.setLineDash([]);
  // Hanging lantern strand and a bright wooden arrow sign.
  ctx.strokeStyle='#ffd274';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-214,-92);ctx.quadraticCurveTo(0,-135,214,-92);ctx.stroke();for(let i=0;i<9;i++){const x=-190+i*47,y=-107+Math.abs(i-4)*3;ctx.fillStyle='#ffcf70';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,202,102,.2)';ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#714b31';ctx.fillRect(-89,-153,178,42);ctx.fillStyle='#b3824d';ctx.fillRect(-85,-150,170,36);ctx.strokeStyle='#edc277';ctx.lineWidth=3;ctx.strokeRect(-85,-150,170,36);label(ctx,'JALAN TIKUS',0,-124,22,'#fff0bd');ctx.fillStyle='#f6d18a';ctx.beginPath();ctx.moveTo(75,-144);ctx.lineTo(91,-132);ctx.lineTo(75,-120);ctx.fill();ctx.restore();
}
function drawStartLine(ctx){const p=pointAt(0,0);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle='#f7e8c8';ctx.fillRect(-84,-108,168,22);for(let i=0;i<8;i++)for(let j=0;j<2;j++){if((i+j)%2===0){ctx.fillStyle='#151a25';ctx.fillRect(-84+i*21,-108+j*11,21,11);}}ctx.restore();}
function drawLights(ctx,time){for(let i=0;i<38;i++){const p=pointAt(i/38,160);ctx.fillStyle='#493b3a';ctx.fillRect(p.x-3,p.y-27,6,28);const glow=0.55+Math.sin(time*3+i)*.1;ctx.globalAlpha=glow;const g=ctx.createRadialGradient(p.x,p.y-32,2,p.x,p.y-32,48);g.addColorStop(0,'rgba(255,211,124,.5)');g.addColorStop(1,'rgba(255,185,93,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y-32,48,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#ffd078';ctx.beginPath();ctx.arc(p.x,p.y-32,5,0,Math.PI*2);ctx.fill();}}
function drawCrate(ctx,x,y,t){ctx.save();ctx.translate(x,y-10-Math.sin(t*3)*5);ctx.fillStyle='rgba(4,8,18,.35)';ctx.beginPath();ctx.ellipse(0,22,26,9,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d78b3e';ctx.fillRect(-23,-20,46,42);ctx.strokeStyle='#ffda8a';ctx.lineWidth=4;ctx.strokeRect(-20,-17,40,36);ctx.fillStyle='#402936';ctx.fillRect(-5,-18,10,39);ctx.fillStyle='#fff1bf';ctx.font='900 29px system-ui';ctx.textAlign='center';ctx.fillText('?',0,11);ctx.restore();}

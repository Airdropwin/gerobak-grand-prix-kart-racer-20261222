import { ITEMS } from './config.js';
import { pointAt } from './track.js';
import { spinKart } from './kart-physics.js';

export function createCrates() {
  return Array.from({ length:12 }, (_, i) => ({ id:i, progress:(0.045 + i / 12) % 1, lane:(i % 2 ? -34 : 34), active:true, phase:i * 0.7, respawn:0 }));
}

export function updateCrates(crates, karts, dt, random) {
  for (const box of crates) {
    box.phase += dt;
    if (!box.active) { box.respawn -= dt; if (box.respawn <= 0) box.active = true; continue; }
    const p = pointAt(box.progress, box.lane);
    for (const kart of karts) {
      if (kart.finished) continue;
      if (Math.hypot(kart.x - p.x, kart.y - p.y) < 51) {
        box.active = false; box.respawn = 3.8;
        const place = karts.slice().sort((a,b) => b.total - a.total).findIndex(k => k.id === kart.id);
        const pool = place >= 5 ? [0,1,2,3,4,4,0] : place >= 3 ? [0,1,2,3,0,1] : [0,1,2,3,0];
        const item = ITEMS[pool[Math.floor(random() * pool.length)]];
        kart.item = { ...item };
        break;
      }
    }
  }
}

export function useItem(kart, karts, effects, random = Math.random) {
  const item = kart.item;
  if (!item) return false;
  kart.item = null;
  if (item.id === 'sambal') { kart.boost = Math.max(kart.boost, 1.65); kart.exhaust = 1.1; effects.push({ type:'boost', x:kart.x, y:kart.y, life:0.8, color:item.color }); }
  else if (item.id === 'shield') kart.shield = 1;
  else if (item.id === 'firework') {
    const ahead = karts.filter(k => k.id !== kart.id && !k.finished).sort((a,b) => b.total - a.total)[0];
    if (ahead) effects.push({ type:'firework', x:kart.x, y:kart.y, target:ahead, life:1.4, color:item.color });
  } else if (item.id === 'slick') effects.push({ type:'slick', x:kart.x - Math.sin(kart.angle) * 54, y:kart.y + Math.cos(kart.angle) * 54, life:9, color:item.color, owner:kart.id });
  else if (item.id === 'typhoon') { kart.boost = 2.6; kart.invulnerable = 2.6; kart.exhaust = 2.2; effects.push({ type:'typhoon', x:kart.x, y:kart.y, life:1.2, color:item.color }); }
  return true;
}

export function updateEffects(effects, karts, dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.life -= dt;
    if (e.type === 'firework' && e.target && e.life > 0) {
      const t = 1 - e.life / 1.4;
      e.x += (e.target.x - e.x) * Math.min(1, dt * 2.8);
      e.y += (e.target.y - e.y) * Math.min(1, dt * 2.8);
      if (t > 0.85 && Math.hypot(e.x - e.target.x, e.y - e.target.y) < 52) { spinKart(e.target); e.life = 0.2; e.hit = true; }
    } else if (e.type === 'slick' && e.life > 0) {
      for (const kart of karts) if (kart.id !== e.owner && Math.hypot(kart.x - e.x, kart.y - e.y) < 43) { spinKart(kart); e.life = Math.min(e.life, 0.25); }
    }
    if (e.life <= 0) effects.splice(i, 1);
  }
}

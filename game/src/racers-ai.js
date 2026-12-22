import { accelerateKart, teleportKartToProgress } from './kart-physics.js';
import { pointAt } from './track.js';

export function steerAI(kart, player, dt, difficulty = 1, random = Math.random) {
  if (kart.finished) return;
  const targetProgress = (kart.progress + 0.014 + kart.speed / 48000) % 1;
  const target = pointAt(targetProgress, kart.lateral);
  const wanted = Math.atan2(target.x - kart.x, -(target.y - kart.y));
  let delta = ((wanted - kart.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  let steer = Math.max(-1, Math.min(1, delta * 1.8));
  const pace = difficulty * kart.skill * (0.96 + Math.sin(kart.id * 3.4 + kart.progress * 12) * 0.03);
  const throttle = Math.abs(delta) > 1.15 ? 0.52 : 1;
  accelerateKart(kart, { steer, throttle, drift:Math.abs(delta) > 0.38 && kart.speed > 180 }, dt, pace);
  const trackProgress = ((kart.progress % 1) + 1) % 1;
  if (kart.speed > 0 && Math.random() < dt * 0.03 && kart.item === null) kart.item = { id:'sambal', name:'Sambal Rocket', glyph:'✦', color:'#ff5b3e' };
  if (kart.item && kart.speed > 200 && random() < dt * 0.14) { kart.boost = Math.max(kart.boost, 0.8); kart.exhaust = 0.5; kart.item = null; }
  if (!Number.isFinite(trackProgress)) teleportKartToProgress(kart, 0.2, 0);
}

export function desiredPlayerInput(keys) {
  return { steer:keys.steer, throttle:keys.throttle ? 1 : 0, brake:keys.brake ? 1 : 0, drift:keys.drift };
}

import { projectToTrack, pointAt, shortcutBetween } from './track.js';

export function makeKart(id, color, name, progress, lane = 0) {
  const p = pointAt(progress, lane);
  return { id, color, name, x:p.x, y:p.y, angle:p.angle, speed:0, progress, total:progress, lap:0, checkpoint:0, lateral:lane, drift:0, turbo:0, boost:0, spin:0, spinTotal:0, shield:0, item:null, invulnerable:0, offroad:0, exhaust:0, finished:false, finishTime:0, wrongWay:0, lastProgress:progress, ai:id !== 0, skill:0.88 + ((id * 17) % 11) / 50, aggression:0.4 + ((id * 13) % 7) / 10 };
}

export function accelerateKart(kart, input, dt, difficulty = 1) {
  if (kart.finished) return;
  kart.boost = Math.max(0, kart.boost - dt);
  kart.spin = Math.max(0, kart.spin - dt);
  kart.invulnerable = Math.max(0, kart.invulnerable - dt);
  kart.exhaust = Math.max(0, kart.exhaust - dt);
  if (kart.spin > 0) { kart.speed *= Math.pow(0.975, dt * 60); kart.angle += dt * 4.5; return; }
  const surface = projectToTrack(kart.x, kart.y);
  const shortcut = shortcutBetween(surface.progress) && Math.abs(surface.lateral) < 58;
  const onRoad = surface.onRoad || shortcut;
  kart.offroad = onRoad ? Math.max(0, kart.offroad - dt * 2) : Math.min(1, kart.offroad + dt * 2.5);
  const max = (onRoad ? 405 : 205) * difficulty + (kart.boost > 0 ? 170 : 0);
  const throttle = input.throttle || 0;
  const brake = input.brake || 0;
  if (throttle > 0) kart.speed += (410 * throttle) * dt;
  else if (brake > 0) kart.speed -= (620 * brake) * dt;
  else kart.speed *= Math.pow(0.994, dt * 60);
  kart.speed = Math.max(-95, Math.min(max, kart.speed));
  const steer = Math.max(-1, Math.min(1, input.steer || 0));
  const moving = Math.max(0.16, Math.min(1, Math.abs(kart.speed) / 240));
  const drift = Boolean(input.drift && Math.abs(steer) > 0.12 && Math.abs(kart.speed) > 130);
  const turn = steer * (1.8 + moving * 1.25) * (drift ? 1.35 : 1) * dt * (kart.speed < 0 ? -1 : 1);
  kart.angle += turn;
  if (drift) {
    kart.drift = Math.min(1, kart.drift + dt * (kart.speed > 300 ? 0.55 : 0.38));
    kart.turbo = Math.min(1, kart.turbo + dt * (0.27 + Math.abs(steer) * 0.12));
  } else {
    if (kart.turbo > 0.6) { kart.boost = Math.max(kart.boost, 0.72 + kart.turbo * 0.55); kart.exhaust = 0.55; }
    kart.drift = Math.max(0, kart.drift - dt * 3);
    kart.turbo = Math.max(0, kart.turbo - dt * 2.4);
  }
  const friction = onRoad ? 1 : 0.84;
  kart.x += Math.sin(kart.angle) * kart.speed * dt * friction;
  kart.y -= Math.cos(kart.angle) * kart.speed * dt * friction;
  kart.x = Math.max(180, Math.min(2220, kart.x));
  kart.y = Math.max(155, Math.min(1645, kart.y));
  kart.progress = surface.progress;
  kart.total += Math.max(0, kart.speed) * dt / (2 * Math.PI * 650);
}

export function spinKart(kart, duration = 1.15) {
  if (kart.shield > 0 || kart.invulnerable > 0 || kart.spin > 0) return false;
  kart.spin = duration;
  kart.spinTotal = duration;
  kart.speed *= 0.38;
  kart.invulnerable = duration + 0.12;
  return true;
}

export function teleportKartToProgress(kart, progress, lateral = 0) {
  const p = pointAt(progress, lateral);
  kart.x = p.x; kart.y = p.y; kart.angle = p.angle; kart.progress = progress;
}

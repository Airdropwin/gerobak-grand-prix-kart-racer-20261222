import { TRACK } from './config.js';

export function pointAt(progress, lane = 0) {
  const a = progress * Math.PI * 2;
  const rx = TRACK.rx + lane;
  const ry = TRACK.ry + lane * 0.67;
  return { x: TRACK.cx + Math.cos(a) * rx, y: TRACK.cy + Math.sin(a) * ry, angle: a + Math.PI / 2 };
}

export function projectToTrack(x, y) {
  const dx = x - TRACK.cx;
  const dy = y - TRACK.cy;
  const a = Math.atan2(dy / TRACK.ry, dx / TRACK.rx);
  const p = ((a / (Math.PI * 2)) % 1 + 1) % 1;
  const center = pointAt(p);
  const tangent = center.angle;
  const nx = -Math.sin(tangent);
  const ny = Math.cos(tangent);
  const lateral = (x - center.x) * nx + (y - center.y) * ny;
  const inner = Math.hypot(dx, dy) < 400;
  return { progress:p, lateral, center, onRoad:!inner && Math.abs(lateral) < TRACK.road * 0.58, shortcut:false };
}

export function shortcutBetween(p) { return p > 0.72 && p < 0.91; }
export function checkpointOrder(progress) {
  if (progress < 0.25) return 0;
  if (progress < 0.5) return 1;
  if (progress < 0.75) return 2;
  return 3;
}

export function distanceToLine(x, y) {
  const p = projectToTrack(x, y);
  return { ...p, distance:Math.abs(p.lateral) };
}

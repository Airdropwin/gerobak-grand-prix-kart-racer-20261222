export function createInput(canvas, onItem) {
  const held = new Set();
  const actions = { start:false, pause:false, item:false, restart:false };
  let pointer = null;
  const map = { ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', ArrowUp:'throttle', KeyW:'throttle', ArrowDown:'brake', KeyS:'brake', ShiftLeft:'drift', ShiftRight:'drift', Space:'drift' };
  window.addEventListener('keydown', e => {
    if (map[e.code]) { held.add(map[e.code]); e.preventDefault(); }
    if (e.code === 'Enter') actions.start = true;
    if (e.code === 'KeyP' && !e.repeat) actions.pause = true;
    if (e.code === 'KeyH' && !e.repeat) actions.help = true;
    if (e.code === 'KeyM' && !e.repeat) actions.mute = true;
    if (e.code === 'KeyR' && !e.repeat) actions.restart = true;
    if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat) actions.item = true;
  });
  window.addEventListener('keyup', e => { if (map[e.code]) held.delete(map[e.code]); });
  window.addEventListener('blur', () => { held.clear(); pointer = null; });
  canvas.addEventListener('pointerdown', e => {
    if (e.button === 2) actions.item = true;
    else { pointer = { x:e.clientX, y:e.clientY }; actions.start = true; }
  });
  canvas.addEventListener('pointermove', e => { if (e.buttons) pointer = { x:e.clientX, y:e.clientY }; });
  canvas.addEventListener('pointerup', () => { pointer = null; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  return {
    sample() {
      const steer = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
      const snapshot = { steer, throttle:held.has('throttle'), brake:held.has('brake'), drift:held.has('drift'), pointer };
      for (const name of ['start','pause','item','restart','help','mute']) { snapshot[name] = Boolean(actions[name]); actions[name] = false; }
      return snapshot;
    },
    clear(name) { actions[name] = false; },
  };
}

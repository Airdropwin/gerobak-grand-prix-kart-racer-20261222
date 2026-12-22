export function createAudio() {
  let ctx = null; let muted = false; let engine = null; let engineGain = null; let driftOsc = null;
  function boot(){if(ctx||muted)return;try{ctx=new AudioContext();engine=ctx.createOscillator();engine.type='sawtooth';engine.frequency.value=55;engineGain=ctx.createGain();engineGain.gain.value=.0001;engine.connect(engineGain).connect(ctx.destination);engine.start();driftOsc=ctx.createOscillator();driftOsc.type='triangle';driftOsc.frequency.value=740;const g=ctx.createGain();g.gain.value=.0001;driftOsc.connect(g).connect(ctx.destination);driftOsc._gain=g;driftOsc.start();}catch{ctx=null;}}
  function tone(freq,duration,type='sine',volume=.08){boot();if(!ctx||muted)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,ctx.currentTime);g.gain.setValueAtTime(volume,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+duration);}
  function noise(duration=.35,volume=.12){boot();if(!ctx||muted)return;const buffer=ctx.createBuffer(1,ctx.sampleRate*duration,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffer;gain.gain.value=volume;src.connect(gain).connect(ctx.destination);src.start();}
  return {
    unlock:boot,
    update(kart){if(!ctx||muted)return;const t=ctx.currentTime;engine.frequency.setTargetAtTime(48+Math.abs(kart.speed)*.19,t,.06);engineGain.gain.setTargetAtTime(.018+Math.min(.045,Math.abs(kart.speed)/9000),t,.08);driftOsc._gain.gain.setTargetAtTime(kart.drift>.1?.018:0.0001,t,.05);},
    event(name){if(name==='count')tone(520,.14,'square',.07);else if(name==='go'){tone(810,.5,'sawtooth',.09);noise(.3,.07);}else if(name==='pickup'){tone(660,.13);setTimeout(()=>tone(990,.18),80);}else if(name==='boost'){noise(.5,.12);tone(130,.35,'sawtooth',.08);}else if(name==='spin'){tone(510,.55,'sawtooth',.06);}else if(name==='firework'){noise(.48,.16);tone(420,.55,'triangle',.09);}else if(name==='finish'){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.55,'triangle',.1),i*130));noise(1.2,.1);}},
    toggle(){muted=!muted;if(muted&&ctx){engineGain.gain.setTargetAtTime(.0001,ctx.currentTime,.04);driftOsc._gain.gain.setTargetAtTime(.0001,ctx.currentTime,.04);}return muted;},
    isMuted(){return muted;},
  };
}

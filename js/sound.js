// Every noise the set makes, made on the spot.
let c, out, hiss; export const wake = () => { if (!c) { try { c = new AudioContext(); } catch { return; } out = c.createGain(); out.gain.value = .5; out.connect(c.destination); hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (c.state !== 'running') c.resume().catch(() => { }); };
export const loud = v => { if (out) out.gain.value = v * .5; };
const ready = () => c && c.state === 'running';
const tone = (f, t, T, v, type = 'sine', to) => { const o = c.createOscillator(), g = c.createGain(), a = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, a); if (to) o.frequency.exponentialRampToValueAtTime(to, a + T); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .004); g.gain.exponentialRampToValueAtTime(.0001, a + T); o.connect(g).connect(out); o.start(a); o.stop(a + T + .02); };
const noise = (t, T, v, f, q = 1, to) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), a = c.currentTime + t; s.buffer = hiss; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, a); if (to) b.frequency.exponentialRampToValueAtTime(to, a + T); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0001, a + T); s.connect(b).connect(g).connect(out); s.start(a, Math.random() * .5); s.stop(a + T + .02); };
export const S = {
  tune(up = 1) { if (!ready()) return; noise(0, .018, .9, 2600, 2); tone(150, 0, .07, .6, 'triangle', 60); noise(.02, .26, .34, up > 0 ? 900 : 3800, .7, up > 0 ? 4200 : 800); tone(up > 0 ? 520 : 760, .03, .16, .05, 'sawtooth', up > 0 ? 1500 : 300); },
  /** a push button: down on its spring, and up again */
  push() { if (!ready()) return; noise(0, .012, .7, 1900, 2.5); tone(128, 0, .06, .5, 'triangle', 66); noise(.075, .010, .32, 3100, 3); tone(190, .075, .035, .16, 'triangle', 130); },
  tick() { if (!ready()) return; noise(0, .014, .5, 3200, 3); tone(210, 0, .04, .3, 'triangle', 120); },
  go() { if (!ready()) return; tone(110, 0, .3, .7, 'triangle', 48); noise(0, .05, .8, 1400, 1); tone(392, .05, .5, .12, 'triangle'); tone(587, .11, .6, .12, 'triangle'); },
  open() { if (!ready()) return; tone(170, 0, .16, .55, 'triangle', 70); noise(0, .12, .4, 1800, .8, 500); }, shut() { if (!ready()) return; tone(80, 0, .13, .5, 'triangle', 170); noise(0, .1, .3, 600, .8, 2200); },
  no() { if (!ready()) return; tone(120, 0, .1, .4, 'square', 90); tone(90, .1, .16, .4, 'square', 70); }
};

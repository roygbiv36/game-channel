// One controller, whichever was touched last. Turns it into presses, and repeats a held direction.
const NAMES = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'select', 'start', 'l3', 'r3', 'up', 'down', 'left', 'right', 'home'];
const FIRST = 380, NEXT = 130, STICK = .55;
export class Pad {
  constructor() { this.now = new Array(17).fill(false); this.was = this.now.slice(); this.axes = [0, 0, 0, 0]; this.raw = null; this.dir = null; this.at = 0; this.shut = new Set(); this.index = -1; }
  /** ask once a frame; returns the things that have just been pressed, in order */
  poll(t) {
    let list = []; try { list = [...navigator.getGamepads()].filter(g => g && g.connected && g.buttons.length); } catch { }
    let g = list.find(q => q.index === this.index) || list[0] || null; for (const q of list) if (q !== g && (q.buttons.some(b => b.pressed) || Math.hypot(q.axes[0] || 0, q.axes[1] || 0) > .7)) g = q;
    const had = !!this.raw; this.raw = g; this.index = g ? g.index : -1; this.came = !had && !!g; this.went = had && !g;
    [this.was, this.now] = [this.now, this.was]; const out = [];
    for (let i = 0; i < 17; i++) { const b = g?.buttons[i], on = !!b && (b.pressed || b.value > .5); this.now[i] = on; if (!on) this.shut.delete(i); if (on && !this.was[i] && !this.shut.has(i) && !(i > 11 && i < 16)) out.push(NAMES[i]); }
    for (let i = 0; i < 4; i++) { const v = g?.axes[i] || 0; this.axes[i] = Math.abs(v) < .16 ? 0 : v; if (!this.axes[i]) this.shut.delete('ax' + i); }
    const n = this.now, [x, y] = this.axes; let d = n[12] ? 'up' : n[13] ? 'down' : n[14] ? 'left' : n[15] ? 'right' : null; if (!d && Math.max(Math.abs(x), Math.abs(y)) > STICK) d = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
    this.fresh = false; if (d !== this.dir) { this.dir = d; this.at = t + FIRST; if (d && !this.quiet) { out.push(d); this.fresh = true; } if (!d) this.quiet = false; } else if (d && t > this.at && !this.quiet) { this.at = t + NEXT; out.push(d); }
    this.used = out.length > 0 || this.axes.some(v => Math.abs(v) > .4); return out;
  }
  down(name) { return this.now[NAMES.indexOf(name)]; }
  /** whatever is held now counts for nothing until it has been let go */
  hush() { this.now.forEach((on, i) => on && this.shut.add(i)); this.axes.forEach((v, i) => v && this.shut.add('ax' + i)); this.quiet = !!this.dir; }
}

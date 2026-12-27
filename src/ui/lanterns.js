// The wait before the card: five lanterns on a line, lit one by one as the files come in.
// The picture itself is in index.html, so that it is there before this program is.
const GAP = 260, REST = 750, FADE = 600;               // between two lanterns, all five lit, the way out (as in style.css)
export class Lanterns {
  constructor(words) {
    this.box = document.getElementById('load'); this.lamps = [...this.box.querySelectorAll('.lamp')]; this.parts = []; this.lit = 0; this.up = true; this.over = false;
    this.box.querySelector('p').textContent = words; this.show();
  }
  // a share of the wait; call what it gives back with how much of it is done
  part(weight) { const p = { weight, done: 0 }; this.parts.push(p); return (done = 1) => { p.done = Math.max(p.done, Math.min(1, done)); this.show(); }; }
  // the last lantern waits for the end, so all five lit always means: ready
  get goal() {
    if (this.over) return this.lamps.length; let sum = 0, all = 0; for (const p of this.parts) { all += p.weight; sum += p.weight * p.done; }
    return all ? Math.min(this.lamps.length - 1, Math.floor(sum / all * this.lamps.length)) : 0;
  }
  show() {
    this.lamps[this.lit]?.classList.add('next'); if (this.timer || !this.up) return;
    if (this.lit < this.goal) {
      this.lamps[this.lit++].classList.replace('next', 'on'); this.box.setAttribute('aria-valuenow', this.lit);
      this.timer = setTimeout(() => { this.timer = 0; this.show(); }, GAP);
    } else if (this.over) this.timer = setTimeout(() => this.leave(), REST);
  }
  end() { this.over = true; this.show(); }
  leave() {
    if (!this.up) return; this.up = false; clearTimeout(this.timer); document.getElementById('cover').inert = false;
    this.box.classList.add('gone'); setTimeout(() => (this.box.hidden = true), FADE);
  }
}

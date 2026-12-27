// The pictures of the year. They lie encrypted in public/photos; the key comes in the link (tools/photos.mjs makes both).
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const AT_ONCE = 4;

export class Photos {
  constructor(key) { this.key = key; this.list = []; this.waiting = null; }
  // the list first: words, places, months. Resolves to false when there is nothing to show
  async open() {
    if (!this.key || !globalThis.crypto?.subtle) return false;
    try {
      this.k = await crypto.subtle.importKey('raw', bytes(this.key), 'AES-GCM', false, ['decrypt']);
      this.list = JSON.parse(new TextDecoder().decode(await this.read('index'))).map((p, i) => ({ ...p, i, state: 'none' }));
      return this.list.length > 0;
    } catch (e) { console.warn('the pictures cannot be opened', e); this.list = []; return false; }
  }
  async read(name) {
    const u = `photos/${name}.bin`, r = await fetch(globalThis.__files?.[u] ?? u); if (!r.ok) throw new Error(`${u}: ${r.status}`);
    const d = await r.arrayBuffer(); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, this.k, d.slice(12));
  }
  // then the pictures in order, a few at a time
  load(step) {
    if (this.waiting) return this.waiting; let next = 0, came = 0;
    const one = async () => { while (next < this.list.length) { await this.get(this.list[next++]); step?.(++came / this.list.length); } };
    return this.waiting = Promise.all(Array.from({ length: AT_ONCE }, one));
  }
  async get(p) {
    for (let go = 0; go < 3; go++) try {
      p.url = URL.createObjectURL(new Blob([await this.read(String(p.i + 1).padStart(2, '0'))], { type: 'image/jpeg' }));
      const im = new Image(); im.src = p.url; await im.decode();
      const q = Math.min(im.width, im.height), c = p.small = Object.assign(document.createElement('canvas'), { width: 168, height: 168 });   // a square of it for the heart
      c.getContext('2d').drawImage(im, (im.width - q) / 2, (im.height - q) * 0.4, q, q, 0, 0, 168, 168);
      p.state = 'ready'; return;
    } catch { await new Promise((r) => setTimeout(r, 700 * (go + 1))); }
    p.state = 'lost';
  }
}

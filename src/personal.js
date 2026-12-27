// Who it is for, who it is from and a line of their own, carried after the # of the link.
// That part of an address is not sent to the server, but anyone who has the link can read it.
export const LIMITS = { to: 14, from: 16, line: 14 };
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').trim().slice(0, n);
export const lines = (s) => String(s ?? '').split('\n').map((l) => clean(l, LIMITS.line)).filter(Boolean).slice(0, 2).join('\n');
// the second place once held a way of speaking; it stays so that links made before still open
export const encode = (p) => b64(JSON.stringify([1, 'p', clean(p.to, LIMITS.to), clean(p.from, LIMITS.from), lines(p.note)]));
export function decode(hash) {
  const none = { to: '', from: '', note: '' };
  try { const [v, , to, from, note] = JSON.parse(un64(hash.replace(/^#/, ''))); return v === 1 ? { to: clean(to, LIMITS.to), from: clean(from, LIMITS.from), note: lines(note) } : none; } catch { return none; }
}

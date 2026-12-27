import test from 'node:test';
import assert from 'node:assert/strict';
import { BURSTS, CAPTIONS, T } from '../src/timeline.js';

globalThis.matchMedia = () => ({ matches: false });
const { Recap } = await import('../src/recap/recap.js');

test('the first fireworks and their words come right after the pictures, with nothing in between', () => {
  const next = CAPTIONS.filter((c) => c.from >= T.year);
  assert.equal(next[0].id, 'hny');
  assert.equal(next[1].id, 'thanks1');
  assert.ok(next[0].from - T.year <= 1);
  assert.equal(BURSTS[0][0], T.fire);
  assert.ok(T.fire - 0.8 >= T.year - 1e-9);       // a rocket needs 0.8 seconds to climb
  assert.ok(BURSTS.every((b, i) => !i || b[0] - BURSTS[i - 1][0] >= 0.5));
});

test('no caption overlaps sunrise', () => {
  assert.equal(CAPTIONS.find((c) => c.id === 'note').to, T.dawn);
  assert.ok(CAPTIONS.every((c) => c.to <= T.dawn || c.from >= T.turn));
});

function recapWith(states) {
  const items = states.map((state, i) => ({ from: 3 + i * 2, to: 5 + i * 2, p: { state } }));
  const classList = { toggle() {} };
  return Object.assign(Object.create(Recap.prototype), {
    items, heart: items.at(-1).to, now: -2, held: false,
    bar: { style: {} }, box: { classList }, hint: { classList },
  });
}

test('a held seek retries the requested card when it arrives and shows it once', () => {
  const recap = recapWith(['ready', 'none']);
  const shown = [];
  recap.show = (i) => shown.push(i);
  recap.draw(5.5);
  assert.deepEqual(shown, []);
  assert.equal(recap.step(5.5, 0.01), 5.5);
  recap.items[1].p.state = 'ready';
  assert.equal(recap.step(5.5, 0.01), 5.5);
  recap.draw(5.5);
  recap.draw(5.5);
  assert.deepEqual(shown, [1]);
});

test('repeated taps wait for the same photo and skip failed downloads', () => {
  const recap = recapWith(['ready', 'lost', 'none', 'ready']);
  recap.now = 0;
  assert.equal(recap.skip(4), 4);
  assert.equal(recap.skip(4), 4);
  recap.items[2].p.state = 'ready';
  assert.equal(recap.step(4, 0.01), 7);
});

test('holding pauses card animations and the recap clock, releasing resumes them', () => {
  const recap = recapWith(['ready']);
  const animation = {
    playState: 'running',
    pause() { this.playState = 'paused'; },
    play() { this.playState = 'running'; },
  };
  recap.box.getAnimations = () => [animation];
  recap.hold(true);
  assert.equal(animation.playState, 'paused');
  assert.equal(recap.step(4, 0.05), 4);
  recap.hold(false);
  assert.equal(animation.playState, 'running');
  assert.equal(recap.step(4, 0.05), 4.05);
});

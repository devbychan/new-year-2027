// What a phone needs while the film runs: a screen that stays on, and the whole of it where the browser allows.
const calm = () => {};
let want = false, lock = null, asking = false, clip = null, timer = 0;

// Browsers without a wake lock (older iPhones, some in-app browsers) keep the screen on while a video plays: a tiny silent one, see CREDITS.md
function video() {
  if (clip) return clip;
  clip = Object.assign(document.createElement('video'), { playsInline: true, preload: 'auto', tabIndex: -1 });
  clip.setAttribute('playsinline', ''); clip.setAttribute('aria-hidden', 'true'); clip.disableRemotePlayback = true;
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.audioSession) clip.muted = true;                 // with sound it could undo the silent switch, and here nothing else can stop that
  clip.addEventListener('timeupdate', () => { if (clip.currentTime > 0.5) clip.currentTime = Math.random() * 0.3; });   // round and round, without loop: Safari may let the screen sleep over a looped one
  clip.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
  for (const [type, src] of [['video/mp4', 'awake.mp4'], ['video/webm', 'awake.webm']]) clip.append(Object.assign(document.createElement('source'), { type, src }));
  document.body.append(clip); return clip;
}
if (!navigator.wakeLock) video();                      // fetched ahead: it may only start inside a tap

async function hold() {
  if (!want || lock || asking || document.hidden) return;
  asking = true;
  try {
    const got = await navigator.wakeLock.request('screen');
    if (!want) got.release().catch(calm);
    else { lock = got; got.addEventListener('release', () => { if (lock === got) lock = null; }); clip?.pause(); }
  } catch { if (want) video().play()?.catch(calm); }   // no such thing here, or refused (battery saver)
  asking = false;
}

export const awake = {
  on() { clearTimeout(timer); want = true; hold(); },          // best called inside a tap
  again: hold,                                                 // on any later tap: if it was refused or taken away, ask once more
  off(after = 0) { clearTimeout(timer); timer = setTimeout(() => { want = false; lock?.release().catch(calm); lock = null; clip?.pause(); }, after); },
};
document.addEventListener('visibilitychange', () => { if (document.hidden) clip?.pause(); else hold(); });   // the system drops the lock whenever the page is hidden

// Android only: an iPhone has no full screen for pages, and an iPad lays its own button over the corner. Must run inside a tap.
export function fullscreen() {
  const root = document.documentElement;
  if (!/Android/i.test(navigator.userAgent) || !document.fullscreenEnabled || document.fullscreenElement) return;
  root.requestFullscreen({ navigationUI: 'hide' })?.then(() => { if (Math.min(screen.width, screen.height) < 600) return screen.orientation?.lock?.('portrait'); }).catch(calm);
}

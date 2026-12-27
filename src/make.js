import '@fontsource/jua/400.css';
import '@fontsource/gowun-dodum/400.css';
import './ui/make.css';
import { encode, decode, LIMITS } from './personal.js';
import { script, TONES } from './content/messages.js';
const $ = (id) => document.getElementById(id);
$('to').maxLength = LIMITS.to; $('from').maxLength = LIMITS.from;
for (const [k, name] of Object.entries(TONES)) { const l = document.createElement('label'), i = Object.assign(document.createElement('input'), { type: 'radio', name: 'tone', value: k, checked: k === 'p' }); l.append(i, name); $('tones').append(l); }
const start = decode(location.hash);                    // an existing link's ending can be opened here to change it
if (location.hash) { $('to').value = start.to; $('from').value = start.from; $('note').value = start.note; $('pics').hidden = !start.key; document.querySelector(`[value=${start.tone}]`).checked = true; }
function update() {
  const rows = $('note').value.split('\n'), long = rows.some((r) => r.trim().length > LIMITS.line) || rows.filter((r) => r.trim()).length > 2;
  $('warn').textContent = long ? `한마디는 한 줄에 ${LIMITS.line}자, 두 줄까지만 나옵니다. 넘는 글자는 잘립니다.` : '';
  const code = encode({ to: $('to').value, from: $('from').value, note: $('note').value, tone: document.querySelector('[name=tone]:checked').value, key: $('withPics').checked ? start.key : '' }), url = new URL('../#' + code, location.href.split('#')[0]).href, w = script(decode(code));
  $('link').textContent = url; $('view').href = url;
  $('preview').replaceChildren(...['cover', 'hello', 'night', 'thanks1', 'thanks2', 'note', 'last'].map((k) => Object.assign(document.createElement('li'), { textContent: w[k].join(' ') })));
}
$('f').addEventListener('input', update); $('f').addEventListener('submit', (e) => e.preventDefault()); update();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('link').textContent); $('copy').textContent = '복사했습니다'; } catch { getSelection().selectAllChildren($('link')); $('copy').textContent = '선택됨, 직접 복사하세요'; } setTimeout(() => ($('copy').textContent = '링크 복사'), 1800); };

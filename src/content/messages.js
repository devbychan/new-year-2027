// Puts the lines of text.json together with the names carried by the link.
import TEXT from './text.json';

const batchim = (s) => { const c = (s.trim().at(-1) || '').charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
const iam = (n) => n + (batchim(n) ? '이에요' : '예요');
const rows = (v) => [v].flat().filter(Boolean);        // one line or a list of lines, both are fine in text.json

export function script({ to, from, note }, { defaultLink = false } = {}) {
  const L = defaultLink ? { ...TEXT['화면 문구'], ...TEXT['기본 링크 전용'] } : TEXT['화면 문구'];
  const who = from ? from.split(/\s*[,·]\s*/).filter(Boolean).join(' · ') : '';
  const sign = who ? [who, L['보내는 사람 이름 뒤']].filter(Boolean).join(' ') : '';
  return {
    cover: [to ? to + '께' : '', ...rows(L['첫 화면'])].filter(Boolean),
    hello: who ? [...(to ? [to + '!'] : rows(L['인사'])), iam(who)] : rows(L['인사']),
    year: rows(L['한 해 사진']), yearHint: L['한 해 사진 안내'], leaf: L['사진첩 버튼'], close: L['사진첩 닫기 버튼'],
    hny: rows(L['불꽃놀이']), thanks1: rows(L['감사 1']), thanks2: rows(L['감사 2']),
    note: note ? note.split('\n') : rows(L['한마디']),
    last: [...rows(L['세배']), sign].filter(Boolean),
    ask: L['질문'], yes: L['질문 버튼 (예)'], no: L['질문 버튼 (아니요)'], dance: rows(L['춤출 때']), end: rows(L['마지막 화면']), sign,
    open: L['첫 화면 버튼'], loading: L['첫 화면 버튼 (준비 중)'], again: L['다시 보기 버튼'], lamps: rows(L['로딩 화면']).join('\n'),
  };
}

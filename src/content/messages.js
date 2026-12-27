// Every line the page can show. Names are never written here: they come from the link.
export const TONES = { p: '부모님 (편한 존댓말)', e: '어른 (격식 있는 존댓말)', f: '친구, 지인 (반말)' };

const batchim = (s) => { const c = (s.trim().at(-1) || '').charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
const iam = { p: (n) => n + (batchim(n) ? '이에요' : '예요'), e: (n) => n + '입니다', f: (n) => n + (batchim(n) ? '이야' : '야') };

const LINES = {
  p: { year: ['2026년,', '이렇게 지냈어요'], cover: '새해 인사가 도착했어요', night: ['2026년의 마지막 밤,', '소원을 빌었어요'], thanks1: ['늘 곁에서', '응원해 주셔서 감사합니다'], thanks2: ['덕분에 지난 한 해도', '든든하고 따뜻했어요'], note: ['새해에도 건강하시고', '행복하시길 바랄게요'], last: '새해 복 많이 받으세요', sign: ' 드림' },
  e: { year: ['2026년,', '이렇게 지냈습니다'], cover: '새해 인사가 도착했습니다', night: ['2026년의 마지막 밤,', '소원을 빌었습니다'], thanks1: ['늘 따뜻하게', '챙겨 주셔서 감사합니다'], thanks2: ['덕분에 지난 한 해도', '든든하고 따뜻했습니다'], note: ['새해에도 건강하시고', '행복하시길 바랍니다'], last: '새해 복 많이 받으세요', sign: ' 올림' },
  f: { year: ['2026년,', '이렇게 지냈어'], cover: '새해 인사가 도착했어', night: ['2026년의 마지막 밤,', '소원을 빌었어'], thanks1: ['지난 한 해도 함께', '웃어줘서 고마워'], thanks2: ['덕분에', '정말 즐거웠어'], note: ['새해에도', '자주 보자'], last: '새해 복 많이 받아', sign: '' },
};

export function script({ tone, to, from, note }) {
  const L = LINES[tone], who = from ? from.split(/\s*[,·]\s*/).filter(Boolean).join(' · ') : '';
  const hi = tone === 'p' ? (to ? to + '!' : '안녕하세요!') : tone === 'e' ? '안녕하세요,' : '안녕!';
  return {
    cover: [to ? to + (tone === 'f' ? '에게' : '께') : '', L.cover].filter(Boolean),
    hello: who ? [hi, iam[tone](who)] : [tone === 'f' ? '안녕!' : '안녕하세요!'],
    year: L.year, night: L.night, hny: ['Happy New Year', '2027'], thanks1: L.thanks1, thanks2: L.thanks2,
    note: note ? note.split('\n') : L.note,
    last: who ? [L.last, who + L.sign] : [L.last],
    ask: '용돈 주기', yes: '예', no: '아니요', end: ['마음만', '받겠습니다'], sign: who ? who + L.sign : '',
  };
}

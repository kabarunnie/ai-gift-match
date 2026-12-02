// AI 선물 궁합 찾기 — 받는 사람의 폰·예산·받는 날·취향을 고르면 AI 기기 선물 4종 중 맞는 것을 골라 주는 체험판.
// 가격·호환·출고는 모두 공식 판매처 화면 기준(2026-12-02 KST 확인). 서버·외부 요청 없음. 제휴 링크 없음.
(function (root) {
  'use strict';
  const CHECKED = '2026-12-02';
  const PRODUCTS = [
    { id: 'buds4', name: '갤럭시 버즈4', short: '버즈4', price: 259000, priceText: '259,000원', priceNote: '삼성닷컴 기준가',
      status: '판매 중', ship: 'now', url: 'https://www.samsung.com/sec/buds/galaxy-buds/galaxy-buds4/', src: '삼성닷컴 버즈 목록·버즈4 페이지',
      pitch: '듣는 동시에 통역해 주는 AI 이어폰', w: { music: 3, travel: 2, busy: 1 } },
    { id: 'buds4pro', name: '갤럭시 버즈4 프로', short: '버즈4 프로', price: 359000, priceText: '359,000원', priceNote: '삼성닷컴 기준가',
      status: '판매 중', ship: 'now', url: 'https://www.samsung.com/sec/buds/', src: '삼성닷컴 버즈 목록',
      pitch: 'AI 통역을 지원하는 버즈4 프로 모델', w: { music: 3, travel: 2, gadget: 1 } },
    { id: 'watch9', name: '갤럭시 워치9', short: '워치9', price: 499000, priceText: '499,000원부터', priceNote: '삼성닷컴 표시가 · 40mm, 44mm는 539,000원',
      status: '판매 중', ship: 'now', url: 'https://www.samsung.com/sec/watches/all-watches/', src: '삼성닷컴 워치 목록·워치9 페이지',
      pitch: '손목을 들고 Gemini에게 묻는 워치', w: { health: 3, busy: 2, gadget: 2 } },
    { id: 'glasses', name: '젠틀몬스터 AI 안경', short: 'AI 안경', price: 650000, priceText: '650,000~700,000원', priceNote: '젠틀몬스터 공식 스토어 · 모델별, VAT 포함',
      status: '2차 프리오더 · 모델별 순차 출고(대부분 1~3월)', ship: 'later', url: 'https://www.gentlemonster.com/kr/ko/category/sunglasses/intelligent-eyewear', src: '젠틀몬스터 공식 스토어·삼성전자 뉴스룸',
      pitch: '눈앞의 것을 제미나이에게 묻는 안경', w: { fashion: 3, gadget: 3, travel: 2 } },
  ];
  const PHONES = { galaxy: '갤럭시', pixel: '픽셀', iphone: '아이폰', android: '다른 안드로이드 폰', unknown: '모르겠어요' };
  const LIKES = { music: '음악·출퇴근', health: '운동·잠', travel: '여행·외국어', fashion: '안경·패션', gadget: '새 기기 좋아함', busy: '일정이 바쁨' };
  const WHY = { music: '이어폰으로 음악을 자주 들어요', health: '운동·잠을 챙기는 사람이에요', travel: '여행·외국어에 관심이 많아요', fashion: '안경·패션에 관심이 많아요', gadget: '새 기기를 좋아해요', busy: '일정이 바빠 손이 모자라요' };
  const BUDGETS = [300000, 400000, 550000, 700000];

  // 호환: full(AI 기능 됨) · cond(조건 있음) · part(일부만) · no(안 됨) · ask(폰 확인 필요)
  function compat(id, phone) {
    if (phone === 'unknown') return { lv: 'ask', note: '받는 사람 폰에 따라 되는 기능이 달라요. 먼저 넌지시 물어보세요' };
    if (id === 'buds4' || id === 'buds4pro') {
      if (phone === 'galaxy') return { lv: 'full', note: '통역은 One UI 6.1.1 이상 Galaxy AI 폰에서 돼요' };
      return { lv: 'part', note: phone === 'iphone' ? '블루투스로 음악은 들을 수 있지만, 갤럭시 웨어러블 앱은 iOS를 지원하지 않고 AI 통역도 안 돼요'
        : '블루투스로 음악은 들을 수 있지만, AI 통역은 Galaxy AI 폰에서만 돼요' };
    }
    if (id === 'watch9') {
      if (phone === 'galaxy') return { lv: 'full', note: '갤럭시 폰과 함께 쓰면 돼요' };
      if (phone === 'iphone') return { lv: 'no', note: '아이폰(iOS)과의 연결은 지원하지 않아요' };
      return { lv: 'part', note: '다른 Android 폰과도 쓸 수 있지만, 기능에 따라 필요한 앱이 달라요' };
    }
    if (id === 'glasses') {
      if (phone === 'galaxy') return { lv: 'cond', note: '갤럭시 S·S FE·Z 시리즈(One UI 9.0 이상)와 호환돼요' };
      if (phone === 'pixel') return { lv: 'cond', note: '픽셀 7 이후 모델(Android 17 Q3 이상)과 호환돼요' };
      if (phone === 'iphone') return { lv: 'cond', note: '아이폰 13 이후·메모리 6GB 이상·iOS 26.6 이상만 돼요. iOS용 Glasses 앱은 「출시 예정」 표기예요' };
      return { lv: 'no', note: '공식 호환 목록은 갤럭시·픽셀·아이폰뿐이에요' };
    }
    return { lv: 'no', note: '' };
  }

  // q = { phone, budget, when: 'before'|'later', adult: 'yes'|'no'|'unknown', likes: [..] }
  function recommend(q) {
    const likes = q.likes || [];
    const out = PRODUCTS.map(p => {
      const c = compat(p.id, q.phone), why = [], cut = [];
      let s = 0;
      likes.forEach(k => { if (p.w[k]) { s += p.w[k]; why.push(WHY[k]); } });
      s += { full: 4, cond: 2, part: 1, ask: 1, no: 0 }[c.lv];
      if (p.price > q.budget) cut.push(`예산(${(q.budget / 10000)}만 원)보다 비싸요`);
      if (c.lv === 'no') cut.push(c.note);
      if (p.ship === 'later' && q.when === 'before') cut.push('공식 스토어 출고가 대부분 1~3월이라 크리스마스 전엔 어려울 수 있어요');
      if (p.id === 'glasses' && q.adult === 'no') cut.push('만 18세 이상만 쓸 수 있어요');
      const checks = [c.note];
      if (p.id === 'glasses') {
        if (q.adult !== 'yes') checks.push('만 18세 이상·본인 구글 계정이 있어야 설정할 수 있어요');
        if (q.when !== 'before') checks.push('지금은 2차 프리오더예요. 모델마다 출고일이 달라요');
      }
      if (p.ship === 'now' && q.when === 'before') why.push('지금 판매 중이에요');
      return { id: p.id, p, score: s, lv: c.lv, why, cut, checks, ok: cut.length === 0 };
    });
    out.sort((a, b) => (b.ok - a.ok) || (b.score - a.score) || (a.p.price - b.p.price));
    const pick = out[0].ok ? out[0] : null;
    return { pick, list: out, stars: pick ? Math.max(1, Math.min(5, Math.round(pick.score / 2))) : 0 };
  }

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function wrap(t, n) { const w = String(t).split(' '), L = []; let c = ''; w.forEach(x => { if ((c + ' ' + x).trim().length > n) { if (c) L.push(c); c = x; } else c = (c + ' ' + x).trim(); }); if (c) L.push(c); return L; }
  function toCardSVG(r, opt) {
    opt = opt || {};
    const C = { bg: '#F6ECE1', paper: '#FFFBF6', ink: '#1A1917', mut: '#6A6158', coral: '#C9644C', ct: '#A94832', line: '#D6C4B0', rule: '#E8DACB', tint: '#FBEAE2', sage: '#6F8F72', sageT: '#E4EDE3', ochre: '#B68A3E' };
    const F = "Pretendard, 'Noto Sans KR', 'Noto Sans CJK KR', 'Apple SD Gothic Neo', sans-serif";
    const T = (x, y, t, sz, w, fill, anchor) => `<text x="${x}" y="${y}" font-family="${F}" font-size="${sz}" font-weight="${w}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(t)}</text>`;
    const to = String(opt.to || '소중한 사람').slice(0, 10), from = String(opt.from || '').slice(0, 10), o = [];
    o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">`);
    o.push(`<rect width="1080" height="1350" fill="${C.bg}"/><rect x="72" y="72" width="936" height="1206" rx="32" fill="${C.paper}" stroke="${C.line}" stroke-width="3"/>`);
    // 리본(세로·가로 띠 + 매듭) — 코랄 단색
    o.push(`<rect x="852" y="72" width="40" height="1206" fill="${C.tint}"/><rect x="72" y="214" width="936" height="0" fill="none"/>`);
    o.push(`<circle cx="852" cy="150" r="34" fill="none" stroke="${C.coral}" stroke-width="12"/><circle cx="912" cy="150" r="34" fill="none" stroke="${C.coral}" stroke-width="12"/><circle cx="882" cy="152" r="16" fill="${C.ct}"/>`);
    [[36, 300], [1044, 520], [36, 900], [1044, 1110], [560, 36]].forEach(([x, y]) => o.push(`<circle cx="${x}" cy="${y}" r="7" fill="${C.sage}" opacity="0.55"/>`));
    o.push(T(124, 160, `To. ${to}`, 44, 800, C.ct));
    o.push(T(124, 222, '산타가 고른 AI 선물', 34, 700, C.mut));
    if (!r.pick) {
      o.push(T(124, 380, '이번엔 AI 기기 말고', 64, 800, C.ink)); o.push(T(124, 466, '다른 선물이 좋아요', 64, 800, C.ink));
      o.push(T(124, 560, '고른 조건에 맞는 AI 기기가 없었어요', 34, 600, C.mut));
    } else {
      const p = r.pick.p, nm = wrap(p.name, 11);
      nm.forEach((l, i) => o.push(T(124, 362 + i * 92, l, 80, 800, C.ink)));
      let y = 362 + (nm.length - 1) * 92;
      o.push(`<rect x="124" y="${y + 30}" width="${Math.min(690, 66 * [...nm[nm.length - 1]].length)}" height="8" fill="${C.coral}"/>`);
      y += 92; wrap(p.pitch, 26).slice(0, 2).forEach(l => { o.push(T(124, y, l, 30, 600, C.mut)); y += 42; });
      y += 34; o.push(T(124, y, p.priceText, 52, 800, C.ct)); o.push(T(124, y + 46, p.priceNote, 28, 500, C.mut));
      y += 112; o.push(T(124, y, '궁합', 30, 700, C.mut)); for (let i = 0; i < 5; i++) o.push(`<circle cx="${214 + i * 44}" cy="${y - 10}" r="15" fill="${i < r.stars ? C.coral : C.rule}"/>`);
      o.push(T(452, y, '이 페이지 규칙으로 센 점수', 24, 500, C.mut));
      y += 60; o.push(`<rect x="112" y="${y}" width="712" height="${2 + 0}" fill="${C.rule}"/>`); y += 58;
      o.push(T(124, y, '고른 이유', 30, 800, C.sage)); y += 52;
      const why = (r.pick.why.length ? r.pick.why : [p.pitch]).slice(0, 2);
      why.forEach(t => { wrap('· ' + t, 22).slice(0, 2).forEach(l => { o.push(T(124, y, l, 32, 600, C.ink)); y += 46; }); });
      y += 20; o.push(T(124, y, '선물 전에 확인', 30, 800, C.ochre)); y += 52;
      wrap('· ' + r.pick.checks[0], 24).slice(0, 3).forEach(l => { o.push(T(124, y, l, 30, 500, C.ink)); y += 44; });
    }
    if (from) o.push(T(124, 1150, `From. ${from}`, 36, 700, C.ct));
    o.push(T(124, 1226, `${opt.sample ? '예시 입력으로 만든 카드 · ' : ''}가격: 공식 판매처 표시가(12/2 확인) · AI머니 체험판`, 24, 500, C.mut));
    o.push(`</svg>`);
    return o.join('');
  }
  const SAMPLE = { phone: 'galaxy', budget: 400000, when: 'before', adult: 'yes', likes: ['music', 'travel'], to: '여행 좋아하는 언니', from: '동생' };
  const K = { CHECKED, PRODUCTS, PHONES, LIKES, WHY, BUDGETS, compat, recommend, toCardSVG, SAMPLE, wrap };
  if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.K = K;
})(typeof window !== 'undefined' ? window : globalThis);

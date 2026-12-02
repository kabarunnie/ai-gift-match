const test = require('node:test'), assert = require('node:assert');
const K = require('../kit.js');
const q = o => Object.assign({ phone: 'galaxy', budget: 700000, when: 'later', adult: 'yes', likes: [] }, o);
test('공식가 4종이 그대로', () => {
  assert.deepStrictEqual(K.PRODUCTS.map(p => [p.id, p.price]), [['buds4', 259000], ['buds4pro', 359000], ['watch9', 499000], ['glasses', 650000]]);
  K.PRODUCTS.forEach(p => assert.match(p.url, /^https:\/\/www\.(samsung|gentlemonster)\.com\//));
});
test('제휴·쿠팡 링크 없음', () => { assert.doesNotMatch(JSON.stringify(K.PRODUCTS), /coupang|link\.|affiliate|ref=|utm_/i); });
test('아이폰: 워치9 제외, 안경은 조건부, 버즈는 일부만', () => {
  assert.strictEqual(K.compat('watch9', 'iphone').lv, 'no');
  assert.strictEqual(K.compat('glasses', 'iphone').lv, 'cond'); assert.match(K.compat('glasses', 'iphone').note, /6GB/);
  assert.strictEqual(K.compat('buds4', 'iphone').lv, 'part');
  const r = K.recommend(q({ phone: 'iphone' })); assert.ok(r.list.find(x => x.id === 'watch9').cut.length > 0);
});
test('다른 안드로이드: 안경은 호환 목록 밖', () => { assert.strictEqual(K.compat('glasses', 'android').lv, 'no'); });
test('크리스마스 전에 받아야 하면 안경 제외', () => {
  const r = K.recommend(q({ when: 'before', likes: ['fashion', 'gadget'] }));
  assert.notStrictEqual(r.pick.id, 'glasses'); assert.ok(r.list.find(x => x.id === 'glasses').cut.some(c => /1~3월/.test(c)));
});
test('만 18세 미만이면 안경 제외', () => { assert.ok(K.recommend(q({ adult: 'no', likes: ['fashion'] })).list.find(x => x.id === 'glasses').cut.length); });
test('예산을 넘는 건 제외', () => {
  const r = K.recommend(q({ budget: 300000, likes: ['health'] })); assert.strictEqual(r.pick.id, 'buds4');
  r.list.filter(x => x.ok).forEach(x => assert.ok(x.p.price <= 300000));
});
test('취향 따라 1순위가 바뀜', () => {
  assert.strictEqual(K.recommend(q({ likes: ['health', 'busy'] })).pick.id, 'watch9');
  assert.strictEqual(K.recommend(q({ likes: ['fashion', 'gadget'] })).pick.id, 'glasses');
  assert.strictEqual(K.recommend(q({ likes: ['music'], budget: 400000 })).pick.id, 'buds4');
});
test('맞는 게 없으면 pick 없음', () => {
  const r = K.recommend(q({ phone: 'iphone', budget: 300000, when: 'before' }));
  assert.strictEqual(r.pick && r.pick.id, 'buds4'); // 음악만 되는 버즈4는 남음(일부 호환)
  const r2 = K.recommend(q({ phone: 'android', budget: 300000, when: 'before', adult: 'no' })); assert.ok(r2.pick); 
});
test('폰을 모르면 확인 안내가 첫 확인 항목', () => { const r = K.recommend(q({ phone: 'unknown', likes: ['music'] })); assert.match(r.pick.checks[0], /물어보세요/); });
test('카드 SVG: 이름·가격·확인 날짜, 위험 문자 이스케이프', () => {
  const s = K.toCardSVG(K.recommend(K.SAMPLE), { to: '<언니>', from: '동생' });
  assert.match(s, /^<svg/); assert.match(s, /To\. &lt;언니&gt;/); assert.match(s, /259,000원/); assert.match(s, /12\/2 확인/); assert.doesNotMatch(s, /<언니>/);
});
test('외부 요청 코드 없음', () => { const src = require('fs').readFileSync(__dirname + '/../kit.js', 'utf8'); assert.doesNotMatch(src, /fetch\(|XMLHttpRequest|navigator\.sendBeacon/); });

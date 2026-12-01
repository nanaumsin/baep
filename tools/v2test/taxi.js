/* 택시 부르기 연습(taxi.html) 연결 점검: 단독으로 열기, 혼자 연습 탭·홈 타일에서 앱 안으로 열기, 결과 메시지 → 숙지도 */
const L = require('./lib'); const { A, sleep, check } = L;
const shot = (p, n) => p.screenshot({ path: `/home/claude/shots/taxi-${n}.png` });
(async () => {
  await L.start('/home/claude/baep/web');
  /* 1. 단독 */
  {
    const { c, p } = await L.ctx('taxi-solo');
    const own = []; p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) own.push(m.text()); });
    p.on('pageerror', e => own.push(e.message));
    await p.goto(L.ROOT + '/taxi.html?mode=practice&big=1'); await sleep(2500);
    const info = await p.evaluate(() => ({ key: CONFIG.KAKAO_JS_KEY, api: CONFIG.ROUTE_API, svg: !!document.querySelector('svg'), notice: document.body.innerText.includes('진짜로 호출·결제되지 않아요') }));
    check('taxi.html standalone: map key set, local route api, SVG fallback offline, notice', /^[0-9a-f]{32}$/.test(info.key) && info.api === 'https://baep.bc0521.workers.dev/route' && info.svg && info.notice, info);
    check('taxi.html standalone: no own-code console errors', own.length === 0, own);
    await shot(p, 'standalone'); await c.close();
  }
  /* 2. 앱 안에서 */
  const { c, p } = await L.ctx('taxi-app');
  await p.goto(L.ROOT + '/index.html'); await sleep(900);
  await A(p, 'spl-go'); await p.fill('#lg-id', 'baeum'); await p.fill('#lg-pw', '1234'); await A(p, 'login'); await sleep(900);
  await p.evaluate(() => { if (!S.paid) A.demo(); S.screen = 'home'; render(); }); await sleep(500);
  const paid = await p.evaluate(() => S.paid); check('demo mentee is paid', paid, paid);
  // 홈 타일
  await A(p, 'practice', 'taxi-m'); await sleep(1500);
  let src = await p.evaluate(() => { const f = document.querySelector('.pxo.tx iframe'); return f && f.getAttribute('src'); });
  check('home tile opens taxi.html overlay (mode=practice, home, tutor?)', src && src.startsWith('taxi.html?') && /mode=practice/.test(src) && /home=37\.256%2C127\.0665/.test(src), src);
  await shot(p, 'home-tile');
  await A(p, 'tx-exit'); check('나가기 closes overlay', !(await p.evaluate(() => !!document.querySelector('.pxo'))));
  // 혼자 연습 탭, 큰 글씨, 자유 연습 → test
  await p.evaluate(() => { S.big = true; S.screen = 'practice'; render(); }); await sleep(400);
  await A(p, 'practice', 'taxi-f'); await sleep(2000);
  src = await p.evaluate(() => document.querySelector('.pxo.tx iframe').getAttribute('src'));
  check('혼자 연습 tab opens taxi.html (mode=test, big=1)', /mode=test/.test(src) && /big=1/.test(src) && !/dest=/.test(src), src);
  const fr = p.frames().find(f => f.url().includes('taxi.html'));
  check('iframe loaded taxi.html', !!fr && await fr.evaluate(() => typeof CONFIG === 'object' && PARAMS.big === true));
  await shot(p, 'practice-tab');
  // 가짜 결과를 iframe에서 보내요 (부모 주소 확인이 실제로 통과하는지도 같이 봐요)
  const before = await p.evaluate(() => JSON.parse(JSON.stringify(S.skills.taxi)));
  const accepts = await fr.evaluate(() => parentAccepts());
  check('taxi.html accepts app as host (same origin)', accepts);
  await fr.evaluate(() => postToHost({ type: 'baepu:practice-result', kind: 'taxi', mode: 'test', success: true, solo: true, score: 95,
    steps: { search: { ok: true }, fare: { ok: true }, origin: { ok: true }, car: { ok: true } }, finishedAt: new Date().toISOString() }));
  await sleep(800);
  const after = await p.evaluate(() => ({ sk: S.skills.taxi, ov: !!document.querySelector('.pxo') }));
  check('result message updates taxi skill and closes overlay', !after.ov && after.sk.score > before.score && Object.values(after.sk.steps).every(Boolean) && after.sk.last === '오늘 혼자 연습', { before, after });
  await shot(p, 'after-result');
  // 다른 곳에서 온 가짜 메시지는 무시
  await A(p, 'practice', 'taxi-m'); await sleep(1200);
  await p.evaluate(() => postMessage({ type: 'baepu:practice-result', kind: 'taxi', success: true, score: 100 }, '*')); await sleep(400);
  check('message not from the iframe is ignored', await p.evaluate(() => !!document.querySelector('.pxo.tx')));
  // 중간에 그만두기 → 결과 + 나가기
  const fr2 = p.frames().find(f => f.url().includes('taxi.html'));
  await fr2.evaluate(() => { reportStop(); exitNow(); }); await sleep(600);
  check('stop (result success:false + exit) closes overlay', await p.evaluate(() => !document.querySelector('.pxo') && /멈춤/.test(S.skills.taxi.last)));
  // 잠금: 결제 전에는 안 열려요
  await p.evaluate(() => { S.paid = false; S.screen = 'practice'; render(); }); await sleep(300);
  await p.evaluate(() => A.practice('taxi-m')); await sleep(400);
  check('locked when unpaid', await p.evaluate(() => !document.querySelector('.pxo')));
  // 문자 링크
  await p.evaluate(() => { S.paid = true; A['sms-practice'](); }); await sleep(800);
  check('sms-practice opens taxi overlay', await p.evaluate(() => !!document.querySelector('.pxo.tx')));
  await L.stop();
  const fails = L.results.filter(r => !r.ok).length;
  console.log('ERRORS', JSON.stringify(L.errors.filter(e => !/Failed to load resource|ERR_/.test(e)), null, 1));
  console.log(`taxi: ${L.results.length - fails} pass, ${fails} fail`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); L.stop(); process.exit(1); });

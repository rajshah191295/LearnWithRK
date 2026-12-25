/* Python Deep Dive track: Real world lessons (level 'pro'): a late nightly batch, a rate-limited partner API,
 * and adding types to a legacy codebase.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one draw(a, k) per lesson, so jumping lands on the same
 * picture as playback. Every class and id starts with tpythondeep- (shared pieces in core.css).
 * All companies (Hoshizora Mart, Kaze Logistics, Minato Systems), people and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpythondeep-';
  var TONES = 'gray blue green red amber purple';
  var kit = function (pre) {
    var all = [];
    var full = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return P + pre + x; }).join(' '); };
    return {
      id: function (s) { return P + pre + s; },
      box: function (id, x, y, html, o) {
        o = o || {}; all.push(P + pre + id);
        return I(P + pre + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (id, d) { all.push(P + pre + id); return wire(P + pre + id, d, { cls: 'drawn hidden' }); },
      paint: function (a, shown) {
        var on = full(shown).split(' ').filter(Boolean);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      },
      tone: function (a, s, t) { a.rm(full(s), TONES); if (t) a.add(full(s), t); },
      cls: function (a, s, c, on) { if (on) a.add(full(s), c); else a.rm(full(s), c); }
    };
  };
  var steps = function (draw, list) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { draw(a, k); } };
    });
  };
  var S = [];

  /* ======================= 10. The nightly batch that ran late ======================= */
  (function () {
    var L = kit('bi-');
    var START = 60, OPEN = 360, N0 = 200000, N1 = 800000, T0 = 20, FIXED = 6;
    var GROW = N1 / N0, T_LIN = T0 * GROW, T_QUAD = T0 * GROW * GROW;
    var END = START + T_QUAD, LATE = END - OPEN, WINDOW = OPEN - START, ALERT = 0.8 * WINDOW;
    if (GROW !== 4 || T_LIN !== 80 || T_QUAD !== 320 || END !== 380 || LATE !== 20 || WINDOW !== 300 || ALERT !== 240) throw new Error('py-batch-incident: data');
    var X0 = 40, PXM = 1.7;                     /* 00:00 at x=40, 1.7 px per minute (07:00 = 754) */
    var X = function (m) { return X0 + m * PXM; };
    var hhmm = function (m) { var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
    if (hhmm(END) !== '06:20' || hhmm(START + ALERT) !== '05:00') throw new Error('py-batch-incident: clock');
    var html = svg(L.wire('open', 'M ' + X(OPEN) + ' 34 L ' + X(OPEN) + ' 150') + L.wire('alert', 'M ' + X(START + ALERT) + ' 34 L ' + X(START + ALERT) + ' 150')) +
      L.box('win', X(START), 40, '<span class="region-l">バッチの時間枠 01:00–06:00</span>', { w: WINDOW * PXM, h: 104, cls: 'region' }) +
      L.box('ax', X0, 152, [0, 1, 2, 3, 4, 5, 6, 7].map(function (h) { return '<span style="left:' + (h * 60 * PXM) + 'px">' + (h < 10 ? '0' : '') + h + ':00</span>'; }).join(''), { w: 7 * 60 * PXM, h: 20, cls: 'tpythondeep-axis' }) +
      L.box('ol', X(OPEN) + 4, 14, '開店', { cls: 'label' }) +
      L.box('al', X(START + ALERT) - 76, 14, '80% でアラート', { cls: 'label' }) +
      L.box('ghost', X(START), 106, '線形の見込み：80 分', { w: T_LIN * PXM, cls: 'tpythondeep-blk gray' }) +
      L.box('bar', X(START), 70, '20 分', { w: T0 * PXM, cls: 'tpythondeep-blk blue' }) +
      L.box('fl', X(START + FIXED) + 8, 76, '<b>6 分</b> · 01:06 に終了', { cls: 'label' }) +
      L.box('c0', 20, 196, '<div class="hd">会員数</div><div class="field"><i>昨年</i><b>200,000</b></div><div class="field"><i>キャンペーン後</i><b>800,000</b></div>', { w: 240, cls: 'card blue tpythondeep-card' }) +
      L.box('c1', 280, 196, '<div class="hd">プロファイル（本番データのコピー）</div><div class="field"><i>m.id in done</i><b>97%</b></div><div class="field"><i>grant()</i><b>3%</b></div>', { w: 240, cls: 'card red tpythondeep-card' }) +
      L.box('c2', 540, 196, '<div class="hd">二乗の増え方</div><div class="field"><i>データ</i><b>× 4</b></div><div class="field"><i>時間</i><b>× 4² = × 16</b></div>', { w: 240, cls: 'card amber tpythondeep-card' }) +
      L.box('pm', 280, 196, '<div class="hd">再発防止策</div><div class="tpythondeep-chips"><span class="chip green">本番規模でテスト</span><span class="chip blue">実行時間の推移グラフ</span><span class="chip amber">80% アラート</span><span class="chip purple">レビュー：ループ内でリスト判定しない</span></div>', { w: 500, cls: 'card green tpythondeep-card' }) +
      L.box('nt', 20, 316, '–', { w: 760, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>明日のデータ量でテストし、期限の後ではなく前に警告する</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'バッチは 01:00 に始まります。店舗は 06:00 に開き、レジには新しいポイント残高が表示されなければなりません。',
      1: 'キャンペーンで会員が 4 倍になりました。ジョブが線形なら約 80 分で、まだ大丈夫なはずでした。',
      2: '実際は 320 分かかり、<b>06:20</b> に終わりました。20 分間、レジには前日の残高が表示されました。',
      3: '本番データのコピーでプロファイル：時間のほぼすべてが <code>m.id in done</code> の確認でした。',
      4: 'ループの中のリストの所属判定は二乗の計算量です：データが 4× なら時間は 16× です。',
      5: 'set にすると同じ処理が <b>6 分</b>（コピーで計測）で終わり、01:06 に完了します。',
      6: '05:00（時間枠の 80%）にまだ動いていたら、対応する時間があるうちにオンコールのエンジニアを呼び出します。',
      7: '日本の顧客は修正だけでなく、根本原因と再発防止策を書いた報告書を求めることがよくあります。'
    };
    var draw = function (a, k) {
      var on = 'win ax open ol bar nt';
      if (k === 1) on += ' ghost';
      if (k >= 1 && k <= 4) on += ' c0';
      if (k >= 3 && k <= 4) on += ' c1';
      if (k === 4) on += ' c2';
      if (k >= 5) on += ' fl';
      if (k >= 6) on += ' alert al';
      if (k >= 7) on += ' pm';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var w = k === 0 || k === 1 ? T0 : k >= 5 ? FIXED : T_QUAD;
      a.css(L.id('bar'), 'width', (w * PXM) + 'px');
      a.text(L.id('bar'), k === 0 || k === 1 ? '20 分' : k >= 5 ? '' : '320 分 · 06:20 に終了');
      L.tone(a, 'bar', k >= 5 ? 'green' : k >= 2 ? 'red' : 'blue');
      L.cls(a, 'c1', 'glow', k === 3);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 || k === 3 ? 'red' : k === 5 ? 'green' : k === 4 || k === 6 ? 'amber' : 'blue');
    };
    S.push({
      level: 'pro', id: 'py-batch-incident', title: 'インシデント：夜間バッチが遅れた', pillar: 'インシデント', file: 'points_batch.py',
      tag: '架空の小売チェーンのポイントバッチが、会員数が 4× になった後に開店時刻に間に合いませんでした。<b>プロファイル</b>、<b>set</b>、<b>実行時間のアラート</b>で根本から解決しました。',
      code: [
        '# Hoshizora Mart points batch (fictional)',
        '# runs 01:00, must finish by 06:00',
        'def run(members, purchases):',
        '    done = []                # BUG: list',
        '    for m in members:',
        '        if m.id in done:     # scans list',
        '            continue',
        '        done.append(m.id)',
        '        grant(m, purchases[m.id])',
        '',
        '# 200,000 members: 20 min',
        '# 800,000 members: 20 x 4**2 = 320 min',
        '',
        'def run(members, purchases):',
        '    done: set[str] = set()   # O(1) avg',
        '    for m in members:',
        '        if m.id in done:',
        '            continue',
        '        done.add(m.id)',
        '        grant(m, purchases[m.id])',
        '',
        '# guard: alert at 80% of the window',
        'WINDOW_MIN = 300',
        'if elapsed_min > 0.8 * WINDOW_MIN:',
        '    page_on_call("points batch at risk")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 10], 'ほしぞらマート（架空）は <b>01:00</b> にポイントバッチを実行します。<b>06:00</b> の開店前に終わらなければなりません。昨年は 20 分でした。', 3800],
        [[10, 11], '春のキャンペーンで会員が 200,000 人から <b>800,000</b> 人に増えました。誰も心配しませんでした。データが 4 倍なら 80 分くらいだろう、と。', 3800],
        [[11], 'バッチは <b>320 分</b>かかり、06:20 に終わりました。レジで古いポイント残高を見たお客さまから苦情が出ました。', 3800],
        [[2, 3, 4, 5, 6, 7, 8], 'チームは<b>本番データのコピー</b>でジョブをプロファイルしました。時間のほぼすべてが 1 行に集中していました：<b>m.id in done</b>。', 3800],
        [[3, 5, 11], '<b>done</b> はリストなので、確認のたびにそれまでのすべてを走査します。仕事は n² で増えます：会員が 4× なら時間は <b>16×</b> です。', 4000],
        [[13, 14, 15, 16, 17, 18, 19], '修正は 1 行、<b>set</b> です。同じ 800,000 人が <b>6 分</b>で終わり、また grant() が一番大きなコストになりました。', 3800],
        [[21, 22, 23, 24], '次への備え：300 分の時間枠の 80%（05:00）でまだ動いていたら、オンコールのエンジニアを呼び出します。', 3800],
        [[21], '誰も責めない振り返りで<b>再発防止策</b>をまとめます：本番規模でのテスト、毎晩の実行時間のグラフ化、アラートの維持、レビュールールの追加です。', 4000],
        [[14, 23], '原因を直し、それを見つけられたはずのテストとアラートも加える。', 3400]
      ])
    });
  })();

  /* ======================= 11. Calling a partner API politely ======================= */
  (function () {
    var L = kit('rl-');
    var N = 1200, T = 0.4, C = 5, BACK = [0.5, 1, 2];
    var SEQ = Math.round(N * T), PAR = Math.round(N / C * T * 10) / 10;
    var BACKSUM = BACK.reduce(function (s, v) { return s + v; }, 0);
    if (SEQ !== 480 || PAR !== 96 || BACKSUM !== 3.5 || BACK.join() !== [0, 1, 2].map(function (k) { return 0.5 * Math.pow(2, k); }).join()) throw new Error('py-rate-limit-client: data');
    var SKU = ['SKU-0001', 'SKU-0002', 'SKU-0003', 'SKU-0004', 'SKU-0005', 'SKU-0006', 'SKU-0007'];
    var SY = function (i) { return 30 + i * 46; };
    var html = svg([0, 1, 2, 3, 4].map(function (i) { return L.wire('w' + i, 'M 450 ' + (SY(i) + 17) + ' L 560 ' + (SY(i) + 17)); }).join('')) +
      L.box('ql', 20, 6, 'キュー：1,200 SKU', { cls: 'label' }) +
      SKU.map(function (s, i) { return L.box('q' + i, 20, 30 + i * 36, s, { w: 120, h: 30, cls: 'tpythondeep-row gray tpythondeep-flow' }); }).join('') +
      L.box('sl', 180, 6, '処理中', { cls: 'label' }) +
      [0, 1, 2, 3, 4].map(function (i) { return L.box('s' + i, 180, SY(i), '<span>枠 ' + (i + 1) + '</span><span id="' + L.id('s' + i + 'v') + '">–</span>', { w: 270, h: 34, cls: 'tpythondeep-row gray' }); }).join('') +
      L.box('api', 560, 30, '<div class="hd">Kaze Logistics API</div><div class="tpythondeep-small">架空のパートナー · 同時に最大 5 リクエスト · 各約 0.4 s</div>' +
        '<div class="field"><i>応答</i><b id="' + L.id('apiv') + '">200 OK</b></div>', { w: 220, cls: 'card purple tpythondeep-card' }) +
      L.box('m', 560, 170, '<div class="field"><i>1 件ずつ</i><b>480 s</b></div><div class="field" id="' + L.id('mp') + '"><i>同時に 5 件</i><b>96 s</b></div>', { w: 220, cls: 'card blue tpythondeep-card' }) +
      L.box('bk', 180, 268, '<span class="tpythondeep-k">リトライの待ち：</span> <span class="chip amber">0.5 s</span> <span class="chip amber">1 s</span> <span class="chip amber">2 s</span> <span class="chip gray">+ ジッター</span>', { w: 600, cls: 'tpythondeep-chips' }) +
      L.box('nt', 180, 310, '–', { w: 600, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>パートナーの制限を守る：同時実行に上限、429 では引き下がり、諦めるときははっきりと</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: '毎晩 1,200 件の在庫数を取得しなければなりません。契約で許されるのは<b>同時に 5 リクエスト</b>まで。超えると HTTP 429 が返ります。',
      1: '1 件ずつ：1,200 × 0.4 s = <b>480 s</b>。安全ですが、使う枠は常に 1 つだけです。',
      2: '1,200 件すべてを一度に gather()：パートナーは <b>429 Too Many Requests</b> を返し、キーをブロックするかもしれません。',
      3: '<code>Semaphore(5)</code> は一度に 5 件だけを通します：1,200 ÷ 5 × 0.4 s = <b>96 s</b>。',
      4: '制限はほかのクライアントと共有なので、429 はまだ起こりえます。0.5 s、次に 1 s、次に 2 s 待つ：指数バックオフです。',
      5: 'サーバーが <code>Retry-After</code> を送ってきたら、それに従います。ランダムなジッターで、全クライアントが同じ瞬間にリトライするのを防ぎます。',
      6: 'すべてのリクエストにタイムアウト、4xx/5xx には raise_for_status()、3 回試してだめなら明確なエラー：失敗は目立たせます。',
      7: '制限と夜間の時間枠はパートナーと書面で合意し、月次報告のために 429 の件数を記録します。'
    };
    var draw = function (a, k) {
      var on = 'ql q0 q1 q2 q3 q4 q5 q6 sl s0 s1 s2 s3 s4 api nt';
      if (k >= 1) on += ' m';
      if (k >= 1) on += ' w0';
      if (k >= 2) on += ' w1 w2 w3 w4';
      if (k >= 4) on += ' bk';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      var inflight = k === 0 ? 0 : k === 1 ? 1 : 5;
      [0, 1, 2, 3, 4].forEach(function (i) {
        var busy = i < inflight;
        var v = !busy ? '空き' : k === 2 ? '429 ×240' : k === 4 && i === 2 ? '429 → 0.5 s 待つ' : SKU[i] + ' · 0.4 s';
        a.text(L.id('s' + i + 'v'), v);
        L.tone(a, 's' + i, !busy ? 'gray' : k === 2 ? 'red' : k === 4 && i === 2 ? 'amber' : 'green');
      });
      SKU.forEach(function (s, i) { L.cls(a, 'q' + i, 'dim', i < inflight); });
      a.text(L.id('apiv'), k === 2 ? '429 Too Many Requests' : k === 4 ? 'ほぼ 200、429 が 1 件' : '200 OK');
      L.tone(a, 'api', k === 2 ? 'red' : 'purple');
      L.cls(a, 'mp', 'dim', k < 3);
      L.cls(a, 'm', 'glow', k === 3);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 2 ? 'red' : k === 3 ? 'green' : k === 4 || k === 5 ? 'amber' : 'blue');
    };
    S.push({
      level: 'pro', id: 'py-rate-limit-client', title: 'パートナー API を礼儀正しく呼ぶ', pillar: '連携', file: 'sync_stock.py',
      tag: '夜間の在庫同期では、パートナー API を<b>レート制限</b>を破らずに 1,200 回呼ぶ必要があります。<b>セマフォ</b>が同時実行数を抑え、<b>ジッター付きバックオフ</b>が HTTP 429 に対処します。',
      code: [
        'import asyncio, random',
        'import httpx',
        '',
        'BASE = "https://api.kaze.example"',
        'LIMIT = asyncio.Semaphore(5)  # contract',
        '',
        'async def get_stock(c, sku: str) -> dict:',
        '    for attempt in range(3):',
        '        async with LIMIT:',
        '            r = await c.get(f"/stock/{sku}")',
        '        if r.status_code != 429:',
        '            r.raise_for_status()',
        '            return r.json()',
        '        wait = 0.5 * 2 ** attempt  # 0.5/1/2',
        '        ra = r.headers.get("Retry-After")',
        '        if ra and ra.isdigit():',
        '            wait = float(ra)',
        '        await asyncio.sleep(',
        '            wait + random.uniform(0, 0.1))',
        '    raise RuntimeError(f"{sku}: gave up")',
        '',
        'async def main(skus: list[str]):',
        '    async with httpx.AsyncClient(',
        '        base_url=BASE, timeout=10.0) as c:',
        '        return await asyncio.gather(',
        '            *(get_stock(c, s) for s in skus))'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[3, 4], 'ある日本の小売業者は毎晩 <b>Kaze Logistics</b>（架空）から在庫を同期します：1,200 SKU。その API が許すのは<b>同時に 5 リクエスト</b>までです。', 3800],
        [[6, 9], 'SKU を 1 件ずつ呼ぶのは礼儀正しいですが遅く、1,200 × 0.4 s = <b>480 秒</b>。許された枠のうち 4 つが使われません。', 3600],
        [[24, 25], '素の <b>gather()</b> は 1,200 件を一度に送ります。パートナーは <b>429 Too Many Requests</b> を返し、乱用が続けばキーをブロックされることもあります。', 3800],
        [[4, 8, 9], '<b>asyncio.Semaphore(5)</b> は一度に 5 件だけを通し、残りは順番を待ちます。1,200 ÷ 5 × 0.4 s = <b>96 秒</b>。', 3800],
        [[10, 13, 17, 18], '制限はほかのクライアントと共有なので、429 が返ってくることはまだあります。<b>指数バックオフ</b>で待ってリトライします：0.5 s、1 s、2 s。', 3800],
        [[14, 15, 16, 18], '応答に秒数の <b>Retry-After</b> があれば従います。少しのランダムな<b>ジッター</b>で、多くのクライアントが一斉にリトライするのを防ぎます。', 3800],
        [[11, 19, 23], 'すべてのリクエストに<b>タイムアウト</b>を付け、ほかのエラーはすぐに送出し、429 が 3 回続いた SKU は止まったままにせず明確なエラーで失敗させます。', 3800],
        [[4], 'コードの外で：制限と時間帯をパートナーと書面で合意し、429 の件数を追跡して問題に早く気づけるようにします。', 3800],
        [[4, 13, 19], '上限を守り、引き下がり、失敗ははっきり伝える。良い API 利用者の 3 つのルールです。', 3400]
      ])
    });
  })();

  /* ======================= 12. Adding types to a legacy codebase ======================= */
  (function () {
    var L = kit('gt-');
    var MODS = ['api', 'billing', 'auth', 'orders', 'stock', 'shipping', 'reports', 'batch', 'admin', 'legacy.pos', 'legacy.points', 'legacy.csv'];
    /* per step: how many modules are strict (green) / checked (blue); the rest are ignored (gray) */
    var STRICT = [0, 0, 2, 2, 2, 4, 6, 9, 9], CHECKED = [0, 9, 7, 7, 7, 5, 6, 3, 3];
    var ERR = [1240, 980, 710, 430, 160];
    var DROP = Math.round(1000 * (ERR[0] - ERR[ERR.length - 1]) / ERR[0]) / 10;
    if (MODS.length !== 12 || DROP !== 87.1 || STRICT.some(function (s, i) { return s + CHECKED[i] > 12; }) || STRICT[7] !== 9) throw new Error('py-gradual-typing: data');
    var html =
      L.box('sit', 20, 14, '<div class="hd">Minato Systems が引き継ぐ</div><div class="tpythondeep-small">60,000 行、型ヒントなし、None や型の間違いによる本番バグが月に約 3 件（架空）。</div>', { w: 300, cls: 'card gray tpythondeep-card' }) +
      MODS.map(function (m, i) {
        return L.box('m' + i, 340 + (i % 4) * 112, 14 + Math.floor(i / 4) * 44, m, { w: 106, h: 36, style: 'padding:0 4px;font-size:11.5px;justify-content:center', cls: 'tpythondeep-row gray tpythondeep-flow' });
      }).join('') +
      L.box('lg', 340, 152, '<span class="chip green">strict</span> <span class="chip blue">チェック</span> <span class="chip gray">当面は無視</span>', { w: 440, cls: 'tpythondeep-chips' }) +
      L.box('ch', 20, 120, '<div class="hd">スプリントごとの mypy エラー</div>' + ERR.map(function (e, i) {
        return '<div class="tpythondeep-bars" style="margin-top:6px"><b>スプリント ' + (i + 1) + '</b><span class="tpythondeep-track"><i id="' + L.id('e' + i) + '"></i></span><em>' + e.toLocaleString('en-US') + '</em></div>';
      }).join(''), { w: 300, cls: 'card amber tpythondeep-card' }) +
      L.box('nt', 340, 200, '–', { w: 440, cls: 'tpythondeep-note blue' }) +
      L.box('moral', 0, 395, '<span>まず境界に型を、ラチェットで数を減らし、決して増やさない</span>', { w: 800, cls: 'moral' });
    var NOTE = {
      0: 'ある顧客の小売システムが新しいベンダーに移ります。一度に全部へ型を付けると、機能開発が何か月も止まってしまいます。',
      1: 'まずデフォルト設定で mypy を始めます。ヒントのない関数の本体はスキップされるので、最初の実行は穏やかです。',
      2: '新しいモジュールや書き直したモジュール（api、billing）は初日から<b>strict</b>。レガシーのモジュールは当面無視します。',
      3: 'まず<b>境界</b>に型を付けます：DB の行、API のペイロード、設定。TypedDict やデータクラスが形を文書化します。',
      4: '<code>check_untyped_defs</code> を有効にすると 1,240 件のエラーが出ます。数が<b>増えたら</b> CI を失敗させる：これがラチェットです。',
      5: 'スプリントごとにエラーを直し、モジュールを格上げします。サードパーティの不足分は types-requests などのスタブパッケージで補います。',
      6: '5 スプリント後：残り 160 件、<b>87.1%</b> 減。ヒントのおかげで新しいチームのコードレビューも速くなりました。',
      7: '顧客への月次報告で、strict なモジュール数（12 のうち 9）、エラーの推移、防げた本番バグを示します。'
    };
    var draw = function (a, k) {
      var on = 'sit nt';
      for (var i = 0; i < MODS.length; i++) on += ' m' + i;
      if (k >= 2) on += ' lg';
      if (k >= 4) on += ' ch';
      if (k >= 8) on += ' moral';
      if (k >= 8) on = on.replace(' nt', '');
      L.paint(a, on);
      MODS.forEach(function (m, i) {
        var t = i < STRICT[k] ? 'green' : i < STRICT[k] + CHECKED[k] ? 'blue' : 'gray';
        L.tone(a, 'm' + i, t);
      });
      var shown = k <= 4 ? 1 : k === 5 ? 3 : 5;
      ERR.forEach(function (e, i) { a.css(L.id('e' + i), 'width', (i < shown ? 100 * e / ERR[0] : 0) + '%'); });
      L.cls(a, 'sit', 'glow', k === 0);
      if (NOTE[k]) a.text(L.id('nt'), NOTE[k]);
      L.tone(a, 'nt', k === 6 ? 'green' : k === 4 ? 'amber' : k === 7 ? 'purple' : 'blue');
    };
    S.push({
      level: 'pro', id: 'py-gradual-typing', title: 'レガシーコードに型を付ける', pillar: 'レガシーコード', file: 'pyproject.toml',
      tag: 'あるベンダーが型のない 60,000 行のシステムを引き継ぎます。大規模な書き直しではなく、<b>モジュールごとに</b>型を付けます：新しいコードは strict、境界から先に、エラー数には CI の<b>ラチェット</b>を。',
      code: [
        '# pyproject.toml (excerpt)',
        '[tool.mypy]',
        'python_version = "3.12"',
        'files = ["src"]',
        'warn_unused_ignores = true',
        '',
        '[[tool.mypy.overrides]]',
        'module = ["billing.*", "api.*"]',
        'strict = true            # new code',
        '',
        '[[tool.mypy.overrides]]',
        'module = ["legacy.*"]',
        'ignore_errors = true     # for now',
        '',
        '# legacy/orders.py: before',
        'def load(order_id):',
        '    return db.fetch_one(SQL, order_id)',
        '',
        '# after: typed at the boundary',
        'class OrderRow(TypedDict):',
        '    id: str',
        '    total_yen: int',
        '',
        'def load(order_id: str) -> OrderRow | None:',
        '    return db.fetch_one(SQL, order_id)'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[14, 15, 16], '<b>Minato Systems</b>（架空）が東京の小売業者の Python システムを引き継ぎます：60,000 行でヒントはなし。load() が何を返すのか誰も知りません。', 3800],
        [[1, 2, 3, 4], '第一歩：デフォルト設定の <b>mypy</b> を CI に追加します。注釈のない関数は中までチェックされないので、穏やかに始められます。', 3600],
        [[6, 7, 8, 10, 11, 12], '新しいコードは初日から<b>strict</b>、古いモジュールは当面無視します。型安全な範囲は増える一方です。', 3600],
        [[18, 19, 20, 21, 23, 24], '次に<b>境界</b>、つまりデータベースや API が返すものに型を付けます。TypedDict 1 つですべての呼び出し側がチェック可能になり、None の処理も必須になります。', 4000],
        [[1, 4], 'より深いチェックを有効にすると 1,240 件のエラーが出ます。CI はその数を記録し、<b>増えたら</b>失敗にするので、どの変更も少しずつ状況を良くします。', 3800],
        [[6, 7], 'スプリントごとに数が減り、モジュールが格上げされます。ライブラリに足りない型はスタブパッケージから得ます。', 3600],
        [[8], '5 スプリント後：エラーは <b>160</b> 件、87.1% 減。本番の None バグはまれになり、レビューも速くなりました。', 3600],
        [[7, 8], '進捗は顧客への月次報告に載せます：strict なモジュール、エラーの推移、防げたインシデント。数字が見えると予算が守られます。', 3800],
        [[7, 11, 23], '新しいものは strict、境界から先に、残りにはラチェット。業務を止めずにレガシーコードへ型を付ける方法です。', 3600]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'py-batch-incident': {
      facts: [['二乗（O(n²)）', '仕事が入力の 2 乗で増える：データ 4× で時間 16×'],
        ['バッチの時間枠', '何かがその結果に依存し始めるまでに、ジョブが実行してよい時間'],
        ['誰も責めない振り返り', '原因を人ではなく、システムやプロセスに探すインシデントレビュー'],
        ['再発防止策', '同じことが繰り返されないようにする対策（日本のインシデント報告書の「再発防止策」）']],
      pitfalls: ['バッチジョブを小さなサンプルデータだけでテストする。',
        'ジョブが失敗したときだけ警告し、期限に間に合わなくなりそうなときには警告しない。',
        'その行だけを直し、次の問題を見つけるはずのテスト、グラフ、レビュールールを省く。'],
      uses: ['厳しい期限のある夜間のポイント、請求、給与、レポートのジョブ。',
        'キャンペーンや合併でデータが増える前のキャパシティ計画。',
        '時系列、原因、対策をまとめた顧客向けのインシデント報告書の作成。'],
      interview: [{ q: 'データが増えた後、夜間ジョブが急に期限に間に合わなくなりました。どう調べますか？', a: 'データの増え方と実行時間の増え方を比べます。データ 4× で時間 16× なら二乗のコードを示しています。本番規模のコピーでプロファイルし、ホットスポットを直して再計測し、その後、問題が忍び寄らないよう実行時間のアラートと本番規模のテストを追加します。' }]
    },
    'py-rate-limit-client': {
      facts: [['HTTP 429', 'Too Many Requests：クライアントがレート制限を超えた'],
        ['Retry-After', 'リトライ前に待つ秒数（または HTTP の日時）を示す応答ヘッダー'],
        ['指数バックオフ', '失敗のたびに倍になる待ち時間。通常は上限とリトライ回数の制限を設ける'],
        ['asyncio.Semaphore(n)', '一度にブロックへ入れるタスクを最大 n 個にする。ほかは待つ']],
      pitfalls: ['間を置かずにすぐリトライし、過負荷を悪化させる。',
        'sleep 中もセマフォを持ったままにし、リトライが正常なリクエストをふさぐ。',
        '冪等でないリクエスト（注文、決済）を冪等性キーなしでリトライする。'],
      uses: ['パートナーやマーケットプレイスとの在庫、価格、注文の同期。',
        'レート制限が公開されている SaaS の API をバッチジョブから呼ぶ。',
        '礼儀正しくあるべき Web スクレイパーやクローラー。'],
      interview: [{ q: 'バックオフにジッターを加えるのはなぜ？', a: 'ジッターがないと、同じ瞬間に失敗した多くのクライアントが同じ瞬間にまたリトライし、波のようにサーバーを襲います。小さなランダムな遅延でリトライが分散し、サーバーが早く回復します。' }]
    },
    'py-gradual-typing': {
      facts: [['段階的型付け', '型付きと型なしのコードを混在させる。チェッカーは注釈のある部分（と有効にした部分）だけをチェックする'],
        ['check_untyped_defs', '注釈のない関数の本体もチェックする mypy のオプション'],
        ['オーバーライド', 'モジュールごとの mypy 設定。たとえば新しいパッケージは strict、レガシーは ignore_errors'],
        ['スタブパッケージ', '型情報を持たないライブラリのための、型情報入りの types-* パッケージ']],
      pitfalls: ['初日からコードベース全体で strict を有効にし、チームをエラーで溺れさせる。',
        'コードやチケットなしで # type: ignore でエラーを黙らせ、いつまでも直されない。',
        '危険な境界（DB、API）に型がないまま、内部のヘルパーから型を付ける。'],
      uses: ['別のベンダーやチームからレガシーシステムを引き継ぐ。',
        '大規模なリファクタリングや Python のバージョンアップを安全に準備する。',
        '月次報告で、測定できる品質の向上を顧客に示す。'],
      interview: [{ q: '型のない大きなコードベースに型チェックをどう導入しますか？', a: '緩いデフォルト設定でチェッカーを CI に追加し、新しいモジュールは strict にし、まず境界（DB の行、API のペイロード）に型を付けます。その後、ラチェットでエラー数の増加を防ぎながら、モジュールごとにより厳しいオプションを有効にします。進捗を報告して、取り組みを見える状態に保ちます。' }]
    }
  });
})();

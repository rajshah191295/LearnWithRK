/* Advertising & Marketing Tech track: Intermediate lessons (level 'mid'): real-time bidding (the sample
 * architecture), running and pacing a campaign, attribution models, and the CRM / CDP martech stack.
 * Notes panel: each step finds its lines by a fixed KEY. Every number on stage comes from the fixed data at
 * the top of each lesson, with a check that throws if it drifts. Every step paints its full end state.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* f('Total: {v}', { v: 3 }): one whole sentence per translatable string */
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* kit(prefix, items, wires): paint(a, 'x y') shows exactly those items and draws exactly those wires */
  var kit = function (pre, items, wires) {
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return pre + x; }).join(' '); };
    var K = {
      $: full,
      paint: function (a, on) {
        var list = String(on || '').split(' ').filter(Boolean);
        list.forEach(function (x) { if (items.indexOf(x) < 0 && wires.indexOf(x) < 0) throw new Error(pre + ': unknown item ' + x); });
        var off = items.filter(function (x) { return list.indexOf(x) < 0; });
        var onI = items.filter(function (x) { return list.indexOf(x) >= 0; });
        if (off.length) a.hide(full(off.join(' ')));
        if (onI.length) a.show(full(onI.join(' ')));
        wires.forEach(function (w) { if (list.indexOf(w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
      },
      tone: function (a, ids, t) { a.rm(full(ids), TONES); if (t) a.add(full(ids), t); },
      steps: function (list, state) {
        return list.map(function (s, k) {
          return { line: s.line, say: s.say, wait: s.wait || 3500, run: function (a) {
            K.paint(a, s.on); if (state) state(a, k); if (s.fx) s.fx(a);
          } };
        });
      }
    };
    return K;
  };
  var S = [];

  /* ======================= 1. Real-Time Bidding ======================= */
  (function () {
    var N = [
      ['t', '# リアルタイム入札'],
      ['t1', '1つの広告枠、1つのオークション、約 100 ms'],
      ['', ''],
      ['s', '# 売り側'],
      ['s1', '- パブリッシャーのページに空き枠'],
      ['s2', '- SSP：パブリッシャーのために枠を売る'],
      ['s3', '- 入札リクエスト：サイズ、ページ、端末、同意'],
      ['', ''],
      ['b', '# 買い側'],
      ['b1', '- 取引所が多くの DSP に同時に問い合わせ'],
      ['b2', '- DSP：広告主のために買い、入札額を決める'],
      ['b3', '- 遅れた応答は捨てられる（タイムアウト）'],
      ['', ''],
      ['w', '# 落札'],
      ['w1', '- フロアを超える最高入札が勝つ'],
      ['w2', '- 広告が表示され、1 インプレッションを計上'],
      ['w3', '- どの段階も手数料を取る']
    ];
    var at = finder(N, 'rtb-flow');
    var FLOOR = 300, TIMEOUT = 100, SSP_PCT = 20;
    /* name, campaign, bid (¥ CPM), answer time (ms) */
    var D = [['DSP A', 'スポーツシューズ', 420, 70], ['DSP B', 'Hanami Tea', 510, 85], ['DSP C', '旅行サイト', 600, 130]];
    var valid = [0, 1, 2].filter(function (k) { return D[k][3] <= TIMEOUT && D[k][2] >= FLOOR; });
    var WIN = valid.sort(function (x, y) { return D[y][2] - D[x][2]; })[0];
    var BID = D[WIN][2], FEE = BID * SSP_PCT / 100, PUB = BID - FEE;
    var PER = '¥' + (BID / 1000).toFixed(2);
    if (WIN !== 1 || valid.length !== 2 || FEE !== 102 || PUB !== 408 || PER !== '¥0.51') throw new Error('rtb-flow: data drifted');
    var T = [5, 15, 20, 85, 100, 100, 180, 180, 180];      /* ms on the timeline at each step */
    var p = 'tadtech-m-r-';
    var K = kit(p, 'page ssp req pay d0 d1 d2 tl moral'.split(' '), 'w0 w1 w2 w3'.split(' '));
    var state = function (a, k) {
      a.css(p + 'tf', 'width', (T[k] / 2) + '%');
      a.text(p + 'tt', f('{v} ms', { v: T[k] }));
      D.forEach(function (d, j) {
        var late = d[3] > TIMEOUT;
        a.text(p + 'bd' + j, late ? (k >= 4 ? '遅延' : '—') : (k >= 3 ? yen(d[2]) : '—'));
        a.text(p + 'tm' + j, late ? (k >= 4 ? f('{v} ms 超', { v: TIMEOUT }) : '—') : (k >= 3 ? f('{v} ms', { v: d[3] }) : '—'));
        K.tone(a, 'd' + j, k >= 5 ? (j === WIN ? 'green' : 'gray') : 'blue');
        a[late && k >= 4 ? 'add' : 'rm'](p + 'd' + j, 'tadtech-dim');
      });
      a.text(p + 'slot', k >= 6 ? f('広告 · {n}', { n: D[WIN][1] }) : '300 × 250 の広告枠');
      a[k >= 6 ? 'add' : 'rm'](p + 'slot', 'tadtech-won');
    };
    S.push({
      level: 'mid', id: 'rtb-flow', title: '100 ミリ秒のリアルタイム入札', pillar: 'アドテク', file: 'rtb-flow.md',
      tag: 'オープンウェブでは広告枠ごとにライブのオークションで売られます。<b>SSP</b> が尋ね、<b>DSP</b> が入札し、勝者の広告が約 10 分の 1 秒で表示されます。',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M180 105 L208 105') + wire(p + 'w1', 'M380 95 L558 60') + wire(p + 'w2', 'M380 105 L558 165') + wire(p + 'w3', 'M380 115 L558 270')) +
        I(p + 'page', 20, 55, '<div class="hd">パブリッシャー</div><b>京都レシピ</b><div class="tadtech-slot" id="' + p + 'slot">300 × 250 の広告枠</div>', { w: 160, cls: 'card green hidden' }) +
        I(p + 'ssp', 210, 55, '<div class="hd">SSP + 取引所</div><div class="tadtech-sub">枠を売り、オークションを行う</div>' +
          '<div class="field"><i>フロア</i><b>' + f('CPM {v}', { v: yen(FLOOR) }) + '</b></div>', { w: 170, cls: 'card purple hidden' }) +
        I(p + 'req', 210, 190, '<div class="hd">入札リクエスト</div>' +
          '<div class="tadtech-row"><i>枠</i><b>300 × 250</b></div><div class="tadtech-row"><i>ページ</i><b>レシピ · 抹茶</b></div>' +
          '<div class="tadtech-row"><i>端末</i><b>スマホ · 大阪</b></div><div class="tadtech-row"><i>同意</i><b>広告可</b></div>', { w: 300, cls: 'card gray hidden' }) +
        I(p + 'pay', 210, 190, '<div class="hd">誰がいくら得るか</div>' +
          '<div class="tadtech-row"><i>落札額</i><b>' + f('CPM {v}', { v: yen(BID) }) + '</b></div><div class="tadtech-row"><i>この 1 回の表示</i><b>' + PER + '</b></div>' +
          '<div class="tadtech-row"><i>' + f('SSP 手数料 {v}%', { v: SSP_PCT }) + '</i><b>' + f('CPM {v}', { v: yen(FEE) }) + '</b></div><div class="tadtech-row"><i>パブリッシャー</i><b>' + f('CPM {v}', { v: yen(PUB) }) + '</b></div>',
          { w: 300, cls: 'card amber hidden' }) +
        D.map(function (d, j) {
          return I(p + 'd' + j, 560, 20 + j * 108, '<div class="hd">' + d[0] + '</div><div class="tadtech-sub">' + f('購入先：{n}', { n: d[1] }) + '</div>' +
            '<div class="tadtech-bid"><span><i>入札</i> <b id="' + p + 'bd' + j + '">—</b></span><span><i>時間</i> <b id="' + p + 'tm' + j + '">—</b></span></div>', { w: 220, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'tl', 20, 352, '<div class="tadtech-tl"><i id="' + p + 'tf"></i><span>タイムアウト</span></div><div class="tadtech-sub" id="' + p + 'tt">0 ms</div>', { w: 760, cls: 'hidden' }) +
        moral(p + 'moral', '広告枠はどれも小さなオークション。10 分の 1 秒で終わる'),
      steps: K.steps([
        { line: at('t', 't1', 's', 's1'), on: 'page tl', say: '読者がパブリッシャーのサイト<b>京都レシピ</b>を開きます。ページには埋めるべき 300 × 250 の空き広告枠があります。' },
        { line: at('s2', 's3'), on: 'page ssp req tl w0', say: 'ページは自分の <b>SSP</b>（サプライサイド・プラットフォーム）に枠の販売を頼みます。SSP は<b>入札リクエスト</b>（枠のサイズ、ページ、端末、地域、同意のシグナル）を送ります。',
          fx: function (a) { a.later(200, function () { a.send(p + 'page', p + 'ssp', 'req'); }); } },
        { line: at('b', 'b1', 'b2'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: '取引所は同じリクエストを多くの <b>DSP</b>（デマンドサイド・プラットフォーム）に同時に送ります。各 DSP は多くの広告主のために買います。' },
        { line: at('b2'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: f('各 DSP は数ミリ秒でキャンペーンを確認します。{a} は CPM {x}、{b} は Hanami Tea のために CPM {y} を入札。', { a: D[0][0], x: yen(D[0][2]), b: D[1][0], y: yen(D[1][2]) }) },
        { line: at('b3'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: f('{t} ms でオークションは締め切り。{c} は {v} を入札するはずでしたが、応答は {m} ms：<b>遅すぎて</b>数に入りません。', { t: TIMEOUT, c: D[2][0], v: yen(D[2][2]), m: D[2][3] }) },
        { line: at('w', 'w1'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: f('フロア {f} を超える最高入札が勝ちます：<b>{b}、CPM {v}</b>。ほとんどの取引所はファーストプライスなので、自分の入札額を払います。', { f: yen(FLOOR), b: D[WIN][0], v: yen(BID) }) },
        { line: at('w2'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: '広告が戻り、ページに表示され、トラッキングピクセルが発火します。ここで初めて 1 <b>インプレッション</b>が数えられます。',
          fx: function (a) { a.flash(p + 'slot'); } },
        { line: at('w3'), on: 'page ssp pay tl w0 d0 d1 d2 w1 w2 w3', say: f('CPM {v} は、この 1 回の表示で <b>{e}</b>。SSP が {s}% を取り、パブリッシャーの収入は <b>CPM {u}</b> です。', { v: yen(BID), e: PER, s: SSP_PCT, u: yen(PUB) }) },
        { line: at('t1', 'w3'), on: 'page ssp pay tl w0 d0 d1 d2 w1 w2 w3 moral', say: '広告枠はどれも<b>小さなオークション</b>で、約 10 分の 1 秒で終わります。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. Campaign Pacing ======================= */
  (function () {
    var N = [
      ['t', '# キャンペーンの運用'],
      ['t1', 'ブリーフからレポートまで 7 ステップ'],
      ['', ''],
      ['b', '# 1. ブリーフ：目標、予算、期間'],
      ['p', '# 2. 計画：掲載先と日予算'],
      ['k', '# 3. 入稿'],
      ['k1', '- 広告タグと計測リンクを公開'],
      ['k2', '- UTM タグでソース、メディア、キャンペーンを示す'],
      ['l', '# 4. 開始'],
      ['c', '# 5. ペーシング'],
      ['c1', '- ペーシング = 消化額 ÷ 今日までの計画額'],
      ['c2', '- 100% 超：予算が早く尽きる'],
      ['o', '# 6. 最適化'],
      ['o1', '- CPA が最も低い所へ予算を移す'],
      ['r', '# 7. レポート'],
      ['r1', '- 結果、対応、次の一手']
    ];
    var at = finder(N, 'campaign-pacing');
    var BUDGET = 3000000, DAYS = 30, DAY = 12, TARGET = 5000;
    /* placement, daily plan, spend to date, sales to date */
    var PL = [['A · ニュースサイト', 60000, 960000, 300], ['B · 動画アプリ', 40000, 600000, 75]];
    var PLAN_DAY = BUDGET / DAYS, PLANNED = PLAN_DAY * DAY;
    var SPENT = PL[0][2] + PL[1][2], SALES = PL[0][3] + PL[1][3];
    var PACE = SPENT / PLANNED * 100, RATE = SPENT / DAY, EMPTY = Math.ceil(BUDGET / RATE);
    var LEFT = BUDGET - SPENT, CAP = LEFT / (DAYS - DAY);
    var cpa = function (j) { return PL[j][2] / PL[j][3]; };
    if (PLAN_DAY !== PL[0][1] + PL[1][1] || PLANNED !== 1200000 || SPENT !== 1560000 || PACE !== 130 || RATE !== 130000 || EMPTY !== 24 ||
      CAP !== 80000 || cpa(0) !== 3200 || cpa(1) !== 8000 || SPENT / SALES !== 4160) throw new Error('campaign-pacing: data drifted');
    var STEP = ['ブリーフ', '計画', '入稿', '開始', 'ペース', '最適化', 'レポート'];
    var ACT = [0, 1, 2, 3, 4, 4, 5, 5, 6];
    var base = 's0 s1 s2 s3 s4 s5 s6 ';
    var p = 'tadtech-m-p-';
    var K = kit(p, 's0 s1 s2 s3 s4 s5 s6 brief plan utm pace opt rep moral'.split(' '), []);
    var state = function (a, k) {
      STEP.forEach(function (s, j) { K.tone(a, 's' + j, j < ACT[k] ? 'green' : (j === ACT[k] ? 'blue' : 'gray')); });
      a.text(p + 'day', k >= 4 ? f('{n} 日中 {d} 日目', { d: DAY, n: DAYS }) : (k >= 3 ? f('{n} 日中 {d} 日目', { d: 1, n: DAYS }) : '—'));
      a.text(p + 'v0', k >= 4 ? yen(PLANNED) : '—'); a.text(p + 'v1', k >= 4 ? yen(SPENT) : '—');
      a.css(p + 'b0', 'width', k >= 4 ? (PLANNED / BUDGET * 100) + '%' : '0%');
      a.css(p + 'b1', 'width', k >= 4 ? (SPENT / BUDGET * 100) + '%' : '0%');
      a.text(p + 'pc', k >= 4 ? PACE + '%' : '—');
      a[k >= 4 ? 'add' : 'rm'](p + 'pc', 'tadtech-bad');
      a[k >= 5 ? 'rm' : 'add'](p + 'fc', 'tadtech-off');
      a[k >= 7 ? 'rm' : 'add'](p + 'fx', 'tadtech-off');
      a[k >= 6 ? 'add' : 'rm'](p + 'q1', 'tadtech-bad');
      a[k >= 6 ? 'add' : 'rm'](p + 'q0', 'tadtech-ok');
    };
    S.push({
      level: 'mid', id: 'campaign-pacing', title: 'キャンペーン運用：計画・開始・ペース管理', pillar: '運用', file: 'campaign-pacing.md',
      tag: 'キャンペーンは<b>ブリーフ</b>から<b>レポート</b>まで進みます。毎日の<b>ペーシング</b>確認で、期間の終わる前に予算が尽きるのを防ぎます。',
      code: notes(N),
      html:
        STEP.map(function (s, j) { return I(p + 's' + j, 20 + j * 110, 12, '<b>' + s + '</b>', { w: 100, cls: 'card gray tadtech-proc hidden' }); }).join('') +
        I(p + 'brief', 20, 70, '<div class="hd">ブリーフ · Hanami Tea</div><div class="tadtech-grid2">' +
          '<div class="tadtech-row"><i>目標</i><b>ギフト販売</b></div><div class="tadtech-row"><i>目標CPA</i><b>' + yen(TARGET) + '</b></div>' +
          '<div class="tadtech-row"><i>予算</i><b>' + yen(BUDGET) + '</b></div><div class="tadtech-row"><i>期間</i><b>' + f('{n} 日', { n: DAYS }) + '</b></div></div>', { w: 360, cls: 'card gray hidden' }) +
        I(p + 'plan', 20, 168, '<div class="hd">メディアプラン</div>' + PL.map(function (r) {
          return '<div class="tadtech-row"><i>' + r[0] + '</i><b>' + f('1日 {v}', { v: yen(r[1]) }) + '</b></div>';
        }).join('') + '<div class="tadtech-row"><i>合計</i><b>' + f('1日 {v}', { v: yen(PLAN_DAY) }) + '</b></div>', { w: 360, cls: 'card blue hidden' }) +
        I(p + 'utm', 20, 168, '<div class="hd">計測リンク</div><div class="tadtech-code">shop.example/gift?utm_source=kumo<br>&amp;utm_medium=display&amp;utm_campaign=gift</div>' +
          '<div class="tadtech-sub">どのクリックも出どころがわかる</div>', { w: 360, cls: 'card purple hidden' }) +
        I(p + 'opt', 20, 282, '<table class="tadtech-tbl"><tr><th>掲載先</th><th>消化額</th><th>購入</th><th>CPA</th></tr>' + PL.map(function (r, j) {
          return '<tr><td>' + r[0] + '</td><td class="tadtech-n">' + yen(r[2]) + '</td><td class="tadtech-n">' + r[3] + '</td><td class="tadtech-n" id="' + p + 'q' + j + '">' + yen(cpa(j)) + '</td></tr>';
        }).join('') + '</table>', { w: 360, cls: 'card gray hidden' }) +
        I(p + 'pace', 400, 70, '<div class="hd">ペーシング確認</div><div class="tadtech-sub" id="' + p + 'day">—</div>' +
          '<div class="tadtech-row"><i>今日までの計画</i><b id="' + p + 'v0">—</b></div><div class="tadtech-bar"><i id="' + p + 'b0" style="--c:var(--blue)"></i></div>' +
          '<div class="tadtech-row"><i>消化額</i><b id="' + p + 'v1">—</b></div><div class="tadtech-bar"><i id="' + p + 'b1" style="--c:var(--red)"></i></div>' +
          '<div class="tadtech-row"><i>ペーシング</i><b id="' + p + 'pc">—</b></div>' +
          '<div class="tadtech-sub tadtech-bad tadtech-off" id="' + p + 'fc">' + f('1日 {r} だと予算は {e} 日目に尽きる', { r: yen(RATE), e: EMPTY }) + '</div>' +
          '<div class="tadtech-sub tadtech-ok tadtech-off" id="' + p + 'fx">' + f('新しい上限：残り {n} 日、1日 {c}', { c: yen(CAP), n: DAYS - DAY }) + '</div>', { w: 380, cls: 'card amber hidden' }) +
        I(p + 'rep', 400, 290, '<div class="hd">週次レポート</div><div class="tadtech-note">' + f('これまでの CPA <b>{c}</b>（目標 {t}）。対応：日予算の上限、予算をニュースサイトへ移動。', { c: yen(SPENT / SALES), t: yen(TARGET) }) + '</div>', { w: 380, cls: 'card green hidden' }) +
        moral(p + 'moral', 'ペーシングは毎日確認し、消化は購入単価で判断する'),
      steps: K.steps([
        { line: at('t', 't1', 'b'), on: base + 'brief', say: f('ブリーフ：Hanami Tea は <b>CPA {t} 未満</b>でギフトセットを売りたい。予算は {n} 日間で {b} です。', { t: yen(TARGET), b: yen(BUDGET), n: DAYS }) },
        { line: at('p'), on: base + 'brief plan', say: f('メディアプランでお金を分けます：ニュースサイトに 1日 {a}、動画アプリに {b}、合計<b>1日 {c}</b>。', { a: yen(PL[0][1]), b: yen(PL[1][1]), c: yen(PLAN_DAY) }) },
        { line: at('k', 'k1', 'k2'), on: base + 'brief utm', say: '<b>入稿</b>：広告タグと計測リンクを公開します。すべてのリンクの UTM タグで、どのクリックがどこから来たかを分析ツールが把握します。' },
        { line: at('l'), on: base + 'brief utm pace', say: '1日目に開始。ここからは毎日だれかが<b>ペーシング</b>を確認します：消化は計画どおりか？' },
        { line: at('c', 'c1'), on: base + 'brief utm pace', say: f('{d} 日目：計画では今までに {p} のはずが、<b>{s}</b> を使っています。ペーシングは <b>{v}%</b>。', { d: DAY, p: yen(PLANNED), s: yen(SPENT), v: PACE }),
          fx: function (a) { a.flash(p + 'pc'); } },
        { line: at('c2'), on: base + 'brief utm pace', say: f('1日 {r} のままだと予算は <b>{e} 日目</b>に尽き、キャンペーン最後の数日は広告がまったく出ません。', { r: yen(RATE), e: EMPTY }) },
        { line: at('o', 'o1'), on: base + 'brief utm pace opt', say: f('消化だけでなく成果を見ます：ニュースサイトは購入 1 件 <b>{a}</b>、動画アプリは <b>{b}</b> で、目標の {t} を大きく超えています。', { a: yen(cpa(0)), b: yen(cpa(1)), t: yen(TARGET) }) },
        { line: at('o1', 'c1'), on: base + 'brief utm pace opt', say: f('両方を同時に直します：消化を<b>1日 {c}</b> に抑え（残り {l} ÷ {n} 日）、大半をニュースサイトへ移します。', { c: yen(CAP), l: yen(LEFT), n: DAYS - DAY }) },
        { line: at('r', 'r1'), on: base + 'brief utm pace opt rep moral', say: f('レポートでこれまでの CPA <b>{c}</b> と変更点を示します。ペーシングは毎日確認しましょう。', { c: yen(SPENT / SALES) }), wait: 3400 }
      ], state)
    });
  })();

  /* ======================= 3. Attribution ======================= */
  (function () {
    var N = [
      ['t', '# 誰の手柄？'],
      ['t1', '1つの購入、その前の多くの広告'],
      ['', ''],
      ['j', '# カスタマージャーニー'],
      ['j1', '- 計測で接点ごとに購入者とひもづける'],
      ['', ''],
      ['m', '# ルールベースのモデル'],
      ['m1', '- ラストクリック：最後の接点にすべて'],
      ['m2', '- ファーストクリック：最初の接点にすべて'],
      ['m3', '- 線形：均等に分ける'],
      ['m4', '- データドリブン：モデルが配分を学習'],
      ['', ''],
      ['d', '# 危険'],
      ['d1', '- 予算は手柄についていく'],
      ['d2', '- 手柄は原因ではない：テストする（ホールドアウト）']
    ];
    var at = finder(N, 'attribution');
    var CH = ['動画', 'SNS', 'メール', '検索'];
    /* journey = channel indexes in order, number of sales with that journey */
    var J = [[[0, 1, 2, 3], 40], [[1, 3], 40], [[3], 20]];
    var MODELS = ['ラスト', 'ファースト', '線形'];
    var credit = function (m) {
      var c = [0, 0, 0, 0];
      J.forEach(function (j) {
        var path = j[0], n = j[1];
        if (m === 0) c[path[path.length - 1]] += n;
        else if (m === 1) c[path[0]] += n;
        else path.forEach(function (x) { c[x] += n / path.length; });
      });
      return c;
    };
    var C = [credit(0), credit(1), credit(2)];
    if (C[0].join() !== '0,0,0,100' || C[1].join() !== '40,40,0,20' || C[2].join() !== '10,30,10,50') throw new Error('attribution: data drifted');
    var TONE = ['purple', 'blue', 'amber', 'green'];
    var p = 'tadtech-m-a-';
    var K = kit(p, 'j0 j1 j2 tb warn dda moral'.split(' '), []);
    var state = function (a, k) {
      var m = k === 2 ? 0 : k === 3 ? 1 : k >= 4 ? 2 : -1;
      J.forEach(function (j, x) {
        j[0].forEach(function (c, i) {
          var hit = m === 2 || (m === 0 && i === j[0].length - 1) || (m === 1 && i === 0);
          a[hit ? 'add' : 'rm'](p + 'c' + x + '-' + i, 'tadtech-hit');
        });
      });
      for (var mm = 0; mm < 3; mm++) CH.forEach(function (c, i) {
        var shown = (mm === 0 && k >= 2) || (mm === 1 && k >= 3) || (mm === 2 && k >= 4);
        a.text(p + 'v' + mm + '-' + i, shown ? String(C[mm][i]) : '—');
      });
      a[k === 5 ? 'add' : 'rm'](p + 'r0', 'tadtech-flag');
    };
    S.push({
      level: 'mid', id: 'attribution', title: 'アトリビューション：購入は誰の手柄？', pillar: '計測', file: 'attribution.md',
      tag: '購入者は買う前にいくつもの広告を見ます。どの広告の手柄にするかは<b>アトリビューションモデル</b>が決め、予算はその手柄についていきます。',
      code: notes(N),
      html:
        J.map(function (j, x) {
          return I(p + 'j' + x, 20, 20 + x * 82, '<div class="hd">' + f('ジャーニー {n}', { n: x + 1 }) + '</div><div class="tadtech-path">' +
            j[0].map(function (c, i) { return (i ? '<span class="tadtech-arr">→</span>' : '') + '<span class="chip ' + TONE[c] + '" id="' + p + 'c' + x + '-' + i + '">' + CH[c] + '</span>'; }).join('') +
            '<span class="tadtech-arr">→</span><b>' + f('{n} 件', { n: j[1] }) + '</b></div>', { w: 430, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'tb', 470, 20, '<table class="tadtech-tbl"><tr><th>チャネル</th>' + MODELS.map(function (m) { return '<th>' + m + '</th>'; }).join('') + '</tr>' +
          CH.map(function (c, i) {
            return '<tr id="' + p + 'r' + i + '"><td>' + c + '</td>' + MODELS.map(function (m, mm) { return '<td class="tadtech-n" id="' + p + 'v' + mm + '-' + i + '">—</td>'; }).join('') + '</tr>';
          }).join('') + '<tr><td><b>合計</b></td><td class="tadtech-n">100</td><td class="tadtech-n">100</td><td class="tadtech-n">100</td></tr></table>', { w: 310, cls: 'card blue hidden' }) +
        I(p + 'dda', 470, 236, '<div class="hd">データドリブン</div><div class="tadtech-note">購入に至ったジャーニーと至らなかったジャーニーをモデルが比べます。より良いですが、まだ<b>相関</b>です。</div>', { w: 310, cls: 'card purple hidden' }) +
        I(p + 'warn', 20, 270, '<div class="hd">予算は手柄についていく</div><div class="tadtech-note">ラストクリックでは動画が無価値に見えます。削ると、翌月はブランドを検索する人そのものが減ります。</div>', { w: 430, cls: 'card red hidden' }) +
        moral(p + 'moral', 'アトリビューションはモデルであって真実ではない：テストで確かめる'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'j0 j1 j2', say: 'Hanami Tea は<b>ギフトセットを 100 個</b>売りました。計測で、各購入者が買う前にどの広告を見たかがわかります。' },
        { line: at('j', 'j1'), on: 'j0 j1 j2', say: f('典型的なジャーニーは 3 つ：動画から始めた人 {a} 人、SNS から {b} 人、検索だけの人 {c} 人。', { a: J[0][1], b: J[1][1], c: J[2][1] }) },
        { line: at('m', 'm1'), on: 'j0 j1 j2 tb', say: f('<b>ラストクリック</b>は最後の接点にすべての手柄を与えます。検索が {n} 件すべてを得て、動画はゼロ。', { n: C[0][3] }) },
        { line: at('m2'), on: 'j0 j1 j2 tb', say: f('<b>ファーストクリック</b>はジャーニーを始めた接点の手柄：動画 {a}、SNS {b}、検索 {c}。', { a: C[1][0], b: C[1][1], c: C[1][3] }) },
        { line: at('m3'), on: 'j0 j1 j2 tb', say: f('<b>線形</b>は各購入を接点に均等に分けます：動画 {a}、SNS {b}、メール {c}、検索 {d}。', { a: C[2][0], b: C[2][1], c: C[2][2], d: C[2][3] }) },
        { line: at('m1', 'm2', 'm3'), on: 'j0 j1 j2 tb', say: f('同じデータで 3 つの物語：動画の成果は<b>{a}、{b}、{c}</b> 件。ルールだけで変わります。', { a: C[0][0], b: C[1][0], c: C[2][0] }) },
        { line: at('d', 'd1'), on: 'j0 j1 j2 tb warn', say: 'これが大事なのは<b>予算が手柄についていく</b>からです。ラストクリックだと、多くのジャーニーを始める動画と SNS をチームが削ってしまいます。' },
        { line: at('m4'), on: 'j0 j1 j2 tb warn dda', say: '<b>データドリブン</b>アトリビューションは、多くのジャーニーからモデルが配分を学習します。より良いものの、示すのは相関であり原因ではありません。' },
        { line: at('d2'), on: 'j0 j1 j2 tb warn dda moral', say: 'アトリビューションはモデルであって真実ではありません。ホールドアウトなどの<b>テストで確かめましょう</b>。', wait: 3400 }
      ], state)
    });
  })();

  /* ======================= 4. CRM, CDP and the Martech Stack ======================= */
  (function () {
    var N = [
      ['t', '# マーテックスタック'],
      ['t1', 'バラバラの記録から 1 人の顧客へ'],
      ['', ''],
      ['s', '# データソース'],
      ['s1', '- EC サイト：注文、ログイン'],
      ['s2', '- アプリ：イベントとプッシュ通知の許可'],
      ['s3', '- CRM：店舗会員と対応履歴'],
      ['', ''],
      ['c', '# CDP（カスタマーデータプラットフォーム）'],
      ['c1', '- メールや会員 ID で記録を照合'],
      ['c2', '- 行動からセグメントを作る'],
      ['', ''],
      ['a', '# 活用（アクティベーション）'],
      ['a1', '- メールと LINE のメッセージ'],
      ['a2', '- 広告プラットフォーム：顧客リスト（要同意！）'],
      ['a3', '- BI：すべてをレポート'],
      ['', ''],
      ['h', '# ホールドアウト'],
      ['h1', '- 10% には送らず、本当の効果を見る']
    ];
    var at = finder(N, 'martech-stack');
    var SRC = [['EC サイト', 120000], ['アプリ', 50000], ['CRM · 会員', 80000]];
    var RECORDS = SRC[0][1] + SRC[1][1] + SRC[2][1], UNIQUE = 180000, DUP = RECORDS - UNIQUE;
    var SEG = 24000, HOLD_PCT = 10, HOLD = SEG * HOLD_PCT / 100, SENT = SEG - HOLD;
    var CTR = 4, CVR = 1, BASE = 0.5, AOV = 6000;          /* % of people sent / held out */
    var CLICKS = SENT * CTR / 100, ORDERS = SENT * CVR / 100, REV = ORDERS * AOV;
    var CTRL = HOLD * BASE / 100, ANYWAY = SENT * BASE / 100, INC = ORDERS - ANYWAY, INC_REV = INC * AOV;
    if (RECORDS !== 250000 || DUP !== 70000 || HOLD !== 2400 || SENT !== 21600 || CLICKS !== 864 || ORDERS !== 216 ||
      REV !== 1296000 || CTRL !== 12 || INC !== 108 || INC_REV !== 648000) throw new Error('martech-stack: data drifted');
    var OUT = [['メール · LINE', 'セグメントへメッセージ'], ['広告プラットフォーム', '顧客リスト（ハッシュ化）'], ['BI ダッシュボード', 'レポートと KPI']];
    var p = 'tadtech-m-s-';
    var K = kit(p, 'x0 x1 x2 cdp o0 o1 o2 res moral'.split(' '), 'w0 w1 w2 v0 v1 v2'.split(' '));
    var state = function (a, k) {
      a.text(p + 'un', k >= 2 ? num(UNIQUE) : '—');
      a.text(p + 'dp', k >= 2 ? f('重複 {v} 件を統合', { v: num(DUP) }) : f('合計 {v} 件の記録', { v: num(RECORDS) }));
      a[k >= 3 ? 'rm' : 'add'](p + 'sg', 'tadtech-off');
      a.text(p + 'h0', k >= 5 ? num(SENT) : '—'); a.text(p + 'h1', k >= 5 ? num(HOLD) : '—');
      a.text(p + 'k0', k >= 6 ? num(CLICKS) : '—'); a.text(p + 'k1', k >= 6 ? num(ORDERS) : '—'); a.text(p + 'k2', k >= 6 ? yen(REV) : '—');
      a.text(p + 'k3', k >= 7 ? num(CTRL) : '—'); a.text(p + 'k4', k >= 7 ? num(INC) : '—'); a.text(p + 'k5', k >= 7 ? yen(INC_REV) : '—');
      a[k >= 7 ? 'add' : 'rm'](p + 'k5', 'tadtech-ok');
    };
    S.push({
      level: 'mid', id: 'martech-stack', title: 'CRM、CDP とマーテックスタック', pillar: 'システム', file: 'martech-stack.md',
      tag: '<b>CDP</b> は EC サイト、アプリ、<b>CRM</b> の記録を 1 人の顧客にまとめ、セグメントを作り、メール、広告、レポートに送ります。',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M190 50 L238 120') + wire(p + 'w1', 'M190 128 L238 135') + wire(p + 'w2', 'M190 206 L238 150') +
          wire(p + 'v0', 'M440 120 L498 50') + wire(p + 'v1', 'M440 135 L498 128') + wire(p + 'v2', 'M440 150 L498 206')) +
        SRC.map(function (s, j) {
          return I(p + 'x' + j, 20, 20 + j * 78, '<div class="hd">' + s[0] + '</div><div class="tadtech-row"><i>記録</i><b>' + num(s[1]) + '</b></div>', { w: 170, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'cdp', 240, 70, '<div class="hd">CDP</div><div class="tadtech-sub">実人数</div><div class="tadtech-big" id="' + p + 'un">—</div>' +
          '<div class="tadtech-sub" id="' + p + 'dp">—</div><div class="tadtech-chipline tadtech-off" id="' + p + 'sg"><span class="chip amber">' +
          f('セグメント：1回購入者 {v} 人', { v: num(SEG) }) + '</span></div>', { w: 200, cls: 'card purple hidden' }) +
        OUT.map(function (o, j) {
          return I(p + 'o' + j, 500, 20 + j * 78, '<div class="hd">' + o[0] + '</div><div class="tadtech-sub">' + o[1] + '</div>', { w: 280, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'res', 20, 258, '<table class="tadtech-tbl"><tr><th>グループ</th><th>人数</th><th>クリック</th><th>注文</th><th>売上</th></tr>' +
          '<tr><td>メール受信</td><td class="tadtech-n" id="' + p + 'h0">—</td><td class="tadtech-n" id="' + p + 'k0">—</td><td class="tadtech-n" id="' + p + 'k1">—</td><td class="tadtech-n" id="' + p + 'k2">—</td></tr>' +
          '<tr><td>' + f('ホールドアウト {v}%', { v: HOLD_PCT }) + '</td><td class="tadtech-n" id="' + p + 'h1">—</td><td class="tadtech-n">—</td><td class="tadtech-n" id="' + p + 'k3">—</td><td class="tadtech-n">—</td></tr>' +
          '<tr><td>メールによる効果</td><td class="tadtech-n">—</td><td class="tadtech-n">—</td><td class="tadtech-n" id="' + p + 'k4">—</td><td class="tadtech-n" id="' + p + 'k5">—</td></tr></table>', { w: 760, cls: 'card green hidden' }) +
        moral(p + 'moral', '顧客を 1 つの視点で見て、メッセージが変えたものをテストする'),
      steps: K.steps([
        { line: at('t', 't1', 's', 's1', 's2', 's3'), on: 'x0 x1 x2', say: 'Hanami Tea は顧客データを 3 つのシステムに持っています：<b>EC サイト</b>、<b>アプリ</b>、店舗会員を管理する <b>CRM</b>。' },
        { line: at('s3'), on: 'x0 x1 x2 cdp w0 w1 w2', say: f('合わせると <b>{v} 件の記録</b>がありますが、多くの人が 2 つや 3 つのシステムに入っています。', { v: num(RECORDS) }) },
        { line: at('c', 'c1'), on: 'x0 x1 x2 cdp w0 w1 w2', say: f('<b>CDP</b> がメール、会員 ID、ログインで記録を照合：実際は <b>{u}</b> 人で、重複 {d} 件を統合しました。', { u: num(UNIQUE), d: num(DUP) }),
          fx: function (a) { a.flash(p + 'un'); } },
        { line: at('c2'), on: 'x0 x1 x2 cdp w0 w1 w2', say: f('これで<b>セグメント</b>が作れます：過去 90 日に 1 回だけ買い、その後買っていない {v} 人。', { v: num(SEG) }) },
        { line: at('a', 'a1', 'a2', 'a3'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2', say: 'CDP はセグメントを<b>メールと LINE</b>へ、ハッシュ化した顧客リストとして広告プラットフォームへ（同意がある場合のみ）、そして BI ダッシュボードへ送ります。' },
        { line: at('h', 'h1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res', say: f('送る前に <b>{h}% のホールドアウト</b>を残します：{n} 人には何も送らず、{s} 人にメールを送ります。', { h: HOLD_PCT, n: num(HOLD), s: num(SENT) }) },
        { line: at('a1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res', say: f('メールは {c} クリック、<b>{o} 件の注文</b>、売上 {r}。大成功に見えます。', { c: num(CLICKS), o: ORDERS, r: yen(REV) }) },
        { line: at('h1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res', say: f('でもホールドアウトの {b}% もどうせ買っていました。本当にメールが生んだ注文は <b>{i} 件</b>（{v}）だけです。', { b: BASE, i: INC, v: yen(INC_REV) }) },
        { line: at('t1', 'h1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res moral', say: '顧客を 1 つの視点で見て、<b>メッセージが本当に変えたものをテスト</b>しましょう。', wait: 3400 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rtb-flow': {
      facts: [
        ['RTB', 'リアルタイム入札：ページやアプリが読み込まれる間に、インプレッションごとにオークションを行う'],
        ['SSP', 'サプライサイド・プラットフォーム：パブリッシャーの広告枠を多くの買い手に売るソフトウェア'],
        ['DSP', 'デマンドサイド・プラットフォーム：広告主や広告会社のためにインプレッションを買うソフトウェア'],
        ['アドエクスチェンジ', 'オークションを行う市場。多くの SSP が自前で運営している'],
        ['入札リクエスト', '枠、ページ、端末、同意を伝えるメッセージ。一般的な形式は OpenRTB'],
        ['フロア価格', '売り手がその枠に受け入れる最低価格'],
        ['ヘッダービディング', 'アドサーバーが選ぶ前に、ページが複数の SSP に同時に問い合わせる。競う買い手が増える']
      ],
      pitfalls: [
        '入札を支払いだと思う：払うのは勝者だけで、それもインプレッションが配信されたときだけ。',
        'タイムアウトを軽く見る：遅い DSP やページのスクリプトは、勝てたはずのオークションを落とす。',
        'すべての段階が見えると思い込む：DSP、取引所、SSP の間の手数料は見えにくいことが多い。'
      ],
      uses: [
        'ブランドが独自のターゲティングルールを持つ DSP でオープンウェブのディスプレイと動画を買う。',
        'ニュースパブリッシャーが複数の SSP で売れ残り枠を埋め、フロア価格を設定する。',
        '広告会社のトレーダーが毎週、取引所ごとの落札率と平均落札価格を確認する。'
      ],
      interview: [
        { q: 'ニュースサイトで広告が表示されるとき、何が起きているか説明してください。', a: 'ページが SSP を呼び、SSP が取引所を通じて DSP に入札リクエストを送ります。DSP はタイムアウト内に入札し、有効な最高入札が勝ち、クリエイティブが返されて表示され、ピクセルがインプレッションを数えます。' },
        { q: 'SSP と DSP の違いは？', a: 'SSP はパブリッシャーのために、インプレッションをできるだけ高く売ろうとします。DSP は広告主のために、適切なインプレッションをできるだけ安く買おうとします。' }
      ]
    },
    'campaign-pacing': {
      facts: [
        ['ブリーフ', '計画の前に合意する目標、ターゲット、予算、期間、KPI の目標値'],
        ['メディアプラン', 'チャネルごとの掲載先、予算、期間、見込みの成果'],
        ['入稿（トラフィッキング）', 'アドサーバーやプラットフォームに広告、タグ、計測リンクを設定すること'],
        ['UTM パラメータ', 'リンクに付けるタグ（ソース、メディア、キャンペーン）。分析ツールが訪問の出どころを把握できる'],
        ['ペーシング', '今日までの消化額 ÷ 今日までの計画額。100% 前後なら計画どおり'],
        ['フライト', 'キャンペーンの実施期間'],
        ['入稿 (nyūkō)', '広告素材や設定を媒体に渡すこと。トラフィッキングにあたる日本語']
      ],
      pitfalls: [
        'ペーシングを週に 1 回しか見ず、残り 1 週間で予算が尽きているのに気づく。',
        '静かな消化不足：ペーシング 70% も計画未達で、時期を無駄にする。',
        '計測リンクなしで開始し、売上を掲載先までたどれない。'
      ],
      uses: [
        '広告会社のチームが、稼働中の全キャンペーンについて毎日ペーシング表を回す。',
        '週末に大きく使いすぎた後、トレーダーが日予算に上限をかける。',
        'マーケターが毎週、CPA を見て掲載先の間で予算を動かす。'
      ],
      interview: [
        { q: '30日間で ¥3,000,000 のキャンペーンが、12日目までに ¥1,560,000 を消化。どうする？', a: 'ペーシングは 130% なので 24日目に尽きます。残り ¥1,440,000 を 1日 ¥80,000 に抑え、CPA の良い掲載先へお金を移します。' },
        { q: '広告リンクに UTM パラメータを付けるのはなぜ？', a: '広告プラットフォーム自身のレポートとは別に、Web 分析で訪問と売上をソース、メディア、キャンペーンにひもづけられるからです。' }
      ]
    },
    'attribution': {
      facts: [
        ['タッチポイント', '計測できる購入者との接点：広告の表示、クリック、メール、訪問'],
        ['ラストクリック', '購入前の最後のクリックにすべての手柄。単純だが検索やブランド名に有利'],
        ['ファーストクリック', '最初の接点にすべての手柄。新しい人を見つけるチャネルに有利'],
        ['線形', 'すべての接点に均等な手柄'],
        ['接点ベース（ポジションベース）', '最初と最後の接点に多く、残りを中間で分ける'],
        ['データドリブン・アトリビューション', '購入に至った経路と至らなかった経路から、統計モデルが手柄を決める'],
        ['ルックバック期間', '購入の何日前までの接点に手柄を与えるか']
      ],
      pitfalls: [
        'アトリビューションの手柄を、広告が購入を生んだ証拠として扱う。',
        '同じ購入をそれぞれ自分の成果として数える、別々のプラットフォームのチャネルを比べる。',
        'モデルを変えて手柄が移っただけなのに、成果が変わったと言う。'
      ],
      uses: [
        'マーケティングチームが予算見直しの前に、複数のモデルでチャネルの手柄を比べる。',
        'アナリストが、動画が始めた購入を検索の手柄にしていたことに気づく。',
        '企業がアトリビューションのレポートをホールドアウトテストで裏づける。'
      ],
      interview: [
        { q: 'ラストクリック・アトリビューションが悪い予算判断につながるのはなぜ？', a: '最後の接点（多くはブランド名の検索やリターゲティング）にすべての手柄を与えるので、需要を作るチャネルが無価値に見えて削られるからです。' },
        { q: '2つのプラットフォームが同じ 100 件の購入をそれぞれ主張。どうする？', a: '自社の分析ツールや注文データと 1 つのアトリビューションモデルで重複を除き、大きなチャネルはホールドアウトで本当の効果を測ります。' }
      ]
    },
    'martech-stack': {
      facts: [
        ['CRM', '顧客関係管理：顧客、連絡、対応履歴の記録'],
        ['CDP', 'カスタマーデータプラットフォーム：多くのソースの顧客データをプロファイルとセグメントにまとめる'],
        ['ID 統合（アイデンティティ解決）', 'メール、会員 ID、電話、ログインで同じ人の記録を照合すること'],
        ['セグメント', 'ルールで定義した顧客のグループ。例：過去 90 日の 1 回購入者'],
        ['カスタマーマッチ', 'ハッシュ化した顧客リストを広告プラットフォームに上げ、配信や除外に使う'],
        ['ホールドアウト群', '比較のため、あえてメッセージを送らない顧客'],
        ['LINE 公式アカウント', 'LINE 上のブランドのアカウント。日本でメッセージやクーポンに広く使われる']
      ],
      pitfalls: [
        'メールを受け取った顧客の注文をすべてメールの成果として数える。',
        '適切な同意と通知なしに、顧客リストを広告プラットフォームに上げる。',
        'メールの開封率を信じる：画像を自動で読み込むメールアプリがあり、開封が水増しされる。'
      ],
      uses: [
        '小売企業が店舗会員とオンラインのデータを統合し、本当のリピート率を見る。',
        'ブランドが 1 回購入者に呼び戻しの特典を送り、10% のホールドアウトを残す。',
        'マーケティングが最近の購入者を新規獲得広告から除外し、費用を節約する。'
      ],
      interview: [
        { q: 'CRM と CDP の違いは？', a: 'CRM は顧客の記録とやり取りを管理し、営業や顧客対応のチームがよく使います。CDP は多くのシステムからデータを集めて 1 人 1 つのプロファイルにまとめ、セグメントをマーケティングツールに送ります。' },
        { q: 'CRM キャンペーンでホールドアウト群を残すのはなぜ？', a: 'どうせ買う顧客もいるからです。送らなかったグループと比べると、メッセージが本当に生んだ増分の注文がわかります。' }
      ]
    }
  });
})();

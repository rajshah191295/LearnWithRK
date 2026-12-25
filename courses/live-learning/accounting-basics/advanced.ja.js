/* Accounting & Finance for Non-finance People track: Advanced lessons (level 'adv'):
 * fixed costs and break-even, working capital and the cash cycle, red flags in the numbers.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with taccounting- (CSS: core.css shared pieces + advanced.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var keys = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
      paint: function (a, shown) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); }
    };
    return st;
  };
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-6; };

  var S = [];

  /* ======================= 1. Fixed Costs and Break-even ======================= */
  (function () {
    var st = stage('taccounting-a1-');
    var PRICE = 500, VC = 200, FIXED = 1800000, PRICE2 = 550;
    var CM = PRICE - VC, BE = FIXED / CM, BE2 = Math.ceil(FIXED / (PRICE2 - VC));
    var profit = function (q) { return q * CM - FIXED; };
    var P1 = profit(7000), P2 = profit(7700), UP = Math.round((P2 - P1) / P1 * 100);
    if (CM !== 300 || BE !== 6000 || P1 !== 300000 || P2 !== 510000 || UP !== 70 || BE2 !== 5143) throw new Error('break-even: data drifted');
    var N = notes('break-even', [
      ['t', '# 固定費と損益分岐点'],
      ['t2', 'Hoshiのコーヒースタンド、1か月'],
      ['', ''],
      ['c', '# コスト'],
      ['c1', '- 固定費：家賃と人件費 月¥1.8M'],
      ['c2', '- 変動費：豆・ミルク・カップ 1杯¥200'],
      ['', ''],
      ['r', '# 売上'],
      ['r1', '- 価格 1杯¥500'],
      ['r2', '- 限界利益 = 500 − 200 = 1杯¥300'],
      ['', ''],
      ['b', '# 損益分岐点'],
      ['b1', '- 固定費 ÷ 1杯あたりの限界利益'],
      ['b2', '- 1,800,000 ÷ 300 = 6,000杯'],
      ['', ''],
      ['l', '# 営業レバレッジ'],
      ['l1', '- 7,000杯 → 利益 ¥0.30M'],
      ['l2', '- 7,700杯（+10%）→ ¥0.51M（+70%）'],
      ['', ''],
      ['v', '# てこ（打ち手）'],
      ['v1', '- 価格¥550 → 損益分岐点は約5,143杯'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 始める前に損益分岐点を知る']
    ]);
    var X0 = 70, KX = 0.044, YB = 340, KY = 60;
    var px = function (q) { return X0 + q * KX; }, py = function (yen) { return YB - yen / 1e6 * KY; };
    var line = function (id, p, q1, t, cls) { return wire('taccounting-a1-' + id, 'M' + px(0) + ' ' + py(p(0)) + ' L' + px(q1) + ' ' + py(p(q1)), { cls: 'taccounting-w ' + t + (cls ? ' ' + cls : ''), marker: 'none' }); };
    var WIRES = ['ax', 'ay', 'wf', 'wc', 'wr', 'wr2'];
    var draw = function (a, on) {
      WIRES.forEach(function (w) { var id = 'taccounting-a1-' + w; if (on.indexOf(w) >= 0) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
    };
    var html = svg(
      wire('taccounting-a1-ax', 'M' + X0 + ' ' + YB + ' L' + (px(10000) + 10) + ' ' + YB, { cls: 'taccounting-w gray', marker: 'none' }) +
      wire('taccounting-a1-ay', 'M' + X0 + ' ' + YB + ' L' + X0 + ' 30', { cls: 'taccounting-w gray', marker: 'none' }) +
      line('wf', function () { return FIXED; }, 10000, 'gray', 'dashed') +
      line('wc', function (q) { return FIXED + q * VC; }, 10000, 'red') +
      line('wr', function (q) { return q * PRICE; }, 10000, 'blue') +
      line('wr2', function (q) { return q * PRICE2; }, 9500, 'green', 'dashed')) +
      st.I('t0', X0 - 30, YB + 6, '0', { w: 60, cls: 'taccounting-lbl' }) +
      st.I('t5', px(5000) - 40, YB + 6, '5,000', { w: 80, cls: 'taccounting-lbl' }) +
      st.I('t10', px(10000) - 100, YB + 6, '10,000杯', { w: 120, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('yf', 4, py(FIXED) - 8, '¥1.8M', { w: 60, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('ym', 4, py(5e6) - 8, '¥5.0M', { w: 60, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('leg', X0 + 10, 8, '<span class="chip gray">固定費</span> <span class="chip red">総コスト</span> <span class="chip blue">売上</span>', { w: 420, cls: 'taccounting-chips' }) +
      st.I('dot', px(BE) - 8, py(BE * PRICE) - 8, '', { w: 16, h: 16, cls: 'taccounting-dot amber' }) +
      st.I('dotl', px(BE) - 80, py(BE * PRICE) + 12, '<span class="taccounting-tag amber">6,000杯</span>', { w: 160, cls: 'taccounting-chips' }) +
      st.I('loss', px(2500) - 50, py(1.75e6) - 12, '<span class="taccounting-tag red">赤字</span>', { w: 100, cls: 'taccounting-chips' }) +
      st.I('prof', px(9000) - 50, py(4.05e6) - 12, '<span class="taccounting-tag green">黒字</span>', { w: 100, cls: 'taccounting-chips' }) +
      st.I('unit', 540, 20, '<div class="hd">1杯あたり</div>' +
        '<div class="taccounting-ln"><span>価格</span><b>¥500</b></div>' +
        '<div class="taccounting-ln"><span>変動費</span><b>−¥200</b></div>' +
        '<div class="taccounting-ln"><span>限界利益</span><b>¥300</b></div>', { w: 245, cls: 'card blue' }) +
      st.I('be', 540, 156, '<div class="hd">損益分岐点</div><div class="taccounting-note">¥1,800,000 ÷ ¥300<br>= 月<b>6,000杯</b></div>', { w: 245, cls: 'card amber' }) +
      st.I('lev', 540, 256, '<div class="hd">営業レバレッジ</div>' +
        '<div class="taccounting-ln"><span>7,000杯</span><b>¥0.30M</b></div>' +
        '<div class="taccounting-ln"><span>7,700杯（+10%）</span><b>¥0.51M（+70%）</b></div>', { w: 245, cls: 'card green' }) +
      st.I('lvr', 540, 256, '<div class="hd">打ち手：価格¥550</div><div class="taccounting-note">限界利益は1杯¥350。<br>客数が変わらなければ、損益分岐点は約<b>5,143杯</b>。</div>', { w: 245, cls: 'card green' }) +
      st.moral('固定費がハードルを決め、1個ごとの限界利益がそれを越えていく');
    var AX = 't0 t5 t10 yf ym leg';
    var dotAt = function (a, q, p) {
      a.move(st.id('dot'), px(q) - 8, py(q * p) - 8); a.move(st.id('dotl'), px(q) - 80, py(q * p) + 12);
      a.text('taccounting-a1-dotl', T('<span class="taccounting-tag amber">{n}杯</span>', { n: String(q).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }));
    };
    S.push({
      level: 'adv', id: 'break-even', title: '固定費と損益分岐点', pillar: 'コストの動き', file: 'break-even.md',
      tag: 'コストを<b>固定費</b>と<b>変動費</b>に分け、<b>損益分岐点</b>を求め、少しの売上変化で利益が大きく動く理由を見ます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'c', 'c1'), say: 'Hoshiのコーヒースタンドは、0杯でも10,000杯でも、家賃と人件費に月<b>¥1.8M</b>かかります。これが<b>固定費</b>です。', run: function (a) {
          st.paint(a, AX); draw(a, ['ax', 'ay', 'wf']); dotAt(a, BE, PRICE);
        }, wait: 3800 },
        { line: N.at('c2'), say: '1杯ごとに豆・ミルク・カップで<b>¥200</b>もかかります。この<b>変動費</b>は1杯ごとに増えるので、総コストは¥1.8Mから上がっていきます。', run: function (a) {
          st.paint(a, AX); draw(a, ['ax', 'ay', 'wf', 'wc']); dotAt(a, BE, PRICE);
        }, wait: 3800 },
        { line: N.at('r', 'r1'), say: '1杯の価格は<b>¥500</b>。売上はゼロから始まりますが、コストより速く伸びます。', run: function (a) {
          st.paint(a, AX); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE);
        }, wait: 3400 },
        { line: N.at('r2'), say: 'つまり1杯ごとに<b>¥300</b>の<b>限界利益</b>（価格 − 変動費）が残り、固定費の支払いに回ります。', run: function (a) {
          st.paint(a, AX + ' unit'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE);
        }, wait: 3600 },
        { line: N.at('b', 'b1', 'b2'), say: '<b>損益分岐点</b> = 固定費 ÷ 限界利益 = ¥1,800,000 ÷ ¥300 = 月<b>6,000杯</b>。2本の線がここで交わります。', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE); a.flash(st.id('dot'));
        }, wait: 4000 },
        { line: N.at('b2'), say: '6,000杯未満では<b>赤字</b>。それを超えると、1杯ごとに¥300の<b>利益</b>が加わります。', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl loss prof'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE);
        }, wait: 3600 },
        { line: N.at('l', 'l1', 'l2'), say: '7,000杯なら利益は¥0.30M。10%多く売ると利益は¥0.51Mへ、<b>+70%</b>です。固定費が大きいとこの<b>営業レバレッジ</b>が働きます。逆方向にもです。', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl loss prof lev'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr']); dotAt(a, BE, PRICE); a.flash(st.id('lev'));
        }, wait: 4200 },
        { line: N.at('v', 'v1'), say: '打ち手：価格を¥550に上げると限界利益は¥350になり、客数が変わらなければ損益分岐点は約<b>5,143杯</b>まで下がります。', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl lvr'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr', 'wr2']); dotAt(a, BE2, PRICE2);
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'お店を開く前や商品を出す前に、<b>損益分岐点</b>と、それをどれだけ上回れそうかを知っておきましょう。', run: function (a) {
          st.paint(a, AX + ' unit be dot dotl lvr moral'); draw(a, ['ax', 'ay', 'wf', 'wc', 'wr', 'wr2']); dotAt(a, BE2, PRICE2);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Working Capital and the Cash Cycle ======================= */
  (function () {
    var st = stage('taccounting-a2-');
    var SALES = 365, PERDAY = SALES / 365;
    var ST = [{ dio: 60, dso: 45, dpo: 30 }, { dio: 60, dso: 30, dpo: 30 }, { dio: 60, dso: 30, dpo: 45 }];
    var ccc = function (s) { return s.dio + s.dso - s.dpo; };
    var FREED = (ST[0].dso - ST[1].dso) * PERDAY;
    if (ccc(ST[0]) !== 75 || ccc(ST[1]) !== 60 || ccc(ST[2]) !== 45 || PERDAY !== 1 || FREED !== 15) throw new Error('working-capital: data drifted');
    var N = notes('working-capital', [
      ['t', '# 運転資本とキャッシュ・サイクル'],
      ['t2', 'Hoshiは焙煎豆をカフェに掛けで売る'],
      ['', ''],
      ['d', '# 3つの時計'],
      ['d1', '- 在庫日数（DIO）：豆は60日待つ'],
      ['d2', '- 支払日数（DPO）：仕入先へは30日で払う'],
      ['d3', '- 回収日数（DSO）：カフェは45日で払う'],
      ['', ''],
      ['c', '# キャッシュ・コンバージョン・サイクル'],
      ['c1', '- DIO + DSO − DPO = 60 + 45 − 30 = 75日'],
      ['c2', '- 現金が75日間、事業の外に出ている'],
      ['', ''],
      ['s', '# 短くする'],
      ['s1', '- 売上は年¥365M ≈ 1日¥1.0M'],
      ['s2', '- 30日で回収：約¥15Mが戻る'],
      ['s3', '- 仕入先の支払条件45日（公正・合法に）：差は45日'],
      ['', ''],
      ['g', '# 成長は現金を食う'],
      ['g1', '- 売上が2倍なら、寝ている現金も2倍'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 黒字で成長中でも現金不足になりうる']
    ]);
    var X0 = 160, KD = 5.6, ROWS = [['inv', '在庫の豆', 64, 'amber'], ['pay', '仕入先への未払い', 112, 'purple'], ['rec', 'カフェからの未回収', 160, 'blue'], ['gap', '現金のすき間', 218, 'red']];
    var span = function (k, s) {
      return k === 'inv' ? [0, s.dio] : k === 'pay' ? [0, s.dpo] : k === 'rec' ? [s.dio, s.dio + s.dso] : [s.dpo, s.dio + s.dso];
    };
    var txt = function (k, s) {
      return T(k === 'inv' ? 'DIO {n}日' : k === 'pay' ? 'DPO {n}日' : k === 'rec' ? 'DSO {n}日' : '{n}日', { n: k === 'inv' ? s.dio : k === 'pay' ? s.dpo : k === 'rec' ? s.dso : ccc(s) });
    };
    var html = '';
    ROWS.forEach(function (r) {
      var sp = span(r[0], ST[0]);
      html += st.I('rl-' + r[0], 6, r[2] + 6, r[1], { w: 146, cls: 'taccounting-lbl taccounting-left' }) +
        st.I(r[0], X0 + sp[0] * KD, r[2], '<span id="taccounting-a2-n-' + r[0] + '">' + txt(r[0], ST[0]) + '</span>', { w: (sp[1] - sp[0]) * KD, h: 32, cls: 'taccounting-bar taccounting-tbar ' + r[3] });
    });
    [0, 30, 45, 60, 90, 105].forEach(function (d) {
      html += st.I('d' + d, X0 + d * KD - 20, 262, String(d), { w: 40, cls: 'taccounting-lbl' });
    });
    html += st.I('axis', X0, 256, '', { w: 105 * KD, cls: 'taccounting-base' }) +
      st.I('dl', X0 + 105 * KD - 60, 278, '日', { w: 60, cls: 'taccounting-lbl' });
    var EVS = [['e0', '豆が届く'], ['e1', '仕入先に支払う'], ['e2', 'カフェに売る'], ['e3', '入金']];
    var EY = [12, 36, 12, 36];
    EVS.forEach(function (e, i) { html += st.I(e[0], X0 - 70, EY[i], '<span class="chip gray">' + e[1] + '</span>', { w: 140, cls: 'taccounting-chips taccounting-ev' }); });
    html += st.I('f', 20, 304, '<div class="hd">キャッシュ・コンバージョン・サイクル</div><div class="taccounting-note" id="taccounting-a2-ft">DIO 60 + DSO 45 − DPO 30 = <b>75日</b></div>', { w: 340, cls: 'card red' }) +
      st.I('cash', 380, 304, '<div class="hd">1日の重み</div><div class="taccounting-note">売上は年¥365M ≈ 1日¥1.0M。<br>回収を15日早めると約<b>¥15M</b>が戻ります。</div>', { w: 400, cls: 'card green' }) +
      st.I('grow', 380, 304, '<div class="hd">成長は現金を食う</div><div class="taccounting-note">売上×2 → 在庫と売掛金も×2。<br>現金は利益が入る<b>前に</b>出ていきます。</div>', { w: 400, cls: 'card amber' }) +
      st.moral('サイクルを短く：在庫は早く売り、回収は早く、仕入先とは公正な条件で');
    var lay = function (a, n) {
      var s = ST[n];
      ROWS.forEach(function (r) {
        var sp = span(r[0], s), id = st.id(r[0]);
        a.css(id, 'left', (X0 + sp[0] * KD) + 'px'); a.css(id, 'width', ((sp[1] - sp[0]) * KD) + 'px');
        a.text('taccounting-a2-n-' + r[0], txt(r[0], s));
      });
      var at = [0, s.dpo, s.dio, s.dio + s.dso];
      EVS.forEach(function (e, i) { a.move(st.id(e[0]), X0 + at[i] * KD - 70, EY[i]); });
      a.text('taccounting-a2-ft', T('DIO {a} + DSO {b} − DPO {c} = <b>{d}日</b>', { a: s.dio, b: s.dso, c: s.dpo, d: ccc(s) }));
    };
    var TL = 'axis dl d0 d30 d45 d60 d90 d105 rl-inv rl-pay rl-rec rl-gap';
    S.push({
      level: 'adv', id: 'working-capital', title: '運転資本とキャッシュ・サイクル', pillar: '現金', file: 'working-capital.md',
      tag: '仕入先に払うと現金が出ていき、顧客が払うと戻ってきます。その差を測るのが<b>キャッシュ・コンバージョン・サイクル</b>です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'd', 'd1'), say: '0日目：生豆が届きます。焙煎して売れるまでの60日間、<b>在庫</b>として置かれます。', run: function (a) {
          st.paint(a, TL + ' inv e0'); lay(a, 0);
        }, wait: 3600 },
        { line: N.at('d2'), say: '30日目：Hoshiが豆の仕入先に支払います。これが30日の<b>支払日数</b>（DPO）です。', run: function (a) {
          st.paint(a, TL + ' inv pay e0 e1'); lay(a, 0);
        }, wait: 3400 },
        { line: N.at('d3'), say: '60日目：焙煎豆が掛けでカフェへ。カフェが払うのは45日後で、これが<b>売上債権回転日数</b>（DSO）です。', run: function (a) {
          st.paint(a, TL + ' inv pay rec e0 e1 e2'); lay(a, 0);
        }, wait: 3800 },
        { line: N.at('d3'), say: '105日目：豆が届いてから3か月以上たって、ようやく現金が入ります。', run: function (a) {
          st.paint(a, TL + ' inv pay rec e0 e1 e2 e3'); lay(a, 0);
        }, wait: 3400 },
        { line: N.at('c', 'c1', 'c2'), say: '支払い（30日目）から入金（105日目）までが<b>75日の現金のすき間</b>。DIO + DSO − DPO、つまりキャッシュ・コンバージョン・サイクルです。', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f'); lay(a, 0); a.flash(st.id('gap'));
        }, wait: 4000 },
        { line: N.at('s', 's1', 's2'), say: '売上は年¥365M、1日あたり約¥1.0M。45日ではなく<b>30日</b>で回収すれば、約<b>¥15M</b>の現金が事業に戻ります。', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f cash'); lay(a, 1); a.flash(st.id('rec'));
        }, wait: 4200 },
        { line: N.at('s3'), say: '仕入先と、公正かつ法律の範囲で<b>45日</b>の支払条件に合意すれば、すき間は45日に縮みます。', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f cash'); lay(a, 2); a.flash(st.id('pay'));
        }, wait: 3800 },
        { line: N.at('g', 'g1'), say: '<b>成長は現金を食います</b>。売上が2倍になれば、在庫と売掛金に寝る現金も、利益が入る前に2倍になります。', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f grow'); lay(a, 2);
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: '黒字で成長している会社でも<b>現金が足りなくなる</b>ことがあります。利益だけでなくサイクルを見ましょう。', run: function (a) {
          st.paint(a, TL + ' inv pay rec gap e0 e1 e2 e3 f moral'); lay(a, 2);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Red Flags in the Numbers ======================= */
  (function () {
    var st = stage('taccounting-a3-');
    var ONEOFF = 3;
    var D = [
      ['sales', '売上', 100, 110],
      ['np', '当期純利益', 8, 10],
      ['rec', '売掛金', 12, 18],
      ['inv', '在庫', 15, 24],
      ['ocf', '営業キャッシュ・フロー', 9, 2],
      ['und', '一時的な利益を除いた利益', 8, 10 - ONEOFF]
    ];
    var chg = function (r) { var v = Math.round((r[3] - r[2]) / r[2] * 1000) / 10; return (v > 0 ? '+' : '−') + Math.abs(v) + '%'; };
    var CH = D.map(chg);
    if (CH.join(' ') !== '+10% +25% +50% +60% −77.8% −12.5%') throw new Error('red-flags: data drifted');
    var N = notes('red-flags', [
      ['t', '# 数字に潜むレッドフラッグ'],
      ['t2', 'Nami Gadgets（架空）、単位：百万円'],
      ['', ''],
      ['h', '# 見出し'],
      ['h1', '- 売上+10%で純利益 8 → 10（+25%）'],
      ['', ''],
      ['f', '# 中身を見る'],
      ['f1', '- 売掛金+50%：支払いが遅い？売上の前倒し？'],
      ['f2', '- 在庫+60%：売れ残りが積み上がる'],
      ['f3', '- 営業キャッシュ・フロー 9 → 2'],
      ['', ''],
      ['n', '# 注記を読む'],
      ['n1', '- 一時的な利益：土地売却益¥3M'],
      ['n2', '- 実質的な利益 8 → 7（−12.5%）'],
      ['', ''],
      ['a', '# どうするか'],
      ['a1', '- フラッグは疑問であって不正の証拠ではない'],
      ['a2', '- 利益と現金を数年分比べる'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 利益と現金が食い違ったら理由を聞く']
    ]);
    var Y0 = 58, DY = 44;
    var tone = function (i) { return i === 0 ? 'gray' : i === 1 ? 'green' : 'red'; };
    var FLAGS = [
      '',
      '',
      '売上の5倍の速さで増加：支払いが遅い？それとも売上の前倒し計上？',
      '在庫の積み上がり：値引きや評価損が続くかも',
      '利益は増、現金は減：利益が現金になっていない',
      '本当の傾向は上向きではなく下向き'
    ];
    var html = st.I('head', 20, 6, '<span class="taccounting-tag green">見出し：純利益+25%</span>', { w: 420, cls: 'taccounting-chips' }) +
      st.I('th', 20, Y0 - 24, '<div class="taccounting-a3-row taccounting-a3-th"><span></span><span>1年目</span><span>2年目</span><span>増減</span></div>', { w: 420 });
    D.forEach(function (r, i) {
      html += st.I('r' + i, 20, Y0 + i * DY, '<div class="taccounting-a3-row ' + tone(i) + '"><span>' + r[1] + '</span><b>' + r[2] + '</b><b>' + r[3] + '</b><span class="taccounting-tag ' + tone(i) + '">' + CH[i] + '</span></div>', { w: 420 });
      if (FLAGS[i]) html += st.I('f' + i, 456, Y0 + i * DY, '<span>⚑</span> ' + FLAGS[i], { w: 330, cls: 'taccounting-a3-flag' });
    });
    html += st.I('note', 20, Y0 + 6 * DY + 6, '<div class="hd">注記12：その他の収益</div><div class="taccounting-note">土地売却益：<b>¥3M</b>（一時的）</div>', { w: 420, cls: 'card purple' }) +
      st.I('act', 456, Y0 + 6 * DY + 6, '<div class="hd">どうするか</div><div class="taccounting-note">経営陣に聞き、注記を読み、3〜5年分の現金と利益を比べます。</div>', { w: 330, cls: 'card blue' }) +
      st.moral('利益と現金が食い違ったら、現金を信じて理由を問う');
    var R = function (n) { var o = ['head', 'th']; for (var i = 0; i < n; i++) o.push('r' + i); return o.join(' '); };
    S.push({
      level: 'adv', id: 'red-flags', title: '数字に潜むレッドフラッグ', pillar: '分析', file: 'red-flags.md',
      tag: '増えている利益が問題を隠していることもあります。<b>売掛金</b>、<b>在庫</b>、<b>キャッシュ・フロー</b>、<b>一時的な利益</b>を確認しましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'h', 'h1'), say: 'Nami Gadgetsが、売上10%増で<b>純利益+25%</b>を発表しました。良いニュースでしょうか？', run: function (a) {
          st.paint(a, R(2));
        }, wait: 3400 },
        { line: N.at('f', 'f1'), say: '<b>売掛金</b>は50%増、売上の5倍の速さです。顧客の支払いが遅れているか、売上を早く計上しすぎています。', run: function (a) {
          st.paint(a, R(3) + ' f2'); a.flash(st.id('f2'));
        }, wait: 3800 },
        { line: N.at('f2'), say: '<b>在庫</b>は60%増：商品が売れずに積み上がっています。あとで値引きや評価損が必要になるかもしれません。', run: function (a) {
          st.paint(a, R(4) + ' f2 f3'); a.flash(st.id('f3'));
        }, wait: 3600 },
        { line: N.at('f3'), say: '利益が増えたのに、<b>営業キャッシュ・フロー</b>は¥9Mから¥2Mに減りました。利益が現金になっていません。', run: function (a) {
          st.paint(a, R(5) + ' f2 f3 f4'); a.flash(st.id('f4'));
        }, wait: 3800 },
        { line: N.at('n', 'n1'), say: '財務諸表の注記には、土地売却による一時的な<b>¥3Mの利益</b>があります。本物の利益ですが、繰り返しません。', run: function (a) {
          st.paint(a, R(5) + ' f2 f3 f4 note'); a.flash(st.id('note'));
        }, wait: 3800 },
        { line: N.at('n2'), say: 'それを除くと、実質的な利益は¥8Mから¥7Mへ<b>減少</b>（−12.5%）。見出しとは逆の話です。', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note'); a.flash(st.id('r5'));
        }, wait: 3800 },
        { line: N.at('f', 'n'), say: '4つのフラッグ、1つのパターン：成長は<b>帳簿の上だけ</b>で、現金にはなっていません。1つずつなら説明がつくこともありますが、そろえば答えが必要です。', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note'); a.flash(st.id('f2 f3 f4 f5'));
        }, wait: 3800 },
        { line: N.at('a', 'a1', 'a2'), say: 'レッドフラッグは<b>疑問であって証拠ではありません</b>。経営陣に聞き、注記を読み、数年分の現金と利益を比べましょう。', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note act');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: '利益と現金が長く食い違うときは、<b>現金を信じて</b>理由を問いましょう。', run: function (a) {
          st.paint(a, R(6) + ' f2 f3 f4 f5 note act moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'break-even': {
      facts: [
        ['固定費', '一定の活動量の範囲では変わらない：家賃、正社員の給与、リース料'],
        ['変動費', '1個ごとに増える：材料、包装、カード手数料'],
        ['限界利益', '価格 − 1個あたり変動費。1個ごとに固定費の回収に回る額'],
        ['損益分岐点', '固定費 ÷ 1個あたり限界利益'],
        ['安全余裕率', '見込みの売上が損益分岐点をどれだけ上回っているか'],
        ['営業レバレッジ', '固定費が大きいと、売上の小さな変化が利益の大きな変化になる']
      ],
      pitfalls: [
        '固定費がずっと固定だと思うこと：能力の上限を超えれば人や場所が追加で必要になります。',
        '値上げしても販売数が変わらないと思い込むこと：顧客の反応を確かめましょう。',
        '営業レバレッジが両方向に効くのを忘れること：10%減は10%増と同じだけ効きます。'
      ],
      uses: [
        '新しい店舗・イベント・商品が採算に乗るかを確かめる。',
        '有料サービスが成り立つ最低限の席数やユーザー数を決める。',
        '少しの売上減で利益が消える理由をチームに説明する。'
      ],
      interview: [
        { q: '固定費が月¥3M、価格¥2,000、変動費¥800。損益分岐点は？', a: '限界利益は1個¥1,200なので、¥3,000,000 ÷ ¥1,200 = 月2,500個です。' },
        { q: '固定費の大きい事業はなぜリスクがあるのですか？', a: '売上が落ちてもコストが減らないので、利益が大きく振れます。良い年には大きくプラス、悪い年には痛手になります。' }
      ]
    },
    'working-capital': {
      facts: [
        ['運転資本', '主に 売掛金 + 在庫 − 買掛金：日々の営業に寝ている現金'],
        ['DIO', '在庫回転日数：在庫 ÷ 売上原価 × 365'],
        ['DSO', '売上債権回転日数：売掛金 ÷ 売上高 × 365'],
        ['DPO', '仕入債務回転日数：買掛金 ÷ 売上原価 × 365'],
        ['キャッシュ・コンバージョン・サイクル', 'DIO + DSO − DPO（日数）'],
        ['日本の慣行', '「月末締め翌月末払い」はよくあるパターン']
      ],
      pitfalls: [
        '小さな仕入先に支払条件をどんどん延ばさせること：不公正で、法律違反になることもあります。日本には小規模な下請事業者を支払遅延から守るルールがあります。条件を変える前に最新のルール（公正取引委員会）を確認しましょう。',
        '在庫を減らしすぎて品切れになり、売上を逃すこと。',
        '利益の予測だけで、現金の予測なしに成長を計画すること。'
      ],
      uses: [
        '新しい顧客との契約で支払条件を決める。',
        '請求書を期限どおりに出す。1日遅れるごとに入金も遅れるため。',
        '急成長の計画の前に13週間の資金繰り予測を作る。'
      ],
      interview: [
        { q: '成長していて黒字の会社が、なぜ現金不足になるのですか？', a: '顧客が払う前に、在庫や人件費を払うからです。売上が伸びると売掛金と在庫も増えて現金が寝てしまい、利益や借入枠を上回ることがあります。' },
        { q: 'キャッシュ・コンバージョン・サイクルを短くする方法を3つ挙げてください。', a: '回収を早める（明確な条件、すぐの請求、督促）、在庫を減らす（予測の改善）、そして合法で受け入れられる範囲で仕入先と公正な、より長い支払条件に合意することです。' }
      ]
    },
    'red-flags': {
      facts: [
        ['財務諸表の注記', '会計方針、一時的な項目、内訳などを説明する、財務諸表の後のページ'],
        ['一時的（特別）項目', '土地の売却のように繰り返さない利益や損失。日本基準では特別利益 / 特別損失として示す'],
        ['実質的な利益', '一時的な項目を除いた利益。定義は会社によって異なる'],
        ['評価損（減損・評価減）', '帳簿価額より価値が下がった在庫や資産の価値を引き下げること'],
        ['利益の質', '利益のうち、どれだけが繰り返し得られ、現金の裏付けがあるか']
      ],
      pitfalls: [
        '見出しやプレスリリースだけを読むこと。',
        'すべてのフラッグを不正と決めつけること：期末に大口注文を納品したなど、正当な理由がよくあります。',
        '1年分だけ見ること：パターンは3〜5年で見えてきます。'
      ],
      uses: [
        '仕入先、提携先、買収先のデューデリジェンス。',
        '信用取引を広げる前に、顧客の健全性を確認する。',
        '投資家や経営陣との会議で、より鋭い質問をする。'
      ],
      interview: [
        { q: '利益は増えたのに営業キャッシュ・フローが大きく減りました。何を確認しますか？', a: '売掛金と在庫の変化、期末近くの売上計上、一時的または非資金の利益、そしてコストが貸借対照表に移されていないかです。' },
        { q: '財務諸表だけでなく、なぜ注記を読むのですか？', a: '注記は、一時的な項目、会計方針の変更、関連当事者との取引、そして要約の数字に隠れたリスクを説明しているからです。' }
      ]
    }
  });
})();

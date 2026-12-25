/* Financial Investing Basics track: Intermediate lessons (level 'mid'):
 * diversification, index funds and costs, investing a fixed amount every month.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with ivb- (CSS: core.css holds the shared pieces).
 * People, companies, funds and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return '¥' + fmt(n); };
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
  /* a lesson's stage: every item is toggled by paint(); every wire is drawn or undrawn by paint() */
  var stage = function (pre) {
    var keys = [], wk = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      W: function (k, d, cls, marker) { wk.push(k); return wire(pre + k, d, { cls: 'ivb-w ' + (cls || ''), marker: marker || 'none' }); },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral ivb-moral' }); },
      paint: function (a, shown, drawn) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
        var dw = drawn ? drawn.split(' ') : [];
        wk.forEach(function (k) { if (dw.indexOf(k) >= 0) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); },
      text: function (a, k, html) { a.text(pre + k, html); },
      h: function (a, k, h, h2) { a.css(pre + k, '--h', Math.round(h) + 'px'); a.css(pre + k, '--h2', Math.round(h2 || 0) + 'px'); },
      w: function (a, k, w) { a.css(pre + k, '--w', Math.round(w) + 'px'); }
    };
    return st;
  };
  /* a vertical bar item: fill (+ optional second fill on top), value above, label below */
  var bar = function (st, k, x, y, w, h, tone, label) {
    return st.I(k, x, y, '<i class="ivb-f"></i><i class="ivb-f2"></i><b class="ivb-bv"></b><span class="ivb-bl">' + label + '</span>', { w: w, h: h, cls: 'ivb-bar ' + tone });
  };
  var hbar = function (st, k, x, y, w, h, tone) {
    return st.I(k, x, y, '<i class="ivb-hf"></i><b class="ivb-hv"></b>', { w: w, h: h, cls: 'ivb-hbar ' + tone });
  };
  var inner = function (a, id, sel, html) { var e = a.el(id); if (e) e.querySelector(sel).innerHTML = html; };
  var setBar = function (a, st, k, val, h, h2) { st.h(a, k, h, h2); inner(a, st.id(k), '.ivb-bv', val); };
  var setH = function (a, st, k, val, w) { st.w(a, k, w); inner(a, st.id(k), '.ivb-hv', val); };
  var near = function (x, y, tol) { return Math.abs(x - y) <= (tol || 0.5); };
  var path = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); };

  var S = [];

  /* ======================= 4. Diversification ======================= */
  (function () {
    var st = stage('ivb-m1-');
    var START = 1000000, CRASH = -80, NCO = 20, EACH = START / NCO;
    var RET = [-80, 12, 5, -3, 20, 8, -10, 15, 6, 2, 30, -5, 9, 11, -2, 4, 18, 7, -6, 10];
    var MKT = [-31, -18, -27, -22, -35, -20, -29, -24, -16, -33, -26, -21, -28, -19, -30, -23, -25, -17, -32, -24];
    var ONE = Math.round(START * (1 + CRASH / 100)), HIT = EACH * CRASH / 100, AFTER = START + HIT;
    var TOT = RET.reduce(function (s, r) { return s + EACH * (1 + r / 100); }, 0), PCT = (TOT / START - 1) * 100;
    var MTOT = MKT.reduce(function (s, r) { return s + EACH * (1 + r / 100); }, 0), MPCT = (MTOT / START - 1) * 100;
    /* umbrella shop and ice-cream shop: [rainy, sunny] returns in % */
    var UMB = [20, -10], ICE = [-10, 20], MIX = [(UMB[0] + ICE[0]) / 2, (UMB[1] + ICE[1]) / 2];
    if (ONE !== 200000 || EACH !== 50000 || HIT !== -40000 || AFTER !== 960000 || Math.round(TOT) !== 1025500 || !near(PCT, 2.55, 0.001) ||
      Math.round(MTOT) !== 750000 || !near(MPCT, -25, 0.001) || MIX[0] !== 5 || MIX[1] !== 5 || RET.length !== NCO || MKT.length !== NCO)
      throw new Error('diversify: data drifted');
    var N = notes('diversify', [
      ['t', '# 分散投資'],
      ['t1', 'ハナ（架空）が ¥1,000,000 を投資'],
      ['', ''],
      ['o', '# 1社に全部'],
      ['o1', '- クモ・ロボティクスが80%下落 → 残り ¥200,000'],
      ['', ''],
      ['s', '# 20社に分ける'],
      ['s1', '- 各 ¥50,000'],
      ['s2', '- 1社が80%下落 → −¥40,000、わずか −4%'],
      ['s3', '- 20社合計：1年で +2.6%'],
      ['', ''],
      ['p', '# 違う動きをするものを選ぶ'],
      ['p1', '- 傘の店：雨の年 +20%、晴れの年 −10%'],
      ['p2', '- アイスの店：雨の年 −10%、晴れの年 +20%'],
      ['p3', '- 半分ずつ：どちらの天気でも +5%'],
      ['', ''],
      ['l', '# 限界'],
      ['l1', '- 市場全体の下落はほぼすべてに及ぶ'],
      ['l2', '- 国、資産の種類、時間でも分散する'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 1社に将来を決めさせない']
    ]);
    var GX = 40, GY = 70, TW = 66, TH = 56, GAP = 8;
    var tx = function (i) { return GX + (i % 5) * (TW + GAP); }, ty = function (i) { return GY + Math.floor(i / 5) * (TH + GAP); };
    var tiles = function (a, mode) {
      for (var i = 0; i < NCO; i++) {
        var r = mode === 'all' ? RET[i] : mode === 'mkt' ? MKT[i] : (mode === 'one' && i === 0 ? CRASH : null);
        var t = r === null ? 'blue' : r < 0 ? 'red' : 'green';
        st.tone(a, 'g' + i, t);
        st.text(a, 'g' + i, (i === 0 ? 'クモ' : '#' + (i + 1)) + '<small>' + (r === null ? '¥50,000' : (r > 0 ? '+' : '') + r + '%') + '</small>');
      }
    };
    var G = []; for (var i = 0; i < NCO; i++) G.push('g' + i);
    var GRID = G.join(' ');
    var weather = function (a, k) {
      var w = k === 0 ? '🌧 雨の年' : '☀ 晴れの年';
      st.text(a, 'wx', '<div class="ivb-cap">' + w + '</div>');
      var row = function (key, name, r) {
        st.text(a, key, '<div class="hd">' + name + '</div><div class="ivb-big ' + (r > 0 ? 'green' : 'red') + '">' + (r > 0 ? '+' : '') + r + '%</div>');
        st.tone(a, key, r > 0 ? 'green' : 'red');
      };
      row('um', '傘の店', UMB[k]); row('ic', 'アイスの店', ICE[k]);
      st.text(a, 'mx', '<div class="hd">半分ずつ</div><div class="ivb-big blue">+' + MIX[k] + '%</div>');
    };
    S.push({
      level: 'mid', id: 'diversify', title: '分散投資', pillar: '分散', file: 'diversify.md',
      tag: 'お金を多くの投資に分ければ、1つが大失敗しても失うのは少しで済み、全部ではありません。',
      code: N.code,
      html: G.map(function (k, i) { return st.I(k, tx(i), ty(i), '', { w: TW, h: TH, cls: 'ivb-tile blue' }); }).join('') +
        st.I('one', 60, 90, '', { w: 300, h: 220, cls: 'ivb-tile blue' }) +
        st.I('gh', 40, 30, '<div class="ivb-cap">ハナの ¥1,000,000</div>', { w: 360 }) +
        st.I('card', 440, 60, '', { w: 330, cls: 'card gray ivb-card' }) +
        st.I('wx', 40, 40, '', { w: 720, cls: 'ivb-c' }) +
        st.I('um', 60, 110, '', { w: 200, cls: 'card ivb-card ivb-c' }) +
        st.I('ic', 300, 110, '', { w: 200, cls: 'card ivb-card ivb-c' }) +
        st.I('mx', 540, 110, '', { w: 200, cls: 'card blue ivb-card ivb-c' }) +
        st.I('wn', 60, 250, '<div class="ivb-note">どちらの店も単独では良い年と悪い年があります。両方持てば、一方の悪い年がもう一方の良い年になり、全体の動きはずっと小さくなります。</div>', { w: 680, cls: 'ivb-c' }) +
        st.moral('1社にあなたの将来を決めさせないこと'),
      steps: [
        { line: N.at('t', 't1', 'o'), say: 'ハナは <b>¥1,000,000</b> を全部、話題の1社、クモ・ロボティクス（架空）に入れます。', run: function (a) {
          st.tone(a, 'one', 'blue'); st.text(a, 'one', '<div class="ivb-big">クモ・ロボティクス<small>¥1,000,000 · ハナのお金の100%</small></div>');
          st.text(a, 'card', '<div class="hd">かご1つ</div><div class="ivb-li">クモが好調ならハナも好調。クモが失敗すれば、彼女の計画も失敗します。</div>');
          st.paint(a, 'gh one card');
        }, wait: 3400 },
        { line: N.at('o1'), say: '製品の失敗と不祥事で、クモの株価は <b>80%</b> 下落。ハナの手元には <b>¥200,000</b> しか残らず、戻ってこないかもしれません。', run: function (a) {
          st.tone(a, 'one', 'red'); st.text(a, 'one', '<div class="ivb-big red">' + yen(ONE) + '<small>クモ・ロボティクス ' + CRASH + '%</small></div>');
          st.text(a, 'card', '<div class="hd">かご1つ</div><div class="ivb-ln ivb-bad"><span>ハナのお金</span><b>' + yen(ONE) + '</b></div><div class="ivb-li">1社の悪いニュースが、ハナの結果のすべてになりました。</div>');
          st.paint(a, 'gh one card'); a.flash(st.id('one'));
        }, wait: 3800 },
        { line: N.at('s', 's1'), say: '代わりに、お金を <b>20の違う会社</b>に、<b>¥50,000</b> ずつ分けます。', run: function (a) {
          tiles(a, 'none');
          st.text(a, 'card', '<div class="hd">かご20個</div><div class="ivb-ln"><span>1社あたり</span><b>' + yen(EACH) + '</b></div><div class="ivb-li">どの会社もお金の <b>5%</b> だけ。</div>');
          st.paint(a, 'gh card ' + GRID);
        }, wait: 3400 },
        { line: N.at('s2'), say: 'クモはやはり80%下落します。でも ¥50,000 だけだったので、ハナの損は <b>¥40,000</b>、お金の約 <b>4%</b> です。', run: function (a) {
          tiles(a, 'one');
          st.text(a, 'card', '<div class="hd">かご20個</div><div class="ivb-ln ivb-bad"><span>クモでの損</span><b>−' + yen(-HIT) + '</b></div><div class="ivb-ln"><span>ハナのお金</span><b>' + yen(AFTER) + '</b></div><div class="ivb-li">大失敗が、計画の崩壊ではなく<b>ただの悪い日</b>になりました。</div>');
          st.paint(a, 'gh card ' + GRID); a.flash(st.id('g0'));
        }, wait: 3800 },
        { line: N.at('s3'), say: 'その間、ほかの会社にもそれぞれの1年があります。全部合わせると、クモの暴落を含んでいてもポートフォリオは <b>+2.6%</b> で終わります。', run: function (a) {
          tiles(a, 'all');
          st.text(a, 'card', '<div class="hd">20社の1年後</div><div class="ivb-ln ivb-good"><span>ポートフォリオ</span><b>' + yen(TOT) + '</b></div><div class="ivb-ln"><span>変化</span><b>+' + PCT.toFixed(1) + '%</b></div><div class="ivb-li">勝ちと負けが一部<b>打ち消し合う</b>。</div>');
          st.paint(a, 'gh card ' + GRID);
        }, wait: 4000 },
        { line: N.at('p', 'p1', 'p2'), say: '分散が最もよく効くのは、<b>違う動き</b>をするもの同士です。雨の年、傘の店は20%増え、アイスの店は10%減ります。', run: function (a) {
          weather(a, 0); st.paint(a, 'wx um ic');
        }, wait: 3800 },
        { line: N.at('p3'), say: '晴れの年は逆になります。<b>半分ずつ</b>持てば、どちらの天気でも <b>+5%</b>。振れは打ち消され、リターンは残ります。', run: function (a) {
          weather(a, 1); st.paint(a, 'wx um ic mx wn'); a.flash(st.id('mx'));
        }, wait: 4200 },
        { line: N.at('l', 'l1', 'l2'), say: '限界：<b>市場全体</b>の下落では、ほぼすべてが一緒に下がります。ここでは −25%。だから<b>国や資産の種類</b>でも分散し、長い期間で考えます。', run: function (a) {
          tiles(a, 'mkt');
          st.text(a, 'card', '<div class="hd">市場全体の下落</div><div class="ivb-ln ivb-bad"><span>ポートフォリオ</span><b>' + yen(MTOT) + '</b></div><div class="ivb-ln"><span>変化</span><b>' + MPCT.toFixed(0) + '%</b></div><div class="ivb-li">分散で消せるのは<b>1社</b>のリスクで、市場全体のリスクは消せない。</div>');
          st.paint(a, 'gh card ' + GRID);
        }, wait: 4400 },
        { line: N.at('k', 'k1'), say: '分散は「タダの昼食」に最も近いものです。市場のリターンをあきらめずに、1社ごとの<b>リスクを減らせます</b>。', run: function (a) {
          tiles(a, 'all');
          st.text(a, 'card', '<div class="hd">20社の1年後</div><div class="ivb-ln ivb-good"><span>ポートフォリオ</span><b>' + yen(TOT) + '</b></div><div class="ivb-ln"><span>変化</span><b>+' + PCT.toFixed(1) + '%</b></div><div class="ivb-li">勝ちと負けが一部<b>打ち消し合う</b>。</div>');
          st.paint(a, 'gh card moral ' + GRID);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 5. Index Funds and Costs ======================= */
  (function () {
    var st = stage('ivb-m2-');
    /* a five-company mini index, weighted by market value (¥ trillion, fictional) */
    var CO = [['アサヒ・モーターズ', 30, 'blue'], ['ヒカリ銀行', 24, 'purple'], ['ナミ食品', 18, 'green'], ['ツバサ航空', 16, 'amber'], ['モリ製薬', 12, 'red']];
    var CAP = CO.reduce(function (s, c) { return s + c[1]; }, 0);
    var WT = CO.map(function (c) { return c[1] / CAP * 100; });
    var START = 1000000, GROSS = 5, FEE_I = 0.1, FEE_A = 1.5, YRS = 30, LOAD = 3;
    var grow = function (fee, n) { return START * Math.pow(1 + (GROSS - fee) / 100, n); };
    var VI = Math.round(grow(FEE_I, YRS)), VA = Math.round(grow(FEE_A, YRS)), GAP = VI - VA;
    var FI1 = START * FEE_I / 100, FA1 = START * FEE_A / 100, LOADY = START * LOAD / 100;
    var INV = 1000000, BUY = INV * WT[0] / 100;
    if (CAP !== 100 || WT[0] !== 30 || VI !== 4200149 || VA !== 2806794 || GAP !== 1393355 || FI1 !== 1000 || FA1 !== 15000 || LOADY !== 30000 || BUY !== 300000)
      throw new Error('index-funds: data drifted');
    var N = notes('index-funds', [
      ['t', '# インデックスファンドとコスト'],
      ['', ''],
      ['i', '# 指数は重みつきのリスト'],
      ['i1', '- ミニ指数（架空）：時価総額で重みをつけた5社'],
      ['i2', '- アサヒ・モーターズは指数の30%'],
      ['', ''],
      ['f', '# 2種類のファンド'],
      ['f1', '- インデックスファンド：リスト全体を同じ重みで持つ'],
      ['f2', '- アクティブファンド：運用者が選び、指数に勝とうとする'],
      ['', ''],
      ['c', '# コスト（例）'],
      ['c1', '- インデックスファンド：年0.1% · アクティブファンド：年1.5%'],
      ['c2', '- 毎日ファンドから差し引かれる：請求書は来ない'],
      ['c3', '- ¥1,000,000、コスト前5%、30年：'],
      ['c4', '- 0.1% → ¥4,200,149 · 1.5% → ¥2,806,794'],
      ['c5', '- 購入時に3%の販売手数料を取るファンドもある'],
      ['', ''],
      ['e', '# 根拠'],
      ['e1', '- 長期では、多くのアクティブファンドがコスト後に指数を下回る'],
      ['', ''],
      ['j', '# 日本語の用語'],
      ['j1', '- 投資信託 とうししんたく · ファンド'],
      ['j2', '- 信託報酬 しんたくほうしゅう · 毎年のファンドの費用'],
      ['j3', '- 基準価額 きじゅんかがく · 1口の価格 · ノーロード · 販売手数料なし'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- リターンは選べないが、コストは選べる']
    ]);
    var BX = 40, BW = 380;
    var segs = function (pre, y, h) {
      var x = BX, out = '';
      CO.forEach(function (c, i) {
        var w = Math.round(BW * WT[i] / 100);
        out += st.I(pre + i, x, y, '<b>' + WT[i] + '%</b>', { w: w - 4, h: h, cls: 'ivb-tile ' + c[2] });
        x += w;
      });
      return out;
    };
    var SEG = function (p) { return CO.map(function (c, i) { return p + i; }).join(' '); };
    var X0 = 60, XS = 12, YB = 340, YT = 70, VMAX = 4.5e6, VMIN = 0.8e6;
    var px = function (n) { return X0 + n * XS; }, py = function (v) { return YB - (v - VMIN) / (VMAX - VMIN) * (YB - YT); };
    var pts = function (fee) { var p = []; for (var n = 0; n <= YRS; n++) p.push([px(n), py(grow(fee, n))]); return p; };
    var html = svg(
      st.W('ax', 'M' + X0 + ' ' + YB + ' L' + px(YRS) + ' ' + YB + ' M' + X0 + ' ' + YB + ' L' + X0 + ' ' + (YT - 10), 'ivb-ax') +
      st.W('li', path(pts(FEE_I)), 'green ivb-fat') +
      st.W('la', path(pts(FEE_A)), 'red ivb-fat')) +
      st.I('ih', BX, 40, '<div class="ivb-cap">ミニ指数：規模で重みをつけた5社</div>', { w: BW }) +
      segs('s', 70, 60) +
      st.I('leg', BX, 140, CO.map(function (c) { return '<span class="ivb-tag ' + c[2] + '">' + c[0] + '</span>'; }).join(' '), { w: BW, cls: 'ivb-tagbox' }) +
      st.I('fh', BX, 230, '<div class="ivb-cap">インデックスファンド：リストをまねる<small>¥1,000,000 → アサヒ・モーターズに ¥300,000、ほかも同様</small></div>', { w: BW }) +
      segs('x', 280, 50) +
      st.I('ah', BX, 230, '<div class="ivb-cap">アクティブファンド：運用者が選ぶ<small>指数に勝とうと2社に賭ける</small></div>', { w: BW }) +
      st.I('a0', BX, 280, '<b>55%</b>', { w: 205, h: 50, cls: 'ivb-tile purple' }) +
      st.I('a1', BX + 209, 280, '<b>45%</b>', { w: 167, h: 50, cls: 'ivb-tile amber' }) +
      st.I('card', 450, 60, '', { w: 320, cls: 'card gray ivb-card' }) +
      st.I('y0', X0 - 40, YB + 6, 'スタート', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('y30', px(YRS) - 40, YB + 6, '30年', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('vi', px(YRS) - 150, py(VI) - 30, '<span class="ivb-tag green">0.1% · ' + yen(VI) + '</span>', { w: 160, cls: 'ivb-tagbox' }) +
      st.I('va', px(YRS) - 150, py(VA) + 8, '<span class="ivb-tag red">1.5% · ' + yen(VA) + '</span>', { w: 160, cls: 'ivb-tagbox' }) +
      st.I('gap', 450, 236, '<span class="ivb-tag amber">' + T('手数料の差は <b>{v}</b>', { v: yen(GAP) }) + '</span>', { w: 320, cls: 'ivb-tagbox' }) +
      st.I('jp', 450, 60, '<div class="hd">日本のファンドのページを読む</div>' +
        '<div class="ivb-ln"><span>投資信託</span><b>ファンド</b></div>' +
        '<div class="ivb-ln"><span>信託報酬</span><b>毎年の費用</b></div>' +
        '<div class="ivb-ln"><span>基準価額</span><b>1口の価格</b></div>' +
        '<div class="ivb-ln"><span>ノーロード</span><b>販売手数料なし</b></div>' +
        '<div class="ivb-ln"><span>純資産総額</span><b>ファンドの規模</b></div>', { w: 320, cls: 'card blue ivb-card' }) +
      st.moral('リターンは選べなくても、コストは選べます');
    var LINES = 'y0 y30 vi va';
    S.push({
      level: 'mid', id: 'index-funds', title: 'インデックスファンドとコスト', pillar: 'ファンド', file: 'index-funds.md',
      tag: '<b>インデックスファンド</b>は市場のリストをそのまま持つだけです。コストの低さは、毎年複利で効くリードになります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'i', 'i1'), say: '<b>指数</b>とは、重みのついた会社のリストです。この架空のミニ指数は5社を<b>時価総額</b>で重みづけしています。', run: function (a) {
          st.text(a, 'card', '<div class="hd">指数とは</div><div class="ivb-li">「市場はどうだった？」をはかるものさし。実際の指数は数十社から数千社を含む。</div>');
          st.paint(a, 'ih leg card ' + SEG('s'));
        }, wait: 3800 },
        { line: N.at('i2'), say: 'アサヒ・モーターズは最大の会社なので、指数の <b>30%</b> を占めます。この会社が動くと、指数も最も大きく動きます。', run: function (a) {
          st.text(a, 'card', '<div class="hd">重み</div>' + CO.map(function (c, i) { return '<div class="ivb-ln' + (i === 0 ? ' ivb-on' : '') + '"><span>' + c[0] + '</span><b>' + WT[i] + '%</b></div>'; }).join(''));
          st.paint(a, 'ih leg card ' + SEG('s')); a.flash(st.id('s0'));
        }, wait: 3600 },
        { line: N.at('f', 'f1'), say: '<b>インデックスファンド</b>はリストをまねます。¥1,000,000 のうち ¥300,000 をアサヒ・モーターズに、という具合です。結果は市場の結果から小さな費用を引いたものです。', run: function (a) {
          st.text(a, 'card', '<div class="hd">インデックスファンド</div><div class="ivb-li">予想もせず売買も少ないので、運用が<b>安い</b>。</div><div class="ivb-li">市場のリターンを得る。大きく上回りも下回りもしない。</div>');
          st.paint(a, 'ih leg card fh ' + SEG('s') + ' ' + SEG('x'));
        }, wait: 4000 },
        { line: N.at('f2'), say: '<b>アクティブファンド</b>は運用者にお金を払い、勝ち組を選んで指数に勝とうとします。調査や売買にお金がかかるので、費用が高くなります。', run: function (a) {
          st.text(a, 'card', '<div class="hd">アクティブファンド</div><div class="ivb-li">指数に勝つことも負けることもある。わかるのは後になってから。</div><div class="ivb-li">費用は<b>どちらでも</b>かかる。</div>');
          st.paint(a, 'ih leg card ah a0 a1 ' + SEG('s'));
        }, wait: 3800 },
        { line: N.at('c', 'c1', 'c2'), say: '費用は小さく見えます。年0.1% 対 1.5% が、ファンドから<b>毎日</b>差し引かれます。¥1,000,000 なら初年度は ¥1,000 対 ¥15,000、そして残高とともに増えます。', run: function (a) {
          st.text(a, 'card', '<div class="hd">¥1,000,000 にかかる年間費用</div><div class="ivb-ln ivb-good"><span>インデックス 0.1%</span><b>' + yen(FI1) + '</b></div><div class="ivb-ln ivb-bad"><span>アクティブ 1.5%</span><b>' + yen(FA1) + '</b></div><div class="ivb-li">請求書は来ない。費用はすでに基準価額に含まれている。</div>');
          st.paint(a, 'ih leg card ' + SEG('s'));
        }, wait: 4200 },
        { line: N.at('c3', 'c4'), say: 'コスト前5%で30年：0.1% のファンドは ¥4,200,149、1.5% のファンドは ¥2,806,794。手数料の差は <b>¥1,393,355</b> です。', run: function (a) {
          st.text(a, 'card', '<div class="hd">30年後</div><div class="ivb-ln ivb-good"><span>費用 0.1%</span><b>' + yen(VI) + '</b></div><div class="ivb-ln ivb-bad"><span>費用 1.5%</span><b>' + yen(VA) + '</b></div><div class="ivb-li">アクティブファンドは、並ぶだけで<b>毎年</b>指数を1.4%上回る必要がある。</div>');
          st.paint(a, LINES + ' gap card', 'ax li la'); a.flash(st.id('gap'));
        }, wait: 4400 },
        { line: N.at('c5', 'e', 'e1'), say: '購入時に約3%の<b>販売手数料</b>を取るファンドもあり、初日に ¥30,000 が消えます。そして長期では<b>多くのアクティブファンドがコスト後に指数を下回る</b>という調査結果がくり返し出ています。', run: function (a) {
          st.text(a, 'card', '<div class="hd">さらに2つの確認</div><div class="ivb-ln ivb-bad"><span>¥1,000,000 に3%の販売手数料</span><b>' + yen(LOADY) + '</b></div><div class="ivb-li">過去の勝ち組が勝ち続けることはまれで、前もって見分けることもできない。</div>');
          st.paint(a, LINES + ' card', 'ax li la');
        }, wait: 4400 },
        { line: N.at('j', 'j1', 'j2', 'j3'), say: '日本のファンドのページでは、<b>信託報酬</b>（毎年の費用）、<b>基準価額</b>（1口の価格）、<b>ノーロード</b>（販売手数料なし）を探しましょう。', run: function (a) {
          st.paint(a, LINES + ' jp', 'ax li la');
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'リターンは誰にも決められません。<b>コスト</b>は自分で選べる唯一の部分で、節約した費用はすべて投資され続け、複利で増えます。', run: function (a) {
          st.text(a, 'card', '<div class="hd">30年後</div><div class="ivb-ln ivb-good"><span>費用 0.1%</span><b>' + yen(VI) + '</b></div><div class="ivb-ln ivb-bad"><span>費用 1.5%</span><b>' + yen(VA) + '</b></div><div class="ivb-li">アクティブファンドは、並ぶだけで<b>毎年</b>指数を1.4%上回る必要がある。</div>');
          st.paint(a, LINES + ' gap card moral', 'ax li la');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 6. Investing a Fixed Amount Every Month ======================= */
  (function () {
    var st = stage('ivb-m3-');
    var AMT = 10000, PRICE = [1000, 800, 500, 800, 1000, 1250], RISE = [1000, 1050, 1100, 1150, 1200, 1250];
    var UNITS = PRICE.map(function (p) { return AMT / p; });
    var TU = UNITS.reduce(function (s, u) { return s + u; }, 0), PAID = AMT * PRICE.length;
    var AVGC = PAID / TU, AVGP = PRICE.reduce(function (s, p) { return s + p; }, 0) / PRICE.length;
    var LAST = PRICE[PRICE.length - 1], VAL = TU * LAST, GAIN = Math.round((VAL / PAID - 1) * 100);
    var LUMP = PAID / PRICE[0] * LAST;
    var RU = RISE.reduce(function (s, p) { return s + AMT / p; }, 0), RVAL = RU * LAST, RLUMP = PAID / RISE[0] * LAST;
    if (TU !== 73 || PAID !== 60000 || Math.round(AVGC) !== 822 || Math.round(AVGP) !== 892 || VAL !== 91250 || GAIN !== 52 ||
      LUMP !== 75000 || Math.round(RVAL) !== 67055 || RLUMP !== 75000) throw new Error('monthly-investing: data drifted');
    var N = notes('monthly-investing', [
      ['t', '# 毎月決まった額を投資する'],
      ['t1', '給料日に1本のファンドへ ¥10,000、6か月'],
      ['', ''],
      ['b', '# 同じ円で、違う口数'],
      ['b1', '- 価格 ¥1,000 → 10口'],
      ['b2', '- 価格 ¥500 → 20口：安い月は多く買える'],
      ['b3', '- 6か月：¥60,000 → 73口'],
      ['', ''],
      ['a', '# 平均取得単価と平均価格'],
      ['a1', '- 平均価格 ¥892 · あなたの平均取得単価 ¥822'],
      ['a2', '- ¥1,250 のとき：評価額 ¥91,250（+52%）'],
      ['', ''],
      ['h', '# 正直な比較'],
      ['h1', '- 1か月目に ¥60,000 を一括 → ここでは ¥75,000'],
      ['h2', '- 着実な上昇では：一括 ¥75,000 対 毎月 ¥67,055'],
      ['h3', '- 本当の強み：タイミングを判断しない習慣'],
      ['', ''],
      ['j', '# 日本では：つみたて'],
      ['j1', '- 給与口座から毎月自動で購入'],
      ['j2', '- 価格が下がっても続ける：そのとき口数が安い'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 自動化して、あとは放っておく']
    ]);
    var X0 = 70, XS = 64, PT = 50, PB = 170, PMIN = 400, PMAX = 1300, UB = 360, UK = 7;
    var px = function (i) { return X0 + 20 + i * XS; }, py = function (p) { return PB - (p - PMIN) / (PMAX - PMIN) * (PB - PT); };
    var ppts = PRICE.map(function (p, i) { return [px(i), py(p)]; });
    var MO = PRICE.map(function (p, i) { return T('{m}か月目', { m: i + 1 }); });
    var html = svg(
      st.W('pax', 'M' + X0 + ' ' + PB + ' L' + (px(5) + 30) + ' ' + PB, 'ivb-ax') +
      st.W('pl', path(ppts), 'blue ivb-fat') +
      st.W('avg', 'M' + X0 + ' ' + py(AVGC).toFixed(1) + ' L' + (px(5) + 30) + ' ' + py(AVGC).toFixed(1), 'green dashed') +
      st.W('avp', 'M' + X0 + ' ' + py(AVGP).toFixed(1) + ' L' + (px(5) + 30) + ' ' + py(AVGP).toFixed(1), 'amber dashed') +
      st.W('uax', 'M' + X0 + ' ' + UB + ' L' + (px(5) + 30) + ' ' + UB, 'ivb-ax')) +
      st.I('ph', X0, 26, '<div class="ivb-cap">1口の価格</div>', { w: 360 }) +
      PRICE.map(function (p, i) {
        return st.I('pd' + i, px(i) - 7, py(p) - 7, '', { w: 14, h: 14, cls: 'ivb-dot blue' }) +
          st.I('pv' + i, px(i) - 30, py(p) - 26, yen(p), { w: 60, cls: 'ivb-lbl ivb-c' }) +
          bar(st, 'u' + i, px(i) - 20, UB - 160, 40, 160, 'green', MO[i]);
      }).join('') +
      st.I('uh', X0, 184, '<div class="ivb-cap">¥10,000 で買えた口数</div>', { w: 360 }) +
      st.I('lc', px(5) + 34, py(AVGC) - 2, '<span class="ivb-tag green">' + yen(AVGC) + '</span>', { w: 70, cls: 'ivb-tagbox' }) +
      st.I('lp', px(5) + 34, py(AVGP) - 28, '<span class="ivb-tag amber">' + yen(AVGP) + '</span>', { w: 70, cls: 'ivb-tagbox' }) +
      st.I('card', 520, 50, '', { w: 260, cls: 'card gray ivb-card' }) +
      st.moral('自動化して、あとは放っておきましょう');
    var units = function (a, n) {
      PRICE.forEach(function (p, i) { setBar(a, st, 'u' + i, i < n ? String(Math.round(UNITS[i] * 10) / 10) : '', i < n ? UNITS[i] * UK : 0); });
    };
    var upTo = function (n) {
      var k = []; for (var i = 0; i < n; i++) k.push('pd' + i, 'pv' + i); return k.join(' ');
    };
    var U = PRICE.map(function (p, i) { return 'u' + i; }).join(' ');
    var ALLP = 'ph uh card ' + upTo(6) + ' ' + U;
    S.push({
      level: 'mid', id: 'monthly-investing', title: '毎月決まった額を投資する', pillar: '習慣', file: 'monthly-investing.md',
      tag: '毎月決まった額なら<b>価格が安いときに多くの口数</b>を買え、投資がタイミングを判断しない習慣になります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'b', 'b1'), say: 'ユウト（架空）は給料日ごとに <b>¥10,000</b> をファンドに投資します。1か月目は1口 ¥1,000 なので、<b>10口</b>買えます。', run: function (a) {
          units(a, 1);
          st.text(a, 'card', '<div class="hd">1か月目</div><div class="ivb-ln"><span>¥10,000 ÷ ¥1,000</span><b>10口</b></div>');
          st.paint(a, 'ph uh card ' + upTo(1) + ' ' + U, 'pax uax');
        }, wait: 3600 },
        { line: N.at('b2'), say: '価格が下がります。3か月目は1口わずか ¥500 で、同じ ¥10,000 で <b>20口</b>買えます。安い月は自動的に多く買えるのです。', run: function (a) {
          units(a, 3);
          st.text(a, 'card', '<div class="hd">3か月目</div><div class="ivb-ln ivb-on"><span>¥10,000 ÷ ¥500</span><b>20口</b></div><div class="ivb-li">値下がりは嫌な気分ですが、毎月買う人には<b>セール</b>です。</div>');
          st.paint(a, 'ph uh card ' + upTo(3) + ' ' + U, 'pax uax pl'); a.flash(st.id('u2'));
        }, wait: 4000 },
        { line: N.at('b3'), say: '6か月後、ユウトは <b>¥60,000</b> を払い込み、<b>73口</b>を持っています。', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">6か月後</div><div class="ivb-ln"><span>払込額</span><b>' + yen(PAID) + '</b></div><div class="ivb-ln"><span>保有口数</span><b>' + TU + '</b></div>');
          st.paint(a, ALLP, 'pax uax pl');
        }, wait: 3400 },
        { line: N.at('a', 'a1'), say: '期間中の平均<b>価格</b>は ¥892 でしたが、ユウトの1口あたりの平均<b>取得単価</b>はわずか <b>¥822</b> です。安いときに多く買ったからです。', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">1口あたりのコスト</div><div class="ivb-ln"><span>平均価格（黄）</span><b>' + yen(AVGP) + '</b></div><div class="ivb-ln ivb-good"><span>取得単価：¥60,000 ÷ 73（緑）</span><b>' + yen(AVGC) + '</b></div>');
          st.paint(a, ALLP + ' lc lp', 'pax uax pl avg avp');
        }, wait: 4400 },
        { line: N.at('a2'), say: '6か月目の価格は ¥1,250。彼の73口は <b>¥91,250</b> の価値があります。価格は最初から25%しか上がっていないのに、¥60,000 に対して <b>+52%</b> です。', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">6か月目の評価額</div><div class="ivb-ln"><span>73 × ¥1,250</span><b>' + yen(VAL) + '</b></div><div class="ivb-ln ivb-good"><span>利益</span><b>+' + GAIN + '%</b></div>');
          st.paint(a, ALLP + ' lc lp', 'pax uax pl avg avp');
        }, wait: 4000 },
        { line: N.at('h', 'h1', 'h2'), say: 'ただし正直に言うと、初日に ¥60,000 を全部入れれば、ここでは ¥75,000 になります。<b>着実に上がる</b>相場では一括が勝ちます：¥75,000 対 ¥67,055。', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">一括と毎月の比較</div>' +
            '<div class="ivb-ln"><span>いったん下がる道：一括</span><b>' + yen(LUMP) + '</b></div><div class="ivb-ln ivb-good"><span>いったん下がる道：毎月</span><b>' + yen(VAL) + '</b></div>' +
            '<div class="ivb-ln ivb-good"><span>着実な上昇：一括</span><b>' + yen(RLUMP) + '</b></div><div class="ivb-ln"><span>着実な上昇：毎月</span><b>' + yen(RVAL) + '</b></div>');
          st.paint(a, ALLP, 'pax uax pl');
        }, wait: 4600 },
        { line: N.at('h3'), say: '毎月の積立の本当の強みは<b>行動</b>にあります。給料に合い、タイミングを読む必要がなく、下落をパニックではなく安い買い物に変えてくれます。', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">みんなが使う理由</div><div class="ivb-li">稼ぎに合わせて投資：多くの人はもともと毎月収入がある。</div><div class="ivb-li">「今はいいタイミング？」で間違える心配がない。</div><div class="ivb-li">買ってすぐ下がったときの後悔が少ない。</div>');
          st.paint(a, ALLP, 'pax uax pl');
        }, wait: 4200 },
        { line: N.at('j', 'j1', 'j2'), say: '日本ではこれを<b>つみたて</b>と呼びます。毎月の自動購入です。大切なのは、価格が下がっても<b>続ける</b>こと。そのときこそ口数が安いからです。', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">つみたて</div><div class="ivb-li">金額と日付を、証券会社や銀行で一度決めるだけ。</div><div class="ivb-li">下落中にやめると、ここでの3か月目のような一番安い月を逃す。</div>');
          st.paint(a, ALLP, 'pax uax pl'); a.flash(st.id('u2'));
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: '無理のない金額を選び、<b>自動化</b>して、良い月も悪い月も放っておきましょう。', run: function (a) {
          units(a, 6);
          st.text(a, 'card', '<div class="hd">1口あたりのコスト</div><div class="ivb-ln"><span>平均価格（黄）</span><b>' + yen(AVGP) + '</b></div><div class="ivb-ln ivb-good"><span>取得単価：¥60,000 ÷ 73（緑）</span><b>' + yen(AVGC) + '</b></div>');
          st.paint(a, ALLP + ' moral', 'pax uax pl');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'diversify': {
      facts: [['分散投資', 'お金を多くの投資に分け、1つで結果が決まらないようにすること'],
        ['相関', '2つの投資がどれだけ一緒に動くか。相関が低いほど分散が効く'],
        ['個別企業リスク', '1社のニュースによるリスク。分散でほぼ消せる'],
        ['市場リスク', '市場全体が下がるリスク。分散では消せない']],
      pitfalls: ['同じ大企業ばかり持つファンドをいくつも持ち、分散したつもりになる。',
        '貯金の多くを自分の勤め先の株で持つ。仕事も貯金も1社に頼ることになる。',
        '分散すれば市場全体の下落も防げると期待する。'],
      uses: ['職場の年金制度を確認する：1つの商品に集中していないか、分散されているか。',
        '全世界のインデックスファンドが、長期で貯める人のシンプルな中核によく選ばれる理由を説明する。'],
      interview: [{ q: '分散はなぜ「タダの昼食」と呼ばれるのですか？', a: '多くの投資に分けることで、市場全体の期待リターンを下げずに、1社ごとのリスクを下げられるからです。' }]
    },
    'index-funds': {
      facts: [['指数（インデックス）', '市場をはかる、重みのついた会社のリスト'],
        ['時価総額加重', '大きい会社（株式の総額で見て）ほど重みが大きい'],
        ['信託報酬', '日本の投資信託の毎年の費用。ファンドの資産から差し引かれる'],
        ['トラッキング・ディファレンス', 'インデックスファンドのリターンが指数をどれだけ下回るか。主な原因はコスト']],
      pitfalls: ['コストや中身ではなく、昨年のリターンでファンドを比べる。',
        '「1回だけだから」と販売手数料を気にしない。',
        '「インデックスファンド」なら安全だと思う。分散の度合いはその指数しだい。'],
      uses: ['同じ指数に連動する2本から選ぶ：費用とファンドの規模を比べる。',
        '高いファンドは、安いファンドに並ぶだけで毎年市場に勝つ必要があると気づく。'],
      interview: [{ q: '低コストのインデックスファンドが長期でアクティブファンドに勝つことが多いのはなぜですか？', a: 'コスト前では、投資家全体が得るのは市場のリターンです。アクティブファンドは費用が高いので、平均するとコスト後に下回るはずです。前もって選べるほど長く勝ち続けるファンドはわずかです。' }]
    },
    'monthly-investing': {
      facts: [['ドル・コスト平均法', '決まった額を一定の間隔で投資すること（円でも同じ考え方）'],
        ['口（くち）', 'ファンドの1単位。その価格が基準価額'],
        ['平均取得単価', '払込総額 ÷ 保有口数'],
        ['一括投資', '使えるお金を一度に全部投資すること']],
      pitfalls: ['下落中に毎月の積立をやめ、一番安い買い物を逃す。',
        '毎月の積立なら必ずもうかると信じる。価格が下がったままなら、もうからない。',
        '「少しずつ入れるため」に大金を何年も現金で持ち、市場にいる時間を失う。'],
      uses: ['給料日に毎月の自動購入を設定する。',
        '始めてすぐの下落が大失敗ではない理由を、不安な初心者に説明する。'],
      interview: [{ q: '毎月の積立は一括投資より優れていますか？', a: '価格がおおむね上がる場合、早く一括で入れた方が高く終わることが多いです。毎月の積立が勝るのは行動面で、収入に合い、タイミングの判断がいらず、後悔が少ないことです。多くの人はそもそも毎月稼ぐので、毎月投資しています。' }]
    }
  });
})();

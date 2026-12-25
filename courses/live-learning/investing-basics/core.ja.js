/* Financial Investing Basics track: Foundations lessons (level 'core'):
 * why invest at all (inflation), compound growth, risk and return.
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

  /* ======================= 1. Why Invest at All? ======================= */
  (function () {
    var st = stage('ivb-c1-');
    var START = 1000000, INF = 0.02, SAVE = 0.002, INV = 0.04, BASKET = 1000, YEARS = [0, 10, 20];
    var grow = function (r, n) { return START * Math.pow(1 + r, n); };
    var price = function (n) { return BASKET * Math.pow(1 + INF, n); };
    var baskets = function (v, n) { return Math.round(v / price(n)); };
    var P10 = Math.round(price(10)), P20 = Math.round(price(20));
    var CASH20 = baskets(START, 20), SAVE20V = grow(SAVE, 20), SAVE20 = baskets(SAVE20V, 20), INV20V = grow(INV, 20), INV20 = baskets(INV20V, 20);
    var CASH10 = baskets(START, 10), LOST = Math.round(100 - CASH20 / 10);
    /* an example path: yearly returns that average out near 4% but include falling years */
    var RET = [12, -8, 15, 6, -15, 20, 9, 3, -4, 11, 7, -12, 18, 5, 2, -6, 14, 8, -3, 4];
    var PATHV = [START]; RET.forEach(function (r) { PATHV.push(PATHV[PATHV.length - 1] * (1 + r / 100)); });
    var DOWN = RET.filter(function (r) { return r < 0; }).length, END = PATHV[20];
    if (P10 !== 1219 || P20 !== 1486 || CASH10 !== 820 || CASH20 !== 673 || LOST !== 33 || Math.round(SAVE20V) !== 1040769 || SAVE20 !== 700 ||
      Math.round(INV20V) !== 2191123 || INV20 !== 1475 || DOWN !== 6 || END < 2.0e6 || END > 2.4e6) throw new Error('why-invest: data drifted');
    var N = notes('why-invest', [
      ['t', '# そもそもなぜ投資するのか'],
      ['t1', 'ミカ（架空）の貯金は ¥1,000,000'],
      ['', ''],
      ['i', '# インフレ'],
      ['i1', '- 物価は年約2%上がる（例）'],
      ['i2', '- ¥1,000 の買い物かごが20年後に ¥1,486'],
      ['i3', '- 家に置いた現金は20年後に33%少なくしか買えない'],
      ['', ''],
      ['o', '# 20年間の3つの選択'],
      ['o1', '- 家に現金：¥1,000,000 → 673かご'],
      ['o2', '- 0.2% の預金：¥1,040,769 → 700かご'],
      ['o3', '- 4% で投資（例）：¥2,191,123 → 1,475かご'],
      ['', ''],
      ['r', '# まっすぐには進まない'],
      ['r1', '- 実際の投資は下がる年もある'],
      ['r2', '- 実質リターン ≈ リターン − インフレ率'],
      ['', ''],
      ['h', '# どのお金を投資するか'],
      ['h1', '- 3年ほどで使うお金：安全に置く'],
      ['h2', '- 長期のお金：値動きを乗り越えられる'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 現金は値動きには強いが、インフレには弱い']
    ]);
    var K = 110 / 1e6, BASE = 330;
    var ax = 60, aw = 340, top = 96, bot = 296;
    var pmax = 2.6e6, pmin = 0.8e6;
    var px = function (n) { return 440 + n * (300 / 20); }, py = function (v) { return bot - (v - pmin) / (pmax - pmin) * (bot - top); };
    var smooth = []; var real = [];
    for (var n = 0; n <= 20; n++) { smooth.push([px(n), py(grow(INV, n))]); real.push([px(n), py(PATHV[n])]); }
    var YLBL = ['0年目', '10年目', '20年目'];
    var years = function (a, k) {
      st.text(a, 'yr', YLBL.map(function (l, i) { return '<span' + (i === k ? ' class="on"' : '') + '>' + l + '</span>'; }).join(''));
    };
    var bk = function (a, n, rows, on) {
      st.text(a, 'bk', '<div class="hd">' + T('食料品の買い物かご：<b>{p}</b>', { p: yen(price(n)) }) + '</div>' +
        rows.map(function (r, i) {
          return '<div class="ivb-ln' + (on === i ? ' ivb-on' : '') + '"><span>' + r[0] + '</span><b>' + T('{n}かご', { n: fmt(r[1]) }) + '</b></div>';
        }).join(''));
    };
    var bars = function (a, n, show) {
      var vals = [START, grow(SAVE, n), grow(INV, n)];
      ['cash', 'save', 'inv'].forEach(function (k, i) { setBar(a, st, k, yen(vals[i]), show[i] ? vals[i] * K : 0); });
    };
    S.push({
      level: 'core', id: 'why-invest', title: 'そもそもなぜ投資するのか', pillar: 'インフレ', file: 'why-invest.md',
      tag: '物価は毎年少しずつ上がるので、動かないお金はだんだん<b>買える量が減ります</b>。投資は物価より速く増やすことを目指します。',
      code: N.code,
      html: svg(
        st.W('base', 'M' + ax + ' ' + BASE + ' L' + (ax + aw) + ' ' + BASE, 'ivb-ax') +
        st.W('cax', 'M440 ' + bot + ' L740 ' + bot + ' M440 ' + bot + ' L440 ' + (top - 10), 'ivb-ax') +
        st.W('csm', path(smooth), 'blue dashed') +
        st.W('crl', path(real), 'green ivb-fat')) +
        st.I('yr', ax, 22, '', { w: aw, cls: 'ivb-k1-year' }) +
        bar(st, 'cash', ax + 25, 70, 70, 260, 'gray', '家に置いた現金') +
        bar(st, 'save', ax + 135, 70, 70, 260, 'blue', '0.2% の預金') +
        bar(st, 'inv', ax + 245, 70, 70, 260, 'green', '4% で投資（例）') +
        st.I('bk', 430, 60, '', { w: 340, cls: 'card amber ivb-card' }) +
        st.I('lost', 430, 250, '<span class="ivb-tag red">' + T('家の現金は購買力の <b>{p}%</b> を失いました', { p: LOST }) + '</span>', { w: 340, cls: 'ivb-tagbox' }) +
        st.I('ch', 440, 50, '<div class="ivb-cap">4% は平均であって、約束ではない<small>年ごとのリターンの例、20年間</small></div>', { w: 330 }) +
        st.I('chl', 600, py(END) - 40, '<span class="ivb-tag green">' + T('最終 {v}', { v: yen(END) }) + '</span>', { w: 150, cls: 'ivb-tagbox' }) +
        st.I('chd', 450, 304, '<span class="ivb-tag red">' + T('20年中 {n}年が下落', { n: DOWN }) + '</span>', { w: 300, cls: 'ivb-tagbox' }) +
        st.I('real', 430, 60, '<div class="hd">実質リターン</div>' +
          '<div class="ivb-big green">≈ 4% − 2% = 2%<small>リターン − インフレ率（年）</small></div>' +
          '<div class="ivb-li">大事なのは円の数ではなく、どれだけ多く<b>買える</b>かです。</div>', { w: 340, cls: 'card green ivb-card' }) +
        st.I('hz', 430, 60, '<div class="hd">どのお金を投資する？</div>' +
          '<div class="ivb-li"><b>3年ほどで使うお金</b>（家賃、引っ越し、緊急時）：現金や預金で持つ。</div>' +
          '<div class="ivb-li"><b>10年以上使わないお金</b>：投資して悪い年を乗り越えられる。</div>', { w: 340, cls: 'card blue ivb-card' }) +
        st.moral('現金は値動きには強くても、インフレには弱いのです'),
      steps: [
        { line: N.at('t', 't1'), say: 'ミカの貯金は <b>¥1,000,000</b>。今日、食料品の買い物かごは ¥1,000 なので、彼女のお金で<b>1,000かご</b>買えます。', run: function (a) {
          years(a, 0); bars(a, 0, [1, 0, 0]); bk(a, 0, [['家に置いた現金', baskets(START, 0)]], 0);
          st.paint(a, 'yr cash bk', 'base'); a.flash(st.id('cash'));
        }, wait: 3600 },
        { line: N.at('i', 'i1'), say: 'この例では物価が<b>年約2%</b>上がります（インフレ）。10年後にかごは <b>¥1,219</b> になり、同じ円で820かごしか買えません。', run: function (a) {
          years(a, 1); bars(a, 10, [1, 0, 0]); bk(a, 10, [['家に置いた現金', CASH10]], 0);
          st.paint(a, 'yr cash bk', 'base'); a.flash(st.id('bk'));
        }, wait: 3800 },
        { line: N.at('i2', 'i3'), say: '20年後、かごは <b>¥1,486</b>。現金の山は同じに見えても、買える量は <b>33%少なく</b>なっています。', run: function (a) {
          years(a, 2); bars(a, 20, [1, 0, 0]); bk(a, 20, [['家に置いた現金', CASH20]], 0);
          st.paint(a, 'yr cash bk lost', 'base'); a.flash(st.id('lost'));
        }, wait: 3800 },
        { line: N.at('o', 'o1', 'o2'), say: '<b>0.2%</b> の預金なら ¥1,040,769 に増えます。それでも700かごで、今日の1,000かごにはまだ遠く及びません。', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 0]); bk(a, 20, [['家に置いた現金', CASH20], ['0.2% の預金', SAVE20]], 1);
          st.paint(a, 'yr cash save bk', 'base'); a.flash(st.id('save'));
        }, wait: 3800 },
        { line: N.at('o3'), say: '投資とは、企業の一部を持ったりお金を貸したりして、その対価を受け取ることです。例として<b>年4%</b>なら、お金は ¥2,191,123、<b>1,475かご</b>分になります。', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]); bk(a, 20, [['家に置いた現金', CASH20], ['0.2% の預金', SAVE20], ['4% で投資', INV20]], 2);
          st.paint(a, 'yr cash save inv bk', 'base'); a.flash(st.id('inv'));
        }, wait: 4000 },
        { line: N.at('r', 'r1'), say: 'ただし 4% は<b>平均</b>であって約束ではありません。実際の道のりは上下します。この例では<b>20年中6年が下落</b>し、最終的な額は前もってわかりません。', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]);
          st.paint(a, 'yr cash save inv ch chl chd', 'base cax csm crl');
        }, wait: 4200 },
        { line: N.at('r2'), say: '大事なのは<b>実質リターン</b>、つまりリターンからインフレ率を引いたものです。4% 増えて物価が 2% 上がるなら、毎年約 <b>2% 多く</b>買えるようになります。', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]);
          st.paint(a, 'yr cash save inv real', 'base');
        }, wait: 3800 },
        { line: N.at('h', 'h1', 'h2'), say: 'だから投資するのは<b>長期のお金</b>だけ。数年以内に使うかもしれないお金は、悪い年の影響を受けない現金や預金に置きます。', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]);
          st.paint(a, 'yr cash save inv hz', 'base');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: '現金は<b>値動き</b>からあなたを守り、投資は<b>インフレ</b>から守る助けになります。たいていの人には両方が必要です。', run: function (a) {
          years(a, 2); bars(a, 20, [1, 1, 1]); bk(a, 20, [['家に置いた現金', CASH20], ['0.2% の預金', SAVE20], ['4% で投資', INV20]], 2);
          st.paint(a, 'yr cash save inv bk moral', 'base');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Compound Growth ======================= */
  (function () {
    var st = stage('ivb-c2-');
    var MONTHLY = 30000, R = [0, 0.03, 0.05], YRS = [10, 20, 30];
    var fv = function (p, r, y) { return r === 0 ? p * 12 * y : p * (Math.pow(1 + r / 12, 12 * y) - 1) / (r / 12); };
    var V5 = YRS.map(function (y) { return Math.round(fv(MONTHLY, 0.05, y)); });
    var PAID = YRS.map(function (y) { return MONTHLY * 12 * y; });
    var GAIN = V5.map(function (v, i) { return v - PAID[i]; });
    var BYR = R.map(function (r) { return Math.round(fv(MONTHLY, r, 30)); });
    var SATO = Math.round(fv(MONTHLY, 0.05, 20)), SATO2 = Math.round(fv(2 * MONTHLY, 0.05, 20));
    var D5 = 72 / 5, D3 = 72 / 3;
    var Y1 = 100000 * 0.05, Y2 = 105000 * 0.05, Y3 = 110250 * 0.05, Y3V = Math.round(100000 * Math.pow(1.05, 3));
    if (V5.join() !== '4658468,12331010,24967759' || PAID.join() !== '3600000,7200000,10800000' || GAIN[2] !== 14167759 ||
      BYR.join() !== '10800000,17482107,24967759' || SATO !== 12331010 || SATO2 !== 24662020 || !near(D5, 14.4, 0.01) || D3 !== 24 ||
      Y1 !== 5000 || Y3V !== 115763 || Y2 !== 5250 || !near(Y3, 5512.5, 0.01)) throw new Error('compound: data drifted');
    var N = notes('compound', [
      ['t', '# 複利の力'],
      ['t1', '増えた分がさらに増える'],
      ['', ''],
      ['s', '# 雪だるま'],
      ['s1', '- ¥100,000 を 5% で：+¥5,000、次に +¥5,250、次に +¥5,513'],
      ['', ''],
      ['p', '# レン（架空）：25歳から毎月 ¥30,000、5% で'],
      ['p1', '- 10年：払込 ¥3.6M → ¥4,658,468'],
      ['p2', '- 20年：払込 ¥7.2M → ¥12,331,010'],
      ['p3', '- 30年：払込 ¥10.8M → ¥24,967,759'],
      ['', ''],
      ['r', '# 同じ計画、違う利回り（30年）'],
      ['r1', '- 0%: ¥10,800,000 · 3%: ¥17,482,107 · 5%: ¥24,967,759'],
      ['r2', '- 72の法則：倍になる年数 ≈ 72 ÷ 利回り'],
      ['', ''],
      ['e', '# 遅く始めると'],
      ['e1', '- サトウは35歳から：20年 → ¥12,331,010'],
      ['e2', '- 毎月 ¥60,000 にしても → ¥24,662,020'],
      ['', ''],
      ['c', '# 注意点'],
      ['c1', '- 5% は例。実際は上がる年も下がる年もある'],
      ['c2', '- 手数料と税金は雪だるまを遅くする'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 時間こそ最も強い材料']
    ]);
    var K = 250 / 25e6, BASE = 350;
    var bx = [70, 190, 310];
    var hx = 230, hw = 430, HK = hw / 25e6;
    var html = svg(st.W('base', 'M40 ' + BASE + ' L420 ' + BASE, 'ivb-ax')) +
      st.I('snow', 40, 60, '<div class="hd">¥100,000 を年5%で</div>' +
        '<div class="ivb-ln"><span>1年目：¥100,000 の 5%</span><b>+¥5,000</b></div>' +
        '<div class="ivb-ln"><span>2年目：¥105,000 の 5%</span><b>+¥5,250</b></div>' +
        '<div class="ivb-ln ivb-on"><span>3年目：¥110,250 の 5%</span><b>+¥5,513</b></div>' +
        '<div class="ivb-li">増えた分そのものが<b>さらに増え</b>始めます。これが複利です。</div>', { w: 380, cls: 'card blue ivb-card' }) +
      st.I('ball', 460, 110, '<div class="ivb-big blue">' + yen(Y3V) + '<small>3年後：+' + yen(Y3V - 100000) + '、3 × ¥5,000 より多い</small></div>', { w: 300 }) +
      st.I('leg', 40, 40, '<span class="ivb-tag blue">払い込んだお金</span> <span class="ivb-tag green">増えた分</span>', { w: 380, cls: 'ivb-tagbox' }) +
      YRS.map(function (y, i) { return bar(st, 'b' + i, bx[i], 90, 80, 260, 'blue', T('{y}年', { y: y })); }).join('') +
      st.I('card', 450, 70, '', { w: 320, cls: 'card green ivb-card' }) +
      R.map(function (r, i) {
        return st.I('hl' + i, 40, 110 + i * 70, T('{r}% の場合', { r: r * 100 }), { w: 170, h: 40, cls: 'ivb-hl' }) + hbar(st, 'h' + i, hx, 110 + i * 70, hw, 40, ['gray', 'blue', 'green'][i]);
      }).join('') +
      st.I('rh', 40, 60, '<div class="ivb-cap">レンの毎月 ¥30,000、30年後</div>', { w: 600 }) +
      st.I('r72', 230, 320, '<span class="ivb-tag amber">' + T('72の法則：5% ならお金は約 <b>{a}</b> 年で倍、3% なら約 <b>{b}</b> 年', { a: D5, b: D3 }) + '</span>', { w: 540, cls: 'ivb-tagbox' }) +
      st.I('el0', 40, 120, 'レン · 25歳から ¥30,000', { w: 170, h: 44, cls: 'ivb-hl' }) + hbar(st, 'e0', hx, 120, hw, 44, 'green') +
      st.I('el1', 40, 190, 'サトウ · 35歳から ¥30,000', { w: 170, h: 44, cls: 'ivb-hl' }) + hbar(st, 'e1', hx, 190, hw, 44, 'amber') +
      st.I('el2', 40, 260, 'サトウ · 35歳から ¥60,000', { w: 170, h: 44, cls: 'ivb-hl' }) + hbar(st, 'e2', hx, 260, hw, 44, 'red') +
      st.I('eh', 40, 60, '<div class="ivb-cap">55歳時点の金額（年5%）</div>', { w: 600 }) +
      st.I('cav', 450, 70, '<div class="hd">注意書きを読む</div>' +
        '<div class="ivb-li"><b>5% は例です。</b>実際のリターンはでこぼこで、下がる年もあります。</div>' +
        '<div class="ivb-li"><b>手数料と税金</b>は毎年の増えた分から差し引かれるので、これも複利で効きます。</div>' +
        '<div class="ivb-li">借金では、複利が<b>あなたに不利に</b>働きます。</div>', { w: 320, cls: 'card amber ivb-card' }) +
      st.moral('早く始め、続け、重い仕事は時間に任せましょう');
    var rent = function (a, n, on) {
      YRS.forEach(function (y, i) {
        if (i < n) setBar(a, st, 'b' + i, T('¥{v}M', { v: (V5[i] / 1e6).toFixed(1) }), PAID[i] * K, GAIN[i] * K);
        else setBar(a, st, 'b' + i, '', 0, 0);
      });
      var i = n - 1;
      st.text(a, 'card', '<div class="hd">' + T('{y}年後', { y: YRS[i] }) + '</div>' +
        '<div class="ivb-ln"><span>払込額</span><b>' + yen(PAID[i]) + '</b></div>' +
        '<div class="ivb-ln ivb-good"><span>増えた分</span><b>+' + yen(GAIN[i]) + '</b></div>' +
        '<div class="ivb-ln ivb-on"><span>合計</span><b>' + yen(V5[i]) + '</b></div>' +
        (on ? '<div class="ivb-li">' + on + '</div>' : ''));
    };
    var BARS = 'base leg b0 b1 b2 card';
    var rates = function (a) { R.forEach(function (r, i) { setH(a, st, 'h' + i, yen(BYR[i]), BYR[i] * HK); }); };
    var early = function (a, n) {
      var v = [V5[2], SATO, SATO2];
      for (var i = 0; i < 3; i++) setH(a, st, 'e' + i, i < n ? yen(v[i]) : '', i < n ? v[i] * HK : 0);
    };
    S.push({
      level: 'core', id: 'compound', title: '複利の力', pillar: '複利', file: 'compound.md',
      tag: '増えた分を投資したままにすると、それが<b>さらに増えます</b>。だから時間は何よりも大切です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 's', 's1'), say: '¥100,000 を 5% で増やすと、1年目は <b>¥5,000</b>。2年目は ¥105,000 の 5% で <b>¥5,250</b>。増えた分そのものが増えています。', run: function (a) {
          st.paint(a, 'snow ball', '');
        }, wait: 4000 },
        { line: N.at('p', 'p1'), say: 'レンは25歳から、例として年5%で<b>毎月 ¥30,000</b> を投資します。10年後、払込は ¥3.6M、残高は約 <b>¥4.66M</b> です。', run: function (a) {
          rent(a, 1); st.paint(a, BARS, 'base'); a.flash(st.id('b0'));
        }, wait: 4000 },
        { line: N.at('p2'), say: '20年後：払込 ¥7.2M、口座には約 <b>¥12.3M</b>。緑の「増えた分」が、払った額に追いついてきました。', run: function (a) {
          rent(a, 2); st.paint(a, BARS, 'base'); a.flash(st.id('b1'));
        }, wait: 4000 },
        { line: N.at('p3'), say: '30年後：払込 ¥10.8M、合計は約 <b>¥25.0M</b>。今や<b>増えた分の方が</b>、払った全額より大きくなりました。', run: function (a) {
          rent(a, 3, '増えた分の多くは<b>最後の</b>10年にやってきます。'); st.paint(a, BARS, 'base'); a.flash(st.id('b2'));
        }, wait: 4200 },
        { line: N.at('r', 'r1'), say: '同じ毎月 ¥30,000 を30年：0% なら ¥10.8M のまま、3% で ¥17.5M、5% で <b>¥25.0M</b>。小さな利回りの差が、時間とともに大きくなります。', run: function (a) {
          rates(a); st.paint(a, 'rh hl0 hl1 hl2 h0 h1 h2', '');
        }, wait: 4200 },
        { line: N.at('r2'), say: '手早い確認法が<b>72の法則</b>です。72を年利で割ると倍になる年数がわかります。5% なら約 <b>14.4年</b>、3% なら24年です。', run: function (a) {
          rates(a); st.paint(a, 'rh hl0 hl1 hl2 h0 h1 h2 r72', ''); a.flash(st.id('r72'));
        }, wait: 4000 },
        { line: N.at('e', 'e1', 'e2'), say: 'サトウは10年遅れて35歳で始めます。55歳で <b>¥12.3M</b>。毎月 ¥60,000 と<b>倍</b>払っても、レンより少なく終わります。', run: function (a) {
          early(a, 3); st.paint(a, 'eh el0 el1 el2 e0 e1 e2', ''); a.flash(st.id('e2'));
        }, wait: 4400 },
        { line: N.at('c', 'c1', 'c2'), say: 'これらは<b>例</b>の数字です。実際のリターンはでこぼこで、<b>手数料と税金</b>が毎年の増えた分から差し引かれるため、それも複利で効きます。', run: function (a) {
          rent(a, 3); st.paint(a, 'base leg b0 b1 b2 cav', 'base');
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: '複利が何よりも報いるのは<b>時間</b>です。早く始め、払い続け、増えた分は投資したままにしましょう。', run: function (a) {
          early(a, 3); st.paint(a, 'eh el0 el1 el2 e0 e1 e2 moral', '');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Risk and Return ======================= */
  (function () {
    var st = stage('ivb-c3-');
    var START = 1000000, STEADY = 3, BUMPY = [18, -12, 25, 8, -20, 15, 10, -5, 22, 6];
    var SV = [START], BV = [START];
    for (var y = 0; y < 10; y++) { SV.push(SV[y] * (1 + STEADY / 100)); BV.push(BV[y] * (1 + BUMPY[y] / 100)); }
    var AVG = BUMPY.reduce(function (s, v) { return s + v; }, 0) / 10;
    var WORST = Math.min.apply(null, BUMPY), BEST = Math.max.apply(null, BUMPY), WI = BUMPY.indexOf(WORST);
    var HALF = START * 1.5 * 0.5;
    if (Math.round(SV[10]) !== 1343916 || Math.round(BV[10]) !== 1742883 || AVG !== 6.7 || WORST !== -20 || BEST !== 25 || WI !== 4 || HALF !== 750000)
      throw new Error('risk-return: data drifted');
    var N = notes('risk-return', [
      ['t', '# リスクとリターン'],
      ['t1', '架空のファンド2本、それぞれ ¥1,000,000、10年間'],
      ['', ''],
      ['f', '# 2本のファンド'],
      ['f1', '- 安定ファンド：毎年 +3% → ¥1,343,916'],
      ['f2', '- でこぼこファンド：平均 年+6.7% → ¥1,742,883'],
      ['f3', '- でこぼこの最悪の年：−20%（5年目）'],
      ['', ''],
      ['r', '# リスク = 結果の振れ幅'],
      ['r1', '- でこぼこの年ごとの結果は −20% から +25%'],
      ['r2', '- +50% のあと −50% だと ¥750,000、¥1,000,000 ではない'],
      ['', ''],
      ['l', '# トレードオフ'],
      ['l1', '- 預金 → 債券 → 株式：振れ幅が大きいほど期待リターンも高い'],
      ['l2', '- 高いリスクは高いリターンを保証しない'],
      ['', ''],
      ['h', '# リスクを人に合わせる'],
      ['h1', '- 来年使う？ −20% の年がちょうど来るかも'],
      ['h2', '- 自問：悪い年を持ちこたえられるか？'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- リターンはリスクと付き合うことへの報酬']
    ]);
    var X0 = 60, XS = 30, YT = 70, YB = 330, VMIN = 0.8e6, VMAX = 1.9e6;
    var px = function (n) { return X0 + n * XS; }, py = function (v) { return YB - (v - VMIN) / (VMAX - VMIN) * (YB - YT); };
    var sPts = SV.map(function (v, n) { return [px(n), py(v)]; }), bPts = BV.map(function (v, n) { return [px(n), py(v)]; });
    /* yearly return bars around a zero line */
    var ZY = 210, RK = 5, RX0 = 80, RXS = 34;
    var html = svg(
      st.W('ax', 'M' + X0 + ' ' + YB + ' L' + px(10) + ' ' + YB + ' M' + X0 + ' ' + YB + ' L' + X0 + ' ' + (YT - 10), 'ivb-ax') +
      st.W('ws', path(sPts), 'blue ivb-fat') +
      st.W('wb', path(bPts), 'amber ivb-fat') +
      st.W('zero', 'M' + (RX0 - 10) + ' ' + ZY + ' L' + (RX0 + 10 * RXS) + ' ' + ZY, 'ivb-ax') +
      st.W('sax', 'M470 330 L760 330 M470 330 L470 70', 'ivb-ax', 'm-arrow')) +
      st.I('y0', X0 - 40, YB + 6, 'スタート', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('y10', px(10) - 40, YB + 6, '10年目', { w: 80, cls: 'ivb-lbl ivb-c' }) +
      st.I('ls', px(10) + 8, py(SV[10]) - 10, T('安定 {v}', { v: yen(SV[10]) }), { w: 140, cls: 'ivb-lbl' }) +
      st.I('lb', px(10) + 8, py(BV[10]) - 10, T('でこぼこ {v}', { v: yen(BV[10]) }), { w: 140, cls: 'ivb-lbl' }) +
      st.I('dot', px(WI + 1) - 8, py(BV[WI + 1]) - 8, '', { w: 16, h: 16, cls: 'ivb-dot red' }) +
      st.I('worst', px(WI + 1) - 70, py(BV[WI + 1]) + 14, '<span class="ivb-tag red">' + T('{y}年目：{r}%', { y: WI + 1, r: WORST }) + '</span>', { w: 140, cls: 'ivb-tagbox' }) +
      st.I('fund', 520, 60, '<div class="hd">2本のファンド、それぞれ ¥1,000,000</div>' +
        '<div class="ivb-ln"><span>安定ファンド</span><b>毎年 +3%</b></div>' +
        '<div class="ivb-ln"><span>でこぼこファンド</span><b>' + T('平均 +{a}%', { a: AVG }) + '</b></div>', { w: 260, cls: 'card gray ivb-card' }) +
      BUMPY.map(function (r, i) {
        var h = Math.abs(r) * RK, x = RX0 + i * RXS;
        return st.I('rb' + i, x, r > 0 ? ZY - h : ZY, '', { w: 24, h: h, cls: 'ivb-rbar ' + (r > 0 ? 'green' : 'red') }) +
          st.I('rv' + i, x - 8, r > 0 ? ZY - h - 18 : ZY + h + 3, (r > 0 ? '+' : '') + r, { w: 40, cls: 'ivb-lbl ivb-c' });
      }).join('') +
      st.I('st', RX0 - 10, ZY - 3 * RK, '', { w: 10 * RXS, h: 3 * RK, cls: 'ivb-rband blue' }) +
      st.I('rh', 70, 12, '<div class="ivb-cap">年ごとのリターン（%）<small>緑と赤の棒：でこぼこ · 青い帯：安定 +3%</small></div>', { w: 360 }) +
      st.I('rng', 70, 350, '<span class="ivb-tag amber">' + T('でこぼこは <b>{w}%</b> から <b>+{b}%</b> まで', { w: WORST, b: BEST }) + '</span>', { w: 340, cls: 'ivb-tagbox' }) +
      st.I('half', 470, 60, '<div class="hd">平均のわな</div>' +
        '<div class="ivb-ln"><span>スタート</span><b>¥1,000,000</b></div>' +
        '<div class="ivb-ln ivb-good"><span>1年目：+50%</span><b>¥1,500,000</b></div>' +
        '<div class="ivb-ln ivb-bad"><span>2年目：−50%</span><b>' + yen(HALF) + '</b></div>' +
        '<div class="ivb-li">平均リターンは 0% なのに、¥250,000 が消えました。<b>大きな振れは成長を削ります。</b></div>', { w: 300, cls: 'card red ivb-card' }) +
      st.I('ylab', 478, 60, '期待リターン ↑', { w: 120, cls: 'ivb-lbl' }) +
      st.I('xlab', 620, 336, '振れ幅（リスク）→', { w: 140, cls: 'ivb-lbl ivb-r' }) +
      st.I('a0', 490, 280, '<span class="ivb-tag gray">預金</span>', { w: 100, cls: 'ivb-tagbox' }) +
      st.I('a1', 560, 210, '<span class="ivb-tag blue">債券</span>', { w: 100, cls: 'ivb-tagbox' }) +
      st.I('a2', 650, 110, '<span class="ivb-tag amber">株式</span>', { w: 100, cls: 'ivb-tagbox' }) +
      st.I('anote', 470, 350, '<span class="ivb-lbl">位置は考え方を示すだけで、測った値ではありません。</span>', { w: 300 }) +
      st.I('hz', 520, 60, '<div class="hd">リスクを人に合わせる</div>' +
        '<div class="ivb-li"><b>時間：</b>来年使うお金をでこぼこに置かない。−20% の年がちょうど来るかもしれない。</div>' +
        '<div class="ivb-li"><b>余力：</b>安定した収入と緊急資金があれば持ちこたえやすい。</div>' +
        '<div class="ivb-li"><b>気持ち：</b>−20% の年に売ってしまいそうなら、振れの小さいものを。</div>', { w: 260, cls: 'card blue ivb-card' }) +
      st.moral('リターンはリスクと付き合う報酬であり、決して保証されません');
    var LINE = 'y0 y10 ls lb';
    var RBARS = BUMPY.map(function (r, i) { return 'rb' + i + ' rv' + i; }).join(' ') + ' st rh';
    S.push({
      level: 'core', id: 'risk-return', title: 'リスクとリターン', pillar: 'リスク', file: 'risk-return.md',
      tag: '多く稼げる可能性がある投資ほど、たいてい<b>振れ</b>も大きくなります。リスクとはその振れの大きさで、人に合っていなければなりません。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't1', 'f', 'f1'), say: '架空のファンド2本が <b>¥1,000,000</b> から始まります。安定ファンドは<b>毎年3%</b>増え、なめらかな線で ¥1,343,916 になります。', run: function (a) {
          st.paint(a, 'y0 y10 ls fund', 'ax ws');
        }, wait: 3800 },
        { line: N.at('f2'), say: 'でこぼこファンドは<b>平均 年+6.7%</b>で、最後は ¥1,742,883 と高く終わります。でも、その道のりを見てください。', run: function (a) {
          st.paint(a, LINE + ' fund', 'ax ws wb');
        }, wait: 3800 },
        { line: N.at('f3'), say: '5年目、でこぼこは <b>20%</b> 下落しました。その年にお金が必要だった人や、慌てて売った人は、安定よりずっと悪い結果になったでしょう。', run: function (a) {
          st.paint(a, LINE + ' fund dot worst', 'ax ws wb'); a.flash(st.id('dot'));
        }, wait: 4000 },
        { line: N.at('r', 'r1'), say: 'ここでの<b>リスク</b>は、結果が平均のまわりでどれだけ振れるかです。でこぼこの年は <b>−20% から +25%</b> まで。安定はずっと +3% でした。', run: function (a) {
          st.paint(a, RBARS + ' rng', 'zero');
        }, wait: 4200 },
        { line: N.at('r2'), say: '振れは成長も削ります。<b>+50% のあと −50%</b> は平均 0% でも、¥1,000,000 は <b>¥750,000</b> になります。損失は大きくなった元手にかかるからです。', run: function (a) {
          st.paint(a, RBARS + ' half', 'zero'); a.flash(st.id('half'));
        }, wait: 4200 },
        { line: N.at('l', 'l1'), say: '資産の種類でも同じ傾向です。<b>預金</b>はほとんど振れず、<b>債券</b>はもう少し振れ、<b>株式</b>は最も振れますが、長期ではたいてい最も多く稼いできました。', run: function (a) {
          st.paint(a, RBARS + ' ylab xlab a0 a1 a2 anote', 'zero sax');
        }, wait: 4400 },
        { line: N.at('l2'), say: '注意：高いリスクが意味するのは高い<b>期待</b>リターンであって、保証ではありません。リスクの高い投資が何年も続けて負けることもあります。', run: function (a) {
          st.paint(a, LINE + ' fund dot worst', 'ax ws wb'); a.flash(st.id('worst'));
        }, wait: 3800 },
        { line: N.at('h', 'h1', 'h2'), say: 'だから適切なリスクは人によって違います。お金が<b>いつ</b>必要か、悪い年を<b>しのげる</b>か、そして<b>落ち着いて</b>いられるか。', run: function (a) {
          st.paint(a, LINE + ' hz', 'ax ws wb');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: 'リターンは<b>リスクと付き合うことへの報酬</b>です。実際に耐えられる振れ幅を選びましょう。', run: function (a) {
          st.paint(a, LINE + ' fund moral', 'ax ws wb');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-invest': {
      facts: [['インフレ', '物価が全体的に上がること。同じ円で買える量が時とともに減る'],
        ['実質リターン', 'インフレを差し引いたリターン。おおよそ リターン − インフレ率'],
        ['購買力', 'お金で実際に買えるもの'],
        ['緊急資金', '想定外の出費に備える現金。多くは生活費の数か月分で、投資には回さない']],
      pitfalls: ['貯金を、買えるものではなく円の数で判断する。',
        '近く必要なお金（部屋の頭金、来年の学費）を投資する。',
        '例としての平均リターンを約束のように扱う。'],
      uses: ['ボーナスのうち、どれだけを預金に残し、どれだけを長期で投資するかを決める。',
        '「安全」な現金にも何十年かで静かなコストがかかることを家族に説明する。'],
      interview: [{ q: 'お金を全部銀行口座に置いておけばリスクはゼロですか？', a: '相場の値動きはなく、日本では預金は1金融機関ごとに一定額まで保護されます。でもインフレのリスクがあります。物価が利息より速く上がれば、購買力は毎年下がります。' }]
    },
    'compound': {
      facts: [['複利', '払い込んだお金だけでなく、過去のリターンにもリターンがつくこと'],
        ['72の法則', '72 ÷ 年利 ≈ 倍になる年数（利回りが小さいときの目安）'],
        ['毎月の積立', '毎月決まった額を入れること。それぞれの入金は届いた時点から複利で増え始める'],
        ['投資期間', 'お金を投資したままにできる期間']],
      pitfalls: ['「完璧なタイミング」を待って、何年分もの複利を失う。',
        '手数料と税金も、逆向きに複利で効くことを忘れる。',
        '毎年増えた分を引き出し、雪だるまを止めてしまう。'],
      uses: ['新社会人に、今少額で始める方が後で多く始めるより有利な理由を見せる。',
        '売り文句をすばやく確かめる：「5年で倍」は年約14%で、とても高い。'],
      interview: [{ q: '長期の計画で、増えた分の多くが終わり近くにやってくるのはなぜですか？', a: '毎年の増加は大きくなった残高に対する割合で、その残高には過去の増加分も含まれます。年ごとに増える額が大きくなり続けるため、最後の10年が最も多く増えます。' }]
    },
    'risk-return': {
      facts: [['リスク（ボラティリティ）', 'リターンが平均のまわりでどれだけ振れるか'],
        ['期待リターン', '長い目で見込める平均。約束ではない'],
        ['ボラティリティ・ドラッグ', '大きな上下は複利の成長を下げる：+50% のあと −50% で25%減る'],
        ['リスク許容度', '下落を乗り越える能力と意欲']],
      pitfalls: ['平均リターンだけを見て、最悪の年を無視する。',
        '高いリスクは必ず報われると思い込む。報われるとしても平均的に、長期でだけ。',
        '最初の大きな下落で慌てて売ってしまう投資を選ぶ。'],
      uses: ['貯蓄の目標を時期に合わせる：2年後の住宅頭金と30年後の年金。',
        'ファンドの資料を読む：目立つ数字だけでなく、年ごとのリターンの幅を見る。'],
      interview: [{ q: '2本のファンドがどちらも平均年6%でした。同じくらい良いと言えますか？', a: 'そうとは限りません。振れが小さい方がたいてい複利で多く増え、持ち続けやすいです。リターンの幅、最大の下落、コストも比べましょう。' }]
    }
  });
})();

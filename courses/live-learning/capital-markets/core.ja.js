/* Capital Markets & Trading track: Foundations lessons (level 'core'): primary and secondary markets, asset classes, the value chain.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate; yen() writes
 * money the way each language reads it (¥9.6 bn / 96億円).
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * General education, not investment or legal advice.
 * CSS: kit classes cmtk- in core.css; each level's ids and classes in its own CSS file. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var JA = !!(window.RK && RK.lang === 'ja');
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var trim = function (v) { return String(parseFloat(v.toFixed(2))); };
  /* money in yen, written the way each language reads it: ¥9.6 bn / 96億円, ¥1.4 m / 140万円 */
  var yen = function (v) {
    var s = v < 0 ? '−' : '', x = Math.abs(v);
    if (JA) {
      if (x >= 1e8) return s + num(+trim(x / 1e8), (x / 1e8) % 1 ? 1 : 0) + '億円';
      if (x >= 1e4) return s + num(+trim(x / 1e4), (x / 1e4) % 1 ? 1 : 0) + '万円';
      return s + num(x) + '円';
    }
    if (x >= 1e9) return s + '¥' + trim(x / 1e9) + ' bn';
    if (x >= 1e6) return s + '¥' + trim(x / 1e6) + ' m';
    return s + '¥' + num(x);
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="cmtk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral cmtk-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) { return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'cmtk-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'cmtk-tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (id, x, y, w, html) { return I(id, x, y, html, { w: w, cls: 'cmtk-cap hidden' }); };
  /* the explanation card on the right of the stage */
  var SIDE = function (id) { return I(id, 516, 20, '', { w: 268, cls: 'card gray cmtk-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="cmtk-jp">' + j + '</span> <span class="cmtk-ro">' + r + '</span>' + (e ? ' <span class="cmtk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('capital-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` (space separated) among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Primary and secondary markets ======================= */
  var PS_NEW = 8000000, PS_PX = 1250, PS_FEE_PCT = 4, PS_OLD = 12000000;      /* IPO: new shares, offer price ¥, fee %, shares before */
  var PS_QTY = 1000, PS_DAY2 = 1400;                                          /* day-2 trade: shares, price ¥ */
  var PS_RAISE = PS_NEW * PS_PX, PS_FEE = PS_RAISE * PS_FEE_PCT / 100, PS_NET = PS_RAISE - PS_FEE;
  var PS_SEC = PS_QTY * PS_DAY2, PS_SH = PS_OLD + PS_NEW, PS_CAP = PS_SH * PS_DAY2;
  if (PS_RAISE !== 1e10 || PS_FEE !== 4e8 || PS_NET !== 9.6e9 || PS_SEC !== 1.4e6 || PS_SH !== 2e7 || PS_CAP !== 2.8e10) throw new Error('primary-secondary: data');
  var ps = notes('primary-secondary', [
    ['h1', '# 二つの市場'],
    ['p1', '発行市場:会社が新しい証券を売り、代金を受け取る'],
    ['p2', '流通市場:投資家どうしが既存の証券を売買する'],
    ['b1', ''],
    ['h2', '# ホシ・ロボティクスの IPO(架空)'],
    ['ipo', f('新株 {0} 株 × 公募価格 {1} = {2}', num(PS_NEW), yen(PS_PX), yen(PS_RAISE))],
    ['fee', f('引受手数料 {0}% = {1} · ホシの手取り {2}', PS_FEE_PCT, yen(PS_FEE), yen(PS_NET))],
    ['b2', ''],
    ['h3', '# 上場 2 日目の取引所'],
    ['sec', f('投資家 A が投資家 B に {1} で {0} 株を売る', num(PS_QTY), yen(PS_DAY2))],
    ['zero', 'ホシはこの取引から何も受け取らない'],
    ['cap', f('時価総額 = {0} 株 × {1} = {2}', num(PS_SH), yen(PS_DAY2), yen(PS_CAP))],
    ['b3', ''],
    ['h4', '# 流通市場が大事な理由'],
    ['w1', '流動性:IPO の買い手は後で売れるとわかっている'],
    ['w2', '価格発見:価格は投資家の考えを表す'],
    ['w3', '発行市場の取引には公募増資や新しい債券も含まれる']
  ]);
  var PS_W = ['cmtc-ps-w0', 'cmtc-ps-w1', 'cmtc-ps-w2', 'cmtc-ps-w3', 'cmtc-ps-w4', 'cmtc-ps-w5', 'cmtc-ps-w6', 'cmtc-ps-w7'];
  var PS_ALL = ['cmtc-ps-l1', 'cmtc-ps-iss', 'cmtc-ps-uw', 'cmtc-ps-inv', 'cmtc-ps-raise', 'cmtc-ps-fee', 'cmtc-ps-l2', 'cmtc-ps-sa',
    'cmtc-ps-ex', 'cmtc-ps-sb', 'cmtc-ps-sec', 'cmtc-ps-cap', 'cmtc-ps-side', 'cmtc-ps-moral'];
  var PS_TOP = 'cmtc-ps-l1 cmtc-ps-iss cmtc-ps-uw cmtc-ps-inv';
  var PS_LOW = ' cmtc-ps-l2 cmtc-ps-sa cmtc-ps-ex cmtc-ps-sb';
  var psSide = function (a, html) { a.text('cmtc-ps-side', html); };
  S.push({
    level: 'core', id: 'primary-secondary', title: '発行市場と流通市場', pillar: 'ビジネス', file: 'two-markets.md',
    tag: '<b>発行市場</b>では会社が新しい資金を集め、<b>流通市場</b>では投資家どうしが売買します。',
    code: ps.code,
    html: svg(
      wire('cmtc-ps-w0', 'M 148 62 L 184 62', {}) + wire('cmtc-ps-w1', 'M 318 62 L 354 62', {}) +
      wire('cmtc-ps-w2', 'M 354 92 L 318 92', { cls: 'cmtk-cash' }) + wire('cmtc-ps-w3', 'M 184 92 L 148 92', { cls: 'cmtk-cash' }) +
      wire('cmtc-ps-w4', 'M 148 252 L 184 252', {}) + wire('cmtc-ps-w5', 'M 318 252 L 354 252', {}) +
      wire('cmtc-ps-w6', 'M 354 282 L 318 282', { cls: 'cmtk-cash' }) + wire('cmtc-ps-w7', 'M 184 282 L 148 282', { cls: 'cmtk-cash' })) +
      cap('cmtc-ps-l1', 16, 14, 474, '発行市場 · 新株') +
      box('cmtc-ps-iss', 16, 40, 132, 72, 'ホシ・ロボティクス', '発行体', 'purple') +
      box('cmtc-ps-uw', 186, 40, 132, 72, '引受会社', '証券会社', 'amber') +
      box('cmtc-ps-inv', 356, 40, 134, 72, '新しい投資家', 'ファンドや個人', 'blue') +
      tag('cmtc-ps-raise', 16, 124, 474, f('新株 {0} 株 × {1} = <b>{2}</b> を調達', num(PS_NEW), yen(PS_PX), yen(PS_RAISE)), 'purple') +
      tag('cmtc-ps-fee', 16, 158, 474, f('手数料 {0}% = {1} · ホシの手取り <b>{2}</b>', PS_FEE_PCT, yen(PS_FEE), yen(PS_NET)), 'amber') +
      cap('cmtc-ps-l2', 16, 204, 474, '流通市場 · 既存の株') +
      box('cmtc-ps-sa', 16, 230, 132, 72, '投資家 A', f('{0} 株を売る', num(PS_QTY)), 'blue') +
      box('cmtc-ps-ex', 186, 230, 132, 72, '取引所', '注文を突き合わせる', 'green') +
      box('cmtc-ps-sb', 356, 230, 134, 72, '投資家 B', f('{0} 株を買う', num(PS_QTY)), 'blue') +
      tag('cmtc-ps-sec', 16, 314, 474, f('{0} × {1} = {2} が B から A へ · ホシは <b>0円</b>', num(PS_QTY), yen(PS_DAY2), yen(PS_SEC)), 'red') +
      tag('cmtc-ps-cap', 16, 350, 474, f('時価総額:{0} 株 × {1} = <b>{2}</b>', num(PS_SH), yen(PS_DAY2), yen(PS_CAP)), 'green') +
      SIDE('cmtc-ps-side') +
      moral('cmtc-ps-moral', '会社が資金を集めるのは発行市場で一度だけ。流通市場がその株を売買できる状態に保つ'),
    steps: [
      { line: ps.at('h1', 'p1', 'p2'), say: '同じ株や債券に二種類の市場があります。会社が<b>資金を集める</b>市場と、投資家どうしが<b>売買する</b>市場です。', run: function (a) {
        psSide(a, hd('二つの市場') + li('<b>発行市場</b>:新しい証券。発行体が代金を受け取ります。') + li('<b>流通市場</b>:既存の証券が持ち主を変えます。発行体は関わりません。'));
        paint(a, PS_ALL, 'cmtc-ps-l1 cmtc-ps-iss cmtc-ps-side'); wires(a, PS_W, ''); mark(a, PS_ALL, '', 'cmtk-dim');
      }, wait: 3600 },
      { line: ps.at('h2'), say: '架空の会社ホシ・ロボティクスは新工場の資金が必要です。IPO を進めるため、証券会社を<b>引受会社</b>として起用します。', run: function (a) {
        psSide(a, hd('引受会社') + li('大口投資家にいくらなら買うかを聞いたうえで、会社と<b>公募価格</b>を決めます。') + li('株を販売し、売れ残りを買い取ることもあるので、<b>リスク</b>を負います。'));
        paint(a, PS_ALL, 'cmtc-ps-l1 cmtc-ps-iss cmtc-ps-uw cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0'); mark(a, PS_ALL, '', 'cmtk-dim');
        a.flash('cmtc-ps-uw');
      }, wait: 3800 },
      { line: ps.at('ipo'), say: f('投資家が新株 <b>{0}</b> 株を {1} で買います。株は右へ、お金は左へ流れ、ホシは <b>{2}</b> を調達します。', num(PS_NEW), yen(PS_PX), yen(PS_RAISE)), run: function (a) {
        psSide(a, hd('IPO · 新規株式公開') + li('会社が初めて一般に株を売り、取引所に<b>上場</b>することです。') + li(f('{0} × {1} = <b>{2}</b>', num(PS_NEW), yen(PS_PX), yen(PS_RAISE))));
        paint(a, PS_ALL, PS_TOP + ' cmtc-ps-raise cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3'); mark(a, PS_ALL, '', 'cmtk-dim');
        if (!a.instant) a.send('cmtc-ps-inv', 'cmtc-ps-iss', yen(PS_RAISE), 'ok');
      }, wait: 4000 },
      { line: ps.at('fee'), say: f('引受会社は {0}% の手数料、つまり <b>{1}</b> を受け取ります。ホシは工場建設のために <b>{2}</b> を受け取ります。', PS_FEE_PCT, yen(PS_FEE), yen(PS_NET)), run: function (a) {
        psSide(a, hd('誰が何を得るか') + li(f('引受会社:価格決定、販売、リスク負担の対価として <b>{0}</b>。', yen(PS_FEE))) + li(f('ホシ:新しい資金 <b>{0}</b>。受け取りは一度だけ。', yen(PS_NET))));
        paint(a, PS_ALL, PS_TOP + ' cmtc-ps-raise cmtc-ps-fee cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3'); mark(a, PS_ALL, '', 'cmtk-dim');
        a.flash('cmtc-ps-fee');
      }, wait: 3800 },
      { line: ps.at('h3', 'sec'), say: f('翌日、株は取引所で売買されます。投資家 A が投資家 B に {1} で {0} 株を売ります。', num(PS_QTY), yen(PS_DAY2)), run: function (a) {
        psSide(a, hd('流通市場') + li('買い手と売り手は証券会社を通じて<b>取引所</b>(または他の市場)で出会います。') + li('株式の日々の売買のほとんどは流通市場での取引です。'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, 'cmtc-ps-uw cmtc-ps-inv', 'cmtk-dim');
        if (!a.instant) a.send('cmtc-ps-sb', 'cmtc-ps-sa', yen(PS_SEC), 'ok');
      }, wait: 3800 },
      { line: ps.at('zero'), say: f('{0} が B から A に移ります。ホシは<b>何も</b>受け取りません。会社は流通市場の取引の当事者ではないからです。', yen(PS_SEC)), run: function (a) {
        psSide(a, hd('では、なぜホシは株価を気にするのか?') + li('株価が上がると、<b>次の</b>株式発行が簡単で安くなります。') + li('経営陣は報酬の一部を株で受け取ることが多いです。'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-sec cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, 'cmtc-ps-uw cmtc-ps-inv cmtc-ps-iss', 'cmtk-dim');
        a.flash('cmtc-ps-sec');
      }, wait: 3800 },
      { line: ps.at('cap'), say: f('取引のたびに価格が決まります。{0} 株 × {1} で、<b>時価総額</b>は {2} です。', num(PS_SH), yen(PS_DAY2), yen(PS_CAP)), run: function (a) {
        psSide(a, hd('時価総額') + li(f('既存株と新株を合わせて:{0} + {1} = <b>{2}</b>。', num(PS_OLD), num(PS_NEW), num(PS_SH))) + li('取引のたびに動きますが、会社の現金は動きません。'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-sec cmtc-ps-cap cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, 'cmtc-ps-uw cmtc-ps-inv', 'cmtk-dim');
        a.flash('cmtc-ps-cap');
      }, wait: 3800 },
      { line: ps.at('h4', 'w1', 'w2'), say: '流通市場があるから発行市場が成り立ちます。絶対に売れない IPO を買う人はいません。', run: function (a) {
        psSide(a, hd('流通市場の二つの役割') + li('<b>流動性</b>:株をすぐに現金に戻せます。') + li('<b>価格発見</b>:何百万もの注文が一つの価格に合意します。'));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-cap cmtc-ps-side'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3 cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, '', 'cmtk-dim');
      }, wait: 3800 },
      { line: ps.at('w3'), say: '債券も同じです。新しい債券の発行は発行市場、その後の売買は流通市場です。', run: function (a) {
        psSide(a, hd('日本語では') + li(jp('発行市場', 'hakkou shijou', 'primary market')) + li(jp('流通市場', 'ryuutsuu shijou', 'secondary market')) + li(jp('新規上場', 'shinki joujou', 'IPO、新規上場')));
        paint(a, PS_ALL, PS_TOP + PS_LOW + ' cmtc-ps-side cmtc-ps-moral'); wires(a, PS_W, 'cmtc-ps-w0 cmtc-ps-w1 cmtc-ps-w2 cmtc-ps-w3 cmtc-ps-w4 cmtc-ps-w5 cmtc-ps-w6 cmtc-ps-w7'); mark(a, PS_ALL, '', 'cmtk-dim');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The main asset classes ======================= */
  /* worked examples, all fictional: dividend, bond coupon, FX move, futures margin */
  var AC_SH = 500, AC_DIV = 30, AC_FACE = 1000000, AC_CPN_BP = 120, AC_USD = 10000, AC_FX0 = 150, AC_FX1 = 152;
  var AC_NOTION = 5000000, AC_MARGIN_PCT = 5, AC_MOVE_PCT = 2;
  var AC_DIVY = AC_SH * AC_DIV, AC_CPN = AC_FACE * AC_CPN_BP / 10000, AC_FXG = AC_USD * (AC_FX1 - AC_FX0);
  var AC_MARGIN = AC_NOTION * AC_MARGIN_PCT / 100, AC_PNL = AC_NOTION * AC_MOVE_PCT / 100, AC_PNLP = 100 * AC_PNL / AC_MARGIN;
  if (AC_DIVY !== 15000 || AC_CPN !== 12000 || AC_FXG !== 20000 || AC_MARGIN !== 250000 || AC_PNL !== 100000 || AC_PNLP !== 40) throw new Error('asset-classes: data');
  /* [title, what you hold, tone, where it mostly trades: 0 exchange, 1 OTC, 2 both] */
  var AC = [['株式', '会社の持ち分', 'blue', 0], ['債券', '政府や会社への貸し付け', 'purple', 1],
    ['為替', 'ある通貨を別の通貨に', 'green', 1], ['コモディティ', '原油、金属、農産物', 'amber', 0], ['デリバティブ', '別の資産に基づく契約', 'red', 2]];
  var AC_WHERE = ['取引所', '店頭', '両方'];
  var AC_B = ids('cmtc-ac-c', 5), AC_T = ids('cmtc-ac-t', 5);
  var AC_ALL = AC_B.concat(AC_T, ['cmtc-ac-ex', 'cmtc-ac-side', 'cmtc-ac-moral']);
  var ac = notes('asset-classes', [
    ['h1', '# 五つの資産クラス'],
    ['eq', '株式:会社の一部を持つ · 配当 + 値上がり'],
    ['bd', '債券(確定利付):お金を貸す · 利息を受け取り、満期に返済'],
    ['fx', '為替:ある通貨を別の通貨に交換 · 最も取引量の多い市場'],
    ['cm', 'コモディティ:原油、金、小麦 · 主に先物で取引'],
    ['dv', 'デリバティブ:先物、オプション、スワップ · 価値は別の資産から決まる'],
    ['b1', ''],
    ['h2', '# 計算例(架空)'],
    ['x1', f('{0} 株 × 配当 {1} = 年 {2}', num(AC_SH), yen(AC_DIV), yen(AC_DIVY))],
    ['x2', f('債券 {0} × 利率 {1}% = 年 {2}', yen(AC_FACE), (AC_CPN_BP / 100).toFixed(1), yen(AC_CPN))],
    ['x3', f('{0} ドルを {1} で買い {2} で売る = {3} の利益', num(AC_USD), AC_FX0, AC_FX1, yen(AC_FXG))],
    ['x4', f('先物 {0}、証拠金 {1}:{2}% の変動 = {3}(証拠金の {4}%)', yen(AC_NOTION), yen(AC_MARGIN), AC_MOVE_PCT, yen(AC_PNL), AC_PNLP)],
    ['b2', ''],
    ['h3', '# どこで取引されるか'],
    ['w1', '取引所:株式、上場先物とオプション'],
    ['w2', '店頭(ディーラーと顧客):ほとんどの債券、為替、スワップ']
  ]);
  var acSide = function (a, html) { a.text('cmtc-ac-side', html); };
  var acFocus = function (a, k) {
    AC_B.forEach(function (id, j) { if (k < 0 || j === k) a.rm(id, 'cmtk-dim'); else a.add(id, 'cmtk-dim'); });
    mark(a, AC_B, k >= 0 ? AC_B[k] : '', 'cmtk-on');
  };
  S.push({
    level: 'core', id: 'asset-classes', title: '主な資産クラス', pillar: '金融商品', file: 'asset-classes.md',
    tag: '株式、債券、通貨、商品、デリバティブ。<b>何を持つか</b>で、どう稼ぎ、何が起こり得るかが決まります。',
    code: ac.code,
    html: AC.map(function (r, k) {
      return I(AC_B[k], 16, 30 + k * 72, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 330, h: 62, cls: 'cmtk-box cmtc-cls ' + r[2] + ' hidden' }) +
        I(AC_T[k], 360, 48 + k * 72, AC_WHERE[r[3]], { w: 120, cls: 'cmtc-where ' + ['blue', 'amber', 'purple'][r[3]] + ' hidden' });
    }).join('') +
      cap('cmtc-ac-ex', 356, 6, 130, '取引の場') +
      SIDE('cmtc-ac-side') +
      moral('cmtc-ac-moral', '何を持っているかを知る。それで稼ぎ方とリスクが決まる'),
    steps: [
      { line: ac.at('h1'), say: '資本市場で取引されるものはほぼすべて、<b>資産クラス</b>と呼ばれる五つの系統に入ります。', run: function (a) {
        acSide(a, hd('資産クラス') + li('似た動きをし、似た方法で取引される金融商品のまとまりです。') + li('銀行やファンドは資産クラスごとにデスクを分けています。'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, -1);
      }, wait: 3400 },
      { line: ac.at('eq', 'x1'), say: f('<b>株式</b>:会社の一部を持ちます。1 株 {1} の配当で {0} 株なら年 {2}、それに値上がり益か値下がり損が加わります。', num(AC_SH), yen(AC_DIV), yen(AC_DIVY)), run: function (a) {
        acSide(a, hd('株式') + li('稼ぎ:<b>配当</b>と値動き。') + li('リスク:会社の業績が悪化すること。破綻すれば株主は<b>最後</b>に支払いを受けます。'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 0);
      }, wait: 3800 },
      { line: ac.at('bd', 'x2'), say: f('<b>債券</b>:お金を貸します。利率 {1}% の {0} の債券は年 {2} を払い、最後に額面を返します。', yen(AC_FACE), (AC_CPN_BP / 100).toFixed(1), yen(AC_CPN)), run: function (a) {
        acSide(a, hd('債券 · 確定利付') + li('稼ぎ:決まった<b>利息</b>、そして満期に元本。') + li('リスク:発行体の債務不履行、または金利上昇による債券価格の下落。'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 1);
      }, wait: 3800 },
      { line: ac.at('fx', 'x3'), say: f('<b>為替</b>:{0} ドルを {1} 円で買い {2} 円で売れば、{3} の利益です。輸出企業、輸入企業、投資家みなが為替を必要とします。', num(AC_USD), AC_FX0, AC_FX1, yen(AC_FXG)), run: function (a) {
        acSide(a, hd('為替 · 外国為替') + li('価格は <b>USD/JPY</b> のような通貨ペアで表示されます。') + li('平日は 24 時間、主に銀行とディーラーの間で取引されます。'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 2);
      }, wait: 3800 },
      { line: ac.at('cm'), say: '<b>コモディティ</b>:原油、金属、農産物。ほとんどのトレーダーは実物に触れず、その商品の<b>先物</b>を売買します。', run: function (a) {
        acSide(a, hd('コモディティ') + li('航空会社や食品メーカーなどの利用者が価格を固定します。') + li('価格は天候、戦争、在庫に反応します。'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 3);
      }, wait: 3600 },
      { line: ac.at('dv', 'x4'), say: f('<b>デリバティブ</b>は別の資産から価値が決まります。{0} の先物に必要な証拠金は {1} だけなので、{2}% の変動は手元資金の {3}% になります。', yen(AC_NOTION), yen(AC_MARGIN), AC_MOVE_PCT, AC_PNLP), run: function (a) {
        acSide(a, hd('デリバティブ') + li('<b>先物</b>:今決めた値段で後で売買する。<b>オプション</b>:義務ではなく権利。<b>スワップ</b>:キャッシュフローを交換する。') + li(f('レバレッジ:証拠金 {1} で {0}。', yen(AC_PNL), yen(AC_MARGIN)), 'cmtk-bad'));
        paint(a, AC_ALL, AC_B.join(' ') + ' cmtc-ac-side'); acFocus(a, 4);
      }, wait: 4200 },
      { line: ac.at('h3', 'w1', 'w2'), say: '取引の場所も違います。株式は<b>取引所</b>、ほとんどの債券、為替、スワップはディーラーと直接取引する<b>店頭</b>(OTC)です。', run: function (a) {
        acSide(a, hd('取引所と店頭') + li('<b>取引所</b>:標準化された商品、一つの板、公開された価格。') + li('<b>店頭</b>:ディーラーが顧客に価格を提示し、契約内容を調整できます。'));
        paint(a, AC_ALL, AC_B.concat(AC_T).join(' ') + ' cmtc-ac-ex cmtc-ac-side'); acFocus(a, -1);
      }, wait: 4000 },
      { line: ac.at('w2'), say: '店頭取引には間に取引所がないので、双方が相手の<b>支払い不履行</b>のリスクを負います。現在は規制により、多くの標準的なスワップが中央清算に移っています。', run: function (a) {
        acSide(a, hd('「どこで」が大事な理由') + li('取引所の取引は<b>清算機関(CCP)</b>が清算します。') + li('店頭取引には、2 社間の与信枠、担保、法的な契約が必要です。'));
        paint(a, AC_ALL, AC_B.concat(AC_T).join(' ') + ' cmtc-ac-ex cmtc-ac-side'); acFocus(a, -1);
        a.flash(AC_T[1] + ' ' + AC_T[2] + ' ' + AC_T[4]);
      }, wait: 4000 },
      { line: ac.at('h1'), say: '五つとも仕組みは似ています。注文、約定、そして清算と決済です。次のレベルではその流れを追います。', run: function (a) {
        acSide(a, hd('日本語では') + li(jp('株式', 'kabushiki', 'equities')) + li(jp('債券', 'saiken', 'bonds')) + li(jp('為替', 'kawase', '為替')) + li(jp('先物', 'sakimono', 'futures')));
        paint(a, AC_ALL, AC_B.concat(AC_T).join(' ') + ' cmtc-ac-ex cmtc-ac-side cmtc-ac-moral'); acFocus(a, -1);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The value chain: who earns what ======================= */
  /* one fictional order: a fund buys 10,000 shares of Minato Foods at ¥2,000; fees are example fees */
  var VC_QTY = 10000, VC_PX = 2000, VC_HALF = 1;                    /* shares, mid price ¥, half-spread ¥ */
  var VC_NOT = VC_QTY * VC_PX;
  /* [who, side of the chain, yen earned on this order, how, tone] */
  var VC = [['ブローカー', 'セルサイド', VC_NOT * 5 / 10000, '委託手数料 0.05%', 'amber'], ['マーケットメイカー', 'セルサイド', VC_QTY * VC_HALF, 'スプレッドの半分', 'red'],
    ['取引所', '取引の場', VC_NOT * 2 / 100000, '取引手数料', 'green'], ['清算機関', 'ポストトレード', VC_NOT / 100000, '清算手数料', 'purple'],
    ['カストディアン', 'ポストトレード', VC_NOT / 10000, '保管料(年)', 'gray']];
  var VC_TOT = sum(VC.map(function (r) { return r[2]; }));
  var VC_BP = Math.round(VC_TOT / VC_NOT * 10000 * 10) / 10;
  if (VC_NOT !== 2e7 || VC[0][2] !== 10000 || VC[1][2] !== 10000 || VC[2][2] !== 400 || VC[3][2] !== 200 || VC[4][2] !== 2000 || VC_TOT !== 22600 || VC_BP !== 11.3) throw new Error('value-chain: data');
  var vc = notes('value-chain', [
    ['h1', '# バイサイドとセルサイド'],
    ['buy', 'バイサイド:ファンド、年金基金、保険会社 · お金を運用する'],
    ['sell', 'セルサイド:証券会社 · バイサイドにサービスを売る'],
    ['infra', 'インフラ:取引所、清算機関、カストディアン'],
    ['b1', ''],
    ['h2', f('# 1 件の注文:みなと食品を {1} で {0} 株買う', num(VC_QTY), yen(VC_PX))],
    ['n', f('注文金額:{0}', yen(VC_NOT))],
    ['r0', f('ブローカーの委託手数料 0.05% = {0}', yen(VC[0][2]))],
    ['r1', f('マーケットメイカー:半スプレッド {0} × {1} = {2}', yen(VC_HALF), num(VC_QTY), yen(VC[1][2]))],
    ['r2', f('取引所 {0} · 清算 {1} · 保管 年 {2}', yen(VC[2][2]), yen(VC[3][2]), yen(VC[4][2]))],
    ['tot', f('合計 {0} = 注文の {1} bp(手数料は例)', yen(VC_TOT), VC_BP)],
    ['b2', ''],
    ['h3', '# ここからわかること'],
    ['s1', '1 件ごとの小さな手数料 × 膨大な量:規模のビジネス'],
    ['s2', '大きな一回限りの手数料は引受と助言から']
  ]);
  var VC_X = [16, 114, 212, 310, 408];
  var VC_B = ids('cmtc-vc-b', 5), VC_BAR = ids('cmtc-vc-r', 5), VC_LAB = ids('cmtc-vc-l', 5);
  var VC_W = ['cmtc-vc-w0', 'cmtc-vc-w1', 'cmtc-vc-w2', 'cmtc-vc-w3'];
  var VC_ALL = VC_B.concat(VC_BAR, VC_LAB, ['cmtc-vc-fund', 'cmtc-vc-ord', 'cmtc-vc-tot', 'cmtc-vc-side', 'cmtc-vc-moral']);
  var VC_PXW = 0.027;                                           /* bar px per yen (10,000 -> 270 px) */
  var vcBars = function (n) { return range(n).map(function (k) { return VC_BAR[k] + ' ' + VC_LAB[k]; }).join(' '); };
  var vcSide = function (a, html) { a.text('cmtc-vc-side', html); };
  S.push({
    level: 'core', id: 'value-chain', title: 'バリューチェーン:誰が何を稼ぐか', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '1 件の注文はブローカー、マーケットメイカー、取引所、清算機関、カストディアンを通り、<b>それぞれが少しずつ手数料を取ります</b>。',
    code: vc.code,
    html: svg(range(4).map(function (k) { return wire(VC_W[k], 'M ' + (VC_X[k] + 84) + ' 136 L ' + (VC_X[k + 1] + 2) + ' 136', {}); }).join('')) +
      box('cmtc-vc-fund', 16, 20, 180, 62, 'さくら年金基金', 'バイサイド', 'blue') +
      tag('cmtc-vc-ord', 210, 36, 280, f('買い {0} × {1} = <b>{2}</b>', num(VC_QTY), yen(VC_PX), yen(VC_NOT)), 'blue') +
      VC.map(function (r, k) { return box(VC_B[k], VC_X[k], 104, 86, 64, r[0], r[1], r[4]); }).join('') +
      VC.map(function (r, k) {
        return I(VC_LAB[k], 16, 196 + k * 34, r[0] + ' · ' + r[3], { w: 190, h: 28, cls: 'cmtk-blab hidden' }) +
          I(VC_BAR[k], 214, 196 + k * 34, '<span>' + yen(r[2]) + '</span>', { w: Math.max(70, Math.round(r[2] * VC_PXW)), h: 28, cls: 'cmtk-bar ' + r[4] + ' hidden' });
      }).join('') +
      tag('cmtc-vc-tot', 16, 366, 474, f('{1} の注文に合計 <b>{0}</b> = {2} bp', yen(VC_TOT), yen(VC_NOT), VC_BP), 'purple') +
      SIDE('cmtc-vc-side') +
      moral('cmtc-vc-moral', '一つの取引に多くの手が関わり、それぞれが膨大な量から小さな手数料を稼ぐ'),
    steps: [
      { line: vc.at('h1', 'buy'), say: '<b>バイサイド</b>はお金の持ち主です。年金基金、資産運用会社、保険会社。何を買うかを決めます。', run: function (a) {
        vcSide(a, hd('バイサイド') + li('預金者や年金受給者のために運用します。') + li('売買、リサーチ、市場へのアクセスにお金を払います。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-side'); wires(a, VC_W, ''); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 3400 },
      { line: vc.at('sell', 'infra'), say: '<b>セルサイド</b>(証券会社)と市場の<b>インフラ</b>が、バイサイドにサービスを売ります。1 件の注文を追ってみましょう。', run: function (a) {
        vcSide(a, hd('チェーン') + li('<b>セルサイド</b>:ブローカー、マーケットメイカー、引受会社。') + li('<b>インフラ</b>:取引所、清算機関、カストディアン。社数は少なく、厳しく規制されています。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ')); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 3800 },
      { line: vc.at('h2', 'n', 'r0'), say: f('ファンドが {1} で {0} 株を買います。注文金額は {2}。<b>ブローカー</b>の手数料は 0.05% で {3} です。', num(VC_QTY), yen(VC_PX), yen(VC_NOT), yen(VC[0][2])), run: function (a) {
        vcSide(a, hd('ブローカー') + li('注文を受け、確認し、最良の市場に送ります。') + li('取引ごとに<b>委託手数料</b>を受け取ります。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(1)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[0], 'cmtk-on');
      }, wait: 3800 },
      { line: vc.at('r1'), say: f('<b>マーケットメイカー</b>は常に買いと売りの値段を出しています。仲値より {0} 高い売り値で買うと、ファンドのコストは {1} です。', yen(VC_HALF), yen(VC[1][2])), run: function (a) {
        vcSide(a, hd('マーケットメイカー') + li(f('<b>買い {0}</b> と<b>売り {1}</b> を提示。', num(VC_PX - VC_HALF), num(VC_PX + VC_HALF))) + li('いつでも取引に応じる対価として<b>スプレッド</b>を稼ぎます。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(2)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[1], 'cmtk-on');
      }, wait: 4000 },
      { line: vc.at('r2'), say: f('<b>取引所</b>は約定させる手数料として {0} を取ります。マーケットデータや上場サービスも売っています。', yen(VC[2][2])), run: function (a) {
        vcSide(a, hd('取引所') + li('板とマッチングエンジンを運営します。') + li('収入:<b>取引手数料</b>、<b>マーケットデータ</b>、上場料。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(3)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[2], 'cmtk-on');
      }, wait: 3800 },
      { line: vc.at('r2'), say: f('<b>清算機関</b>({0})が取引を保証し、<b>カストディアン</b>が年 {1} で株を保管します。', yen(VC[3][2]), yen(VC[4][2])), run: function (a) {
        vcSide(a, hd('取引のあと') + li('<b>清算機関</b>:買い手と売り手の間に入り、互いに相手に依存しないようにします。') + li('<b>カストディアン</b>:証券を保管し、配当を受け取り、コーポレートアクションを処理します。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, VC_B[3] + ' ' + VC_B[4], 'cmtk-on');
      }, wait: 4000 },
      { line: vc.at('tot'), say: f('合計 <b>{0}</b>、注文のわずか {1} ベーシスポイントです。1 ベーシスポイント(bp)は 0.01% です。', yen(VC_TOT), VC_BP), run: function (a) {
        vcSide(a, hd(f('合計 {0} bp', VC_BP)) + li(f('{0} ÷ {1} = {2}%', yen(VC_TOT), yen(VC_NOT), (100 * VC_TOT / VC_NOT).toFixed(3))) + li('手数料は例です。実際は会社、顧客、市場によって違います。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side cmtc-vc-tot ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
        a.flash('cmtc-vc-tot');
      }, wait: 3800 },
      { line: vc.at('h3', 's1', 's2'), say: '小さな手数料は膨大な量があって初めて採算が合うので、これは<b>テクノロジーと規模</b>のビジネスです。大きな一回限りの手数料は引受と助言から生まれます。', run: function (a) {
        vcSide(a, hd('二つのビジネスモデル') + li('<b>フロー</b>:何百万件もの小さな取引を、端から端まで自動で処理。') + li('<b>ディール</b>:件数は少なく手数料は大きい。IPO や M&A など。'));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side cmtc-vc-tot ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 4000 },
      { line: vc.at('h1'), say: 'このチェーンを覚えておきましょう。この後のレッスンは、その一つひとつの輪を詳しく見ていきます。', run: function (a) {
        vcSide(a, hd('日本語では') + li(jp('証券会社', 'shouken gaisha', '証券会社')) + li(jp('取引所', 'torihikijo', 'exchange')) + li(jp('手数料', 'tesuuryou', '手数料')));
        paint(a, VC_ALL, 'cmtc-vc-fund cmtc-vc-ord cmtc-vc-side cmtc-vc-moral ' + VC_B.join(' ') + ' ' + vcBars(5)); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_B, '', 'cmtk-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'primary-secondary': {
      facts: [['発行市場', '発行体が新しい証券を売り、代金を受け取る市場'], ['流通市場', '既存の証券が投資家どうしで売買される市場'],
        ['IPO', '新規株式公開:初めて一般に株を売り、上場すること'], ['公募増資', '上場会社が後から新株を追加で売ること'],
        ['引受会社', '新しい発行の価格を決め、販売し、引き受けることもある証券会社']],
      pitfalls: ['株価が上がれば会社に現金が入ると考えること。入るのは新株を売ったときだけ。', '新株が既存株主を希薄化することを忘れること。一人ひとりの持ち分が小さくなる。',
        '時価総額を会社の銀行預金のように扱うこと。'],
      uses: ['投資銀行は IPO や債券発行を手がける(エクイティとデットのキャピタル・マーケッツ部門)。', '取引所は上場を獲得しようと競う。上場は手数料と売買高をもたらす。'],
      interview: [{ q: 'IPO の後に株価が 2 倍になりました。会社のお金はいくら増えましたか?', a: 'その値上がりからは増えません。流通市場の取引は投資家どうしのものです。株価の上昇が役立つのは、将来の資金調達と株式報酬だけです。' },
        { q: 'そもそも投資家はなぜ IPO を買うのですか?', a: '将来の成長の分け前のためと、流動性のある流通市場で後から売れるためです。その流動性がなければ、ずっと低い価格を求めるでしょう。' }]
    },
    'asset-classes': {
      facts: [['株式', '所有権の持ち分。配当と値動き'], ['確定利付', '決まった利息(クーポン)を払う債券やローン'],
        ['為替', 'USD/JPY のような通貨ペア'], ['コモディティ', '実物の商品。主に先物で取引される'],
        ['デリバティブ', '先物、先渡、オプション、スワップ。原資産から価値が決まる'], ['店頭', '店頭取引:取引所ではなく、2 者間で直接取引すること']],
      pitfalls: ['債券を「安全」と呼ぶこと。金利が上がれば価格は下がり、発行体が不履行になることもある。', 'レバレッジを無視すること。先物では小さな証拠金で大きなポジションを持てる。',
        'すべての取引が取引所で行われると思うこと。ほとんどの債券、為替、スワップは店頭取引。'],
      uses: ['トレーディングフロアは資産クラスごとのデスクに分かれている(株式、金利、クレジット、為替、コモディティ)。', 'リスクや IT のシステムは資産クラスごとに違うことが多く、会社全体を見渡すのが難しい。'],
      interview: [{ q: '金利が上がると、なぜ債券価格は下がるのですか?', a: '古い債券は決まった利息しか払いません。新しい債券の利息が高くなれば古い債券の価値は下がり、利回りが市場に揃うまで価格が下がります。' },
        { q: '取引所取引のデリバティブと店頭デリバティブの違いは何ですか?', a: '取引所取引のものは標準化され、中央清算され、価格が公開されています。店頭のものは内容を調整できますが相対取引なので、与信枠、担保、法的な契約が必要です。ただし現在は多くの標準的なスワップも中央清算されています。' }]
    },
    'value-chain': {
      facts: [['バイサイド', '資産運用会社、年金基金、保険会社、ヘッジファンド'], ['セルサイド', '証券会社:ブローカレッジ、マーケットメイク、引受、リサーチ'],
        ['マーケットメイカー', '買いと売りの値段を提示し、スプレッドを稼ぐ'], ['ベーシスポイント(bp)', '0.01%。手数料やスプレッドは bp で表す'],
        ['カストディアン', '証券を保管し、配当やコーポレートアクションを処理する']],
      pitfalls: ['スプレッドを忘れること。委託手数料がゼロでも、スプレッドをまたぐのは本当のコスト。', '清算機関(取引を保証)とカストディアン(資産を保管)を混同すること。',
        '手数料を小さいと見ること。膨大な量になれば会社全体を支える。'],
      uses: ['各社は取引コスト分析(TCA)で、取引ごとの本当のコストを測る。', '取引所グループは取引手数料だけでなく、マーケットデータやポストトレードのサービスから収入の大きな部分を得ている。'],
      interview: [{ q: 'マーケットメイカーはどう稼ぎ、どんなリスクを負いますか?', a: '買い値で買って売り値で売り、スプレッドを稼ぎます。その代わり在庫を持つので、手放す前に価格が動けば損をすることがあります。' },
        { q: 'トレーディングはなぜ規模のビジネスと呼ばれるのですか?', a: '1 件の手数料は数ベーシスポイントなので、利益は非常に多い取引量から生まれます。自動化したシステムの固定費を多くの取引で分け合います。' }]
    }
  });
})();

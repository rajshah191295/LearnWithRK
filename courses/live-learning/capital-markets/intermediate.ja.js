/* Capital Markets & Trading track: Intermediate lessons (level 'mid'): the order book, from order to settlement, front/middle/back office, market data, FIX and latency.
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

  /* ======================= 1. The order book ======================= */
  /* Sora Air (fictional): [price ¥, quantity]; asks listed from the top of the screen down (highest first) */
  var OB_ASK = [[1003, 300], [1002, 500], [1001, 200]], OB_BID = [[1000, 400], [999, 600], [998, 300]];
  var OB_LIM = [999, 400], OB_MKT = 600;                                   /* new limit buy (price, qty) and market buy qty */
  /* sweep the asks from the best (lowest) price up */
  var OB_FILLS = (function () {
    var left = OB_MKT, out = [];
    OB_ASK.slice().reverse().forEach(function (r) { if (left > 0) { var q = Math.min(left, r[1]); out.push([r[0], q]); left -= q; } });
    if (left) throw new Error('order-book: book too thin');
    return out;
  })();
  var OB_COST = sum(OB_FILLS.map(function (x) { return x[0] * x[1]; }));
  var OB_AVG = OB_COST / OB_MKT, OB_SLIP = OB_COST - OB_MKT * OB_ASK[2][0];
  var OB_LEFT = OB_ASK[1][1] - OB_FILLS[1][1];
  if (OB_FILLS.length !== 2 || OB_FILLS[0][1] !== 200 || OB_FILLS[1][1] !== 400 || OB_COST !== 601000 || OB_AVG.toFixed(2) !== '1001.67' ||
    OB_SLIP !== 400 || OB_LEFT !== 100) throw new Error('order-book: data');
  var ob = notes('order-book', [
    ['h1', '# 板(ソラ航空、架空)'],
    ['bid', '買い注文(ビッド):最良(最も高い)が上'],
    ['ask', '売り注文(アスク):最良(最も安い)が下'],
    ['spr', f('最良買気配 {0} · 最良売気配 {1} · スプレッド {2} 円', num(OB_BID[0][0]), num(OB_ASK[2][0]), OB_ASK[2][0] - OB_BID[0][0])],
    ['b1', ''],
    ['h2', '# 指値注文:値段を指定する'],
    ['lim', f('{1} で {0} 買い:板で待つ', OB_LIM[1], num(OB_LIM[0]))],
    ['pt', '価格優先・時間優先:よい値段が先、同じ値段なら先着順'],
    ['b2', ''],
    ['h3', '# 成行注文:いますぐ、値段は問わない'],
    ['mkt', f('成行で {0} 買い', OB_MKT)],
    ['f1', f('{1} で {0} + {3} で {2} 約定', OB_FILLS[0][1], num(OB_FILLS[0][0]), OB_FILLS[1][1], num(OB_FILLS[1][0]))],
    ['avg', f('平均 {0} 円 · 最良売気配より {1} 多く支払う', num(OB_AVG, 2), yen(OB_SLIP))],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '指値注文:値段は確実、約定は不確実'],
    ['t2', '成行注文:約定は確実、値段は不確実']
  ]);
  var OB_A = ids('cmtm-ob-sk', 3), OB_B = ids('cmtm-ob-bd', 3);
  var OB_ALL = OB_A.concat(OB_B, ['cmtm-ob-hd', 'cmtm-ob-bb', 'cmtm-ob-ba', 'cmtm-ob-sp', 'cmtm-ob-tk', 'cmtm-ob-fl', 'cmtm-ob-av', 'cmtm-ob-side', 'cmtm-ob-moral']);
  var OB_BOOK = OB_A.concat(OB_B).join(' ') + ' cmtm-ob-hd';
  var obRow = function (bq, px, aq) { return '<span class="cmtk-bq">' + bq + '</span><span class="cmtk-px">' + px + '</span><span class="cmtk-aq">' + aq + '</span>'; };
  /* state 0: start · 1: limit buy rests at 999 · 2: market buy has swept the asks */
  var obState = function (a, st) {
    OB_ASK.forEach(function (r, k) {
      var q = r[1];
      if (st === 2 && k === 2) q = 0;
      if (st === 2 && k === 1) q = OB_LEFT;
      a.text(OB_A[k], obRow('', num(r[0]), q ? num(q) : '—'));
      if (st === 2 && k === 2) a.add(OB_A[k], 'cmtk-gone'); else a.rm(OB_A[k], 'cmtk-gone');
    });
    OB_BID.forEach(function (r, k) {
      a.text(OB_B[k], obRow(st >= 1 && r[0] === OB_LIM[0] ? num(r[1]) + ' + <b>' + num(OB_LIM[1]) + '</b>' : num(r[1]), num(r[0]), ''));
    });
    var bestAsk = st === 2 ? OB_ASK[1][0] : OB_ASK[2][0];
    a.text('cmtm-ob-bb', f('最良買気配 <b>{0}</b>', num(OB_BID[0][0])));
    a.text('cmtm-ob-ba', f('最良売気配 <b>{0}</b>', num(bestAsk)));
    a.text('cmtm-ob-sp', f('スプレッド <b>{0} 円</b>', bestAsk - OB_BID[0][0]));
  };
  var obSide = function (a, html) { a.text('cmtm-ob-side', html); };
  var OB_INFO = ' cmtm-ob-bb cmtm-ob-ba cmtm-ob-sp';
  S.push({
    level: 'mid', id: 'order-book', title: '板:指値注文と成行注文', pillar: 'トレーディング', file: 'order-book.md',
    tag: '取引所は待っている注文をすべて<b>板</b>に並べます。指値注文は板で待ち、成行注文は板から取っていきます。',
    code: ob.code,
    html: I('cmtm-ob-hd', 30, 40, '<span>買数量</span><span>値段 円</span><span>売数量</span>', { w: 300, cls: 'cmtk-head hidden' }) +
      OB_A.map(function (id, k) { return I(id, 30, 64 + k * 34, '', { w: 300, h: 30, cls: 'cmtk-row red hidden' }); }).join('') +
      OB_B.map(function (id, k) { return I(id, 30, 172 + k * 34, '', { w: 300, h: 30, cls: 'cmtk-row blue hidden' }); }).join('') +
      tag('cmtm-ob-ba', 346, 98, 150, '', 'red') + tag('cmtm-ob-sp', 346, 134, 150, '', 'amber') + tag('cmtm-ob-bb', 346, 172, 150, '', 'blue') +
      I('cmtm-ob-tk', 30, 290, '', { w: 466, cls: 'cmtk-msg blue hidden' }) +
      tag('cmtm-ob-fl', 30, 330, 466, f('{1} で {0} + {3} で {2} 約定', OB_FILLS[0][1], num(OB_FILLS[0][0]), OB_FILLS[1][1], num(OB_FILLS[1][0])), 'green') +
      tag('cmtm-ob-av', 30, 364, 466, f('平均 <b>{0} 円</b> · {2} 株を最良売気配で買うより {1} 多い', num(OB_AVG, 2), yen(OB_SLIP), OB_MKT), 'amber') +
      SIDE('cmtm-ob-side') +
      moral('cmtm-ob-moral', '指値注文は自分の値段を待ち、成行注文は板にあるものを取る'),
    steps: [
      { line: ob.at('h1', 'bid', 'ask'), say: 'ソラ航空株の<b>板</b>です。買い注文(ビッド)が下、売り注文(アスク)が上にあり、それぞれ値段と数量があります。', run: function (a) {
        obState(a, 0); mark(a, OB_A.concat(OB_B), '', 'cmtk-hl');
        obSide(a, hd('板の読み方') + li('青の<b>買い注文</b>:買いたくて待っている人。') + li('赤の<b>売り注文</b>:売りたくて待っている人。') + li('買い手と売り手の値段が合うまで、取引は起きません。'));
        paint(a, OB_ALL, OB_BOOK + ' cmtm-ob-side');
      }, wait: 3800 },
      { line: ob.at('spr'), say: f('最も高い買い注文は {0}、最も安い売り注文は {1}。その差 {2} 円が<b>スプレッド</b>です。', num(OB_BID[0][0]), num(OB_ASK[2][0]), OB_ASK[2][0] - OB_BID[0][0]), run: function (a) {
        obState(a, 0); mark(a, OB_A.concat(OB_B), OB_A[2] + ' ' + OB_B[0], 'cmtk-hl');
        obSide(a, hd('最良気配') + li('<b>最良買気配</b>と<b>最良売気配</b>が、いますぐ取引できる値段です。') + li('スプレッドが狭いほど、流動性が高く安く取引できる株です。'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-side');
      }, wait: 3800 },
      { line: ob.at('h2', 'lim'), say: f('トレーダーが<b>指値注文</b>を出します。{1} 以下で {0} 買い。そんな安値で売る人はいないので、板に加わって待ちます。', OB_LIM[1], num(OB_LIM[0])), run: function (a) {
        obState(a, 1); mark(a, OB_A.concat(OB_B), OB_B[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>指値</b> 買い {0} @ {1} 円', OB_LIM[1], num(OB_LIM[0])));
        obSide(a, hd('指値注文') + li('受け入れる<b>最も不利な値段</b>を自分で決めます。') + li('市場がその値段まで来たときだけ約定します。来ないかもしれません。'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
        a.flash(OB_B[1]);
      }, wait: 3800 },
      { line: ob.at('pt'), say: f('{0} にはすでに {1} 株が待っていました。新しい {2} 株はその<b>後ろ</b>に並びます。よい値段が先、同じなら先着順です。', num(OB_LIM[0]), num(OB_BID[1][1]), OB_LIM[1]), run: function (a) {
        obState(a, 1); mark(a, OB_A.concat(OB_B), OB_B[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>指値</b> 買い {0} @ {1} 円', OB_LIM[1], num(OB_LIM[0])));
        obSide(a, hd('価格優先・時間優先') + li('1. よい値段が常に先。') + li('2. 同じ値段なら、先に出した注文が先。') + li('だから一部のトレーダーにとって速さが大事なのです。'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
      }, wait: 4000 },
      { line: ob.at('h3', 'mkt'), say: f('今度は誰かが {0} 株の<b>成行注文</b>の買いを出します。「いますぐ、板にある値段で買う」という注文です。', OB_MKT), run: function (a) {
        obState(a, 1); mark(a, OB_A.concat(OB_B), OB_A[2] + ' ' + OB_A[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>成行</b> 買い {0}', OB_MKT));
        obSide(a, hd('成行注文') + li('値段の制限がなく、約定するまで最良の売り注文から一段ずつ取っていきます。'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
      }, wait: 3600 },
      { line: ob.at('f1'), say: f('{1} の {0} 株をすべて取り、次に {4} の {3} 株のうち {2} 株を取ります。注文が<b>板を上っていきました</b>。', OB_FILLS[0][1], num(OB_FILLS[0][0]), OB_FILLS[1][1], OB_ASK[1][1], num(OB_FILLS[1][0])), run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), OB_A[1], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>成行</b> 買い {0}', OB_MKT));
        obSide(a, hd('二つの約定') + li(f('{0} × {1} = {2}', OB_FILLS[0][1], num(OB_FILLS[0][0]), yen(OB_FILLS[0][0] * OB_FILLS[0][1]))) + li(f('{0} × {1} = {2}', OB_FILLS[1][1], num(OB_FILLS[1][0]), yen(OB_FILLS[1][0] * OB_FILLS[1][1]))));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-fl cmtm-ob-side');
        a.flash('cmtm-ob-fl');
      }, wait: 4000 },
      { line: ob.at('avg'), say: f('平均値段は <b>{0} 円</b>。{1} 株すべてを最良売気配で買う場合より {2} 多くかかりました。これが<b>スリッページ</b>です。', num(OB_AVG, 2), OB_MKT, yen(OB_SLIP)), run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), '', 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>成行</b> 買い {0}', OB_MKT));
        obSide(a, hd('平均値段') + li(f('{0} ÷ {1} = ¥{2}', yen(OB_COST), OB_MKT, num(OB_AVG, 2))) + li('大きな注文は自分に不利な方向に価格を動かします(<b>マーケットインパクト</b>)。'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-fl cmtm-ob-av cmtm-ob-side');
        a.flash('cmtm-ob-av');
      }, wait: 4000 },
      { line: ob.at('spr', 'f1'), say: f('板が変わりました。最良売気配は {0} になり、スプレッドは {1} 円に広がりました。他のトレーダーもすぐに気付きます。', num(OB_ASK[1][0]), OB_ASK[1][0] - OB_BID[0][0]), run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), OB_A[1] + ' ' + OB_B[0], 'cmtk-hl');
        a.text('cmtm-ob-tk', f('<b>成行</b> 買い {0}', OB_MKT));
        obSide(a, hd('厚みと流動性') + li('<b>板の厚み</b>は、各値段に待っている数量のことです。') + li('板が薄いと、ほどほどの注文でも価格が動きます。'));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-tk cmtm-ob-side');
        a.flash('cmtm-ob-sp');
      }, wait: 3800 },
      { line: ob.at('h4', 't1', 't2'), say: '選択はいつも同じトレードオフです。<b>指値</b>注文は値段を固定しますが約定しないかもしれず、<b>成行</b>注文は約定しますが高くつくかもしれません。', run: function (a) {
        obState(a, 2); mark(a, OB_A.concat(OB_B), '', 'cmtk-hl');
        obSide(a, hd('日本語では') + li(jp('板', 'ita', 'order book')) + li(jp('指値注文', 'sashine chuumon', 'limit order')) + li(jp('成行注文', 'nariyuki chuumon', 'market order')));
        paint(a, OB_ALL, OB_BOOK + OB_INFO + ' cmtm-ob-side cmtm-ob-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. From order to settlement ======================= */
  var LC_QTY = 20000, LC_PX = 2000, LC_LIM = 50000000;                    /* the order and the client's credit limit */
  var LC_VAL = LC_QTY * LC_PX, LC_USE = Math.round(100 * LC_VAL / LC_LIM);
  /* Kitsune Securities' trades in Minato Foods today (fictional): bought / sold [shares, average price] */
  var LC_BUY = [50000, 2000], LC_SELL = [42000, 2010];
  var LC_BV = LC_BUY[0] * LC_BUY[1], LC_SV = LC_SELL[0] * LC_SELL[1];
  var LC_NETSH = LC_BUY[0] - LC_SELL[0], LC_NETCASH = LC_BV - LC_SV, LC_GROSS = LC_BV + LC_SV;
  var LC_CUT = Math.round(100 * (1 - LC_NETCASH / LC_GROSS));
  if (LC_VAL !== 4e7 || LC_USE !== 80 || LC_BV !== 1e8 || LC_SV !== 84420000 || LC_NETSH !== 8000 || LC_NETCASH !== 15580000 || LC_GROSS !== 184420000 || LC_CUT !== 92) throw new Error('order-lifecycle: data');
  var lc = notes('order-lifecycle', [
    ['h1', '# 注文の一生'],
    ['s1', '1. 顧客 → 証券会社の OMS:注文を受け付ける'],
    ['s2', f('2. 発注前チェック:{0}、リミット {1} → 通過', yen(LC_VAL), yen(LC_LIM))],
    ['s3', '3. ルーター → 取引所:板で約定'],
    ['s4', '4. 約定通知が戻る · 取引を記録'],
    ['s5', '5. 清算:CCP が取引相手になる'],
    ['s6', '6. 決済:株と代金を交換(DvP)'],
    ['b1', ''],
    ['h2', '# CCP でのネッティング(キツネ証券)'],
    ['n1', f('{1} で {0} 株買い · {3} で {2} 株売り', num(LC_BUY[0]), yen(LC_BV), num(LC_SELL[0]), yen(LC_SV))],
    ['n2', f('決済するのは差額だけ:{0} 株を受け取り、{1} を支払う', num(LC_NETSH), yen(LC_NETCASH))],
    ['b2', ''],
    ['h3', '# 決済サイクル'],
    ['t2', 'T+2:日本株は約定から 2 営業日後に決済'],
    ['t1', 'サイクルが短い = リスクにさらされる時間は短いが、誤りを直す時間も短い']
  ]);
  /* boxes: [id, x, y, title, sub, tone] */
  var LC_BX = [['cmtm-lc-cl', 16, 40, '顧客', 'ファンドや個人', 'blue'], ['cmtm-lc-om', 140, 40, 'OMS', '証券会社の注文システム', 'amber'],
    ['cmtm-lc-rt', 264, 40, 'ルーター', '市場を選ぶ', 'amber'], ['cmtm-lc-ex', 388, 40, '取引所', 'マッチングエンジン', 'green'],
    ['cmtm-lc-tc', 388, 176, '取引記録', '確認、計上', 'gray'], ['cmtm-lc-cc', 264, 176, 'CCP', '清算機関', 'purple'],
    ['cmtm-lc-sd', 140, 176, 'CSD', '決済', 'purple'], ['cmtm-lc-ac', 16, 176, '顧客口座', '株 + 現金', 'blue']];
  var LC_B = LC_BX.map(function (r) { return r[0]; });
  var LC_W = ids('cmtm-lc-w', 7);
  var LC_WP = ['M 122 72 L 138 72', 'M 246 72 L 262 72', 'M 370 72 L 386 72', 'M 440 106 L 440 174', 'M 386 208 L 370 208', 'M 262 208 L 246 208', 'M 138 208 L 122 208'];
  var LC_T = ids('cmtm-lc-t', 3);
  var LC_TL = [['T', '約定 · 約定通知 · 計上'], ['T+1', '内容を確認して合意 · CCP が差額を計算'], ['T+2', '決済:株と代金を交換']];
  var LC_ALL = LC_B.concat(LC_T, ['cmtm-lc-chk', 'cmtm-lc-fill', 'cmtm-lc-net', 'cmtm-lc-side', 'cmtm-lc-moral']);
  var lcUpTo = function (n) { return LC_B.slice(0, n).join(' '); };
  var lcWires = function (n) { return LC_W.slice(0, n).join(' '); };
  var lcSide = function (a, html) { a.text('cmtm-lc-side', html); };
  S.push({
    level: 'mid', id: 'order-lifecycle', title: '注文から決済まで', pillar: 'プロセス', file: 'order-lifecycle.md',
    tag: '注文はミリ秒で確認、回送、約定されますが、その後の<b>清算と決済</b>には数日かかります。最初から最後まで追ってみましょう。',
    code: lc.code,
    html: svg(LC_W.map(function (id, k) { return wire(id, LC_WP[k], {}); }).join('')) +
      LC_BX.map(function (r) { return box(r[0], r[1], r[2], 106, 66, r[3], r[4], r[5]); }).join('') +
      tag('cmtm-lc-chk', 16, 118, 354, f('チェック:{0}、リミット {1}({2}%)→ <b>通過</b>', yen(LC_VAL), yen(LC_LIM), LC_USE), 'green') +
      tag('cmtm-lc-fill', 16, 118, 354, f('{1} 円で {0} 約定 · 通知を返送', num(LC_QTY), num(LC_PX)), 'green') +
      tag('cmtm-lc-net', 16, 254, 476, f('総額 {0} → 差額 {1}:動かす金額が <b>{2}% 減る</b>', yen(LC_GROSS), yen(LC_NETCASH), LC_CUT), 'purple') +
      LC_TL.map(function (r, k) { return I(LC_T[k], 16 + k * 160, 296, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 152, h: 92, cls: 'cmtk-box ' + ['gray', 'amber', 'purple'][k] + ' hidden' }); }).join('') +
      SIDE('cmtm-lc-side') +
      moral('cmtm-lc-moral', '売買はミリ秒、清算と決済がそれを確定させる'),
    steps: [
      { line: lc.at('h1', 's1'), say: '顧客が株の買い注文を出します。注文は証券会社の <b>OMS</b>(注文管理システム)に届きます。', run: function (a) {
        lcSide(a, hd('OMS') + li('すべての注文と状態を記録します。新規、一部約定、全部約定、取消。') + li('顧客のポジションとリミットを把握しています。'));
        paint(a, LC_ALL, lcUpTo(2) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(1)); mark(a, LC_B, 'cmtm-lc-om', 'cmtk-on');
      }, wait: 3600 },
      { line: lc.at('s2'), say: f('会社の外に出る前に<b>発注前チェック</b>が動きます。{0} の株は顧客のリミット {2} の {1}% なので通過します。', yen(LC_VAL), LC_USE, yen(LC_LIM)), run: function (a) {
        lcSide(a, hd('発注前のリスクチェック') + li('与信や資金のリミット、最大注文数量、市場から離れた値段、売買禁止銘柄。') + li('マイクロ秒で終わり、高くつくミスを止めます。'));
        paint(a, LC_ALL, lcUpTo(2) + ' cmtm-lc-chk cmtm-lc-side'); wires(a, LC_W, lcWires(1)); mark(a, LC_B, 'cmtm-lc-om', 'cmtk-on');
        a.flash('cmtm-lc-chk');
      }, wait: 4000 },
      { line: lc.at('s3'), say: '<b>ルーター</b>が注文を取引の場に送ります。取引所では<b>マッチングエンジン</b>が板の売り注文と突き合わせます。', run: function (a) {
        lcSide(a, hd('回送と約定') + li('同じ株を複数の市場で取引できるときは、スマート・オーダー・ルーターが最良の値段を探します。') + li('マッチングエンジンは価格優先・時間優先を適用します。'));
        paint(a, LC_ALL, lcUpTo(4) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(3)); mark(a, LC_B, 'cmtm-lc-ex', 'cmtk-on');
        if (!a.instant) a.send('cmtm-lc-om', 'cmtm-lc-ex', f('買い {0}', num(LC_QTY)));
      }, wait: 3800 },
      { line: lc.at('s4'), say: '取引所が<b>約定通知</b>を返します。取引は成立し、証券会社のバックオフィスのシステムに記録・確認されます。', run: function (a) {
        lcSide(a, hd('約定のあと') + li('顧客にはミリ秒で「約定」と表示されます。') + li('でも株もお金もまだ動いていません。それは清算と決済の仕事です。'));
        paint(a, LC_ALL, lcUpTo(5) + ' cmtm-lc-fill cmtm-lc-side'); wires(a, LC_W, lcWires(4)); mark(a, LC_B, 'cmtm-lc-tc', 'cmtk-on');
      }, wait: 4000 },
      { line: lc.at('s5'), say: '取引は <b>CCP</b>(清算機関)に送られます。CCP はすべての売り手に対する買い手、すべての買い手に対する売り手になります。', run: function (a) {
        lcSide(a, hd('債務引受(ノベーション)') + li('元の取引が、CCP との二つの取引に置き換わります。') + li('ある会社が破綻しても、CCP は集めた<b>証拠金</b>を使って取引を完了させます。'));
        paint(a, LC_ALL, lcUpTo(6) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(5)); mark(a, LC_B, 'cmtm-lc-cc', 'cmtk-on');
      }, wait: 4000 },
      { line: lc.at('h2', 'n1', 'n2'), say: f('CCP は<b>ネッティング</b>もします。キツネ証券は今日 {0} 株買い {1} 株売りました。決済するのは差額だけ、{2} 株と {3} です。', num(LC_BUY[0]), num(LC_SELL[0]), num(LC_NETSH), yen(LC_NETCASH)), run: function (a) {
        lcSide(a, hd('ネッティング') + li(f('現金:{0} − {1} = <b>{2}</b>', yen(LC_BV), yen(LC_SV), yen(LC_NETCASH))) + li(f('株:{0} − {1} = <b>{2}</b>', num(LC_BUY[0]), num(LC_SELL[0]), num(LC_NETSH))));
        paint(a, LC_ALL, lcUpTo(6) + ' cmtm-lc-net cmtm-lc-side'); wires(a, LC_W, lcWires(5)); mark(a, LC_B, 'cmtm-lc-cc', 'cmtk-on');
        a.flash('cmtm-lc-net');
      }, wait: 4400 },
      { line: lc.at('s6'), say: '<b>CSD</b>(証券保管振替機関)では、株と代金が同時に動きます。<b>DvP(証券と代金の同時受け渡し)</b>です。', run: function (a) {
        lcSide(a, hd('DvP') + li('証券と代金の同時受け渡し:代金なしに株は渡らず、株なしに代金は渡らない。') + li('株は CSD の電子記録です。紙を送る人はいません。'));
        paint(a, LC_ALL, lcUpTo(8) + ' cmtm-lc-side'); wires(a, LC_W, lcWires(7)); mark(a, LC_B, 'cmtm-lc-sd cmtm-lc-ac', 'cmtk-on');
      }, wait: 4000 },
      { line: lc.at('h3', 't2', 't1'), say: 'これらはすべて暦に従います。日本株は <b>T+2</b>、約定日(T)から 2 営業日後に決済されます。', run: function (a) {
        lcSide(a, hd('T+N') + li('日本は 2019 年に T+3 から <b>T+2</b> に移行しました。') + li('米国は 2024 年に <b>T+1</b> に移行しました。') + li('短いほどリスクは減りますが、業務の締め切りは厳しくなります。'));
        paint(a, LC_ALL, lcUpTo(8) + ' ' + LC_T.join(' ') + ' cmtm-lc-side'); wires(a, LC_W, lcWires(7)); mark(a, LC_B, '', 'cmtk-on');
      }, wait: 4400 },
      { line: lc.at('h1'), say: 'フロントからバックまで、1 件の注文は少なくとも八つのシステムと四つの会社を通ります。どれか一つでも決済を遅らせ得ます。', run: function (a) {
        lcSide(a, hd('日本語では') + li(jp('約定', 'yakujou', '約定、成立した取引')) + li(jp('清算', 'seisan', 'clearing')) + li(jp('決済', 'kessai', '決済')));
        paint(a, LC_ALL, lcUpTo(8) + ' ' + LC_T.join(' ') + ' cmtm-lc-side cmtm-lc-moral'); wires(a, LC_W, lcWires(7)); mark(a, LC_B, '', 'cmtk-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Front, middle and back office ======================= */
  var FO_TR = 12000, FO_STP = 11640, FO_FAIL = 24;                          /* one day at Kitsune Securities (fictional) */
  var FO_EXC = FO_TR - FO_STP, FO_STPP = Math.round(100 * FO_STP / FO_TR), FO_FAILP = (100 * FO_FAIL / FO_TR).toFixed(1);
  if (FO_EXC !== 360 || FO_STPP !== 97 || FO_FAILP !== '0.2') throw new Error('three-offices: data');
  /* [heading, sub, tone, three roles, systems] */
  var FO = [['フロントオフィス', '収益を生む', 'blue', ['営業 · 顧客の注文', 'トレーディング · 値付け、ポジション', 'リサーチ · アイデア'], 'OMS / EMS · 値付け · マーケットデータ'],
    ['ミドルオフィス', 'リスクを管理する', 'amber', ['リスク · リミット、VaR', 'プロダクトコントロール · 日次損益', 'コンプライアンス · ルール'], 'リスクエンジン · 損益システム'],
    ['バックオフィス', '取引を確定させる', 'purple', ['コンファメーション · 条件の合意', '決済 · 受け渡しと支払い', '照合 · 記録を突き合わせる'], '決済 · 元帳 · 照合']];
  var FO_X = [16, 182, 348];
  var FO_H = ids('cmtm-fo-h', 3), FO_SY = ids('cmtm-fo-s', 3), FO_K = ids('cmtm-fo-k', 3);
  var FO_R = [ids('cmtm-fo-ra', 3), ids('cmtm-fo-rb', 3), ids('cmtm-fo-rc', 3)];
  var FO_ALL = FO_H.concat(FO_SY, FO_K, FO_R[0], FO_R[1], FO_R[2], ['cmtm-fo-side', 'cmtm-fo-moral']);
  var foCols = function (n) { var out = []; for (var c = 0; c < n; c++) out = out.concat([FO_H[c]], FO_R[c]); return out.join(' '); };
  var fo = notes('three-offices', [
    ['h1', '# 三つのオフィス'],
    ['fr', 'フロント:営業、トレーディング、リサーチ · 顧客と向き合い収益を生む'],
    ['md', 'ミドル:リスク、プロダクトコントロール、コンプライアンス · フロントをチェック'],
    ['bk', 'バック:コンファメーション、決済、照合 · 取引を確定させる'],
    ['b1', ''],
    ['h2', '# システム'],
    ['sy', 'フロント:OMS/EMS · ミドル:リスクエンジン、損益 · バック:決済、元帳'],
    ['b2', ''],
    ['h3', '# キツネ証券のある一日(架空)'],
    ['k1', f('取引 {0} 件 · 自動処理 {1} 件 = STP {2}%', num(FO_TR), num(FO_STP), FO_STPP)],
    ['k2', f('手作業で直した例外 {0} 件 · 決済不履行 {1} 件({2}%)', FO_EXC, FO_FAIL, FO_FAILP)],
    ['b3', ''],
    ['h4', '# ルール'],
    ['ind', 'ミドルオフィスはチェックするトレーダーから独立している']
  ]);
  var foSide = function (a, html) { a.text('cmtm-fo-side', html); };
  S.push({
    level: 'mid', id: 'three-offices', title: 'フロント、ミドル、バックオフィス', pillar: 'オペレーション', file: 'three-offices.md',
    tag: '<b>フロント</b>オフィスが取引をし、<b>ミドル</b>オフィスがリスクを確認し、<b>バック</b>オフィスが取引を確定させます。',
    code: fo.code,
    html: FO.map(function (c, k) {
      return box(FO_H[k], FO_X[k], 20, 150, 56, c[0], c[1], c[2]) +
        c[3].map(function (r, j) { return I(FO_R[k][j], FO_X[k], 86 + j * 44, r, { w: 150, h: 38, cls: 'cmtk-msg ' + c[2] + ' hidden' }); }).join('') +
        tag(FO_SY[k], FO_X[k], 222, 150, c[4], c[2]);
    }).join('') +
      I(FO_K[0], 16, 290, '<small>STP 率</small><b>' + FO_STPP + '%</b><i>' + f('{1} 件中 {0} 件', num(FO_STP), num(FO_TR)) + '</i>', { w: 150, cls: 'cmtk-kpi green hidden' }) +
      I(FO_K[1], 182, 290, '<small>例外</small><b>' + FO_EXC + '</b><i>手作業で修正</i>', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I(FO_K[2], 348, 290, '<small>決済不履行</small><b>' + FO_FAIL + '</b><i>' + FO_FAILP + '%</i>', { w: 150, cls: 'cmtk-kpi red hidden' }) +
      SIDE('cmtm-fo-side') +
      moral('cmtm-fo-moral', 'フロントが取引し、ミドルがリスクを確認し、バックが確定させる'),
    steps: [
      { line: fo.at('h1'), say: '証券会社は三つのオフィスに分かれています。どの取引も左から右へ三つすべてを通ります。', run: function (a) {
        foSide(a, hd('なぜ三つなのか?') + li('必要なスキルが違います。売る、管理する、処理する。') + li('<b>分離</b>:リスクを取る人が、そのチェックもしてはいけません。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
      }, wait: 3400 },
      { line: fo.at('fr'), say: '<b>フロントオフィス</b>は顧客と市場に向き合います。営業が注文を受け、トレーダーが値付けしてポジションを持ち、リサーチがアイデアを出します。', run: function (a) {
        foSide(a, hd('フロントオフィス') + li('収益で評価されるので、会社で最も目立つ部分です。') + li('取引時間中はリアルタイムで働きます。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(1) + ' cmtm-fo-side'); mark(a, FO_H, FO_H[0], 'cmtk-on');
      }, wait: 3800 },
      { line: fo.at('md'), say: '<b>ミドルオフィス</b>はフロントを見張ります。リスクリミット、独立した日次損益、ルールの順守です。', run: function (a) {
        foSide(a, hd('ミドルオフィス') + li('<b>プロダクトコントロール</b>は、トレーダーの値段ではなく自分たちの値段で損益を計算します。') + li('<b>リスク部門</b>はデスクにポジションの削減を命じることができます。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(2) + ' cmtm-fo-side'); mark(a, FO_H, FO_H[1], 'cmtk-on');
      }, wait: 4000 },
      { line: fo.at('bk'), say: '<b>バックオフィス</b>(オペレーション)は相手方と取引を確認し、決済し、すべての記録を照合します。', run: function (a) {
        foSide(a, hd('バックオフィス') + li('<b>照合</b>:自社の記録と CSD、カストディアン、銀行口座を比べます。') + li('配当や株式分割などのコーポレートアクションも扱います。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' cmtm-fo-side'); mark(a, FO_H, FO_H[2], 'cmtk-on');
      }, wait: 4000 },
      { line: fo.at('h2', 'sy'), say: '各オフィスは自分たちのシステムを持ち、取引の記録はその間を受け渡されます。', run: function (a) {
        foSide(a, hd('システム') + li('受け渡しのたびにデータが壊れる可能性があります。口座の誤り、項目の抜け。') + li('共通の取引 ID が記録をつなぎます。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
        if (!a.instant) { a.send(FO_SY[0], FO_SY[1], '取引'); a.later(700, function () { a.send(FO_SY[1], FO_SY[2], '取引'); }); }
      }, wait: 3800 },
      { line: fo.at('h3', 'k1'), say: f('キツネ証券は今日 {0} 件の取引をしました。{1} 件は人の手を介さず流れました。<b>STP 率</b>は {2}% です。', num(FO_TR), num(FO_STP), FO_STPP), run: function (a) {
        foSide(a, hd('STP · ストレート・スルー・プロセッシング') + li(f('{0} ÷ {1} = {2}%', num(FO_STP), num(FO_TR), FO_STPP)) + li('STP が高いほどコストが下がり、ミスも減ります。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K[0] + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
      }, wait: 3800 },
      { line: fo.at('k2'), say: f('残りの {0} 件は人の手が必要でした。口座の抜け、合わない値段など。{1} 件は期日に決済できませんでした({2}%)。', FO_EXC, FO_FAIL, FO_FAILP), run: function (a) {
        foSide(a, hd('例外と決済不履行') + li('<b>決済不履行</b>:期日に株や代金が渡されないこと。') + li('不履行はお金がかかり(ペナルティ、資金調達)、説明が必要です。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, '', 'cmtk-on');
        a.flash(FO_K[2]);
      }, wait: 4000 },
      { line: fo.at('h4', 'ind'), say: '最も大事なルールは一つ。ミドルオフィスは<b>独立</b>していることです。有名な巨額のトレーディング損失のいくつかは、トレーダーがチェックも操作できたために膨らみました。', run: function (a) {
        foSide(a, hd('職務の分離') + li('トレーダーは自分の取引を計上、確認、決済できません。') + li('リスクとプロダクトコントロールは、トレーディング部門の外に報告します。'));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K.join(' ') + ' cmtm-fo-side'); mark(a, FO_H, FO_H[1], 'cmtk-on');
      }, wait: 4200 },
      { line: fo.at('h1'), say: '証券会社のプロジェクトに入ったら、最初の質問は「これはどのオフィス向けか?」です。', run: function (a) {
        foSide(a, hd('日本語では') + li(jp('フロント', 'furonto', 'front office')) + li(jp('ミドル', 'midoru', 'middle office')) + li(jp('バックオフィス', 'bakku ofisu', 'back office')));
        paint(a, FO_ALL, FO_H.join(' ') + ' ' + foCols(3) + ' ' + FO_SY.join(' ') + ' ' + FO_K.join(' ') + ' cmtm-fo-side cmtm-fo-moral'); mark(a, FO_H, '', 'cmtk-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Market data, FIX and low latency ======================= */
  /* latency budget in microseconds (fictional desk): [stage, µs] */
  var MD_LAT = [['データ受信', 8], ['デコード', 4], ['判断', 5], ['リスクチェック', 3], ['注文送信', 10]];
  var MD_TOT = sum(MD_LAT.map(function (r) { return r[1]; }));
  var MD_BIG = MD_LAT[0][1] + MD_LAT[4][1], MD_BIGP = Math.round(100 * MD_BIG / MD_TOT);
  if (MD_TOT !== 30 || MD_BIG !== 18 || MD_BIGP !== 60) throw new Error('market-data-fix: data');
  var md = notes('market-data-fix', [
    ['h1', '# マーケットデータ'],
    ['l1', 'レベル 1:最良買気配、最良売気配、直近約定'],
    ['l2', 'レベル 2:板の厚み、両側の複数の値段'],
    ['b1', ''],
    ['h2', '# FIX:注文の共通言語'],
    ['m1', 'タグ=値 のペアでできたメッセージ'],
    ['m2', '35=D 新規注文 · 35=8 約定通知'],
    ['m3', '55 銘柄 · 54 売買区分 · 38 数量 · 40 注文種別 · 44 値段'],
    ['b2', ''],
    ['h3', f('# レイテンシーの予算:{0} µs(架空)', MD_TOT)],
    ['lt', 'データ受信 8 · デコード 4 · 判断 5 · リスク 3 · 注文送信 10'],
    ['co', f('ネットワーク区間 = {0}% → コロケーション', MD_BIGP)],
    ['b3', ''],
    ['h4', '# 速さが必要なのは誰か?'],
    ['sp', 'マーケットメイカーや裁定取引:必要 · 年金基金:ほとんど不要']
  ]);
  var MD_X = [16, 114, 212, 310, 408];
  var MD_B = ids('cmtm-md-b', 5), MD_W = ids('cmtm-md-w', 4);
  var MD_ALL = MD_B.concat(['cmtm-md-l1', 'cmtm-md-l2', 'cmtm-md-fx', 'cmtm-md-er', 'cmtm-md-tot', 'cmtm-md-side', 'cmtm-md-moral']);
  var mdBoxes = function (a, withUs) {
    MD_LAT.forEach(function (r, k) { a.text(MD_B[k], '<b>' + r[0] + '</b>' + (withUs ? '<small>' + r[1] + ' µs</small>' : '')); });
  };
  var MD_NOS = '8=FIX.4.4 | <b>35=D</b> | 55=SORA | 54=1 | 38=600 | 40=2 | 44=1001';
  var MD_ER = '<b>35=8</b> | 55=SORA | 150=F | 39=2 | 32=600 | 31=1001';
  var mdSide = function (a, html) { a.text('cmtm-md-side', html); };
  S.push({
    level: 'mid', id: 'market-data-fix', title: 'マーケットデータ、FIX、低レイテンシー', pillar: 'システム', file: 'market-data-fix.md',
    tag: '価格はマーケットデータとして<b>流れ込み</b>、注文は FIX メッセージとして<b>出ていきます</b>。会社によっては 1 マイクロ秒が大事です。',
    code: md.code,
    html: svg(range(4).map(function (k) { return wire(MD_W[k], 'M ' + (MD_X[k] + 90) + ' 168 L ' + (MD_X[k + 1] - 2) + ' 168', {}); }).join('')) +
      I('cmtm-md-l1', 16, 20, '<small>レベル 1 · SORA</small><b>1,000 / 1,001</b><i>買 / 売 · 直近 1,001</i>', { w: 200, cls: 'cmtk-kpi blue hidden' }) +
      I('cmtm-md-l2', 232, 20, '<small>レベル 2 · 板の厚み</small><i>買 1,000 × 400 · 売 1,001 × 200</i><i>買 999 × 600 · 売 1,002 × 500</i><i>買 998 × 300 · 売 1,003 × 300</i>', { w: 262, cls: 'cmtk-kpi purple hidden' }) +
      MD_LAT.map(function (r, k) { return I(MD_B[k], MD_X[k], 140, '', { w: 88, h: 56, cls: 'cmtk-box ' + (k === 0 || k === 4 ? 'red' : 'gray') + ' hidden' }); }).join('') +
      I('cmtm-md-fx', 16, 236, MD_NOS, { w: 478, cls: 'cmtk-msg amber hidden' }) +
      I('cmtm-md-er', 16, 286, MD_ER, { w: 478, cls: 'cmtk-msg green hidden' }) +
      tag('cmtm-md-tot', 16, 210, 478, f('合計 <b>{0} µs</b> · データ受信 + 注文送信 = {1} µs({2}%)', MD_TOT, MD_BIG, MD_BIGP), 'red') +
      SIDE('cmtm-md-side') +
      moral('cmtm-md-moral', 'データ受信、判断、注文送信:標準のメッセージと短い配線が勝つ'),
    steps: [
      { line: md.at('h1', 'l1'), say: 'どのトレーディング画面も<b>マーケットデータ</b>から始まります。レベル 1 は板の一番上、最良買気配、最良売気配、直近約定です。', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('マーケットデータ') + li('取引所から更新のストリームとして送られます。活発な銘柄では毎秒数千件です。') + li('取引所はこれを販売しており、大きな収入源です。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-side'); wires(a, MD_W, '');
      }, wait: 3600 },
      { line: md.at('l2'), say: '<b>レベル 2</b> は板の厚みを示します。両側の複数の値段で、板のレッスンで見たものと同じです。', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('厚みが大事な理由') + li('価格が動く前にどれだけ取引できるかがわかります。') + li('アルゴリズムはこれを読んで、どの速さで売買するかを決めます。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side'); wires(a, MD_W, '');
      }, wait: 3600 },
      { line: md.at('h1'), say: 'トレーディング会社の中で、データは一連の流れを通ります。届き、<b>フィードハンドラー</b>がデコードし、戦略が判断し、リスクチェックが動き、注文が出ていきます。', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('ティック・トゥ・トレード') + li('価格変化が届いてから自分の注文が出るまでの時間を<b>ティック・トゥ・トレード</b>と呼びます。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 4000 },
      { line: md.at('h2', 'm1'), say: '注文は <b>FIX</b> メッセージとして送られます。FIX は公開の標準なので、ファンドは一つの言語で多くの証券会社とやり取りできます。', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('FIX プロトコル') + li('Financial Information eXchange:1990 年代から注文と約定に使われています。') + li('各項目は<b>タグ=値</b>で、タグは番号です。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 3800 },
      { line: md.at('m2', 'm3'), say: '読んでみましょう。<b>35=D</b> は新規注文、55 は銘柄、54=1 は買い、38 は数量、40=2 は指値注文、44 は値段です。', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('この注文') + li('SORA を 600 株買い、指値 1,001 円。') + li('実際のメッセージには ID、時刻、チェックサムの項目もあります。これは短くしたものです。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
        a.flash('cmtm-md-fx');
      }, wait: 4200 },
      { line: md.at('m2'), say: '返事は<b>約定通知</b>(35=8)です。39=2 は全部約定、32 と 31 は約定した数量と値段を示します。', run: function (a) {
        mdBoxes(a, false);
        mdSide(a, hd('約定通知') + li('変化のたびに送られます。受付、一部約定、全部約定、取消、拒否。') + li('OMS はこれをもとに注文の状態を更新します。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx cmtm-md-er ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
        a.flash('cmtm-md-er');
      }, wait: 4000 },
      { line: md.at('h3', 'lt'), say: f('時間を測ってみましょう。この架空のデスクは、データ受信から注文送信まで <b>{0} マイクロ秒</b>かかります。1 マイクロ秒は 100 万分の 1 秒です。', MD_TOT), run: function (a) {
        mdBoxes(a, true);
        mdSide(a, hd('レイテンシーの予算') + li('各段階に予算を割り当て、精密な時計で測ります。') + li('人のまばたきは約 100,000 µs です。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-tot ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 4000 },
      { line: md.at('co'), say: f('{1} µs のうち二つのネットワーク区間が {0} µs を占めます。そこで各社は取引所のデータセンター内にラックを借ります。<b>コロケーション</b>です。', MD_BIG, MD_TOT), run: function (a) {
        mdBoxes(a, true);
        mdSide(a, hd('コロケーション') + li('ケーブルが短いほど、信号の移動時間が短くなります。') + li('取引所は公平のため、コロケーションの会社にふつう同じ長さのケーブルを用意します。'));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-tot ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
        a.flash(MD_B[0] + ' ' + MD_B[4]);
      }, wait: 4000 },
      { line: md.at('h4', 'sp'), say: '速さが大事なのはマーケットメイカーや裁定取引のトレーダーです。1 週間かけて買う年金基金は、マイクロ秒よりも<b>マーケットインパクト</b>をずっと気にします。', run: function (a) {
        mdBoxes(a, true);
        mdSide(a, hd('日本語では') + li(jp('時価情報', 'jika jouhou', 'market data')) + li(jp('気配', 'kehai', '気配、買い注文と売り注文')) + li(jp('低遅延', 'teichien', 'low latency')));
        paint(a, MD_ALL, 'cmtm-md-l1 cmtm-md-l2 cmtm-md-side cmtm-md-fx cmtm-md-er cmtm-md-tot cmtm-md-moral ' + MD_B.join(' ')); wires(a, MD_W, MD_W.join(' '));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'order-book': {
      facts: [['買気配 / 売気配', '売るときの最良の値段 / 買うときの最良の値段'], ['スプレッド', '売気配 − 買気配。すぐに取引するコスト'],
        ['指値注文', '指定した値段かそれより有利な値段でのみ約定する'], ['成行注文', 'その時点の最良の値段ですぐに約定する'],
        ['価格優先・時間優先', 'よい値段が先、次に早い時刻が先'], ['スリッページ', '予想した平均値段と実際の平均値段の差']],
      pitfalls: ['薄い板に大きな成行注文を出し、画面の値段よりはるかに高く払ってしまうこと。', '値段に触れたから指値注文は約定すると思うこと。列の前に他の注文がいるかもしれない。',
        '板の一番上だけを読み、厚みを無視すること。'],
      uses: ['取引所は板をマーケットデータとして配信し、トレーディング画面ははしご状に表示する。', 'アルゴリズムは大きな注文を小さな指値注文に分け、インパクトを減らす。'],
      interview: [{ q: '成行注文ではなく指値注文を使うのはどんなときですか?', a: '速さより値段が大事なとき、板が薄いか値動きが荒いとき、大きな注文のときです。いますぐ取引する必要があり板が厚いなら成行注文を使います。' },
        { q: '価格優先・時間優先とは何ですか?', a: '多くの取引所の約定ルールです。最もよい値段が先に約定し、同じ値段の注文の中では最も早いものが先に約定します。' }]
    },
    'order-lifecycle': {
      facts: [['OMS', '注文管理システム:注文、状態、ポジション'], ['約定通知', '何が約定したかを伝える取引所や証券会社のメッセージ'],
        ['CCP', '清算機関:すべての売り手に対する買い手、すべての買い手に対する売り手'], ['ネッティング', '多くの取引の差額だけを決済すること'],
        ['CSD', '証券保管振替機関:証券を電子記録として保管する'], ['DvP', '証券と代金の同時受け渡し:株と代金が一緒に動く']],
      pitfalls: ['約定したら取引は終わりだと思うこと。株と代金が動くのは決済のとき。', '営業日を無視すること。T+2 は週末と祝日を飛ばす。',
        'CCP 自体も証拠金と清算基金で守る必要があることを忘れること。'],
      uses: ['オペレーション部門は約定から決済まですべての取引を追い、不一致を解消する。', '決済サイクルが短くなると、各社は確認と資金手当ての自動化を迫られる。'],
      interview: [{ q: '市場はなぜ清算機関を使うのですか?', a: '各社が多くの相手に依存するリスクをなくし、ポジションをネッティングして動かす金額を減らし、証拠金と清算基金で破綻に対処するためです。' },
        { q: 'T+2 とはどういう意味ですか?', a: '約定日から 2 営業日後に決済されることです。月曜日の取引は、両日とも営業日なら水曜日に決済されます。' }]
    },
    'three-offices': {
      facts: [['フロントオフィス', '営業、トレーディング、リサーチ'], ['ミドルオフィス', 'リスク管理、プロダクトコントロール(損益)、コンプライアンス'],
        ['バックオフィス', 'コンファメーション、決済、照合、コーポレートアクション'], ['STP', 'ストレート・スルー・プロセッシング:人の手を介さない処理'],
        ['決済不履行', '決済日に証券や代金が渡されないこと']],
      pitfalls: ['トレーダーに自分の取引記録や値段を修正させること。', 'バックオフィスをコストだけで評価し、不履行や不一致を無視すること。',
        'どの会社も同じように線を引いていると思うこと。名前も境界も会社によって違う。'],
      uses: ['IT プロジェクトはふつうオフィス単位で範囲が決まる。フロントの OMS、ミドルのリスクシステム、バックの決済基盤。', 'STP 率と決済不履行は、経営陣に報告される標準的な業務 KPI。'],
      interview: [{ q: 'プロダクトコントロールはなぜトレーディングから独立していなければならないのですか?', a: 'トレーダーは損益で報酬が決まるので、自分に有利な値段でポジションを評価する動機があります。独立した値段と報告ラインが隠れた損失を防ぎます。' },
        { q: '照合では何をしますか?', a: '自社のポジションとカストディアンの記録のように、同じものの二つの記録を比べ、差(不一致)を調査対象として知らせます。' }]
    },
    'market-data-fix': {
      facts: [['レベル 1', '最良買気配、最良売気配、直近約定'], ['レベル 2', '板の厚み'], ['FIX', '注文と約定のための公開メッセージ標準'],
        ['35=D / 35=8', '新規注文 / 約定通知'], ['コロケーション', '取引所のデータセンター内に置いたサーバー'], ['ティック・トゥ・トレード', 'マーケットデータの受信から注文送信までの時間']],
      pitfalls: ['古いデータや遅延データを、それと知らずに売買判断に使うこと。', '平均レイテンシーだけを測ること。損害を生むのは遅い外れ値。',
        '戦略に必要ないのに速さにお金をかけること。'],
      uses: ['バイサイドの会社は FIX ネットワークで多くの証券会社とつながる。', 'マーケットデータのライセンスとフィードは、トレーディング会社の大きなコスト項目。'],
      interview: [{ q: 'FIX とは何で、なぜ役立つのですか?', a: '注文、約定、関連データのための、タグ=値 形式の公開メッセージ標準です。皆が使っているので、一つの接続方法で多くの証券会社や市場とつながれます。' },
        { q: '各社はなぜコロケーションにお金を払うのですか?', a: 'ネットワークの移動時間がレイテンシーの最大の部分であることが多いからです。マッチングエンジンの隣にサーバーを置くとそれが縮み、マーケットメイクや裁定取引で効いてきます。' }]
    }
  });
})();

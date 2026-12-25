/* Mobility & MaaS track: Foundations lessons (level 'core'): the five mobility business models, where the
 * money of one ride goes, and the MaaS integration levels 0–4.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared by all levels; every class and id starts with tmaas-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tmaas-li' + (c ? ' tmaas-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is tmaas-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tmaas-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tmaas-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var list = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
  var S = [];

  /* ======================= 1. Five mobility business models ======================= */
  var N1 = notes('maas-models', [
    ['h', '# 乗車を売る5つの方法'],
    ['taxi', '- タクシー: 許可を持つ事業者が車を持ち、運転手に給与を払う。メーター運賃'],
    ['hail', '- 配車サービス: アプリが利用者とドライバーをマッチングし、手数料を取る'],
    ['share', '- カーシェア: 駐車中の車を分・時間単位で借り、自分で運転する'],
    ['micro', '- シェアサイクル・キックボード: アプリで解錠、分単位で支払い、短い移動'],
    ['drt', '- オンデマンドバス: 乗り合いのバン。予約に合わせてルートが決まる'],
    ['b1', ''],
    ['h2', '# 二つの問いがモデルを決める'],
    ['q', '車両を持つのは誰？ 運転するのは誰？'],
    ['light', 'アセットライトなプラットフォームは車を持たない。車両費は事業者が負う'],
    ['b2', ''],
    ['h3', '# それぞれの稼ぎ方'],
    ['earn', '運賃、手数料（テイクレート）、時間貸し、または市町村との契約'],
    ['b3', ''],
    ['h4', '# 手段ごとに向く移動距離がある'],
    ['len', '1〜3 kmはマイクロモビリティ、それより長いドア・ツー・ドアは車やタクシー']
  ]);
  /* [icon, name, short line, tone, owns, drives, charges, example, note] */
  var MO = [
    ['🚕', 'タクシー', '許可を持つ車両、メーター運賃', 'amber', 'タクシー会社', '雇用された有資格の運転手', 'メーター運賃または定額運賃', '運賃 ¥1,800',
      '流し、乗り場、電話、アプリで呼べます。日本を含む多くの国で運賃は規制されています。'],
    ['📱', '配車サービス', 'アプリが利用者とドライバーを結ぶ', 'purple', '多くはドライバー自身', 'ドライバー（個人事業主が多い）', 'アプリが運賃を決め、手数料を取る', '¥2,000の25% = ¥500',
      '<b>アセットライトなマーケットプレイス</b>です。プラットフォームは車を持ちません。日本の配車アプリは主に許可を持つタクシーを配車します。'],
    ['🚗', 'カーシェア', '分単位で借りて、自分で運転', 'blue', '事業者（駐車場に車を置く）', '利用者', '分または時間単位', '60分 × ¥15 = ¥900',
      '<b>ラウンドトリップ</b>（同じ場所に返す）か<b>ワンウェイ</b>（ゾーン内ならどこでも返せる）。会員審査は一度だけで、その後はアプリで解錠します。'],
    ['🛴', 'シェアサイクル・キックボード', '解錠して、乗って、止める', 'green', '事業者', '利用者', '解錠料＋分単位、または定期パス', '¥50 + 10分 × ¥15 = ¥200',
      '<b>マイクロモビリティ</b>: 短い移動や、駅までのファースト・ラストマイル。ポートあり（固定ラック）とポートなしがあります。'],
    ['🚐', 'オンデマンドバス', '乗り合いのバン、柔軟なルート', 'red', '事業者または市町村', 'プロの運転手', '低い均一運賃。残りは市町村が負担', '運賃 ¥300 + 市町村契約 ¥900',
      '<b>デマンド交通</b>（DRT: demand-responsive transport）とも呼ばれます。利用者が予約し、その予約に合わせてルートを組みます。']
  ];
  /* revenue the operator books per trip, from the example prices above */
  var MO_REV = [1800, 0.25 * 2000, 60 * 15, 50 + 10 * 15, 300 + 900];
  /* typical trip length range in km (rough guide) */
  var MO_LEN = [[1, 15], [2, 20], [3, 20], [0.5, 3], [1, 8]];
  if (MO.length !== 5 || MO_REV.join() !== '1800,500,900,200,1200' || MO_LEN.length !== 5) throw new Error('maas-models: data drifted');
  var k1 = kit('mo');
  var MO_Y = function (k) { return 24 + k * 70; };
  var MO_BX = 450, MO_PX = 1 / 7, MO_KM = 15, MO_RY = function (k) { return 64 + k * 58; };
  var moCard = function (k) {
    var m = MO[k];
    return hd(m[0] + ' ' + m[1]) + fld('車両を持つ', m[4]) + fld('運転する', m[5]) + fld('課金', m[6]) + fld('例', m[7]) + li(m[8]);
  };
  var MO_CARDS = list('m', 5);
  var MO_LABS = list('l', 5);
  var MO_BARS = list('r', 5) + ' ' + list('rv', 5) + ' rh rt';
  var MO_LENS = list('g', 5) + ' ' + list('t', 5) + ' gh';
  var MO_MAP = 'q0 q1 q2 q3 qa qb qc qd c0 c1 c2 c3 c4 c5';
  var moSel = function (a, on) { k1.mark(a, MO_CARDS, on, 'tmaas-on'); };
  /* map chips: [mode index or -1, x, y] */
  var MO_CHIP = [[2, 304, 66], [3, 304, 116], [0, 548, 66], [4, 548, 116], [1, 548, 244], [-1, 304, 244]];
  S.push({
    level: 'core', id: 'maas-models', title: '乗車を売る5つの方法', pillar: 'ビジネス', file: 'models.md',
    tag: 'モビリティ企業の違いは<b>誰が車両を持つか</b>と<b>誰が運転するか</b>。それが稼ぎ方を決めます。',
    code: N1.code,
    html: svg(k1.wire('ax', 'M 536 56 L 536 200 M 536 228 L 536 326', { cls: 'tmaas-wl tmaas-thin', marker: 'none' }) + k1.wire('ay', 'M 292 196 L 780 196', { cls: 'tmaas-wl tmaas-thin', marker: 'none' })) +
      MO.map(function (m, k) {
        return k1.box('m' + k, 16, MO_Y(k), '<span class="tmaas-ico">' + m[0] + '</span><span><b>' + m[1] + '</b><small>' + m[2] + '</small></span>', { w: 250, cls: 'tmaas-node tmaas-row tmaas-mode ' + m[3] });
      }).join('') +
      k1.box('d', 286, 24, '', { w: 496, cls: 'card tmaas-card' }) +
      /* positioning map */
      k1.box('q0', 292, 28, '', { w: 240, h: 164, cls: 'tmaas-quad blue' }) +
      k1.box('q1', 540, 28, '', { w: 240, h: 164, cls: 'tmaas-quad amber' }) +
      k1.box('q2', 292, 200, '', { w: 240, h: 160, cls: 'tmaas-quad gray' }) +
      k1.box('q3', 540, 200, '', { w: 240, h: 160, cls: 'tmaas-quad purple' }) +
      k1.box('qa', 300, 34, '▲ 事業者が車両を保有', { w: 470, cls: 'tmaas-qlab tmaas-c' }) +
      k1.box('qb', 300, 206, '▼ ドライバーや所有者が自分の車を出す', { w: 470, cls: 'tmaas-qlab tmaas-c' }) +
      k1.box('qc', 300, 330, '◀ 利用者が運転', { w: 224, cls: 'tmaas-qlab' }) +
      k1.box('qd', 548, 330, 'プロが運転 ▶', { w: 224, cls: 'tmaas-qlab tmaas-r' }) +
      MO_CHIP.map(function (c, k) {
        var t = c[0] < 0 ? '👥 個人間カーシェア' : MO[c[0]][0] + ' ' + MO[c[0]][1];
        return k1.box('c' + k, c[1], c[2], t, { w: 224, cls: 'tmaas-tag ' + (c[0] < 0 ? 'gray' : MO[c[0]][3]) });
      }).join('') +
      /* revenue per trip and trip length */
      MO.map(function (m, k) {
        var lo = MO_BX + MO_LEN[k][0] * MO_KM, hi = MO_BX + MO_LEN[k][1] * MO_KM, w = Math.round(MO_REV[k] * MO_PX);
        return k1.box('l' + k, 290, MO_RY(k), m[1], { w: 150, h: 36, cls: 'tmaas-blab' }) +
          k1.box('r' + k, MO_BX, MO_RY(k), '', { w: w, h: 36, cls: 'tmaas-bar ' + m[3] }) +
          k1.box('rv' + k, MO_BX + w + 8, MO_RY(k) + 11, '<b>' + yen(MO_REV[k]) + '</b>', { w: 90, cls: 'tmaas-ax' }) +
          k1.box('g' + k, lo, MO_RY(k) + 6, '', { w: hi - lo, h: 24, cls: 'tmaas-bar ' + m[3] }) +
          k1.box('t' + k, Math.min(hi + 6, 746), MO_RY(k) + 9, MO_LEN[k][1] === 20 ? '→' : '', { w: 24, cls: 'tmaas-ax' });
      }).join('') +
      k1.box('rh', 290, 26, '事業者が1回あたりに計上する売上（例の料金）', { w: 490, cls: 'tmaas-cap' }) +
      k1.box('rt', 290, 350, 'アセットライト: 1回の取り分は少ないが車を持たない', { w: 490, cls: 'tmaas-tag purple' }) +
      k1.box('gh', 290, 26, '典型的な移動距離 · 0〜20 km（目安）', { w: 490, cls: 'tmaas-cap' }) +
      [0, 5, 10, 15, 20].map(function (v) { return k1.box('x' + v, MO_BX + v * MO_KM - 20, 356, v + ' km', { w: 40, cls: 'tmaas-ax tmaas-c' }); }).join('') +
      k1.moral('誰が持ち、誰が運転するかでビジネスが決まる'),
    steps: [
      { line: N1.at('h', 'taxi'), say: '<b>タクシー</b>会社は車を持ち、有資格の運転手に給与を払います。<b>運賃</b>を稼ぎ、すべての費用を負います。', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm0'); a.text(k1.id('d'), moCard(0));
      }, wait: 3600 },
      { line: N1.at('hail'), say: '<b>配車サービス</b>はマーケットプレイスです。アプリが利用者とドライバーを結び、<b>手数料</b>（ここでは25%）を取ります。', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm1'); a.text(k1.id('d'), moCard(1));
      }, wait: 3800 },
      { line: N1.at('share'), say: '<b>カーシェア</b>は駐車中の車を分・時間単位で貸します。車は事業者のものですが、<b>運転するのは自分</b>です。', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm2'); a.text(k1.id('d'), moCard(2));
      }, wait: 3600 },
      { line: N1.at('micro'), say: '<b>シェアサイクル・キックボード</b>（マイクロモビリティ）は短い移動を売ります。解錠料＋分単位の料金です。', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm3'); a.text(k1.id('d'), moCard(3));
      }, wait: 3600 },
      { line: N1.at('drt'), say: '<b>オンデマンドバス</b>は、予約に合わせてルートが決まる乗り合いのバンです。運賃が安いので、費用の多くを<b>市町村との契約</b>が賄うことがよくあります。', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm4'); a.text(k1.id('d'), moCard(4));
      }, wait: 4000 },
      { line: N1.at('h2', 'q', 'light'), say: '二つの問いですべてのモデルを位置づけられます: <b>誰が車両を持つか</b>と<b>誰が運転するか</b>。空いている角には個人間カーシェアが入ります。', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_MAP); k1.wires(a, 'ax ay'); moSel(a, MO_CARDS);
      }, wait: 4200 },
      { line: N1.at('h3', 'earn'), say: '1回あたりの売上は大きく違います: タクシーは運賃<b>' + yen(MO_REV[0]) + '</b>をすべて計上し、配車プラットフォームは手数料<b>' + yen(MO_REV[1]) + '</b>だけです。', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_LABS + ' ' + MO_BARS); k1.wires(a, ''); moSel(a, '');
      }, wait: 4200 },
      { line: N1.at('h4', 'len'), say: '手段ごとに向く<b>移動距離</b>があります。キックボードは数キロ、それより長いドア・ツー・ドアは車やタクシーです。', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_LABS + ' ' + MO_LENS + ' x0 x5 x10 x15 x20'); k1.wires(a, ''); moSel(a, '');
      }, wait: 4000 },
      { line: N1.at('q', 'earn'), say: 'アプリやアルゴリズムの前に、まず問いましょう: <b>誰が持ち、誰が運転し、誰が払うか</b>。その答えが費用と利益を決めます。', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_MAP + ' moral'); k1.wires(a, 'ax ay'); moSel(a, MO_CARDS);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Where the money of one ride goes ======================= */
  var N2 = notes('maas-ride-money', [
    ['h', '# 配車サービスの1回の乗車'],
    ['flow', '利用者はアプリに払い、アプリがドライバーに払う'],
    ['split', '運賃 ¥2,400 = ドライバー ¥1,800 + プラットフォーム ¥600（テイクレート25%）'],
    ['b1', ''],
    ['h2', '# プラットフォームの¥600は利益ではない'],
    ['costs', 'カード手数料、保険、販促、インセンティブ、サポート'],
    ['contr', '残ったものが1回あたりの貢献利益'],
    ['terms', '総取扱高 → 純収益 → 貢献利益率'],
    ['b2', ''],
    ['h3', '# ドライバー側'],
    ['hour', '収入があるのは人を乗せている間だけ。待ち時間は無収入'],
    ['b3', ''],
    ['h4', '# 二面市場'],
    ['fly', '利用者が増える → ドライバーが増える → 待ちが短くなる → 利用者が増える'],
    ['cold', '新しい都市では両側を同時に集める必要がある: 販促にお金がかかる'],
    ['b4', ''],
    ['h5', '# 日本では'],
    ['jp', 'アプリは主に許可を持つタクシーを配車し、一般ドライバーの運賃の取り分ではなく手数料を得る']
  ]);
  var RM_FARE = 2400, RM_TAKE = 0.25, RM_PLAT = RM_FARE * RM_TAKE, RM_DRV = RM_FARE - RM_PLAT;
  /* platform cost per trip: [label, yen, tone] */
  var RM_COST = [['カード手数料（3.5%）', RM_FARE * 0.035, 'gray'], ['保険', 60, 'blue'], ['利用者向け販促', 90, 'amber'], ['ドライバー向けインセンティブ', 120, 'purple'], ['サポート・運営', 102, 'red']];
  var RM_CT = sum(RM_COST.map(function (r) { return r[1]; })), RM_CONTR = RM_PLAT - RM_CT, RM_PCT = Math.round(100 * RM_CONTR / RM_FARE);
  /* launch city: rider promotions rise from ¥90 to ¥300 per trip */
  var RM_PROMO2 = 300, RM_CONTR2 = RM_CONTR - (RM_PROMO2 - RM_COST[2][1]);
  /* driver: one online hour */
  var RM_TPH = 1.5, RM_TRIP_MIN = 18, RM_FUEL = 300, RM_CAR = 400;
  var RM_GROSS = RM_TPH * RM_DRV, RM_NET = RM_GROSS - RM_FUEL - RM_CAR, RM_BUSY = RM_TPH * RM_TRIP_MIN, RM_UTIL = Math.round(100 * RM_BUSY / 60);
  if (RM_PLAT !== 600 || RM_DRV !== 1800 || RM_CT !== 456 || RM_CONTR !== 144 || RM_PCT !== 6 || RM_CONTR2 !== -66 ||
      RM_GROSS !== 2700 || RM_NET !== 2000 || RM_BUSY !== 27 || RM_UTIL !== 45) throw new Error('maas-ride-money: data drifted');
  var k2 = kit('rm');
  var RM_SX = 40, RM_SPX = 0.3, RM_WX = 180, RM_WPX = 0.95, RM_WY = function (k) { return 128 + k * 36; };
  var RM_TOP = 'rider app drv';
  var RM_WF = list('wl', 7) + ' ' + list('wb', 7);
  /* lay out the waterfall for a given promotion cost */
  var rmWater = function (a, promo) {
    var left = RM_PLAT, rows = [];
    rows.push([0, RM_PLAT, 'blue', yen(RM_PLAT)]);
    RM_COST.forEach(function (r, k) {
      var c = k === 2 ? promo : r[1];
      rows.push([left - c, c, r[2], '−' + yen(c)]);
      left -= c;
    });
    rows.push([0, Math.abs(left), left < 0 ? 'red' : 'green', yen(left)]);
    rows.forEach(function (r, k) {
      a.move(k2.id('wb' + k), RM_WX + Math.round(Math.max(0, r[0]) * RM_WPX), RM_WY(k));
      a.css(k2.id('wb' + k), 'width', Math.max(2, Math.round(r[1] * RM_WPX)) + 'px');
      k2.tone(a, 'wb' + k, r[2]);
      a.text(k2.id('wb' + k), '<span>' + r[3] + '</span>');
    });
    a.text(k2.id('wl3'), promo === RM_COST[2][1] ? '利用者向け販促' : '立ち上げ期の販促');
    return left;
  };
  var RM_FLY = [['利用者が増える', 310, 128], ['稼働ドライバーが増える', 584, 214], ['待ちが短くなる', 310, 300], ['サービスが良くなる', 36, 214]];
  var rmNodes = function (a, jp) {
    a.text(k2.id('rider'), '<span class="tmaas-ico">🙋</span><b>利用者</b><small>支払い ' + yen(RM_FARE) + '</small>');
    a.text(k2.id('app'), '<span class="tmaas-ico">📱</span><b>' + (jp ? 'タクシーアプリ' : '配車アプリ') + '</b><small>' + (jp ? '予約手数料' : 'マッチングと課金') + '</small>');
    a.text(k2.id('drv'), '<span class="tmaas-ico">' + (jp ? '🚕' : '🚗') + '</span><b>' + (jp ? '許可を持つタクシー' : 'ドライバー') + '</b><small>' + (jp ? 'タクシー会社の運賃' : '受取 ' + yen(RM_DRV)) + '</small>');
  };
  S.push({
    level: 'core', id: 'maas-ride-money', title: '1回の乗車のお金はどこへ行くか', pillar: '経済性', file: 'ride-money.md',
    tag: 'プラットフォームの手数料は<b>利益ではありません</b>。手数料・保険・インセンティブを払うと、1回あたりの<b>貢献利益</b>は薄く残るだけです。',
    code: N2.code,
    html: svg(k2.wire('w0', 'M 202 70 L 312 70', {}) + k2.wire('w1', 'M 488 70 L 598 70', {}) +
        k2.wire('f0', 'M 492 152 Q 640 152 668 210', { cls: 'tmaas-wg' }) + k2.wire('f1', 'M 668 270 Q 640 326 492 326', { cls: 'tmaas-wg' }) +
        k2.wire('f2', 'M 308 326 Q 160 326 132 270', { cls: 'tmaas-wg' }) + k2.wire('f3', 'M 132 210 Q 160 152 308 152', { cls: 'tmaas-wg' })) +
      k2.box('rider', 30, 30, '', { w: 170, h: 80, cls: 'tmaas-node blue' }) +
      k2.box('app', 315, 30, '', { w: 170, h: 80, cls: 'tmaas-node purple' }) +
      k2.box('drv', 600, 30, '', { w: 170, h: 80, cls: 'tmaas-node amber' }) +
      k2.box('s0', RM_SX, 146, 'ドライバー ' + yen(RM_DRV) + ' · 75%', { w: Math.round(RM_DRV * RM_SPX), h: 50, cls: 'tmaas-seg amber' }) +
      k2.box('s1', RM_SX + Math.round(RM_DRV * RM_SPX), 146, 'プラットフォーム ' + yen(RM_PLAT) + ' · 25%', { w: Math.round(RM_PLAT * RM_SPX), h: 50, cls: 'tmaas-seg purple' }) +
      k2.box('sh', RM_SX, 206, '運賃 ' + yen(RM_FARE) + ' = 総取扱高', { w: 720, cls: 'tmaas-cap tmaas-c' }) +
      k2.box('terms', 40, 240, hd('投資家が聞く三つの数字') +
        fld('総取扱高', '支払われた運賃の合計 · ' + yen(RM_FARE)) + fld('純収益（テイクレート）', yen(RM_PLAT) + ' · 25%') +
        fld('貢献利益', yen(RM_CONTR) + ' · ' + RM_PCT + '%（運賃比）'), { w: 720, cls: 'card purple tmaas-card' }) +
      ['取り分', 'カード手数料（3.5%）', '保険', '利用者向け販促', 'ドライバー向けインセンティブ', 'サポート・運営', '貢献利益'].map(function (t, k) {
        return k2.box('wl' + k, 14, RM_WY(k), t, { w: 156, h: 28, cls: 'tmaas-blab' }) + k2.box('wb' + k, RM_WX, RM_WY(k), '', { w: 10, h: 28, cls: 'tmaas-bar' });
      }).join('') +
      k2.box('pc', 440, 386, '', { w: 330, cls: 'tmaas-tag green' }) +
      /* driver hour */
      k2.box('hour', 30, 140, hd('ドライバーのオンライン1時間') + fld('乗車数', RM_TPH + ' × ' + yen(RM_DRV)) + fld('売上', yen(RM_GROSS)) +
        fld('燃料と車両', '−' + yen(RM_FUEL + RM_CAR)) + fld('1時間あたりの手取り', yen(RM_NET)), { w: 400, cls: 'card amber tmaas-card' }) +
      k2.box('hb0', 460, 190, '<span>' + RM_BUSY + '分</span>', { w: RM_BUSY * 5, h: 40, cls: 'tmaas-bar green' }) +
      k2.box('hb1', 460 + RM_BUSY * 5, 190, '<span>' + (60 - RM_BUSY) + '分</span>', { w: (60 - RM_BUSY) * 5, h: 40, cls: 'tmaas-bar gray' }) +
      k2.box('hl', 460, 150, '乗車中 · 空車', { w: 300, cls: 'tmaas-cap' }) +
      k2.box('ht', 460, 250, '稼働率 <b>' + RM_UTIL + '%</b>（オンライン時間比）', { w: 300, cls: 'tmaas-tag green' }) +
      /* flywheel */
      RM_FLY.map(function (f, k) { return k2.box('n' + k, f[1], f[2], '<b>' + f[0] + '</b>', { w: 180, h: 52, cls: 'tmaas-node green' }); }).join('') +
      k2.box('fc', 300, 205, 'ネットワーク効果', { w: 200, cls: 'tmaas-cap tmaas-c' }) +
      k2.box('jp', 30, 140, hd('日本: タクシーを呼ぶアプリ') +
        li('一般ドライバーは有償で乗客を運べないため、アプリは主に<b>許可を持つタクシーを配車</b>します。') +
        li('アプリは通常<b>予約手数料</b>やタクシー会社からの手数料を得ます。運賃は認可されたタクシー運賃に従います。') +
        li('2024年の限定的なライドシェア制度は「実務」レベルで扱います。'), { w: 740, cls: 'card amber tmaas-card' }) +
      k2.moral('手数料は売上。貢献利益はその残り'),
    steps: [
      { line: N2.at('h', 'flow'), say: '利用者はアプリで<b>' + yen(RM_FARE) + '</b>を払います。アプリがカードに請求し、後でドライバーに支払います。', run: function (a) {
        k2.paint(a, RM_TOP); k2.wires(a, 'w0 w1'); rmNodes(a, false); a.send(k2.id('rider'), k2.id('app'), yen(RM_FARE));
      }, wait: 3400 },
      { line: N2.at('split'), say: '運賃は二つに分かれます: <b>' + yen(RM_DRV) + '</b>がドライバー、<b>' + yen(RM_PLAT) + '</b>がプラットフォームの取り分です。この25%が<b>テイクレート</b>です。', run: function (a) {
        k2.paint(a, RM_TOP + ' s0 s1 sh'); k2.wires(a, 'w0 w1'); rmNodes(a, false); a.send(k2.id('app'), k2.id('drv'), yen(RM_DRV));
      }, wait: 3800 },
      { line: N2.at('h2', 'costs'), say: 'しかしプラットフォームも乗車ごとに費用を払います: <b>カード手数料、保険、販促、ドライバー向けインセンティブ</b>、そしてサポートです。', run: function (a) {
        k2.paint(a, RM_TOP + ' ' + RM_WF); k2.wires(a, ''); rmNodes(a, false); rmWater(a, RM_COST[2][1]);
      }, wait: 4000 },
      { line: N2.at('contr'), say: '残りが<b>貢献利益</b>です: 1回あたり<b>' + yen(RM_CONTR) + '</b>、運賃のわずか<b>' + RM_PCT + '%</b>。オフィスやエンジニアの費用は、まだここから払います。', run: function (a) {
        k2.paint(a, RM_TOP + ' ' + RM_WF + ' pc'); k2.wires(a, ''); rmNodes(a, false); rmWater(a, RM_COST[2][1]);
        a.text(k2.id('pc'), '貢献利益 <b>' + yen(RM_CONTR) + '</b> = ' + RM_PCT + '%（運賃比）'); a.flash(k2.id('wb6'));
      }, wait: 4000 },
      { line: N2.at('terms'), say: 'よく聞く三つの用語: <b>総取扱高</b>（すべての運賃）、<b>純収益</b>（取り分）、<b>貢献利益率</b>。', run: function (a) {
        k2.paint(a, RM_TOP + ' s0 s1 sh terms'); k2.wires(a, 'w0 w1'); rmNodes(a, false);
      }, wait: 3800 },
      { line: N2.at('h3', 'hour'), say: 'ドライバーに収入があるのは人を乗せている間だけです。 ' + RM_BUSY + ' 分／60分、<b>稼働率 ' + RM_UTIL + '%</b>で、手取りは1時間あたり約<b>' + yen(RM_NET) + '</b>です。', run: function (a) {
        k2.paint(a, RM_TOP + ' hour hb0 hb1 hl ht'); k2.wires(a, 'w0 w1'); rmNodes(a, false);
      }, wait: 4200 },
      { line: N2.at('h4', 'fly'), say: 'これは<b>二面市場</b>です。利用者が増えるとドライバーが増え、待ちが短くなり、さらに利用者が増えます。', run: function (a) {
        k2.paint(a, 'n0 n1 n2 n3 fc'); k2.wires(a, 'f0 f1 f2 f3');
        [0, 1, 2, 3].forEach(function (k) { a.later(k * 450, function () { a.flash(k2.id('n' + k)); }); });
      }, wait: 4000 },
      { line: N2.at('cold'), say: '新しい都市では、まだどちらの側もいません。1回<b>' + yen(RM_PROMO2) + '</b>の販促で、貢献利益は<b>' + yen(RM_CONTR2) + '</b>になります。どの乗車も赤字です。', run: function (a) {
        k2.paint(a, RM_TOP + ' ' + RM_WF + ' pc'); k2.wires(a, ''); rmNodes(a, false); rmWater(a, RM_PROMO2);
        a.text(k2.id('pc'), '立ち上げ期: 1回あたりの貢献利益 <b>' + yen(RM_CONTR2) + '</b>'); a.flash(k2.id('wb3'));
      }, wait: 4200 },
      { line: N2.at('h5', 'jp'), say: '日本では事情が違います。アプリは主に<b>許可を持つタクシー</b>を呼び、一般ドライバーの運賃の取り分ではなく予約手数料を得ます。', run: function (a) {
        k2.paint(a, RM_TOP + ' jp moral'); k2.wires(a, 'w0 w1'); rmNodes(a, true);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. MaaS levels 0 to 4 ======================= */
  var N3 = notes('maas-levels', [
    ['h', '# MaaS: Mobility as a Service'],
    ['idea', 'すべての手段の計画・予約・支払いを一か所で'],
    ['b1', ''],
    ['h2', '# 統合レベル'],
    ['l0', '0 · 統合なし: アプリ、切符、支払いがばらばら'],
    ['l1', '1 · 情報: 一つの検索で全手段の時刻と料金がわかる'],
    ['l2', '2 · 予約・決済: 移動全体を一度で探し、予約し、支払う'],
    ['l3', '3 · サービス提供: バンドルやサブスク、事業者との契約'],
    ['l4', '4 · 社会的目標: 都市が料金とルールで移動を導く'],
    ['b2', ''],
    ['h3', '# 多くがレベル1か2で止まる理由'],
    ['hard', '顧客は誰のもの？ 誰がデータを共有する？ 収益はどう分ける？'],
    ['b3', ''],
    ['h4', '# 日本では'],
    ['jp', '2019年から国土交通省が多くの地域MaaS実証を支援している']
  ]);
  var LV = [['L0', '統合なし', 'gray'], ['L1', '情報', 'blue'], ['L2', '予約・決済', 'green'], ['L3', 'サービスの組み合わせ', 'purple'], ['L4', '社会的目標', 'amber']];
  var LV_LEG = [['🚲', 'シェアサイクル', '1.2 km', 'green'], ['🚆', '電車', '4駅', 'blue'], ['🚐', 'オンデマンドバス', '病院まで', 'red']];
  /* monthly use of a regular traveller: [mode, trips, price per trip] */
  var LV_USE = [['バス', 20, 300], ['シェアサイクル', 10, 200], ['タクシー', 2, 1500]];
  var LV_PAYG = sum(LV_USE.map(function (r) { return r[1] * r[2]; })), LV_BUNDLE = 9800, LV_SAVE = LV_PAYG - LV_BUNDLE;
  /* apps / payments / accounts per level */
  var LV_CNT = [[3, 3, 3], [1, 3, 3], [1, 1, 1], [1, 1, 1], [1, 1, 1]];
  if (LV.length !== 5 || LV_PAYG !== 11000 || LV_SAVE !== 1200 || LV_CNT.length !== 5) throw new Error('maas-levels: data drifted');
  var k3 = kit('lv');
  var LV_X = function (k) { return 20 + k * 78; }, LV_H = function (k) { return 70 + k * 42; }, LV_BASE = 386;
  var LV_STAIRS = list('st', 5);
  var LV_LEGS = list('lg', 3);
  var LV_APPS = list('ap', 3);
  var lvStairs = function (a, k) {
    k3.mark(a, LV_STAIRS, k < 0 ? '' : 'st' + k, 'tmaas-on');
    k3.mark(a, LV_STAIRS, k < 0 ? '' : list('st', 5).split(' ').slice(k + 1).join(' '), 'tmaas-dim');
  };
  var lvCount = function (a, k) {
    var c = LV_CNT[k];
    a.text(k3.id('cnt'), hd('アイコの移動・レベル ' + k) + fld('開くアプリ', c[0]) + fld('支払い', c[1]) + fld('アカウント', c[2]));
  };
  var lvInfo = function (a, title, body) { a.text(k3.id('info'), hd(title) + body); };
  /* app boxes: per leg (separate) or one wide box spanning the legs */
  var lvApps = function (a, one, label) {
    if (one) {
      a.move(k3.id('ap0'), 420, 124); a.css(k3.id('ap0'), 'width', '360px'); a.text(k3.id('ap0'), label);
    } else {
      LV_LEG.forEach(function (g, k) { a.move(k3.id('ap' + k), 420 + k * 124, 124); a.css(k3.id('ap' + k), 'width', '112px'); a.text(k3.id('ap' + k), label[k]); });
    }
  };
  var LV_SEP = ['自転車アプリ', '券売機', '電話予約'];
  var LV_BASEON = LV_STAIRS + ' ' + LV_LEGS + ' cnt info';
  S.push({
    level: 'core', id: 'maas-levels', title: 'MaaSレベル0〜4', pillar: 'MaaS', file: 'levels.md',
    tag: '<b>MaaS</b>は複数の手段を一つのサービスにまとめます。<b>レベル</b>はまとめ方の深さを表します。',
    code: N3.code,
    html: LV.map(function (l, k) {
        return k3.box('st' + k, LV_X(k), LV_BASE - LV_H(k), '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 74, h: LV_H(k), cls: 'tmaas-step ' + l[2] });
      }).join('') +
      k3.box('info', 20, 20, '', { w: 380, cls: 'card tmaas-card gray' }) +
      LV_LEG.map(function (g, k) {
        return k3.box('lg' + k, 420 + k * 124, 30, '<span class="tmaas-ico">' + g[0] + '</span>' + g[1] + '<br><small>' + g[2] + '</small>', { w: 112, h: 78, cls: 'tmaas-leg ' + g[3] });
      }).join('') +
      LV_LEG.map(function (g, k) { return k3.box('ap' + k, 420 + k * 124, 124, '', { w: 112, cls: 'tmaas-app ' + g[3] }); }).join('') +
      k3.box('cnt', 420, 172, '', { w: 360, cls: 'card blue tmaas-card' }) +
      k3.box('qr', 420, 318, '🎫 QRチケット1枚 · 3区間すべてで有効', { w: 360, cls: 'tmaas-tag green' }) +
      k3.box('bun', 420, 162, hd('都度払いとバンドル（1か月）') +
        LV_USE.map(function (u) { return fld(u[0] + ' · ' + u[1] + ' × ' + yen(u[2]), yen(u[1] * u[2])); }).join('') +
        fld('<b>都度払い</b>', yen(LV_PAYG)) + fld('<b>バンドル価格</b>', yen(LV_BUNDLE)), { w: 360, cls: 'card purple tmaas-card' }) +
      k3.box('save', 420, 374, 'バンドルで毎月<b>' + yen(LV_SAVE) + '</b>の節約', { w: 360, cls: 'tmaas-tag purple' }) +
      k3.box('why', 420, 30, hd('上のレベルが難しい理由') + li('<b>顧客</b>: 利用者はどのアプリを使う？') + li('<b>データ</b>: 事業者はリアルタイムデータを共有する？') +
        li('<b>お金</b>: 手数料と割引は誰が払う？') + li('日本: 2019年から多くの地域実証。大半はレベル1か2。'), { w: 360, cls: 'card amber tmaas-card' }) +
      k3.moral('レベルが上がるごとに一層ずつつながる: データ、決済、商品、政策'),
    steps: [
      { line: N3.at('h', 'idea'), say: '<b>MaaS</b>（Mobility as a Service）は、すべての手段の計画・予約・支払いを一か所で行うことです。アイコの移動は3区間です。', run: function (a) {
        k3.paint(a, LV_LEGS + ' ' + LV_APPS + ' cnt info'); lvStairs(a, -1); lvApps(a, false, LV_SEP); lvCount(a, 0);
        lvInfo(a, 'アイコは病院へ行く', li('駅までシェアサイクル、電車で4駅、その後オンデマンドバス。') + li('今はどの区間も<b>別々の</b>サービスです。'));
      }, wait: 4000 },
      { line: N3.at('h2', 'l0'), say: '<b>レベル0</b>: 統合なし。アプリや窓口が三つ、アカウントが三つ、支払いが三回。区間をつなぐのはアイコ自身です。', run: function (a) {
        k3.paint(a, LV_BASEON + ' ' + LV_APPS); lvStairs(a, 0); lvApps(a, false, LV_SEP); lvCount(a, 0);
        lvInfo(a, 'レベル0 · 統合なし', li('事業者ごとに時刻表、切符、支払いが別。'));
      }, wait: 3800 },
      { line: N3.at('l1'), say: '<b>レベル1</b>: 一つの<b>経路検索</b>がすべての手段を時刻と料金つきで示します。支払いはまだ事業者ごとです。', run: function (a) {
        k3.paint(a, LV_BASEON + ' ' + LV_APPS); lvStairs(a, 1); lvApps(a, false, ['検索 ✓ · 自転車アプリで支払い', '検索 ✓ · 改札で支払い', '検索 ✓ · 電話で支払い']); lvCount(a, 1);
        lvInfo(a, 'レベル1 · 情報', li('時刻と料金のデータを共有。オープンデータが多い。'));
      }, wait: 4000 },
      { line: N3.at('l2'), say: '<b>レベル2</b>: 移動全体を探し、予約し、<b>一度で支払う</b>。アプリ一つ、アカウント一つ、支払い一回です。', run: function (a) {
        k3.paint(a, LV_BASEON + ' ap0'); lvStairs(a, 2); lvApps(a, true, '📱 アプリ一つ: 検索 · 予約 · 支払い'); lvCount(a, 2);
        lvInfo(a, 'レベル2 · 予約・決済', li('アプリが自転車を確保し、バスの席を予約し、カード1枚に請求。'));
      }, wait: 3800 },
      { line: N3.at('l2'), say: '1枚の<b>QRチケット</b>の裏で、プラットフォームが各事業者に取り分を払います。アイコがその内訳を見ることはありません。', run: function (a) {
        k3.paint(a, LV_BASEON + ' ap0 qr'); lvStairs(a, 2); lvApps(a, true, '📱 アプリ一つ: 検索 · 予約 · 支払い'); lvCount(a, 2);
        lvInfo(a, 'レベル2 · チケットの裏側', li('プラットフォームが自転車・鉄道・バス事業者と<b>精算</b>する。'));
        a.flash(k3.id('qr'));
      }, wait: 3800 },
      { line: N3.at('l3'), say: '<b>レベル3</b>: 商品そのものがまとまります。<b>月額バンドル</b>はバスの乗車、自転車の利用時間、タクシーのクレジットを組み合わせます。', run: function (a) {
        k3.paint(a, LV_STAIRS + ' ' + LV_LEGS + ' info ap0 bun'); lvStairs(a, 3); lvApps(a, true, '📱 アプリ一つ＋月額バンドル');
        lvInfo(a, 'レベル3 · サービス提供', li('プラットフォームは事業者と<b>契約</b>してパッケージを売る。'));
      }, wait: 3800 },
      { line: N3.at('l3'), say: 'アイコの1か月は、都度払いで<b>' + yen(LV_PAYG) + '</b>、バンドルなら<b>' + yen(LV_BUNDLE) + '</b>。節約額は<b>' + yen(LV_SAVE) + '</b>。', run: function (a) {
        k3.paint(a, LV_STAIRS + ' ' + LV_LEGS + ' info ap0 bun save'); lvStairs(a, 3); lvApps(a, true, '📱 アプリ一つ＋月額バンドル');
        lvInfo(a, 'レベル3 · サービス提供', li('バンドルは1回あたりが安く、プラットフォームは<b>安定した月額収入</b>を得る。'));
      }, wait: 4000 },
      { line: N3.at('l4'), say: '<b>レベル4</b>: 都市がMaaSを<b>公共の目標</b>に使います。オフピーク割引、高齢者の支援、車での移動を減らすことなどです。', run: function (a) {
        k3.paint(a, LV_STAIRS + ' ' + LV_LEGS + ' info ap0 cnt'); lvStairs(a, 4); lvApps(a, true, '📱 アプリ一つ、都市の政策で運用'); lvCount(a, 4);
        lvInfo(a, 'レベル4 · 社会的目標', li('料金とルールで移動をうながし、移動データが<b>交通網の計画</b>に役立つ。'));
      }, wait: 4000 },
      { line: N3.at('h3', 'hard', 'h4', 'jp'), say: '実際のサービスの多くは<b>レベル1か2</b>で止まります。事業者がデータ、顧客との関係、収益の分け方で合意しなければならないからです。', run: function (a) {
        k3.paint(a, LV_STAIRS + ' info why moral'); lvStairs(a, 2);
        lvInfo(a, '多くのサービスが止まる所', li('レベル2: 移動にアプリ一つ、支払い一回。'));
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-models': {
      facts: [
        ['配車サービス', 'アプリが近くのドライバーと利用者を結び、運賃を請求する。プラットフォームは手数料（テイクレート）を取る。'],
        ['カーシェア（カーシェアリング）', '駐車中の車を分・時間単位で短く借りる。ラウンドトリップかワンウェイ（乗り捨て）。'],
        ['マイクロモビリティ', '短い移動用のシェアサイクル、電動アシスト自転車、電動キックボード。ポートありとポートなし。'],
        ['DRT（デマンド交通）', 'デマンド交通: 決まった時刻表ではなく、予約に合わせて走る乗り合いのバンやバス。'],
        ['アセットライトとアセットヘビー', '車両を持たないプラットフォームは速く成長するが1回の取り分は少ない。車両を持つ事業者は車両費を負うが品質を管理できる。']
      ],
      pitfalls: [
        '誰が車両と運転手の費用を払うかを問わずに、モデル間で売上を比べる。',
        '配車サービスはどの国でも同じだと考える。日本では特定の制度を除き、自家用車で有償の乗客を運べない。',
        'マイクロモビリティを長距離向けに計画する。乗車の多くは数キロで、駅との行き来が多い。'
      ],
      uses: [
        '都市のMaaSアプリにまずどの手段を入れるかを選ぶ。',
        'カーシェアの車両は、元を取るために高い稼働率が必要だと顧客に説明する。',
        '新しいモビリティサービスの市場概要を書く。'
      ],
      interview: [
        { q: 'タクシー会社と配車プラットフォームの主な違いは何ですか？', a: 'タクシー会社は車を保有またはリースし、有資格の運転手を雇うので、運賃をすべて受け取り、すべての費用を負います。配車プラットフォームはマーケットプレイスで、ふつうドライバーが車を出し、プラットフォームは手数料を取ります。' },
        { q: '市町村がオンデマンドバスの費用を払うことが多いのはなぜですか？', a: '地方の需要は少なく運賃も低く抑えるので、運賃収入では費用の一部しか賄えません。住民、特に高齢者が買い物や病院へ行けるようにするため、市町村が委託料や補助金を払います。' }
      ]
    },
    'maas-ride-money': {
      facts: [
        ['総取扱高（GMV）', '誰かに支払う前の、利用者が払った運賃の合計。'],
        ['テイクレート', '総取扱高のうちプラットフォームが受け取る割合: 純収益 ÷ 総取扱高。'],
        ['1回あたりの貢献利益', '純収益から、乗車ごとにかかる費用（手数料、保険、インセンティブ、サポート）を引いたもの。'],
        ['稼働率', 'ドライバーのオンライン時間のうち、乗客を乗せている時間の割合。'],
        ['ネットワーク効果', '利用者が一人増えるごとにドライバーにとってサービスが良くなり、その逆も成り立つ。']
      ],
      pitfalls: [
        '総取扱高を売上として報告する。その多くはドライバーのもの。',
        'テイクレートを示すときに販促やインセンティブを無視する。',
        '待ち時間を含むオンライン1時間ではなく、1回あたりでドライバーの収入を判断する。'
      ],
      uses: [
        '新しい都市の立ち上げで、1回あたりの損益を作る。',
        'その都市が貢献利益をプラスにするまで、立ち上げ販促をどれだけ続けられるかを決める。',
        '取締役会で顧客にプラットフォームの経済性を説明する。'
      ],
      interview: [
        { q: 'テイクレート25%のプラットフォームが、それでも乗車ごとに赤字になりうるのはなぜですか？', a: '取り分は売上であって利益ではありません。カード手数料、保険、利用者向け販促、ドライバー向けインセンティブ、サポートは乗車ごとに払います。その合計が取り分を超えれば、貢献利益はマイナスです。' },
        { q: '二面市場のコールドスタート問題とは何ですか？', a: 'ドライバーがいなければ利用者は来ず、利用者がいなければドライバーは来ません。プラットフォームは両側への一時的なインセンティブで解決しますが、ネットワークが十分に密になるまでお金がかかります。' }
      ]
    },
    'maas-levels': {
      facts: [
        ['MaaS', 'Mobility as a Service: 複数の手段にまたがる移動を、一つのサービスで計画・予約・支払いできること。'],
        ['レベル1', '情報の統合: 時刻と料金つきのマルチモーダルな経路検索。'],
        ['レベル2', '予約・決済の統合: 移動に一つのアカウントと一回の支払い。'],
        ['レベル3', 'サービスの統合: バンドル、サブスク、事業者との契約。'],
        ['レベル4', '社会の統合: 公共の目標が商品、料金、データの使い方を形づくる。']
      ],
      pitfalls: [
        '経路検索を「MaaS」と呼び、決済の合意もないままレベル2の機能を約束する。',
        'データと収益分配の契約が合意される前にアプリから作り始める。',
        '事業者にとって稼ぎより費用が大きいバンドルを作り、事業者が離脱する。'
      ],
      uses: [
        '都市の今のサービスがどの段階にあり、次のレベルに何が必要かを説明する。',
        'MaaSプロジェクトの範囲をレベルで決める: まずデータ、次に決済、その後バンドル。',
        '地域のMaaS実証を比較する。'
      ],
      interview: [
        { q: 'MaaSのレベル1からレベル2へ進むには何が必要ですか？', a: '各事業者との予約・決済のインターフェース、一つの顧客アカウント、決済事業者、そして集めたお金を手数料や払い戻しも含めて各事業者へどう渡すかの合意です。' },
        { q: 'MaaSサービスの多くがレベル1か2にとどまるのはなぜですか？', a: '上のレベルでは事業者が顧客、データ、収益を共有し、誰かが割引の費用を払う必要があります。こうした合意は技術より難しいのです。' }
      ]
    }
  });
})();

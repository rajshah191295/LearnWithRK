/* Media & Entertainment track: Foundations lessons (level 'core').
 * How the industry makes money: five revenue models, the value chain and where a subscription fee goes,
 * and the per-user maths of subscription and ad-supported tiers.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared kit classes mde-, this level's ids mdc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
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
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. Five revenue models ======================= */
  /* Kumo Media (fictional), one year, ¥ million: [label, ¥m, tone] */
  var RV = [['サブスクリプション', 4800, 'blue'], ['広告', 1200, 'amber'], ['都度課金', 300, 'green'],
    ['ライセンス', 1500, 'purple'], ['商品化', 800, 'red']];
  var RV_SUBS = 400000, RV_PRICE = 1000;          /* subscribers, ¥ a month */
  var RV_IMP = 1200, RV_CPM = 1000;               /* million ad impressions, ¥ per 1,000 */
  var RV_TX = 600000, RV_TXP = 500;               /* rentals and purchases, average ¥ */
  var RV_LIC = [900, 600];                        /* overseas platform, domestic TV */
  var RV_MSALES = 10000, RV_RATE = 8;             /* licensees' wholesale sales ¥m, royalty % */
  var RV_TOT = sum(RV.map(function (r) { return r[1]; }));
  var rvPct = function (k) { return Math.round(100 * RV[k][1] / RV_TOT); };
  if (RV_SUBS * RV_PRICE * 12 / 1e6 !== RV[0][1] || RV_IMP * RV_CPM / 1000 !== RV[1][1] || RV_TX * RV_TXP / 1e6 !== RV[2][1] ||
    sum(RV_LIC) !== RV[3][1] || RV_MSALES * RV_RATE / 100 !== RV[4][1] || RV_TOT !== 8600 || rvPct(0) !== 56 ||
    rvPct(0) + rvPct(1) !== 70) throw new Error('me-revenue-models: data');
  var rv = notes('me-revenue-models', [
    ['h1', '# 1つの物語で稼ぐ5つの方法'],
    ['ip', 'Kumo Mediaは1つのシリーズ（IP）を持つ'],
    ['b1', ''],
    ['sub', 'サブスクリプション：会員数 × 価格 × 12'],
    ['subv', f('{0} × ¥{1} × 12 = ¥{2}m', num(RV_SUBS), num(RV_PRICE), num(RV[0][1]))],
    ['ad', '広告：インプレッション × CPM ÷ 1,000'],
    ['adv', f('{0}m × ¥{1} ÷ 1,000 = ¥{2}m', num(RV_IMP), num(RV_CPM), num(RV[1][1]))],
    ['tx', '都度課金：レンタルと購入 × 価格'],
    ['txv', f('{0} × ¥{1} = ¥{2}m', num(RV_TX), RV_TXP, RV[2][1])],
    ['lic', 'ライセンス：他のプラットフォームからの使用料'],
    ['licv', f('海外 ¥{0}m ＋ 国内テレビ ¥{1}m ＝ ¥{2}m', RV_LIC[0], RV_LIC[1], num(RV[3][1]))],
    ['mer', '商品化：ライセンシーの売上 × ロイヤリティ'],
    ['merv', f('¥{0}m × {1}% = ¥{2}m', num(RV_MSALES), RV_RATE, RV[4][1])],
    ['b2', ''],
    ['h2', '# 収益の組み合わせ'],
    ['tot', f('合計 ¥{0}m・サブスクリプション {1}%', num(RV_TOT), rvPct(0))],
    ['mix', '継続収入は安定し、一回限りの収入が山を作る']
  ]);
  var RV_PX = 300 / 4800, RV_X = 150;
  var RV_LAB = ids('mdc-rv-l', 5), RV_BAR = ids('mdc-rv-r', 5), RV_CAP = ids('mdc-rv-c', 5);
  var RV_FORM = [f('会員{0}人 × 月¥{1} × 12', num(RV_SUBS), num(RV_PRICE)), f('広告視聴{0}m回 × CPM ¥{1} ÷ 1,000', num(RV_IMP), num(RV_CPM)),
    f('レンタル・購入{0}件 × ¥{1}', num(RV_TX), RV_TXP), '海外プラットフォームとテレビ局からの使用料',
    f('ライセンシーの売上 ¥{0}m × ロイヤリティ{1}%', num(RV_MSALES), RV_RATE)];
  var RV_TRAIT = ['継続収入・顧客を自社で持つ', '無料で視聴・注目で支払う', '作品ごとに支払い・公開時に山',
    '顧客との接点なし・固定の使用料', 'ファンとともに成長・商品は他社が作る'];
  var RV_ALL = RV_LAB.concat(RV_BAR, RV_CAP, ['mdc-rv-hub', 'mdc-rv-tot', 'mdc-rv-side', 'mdc-rv-moral']);
  /* mode 0: formulas, 1: share of total, 2: traits */
  var rvPaint = function (a, mode) {
    RV.forEach(function (r, k) {
      a.css('mdc-rv-r' + k, 'width', Math.max(44, Math.round(r[1] * RV_PX)) + 'px');
      a.text('mdc-rv-r' + k, '<span>' + num(r[1]) + (mode === 1 ? ' · ' + rvPct(k) + '%' : '') + '</span>');
      a.text('mdc-rv-c' + k, mode === 2 ? RV_TRAIT[k] : RV_FORM[k]);
    });
  };
  var rvRows = function (n) { return RV_LAB.slice(0, n).concat(RV_BAR.slice(0, n), RV_CAP.slice(0, n)).join(' '); };
  var rvStep = scene(rv, RV_ALL, [], 'mdc-rv-side');
  S.push({
    level: 'core', id: 'me-revenue-models', title: '1つの物語で稼ぐ5つの方法', pillar: 'ビジネス', file: 'revenue-models.md',
    tag: '1つのシリーズは<b>サブスクリプション、広告、単品販売、ライセンス、商品化</b>で稼げます。それぞれのメーターは動き方が違います。',
    code: rv.code,
    html:
      I('mdc-rv-hub', 10, 12, '<b>Kumo Media</b><small>1シリーズ・5つの収益メーター・年間 ¥百万</small>', { w: 470, h: 50, cls: 'mde-box purple hidden' }) +
      RV.map(function (r, k) {
        var y = 78 + k * 54;
        return I('mdc-rv-l' + k, 0, y, r[0], { w: RV_X - 6, h: 26, cls: 'mde-blab hidden' }) +
          I('mdc-rv-r' + k, RV_X, y, '', { w: 44, h: 26, cls: 'mde-bar ' + r[2] + ' hidden' }) +
          I('mdc-rv-c' + k, RV_X, y + 28, '', { w: 340, cls: 'mde-cap hidden' });
      }).join('') +
      I('mdc-rv-tot', 10, 354, f('合計 ¥{0}m・{1}%がサブスクリプションと広告', num(RV_TOT), rvPct(0) + rvPct(1)), { w: 470, cls: 'mde-tag purple hidden' }) +
      side('mdc-rv-side') +
      moral('mdc-rv-moral', '物語を一度だけ売らず、あらゆる形で稼ぐ'),
    steps: [
      rvStep({ k: ['h1', 'ip'], say: 'Kumo Mediaはアニメシリーズを1つ持っています。その<b>IP</b>（物語とキャラクター）は、まったく異なる5つの方法でお金を生みます。',
        h: 'IPこそが資産', li: ['<b>IP</b>＝知的財産：物語、キャラクター、音楽、アートワーク。', '稼ぎ方はそれぞれ独自の計算式を持つ別々の<b>メーター</b>です。'],
        on: 'mdc-rv-hub', pre: function (a) { rvPaint(a, 0); }, wait: 3600 }),
      rvStep({ k: ['sub', 'subv'], say: f('<b>サブスクリプション</b>：視聴者はカタログ全体に月額料金を払います。{0} × ¥{1} × 12 = <b>¥{2}m</b>。', num(RV_SUBS), num(RV_PRICE), num(RV[0][1])),
        h: 'サブスクリプション（SVOD）', li: ['毎月支払われるので、収益を<b>予測しやすい</b>です。', 'リスクは<b>解約</b>です。新しく見るものがないと会員は解約します。'],
        on: 'mdc-rv-hub ' + rvRows(1), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r0'); } }),
      rvStep({ k: ['ad', 'adv'], say: f('<b>広告</b>：視聴は無料で、広告主が1,000回表示あたり（<b>CPM</b>）で支払います。{0}m × ¥{1} ÷ 1,000 = <b>¥{2}m</b>。', num(RV_IMP), num(RV_CPM), num(RV[1][1])),
        h: '広告型（AVOD、テレビ）', li: ['視聴者は<b>注目</b>で支払い、広告主はお金で支払います。', '収益は視聴時間と広告枠1つあたりの価格に応じて増えます。'],
        on: 'mdc-rv-hub ' + rvRows(2), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r1'); } }),
      rvStep({ k: ['tx', 'txv'], say: f('<b>都度課金</b>：作品ごとにレンタルまたは購入で支払います。{0}件 × ¥{1} = <b>¥{2}m</b>。', num(RV_TX), RV_TXP, RV[2][1]),
        h: '都度課金（TVOD / EST）', li: ['<b>TVOD</b>＝短期間のレンタル、<b>EST</b>＝購入して保持（電子販売）。', '映画のチケットやディスク販売も都度課金です。収入は公開時に山になります。'],
        on: 'mdc-rv-hub ' + rvRows(3), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r2'); } }),
      rvStep({ k: ['lic', 'licv'], say: f('<b>ライセンス</b>：他社がシリーズを放送・配信する権利に支払います。海外から¥{0}m、テレビ局から¥{1}m。', RV_LIC[0], RV_LIC[1]),
        h: 'ライセンス（B2B）', li: ['<b>地域</b>、<b>期間</b>、<b>メディアの種類</b>に対する固定の使用料です。', '追加費用はほとんどかかりませんが、視聴者との関係とデータは買い手のものになります。'],
        on: 'mdc-rv-hub ' + rvRows(4), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r3'); } }),
      rvStep({ k: ['mer', 'merv'], say: f('<b>商品化</b>：玩具やグッズのメーカーが売上に応じて<b>ロイヤリティ</b>を払います。¥{0}m × {1}% = <b>¥{2}m</b>。', num(RV_MSALES), RV_RATE, RV[4][1]),
        h: '商品化ライセンス', li: ['ライセンシーが商品を企画・製造・販売し、在庫リスクを負います。', 'IPの権利者はデザインを承認し、売上の一定割合を受け取ります。'],
        on: 'mdc-rv-hub ' + rvRows(5), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r4'); } }),
      rvStep({ k: ['h2', 'tot'], say: f('合計：<b>¥{0}m</b>。サブスクリプションが{1}%を占めますが、どのメーターも同じ物語から生まれています。', num(RV_TOT), rvPct(0)),
        h: '収益の組み合わせ', li: [f('サブスクリプション {0}%・ライセンス {1}%・広告 {2}%', rvPct(0), rvPct(3), rvPct(1)), 'ヒット作はすべてのメーターを一度に押し上げ、失敗作はすべてのメーターを傷つけます。'],
        on: 'mdc-rv-hub mdc-rv-tot ' + rvRows(5), pre: function (a) { rvPaint(a, 1); } }),
      rvStep({ k: ['mix'], say: 'メーターの動き方は違います。<b>継続的</b>なもの、公開時に山があるもの、顧客を自社で持てるもの、持てないものがあります。',
        h: '組み合わせが重要な理由', li: ['投資家は<b>継続的</b>な収益を最も高く評価します。予測しやすいからです。', '<b>顧客との関係</b>を持てば、マーケティングやレコメンドに使えるデータが得られます。'],
        on: 'mdc-rv-hub mdc-rv-tot ' + rvRows(5), pre: function (a) { rvPaint(a, 2); }, wait: 4000 }),
      rvStep({ k: ['h1', 'mix'], say: 'だからメディア企業はIPを一度作り、あらゆる形式と市場で<b>展開して稼ぐ</b>のです。',
        h: '業界では', li: ['英語では "exploit"（活用する）が普通の言葉です。形式ごとに権利から収益を得ることです。', '後のレッスンでは、ウィンドウ、製作委員会、配信、広告と、各メーターを見ていきます。'],
        on: 'mdc-rv-hub mdc-rv-tot mdc-rv-moral ' + rvRows(5), pre: function (a) { rvPaint(a, 2); }, wait: 4000 })
    ]
  });

  /* ======================= 2. The value chain ======================= */
  var VC = [['制作', '脚本家、アーティスト、スタジオ', 'blue'], ['出資', 'プロデューサー、投資家', 'purple'], ['権利保有とパッケージ', '権利者、出版社', 'amber'],
    ['流通', 'プラットフォーム、テレビ、映画館', 'green'], ['視聴者', 'お金か注目で支払う', 'red']];
  /* Lumen Stream (fictional): where ¥1,000 of a monthly fee goes. [label, ¥, tone] */
  var VF = [['コンテンツ（ライセンスとオリジナル）', 520, 'blue'], ['マーケティング', 140, 'amber'], ['人件費と間接費', 100, 'gray'],
    ['技術と配信', 90, 'purple'], ['決済とアプリストア', 70, 'red'], ['営業利益', 80, 'green']];
  var VF_TOT = sum(VF.map(function (r) { return r[1]; }));
  if (VF_TOT !== 1000 || VF[0][1] / VF_TOT !== 0.52 || VF[5][1] * 100 / VF_TOT !== 8) throw new Error('me-value-chain: data');
  var VF_W = 460, VF_X = 15;
  /* segment widths in px, rounding absorbed by the last segment so the bar is exactly VF_W */
  var VF_PX = VF.map(function (r) { return Math.round(r[1] * VF_W / VF_TOT); });
  VF_PX[VF_PX.length - 1] += VF_W - sum(VF_PX);
  var VF_L = VF_PX.map(function (w, k) { return VF_X + sum(VF_PX.slice(0, k)); });
  var vc = notes('me-value-chain', [
    ['h1', '# バリューチェーン'],
    ['c1', '制作 → 出資 → 権利保有とパッケージ → 流通 → 視聴者'],
    ['c2', 'お金は逆方向に流れる'],
    ['c3', '制作費を出した側が通常IPを持つ'],
    ['b1', ''],
    ['h2', '# Lumen Stream・月¥1,000の行き先'],
    ['f1', f('コンテンツ {0}・マーケティング {1}・人件費 {2}', VF[0][1], VF[1][1], VF[2][1])],
    ['f2', f('技術 {0}・決済 {1}・利益 {2}', VF[3][1], VF[4][1], VF[5][1])],
    ['b2', ''],
    ['h3', '# 重要な用語'],
    ['t1', 'ライセンス作品とオリジナル作品'],
    ['t2', '償却：コンテンツ費用を視聴される期間に配分する'],
    ['t3', 'D2C（直接販売）と B2B2C（パートナー経由）']
  ]);
  var VC_B = ids('mdc-vc-b', 5), VC_SEG = ids('mdc-vc-s', 6), VC_LEG = ids('mdc-vc-g', 6);
  var VC_W = ids('mdc-vc-w', 4);
  var VC_ALL = VC_B.concat(VC_SEG, VC_LEG, ['mdc-vc-back', 'mdc-vc-cap', 'mdc-vc-own', 'mdc-vc-side', 'mdc-vc-moral']);
  var vcStep = scene(vc, VC_ALL, VC_W, 'mdc-vc-side');
  var vcChain = function (n) { return VC_B.slice(0, n).join(' '); };
  var vcSeg = function (n) { return VC_SEG.slice(0, n).concat(VC_LEG.slice(0, n)).join(' '); };
  var vcOn = function (a, k) { mark(a, VC_B, k < 0 ? '' : 'mdc-vc-b' + k, 'mde-on'); };
  S.push({
    level: 'core', id: 'me-value-chain', title: 'バリューチェーン：月額¥1,000の行き先', pillar: 'ビジネス', file: 'value-chain.md',
    tag: 'コンテンツは<b>クリエイターから視聴者へ</b>流れ、お金は逆に戻ります。配信サービスでは<b>コンテンツが最大の費用</b>です。',
    code: vc.code,
    html:
      svg(VC_W.map(function (w, k) { var x = 10 + k * 98 + 86; return wire(w, 'M ' + x + ' 55 L ' + (x + 12) + ' 55', {}); }).join('')) +
      VC.map(function (r, k) {
        return I('mdc-vc-b' + k, 10 + k * 98, 18, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 86, h: 74, cls: 'mde-box ' + r[2] + ' hidden' });
      }).join('') +
      I('mdc-vc-back', 10, 100, '← お金は戻っていく：制作費、使用料、ロイヤリティ', { w: 478, cls: 'mde-tag green hidden' }) +
      I('mdc-vc-own', 108, 100, '制作費を払い、リスクを取り、通常IPを持つ', { w: 380, cls: 'mde-tag purple hidden' }) +
      I('mdc-vc-cap', VF_X, 148, 'Lumen Stream・月額¥1,000の行き先（例）', { w: VF_W, cls: 'mde-cap hidden' }) +
      VF.map(function (r, k) {
        return I('mdc-vc-s' + k, VF_L[k], 174, VF_PX[k] >= 50 ? String(r[1]) : '', { w: VF_PX[k], h: 36, cls: 'mde-blk ' + r[2] + ' hidden' }) +
          I('mdc-vc-g' + k, VF_X, 222 + k * 26, '<i></i><span>' + r[0] + '</span><b>¥' + r[1] + '</b>', { w: VF_W, h: 22, cls: 'mde-leg ' + r[2] + ' hidden' });
      }).join('') +
      side('mdc-vc-side') +
      moral('mdc-vc-moral', 'コンテンツが最大の費用なので、IPを持つ者が利益の伸びしろを得る'),
    steps: [
      vcStep({ k: ['h1', 'c1'], say: '映画、シリーズ、ゲーム、マンガは、どれも同じ<b>バリューチェーン</b>を通ります。作る人から視聴者までです。',
        h: '5つのつながり', li: ['それぞれのつながりは別の会社であることが多いです。', '大手グループは複数のつながりを同時に持ちます（スタジオ＋放送網＋プラットフォーム）。'],
        on: vcChain(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, -1); }, wait: 3600 }),
      vcStep({ k: ['c1'], say: '<b>制作</b>：脚本家、アーティスト、アニメーター、俳優、スタジオが作品を作ります。多くは<b>制作費・報酬</b>を受け取ります。',
        h: '制作', li: ['才能ある人々は報酬を受け取り、その後の販売から<b>ロイヤリティ</b>や<b>二次使用料</b>を得ることもあります。', '報酬だけを受け取るスタジオは、ヒットの分け前を得られません。'],
        on: vcChain(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, 0); } }),
      vcStep({ k: ['c3'], say: '<b>出資</b>：視聴者が1人も来ないうちに、誰かが制作費を払います。その人がリスクを取り、通常は<b>IPを持ちます</b>。',
        h: '出資と製作', li: ['お金はスタジオ、プラットフォーム、放送局、出版社、または投資家のグループから来ます。', 'リスクと所有はセット：リスクなしに伸びしろなし。'],
        on: vcChain(5) + ' mdc-vc-own', w: VC_W.join(' '), pre: function (a) { vcOn(a, 1); } }),
      vcStep({ k: ['c1'], say: '<b>権利保有とパッケージ</b>：権利者が<b>カタログ</b>を作り、誰がどこでいつ作品を見せてよいかを決めます。',
        h: '権利者', li: ['地域、メディア、期間ごとに<b>ライセンス</b>を売ります。', '厚いカタログ（ライブラリー）は何十年も稼ぎます。'],
        on: vcChain(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, 2); } }),
      vcStep({ k: ['c1', 'c2'], say: '<b>流通</b>と<b>視聴者</b>：プラットフォーム、テレビ局、映画館、店舗が視聴者に届け、視聴者はお金か注目で支払います。',
        h: '流通', li: ['流通業者は画面を持ち、多くの場合顧客データも持ちます。', 'お金は制作費、使用料、ロイヤリティとしてチェーンをさかのぼります。'],
        on: vcChain(5) + ' mdc-vc-back', w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); }, fx: function (a) { a.send('mdc-vc-b4', 'mdc-vc-b0', '¥'); } }),
      vcStep({ k: ['h2', 'f1'], say: f('ではLumen Streamの月額¥1,000を追ってみましょう。そのうち<b>¥{0}</b>、半分以上が<b>コンテンツ</b>に使われます。', VF[0][1]),
        h: 'コンテンツ費', li: ['権利者へのライセンス料と、自社オリジナルの制作費です。', '費用はコンテンツが見られると見込まれる期間に配分されます（<b>償却</b>）。'],
        on: vcChain(5) + ' mdc-vc-cap ' + vcSeg(1), w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); }, fx: function (a) { a.flash('mdc-vc-s0'); } }),
      vcStep({ k: ['f1', 'f2'], say: f('次にマーケティング（¥{0}）、人件費（¥{1}）、技術と配信（¥{2}）、決済とアプリストアの手数料（¥{3}）です。', VF[1][1], VF[2][1], VF[3][1], VF[4][1]),
        h: 'サービスの運営', li: ['マーケティングは新規会員を獲得します。大型作品の公開時に増えます。', 'アプリストアやカード会社の手数料は、そこを通る支払いのたびに差し引かれます。'],
        on: vcChain(5) + ' mdc-vc-cap ' + vcSeg(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); } }),
      vcStep({ k: ['f2'], say: f('残りが営業利益：<b>¥{0}</b>、つまり{1}%です。コンテンツ費が少し変わるだけで大きく振れます。', VF[5][1], VF[5][1] * 100 / VF_TOT),
        h: '薄い利益率', li: [f('コンテンツ費が10%増えると、利益は¥{0}から¥{1}に下がります。', VF[5][1], VF[5][1] - VF[0][1] / 10), 'だからプラットフォームはライセンス料を厳しく交渉し、オリジナルを持ちたがるのです。'],
        on: vcChain(5) + ' mdc-vc-cap ' + vcSeg(6), w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); }, fx: function (a) { a.flash('mdc-vc-s5'); } }),
      vcStep({ k: ['h3', 't1', 't2', 't3'], say: 'よく聞く3つの用語：<b>ライセンス作品とオリジナル</b>、<b>償却</b>、そして<b>D2C</b>と<b>B2B2C</b>（通信会社やテレビ局のパートナー経由の販売）です。',
        h: '重要な用語', li: ['<b>オリジナル</b>：プラットフォームが制作費を払い、権利を持ち続けます。', '<b>B2B2C</b>：パートナーがサービスをセットにし、ユーザー数に応じて支払います。'],
        on: vcChain(5) + ' mdc-vc-cap mdc-vc-moral ' + vcSeg(6), w: VC_W.join(' '), pre: function (a) { vcOn(a, 1); }, wait: 4200 })
    ]
  });

  /* ======================= 3. Subscription vs ads per user ======================= */
  /* [tier, price ¥/month, hours/month, ad slots/hour, fill %, CPM ¥, monthly churn %, users (thousand), tone] */
  var SV = [['プレミアム', 1500, 20, 0, 0, 0, 4, 200, 'blue'], ['広告付きスタンダード', 800, 20, 8, 75, 2000, 6, 300, 'amber'],
    ['広告付き無料', 0, 10, 12, 60, 1500, 10, 1500, 'green']];
  var svAd = function (r) { return r[2] * r[3] * r[4] / 100 * r[5] / 1000; };
  var svArpu = function (r) { return r[1] + svAd(r); };
  var svLife = function (r) { return Math.round(svArpu(r) * 100 / r[6]); };        /* lifetime revenue = ARPU ÷ churn */
  var svMonth = function (r) { return svArpu(r) * r[7] / 1000; };                    /* ¥ million a month */
  var SV_MTOT = sum(SV.map(svMonth));
  if (svAd(SV[1]) !== 240 || svArpu(SV[1]) !== 1040 || svAd(SV[2]) !== 108 || svLife(SV[0]) !== 37500 || svLife(SV[1]) !== 17333 ||
    svLife(SV[2]) !== 1080 || svMonth(SV[0]) !== 300 || svMonth(SV[1]) !== 312 || svMonth(SV[2]) !== 162 || SV_MTOT !== 774) throw new Error('me-sub-vs-ads: data');
  var sv = notes('me-sub-vs-ads', [
    ['h1', '# Lumen Stream・3つのプラン'],
    ['p1', f('プレミアム ¥{0}・広告なし', num(SV[0][1]))],
    ['p2', f('スタンダード ¥{0} ＋ 広告', SV[1][1])],
    ['p3', '無料・広告のみ'],
    ['b1', ''],
    ['h2', '# ユーザー1人・1か月あたりの広告収入'],
    ['ad', '視聴時間 × 1時間あたりの広告枠 × フィルレート × CPM ÷ 1,000'],
    ['ad2', f('{0} × {1} × {2}% × ¥{3} ÷ 1,000 = ¥{4}', SV[1][2], SV[1][3], SV[1][4], num(SV[1][5]), svAd(SV[1]))],
    ['arpu', 'ARPU ＝ 月額料金 ＋ 広告収入'],
    ['b2', ''],
    ['h3', '# 生涯収益'],
    ['life', '平均継続期間 ＝ 1 ÷ 月次解約率'],
    ['ltv', '生涯収益 ＝ ARPU ÷ 解約率'],
    ['b3', ''],
    ['h4', '# サービス全体'],
    ['mix', f('月間収益 ¥{0}m・無料プランが ¥{1}m を上乗せ', SV_MTOT, svMonth(SV[2]))]
  ]);
  var SV_C = ids('mdc-sv-t', 3), SV_LL = ids('mdc-sv-ll', 3), SV_LB = ids('mdc-sv-lb', 3), SV_K = ids('mdc-sv-k', 3);
  var SV_ALL = SV_C.concat(SV_LL, SV_LB, SV_K, ['mdc-sv-form', 'mdc-sv-side', 'mdc-sv-moral']);
  var SV_PX = 300 / 37500;
  var svField = function (lab, val) { return '<div class="field"><i>' + lab + '</i><b>' + val + '</b></div>'; };
  /* stage 0: prices only, 1: ad revenue known, 2: + churn */
  var svPaint = function (a, st) {
    SV.forEach(function (r, k) {
      a.text('mdc-sv-t' + k, hd(r[0]) + svField('価格', '¥' + num(r[1])) +
        svField('広告', r[3] ? (st >= 1 ? '¥' + svAd(r) : '?') : 'なし') +
        svField('ARPU', st >= 1 ? '¥' + num(svArpu(r)) : '?') + svField('解約率', st >= 2 ? r[6] + '%' : '?'));
      a.text('mdc-sv-ll' + k, r[0]);
      a.css('mdc-sv-lb' + k, 'width', Math.max(60, Math.round(svLife(r) * SV_PX)) + 'px');
      a.text('mdc-sv-lb' + k, '<span>¥' + num(svLife(r)) + '</span>');
      a.text('mdc-sv-k' + k, '<small>' + r[0] + '</small><b>¥' + svMonth(r) + 'm</b><i>' + f('{0}k人 × ¥{1}', num(r[7]), num(svArpu(r))) + '</i>');
    });
  };
  var svStep = scene(sv, SV_ALL, [], 'mdc-sv-side');
  var SV_LIFE = SV_LL.concat(SV_LB).join(' ');
  S.push({
    level: 'core', id: 'me-sub-vs-ads', title: 'サブスクと広告：ユーザー1人あたりの計算', pillar: 'ビジネス', file: 'tiers.md',
    tag: '会員は<b>料金</b>を払い、広告視聴者は<b>視聴時間 × 広告 × CPM</b>を生みます。<b>解約率</b>で割ると、ユーザー1人の価値がわかります。',
    code: sv.code,
    html:
      SV.map(function (r, k) { return I('mdc-sv-t' + k, 6 + k * 164, 6, '', { w: 154, cls: 'card mdc-sv-card ' + r[8] + ' hidden' }); }).join('') +
      I('mdc-sv-form', 6, 160, '', { w: 482, cls: 'mde-tag amber hidden' }) +
      SV.map(function (r, k) {
        return I('mdc-sv-ll' + k, 0, 214 + k * 30, '', { w: 150, h: 26, cls: 'mde-blab hidden' }) +
          I('mdc-sv-lb' + k, 156, 214 + k * 30, '', { w: 60, h: 26, cls: 'mde-bar ' + r[8] + ' hidden' });
      }).join('') +
      SV.map(function (r, k) { return I('mdc-sv-k' + k, 6 + k * 164, 320, '', { w: 154, cls: 'mde-kpi ' + r[8] + ' hidden' }); }).join('') +
      side('mdc-sv-side') +
      moral('mdc-sv-moral', '価格だけより、価格 × 継続期間が勝つ'),
    steps: [
      svStep({ k: ['h1', 'p1', 'p2', 'p3'], say: 'Lumen Streamは3つのプランを売っています。広告なしの<b>プレミアム</b>、安い<b>広告付きスタンダード</b>、広告だけで成り立つ<b>無料</b>プランです。',
        h: '3つのプラン', li: ['多くの配信サービスが、広告なしプランの横に安い広告付きプランを置いています。', '広告で成り立つ無料配信は<b>FAST</b>（リニアチャンネル）や<b>AVOD</b>（オンデマンド）と呼ばれます。'],
        on: SV_C.join(' '), pre: function (a) { svPaint(a, 0); }, wait: 3600 }),
      svStep({ k: ['h2', 'ad'], say: '広告視聴者は、見た時間ごとにお金を生みます：<b>視聴時間 × 1時間あたりの広告枠 × フィルレート × CPM ÷ 1,000</b>。',
        h: '広告のメーター', li: ['<b>フィルレート</b>：実際に売れた広告枠の割合。売れ残った枠は何も生みません。', '<b>CPM</b>：広告1,000回表示あたりの価格。ターゲットを絞った視聴者層ほどCPMが高くなります。'],
        on: SV_C.join(' ') + ' mdc-sv-form', pre: function (a) { svPaint(a, 0); a.text('mdc-sv-form', '広告収入 ＝ 視聴時間 × 1時間あたりの枠 × フィルレート × CPM ÷ 1,000'); } }),
      svStep({ k: ['ad2', 'arpu'], say: f('スタンダード：{0} × {1} × {2}% × ¥{3} ÷ 1,000 = 広告<b>¥{4}</b>、つまり<b>ARPU</b>は¥{5} + ¥{4} = <b>¥{6}</b>です。', SV[1][2], SV[1][3], SV[1][4], num(SV[1][5]), svAd(SV[1]), SV[1][1], num(svArpu(SV[1]))),
        h: 'ARPU', li: ['<b>ARPU</b>＝ユーザー1人・1か月あたりの平均収益。', f('広告付きプランは¥{0}、プレミアムは¥{1}。安いものの、料金の差ほどは下がりません。', num(svArpu(SV[1])), num(svArpu(SV[0])))],
        on: SV_C.join(' ') + ' mdc-sv-form', pre: function (a) { svPaint(a, 1); a.text('mdc-sv-form', f('スタンダード：{0}時間 × {1} × {2}% × ¥{3} ÷ 1,000 = <b>¥{4}</b>', SV[1][2], SV[1][3], SV[1][4], num(SV[1][5]), svAd(SV[1]))); }, fx: function (a) { a.flash('mdc-sv-t1'); } }),
      svStep({ k: ['ad', 'arpu'], say: f('無料ユーザーは視聴時間が短く、売れる枠も少なくなります：{0} × {1} × {2}% × ¥{3} ÷ 1,000 = 月<b>¥{4}</b>。', SV[2][2], SV[2][3], SV[2][4], num(SV[2][5]), svAd(SV[2])),
        h: '無料プラン', li: ['1時間あたりの広告は多いものの、CPMとフィルレートは低めです。', '広告が多すぎると視聴者が離れます。<b>広告量</b>はトレードオフです。'],
        on: SV_C.join(' ') + ' mdc-sv-form', pre: function (a) { svPaint(a, 1); a.text('mdc-sv-form', f('無料：{0}時間 × {1} × {2}% × ¥{3} ÷ 1,000 = <b>¥{4}</b>', SV[2][2], SV[2][3], SV[2][4], num(SV[2][5]), svAd(SV[2]))); }, fx: function (a) { a.flash('mdc-sv-t2'); } }),
      svStep({ k: ['h3', 'life'], say: f('次は<b>解約率</b>：毎月やめるユーザーの割合です。解約率{0}%なら、ユーザーは平均で1 ÷ {0}% = <b>{1}か月</b>続きます。', SV[0][6], 100 / SV[0][6]),
        h: '解約率', li: [f('プレミアム {0}%・スタンダード {1}%・無料 {2}%（月）。', SV[0][6], SV[1][6], SV[2][6]), '安いプランには、やめやすい人が集まります。'],
        on: SV_C.join(' '), pre: function (a) { svPaint(a, 2); } }),
      svStep({ k: ['ltv'], say: f('<b>生涯収益</b> ＝ ARPU ÷ 解約率。プレミアム：¥{0} ÷ {1}% = <b>¥{2}</b>。スタンダード：¥{3}。無料：¥{4}。', num(SV[0][1]), SV[0][6], num(svLife(SV[0])), num(svLife(SV[1])), num(svLife(SV[2]))),
        h: 'ユーザー1人の価値', li: ['ここではプレミアム会員の価値は、広告付きプラン会員の約2倍です。', 'ユーザー獲得にかかる費用（獲得コスト）と比べましょう。'],
        on: SV_C.join(' ') + ' ' + SV_LIFE, pre: function (a) { svPaint(a, 2); }, wait: 4000 }),
      svStep({ k: ['h4', 'mix'], say: f('では、なぜ安いプランを用意するのでしょう。リーチです。無料ユーザー{0}k人でも月<b>¥{1}m</b>を上乗せし、一部は後で有料プランに移ります。', num(SV[2][7]), svMonth(SV[2])),
        h: '広い入り口', li: [f('月間収益：¥{0}m + ¥{1}m + ¥{2}m = <b>¥{3}m</b>。', svMonth(SV[0]), svMonth(SV[1]), svMonth(SV[2]), SV_MTOT), '¥1,500は決して払わない価格に敏感な視聴者も、お金をもたらします。'],
        on: SV_C.join(' ') + ' ' + SV_LIFE + ' ' + SV_K.join(' '), pre: function (a) { svPaint(a, 2); } }),
      svStep({ k: ['ltv', 'mix'], say: 'リスクは<b>カニバリゼーション</b>です。プレミアム会員が広告付きプランに移ると、1人あたりの収益が下がります。',
        h: 'カニバリゼーション', li: [f('プレミアム会員が1人移るごとに、月¥{0} − ¥{1} = ¥{2}を失います。', num(svArpu(SV[0])), num(svArpu(SV[1])), num(svArpu(SV[0]) - svArpu(SV[1]))), '新規登録だけでなく、プラン間のアップグレードとダウングレードを追いましょう。'],
        on: SV_C.join(' ') + ' ' + SV_LIFE + ' ' + SV_K.join(' '), pre: function (a) { svPaint(a, 2); }, fx: function (a) { a.flash('mdc-sv-t0'); } }),
      svStep({ k: ['life', 'ltv', 'mix'], say: '教訓：どのプランも<b>ARPUと解約率をセットで</b>評価し、ユーザーのプラン間の移動を見ることです。',
        h: 'まとめ', li: ['ARPUは「いくら」を、解約率は「どれだけの期間」を教えてくれます。', '広告付きプランは、視聴1時間ごとに回る2つ目のメーターを加えます。'],
        on: SV_C.join(' ') + ' ' + SV_LIFE + ' ' + SV_K.join(' ') + ' mdc-sv-moral', pre: function (a) { svPaint(a, 2); }, wait: 4000 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-revenue-models': {
      facts: [['SVOD', '定額制動画配信：カタログに月額料金を払う'], ['AVOD', '広告型動画配信：視聴者は無料'],
        ['TVOD / EST', '作品ごとの支払い：短期間のレンタル、または購入して保持'], ['CPM', 'コスト・パー・ミル：広告主が広告1,000回表示に払う金額'],
        ['ロイヤリティ', 'ライセンシーの売上の一定割合を権利者に払うもの']],
      pitfalls: ['IPを1つのメーターだけで判断する。配信でそこそこのヒットでも、ライセンスやグッズで大きく稼ぐことがあります。',
        'ライセンス料をただのお金と考える。独占ライセンスは、その市場で自社サービスを妨げることがあります。',
        '広告収入がフィルレートに左右されることを忘れる。売れ残った枠は何も生みません。'],
      uses: ['新しいシリーズや映画の事業計画を作る。', 'サービスに広告付きプランやレンタルストアを加えるか決める。'],
      interview: [{ q: 'スタジオがヒット番組を手元に置かず、競合のプラットフォームにライセンスするのはなぜでしょう？', a: 'ライセンスは追加費用がほとんどかからずに固定の使用料をもたらし、スタジオが自力では届かない視聴者に届きます。代わりに、顧客との関係、視聴データ、そしてその市場での独占権を手放す可能性があります。' }]
    },
    'me-value-chain': {
      facts: [['IP', '知的財産：物語、キャラクター、音楽、アートワークに関する権利'], ['カタログ / ライブラリー', '会社が権利を持つ全作品。古い作品は何十年も稼ぐ'],
        ['償却', 'コンテンツの費用を、見られると見込まれる期間に配分すること'], ['B2B2C', '通信会社のセット販売など、ユーザー数に応じて支払うパートナーを通じて売ること']],
      pitfalls: ['ヒット作を作ったスタジオがもうかると思い込む。多くは固定の制作費を受け取っただけで、何も持っていません。',
        'アプリ内のすべての支払いから差し引かれる、決済やアプリストアの手数料を無視する。',
        '大型オリジナルを一度に費用計上する。償却で配分されるので、利益が出る時期が変わります。'],
      uses: ['メディア企業の年次報告書を読み、利益率がどこから来るかを見つける。', '制作開始前に、どの権利を誰が持つか交渉する。'],
      interview: [{ q: '配信サービスはなぜオリジナルに多額を使うのですか？', a: 'ライセンス作品は契約が終わると引き揚げられたり、競合にライセンスされたりします。オリジナルは最初の費用は高いものの、権利、独占性、長期的なライブラリーの価値がプラットフォームに残ります。' }]
    },
    'me-sub-vs-ads': {
      facts: [['ARPU', 'ユーザー1人・1か月あたりの平均収益'], ['解約率', '1か月に解約する会員の割合'],
        ['フィルレート', '販売可能な広告枠のうち、実際に売れた割合'], ['広告量', '視聴1時間あたりの広告の分数'],
        ['生涯収益', 'ARPU ÷ 月次解約率。利益率をかけると顧客生涯価値（LTV）になる']],
      pitfalls: ['プランを価格だけで比べる。広告付きプランのARPUには広告収入が含まれます。',
        '収益を上げようと広告量を増やし、視聴者に離れられる。',
        'ダウングレードを無視する。新しい広告付きプランが既存会員を下のプランに引き寄せることがあります。'],
      uses: ['新しいプランの価格を決める。', '広告営業チームの目標（フィルレート、CPM）を決める。'],
      interview: [{ q: '安い広告付きプランはARPUが低くなります。始める価値があるかどうか、どう判断しますか？', a: '新たに来るユーザー数、広告を含めたARPU、解約率を見積もり、そこからダウングレードする既存会員で失う収益を差し引きます。正味の生涯収益が増え、広告事業が枠を埋められるなら始めます。' }]
    }
  });
})();

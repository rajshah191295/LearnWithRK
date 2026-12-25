/* Supply Chain Management track: Foundations (core) lessons: how supply chains make money, the SCOR view, the bullwhip effect.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with scmc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="scmc-li' + (c ? ' scmc-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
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
  /* one lesson's stage kit: every id is scmc-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'scmc-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      /* a bar anchored at its bottom edge (y = bottom), so a height change grows it upwards */
      bar: function (k, x, bottom, w, h, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, 0, o.html || '', { w: w, h: h, style: 'top:auto;bottom:' + (450 - bottom) + 'px;' + (o.style || ''), cls: 'scmc-bar ' + (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral scmc-moral hidden' }); },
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
      },
      h: function (a, k, px) { a.css(id(k), 'height', px + 'px'); }
    };
  };
  var S = [];

  /* ======================= 1. How supply chains make (and save) money ======================= */
  var N1 = notes('scm-money', [
    ['h', '# サプライチェーンとは'],
    ['chain', 'サプライヤー → 工場 → DC → 小売 → 顧客'],
    ['flows', 'モノは下流へ。注文、データ、現金は上流へ戻る'],
    ['b1', ''],
    ['h2', '# Kumoキッチンウェア、1年間（¥ million）'],
    ['pl', '売上 12,000 · 売上原価 8,400 · 粗利率 30%'],
    ['inv', '在庫 2,100 = 91日分（DIO）'],
    ['c2c', 'キャッシュ・コンバージョン・サイクル = DIO + DSO − DPO = 91 + 55 − 52 = 94日'],
    ['hold', '在庫の保有コストは年に価値の約20%'],
    ['b2', ''],
    ['h3', '# 三角形'],
    ['tri', 'サービス水準 · コスト · 在庫：1つを動かすと他も動く'],
    ['b3', ''],
    ['h4', '# てこ'],
    ['lever', '在庫を30日減らすと690が浮き、年138を節約']
  ]);
  /* Kumo Kitchenware (fictional), one year, ¥ million */
  var M_REV = 12000, M_COGS = 8400, M_INV = 2100, M_AR = 1800, M_AP = 1200;
  var M_GM = M_REV - M_COGS, M_GMP = Math.round(100 * M_GM / M_REV);
  var M_DIO = Math.round(365 * M_INV / M_COGS), M_DSO = Math.round(365 * M_AR / M_REV), M_DPO = Math.round(365 * M_AP / M_COGS);
  var M_C2C = M_DIO + M_DSO - M_DPO;
  var M_HOLD = [['資本コスト', 8], ['保管と荷役', 5], ['陳腐化', 4], ['保険と損失', 3]];
  var M_HP = sum(M_HOLD.map(function (r) { return r[1]; })), M_HY = M_INV * M_HP / 100;
  var M_CUT = 30, M_FREE = Math.round(M_COGS * M_CUT / 365), M_SAVE = Math.round(M_FREE * M_HP / 100), M_C2C2 = M_C2C - M_CUT;
  if (M_GMP !== 30 || M_DIO !== 91 || M_DSO !== 55 || M_DPO !== 52 || M_C2C !== 94 || M_HP !== 20 || M_HY !== 420 ||
    M_FREE !== 690 || M_SAVE !== 138 || M_C2C2 !== 64) throw new Error('scm-money: data drifted');
  var km = kit('m');
  var M_NODE = [['🏭', 'サプライヤー', '鋼材、塗料'], ['⚙️', '工場', 'Kumo、新潟'], ['🏬', 'DC', '埼玉'], ['🛒', '小売', '店舗、オンライン'], ['🙂', '顧客', 'フライパンを買う']];
  var M_NX = [14, 174, 334, 494, 654], M_NW = 132;
  /* cash timeline: days 0..160 → x 70..730 */
  var mX = function (d) { return Math.round(70 + d * 660 / 160); };
  var mSpan = function (k, d0, d1, y, label, tone) {
    return km.box(k, mX(d0), y, '<span>' + label + '</span>', { w: mX(d1) - mX(d0), h: 26, cls: 'scmc-span ' + tone });
  };
  var M_TL = 'tlh axis t0 t1 t2 t3 sp0 sp1 sp2 gap';
  var mTimeline = function (a, dio) {
    a.css(km.id('sp0'), 'width', (mX(dio) - mX(0)) + 'px');
    a.move(km.id('sp1'), mX(dio), 262); a.move(km.id('t2'), mX(dio) - 50, 330);
    a.move(km.id('t3'), mX(dio + M_DSO) - 50, 330);
    a.move(km.id('gap'), mX(M_DPO), 298); a.css(km.id('gap'), 'width', (mX(dio + M_DSO) - mX(M_DPO)) + 'px');
    a.text(km.id('t2'), '第 ' + dio + '日目<br>販売');
    a.text(km.id('t3'), '第 ' + (dio + M_DSO) + '日目<br>入金');
    a.text(km.id('gap'), '<span>現金ギャップ ' + (dio + M_DSO - M_DPO) + '日</span>');
  };
  S.push({
    level: 'core', id: 'scm-money', title: 'サプライチェーンはどう稼ぎ（節約す）るか', pillar: 'ビジネス', file: 'money.md',
    tag: 'サプライチェーンは現金を在庫に変え、また現金に戻します。この循環が<b>速く安い</b>ほど、会社は稼げます。',
    code: N1.code,
    html: svg(
      [0, 1, 2, 3].map(function (k) { return km.wire('g' + k, 'M ' + (M_NX[k] + M_NW + 2) + ' 62 L ' + (M_NX[k + 1] - 4) + ' 62', { cls: 'scmc-wb' }); }).join('') +
      km.wire('cash', 'M 720 112 C 720 150 690 150 600 150 L 160 150 C 90 150 80 150 80 114', { cls: 'scmc-wg' })) +
      M_NODE.map(function (n, k) { return km.box('n' + k, M_NX[k], 26, '<span class="scmc-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: M_NW, h: 84, cls: 'scmc-node blue' }); }).join('') +
      km.box('lg', 250, 156, 'モノは右へ · 注文と現金は戻る', { w: 300, cls: 'scmc-cap scmc-c' }) +
      km.box('pl', 20, 190, hd('Kumoキッチンウェア · 1年間（¥ million）') + fld('売上', num(M_REV)) + fld('売上原価', num(M_COGS)) + fld('粗利', num(M_GM) + ' · ' + M_GMP + '%'), { w: 370, cls: 'card blue scmc-card' }) +
      km.box('inv', 410, 190, hd('棚の上の在庫') + fld('在庫（¥ million）', num(M_INV)) + fld('在庫日数（DIO）', M_DIO + '日') + li('DIO = 在庫 ÷ 売上原価 × 365'), { w: 370, cls: 'card amber scmc-card' }) +
      km.box('tlh', mX(0), 182, 'フライパン1個の現金の旅（日数）', { w: 400, cls: 'scmc-cap' }) +
      km.box('axis', mX(0), 250, '', { w: mX(160) - mX(0), h: 2, cls: 'scmc-tl' }) +
      km.box('t0', mX(0) - 50, 330, '0日目<br>入荷', { w: 100, cls: 'scmc-ax scmc-c' }) +
      km.box('t1', mX(M_DPO) + 8, 216, '第 ' + M_DPO + '日目：仕入先へ支払い', { w: 180, cls: 'scmc-ax' }) +
      km.box('t2', mX(M_DIO) - 50, 330, '', { w: 100, cls: 'scmc-ax scmc-c' }) +
      km.box('t3', mX(M_DIO + M_DSO) - 50, 330, '', { w: 100, cls: 'scmc-ax scmc-c' }) +
      mSpan('sp0', 0, M_DIO, 262, '在庫 · DIO ' + M_DIO, 'amber') +
      mSpan('sp1', M_DIO, M_DIO + M_DSO, 262, '顧客の未払い · DSO ' + M_DSO, 'blue') +
      mSpan('sp2', 0, M_DPO, 210, '仕入先への未払い · DPO ' + M_DPO, 'green') +
      km.box('gap', mX(M_DPO), 298, '', { w: mX(M_DIO + M_DSO) - mX(M_DPO), h: 26, cls: 'scmc-span red' }) +
      km.box('hold', 20, 190, hd('保有コスト： ' + M_HP + '%（在庫額に対し年）') + M_HOLD.map(function (r) { return fld(r[0], r[1] + '%'); }).join('') +
        fld('在庫¥2,100 millionに対し', '¥' + num(M_HY) + ' million'), { w: 400, cls: 'card red scmc-card' }) +
      km.box('hnote', 440, 200, li('在庫は問題も隠します。遅いサプライヤー、外れた予測、遅いラインも、棚が埋まっている間は問題なく見えます。'), { w: 340, cls: 'scmc-card' }) +
      km.box('v0', 330, 180, '<b>サービス</b><small>正しい品を時間通りに</small>', { w: 140, h: 64, cls: 'scmc-node green' }) +
      km.box('v1', 120, 320, '<b>コスト</b><small>作る、買う、運ぶ</small>', { w: 140, h: 64, cls: 'scmc-node purple' }) +
      km.box('v2', 540, 320, '<b>在庫</b><small>棚の上の現金</small>', { w: 140, h: 64, cls: 'scmc-node amber' }) +
      svg(km.wire('e0', 'M 330 230 L 240 318', { marker: 'none', cls: 'scmc-wl' }) + km.wire('e1', 'M 470 230 L 560 318', { marker: 'none', cls: 'scmc-wl' }) + km.wire('e2', 'M 262 352 L 538 352', { marker: 'none', cls: 'scmc-wl' })) +
      km.box('tri', 290, 268, 'サービスを上げるには、たいてい在庫かコストが増える', { w: 220, cls: 'scmc-cap scmc-c' }) +
      km.box('lev', 20, 30, hd('てこ：同じサービスで在庫を30日削減') + '<div class="scmc-row">' + fld('一度に浮く現金（¥ million）', num(M_FREE)) + fld('年間の保有コスト削減', num(M_SAVE)) + fld('キャッシュ・サイクル', M_C2C + ' → ' + M_C2C2 + '日') + '</div>', { w: 760, cls: 'card green scmc-card' }) +
      km.moral('同じサービスで在庫を減らす = 現金と利益'),
    steps: [
      { line: N1.at('h', 'chain'), say: '<b>サプライチェーン</b>とは、原材料から顧客までの全ての段階です。サプライヤー、工場、物流センター（DC）、小売。', run: function (a) {
        km.paint(a, seq('n', 5)); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), '', 'scmc-on');
      }, wait: 3600 },
      { line: N1.at('flows'), say: 'モノはチェーンを<b>下流</b>へ流れます。注文、データ、現金は<b>上流</b>へ戻ります。サプライチェーン管理（SCM）はこの3つの流れを動かします。', run: function (a) {
        km.paint(a, seq('n', 5) + ' lg'); km.wires(a, 'g0 g1 g2 g3 cash'); km.mark(a, seq('n', 5), '', 'scmc-on');
        a.send(km.id('n4'), km.id('n0'), '¥');
      }, wait: 3600 },
      { line: N1.at('h2', 'pl'), say: 'Kumoキッチンウェア（架空のフライパンメーカー）の年間売上は<b>¥12,000 million</b>。売上原価は¥8,400 millionなので、粗利率は<b>30%</b>です。', run: function (a) {
        km.paint(a, seq('n', 5) + ' pl'); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), 'n1', 'scmc-on');
      }, wait: 3800 },
      { line: N1.at('inv'), say: 'しかし¥2,100 millionが<b>在庫</b>として棚にあります。<b>91日</b>分です。会社が使えない現金です。', run: function (a) {
        km.paint(a, seq('n', 5) + ' pl inv'); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), 'n2', 'scmc-on');
      }, wait: 3800 },
      { line: N1.at('c2c'), say: 'フライパン1個を追います。Kumoは52日目に仕入先へ払い、91日目に売り、146日目に入金されます。<b>キャッシュ・コンバージョン・サイクル</b>は94日です。', run: function (a) {
        km.paint(a, seq('n', 5) + ' ' + M_TL); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), '', 'scmc-on'); mTimeline(a, M_DIO);
      }, wait: 4200 },
      { line: N1.at('hold'), say: '在庫は持つだけでもお金がかかります。資本、場所、陳腐化、保険。<b>年に約20%</b>、ここでは¥420 millionです。', run: function (a) {
        km.paint(a, seq('n', 5) + ' hold hnote'); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), 'n2', 'scmc-on');
      }, wait: 4000 },
      { line: N1.at('h3', 'tri'), say: 'どのサプライチェーンも<b>サービス</b>、<b>コスト</b>、<b>在庫</b>の3つをトレードオフしています。1つを良くすると、たいてい他で払います。', run: function (a) {
        km.paint(a, 'v0 v1 v2 tri'); km.wires(a, 'e0 e1 e2'); km.mark(a, 'v0 v1 v2', '', 'scmc-on');
      }, wait: 3800 },
      { line: N1.at('h4', 'lever'), say: '優れたSCMは三角形全体を動かします。同じサービスで在庫を30日減らせば、Kumoは<b>¥690 million</b>を一度に生み出し、毎年<b>¥138 million</b>を節約します。', run: function (a) {
        km.paint(a, 'lev ' + M_TL); km.wires(a, ''); km.mark(a, seq('n', 5), '', 'scmc-on'); mTimeline(a, M_DIO - M_CUT);
        a.flash(km.id('sp0'));
      }, wait: 4400 },
      { line: N1.at('lever'), say: 'だからサプライチェーンは経営会議の議題になります。同じ売上で<b>寝ている現金が少なくなる</b>からです。', run: function (a) {
        km.paint(a, 'lev ' + M_TL + ' moral'); km.wires(a, ''); km.mark(a, seq('n', 5), '', 'scmc-on'); mTimeline(a, M_DIO - M_CUT);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The SCOR view ======================= */
  var N2 = notes('scm-scor', [
    ['h', '# SCOR：サプライチェーン業務の共通地図'],
    ['plan', '計画（Plan）：チェーン全体の需要と供給を合わせる'],
    ['source', '調達（Source）：材料とサービスを買い、サプライヤーを管理'],
    ['make', '生産（Make）：材料を製品に変える'],
    ['deliver', '配送（Deliver）：受注、保管、出荷、請求'],
    ['return', '返品（Return）：製品を引き取る：修理、再生、リサイクル'],
    ['b1', ''],
    ['h2', '# チェーンのチェーン'],
    ['link', '自社の配送は顧客の調達'],
    ['b2', ''],
    ['h3', '# 新しい版（SCOR Digital Standard）'],
    ['ds', 'Orchestrate, Plan, Order, Source, Transform, Fulfill, Return'],
    ['b3', ''],
    ['h4', '# 使いどころ'],
    ['use', 'まずプロセスを特定し、次にKPIと対策を選ぶ']
  ]);
  /* Kumo, one month: forecast, capacity, supplier and customer OTIF, returns */
  var C_FC = 10000, C_CAP = 10400, C_SOTIF = 94, C_COTIF = 96, C_RETP = 2;
  var C_UTIL = Math.round(100 * C_FC / C_CAP), C_RET = C_FC * C_RETP / 100;
  if (C_UTIL !== 96 || C_RET !== 200) throw new Error('scm-scor: data drifted');
  var ks = kit('s');
  var C_NODE = [['🏭', 'サプライヤー'], ['⚙️', 'Kumo工場'], ['🏬', 'Kumo DC'], ['🛒', '小売']];
  var C_X = [30, 220, 410, 600], C_W = 170, C_Y = 150;
  /* process boxes: [key, name, x, w, tone, detail] */
  var C_P = [
    ['source', '調達', 220, 'amber', '鋼材と塗料を3社から購入', 'サプライヤーOTIF ' + C_SOTIF + '%'],
    ['make', '生産', 220, 'purple', '2ラインでプレス、塗装、梱包', '計画 ' + num(C_FC) + ' / ' + num(C_CAP) + ' = ' + C_UTIL + '% の負荷'],
    ['deliver', '配送', 410, 'green', '小売120社の注文をピッキングして出荷', '顧客OTIF ' + C_COTIF + '%'],
    ['return', '返品', 600, 'red', C_RETP + '% が戻る：修理、再販、リサイクル', num(C_RET) + ' 個／月']
  ];
  var cCard = function (k) {
    var p = C_P[k];
    return ks.box('p' + k, [30, 230, 430, 590][k], 280, hd(p[1]) + li(p[4]) + li('<b>' + p[5] + '</b>'), { w: [190, 190, 150, 190][k], cls: 'card scmc-card ' + p[3] });
  };
  var C_ALL = seq('n', 4);
  S.push({
    level: 'core', id: 'scm-scor', title: 'SCORの視点：計画・調達・生産・配送・返品', pillar: 'モデル', file: 'scor.md',
    tag: 'SCORモデルはどの会社にも同じ<b>5つの箱</b>を与えるので、問題に名前を付けて比べられます。',
    code: N2.code,
    html: svg(
      [0, 1, 2].map(function (k) { return ks.wire('f' + k, 'M ' + (C_X[k] + C_W + 2) + ' 180 L ' + (C_X[k + 1] - 4) + ' 180', { cls: 'scmc-wb' }); }).join('') +
      ks.wire('ret', 'M 685 222 C 685 262 600 262 500 262 L 200 262 C 120 262 115 250 115 226', { cls: 'scmc-wr' }) +
      [0, 1, 2, 3].map(function (k) { return ks.wire('pl' + k, 'M ' + (C_X[k] + C_W / 2) + ' 94 L ' + (C_X[k] + C_W / 2) + ' 146', { cls: 'scmc-wp scmc-thin' }); }).join('')) +
      ks.box('plan', 30, 30, '<b>PLAN</b> · 予測 ' + num(C_FC) + ' 個／月、生産能力 ' + num(C_CAP), { w: 740, h: 60, cls: 'scmc-zone blue' }) +
      C_NODE.map(function (n, k) { return ks.box('n' + k, C_X[k], C_Y, '<span class="scmc-ico">' + n[0] + '</span><b>' + n[1] + '</b>', { w: C_W, h: 70, cls: 'scmc-node gray' }); }).join('') +
      C_P.map(function (p, k) { return ks.box('t' + k, [215, 215, 410, 600][k] + (k === 1 ? 88 : 0), 116, p[1], { w: k === 1 ? 82 : 86, cls: 'scmc-tag ' + p[3] }); }).join('') +
      [0, 1, 2, 3].map(cCard).join('') +
      ks.box('cc', 30, 280, hd('チェーンのチェーン') + li('Kumoの<b>配送</b>は小売の<b>調達</b>です。サプライヤーにも独自の計画、調達、生産、配送があります。'), { w: 360, cls: 'card blue scmc-card' }) +
      ks.box('ds', 410, 280, hd('SCOR Digital Standard') + li('新しい版（ASCM）：<b>Orchestrate, Plan, Order, Source, Transform, Fulfill, Return</b>。考え方は同じで、箱が細かい。'), { w: 360, cls: 'card purple scmc-card' }) +
      ks.moral('まず箱を特定し、次にKPI、それから対策'),
    steps: [
      { line: N2.at('h'), say: 'Kumoのチェーンには4者がいます。SCOR（業界団体ASCMのモデル）は業務を<b>5つのプロセス</b>に分けます。', run: function (a) {
        ks.paint(a, C_ALL); ks.wires(a, 'f0 f1 f2'); ks.mark(a, C_ALL, '', 'scmc-on');
      }, wait: 3400 },
      { line: N2.at('plan'), say: '<b>計画</b>が上にあり、チェーン全体の需要（10,000個）と供給（生産能力10,400）を合わせます。', run: function (a) {
        ks.paint(a, C_ALL + ' plan'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, '', 'scmc-on'); ks.mark(a, 'plan', 'plan', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('source'), say: '<b>調達</b>は材料を買い、サプライヤーを管理します。KPIの1つはサプライヤーの納期・数量遵守率（OTIF）<b>94%</b>です。', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 p0'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n0 n1', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
        a.send(ks.id('n0'), ks.id('n1'), '鋼材');
      }, wait: 3800 },
      { line: N2.at('make'), say: '<b>生産</b>は材料をフライパンに変えます。計画はラインを能力の<b>96%</b>まで使います。', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 p0 p1'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n1', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3600 },
      { line: N2.at('deliver'), say: '<b>配送</b>は受注、保管、ピッキング、出荷を担います。小売の<b>96%</b>の注文が時間通り全数届きます。', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 p0 p1 p2'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n2 n3', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
        a.send(ks.id('n2'), ks.id('n3'), 'フライパン');
      }, wait: 3800 },
      { line: N2.at('return'), say: '<b>返品</b>は逆向きに流れます。フライパンの2%（月<b>200</b>個）が戻り、修理、再販、リサイクルされます。', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 p0 p1 p2 p3'); ks.wires(a, 'f0 f1 f2 ret pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n3 n0', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('h2', 'link'), say: '各社がそれぞれ5つの箱を回しています。Kumoの<b>配送</b>は小売の<b>調達</b>。チェーンのチェーンです。', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 cc'); ks.wires(a, 'f0 f1 f2 ret'); ks.mark(a, C_ALL, 'n2 n3', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('h3', 'ds'), say: '新しい<b>SCOR Digital Standard</b>は業務をより細かく分けますが、考え方は同じです。共通の業務に共通の名前を。', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 cc ds'); ks.wires(a, 'f0 f1 f2 ret'); ks.mark(a, C_ALL, '', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('h4', 'use'), say: 'プロジェクトでは、まず<b>どの箱</b>が痛んでいるかを言います。「納品遅れ」の本当の原因は調達や計画かもしれません。', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 p0 p1 p2 p3 moral'); ks.wires(a, 'f0 f1 f2 ret pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, '', 'scmc-on'); ks.mark(a, 'plan', 'plan', 'scmc-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The bullwhip effect ======================= */
  var N3 = notes('scm-bullwhip', [
    ['h', '# ブルウィップ効果'],
    ['what', '消費者の需要の小さな変化が、上流で大きな振れになる'],
    ['b1', ''],
    ['h2', '# 各プレーヤーのルール'],
    ['rule', '発注 = 見えた需要 + 直近の変化の半分（在庫を戻すため）'],
    ['shop', '消費者：週100個、5週目から120個（+20%）'],
    ['store', '店舗の発注は130でピーク（+30%）'],
    ['whole', '卸の発注は145でピーク、その後落ち込む'],
    ['fact', '工場の計画は168でピーク（+68%）、その後100へ'],
    ['b2', ''],
    ['h3', '# 4つの原因'],
    ['c1', '- 実売ではなく注文から予測する'],
    ['c2', '- まとめ発注（月に1回の大口）'],
    ['c3', '- 値引き販促（先買いして、その後ゼロ）'],
    ['c4', '- 欠品時の水増し発注（配給時に多めに注文）'],
    ['b3', ''],
    ['h4', '# 対策'],
    ['cure', '販売データ（POS）共有、小口多頻度発注、安定価格、公平な割当']
  ]);
  /* shopper demand, weeks 1-10, and the ordering rule: order_t = seen_t + 0.5 × (seen_t − seen_{t−1}) */
  var B_SHOP = [100, 100, 100, 100, 120, 120, 120, 120, 120, 120], B_K = 0.5;
  var bOrders = function (seen) { return seen.map(function (v, t) { return v + B_K * (v - (t ? seen[t - 1] : v)); }); };
  var B_ROWS = [B_SHOP];
  for (var bt = 0; bt < 3; bt++) B_ROWS.push(bOrders(B_ROWS[bt]));
  var B_PEAK = B_ROWS.map(function (r) { return Math.max.apply(null, r); });
  var B_LOW = B_ROWS.map(function (r) { return Math.min.apply(null, r.slice(4)); });
  var B_PCT = B_PEAK.map(function (p) { return Math.round(p - 100); });
  var B_NEXT = Math.max.apply(null, bOrders(B_ROWS[3]));
  if (B_PEAK.join() !== '120,130,145,167.5' || B_PCT.join() !== '20,30,45,68' || B_LOW[3] !== 100 || Math.round(B_NEXT) !== 201) throw new Error('scm-bullwhip: data drifted');
  var kb = kit('b');
  var B_NAME = [['🙂', '消費者の購入'], ['🛒', '店舗の発注'], ['📦', '卸の発注'], ['⚙️', '工場の計画']];
  var B_TONE = ['green', 'blue', 'amber', 'red'];
  var B_Y0 = 22, B_RH = 88, B_BX = 168, B_BW = 34, B_GAP = 10;
  var bH = function (v) { return Math.round((v - 40) * 0.6); };   /* axis starts at 40 units: 100 → 36 px, 168 → 77 px */
  var bBottom = function (r) { return B_Y0 + B_RH * r + 74; };
  var bBars = function (r) {
    return B_ROWS[r].map(function (v, t) { return kb.bar('r' + r + 'b' + t, B_BX + t * (B_BW + B_GAP), bBottom(r), B_BW, bH(v), { cls: B_TONE[r] }); }).join('');
  };
  var bIds = function (r) { return seq('r' + r + 'b', 10) + ' lab' + r + ' base' + r; };
  /* set row r bars to the values in vals */
  var bSet = function (a, r, vals) { vals.forEach(function (v, t) { kb.h(a, 'r' + r + 'b' + t, bH(v)); }); };
  var bReset = function (a) { bSet(a, 3, B_ROWS[3]); a.text(kb.id('pk3'), 'ピーク <b>+' + B_PCT[3] + '%</b>'); };
  S.push({
    level: 'core', id: 'scm-bullwhip', title: 'ブルウィップ効果', pillar: 'ダイナミクス', file: 'bullwhip.md',
    tag: 'レジでの<b>20%増</b>が工場では<b>68%の振れ</b>になります。各プレーヤーが自分に見える注文に反応するからです。',
    code: N3.code,
    html: B_NAME.map(function (n, r) {
      return kb.box('lab' + r, 14, B_Y0 + B_RH * r + 20, '<span class="scmc-ico">' + n[0] + '</span> <b>' + n[1] + '</b>', { w: 146, cls: 'scmc-blab' }) +
        kb.box('base' + r, B_BX - 4, bBottom(r), '', { w: 10 * (B_BW + B_GAP), h: 2, cls: 'scmc-tl' }) + bBars(r) +
        kb.box('pk' + r, 620, B_Y0 + B_RH * r + 24, 'ピーク <b>+' + B_PCT[r] + '%</b>', { w: 160, cls: 'scmc-tag ' + B_TONE[r] });
    }).join('') +
      kb.box('wk', B_BX, 4, '1 → 10週 · 週あたりの個数（軸は40から）', { w: 440, cls: 'scmc-ax' }) +
      kb.box('cause', 168, 200, hd('なぜ起きるか') + li('実売ではなく<b>注文から予測</b>する') + li('<b>まとめ発注</b>：月に1回の大口注文') +
        li('<b>値引き販促</b>：先買いして、その後ゼロ') + li('<b>欠品時の水増し</b>：配給時に多めに注文'), { w: 440, cls: 'card red scmc-card' }) +
      kb.box('cure', 168, 200, hd('対策') + li('<b>POS（販売時点）データ</b>を全段階で共有', 'ok') + li('<b>小口・多頻度</b>の発注', 'ok') +
        li('大幅な販促ではなく<b>安定した価格</b>', 'ok') + li('欠品時は過去の販売実績で<b>公平に割当</b>', 'ok'), { w: 440, cls: 'card green scmc-card' }) +
      kb.moral('実需を共有しないと、各段階がノイズを増幅する'),
    steps: [
      { line: N3.at('h', 'what'), say: '4者が注文をチェーンの上流へ渡します。消費者の需要の1つの変化が、各者に何をもたらすかを見ましょう。', run: function (a) {
        kb.paint(a, 'lab0 lab1 lab2 lab3 base0 base1 base2 base3 wk'); bReset(a);
      }, wait: 3200 },
      { line: N3.at('shop'), say: '消費者は週に<b>100</b>個買います。5週目からは<b>120</b>個。安定した20%増です。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' lab1 lab2 lab3 base1 base2 base3 pk0'); bReset(a);
      }, wait: 3600 },
      { line: N3.at('h2', 'rule', 'store'), say: '店舗は売れた分<b>に変化の半分を足して</b>発注し、在庫を戻します。発注のピークは<b>130</b>です。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' lab2 lab3 base2 base3 pk0 pk1'); bReset(a);
      }, wait: 3800 },
      { line: N3.at('whole'), say: '卸に見えるのは店舗の注文だけで、消費者は見えません。同じルールで<b>145</b>を発注し、その後120を下回ります。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' ' + bIds(2) + ' lab3 base3 pk0 pk1 pk2'); bReset(a);
      }, wait: 3800 },
      { line: N3.at('fact'), say: '工場は<b>168</b>（+68%）を計画し、その後100に戻します。レジでの20%の変化が68%の振れになりました。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' ' + bIds(2) + ' ' + bIds(3) + ' pk0 pk1 pk2 pk3'); bReset(a); a.flash(kb.id('pk3'));
      }, wait: 4000 },
      { line: N3.at('fact'), say: 'さらに1段上、工場のサプライヤーには<b>+101%</b>に見えます。残業の後に遊休ライン、満杯の倉庫の後に欠品。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' ' + bIds(2) + ' ' + bIds(3) + ' pk0 pk1 pk2 pk3'); bReset(a);
      }, wait: 3800 },
      { line: N3.at('h3', 'c1', 'c2', 'c3', 'c4'), say: '古典的な原因は4つ。1つ目は今見たものです。各段階が実売ではなく<b>注文から予測</b>しています。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' lab3 base3 pk0 cause'); bReset(a);
      }, wait: 4200 },
      { line: N3.at('h4', 'cure'), say: '今度は工場が<b>消費者の販売データ</b>（POS）から計画します。振れは本当の+20%まで縮みます。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(3) + ' pk0 pk3 cure'); bSet(a, 3, B_SHOP); a.text(kb.id('pk3'), 'ピーク <b>+' + B_PCT[0] + '%</b>');
      }, wait: 4200 },
      { line: N3.at('cure'), say: 'ブルウィップは需要の問題ではなく<b>情報の問題</b>です。実需を共有すればチェーンは落ち着きます。', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(3) + ' pk0 pk3 cure moral'); bSet(a, 3, B_SHOP); a.text(kb.id('pk3'), 'ピーク <b>+' + B_PCT[0] + '%</b>');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-money': {
      facts: [
        ['DIO', '棚卸資産回転日数：在庫 ÷ 売上原価 × 365。'],
        ['DSO', '売上債権回転日数：売掛金 ÷ 売上 × 365。顧客が支払うまでの日数。'],
        ['DPO', '仕入債務回転日数：買掛金 ÷ 売上原価 × 365。仕入先に支払うまでの日数。'],
        ['キャッシュ・コンバージョン・サイクル', 'DIO + DSO − DPO：材料に支払ってから製品代金を受け取るまでの日数。'],
        ['保有コスト', '在庫を持つ年間コスト。価値の15–30%とされることが多い。']
      ],
      pitfalls: [
        '原因を直さずに在庫を減らす：サービスが落ち、在庫が戻ってくる。',
        'DPOを良くするために支払条件でサプライヤーを締め付ける：コストは価格や供給トラブルで戻ってくることが多い。',
        '在庫を個数だけで測る：財務や経営が見るのは現金の視点（金額と日数）。'
      ],
      uses: [
        '計画改善プロジェクトの投資対効果を示す：浮く現金と保有コストの削減。',
        '2つの工場や2年を、金額ではなく在庫日数で比べる。',
        '「在庫を多めに持てばいい」がタダではないことを営業に説明する。'
      ],
      interview: [
        { q: 'キャッシュ・コンバージョン・サイクルとは何で、なぜ重要ですか？', a: 'DIO + DSO − DPO：仕入先に払ってから顧客から回収するまで、現金が何日寝ているか。短いほど、同じ売上に必要な運転資本が少なくて済みます。' },
        { q: 'サプライチェーンがトレードオフする3つを挙げてください。', a: 'サービス水準、コスト、在庫です。より良い計画と情報があれば、1つを犠牲にせず3つ同時に改善できます。' }
      ]
    },
    'scm-scor': {
      facts: [
        ['SCOR', 'Supply Chain Operations Referenceモデル。業界団体ASCMが管理。'],
        ['計画 / 調達 / 生産 / 配送 / 返品', 'SCORの古典的な5つのプロセス。Enableは支えとなるルールとデータ。'],
        ['SCOR Digital Standard', '新しい版：Orchestrate、Plan、Order、Source、Transform、Fulfill、Return。'],
        ['OTIF', '納期通り・全数：約束の日に全明細そろって届いた注文の割合。'],
        ['リバースロジスティクス', '返品の流れ：回収、検品、再利用やリサイクル。']
      ],
      pitfalls: [
        'SCORをソフトウェア設計とみなす：共通の用語と指標の体系であり、システムではない。',
        '返品を忘れる：返品は数量の数%になることもあり、実際にお金がかかる。',
        '根本原因が計画や調達にあるのに、注文遅れを配送のせいにする。'
      ],
      uses: [
        'ワークショップの前に、顧客の現行プロセスを5つの箱に当てはめる。',
        'OTIFやキャッシュ・サイクルなどのKPIを同業他社と比べる。',
        '新しい組織設計で、どのプロセスを誰が持つかを合意する。'
      ],
      interview: [
        { q: 'SCORのプロセスは何ですか？', a: '計画、調達、生産、配送、返品と、支えとなるルールとデータのEnableです。新しいDigital StandardはOrchestrate、Plan、Order、Source、Transform、Fulfill、Returnを使います。' },
        { q: 'なぜサプライチェーンは「チェーンのチェーン」と呼ばれるのですか？', a: '各社が自社の計画、調達、生産、配送を回しています。ある会社の配送は次の会社の調達なので、問題や遅れがつながりに沿って伝わります。' }
      ]
    },
    'scm-bullwhip': {
      facts: [
        ['ブルウィップ効果', '最終需要が安定していても、チェーンを上るごとに注文の振れが大きくなること。'],
        ['POSデータ', '販売時点データ：消費者が店舗・日ごとに実際に買ったもの。'],
        ['VMI', 'ベンダー管理在庫：サプライヤーが顧客の在庫と販売を見て補充を決める。'],
        ['ビールゲーム', 'チームがブルウィップを体験する授業用シミュレーション（MIT発）。'],
        ['EDLP', 'エブリデー・ロー・プライス：大幅な販促ではなく安定した価格。需要がならされる。']
      ],
      pitfalls: [
        '注文の変化を全て実需のように扱って反応する。',
        '供給側に伝えずに大きな販促を行い、予測のせいにする。',
        'データを共有しても使わない：工場は受け取るだけでなく、POSから計画する必要がある。'
      ],
      uses: [
        '工場が残業と遊休の間で揺れる理由を経営に説明する。',
        '主要サプライヤーと販売データを共有する理由を示す。',
        '小売チェーンで発注頻度と販促ルールを決める。'
      ],
      interview: [
        { q: 'ブルウィップ効果の原因は何ですか？', a: '実需ではなく注文から予測すること、まとめ発注、値引き販促、欠品時の水増し発注です。長いリードタイムは4つ全てを悪化させます。' },
        { q: 'どう減らしますか？', a: '実需（POS）を全段階で共有し、小口で多頻度に発注し、価格を安定させ、リードタイムを短くし、欠品時は公平に割り当てます。' }
      ]
    }
  });
})();

/* Insurance track: Foundations lessons (level 'core'): risk pooling and premiums, life vs non-life,
 * and how an insurer makes money (the value chain).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by text (finder
 * throws if a line is missing). Every step paints its full end state (paint() shows exactly the listed items),
 * so a deep link or a jump lands on the same picture as playback. Every number on stage comes from the fixed
 * data below, with checks that throw if it drifts. Every class and id starts with isr1- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="isr1-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral isr1-moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('insurance core ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Risk pooling and premiums ======================= */
  var rpCode = [
    '# リスクの分散（プール）',
    '1 世帯：まれだが払いきれない損害',
    '多くの世帯：それぞれが小さく確実な額を払う',
    '',
    '# 予想損害額',
    '世帯数 × 確率 × 1 件の損害額',
    '純保険料 = 1 人あたりの予想損害額',
    '',
    '# 大数の法則',
    '小さなプール：結果が年ごとに大きく揺れる',
    '大きなプール：結果が平均の近くにとどまる',
    '',
    '# 保険料',
    '保険料 = 純保険料 + 経費 + マージン',
    'プールの資金で保険金、経費、小さな利益をまかなう',
    '',
    '# プールが崩れるとき',
    '逆選択：リスクの高い人ばかり加入する',
    'モラルハザード：保険に入ると注意が薄れる',
    '',
    '# まとめ',
    '不確実な大損害が、小さく確実な費用に変わる'
  ];
  var rpAt = finder('risk-pooling', rpCode);
  /* Hikari Town fire pool: 1,000 households, 1% yearly chance of a ¥3,000,000 fire */
  var RP = { hh: 1000, pct: 1, loss: 3000000, expense: 9000, margin: 3000 };
  var RP_FIRES = RP.hh * RP.pct / 100;
  var RP_EXP = RP_FIRES * RP.loss;
  var RP_PURE = RP_EXP / RP.hh;
  var RP_PREM = RP_PURE + RP.expense + RP.margin;
  var RP_POT = RP_PREM * RP.hh;
  /* eight years of fires: a pool of 10 households vs a pool of 1,000 */
  var RP_SMALL = [0, 1, 0, 0, 2, 0, 0, 0], RP_BIG = [9, 12, 10, 8, 11, 10, 9, 11];
  var RP_SMALL_COST = RP_SMALL.map(function (n) { return n * RP.loss / 10; });
  var RP_BIG_COST = RP_BIG.map(function (n) { return n * RP.loss / RP.hh; });
  if (RP_FIRES !== 10 || RP_EXP !== 30000000 || RP_PURE !== 30000 || RP_PREM !== 42000 || RP_POT !== 42000000 ||
    sum(RP_BIG) / RP_BIG.length !== 10 || Math.max.apply(null, RP_SMALL_COST) !== 600000 || Math.max.apply(null, RP_BIG_COST) !== 36000) throw new Error('risk-pooling: data');
  /* dot grid: 50 dots, each 20 households; fires hit 10 dots */
  var RP_DOTS = ids('isr1-a-d', 50), RP_FIREDOTS = [3, 9, 14, 18, 22, 29, 33, 37, 41, 46].map(function (k) { return 'isr1-a-d' + k; });
  var RP_LOW = [0, 2, 5, 7, 10, 12, 15, 17, 20, 21, 24, 26, 28, 31, 34, 36, 39, 40, 43, 45, 48, 49].map(function (k) { return 'isr1-a-d' + k; });
  if (RP_FIREDOTS.length !== RP_FIRES) throw new Error('risk-pooling: dots');
  /* bar charts: same scale for both pools, 600,000 -> 120 px */
  var RP_SC = 120 / 600000;
  var RP_SB = ids('isr1-a-sb', 8), RP_SV = ids('isr1-a-sv', 8), RP_BB = ids('isr1-a-bb', 8), RP_BV = ids('isr1-a-bv', 8);
  var RP_CHART = RP_SB.concat(RP_SV, RP_BB, RP_BV, ['isr1-a-sh', 'isr1-a-bh', 'isr1-a-ax1', 'isr1-a-ax2']);
  /* premium build: 0.008 px per yen */
  var RP_PX = 0.008;
  var RP_SEG = [['isr1-a-p0', RP_PURE, 'blue'], ['isr1-a-p1', RP.expense, 'amber'], ['isr1-a-p2', RP.margin, 'green']];
  var RP_SEGX = [40, 40 + RP_PURE * RP_PX, 40 + (RP_PURE + RP.expense) * RP_PX];
  var RP_W = ['isr1-a-w0', 'isr1-a-w1', 'isr1-a-w2'];
  var RP_ALL = RP_DOTS.concat(RP_CHART, RP_SEG.map(function (s) { return s[0]; }), ['isr1-a-house', 'isr1-a-risk', 'isr1-a-calc', 'isr1-a-pl', 'isr1-a-pt',
    'isr1-a-pot', 'isr1-a-o0', 'isr1-a-o1', 'isr1-a-o2', 'isr1-a-spiral', 'isr1-a-side', 'isr1-a-moral']);
  var rpDots = function (a, fire, gone) { mark(a, RP_DOTS, fire, 'isr1-fire'); mark(a, RP_DOTS, gone, 'isr1-gone'); };
  S.push({
    level: 'core', id: 'risk-pooling', title: 'リスクの分散と保険料', pillar: 'ビジネス', file: 'pooling.md',
    tag: '多くの人が<b>小さく確実な保険料</b>を払い、大きな損害を受けた少数の人に支払われます。',
    code: rpCode.join('\n'),
    html: svg(
      wire('isr1-a-w0', 'M 180 150 L 80 250', {}) + wire('isr1-a-w1', 'M 260 150 L 260 250', {}) + wire('isr1-a-w2', 'M 340 150 L 440 250', {})) +
      I('isr1-a-house', 60, 60, '<div class="isr1-house">🏠</div><div class="isr1-cap">' + 'Mori さんの世帯' + '</div>', { w: 160, cls: 'isr1-c hidden' }) +
      I('isr1-a-risk', 240, 60, hd('1 世帯だけの場合') +
        '<div class="field"><i>' + '今年火災が起きる確率' + '</i><b>' + RP.pct + '%</b></div>' +
        '<div class="field"><i>' + '再建費用' + '</i><b>' + yen(RP.loss) + '</b></div>', { w: 270, cls: 'card red hidden' }) +
      RP_DOTS.map(function (d, k) { return I(d, 46 + (k % 10) * 45, 56 + Math.floor(k / 10) * 45, '', { w: 30, h: 30, cls: 'isr1-dot hidden' }); }).join('') +
      I('isr1-a-calc', 30, 292, '', { w: 480, cls: 'card blue hidden' }) +
      /* charts */
      I('isr1-a-sh', 30, 40, '10 世帯のプール · 毎年の 1 世帯あたり負担', { w: 480, cls: 'isr1-cap hidden' }) +
      I('isr1-a-bh', 30, 230, '1,000 世帯のプール · 同じ目盛り', { w: 480, cls: 'isr1-cap hidden' }) +
      RP_SMALL_COST.map(function (v, k) {
        var h = Math.max(2, Math.round(v * RP_SC));
        return I('isr1-a-sb' + k, 50 + k * 56, 196 - h, '', { w: 36, h: h, cls: 'isr1-bar red hidden' }) +
          I('isr1-a-sv' + k, 38 + k * 56, 176 - h, v ? (v / 1000) + 'k' : '0', { w: 60, cls: 'isr1-bl isr1-c hidden' });
      }).join('') +
      RP_BIG_COST.map(function (v, k) {
        var h = Math.max(2, Math.round(v * RP_SC));
        return I('isr1-a-bb' + k, 50 + k * 56, 386 - h, '', { w: 36, h: h, cls: 'isr1-bar green hidden' }) +
          I('isr1-a-bv' + k, 38 + k * 56, 366 - h, (v / 1000) + 'k', { w: 60, cls: 'isr1-bl isr1-c hidden' });
      }).join('') +
      I('isr1-a-ax1', 30, 200, '1 年目 → 8 年目', { w: 480, cls: 'isr1-ax hidden' }) +
      I('isr1-a-ax2', 30, 390, '1 年目 → 8 年目', { w: 480, cls: 'isr1-ax hidden' }) +
      /* premium build */
      I('isr1-a-pt', 30, 60, f('1 世帯あたりの年間保険料 · {0}', yen(RP_PREM)), { w: 480, cls: 'isr1-cap hidden' }) +
      RP_SEG.map(function (s, k) { return I(s[0], RP_SEGX[k], 96, '', { w: Math.round(s[1] * RP_PX), cls: 'isr1-seg ' + s[2] + ' hidden' }); }).join('') +
      I('isr1-a-pl', 30, 160,
        '<div class="field blue"><i>' + '純保険料（予想保険金）' + '</i><b>' + yen(RP_PURE) + '</b></div>' +
        '<div class="field amber"><i>' + '経費（販売、事務、保険金担当）' + '</i><b>' + yen(RP.expense) + '</b></div>' +
        '<div class="field green"><i>' + 'マージン（利益と安全余裕）' + '</i><b>' + yen(RP.margin) + '</b></div>', { w: 400, cls: 'card gray hidden' }) +
      /* the pot */
      I('isr1-a-pot', 160, 70, hd('プールの資金') + '<div class="isr1-big">' + yen(RP_POT) + '</div><small class="isr1-cap">' +
        f('{0} 世帯 × {1}', num(RP.hh), yen(RP_PREM)) + '</small>', { w: 200, cls: 'isr1-node blue hidden' }) +
      I('isr1-a-o0', 10, 256, '<b>' + '保険金' + '</b><small>' + f('火災 {0} 件 × {1}', RP_FIRES, yen(RP.loss)) + '</small><b>' + yen(RP_EXP) + '</b>', { w: 150, cls: 'isr1-node red hidden' }) +
      I('isr1-a-o1', 185, 256, '<b>' + '経費' + '</b><small>' + f('{0} × {1}', num(RP.hh), yen(RP.expense)) + '</small><b>' + yen(RP.expense * RP.hh) + '</b>', { w: 150, cls: 'isr1-node amber hidden' }) +
      I('isr1-a-o2', 360, 256, '<b>' + 'マージン' + '</b><small>' + f('{0} × {1}', num(RP.hh), yen(RP.margin)) + '</small><b>' + yen(RP.margin * RP.hh) + '</b>', { w: 150, cls: 'isr1-node green hidden' }) +
      I('isr1-a-spiral', 30, 300, '', { w: 480, cls: 'card amber hidden' }) +
      I('isr1-a-side', 540, 20, '', { w: 240, cls: 'card gray isr1-side hidden' }) +
      moral('isr1-a-moral', 0, 400, 800, '大きく不確実な損害が、小さく確実な費用に'),
    steps: [
      { line: rpAt('# リスクの分散（プール）', '1 世帯：まれだが払いきれない損害'), say: f('1 世帯だけでは、<b>まれだが致命的</b>な損害に直面します：毎年 {0}% の確率で、火災により {1} かかります。', RP.pct, yen(RP.loss)), run: function (a) {
        side(a, 'isr1-a-side', '保険がある理由', ['ある 1 年に火災が起きる<b>可能性は低い</b>…', '…でも起きたら、再建費用を払える家庭はほとんどありません。', '「万一」のために ¥3,000,000 を貯めるのは、多くの人には現実的ではありません。']);
        paint(a, RP_ALL, 'isr1-a-house isr1-a-risk isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 3600 },
      { line: rpAt('多くの世帯：それぞれが小さく確実な額を払う'), say: 'ここで <b>1,000 世帯</b>が 1 つのプールに加わります。点 1 つが 20 世帯で、みんなでリスクを分け合います。', run: function (a) {
        side(a, 'isr1-a-side', 'プール', ['ひかり町の <b>1,000</b> 世帯が集まります。', 'それぞれが共通の資金に少額を払います。', '火災にあった世帯に資金から支払います。']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 3600 },
      { line: rpAt('# 予想損害額', '世帯数 × 確率 × 1 件の損害額'), say: f('平均すると年に <b>{1} 世帯の {0}% = {2} 件の火災</b>、合計 {3} かかります。', RP.pct, num(RP.hh), RP_FIRES, yen(RP_EXP)), run: function (a) {
        a.text('isr1-a-calc', hd('プール全体の予想損害額') + '<div class="field"><i>' + f('{0} × {1}% × {2}', num(RP.hh), RP.pct, yen(RP.loss)) + '</i><b>' + yen(RP_EXP) + '</b></div>');
        side(a, 'isr1-a-side', '予想損害額', ['<b>どの</b>家が燃えるかは誰にもわかりません。', 'でも 1,000 軒なら、年に約 <b>10</b> 件の火災というのはよい見積もりです。', '赤い点：今年の火災。']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-calc isr1-a-side'); rpDots(a, RP_FIREDOTS, []); wires(a, RP_W, '');
      }, wait: 3800 },
      { line: rpAt('純保険料 = 1 人あたりの予想損害額'), say: '全員で分けると、予想損害額は <b>1 世帯あたり ¥30,000</b>：これが<b>純保険料</b>です。', run: function (a) {
        a.text('isr1-a-calc', hd('純保険料') + '<div class="field"><i>' + f('{0} ÷ {1} 世帯', yen(RP_EXP), num(RP.hh)) + '</i><b>' + yen(RP_PURE) + '</b></div>');
        side(a, 'isr1-a-side', '純保険料', ['各加入者が払うべき予想保険金の取り分。', f('{1}% の確率で <b>{2}</b> を失う代わりに、年 <b>{0}</b>。', yen(RP_PURE), RP.pct, yen(RP.loss))]);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-calc isr1-a-side'); rpDots(a, RP_FIREDOTS, []); wires(a, RP_W, '');
      }, wait: 3800 },
      { line: rpAt('# 大数の法則', '小さなプール：結果が年ごとに大きく揺れる', '大きなプール：結果が平均の近くにとどまる'), say: f('<b>大数の法則</b>：10 世帯のプールでは 1 世帯あたり ¥0 から {0} まで揺れ、1,000 世帯のプールでは {1} 前後にとどまります。', yen(Math.max.apply(null, RP_SMALL_COST)), yen(RP_PURE)), run: function (a) {
        side(a, 'isr1-a-side', '規模が大事', ['<b>10 世帯</b>：ほとんどの年はゼロ、でも火災 1 件で各世帯 ¥300,000。', f('<b>1,000 世帯</b>：毎年 {0} から {1} の間。', yen(Math.min.apply(null, RP_BIG_COST)), yen(Math.max.apply(null, RP_BIG_COST))), '大きなプールでは費用が<b>予測できる</b>ようになります。']);
        paint(a, RP_ALL, RP_CHART.join(' ') + ' isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 4200 },
      { line: rpAt('# 保険料', '保険料 = 純保険料 + 経費 + マージン'), say: '実際の保険料には<b>経費</b>と<b>マージン</b>が加わります：¥30,000 + ¥9,000 + ¥3,000 = <b>¥42,000</b>。', run: function (a) {
        side(a, 'isr1-a-side', '保険料を組み立てる', ['<b>経費</b>は代理店、社員、システム、保険金処理に使われます。', '<b>マージン</b>は利益と、悪い年のための余裕です。', '安すぎる料率は、高すぎる料率と同じくらい危険です。']);
        paint(a, RP_ALL, 'isr1-a-pt isr1-a-p0 isr1-a-p1 isr1-a-p2 isr1-a-pl isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, '');
      }, wait: 4000 },
      { line: rpAt('プールの資金で保険金、経費、小さな利益をまかなう'), say: '<b>¥42,000,000</b> の資金で、保険金、経費、マージンをまかないます。', run: function (a) {
        side(a, 'isr1-a-side', 'お金の行き先', [f('保険金 {0}%、経費 {1}%、マージン {2}%。', Math.round(100 * RP_EXP / RP_POT), Math.round(100 * RP.expense * RP.hh / RP_POT), Math.round(100 * RP.margin * RP.hh / RP_POT)), f('悪い年（火災 {0} 件）なら保険金だけで {1}：マージンと保険会社の資本で吸収します。', 15, yen(15 * RP.loss))]);
        paint(a, RP_ALL, 'isr1-a-pot isr1-a-o0 isr1-a-o1 isr1-a-o2 isr1-a-side'); rpDots(a, [], []); wires(a, RP_W, RP_W.join(' '));
        a.send('isr1-a-pot', 'isr1-a-o0', '¥');
      }, wait: 4000 },
      { line: rpAt('# プールが崩れるとき', '逆選択：リスクの高い人ばかり加入する', 'モラルハザード：保険に入ると注意が薄れる'), say: '<b>リスクの高い人</b>ばかり加入したり（逆選択）、保険に入ると注意が薄れたり（<b>モラルハザード</b>）すると、プールは崩れます。', run: function (a) {
        a.text('isr1-a-spiral', hd('避けたい悪循環') + li('リスクの低い世帯は ¥42,000 を高すぎると感じて抜けます。') + li('プールはリスクが高くなり、保険料を上げるしかなく…') + li('…さらにリスクの低い人が抜けます。引受と免責金額がこれを防ぎます。'));
        side(a, 'isr1-a-side', '2 つの古典的な問題', ['<b>逆選択</b>：加入者は自分のリスクを保険会社より知っている。', '<b>モラルハザード</b>：保険に入ると行動が変わる。', '対策：引受、リスクに応じた価格、免責金額。']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-spiral isr1-a-side'); rpDots(a, [], RP_LOW); wires(a, RP_W, '');
      }, wait: 4200 },
      { line: rpAt('# まとめ', '不確実な大損害が、小さく確実な費用に変わる'), say: '保険は<b>不確実で払いきれない損害</b>を、<b>小さく確実な保険料</b>に変えます。', run: function (a) {
        a.text('isr1-a-calc', hd('各世帯') + '<div class="field"><i>' + '毎年払う額' + '</i><b>' + yen(RP_PREM) + '</b></div><div class="field"><i>' + '備えている損害' + '</i><b>' + yen(RP.loss) + '</b></div>');
        side(a, 'isr1-a-side', 'ポイント', ['よく似た多くのリスクを集める。', '予想損害額に経費とマージンを加えて価格を決める。', '誰が加入し、どう行動するかに注意する。']);
        paint(a, RP_ALL, RP_DOTS.join(' ') + ' isr1-a-calc isr1-a-side isr1-a-moral'); rpDots(a, RP_FIREDOTS, []); wires(a, RP_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Life, non-life and the third sector ======================= */
  var lnCode = [
    '# 2 つの大きな分類',
    '生命保険（Life insurance）：人が対象',
    '損害保険（Non-life insurance）：物と賠償責任が対象',
    '',
    '# 生命保険',
    '死亡、養老、年金。何十年も続くことが多い',
    '事前に約束した金額を支払う',
    '',
    '# 損害保険',
    '自動車、火災、賠償責任、海上。通常 1 年',
    '実際の損害を支払う（損害てん補）',
    '',
    '# 保険契約の構成',
    '被保険者、保険金額、保険期間、保険料',
    '免責金額：顧客が先に負担する部分',
    '支払限度額：保険会社が支払う上限',
    '免責事由：補償されないもの',
    '',
    '# 第三分野',
    '医療、がん、介護の保障',
    '日本では生命保険会社も損害保険会社も販売できる',
    '',
    '# まとめ',
    '生命保険は長期で約束の金額を、損害保険は年ごとに損害を支払う'
  ];
  var lnAt = finder('life-vs-non-life', lnCode);
  /* Kaede General Insurance motor policy */
  var LN = { ded: 50000, limit: 10000000, small: 400000, big: 12000000, term: 20000000 };
  var lnPay = function (loss) { return Math.min(Math.max(loss - LN.ded, 0), LN.limit); };
  var LN_PS = lnPay(LN.small), LN_PB = lnPay(LN.big);
  if (LN_PS !== 350000 || LN_PB !== 10000000) throw new Error('life-vs-non-life: data');
  /* typical contract length in years (bars): term life 30, whole life 50, motor 1, fire 1 */
  var LN_LEN = [['定期保険', 30, 'blue'], ['年金保険', 40, 'blue'], ['自動車', 1, 'amber'], ['住宅の火災', 1, 'amber']];
  var LN_PX = 7;
  var LN_TB = ids('isr1-b-tb', 4), LN_TL = ids('isr1-b-tl', 4);
  var LN_ALL = LN_TB.concat(LN_TL, ['isr1-b-life', 'isr1-b-non', 'isr1-b-th', 'isr1-b-pol', 'isr1-b-ex', 'isr1-b-third', 'isr1-b-side', 'isr1-b-moral']);
  S.push({
    level: 'core', id: 'life-vs-non-life', title: '生命保険、損害保険、第三分野', pillar: '商品', file: 'products.md',
    tag: '生命保険は長期にわたり<b>約束の金額</b>を支払い、損害保険はふつう年ごとに<b>実際の損害</b>を支払います。',
    code: lnCode.join('\n'),
    html:
      I('isr1-b-life', 20, 30, hd('生命保険') + li('<b>人</b>が対象：死亡、生存、老後') + li('定期保険、終身保険、養老保険、年金'), { w: 245, cls: 'card blue hidden' }) +
      I('isr1-b-non', 280, 30, hd('損害保険') + li('<b>物と賠償責任</b>が対象') + li('自動車、火災、賠償責任、海上、旅行'), { w: 245, cls: 'card amber hidden' }) +
      I('isr1-b-th', 20, 190, '一般的な契約期間（年）', { w: 500, cls: 'isr1-cap hidden' }) +
      LN_LEN.map(function (r, k) {
        return I('isr1-b-tl' + k, 20, 218 + k * 38, r[0], { w: 130, cls: 'isr1-bl isr1-r hidden' }) +
          I('isr1-b-tb' + k, 160, 214 + k * 38, '<span class="isr1-bl">' + r[1] + '</span>', { w: Math.max(26, r[1] * LN_PX), h: 26, cls: 'isr1-bar ' + r[2] + ' hidden', style: 'padding:3px 6px' });
      }).join('') +
      I('isr1-b-pol', 20, 190, '', { w: 300, cls: 'card gray hidden' }) +
      I('isr1-b-ex', 335, 190, '', { w: 190, cls: 'card green hidden' }) +
      I('isr1-b-third', 20, 190, '', { w: 505, cls: 'card purple hidden' }) +
      I('isr1-b-side', 540, 20, '', { w: 240, cls: 'card gray isr1-side hidden' }) +
      moral('isr1-b-moral', 0, 400, 800, '売っているのはどちらの約束か：金額か、損害か'),
    steps: [
      { line: lnAt('# 2 つの大きな分類', '生命保険（Life insurance）：人が対象', '損害保険（Non-life insurance）：物と賠償責任が対象'), say: '保険は 2 つの大きな分類に分かれます：<b>生命保険</b>（人）と<b>損害保険</b>（物と賠償責任）です。', run: function (a) {
        side(a, 'isr1-b-side', '2 つの分類', ['日本では別々に免許を受けます。', '1 社が両方の免許を持つことはできないため、グループで生命保険会社と損害保険会社を持ちます。']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 3800 },
      { line: lnAt('# 生命保険', '死亡、養老、年金。何十年も続くことが多い'), say: '<b>生命保険</b>は死亡、生存、老後に備え、<b>何十年</b>も続くことがよくあります。', run: function (a) {
        side(a, 'isr1-b-side', '生命保険の商品', ['<b>定期保険</b>：期間内に亡くなると支払われる。', '<b>終身保険</b>：一生涯の保障に貯蓄の要素がある。', '<b>年金</b>：老後などに収入を支払う。']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-side'); tone(a, 'isr1-b-non', 'gray');
      }, wait: 3800 },
      { line: lnAt('# 損害保険', '自動車、火災、賠償責任、海上。通常 1 年'), say: '<b>損害保険</b>は車、住宅、賠償責任、貨物に備え、通常は<b>1 年</b>ごとに更新します。', run: function (a) {
        side(a, 'isr1-b-side', '損害保険の商品', ['<b>自動車</b>：自分の車と相手への損害。', '<b>火災</b>：自宅や工場。', '<b>賠償責任</b>：他人に与えた損害。']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-side'); tone(a, 'isr1-b-life', 'gray'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 3800 },
      { line: lnAt('死亡、養老、年金。何十年も続くことが多い', '自動車、火災、賠償責任、海上。通常 1 年'), say: '期間は大きく違います：<b>定期保険</b>は 30 年続くこともあり、<b>自動車保険</b>は 1 年です。', run: function (a) {
        side(a, 'isr1-b-side', '期間が重要な理由', ['生命保険会社は何十年もお金を預かるので、<b>運用と金利</b>が業績を左右します。', '損害保険会社は毎年料率を見直すので、<b>保険金と巨大災害</b>が業績を左右します。']);
        paint(a, LN_ALL, LN_TB.concat(LN_TL).join(' ') + ' isr1-b-life isr1-b-non isr1-b-th isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4000 },
      { line: lnAt('事前に約束した金額を支払う', '実際の損害を支払う（損害てん補）'), say: '生命保険は事前に約束した<b>決まった金額</b>を、損害保険は<b>実際の損害</b>（損害てん補）を支払うので、保険金で得をすることはできません。', run: function (a) {
        a.text('isr1-b-pol', hd('2 つの支払い方') + li(f('<b>定期保険</b>、保険金額 {0}：「損害」に関係なく、家族は {0} を受け取ります。', yen(LN.term))) + li(f('<b>自動車</b>：修理費が {0} なら、支払いは {0} を基準にし、それ以上にはなりません。', yen(LN.small))));
        side(a, 'isr1-b-side', '損害てん補', ['損害保険は元の状態に戻すもので、<b>得をすることはない</b>。', '命には値段を付けられないので、生命保険は約束の金額を支払う。']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-pol isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4200 },
      { line: lnAt('# 保険契約の構成', '被保険者、保険金額、保険期間、保険料', '免責事由：補償されないもの'), say: 'どの契約にも同じ要素があります：<b>被保険者</b>、補償内容、<b>保険期間</b>、保険料、<b>免責金額</b>、<b>支払限度額</b>、<b>免責事由</b>です。', run: function (a) {
        a.text('isr1-b-pol', hd('自動車保険 · Kaede General') +
          '<div class="field"><i>' + '被保険者' + '</i><b>' + 'Aoi Tanaka' + '</b></div>' +
          '<div class="field"><i>' + '保険期間' + '</i><b>' + '1 年' + '</b></div>' +
          '<div class="field"><i>' + '免責金額' + '</i><b>' + yen(LN.ded) + '</b></div>' +
          '<div class="field"><i>' + '限度額（自分の車）' + '</i><b>' + yen(LN.limit) + '</b></div>');
        a.text('isr1-b-ex', hd('免責事由') + li('レース') + li('飲酒運転') + li('消耗・劣化'));
        side(a, 'isr1-b-side', '約款を読む', ['<b>約款</b>が契約そのものです。', '争いの多くは保険料ではなく、免責事由と定義をめぐるものです。']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-pol isr1-b-ex isr1-b-side'); tone(a, 'isr1-b-life', 'gray'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4200 },
      { line: lnAt('免責金額：顧客が先に負担する部分', '支払限度額：保険会社が支払う上限'), say: f('免責金額 {0} なら、{1} の修理で <b>{2}</b> を支払い、{3} の損害は <b>{4} の限度額</b>で頭打ちです。', yen(LN.ded), yen(LN.small), yen(LN_PS), yen(LN.big), yen(LN.limit)), run: function (a) {
        a.text('isr1-b-pol', hd('支払額 = min(損害 − 免責金額, 限度額)') +
          '<div class="field"><i>' + f('修理 {0}', yen(LN.small)) + '</i><b>' + yen(LN_PS) + '</b></div>' +
          '<div class="field"><i>' + f('全損 {0}', yen(LN.big)) + '</i><b>' + yen(LN_PB) + '</b></div>');
        a.text('isr1-b-ex', hd('なぜ免責金額？') + li('小さな請求の多発を防ぐ') + li('保険料を下げる') + li('顧客の注意を保つ'));
        side(a, 'isr1-b-side', '免責金額と限度額', ['<b>免責金額</b>は顧客が先に負担します。', '<b>限度額</b>は 1 件の請求で保険会社が失う額の上限です。']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-pol isr1-b-ex isr1-b-side'); tone(a, 'isr1-b-life', 'gray'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4400 },
      { line: lnAt('# 第三分野', '医療、がん、介護の保障', '日本では生命保険会社も損害保険会社も販売できる'), say: '日本では<b>第三分野</b>もあります：医療、がん、介護の保障で、生命保険会社も損害保険会社も販売できます。', run: function (a) {
        a.text('isr1-b-third', hd('第三分野') + li('<b>医療</b>：入院中の日額や、手術の一時金。') + li('<b>がん</b>：診断時の一時金。') + li('<b>介護</b>：長期の介護が必要になると支払われる。'));
        side(a, 'isr1-b-side', '2 つの間', ['生命保険のように<b>人</b>を対象にし…', '…損害保険のように<b>費用</b>を支払うことも多い。', '高齢化社会で人気です。']);
        paint(a, LN_ALL, 'isr1-b-life isr1-b-non isr1-b-third isr1-b-side'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4200 },
      { line: lnAt('# まとめ', '生命保険は長期で約束の金額を、損害保険は年ごとに損害を支払う'), say: '生命保険：<b>約束の金額、長期</b>。損害保険：<b>実際の損害、毎年</b>。第三分野：その間の健康の保障。', run: function (a) {
        side(a, 'isr1-b-side', 'ポイント', ['長期 → 運用と金利のリスク。', '短期 → 保険金と巨大災害のリスク。', '約款、免責金額、限度額が各支払いを決める。']);
        paint(a, LN_ALL, LN_TB.concat(LN_TL).join(' ') + ' isr1-b-life isr1-b-non isr1-b-th isr1-b-side isr1-b-moral'); tone(a, 'isr1-b-life', 'blue'); tone(a, 'isr1-b-non', 'amber');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. How an insurer makes money ======================= */
  var vcCode = [
    '# バリューチェーン',
    '商品 → 販売 → 引受 → 契約管理 → 保険金支払',
    'その背後に：再保険と資産運用',
    '',
    '# 各ステップ',
    '商品：補償、約款、価格',
    '販売：代理店、ブローカー、銀行、オンライン',
    '引受：リスクを受けるか、いくらで？',
    '契約管理：発行、請求、変更、更新',
    '保険金支払：約束を果たす',
    '',
    '# フロート',
    '保険料が先に入り、保険金は後で払う',
    '保険会社はその間のお金を運用する',
    '',
    '# 2 つの利益エンジン',
    '保険引受利益 = 保険料 − 保険金 − 経費',
    'フロートの運用収益',
    '',
    '# まとめ',
    'まず引受で利益を出す。運用は上乗せで、救済策ではない'
  ];
  var vcAt = finder('insurer-value-chain', vcCode);
  var VC = [['商品', '補償 · 価格', 'purple'], ['販売', '売る', 'blue'], ['引受', 'リスク選択', 'amber'], ['契約管理', '発行 · 請求', 'gray'], ['保険金', '支払', 'red']];
  var VC_N = ids('isr1-c-n', 5), VC_W = ids('isr1-c-w', 4);
  /* Kaede General Insurance, ¥ bn: a normal year and a bad year */
  var VC_GOOD = { prem: 100, claims: 65, exp: 30, inv: 4 }, VC_BAD = { prem: 100, claims: 80, exp: 30, inv: 4 };
  var vcUw = function (y) { return y.prem - y.claims - y.exp; };
  if (vcUw(VC_GOOD) !== 5 || vcUw(VC_GOOD) + VC_GOOD.inv !== 9 || vcUw(VC_BAD) !== -10 || vcUw(VC_BAD) + VC_BAD.inv !== -6) throw new Error('insurer-value-chain: data');
  var VC_PX = 3.2;
  /* P&L bars: [id, label, value, tone] */
  var vcRows = function (y) {
    return [['保険料', y.prem, 'blue'], ['保険金', -y.claims, 'red'], ['経費', -y.exp, 'amber'], ['保険引受利益', vcUw(y), vcUw(y) >= 0 ? 'green' : 'red'],
      ['運用収益', y.inv, 'purple'], ['利益', vcUw(y) + y.inv, vcUw(y) + y.inv >= 0 ? 'green' : 'red']];
  };
  var VC_B = ids('isr1-c-b', 6), VC_L = ids('isr1-c-l', 6), VC_V = ids('isr1-c-v', 6);
  var VC_PL = VC_B.concat(VC_L, VC_V, ['isr1-c-ph']);
  var VC_X0 = 200;
  var vcBars = function (a, y, n, title) {
    a.text('isr1-c-ph', title);
    vcRows(y).forEach(function (r, k) {
      var w = Math.max(4, Math.round(Math.abs(r[1]) * VC_PX));
      a.text('isr1-c-l' + k, r[0]);
      a.text('isr1-c-v' + k, (r[1] > 0 ? '+' : '') + r[1]);
      a.css('isr1-c-b' + k, 'width', w + 'px');
      tone(a, 'isr1-c-b' + k, r[2]);
    });
    return VC_PL.join(' ');
  };
  var VC_ALL = VC_N.concat(VC_PL, ['isr1-c-re', 'isr1-c-iv', 'isr1-c-cust', 'isr1-c-fund', 'isr1-c-tl', 'isr1-c-side', 'isr1-c-moral']);
  S.push({
    level: 'core', id: 'insurer-value-chain', title: '保険会社の儲け方', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '保険会社は<b>保険引受</b>（保険料から保険金と経費を引いたもの）と<b>フロートの運用</b>で稼ぎます。',
    code: vcCode.join('\n'),
    html: svg(VC_W.map(function (w, k) { var x = 20 + k * 102 + 92; return wire(w, 'M ' + x + ' 75 L ' + (x + 10) + ' 75', {}); }).join('')) +
      VC.map(function (s, k) { return I('isr1-c-n' + k, 20 + k * 102, 40, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 92, h: 70, cls: 'isr1-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr1-c-re', 20, 130, '<b>' + '再保険' + '</b><small>' + '保険会社の保険' + '</small>', { w: 245, h: 50, cls: 'isr1-node purple hidden' }) +
      I('isr1-c-iv', 280, 130, '<b>' + '資産運用' + '</b><small>' + '債券、貸付、株式' + '</small>', { w: 245, h: 50, cls: 'isr1-node green hidden' }) +
      I('isr1-c-cust', 20, 210, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr1-c-tl', 20, 210, '', { w: 505, cls: 'card green hidden' }) +
      I('isr1-c-fund', 20, 330, '', { w: 505, cls: 'isr1-tag green hidden' }) +
      I('isr1-c-ph', 20, 196, '', { w: 505, cls: 'isr1-cap hidden' }) +
      range(6).map(function (k) {
        return I('isr1-c-l' + k, 0, 222 + k * 28, '', { w: 145, cls: 'isr1-bl isr1-r hidden' }) +
          I('isr1-c-b' + k, VC_X0, 220 + k * 28, '', { w: 10, h: 20, cls: 'isr1-bar gray hidden' }) +
          I('isr1-c-v' + k, 150, 222 + k * 28, '', { w: 44, cls: 'isr1-bl isr1-r hidden' });
      }).join('') +
      I('isr1-c-side', 540, 20, '', { w: 240, cls: 'card gray isr1-side hidden' }) +
      moral('isr1-c-moral', 0, 400, 800, 'まず引受の規律、運用収益は上乗せ'),
    steps: [
      { line: vcAt('# バリューチェーン', '商品 → 販売 → 引受 → 契約管理 → 保険金支払'), say: '保険会社の<b>バリューチェーン</b>は、商品設計から販売、引受、契約管理、保険金支払まで続きます。', run: function (a) {
        side(a, 'isr1-c-side', 'バリューチェーン', ['各ステップが価値と費用を生みます。', '例：中規模の損害保険会社 <b>Kaede General Insurance</b>。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 3600 },
      { line: vcAt('商品：補償、約款、価格', '販売：代理店、ブローカー、銀行、オンライン'), say: '<b>商品</b>は補償、約款、価格を決め、<b>販売</b>は代理店、ブローカー、銀行、オンラインで売ります。', run: function (a) {
        side(a, 'isr1-c-side', '商品と販売', ['代理店やブローカーは<b>手数料</b>を受け取ります。損害保険では保険料の 10–20% ほどのことが多いです（例示の数字）。', '日本では多くの損害保険が、自動車販売店などの代理店を通じて売られます。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, ['isr1-c-n0', 'isr1-c-n1'], 'isr1-on');
      }, wait: 4000 },
      { line: vcAt('引受：リスクを受けるか、いくらで？', '契約管理：発行、請求、変更、更新'), say: '<b>引受</b>はリスクを受けるかと価格を決め、<b>契約管理</b>は発行、請求、変更、更新を行います。', run: function (a) {
        side(a, 'isr1-c-side', '選んで、管理する', ['よい引受がプールを健全に保ちます。', '契約管理は記録の要です：誰が、何に、いつまで補償されているか。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, ['isr1-c-n2', 'isr1-c-n3'], 'isr1-on');
      }, wait: 4000 },
      { line: vcAt('保険金支払：約束を果たす'), say: '<b>保険金支払</b>は約束を果たす場で、最大の費用項目です。', run: function (a) {
        side(a, 'isr1-c-side', '真実の瞬間', ['顧客は保険金の対応で保険会社を評価します。', '損害保険では保険金が保険料の 60–70% を占めることがよくあります（例示の範囲）。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, ['isr1-c-n4'], 'isr1-on');
      }, wait: 3600 },
      { line: vcAt('その背後に：再保険と資産運用'), say: 'チェーンの背後では、<b>再保険</b>が巨額の損害から会社を守り、<b>資産運用</b>がお金を働かせます。', run: function (a) {
        side(a, 'isr1-c-side', '支える機能', ['<b>再保険</b>：保険会社が自分のために保険を買う。', '<b>資産運用</b>：保険金を払うまで保険料を運用する。', 'ほかに：アクチュアリー、財務、リスク管理、コンプライアンス、IT。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-re isr1-c-iv isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 3800 },
      { line: vcAt('# フロート', '保険料が先に入り、保険金は後で払う', '保険会社はその間のお金を運用する'), say: '保険料は保険金の支払いより<b>先に</b>入ります。その間に預かるお金が<b>フロート</b>で、運用されます。', run: function (a) {
        a.text('isr1-c-cust', hd('お金のタイミング') + li('<b>4 月</b>：Kaede は 1 年分の保険料を集めます。') + li('<b>数か月から数年かけて</b>：請求が届き、合意され、支払われます。') + li('賠償責任の請求は解決まで何年もかかることがあり、生命保険の支払いは何十年も先のことがあります。'));
        a.text('isr1-c-fund', 'フロート = 将来の保険金のために預かるお金 → 運用（主に債券）');
        side(a, 'isr1-c-side', 'フロート', ['フロートは契約者の将来の保険金のためのもので、保険会社のものではありません。', 'だから保険金の支払時期に合わせて<b>安全に</b>運用します。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-re isr1-c-iv isr1-c-cust isr1-c-fund isr1-c-side'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
        a.send('isr1-c-n1', 'isr1-c-iv', '¥');
      }, wait: 4200 },
      { line: vcAt('# 2 つの利益エンジン', '保険引受利益 = 保険料 − 保険金 − 経費', 'フロートの運用収益'), say: 'Kaede の通常の年（¥ 十億）：保険料 100 − 保険金 65 − 経費 30 = <b>保険引受利益 +5</b>、運用で 4 を加えて利益 <b>+9</b> です。', run: function (a) {
        var on = vcBars(a, VC_GOOD, 6, 'Kaede General · 通常の年（¥ 十億）');
        side(a, 'isr1-c-side', '2 つのエンジン', [f('<b>保険引受利益</b>：+{0}。', vcUw(VC_GOOD)), f('<b>運用収益</b>：+{0}。', VC_GOOD.inv), f('保険金 + 経費 = 保険料の {0}%：これが<b>コンバインド・レシオ</b>で、100% 未満なら良好です。', VC_GOOD.claims + VC_GOOD.exp)]);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side ' + on); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 4600 },
      { line: vcAt('保険引受利益 = 保険料 − 保険金 − 経費'), say: '悪い年には保険金が 80 に跳ね上がり、保険引受利益は <b>−10</b>。運用収益 4 では埋められません。', run: function (a) {
        var on = vcBars(a, VC_BAD, 6, 'Kaede General · 悪い年、台風（¥ 十億）');
        side(a, 'isr1-c-side', '引受が失敗すると', [f('コンバインド・レシオ：{0}%。', VC_BAD.claims + VC_BAD.exp), '成長のために安い契約を売り、運用で穴埋めできると期待するのは、保険会社が苦境に陥る典型的なパターンです。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-side ' + on); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
        a.flash('isr1-c-b3');
      }, wait: 4600 },
      { line: vcAt('# まとめ', 'まず引受で利益を出す。運用は上乗せで、救済策ではない'), say: '2 つのエンジン、1 つのルール：まず<b>保険引受利益</b>を出し、運用収益は上乗せと考えます。', run: function (a) {
        a.text('isr1-c-tl', hd('誰が何で稼ぐか') + li('<b>損害保険</b>：主に毎年の保険引受利益。') + li('<b>生命保険</b>：フロートが長いので、運用利回りと金利がずっと重要。'));
        side(a, 'isr1-c-side', 'ポイント', ['バリューチェーン：商品 → 販売 → 引受 → 契約管理 → 保険金支払。', 'その背後で再保険と資産運用が働く。', 'リスクに見合った価格を付け、慎重に運用する。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' isr1-c-re isr1-c-iv isr1-c-tl isr1-c-side isr1-c-moral'); wires(a, VC_W, VC_W.join(' ')); mark(a, VC_N, [], 'isr1-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'risk-pooling': {
      facts: [
        ['リスクの分散（プール）', 'よく似た多くのリスクで、起きた少数の損害の費用を分け合う'],
        ['予想損害額', '加入者数 × 確率 × 1 件の損害額'],
        ['純保険料', '加入者 1 人あたりの予想損害額：保険料のうち保険金に充てる部分'],
        ['大数の法則', 'プールが大きいほど、実際の結果が予想に近づく'],
        ['逆選択', 'リスクの高い人ほど加入したがる。リスクに応じた価格がないとプールが悪化する'],
        ['モラルハザード', '保険に入ると注意が薄れることがある。免責金額で費用の一部を本人に残す']
      ],
      pitfalls: [
        'プールが機能するのは、リスクがおおむね独立している場合だけです。地震 1 回で数千の住宅が同時に被害を受けるので、再保険と資本が必要です。',
        '小さい、または特殊なサンプルの平均で料率を決める：火災のない年が数年続くと、プールが実際よりずっと安く見えます。',
        '経費を無視する：予想保険金と同じ保険料では毎年赤字になります。'
      ],
      uses: [
        'どの保険料の見積もりも、予想損害額の推定から始まります。',
        '相互会社（日本の生命保険に多い）は契約者が所有します：本来の形のプールです。'
      ],
      interview: [
        { q: '保険会社がよく似た契約を大量に持ちたいのはなぜ？', a: '大数の法則で保険金が予測しやすくなり、予想損害額に近い価格を付けられ、契約あたりに必要な資本も少なくなるからです。' },
        { q: '逆選択とモラルハザードの違いは？', a: '逆選択は契約の前に起き（リスクの高い人ほど買う）、モラルハザードは契約の後に起きます（加入者の注意が薄れる）。' }
      ]
    },
    'life-vs-non-life': {
      facts: [
        ['生命保険 seimei hoken', '生命保険：死亡、生存、貯蓄、年金'],
        ['損害保険 songai hoken', '損害保険：自動車、火災、賠償責任、海上'],
        ['第三分野 daisan bunya', '第三分野：医療、がん、介護。日本ではどちらの種類の保険会社も販売する'],
        ['損害てん補', '実際の損害を支払い、被保険者が以前より得をしないようにすること'],
        ['免責金額', '保険会社が支払う前に顧客が負担する額'],
        ['支払限度額', '1 件または 1 年で保険会社が支払う上限']
      ],
      pitfalls: [
        '「生命保険」は死亡保障だけと思い込む：日本では貯蓄、年金、医療の商品も多くあります。',
        '保険金の支払いを顧客に説明するときに免責金額を忘れる。',
        '第三分野を小さなニッチと考える：医療やがんの商品は日本の生命保険会社の主力の 1 つです。'
      ],
      uses: [
        'システムが違う：生命保険のシステムは何十年分の価値を追い、損害保険のシステムは毎年の更新と多くの請求を扱います。',
        '商品・料率チームは、保険料と保障のバランスを取るように免責金額と限度額を設計します。'
      ],
      interview: [
        { q: '生命保険会社が金利をとても気にするのはなぜ？', a: '保険料を何十年も預かり、保証利回りを約束していることが多いので、金利が下がると運用収益が約束を下回るおそれがあるからです。' },
        { q: '修理費 ¥400,000、免責金額 ¥50,000、限度額 ¥10,000,000：支払額は？', a: '¥350,000：損害から免責金額を引いた額で、限度額を下回っています。' }
      ]
    },
    'insurer-value-chain': {
      facts: [
        ['バリューチェーン', '商品 → 販売 → 引受 → 契約管理 → 保険金支払。その背後に再保険と資産運用'],
        ['フロート', '保険金の支払い前に預かる保険料。契約者の将来の保険金のために運用する'],
        ['保険引受利益', '既経過保険料 − 発生保険金 − 経費'],
        ['コンバインド・レシオ', '(保険金 + 経費) ÷ 保険料。100% 未満なら保険引受利益'],
        ['手数料', '代理店やブローカーが契約を販売して得る報酬']
      ],
      pitfalls: [
        'キャッシュフロー引受：安すぎる補償を売り、運用収益で穴埋めできると期待する。',
        '保険金を費用としてだけ見る：公正で迅速な支払いこそ、顧客の更新につながります。',
        '結果の計算で収入保険料と既経過保険料を混同する（違いは中級で説明します）。'
      ],
      uses: [
        'IT やデータのプロジェクトは、たいていバリューチェーンの 1 ステップを対象にします：新しい販売ポータル、保険金システム、引受エンジン。',
        '日本の生命保険会社は、金利が保証した利回りを大きく下回ったとき（逆ざや）に苦しみ、1997–2001 年ごろに数社が破綻しました。'
      ],
      interview: [
        { q: '保険会社が稼ぐ 2 つの方法を挙げてください。', a: '保険引受利益（保険料から保険金と経費を引いたもの）と、フロートの運用収益です。' },
        { q: '保険料 100、保険金 80、経費 30、運用収益 4：利益は？', a: '保険引受利益 −10 に運用収益 4 を足して −6。コンバインド・レシオは 110% です。' }
      ]
    }
  });
})();

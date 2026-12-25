/* Freelancing & Consulting track: Foundations lessons (level 'core'): the independent business loop,
 * billable hours, and the floor rate. Stage is 800 x 450 px. The right panel is a NOTES panel; each step
 * points at its note lines by key (notes().at throws if a key is missing, so notes and steps cannot drift).
 * Every number on stage comes from the fixed data at the top of each lesson, with checks that throw.
 * Every step paints its visible items (paint() hides the rest); jumping replays the steps, so a deep link
 * lands on the same picture as playback. Classes and ids start with fz- (shared) or fz1- (CSS: core.css).
 * People, companies and figures are fictional examples. Tax and insurance figures are simplified
 * examples for learning, not advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns the line index (or indexes) */
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 1. The Independent Business Loop ======================= */
  var lp = notes([
    ['h', '# 独立したビジネスのループ'],
    ['h2', '会社員は主に納品するだけ。独立すると、ループ全体を回す'],
    ['', ''],
    ['emp', '# 会社員の場合'],
    ['emp1', '- 営業、契約、請求：会社がやる'],
    ['emp2', '- あなたは仕事を納めて給料をもらう'],
    ['', ''],
    ['loop', '# これから自分が担うループ'],
    ['find', '- 見つける：存在を知ってもらい、紹介を得る'],
    ['win', '- 受注する：ヒアリングと提案'],
    ['agree', '- 合意する：範囲、料金、契約'],
    ['deliver', '- 納品する：クライアントがお金を払う唯一の部分'],
    ['paid', '- 入金を得る：請求とフォロー'],
    ['grow', '- 広げる：満足したクライアントが次を紹介'],
    ['', ''],
    ['week', '# 現実的な 1 週間（40 時間）'],
    ['week1', '- クライアント作業 24 時間、営業 8 時間'],
    ['week2', '- 事務・請求 5 時間、学習 3 時間'],
    ['', ''],
    ['mod', '# 3 つの売り方'],
    ['mod1', '- フリーランサー：成果物を売る'],
    ['mod2', '- 業務委託（常駐型）：チームでの時間を売る'],
    ['mod3', '- コンサルタント：助言と成果を売る']
  ], 'independent-loop');
  var LP_ST = [['見つける', '知ってもらう'], ['受注', 'ヒアリング＋提案'], ['合意', '範囲＋契約'],
    ['納品', '有償の作業'], ['入金', '請求書'], ['広げる', '紹介']];
  var LP_C = { x: 225, y: 215 }, LP_RX = 165, LP_RY = 145;
  var lpPt = function (k, f) {
    var t = (-90 + 60 * k) * Math.PI / 180;
    return { x: LP_C.x + LP_RX * Math.cos(t) * f, y: LP_C.y + LP_RY * Math.sin(t) * f };
  };
  var WEEK = [['クライアント作業', 24, 'green'], ['営業', 8, 'blue'], ['事務・請求', 5, 'amber'], ['学習', 3, 'purple']];
  var WEEK_H = WEEK.reduce(function (s, w) { return s + w[1]; }, 0);
  var WEEK_PAID = Math.round(WEEK[0][1] / WEEK_H * 100);
  if (WEEK_H !== 40 || WEEK_PAID !== 60 || WEEK[1][1] !== 8 || WEEK[2][1] !== 5 || WEEK[3][1] !== 3) throw new Error('independent-loop: data');
  var lpWire = function (k) {
    var p = lpPt(k, 1), q = lpPt((k + 1) % 6, 1), t = 0.3;
    var x1 = p.x + (q.x - p.x) * t, y1 = p.y + (q.y - p.y) * t, x2 = q.x - (q.x - p.x) * t, y2 = q.y - (q.y - p.y) * t;
    return wire('fz1-lp-w' + k, 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L ' + x2.toFixed(1) + ' ' + y2.toFixed(1), { cls: 'fz1-ring' });
  };
  var lpNodes = LP_ST.map(function (s, k) {
    var p = lpPt(k, 1);
    return I('fz1-lp-n' + k, Math.round(p.x - 62), Math.round(p.y - 26), '<div class="hd">' + s[0] + '</div><small id="fz1-lp-s' + k + '">' + s[1] + '</small>', { w: 124, cls: 'card gray fz-node hidden' });
  }).join('');
  var LP_NODE_IDS = LP_ST.map(function (s, k) { return 'fz1-lp-n' + k; }).join(' ');
  var lpTok = function (a, k) { var p = lpPt(k, 0.66); a.move('fz1-lp-tok', Math.round(p.x - 36), Math.round(p.y - 13)); };
  var lpPaint = painter(LP_NODE_IDS + ' fz1-lp-emp fz1-lp-tok fz1-lp-mid fz1-lp-week fz1-lp-mod fz1-lp-moral');
  var LP_BASE = LP_NODE_IDS + ' fz1-lp-mid';
  var lpMid = function (a, html) { a.set('fz1-lp-mid', html); };
  S.push({
    level: 'core', id: 'independent-loop', title: '独立したビジネスのループ', pillar: '基本', file: 'independent-loop.md',
    tag: '独立すると、<b>ループ全体</b>を自分で担います。見つける、受注、合意、納品、入金、広げる。',
    code: lp.code,
    html:
      svg([0, 1, 2, 3, 4, 5].map(lpWire).join('')) + lpNodes +
      I('fz1-lp-tok', 189, 102, '顧客', { w: 72, cls: 'fz-tok amber hidden' }) +
      I('fz1-lp-mid', 140, 188, '', { w: 170, cls: 'fz-note hidden', style: 'text-align:center' }) +
      I('fz1-lp-emp', 470, 44, '<div class="hd">会社員の場合</div>' +
        LP_ST.map(function (s, k) {
          return '<div class="fz-line ' + (k === 3 ? 'green fz-hi' : 'gray') + '"><span>' + s[0] + '</span><b>' + (k === 3 ? '自分' : '会社') + '</b></div>';
        }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('fz1-lp-week', 470, 44, '<div class="hd">現実的な 40 時間の週</div>' +
        '<div class="fz1-week">' + WEEK.map(function (w) {
          return '<span style="width:' + (w[1] / WEEK_H * 100) + '%;background:var(--' + w[2] + ')"></span>';
        }).join('') + '</div>' +
        '<div class="fz1-leg">' + WEEK.map(function (w) {
          return '<span><i style="background:var(--' + w[2] + ')"></i>' + w[0] + ' ' + w[1] + ' h</span>';
        }).join('') + '</div>' +
        '<div class="fz-cap" style="margin-top:8px">' + F('有償のクライアント作業：週の {p}%', { p: WEEK_PAID }) + '</div>',
        { w: 310, cls: 'card blue hidden' }) +
      I('fz1-lp-mod', 470, 222, '<div class="hd">3 つの売り方</div>' +
        '<div class="fz1-model"><b>フリーランサー</b> 成果物</div>' +
        '<div class="fz1-model"><b>業務委託</b> 時間</div>' +
        '<div class="fz1-model"><b>コンサル</b> 助言・成果</div>', { w: 310, cls: 'card purple hidden' }) +
      moral('fz1-lp-moral', 'これからは営業も法務も請求も自分の仕事'),
    steps: [
      { line: lp.at('h', 'emp', 'emp1', 'emp2'), say: '会社員なら、会社がクライアントを見つけ、契約し、請求書を送ります。あなたは主に<b>納品</b>して給料をもらいます。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-emp');
        LP_ST.forEach(function (s, k) { tone(a, 'fz1-lp-n' + k, k === 3 ? 'green' : 'gray'); a.text('fz1-lp-s' + k, k === 3 ? '自分' : '会社'); });
        a.text('fz1-lp-mid', '各仕事は誰が？');
      }, wait: 3400 },
      { line: lp.at('loop'), say: '独立すると<b>6 つの仕事すべて</b>が自分のものです。それがつながって、事業を続けるループになります。', run: function (a) {
        lpPaint(a, LP_BASE);
        LP_ST.forEach(function (s, k) { tone(a, 'fz1-lp-n' + k, 'blue'); a.text('fz1-lp-s' + k, s[1]); });
        a.flash(LP_NODE_IDS); lpMid(a, '6 つすべてが自分の仕事');
      }, wait: 3400 },
      { line: lp.at('find'), say: '<b>見つける：</b>まず存在を知ってもらう必要があります。最初のクライアントの多くは、紹介や元同僚から来ます。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); lpTok(a, 0); tone(a, 'fz1-lp-n0', 'green');
        lpMid(a, '紹介、元同僚、発信');
      }, wait: 3400 },
      { line: lp.at('win', 'agree'), say: 'ヒアリングと提案で<b>受注</b>し、範囲、料金、書面の契約に<b>合意</b>します。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w0'); tone(a, 'fz1-lp-n1', 'green');
        lpTok(a, 1);
        a.later(900, function () { a.draw('fz1-lp-w1'); tone(a, 'fz1-lp-n2', 'green'); lpTok(a, 2); });
        lpMid(a, '提案、そして契約締結');
      }, wait: 3800 },
      { line: lp.at('deliver'), say: '<b>納品</b>だけが、クライアントがお金を払う部分です。それ以外は無償の仕事なので、時間を確保しましょう。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w2'); tone(a, 'fz1-lp-n3', 'green'); lpTok(a, 3);
        lpMid(a, '有償の時間');
      }, wait: 3400 },
      { line: lp.at('paid'), say: '<b>入金：</b>お金が届くまで仕事は終わりません。請求書を送り、フォローするのは自分です。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w3'); tone(a, 'fz1-lp-n4', 'green'); lpTok(a, 4);
        a.send('fz1-lp-n4', 'fz1-lp-mid', '¥');
        lpMid(a, '請求、リマインド、入金');
      }, wait: 3400 },
      { line: lp.at('grow'), say: '<b>広げる：</b>満足したクライアントは知り合いに話します。その紹介でループが再び始まり、一番安く得られるクライアントになります。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w4'); tone(a, 'fz1-lp-n5', 'green'); lpTok(a, 5);
        a.later(800, function () { a.draw('fz1-lp-w5'); a.send('fz1-lp-n5', 'fz1-lp-n0', '紹介'); });
        lpMid(a, '紹介で次の一周が始まる');
      }, wait: 3800 },
      { line: lp.at('week', 'week1', 'week2'), say: F('つまり現実的な週は 40 時間すべて請求できるわけではありません。クライアント作業は約 <b>{p}%</b>、残りはループを回すための時間です。', { p: WEEK_PAID }), run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-week'); a.draw('fz1-lp-w0 fz1-lp-w1 fz1-lp-w2 fz1-lp-w3 fz1-lp-w4 fz1-lp-w5');
        lpMid(a, 'すべての段階を動かし続ける');
      }, wait: 3800 },
      { line: lp.at('mod', 'mod1', 'mod2', 'mod3'), say: '売り方は 3 つ：<b>成果物</b>（フリーランサー）、<b>時間</b>（業務委託）、<b>助言と成果</b>（コンサルタント）。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-week fz1-lp-mod');
      }, wait: 3800 },
      { say: '独立とは、<b>営業・法務・請求</b>の担当でもあるということ。そのすべてを計画しましょう。', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-week fz1-lp-mod fz1-lp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Billable Hours, Honestly ======================= */
  var bh = notes([
    ['h', '# 請求できる時間を正直に'],
    ['h2', '休みや営業の時間に、フリーランサーへお金を払う人はいない'],
    ['', ''],
    ['emp', '# 会社員'],
    ['emp1', '- 52 週 × 40 時間 = 2,080 時間分の給料'],
    ['emp2', '- 祝日と有給休暇を含む'],
    ['', ''],
    ['off', '# 請求できない週（例）'],
    ['vac', '- 休暇：3 週'],
    ['hol', '- 祝日：約 3 週（日本は 16 日）'],
    ['sick', '- 病気と案件の空き：1 週'],
    ['work', '- 45 週 × 40 時間 = 1,800 時間の稼働'],
    ['', ''],
    ['nb', '# 誰も払わない仕事'],
    ['nb1', '- 営業と提案：20%'],
    ['nb2', '- 事務と帳簿：10%'],
    ['nb3', '- 学習：10%'],
    ['', ''],
    ['res', '# 結果'],
    ['res1', '- 請求可能：1,800 の 60% = 1,080 時間'],
    ['res2', '- 年間の必要額は 2,080 ではなく 1,080 で割る']
  ], 'billable-hours');
  var BH_WEEKS = 52, BH_HPW = 40;
  var BH_VAC = [29, 30, 50], BH_HOL = [0, 17, 40], BH_SICK = [46];
  var BH_EMP = BH_WEEKS * BH_HPW;
  var BH_W1 = BH_WEEKS - BH_VAC.length, BH_W2 = BH_W1 - BH_HOL.length, BH_W3 = BH_W2 - BH_SICK.length;
  var BH_WORK = BH_W3 * BH_HPW;
  var BH_NB = [['営業', 0.20, 'blue'], ['事務', 0.10, 'amber'], ['学習', 0.10, 'purple']];
  var BH_NBH = BH_NB.map(function (n) { return Math.round(BH_WORK * n[1]); });
  var BH_BILL = BH_WORK - BH_NBH.reduce(function (s, h) { return s + h; }, 0);
  var BH_PCT = Math.round(BH_BILL / BH_WORK * 100), BH_VS = Math.round(BH_BILL / BH_EMP * 100);
  if (BH_EMP !== 2080 || BH_W3 !== 45 || BH_WORK !== 1800 || BH_NBH.join() !== '360,180,180' || BH_BILL !== 1080 || BH_PCT !== 60 || BH_VS !== 52) throw new Error('billable-hours: data');
  var bhCells = '';
  for (var w = 0; w < BH_WEEKS; w++) bhCells += '<i class="fz1-cell" id="fz1-bh-c' + w + '"></i>';
  var bhPaint = painter('fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-cmp fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-moral');
  var bhCells2 = function (a, list, cls) { a.add(list.map(function (k) { return 'fz1-bh-c' + k; }), cls); };
  var bhSeg = function (a, id, left, width, text) { a.css(id, 'left', left + '%'); a.css(id, 'width', width + '%'); a.text(id, text); };
  S.push({
    level: 'core', id: 'billable-hours', title: '請求できる時間を正直に', pillar: '時間', file: 'billable-hours.md',
    tag: 'フリーランサーが請求できる時間は、会社員が給料をもらう時間よりずっと少ない。<b>請求可能時間</b>を正直に数えましょう。',
    code: bh.code,
    html:
      I('fz1-bh-year', 30, 30, '<div class="hd">あなたの 1 年：52 週</div><div class="fz1-grid">' + bhCells + '</div>' +
        '<div class="fz-cap" style="margin-top:8px"><span class="chip amber">休暇</span> <span class="chip purple">祝日</span> <span class="chip red">病気・空き</span></div>',
        { w: 380, cls: 'card green hidden' }) +
      I('fz1-bh-cnt', 440, 30, '<div class="hd">計算</div>' +
        '<div class="field"><i>請求できる週</i><b id="fz1-bh-v0">52</b></div>' +
        '<div class="field"><i>稼働時間</i><b id="fz1-bh-v1">2,080</b></div>' +
        '<div class="field"><i>請求可能時間</i><b id="fz1-bh-v2">?</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I('fz1-bh-hrs', 30, 206, '<div class="hd">1 年の稼働時間</div><div class="fz1-hours">' +
        '<span class="fz1-seg green" id="fz1-bh-g0"></span>' +
        '<span class="fz1-seg blue hidden" id="fz1-bh-g1"></span>' +
        '<span class="fz1-seg amber hidden" id="fz1-bh-g2"></span>' +
        '<span class="fz1-seg purple hidden" id="fz1-bh-g3"></span></div>' +
        '<div class="fz-cap" id="fz1-bh-leg" style="margin-top:6px"></div>', { w: 740, cls: 'card gray hidden' }) +
      I('fz1-bh-cmp', 30, 310, '<div class="hd">給料の時間と請求可能時間</div>' +
        '<div class="fz1-cmp"><span>会社員（給料）</span><div class="fz-bar"><i class="gray" id="fz1-bh-b0"></i></div><b>' + num(BH_EMP) + '</b></div>' +
        '<div class="fz1-cmp"><span>あなた（請求可能）</span><div class="fz-bar"><i class="green" id="fz1-bh-b1"></i></div><b>' + num(BH_BILL) + '</b></div>',
        { w: 740, cls: 'card purple hidden' }) +
      moral('fz1-bh-moral', '勤務時間ではなく、請求可能時間で計画する'),
    steps: [
      { line: bh.at('h', 'emp', 'emp1', 'emp2'), say: F('会社員は年 <b>{h} 時間</b>分の給料をもらいます。52 週 × 40 時間で、祝日と有給休暇も含まれます。', { h: num(BH_EMP) }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt');
      }, wait: 3600 },
      { line: bh.at('off', 'vac'), say: F('フリーランサーに有給休暇はありません。<b>{n} 週</b>休めば、その週の収入はゼロです。', { n: BH_VAC.length }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt'); bhCells2(a, BH_VAC, 'fz1-vac'); a.set('fz1-bh-v0', String(BH_W1));
      }, wait: 3400 },
      { line: bh.at('hol'), say: '<b>祝日</b>はクライアントも休みです。日本の国民の祝日は 16 日、約 3 週分の稼働日です。', run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt'); bhCells2(a, BH_HOL, 'fz1-hol'); a.set('fz1-bh-v0', String(BH_W2));
      }, wait: 3400 },
      { line: bh.at('sick'), say: F('<b>病気や案件の空き</b>に 1 週を見込みます。働けるのは <b>{w} 週</b>です。', { w: BH_W3 }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt'); bhCells2(a, BH_SICK, 'fz1-sick'); a.set('fz1-bh-v0', String(BH_W3));
      }, wait: 3400 },
      { line: bh.at('work'), say: F('{w} 週 × 40 時間 = <b>{h} 時間の稼働</b>。でも、すべてを請求できるわけではありません。', { w: BH_W3, h: num(BH_WORK) }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs'); a.set('fz1-bh-v1', num(BH_WORK));
        bhSeg(a, 'fz1-bh-g0', 0, 100, num(BH_WORK) + ' h'); a.text('fz1-bh-leg', 'すべての稼働時間');
      }, wait: 3400 },
      { line: bh.at('nb', 'nb1'), say: F('<b>営業と提案</b>に約 20%：{h} 時間の電話、メール、見積もりは誰も払ってくれません。', { h: BH_NBH[0] }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1');
        bhSeg(a, 'fz1-bh-g0', 0, 80, num(BH_WORK - BH_NBH[0]) + ' h');
        bhSeg(a, 'fz1-bh-g1', 80, 20, BH_NBH[0] + ' h');
        a.text('fz1-bh-leg', '緑：クライアント作業 · 青：営業');
      }, wait: 3600 },
      { line: bh.at('nb2', 'nb3'), say: F('<b>事務</b>（請求、帳簿、税金）と<b>学習</b>にそれぞれ約 10%：さらに {a} 時間です。', { a: BH_NBH[1] + BH_NBH[2] }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3');
        bhSeg(a, 'fz1-bh-g0', 0, BH_PCT, num(BH_BILL) + ' h');
        bhSeg(a, 'fz1-bh-g1', 60, 20, BH_NBH[0] + ' h');
        bhSeg(a, 'fz1-bh-g2', 80, 10, BH_NBH[1] + ' h');
        bhSeg(a, 'fz1-bh-g3', 90, 10, BH_NBH[2] + ' h');
        a.text('fz1-bh-leg', '緑：クライアント作業 · 青：営業 · 黄：事務 · 紫：学習');
      }, wait: 3600 },
      { line: bh.at('res', 'res1'), say: F('残りが請求可能時間：<b>{b} 時間</b>。稼働時間の {p}%、会社員の給料の時間の {v}% にすぎません。', { b: num(BH_BILL), p: BH_PCT, v: BH_VS }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-cmp');
        a.set('fz1-bh-v2', num(BH_BILL));
        a.css('fz1-bh-b0', 'width', '100%'); a.css('fz1-bh-b1', 'width', BH_VS + '%');
      }, wait: 3800 },
      { line: bh.at('res2'), say: F('だから料金を決めるときは、必要額を {e} ではなく <b>{b}</b> で割ります。次の課でまさにそれをします。', { b: num(BH_BILL), e: num(BH_EMP) }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-cmp');
        a.add('fz1-bh-cmp', 'glow');
      }, wait: 3600 },
      { say: '勤務時間ではなく、<b>請求可能時間</b>で計画しましょう。', run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-cmp fz1-bh-moral');
        a.rm('fz1-bh-cmp', 'glow');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Your Floor Rate ======================= */
  var fr = notes([
    ['h', '# 最低単価'],
    ['h2', '生活と事業をまかなえる、いちばん低い料金'],
    ['', ''],
    ['need', '# 1 年でまかなう金額（例）'],
    ['inc', '- 希望する収入：¥6,000,000'],
    ['cost', '- 事業の経費：¥720,000'],
    ['cost1', '  （PC とソフト、コワーキング、会計士）'],
    ['tax', '- 税金と保険の積立：売上の 25%'],
    ['tax1', '  （例にすぎません。自分の割合は税理士に相談）'],
    ['', ''],
    ['calc', '# 計算式'],
    ['calc1', '- 売上 = （収入 + 経費）÷（1 − 25%）'],
    ['calc2', '- 最低単価 = 売上 ÷ 請求可能時間'],
    ['day', '- 日額 = 時間単価 × 8'],
    ['', ''],
    ['cmp', '# 高く見える理由'],
    ['cmp1', '- 会社員：¥6,000,000 ÷ 2,080 時間'],
    ['cmp2', '- 差額は無償の時間、経費、リスクの分'],
    ['', ''],
    ['price', '# 最低単価は価格ではない'],
    ['price1', '- 最低単価を下回らない'],
    ['price2', '- 相場と価値に向けて価格を上げる'],
    ['risk', '- 請求可能時間が減ると最低単価は上がる']
  ], 'floor-rate');
  var FR_INC = 6000000, FR_COSTS = [240000, 360000, 120000], FR_TAX = 0.25, FR_H = 1080, FR_H2 = 900, FR_EMP_H = 2080;
  var FR_COST = FR_COSTS.reduce(function (s, c) { return s + c; }, 0);
  var FR_REV = (FR_INC + FR_COST) / (1 - FR_TAX);
  var FR_TAXV = FR_REV - FR_INC - FR_COST;
  var FR_RAW = FR_REV / FR_H, FR_FLOOR = Math.ceil(FR_RAW / 100) * 100, FR_DAY = FR_FLOOR * 8;
  var FR_EMP = FR_INC / FR_EMP_H, FR_X = FR_FLOOR / FR_EMP, FR_RAW2 = FR_REV / FR_H2;
  var FR_MKT = 11000, FR_VAL = 14000;
  if (FR_COST !== 720000 || FR_REV !== 8960000 || FR_TAXV !== 2240000 || Math.round(FR_RAW) !== 8296 || FR_FLOOR !== 8300 ||
    FR_DAY !== 66400 || Math.round(FR_EMP) !== 2885 || FR_X.toFixed(1) !== '2.9' || Math.round(FR_RAW2) !== 9956) throw new Error('floor-rate: data');
  /* tower: 30 px per ¥1M, base line at y = 360 */
  var FR_PX = 30 / 1000000, FR_BASE = 360;
  var frH = function (v) { return Math.round(v * FR_PX); };
  var FR_T0 = FR_BASE - frH(FR_INC), FR_T1 = FR_T0 - frH(FR_COST), FR_T2 = FR_T1 - frH(FR_TAXV);
  var frPin = function (v) { return ((v - 6000) / (16000 - 6000) * 100).toFixed(1) + '%'; };
  var frPaint = painter('fz1-fr-b0 fz1-fr-b1 fz1-fr-b2 fz1-fr-l1 fz1-fr-l2 fz1-fr-tot fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-c3 fz1-fr-rate fz1-fr-day fz1-fr-cmp fz1-fr-scale fz1-fr-moral');
  var FR_TOWER = 'fz1-fr-b0 fz1-fr-b1 fz1-fr-b2 fz1-fr-l1 fz1-fr-l2 fz1-fr-tot';
  S.push({
    level: 'core', id: 'floor-rate', title: '最低単価', pillar: '料金', file: 'floor-rate.md',
    tag: '請求可能時間から、収入・経費・税金をまかなえる<b>いちばん低い単価</b>を計算します。',
    code: fr.code,
    html:
      I('fz1-fr-axis', 40, FR_BASE, '', { w: 300, cls: 'fz-axis' }) +
      I('fz1-fr-b0', 50, FR_T0, '<span>' + yen(FR_INC) + '</span><small>希望する収入</small>', { w: 160, h: frH(FR_INC), cls: 'fz1-blk green hidden' }) +
      I('fz1-fr-b1', 50, FR_T1, '', { w: 160, h: frH(FR_COST), cls: 'fz1-blk amber hidden' }) +
      I('fz1-fr-b2', 50, FR_T2, '', { w: 160, h: frH(FR_TAXV), cls: 'fz1-blk purple hidden' }) +
      I('fz1-fr-l1', 222, FR_T1 - 4, '経費 ' + yen(FR_COST), { w: 130, cls: 'fz-cap hidden' }) +
      I('fz1-fr-l2', 222, FR_T2 + 18, '税金と保険 ' + yen(FR_TAXV), { w: 130, cls: 'fz-cap hidden' }) +
      I('fz1-fr-tot', 30, FR_T2 - 52, '<div class="fz-cap">必要な売上</div><div class="fz-big">' + yen(FR_REV) + '</div>', { w: 300, cls: 'hidden' }) +
      I('fz1-fr-calc', 370, 30, '<div class="hd">最低単価</div>' +
        '<div class="fz-line gray"><span>必要な売上</span><b>' + yen(FR_REV) + '</b></div>' +
        '<div class="fz-line blue hidden" id="fz1-fr-c1"><span>÷ 請求可能時間</span><b>' + num(FR_H) + ' h</b></div>' +
        '<div class="fz-line green hidden" id="fz1-fr-c2"><span>= 時間あたり</span><b>' + yen(FR_RAW) + '</b></div>' +
        '<div class="fz-line red hidden" id="fz1-fr-c3"><span>' + F('請求可能 {h} 時間の場合', { h: FR_H2 }) + '</span><b>' + yen(FR_RAW2) + '</b></div>',
        { w: 400, cls: 'card blue hidden' }) +
      I('fz1-fr-rate', 370, 196, '<div class="fz-cap">最低単価（切り上げ）</div><div class="fz-big">' + yen(FR_FLOOR) + '<small> /h</small></div>', { w: 190, cls: 'card green hidden' }) +
      I('fz1-fr-day', 580, 196, '<div class="fz-cap">日額（× 8 時間）</div><div class="fz-big">' + yen(FR_DAY) + '</div>', { w: 190, cls: 'card green hidden' }) +
      I('fz1-fr-cmp', 370, 288, '<div class="hd">時間あたり</div>' +
        '<div class="fz1-cmp" style="grid-template-columns:130px 1fr 70px"><span>会社員</span><div class="fz-bar"><i class="gray" id="fz1-fr-e0"></i></div><b>' + yen(FR_EMP) + '</b></div>' +
        '<div class="fz1-cmp" style="grid-template-columns:130px 1fr 70px"><span>最低単価</span><div class="fz-bar"><i class="green" id="fz1-fr-e1"></i></div><b>' + yen(FR_FLOOR) + '</b></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('fz1-fr-scale', 370, 288, '<div class="hd">価格の位置（時間あたり）</div><div class="fz1-scale" style="margin:6px 10px 40px">' +
        '<i class="fz1-pin red" style="left:' + frPin(FR_FLOOR) + '"></i><span class="fz1-pinl" style="left:' + frPin(FR_FLOOR) + '">最低<br>' + yen(FR_FLOOR) + '</span>' +
        '<i class="fz1-pin amber" style="left:' + frPin(FR_MKT) + '"></i><span class="fz1-pinl" style="left:' + frPin(FR_MKT) + '">相場<br>' + yen(FR_MKT) + '</span>' +
        '<i class="fz1-pin green" style="left:' + frPin(FR_VAL) + '"></i><span class="fz1-pinl" style="left:' + frPin(FR_VAL) + '">価値<br>' + yen(FR_VAL) + '</span></div>',
        { w: 400, cls: 'card amber hidden' }) +
      moral('fz1-fr-moral', '最低単価から上で価格を決め、決して下回らない'),
    steps: [
      { line: fr.at('h', 'need', 'inc'), say: F('まず 1 年で稼ぎたい額から：<b>{i}</b>、よい給料くらいです。', { i: yen(FR_INC) }), run: function (a) {
        frPaint(a, 'fz1-fr-b0');
      }, wait: 3200 },
      { line: fr.at('cost', 'cost1'), say: F('会社が払っていた<b>事業の経費</b>を足します。PC とソフト、コワーキングの席、会計士：{c}。', { c: yen(FR_COST) }), run: function (a) {
        frPaint(a, 'fz1-fr-b0 fz1-fr-b1 fz1-fr-l1'); a.flash('fz1-fr-b1');
      }, wait: 3600 },
      { line: fr.at('tax', 'tax1', 'calc', 'calc1'), say: F('<b>税金と保険</b>の分を積み立てます。ここでは例として売上の 25%。必要な売上は {r} です。', { r: yen(FR_REV) }), run: function (a) {
        frPaint(a, FR_TOWER); a.flash('fz1-fr-b2');
      }, wait: 3800 },
      { line: fr.at('calc2'), say: F('前の課の<b>請求可能時間</b> {h} で割ります（2,080 ではありません）。時間あたり {r} です。', { h: num(FR_H), r: yen(FR_RAW) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2');
        a.send('fz1-fr-tot', 'fz1-fr-calc', yen(FR_REV));
      }, wait: 3800 },
      { line: fr.at('calc2'), say: F('切り上げると、<b>最低単価</b>は時間あたり {f}。これを下回ると、お金を払って働いているのと同じです。', { f: yen(FR_FLOOR) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate'); a.flash('fz1-fr-rate');
      }, wait: 3400 },
      { line: fr.at('day'), say: F('多くのクライアントは日単位で考えます。最低単価で 8 時間なら<b>日額</b>は {d} です。', { d: yen(FR_DAY) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate fz1-fr-day'); a.flash('fz1-fr-day');
      }, wait: 3400 },
      { line: fr.at('cmp', 'cmp1', 'cmp2'), say: F('会社員で同じ収入なら時間あたり {e}。最低単価はその <b>{x} 倍</b>です。無償の時間、経費、リスクをまかなうからです。', { e: yen(FR_EMP), x: FR_X.toFixed(1) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate fz1-fr-day fz1-fr-cmp');
        a.css('fz1-fr-e0', 'width', (FR_EMP / FR_FLOOR * 100).toFixed(1) + '%'); a.css('fz1-fr-e1', 'width', '100%');
      }, wait: 4000 },
      { line: fr.at('price', 'price1', 'price2'), say: F('最低単価は最低ラインで、価格ではありません。相場が {m} で、クライアントにとっての価値がさらに高いなら、<b>上に</b>価格を設定します。', { m: yen(FR_MKT) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate fz1-fr-day fz1-fr-scale');
      }, wait: 4000 },
      { line: fr.at('risk'), say: F('時間に注意：請求可能時間が {h} 時間だけだと、最低単価は <b>{r}</b> に上がります。営業が不調な年は最低ラインが上がります。', { h: FR_H2, r: yen(FR_RAW2) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-c3 fz1-fr-rate fz1-fr-day fz1-fr-scale'); a.flash('fz1-fr-c3');
      }, wait: 3800 },
      { say: '<b>最低単価</b>から上で価格を決め、決して下回らない。', run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-c3 fz1-fr-rate fz1-fr-day fz1-fr-scale fz1-fr-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'independent-loop': {
      facts: [
        ['フリーランサー', '決まった成果物（サイト、翻訳、デザイン）を複数のクライアントに売る'],
        ['業務委託（常駐型）', '一定期間クライアントのチームで働き、時間・日・月単位で請求する'],
        ['コンサルタント', '専門性を売る：診断、助言、成果に向けた支援'],
        ['パイプライン', '最初の接触から契約まで、各段階にいる見込み客の一覧'],
        ['稼働率', '稼働時間のうちクライアントに請求できる割合。独立した人では 50〜70% が一般的']
      ],
      pitfalls: [
        '1 つの案件で忙しい間に営業を完全に止め、終わったときに空の月が来る。',
        '請求とフォローを後回しにする。入金されない仕事は贈り物で、売上ではありません。',
        '範囲と料金を書面にする前に、口約束で作業を始める。'
      ],
      uses: [
        '週の計画：クライアント作業だけでなく、営業と事務にも固定の時間を確保する。',
        '時間単価が、給料を時間で割った額より高い理由をクライアントに説明する。'
      ],
      interview: [
        { q: '会社員から独立すると、何がいちばん変わりますか？', a: 'ループ全体を自分で担います。クライアントを見つけて受注し、契約、納品、請求、紹介まで。納品は週の一部にすぎないので、営業と事務の時間を計画します。' },
        { q: 'コンサルタントと業務委託はどう違いますか？', a: '業務委託は主にクライアントのチーム内で時間を売ります。コンサルタントは専門性を売り、助言と成果で評価され、固定料金や段階ごとの料金が多いです。' }
      ]
    },
    'billable-hours': {
      facts: [
        ['請求可能時間', 'クライアントに請求できる作業時間'],
        ['請求できない時間', '営業、提案、事務、帳簿、学習、移動：必要だが無償'],
        ['稼働率', '請求可能時間 ÷ 稼働時間（ここでは 1,080 ÷ 1,800 = 60%）'],
        ['日本の祝日', '日本の国民の祝日は年 16 日。年末年始に休むクライアントも多い']
      ],
      pitfalls: [
        '1 年のすべての週が請求できるかのように、2,080 時間で料金を決める。',
        '案件の間の空きを忘れる。独立して最初の数か月は特に多くなりがちです。',
        '測らない：1 か月時間を記録して、本当の請求可能な割合を知る。'
      ],
      uses: [
        '最低単価と年間の売上目標の材料。',
        '満席かどうかの判断：請求可能が約 70% を超えると、営業の時間はほとんど残りません。'
      ],
      interview: [
        { q: 'フリーランサーが毎週 40 時間請求できないのはなぜですか？', a: '毎週の一部は営業、提案、事務、学習に使い、休暇、病気、案件の空きで消える週もあるからです。現実的な請求可能時間は、稼働時間の 50〜70% が多いです。' }
      ]
    },
    'floor-rate': {
      facts: [
        ['最低単価', '収入、事業の経費、税金の積立をまかなえる最も低い時間単価'],
        ['計算式', '売上 =（収入 + 経費）÷（1 − 積立 %）、最低単価 = 売上 ÷ 請求可能時間'],
        ['日額', '時間単価 × 1 日の稼働時間（多くは 8）'],
        ['積立', '所得税、住民税、保険のために取っておくお金。適切な割合は収入や国によって違う']
      ],
      pitfalls: [
        '自分の経費をまかなえるか確かめずに、同業者の料金をまねる。',
        '給料 ÷ 2,080 を時間単価にする。無償の時間、経費、リスクが抜けています。',
        '最低単価をそのまま価格にし、相場や価値に向けて上げない。'
      ],
      uses: [
        'どんな依頼にも使える簡単な判定：実質単価は最低単価を上回っているか？',
        '見積もり、日額、顧問料の基準。'
      ],
      interview: [
        { q: 'クライアントに「あなたの単価は社員の時給の 3 倍だ」と言われました。どう答えますか？', a: '単価には、無償の営業と事務の時間、休暇、機材、保険、案件の空きのリスクが含まれていて、それらは通常、会社が負担していると説明します。そのうえで成果の価値に話を向けます。' }
      ]
    }
  });
})();

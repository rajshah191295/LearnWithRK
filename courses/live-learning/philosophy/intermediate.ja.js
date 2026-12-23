/* Human Philosophy — Intermediate lessons (level 'mid'): utilitarianism in depth, Kant's categorical
 * imperative, free will and determinism, the social contract.
 * Stage is 800 x 450 px; the right-hand panel shows plain-language NOTES (lang: 'notes') and a step's
 * `line` is the 0-indexed notes line(s) it highlights.
 * Every number on stage is computed from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep
 * link lands on the same picture as live playback. Figures, bubbles and quotes reuse track.css (ph-*);
 * new styles are in intermediate.css (dph-m-*). Quotes are limited to well-attested lines with sources. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dph-m-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return P + pre + k; }).join(' '); };
  var moral = function (id, text) { return I(P + id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* 12345 -> "12,345"; sgn adds + / − */
  var fmt = function (n) { return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sgn = function (n) { return (n < 0 ? '' : '+') + fmt(n); };

  /* stick figure (same drawing as the core lessons; styled by track.css ph-fig) */
  var FIG = '<svg viewBox="0 0 40 90" aria-hidden="true">' +
    '<path class="ph-limb" d="M20 23 V56 M20 56 L10 86 M20 56 L30 86"/>' +
    '<path class="ph-limb ph-a1" d="M20 33 L8 51 M20 33 L32 51"/>' +
    '<path class="ph-limb ph-a2" d="M20 33 L8 51 M20 33 L37 22"/>' +
    '<circle class="ph-head" cx="20" cy="12" r="10"/>' +
    '<path class="ph-smile" d="M15.5 11.5 Q20 15.5 24.5 11.5"/><path class="ph-frown" d="M15.5 14.5 Q20 10.5 24.5 14.5"/></svg>';
  var fig = function (id, x, y, w, cls) { return I(P + id, x, y, FIG, { w: w, h: Math.round(w * 90 / 40), cls: 'ph-fig ' + (cls || 'gray') + ' hidden' }); };
  var bub = function (id, x, y, w, html, cls) { return I(P + id, x, y, html, { w: w, cls: 'ph-bub ' + (cls || 'gray') + ' hidden' }); };
  var quote = function (id, x, y, w, q, src, cls) {
    return I(P + id, x, y, '<q>' + q + '</q><small>' + src + '</small>', { w: w, cls: 'ph-quote ' + (cls || 'purple') + ' hidden' });
  };
  var doc = function (id, x, y, w, title, sub, cls) {
    return I(P + id, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: w, cls: P + 'doc ' + (cls || 'gray') + ' hidden' });
  };
  var card = function (id, x, y, w, head, body, cls, h) {
    return I(P + id, x, y, '<div class="hd">' + head + '</div>' + body, { w: w, h: h, cls: 'card ' + P + 'card ' + (cls || 'gray') + ' hidden' });
  };
  var tag = function (id, x, y, w, html, cls) { return I(P + id, x, y, html, { w: w, cls: P + 'tag ' + (cls || 'gray') + ' hidden' }); };
  var meter = function (id, x, y, w, label, pct, val, cls) {
    return I(P + id, x, y, '<b class="ph-ml">' + label + '</b><span><i id="' + P + id + '-i" style="width:' + pct + '%"></i></span><em id="' + P + id + '-v">' + val + '</em>',
      { w: w, cls: 'ph-meter ' + (cls || 'green') + ' hidden' });
  };
  var setMeter = function (a, id, pct, val, t) { a.css(P + id + '-i', 'width', pct + '%'); a.text(P + id + '-v', val); if (t) tone(a, P + id, t); };

  var S = [];

  /* ======================= 1. Utilitarianism in depth ======================= */
  /* Riverton council: units = people × intensity × years; sign −1 = pain */
  var UO = [
    { t: '新しい公園', rows: [['住民', 2000, 1, 3, 1]] },
    { t: '診療所の時間延長', rows: [['患者', 300, 6, 5, 1]] },
    { t: '花火大会', rows: [['来場者', 5000, 2, 1, 1], ['近隣住民：騒音', 800, 3, 1, -1]] }
  ];
  var UL = ['A', 'B', 'C'], UX = [16, 188, 360];
  var uRow = function (r) { return r[4] * r[1] * r[2] * r[3]; };
  var uTot = UO.map(function (o) { return o.rows.reduce(function (s, r) { return s + uRow(r); }, 0); });
  var uMax = Math.max.apply(null, uTot), uBest = uTot.indexOf(uMax);
  if (uTot.join() !== '6000,9000,7600' || uBest !== 1 || uRow(UO[2].rows[0]) !== 10000) throw new Error('utilitarianism: data');
  var DIMS = ['強度', '持続性', '確実性', '近さ', '多産性', '純粋性', '範囲'], DUSED = [0, 1, 6];
  var uCode = [
    '# 功利主義をくわしく',
    'ベンサム（1748～1832）· J・S・ミル（1806～1873）',
    '正しい行為 = 幸福の総量が最大',
    '快楽はプラス、苦痛はマイナス',
    '',
    '# ベンサムの快楽計算',
    '強度 · 持続性 · 確実性 · 近さ',
    '多産性 · 純粋性 · 範囲（何人に及ぶか）',
    'ここでは：単位 = 人数 × 強度 × 年数',
    '- A 公園: ' + fmt(2000) + ' × 1 × 3 = ' + fmt(uTot[0]),
    '- B 診療所: 300 × 6 × 5 = ' + fmt(uTot[1]),
    '- C 花火大会: ' + fmt(uRow(UO[2].rows[0])) + ' − ' + fmt(-uRow(UO[2].rows[1])) + ' = ' + fmt(uTot[2]),
    '正味合計の最大: ' + UL[uBest],
    '公平性：「各人を 1 人として数える」',
    '',
    '# ミル：量だけでなく質も',
    '高級な快楽（知性、芸術、友情）',
    '「不満足なソクラテス」>「満足した愚か者」',
    '',
    '# 行為功利主義と規則功利主義',
    '行為：各行為をそれ自体の結果で判断',
    '規則：最も善をもたらす規則に従う',
    '',
    '# 難しい事例：臓器移植の外科医',
    '権利と信頼が計算の歯止めになる'
  ];
  S.push({
    level: 'mid', id: 'utilitarianism', title: '功利主義を深く学ぶ', pillar: '倫理', file: 'utilitarianism.md',
    tag: 'ベンサムの<b>幸福計算</b>を実際の選択で試し、ミルの高級な快楽、行為功利主義と規則功利主義を学びます。',
    code: uCode.join('\n'),
    html:
      doc('u-doc', 16, 20, 514, 'Riverton 議会：予算は 1 つ、選択肢は 3 つ', '幸福の単位 = 人数 × 強度 × 年数', 'blue') +
      doc('u-doc2', 16, 20, 514, 'Kai は土曜日に友人の引っ越しを手伝うと約束した', '同じ日の募金活動のほうが少しだけ多くの善をもたらす', 'purple') +
      UO.map(function (o, k) {
        return I(P + 'u-o' + k, UX[k], 92,
          '<div class="' + P + 'oh"><b>選択肢 ' + UL[k] + '</b><small>' + o.t + '</small></div>' +
          o.rows.map(function (r, j) {
            return '<div class="' + P + 'row ' + (r[4] > 0 ? 'green' : 'red') + ' hidden" id="' + P + 'u-r' + k + '-' + j + '">' +
              '<span><small>' + r[0] + '</small><b>' + sgn(uRow(r)) + '</b></span><code>' + fmt(r[1]) + ' × ' + r[2] + ' × ' + r[3] + '</code></div>';
          }).join('') +
          '<div class="' + P + 'tot hidden" id="' + P + 'u-t' + k + '">正味 <b>' + fmt(uTot[k]) + '</b></div>' +
          '<div class="' + P + 'bar hidden" id="' + P + 'u-b' + k + '"><i id="' + P + 'u-bi' + k + '"></i></div>',
          { w: 170, cls: 'card gray hidden' });
      }).join('') +
      tag('u-win', UX[uBest] - 15, 300, 200, '選択肢 ' + UL[uBest] + '：正味合計が最大', 'green') +
      card('u-act', 16, 100, 250, '行為功利主義者',
        '<p class="' + P + 'p">この 1 つの行為だけを数えます。募金の日のほうが、引っ越しよりも少し多くの幸福を生みます。</p>' +
        '<div class="' + P + 'verd red">→ 約束を破る</div>', 'amber') +
      card('u-rule', 280, 100, 250, '規則功利主義者',
        '<p class="' + P + 'p">皆が従ったときに最も善をもたらす規則はどれかを問います。約束が守られるからこそ信頼が保たれます。</p>' +
        '<div class="' + P + 'verd green">→ 約束を守る</div>', 'green') +
      fig('u-kai', 200, 272, 30, 'blue') + fig('u-fr', 268, 272, 30, 'amber') +
      I(P + 'u-nk', 165, 344, 'Kai', { w: 100, cls: 'ph-lab blue hidden' }) + I(P + 'u-nf', 233, 344, '友人', { w: 100, cls: 'ph-lab amber hidden' }) +
      bub('u-bf', 316, 282, 190, '<b>土曜日</b>、来てくれるよね？', 'amber ph-tl') +
      quote('u-q', 550, 20, 234, '…最大多数の最大幸福こそが、正と不正の尺度である。',
        'ジェレミー・ベンサム『<i>統治論断片</i>』（1776 年）', 'blue') +
      card('u-dims', 550, 182, 234, '快楽計算',
        '<div class="' + P + 'chips">' + DIMS.map(function (d, k) { return '<span class="chip gray" id="' + P + 'u-d' + k + '">' + d + '</span>'; }).join('') + '</div>' +
        '<p class="' + P + 'note">あらゆる快楽と苦痛について量る 7 つの基準。</p>', 'blue') +
      card('u-imp', 550, 20, 234, '公平性',
        '<p class="' + P + 'p"><b>「誰もが 1 人として数えられ、誰も 1 人以上には数えられない。」</b></p>' +
        '<p class="' + P + 'note">ミルが引用したベンサムの原則</p>' +
        '<div class="' + P + 'chips"><span class="chip green">見知らぬ人 = 1</span><span class="chip green">あなたの友人 = 1</span><span class="chip green">議員 = 1</span></div>', 'green') +
      quote('u-mq', 550, 20, 234, '満足した豚であるより、不満足な人間であるほうがよい。満足した愚か者であるより、不満足なソクラテスであるほうがよい。',
        'J・S・ミル『<i>功利主義</i>』（1863 年）第 2 章', 'green') +
      card('u-mill', 550, 200, 234, '量だけでなく質も',
        '<p class="' + P + 'p">知性、芸術、友情といった高級な快楽は、低級な快楽よりも上位にあります。</p>' +
        '<p class="' + P + 'note">誰が決めるのか？ 両方を知っている人です。</p>', 'green') +
      card('u-tp', 550, 20, 234, '難しい事例：臓器移植',
        '<p class="' + P + 'p">臓器がなければ 5 人の患者が死にます。健康な来院者 1 人が 5 人全員に適合します。</p>' +
        '<div class="' + P + 'verd red">単純な計算：5 人救命 &gt; 1 人の犠牲</div>' +
        '<p class="' + P + 'p">ほぼ全員がこれを誤りだと言います。規則功利主義者の答え：誰も病院に行けなくなる。<b>権利</b>を歯止めとして加える人もいます。</p>', 'red') +
      moral('u-moral', '全員の幸福を平等に数え、その合計を難しい事例で検証する'),
    steps: [
      { line: [0, 1, 2, 3], say: '功利主義は行為をただ 1 つの基準、つまりそれがもたらす<b>幸福の総量</b>で判断します。快楽はプラス、苦痛はマイナスです。', run: function (a) {
        a.show(P + 'u-doc ' + ids('u-o', range(3)) + ' ' + P + 'u-q');
      }, wait: 3400 },
      { line: [5, 6, 7], say: 'ベンサムの<b>快楽計算</b>は、量るべき 7 つの基準を挙げます。強度、持続性、確実性、近さ、多産性、純粋性、範囲です。', run: function (a) {
        a.show(P + 'u-dims'); a.flash(P + 'u-dims');
      }, wait: 3600 },
      { line: [8, 9], say: 'Riverton の議会が選択肢 A（新しい公園）を採点します。住民 ' + fmt(2000) + ' 人 × 強度 1 × 3 年 = <b>' + fmt(uTot[0]) + '</b> 単位です。', run: function (a) {
        tone(a, ids('u-d', DUSED), 'blue');
        a.show(P + 'u-r0-0 ' + P + 'u-t0 ' + P + 'u-b0'); tone(a, P + 'u-o0', 'blue');
        a.css(P + 'u-bi0', 'width', Math.round(100 * uTot[0] / uMax) + '%');
      }, wait: 3600 },
      { line: [10, 11, 12], say: '診療所が助ける人は少ないものの、効果は大きく <b>' + fmt(uTot[1]) + '</b> です。花火大会の ' + fmt(uRow(UO[2].rows[0])) + ' は騒音の苦痛で <b>' + fmt(uTot[2]) + '</b> に減ります。B の勝ちです。', run: function (a) {
        a.show(P + 'u-r1-0 ' + P + 'u-t1 ' + P + 'u-b1'); tone(a, P + 'u-o1', 'blue');
        a.css(P + 'u-bi1', 'width', Math.round(100 * uTot[1] / uMax) + '%');
        a.later(700, function () {
          a.show(P + 'u-r2-0 ' + P + 'u-r2-1 ' + P + 'u-t2 ' + P + 'u-b2'); tone(a, P + 'u-o2', 'blue');
          a.css(P + 'u-bi2', 'width', Math.round(100 * uTot[2] / uMax) + '%');
        });
        a.later(1500, function () { tone(a, P + 'u-o' + uBest, 'green'); a.add(P + 'u-o' + uBest, 'glow'); a.show(P + 'u-win'); });
      }, wait: 4200 },
      { line: 13, say: '<b>公平性</b>：誰もが 1 人として数えられます。議員自身の通りにも、あなたの通りにも、余分な重みはありません。', run: function (a) {
        a.hide(P + 'u-q ' + P + 'u-dims'); a.show(P + 'u-imp'); a.flash(P + 'u-imp');
      }, wait: 3400 },
      { line: [15, 16, 17], say: 'ミルは<b>質</b>を加えました。より高級な快楽があるのです。両方を知る人は、苦しみを伴っても思索の生活を選びます。', run: function (a) {
        a.hide(P + 'u-imp'); a.show(P + 'u-mq ' + P + 'u-mill');
      }, wait: 3800 },
      { line: [19, 20, 21], say: 'Kai は友人の引っ越しを手伝うと約束しました。<b>行為</b>功利主義者はこの 1 つの行為を数えて「破る」と答えます。<b>規則</b>功利主義者は最も善をもたらす規則を問い、「守る」と答えます。', run: function (a) {
        a.hide(P + 'u-doc ' + ids('u-o', range(3)) + ' ' + P + 'u-win');
        a.show(P + 'u-doc2 ' + P + 'u-act ' + P + 'u-kai ' + P + 'u-fr ' + P + 'u-nk ' + P + 'u-nf ' + P + 'u-bf'); a.later(800, function () { a.show(P + 'u-rule'); a.flash(P + 'u-rule'); });
      }, wait: 4200 },
      { line: [23, 24], say: '難しい事例：外科医は <b>1 人</b>の来院者を犠牲にすれば <b>5 人</b>を救えます。計算は「やれ」と言い、ほぼ全員が「だめだ」と言います。', run: function (a) {
        a.hide(P + 'u-mq ' + P + 'u-mill'); a.show(P + 'u-tp'); a.flash(P + 'u-tp');
      }, wait: 4000 },
      { line: [2, 13, 24], say: '功利主義をひと言で：<b>全員の</b>幸福を平等に数え、その結果を権利と信頼に照らして確かめること。', run: function (a) {
        a.show(P + 'u-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Kant's categorical imperative ======================= */
  /* universal-law test: as more of N people adopt the false-promise maxim, fewer promises are believed */
  var KN = 5, KTRUST = range(KN + 1).map(function (k) { return Math.round(100 * (KN - k) / KN); });
  if (KTRUST[0] !== 100 || KTRUST[KN] !== 0 || KTRUST.length !== 6) throw new Error('kant-duty: data');
  var KFX = function (k) { return 268 + k * 50; };
  var kCode = [
    '# カントの道徳法則（『基礎づけ』1785 年）',
    '無制限に善いのは善意志だけ',
    '商人：得になるから正直',
    '- 義務に適っているが、義務に基づいてはいない',
    '',
    '# 2 種類の「べき」',
    '仮言的：X を望むなら Y をせよ',
    '定言的：Y をせよ（「もし」はない）',
    '',
    '# 方式 1：普遍的法則',
    '意志できる格率にのみ従って行為せよ',
    '— 万人のための法則として',
    '検証：「金を借りるための偽りの約束」',
    '- 皆がそうすれば、誰も約束を信じない',
    '- 格率が自滅する → 禁止',
    '検証：「困っている人を決して助けない」',
    '- 考えることはできるが、意志はできない',
    '',
    '# 方式 2：人間性',
    '人を決して単に手段としてのみ扱わず、',
    'つねに同時に目的そのものとして扱え',
    'タクシーに乗り運賃を払う：問題なし',
    '運転手をだます：単なる手段',
    '',
    '# 難しい事例：戸口の人殺し'
  ];
  S.push({
    level: 'mid', id: 'kant-duty', title: 'カントの定言命法', pillar: '倫理', file: 'kant-duty.md',
    tag: '行為の規則を確かめるカントのテスト：<b>万人</b>がそれに従って行為できるか？ 人を決して単なる道具としてではなく、<b>目的</b>として扱っているか？',
    code: kCode.join('\n'),
    html: svg(wire(P + 'k-ar', 'M 210 96 H 244', { cls: P + 'arw' })) +
      doc('k-doc', 16, 20, 514, 'カントの正直な商人', '客を決してだまさない。子どもであっても', 'amber') +
      bub('k-bs', 40, 100, 236, 'いつも正しいお釣り：<b>商売のためになる</b>から。', 'amber') +
      fig('k-shop', 196, 160, 44, 'amber') +
      fig('k-kid', 372, 222, 32, 'blue') +
      I(P + 'k-ctr', 120, 246, '<span>店</span>', { w: 220, h: 64, cls: P + 'ctr hidden' }) +
      tag('k-t1', 30, 330, 230, '✓ 義務に適っている', 'green') +
      tag('k-t2', 290, 330, 230, '? 義務に基づいてはいない', 'amber') +
      card('k-hyp', 16, 40, 250, '仮言命法',
        '<div class="' + P + 'big">合格<i>したいなら</i>、勉強せよ。</div><p class="' + P + 'p">その目的を望んでいる間だけ拘束します。</p>' +
        '<div class="' + P + 'res amber">健康になりたいなら、運動せよ。</div><div class="' + P + 'res amber">おいしいコーヒーが飲みたいなら、豆を挽きたてにせよ。</div>', 'amber') +
      card('k-cat', 280, 40, 250, '定言命法',
        '<div class="' + P + 'big">嘘をつくな。</div><p class="' + P + 'p">「もし」はありません。何を望むかにかかわらず、すべての理性的存在者を拘束します。</p>' +
        '<div class="' + P + 'res purple">約束を守れ。</div><div class="' + P + 'res purple">困っている人を助けよ。</div>', 'purple') +
      I(P + 'k-cn', 16, 300, 'カントにとって道徳は<b>定言的</b>です。たまたま何を望んでいるかには左右されません。', { w: 514, cls: P + 'note ' + P + 'wide hidden' }) +
      card('k-mx', 16, 40, 190, '格率', '<div class="' + P + 'mxt" id="' + P + 'k-mxt">–</div><p class="' + P + 'note">自分が行為するときの個人的な規則</p>', 'purple') +
      card('k-w', 250, 40, 280, '皆がそうしたら…', '', 'gray', 230) +
      range(KN).map(function (k) { return fig('k-f' + k, KFX(k), 80, 34, 'gray'); }).join('') +
      bub('k-help', 318, 166, 100, '<b>助けて！</b>', 'red ph-tc') +
      meter('k-tm', 262, 216, 256, '約束が信じられる割合', KTRUST[0], KTRUST[0] + '%', 'green') +
      tag('k-v', 16, 290, 514, '', 'red') +
      quote('k-gw', 550, 20, 234, '善意志のほかには、…無制限に善いとみなされうるものは何もない。',
        'カント『<i>人倫の形而上学の基礎づけ</i>』（1785 年）第 1 章 · Abbott 英訳', 'purple') +
      card('k-mw', 550, 160, 234, '道徳的価値',
        '<p class="' + P + 'p">行為が道徳的価値をもつのは、利益や気分のためではなく、<b>それが正しいから</b>なされたときだけです。</p>', 'purple') +
      quote('k-ul', 550, 20, 234, '同時にそれが普遍的法則となることを、その格率によって意志できるような、そうした格率にのみ従って行為せよ。',
        'カント『<i>人倫の形而上学の基礎づけ</i>』（1785 年）· Ellington 英訳', 'blue') +
      card('k-res', 550, 196, 234, '結果',
        '<div class="' + P + 'res red hidden" id="' + P + 'k-r0">✗ 偽りの約束：自滅する</div>' +
        '<div class="' + P + 'res amber hidden" id="' + P + 'k-r1">✗ 決して助けない：意志できない</div>', 'gray') +
      card('k-taxi1', 16, 40, 250, '公正なタクシー利用',
        '<p class="' + P + 'p">運転手を利用して帰宅し、運転手が合意した運賃を払います。</p><div class="' + P + 'verd green">✓ 手段であり、同時に目的</div>', 'green') +
      card('k-taxi2', 280, 40, 250, '偽札',
        '<p class="' + P + 'p">運転手をだましてただ乗りします。運転手はそれに合意していません。</p><div class="' + P + 'verd red">✗ 単なる手段</div>', 'red') +
      fig('k-p1', 90, 214, 34, 'blue') + fig('k-d1', 160, 214, 34, 'green') +
      fig('k-p2', 354, 214, 34, 'blue') + fig('k-d2', 424, 214, 34, 'red') +
      quote('k-hq', 550, 20, 234, '人間性を…決して単に手段としてのみ扱うのではなく、つねに同時に目的として扱うように行為せよ。',
        'カント『<i>人倫の形而上学の基礎づけ</i>』（1785 年）· Ellington 英訳', 'green') +
      I(P + 'k-door', 230, 110, '', { w: 70, h: 160, cls: P + 'door hidden' }) +
      fig('k-killer', 110, 150, 44, 'red') + fig('k-you', 330, 150, 44, 'blue') +
      bub('k-bk', 40, 70, 180, 'お前の<b>友人</b>はどこだ？', 'red') +
      bub('k-by', 330, 70, 170, '<b>本当のこと</b>を言わなければならないのか？', 'blue ph-think') +
      card('k-md', 550, 20, 234, '難しい事例：人殺し',
        '<p class="' + P + 'p">人殺しが、友人の隠れ場所を尋ねます。テストの答えは「決して嘘をつくな」です。</p>' +
        '<p class="' + P + 'p">カント（1797 年）はこれを貫きました。多くのカント主義者は、黙っていてもよい、あるいは人を守る義務も考慮すべきだと反論します。</p>', 'red') +
      moral('k-moral', '万人にそう行為してほしいと意志できるようにのみ行為し、すべての人を尊重する'),
    steps: [
      { line: [0, 1], say: 'カントは<b>善意志</b>から出発します。才能も富も、勇気でさえも悪に仕えうるもので、無制限に善いのは善意志だけです。', run: function (a) {
        a.show(P + 'k-gw ' + P + 'k-doc ' + P + 'k-shop ' + P + 'k-kid ' + P + 'k-ctr');
      }, wait: 3600 },
      { line: [2, 3], say: '商人は決して客をだましません。だますのは商売に悪いからです。彼は義務<b>に適って</b>行為していますが、義務<b>に基づいて</b>はいません。', run: function (a) {
        a.show(P + 'k-bs ' + P + 'k-mw'); a.add(P + 'k-shop', 'ph-happy');
        a.later(600, function () { a.show(P + 'k-t1'); });
        a.later(1200, function () { a.show(P + 'k-t2'); });
      }, wait: 4000 },
      { line: [5, 6, 7], say: '「べき」には 2 種類あります。<b>仮言的</b>：X を望むなら Y をせよ。<b>定言的</b>：とにかく Y をせよ。道徳は後者です。', run: function (a) {
        a.hide(P + 'k-doc ' + P + 'k-bs ' + P + 'k-shop ' + P + 'k-kid ' + P + 'k-ctr ' + P + 'k-t1 ' + P + 'k-t2 ' + P + 'k-mw');
        a.show(P + 'k-hyp'); a.later(700, function () { a.show(P + 'k-cat'); });
        a.later(1300, function () { a.show(P + 'k-cn'); });
      }, wait: 4000 },
      { line: [9, 10, 11], say: '第 1 のテスト：<b>格率</b>、つまり自分の個人的な規則を取り上げ、それを<b>万人</b>が従う法則として想像します。', run: function (a) {
        a.hide(P + 'k-hyp ' + P + 'k-cat ' + P + 'k-cn ' + P + 'k-gw');
        a.text(P + 'k-mxt', '「お金に困ったら、返すという<b>偽りの約束</b>をして借りよう。」');
        a.show(P + 'k-ul ' + P + 'k-mx ' + P + 'k-w ' + ids('k-f', range(KN)) + ' ' + P + 'k-tm');
        a.draw(P + 'k-ar');
      }, wait: 3800 },
      { line: [12, 13, 14], say: '皆が偽りの約束をすれば、誰も約束を信じなくなります。信頼は <b>' + KTRUST[KN] + '%</b> まで落ち、格率は自滅します。', run: function (a) {
        range(KN).forEach(function (k) {
          a.later(300 + k * 320, function () { tone(a, P + 'k-f' + k, 'red'); setMeter(a, 'k-tm', KTRUST[k + 1], KTRUST[k + 1] + '%', k + 1 < KN ? 'amber' : 'red'); });
        });
        a.later(300 + KN * 320, function () {
          a.text(P + 'k-v', '✗ 自滅：偽りの約束は、ほとんどの約束が守られているからこそ通用する'); tone(a, P + 'k-v', 'red');
          a.show(P + 'k-v ' + P + 'k-res ' + P + 'k-r0');
        });
      }, wait: 4400 },
      { line: [15, 16], say: '誰も助け合わない世界は<b>ありうる</b>ものです。しかしそれを<b>意志</b>することはできません。いつか自分も助けが必要になるからです。', run: function (a) {
        a.hide(P + 'k-tm ' + P + 'k-v'); tone(a, ids('k-f', range(KN)), 'gray');
        a.text(P + 'k-mxt', '「困っている人を<b>決して助けない</b>。」'); a.flash(P + 'k-mxt', 'changed');
        tone(a, P + 'k-f2', 'red'); a.add(P + 'k-f2', 'ph-sad'); a.show(P + 'k-help');
        a.later(900, function () {
          a.text(P + 'k-v', '✗ 考えられるが意志できない：いつか自分も助けが必要になる'); tone(a, P + 'k-v', 'amber');
          a.show(P + 'k-v ' + P + 'k-r1');
        });
      }, wait: 4200 },
      { line: [18, 19, 20, 21, 22], say: '第 2 の方式：人を決して<b>単に</b>手段としてのみ扱わないこと。タクシーに乗るのは問題ありません。運転手は合意し、代金を受け取ります。運転手をだますのはいけません。', run: function (a) {
        a.hide(P + 'k-mx ' + P + 'k-w ' + ids('k-f', range(KN)) + ' ' + P + 'k-help ' + P + 'k-v ' + P + 'k-ul ' + P + 'k-res');
        a.rm(P + 'k-ar', 'drawn');
        a.show(P + 'k-hq ' + P + 'k-taxi1 ' + P + 'k-p1 ' + P + 'k-d1'); a.add(P + 'k-d1', 'ph-happy');
        a.later(800, function () { a.show(P + 'k-taxi2 ' + P + 'k-p2 ' + P + 'k-d2'); a.add(P + 'k-d2', 'ph-sad'); });
      }, wait: 4400 },
      { line: 24, say: '有名な難しい事例：<b>人殺し</b>が、友人の隠れ場所を尋ねます。カントはそれでも嘘をついてはならないと言いました。多くのカント主義者はこれに反対します。', run: function (a) {
        a.hide(P + 'k-taxi1 ' + P + 'k-taxi2 ' + P + 'k-p1 ' + P + 'k-d1 ' + P + 'k-p2 ' + P + 'k-d2 ' + P + 'k-hq');
        a.show(P + 'k-door ' + P + 'k-killer ' + P + 'k-you ' + P + 'k-bk ' + P + 'k-md');
        a.later(800, function () { a.show(P + 'k-by'); });
      }, wait: 4200 },
      { line: [10, 11, 19, 20], say: 'カントをひと言で：<b>万人</b>に対して意志できる規則にのみ従って行為し、すべての人を<b>目的</b>として扱うこと。', run: function (a) {
        a.show(P + 'k-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Free will and determinism ======================= */
  var CUP = '<svg viewBox="0 0 48 44" aria-hidden="true"><path class="' + P + 'steam" d="M16 10 Q12 6 16 2 M26 10 Q22 6 26 2"/>' +
    '<path class="' + P + 'cupb" d="M6 14 H36 V30 Q36 40 21 40 Q6 40 6 30 Z"/><path class="' + P + 'cuph" d="M36 18 Q45 18 45 25 Q45 32 36 32"/></svg>';
  var CHAIN = ['生まれる前', '遺伝子', '生い立ち', '昨夜の睡眠', '紅茶の香り', '選択：紅茶'];
  var POS = [
    ['固い決定論', 'yes', 'no', 'ドルバック', 'red'],
    ['自由意志論', 'no', 'yes', 'トマス・リード', 'amber'],
    ['両立論', 'yes', 'yes', 'ホッブズ、ヒューム', 'green']
  ];
  if (CHAIN.length !== 6 || POS.length !== 3) throw new Error('free-will: data');
  var fCode = [
    '# 自由意志と決定論',
    '9:00 — Mia はコーヒーではなく紅茶を選ぶ',
    '彼女は別の選択ができたのか？',
    '',
    '# 決定論',
    'あらゆる出来事は先行する原因 + 法則から生じる',
    'ラプラス（1814 年）：すべてを知る知性はすべてを予測できる',
    '因果の連鎖は Mia が生まれる前までさかのぼる',
    '',
    '# ジレンマ',
    '決定されている → 本当の選択肢はない？',
    'ランダム → 偶然であって制御ではない？',
    '',
    '# 3 つの答え',
    '固い決定論：自由意志はない（ドルバック）',
    '自由意志論：自由であり、ゆえに決定されていない（リード）',
    '両立論：自由であり、かつ決定されている（ホッブズ、ヒューム）',
    '',
    '# 両立論：「自由」の意味',
    '自由 = 強制されず、自分の欲求に従って行為すること',
    '飲みたいから紅茶 → 自由',
    '脅しで強制 → 自由ではない',
    '',
    '# フランクファート（1969 年）：隠れた操作者',
    '別の選択ができなくても責任はある'
  ];
  S.push({
    level: 'mid', id: 'free-will', title: '自由意志と決定論', pillar: '自由', file: 'free-will.md',
    tag: 'あらゆる出来事に原因があるなら、どんな選択も本当に<b>あなたのもの</b>と言えるでしょうか？ 固い決定論、自由意志論、<b>両立論</b>を 1 杯の紅茶で考えます。',
    code: fCode.join('\n'),
    html: svg(wire(P + 'f-w0', 'M 140 150 L 240 112', { cls: P + 'arw green' }) + wire(P + 'f-w1', 'M 140 176 L 240 212', { cls: P + 'arw ' + P + 'dash' })) +
      doc('f-doc', 16, 20, 514, '9:00 のカフェ', 'Mia は紅茶かコーヒーを選べる', 'gray') +
      fig('f-mia', 96, 120, 44, 'blue') +
      bub('f-bm', 20, 70, 130, '紅茶をください。', 'blue') +
      I(P + 'f-tea', 246, 86, CUP + '<small>紅茶</small>', { w: 56, cls: P + 'cup green hidden' }) +
      I(P + 'f-cof', 246, 190, CUP + '<small>コーヒー</small>', { w: 56, cls: P + 'cup amber hidden' }) +
      I(P + 'f-ask', 330, 128, '彼女は<b>別の選択</b>ができたのか？', { w: 200, cls: P + 'big ' + P + 'askc purple hidden' }) +
      I(P + 'f-cl', 16, 274, '原因の連鎖', { w: 514, cls: 'ph-ttl blue hidden' }) +
      CHAIN.map(function (t, k) { return I(P + 'f-c' + k, 16 + k * 86, 296, '<span>' + t + '</span>', { w: 80, h: 70, cls: P + 'tile ' + (k === CHAIN.length - 1 ? 'green' : 'blue') + ' hidden' }); }).join('') +
      quote('f-lq', 550, 20, 234, '…このような知性にとっては、不確かなものは何もなく、未来も過去と同じように、その目の前に現れているであろう。',
        'ラプラス『<i>確率の哲学的試論</i>』（1814 年）', 'blue') +
      card('f-dil', 550, 196, 234, 'ジレンマ',
        '<div class="' + P + 'res red">決定されている → 生まれる前から確定</div>' +
        '<div class="' + P + 'res amber">ランダム → サイコロ次第で、彼女の制御ではない</div>' +
        '<p class="' + P + 'note">どちらにしても、自由はどこにあるのか？</p>', 'purple') +
      I(P + 'f-tbl', 16, 30, '<div class="' + P + 'tr ' + P + 'th"><span>立場</span><span>決定論は真？</span><span>自由意志は？</span><span>代表的論者</span></div>' +
        POS.map(function (p, k) {
          return '<div class="' + P + 'tr ' + p[4] + ' hidden" id="' + P + 'f-p' + k + '"><span><b>' + p[0] + '</b></span>' +
            '<span class="' + P + 'yn ' + (p[1] === 'yes' ? 'green' : 'red') + '">' + p[1] + '</span>' +
            '<span class="' + P + 'yn ' + (p[2] === 'yes' ? 'green' : 'red') + '">' + p[2] + '</span><span>' + p[3] + '</span></div>';
        }).join(''), { w: 768, cls: 'card gray ' + P + 'tbl hidden' }) +
      card('f-k1', 16, 222, 250, '紅茶が飲みたくて紅茶を飲む', '<p class="' + P + 'p">自分自身の欲求で、妨げるものは何もない。</p><div class="' + P + 'verd green">✓ 自由</div>', 'green') +
      card('f-k2', 276, 222, 250, '「コーヒーにしろ、さもないと！」', '<p class="' + P + 'p">脅しによって、意に反して行為させられる。</p><div class="' + P + 'verd red">✗ 自由ではない</div>', 'red') +
      quote('f-hq', 536, 222, 248, 'それゆえ、自由とは、意志の決定に従って行為したりしなかったりする力のことしか意味しえない…',
        'ヒューム『<i>人間知性研究</i>』（1748 年）第 8 章', 'green') +
      I(P + 'f-dev', 330, 92, '<b>Black の隠し装置</b><small id="' + P + 'f-dvs">待機中</small><i></i>', { w: 200, cls: P + 'dev purple hidden' }) +
      card('f-fr', 550, 20, 234, 'フランクファートの事例（1969 年）',
        '<p class="' + P + 'p">Mia がコーヒーを選びそうになったら、Black の装置が紅茶を選ばせます。</p>' +
        '<p class="' + P + 'p">彼女は<b>自分で</b>紅茶を選びます。装置は何もしません。</p>', 'purple') +
      card('f-fv', 550, 214, 234, 'では、自由とは何か？',
        '<p class="' + P + 'p">彼女は別の選択ができなかった。それでも私たちは彼女に責任を問います。</p>' +
        '<p class="' + P + 'note">自由とは、別の道が開かれていることではなく、<b>なぜ</b>行為するかの問題なのかもしれません。</p>', 'green') +
      tag('f-tv', 16, 296, 514, 'コーヒーは選べなかったが、それでも紅茶を自由に選んだ', 'green') +
      I(P + 'f-why', 16, 344, '<span class="chip blue">称賛</span> <span class="chip blue">非難</span> <span class="chip blue">処罰</span> <span class="chip blue">自制</span>',
        { w: 514, cls: P + 'center hidden' }) +
      moral('f-moral', '自由意志の議論は、何が選択を本当に自分のものにするのかを問う'),
    steps: [
      { line: [0, 1, 2], say: '9:00 のカフェ。Mia はコーヒーではなく<b>紅茶</b>を選びます。単純なことです。でも、本当に別の選択ができたのでしょうか？', run: function (a) {
        a.show(P + 'f-doc ' + P + 'f-mia ' + P + 'f-tea ' + P + 'f-cof ' + P + 'f-bm'); a.draw(P + 'f-w0 ' + P + 'f-w1');
        a.later(800, function () { a.show(P + 'f-ask'); a.add(P + 'f-tea', 'glow'); });
      }, wait: 3800 },
      { line: [4, 5, 7], say: '<b>決定論</b>：あらゆる出来事は、先行する原因と自然法則から生じます。彼女の選択は、とても長い連鎖の最後のタイルです。', run: function (a) {
        a.show(P + 'f-cl');
        CHAIN.forEach(function (t, k) { a.later(k * 280, function () { a.show(P + 'f-c' + k); }); });
        a.later(CHAIN.length * 280 + 300, function () { a.add(ids('f-c', range(CHAIN.length - 1)), P + 'fall'); });
      }, wait: 4200 },
      { line: 6, say: 'ラプラスは、あらゆる力と位置を知る知性を想像しました。その知性にとっては、Mia の紅茶も含めて、未来は過去と同じくらい明らかです。', run: function (a) {
        a.show(P + 'f-lq'); a.flash(P + 'f-lq');
      }, wait: 4000 },
      { line: [9, 10, 11], say: '<b>ジレンマ</b>：選択が決定されていたなら、それはずっと前に確定していました。ランダムだったなら、それは運です。どちらも制御とは思えません。', run: function (a) {
        a.show(P + 'f-dil'); a.flash(P + 'f-dil');
      }, wait: 4000 },
      { line: [13, 14, 15, 16], say: '古典的な 3 つの答えがあります。<b>固い決定論者</b>は自由意志を否定します。<b>自由意志論者</b>は決定論を否定します。<b>両立論者</b>は両方とも真でありうると言います。', run: function (a) {
        a.hide(P + 'f-doc ' + P + 'f-mia ' + P + 'f-tea ' + P + 'f-cof ' + P + 'f-bm ' + P + 'f-ask ' + P + 'f-cl ' + ids('f-c', range(CHAIN.length)) + ' ' + P + 'f-lq ' + P + 'f-dil');
        a.rm(P + 'f-w0 ' + P + 'f-w1', 'drawn');
        a.show(P + 'f-tbl');
        POS.forEach(function (p, k) { a.later(300 + k * 500, function () { a.show(P + 'f-p' + k); }); });
      }, wait: 4400 },
      { line: [18, 19, 20, 21], say: '両立論者にとって「自由」とは、強制されずに<b>自分自身の</b>欲求に従って行為することです。飲みたいから紅茶：自由。銃を突きつけられてコーヒー：自由ではない。', run: function (a) {
        a.add(P + 'f-p2', 'glow');
        a.show(P + 'f-k1'); a.later(600, function () { a.show(P + 'f-k2'); }); a.later(1200, function () { a.show(P + 'f-hq'); });
      }, wait: 4400 },
      { line: 23, say: '<b>フランクファート</b>のひねり：Black は隠し装置を持っていて、Mia がコーヒーに傾けば紅茶を強制します。彼女は自分で紅茶を選びます。', run: function (a) {
        a.hide(P + 'f-tbl ' + P + 'f-k1 ' + P + 'f-k2 ' + P + 'f-hq');
        a.show(P + 'f-mia ' + P + 'f-tea ' + P + 'f-cof ' + P + 'f-bm ' + P + 'f-dev ' + P + 'f-fr'); a.draw(P + 'f-w0 ' + P + 'f-w1');
        a.rm(P + 'f-tea', 'glow'); a.add(P + 'f-dev', P + 'armed');
      }, wait: 4200 },
      { line: 24, say: '装置は<b>一度も作動しません</b>。彼女は別の選択ができませんでしたが、選択は彼女のものであり、私たちはやはり彼女に責任を問うでしょう。', run: function (a) {
        a.rm(P + 'f-dev', P + 'armed'); a.text(P + 'f-dvs', '一度も作動せず'); a.flash(P + 'f-dvs', 'changed');
        a.add(P + 'f-tea', 'glow'); a.add(P + 'f-mia', 'ph-happy'); a.show(P + 'f-tv ' + P + 'f-fv');
      }, wait: 4200 },
      { line: [16, 19, 24], say: 'なぜ重要か：<b>称賛、非難、処罰</b>はどれも、選択が自分のものであることを前提にしています。この議論は、何がそうさせるのかを問います。', run: function (a) {
        a.show(P + 'f-why'); a.later(600, function () { a.show(P + 'f-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. The social contract ======================= */
  /* two farmers, share (0) or raid (1); PAY[ana][ben] = [Ana's payoff, Ben's payoff] */
  var PAY = [[[3, 3], [0, 5]], [[5, 0], [1, 1]]], FINE = 3;
  var withFine = function (r, c) { return [PAY[r][c][0] - (r === 1 ? FINE : 0), PAY[r][c][1] - (c === 1 ? FINE : 0)]; };
  var best = function (pay, c) { return pay(1, c)[0] > pay(0, c)[0] ? 1 : 0; };
  var raw = function (r, c) { return PAY[r][c]; };
  var sum = function (p) { return p[0] + p[1]; };
  if (best(raw, 0) !== 1 || best(raw, 1) !== 1 || best(withFine, 0) !== 0 || best(withFine, 1) !== 0 ||
      sum(raw(1, 1)) !== 2 || sum(raw(0, 0)) !== 6 || withFine(1, 0)[0] !== 2) throw new Error('social-contract: payoffs');
  /* Rawls: three positions in each society */
  var SOC = [[10, 6, 2], [7, 6, 5]];
  var avg = function (l) { return l.reduce(function (s, v) { return s + v; }, 0) / l.length; };
  var worst = function (l) { return Math.min.apply(null, l); };
  var rPick = worst(SOC[1]) > worst(SOC[0]) ? 1 : 0;
  if (avg(SOC[0]) !== 6 || avg(SOC[1]) !== 6 || rPick !== 1) throw new Error('social-contract: rawls');
  var SL = ['A', 'B'];
  var cell = function (p) { return '<b class="blue">' + fmt(p[0]) + '</b><b class="amber">' + fmt(p[1]) + '</b>'; };
  var sCode = [
    '# 社会契約',
    'なぜ国家に従うべきなのか？',
    '国家がまったくない生活を想像する',
    '',
    '# ホッブズ『リヴァイアサン』（1651 年）',
    '自然状態：万人の万人に対する闘争',
    '2 人の農民：分け合うか、奪うか',
    '両者が分け合う ' + raw(0, 0).join('+') + ' · 片方が奪う ' + raw(1, 0).join('+') + ' · 両者が奪う ' + raw(1, 1).join('+'),
    '相手がどうしようと、奪うほうが得',
    '→ 両者が奪う：合計 ' + sum(raw(1, 1)) + ' で、分け合えば ' + sum(raw(0, 0)),
    '契約：主権者が略奪に罰金（−' + FINE + ')',
    '今度は分け合うほうが得: ' + raw(0, 0)[0] + ' > ' + withFine(1, 0)[0] + ' → ' + sum(raw(0, 0)) + ' （合計）',
    '',
    '# ロック（1689 年）：権利は国家より先にある',
    '生命、自由、財産。同意による統治',
    '信託を裏切れば → 人民は抵抗できる',
    '',
    '# ルソー（1762 年）：一般意志',
    '「人間は自由なものとして生まれた。しかもいたるところで鎖につながれている」',
    '',
    '# ロールズ（1971 年）：無知のヴェール',
    '自分の立場を知らずに社会を選ぶ',
    'A: ' + SOC[0].join('/') + '、平均 ' + avg(SOC[0]) + ' · B: ' + SOC[1].join('/') + '、平均 ' + avg(SOC[1]),
    '平均は同じ。B の最も恵まれない人のほうが良い → ' + SL[rPick],
    'ヒュームの疑問：誰が署名したのか？'
  ];
  /* Rawls chart geometry */
  var RB = 220, RK = 17, RW = 52, RG = [46, 296];
  var rawlsSvg = '<svg viewBox="0 0 514 268" width="514" height="268" aria-hidden="true">' +
    '<path class="' + P + 'axis" d="M 20 ' + RB + ' H 494"/>' +
    SOC.map(function (l, g) {
      var w = worst(l);
      return l.map(function (v, k) {
        var x = RG[g] + k * (RW + 18), h = v * RK;
        return '<rect id="' + P + 's-r' + g + k + '" class="' + P + 'rb ' + (v === w ? (g === rPick ? 'green' : 'red') : 'blue') + '" x="' + x + '" y="' + (RB - h) + '" width="' + RW + '" height="' + h + '" rx="4"/>' +
          '<text class="' + P + 'tx ' + P + 'txb" x="' + (x + RW / 2) + '" y="' + (RB - h - 6) + '" text-anchor="middle">' + v + '</text>';
      }).join('') +
        '<text class="' + P + 'tx ' + P + 'txb" x="' + (RG[g] + 87) + '" y="' + (RB + 22) + '" text-anchor="middle">社会 ' + SL[g] + '</text>' +
        '<text class="' + P + 'tx" x="' + (RG[g] + 87) + '" y="' + (RB + 40) + '" text-anchor="middle">平均 ' + avg(l) + ' · 最不遇 ' + w + '</text>';
    }).join('') + '</svg>';
  S.push({
    level: 'mid', id: 'social-contract', title: '社会契約', pillar: '政治', file: 'social-contract.md',
    tag: 'なぜ国家に従うのか？ ホッブズの<b>自然状態</b>を利得のあるゲームとして考え、ロックの権利、ルソーの一般意志、ロールズの<b>無知のヴェール</b>を学びます。',
    code: sCode.join('\n'),
    html:
      doc('s-doc', 16, 20, 514, '国家なし：2 人の農民と 1 つの谷', 'それぞれ収穫を分け合うことも、相手から奪うこともできる', 'amber') +
      fig('s-ana', 34, 140, 40, 'blue') + fig('s-ben', 466, 140, 40, 'amber') +
      I(P + 's-na', 4, 236, 'Ana', { w: 100, cls: 'ph-lab blue hidden' }) + I(P + 's-nb', 436, 236, 'Ben', { w: 100, cls: 'ph-lab amber hidden' }) +
      I(P + 's-mx', 110, 88, '<div class="' + P + 'mr ' + P + 'mh"><span></span><span>Ben は分け合う</span><span>Ben は奪う</span></div>' +
        [0, 1].map(function (r) {
          return '<div class="' + P + 'mr"><span class="' + P + 'mrl">' + (r ? 'Ana は奪う' : 'Ana は分け合う') + '</span>' +
            [0, 1].map(function (c) { return '<span class="' + P + 'mc" id="' + P + 's-c' + r + c + '">' + cell(raw(r, c)) + '</span>'; }).join('') + '</div>';
        }).join(''), { w: 320, cls: P + 'mx hidden' }) +
      tag('s-tot', 110, 262, 320, '', 'red') +
      tag('s-sov', 110, 306, 320, '主権者：略奪には罰金 −' + FINE, 'purple') +
      quote('s-hq', 550, 20, 234, '…そして人間の生活は、孤独で、貧しく、きたならしく、残忍で、しかも短い。', 'ホッブズ『<i>リヴァイアサン</i>』（1651 年）第 13 章', 'red') +
      card('s-hob', 550, 136, 234, 'ホッブズの契約',
        '<p class="' + P + 'p">誰もが、奪えるものを奪う権利を手放し、平和を保てるほど強い主権者に委ねます。</p>', 'purple') +
      card('s-lk', 550, 20, 234, 'ロック（1689 年）',
        '<div class="' + P + 'chips"><span class="chip green">生命</span><span class="chip green">自由</span><span class="chip green">財産</span></div>' +
        '<p class="' + P + 'p">権利は国家<b>より先に</b>存在します。政府は同意によって統治し、その信託を裏切れば人民は抵抗できます。</p>', 'green') +
      quote('s-rq', 550, 216, 234, '人間は自由なものとして生まれた。しかもいたるところで鎖につながれている。', 'ルソー『<i>社会契約論</i>』（1762 年）第 1 編', 'blue') +
      doc('s-doc2', 16, 20, 514, 'ヴェールの背後で社会を選ぶ', 'あなたは 3 人のうちの誰かになるが、誰になるかはわからない', 'purple') +
      I(P + 's-ch', 16, 92, rawlsSvg, { w: 514, h: 268, cls: P + 'ch hidden' }) +
      card('s-rw', 550, 20, 234, 'ロールズ（1971 年）',
        '<p class="' + P + 'p">自分の階層も才能も運もわからなければ、<b>最も恵まれない</b>立場を守ろうとするはずです。</p>' +
        '<div class="' + P + 'verd green">平均は同じ → 選ぶのは ' + SL[rPick] + '</div>', 'purple') +
      card('s-hu', 550, 196, 234, 'ヒュームの疑問（1748 年）',
        '<p class="' + P + 'p">とどまることは同意の証拠になりません。眠っている間に船に乗せられ、海に飛び込むことでしか降りられない人のようなものです。</p>', 'gray') +
      moral('s-moral', '公正な国家とは、自分が誰になるかを知る前に、皆が合意できる国家である'),
    steps: [
      { line: [0, 1, 2], say: 'なぜ国家に従うべきなのでしょうか？ 社会契約の思想家たちは、まず<b>国家がまったくない</b>生活を想像します。', run: function (a) {
        a.show(P + 's-doc ' + P + 's-ana ' + P + 's-ben ' + P + 's-na ' + P + 's-nb');
      }, wait: 3400 },
      { line: [4, 5], say: 'ホッブズ：平和を保つ力がなければ、<b>万人の万人に対する闘争</b>になり、生活は「孤独で、貧しく、きたならしく、残忍で、しかも短い」ものになります。', run: function (a) {
        a.show(P + 's-hq'); a.add(P + 's-ana ' + P + 's-ben', 'ph-sad');
      }, wait: 4000 },
      { line: [6, 7], say: 'これをゲームにしてみましょう。両者が<b>分け合え</b>ば、それぞれ ' + raw(0, 0)[0] + 'を得ます。分け合う相手から奪うと、自分は ' + raw(1, 0)[0] + '、相手は ' + raw(1, 0)[1] + 'です。両者とも奪えば各自 ' + raw(1, 1)[0] + ' ずつです。', run: function (a) {
        a.show(P + 's-mx'); a.flash(P + 's-mx');
      }, wait: 4200 },
      { line: [8, 9], say: 'Ana は考えます。Ben が分け合うなら奪うほうが得、Ben が奪ってもやはり奪うほうが得。Ben も同じように考えるので、両者とも奪います。合計は <b>' + sum(raw(1, 1)) + '</b> で、分け合えば得られたはずの ' + sum(raw(0, 0)) + ' を逃します。', run: function (a) {
        a.add(P + 's-c10', 'glow'); tone(a, P + 's-c10', 'amber');
        a.later(800, function () { a.rm(P + 's-c10', 'glow'); tone(a, P + 's-c10'); tone(a, P + 's-c11', 'red'); a.add(P + 's-c11', 'glow'); });
        a.later(1400, function () { a.text(P + 's-tot', '両者が奪う：合計 ' + sum(raw(1, 1)) + ' で、分け合えば ' + sum(raw(0, 0))); tone(a, P + 's-tot', 'red'); a.show(P + 's-tot'); });
      }, wait: 4600 },
      { line: [10, 11], say: '契約：両者は略奪に罰金を科す<b>主権者</b>に権力を委ねます。今度は分け合うほうが得で、 ' + raw(0, 0)[0] + ' > ' + withFine(1, 0)[0] + ' となり、谷全体の合計は <b>' + sum(raw(0, 0)) + '</b> になります。', run: function (a) {
        a.show(P + 's-sov ' + P + 's-hob'); a.flash(P + 's-sov');
        a.later(700, function () {
          [0, 1].forEach(function (r) { [0, 1].forEach(function (c) { a.set(P + 's-c' + r + c, cell(withFine(r, c))); }); });
          a.rm(P + 's-c11', 'glow'); tone(a, P + 's-c11'); tone(a, P + 's-c00', 'green'); a.add(P + 's-c00', 'glow');
          a.rm(P + 's-ana ' + P + 's-ben', 'ph-sad'); a.add(P + 's-ana ' + P + 's-ben', 'ph-happy');
          a.text(P + 's-tot', '両者が分け合う: ' + sum(raw(0, 0)) + ' （合計）'); tone(a, P + 's-tot', 'green');
        });
      }, wait: 4600 },
      { line: [13, 14, 15], say: '<b>ロック</b>は反対しました。生命、自由、財産への権利は国家<b>より先に</b>あります。政府は同意により、信託として権力を預かっているのです。', run: function (a) {
        a.hide(P + 's-hq ' + P + 's-hob'); a.show(P + 's-lk'); a.flash(P + 's-lk');
      }, wait: 4000 },
      { line: [17, 18], say: '<b>ルソー</b>：正統な国家は<b>一般意志</b>、つまり全員に共通して役立つものに従います。最も強い者の私的な願望ではありません。', run: function (a) {
        a.show(P + 's-rq');
      }, wait: 4000 },
      { line: [20, 21, 22, 23], say: '<b>ロールズ</b>：<b>無知のヴェール</b>の背後でルールを選びます。どちらの社会も平均は ' + avg(SOC[0]) + 'ですが、B の最も恵まれない人の取り分は ' + worst(SOC[1]) + 'で、 ' + worst(SOC[0]) + 'ではありません。B を選びます。', run: function (a) {
        a.hide(P + 's-doc ' + P + 's-ana ' + P + 's-ben ' + P + 's-na ' + P + 's-nb ' + P + 's-mx ' + P + 's-tot ' + P + 's-sov ' + P + 's-lk ' + P + 's-rq');
        a.show(P + 's-doc2 ' + P + 's-ch'); a.later(900, function () { a.show(P + 's-rw'); a.flash(P + 's-rw'); });
      }, wait: 4600 },
      { line: [24], say: '<b>ヒューム</b>の疑問：署名した人などほとんどいない。ロールズの答え：契約は歴史上の出来事ではなく、公正さを測る<b>テスト</b>なのです。', run: function (a) {
        a.show(P + 's-hu'); a.later(800, function () { a.show(P + 's-moral'); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* "Go deeper" notes for the new lessons */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'utilitarianism': {
      facts: [
        ['創始者', '<b>ジェレミー・ベンサム</b>（1748～1832）と<b>ジョン・スチュアート・ミル</b>（1806～1873）。のちにヘンリー・シジウィック'],
        ['功利の原理', '正しい行為とは、影響を受けるすべての人にとって、不幸を差し引いた幸福が最大になる行為'],
        ['快楽計算', 'ベンサムの 7 つの尺度：強度、持続性、確実性、近さ、多産性、純粋性、範囲'],
        ['高級な快楽', 'ミル：知性と感情の快楽は身体的な快楽より上位にあり、その判定は両方を知る人が行う'],
        ['行為と規則', '行為：各行為をその結果で判断する。規則：一般に受け入れられたときに最も善をもたらす規則に従う']
      ],
      pitfalls: [
        '「最大多数の最大幸福」は多数決を意味しません。少数の人の大きな苦痛が、多くの小さな快楽を上回ることもあります。',
        '功利主義は利己的ではありません。あなた自身の幸福は、見知らぬ人の幸福とまったく同じだけ数えられ、それ以上ではありません。',
        '正確な数値はあくまでモデルです。ベンサムの計算は明晰に考えるための方法であって、精密な測定器ではありません。',
        '規則にきりなく例外が加わると、規則功利主義は行為功利主義と変わらなくなるおそれがあります。'
      ],
      uses: [
        '公共政策：費用便益分析や医療予算（質調整生存年あたりの費用）は、功利主義的な推論を使っています。',
        '効果的な寄付：寄付がさまざまな場所でどれだけの善をもたらすかを比較すること。',
        '製品の意思決定：どれだけのユーザーが、どの程度、どのくらいの期間恩恵を受けるか、そして誰が害を受けるかを比較検討すること。'
      ],
      interview: [
        { q: '功利主義は、暴動を鎮めるために無実の人を罰することを認めるのでしょうか？', a: '単純な行為功利主義者は、それが本当に最良の合計をもたらすなら「認める」と言わざるをえないかもしれません。規則功利主義者は、それを許す規則は司法への信頼を壊すと答えます。多くの批判者は、この事例を権利を歯止めとして加える理由と考えます。' },
        { q: '人と人の間で幸福をどう比較できるのでしょうか？', a: '不完全にしかできません。功利主義者は選好、健康、所得、アンケートなどの代理指標を使い、大まかな推定を受け入れます。全員の幸福を大まかにでも数えるほうが、無視するよりよいと考えるのです。' }
      ]
    },
    'kant-duty': {
      facts: [
        ['人物', '<b>イマヌエル・カント</b>（1724～1804）、ケーニヒスベルク。『<i>人倫の形而上学の基礎づけ</i>』（1785 年）'],
        ['善意志', '無制限に善い唯一のもの。道徳的価値は義務に基づいて行為することから生まれる'],
        ['仮言と定言', '「X を望むなら Y をせよ」と、無条件の命令'],
        ['普遍的法則の方式', '普遍的法則として意志できる格率にのみ従って行為せよ'],
        ['人間性の方式', '人間性をつねに目的として扱い、決して単に手段としてのみ扱わない']
      ],
      pitfalls: [
        '「人を手段として使うな」では強すぎます。カントが言うのは、決して<i>単に</i>手段としてのみ扱うなということです。公正な同意があれば、取引や仕事は問題ありません。',
        '普遍的法則のテストは「皆がそうしたら悪い結果になるか？」（結果）ではありません。格率が自己矛盾するか、意志できないかを問うのです。',
        '義務に基づいて行為するとは、感情なしに行為することではありません。感情が、その行為が正しい理由ではないという意味です。',
        '格率を狭く記述しすぎる（「火曜日に背の高い人にだけ嘘をつく」）と、テストをすり抜けられてしまいます。行為する本当の理由を記述しましょう。'
      ],
      uses: [
        '研究、医療、データ利用における同意と誠実さ：人は結果を得るための単なる手段ではありません。',
        'ビジネス上のルールの検証：「すべての会社がそうしても、これは成り立つか？」',
        '法や人権思想における人間の尊厳は、人格を目的とみなすカントの考えに由来しています。'
      ],
      interview: [
        { q: '戸口の人殺しに嘘をつくのは、本当に悪いことなのでしょうか？', a: 'カント（1797 年）は悪いと言いました。多くのカント主義者は反対します。答えるのを拒んでもよいし、「殺人を防ぐために嘘をつく」という格率ならテストを通るかもしれません。この事例は、義務どうしが衝突するとき、厳格な規則を適用するのがいかに難しいかを示しています。' },
        { q: 'カントは功利主義者とどう違うのでしょうか？', a: '功利主義者は結果で判断し、幸福を足し合わせます。カントは格率と人格の尊重で判断します。全体としてより多くの善を生むとしても、悪い行為があるのです。' }
      ]
    },
    'free-will': {
      facts: [
        ['決定論', 'あらゆる出来事は、先行する出来事と自然法則によって決まっている'],
        ['ラプラスの悪魔', 'ピエール＝シモン・ラプラス（1814 年）：あらゆる力と位置を知る知性は、すべてを予測できる'],
        ['固い決定論', '決定論は真であり、ゆえに自由意志はない（ドルバック、18 世紀）'],
        ['自由意志論', '私たちには自由意志があり、ゆえに決定論は偽である。行為者は新しい因果の連鎖を始める（トマス・リード）'],
        ['両立論', '自由 = 強制されずに自分の意志で行為すること。決定論と両立する（ホッブズ、ヒューム）'],
        ['フランクファート型事例', 'ハリー・フランクファート（1969 年）：別の行為をする能力がなくても責任はある']
      ],
      pitfalls: [
        '決定論は運命論ではありません。運命論は、何をしても結果は起こると言います。決定論は、あなたの選択がその結果を生む因果の連鎖の一部だと言います。',
        '量子のランダム性が自由意志を助けるとは限りません。ランダムな選択は、制御された選択ではないからです。',
        'ここでいう「自由意志論（リバタリアニズム）」は自由意志についての立場で、同じ名前の政治思想とは別物です。',
        '予測できることは、強制されることと同じではありません。友人はあなたの選択を強制せずに予測できます。'
      ],
      uses: [
        '法律：責任と免責事由（強迫、心神喪失）は、両立論的な自由の考え方に沿っています。',
        '心理学と習慣：選択には原因があると知ることで、自分にとってより良い環境を設計しやすくなります。',
        '職場での公正な判断：ミスが選択から生じたのか、状況から生じたのかを問うこと。'
      ],
      interview: [
        { q: '脳が物理的なシステムなら、人は自由でありうるのでしょうか？', a: '両立論者は「ありうる」と答えます。行為が強制ではなく自分自身の理由や欲求から生じるなら、あなたは自由です。固い決定論者は「ありえない」と答え、自由意志論者は心は完全には決定されていないと言います。' },
        { q: 'フランクファート型事例は何を示しているのでしょうか？', a: '別の行為ができなかったとしても、人は道徳的に責任を負いうるということです。つまり、責任に必要なのは「他行為可能性」ではないのかもしれません。' }
      ]
    },
    'social-contract': {
      facts: [
        ['ホッブズ', '『<i>リヴァイアサン</i>』（1651 年）：主権者がいなければ、生活は「孤独で、貧しく、きたならしく、残忍で、しかも短い」'],
        ['ロック', '『<i>統治二論</i>』（1689 年）：自然権、同意による統治、抵抗権'],
        ['ルソー', '『<i>社会契約論</i>』（1762 年）：一般意志。「人間は自由なものとして生まれた…」'],
        ['ロールズ', '『<i>正義論</i>』（1971 年）：原初状態と無知のヴェール'],
        ['ヒューム', '「原始契約について」（1748 年）：実際の同意はまれ。歴史上の契約に疑問を呈する']
      ],
      pitfalls: [
        '契約はふつう仮説的なものです。誰かが署名した文書ではなく、人々が何に合意<i>するだろうか</i>を確かめるテストです。',
        'ホッブズは人間が邪悪だと言ったのではありません。問題は、誰も合意を強制しないときの恐怖と信頼の欠如です。',
        'ロールズのヴェールは結果を無視するという意味ではありません。自分の立場を知らないとき、どの原理を選ぶかを問うのです。',
        '一般意志は、ある時点で多数派が投票したものと同じではありません。'
      ],
      uses: [
        'ゲーム理論と経済学：分け合うか奪うかのゲームは囚人のジレンマであり、強制力が利得を変えます。',
        'チームの取り決めやオープンソースの行動規範は、小さな社会契約のように機能します。',
        '公正なルールの設計：「自分がどの役割になるかわからなくても、これを受け入れるだろうか？」'
      ],
      interview: [
        { q: '合理的な 2 人の農民は、なぜ単純に分け合うことに合意できないのでしょうか？', a: '相手が合意を守るなら、自分は破るほうが得をします。だから約束だけでは信頼されません。主権者や裁判所のような強制する者が利得を変えることで、合意を守るのが最善の選択になります。' },
        { q: 'ヴェールの背後では、なぜ最も恵まれない立場がより良い社会を選ぶのでしょうか？', a: 'ロールズは、懸かっているものが大きく、自分の確率がまったくわからないなら、慎重な人は最悪の結果を守ると論じました（マキシミン）。批判者は、ギャンブラーなら平均の高いほうを好むかもしれないと言います。' }
      ]
    }
  });
})();

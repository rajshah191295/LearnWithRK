/* Human Philosophy — advanced lessons (Eastern philosophy, logic & fallacies, theory of knowledge).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xph-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var region = function (id, x, y, w, h, label) {
    return I(id, x, y, '<span class="xph-rl">' + label + '</span>', { w: w, h: h, cls: 'region' });
  };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b id="' + id + '-b">' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xph-box ' + (cls || 'gray') });
  };

  var S = [];

  /* ======================= A1. Eastern Philosophy ======================= */
  /* Middle Way track: seeker dot sits under one of three boxes (centre x of each) */
  var MW = [{ id: 'ep-ind', x: 30, t: '快楽', s: 'palace luxury', c: 'red' },
            { id: 'ep-mid', x: 160, t: '中道', s: 'balance', c: 'green' },
            { id: 'ep-aus', x: 290, t: '苦行', s: 'harsh fasting', c: 'amber' }];
  var seekX = function (k) { return MW[k].x + 58 - 10; };
  var TRUTH = [
    { x: 150, y: 140, t: '1 · 苦', s: 'ドゥッカ：人生はままならない' },
    { x: 278, y: 239, t: '2 · 苦の原因', s: '渇愛（タンハー）' },
    { x: 150, y: 330, t: '3 · 苦の滅', s: '滅（ニローダ）' },
    { x: 22, y: 239, t: '4 · 道', s: '八正道' }
  ];
  var ARCS = ['M 288 163 Q 346 163 346 236', 'M 346 288 Q 346 353 289 353', 'M 147 353 Q 90 353 90 288', 'M 90 236 Q 90 163 147 163'];
  var RELS = ['君主 ⇄ 臣下', '親 ⇄ 子', '夫 ⇄ 妻', '年長者 ⇄ 年少者', '友 ⇄ 友'];
  /* water streams part around the rock at (680, 150) */
  var STREAMS = [
    'M 584 112 C 632 112 648 100 680 100 C 712 100 728 112 772 112',
    'M 584 134 C 630 134 646 118 680 118 C 714 118 730 134 772 134',
    'M 584 166 C 630 166 646 182 680 182 C 714 182 730 166 772 166',
    'M 584 188 C 632 188 648 200 680 200 C 712 200 728 188 772 188'
  ];
  var YINYANG = '<svg viewBox="-52 -52 104 104" width="100" height="100" aria-hidden="true">' +
    '<circle class="xph-yang" r="50"/>' +
    '<path class="xph-yin" d="M0,-50 A50,50 0 0,1 0,50 A25,25 0 0,1 0,0 A25,25 0 0,0 0,-50 Z"/>' +
    '<circle class="xph-yang" cx="0" cy="-25" r="7"/><circle class="xph-yin" cx="0" cy="25" r="7"/>' +
    '<circle class="xph-ring" r="50"/></svg>';

  S.push({
    id: 'eastern-philosophy', title: '東洋哲学', pillar: '世界の思想', file: 'eastern-thought.md',
    tag: 'ブッダの<b>中道</b>、道教の<b>調和</b>と<b>流れ</b>、孔子の<b>仁</b>。',
    code: [
      '# The Buddha (c. 5th century BCE)',
      'Middle Way: not indulgence, not austerity',
      '- palace luxury left him unsatisfied',
      '- harsh fasting nearly killed him',
      '1. Suffering (dukkha) is part of life',
      '2. Its cause is craving (tanha)',
      '3. Suffering can cease (nirodha)',
      '4. The Eightfold Path leads there',
      '(symptom → cause → cure → treatment)',
      '',
      '# Taoism (Laozi, Tao Te Ching)',
      'Yin-yang: opposites that complete',
      '- each holds a seed of the other',
      'Wu wei: effortless, unforced action',
      '- like water flowing around a rock',
      '',
      '# Confucius (551–479 BCE)',
      'Ren: humaneness, care for others',
      '- duties run both ways in relationships',
      '- li: courtesy and ritual shape character'
    ].join('\n'),
    html: svg(
      '<path class="xph-track" d="M 46 110 L 390 110"/>' +
      ARCS.map(function (d, k) { return wire('ep-a' + k, d, { cls: 'xph-arc' }); }).join('') +
      STREAMS.map(function (d, k) { return '<path id="ep-st' + k + '" class="xph-stream xph-off" d="' + d + '"/>'; }).join('') +
      wire('ep-fw', 'M 588 150 L 644 150', { cls: 'xph-force' })
    ) +
      region('ep-rb', 16, 14, 404, 370, 'ブッダ') +
      region('ep-rt', 436, 50, 348, 184, '道教 · 老子') +
      region('ep-rc', 436, 244, 348, 140, '孔子') +
      MW.map(function (m) { return box(m.id, m.x, 40, 116, 48, m.t, m.s, 'gray'); }).join('') +
      I('ep-me', seekX(0), 100, '', { w: 20, h: 20, cls: 'xph-seek hidden' }) +
      TRUTH.map(function (t, k) { return box('ep-t' + k, t.x, t.y, 136, 46, t.t, t.s, 'purple hidden'); }).join('') +
      I('ep-ring', 160, 236, '<b>四諦</b><small>医師の診断のように</small>', { w: 116, cls: 'xph-center hidden' }) +
      I('ep-yy', 456, 80, YINYANG, { w: 100, h: 100, cls: 'xph-yy hidden' }) +
      I('ep-yyl', 446, 192, '陰 ⇄ 陽', { w: 120, cls: 'xph-cap hidden' }) +
      I('ep-rock', 650, 128, 'rock', { w: 60, h: 44, cls: 'xph-rock hidden' }) +
      I('ep-ww', 590, 208, '<b>無為</b> · 無理せず流れに従う', { w: 180, cls: 'xph-cap hidden' }) +
      I('ep-ren', 454, 278, '<b>仁</b><small>じん</small>', { w: 88, h: 88, cls: 'xph-ren hidden' }) +
      I('ep-rel', 560, 268, RELS.map(function (r, k) {
        return '<div class="xph-rel hidden" id="ep-r' + k + '">' + r + '</div>';
      }).join(''), { w: 212 }) +
      moral(398, '極端ではなく調和を：自分の内に、自然の中に、人と人との間に'),
    steps: [
      { line: [0, 1, 2], say: 'シッダールタ王子は最初、<b>宮殿で贅沢に</b>暮らしましたが、快楽は心の落ち着かなさを消しませんでした。', run: function (a) {
        a.show('ep-me'); tone(a, 'ep-ind', 'red'); a.add('ep-ind', 'glow');
      }, wait: 2600 },
      { line: 3, say: '次に<b>極端な苦行</b>を試み、死にかけるまで断食しました。苦痛もまた答えではありませんでした。', run: function (a) {
        a.rm('ep-ind', 'glow'); a.add('ep-ind', 'dim');
        a.move('ep-me', seekX(2), 100); tone(a, 'ep-aus', 'amber'); a.add('ep-aus', 'glow');
      }, wait: 2600 },
      { line: 1, say: '彼は<b>中道</b>を選びました。快楽にも自己を痛めつけることにも偏らない、調和の道です。', run: function (a) {
        a.rm('ep-aus', 'glow'); a.add('ep-aus', 'dim');
        a.move('ep-me', seekX(1), 100); tone(a, 'ep-mid ep-me', 'green'); a.add('ep-mid', 'glow');
      }, wait: 2600 },
      { line: [4, 5], say: '最初の教え：人生には<b>苦</b>（ドゥッカ）が伴い、それは<b>渇愛</b>と執着から生じます。', run: function (a) {
        a.rm('ep-mid', 'glow'); a.show('ep-ring ep-t0'); a.add('ep-t0', 'glow');
        a.later(500, function () { a.draw('ep-a0'); a.rm('ep-t0', 'glow'); a.show('ep-t1'); a.add('ep-t1', 'glow'); });
      }, wait: 3000 },
      { line: [6, 7, 8], say: '苦は<b>滅する</b>ことができ、<b>八正道</b>がそこへ導きます。症状、原因、治癒、治療という構造です。', run: function (a) {
        a.rm('ep-t1', 'glow'); a.draw('ep-a1'); a.show('ep-t2');
        a.later(500, function () {
          a.draw('ep-a2'); a.show('ep-t3'); tone(a, 'ep-t3', 'green'); a.add('ep-t3', 'glow');
          a.later(500, function () { a.draw('ep-a3'); });
        });
      }, wait: 3200 },
      { line: [10, 11, 12], say: '道教：<b>陰と陽</b>は互いを補い合う対極であり、それぞれが相手の種を宿しています。', run: function (a) {
        a.rm('ep-t3', 'glow'); a.show('ep-yy ep-yyl'); a.add('ep-yy', 'xph-spin');
      }, wait: 3000 },
      { line: [13, 14], say: '岩にまっすぐぶつかっても進めません。<b>無為</b>：水のように、逆らわずに回り込んで流れます。', run: function (a) {
        a.show('ep-rock'); a.draw('ep-fw'); a.flash('ep-rock', 'shake');
        a.later(1100, function () {
          a.rm('ep-fw', 'drawn');
          a.rm(ids('ep-st', STREAMS.length).split(' '), 'xph-off');
          a.show('ep-ww');
        });
      }, wait: 3400 },
      { line: [16, 17, 18, 19], say: '孔子：<b>仁</b>（人間らしい思いやり）は人間関係の中で実践され、義務は<b>双方向</b>に働きます。', run: function (a) {
        a.show('ep-ren'); a.add('ep-ren', 'glow');
        range(RELS.length).forEach(function (k) { a.later(250 + k * 220, function () { a.show('ep-r' + k); }); });
      }, wait: 3200 },
      { say: '3 つの伝統に共通する糸は<b>調和</b>です。欲望においても、行動においても、人との接し方においても。', run: function (a) {
        a.rm('ep-ren', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A2. Logic & Fallacies ======================= */
  var FALL = [
    { n: 'ad hominem', h1: 'A の主張', s: '「新しい図書館に予算をつけるべきです。」', h2: 'B の返答',
      r: '「君は数学で落第したんだから、君の案はナンセンスだ。」', trick: '人を攻撃している', g: '話し手 ≠ 主張',
      spot: 'その返答は<b>主張</b>についてですか？それとも<b>話し手</b>についてですか？' },
    { n: 'straw man', h1: 'A の主張', s: '「道路予算を少し削るべきです。」', h2: 'B の返答',
      r: '「つまり、道路が全部崩れてもいいってことか！」', trick: '主張をゆがめている', g: '本当の意見 → 弱いコピー',
      spot: '元の話し手は、この自分の意見を<b>自分のものと認める</b>でしょうか？' },
    { n: 'false dilemma', h1: '主張', s: '「この案を支持しないなら、子どもたちのことなどどうでもいいんだ。」', h2: 'left out',
      r: 'より良い案 · 部分的な案 · さらなる検討', trick: 'hides other options', g: '示された選択肢は 2 つ、実際にはたくさんある',
      spot: '選択肢は本当に<b>2 つ</b>だけですか？第 3 の道を探しましょう。' },
    { n: 'slippery slope', h1: 'first step', s: '「昼休みにスマホを許可したら…」', h2: 'claimed chain',
      r: '「…次は授業中も、成績が落ちて、誰も卒業できなくなる！」', trick: 'unproven chain', g: 'A → B → C → 破滅？',
      spot: '連鎖の<b>各ステップ</b>は、証拠に照らして本当に起こりそうですか？' },
    { n: '多数派への訴え', h1: 'premise', s: '「何百万人もの人がそれを信じている…」', h2: 'conclusion',
      r: '「…だから正しいに違いない。」', trick: '多数派 ≠ 真実', g: '人数は証拠ではない',
      spot: '信じる人が<b>少なければ</b>、それは真実（または誤り）でなくなるでしょうか？' }
  ];
  var tagX = function (k) { return 24 + k * 152; };
  var fallStep = function (k) {
    var f = FALL[k];
    return function (a) {
      if (k === 0) {
        a.rm('lf-c lf-dot', 'glow');
        a.show('lf-said lf-reply lf-trick lf-g lf-x lf-spot');
        a.draw('lf-l0 lf-l1');
      }
      range(k).forEach(function (j) { a.rm('lf-f' + j, 'glow'); a.add('lf-f' + j, 'xph-done'); });
      a.show('lf-f' + k); a.add('lf-f' + k, 'glow');
      a.text('lf-said-h', f.h1); a.text('lf-reply-h', f.h2);
      a.set('lf-said-t', f.s); a.set('lf-reply-t', f.r);
      a.set('lf-trick', f.trick); a.text('lf-g', f.g); a.set('lf-spot-t', f.spot);
      a.flash('lf-x', 'shake');
    };
  };

  S.push({
    id: 'logic-fallacies', title: '論理と誤謬', pillar: '推論', file: 'arguments.md',
    tag: '<b>妥当な</b>論証は前提と結論を結びつけます。<b>誤謬</b>は結びついているように見えるだけです。',
    code: [
      '# A valid syllogism',
      'Premise 1: All humans are mortal.',
      'Premise 2: Socrates is a human.',
      'Conclusion: So Socrates is mortal.',
      'Valid: true premises force the conclusion',
      'Sound: valid AND the premises are true',
      '',
      '# Fallacies: the link is broken',
      'Ad hominem: attacks the person',
      '- Spot it: is the reply about the claim?',
      'Straw man: attacks a distorted version',
      '- Spot it: would they agree it’s theirs?',
      'False dilemma: only two options offered',
      '- Spot it: what about a third way?',
      'Slippery slope: one step → disaster',
      '- Spot it: is each step actually likely?',
      'Appeal to popularity: many believe it',
      '- Spot it: popular is not the same as true'
    ].join('\n'),
    html: svg(
      '<circle id="lf-out" class="xph-eu blue xph-off" cx="500" cy="112" r="92"/>' +
      '<circle id="lf-in" class="xph-eu purple xph-off" cx="482" cy="130" r="50"/>' +
      wire('lf-l0', 'M 282 290 L 388 290', { marker: 'none', cls: 'xph-broken' }) +
      wire('lf-l1', 'M 412 290 L 518 290', { cls: 'xph-broken' })
    ) +
      I('lf-p1', 24, 22, '<i>前提 1</i>すべての人間は死すべきものである。', { w: 300, cls: 'xph-prem blue hidden' }) +
      I('lf-p2', 24, 68, '<i>前提 2</i>ソクラテスは人間である。', { w: 300, cls: 'xph-prem purple hidden' }) +
      I('lf-bar', 24, 117, '', { w: 300, h: 3, cls: 'xph-bar hidden' }) +
      I('lf-c', 24, 128, '<i>ゆえに</i>ソクラテスは死すべきものである。', { w: 300, cls: 'xph-prem green hidden' }) +
      I('lf-ok', 24, 176, '<b>妥当 ✓</b> 形式がそれを保証する', { w: 300, cls: 'xph-ok hidden' }) +
      I('lf-outl', 440, 36, 'mortal things', { w: 120, cls: 'xph-eul blue hidden' }) +
      I('lf-inl', 442, 92, 'humans', { w: 80, cls: 'xph-eul purple hidden' }) +
      I('lf-dot', 474, 124, '', { w: 16, h: 16, cls: 'xph-dot green hidden' }) +
      I('lf-dotl', 438, 144, 'ソクラテス', { w: 88, cls: 'xph-eul green hidden' }) +
      I('lf-form', 620, 60, '<div class="hd">形式</div>' +
        '<div class="xph-fl">すべての A は B</div><div class="xph-fl">x は A</div><div class="xph-fl xph-fc">∴ x は B</div>',
        { w: 164, cls: 'card green hidden' }) +
      FALL.map(function (f, k) { return I('lf-f' + k, tagX(k), 214, f.n, { w: 144, cls: 'xph-tag red hidden' }); }).join('') +
      I('lf-said', 24, 252, '<i id="lf-said-h">A の主張</i><span id="lf-said-t"></span>', { w: 252, h: 76, cls: 'xph-said gray hidden' }) +
      I('lf-reply', 524, 252, '<i id="lf-reply-h">B の返答</i><span id="lf-reply-t"></span>', { w: 252, h: 76, cls: 'xph-said red hidden' }) +
      I('lf-trick', 286, 256, '', { w: 228, cls: 'xph-trick hidden' }) +
      I('lf-x', 388, 277, '✗', { w: 24, h: 26, cls: 'xph-x hidden' }) +
      I('lf-g', 286, 306, '', { w: 228, cls: 'xph-cap hidden' }) +
      I('lf-spot', 24, 340, '<b>見抜く</b><span id="lf-spot-t"></span>', { w: 752, cls: 'xph-spot hidden' }) +
      moral(398, '2 つを確認します：前提は真か、そして結びつきは成り立っているか？'),
    steps: [
      { line: [0, 1], say: '<b>三段論法</b>は一般的な前提から始まります。<b>すべての人間は死すべきものである</b>。人間の円は死すべきものの円の内側にあります。', run: function (a) {
        a.show('lf-p1 lf-outl lf-inl'); a.rm('lf-out lf-in', 'xph-off'); a.add('lf-p1', 'glow');
      }, wait: 3000 },
      { line: 2, say: '2 つ目の前提が個別の事例を位置づけます。<b>ソクラテスは人間である</b>ので、その点は人間の円の中に入ります。', run: function (a) {
        a.rm('lf-p1', 'glow'); a.show('lf-p2 lf-dotl'); a.add('lf-p2', 'glow'); a.spawn('lf-dot', [500, 10]);
      }, wait: 2800 },
      { line: [3, 4, 5], say: '結論が<b>導かれます</b>。人間の内側にあるなら死すべきものの内側にあります。真の前提 + 妥当な形式 = <b>健全</b>。', run: function (a) {
        a.rm('lf-p2', 'glow'); a.show('lf-bar lf-c lf-ok lf-form'); a.add('lf-c lf-dot', 'glow');
      }, wait: 3200 },
      { line: [7, 8, 9], say: '<b>人身攻撃</b>は論証ではなく論者を攻撃します。結論への結びつきは断たれています。', run: fallStep(0), wait: 3400 },
      { line: [10, 11], say: '<b>藁人形論法</b>は本当の主張を弱いコピーにすり替え、それを打ち負かします。', run: fallStep(1), wait: 3400 },
      { line: [12, 13], say: '<b>誤った二分法</b>は、実際にはもっと多くの選択肢があるのに 2 つだけを示します。', run: fallStep(2), wait: 3400 },
      { line: [14, 15], say: '<b>滑り坂論法</b>は、各段階を示さずに、一歩踏み出せば必ず破滅に至ると主張します。', run: fallStep(3), wait: 3400 },
      { line: [16, 17], say: '<b>多数派への訴え</b>：信じる人が多くても、主張が真（または偽）になるわけではありません。', run: fallStep(4), wait: 3400 },
      { say: '良い論証には<b>真の前提</b>と<b>成り立つ結びつき</b>が必要です。誤謬はその結びつきを偽装します。', run: function (a) {
        a.rm(ids('lf-f', FALL.length), 'glow xph-done'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Theory of Knowledge ======================= */
  /* nested layers peeled by Descartes' doubt: [x, y, w, h, label, why] */
  var LAYER = [
    [24, 40, 352, 340, '感覚', '水に入れた棒は曲がって見える'],
    [54, 80, 292, 270, '外の世界', '夢を見ているのかもしれない'],
    [84, 120, 232, 200, 'even maths', '悪霊が私をだましているかもしれない']
  ];
  var SENSE = ['red', 'loud', 'warm'];

  S.push({
    id: 'theory-of-knowledge', title: '私たちはどうやって知るのか？', pillar: '知識', file: 'knowledge.md',
    tag: '疑えるものはすべて疑い、何が残るかを見ます。そのうえで、知識は<b>理性</b>から始まるのか<b>経験</b>から始まるのかを問います。',
    code: [
      '# Descartes: the method of doubt',
      '1. Senses deceive (a stick looks bent)',
      '2. I might be dreaming right now',
      '3. An evil demon could fool me in maths',
      'Cogito: “I think, therefore I am”',
      '(Discourse on the Method, 1637)',
      '',
      '# Rationalism: reason comes first',
      '- Descartes, Spinoza, Leibniz',
      '- some ideas are innate: maths, logic',
      '',
      '# Empiricism: experience comes first',
      '- Locke: the mind starts as a blank slate',
      '- every idea is built from the senses',
      '- Hume: “cause” is a habit of expecting',
      '',
      '# Kant: a synthesis (1781)',
      '- knowledge begins with experience',
      '- the mind shapes it: space, time, cause',
      '“Thoughts without content are empty;',
      'intuitions without concepts are blind”'
    ].join('\n'),
    html: svg() +
      LAYER.map(function (L, k) {
        return I('tk-l' + k, L[0], L[1], '<span class="xph-lt" id="tk-l' + k + '-t">' + L[4] + '</span>' +
          '<span class="xph-why hidden" id="tk-y' + k + '">✗ ' + L[5] + '</span>', { w: L[2], h: L[3], cls: 'xph-layer blue' });
      }).join('') +
      I('tk-core', 114, 160, '<b id="tk-core-b">?</b><small id="tk-core-s">疑えないものは何か？</small>', { w: 172, h: 120, cls: 'xph-core gray' }) +
      I('tk-rat', 400, 50, '<div class="hd">合理論</div><div class="xph-sub">理性が先</div>' +
        '<div class="xph-names">デカルト · スピノザ · ライプニッツ</div>' +
        '<div class="xph-sub">生得観念</div><div class="row"><span class="chip blue xph-chip">2 + 2 = 4</span><span class="chip blue xph-chip">A = A</span></div>',
        { w: 184, h: 166, cls: 'card blue hidden' }) +
      I('tk-emp', 600, 50, '<div class="hd">経験論</div><div class="xph-sub">経験が先</div>' +
        '<div class="xph-names">ロック · バークリー · ヒューム</div>' +
        '<div class="xph-slate" id="tk-slate"><i class="xph-sl" id="tk-sl">blank slate</i>' +
        SENSE.map(function (s, k) { return '<span class="xph-sense hidden" id="tk-s' + k + '">' + s + '</span>'; }).join('') + '</div>' +
        '<div class="xph-hume hidden" id="tk-hume">ヒューム：見えるのは A の次に B だけ<br>「原因」そのものは決して見えない</div>',
        { w: 184, h: 166, cls: 'card green hidden' }) +
      I('tk-kant', 400, 226, '<div class="hd">カント · 『純粋理性批判』</div>', { w: 384, h: 154, cls: 'card purple hidden' }) +
      box('tk-in', 412, 274, 98, 50, 'sensations', '世界から', 'green hidden') +
      box('tk-lens', 540, 268, 132, 62, '心', '空間 · 時間 · 因果', 'blue hidden xph-lens') +
      box('tk-out', 692, 274, 84, 50, 'experience', '私たちが知る姿として', 'purple hidden') +
      I('tk-w0', 510, 286, '→', { w: 30, cls: 'xph-arrow hidden' }) +
      I('tk-w1', 672, 286, '→', { w: 20, cls: 'xph-arrow hidden' }) +
      I('tk-q', 410, 338, '「内容なき思考は空虚であり、<br>概念なき直観は盲目である。」', { w: 364, cls: 'xph-quote hidden' }) +
      moral(398, '理性と経験：カントにとって、知識には両方が必要'),
    steps: [
      { line: [0, 1], say: 'デカルトは、偽で<b>ありうる</b>ものはすべて疑うと決めます。最初に退けられるのは、時に人を欺く<b>感覚</b>です。', run: function (a) {
        a.add('tk-l0', 'xph-peeled'); tone(a, 'tk-l0', 'red'); a.show('tk-y0');
      }, wait: 3000 },
      { line: 2, say: '次は<b>外の世界</b>全体です。夢も現実のように感じられるのに、今自分が起きているとどうして確信できるでしょうか？', run: function (a) {
        a.add('tk-l1', 'xph-peeled'); tone(a, 'tk-l1', 'red'); a.show('tk-y1');
      }, wait: 3000 },
      { line: 3, say: '全能の悪霊が私を欺いているなら、<b>2 + 3 = 5</b> でさえ錯覚かもしれません。', run: function (a) {
        a.add('tk-l2', 'xph-peeled'); tone(a, 'tk-l2', 'red'); a.show('tk-y2');
      }, wait: 3000 },
      { line: [4, 5], say: 'しかし、疑っていること自体が疑う者の存在を証明します。<b>「我思う、ゆえに我あり」</b>はあらゆる疑いに耐えます。', run: function (a) {
        tone(a, 'tk-core', 'green'); a.add('tk-core', 'glow');
        a.set('tk-core-b', 'Cogito, ergo sum'); a.text('tk-core-s', '我思う、ゆえに我あり');
      }, wait: 3200 },
      { line: [7, 8, 9], say: '<b>合理論者</b>は理性から知識を築きます。数学や論理のように、見なくても知ることができる真理があります。', run: function (a) {
        a.rm('tk-core', 'glow'); a.show('tk-rat'); a.add('tk-rat', 'glow');
      }, wait: 3000 },
      { line: [11, 12, 13], say: '<b>経験論者</b>は反論します。心は<b>白紙</b>（ロック）として始まり、感覚がもたらすものだけで満たされると。', run: function (a) {
        a.rm('tk-rat', 'glow'); a.show('tk-emp'); a.add('tk-emp', 'glow'); a.add('tk-sl', 'xph-faint');
        range(SENSE.length).forEach(function (k) { a.later(300 + k * 260, function () { a.show('tk-s' + k); a.flash('tk-s' + k); }); });
      }, wait: 3200 },
      { line: 14, say: '<b>ヒューム</b>はさらに進めました。私たちは原因を<i>見る</i>ことはなく、A の後に B が続くのを見るだけです。「原因」とは予期する習慣なのです。', run: function (a) {
        a.rm('tk-emp', 'glow'); a.show('tk-hume'); a.flash('tk-hume', 'changed');
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20], say: '<b>カント</b>：知識は感覚から始まりますが、心がそれを空間、時間、因果によって<b>構造化</b>します。', run: function (a) {
        a.show('tk-kant tk-in tk-lens tk-out tk-q tk-w0 tk-w1'); a.add('tk-lens', 'glow');
        a.later(400, function () { a.send('tk-in', 'tk-lens', 'raw', ''); });
        a.later(1300, function () { a.send('tk-lens', 'tk-out', 'shaped', 'ok'); });
      }, wait: 3600 },
      { say: 'デカルトは理性に、ロックとヒュームは経験に基盤を見いだしました。カントは<b>両方</b>が必要だと論じました。', run: function (a) {
        a.rm('tk-lens', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();

/* Human Philosophy — core lessons as looping, step-synced animations.
 * Stage is 800 x 450 px. The right panel shows plain-language NOTES (lang: 'notes');
 * a step's `line` is the 0-indexed notes line it highlights.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on exactly the picture live playback shows. Styles: track.css (ph-*).
 * Quotes are limited to well-attested lines, each with its source. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };
  var off = function (a, s) { a.add(s, 'ph-off'); };
  var on = function (a, s) { a.rm(s, 'ph-off'); };

  /* stick figure (viewBox 40 x 90). ph-a1 = arms down, ph-a2 = one arm raised (toggle with .ph-alt) */
  var FIG = function (beard) {
    return '<svg viewBox="0 0 40 90" aria-hidden="true">' +
      '<path class="ph-limb" d="M20 23 V56 M20 56 L10 86 M20 56 L30 86"/>' +
      '<path class="ph-limb ph-a1" d="M20 33 L8 51 M20 33 L32 51"/>' +
      '<path class="ph-limb ph-a2" d="M20 33 L8 51 M20 33 L37 22"/>' +
      '<circle class="ph-head" cx="20" cy="12" r="10"/>' +
      (beard ? '<path class="ph-beard" d="M12 15 Q20 31 28 15 Q20 20 12 15 Z"/>' : '') +
      '<path class="ph-smile" d="M15.5 11.5 Q20 15.5 24.5 11.5"/><path class="ph-frown" d="M15.5 14.5 Q20 10.5 24.5 14.5"/></svg>';
  };
  var fig = function (id, x, y, w, cls, beard) { return I(id, x, y, FIG(beard), { w: w, h: Math.round(w * 90 / 40), cls: 'ph-fig ' + (cls || 'gray') }); };
  var bub = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'ph-bub ' + (cls || 'gray') + ' hidden' }); };
  var lab = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'ph-lab ' + (cls || '') }); };
  var ttl = function (id, x, y, html, cls) { return I(id, x, y, html, { cls: 'ph-ttl ' + (cls || '') }); };
  var quote = function (id, x, y, w, q, src, cls) { return I(id, x, y, '<q>' + q + '</q><small>' + src + '</small>', { w: w, cls: 'ph-quote ' + (cls || 'purple') + ' hidden' }); };
  var meter = function (id, x, y, w, label, pct, val, cls) {
    return I(id, x, y, '<span class="ph-ml">' + label + '</span><span><i id="' + id + '-i" style="width:' + pct + '%"></i></span><em id="' + id + '-v">' + val + '</em>', { w: w, cls: 'ph-meter ' + (cls || 'amber') });
  };
  var setMeter = function (a, id, pct, val, t) { a.css(id + '-i', 'width', pct + '%'); a.set(id + '-v', val); if (t) tone(a, id, t); };

  var S = [];

  /* ======================= 1. The Socratic Method ======================= */
  var claim = function (id, x, n, text) {
    return I(id, x, 22, '<small>定義 ' + n + '</small><b>' + text + '</b><span class="ph-st" id="' + id + '-st">検証中</span>', { w: 340, cls: 'card ph-claim amber hidden' });
  };

  S.push({
    id: 'socratic-method', title: 'ソクラテス式問答法', pillar: '問いかけ', file: 'socratic-method.md',
    tag: 'ソクラテスは<b>問いかける</b>ことで教えました。定義を引き出し、例で試し、議論を追っていきます。たとえ正直な混乱にたどり着いても、です。',
    code: [
      '# The Socratic method (elenchus)',
      'Socrates (c. 470–399 BCE), Athens',
      '- wrote nothing; we know him through Plato',
      '',
      '# The pattern',
      '1. Ask for a definition: “What is courage?”',
      '2. Take the answer seriously',
      '3. Test it against an example',
      '4. Revise the definition, test again',
      '5. Aporia: “I no longer know”',
      '',
      '# Example (Plato’s Laches)',
      'Laches: courage = standing firm in battle',
      'Socrates: some armies win by retreating',
      'Laches: courage = endurance of the soul',
      'Socrates: is foolish endurance courage?',
      '',
      '# Why it matters',
      'False certainty blocks learning',
      '“The unexamined life is not worth living”',
      '(Plato, Apology 38a)'
    ].join('\n'),
    html: claim('sm-c1', 40, 1, '勇気＝戦場で踏みとどまること') +
      claim('sm-c2', 420, 2, '勇気＝魂の忍耐') +
      bub('sm-qs', 60, 146, 320, '', 'blue') +
      bub('sm-qa', 420, 146, 320, '', 'amber ph-tr') +
      I('sm-q1', 96, 200, '?', { w: 30, cls: 'ph-q blue hidden' }) +
      I('sm-q2', 705, 200, '?', { w: 30, cls: 'ph-q hidden' }) +
      fig('sm-soc', 82, 238, 44, 'blue', true) +
      fig('sm-lac', 682, 238, 44, 'amber') +
      lab('sm-ls', 54, 342, 100, 'ソクラテス', 'blue') +
      lab('sm-ll', 654, 342, 100, '将軍ラケス', 'amber') +
      meter('sm-m', 214, 272, 372, 'ラケスの確信', 0, '–') +
      quote('sm-qt', 214, 300, 372, '吟味されない人生は生きるに値しない。', 'プラトン『ソクラテスの弁明』（38a）のソクラテス', 'blue') +
      moral(398, '信念を問い直すところから、本当の理解が始まる'),
    steps: [
      { line: [0, 1, 2, 5], say: 'ソクラテスは講義をしませんでした。一見やさしそうな問いを投げかけます。<b>「勇気とは何か」</b>', run: function (a) {
        a.set('sm-qs', '<b>勇気</b>とは何かな。教えてくれ。'); a.show('sm-qs');
      }, wait: 2600 },
      { line: [6, 11, 12], say: '将軍ラケスは自信たっぷりに答えます。勇気とは<b>戦場で踏みとどまること</b>だ、と。', run: function (a) {
        a.hide('sm-qs');
        a.set('sm-qa', '簡単さ。勇敢な男は<b>持ち場を守り</b>、逃げない。'); a.show('sm-qa');
        a.show('sm-c1'); setMeter(a, 'sm-m', 90, '90%', 'amber');
      }, wait: 2800 },
      { line: [7, 13], say: '<b>反例</b>です。退却してから反転して戦い、勝つ兵士もいます。彼らは勇敢ではないのでしょうか。', run: function (a) {
        a.hide('sm-qa');
        a.set('sm-qs', '<b>退却</b>してから反転して戦い、勝つ軍もある。それは勇敢ではないのか？'); a.show('sm-qs');
        a.later(700, function () {
          a.add('sm-c1', 'ph-struck'); tone(a, 'sm-c1', 'red'); a.set('sm-c1-st', '✗ 反例に耐えられない');
          setMeter(a, 'sm-m', 55, '55%');
        });
      }, wait: 3000 },
      { line: [8, 14], say: 'ラケスは定義を<b>修正</b>します。勇気とは、一種の<b>魂の忍耐</b>に違いない、と。', run: function (a) {
        a.hide('sm-qs');
        a.set('sm-qa', 'では、勇気とは魂の一種の<b>忍耐</b>だ。'); a.show('sm-qa');
        a.show('sm-c2'); setMeter(a, 'sm-m', 70, '70%');
      }, wait: 2800 },
      { line: [7, 15], say: 'もう一度試します。<b>愚かで</b>無謀な忍耐は害になり得ます。それに、勇気は立派なものであるはずです。', run: function (a) {
        a.hide('sm-qa');
        a.set('sm-qs', '<b>愚かな</b>忍耐も勇気か？ 勇気は立派なものであるはずだ。'); a.show('sm-qs');
        a.later(700, function () {
          a.add('sm-c2', 'ph-struck'); tone(a, 'sm-c2', 'red'); a.set('sm-c2-st', '✗ 反例に耐えられない');
          setMeter(a, 'sm-m', 25, '25%', 'red');
        });
      }, wait: 3000 },
      { line: 9, say: '<b>アポリア</b>：二つの定義はどちらも失敗しました。二人は戸惑ったまま「勇気が何かは見つからなかった」と締めくくります。', run: function (a) {
        a.hide('sm-qs');
        a.set('sm-qa', '分かっていると思っていたが…勇気が何か<b>言えない</b>。'); a.show('sm-qa');
        a.add('sm-lac', 'ph-sad'); a.show('sm-q1 sm-q2');
        setMeter(a, 'sm-m', 8, 'aporia', 'red');
      }, wait: 3000 },
      { line: [17, 18, 19, 20], say: 'これは失敗ではありません。<b>偽りの確信</b>を取り除くことで、本当の探究が可能になります。', run: function (a) {
        a.hide('sm-qa sm-m sm-q1 sm-q2'); a.rm('sm-lac', 'ph-sad');
        a.add('sm-soc sm-lac', 'ph-happy'); a.show('sm-qt');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8], say: '方法は一言で言えば<b>定義する → 試す → 修正する</b>。そして「分からない」と言う勇気を持つことです。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Plato's Cave ======================= */
  var TREE = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect class="ph-trunk" x="-4" y="0" width="8" height="28"/><circle class="ph-leaf" cx="0" cy="-10" r="17"/></g>'; };
  var AMPH = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="ph-amph" d="M-7 -26 H7 L5 -20 Q16 -10 10 6 Q6 14 0 15 Q-6 14 -10 6 Q-16 -10 -5 -20 Z"/></g>'; };
  var BIRD = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="ph-bird" d="M-18 0 Q-9 -11 0 0 Q9 -11 18 0 Q9 -4 0 5 Q-9 -4 -18 0 Z"/></g>'; };
  var SEAT = '<svg viewBox="0 0 40 70" aria-hidden="true"><path class="ph-limb" d="M22 20 L24 46 L8 48 L8 68 M21 28 L6 38"/><circle class="ph-head" cx="18" cy="10" r="9"/>' +
    '<path class="ph-frown" d="M12 13 Q16 10 20 13"/></svg>';
  var FIRE = '<svg viewBox="0 0 50 60" aria-hidden="true"><rect class="ph-log" x="4" y="50" width="42" height="8" rx="3"/>' +
    '<path class="ph-flame ph-out" d="M25 4 C36 20 44 30 40 42 C37 50 13 50 10 42 C6 30 15 20 25 4 Z"/>' +
    '<path class="ph-flame ph-in" d="M25 20 C31 30 34 36 32 42 C30 47 20 47 18 42 C16 36 19 30 25 20 Z"/></svg>';
  var SUN = '<g id="pc-sun" class="ph-sunwrap ph-t ph-off">' + range(8).map(function (k) {
    var t = k * Math.PI / 4, c = Math.cos(t), s = Math.sin(t);
    return '<line class="ph-sunray" x1="' + (735 + 34 * c).toFixed(1) + '" y1="' + (82 + 34 * s).toFixed(1) + '" x2="' + (735 + 46 * c).toFixed(1) + '" y2="' + (82 + 46 * s).toFixed(1) + '"/>';
  }).join('') + '<circle class="ph-sun" cx="735" cy="82" r="26"/></g>';

  S.push({
    id: 'plato-cave', title: 'プラトンの洞窟', pillar: '現状', file: 'allegory-of-the-cave.md',
    tag: '囚人たちは<b>影</b>を現実と取り違えます。プラトンの教育の寓話で、見かけから、真に実在するものへと向きを変えることを描いています。',
    code: [
      '# Plato’s allegory of the cave',
      '(Republic, Book VII)',
      '- Prisoners chained since childhood',
      '- They can only see shadows on a wall',
      '- Behind them: a fire and a low wall',
      '- People carry objects past the fire',
      'Prisoners: “The shadows are real!”',
      '',
      '# Leaving the cave',
      '1. Freed, he turns: the fire dazzles',
      '2. Shadows still seem more real',
      '3. Dragged up into the sunlight',
      '4. Reflections first, then real things',
      '5. At last, the sun itself',
      'Sun: the Form of the Good',
      '',
      '# The return',
      '- Back in the dark he is half-blind',
      '- The others mock him',
      'Education: turning the soul toward the light'
    ].join('\n'),
    html: svg(
      '<path class="ph-rock" d="M0 0 H604 V100 L566 118 V392 H0 Z"/>' +
      '<path class="ph-hollow" d="M14 28 H604 V94 L540 110 V376 H14 Z"/>' +
      '<rect class="ph-ledge" x="14" y="318" width="526" height="58"/>' +
      '<path class="ph-ground" d="M604 320 H792"/>' +
      '<rect id="pc-wall" class="ph-wall ph-flick" x="30" y="56" width="152" height="226" rx="6"/>' +
      '<polygon id="pc-cone" class="ph-cone ph-t ph-off" points="446,262 182,58 182,282"/>' +
      '<g id="pc-shd" class="ph-shadow ph-obj ph-t ph-off">' + TREE(72, 168, 1.5) + AMPH(118, 214, 1.4) + BIRD(150, 112, 1.3) + '</g>' +
      '<g id="pc-objs" class="ph-obj ph-t ph-off">' +
        '<line class="ph-stick" x1="302" y1="222" x2="302" y2="284"/><line class="ph-stick" x1="340" y1="230" x2="340" y2="284"/><line class="ph-stick" x1="378" y1="196" x2="378" y2="284"/>' +
        TREE(302, 194, 0.85) + AMPH(340, 214, 0.75) + BIRD(378, 190, 0.75) + '</g>' +
      '<rect id="pc-par" class="ph-parapet ph-t ph-off" x="284" y="282" width="112" height="36" rx="3"/>' +
      '<path class="ph-chain" d="M226 280 Q252 296 280 282 M272 280 Q276 290 280 284"/><rect class="ph-post" x="276" y="268" width="8" height="50" rx="2"/>' +
      '<g id="pc-real" class="ph-real ph-t ph-off">' + TREE(650, 290, 1.7) + BIRD(718, 176, 1.1) + '</g>' + SUN +
      '<circle id="pc-dz1" class="ph-dazzle" cx="484" cy="170" r="20"/><circle id="pc-dz2" class="ph-dazzle" cx="748" cy="240" r="20"/>'
    ) +
      I('pc-fire', 422, 256, FIRE, { w: 50, h: 60, cls: 'ph-fire hidden' }) +
      I('pc-p1', 196, 250, SEAT, { w: 40, h: 70, cls: 'ph-fig gray' }) +
      I('pc-p2', 240, 250, SEAT, { w: 40, h: 70, cls: 'ph-fig gray' }) +
      fig('pc-free', 240, 230, 40, 'blue ph-walk hidden') +
      ttl('pc-tw', 48, 36, '壁') +
      lab('pc-tp', 176, 336, 120, 'prisoners', 'gray') +
      lab('pc-tf', 380, 336, 140, '火＋運ぶ人', 'amber hidden') +
      bub('pc-say', 190, 150, 150, 'あれは<b>鳥</b>だ！ 本物だ！', 'gray') +
      bub('pc-mock', 196, 150, 200, 'あそこで目が<b>潰れた</b>んだ。行くな！', 'red') +
      I('pc-leg', 612, 330, '<div><b class="gray">影</b>見かけ</div><div><b class="blue">事物</b>もの</div><div><b class="amber">太陽</b>善のイデア</div>', { w: 180, cls: 'ph-legend hidden' }) +
      moral(398, '教育は魂を影から光へと向け変える'),
    steps: [
      { line: [0, 1, 2, 3], say: '囚人たちは子どもの頃から壁に向けて鎖でつながれています。これまで見てきたのは<b>影</b>だけです。', run: function (a) {
        on(a, 'pc-shd');
      }, wait: 2800 },
      { line: [4, 5], say: '背後では<b>火</b>が燃えています。人々が低い壁沿いに物を運び、その影が洞窟の壁に映ります。', run: function (a) {
        a.show('pc-fire pc-tf'); on(a, 'pc-objs pc-par pc-cone');
        a.css('pc-objs', 'transform', 'translate(-14px,0)'); a.css('pc-shd', 'transform', 'translate(-10px,0)');
      }, wait: 3000 },
      { line: 6, say: '囚人たちは影に名前をつけ、それを<b>現実</b>だと思い込みます。知っているのはそれだけだからです。', run: function (a) {
        a.show('pc-say'); a.flash('pc-wall');
      }, wait: 2800 },
      { line: [8, 9, 10], say: '一人の囚人が解放され、振り向きます。火の光で<b>目が痛み</b>、物のほうが影より現実味がなく思えます。', run: function (a) {
        a.hide('pc-say'); a.add('pc-p2', 'ph-off'); a.show('pc-free'); a.add('pc-free', 'ph-sad');
        a.move('pc-free', 466, 160); a.later(600, function () { a.add('pc-dz1', 'ph-on'); });
      }, wait: 3000 },
      { line: [11, 12], say: '彼は急な道を<b>日の光</b>の中へ引き上げられます。最初は映った像、次に本物そのものを見ます。', run: function (a) {
        a.rm('pc-dz1', 'ph-on');
        a.move('pc-free', 728, 230); on(a, 'pc-real');
        a.later(700, function () { a.add('pc-dz2', 'ph-on'); });
      }, wait: 3000 },
      { line: [13, 14], say: 'ついに<b>太陽</b>を見ることができます。プラトンにとって、それは善のイデアであり、ほかのすべてを見えるようにするものです。', run: function (a) {
        a.rm('pc-dz2', 'ph-on'); on(a, 'pc-sun'); a.add('pc-sun', 'ph-blaze');
        a.rm('pc-free', 'ph-sad'); a.add('pc-free', 'ph-happy ph-lit'); a.show('pc-leg');
      }, wait: 3200 },
      { line: [16, 17, 18], say: '彼はほかの囚人を解放するため、洞窟に戻ります。暗闇で目がよく見えず、<b>嘲笑</b>されます。外へ導こうとする者には、誰であれ抵抗するからです。', run: function (a) {
        a.rm('pc-free', 'ph-happy ph-lit'); a.add('pc-free', 'ph-sad');
        a.move('pc-free', 146, 230); a.later(800, function () { a.show('pc-mock'); });
      }, wait: 3200 },
      { line: 19, say: '教育とは、事実を注ぎ込むことではなく、実在するものへと人を<b>向け変える</b>ことです。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Aristotle's Golden Mean ======================= */
  var GM = [
    { y: 24, v: '勇気', s: 'facing danger', z: ['臆病', '勇気', '無謀'] },
    { y: 104, v: '気前のよさ', s: 'giving money', z: ['けち', '気前のよさ', '浪費'] },
    { y: 184, v: '誠実さ', s: 'about yourself', z: ['偽りの謙遜', '誠実さ', 'ほら吹き'] }
  ];
  var BX = 200, BW = 420;
  var gmRow = function (r, k) {
    var by = r.y + 14;
    return I('gm-l' + k, 24, r.y + 4, '<b>' + r.v + '</b><small>' + r.s + '</small>', { w: 170, cls: 'ph-lab2 ' + (k ? 'hidden' : 'hidden') }) +
      I('gm-b' + k, BX, by, '<i class="ph-zl" style="width:30%"></i><i class="ph-zm" style="width:40%"></i><i class="ph-zr" style="width:30%"></i>', { w: BW, h: 22, cls: 'ph-gbar hidden' }) +
      I('gm-zl' + k, BX + 0.15 * BW - 70, by + 28, r.z[0], { w: 140, cls: 'ph-zone red hidden' }) +
      I('gm-zm' + k, BX + 0.5 * BW - 70, by + 28, r.z[1], { w: 140, cls: 'ph-zone green hidden' }) +
      I('gm-zr' + k, BX + 0.85 * BW - 70, by + 28, r.z[2], { w: 140, cls: 'ph-zone red hidden' }) +
      I('gm-p' + k, BX + 0.5 * BW - 10, by + 1, '', { w: 20, h: 20, cls: 'ph-pin green hidden' }) +
      I('gm-t' + k, 636, by - 1, '', { w: 150, cls: 'ph-tag green hidden' });
  };
  var gmPin = function (a, k, f, t, text) {
    a.move('gm-p' + k, BX + f * BW - 10, GM[k].y + 15); tone(a, 'gm-p' + k + ' gm-t' + k, t); a.set('gm-t' + k, text);
    a.rm(ids('gm-z', ['l' + k, 'm' + k, 'r' + k]), 'ph-hot');
    a.add('gm-z' + (f < 0.3 ? 'l' : f > 0.7 ? 'r' : 'm') + k, 'ph-hot');
  };
  var GMX = function (lb) { return 24 + lb * 30; };
  var PETALS = range(6).map(function (k) { return '<ellipse class="ph-petal" cx="700" cy="296" rx="8" ry="15" transform="rotate(' + (k * 60) + ' 700 312)"/>'; }).join('');

  S.push({
    id: 'golden-mean', title: 'アリストテレスの中庸', pillar: '徳', file: 'virtue-ethics.md',
    tag: 'アリストテレスにとって徳とは、二つの悪徳の<b>中庸</b>であり、実践知によって見いだされ、<b>習慣</b>によって、よく生きる人生へと築かれるものです。',
    code: [
      '# Aristotle: virtue as a mean',
      '(Nicomachean Ethics, 4th century BCE)',
      'Virtue: a mean between two vices',
      'Scene: a colleague is mocked in a meeting',
      '- too little: freeze, say nothing',
      '- too much: shout and storm out',
      '- the mean: speak up, calmly',
      '',
      '# The same pattern again',
      '- Stinginess | Generosity | Wastefulness',
      '- Mock modesty | Truthfulness | Boastfulness',
      '',
      '# Relative to us',
      'Not the arithmetic middle:',
      '- 6 lb of food: too little for Milo',
      '  the wrestler, too much for a beginner',
      '',
      '# Habit',
      '“We become just by doing just acts”',
      '',
      '# The goal: eudaimonia',
      'Flourishing — a whole life lived well',
      'Phronesis: practical wisdom to judge'
    ].join('\n'),
    html: svg(
      '<g id="gm-milo" class="ph-t ph-off"><path class="ph-ground" d="M24 304 H384"/>' +
        [0, 4, 8, 12].map(function (v) { return '<path class="ph-ground" d="M' + GMX(v) + ' 298 V310"/>'; }).join('') +
        '<rect class="ph-band blue" x="' + GMX(2.5) + '" y="294" width="60" height="20" rx="4"/>' +
        '<rect class="ph-band amber" x="' + GMX(8) + '" y="294" width="60" height="20" rx="4"/>' +
        '<path class="ph-six" d="M' + GMX(6) + ' 288 V318"/></g>' +
      wire('gm-stem', 'M700 352 V318', { cls: 'ph-stem', marker: 'none' }) +
      '<g id="gm-fl" class="ph-t ph-off"><ellipse class="ph-leafs" cx="688" cy="338" rx="11" ry="5" transform="rotate(-25 688 338)"/>' +
        '<ellipse class="ph-leafs" cx="712" cy="332" rx="11" ry="5" transform="rotate(25 712 332)"/>' + PETALS + '<circle class="ph-core" cx="700" cy="312" r="8"/></g>'
    ) +
      GM.map(gmRow).join('') +
      ttl('gm-mt', 24, 254, '私たちにとって · ミロ', 'gray hidden') +
      lab('gm-mb', GMX(3.5) - 40, 274, 80, 'beginner', 'blue hidden') +
      lab('gm-m6', GMX(6) - 30, 274, 60, '6 ポンド？', 'red hidden') +
      lab('gm-mm', GMX(9) - 40, 274, 80, 'ミロ', 'amber hidden') +
      lab('gm-mx', GMX(0) - 10, 316, 40, '0', 'gray hidden') + lab('gm-my', GMX(12) - 30, 316, 60, '12 ポンド', 'gray hidden') +
      I('gm-mc', 24, 340, '初心者には多すぎ、ミロには少なすぎる。中庸は<b>私たちにとって</b>のものです。', { w: 370, cls: 'ph-cmx hidden' }) +
      ttl('gm-ht', 420, 254, '習慣', 'gray hidden') +
      range(4).map(function (k) { return I('gm-br' + k, 420, 356 - k * 24, 'brave act ' + (k + 1), { w: 140, h: 22, cls: 'ph-brick hidden' }); }).join('') +
      I('gm-pot', 665, 352, '', { w: 70, h: 34, cls: 'ph-pot hidden' }) +
      I('gm-eu', 590, 252, '<b>エウダイモニア</b><small>よく生きること</small>', { cls: 'ph-lab2 green hidden' }) +
      moral(398, '徳とは、適切に判断された中間を習慣で築いたもの'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '会議で同僚が嘲笑されます。勇気が<b>足りない</b>と、固まって何も言えません。臆病です。', run: function (a) {
        a.show('gm-l0 gm-b0 gm-zl0 gm-zm0 gm-zr0 gm-p0 gm-t0'); gmPin(a, 0, 0.1, 'red', '固まって何も言わない');
      }, wait: 2800 },
      { line: 5, say: '<b>多すぎる</b>と、怒鳴って席を立ちます。無謀です。こちらも悪徳で、ただ反対側にあるだけです。', run: function (a) {
        gmPin(a, 0, 0.9, 'red', '怒鳴って席を立つ');
      }, wait: 2600 },
      { line: 6, say: '<b>中庸</b>は、きっぱりと落ち着いて声を上げることです。これが勇気であり、適切な時に、適切な方法で行う正しい行いです。', run: function (a) {
        gmPin(a, 0, 0.5, 'green', 'speak up calmly'); a.add('gm-b0', 'glow');
      }, wait: 2800 },
      { line: [8, 9, 10], say: '多くの徳が同じパターンを持ちます。<b>気前のよさ</b>はけちと浪費の間に、<b>誠実さ</b>は偽りの謙遜とほら吹きの間にあります。', run: function (a) {
        a.rm('gm-b0', 'glow');
        [1, 2].forEach(function (k, i) {
          a.later(i * 500, function () {
            a.show(ids('gm-', ['l' + k, 'b' + k, 'zl' + k, 'zm' + k, 'zr' + k, 'p' + k, 't' + k]));
            gmPin(a, k, 0.5, 'green', k === 1 ? 'give what fits' : '自分のこととして、それ以上は言わない');
          });
        });
      }, wait: 3000 },
      { line: [12, 13, 14, 15], say: '中庸は算術的な中間ではなく、<b>私たちにとって</b>のものです。アリストテレスの例は、レスラーのミロと初心者の食事量です。', run: function (a) {
        on(a, 'gm-milo'); a.show('gm-mt gm-mb gm-m6 gm-mm gm-mx gm-my gm-mc');
      }, wait: 3400 },
      { line: [17, 18], say: '<b>習慣</b>：「私たちは正しい行いをすることで正しい人になる」。勇敢な行いを重ねるごとに次が楽になり、徳は人格になります。', run: function (a) {
        a.show('gm-ht');
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('gm-br' + k); }); });
      }, wait: 3000 },
      { line: [20, 21, 22], say: '目的は<b>エウダイモニア</b>、つまり繁栄、よく生きた人生全体であり、<b>実践知</b>がそれを導きます。', run: function (a) {
        a.show('gm-pot gm-eu'); a.draw('gm-stem');
        a.later(600, function () { on(a, 'gm-fl'); });
      }, wait: 3200 },
      { line: 2, say: '徳倫理学は「どの規則か」ではなく、「ここで今、<b>善い人ならどうするか</b>」を問います。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Ethics: the Trolley Problem ======================= */
  var TROLLEY = '<svg viewBox="0 0 70 40" aria-hidden="true"><rect class="ph-body" x="2" y="3" width="66" height="26" rx="5"/>' +
    '<rect class="ph-win2" x="9" y="8" width="14" height="10" rx="2"/><rect class="ph-win2" x="28" y="8" width="14" height="10" rx="2"/><rect class="ph-win2" x="47" y="8" width="14" height="10" rx="2"/>' +
    '<circle class="ph-wheel" cx="16" cy="34" r="5"/><circle class="ph-wheel" cx="54" cy="34" r="5"/></svg>';
  var LEVER = '<svg viewBox="0 0 30 44" aria-hidden="true"><rect class="ph-base" x="4" y="36" width="20" height="8" rx="2"/>' +
    '<g class="ph-arm"><line x1="14" y1="38" x2="6" y2="8"/><circle class="ph-knob" cx="6" cy="8" r="4"/></g></svg>';
  var FIVE = [600, 628, 656, 684, 712];

  S.push({
    id: 'ethics-trolley', title: '倫理とトロッコ問題', pillar: '倫理', file: 'ethics.md',
    tag: '二つの大きな道徳理論、<b>結果</b>を重んじる功利主義と<b>義務</b>を重んじるカントを、有名な一つの思考実験で試します。',
    code: [
      '# The trolley problem',
      '(Philippa Foot 1967; Judith Jarvis Thomson)',
      'A runaway trolley heads for five people',
      'Lever: switch it to a side track',
      '- one person is on the side track',
      '',
      '# Utilitarianism (Bentham, Mill)',
      'Right act = best overall outcome',
      '- 5 saved > 1 lost',
      'Verdict: pull the lever',
      '',
      '# Deontology (Kant)',
      'Some duties hold whatever the outcome',
      '- never treat a person merely as a means',
      'Lever: the death is a side effect',
      '',
      '# The footbridge (Thomson)',
      'Push a large man to stop the trolley',
      'Utilitarian: same numbers, so push',
      'Kant: he is used as a means, so don’t',
      '',
      'Most people pull, but won’t push',
      '(Theories as lenses on our intuitions)'
    ].join('\n'),
    html: svg(
      '<path class="ph-ties" d="M20 250 H780"/><path id="tp-main" class="ph-rail" d="M20 250 H780"/>' +
      '<g id="tp-branch" class="ph-t"><path class="ph-ties" d="M300 250 C380 250 420 320 500 320 H780"/><path id="tp-side" class="ph-rail" d="M300 250 C380 250 420 320 500 320 H780"/></g>' +
      '<g id="tp-bridge" class="ph-t ph-off"><rect class="ph-bridge" x="490" y="186" width="110" height="10" rx="2"/>' +
        '<rect class="ph-bridge" x="496" y="196" width="8" height="54"/><rect class="ph-bridge" x="586" y="196" width="8" height="54"/></g>'
    ) +
      I('tp-u', 16, 6, '<div class="hd">功利主義<small>ベンサム · ミル</small></div>' +
        '<div class="ph-fld" id="tp-u1">結果を数える：<b>5 人が助かり、1 人が犠牲</b></div><div class="ph-fld ph-hard" id="tp-u2">判断：<b>レバーを引く</b></div>', { w: 372, cls: 'card ph-card blue hidden' }) +
      I('tp-d', 412, 6, '<div class="hd">義務論<small>カント</small></div>' +
        '<div class="ph-fld" id="tp-d1">義務：<b>人を単なる手段として扱ってはならない</b></div><div class="ph-fld ph-hard" id="tp-d2">レバー：<b>副次的な結果なので、許されることが多い</b></div>', { w: 372, cls: 'card ph-card purple hidden' }) +
      FIVE.map(function (x, k) { return fig('tp-f' + k, x, 200, 22, 'amber'); }).join('') +
      fig('tp-one', 650, 270, 22, 'amber') +
      lab('tp-l5', 600, 178, 134, '5 人', 'amber') +
      lab('tp-l1', 680, 296, 80, '1 人', 'amber') +
      I('tp-lev', 262, 256, LEVER, { w: 30, h: 44, cls: 'ph-lever hidden' }) +
      fig('tp-you', 224, 262, 28, 'blue hidden') + lab('tp-ly', 206, 330, 64, 'you', 'blue hidden') +
      fig('tp-man', 532, 124, 28, 'purple hidden') +
      I('tp-tr', 30, 211, TROLLEY, { w: 70, h: 40, cls: 'ph-trolley red' }) +
      I('tp-sv', 200, 350, '典型的な結果：多くの人は<b>レバーは引く</b>が<b>突き落とさない</b>', { w: 400, cls: 'ph-tag gray hidden' }) +
      moral(398, '結果も大切であり、一人ひとりをどう扱うかも大切'),
    steps: [
      { line: [0, 1, 2], say: '暴走トロッコが線路上の<b>5人</b>に向かっています。5人は逃げられません。', run: function (a) {
        a.move('tp-tr', 170, 211); a.add('tp-main', 'ph-hot');
      }, wait: 2600 },
      { line: [3, 4], say: 'あなたは<b>レバー</b>のそばに立っています。引くと、トロッコは側線に切り替わります。そこには<b>1人</b>がいます。', run: function (a) {
        a.show('tp-lev tp-you tp-ly'); a.flash('tp-one');
      }, wait: 2800 },
      { line: [6, 7, 8, 9], say: '<b>功利主義</b>（ベンサム、ミル）：行いは結果で判断します。5人が助かり、1人を失うので、<b>引く</b>が正解です。', run: function (a) {
        a.show('tp-u'); a.add('tp-lev', 'ph-pulled'); a.rm('tp-main', 'ph-hot'); a.add('tp-side', 'ph-hot');
        a.move('tp-tr', 400, 264); a.css('tp-tr', 'transform', 'rotate(18deg)');
        a.add(ids('tp-f', range(5)), 'ph-happy'); a.add('tp-one', 'ph-sad');
      }, wait: 3200 },
      { line: [11, 12, 13, 14], say: '<b>義務論</b>（カント）：結果にかかわらず守るべき義務があります。ここで1人は<b>副作用</b>として死ぬため、引くことを認める人も多くいます。', run: function (a) {
        a.show('tp-d'); a.add('tp-d', 'glow');
      }, wait: 3200 },
      { line: [16, 17], say: '次は<b>歩道橋</b>（トムソン）です。側線はありません。体の大きな男性を橋から突き落とせばトロッコは止まります。彼は死に、5人は助かります。', run: function (a) {
        a.rm('tp-d', 'glow'); a.hide('tp-lev tp-you tp-ly tp-one tp-l1');
        a.rm('tp-side', 'ph-hot'); a.add('tp-branch', 'ph-faded'); on(a, 'tp-bridge'); a.show('tp-man');
        a.rm(ids('tp-f', range(5)), 'ph-happy');
        a.css('tp-tr', 'transform', 'none'); a.move('tp-tr', 170, 211); a.add('tp-main', 'ph-hot');
        a.set('tp-d2', '歩道橋：<b>？</b>'); tone(a, 'tp-d2', '');
      }, wait: 3200 },
      { line: 18, say: '功利主義者にとって人数は<b>同じ</b>です。5人対1人なので、突き落とします。', run: function (a) {
        a.set('tp-u2', '判断：<b>押す</b>（同じ 5 対 1）'); a.add('tp-u', 'glow');
      }, wait: 2800 },
      { line: 19, say: 'カントにとって、突き落とすことは彼をトロッコを止める単なる手段として<b>使う</b>ことであり、合計がどうであれ間違いです。', run: function (a) {
        a.rm('tp-u', 'glow'); a.add('tp-d', 'glow');
        a.set('tp-d2', '歩道橋：<b>突き落とさない</b>。彼は単なる手段になる'); tone(a, 'tp-d2', 'red');
        a.flash('tp-man', 'shake');
      }, wait: 3000 },
      { line: [21, 22], say: '多くの人はレバーを<b>引く</b>が、<b>突き落とさない</b>。理論は、二つのケースが違って感じられる理由を説明する助けになります。', run: function (a) {
        a.rm('tp-d', 'glow'); a.show('tp-sv moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Stoicism: the dichotomy of control ======================= */
  var SC = { cx: 250, cy: 208, R: 182, r: 78 };
  /* [text, up to us?, start x, start y, width, sorted x, sorted y] */
  var WOR = [
    ['their opinion', 0, 452, 120, 116, 192, 46],
    ['my preparation', 1, 620, 120, 122, 189, 152],
    ['traffic', 0, 452, 150, 80, 84, 195],
    ['my effort', 1, 620, 150, 96, 202, 180],
    ['結果', 0, 452, 180, 92, 336, 195],
    ['my response', 1, 620, 180, 110, 195, 208],
    ['天気', 0, 452, 210, 104, 198, 344],
    ['my judgments', 1, 620, 210, 116, 192, 236]
  ];
  var IN = [1, 3, 5, 7], OUT = [0, 2, 4, 6];
  var CLOUD = '<svg viewBox="0 0 100 70" aria-hidden="true"><path class="ph-cloud" d="M22 46 Q8 46 10 34 Q12 22 26 24 Q30 8 48 10 Q64 10 68 24 Q84 22 88 34 Q90 46 76 46 Z"/>' +
    '<line class="ph-drop" x1="32" y1="52" x2="29" y2="62"/><line class="ph-drop ph-d2" x1="50" y1="52" x2="47" y2="62"/><line class="ph-drop ph-d3" x1="68" y1="52" x2="65" y2="62"/></svg>';
  var VIRT = ['wisdom', 'courage', 'justice', 'temperance'];

  S.push({
    id: 'stoicism', title: 'ストア哲学', pillar: 'よく生きる', file: 'stoicism.md',
    tag: 'ストア派の核心：<b>自分次第</b>のことと<b>そうでない</b>ことを分け、意味のあるところに力を注ぐ。',
    code: [
      '# Stoicism (Athens, c. 300 BCE)',
      'Zeno, later Seneca, Epictetus, Marcus Aurelius',
      'Night before an interview: 8 worries',
      '',
      '# The dichotomy of control',
      '“Some things are up to us and some are not”',
      '(Epictetus, Enchiridion 1)',
      '',
      'Not up to us:',
      '- the weather, traffic',
      '- their opinion, the result',
      '',
      'Up to us:',
      '- my preparation, my effort',
      '- my response, my judgments',
      '',
      '# Where to put your energy',
      'Act well on what is yours;',
      'accept the rest calmly',
      '- we are upset by our judgments, not things',
      '(Enchiridion 5)',
      '',
      '# Four virtues',
      'Wisdom, courage, justice, temperance'
    ].join('\n'),
    html: svg(
      '<circle id="st-ro" class="ph-ring-out ph-t ph-off" cx="' + SC.cx + '" cy="' + SC.cy + '" r="' + SC.R + '"/>' +
      '<circle id="st-ri" class="ph-ring-in ph-t ph-off" cx="' + SC.cx + '" cy="' + SC.cy + '" r="' + SC.r + '"/>'
    ) +
      ttl('st-lo', 14, 8, '○ 自分次第ではない', 'gray hidden') +
      ttl('st-li', 14, 30, '● 自分次第', 'green hidden') +
      WOR.map(function (w, k) { return I('st-c' + k, w[2], w[3], w[0], { w: w[4], h: 28, cls: 'ph-ch amber hidden' }); }).join('') +
      quote('st-q', 452, 44, 330, 'あるものは私たち次第で、あるものはそうではない。', 'エピクテトス『提要（エンケイリディオン）』1', 'green') +
      I('st-cl', 676, 246, CLOUD, { w: 90, h: 63, cls: 'ph-cloudi' }) +
      fig('st-me', 708, 304, 34, 'blue ph-sad') +
      VIRT.map(function (v, k) { return I('st-v' + k, 452 + (k % 2) * 112, 262 + Math.floor(k / 2) * 40, v, { w: 104, h: 30, cls: 'ph-ch purple hidden' }); }).join('') +
      meter('st-m', 452, 372, 232, 'calm', 15, '15%', 'red') +
      moral(398, '自分のことに行動し、残りは平静に受け止める'),
    steps: [
      { line: [0, 1, 2], say: '就職面接の前夜。<b>八つの心配事</b>が一度に渦巻き、平静が失われていきます。', run: function (a) {
        range(8).forEach(function (k) { a.later(k * 140, function () { a.show('st-c' + k); }); });
      }, wait: 2800 },
      { line: [4, 5, 6], say: 'エピクテトス：<b>あるものは私たち次第で、あるものはそうではない</b>。二つの円を描きましょう。', run: function (a) {
        on(a, 'st-ro st-ri'); a.show('st-lo st-li st-q');
      }, wait: 3000 },
      { line: [8, 9, 10], say: '<b>私たち次第ではないもの</b>：天気、渋滞、面接官の意見、最終的な結果。', run: function (a) {
        OUT.forEach(function (k, i) {
          a.later(i * 260, function () { a.move('st-c' + k, WOR[k][5], WOR[k][6]); tone(a, 'st-c' + k, 'gray'); });
        });
      }, wait: 3000 },
      { line: [12, 13, 14], say: '<b>私たち次第のもの</b>：どう準備するか、努力、反応、そして起こることへの判断。', run: function (a) {
        IN.forEach(function (k, i) {
          a.later(i * 260, function () { a.move('st-c' + k, WOR[k][5], WOR[k][6]); tone(a, 'st-c' + k, 'green'); });
        });
      }, wait: 3000 },
      { line: [16, 17, 18], say: '力を小さな円の<b>内側</b>に注ぎましょう。外側の円に心の平穏を賭けるのをやめると、平静が戻ってきます。', run: function (a) {
        a.add(ids('st-c', IN), 'glow'); a.add(ids('st-c', OUT), 'dim');
        setMeter(a, 'st-m', 70, '70%', 'green'); a.rm('st-me', 'ph-sad'); a.add('st-me', 'ph-happy');
      }, wait: 3000 },
      { line: [19, 20], say: 'それでも雨は降ります。それは自分次第ではありません。エピクテトスによれば、私たちを悩ませるのは、物事についての<b>判断</b>です。', run: function (a) {
        a.flash('st-cl'); a.flash('st-c7'); setMeter(a, 'st-m', 85, '85%', 'green');
      }, wait: 3000 },
      { line: [22, 23], say: 'ストア派は四つの徳、<b>知恵、勇気、正義、節制</b>に従って生きることを目指しました。どれも私たち次第です。', run: function (a) {
        a.rm(ids('st-c', IN), 'glow');
        range(4).forEach(function (k) { a.later(k * 220, function () { a.show('st-v' + k); }); });
      }, wait: 3000 },
      { line: [17, 18], say: 'ストア主義は何も感じないことではありません。自分のことに<b>よく行動し</b>、残りを受け入れることです。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Existentialism ======================= */
  var KNIFE = '<svg viewBox="0 0 260 56" aria-hidden="true"><path class="ph-blade" d="M6 28 L150 14 L172 18 L172 38 L150 42 Z"/>' +
    '<rect class="ph-handle" x="172" y="16" width="80" height="24" rx="10"/></svg>';
  var BOULDER = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle class="ph-stone" cx="30" cy="30" r="27"/><path class="ph-crack" d="M18 20 L28 30 L24 42 M36 14 L40 26"/></svg>';
  var CH = ['医学を学ぶ', '真実を語る', '友人の味方でいる'];
  var XA = 'ex-r1 ex-r2 ex-t1 ex-bp ex-kn ex-t2 ex-c1 ex-t3 ex-me ex-t4 ex-t5 ex-ch ex-c2 ex-bf';

  S.push({
    id: 'existentialism', title: '実存主義', pillar: '自由', file: 'existentialism.md',
    tag: 'サルトル：<b>実存は本質に先立つ</b>。先に設計図があるわけではなく、私たちは選択によって自分をつくります。カミュ：不条理には反抗で向き合います。',
    code: [
      '# Existentialism (Sartre, 1945)',
      'Paper-knife: designed before it is made',
      '- idea (essence) → object (existence)',
      'Essence precedes existence',
      '',
      '# Humans are the other way round',
      '“Existence precedes essence”',
      '- no fixed nature comes first',
      '- we make ourselves by our choices',
      '- each choice shows what we value',
      '',
      '# Condemned to be free',
      'We cannot avoid choosing',
      'Bad faith: “I had no choice”',
      '',
      '# Camus: the absurd (1942)',
      'Sisyphus pushes a boulder up a hill',
      '- it rolls down, again and again',
      '“One must imagine Sisyphus happy”',
      '- meaning lives in the struggle itself'
    ].join('\n'),
    html: svg(
      wire('ex-a1', 'M150 196 V224', {}) +
      '<circle class="ph-ripple" id="ex-rp1" cx="462" cy="120" r="58"/><circle class="ph-ripple ph-r2" id="ex-rp2" cx="462" cy="120" r="58"/><circle class="ph-ripple ph-r3" id="ex-rp3" cx="462" cy="120" r="58"/>' +
      '<path id="ex-hill" class="ph-hill ph-t ph-off" d="M20 384 L520 114 L604 114 L604 384 Z"/>'
    ) +
      I('ex-r1', 16, 16, '', { w: 376, h: 368, cls: 'region' }) +
      I('ex-r2', 408, 16, '', { w: 376, h: 368, cls: 'region' }) +
      ttl('ex-t1', 32, 30, 'ペーパーナイフ') +
      I('ex-bp', 40, 60, '<div class="hd">1 · 本質：アイデア</div><div class="ph-bp"><i>目的：</i>紙を切る</div><div class="ph-bp"><i>形：</i>平らな刃</div><div class="ph-bp"><i>作り手：</i>職人</div>', { w: 230, cls: 'card blue hidden' }) +
      I('ex-kn', 50, 230, KNIFE, { w: 260, h: 56, cls: 'ph-knife hidden' }) +
      ttl('ex-t2', 40, 300, '2 · 実存：もの', 'blue hidden') +
      I('ex-c1', 40, 326, '<b>本質は実存に先立つ</b>', { w: 330, cls: 'ph-cmx hidden' }) +
      ttl('ex-t3', 424, 30, '人間') +
      fig('ex-me', 440, 70, 44, 'purple hidden') +
      ttl('ex-t4', 424, 180, '1 · 実存する', 'purple hidden') + ttl('ex-t5', 424, 198, '設計図はない', 'purple hidden') +
      I('ex-ch', 530, 56, '<div class="hd">2 · 本質：選択によってつくられる</div>' + CH.map(function (c, k) {
        return '<div class="ph-bp hidden" id="ex-b' + k + '"><i>選んだ：</i> ' + c + '</div>';
      }).join(''), { w: 246, cls: 'card purple hidden' }) +
      I('ex-bf', 424, 212, '<small>自己欺瞞</small><b>「選択肢はなかった。自分はそういう人間なんだ」</b><span class="ph-st">✗ 選んだのはあなたであり、責任もあなたにある</span>', { w: 344, cls: 'card red ph-claim hidden' }) +
      I('ex-c2', 424, 326, '<b>実存は本質に先立つ</b>', { w: 330, cls: 'ph-cmx hidden' }) +
      I('ex-bo', 130, 248, BOULDER, { w: 60, h: 60, cls: 'ph-boulder ph-roll hidden' }) +
      fig('ex-sy', 82, 250, 40, 'amber ph-alt ph-walk hidden') +
      quote('ex-q', 616, 112, 172, 'シーシュポスは幸福であると想像しなければならない。', 'カミュ『シーシュポスの神話』（1942）', 'amber') +
      I('ex-ab', 616, 236, '<b>不条理</b>：私たちは意味を求めるが、世界は沈黙したまま。カミュの答えは<b>反抗</b>、自由、情熱です。それでも精一杯生きるのです。', { w: 172, cls: 'ph-cmx hidden' }) +
      moral(398, 'あなたは自分がつくったとおりの人。だから選ぼう'),
    steps: [
      { line: [0, 1, 2, 3], say: 'サルトルの例は<b>ペーパーナイフ</b>です。まず誰かが目的と形を設計し、それから作ります。本質が先にあります。', run: function (a) {
        a.show('ex-bp');
        a.later(600, function () { a.draw('ex-a1'); a.show('ex-kn ex-t2 ex-c1'); });
      }, wait: 3200 },
      { line: [5, 6, 7], say: '人間は逆です。私たちは<b>まず存在し</b>、何のためにあるのかを教える設計図はありません。', run: function (a) {
        a.show('ex-me ex-t4 ex-t5 ex-c2'); a.flash('ex-me');
      }, wait: 3000 },
      { line: [8, 9], say: '私たちは<b>選択</b>を通じて、自分になっていきます。一つ一つの選択が波紋のように広がり、大切にしているものを示します。', run: function (a) {
        a.show('ex-ch'); a.add('ex-rp1 ex-rp2 ex-rp3', 'ph-on');
        range(3).forEach(function (k) { a.later(400 + k * 450, function () { a.show('ex-b' + k); }); });
      }, wait: 3400 },
      { line: [11, 12, 13], say: '「自由の刑に処せられている」。選ばないことも一つの選択です。<b>自己欺瞞</b>とは、選択の余地がないふりをすることです。', run: function (a) {
        a.rm('ex-rp1 ex-rp2 ex-rp3', 'ph-on'); a.hide('ex-c2'); a.show('ex-bf');
        a.later(800, function () { a.add('ex-bf', 'ph-struck'); });
      }, wait: 3200 },
      { line: [15, 16], say: 'カミュの<b>不条理</b>の象徴：シーシュポスは、岩を丘の上へ永遠に押し上げ続ける刑に処されています。', run: function (a) {
        a.hide(XA + ' ex-c2'); a.rm('ex-a1', 'drawn'); on(a, 'ex-hill'); a.show('ex-bo ex-sy');
        a.later(500, function () { a.move('ex-bo', 440, 81); a.move('ex-sy', 392, 82); });
      }, wait: 3000 },
      { line: 17, say: '頂上で岩は<b>また転がり落ちます</b>。何度も何度も。最終的な結果は決して訪れません。', run: function (a) {
        a.add('ex-bo', 'ph-rolled'); a.move('ex-bo', 130, 248); a.add('ex-sy', 'ph-sad');
      }, wait: 2800 },
      { line: [18, 19], say: '「シーシュポスは<b>幸福</b>であると想像しなければならない」。彼は苦闘を自分のものとし、岩のもとへ歩いて戻ります。', run: function (a) {
        a.rm('ex-sy', 'ph-sad'); a.add('ex-sy', 'ph-happy'); a.move('ex-sy', 82, 250); a.show('ex-q ex-ab');
      }, wait: 3400 },
      { line: [6, 8], say: '実存主義は絶望ではありません。自分がどんな人になるかへの<b>責任</b>を手渡してくれるものです。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.PHIL_SCENES = S;
})();

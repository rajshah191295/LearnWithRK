/* Coaching & Mentoring track — Intermediate lessons (level 'mid'): levels of listening, feedforward,
 * coaching goals that stick. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a
 * looked-up line is missing, so notes and steps cannot drift apart). People are simple schematic SVG
 * figures; moods change the mouth. Every step sets its end state directly (a.later runs immediately
 * while fast-forwarding), so a deep link lands on the same picture as live playback.
 * CSS: intermediate.css (co2-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="co2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="co2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co2-eye" cx="27" cy="18.5" r="1.8"/><circle class="co2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co2-mo co2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co2-mo co2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co2-mo co2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'co2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'co2-hap co2-sad'); if (m) a.add(id, 'co2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'co2-bub co2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Levels of Listening ======================= */
  var llCode = [
    '# 傾聴の 3 つのレベル',
    '（Co-Active コーチングモデルより）',
    '',
    '# レベル 1: 内的',
    '- 自分に意識が向く: 「自分はどう思う？」',
    '- 返答を考える、判断する、解決しようとする',
    '- 日常では問題ない。コーチングでは弱い',
    '',
    '# レベル 2: 集中的',
    '- 意識を完全に相手に向ける',
    '- 言い換える（パラフレーズ）: 「つまり…ということですね」',
    '- 相手の言葉に集中し、自分の話はしない',
    '',
    '# レベル 3: 全体的',
    '- 声のトーン、エネルギー、間、ボディランゲージ',
    '- 言葉にされないこと',
    '- 軽く伝える: 「…に気づきました」',
    '',
    '# レベル 1 に逆戻りしたサイン',
    '- 話をさえぎる、相手の言葉を先回りして言う',
    '- 助言してしまう（最初の 1 分で）',
    '- 自分の話を始めてしまう',
    '',
    '# 発話時間のチェック',
    '- コーチが話すのは約 3 分の 1 以下',
    '- 沈黙は問題ない: 5 つ数える',
    '',
    '# 実践',
    '- 自分のレベルに気づく、そして戻る'
  ];
  var llAt = finder(llCode, 'listening-levels');
  /* levels: name, focus, tone, coach share of talk time (%) in the scene */
  var LVL = [['レベル 1', '内的 · 自分に', 'red', 70], ['レベル 2', '集中的 · 相手に', 'blue', 30], ['レベル 3', '全体的 · すべてに', 'green', 20]];
  var MAX_SHARE = 34;
  if (LVL.length !== 3 || LVL[0][3] <= MAX_SHARE || LVL[1][3] > MAX_SHARE || LVL[2][3] > MAX_SHARE ||
      LVL.some(function (l) { return l[3] < 0 || l[3] > 100; })) throw new Error('listening-levels: data');
  var llLvl = function (a, k) {
    a.rm('co2-ll-l0 co2-ll-l1 co2-ll-l2', 'co2-on');
    if (k >= 0) { a.add('co2-ll-l' + k, 'co2-on'); a.show('co2-ll-t' + k); }
  };
  var CUES = ['声が小さくなる', '長い沈黙', '目をそらす'];
  S.push({
    level: 'mid', id: 'listening-levels', title: '傾聴の 3 つのレベル', pillar: '傾聴', file: 'listening-levels.md',
    tag: '<b>自分</b>に耳を傾けるのか、<b>相手</b>か、その場の<b>すべて</b>か。3 つのレベルと、コーチがレベル 2 と 3 で聴く理由。',
    code: llCode.join('\n'),
    html:
      fig('co2-ll-lena', 48, 262, 'Lena', 'コーチ · チームリーダー', 'blue hidden') +
      fig('co2-ll-sam', 380, 262, 'Sam', 'コーチー · エンジニア', 'purple hidden') +
      I('co2-ll-th', 20, 52, '', { w: 220, cls: 'co2-bub co2-th red hidden' }) +
      bub('co2-ll-bl', 20, 168, 206, 'bl', 'blue') +
      bub('co2-ll-bs', 236, 168, 206, 'br', 'purple') +
      I('co2-ll-cues', 236, 112, CUES.map(function (c, k) {
        return '<span class="chip green hidden" id="co2-ll-c' + k + '">' + c + '</span>';
      }).join(' '), { w: 220, cls: 'co2-cues' }) +
      I('co2-ll-tag', 136, 300, '', { cls: 'co2-tag gray hidden' }) +
      I('co2-ll-lv', 490, 46, '<div class="hd">意識はどこに向いている？</div>' + LVL.map(function (l, k) {
        return '<div class="co2-row ' + l[2] + '" id="co2-ll-l' + k + '"><i>' + (k + 1) + '</i><b>' + l[0] + '</b><span>' + l[1] + '</span></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('co2-ll-tt', 490, 214, '<div class="hd">コーチの発話時間</div>' + LVL.map(function (l, k) {
        return '<div class="co2-bar ' + l[2] + ' hidden" id="co2-ll-t' + k + '"><b>' + (k + 1) + '</b><div class="co2-trk"><span style="width:' + l[3] + '%"></span>' +
          '<em class="co2-mark" style="left:' + MAX_SHARE + '%"></em></div><i>' + l[3] + '%</i></div>';
      }).join('') + '<div class="co2-note hidden" id="co2-ll-third">破線 ≈ 3 分の 1</div>', { w: 290, cls: 'card gray hidden' }) +
      I('co2-ll-signs', 20, 46, '<div class="hd">レベル 1 に逆戻りしたサイン</div>' +
        '<div class="co2-chk red">✗ 話をさえぎる、言葉を先回りする</div>' +
        '<div class="co2-chk red">✗ 最初の 1 分で助言する</div>' +
        '<div class="co2-chk red">✗ 自分の話をする</div>', { w: 420, cls: 'card red hidden' }) +
      moral('co2-ll-moral', 'レベル 2 で聴き、レベル 3 で気づき、レベル 1 に陥ったら自分で気づく'),
    steps: [
      { line: llAt('# 傾聴の 3 つのレベル', '（Co-Active'), say: 'コーチは<b>3 つのレベル</b>で聴きます。どのレベルで聴くかによって、聞こえることも、次に言うことも変わります。', run: function (a) {
        a.show('co2-ll-lena co2-ll-sam co2-ll-lv');
        LVL.forEach(function (l, k) { a.later(k * 250, function () { a.flash('co2-ll-l' + k); }); });
      }, wait: 3000 },
      { line: llAt('# レベル 1: 内的', '- 自分に意識が向く', '- 返答を考える'), say: 'Sam は移行作業の遅れが続いていると話します。Lena は<b>レベル 1</b> にいて、<b>自分自身の</b>過去のプロジェクトのことを考えています。', run: function (a) {
        talk(a, 'co2-ll-bs', '「移行の遅れが続いていて、また予定より遅れています。」');
        a.later(700, function () { talk(a, 'co2-ll-th', '<i class="co2-btag">レベル 1</i>去年の私のプロジェクトと同じ…。私は週末も働いて乗り切ったな。'); llLvl(a, 0); });
      }, wait: 3400 },
      { line: llAt('- 日常では問題ない', '- 助言してしまう（最初の'), say: '彼女はすぐに<b>助言</b>に飛びつきます。ほとんど彼女が話していて、Sam は聞いてもらえていないと感じます。', run: function (a) {
        talk(a, 'co2-ll-bl', '「午前中は予定を押さえて、会議は断ればいいよ。」');
        a.later(700, function () {
          mood(a, 'co2-ll-sam', 'sad'); a.show('co2-ll-tt co2-ll-tag'); a.text('co2-ll-tag', '聞いてもらえない'); tone(a, 'co2-ll-tag', 'red');
          a.flash('co2-ll-t0');
        });
      }, wait: 3400 },
      { line: llAt('# レベル 2: 集中的', '- 意識を完全に相手に向ける', '- 言い換える', '- 相手の言葉'), say: 'レベル 2: 意識は完全に <b>Sam</b> に向いています。Lena は自分の話をせず、Sam の言葉を言い換えます。', run: function (a) {
        a.hide('co2-ll-th'); mood(a, 'co2-ll-sam', null); llLvl(a, 1);
        talk(a, 'co2-ll-bl', '「つまり、遅れが続いていて、それで疲れてしまっているんですね？」');
        a.later(700, function () { talk(a, 'co2-ll-bs', '「はい。まさにそれです。」'); a.text('co2-ll-tag', '聞いてもらえた'); tone(a, 'co2-ll-tag', 'blue'); a.flash('co2-ll-t1'); });
      }, wait: 3600 },
      { line: llAt('# レベル 3: 全体的', '- 声のトーン、エネルギー', '- 言葉にされないこと'), say: 'Sam は「…それに、レビューは金曜日なんです」と付け加えます。<b>レベル 3</b> の Lena は、声のトーン、間、ボディランゲージに気づきます。', run: function (a) {
        a.hide('co2-ll-bl'); llLvl(a, 2);
        talk(a, 'co2-ll-bs', '「…それに、レビューは金曜日なんです。」');
        CUES.forEach(function (c, k) { a.later(400 + k * 350, function () { a.show('co2-ll-c' + k); a.flash('co2-ll-c' + k); }); });
      }, wait: 3600 },
      { line: llAt('- 軽く伝える'), say: '彼女はそれを<b>軽く</b>伝えます。「…に気づきました」。すると本当の課題が出てきます。運営委員会でのプレゼンです。', run: function (a) {
        talk(a, 'co2-ll-bl', '「『レビュー』と言ったとき、声が小さくなったのに気づきました。」');
        a.later(800, function () {
          talk(a, 'co2-ll-bs', '「正直…運営委員会でプレゼンするのが怖いんです。」');
          a.text('co2-ll-tag', '本当の課題'); tone(a, 'co2-ll-tag', 'green'); a.flash('co2-ll-t2');
        });
      }, wait: 3800 },
      { line: llAt('# レベル 1 に逆戻り', '- 話をさえぎる', '- 助言してしまう', '- 自分の話を始め'), say: '誰でもレベル 1 に逆戻りします。<b>サイン</b>を覚えておけば、気づいて戻れます。', run: function (a) {
        a.hide('co2-ll-bl co2-ll-bs co2-ll-cues co2-ll-tag'); mood(a, 'co2-ll-sam', 'hap');
        a.show('co2-ll-signs'); a.flash('co2-ll-signs');
      }, wait: 3200 },
      { line: llAt('# 発話時間のチェック', '- コーチが話すのは', '- 沈黙は問題ない'), say: '簡単なチェック: コーチが話すのは<b>3 分の 1</b> 以下が目安です。沈黙は問題ありません。埋める前に 5 つ数えましょう。', run: function (a) {
        a.show('co2-ll-third'); a.flash('co2-ll-tt');
      }, wait: 3400 },
      { line: llAt('- 自分のレベルに気づく'), say: 'レベル 2 で聴き、レベル 3 で気づき、レベル 1 に陥ったら<b>自分で気づき</b>ましょう。', run: function (a) {
        llLvl(a, -1); a.show('co2-ll-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Feedforward ======================= */
  var ffCode = [
    '# フィードフォワード',
    '（Marshall Goldsmith のエクササイズ）',
    'フィードバックは過去を見る: 何がうまくいかなかったか',
    'フィードフォワードは先を見る: 次に何が役立つか',
    '',
    '# なぜ効果があるか',
    '- 過去は変えられないが、来週は変えられる',
    '- 反論が減り、よく聴けるようになる',
    '- 評価ではなくアイデア',
    '',
    '# 進め方',
    '1. 改善したい行動を 1 つ選ぶ',
    '2. 尋ねる: 「次回に向けたアイデアを 2 つもらえますか？」',
    '3. 聴いてメモを取る',
    '4. 「ありがとう」とだけ言う',
    '5. 評価しない、反論しない',
    '6. 他の人とも繰り返す',
    '',
    '# その後',
    '- 試すアイデアを選ぶ',
    '- 何を選んだか周りに伝える',
    '- 数週間後に振り返る',
    '',
    '# 心に留めておくこと',
    '- 過去へのフィードバックも依然として大切',
    '- 両方を使う: 過去から学び、それから先を見る'
  ];
  var ffAt = finder(ffCode, 'feedforward');
  var PEOPLE = [['Ben', '同僚', 'green'], ['Kai', 'プロダクトオーナー', 'amber'], ['Mo', 'デザイナー', 'purple']];
  /* [person index, idea] — two ideas per person */
  var IDEAS = [[0, '前日にアジェンダを送る'], [0, '各議題に時間を割り当てる'],
    [1, '必要な決定事項から始める'], [1, '簡単な共有はスタンドアップで'],
    [2, '5 分早く終える'], [2, '脇道の話題はリストに保留する']];
  var PICK = [1, 2];
  var ON_TIME = { before: 1, after: 4, of: 5 };
  if (IDEAS.length !== PEOPLE.length * 2 || PEOPLE.some(function (p, k) { return IDEAS.filter(function (d) { return d[0] === k; }).length !== 2; }) ||
      PICK.length !== 2 || ON_TIME.after <= ON_TIME.before || ON_TIME.after > ON_TIME.of) throw new Error('feedforward: data');
  var ffWho = function (a, k) {
    var p = PEOPLE[k]; a.text('co2-ff-oth-n', p[0]); a.text('co2-ff-oth-r', p[1]); tone(a, 'co2-ff-oth co2-ff-bo', p[2]); a.flash('co2-ff-oth');
  };
  var ffIdea = function (a, k) { a.show('co2-ff-i' + k); a.flash('co2-ff-i' + k); };
  var ffCount = function (a, n) { a.set('co2-ff-cnt', n + ' / ' + IDEAS.length); };
  var ffMeter = function (a, key) {
    var M = { def: ['防御的', 'red', 'sad'], lis: ['傾聴中', 'green', null], hap: ['前向き', 'green', 'hap'] }[key];
    a.show('co2-ff-tag'); a.text('co2-ff-tag', M[0]); tone(a, 'co2-ff-tag', M[1]); mood(a, 'co2-ff-ana', M[2]);
  };
  S.push({
    level: 'mid', id: 'feedforward', title: 'フィードフォワード', pillar: 'フィードバック', file: 'feedforward.md',
    tag: '前回への評価ではなく<b>次回へのアイデア</b>を求め、耳を傾け、「ありがとう」とだけ言います。',
    code: ffCode.join('\n'),
    html:
      I('co2-ff-line', 20, 46, '<div class="co2-half red" id="co2-ff-past"><b>← 過去</b><span>フィードバック: 何がうまくいかなかったか</span></div>' +
        '<div class="co2-now">現在</div>' +
        '<div class="co2-half green" id="co2-ff-fut"><b>未来 →</b><span>フィードフォワード: 何が役立つか</span></div>', { w: 440, cls: 'co2-line hidden' }) +
      fig('co2-ff-ana', 48, 262, 'Ana', '改善したい', 'blue hidden') +
      fig('co2-ff-oth', 380, 262, 'Ben', '同僚', 'green hidden') +
      bub('co2-ff-ba', 20, 168, 206, 'bl', 'blue') +
      bub('co2-ff-bo', 236, 168, 206, 'br', 'green') +
      I('co2-ff-tag', 136, 300, '', { cls: 'co2-tag gray hidden' }) +
      I('co2-ff-back', 20, 112, '<div class="hd">3 週間後 · 時間どおりに終わった会議</div>' +
        '<div class="co2-cmp"><span class="chip gray">前: <b>' + ON_TIME.before + ' / ' + ON_TIME.of + '</b></span> → ' +
        '<span class="chip green">後: <b>' + ON_TIME.after + ' / ' + ON_TIME.of + '</b></span></div>', { w: 420, cls: 'card green hidden' }) +
      I('co2-ff-goal', 490, 46, '<div class="hd">改善したい行動 1 つ</div><div class="co2-goal">短く、焦点の絞られた会議を運営する</div>', { w: 290, cls: 'card blue hidden' }) +
      I('co2-ff-ideas', 490, 132, '<div class="hd">集まったアイデア <b class="co2-hb" id="co2-ff-cnt">0 / ' + IDEAS.length + '</b></div>' + IDEAS.map(function (d, k) {
        var p = PEOPLE[d[0]];
        return '<div class="co2-idea ' + p[2] + ' hidden" id="co2-ff-i' + k + '"><i>' + p[0] + '</i><span>' + d[1] + '</span><b class="co2-star">★</b></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      moral('co2-ff-moral', '過去を振り返って学び、先を見て改善し、「ありがとう」と言う'),
    steps: [
      { line: ffAt('# フィードフォワード', '（Marshall', 'フィードバックは過去を見る', 'フィードフォワードは先を見る'), say: '<b>フィードバック</b>は、うまくいかなかったことを振り返ります。<b>フィードフォワード</b>は、<b>次</b>回に何が役立つかを尋ねます。', run: function (a) {
        a.show('co2-ff-line co2-ff-ana co2-ff-oth');
        a.later(300, function () { a.flash('co2-ff-past'); });
        a.later(800, function () { a.flash('co2-ff-fut'); });
      }, wait: 3200 },
      { line: ffAt('フィードバックは過去を見る'), say: 'Ben が<b>先週</b>についてフィードバックします。Ana は<b>反論</b>し始め、聴くのをやめてしまいます。', run: function (a) {
        a.add('co2-ff-past', 'co2-on');
        talk(a, 'co2-ff-bo', '「先週の会議は 40 分も延長しましたね。」');
        a.later(800, function () { talk(a, 'co2-ff-ba', '「私のせいじゃありません。デモが壊れたんです！」'); ffMeter(a, 'def'); });
      }, wait: 3400 },
      { line: ffAt('- 過去は変えられない', '1. 改善したい行動を 1 つ'), say: 'フィードフォワードは、Ana が改善したい<b>行動を 1 つ</b>決めることから始まります。短く、焦点の絞られた会議です。', run: function (a) {
        a.hide('co2-ff-ba co2-ff-bo co2-ff-tag'); mood(a, 'co2-ff-ana', null);
        a.rm('co2-ff-past', 'co2-on'); a.add('co2-ff-fut', 'co2-on');
        a.show('co2-ff-goal'); a.flash('co2-ff-goal');
      }, wait: 3200 },
      { line: ffAt('2. 尋ねる: 「次回に向けたアイデアを 2 つ', '3. 聴いてメモを取る', '- 評価ではなくアイデア'), say: '彼女は Ben に次回に向けた<b>アイデアを 2 つ</b>求め、耳を傾けて書き留めます。', run: function (a) {
        talk(a, 'co2-ff-ba', '「私の会議を短くするアイデアを 2 つもらえますか？」');
        a.later(800, function () {
          talk(a, 'co2-ff-bo', '「前日にアジェンダを送ること。それと、各議題に時間を割り当てることかな。」');
          a.show('co2-ff-ideas'); ffIdea(a, 0); ffIdea(a, 1); ffCount(a, 2);
        });
      }, wait: 3800 },
      { line: ffAt('4. 「ありがとう」とだけ', '5. 評価しない', '- 反論が減り'), say: '返事は「<b>ありがとう</b>」だけ。「はい、でも…」も言いません。反論しないので、聴き続けられます。', run: function (a) {
        talk(a, 'co2-ff-ba', '「ありがとう。」'); a.hide('co2-ff-bo'); ffMeter(a, 'lis');
      }, wait: 3000 },
      { line: ffAt('6. 他の人とも繰り返す'), say: '彼女は <b>Kai</b> と <b>Mo</b> とも同じことを繰り返します。1 人数分ずつで、アイデアが 6 つ集まります。', run: function (a) {
        a.hide('co2-ff-ba');
        ffWho(a, 1); ffIdea(a, 2); ffIdea(a, 3); ffCount(a, 4);
        a.later(900, function () { ffWho(a, 2); ffIdea(a, 4); ffIdea(a, 5); ffCount(a, 6); });
      }, wait: 3400 },
      { line: ffAt('- 試すアイデアを選ぶ', '- 何を選んだか周りに伝える'), say: 'Ana は試すアイデアを<b>2 つ選び</b>、何を選んだかを全員に伝えます。', run: function (a) {
        a.add('co2-ff-ideas', 'co2-picking');
        PICK.forEach(function (k) { a.add('co2-ff-i' + k, 'co2-pick'); a.flash('co2-ff-i' + k); });
        talk(a, 'co2-ff-ba', '「皆さん、ありがとう。議題ごとの時間配分と、決定事項から始めるのを試してみます。」'); ffMeter(a, 'hap');
      }, wait: 3600 },
      { line: ffAt('- 数週間後に振り返る'), say: '3 週間後、彼女は<b>振り返ります</b>。時間どおりに終わる会議が増えました。', run: function (a) {
        a.hide('co2-ff-ba co2-ff-tag'); a.show('co2-ff-back'); a.flash('co2-ff-back');
        mood(a, 'co2-ff-oth', 'hap');
      }, wait: 3200 },
      { line: ffAt('- 過去へのフィードバック', '- 両方を使う'), say: 'フィードバックも依然として大切です。<b>両方</b>を使いましょう。過去から学び、それから先を見ます。', run: function (a) {
        a.add('co2-ff-past', 'co2-on'); a.show('co2-ff-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Coaching Goals that Stick ======================= */
  var gsCode = [
    '# 長続きするコーチング目標',
    '（GROW の G をうまく行う）',
    '',
    '# よい目標とは',
    '- 自分のもの: コーチー自身が選んだ',
    '- 前向き: 何かから離れるのではなく、何かに向かう',
    '- 具体的: 何を、どれだけ、いつまでに',
    '- 本人がコントロールできる',
    '',
    '# 3 種類の目標',
    '- 最終目標: 大きな成果',
    '- パフォーマンス目標: 到達するレベル',
    '- プロセス目標: 毎週行うこと',
    '',
    '# if–then プラン',
    '- 「もし <moment> なら、<action> をする」',
    '- 目標を現実の場面に結びつける',
    '（実行意図、Gollwitzer）',
    '',
    '# コミットメントを確認',
    '- 「1–10 で言うと、どのくらい本気で取り組めますか？」',
    '- 8 未満？ 何があれば上がるか尋ねる',
    '- または目標を小さくする',
    '',
    '# 覚えておくこと',
    '- コーチは尋ね、コーチーが決める'
  ];
  var gsAt = finder(gsCode, 'goal-setting');
  var CHK = ['自分ごと', '肯定的', '具体的', '本人がコントロールできる'];
  /* each draft goal: label, text, pass/fail per check */
  var DRAFT = [
    ['案 1', '「上司に、プレゼンの下手さを何とかしろと言われています。」', [0, 0, 0, 1]],
    ['案 2', '「みんなに私の話を気に入ってほしいです。」', [1, 1, 0, 0]],
    ['案 3', '「2 回リハーサルをしたうえで、3 月の全体会議で 10 分間のチーム報告をする。」', [1, 1, 1, 1]]
  ];
  var SCORE = DRAFT.map(function (d) { return d[2].reduce(function (s, v) { return s + v; }, 0); });
  var COMMIT = [6, 8], COMMIT_OK = 8;
  if (SCORE.join() !== '1,2,4' || DRAFT.some(function (d) { return d[2].length !== CHK.length; }) ||
      COMMIT[0] >= COMMIT_OK || COMMIT[1] < COMMIT_OK) throw new Error('goal-setting: data');
  var gsDraft = function (a, k) {
    var d = DRAFT[k];
    a.show('co2-gs-goal'); a.set('co2-gs-gl', d[0]); a.text('co2-gs-gt', d[1]);
    d[2].forEach(function (v, j) {
      a.text('co2-gs-m' + j, v ? '✓' : '✗'); tone(a, 'co2-gs-c' + j, v ? 'green' : 'red');
      a.later(300 + j * 200, function () { a.flash('co2-gs-c' + j); });
    });
    a.set('co2-gs-sc', SCORE[k] + ' / ' + CHK.length); tone(a, 'co2-gs-sc', SCORE[k] === CHK.length ? 'green' : SCORE[k] > 1 ? 'amber' : 'red');
  };
  var gsCommit = function (a, n) {
    for (var k = 0; k < 10; k++) { if (k < n) a.add('co2-gs-s' + k, 'co2-fill'); else a.rm('co2-gs-s' + k, 'co2-fill'); }
    a.set('co2-gs-cv', n + ' / 10'); tone(a, 'co2-gs-cm', n >= COMMIT_OK ? 'green' : 'amber');
  };
  var LADDER = [['最終目標', '来年チームリーダーになる', 'purple'], ['成果目標', '3 月のわかりやすい 10 分間の報告', 'blue'], ['プロセス目標', '週 2 回、声に出してリハーサルする', 'green']];
  S.push({
    level: 'mid', id: 'goal-setting', title: '長続きするコーチング目標', pillar: '目標', file: 'goal-setting.md',
    tag: '漠然とした願いを、<b>本人のもの</b>で、明確で、本人がコントロールでき、現実の場面に結びついた目標に変える手助けをします。',
    code: gsCode.join('\n'),
    html:
      fig('co2-gs-lena', 48, 262, 'Lena', 'コーチ', 'blue hidden') +
      fig('co2-gs-tom', 380, 262, 'Tom', 'コーチー · アナリスト', 'purple hidden') +
      I('co2-gs-goal', 20, 46, '<div class="hd">目標 · <b class="co2-hb" id="co2-gs-gl">–</b></div><div class="co2-goal" id="co2-gs-gt"></div>', { w: 420, cls: 'card purple hidden' }) +
      bub('co2-gs-bl', 20, 172, 206, 'bl', 'blue') +
      bub('co2-gs-bt', 236, 172, 206, 'br', 'purple') +
      I('co2-gs-chk', 490, 46, '<div class="hd">よい目標とは… <b id="co2-gs-sc" class="co2-sc gray">– / ' + CHK.length + '</b></div>' + CHK.map(function (c, k) {
        return '<div class="co2-row gray" id="co2-gs-c' + k + '"><i id="co2-gs-m' + k + '">·</i><b>' + c + '</b></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('co2-gs-lad', 490, 46, '<div class="hd">3 種類の目標</div>' + LADDER.map(function (l, k) {
        return '<div class="co2-rung ' + l[2] + '" id="co2-gs-r' + k + '"><b>' + l[0] + '</b><span>' + l[1] + '</span></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('co2-gs-if', 490, 240, '<div class="hd">if–then プラン</div><div class="co2-if"><b>IF</b> 火曜日の 8:30 に自分の席にいたら、<br><b>THEN</b> 15 分間、声に出してリハーサルする。</div>', { w: 290, cls: 'card green hidden' }) +
      I('co2-gs-cm', 490, 324, '<div class="hd">コミットメント <b class="co2-hb" id="co2-gs-cv">– / 10</b></div><div class="co2-scale">' +
        Array.apply(null, Array(10)).map(function (x, k) { return '<span id="co2-gs-s' + k + '"' + (k + 1 === COMMIT_OK ? ' class="co2-ok"' : '') + '>' + (k + 1) + '</span>'; }).join('') +
        '</div>', { w: 290, cls: 'card amber hidden' }) +
      moral('co2-gs-moral', 'コーチは尋ね、コーチーが決める。本人のもので、明確で、場面に結びついた目標'),
    steps: [
      { line: gsAt('# 長続きするコーチング目標', '（GROW の G'), say: 'GROW の <b>G</b> は Goal（目標）です。目標が弱いと、セッションの残りが迷走します。', run: function (a) {
        a.show('co2-gs-lena co2-gs-tom co2-gs-chk');
        talk(a, 'co2-gs-bl', '「何に取り組みたいですか？」');
      }, wait: 2800 },
      { line: gsAt('- 自分のもの', '- 前向き'), say: 'Tom の最初の目標は<b>彼自身のものではなく</b>、何かから<b>離れる</b>ことを目指しています。4 つ中 1 つだけです。', run: function (a) {
        talk(a, 'co2-gs-bt', '「上司に、プレゼンの下手さを何とかしろと言われています。」'); mood(a, 'co2-gs-tom', 'sad');
        a.later(600, function () { gsDraft(a, 0); });
      }, wait: 3600 },
      { line: gsAt('- 本人がコントロールできる'), say: 'Lena は<b>彼自身</b>が何を望むかを尋ねます。良くなりましたが、「みんなに気に入ってもらう」は<b>彼にはコントロールできません</b>。', run: function (a) {
        talk(a, 'co2-gs-bl', '「それで、<i>あなた</i>自身はそこから何を得たいですか？」'); mood(a, 'co2-gs-tom', null);
        a.later(700, function () { talk(a, 'co2-gs-bt', '「みんなに私の話を気に入ってほしいです。」'); gsDraft(a, 1); });
      }, wait: 3600 },
      { line: gsAt('- 具体的'), say: '「何が<b>見えて</b>いたら達成ですか？ いつまでに？」これで目標は具体的で、期限があり、彼自身のものになりました。<b>4 つ中 4 つ</b>です。', run: function (a) {
        talk(a, 'co2-gs-bl', '「何が見えていたら達成ですか？ いつまでに？」');
        a.later(700, function () { talk(a, 'co2-gs-bt', '「3 月の報告を、2 回リハーサルしてから。」'); gsDraft(a, 2); mood(a, 'co2-gs-tom', 'hap'); });
      }, wait: 3800 },
      { line: gsAt('# 3 種類の目標', '- 最終目標', '- パフォーマンス目標', '- プロセス目標'), say: '<b>3 種類</b>の目標を結びつけます。大きな成果、到達するレベル、そして毎週<b>行う</b>ことです。', run: function (a) {
        a.hide('co2-gs-chk co2-gs-bl co2-gs-bt'); a.show('co2-gs-lad');
        LADDER.forEach(function (l, k) { a.later(k * 300, function () { a.flash('co2-gs-r' + k); }); });
      }, wait: 3400 },
      { line: gsAt('# if–then プラン', '- 「もし <moment>', '- 目標を現実の場面に結びつける', '（実行意図'), say: '<b>if–then</b> プランは、プロセス目標を現実の場面に結びつけます。だから意志の力だけに頼らずに済みます。', run: function (a) {
        a.add('co2-gs-r2', 'co2-on'); a.show('co2-gs-if'); a.flash('co2-gs-if');
      }, wait: 3400 },
      { line: gsAt('- 「1–10'), say: 'Lena は<b>コミットメント</b>を確認します。「1 から 10 で言うと？」Tom の答えは <b>' + COMMIT[0] + '</b>.', run: function (a) {
        talk(a, 'co2-gs-bl', '「1 から 10 で言うと、どのくらい本気で取り組めそうですか？」');
        a.later(700, function () { talk(a, 'co2-gs-bt', '“だいたい ' + COMMIT[0] + '.”'); a.show('co2-gs-cm'); gsCommit(a, COMMIT[0]); });
      }, wait: 3400 },
      { line: gsAt('- 8 未満？', '- または目標を小さくする'), say: '8 未満なので、何があれば<b>上がる</b>かを尋ねます。リハーサル相手が見つかり、数字は <b>' + COMMIT[1] + '</b>.', run: function (a) {
        talk(a, 'co2-gs-bl', '“どうなれば ' + COMMIT_OK + '?”');
        a.later(700, function () { talk(a, 'co2-gs-bt', '“Jo が一緒にリハーサルしてくれたら。それなら ' + COMMIT[1] + '.”'); gsCommit(a, COMMIT[1]); mood(a, 'co2-gs-tom', 'hap'); });
      }, wait: 3600 },
      { line: gsAt('- コーチは尋ね'), say: '最初から最後まで、コーチは<b>尋ねる</b>だけです。目標もプランも Tom のものなので、長続きします。', run: function (a) {
        a.hide('co2-gs-bl co2-gs-bt'); a.show('co2-gs-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'listening-levels': {
      facts: [
        ['レベル 1 · 内的', '自分の考え、意見、次の返答に意識が向いている状態'],
        ['レベル 2 · 集中的', '相手の言葉、意味、気持ちに意識が向いている状態'],
        ['レベル 3 · 全体的', 'すべてに意識が向いている状態: 声のトーン、エネルギー、ペース、間、姿勢、場の雰囲気'],
        ['出典', '3 つのレベルは Co-Active コーチングモデル（Kimsey-House らによる）に由来'],
        ['言い換える', '聞いたことを自分の言葉で返すこと。聴いていたことが伝わり、相手が訂正することもできる'],
        ['発話時間', '多くのコーチは、自分が話す時間を全体の 3 分の 1 以下にすることを目指す']
      ],
      pitfalls: [
        'レベル 1 を「悪いもの」と考えること。自分の反応に気づくにはレベル 1 も必要です。ただ、コーチング中はそこにとどまらないようにしましょう。',
        'レベル 3 で推測したことを事実として言うこと（「怖いんですね」）。「…に気づきました」と軽く伝えましょう。',
        'オウム返しのように一字一句そのまま言い換えること。自分の言葉で言い、「それで合っていますか？」と確認しましょう。',
        '沈黙をすべて埋めてしまうこと。考えが生まれるのは、多くの場合その間です。'
      ],
      uses: [
        '1on1 やコーチングの対話。',
        'メンタリング: 質問の裏にある本当の問いを聴く。',
        'スタンドアップや振り返り: 誰が話しているかだけでなく、誰が黙っているかにも気づく。',
        'ビデオ通話: ボディランゲージが読み取りにくいので、エネルギーや間に注意する。'
      ],
      interview: [
        { q: 'チームメンバーが問題を相談してきましたが、あなたはすでに答えを知っています。どうしますか？', a: 'レベル 1 に引き寄せられていることに気づき、助言を控えます。まず言い換え、オープンクエスチョンをして、相手が何を考え出すかを見ます。それでも必要なら、自分の考えは後で選択肢の 1 つとして伝えます。' },
        { q: 'うまく聴けているかどうかは、どうすればわかりますか？', a: '相手がほとんどの時間話していて、相手が納得する形で話を要約でき、言葉以上のもの（声のトーン、間、言葉にされないこと）に気づけていれば、うまく聴けています。' }
      ]
    },
    'feedforward': {
      facts: [
        ['フィードフォワード', '過去への評価ではなく、未来への提案を求めること'],
        ['起源', 'エグゼクティブコーチの Marshall Goldsmith が広めたエクササイズ'],
        ['ルール', '受け手は聴き、メモを取り、「ありがとう」と言うだけ。反論はしない'],
        ['小さく、すばやく', '行動は 1 つ、アイデアは 2 つ、1 人あたり数分'],
        ['フォローアップ', '何を選んだかを伝え、後で振り返る。変化が目に見えるようになる']
      ],
      pitfalls: [
        '「はい、でも…」と言ったり、アイデアがうまくいかない理由を説明したりすること。',
        'アイデアを出しようがない、漠然とした行動（「もっと良くなる」）を選ぶこと。',
        'すべてのアイデアを一度に試すこと。1 つか 2 つを選びましょう。',
        'フィードバックを完全にやめてしまうこと。過去の出来事の中には、話し合って学ぶべきものもあります。'
      ],
      uses: [
        '個人の成長目標や人事評価。',
        'チームの振り返り: 責めるのではなく「次のスプリントへのアイデアを 1 つ」。',
        'メンタリング: メンターがアイデアを出し、メンティーが選ぶ。',
        'リーダーシップ研修: ペアで短いラウンドを回し、フィードフォワードを交換する。'
      ],
      interview: [
        { q: 'フィードバックとフィードフォワードの違いは何ですか？', a: 'フィードバックはすでに起きたことを見るため、相手が身構えることがよくあります。フィードフォワードは次回へのアイデアを求めるもので、反論のしようがないため、人は耳を傾け、行動に移しやすくなります。' },
        { q: '同僚から、あまり良くないと思うフィードフォワードのアイデアをもらいました。どう応じますか？', a: '「ありがとう」と言って書き留めます。使う必要はありません。どのアイデアを試すかは後で選びます。' }
      ]
    },
    'goal-setting': {
      facts: [
        ['GROW の G', 'Goal（目標）、Reality（現実）、Options（選択肢）、Will（意志）。John Whitmore のコーチングモデルは目標から始まる'],
        ['自分のもの', '人は与えられた目標より、自分で選んだ目標のほうに熱心に取り組む'],
        ['接近目標', '何かに向かう目標（「わかりやすく発表する」）は、回避目標（「下手でなくなる」）よりもやる気を引き出しやすい'],
        ['最終 / パフォーマンス / プロセス', '望む成果、到達できるレベル、毎週自分でコントロールできる行動'],
        ['if–then プラン', 'Peter Gollwitzer の「実行意図」。研究によると、最後までやり遂げる可能性が高まる'],
        ['コミットメントスケール', '1–10 での簡単なチェック。スコアが低ければ、もっと頑張らせるのではなく、目標かプランを変える']
      ],
      pitfalls: [
        'コーチーの代わりに目標を書いてしまうこと。',
        '他人の反応に関する目標（「みんなに気に入ってもらう」）を受け入れてしまうこと。',
        '最終目標だけで止まり、毎週のプロセス目標がないこと。',
        '低いコミットメントのスコアを無視して、うまくいくことを祈ること。'
      ],
      uses: [
        'あらゆるコーチングセッションの冒頭。',
        '育成計画や 1on1。',
        'メンタリングの取り決め: 終了までにメンティーが何を得たいか。',
        '自分自身の目標: 今週、1 つの習慣について if–then プランを書く。'
      ],
      interview: [
        { q: 'コーチーが「もっと自信を持ちたい」と言います。どのように目標を明確にする手助けをしますか？', a: 'もっと自信があったら何が見えて、何をしているか、どんな場面で、いつまでに、を尋ねます。そのうえで本人がコントロールできることを確認し、毎週の行動と if–then プランに結びつけます。' },
        { q: 'コーチーが自分のコミットメントを 10 段階中 5 と評価しました。次にどうしますか？', a: '何があれば 2〜3 ポイント上がるかを尋ねるか、目標を小さくします。押しつけてはいけません。決めるのはコーチーです。' }
      ]
    }
  });
})();

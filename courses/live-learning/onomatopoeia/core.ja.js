/* Japanese Onomatopoeia track: Foundations lessons (level 'core'): the three families, word shapes,
 * and how voiced sounds change the feel.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, found by a Japanese key with `at` (throws if a line is missing, so notes and steps
 * cannot drift; the keys are Japanese, so they survive translation).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest).
 * Every Japanese example is original, written for this track. People and places are fictional.
 * CSS: core.css (shared pieces + this level). Every class and id starts with onm-. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('onomatopoeia ' + name + ': note line not found: ' + arguments[k]);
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
  var jp = function (j, r, e) {
    return '<span class="onm-jp">' + j + '</span>' + (r ? '<span class="onm-ro">' + r + '</span>' : '') + (e ? '<span class="onm-en">' + e + '</span>' : '');
  };
  var ICO = {
    spk: '<svg class="onm-ico" viewBox="0 0 26 26" aria-hidden="true"><path d="M3 10h4l5-4v14l-5-4H3z"/><path class="onm-wave" d="M16 9q3 4 0 8"/><path class="onm-wave" d="M19.5 6q5 7 0 14"/></svg>',
    eye: '<svg class="onm-ico" viewBox="0 0 26 26" aria-hidden="true"><path d="M2 13q11-10 22 0q-11 10-22 0z"/><circle cx="13" cy="13" r="3.5"/></svg>',
    hrt: '<svg class="onm-ico" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 22s-9-5.5-9-11.5A4.5 4.5 0 0 1 13 8a4.5 4.5 0 0 1 9 2.5C22 16.5 13 22 13 22z"/></svg>'
  };
  var S = [];

  /* ======================= 1. Sounds, states and feelings ======================= */
  var tfCode = [
    '# オノマトペ · 世界をまねる言葉',
    '1 擬音語 giongo · 実際の音',
    '  ワンワン（犬）· ザーザー（強い雨）· トントン（ノック）',
    '  人や動物の声：擬声語 giseigo',
    '2 擬態語 gitaigo · 音のない様子',
    '  きらきら（輝き）· にこにこ（笑顔）· ぐったり（疲れ果てた）',
    '3 擬情語 gijōgo · 心の中の気持ち',
    '  どきどき（胸が高鳴る）· わくわく（期待）· いらいら（いら立ち）',
    '  擬態語に含めることも多い（広い意味）',
    '',
    '# 書き方 · 表記',
    '- 音：カタカナが多い（ドン）',
    '- 様子・気持ち：ひらがなが多い',
    '- 習慣であってルールではない：ドキドキもよく見る',
    '',
    '# なぜ · 学ぶ理由',
    '- 一語でフレーズ分の働き：ぺこぺこ',
    '- 日常会話、マンガ、メニュー、広告、病院',
    '',
    '# まとめ · まず聞く',
    '- 音？様子？気持ち？'
  ];
  var tfAt = finder(tfCode, 'three-families');
  /* [word, family 0 sound / 1 look / 2 feeling] — first nine sorted in steps 2-4, last three in the self-test */
  var TF_W = [
    ['ワンワン', 0], ['きらきら', 1], ['どきどき', 2], ['ザーザー', 0], ['にこにこ', 1], ['わくわく', 2],
    ['トントン', 0], ['ぐったり', 1], ['いらいら', 2], ['ゴロゴロ', 0], ['ふわふわ', 1], ['そわそわ', 2]
  ];
  if (TF_W.length !== 12) throw new Error('three-families: word data');
  [0, 1, 2].forEach(function (f) {
    if (TF_W.filter(function (w) { return w[1] === f; }).length !== 4) throw new Error('three-families: each family needs 4 words');
  });
  /* every one of the first nine words is in the notes */
  TF_W.slice(0, 9).forEach(function (w) { tfAt(w[0]); });
  var TF_CLOUD = [[70, 72], [330, 64], [590, 78], [170, 118], [440, 112], [650, 124], [60, 164], [300, 160], [540, 168], [140, 96], [380, 140], [600, 110]];
  var TF_BIN = [['擬音語', 'giongo', '実際の音', 'blue', 'spk'], ['擬態語', 'gitaigo', '様子や状態（音はない）', 'green', 'eye'], ['擬情語', 'gijōgo', '心の中の気持ち', 'purple', 'hrt']];
  var TF_BX = [20, 280, 540], TF_BY = 222;
  /* chip k: where it sits when sorted (column 0 for the first nine, column 1 for the self-test words) */
  var tfSlot = function (k) {
    var f = TF_W[k][1];
    var row = k < 9 ? Math.floor(k / 3) : 0;
    var col = k < 9 ? 0 : 1;
    return [TF_BX[f] + 16 + col * 116, TF_BY + 60 + row * 34];
  };
  var tfAll = ['onm-a1-st', 'onm-a1-b0', 'onm-a1-b1', 'onm-a1-b2', 'onm-a1-gs', 'onm-a1-sc', 'onm-a1-why', 'onm-a1-moral']
    .concat(TF_W.map(function (w, k) { return 'onm-a1-w' + k; }));
  /* show chips 0..n-1; those whose family is in `sorted` sit in their bin, the others float in the cloud */
  var tfChips = function (a, n, sorted) {
    var on = [];
    TF_W.forEach(function (w, k) {
      if (k >= n) return;
      on.push('onm-a1-w' + k);
      var p = sorted.indexOf(w[1]) >= 0 ? tfSlot(k) : TF_CLOUD[k];
      a.move('onm-a1-w' + k, p[0], p[1]);
      a.rm('onm-a1-w' + k, 'onm-on');
    });
    return on.join(' ');
  };
  var tfScript = function (a, on) {
    TF_W.forEach(function (w, k) { if (on && w[1] === 0) a.add('onm-a1-w' + k, 'onm-on'); });
  };
  S.push({
    level: 'core', id: 'onm-three-families', title: '音・様子・気持ち', pillar: '基礎', file: 'three-families.md',
    tag: '日本語のオノマトペには<b>三つの仲間</b>があります。実際の音、見た様子、そして気持ちを表す言葉です。',
    code: tfCode.join('\n'),
    html:
      I('onm-a1-st', 110, 12, jp('オノマトペ', 'onomatopoeia', '「音・様子・気持ちをまねる言葉」'), { w: 580, cls: 'onm-strip purple hidden' }) +
      TF_BIN.map(function (b, k) {
        return I('onm-a1-b' + k, TF_BX[k], TF_BY, '<div class="hd">' + ICO[b[4]] + '<span class="onm-jp">' + b[0] + '</span><span class="onm-ro">' + b[1] + '</span></div>' +
          '<div class="onm-sub">' + b[2] + '</div>', { w: 240, h: 170, cls: 'onm-bin ' + b[3] + ' hidden' });
      }).join('') +
      TF_W.map(function (w, k) {
        return I('onm-a1-w' + k, TF_CLOUD[k][0], TF_CLOUD[k][1], w[0], { cls: 'onm-tok ' + TF_BIN[w[1]][3] + ' hidden' });
      }).join('') +
      I('onm-a1-gs', 40, 150, '<b>擬声語</b> giseigo · 人や動物の声：ワンワン（犬）、ニャー（猫）、オギャー（赤ちゃんの泣き声）', { w: 460, cls: 'onm-tag blue hidden' }) +
      I('onm-a1-sc', 60, 62, '<div class="hd">ふつうの書き方</div><div class="onm-cmp">' +
        '<div class="blue">音は<b>カタカナ</b><br><span class="onm-jp">ドン　ザーザー　ワンワン</span></div>' +
        '<div class="green">様子と気持ちは<b>ひらがな</b><br><span class="onm-jp">にこにこ　どきどき</span></div></div>' +
        '<div class="onm-sub">習慣であってルールではありません。マンガや広告では、強く見せるためにドキドキやキラキラとカタカナで書くこともよくあります。</div>', { w: 680, cls: 'card gray hidden' }) +
      I('onm-a1-why', 60, 62, '<div class="hd">一語でフレーズ分の働き</div><div class="onm-cmp">' +
        '<div class="onm-long">' + jp('星が小さく光ったり消えたりしている。', '', '長くて説明的な言い方') + '</div>' +
        '<div class="onm-short">' + jp('星がきらきら光っている。', 'hoshi ga kira-kira hikatte iru', '短く、絵が浮かぶ言い方') + '</div></div>', { w: 680, cls: 'card gray hidden' }) +
      moral('onm-a1-moral', 'まず聞く：音？様子？それとも気持ち？'),
    steps: [
      { line: tfAt('オノマトペ'), say: '日本語には<b>オノマトペ</b>がたくさんあります。音や様子、気持ちをまねる短い言葉です。ここに九つあります。', run: function (a) {
        var c = tfChips(a, 9, []);
        a.rm('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st ' + c);
      }, wait: 3400 },
      { line: tfAt('擬音語', 'ワンワン'), say: '<b>擬音語</b>（giongo）は<b>実際の音</b>をまねます。犬の声、強い雨、ドアのノック。', run: function (a) {
        var c = tfChips(a, 9, [0]);
        a.add('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 ' + c);
      }, wait: 3600 },
      { line: tfAt('擬態語', 'きらきら'), say: '<b>擬態語</b>（gitaigo）は<b>音のない</b>ものを表します。輝き、笑顔、疲れ果てた様子。', run: function (a) {
        var c = tfChips(a, 9, [0, 1]);
        a.rm('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 ' + c);
      }, wait: 3600 },
      { line: tfAt('擬情語', 'どきどき', '広い意味'), say: '<b>擬情語</b>（gijōgo）は<b>心の中の気持ち</b>です。胸の高鳴り、期待、いら立ち。擬態語に含める本も多くあります。', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        a.rm('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 3800 },
      { line: tfAt('擬声語'), say: '人や動物の声は小さなグループを作ります。<b>擬声語</b>（giseigo）、たとえばワンワンやニャーです。', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        a.add('onm-a1-w0', 'onm-on');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 onm-a1-gs ' + c);
        a.flash('onm-a1-w0');
      }, wait: 3600 },
      { line: tfAt('書き方', 'カタカナ', 'ひらがな', 'ドキドキ'), say: '音は<b>カタカナ</b>、様子や気持ちは<b>ひらがな</b>で書くことが多いです。ルールではなく習慣です。', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        tfScript(a, true);
        paint(a, tfAll, 'onm-a1-sc onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 4000 },
      { line: tfAt('なぜ', 'ぺこぺこ', 'マンガ'), say: 'なぜ学ぶ？<b>一語</b>で場面全体が浮かび、会話、マンガ、メニュー、広告、病院など、どこでも出会うからです。', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        paint(a, tfAll, 'onm-a1-why onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 4200 },
      { line: tfAt('気持ち'), say: '新しい三つで試しましょう。雷の<b>ゴロゴロ</b>は音、<b>ふわふわ</b>は様子、<b>そわそわ</b>は気持ちです。', run: function (a) {
        var c = tfChips(a, 12, [0, 1, 2]);
        var nw = [9, 10, 11].map(function (k) { return 'onm-a1-w' + k; });
        /* the three new words start in the cloud and fly into their bins */
        nw.forEach(function (id, j) { var p = TF_CLOUD[9 + j]; a.move(id, p[0], p[1]); });
        a.later(900, function () { [9, 10, 11].forEach(function (k) { var p = tfSlot(k); a.move('onm-a1-w' + k, p[0], p[1]); a.add('onm-a1-w' + k, 'onm-on'); }); });
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 4200 },
      { line: tfAt('まとめ', '気持ち'), say: '新しい言葉に出会ったら、まず一つ聞きましょう。<b>音</b>？<b>様子</b>？それとも<b>気持ち</b>？', run: function (a) {
        var c = tfChips(a, 12, [0, 1, 2]);
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 onm-a1-moral ' + c);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Word shapes ======================= */
  var wsCode = [
    '# 形 · 一つの語根、いろいろな形',
    '語根 ころ（koro）· 小さく丸いものが転がる',
    '',
    'ABAB ころころ · 続く、何度も',
    'ABっ ころっ · 突然、一回、すぐ止まる',
    'ABん ころん · 一回、小さく弾む',
    'ABり ころり · 一回、ゆっくり柔らかく、そして静止',
    '',
    '# もう一つの形：AっBり',
    'ぐっすり（深く眠る）· しっかり（しっかりと）',
    'うっかり（不注意で）· のんびり（くつろいで、AんBり）',
    '',
    '# ぴか（光）· 同じ形、新しい語根',
    'ぴかぴか（光っている）· ぴかっ（一瞬の光）· ぴかり（一度光る）',
    '',
    '# まとめ',
    '- 語根は絵、形はタイミング'
  ];
  var wsAt = finder(wsCode, 'word-shapes');
  /* [word, reading, pattern, gloss, example jp, reading, english, motion class, end x] */
  var WS = [
    ['ころころ', 'koro-koro', 'ABAB', '「転がり続ける」', 'ボールが坂をころころ転がっていく。', 'bōru ga saka o koro-koro korogatte iku', '「ボールが坂をころころ転がっていく。」', 'onm-roll', 660],
    ['ころっ', 'koro', 'ABっ', '「突然、一気に」', '大事な約束をころっと忘れていた。', 'daiji na yakusoku o korotto wasurete ita', '「大事な約束をすっかり忘れていた。」', 'onm-tip', 132],
    ['ころん', 'koron', 'ABん', '「一回転がって、小さく弾む」', '小さな子がころんと転んだ。', 'chiisana ko ga koron to koronda', '「小さな子が軽く転んだ。」', 'onm-hop', 300],
    ['ころり', 'korori', 'ABり', '「一回、ゆっくり柔らかく転がる」', '猫がころりと横になった。', 'neko ga korori to yoko ni natta', '「猫がころりと横になった。」', 'onm-slow', 250]
  ];
  if (WS.length !== 4) throw new Error('word-shapes: shape data');
  WS.forEach(function (w) { wsAt(w[0] + ' · '); });
  /* timeline ticks per shape: [left %, height px, extra class] */
  var WS_TICKS = [
    [[4, 18], [16, 18], [28, 18], [40, 18], [52, 18], [64, 18], [76, 18], [88, 18]],
    [[6, 20]],
    [[6, 18], [14, 8, 'onm-soft']],
    [[6, 14, 'onm-wide']]
  ];
  var WS_TIME = ['繰り返す、続く', '一回の素早い動き、すぐ止まる', '一回、軽い余韻つき', '一回、長くゆるやか'];
  var WS_BALL0 = 80, WS_FLOOR = 232;
  var WS_AB = [['ぐっすり', 'gussuri', '「深く眠る」'], ['しっかり', 'shikkari', '「しっかりと、きちんと」'], ['うっかり', 'ukkari', '「不注意で」'], ['のんびり', 'nonbiri', '「くつろいで、急がない」']];
  var WS_PK = [['ぴかぴか', 'pika-pika', '「ぴかぴかに光る、汚れがない」'], ['ぴかっ', 'pika', '「一瞬の光」'], ['ぴかり', 'pikari', '「一度だけ光る」'], ['ぴか', 'pika', '「語根：光」']];
  var wsAll = ['onm-a2-st', 'onm-a2-pt', 'onm-a2-fl', 'onm-a2-ball', 'onm-a2-ex', 'onm-a2-tl', 'onm-a2-ab', 'onm-a2-pk', 'onm-a2-moral'];
  var wsScene = 'onm-a2-st onm-a2-pt onm-a2-fl onm-a2-ball onm-a2-ex';
  var grid = function (rows, tone) {
    return '<div class="onm-grid4">' + rows.map(function (r) { return '<div class="' + tone + '"><b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small></div>'; }).join('') + '</div>';
  };
  /* roll the ball for shape k: back to the start, then move with that shape's motion */
  var wsRoll = function (a, k) {
    var w = WS[k];
    a.rm('onm-a2-ball', 'onm-roll onm-tip onm-hop onm-slow');
    a.move('onm-a2-ball', WS_BALL0, WS_FLOOR - 40);
    a.text('onm-a2-st', jp(w[0], w[1], w[3]));
    a.text('onm-a2-pt', w[2]);
    a.text('onm-a2-ex', jp(w[4], w[5], w[6]));
    a.later(700, function () { a.add('onm-a2-ball', w[7]); a.move('onm-a2-ball', w[8], WS_FLOOR - 40); });
  };
  S.push({
    level: 'core', id: 'onm-word-shapes', title: '語の形：ABAB、ABっ、ABん、ABり', pillar: 'パターン', file: 'word-shapes.md',
    tag: '一つの語根に四つの形。<b>語根</b>が絵を作り、<b>形</b>がどう起こるかを伝えます。',
    code: wsCode.join('\n'),
    html:
      I('onm-a2-st', 230, 14, '', { w: 340, cls: 'onm-strip amber hidden' }) +
      I('onm-a2-pt', 60, 24, '', { w: 120, cls: 'onm-tag amber hidden' }) +
      I('onm-a2-fl', 60, WS_FLOOR, '', { w: 680, h: 4, cls: 'onm-floor hidden' }) +
      I('onm-a2-ball', WS_BALL0, WS_FLOOR - 40, '', { cls: 'onm-ball amber hidden' }) +
      I('onm-a2-ex', 60, 262, '', { w: 680, cls: 'card amber onm-ex hidden' }) +
      I('onm-a2-tl', 40, 70, '<div class="hd">形がタイミングを伝える</div><div class="onm-tl">' + WS.map(function (w, k) {
        return '<b>' + w[0] + '</b><div class="onm-trk">' + WS_TICKS[k].map(function (t) {
          return '<i class="' + (t[2] || '') + '" style="left:' + t[0] + '%;height:' + t[1] + 'px"></i>';
        }).join('') + '</div><small>' + w[2] + ' · ' + WS_TIME[k] + '</small>';
      }).join('') + '</div>', { w: 720, cls: 'card amber hidden' }) +
      I('onm-a2-ab', 60, 150, '<div class="hd">AっBり · 強く、落ち着いた様子</div>' + grid(WS_AB, 'green'), { w: 680, cls: 'card green hidden' }) +
      I('onm-a2-pk', 60, 150, '<div class="hd">同じ形、新しい語根 · ぴか pika（光）</div>' + grid(WS_PK, 'blue'), { w: 680, cls: 'card blue hidden' }) +
      moral('onm-a2-moral', '語根は絵、形はタイミング'),
    steps: [
      { line: wsAt('形', 'ころ（'), say: 'まず<b>語根</b>から。ころ（koro）は小さく丸いものが転がる絵です。', run: function (a) {
        a.rm('onm-a2-ball', 'onm-roll onm-tip onm-hop onm-slow');
        a.move('onm-a2-ball', WS_BALL0, WS_FLOOR - 40);
        a.text('onm-a2-st', jp('ころ', 'koro', '「小さく丸いものが転がる」'));
        a.text('onm-a2-pt', '語根');
        paint(a, wsAll, 'onm-a2-st onm-a2-pt onm-a2-fl onm-a2-ball');
      }, wait: 3200 },
      { line: wsAt('ころころ · '), say: '<b>ABAB</b>、ころころ：動きが<b>繰り返す、または続く</b>。ボールはどんどん転がります。', run: function (a) {
        wsRoll(a, 0); paint(a, wsAll, wsScene);
      }, wait: 4000 },
      { line: wsAt('ころっ · '), say: '<b>ABっ</b>、ころっ：<b>突然</b>、一回で、すぐ止まる。よく「と」がつきます。ころっと忘れる＝「すっかり忘れる」。', run: function (a) {
        wsRoll(a, 1); paint(a, wsAll, wsScene);
      }, wait: 4000 },
      { line: wsAt('ころん · '), say: '<b>ABん</b>、ころん：<b>一回</b>だけ起こり、最後に軽く弾むか余韻が残ります。', run: function (a) {
        wsRoll(a, 2); paint(a, wsAll, wsScene);
      }, wait: 3800 },
      { line: wsAt('ころり · '), say: '<b>ABり</b>、ころり：一回、<b>ゆっくり柔らかく</b>、そして落ち着きます。', run: function (a) {
        wsRoll(a, 3); paint(a, wsAll, wsScene);
      }, wait: 4000 },
      { line: wsAt('ころころ · ', 'ころっ · ', 'ころん · ', 'ころり · '), say: '並べると、形は<b>タイミングのパターン</b>です。繰り返し、鋭く一回、余韻つきの一回、長くゆるやかな一回。', run: function (a) {
        paint(a, wsAll, 'onm-a2-tl');
      }, wait: 4200 },
      { line: wsAt('AっBり', 'ぐっすり', 'うっかり'), say: 'もう一つよくある形が<b>AっBり</b>。強く落ち着いた様子です。ぐっすり眠る＝「深く眠る」。', run: function (a) {
        paint(a, wsAll, 'onm-a2-ab');
        a.text('onm-a2-st', jp('ぐっすり', 'gussuri', '「深く、ぐっすりと」'));
        a.text('onm-a2-pt', 'AっBり');
        paint(a, wsAll, 'onm-a2-ab onm-a2-st onm-a2-pt');
      }, wait: 4000 },
      { line: wsAt('# ぴか', 'ぴかぴか'), say: '同じ形は<b>ほかの語根</b>にも使えます。ぴか（光）：ぴかぴか＝光っている、ぴかっ＝一瞬の光、ぴかり＝一度光る。', run: function (a) {
        a.text('onm-a2-st', jp('ぴか', 'pika', '「光」'));
        a.text('onm-a2-pt', '語根');
        paint(a, wsAll, 'onm-a2-pk onm-a2-st onm-a2-pt');
      }, wait: 4000 },
      { line: wsAt('まとめ', '語根は絵'), say: '新しい言葉は二つに分けて読みましょう。<b>語根</b>で絵を、<b>形</b>でタイミングをつかみます。', run: function (a) {
        paint(a, wsAll, 'onm-a2-tl onm-a2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Voiced sounds feel heavier ======================= */
  var vcCode = [
    '# 濁音 · 二つの点 ゛',
    'か→が · さ→ざ · た→だ · は→ば（゜で ぱ）',
    '濁音＝より重い・大きい・粗い（重い・大きい・粗い）',
    '',
    '# ペア · 組み合わせ',
    'ころころ (小さく軽い) → ごろごろ (大きく重い)',
    'きらきら (柔らかな輝き) → ぎらぎら (強いぎらつき)',
    'さらさら (なめらかで乾いた) → ざらざら (粗い)',
    'とんとん (軽くたたく) → どんどん (強くたたく)',
    'ぽたぽた (小さなしずく) → ぼたぼた (大きなしずく)',
    '',
    '# 注意 · 気をつけること',
    'ごろごろ = 雷、家でだらだら過ごす、お腹が鳴る',
    '意味は広がる：一語ずつ辞書で確認',
    '',
    '# まとめ',
    '- 点が二つで重くなる'
  ];
  var vcAt = finder(vcCode, 'voiced');
  /* [plain, reading, voiced, reading, plain ex jp, ro, en, voiced ex jp, ro, en, ball tone] */
  var VC = [
    ['ころころ', 'koro-koro', 'ごろごろ', 'goro-goro', 'ビー玉がころころ転がる。', 'bīdama ga koro-koro korogaru', '「ビー玉がころころ転がる。」', '大きな岩がごろごろ転がる。', 'ōki na iwa ga goro-goro korogaru', '「大きな岩がごろごろ転がる。」', 'amber'],
    ['きらきら', 'kira-kira', 'ぎらぎら', 'gira-gira', '夜空に星がきらきら光る。', 'yozora ni hoshi ga kira-kira hikaru', '「夜空に星がきらきら光る。」', '真夏の太陽がぎらぎら照りつける。', 'manatsu no taiyō ga gira-gira teritsukeru', '「真夏の太陽がぎらぎら照りつける。」', 'amber'],
    ['さらさら', 'sara-sara', 'ざらざら', 'zara-zara', '洗ったばかりの髪がさらさらだ。', 'aratta bakari no kami ga sara-sara da', '「洗ったばかりの髪がさらさらだ。」', '古い壁がざらざらしている。', 'furui kabe ga zara-zara shite iru', '「古い壁がざらざらしている。」', 'green'],
    ['とんとん', 'ton-ton', 'どんどん', 'don-don', '友だちの肩をとんとんたたく。', 'tomodachi no kata o ton-ton tataku', '「友だちの肩を軽くたたく。」', '誰かがドアをどんどんたたいた。', 'dareka ga doa o don-don tataita', '「誰かがドアを強くたたいた。」', 'blue'],
    ['ぽたぽた', 'pota-pota', 'ぼたぼた', 'bota-bota', '蛇口から水がぽたぽた落ちる。', 'jaguchi kara mizu ga pota-pota ochiru', '「蛇口から水がしたたる。」', '走ったあと、汗がぼたぼた落ちた。', 'hashitta ato, ase ga bota-bota ochita', '「走ったあと、汗が大粒で落ちた。」', 'blue']
  ];
  if (VC.length !== 5) throw new Error('voiced: pair data');
  VC.forEach(function (p) { vcAt(p[0] + ' ('); });
  var VC_G = [['「小さく軽い」', '「大きく重い」'], ['「柔らかな輝き」', '「強いぎらつき」'], ['「なめらかで乾いた」', '「粗い」'], ['「軽くたたく」', '「強くたたく」'], ['「小さなしずく」', '「大きなしずく」']];
  if (VC_G.length !== VC.length) throw new Error('voiced: gloss data');
  var VC_KANA = [['か', 'が'], ['さ', 'ざ'], ['た', 'だ'], ['は', 'ば'], ['は', 'ぱ']];
  var VC_GOROGORO = [['雷がごろごろ鳴る。', '「雷が鳴る。」'], ['休みの日は家でごろごろする。', '「休みの日は家でだらだら過ごす。」'], ['お腹がごろごろする。', '「お腹が鳴る（調子が悪い）。」']];
  var vcAll = ['onm-a3-st', 'onm-a3-kn', 'onm-a3-bm', 'onm-a3-pv', 'onm-a3-pl', 'onm-a3-pr', 'onm-a3-ex', 'onm-a3-sum', 'onm-a3-gg', 'onm-a3-moral'];
  var vcScale = 'onm-a3-st onm-a3-bm onm-a3-pv onm-a3-pl onm-a3-pr onm-a3-ex';
  var VC_PL = [150, 96], VC_PR = [450, 96];
  var vcPair = function (a, k) {
    var p = VC[k];
    a.text('onm-a3-plw', jp(p[0], p[1]));
    a.text('onm-a3-prw', jp(p[2], p[3]));
    a.text('onm-a3-exl', jp(p[4], p[5], p[6]));
    a.text('onm-a3-exr', jp(p[7], p[8], p[9]));
    tone(a, 'onm-a3-plb onm-a3-prb', p[10]);
    a.rm('onm-a3-bm', 'onm-tilt');
    a.move('onm-a3-pl', VC_PL[0], VC_PL[1]); a.move('onm-a3-pr', VC_PR[0], VC_PR[1]);
    a.rm('onm-a3-prb', 'onm-lg');
    a.later(600, function () {
      a.add('onm-a3-prb', 'onm-lg'); a.add('onm-a3-bm', 'onm-tilt');
      a.move('onm-a3-pl', VC_PL[0], VC_PL[1] - 22); a.move('onm-a3-pr', VC_PR[0], VC_PR[1] + 4);
    });
  };
  S.push({
    level: 'core', id: 'onm-voiced', title: '点が二つで重くなる', pillar: '音の感覚', file: 'voiced.md',
    tag: '濁点 ゛をつけると、言葉は<b>重く、大きく、粗く</b>なります。きらきらは輝き、ぎらぎらはぎらつき。',
    code: vcCode.join('\n'),
    html:
      I('onm-a3-st', 160, 12, jp('濁音', 'dakuon', '「濁音：二つの点 ゛」'), { w: 480, cls: 'onm-strip red hidden' }) +
      I('onm-a3-kn', 120, 110, '<div class="onm-kana">' + VC_KANA.map(function (k, j) {
        return '<span id="onm-a3-k' + j + '">' + k[0] + '</span>';
      }).join('') + '</div>', { w: 560, cls: 'red hidden' }) +
      I('onm-a3-pl', VC_PL[0], VC_PL[1], '<div class="onm-ball" id="onm-a3-plb"></div><div id="onm-a3-plw"></div><div class="onm-sub">清音 · 軽い</div>', { w: 200, cls: 'onm-pan hidden' }) +
      I('onm-a3-pr', VC_PR[0], VC_PR[1], '<div class="onm-ball" id="onm-a3-prb"></div><div id="onm-a3-prw"></div><div class="onm-sub">濁音 ゛ · 重い</div>', { w: 200, cls: 'onm-pan hidden' }) +
      I('onm-a3-bm', 180, 240, '<div class="onm-beam"></div>', { w: 440, cls: 'hidden' }) +
      I('onm-a3-pv', 378, 246, '<div class="onm-pivot"></div>', { w: 44, cls: 'hidden' }) +
      I('onm-a3-ex', 40, 292, '<div class="onm-cmp"><div class="blue onm-ex" id="onm-a3-exl"></div><div class="red onm-ex" id="onm-a3-exr"></div></div>', { w: 720, cls: 'hidden' }) +
      I('onm-a3-sum', 60, 64, '<div class="hd">清音 → 濁音 · 重さの感じ</div><div class="onm-tl">' + VC.map(function (p, k) {
        return '<b>' + p[0] + '</b><div class="onm-bar blue" style="--v:30%"><i></i></div><small>' + VC_G[k][0] + '</small><b>' + p[2] + '</b><div class="onm-bar red" style="--v:85%"><i></i></div><small>' + VC_G[k][1] + '</small>';
      }).join('') + '</div>', { w: 680, cls: 'card gray hidden' }) +
      I('onm-a3-gg', 60, 70, '<div class="hd">ごろごろ goro-goro · 一語でいくつもの絵</div>' + VC_GOROGORO.map(function (g) {
        return '<div class="onm-ex" style="margin-top:8px">' + jp(g[0], '', g[1]) + '</div>';
      }).join(''), { w: 680, cls: 'card amber hidden' }) +
      moral('onm-a3-moral', '点が二つで重くなる：大きく、重く、粗く'),
    steps: [
      { line: vcAt('濁音', 'か→が'), say: '小さな二つの点<b>゛</b>（濁点）で、かはが、さはざ、たはだ、はがばになります。', run: function (a) {
        VC_KANA.forEach(function (k, j) { a.text('onm-a3-k' + j, k[0]); });
        a.later(700, function () { VC_KANA.forEach(function (k, j) { a.text('onm-a3-k' + j, k[1]); a.flash('onm-a3-k' + j); }); });
        paint(a, vcAll, 'onm-a3-st onm-a3-kn');
      }, wait: 3800 },
      { line: vcAt('ころころ (', '重い'), say: 'ころころはビー玉、<b>ごろごろ</b>は大きな岩。濁音の言葉は<b>大きく重い</b>です。', run: function (a) {
        vcPair(a, 0); paint(a, vcAll, vcScale);
      }, wait: 4200 },
      { line: vcAt('きらきら ('), say: 'きらきらは心地よい輝き、<b>ぎらぎら</b>は強いぎらつき。濁音はしばしば<b>心地よくない</b>感じです。', run: function (a) {
        vcPair(a, 1); paint(a, vcAll, vcScale);
      }, wait: 4200 },
      { line: vcAt('さらさら ('), say: 'さらさらはきれいな髪のようになめらかで乾いた感じ。<b>ざらざら</b>は古い壁のように粗い感じです。', run: function (a) {
        vcPair(a, 2); paint(a, vcAll, vcScale);
      }, wait: 4000 },
      { line: vcAt('とんとん ('), say: 'とんとんは軽くたたく音、<b>どんどん</b>は強くたたく音。同じ動作で、力が強いだけです。', run: function (a) {
        vcPair(a, 3); paint(a, vcAll, vcScale);
      }, wait: 4000 },
      { line: vcAt('ぽたぽた ('), say: '小さな丸<b>゜</b>でぽになります。ぽたぽたは蛇口からの小さなしずく、<b>ぼたぼた</b>は大きく重いしずくです。', run: function (a) {
        vcPair(a, 4); paint(a, vcAll, vcScale);
      }, wait: 4200 },
      { line: vcAt('ペア', 'ころころ (', 'ぽたぽた ('), say: '五つのペアはどれも同じ目安に従います。濁音の言葉は<b>重く、大きく、粗い</b>。', run: function (a) {
        paint(a, vcAll, 'onm-a3-sum');
      }, wait: 4000 },
      { line: vcAt('注意', 'ごろごろ =', '辞書'), say: 'でも意味は<b>広がります</b>。ごろごろは雷、家でだらだらすること、お腹が鳴ることも表します。一語ずつ確認を。', run: function (a) {
        paint(a, vcAll, 'onm-a3-gg');
      }, wait: 4400 },
      { line: vcAt('まとめ', '点が二つ'), say: '覚えておく目安は<b>点が二つで重くなる</b>。そのうえで、言葉ごとの使い方を覚えましょう。', run: function (a) {
        vcPair(a, 1); paint(a, vcAll, vcScale + ' onm-a3-moral');
        a.hide('onm-a3-ex');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'onm-three-families': {
      facts: [
        ['擬音語 giongo', '実際の音をまねる言葉：ザーザー、トントン、ガチャン'],
        ['擬声語 giseigo', '人や動物の声。擬音語の一部：ワンワン、ニャー'],
        ['擬態語 gitaigo', '音のない様子・状態・動き方を表す言葉：きらきら、ぐったり'],
        ['擬情語 gijōgo', '心の中の気持ちを表す言葉。擬態語に含める文法書も多い：どきどき、いらいら'],
        ['オノマトペ', 'すべてをまとめて呼ぶふだんの言葉。フランス語の onomatopée から']
      ],
      pitfalls: [
        '子ども向けの言葉だと思うこと。大人もいつも使います。仕事でも使います。',
        'カタカナはいつも「音」、ひらがなはいつも「様子」と読むこと。ただの習慣です。',
        '英語に一語ずつ訳すこと。ほとんどは英語にぴったりの語がありません。'
      ],
      uses: [
        '医師にどんな痛みかを伝える（ずきずき、しくしく）。',
        'メニューや食品のパッケージを読む（サクサク、もちもち）。',
        '効果音が絵に描き込まれたマンガを読む。'
      ],
      interview: [
        { q: '擬音語と擬態語の違いは？', a: '擬音語は実際の音をまねます（強い雨のザーザー）。擬態語は音のないものを表します。様子、状態、動き方です（輝きのきらきら）。' },
        { q: 'どきどきは音の言葉？', a: 'もとは心臓の鼓動の音ですが、使うときは気持ち、つまり緊張や期待を表します。学習者の多くは気持ちの言葉（擬情語）として扱います。' }
      ]
    },
    'onm-word-shapes': {
      facts: [
        ['ABAB', '重ね型：繰り返す、または続く動き（ころころ、ぴかぴか）'],
        ['ABっ', '突然、一回、すぐ終わる。ふつう「と」が必要（ころっと）'],
        ['ABん', '一回、響きや弾みつき（ころん、ぽん）'],
        ['ABり', '一回、ゆっくりまたは柔らかく、そして落ち着く（ころり、ぴかり）'],
        ['AっBり', '強く落ち着いた様子（ぐっすり、しっかり）。AんBり は近い仲間（のんびり）']
      ],
      pitfalls: [
        'ころころところっを同じ言葉と考えること。一方は繰り返し、もう一方は一瞬です。',
        'どの語根にも四つの形があると思うこと。多くの語根は一つか二つしか使いません。',
        'ABっ の形のあとの「と」を落とすこと：ちらっ見るではなく、ちらっと見る。'
      ],
      uses: [
        '新しい言葉を推測する：語根を見つけ、形を読む。',
        '物語で正しい言葉を選ぶ：驚きにはころっ、続いていることにはころころ。'
      ],
      interview: [
        { q: 'ABAB の形はふつう何を加える？', a: '繰り返しや継続です。ころころは転がり続けること、とんとんは何度もたたくことです。' },
        { q: 'ころりところっ、より突然なのは？', a: 'ころっ。小さな「っ」で音が切れるので、突然で素早く感じます。ころりはゆっくり柔らかいです。' }
      ]
    },
    'onm-voiced': {
      facts: [
        ['濁点 dakuten', 'かなを濁音にする二つの点 ゛：か → が'],
        ['半濁点 handakuten', 'パ行の小さな丸 ゜：は → ぱ'],
        ['きらきら / ぎらぎら', '心地よい輝き / 強いぎらつき'],
        ['さらさら / ざらざら', 'なめらかで乾いた / 粗い'],
        ['ころころ / ごろごろ', '小さなものが転がる / 重いものが転がる。雷やだらだら過ごす意味も']
      ],
      pitfalls: [
        '濁音の言葉はすべて否定的だと思うこと。どんどんは「着実に、ますます」の意味もあります（どんどん上手になる）。',
        'どの言葉にも同じ意味の濁音ペアがあると思うこと。はらはらとばらばらは別の意味です。',
        '指輪や夜空のような美しい輝きにぎらぎらを使うこと。'
      ],
      uses: [
        '表面を表す：さらさらの砂（細かく乾いた砂）とざらざらの紙やすり（粗い紙やすり）。',
        '音の強さを伝える：とんとん（控えめなノック）とどんどん（ドアを激しくたたく）。'
      ],
      interview: [
        { q: 'ぎらぎらがきらきらより心地よくないのはなぜ？', a: '日本語の耳には濁音が重く粗く聞こえるので、濁音の言葉は強く、きつく、しばしば心地よくない感じになります。' },
        { q: 'ごろごろの意味を二つ挙げてください。', a: '重いものが転がる、または雷が鳴る（雷がごろごろ鳴る）。そして家でだらだら過ごす（家でごろごろする）。' }
      ]
    }
  });
})();

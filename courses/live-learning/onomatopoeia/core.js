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
    '# オノマトペ · words that copy the world',
    '1 擬音語 giongo · real sounds',
    '  ワンワン (dog) · ザーザー (heavy rain) · トントン (knock)',
    '  Voices of people and animals: 擬声語 giseigo',
    '2 擬態語 gitaigo · states with no sound',
    '  きらきら (sparkle) · にこにこ (smile) · ぐったり (worn out)',
    '3 擬情語 gijōgo · feelings inside',
    '  どきどき (heart pounds) · わくわく (excited) · いらいら (irritated)',
    '  Often counted inside 擬態語 (広い意味)',
    '',
    '# 書き方 · how they are written',
    '- Sounds: often カタカナ (ドン)',
    '- Looks and feelings: often ひらがな',
    '- A habit, not a rule: ドキドキ is common too',
    '',
    '# なぜ · why learn them',
    '- One word does the work of a phrase: ぺこぺこ',
    '- Daily talk, マンガ, menus, ads, the clinic',
    '',
    '# まとめ · ask first',
    '- 音？様子？気持ち？ A sound, a look or a feeling?'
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
  var TF_BIN = [['擬音語', 'giongo', 'Real sounds', 'blue', 'spk'], ['擬態語', 'gitaigo', 'Looks and states, no sound', 'green', 'eye'], ['擬情語', 'gijōgo', 'Feelings inside', 'purple', 'hrt']];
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
    level: 'core', id: 'onm-three-families', title: 'Sounds, Looks and Feelings', pillar: 'Basics', file: 'three-families.md',
    tag: 'Japanese onomatopoeia come in <b>three families</b>: words for real sounds, for how things look, and for how you feel.',
    code: tfCode.join('\n'),
    html:
      I('onm-a1-st', 110, 12, jp('オノマトペ', 'onomatopoeia', '“words that copy sounds, looks and feelings”'), { w: 580, cls: 'onm-strip purple hidden' }) +
      TF_BIN.map(function (b, k) {
        return I('onm-a1-b' + k, TF_BX[k], TF_BY, '<div class="hd">' + ICO[b[4]] + '<span class="onm-jp">' + b[0] + '</span><span class="onm-ro">' + b[1] + '</span></div>' +
          '<div class="onm-sub">' + b[2] + '</div>', { w: 240, h: 170, cls: 'onm-bin ' + b[3] + ' hidden' });
      }).join('') +
      TF_W.map(function (w, k) {
        return I('onm-a1-w' + k, TF_CLOUD[k][0], TF_CLOUD[k][1], w[0], { cls: 'onm-tok ' + TF_BIN[w[1]][3] + ' hidden' });
      }).join('') +
      I('onm-a1-gs', 40, 150, '<b>擬声語</b> giseigo · voices of people and animals: ワンワン (dog), ニャー (cat), オギャー (a baby crying)', { w: 460, cls: 'onm-tag blue hidden' }) +
      I('onm-a1-sc', 60, 62, '<div class="hd">how they are usually written</div><div class="onm-cmp">' +
        '<div class="blue"><b>カタカナ</b> for sounds<br><span class="onm-jp">ドン　ザーザー　ワンワン</span></div>' +
        '<div class="green"><b>ひらがな</b> for looks and feelings<br><span class="onm-jp">にこにこ　どきどき</span></div></div>' +
        '<div class="onm-sub">A habit, not a rule: manga and ads often write ドキドキ or キラキラ in katakana for punch.</div>', { w: 680, cls: 'card gray hidden' }) +
      I('onm-a1-why', 60, 62, '<div class="hd">one word does the work of a phrase</div><div class="onm-cmp">' +
        '<div class="onm-long">' + jp('星が小さく光ったり消えたりしている。', '', '“The stars keep shining a little and fading.”') + '</div>' +
        '<div class="onm-short">' + jp('星がきらきら光っている。', 'hoshi ga kira-kira hikatte iru', '“The stars are twinkling.”') + '</div></div>', { w: 680, cls: 'card gray hidden' }) +
      moral('onm-a1-moral', 'Ask first: is it a sound, a look, or a feeling?'),
    steps: [
      { line: tfAt('オノマトペ'), say: 'Japanese uses many <b>onomatopoeia</b>: short words that copy a sound, a look or a feeling. Here are nine.', run: function (a) {
        var c = tfChips(a, 9, []);
        a.rm('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st ' + c);
      }, wait: 3400 },
      { line: tfAt('擬音語', 'ワンワン'), say: '<b>擬音語</b> (giongo) copy <b>real sounds</b>: a dog, heavy rain, a knock on the door.', run: function (a) {
        var c = tfChips(a, 9, [0]);
        a.add('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 ' + c);
      }, wait: 3600 },
      { line: tfAt('擬態語', 'きらきら'), say: '<b>擬態語</b> (gitaigo) describe things that make <b>no sound</b>: a sparkle, a smile, being worn out.', run: function (a) {
        var c = tfChips(a, 9, [0, 1]);
        a.rm('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 ' + c);
      }, wait: 3600 },
      { line: tfAt('擬情語', 'どきどき', '広い意味'), say: '<b>擬情語</b> (gijōgo) are <b>feelings inside</b>: a pounding heart, excitement, irritation. Many books count them as part of 擬態語.', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        a.rm('onm-a1-b0', 'onm-waving');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 3800 },
      { line: tfAt('擬声語'), say: 'Voices of people and animals form a small group of their own: <b>擬声語</b> (giseigo), such as ワンワン and ニャー.', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        a.add('onm-a1-w0', 'onm-on');
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 onm-a1-gs ' + c);
        a.flash('onm-a1-w0');
      }, wait: 3600 },
      { line: tfAt('書き方', 'カタカナ', 'ひらがな', 'ドキドキ'), say: 'Sounds are often written in <b>katakana</b>, looks and feelings in <b>hiragana</b>. It is a habit, not a rule.', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        tfScript(a, true);
        paint(a, tfAll, 'onm-a1-sc onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 4000 },
      { line: tfAt('なぜ', 'ぺこぺこ', 'マンガ'), say: 'Why learn them? <b>One word</b> carries a whole picture, and you meet them everywhere: talk, manga, menus, ads, the clinic.', run: function (a) {
        var c = tfChips(a, 9, [0, 1, 2]);
        paint(a, tfAll, 'onm-a1-why onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 4200 },
      { line: tfAt('気持ち'), say: 'Try three new ones: thunder <b>ゴロゴロ</b> is a sound, fluffy <b>ふわふわ</b> is a look, restless <b>そわそわ</b> is a feeling.', run: function (a) {
        var c = tfChips(a, 12, [0, 1, 2]);
        var nw = [9, 10, 11].map(function (k) { return 'onm-a1-w' + k; });
        /* the three new words start in the cloud and fly into their bins */
        nw.forEach(function (id, j) { var p = TF_CLOUD[9 + j]; a.move(id, p[0], p[1]); });
        a.later(900, function () { [9, 10, 11].forEach(function (k) { var p = tfSlot(k); a.move('onm-a1-w' + k, p[0], p[1]); a.add('onm-a1-w' + k, 'onm-on'); }); });
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 ' + c);
      }, wait: 4200 },
      { line: tfAt('まとめ', '気持ち'), say: 'So when you meet a new word, ask one question first: is it a <b>sound</b>, a <b>look</b>, or a <b>feeling</b>?', run: function (a) {
        var c = tfChips(a, 12, [0, 1, 2]);
        paint(a, tfAll, 'onm-a1-st onm-a1-b0 onm-a1-b1 onm-a1-b2 onm-a1-moral ' + c);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Word shapes ======================= */
  var wsCode = [
    '# 形 · one root, many shapes',
    'Root ころ（koro）· something small and round rolls',
    '',
    'ABAB ころころ · keeps going, again and again',
    'ABっ ころっ · sudden, once, a quick stop',
    'ABん ころん · once, with a little bounce',
    'ABり ころり · once, slow and soft, then still',
    '',
    '# Another shape: AっBり',
    'ぐっすり (sleep deeply) · しっかり (firmly)',
    'うっかり (by mistake) · のんびり (relaxed, AんBり)',
    '',
    '# ぴか (light) · same shapes, new root',
    'ぴかぴか (shiny) · ぴかっ (a flash) · ぴかり (a gleam)',
    '',
    '# まとめ',
    '- 語根は絵、形はタイミング · root = picture, shape = timing'
  ];
  var wsAt = finder(wsCode, 'word-shapes');
  /* [word, reading, pattern, gloss, example jp, reading, english, motion class, end x] */
  var WS = [
    ['ころころ', 'koro-koro', 'ABAB', '“keeps rolling”', 'ボールが坂をころころ転がっていく。', 'bōru ga saka o koro-koro korogatte iku', '“The ball goes rolling on down the slope.”', 'onm-roll', 660],
    ['ころっ', 'koro', 'ABっ', '“suddenly, in one go”', '大事な約束をころっと忘れていた。', 'daiji na yakusoku o korotto wasurete ita', '“I had clean forgotten an important promise.”', 'onm-tip', 132],
    ['ころん', 'koron', 'ABん', '“one roll, a little bounce”', '小さな子がころんと転んだ。', 'chiisana ko ga koron to koronda', '“The little kid took a small tumble.”', 'onm-hop', 300],
    ['ころり', 'korori', 'ABり', '“one slow, soft roll”', '猫がころりと横になった。', 'neko ga korori to yoko ni natta', '“The cat rolled softly onto its side.”', 'onm-slow', 250]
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
  var WS_TIME = ['repeats, keeps going', 'one quick hit, then stop', 'one, plus a light echo', 'one, long and gentle'];
  var WS_BALL0 = 80, WS_FLOOR = 232;
  var WS_AB = [['ぐっすり', 'gussuri', '“sleep deeply”'], ['しっかり', 'shikkari', '“firmly, properly”'], ['うっかり', 'ukkari', '“by mistake”'], ['のんびり', 'nonbiri', '“relaxed, no hurry”']];
  var WS_PK = [['ぴかぴか', 'pika-pika', '“shiny, spotless”'], ['ぴかっ', 'pika', '“a sudden flash”'], ['ぴかり', 'pikari', '“a single gleam”'], ['ぴか', 'pika', '“the root: light”']];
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
    level: 'core', id: 'onm-word-shapes', title: 'Word Shapes: ABAB, ABっ, ABん, ABり', pillar: 'Patterns', file: 'word-shapes.md',
    tag: 'One root, four shapes: the <b>root</b> gives the picture and the <b>shape</b> tells you how it happens.',
    code: wsCode.join('\n'),
    html:
      I('onm-a2-st', 230, 14, '', { w: 340, cls: 'onm-strip amber hidden' }) +
      I('onm-a2-pt', 60, 24, '', { w: 120, cls: 'onm-tag amber hidden' }) +
      I('onm-a2-fl', 60, WS_FLOOR, '', { w: 680, h: 4, cls: 'onm-floor hidden' }) +
      I('onm-a2-ball', WS_BALL0, WS_FLOOR - 40, '', { cls: 'onm-ball amber hidden' }) +
      I('onm-a2-ex', 60, 262, '', { w: 680, cls: 'card amber onm-ex hidden' }) +
      I('onm-a2-tl', 40, 70, '<div class="hd">the shape tells the timing</div><div class="onm-tl">' + WS.map(function (w, k) {
        return '<b>' + w[0] + '</b><div class="onm-trk">' + WS_TICKS[k].map(function (t) {
          return '<i class="' + (t[2] || '') + '" style="left:' + t[0] + '%;height:' + t[1] + 'px"></i>';
        }).join('') + '</div><small>' + w[2] + ' · ' + WS_TIME[k] + '</small>';
      }).join('') + '</div>', { w: 720, cls: 'card amber hidden' }) +
      I('onm-a2-ab', 60, 150, '<div class="hd">AっBり · a strong, settled manner</div>' + grid(WS_AB, 'green'), { w: 680, cls: 'card green hidden' }) +
      I('onm-a2-pk', 60, 150, '<div class="hd">same shapes, new root · ぴか pika (light)</div>' + grid(WS_PK, 'blue'), { w: 680, cls: 'card blue hidden' }) +
      moral('onm-a2-moral', 'The root gives the picture; the shape gives the timing'),
    steps: [
      { line: wsAt('形', 'ころ（'), say: 'Start from a <b>root</b>: ころ (koro) pictures something small and round that rolls.', run: function (a) {
        a.rm('onm-a2-ball', 'onm-roll onm-tip onm-hop onm-slow');
        a.move('onm-a2-ball', WS_BALL0, WS_FLOOR - 40);
        a.text('onm-a2-st', jp('ころ', 'koro', '“a small round thing rolls”'));
        a.text('onm-a2-pt', 'Root');
        paint(a, wsAll, 'onm-a2-st onm-a2-pt onm-a2-fl onm-a2-ball');
      }, wait: 3200 },
      { line: wsAt('ころころ · '), say: '<b>ABAB</b>, ころころ: the action <b>repeats or keeps going</b>. The ball rolls on and on.', run: function (a) {
        wsRoll(a, 0); paint(a, wsAll, wsScene);
      }, wait: 4000 },
      { line: wsAt('ころっ · '), say: '<b>ABっ</b>, ころっ: <b>sudden</b>, once, with a quick stop. It often joins と: ころっと忘れる, “clean forget”.', run: function (a) {
        wsRoll(a, 1); paint(a, wsAll, wsScene);
      }, wait: 4000 },
      { line: wsAt('ころん · '), say: '<b>ABん</b>, ころん: it happens <b>once</b>, with a light bounce or echo at the end.', run: function (a) {
        wsRoll(a, 2); paint(a, wsAll, wsScene);
      }, wait: 3800 },
      { line: wsAt('ころり · '), say: '<b>ABり</b>, ころり: once, <b>slow and soft</b>, and then it settles.', run: function (a) {
        wsRoll(a, 3); paint(a, wsAll, wsScene);
      }, wait: 4000 },
      { line: wsAt('ころころ · ', 'ころっ · ', 'ころん · ', 'ころり · '), say: 'Side by side: the shape is a <b>timing pattern</b>. Repeat, one sharp hit, one with an echo, one long and gentle.', run: function (a) {
        paint(a, wsAll, 'onm-a2-tl');
      }, wait: 4200 },
      { line: wsAt('AっBり', 'ぐっすり', 'うっかり'), say: 'Another common shape is <b>AっBり</b>: a strong, settled manner. ぐっすり眠る, “sleep deeply”.', run: function (a) {
        paint(a, wsAll, 'onm-a2-ab');
        a.text('onm-a2-st', jp('ぐっすり', 'gussuri', '“deeply, soundly”'));
        a.text('onm-a2-pt', 'AっBり');
        paint(a, wsAll, 'onm-a2-ab onm-a2-st onm-a2-pt');
      }, wait: 4000 },
      { line: wsAt('# ぴか', 'ぴかぴか'), say: 'The same shapes work on <b>other roots</b>. ぴか (light): ぴかぴか shiny, ぴかっ a flash, ぴかり a gleam.', run: function (a) {
        a.text('onm-a2-st', jp('ぴか', 'pika', '“light”'));
        a.text('onm-a2-pt', 'Root');
        paint(a, wsAll, 'onm-a2-pk onm-a2-st onm-a2-pt');
      }, wait: 4000 },
      { line: wsAt('まとめ', '語根は絵'), say: 'So read a new word in two parts: the <b>root</b> for the picture, the <b>shape</b> for the timing.', run: function (a) {
        paint(a, wsAll, 'onm-a2-tl onm-a2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Voiced sounds feel heavier ======================= */
  var vcCode = [
    '# 濁音 · the two dots ゛',
    'か→が · さ→ざ · た→だ · は→ば (and ぱ with ゜)',
    'Voiced = heavier, bigger, rougher (重い・大きい・粗い)',
    '',
    '# ペア · pairs',
    'ころころ (small, light) → ごろごろ (big, heavy)',
    'きらきら (soft twinkle) → ぎらぎら (harsh glare)',
    'さらさら (smooth, dry) → ざらざら (rough)',
    'とんとん (light tap) → どんどん (loud banging)',
    'ぽたぽた (small drops) → ぼたぼた (big drops)',
    '',
    '# 注意 · careful',
    'ごろごろ = thunder 雷, lazing at home, a rumbling stomach',
    'Meanings grow: check each word in a 辞書 (dictionary)',
    '',
    '# まとめ',
    '- 点が二つで重くなる · two dots add weight'
  ];
  var vcAt = finder(vcCode, 'voiced');
  /* [plain, reading, voiced, reading, plain ex jp, ro, en, voiced ex jp, ro, en, ball tone] */
  var VC = [
    ['ころころ', 'koro-koro', 'ごろごろ', 'goro-goro', 'ビー玉がころころ転がる。', 'bīdama ga koro-koro korogaru', '“A marble rolls along.”', '大きな岩がごろごろ転がる。', 'ōki na iwa ga goro-goro korogaru', '“A big rock rumbles as it rolls.”', 'amber'],
    ['きらきら', 'kira-kira', 'ぎらぎら', 'gira-gira', '夜空に星がきらきら光る。', 'yozora ni hoshi ga kira-kira hikaru', '“Stars twinkle in the night sky.”', '真夏の太陽がぎらぎら照りつける。', 'manatsu no taiyō ga gira-gira teritsukeru', '“The midsummer sun glares down.”', 'amber'],
    ['さらさら', 'sara-sara', 'ざらざら', 'zara-zara', '洗ったばかりの髪がさらさらだ。', 'aratta bakari no kami ga sara-sara da', '“My freshly washed hair is silky.”', '古い壁がざらざらしている。', 'furui kabe ga zara-zara shite iru', '“The old wall feels rough.”', 'green'],
    ['とんとん', 'ton-ton', 'どんどん', 'don-don', '友だちの肩をとんとんたたく。', 'tomodachi no kata o ton-ton tataku', '“I tap my friend on the shoulder.”', '誰かがドアをどんどんたたいた。', 'dareka ga doa o don-don tataita', '“Someone banged on the door.”', 'blue'],
    ['ぽたぽた', 'pota-pota', 'ぼたぼた', 'bota-bota', '蛇口から水がぽたぽた落ちる。', 'jaguchi kara mizu ga pota-pota ochiru', '“Water drips from the tap.”', '走ったあと、汗がぼたぼた落ちた。', 'hashitta ato, ase ga bota-bota ochita', '“After the run, sweat fell in big drops.”', 'blue']
  ];
  if (VC.length !== 5) throw new Error('voiced: pair data');
  VC.forEach(function (p) { vcAt(p[0] + ' ('); });
  var VC_G = [['“small, light”', '“big, heavy”'], ['“soft twinkle”', '“harsh glare”'], ['“smooth, dry”', '“rough”'], ['“light tap”', '“loud banging”'], ['“small drops”', '“big drops”']];
  if (VC_G.length !== VC.length) throw new Error('voiced: gloss data');
  var VC_KANA = [['か', 'が'], ['さ', 'ざ'], ['た', 'だ'], ['は', 'ば'], ['は', 'ぱ']];
  var VC_GOROGORO = [['雷がごろごろ鳴る。', '“Thunder rumbles.”'], ['休みの日は家でごろごろする。', '“On days off I laze around at home.”'], ['お腹がごろごろする。', '“My stomach is rumbling (upset).”']];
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
    level: 'core', id: 'onm-voiced', title: 'Two Dots Add Weight', pillar: 'Sound Sense', file: 'voiced.md',
    tag: 'Add the voicing marks ゛ and a word gets <b>heavier, bigger or rougher</b>: きらきら twinkles, ぎらぎら glares.',
    code: vcCode.join('\n'),
    html:
      I('onm-a3-st', 160, 12, jp('濁音', 'dakuon', '“voiced sounds: the two dots ゛”'), { w: 480, cls: 'onm-strip red hidden' }) +
      I('onm-a3-kn', 120, 110, '<div class="onm-kana">' + VC_KANA.map(function (k, j) {
        return '<span id="onm-a3-k' + j + '">' + k[0] + '</span>';
      }).join('') + '</div>', { w: 560, cls: 'red hidden' }) +
      I('onm-a3-pl', VC_PL[0], VC_PL[1], '<div class="onm-ball" id="onm-a3-plb"></div><div id="onm-a3-plw"></div><div class="onm-sub">plain · light</div>', { w: 200, cls: 'onm-pan hidden' }) +
      I('onm-a3-pr', VC_PR[0], VC_PR[1], '<div class="onm-ball" id="onm-a3-prb"></div><div id="onm-a3-prw"></div><div class="onm-sub">voiced ゛ · heavy</div>', { w: 200, cls: 'onm-pan hidden' }) +
      I('onm-a3-bm', 180, 240, '<div class="onm-beam"></div>', { w: 440, cls: 'hidden' }) +
      I('onm-a3-pv', 378, 246, '<div class="onm-pivot"></div>', { w: 44, cls: 'hidden' }) +
      I('onm-a3-ex', 40, 292, '<div class="onm-cmp"><div class="blue onm-ex" id="onm-a3-exl"></div><div class="red onm-ex" id="onm-a3-exr"></div></div>', { w: 720, cls: 'hidden' }) +
      I('onm-a3-sum', 60, 64, '<div class="hd">plain → voiced · how heavy it feels</div><div class="onm-tl">' + VC.map(function (p, k) {
        return '<b>' + p[0] + '</b><div class="onm-bar blue" style="--v:30%"><i></i></div><small>' + VC_G[k][0] + '</small><b>' + p[2] + '</b><div class="onm-bar red" style="--v:85%"><i></i></div><small>' + VC_G[k][1] + '</small>';
      }).join('') + '</div>', { w: 680, cls: 'card gray hidden' }) +
      I('onm-a3-gg', 60, 70, '<div class="hd">ごろごろ goro-goro · one word, several pictures</div>' + VC_GOROGORO.map(function (g) {
        return '<div class="onm-ex" style="margin-top:8px">' + jp(g[0], '', g[1]) + '</div>';
      }).join(''), { w: 680, cls: 'card amber hidden' }) +
      moral('onm-a3-moral', 'Two dots add weight: bigger, heavier, rougher'),
    steps: [
      { line: vcAt('濁音', 'か→が'), say: 'The two small dots <b>゛</b> (dakuten) turn か into が, さ into ざ, た into だ, は into ば.', run: function (a) {
        VC_KANA.forEach(function (k, j) { a.text('onm-a3-k' + j, k[0]); });
        a.later(700, function () { VC_KANA.forEach(function (k, j) { a.text('onm-a3-k' + j, k[1]); a.flash('onm-a3-k' + j); }); });
        paint(a, vcAll, 'onm-a3-st onm-a3-kn');
      }, wait: 3800 },
      { line: vcAt('ころころ (', '重い'), say: 'ころころ is a marble; <b>ごろごろ</b> is a big rock. The voiced word is <b>bigger and heavier</b>.', run: function (a) {
        vcPair(a, 0); paint(a, vcAll, vcScale);
      }, wait: 4200 },
      { line: vcAt('きらきら ('), say: 'きらきら is a pleasant twinkle; <b>ぎらぎら</b> is a harsh glare. Voiced often feels <b>less pleasant</b>.', run: function (a) {
        vcPair(a, 1); paint(a, vcAll, vcScale);
      }, wait: 4200 },
      { line: vcAt('さらさら ('), say: 'さらさら is smooth and dry, like clean hair; <b>ざらざら</b> is rough, like an old wall.', run: function (a) {
        vcPair(a, 2); paint(a, vcAll, vcScale);
      }, wait: 4000 },
      { line: vcAt('とんとん ('), say: 'とんとん is a light tap; <b>どんどん</b> is loud banging. Same action, more force.', run: function (a) {
        vcPair(a, 3); paint(a, vcAll, vcScale);
      }, wait: 4000 },
      { line: vcAt('ぽたぽた ('), say: 'The small circle <b>゜</b> gives ぽ: ぽたぽた are small drops from a tap; <b>ぼたぼた</b> are big, heavy drops.', run: function (a) {
        vcPair(a, 4); paint(a, vcAll, vcScale);
      }, wait: 4200 },
      { line: vcAt('ペア', 'ころころ (', 'ぽたぽた ('), say: 'All five pairs follow one rule of thumb: the voiced word is <b>heavier, bigger or rougher</b>.', run: function (a) {
        paint(a, vcAll, 'onm-a3-sum');
      }, wait: 4000 },
      { line: vcAt('注意', 'ごろごろ =', '辞書'), say: 'But meanings <b>grow</b>. ごろごろ is also thunder, lazing at home, and a rumbling stomach. Check each word.', run: function (a) {
        paint(a, vcAll, 'onm-a3-gg');
      }, wait: 4400 },
      { line: vcAt('まとめ', '点が二つ'), say: 'The rule of thumb to keep: <b>two dots add weight</b>. Then learn each word’s own uses.', run: function (a) {
        vcPair(a, 1); paint(a, vcAll, vcScale + ' onm-a3-moral');
        a.hide('onm-a3-ex');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'onm-three-families': {
      facts: [
        ['擬音語 giongo', 'words that copy real sounds: ザーザー, トントン, ガチャン'],
        ['擬声語 giseigo', 'voices of people and animals, a part of 擬音語: ワンワン, ニャー'],
        ['擬態語 gitaigo', 'words for looks, states and manners that make no sound: きらきら, ぐったり'],
        ['擬情語 gijōgo', 'words for feelings inside; many grammars count them as 擬態語: どきどき, いらいら'],
        ['オノマトペ', 'the everyday cover word for all of them, from French onomatopée']
      ],
      pitfalls: [
        'Thinking they are only for children. Adults use them all the time, at work too.',
        'Reading katakana as “sound” and hiragana as “state” every time: it is only a habit.',
        'Translating them word for word into English, where most have no matching word.'
      ],
      uses: [
        'Telling a doctor what kind of pain you have (ずきずき, しくしく).',
        'Reading menus and food packaging (サクサク, もちもち).',
        'Following manga, where sound effects are drawn into the art.'
      ],
      interview: [
        { q: 'What is the difference between 擬音語 and 擬態語?', a: '擬音語 copy a real sound (ザーザー for heavy rain). 擬態語 describe something with no sound: a look, a state or a manner (きらきら for a sparkle).' },
        { q: 'Is どきどき a sound word?', a: 'It began as the sound of a beating heart, but in use it means a feeling: nervous or excited. Most learners treat it as a feeling word (擬情語).' }
      ]
    },
    'onm-word-shapes': {
      facts: [
        ['ABAB', 'reduplication: repeated or continuing action (ころころ, ぴかぴか)'],
        ['ABっ', 'sudden, once, quick finish; usually needs と (ころっと)'],
        ['ABん', 'once, with a resonance or bounce (ころん, ぽん)'],
        ['ABり', 'once, slow or soft, then settled (ころり, ぴかり)'],
        ['AっBり', 'a strong, settled manner (ぐっすり, しっかり); AんBり is a close cousin (のんびり)']
      ],
      pitfalls: [
        'Treating ころころ and ころっ as the same word: one repeats, one is a single quick moment.',
        'Expecting every root to have all four shapes. Many roots use only one or two.',
        'Dropping と after ABっ forms: say ちらっと見る, not ちらっ見る.'
      ],
      uses: [
        'Guessing a new word: find the root, then read the shape.',
        'Choosing the right word in a story: ころっ for a surprise, ころころ for something ongoing.'
      ],
      interview: [
        { q: 'What does the ABAB shape usually add?', a: 'Repetition or continuation: ころころ is a roll that keeps going, とんとん is tapping again and again.' },
        { q: 'Which is more sudden, ころり or ころっ?', a: 'ころっ: the small っ cuts the sound off, so it feels sudden and quick. ころり is slow and soft.' }
      ]
    },
    'onm-voiced': {
      facts: [
        ['濁点 dakuten', 'the two dots ゛ that voice a kana: か → が'],
        ['半濁点 handakuten', 'the small circle ゜ for the p-sounds: は → ぱ'],
        ['きらきら / ぎらぎら', 'a pleasant twinkle / a harsh glare'],
        ['さらさら / ざらざら', 'smooth and dry / rough'],
        ['ころころ / ごろごろ', 'something small rolling / something heavy rolling; also thunder or lazing around']
      ],
      pitfalls: [
        'Assuming every voiced word is negative: どんどん also means “steadily, more and more” (どんどん上手になる).',
        'Assuming every word has a voiced partner with a matching meaning: はらはら and ばらばら mean different things.',
        'Using ぎらぎら for a nice sparkle, such as a ring or the night sky.'
      ],
      uses: [
        'Describing surfaces: さらさらの砂 (fine dry sand) vs ざらざらの紙やすり (rough sandpaper).',
        'Telling how strong a sound was: とんとん (a polite knock) vs どんどん (someone pounding on the door).'
      ],
      interview: [
        { q: 'Why does ぎらぎら sound less pleasant than きらきら?', a: 'Voiced sounds feel heavier and rougher to Japanese ears, so the voiced word is stronger, harsher, often less pleasant.' },
        { q: 'Give two meanings of ごろごろ.', a: 'Something heavy rolling or thunder rumbling (雷がごろごろ鳴る), and lazing around at home (家でごろごろする).' }
      ]
    }
  });
})();

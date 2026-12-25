/* JLPT N2 (original) track — Foundations (level 'core'): formal written style (である体), contrast connectors
 * (〜にもかかわらず・〜ものの), 〜うえで, nominalisation.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by text with `at` (throws if a line is missing). Finder keys are Japanese / symbols,
 * so the Japanese copy keeps them.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or a jump lands on the same picture as live playback.
 * Japanese is shown with a kana reading and an English meaning. Every example sentence is original, written
 * for this track. Unofficial practice; not JLPT material. All names are fictional.
 * CSS: core.css (shared tjlptn2- kit + tjlptn2-core- styles). */
(function () {
  'use strict';
  var I = LL.item;

  /* ---------------- shared stage kit (same in every level file) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var ON = 'tjlptn2-on', DIM = 'tjlptn2-dim';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fail = function (m) { throw new Error('jlpt-n2 ' + m); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) fail(name + ': note line not found: ' + arguments[k]);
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
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* [japanese, kana, english]; kana and english optional */
  var J = function (s) {
    return '<span class="tjlptn2-jp">' + s[0] + '</span>' + (s[1] ? '<span class="tjlptn2-ka">' + s[1] + '</span>' : '') +
      (s[2] ? '<span class="tjlptn2-en">' + s[2] + '</span>' : '');
  };
  var strip = function (id) { return I(id, 90, 12, '', { w: 620, cls: 'tjlptn2-strip purple hidden' }); };
  var FIG = '<svg class="tjlptn2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tjlptn2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="tjlptn2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tjlptn2-eye" cx="27" cy="18.5" r="1.8"/><circle class="tjlptn2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'tjlptn2-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'tjlptn2-hap tjlptn2-sad'); if (m) a.add(id, 'tjlptn2-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'tjlptn2-bub tjlptn2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* ✗ / ✓ pairs: [[bad [jp, kana, en]], [good], why] */
  var pairs = function (P) {
    return P.map(function (p) {
      return '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-no">✗ ' + J(p[0]) + '</div><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(p[1]) + '</div>' +
        '<div class="tjlptn2-why">' + p[2] + '</div></div>';
    }).join('');
  };
  /* fill the gap: Q = [before, after, answer, english, why] */
  var gaps = function (id, Q) {
    return Q.map(function (q, k) {
      return '<div class="tjlptn2-li tjlptn2-q"><span class="tjlptn2-jp">' + q[0] + '<i class="tjlptn2-gap" id="' + id + '-q' + k + '">＿＿</i>' + q[1] +
        '<span class="tjlptn2-why2" id="' + id + '-w' + k + '">' + q[4] + '</span></span><span class="tjlptn2-en">' + q[3] + '</span></div>';
    }).join('');
  };
  var gapsRun = function (a, id, Q, t0, step, after) {
    Q.forEach(function (q, k) { a.text(id + '-q' + k, '＿＿'); a.rm(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    Q.forEach(function (q, k) {
      a.later(t0 + k * step, function () { a.text(id + '-q' + k, q[2]); a.add(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    });
    if (after) a.later(t0 + Q.length * step, after);
  };
  var checkQ = function (Q, name) { if (Q.length !== 3 || Q.some(function (q) { return q.length !== 5 || !q[2]; })) fail(name + ': gap data'); };
  var checkP = function (P, name) { if (!P.length || P.some(function (p) { return p.length !== 3 || p[0].length !== 3 || p[1].length !== 3; })) fail(name + ': pair data'); };

  var S = [];

  /* ======================= 1. である体 · formal written style ======================= */
  var daCode = [
    '# である体 · formal written style',
    'です・ます · polite: talk, letters, email',
    'だ · plain: friends, diaries, chat',
    'である · plain + formal: reports, essays, papers',
    '',
    '# 名詞・な形容詞 · nouns and な-adjectives',
    '〜です → 〜である',
    '〜ではありません → 〜ではない',
    '〜でした → 〜であった',
    '〜でしょう → 〜であろう',
    '',
    '# 動詞・い形容詞 · verbs and い-adjectives',
    '増えます → 増える · 高いです → 高い',
    '✗ 高いである · no である after an い-adjective',
    '',
    '# 書き換え · rewriting a paragraph',
    '難しいでしょう → 難しいだろう',
    '',
    '# 一つの文章に一つの文体 · one text, one style',
    'でも → しかし · ですが → だが',
    '〜ではないでしょうか → 〜ではないだろうか',
    '',
    '# 練習 · fill the gap'
  ];
  var daAt = finder(daCode, 'n2-dearu');
  /* the three registers: key, name, kana, gloss, sentence, kana, where used, tone, note key */
  var DA_R = [
    ['masu', 'です・ます体', 'ですますたい', 'polite', 'これは大きな問題です。', 'これはおおきなもんだいです。', 'talk · letters · email', 'blue', 'です・ます ·'],
    ['da', 'だ体', 'だたい', 'plain', 'これは大きな問題だ。', 'これはおおきなもんだいだ。', 'friends · diaries · chat', 'green', 'だ · plain'],
    ['dearu', 'である体', 'であるたい', 'plain + formal', 'これは大きな問題である。', 'これはおおきなもんだいである。', 'reports · essays · papers · editorials', 'purple', 'である · plain']
  ];
  DA_R.forEach(function (r) { daAt(r[8]); });
  /* noun / な-adjective conversions: polite, formal, example */
  var DA_C = [
    ['〜です', '〜である', '問題です → 問題である'],
    ['〜ではありません', '〜ではない', '簡単ではありません → 簡単ではない'],
    ['〜でした', '〜であった', '畑でした → 畑であった'],
    ['〜でしょう', '〜であろう', '課題でしょう → 課題であろう']
  ];
  DA_C.forEach(function (c) { daAt(c[0] + ' → ' + c[1]); if (c[2].indexOf(c[1].slice(1)) < 0) fail('n2-dearu: conversion data'); });
  /* the paragraph: [polite sentence, formal sentence] — the changed endings are marked */
  var DA_P = [
    ['在宅勤務は便利<mark>です</mark>。', '在宅勤務は便利<mark>である</mark>。'],
    ['しかし、問題も<mark>あります</mark>。', 'しかし、問題も<mark>ある</mark>。'],
    ['特に、新人の教育は難しい<mark>でしょう</mark>。', '特に、新人の教育は難しい<mark>だろう</mark>。']
  ];
  if (DA_P.length !== 3 || DA_P.some(function (p) { return p[0].split('<mark>')[0] !== p[1].split('<mark>')[0]; })) fail('n2-dearu: paragraph data');
  var DA_PR = [
    [['この方法は効果的である。でも、費用が高いです。', 'このほうほうはこうかてきである。でも、ひようがたかいです。', 'two styles in one text'],
      ['この方法は効果的である。しかし、費用が高い。', 'このほうほうはこうかてきである。しかし、ひようがたかい。', 'one style, and しかし instead of でも'],
      'Never mix です・ます with である; use written connectors (しかし, だが)'],
    [['この案は現実的ではないでしょうか。', 'このあんはげんじつてきではないでしょうか。', 'a polite question inside a である essay'],
      ['この案は現実的ではないだろうか。', 'このあんはげんじつてきではないだろうか。', 'the same question in plain written style'],
      'A soft claim in an essay: 〜ではないだろうか']
  ];
  checkP(DA_PR, 'n2-dearu');
  var DA_Q = [
    ['失敗は成功への第一歩', '。', 'である', 'Failure is the first step to success.', 'noun + である'],
    ['その計画は現実的では', '。', 'ない', 'That plan is not realistic.', 'ではありません → ではない'],
    ['五十年前、この駅前は一面の畑', '。', 'であった', 'Fifty years ago, the area by this station was all fields.', 'でした → であった']
  ];
  checkQ(DA_Q, 'n2-dearu');
  var DA_ALL = ['tjlptn2-core-d-st', 'tjlptn2-core-d-r0', 'tjlptn2-core-d-r1', 'tjlptn2-core-d-r2', 'tjlptn2-core-d-tb', 'tjlptn2-core-d-vb',
    'tjlptn2-core-d-pa', 'tjlptn2-core-d-ar', 'tjlptn2-core-d-mn', 'tjlptn2-core-d-dc', 'tjlptn2-core-d-rl', 'tjlptn2-core-d-pb', 'tjlptn2-core-d-pr', 'tjlptn2-core-d-ch', 'tjlptn2-core-d-moral'];
  var daReg = function (a, focus) {
    DA_R.forEach(function (r, k) {
      var id = 'tjlptn2-core-d-r' + k;
      a.rm(id, ON + ' ' + DIM);
      if (focus) a.add(id, r[0] === focus ? ON : DIM);
    });
  };
  var daPara = function (a, formal) {
    DA_P.forEach(function (p, k) { a.text('tjlptn2-core-d-pb' + k, formal > k ? p[1] : p[0]); });
  };
  S.push({
    level: 'core', id: 'n2-dearu', title: 'Formal Written Style: である体', pillar: 'Style', file: 'n2-dearu.md',
    tag: 'Reports, essays and newspapers use the plain-formal <b>である</b> style. Learn to convert to it and never mix it with です・ます.',
    code: daCode.join('\n'),
    html: strip('tjlptn2-core-d-st') +
      DA_R.map(function (r, k) {
        return I('tjlptn2-core-d-r' + k, 20 + k * 260, 70, '<div class="hd">' + r[1] + ' · ' + r[3] + '</div>' + J([r[4], r[5]]) +
          '<div class="tjlptn2-core-use">' + r[6] + '</div>', { w: 240, cls: 'card ' + r[7] + ' tjlptn2-box tjlptn2-hl tjlptn2-core-reg hidden' });
      }).join('') +
      I('tjlptn2-core-d-mn', 200, 250, '= the same meaning: “This is a big problem.” · only the ending changes', { w: 400, cls: 'tjlptn2-tag gray hidden' }) +
      I('tjlptn2-core-d-dc', 60, 300, '<div class="hd">where である lives</div><div class="tjlptn2-chips">' +
        [['報告書', 'reports'], ['論文', 'papers, theses'], ['社説', 'editorials'], ['小論文', 'essays'], ['白書', 'white papers']].map(function (d) {
          return '<span class="chip purple"><b>' + d[0] + '</b> ' + d[1] + '</span>';
        }).join('') + '</div>', { w: 680, cls: 'card purple hidden' }) +
      I('tjlptn2-core-d-rl', 60, 250, '<div class="hd">what changed</div><div class="tjlptn2-chips">' +
        '<span class="chip purple"><b>です → である</b> after a な-adjective</span><span class="chip purple"><b>あります → ある</b> verb: plain form</span>' +
        '<span class="chip purple"><b>でしょう → だろう</b> after an い-adjective</span></div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-core-d-tb', 60, 66, '<div class="hd">nouns · な-adjectives: polite → formal written</div><div class="tjlptn2-grid" style="grid-template-columns: 170px 150px 1fr">' +
        '<div class="tjlptn2-th">polite</div><div class="tjlptn2-th">である style</div><div class="tjlptn2-th">example</div>' +
        DA_C.map(function (c, k) {
          return '<div class="tjlptn2-c blue" id="tjlptn2-core-d-c' + k + 'a"><b>' + c[0] + '</b></div><div class="tjlptn2-c purple" id="tjlptn2-core-d-c' + k + 'b"><b>' + c[1] + '</b></div><div><b>' + c[2] + '</b></div>';
        }).join('') + '</div><div class="tjlptn2-note">である replaces only <b>です</b> after a noun or な-adjective.</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-core-d-vb', 120, 90, '<div class="hd">verbs · い-adjectives: just use the plain form</div>' +
        '<div class="tjlptn2-li tjlptn2-yes">✓ ' + J(['人口が増え<mark>ます</mark>。 → 人口が増え<mark>る</mark>。', 'じんこうがふえます → じんこうがふえる', 'The population is growing.']) + '</div>' +
        '<div class="tjlptn2-li tjlptn2-no">✗ ' + J(['費用が高い<mark>である</mark>。 → ✓ 費用が高い。', 'ひようがたかい', 'no である after an い-adjective']) + '</div>', { w: 560, cls: 'card green hidden' }) +
      I('tjlptn2-core-d-pa', 20, 70, '<div class="hd">です・ます · polite</div>' + DA_P.map(function (p) { return '<span class="tjlptn2-jp">' + p[0] + '</span>'; }).join(''), { w: 340, cls: 'card blue tjlptn2-core-doc hidden' }) +
      I('tjlptn2-core-d-ar', 370, 140, '→', { w: 60, cls: 'tjlptn2-core-arrow hidden' }) +
      I('tjlptn2-core-d-pb', 440, 70, '<div class="hd">である · formal written</div>' + DA_P.map(function (p, k) { return '<span class="tjlptn2-jp" id="tjlptn2-core-d-pb' + k + '">' + p[0] + '</span>'; }).join(''), { w: 340, cls: 'card purple tjlptn2-core-doc hidden' }) +
      I('tjlptn2-core-d-pr', 20, 66, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(DA_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-core-d-ch', 60, 66, '<div class="hd">fill the gap · write it in である style</div>' + gaps('tjlptn2-core-d', DA_Q), { w: 680, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-d-moral', 'One text, one style: である for reports and essays, です・ます for people'),
    steps: [
      { line: daAt('# である体', 'です・ます ·', 'だ · plain', 'である · plain'), say: 'Japanese has three everyday styles. The same sentence, “This is a big problem”, ends differently in each one.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['文体', 'ぶんたい', 'three styles, one meaning']));
        daReg(a, null); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-r0 tjlptn2-core-d-r1 tjlptn2-core-d-r2 tjlptn2-core-d-mn');
      }, wait: 3800 },
      { line: daAt('である · plain'), say: '<b>である</b> is plain like だ but sounds formal and neutral. N2 reading passages — essays, reports, editorials — are written in it.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['である体', 'であるたい', 'the written style of N2 reading']));
        daReg(a, 'dearu'); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-r0 tjlptn2-core-d-r1 tjlptn2-core-d-r2 tjlptn2-core-d-dc');
        a.flash('tjlptn2-core-d-r2');
      }, wait: 4000 },
      { line: daAt('# 名詞・な形容詞', '〜です → 〜である', '〜ではありません', '〜でした', '〜でしょう'), say: 'After a <b>noun</b> or <b>な-adjective</b>, です becomes である, ではありません becomes ではない, でした becomes であった and でしょう becomes であろう.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['変換', 'へんかん', 'converting nouns and な-adjectives']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-tb');
        DA_C.forEach(function (c, k) { a.rm('tjlptn2-core-d-c' + k + 'b', ON); });
        DA_C.forEach(function (c, k) { a.later(400 + k * 450, function () { a.add('tjlptn2-core-d-c' + k + 'b', ON); }); });
      }, wait: 4600 },
      { line: daAt('# 動詞・い形容詞', '増えます', '✗ 高いである'), say: 'Verbs and い-adjectives need no である: just drop ます or です. 高いである is a common learner mistake.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['動詞・い形容詞', 'どうし・いけいようし', 'verbs and い-adjectives']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-vb');
        a.later(500, function () { a.flash('tjlptn2-core-d-vb', 'shake'); });
      }, wait: 4200 },
      { line: daAt('# 書き換え'), say: 'Here is a short polite paragraph about working from home. To put it in a report, every sentence ending must change.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['書き換え', 'かきかえ', 'rewrite the paragraph']));
        daPara(a, 0); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-pa');
      }, wait: 3600 },
      { line: daAt('# 書き換え', '難しいでしょう'), say: 'です → <b>である</b>, あります → <b>ある</b>, and after an い-adjective でしょう → <b>だろう</b>. The content stays the same; only the endings move.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['書き換え', 'かきかえ', 'polite → formal written']));
        daPara(a, 0); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-pa tjlptn2-core-d-ar tjlptn2-core-d-pb');
        a.later(500 + DA_P.length * 650, function () { a.show('tjlptn2-core-d-rl'); });
        DA_P.forEach(function (p, k) { a.later(500 + k * 650, function () { a.set('tjlptn2-core-d-pb' + k, p[1]); }); });
      }, wait: 4800 },
      { line: daAt('# 一つの文章', 'でも → しかし', '〜ではないでしょうか'), say: 'The rule examiners love: <b>one text, one style</b>. Use written connectors too — しかし, だが — and 〜ではないだろうか for a soft claim.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['文体を混ぜない', 'ぶんたいをまぜない', 'don’t mix styles']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-pr');
        a.flash('tjlptn2-core-d-pr', 'shake');
      }, wait: 4600 },
      { line: daAt('# 練習'), say: 'Your turn: put each sentence into である style. Look at the word before the gap first.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-ch');
        gapsRun(a, 'tjlptn2-core-d', DA_Q, 1000, 800);
      }, wait: 4800 },
      { line: daAt('# である体', '# 一つの文章'), say: 'In short: である after nouns and な-adjectives, plain forms elsewhere, and keep one style from the first line to the last.', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['まとめ', 'まとめ', 'takeaway']));
        daReg(a, 'dearu'); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-r0 tjlptn2-core-d-r1 tjlptn2-core-d-r2 tjlptn2-core-d-dc tjlptn2-core-d-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. 〜にもかかわらず · 〜ものの ======================= */
  var ctCode = [
    '# 逆接 · contrast: A, but B',
    'にもかかわらず · despite A (formal; B is a surprise)',
    'ものの · A is true, but B falls short',
    'のに · even though (spoken, with feeling)',
    '',
    '# 接続 · how they connect',
    'V・い形容詞 普通形 + にもかかわらず / ものの',
    'N・な形容詞 (である) + にもかかわらず',
    'な形容詞 + な / N + である + ものの',
    '',
    '# 使い分け · choosing',
    '→ にもかかわらず: B is unexpected, often criticism',
    '→ ものの: A is admitted, then a limit',
    '→ のに: my own disappointment',
    '',
    '# 注意 · limits',
    '✗ 依頼・命令 · no request or order after them',
    '✗ 予想どおり · B must go against the expectation',
    '',
    '# 練習 · fill the gap'
  ];
  var ctAt = finder(ctCode, 'n2-contrast');
  /* examples: A, joint, B, expectation that B breaks, tone */
  var CT_X = {
    intro: { a: ['大雨', 'おおあめ', 'heavy rain'], j: ['？', '？'], b: ['試合は予定どおり行われた', 'しあいはよていどおりおこなわれた', 'the match went ahead as planned'], e: '中止', en: 'You would expect: cancelled', t: 'gray' },
    k1: { a: ['大雨', 'おおあめ', 'heavy rain'], j: ['にもかかわらず', 'despite'], b: ['試合は予定どおり行われた', 'しあいはよていどおりおこなわれた', 'the match went ahead as planned'], e: '中止', en: 'You would expect: cancelled', t: 'purple',
      full: 'Despite the heavy rain, the match went ahead as planned.' },
    k2: { a: ['何度も注意した', 'なんどもちゅういした', 'I warned him many times'], j: ['にもかかわらず', 'despite'], b: ['彼は同じミスを繰り返した', 'かれはおなじミスをくりかえした', 'he made the same mistake again'], e: 'もうしない', en: 'You would expect: he stops', t: 'purple',
      full: 'Even though I warned him many times, he made the same mistake again.' },
    k3: { a: ['新しいシステムを導入した', 'あたらしいシステムをどうにゅうした', 'we introduced a new system'], j: ['ものの', 'although'], b: ['使いこなせる人はまだ少ない', 'つかいこなせるひとはまだすくない', 'few people can use it well yet'], e: 'みんな使える', en: 'You would hope: everyone uses it', t: 'blue',
      full: 'We did introduce a new system, but few people can use it well yet.' },
    k4: { a: ['頭では分かっている', 'あたまではわかっている', 'I understand it in my head'], j: ['ものの', 'although'], b: ['なかなか実行できない', 'なかなかじっこうできない', 'I just can’t put it into practice'], e: 'すぐできる', en: 'You would hope: I can do it', t: 'blue',
      full: 'I understand it in my head, but I just can’t put it into practice.' }
  };
  var ctFull = function (x) { return [x.a[0] + x.j[0] + '、' + x.b[0] + '。', x.a[1] + x.j[0] + '、' + x.b[1] + '。', x.full]; };
  Object.keys(CT_X).forEach(function (k) { var x = CT_X[k]; if (!x.a[2] || !x.b[2] || (k !== 'intro' && !x.full)) fail('n2-contrast: example data'); });
  var CT_F = [
    ['verb', '注意した', '注意したにもかかわらず', '注意したものの'],
    ['い-adj', '高い', '高いにもかかわらず', '高いものの'],
    ['な-adj', '不便', '不便(である)にもかかわらず', '不便なものの'],
    ['noun', '休日', '休日(である)にもかかわらず', '休日であるものの']
  ];
  if (CT_F.some(function (f) { return f[2].indexOf(f[1]) !== 0 || f[3].indexOf(f[1]) !== 0; })) fail('n2-contrast: form data');
  /* the three “but” words: word, feel, example [jp, kana, en], tone */
  var CT_C = [
    ['のに', 'my feeling · spoken', ['せっかく作ったのに、誰も食べてくれなかった。', 'せっかくつくったのに、だれもたべてくれなかった。', 'I made it specially, and nobody ate it.'], 'amber'],
    ['にもかかわらず', 'fact + surprise · formal', ['平日にもかかわらず、店は混んでいた。', 'へいじつにもかかわらず、みせはこんでいた。', 'It was a weekday, yet the shop was crowded.'], 'purple'],
    ['ものの', 'admit A · then a limit', ['免許は取ったものの、まだ運転に自信がない。', 'めんきょはとったものの、まだうんてんにじしんがない。', 'I got my licence, but I’m not confident driving yet.'], 'blue']
  ];
  var CT_PR = [
    [['難しいものの、やってみてください。', 'むずかしいものの、やってみてください。', 'a request after ものの'],
      ['難しいかもしれませんが、やってみてください。', 'むずかしいかもしれませんが、やってみてください。', 'が / けれど before a request'],
      'No request or order after にもかかわらず or ものの'],
    [['雨にもかかわらず、傘を持って出かけた。', 'あめにもかかわらず、かさをもってでかけた。', 'rain → umbrella is what you expect'],
      ['雨にもかかわらず、傘を持たずに出かけた。', 'あめにもかかわらず、かさをもたずにでかけた。', 'B goes against the expectation'],
      'にもかかわらず needs a real surprise in B']
  ];
  checkP(CT_PR, 'n2-contrast');
  var CT_Q = [
    ['休日', '、オフィスには多くの社員がいた。', 'にもかかわらず', 'Even though it was a holiday, many staff were in the office.', 'fact + surprise'],
    ['ジムの会員にはなった', '、まだ一度も行っていない。', 'ものの', 'I did join the gym, but I haven’t gone once.', 'admit A, then a limit'],
    ['せっかく手伝ってあげた', '、お礼も言われなかった。', 'のに', 'I went out of my way to help, and didn’t even get a thank-you.', 'my disappointment']
  ];
  checkQ(CT_Q, 'n2-contrast');
  var CT_ALL = ['tjlptn2-core-c-st', 'tjlptn2-core-c-a', 'tjlptn2-core-c-j', 'tjlptn2-core-c-b', 'tjlptn2-core-c-ex', 'tjlptn2-core-c-bu', 'tjlptn2-core-c-fg',
    'tjlptn2-core-c-tb', 'tjlptn2-core-c-c0', 'tjlptn2-core-c-c1', 'tjlptn2-core-c-c2', 'tjlptn2-core-c-pr', 'tjlptn2-core-c-ch', 'tjlptn2-core-c-moral'];
  var ctShow = function (a, key, head, m) {
    var x = CT_X[key];
    a.text('tjlptn2-core-c-st', J(head));
    a.text('tjlptn2-core-c-a', '<div class="hd">A · fact</div>' + J(x.a));
    a.text('tjlptn2-core-c-b', '<div class="hd">B · what happened</div>' + J(x.b));
    a.text('tjlptn2-core-c-j', '<b>' + x.j[0] + '</b><small>' + x.j[1] + '</small>');
    tone(a, 'tjlptn2-core-c-j', x.t);
    a.text('tjlptn2-core-c-ex', '<s>' + x.e + '</s> · ' + x.en);
    a.text('tjlptn2-core-c-bu', key === 'intro' ? J([x.a[0] + '＿＿、' + x.b[0] + '。', '', 'How do you join a fact to a result nobody expected?']) : J(ctFull(x)));
    paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-a tjlptn2-core-c-j tjlptn2-core-c-b tjlptn2-core-c-ex tjlptn2-core-c-bu tjlptn2-core-c-fg');
    mood(a, 'tjlptn2-core-c-fg', m || null);
    a.flash('tjlptn2-core-c-j');
  };
  S.push({
    level: 'core', id: 'n2-contrast', title: 'Despite and Although: 〜にもかかわらず · 〜ものの', pillar: 'Grammar', file: 'n2-contrast.md',
    tag: 'Two written “but” connectors: <b>にもかかわらず</b> (despite — B is a surprise) and <b>ものの</b> (A is true, but B falls short).',
    code: ctCode.join('\n'),
    html: strip('tjlptn2-core-c-st') +
      I('tjlptn2-core-c-a', 24, 70, '', { w: 290, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-c-j', 326, 92, '', { w: 148, cls: 'tjlptn2-conn gray hidden' }) +
      I('tjlptn2-core-c-b', 486, 70, '', { w: 290, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-core-c-ex', 486, 184, '', { w: 290, cls: 'tjlptn2-tag red tjlptn2-core-exp hidden' }) +
      bub('tjlptn2-core-c-bu', 130, 236, 640, 'bl', 'purple') +
      fig('tjlptn2-core-c-fg', 40, 300, 'Mori', 'team leader', 'purple') +
      I('tjlptn2-core-c-tb', 60, 66, '<div class="hd">how they connect</div><div class="tjlptn2-grid" style="grid-template-columns: 120px 1fr 1fr">' +
        '<div class="tjlptn2-th">word type</div><div class="tjlptn2-th purple">+ にもかかわらず</div><div class="tjlptn2-th blue">+ ものの</div>' +
        CT_F.map(function (f, k) {
          return '<div id="tjlptn2-core-c-f' + k + '"><b>' + f[1] + '</b><small>' + f[0] + '</small></div><div class="tjlptn2-c purple"><b>' + f[2] + '</b></div><div class="tjlptn2-c blue"><b>' + f[3] + '</b></div>';
        }).join('') + '</div><div class="tjlptn2-note">Nouns and な-adjectives: にもかかわらず can take である; ものの needs <b>な</b> or <b>である</b>.</div>', { w: 680, cls: 'card gray hidden' }) +
      CT_C.map(function (c, k) {
        return I('tjlptn2-core-c-c' + k, 20 + k * 260, 70, '<div class="hd">' + c[0] + '</div><div class="tjlptn2-note" style="margin:0 0 6px">' + c[1] + '</div>' + J(c[2]),
          { w: 240, cls: 'card ' + c[3] + ' tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-core-c-pr', 20, 66, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(CT_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-core-c-ch', 40, 66, '<div class="hd">fill the gap · にもかかわらず, ものの or のに?</div>' + gaps('tjlptn2-core-c', CT_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-c-moral', 'にもかかわらず = despite (a surprise) · ものの = yes, but … (a limit)'),
    steps: [
      { line: ctAt('# 逆接'), say: 'Both words join a fact <b>A</b> to a result <b>B</b> that goes against what you would expect from A.', run: function (a) {
        ctShow(a, 'intro', ['逆接', 'ぎゃくせつ', 'A, but (unexpectedly) B']);
      }, wait: 3800 },
      { line: ctAt('にもかかわらず ·'), say: '<b>にもかかわらず</b> = “despite”. It is formal, and B is a surprise: heavy rain, yet the match was played.', run: function (a) {
        ctShow(a, 'k1', ['〜にもかかわらず', 'にもかかわらず', 'despite …']);
      }, wait: 4000 },
      { line: ctAt('にもかかわらず ·', '→ にもかかわらず'), say: 'It often carries <b>criticism</b>: “even though I warned him many times …”. The writer is not happy about B.', run: function (a) {
        ctShow(a, 'k2', ['〜にもかかわらず', 'にもかかわらず', 'despite … (criticism)'], 'sad');
      }, wait: 4000 },
      { line: ctAt('ものの ·'), say: '<b>ものの</b> first <b>admits</b> that A is true, then adds a limit: yes, we introduced the system, but few can use it yet.', run: function (a) {
        ctShow(a, 'k3', ['〜ものの', 'ものの', 'although … (but in reality)']);
      }, wait: 4000 },
      { line: ctAt('ものの ·', '→ ものの'), say: 'Another one: “I understand it in my head, but …”. ものの is perfect when reality falls short of A.', run: function (a) {
        ctShow(a, 'k4', ['〜ものの', 'ものの', 'A is true, but …']);
      }, wait: 3800 },
      { line: ctAt('# 接続', 'V・い形容詞', 'N・な形容詞 (である)', 'な形容詞 + な'), say: 'Verbs and い-adjectives join in plain form. Nouns and な-adjectives can take <b>である</b>; ものの needs な or である.', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['接続', 'せつぞく', 'how they connect']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-tb');
        CT_F.forEach(function (f, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-core-c-f' + k); }); });
      }, wait: 4400 },
      { line: ctAt('# 使い分け', '→ にもかかわらず', '→ ものの', '→ のに'), say: 'Compare with everyday <b>のに</b>: it carries <b>my feeling</b> (disappointment). にもかかわらず states a surprising fact; ものの admits, then limits.', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['使い分け', 'つかいわけ', 'three ways to say “but”']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-c0 tjlptn2-core-c-c1 tjlptn2-core-c-c2');
        a.rm('tjlptn2-core-c-c0 tjlptn2-core-c-c1 tjlptn2-core-c-c2', ON);
        [0, 1, 2].forEach(function (k) { a.later(300 + k * 700, function () { a.add('tjlptn2-core-c-c' + k, ON); }); });
      }, wait: 4800 },
      { line: ctAt('# 注意', '✗ 依頼', '✗ 予想どおり'), say: 'Two limits: <b>no request or order</b> after them, and B must really go <b>against</b> the expectation.', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['注意', 'ちゅうい', 'two traps']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-pr');
        a.flash('tjlptn2-core-c-pr', 'shake');
      }, wait: 4600 },
      { line: ctAt('# 練習'), say: 'Choose for each gap: a surprising fact, an admission with a limit, or my own disappointment.', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-ch');
        gapsRun(a, 'tjlptn2-core-c', CT_Q, 1000, 800, function () { a.show('tjlptn2-core-c-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 3. 〜うえで ======================= */
  var ueCode = [
    '# 〜うえで (上で) · three uses',
    '① V-た + うえで · after doing A, then B',
    '② V-辞書形 / N の + うえで · when doing A, for A',
    '③ N の + 上では · in terms of, on paper',
    '',
    '# ① 手順 · A is a careful first step',
    '確認したうえで · after checking',
    'てから = plain order · うえで = A is required',
    '',
    '# ② 場面 · B matters for A',
    '働くうえで · when working',
    '',
    '# ③ 観点 · a point of view',
    'データの上では · according to the data',
    '',
    '# 注意 · the verb form decides the meaning',
    '',
    '# 練習 · fill the gap'
  ];
  var ueAt = finder(ueCode, 'n2-uede');
  /* timeline examples: A (dictionary form), joint, B, full sentence [jp, kana, en] */
  var UE_T = {
    u1: { a: ['内容をよく確認する', 'ないようをよくかくにんする', 'check the contents carefully'], j: 'したうえで', b: ['サインしてください', 'サインしてください', 'please sign'],
      s: ['内容をよく確認したうえで、サインしてください。', 'ないようをよくかくにんしたうえで、サインしてください。', 'Please sign after checking the contents carefully.'] },
    u2: { a: ['家族と相談する', 'かぞくとそうだんする', 'talk it over with my family'], j: 'したうえで', b: ['お返事いたします', 'おへんじいたします', 'I will give you my answer'],
      s: ['家族と相談したうえで、お返事いたします。', 'かぞくとそうだんしたうえで、おへんじいたします。', 'I will give you my answer after talking it over with my family.'] }
  };
  Object.keys(UE_T).forEach(function (k) { var x = UE_T[k]; if (x.s[0].indexOf(x.j) < 0 || x.s[0].indexOf(x.b[0]) < 0) fail('n2-uede: timeline data'); });
  var UE_F = {
    u3: { a: ['外国で働く', 'がいこくではたらく', 'working abroad'], b: ['一番大切なのは健康だ', 'いちばんたいせつなのはけんこうだ', 'health matters most'],
      s: ['外国で働くうえで、一番大切なのは健康だ。', 'がいこくではたらくうえで、いちばんたいせつなのはけんこうだ。', 'When you work abroad, the most important thing is your health.'] },
    u4: { a: ['チームで仕事をする', 'チームでしごとをする', 'working in a team'], b: ['情報共有は欠かせない', 'じょうほうきょうゆうはかかせない', 'sharing information is essential'],
      s: ['チームで仕事をするうえで、情報共有は欠かせない。', 'チームでしごとをするうえで、じょうほうきょうゆうはかかせない。', 'When you work in a team, sharing information is essential.'] }
  };
  Object.keys(UE_F).forEach(function (k) { var x = UE_F[k]; if (x.s[0].indexOf(x.a[0] + 'うえで') !== 0) fail('n2-uede: frame data'); });
  var UE_PR = [
    [['確認するうえで、サインしてください。', 'かくにんするうえで、サインしてください。', 'dictionary form = “when / for checking”'],
      ['確認したうえで、サインしてください。', 'かくにんしたうえで、サインしてください。', 'た-form = after checking'],
      'A comes first, then B → V-た + うえで'],
    [['外国で働いたうえで、健康が一番大切だ。', 'がいこくではたらいたうえで、けんこうがいちばんたいせつだ。', '“after working abroad, health matters”?'],
      ['外国で働くうえで、健康が一番大切だ。', 'がいこくではたらくうえで、けんこうがいちばんたいせつだ。', 'when working abroad'],
      'A general situation → dictionary form + うえで']
  ];
  checkP(UE_PR, 'n2-uede');
  var UE_Q = [
    ['上司の許可を', 'うえで、資料を社外に送ってください。', '得た', 'Send the files outside the company after you get your manager’s OK.', '① after → た-form'],
    ['留学先を', 'うえで、費用は大切な条件だ。', '選ぶ', 'Cost is an important factor when choosing where to study abroad.', '② when → dictionary form'],
    ['', '上では問題ないが、印象はよくない。', '法律の', 'Legally it is fine, but it doesn’t look good.', '③ viewpoint → N の上では']
  ];
  checkQ(UE_Q, 'n2-uede');
  var UE_ALL = ['tjlptn2-core-u-st', 'tjlptn2-core-u-m', 'tjlptn2-core-u-a', 'tjlptn2-core-u-g', 'tjlptn2-core-u-b', 'tjlptn2-core-u-s', 'tjlptn2-core-u-cmp',
    'tjlptn2-core-u-fr', 'tjlptn2-core-u-l0', 'tjlptn2-core-u-l1', 'tjlptn2-core-u-pr', 'tjlptn2-core-u-ch', 'tjlptn2-core-u-moral'];
  var UE_M = [['①', 'V-た + うえで', 'after A, then B', 'blue'], ['②', 'V-dict. / N の + うえで', 'when doing A', 'green'], ['③', 'N の + 上では', 'in terms of', 'amber']];
  var ueMeans = function (a, k) {
    UE_M.forEach(function (m, j) { a.rm('tjlptn2-core-u-m' + j, ON + ' ' + DIM); if (k >= 0) a.add('tjlptn2-core-u-m' + j, j === k ? ON : DIM); });
  };
  var ueLine = function (a, key, head) {
    var x = UE_T[key];
    a.text('tjlptn2-core-u-st', J(head));
    a.text('tjlptn2-core-u-a', '<div class="hd">A · first</div>' + J(x.a));
    a.text('tjlptn2-core-u-g', '<b>' + x.j + '</b><small>A done ✓ → then B</small>');
    a.text('tjlptn2-core-u-b', '<div class="hd">B · then</div>' + J(x.b));
    a.text('tjlptn2-core-u-s', J(x.s));
    ueMeans(a, 0);
    paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-a tjlptn2-core-u-g tjlptn2-core-u-b tjlptn2-core-u-s');
    tone(a, 'tjlptn2-core-u-a', 'gray');
    a.later(700, function () { tone(a, 'tjlptn2-core-u-a', 'green'); a.flash('tjlptn2-core-u-g'); });
  };
  var ueFrame = function (a, key, head) {
    var x = UE_F[key];
    a.text('tjlptn2-core-u-st', J(head));
    a.text('tjlptn2-core-u-fr', '<div class="hd">A · the situation: ' + x.a[0] + 'うえで</div>' + J(['', x.a[1] + 'うえで', x.a[2]]) +
      '<div class="card green tjlptn2-box tjlptn2-core-in"><div class="hd">B · what matters inside it</div>' + J(x.b) + '</div>');
    a.text('tjlptn2-core-u-s', J(x.s));
    ueMeans(a, 1);
    paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-fr tjlptn2-core-u-s');
  };
  S.push({
    level: 'core', id: 'n2-uede', title: 'After, When and In Terms Of: 〜うえで', pillar: 'Grammar', file: 'n2-uede.md',
    tag: 'One word, three uses: <b>V-た + うえで</b> (after A), <b>V-dict. + うえで</b> (when doing A) and <b>N の上では</b> (in terms of).',
    code: ueCode.join('\n'),
    html: strip('tjlptn2-core-u-st') +
      I('tjlptn2-core-u-m', 40, 62, '<div class="tjlptn2-chips">' + UE_M.map(function (m, k) {
        return '<span class="chip ' + m[3] + '" id="tjlptn2-core-u-m' + k + '"><b>' + m[0] + ' ' + m[1] + '</b> ' + m[2] + '</span>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('tjlptn2-core-u-a', 30, 116, '', { w: 270, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-g', 320, 134, '', { w: 160, cls: 'tjlptn2-conn blue tjlptn2-core-gate hidden' }) +
      I('tjlptn2-core-u-b', 500, 116, '', { w: 270, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-s', 80, 304, '', { w: 640, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-cmp', 60, 116, '<div class="hd">てから vs したうえで</div>' +
        '<div class="tjlptn2-li">' + J(['手を洗ってから、食べる。', 'てをあらってから、たべる。', 'Wash your hands, then eat. (plain order)']) + '</div>' +
        '<div class="tjlptn2-li" style="--c: var(--blue)">' + J(['契約内容を理解したうえで、申し込む。', 'けいやくないようをりかいしたうえで、もうしこむ。', 'Apply only once you understand the contract. (A is a required step)']) + '</div>', { w: 680, cls: 'card blue hidden' }) +
      I('tjlptn2-core-u-fr', 80, 116, '', { w: 640, cls: 'card gray tjlptn2-box tjlptn2-core-frame hidden' }) +
      I('tjlptn2-core-u-l0', 40, 116, '<div class="hd">データの上では · by the data</div>' + J(['売り上げは順調だ', 'うりあげはじゅんちょうだ', 'sales look fine']), { w: 340, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-l1', 420, 116, '<div class="hd">現場では · on site</div>' + J(['人手が足りない', 'ひとでがたりない', 'there aren’t enough people']), { w: 340, cls: 'card red tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-pr', 20, 62, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(UE_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-core-u-ch', 40, 62, '<div class="hd">fill the gap · which form before うえで?</div>' + gaps('tjlptn2-core-u', UE_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-u-moral', 'た + うえで = after A · dictionary form + うえで = when doing A'),
    steps: [
      { line: ueAt('# 〜うえで', '①', '②', '③'), say: '<b>うえで</b> (上で) has three uses, and the form before it tells you which one you are reading.', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['〜うえで', 'うえで', 'three uses']));
        ueMeans(a, -1);
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m');
        UE_M.forEach(function (m, k) { a.later(300 + k * 400, function () { a.flash('tjlptn2-core-u-m' + k); }); });
      }, wait: 3600 },
      { line: ueAt('① V-た', '# ① 手順', '確認したうえで'), say: '① <b>V-た + うえで</b>: do A first, carefully, and <b>only then</b> B. Contracts and forms love it.', run: function (a) {
        ueLine(a, 'u1', ['① 〜たうえで', 'たうえで', 'after doing A']);
      }, wait: 4200 },
      { line: ueAt('① V-た', '# ① 手順'), say: 'In business it sounds careful and responsible: “I will answer <b>after</b> talking it over with my family.”', run: function (a) {
        ueLine(a, 'u2', ['① 〜たうえで', 'たうえで', 'a careful first step']);
      }, wait: 4000 },
      { line: ueAt('てから = plain'), say: 'Compare <b>てから</b>: plain order of events. <b>うえで</b> says A is a necessary step before B — not just “and then”.', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['てから と うえで', 'てから と うえで', 'plain order vs a required step']));
        ueMeans(a, 0);
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-cmp');
      }, wait: 4200 },
      { line: ueAt('② V-辞書形', '# ② 場面', '働くうえで'), say: '② <b>Dictionary form + うえで</b>: “when doing A” or “for A”. A is a situation, and B is what matters in it.', run: function (a) {
        ueFrame(a, 'u3', ['② 〜するうえで', 'するうえで', 'when doing A']);
      }, wait: 4200 },
      { line: ueAt('② V-辞書形', '# ② 場面'), say: 'B is often <b>大切だ, 必要だ, 欠かせない</b> or 役に立つ — words of importance.', run: function (a) {
        ueFrame(a, 'u4', ['② 〜するうえで', 'するうえで', 'B matters for A']);
      }, wait: 4000 },
      { line: ueAt('③ N の', '# ③ 観点', 'データの上では'), say: '③ <b>N の上では</b>: “in terms of N”. データの上では順調だ — on paper it is fine, but on site there aren’t enough people.', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['③ 〜の上では', 'のうえでは', 'in terms of …']));
        a.text('tjlptn2-core-u-s', J(['データの上では順調だが、現場では人手が足りない。', 'データのうえではじゅんちょうだが、げんばではひとでがたりない。', 'By the numbers things look fine, but on site there aren’t enough people.']));
        ueMeans(a, 2);
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-l0 tjlptn2-core-u-l1 tjlptn2-core-u-s');
      }, wait: 4400 },
      { line: ueAt('# 注意'), say: 'The verb form changes the meaning. Order of steps → <b>た</b>. A general situation → <b>dictionary form</b>.', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['注意', 'ちゅうい', 'the form decides']));
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-pr');
        a.flash('tjlptn2-core-u-pr', 'shake');
      }, wait: 4400 },
      { line: ueAt('# 練習'), say: 'Pick the form for each gap, then check the reason that appears beside it.', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-ch');
        gapsRun(a, 'tjlptn2-core-u', UE_Q, 1000, 800, function () { a.show('tjlptn2-core-u-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 4. 名詞化 · nominalisation ======================= */
  var nmCode = [
    '# 名詞化 · turning a clause into a noun',
    '文 → 名詞 · then use it as a subject or object',
    '',
    '# の と こと',
    'の · scenes you see or hear (見える・聞こえる)',
    'こと · ideas, facts, rules (〜ことにする)',
    '趣味は〜ことです · こと before です / だ',
    '〜のは…だ · puts the focus on the end',
    '',
    '# 〜さ と 〜み',
    '〜さ · a measurable degree (深さ・重さ)',
    '〜み · a felt quality (深み・重み)',
    '',
    '# 漢語の接尾辞 · noun suffixes',
    '〜化 · -isation · 〜性 · -ness · 〜的 · -ic, -al',
    '',
    '# 書き言葉 · written style packs clauses into nouns',
    '遅れた → 遅れ · 始まる → 開始',
    '',
    '# 練習 · fill the gap'
  ];
  var nmAt = finder(nmCode, 'n2-nominal');
  /* adjective → 〜さ / 〜み: adj, さ-noun, み-noun, reading, meanings */
  var NM_A = [
    ['深い', '深さ', '深み', 'ふかさ · ふかみ', 'depth · richness'],
    ['重い', '重さ', '重み', 'おもさ · おもみ', 'weight · importance'],
    ['楽しい', '楽しさ', '楽しみ', 'たのしさ · たのしみ', 'fun · something to look forward to'],
    ['強い', '強さ', '強み', 'つよさ · つよみ', 'strength · a strong point']
  ];
  if (NM_A.some(function (r) { var st = r[0].slice(0, -1); return r[1] !== st + 'さ' || r[2] !== st + 'み'; })) fail('n2-nominal: adjective data');
  /* suffixes: suffix, meaning, two examples [word, reading, english] */
  var NM_S = [
    ['〜化', '-isation, becoming', [['高齢化', 'こうれいか', 'an ageing society'], ['デジタル化', 'デジタルか', 'digitalisation']], 'blue'],
    ['〜性', '-ness, a quality', [['安全性', 'あんぜんせい', 'safety'], ['可能性', 'かのうせい', 'possibility']], 'green'],
    ['〜的', '-ic, -al', [['経済的', 'けいざいてき', 'economic, cheap'], ['具体的', 'ぐたいてき', 'concrete']], 'purple']
  ];
  NM_S.forEach(function (s) { s[2].forEach(function (w) { if (w[0].slice(-1) !== s[0].slice(-1)) fail('n2-nominal: suffix data'); }); });
  var NM_Q = [
    ['隣の部屋で誰かが話している', 'が聞こえた。', 'の', 'I heard someone talking in the next room.', 'a sound you hear → の'],
    ['私の夢は、自分の店を持つ', 'だ。', 'こと', 'My dream is to have my own shop.', 'before だ → こと'],
    ['この湖の深', 'は約三十メートルだ。', 'さ', 'This lake is about thirty metres deep.', 'a measure → 〜さ']
  ];
  checkQ(NM_Q, 'n2-nominal');
  var NM_ALL = ['tjlptn2-core-n-st', 'tjlptn2-core-n-cl', 'tjlptn2-core-n-ar', 'tjlptn2-core-n-cp', 'tjlptn2-core-n-sn', 'tjlptn2-core-n-no', 'tjlptn2-core-n-ko',
    'tjlptn2-core-n-ex', 'tjlptn2-core-n-fo', 'tjlptn2-core-n-aj', 'tjlptn2-core-n-ae', 'tjlptn2-core-n-sf', 'tjlptn2-core-n-sp', 'tjlptn2-core-n-wr', 'tjlptn2-core-n-ch', 'tjlptn2-core-n-moral'];
  var nmKind = function (a, k) {
    a.rm('tjlptn2-core-n-no tjlptn2-core-n-ko', ON + ' ' + DIM);
    if (k === 'no') { a.add('tjlptn2-core-n-no', ON); a.add('tjlptn2-core-n-ko', DIM); }
    if (k === 'ko') { a.add('tjlptn2-core-n-ko', ON); a.add('tjlptn2-core-n-no', DIM); }
  };
  S.push({
    level: 'core', id: 'n2-nominal', title: 'Turning Clauses into Nouns', pillar: 'Grammar', file: 'n2-nominal.md',
    tag: 'Written Japanese packs whole clauses into nouns: <b>の</b> vs <b>こと</b>, <b>〜さ</b> vs <b>〜み</b>, and the suffixes <b>〜化・〜性・〜的</b>.',
    code: nmCode.join('\n'),
    html: strip('tjlptn2-core-n-st') +
      I('tjlptn2-core-n-cl', 60, 70, '<div class="hd">a clause · 文</div>' + J(['若者が地方から都市へ移る', 'わかものがちほうからとしへうつる', 'young people move from the regions to the cities']), { w: 420, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-ar', 500, 96, '→', { w: 50, cls: 'tjlptn2-core-arrow hidden' }) +
      I('tjlptn2-core-n-cp', 470, 170, '<div class="hd">a noun · 名詞</div>' + J(['若者の都市への移動', 'わかもののとしへのいどう', 'the movement of young people to the cities']), { w: 300, cls: 'card purple tjlptn2-box tjlptn2-core-cap hidden' }) +
      I('tjlptn2-core-n-sn', 60, 290, '<div class="hd">…now it can be a subject</div>' + J(['<mark>若者の都市への移動</mark>が進んでいる。', 'わかもののとしへのいどうがすすんでいる。', 'The movement of young people to the cities is continuing.']), { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-no', 40, 66, '<div class="hd">の · a scene</div><div class="tjlptn2-note" style="margin-top:0">what you see, hear, wait for, help with</div>' +
        J(['子どもたちが公園で遊んでいる<mark>の</mark>が見える。', 'こどもたちがこうえんであそんでいるのがみえる。', 'I can see the children playing in the park.']), { w: 350, cls: 'card blue tjlptn2-box tjlptn2-hl hidden' }) +
      I('tjlptn2-core-n-ko', 410, 66, '<div class="hd">こと · an idea</div><div class="tjlptn2-note" style="margin-top:0">facts, rules, plans; fixed 〜ことにする, 〜ことがある</div>' +
        J(['毎朝三十分歩く<mark>こと</mark>にしている。', 'まいあささんじゅっぷんあるくことにしている。', 'I make a point of walking thirty minutes every morning.']), { w: 350, cls: 'card green tjlptn2-box tjlptn2-hl hidden' }) +
      I('tjlptn2-core-n-ex', 40, 250, '', { w: 720, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-fo', 80, 120, '<div class="hd">〜のは…だ · the focus goes to the end</div><span class="tjlptn2-sgs">' +
        ['大切な', 'のは', '、', '毎日続ける', 'こと', 'だ。'].map(function (t, k) { return '<span class="tjlptn2-sg ' + (k === 1 || k === 4 ? 'purple' : 'gray') + '" id="tjlptn2-core-n-f' + k + '">' + t + '</span>'; }).join('') +
        '</span><span class="tjlptn2-ka">たいせつなのは、まいにちつづけることだ。</span><span class="tjlptn2-en">What matters is keeping it up every day.</span>', { w: 640, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-aj', 40, 70, '<div class="hd">い-adjective → noun · 〜さ (measure) and 〜み (feeling)</div><div class="tjlptn2-core-adj">' +
        NM_A.map(function (r, k) {
          return '<div id="tjlptn2-core-n-a' + k + '"><b>' + r[0] + '</b><i>↓</i><b><span class="tjlptn2-core-sa">' + r[1] + '</span> · <span class="tjlptn2-core-mi">' + r[2] + '</span></b><small>' + r[3] + '</small><small>' + r[4] + '</small></div>';
        }).join('') + '</div><div class="tjlptn2-note"><b>さ</b> works with almost any い-adjective; <b>み</b> only with a few — learn them as words.</div>', { w: 720, cls: 'card blue hidden' }) +
      I('tjlptn2-core-n-ae', 40, 276, '<div class="tjlptn2-pair" style="margin-top:0"><div class="tjlptn2-li" style="--c: var(--blue)">' +
        J(['この川の<mark>深さ</mark>は二メートルほどだ。', 'このかわのふかさはにメートルほどだ。', 'This river is about two metres deep. (a measure)']) + '</div><div class="tjlptn2-li" style="--c: var(--purple)">' +
        J(['この絵には不思議な<mark>深み</mark>がある。', 'このえにはふしぎなふかみがある。', 'This painting has a strange depth to it. (a feeling)']) + '</div></div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-core-n-sf', 40, 70, '<div class="hd">漢語 + suffix → new nouns and adjectives</div><div class="tjlptn2-grid" style="grid-template-columns: 150px 1fr 1fr">' +
        NM_S.map(function (s, k) {
          return '<div class="tjlptn2-c ' + s[3] + '" id="tjlptn2-core-n-s' + k + '"><b>' + s[0] + '</b><small>' + s[1] + '</small></div>' +
            s[2].map(function (w) { return '<div><b>' + w[0] + '</b><small>' + w[1] + ' · ' + w[2] + '</small></div>'; }).join('');
        }).join('') + '</div><div class="tjlptn2-note">〜的 makes a な-adjective: 具体的<b>な</b>例 (a concrete example), 経済的<b>に</b> (economically).</div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-core-n-sp', 60, 70, '<div class="hd">spoken · clauses</div>' + J(['電車が<mark>遅れた</mark>ので、会議が<mark>始まる</mark>のが遅くなった。', 'でんしゃがおくれたので、かいぎがはじまるのがおそくなった。', 'The train was late, so the meeting started late.']), { w: 680, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-wr', 60, 210, '<div class="hd">written · nouns</div>' + J(['電車の<mark>遅れ</mark>により、会議の<mark>開始</mark>が遅れた。', 'でんしゃのおくれにより、かいぎのかいしがおくれた。', 'Owing to a train delay, the start of the meeting was delayed.']), { w: 680, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-ch', 60, 66, '<div class="hd">fill the gap · の, こと or さ?</div>' + gaps('tjlptn2-core-n', NM_Q), { w: 680, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-n-moral', 'Scenes take の, ideas take こと — and written Japanese loves nouns'),
    steps: [
      { line: nmAt('# 名詞化', '文 → 名詞'), say: 'A whole clause can become one <b>noun</b>. Then it can be the subject of a new sentence — that is how newspapers stay short.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['名詞化', 'めいしか', 'clause → noun']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-cl tjlptn2-core-n-ar tjlptn2-core-n-cp tjlptn2-core-n-sn');
        a.flash('tjlptn2-core-n-cp');
      }, wait: 4200 },
      { line: nmAt('# の と こと', 'の · scenes', 'こと · ideas'), say: 'The two everyday nominalisers: <b>の</b> for a scene you perceive, <b>こと</b> for an idea, a fact or a rule.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['の と こと', 'の と こと', 'scene or idea?']));
        nmKind(a, null);
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-no tjlptn2-core-n-ko');
      }, wait: 4000 },
      { line: nmAt('の · scenes'), say: 'With <b>見える, 聞こえる, 見る, 聞く</b> you watch the action itself, so use の. With こと you would only hear <b>about</b> it.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['の · 見える・聞こえる', 'の', 'a scene you perceive']));
        nmKind(a, 'no');
        a.text('tjlptn2-core-n-ex', '<div class="hd">same verb, different meaning</div>' +
          '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-yes">' + J(['彼が歌う<mark>の</mark>を聞いた。', 'かれがうたうのをきいた。', 'I heard him sing. (I was there)']) + '</div>' +
          '<div class="tjlptn2-li">' + J(['彼が歌う<mark>こと</mark>を聞いた。', 'かれがうたうことをきいた。', 'I heard that he sings. (news)']) + '</div></div>');
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-no tjlptn2-core-n-ko tjlptn2-core-n-ex');
      }, wait: 4400 },
      { line: nmAt('こと · ideas', '趣味は〜ことです'), say: 'Before <b>です / だ</b> in “my hobby is …”, and in fixed patterns like 〜ことにする, only <b>こと</b> works.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['こと · 考え・事実', 'こと', 'an idea or a fact']));
        nmKind(a, 'ko');
        a.text('tjlptn2-core-n-ex', '<div class="hd">こと before です / だ</div>' +
          '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(['私の趣味は写真を撮る<mark>こと</mark>です。', 'わたしのしゅみはしゃしんをとることです。', 'My hobby is taking photos.']) + '</div>' +
          '<div class="tjlptn2-li tjlptn2-no">✗ ' + J(['私の趣味は写真を撮る<mark>の</mark>です。', 'わたしのしゅみはしゃしんをとるのです。', 'sounds like an explanation, not a hobby']) + '</div></div>');
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-no tjlptn2-core-n-ko tjlptn2-core-n-ex');
      }, wait: 4400 },
      { line: nmAt('〜のは…だ'), say: '<b>〜のは…だ</b> moves the important part to the end: “What matters is … keeping it up every day.” Both の and こと appear in one line.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['〜のは…だ', 'のは…だ', 'focus at the end']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-fo');
        [0, 1, 2, 3, 4, 5].forEach(function (k) { a.rm('tjlptn2-core-n-f' + k, ON); });
        a.later(500, function () { a.add('tjlptn2-core-n-f1', ON); });
        a.later(1300, function () { a.add('tjlptn2-core-n-f3 tjlptn2-core-n-f4', ON); });
      }, wait: 4200 },
      { line: nmAt('# 〜さ と 〜み', '〜さ ·', '〜み ·'), say: 'い-adjectives become nouns with <b>〜さ</b> (a degree you can measure) or <b>〜み</b> (a quality you feel). 強み = a strong point — handy for interviews.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['〜さ と 〜み', 'さ と み', 'measure or feeling']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-aj');
        a.later(300 + NM_A.length * 350, function () { a.show('tjlptn2-core-n-ae'); });
        NM_A.forEach(function (r, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-core-n-a' + k); }); });
      }, wait: 4600 },
      { line: nmAt('# 漢語の接尾辞', '〜化 ·'), say: 'Kango suffixes build new words: <b>〜化</b> (becoming), <b>〜性</b> (a quality), <b>〜的</b> (-ic, -al). N2 articles are full of them.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['〜化・〜性・〜的', 'か・せい・てき', 'noun suffixes']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-sf');
        NM_S.forEach(function (s, k) { a.later(300 + k * 400, function () { a.flash('tjlptn2-core-n-s' + k); }); });
      }, wait: 4400 },
      { line: nmAt('# 書き言葉', '遅れた → 遅れ'), say: 'Written style turns verbs into nouns: 遅れた → <b>遅れ</b>, 始まる → <b>開始</b>. Same facts, a shorter, more formal sentence.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['書き言葉', 'かきことば', 'clauses → nouns']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-sp');
        a.later(900, function () { a.show('tjlptn2-core-n-wr'); });
      }, wait: 4400 },
      { line: nmAt('# 練習'), say: 'Fill each gap: a sound you hear, a dream before だ, and a measurement.', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-ch');
        gapsRun(a, 'tjlptn2-core-n', NM_Q, 1000, 800, function () { a.show('tjlptn2-core-n-moral'); });
      }, wait: 5200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-dearu': {
      facts: [
        ['である体', 'the plain, formal written style of reports, essays, theses and editorials; sentence endings use である, ではない, であった, であろう'],
        ['だ vs である', 'both are plain; である sounds more formal and objective, so it suits writing meant for the public'],
        ['Verbs and い-adjectives', 'no である: use the plain form (増える, 高い); である follows only nouns and な-adjectives'],
        ['Written connectors', 'しかし, だが, また, さらに, したがって replace spoken でも, だけど, それから'],
        ['This is unofficial practice', 'every sentence here is original; this track is not affiliated with the official JLPT']
      ],
      pitfalls: [
        'Mixing です・ます and である in one essay or report.',
        'Writing 高いである or 増えるである: である never follows an い-adjective or a verb.',
        'Keeping spoken connectors (でも, だから) in a formal text: use しかし, したがって.',
        'Using である in an email to a client: business emails stay in です・ます.'
      ],
      uses: [
        'Reading N2 essays, opinion columns and explanatory passages, which are almost all in である style.',
        'Writing a university report or an internal research memo in Japanese.',
        'Spotting quotes inside an article: a sudden です・ます line is usually someone speaking.'
      ],
      interview: [
        { q: 'When would you choose である over です・ます?', a: 'For writing addressed to no one in particular — reports, essays, papers. Anything addressed to a person, such as an email or a letter, stays in です・ます.' },
        { q: 'How do you convert 便利でしょう and 難しいでしょう into written style?', a: '便利であろう (な-adjective) and 難しいだろう (い-adjective; 難しいであろう is also seen in very formal writing).' }
      ]
    },
    'n2-contrast': {
      facts: [
        ['にもかかわらず', '“despite”; formal; B is unexpected, often with surprise or criticism; can also start a sentence: それにもかかわらず'],
        ['ものの', '“although”; admits A as true, then adds a limit or a gap with reality; often 〜たものの'],
        ['のに', 'everyday “even though”, carries the speaker’s own feeling (disappointment, regret)'],
        ['Connections', 'plain form + にもかかわらず / ものの; N / な-adj + (である) にもかかわらず; な-adj + な / N + である + ものの'],
        ['Limits', 'no request, order or “let’s” in B after either word']
      ],
      pitfalls: [
        'Putting a request after ものの or にもかかわらず (難しいものの、やってください ✗).',
        'Using にもかかわらず when B is exactly what you would expect.',
        'Writing 休日なものの: a noun takes である (休日であるものの).',
        'Using のに in a formal report: it sounds emotional; にもかかわらず is neutral.'
      ],
      uses: [
        'News and reports: 警告にもかかわらず, 多くの人が集まった.',
        'Self-evaluation at work: 目標は達成したものの、課題も残った.',
        'Reading N2 passages, where both mark the turn from expectation to reality.'
      ],
      interview: [
        { q: 'What is the difference between にもかかわらず and ものの?', a: 'にもかかわらず stresses that B goes against what A would lead you to expect, often with surprise. ものの first admits A is true, then says reality falls short of it.' },
        { q: 'Why does のに feel wrong in a formal report?', a: 'Because のに carries the writer’s personal feeling, such as disappointment; reports prefer the neutral にもかかわらず or ものの.' }
      ]
    },
    'n2-uede': {
      facts: [
        ['V-た + うえで', 'after doing A (as a needed, careful first step), then B: 確認したうえで、サインする'],
        ['V-dict. / N の + うえで', 'when doing A, for the purpose of A; B is usually 大切だ, 必要だ, 欠かせない, 役に立つ'],
        ['N の上では / N上', 'in terms of N, on N: 計算の上では, 法律上, 書類上'],
        ['〜たうえでの + N', 'turns it into a modifier: 十分に話し合ったうえでの決定 (a decision made after full discussion)']
      ],
      pitfalls: [
        'Using the dictionary form when you mean “after”: 確認するうえで、サインしてください ✗.',
        'Using うえで for simple everyday order (手を洗ったうえで食べる sounds stiff); てから is enough.',
        'Confusing 〜うえで with 〜うえに (“on top of”, adding): 安いうえに、おいしい.'
      ],
      uses: [
        'Business replies: 社内で検討したうえで、ご連絡いたします.',
        'Contracts and forms: 内容をご確認のうえ、ご署名ください (written short form ご〜のうえ).',
        'Essays: 社会で生きていくうえで、コミュニケーション力は欠かせない.'
      ],
      interview: [
        { q: 'What does 検討したうえで、ご連絡いたします signal to a client?', a: 'That the answer will come only after proper internal discussion — a careful, polite way to avoid answering on the spot.' },
        { q: 'How do you tell meaning ① from ② quickly?', a: 'Look at the verb form before うえで: た-form means “after”, dictionary form means “when / for”.' }
      ]
    },
    'n2-nominal': {
      facts: [
        ['の', 'nominalises a concrete scene; required with perception verbs (見る, 聞く, 見える, 聞こえる) and with 待つ, 手伝う, 止める'],
        ['こと', 'nominalises an idea or fact; required before です / だ (夢は〜ことだ) and in fixed patterns (〜ことにする, 〜ことがある, 〜ことができる)'],
        ['〜のは…だ', 'a focus construction: the new or important part goes at the end'],
        ['〜さ / 〜み', 'さ = a measurable degree (深さ); み = a felt quality, only with some adjectives (深み, 重み, 楽しみ, 強み)'],
        ['〜化・〜性・〜的', 'kango suffixes: -isation, -ness, -ic/-al; 〜的 words act as な-adjectives']
      ],
      pitfalls: [
        'Using こと with perception verbs: 彼が歌うことを聞いた means you heard about it, not the song.',
        'Using の before だ in definitions: 夢は店を持つのだ sounds like an explanation.',
        'Making み from any adjective: 高み and 弱み exist, but most adjectives only take さ.',
        'Forgetting な after 〜的: 具体的例 ✗ → 具体的な例 ✓.'
      ],
      uses: [
        'Reading headlines and reports, which compress clauses into nouns (開始, 移動, 増加).',
        'Interviews: 私の強みは〜ことです.',
        'Writing concise report sentences: 〜の遅れにより, 〜の増加に伴い.'
      ],
      interview: [
        { q: 'Why is 子どもが遊んでいるのが見える correct but こと wrong?', a: '見える perceives a concrete scene, which needs の; こと is for abstract ideas or facts.' },
        { q: 'Turn 売り上げが増えた into a noun phrase.', a: '売り上げの増加 — the verb becomes a kango noun and the subject takes の.' }
      ]
    }
  });
})();

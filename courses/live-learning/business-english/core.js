/* English for Japanese Speakers track: Foundations lessons (level 'core'): katakana English traps,
 * extra vowels and stress, polite requests without keigo.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with ben- (CSS: core.css).
 * This file also defines window.BEN, the small stage kit the other level files reuse (it loads first).
 * All English examples and Japanese glosses are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var K = window.BEN = {};
  K.TONES = 'gray blue green red amber purple';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  /* painter(all) -> function (a, 'ids shown') : shows exactly those ids among `all` */
  K.painter = function (all) {
    return function (a, on) {
      var keep = {};
      on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (on.trim()) a.show(on.trim());
    };
  };
  K.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* an English phrase (what to say) with a Japanese gloss */
  K.ph = function (en, ja) { return '<span class="ben-en">' + en + '</span>' + (ja ? '<span class="ben-ja">' + ja + '</span>' : ''); };
  var FIG = '<svg class="ben-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ben-bd" d="M12 64 C12 46 20 39 32 39 C44 39 52 46 52 64 Z"/>' +
    '<circle class="ben-hd" cx="32" cy="21" r="13"/>' +
    '<circle class="ben-eye" cx="27.5" cy="19.5" r="1.7"/><circle class="ben-eye" cx="36.5" cy="19.5" r="1.7"/>' +
    '<path class="ben-mo ben-mo-ok" d="M28 27 L36 27"/>' +
    '<path class="ben-mo ben-mo-hap" d="M27 25.5 Q32 31 37 25.5"/>' +
    '<path class="ben-mo ben-mo-sad" d="M27 29 Q32 24 37 29"/></svg>';
  K.fig = function (id, x, y, name, role, tone) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 56, cls: 'ben-fig ' + (tone || 'gray') + ' hidden' });
  };
  K.mood = function (a, id, m) { a.rm(id, 'ben-hap ben-sad'); if (m) a.add(id, 'ben-' + m); };
  /* speech bubble; tail bl / br / bc; text set with a.text */
  K.bub = function (id, x, y, w, tail, tone) { return I(id, x, y, '', { w: w, cls: 'ben-bub ben-' + tail + ' ' + (tone || 'gray') + ' hidden' }); };
  /* horizontal meter: inner fill id = id + '-f' */
  K.bar = function (id) { return '<div class="ben-bar"><i id="' + id + '-f"></i></div>'; };

  var S = [];

  /* ======================= 1. Katakana English traps ======================= */
  /* [katakana, what it sounds like, what the listener thinks, what to say] */
  var KW = [
    ['マンション', 'mansion', 'a huge luxury house', 'apartment / condo'],
    ['クレーム', 'claim', 'saying something is true', 'complaint'],
    ['アポ', 'apo', 'not an English word', 'appointment'],
    ['ノートパソコン', 'notebook PC', 'a paper notebook?', 'laptop'],
    ['サラリーマン', 'salary man', 'not used in English', 'office worker'],
    ['スキルアップ', 'skill up', 'not an English phrase', 'improve my skills'],
    ['リフォーム', 'reform', 'changing a law or system', 'renovation'],
    ['コンセント', 'consent', 'permission', '(power) outlet']
  ];
  if (KW.length !== 8 || KW.some(function (w) { return w.length !== 4; })) throw new Error('be-katakana: word data');
  var kwCode = [
    '# Katakana English (wasei-eigo)',
    'Looks English, means something else'
  ].concat(KW.map(function (w) { return w[0] + ' → ' + w[3]; })).concat([
    '',
    '# Check before you send',
    '- Many katakana words are fine (meeting)',
    '- Short forms (アポ, パソコン) are Japan-only',
    '- Unsure? Describe it in plain words',
    '',
    '# Takeaway',
    '- Katakana is a hint, not proof'
  ]);
  if (kwCode.length !== 18) throw new Error('be-katakana: notes drifted');
  var KW_ALL = KW.map(function (w, k) { return 'ben-k1-t' + k; }).concat(['ben-k1-ls', 'ben-k1-ct', 'ben-k1-ok', 'ben-k1-ds', 'ben-k1-moral']);
  var kwP = K.painter(KW_ALL);
  var KW_TILES = KW.map(function (w, k) { return 'ben-k1-t' + k; }).join(' ');
  /* tile states: 0 front only, 1 literal shown, 2 fixed */
  var kwState = function (a, st) {
    KW.forEach(function (w, k) {
      var s = st[k] || 0, id = 'ben-k1-t' + k;
      a.rm(id, 'ben-lit ben-fix');
      if (s === 1) a.add(id, 'ben-lit');
      if (s === 2) a.add(id, 'ben-fix');
      K.tone(a, id, s === 2 ? 'green' : s === 1 ? 'red' : 'gray');
    });
    var fixed = st.filter(function (s) { return s === 2; }).length;
    a.text('ben-k1-cn', fixed + ' / ' + KW.length);
    a.css('ben-k1-ct-f', 'width', (100 * fixed / KW.length) + '%');
  };
  var kwSay = function (a, html, t) { a.text('ben-k1-ls', html); K.tone(a, 'ben-k1-ls', t); };
  S.push({
    level: 'core', id: 'be-katakana', title: 'Katakana English Traps', pillar: 'Words', file: 'katakana-english.md',
    tag: 'Many <b>katakana words</b> look English but mean something else. Learn the common traps and what to say instead.',
    code: kwCode.join('\n'),
    html: KW.map(function (w, k) {
      return I('ben-k1-t' + k, 20 + (k % 4) * 192, 14 + Math.floor(k / 4) * 146,
        '<div class="ben-kk">' + w[0] + '</div>' +
        '<div class="ben-k1-lit"><em>sounds like</em><b>' + w[1] + '</b></div>' +
        '<div class="ben-k1-fix"><em>say</em><b>' + w[3] + '</b></div>', { w: 176, h: 132, cls: 'card ben-k1-tile gray hidden' });
    }).join('') +
      I('ben-k1-ls', 20, 308, '', { w: 556, cls: 'card ben-note gray hidden' }) +
      I('ben-k1-ct', 596, 308, '<span class="ben-lb">fixed</span><div class="ben-count" id="ben-k1-cn">0 / 8</div>' + K.bar('ben-k1-ct'),
        { w: 184, cls: 'card green hidden' }) +
      I('ben-k1-ok', 20, 308, '<span class="ben-lb">many words are fine</span><div class="ben-note">ミーティング = <b>meeting</b> · スケジュール = <b>schedule</b> · サーバー = <b>server</b></div>',
        { w: 556, cls: 'card blue hidden' }) +
      I('ben-k1-ds', 20, 308, '<span class="ben-lb">unsure? describe it</span>' +
        '<div class="ben-note"><span class="ben-no">I want to skill up.</span> → <b>I want to improve my English skills.</b></div>',
        { w: 556, cls: 'card green hidden' }) +
      K.moral('ben-k1-moral', 'A katakana word is a hint, not proof that it is English'),
    steps: [
      { line: [0, 1], say: 'These eight words feel English, but they are <b>wasei-eigo</b>: English made in Japan. A colleague abroad may not understand them.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct'); kwState(a, []); }, wait: 3600 },
      { line: [2], say: 'Say <b>“I live in a mansion”</b> and a colleague in London pictures a huge, rich house.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [1]); kwSay(a, '“I live in a mansion.” → the listener thinks: <b>a huge luxury house</b>', 'red'); a.flash('ben-k1-t0'); }, wait: 3600 },
      { line: [2], say: 'Most マンション are just flats: say <b>apartment</b> (US) or <b>flat</b> (UK); <b>condo</b> if you own it.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2]); kwSay(a, '“I live in an <b>apartment</b> near the station.”', 'green'); a.flash('ben-k1-t0'); }, wait: 3600 },
      { line: [3], say: 'A <b>claim</b> means saying something is true, or asking for money from insurance. An unhappy customer makes a <b>complaint</b>.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2, 2]); kwSay(a, '“We got a <b>complaint</b> from the client.” (not “a claim”)', 'green'); a.flash('ben-k1-t1'); }, wait: 3800 },
      { line: [4, 5, 6, 13], say: 'Short forms like <b>アポ</b> and <b>パソコン</b> exist only in Japan. Use the full English word: <b>appointment</b>, <b>laptop</b>, <b>office worker</b>.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2, 2, 2, 2, 2]); kwSay(a, '“I have an <b>appointment</b> at three. I’ll bring my <b>laptop</b>.”', 'green'); }, wait: 3800 },
      { line: [7, 8, 9], say: '<b>Reform</b> is for laws and systems, and <b>consent</b> means permission. For a house, say <b>renovation</b>; for the wall plug, say <b>outlet</b>.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ls'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); kwSay(a, '“Where is the nearest <b>outlet</b>? My laptop is almost dead.”', 'green'); }, wait: 3800 },
      { line: [12], say: 'Do not fear every katakana word: most IT words, like <b>meeting</b>, <b>schedule</b> and <b>server</b>, are real English.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ok'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); }, wait: 3400 },
      { line: [14], say: 'When you are not sure, <b>describe the idea</b> in plain words. A clear simple sentence is always understood.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-ds'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); a.flash('ben-k1-ds'); }, wait: 3400 },
      { line: [16, 17], say: 'Treat katakana as a hint: check the word, or describe what you mean.',
        run: function (a) { kwP(a, KW_TILES + ' ben-k1-ct ben-k1-moral'); kwState(a, [2, 2, 2, 2, 2, 2, 2, 2]); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Extra vowels and stress ======================= */
  /* [word, katakana, morae, added-vowel flags, English syllables] */
  var SW = [
    ['desk', 'デスク', ['デ', 'ス', 'ク'], [0, 1, 1], ['desk']],
    ['strike', 'ストライク', ['ス', 'ト', 'ラ', 'イ', 'ク'], [1, 1, 0, 0, 1], ['strike']],
    ['test', 'テスト', ['テ', 'ス', 'ト'], [0, 1, 1], ['test']],
    ['deadline', 'デッドライン', ['デ', 'ッ', 'ド', 'ラ', 'イ', 'ン'], [0, 0, 1, 0, 0, 0], ['dead', 'line']],
    ['schedule', 'スケジュール', ['ス', 'ケ', 'ジュ', 'ー', 'ル'], [1, 0, 0, 0, 1], ['sched', 'ule']]
  ];
  var swSum = function (f) { return SW.reduce(function (s, w) { return s + f(w); }, 0); };
  var SW_MORA = swSum(function (w) { return w[2].length; });
  var SW_SYL = swSum(function (w) { return w[4].length; });
  var SW_ADD = swSum(function (w) { return w[3].reduce(function (s, v) { return s + v; }, 0); });
  if (SW_MORA !== 22 || SW_SYL !== 7 || SW_ADD !== 10 || SW.some(function (w) { return w[2].length !== w[3].length; })) throw new Error('be-sounds: data drifted');
  /* stress: [syllables, stressed index] */
  var ST = [[['de', 'VEL', 'op'], 1], [['MEET', 'ing'], 0], [['pre', 'sen', 'TA', 'tion'], 2], [['de', 'PLOY'], 1]];
  var swCode = [
    '# Japanese adds vowels',
    'desk → デスク de-su-ku (3 beats)',
    'English: desk (1 beat)',
    'strike → ス・ト・ラ・イ・ク (5 beats)',
    'deadline → dead-line (2 beats)',
    '',
    '# Stress one syllable',
    'de-VEL-op · MEET-ing · pre-sen-TA-tion',
    '',
    '# Sounds that change meaning',
    'correct ≠ collect (r / l)',
    'three ≠ tree (th / t) · vote ≠ boat (v / b)',
    'Spell it: R as in Romeo, L as in Lima',
    '',
    '# Takeaway',
    '- Fewer beats, one strong syllable'
  ];
  var SW_ROWS = SW.map(function (w, k) { return 'ben-k2-r' + k; });
  var SW_ALL = SW_ROWS.concat(['ben-k2-tt', 'ben-k2-st', 'ben-k2-lr', 'ben-k2-sp', 'ben-k2-moral']);
  var swP = K.painter(SW_ALL);
  /* rows: n = how many rows visible; e = rows with English shown; mk = mark added vowels */
  var swRows = function (a, n, e, mk) {
    SW.forEach(function (w, k) {
      var id = 'ben-k2-r' + k;
      a.rm(id, 'ben-m ben-e ben-mk');
      if (k < n) a.add(id, 'ben-m');
      if (k < e) a.add(id, 'ben-e');
      if (mk) a.add(id, 'ben-mk');
    });
    return SW_ROWS.slice(0, n).join(' ');
  };
  S.push({
    level: 'core', id: 'be-sounds', title: 'Extra Vowels and Stress', pillar: 'Sounds', file: 'sounds.md',
    tag: 'Katakana adds <b>vowels</b> and gives every beat the same weight. English uses <b>fewer beats</b> and one <b>strong syllable</b>.',
    code: swCode.join('\n'),
    html: SW.map(function (w, k) {
      return I('ben-k2-r' + k, 20, 16 + k * 54,
        '<div class="ben-s-row"><span class="ben-s-w">' + w[0] + '</span><span class="ben-s-k">' + w[1] + '</span>' +
        '<span class="ben-s-m">' + w[2].map(function (m, j) { return '<span class="ben-mb' + (w[3][j] ? ' ben-add' : '') + '">' + m + '</span>'; }).join('') + '</span>' +
        '<span class="ben-s-e">' + w[4].map(function (s) { return '<span class="ben-eb">' + s + '</span>'; }).join('') + '</span></div>',
        { w: 760, cls: 'hidden' });
    }).join('') +
      I('ben-k2-tt', 20, 300, '<div class="ben-note">katakana beats: <b>22</b> · added vowels: <b>10</b> · English beats: <b>7</b></div>',
        { w: 560, cls: 'card amber hidden' }) +
      I('ben-k2-st', 20, 20, '<span class="ben-lb">one strong syllable per word</span>' + ST.map(function (s) {
        return '<div class="ben-s-st">' + s[0].map(function (x, j) { return '<span' + (j === s[1] ? ' class="ben-on"' : '') + '>' + x.toLowerCase() + '</span>'; }).join('') + '</div>';
      }).join(''), { w: 360, cls: 'card purple hidden' }) +
      I('ben-k2-lr', 400, 20, '<span class="ben-lb">one sound changes the meaning</span>' +
        '<div class="ben-row"><i>r</i><span>Please <b>correct</b> the data.<span class="ben-ja">データを直してください。</span></span></div>' +
        '<div class="ben-row"><i>l</i><span>Please <b>collect</b> the data.<span class="ben-ja">データを集めてください。</span></span></div>' +
        '<div class="ben-row"><i>th</i><span><b>three</b> ≠ <b>tree</b></span></div>' +
        '<div class="ben-row"><i>v</i><span><b>vote</b> ≠ <b>boat</b></span></div>', { w: 380, cls: 'card red hidden' }) +
      I('ben-k2-sp', 400, 268, '<span class="ben-lb">names and codes: spell them</span><div class="ben-note">“That’s <b>R</b> as in Romeo, <b>L</b> as in Lima.”</div>',
        { w: 380, cls: 'card green hidden' }) +
      K.moral('ben-k2-moral', 'Drop the added vowels and stress one syllable'),
    steps: [
      { line: [0, 1], say: 'Japanese words end in a vowel, so <b>desk</b> becomes デスク: three beats, de-su-ku. The amber beats are vowels English does not have.',
        run: function (a) { swP(a, swRows(a, 1, 0, true)); }, wait: 3800 },
      { line: [2], say: 'In English, <b>desk</b> is one beat. Close the word on the <b>k</b> sound, with no “u” after it.',
        run: function (a) { swP(a, swRows(a, 1, 1, true)); a.flash('ben-k2-r0'); }, wait: 3400 },
      { line: [3], say: '<b>strike</b> has five katakana beats but one English beat. <b>test</b> drops from three to one.',
        run: function (a) { swP(a, swRows(a, 3, 3, true)); }, wait: 3600 },
      { line: [4], say: 'Longer words too: <b>deadline</b> is two beats, dead-line, and <b>schedule</b> is two, sched-ule.',
        run: function (a) { swP(a, swRows(a, 5, 5, true)); }, wait: 3600 },
      { line: [1, 4], say: 'Count them: <b>22</b> katakana beats against <b>7</b> English ones. Fewer beats make you easier to follow, not harder.',
        run: function (a) { swP(a, swRows(a, 5, 5, true) + ' ben-k2-tt'); a.flash('ben-k2-tt'); }, wait: 3800 },
      { line: [6, 7], say: 'English gives one syllable in each word <b>more weight</b>: louder and longer. de-<b>VEL</b>-op, <b>MEET</b>-ing, pre-sen-<b>TA</b>-tion.',
        run: function (a) { swP(a, 'ben-k2-st'); }, wait: 3800 },
      { line: [9, 10, 11], say: 'Some sounds change the meaning. <b>Correct</b> the data (直す) and <b>collect</b> the data (集める) are different requests.',
        run: function (a) { swP(a, 'ben-k2-st ben-k2-lr'); a.flash('ben-k2-lr'); }, wait: 3800 },
      { line: [12], say: 'For names, codes and emails, <b>spell the letters</b> with a code word, or type them in the chat.',
        run: function (a) { swP(a, 'ben-k2-st ben-k2-lr ben-k2-sp'); }, wait: 3400 },
      { line: [14, 15], say: 'You do not need a perfect accent: fewer beats and the right stress already make a big difference.',
        run: function (a) { swP(a, 'ben-k2-st ben-k2-lr ben-k2-sp ben-k2-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Polite requests without keigo ======================= */
  /* [English, Japanese gloss, label, politeness 1-5] */
  var PL = [
    ['Send me the report.', '報告書を送って。', 'an order', 1],
    ['Please send me the report.', '報告書を送ってください。', 'still an order', 2],
    ['Can you send me the report?', '報告書を送ってもらえる？', 'friendly', 3],
    ['Could you send me the report by Friday?', '金曜までに報告書を送っていただけますか。', 'polite default', 4],
    ['Would you mind sending me the report by Friday?', '金曜までに報告書を送っていただいてもよろしいですか。', 'very polite', 5]
  ];
  if (PL.length !== 5 || PL.some(function (p, k) { return p[3] !== k + 1; })) throw new Error('be-polite: ladder data');
  var plCode = [
    '# Politeness lives in the verb',
    'Send me … → an order',
    'Please send me … → still an order',
    'Can you …? → friendly',
    'Could you …? → polite default',
    'Would you mind …ing? → very polite',
    '“Not at all” = yes, I’ll do it',
    '',
    '# No one-to-one keigo phrases',
    'よろしくお願いします → depends on the moment',
    'お疲れ様です → hi / thanks / great job',
    '',
    '# Takeaway',
    '- Ask with a question, add a reason or date'
  ];
  var PL_RUNGS = PL.map(function (p, k) { return 'ben-k3-p' + k; });
  var PL_ALL = PL_RUNGS.concat(['ben-k3-mt', 'ben-k3-au', 'ben-k3-wm', 'ben-k3-yr', 'ben-k3-ot', 'ben-k3-moral']);
  var plP = K.painter(PL_ALL);
  var plLadder = function (a, n, hot) {
    PL.forEach(function (p, k) { K.tone(a, 'ben-k3-p' + k, k === hot ? (p[3] <= 2 ? 'red' : 'green') : 'gray'); });
    a.css('ben-k3-mf', 'height', (n ? 100 * PL[n - 1][3] / 5 : 0) + '%');
    a.text('ben-k3-mv', n ? PL[n - 1][3] + ' / 5' : '');
    return PL_RUNGS.slice(0, n).join(' ') + ' ben-k3-mt';
  };
  S.push({
    level: 'core', id: 'be-polite', title: 'Polite Requests Without Keigo', pillar: 'Politeness', file: 'polite.md',
    tag: 'English has no keigo verbs. Politeness comes from <b>questions</b>, <b>could / would</b> and context, not from <b>please</b> alone.',
    code: plCode.join('\n'),
    html: PL.map(function (p, k) {
      return I('ben-k3-p' + k, 20, 300 - k * 66, '<span class="ben-lb">' + p[2] + '</span>' + K.ph(p[0], p[1]), { w: 520, cls: 'card ben-p-rung gray hidden' });
    }).join('') +
      I('ben-k3-mt', 562, 34, '<span class="ben-lb">politeness</span><div class="ben-p-meter" style="position:relative;width:46px;height:250px"><i id="ben-k3-mf"></i></div>' +
        '<div class="ben-count" id="ben-k3-mv"></div>', { w: 90, cls: 'hidden' }) +
      I('ben-k3-wm', 562, 140, '<span class="ben-lb">careful</span><div class="ben-note">“Would you mind …?”<br>“<b>Not at all.</b>” = yes, I will do it</div>',
        { w: 218, cls: 'card amber hidden' }) +
      I('ben-k3-au', 20, 20, '<span class="ben-lb">match the listener</span>' +
        '<div class="ben-row"><i>→</i><span>teammate, small task: <b>Can you …?</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>manager, client: <b>Could you …?</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>extra work, a favour: <b>Would you mind …ing?</b></span></div>', { w: 520, cls: 'card blue hidden' }) +
      I('ben-k3-yr', 20, 180, '<span class="ben-lb">よろしくお願いします</span>' +
        '<div class="ben-row"><i>→</i><span>after a request: <b>Thanks in advance.</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>meeting someone new: <b>I look forward to working with you.</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>end of an email: <b>Best regards,</b></span></div>', { w: 370, cls: 'card purple hidden' }) +
      I('ben-k3-ot', 410, 180, '<span class="ben-lb">お疲れ様です</span>' +
        '<div class="ben-row"><i>→</i><span>passing a colleague: <b>Hi!</b> / <b>Morning!</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>leaving: <b>Thanks for today. See you tomorrow.</b></span></div>' +
        '<div class="ben-row"><i>→</i><span>after hard work: <b>Great job on the release!</b></span></div>', { w: 370, cls: 'card purple hidden' }) +
      K.moral('ben-k3-moral', 'Ask with a question, add a reason or a date'),
    steps: [
      { line: [1], say: 'A bare verb is an <b>order</b>. To a colleague abroad, “Send me the report.” can sound cold or angry.',
        run: function (a) { plP(a, plLadder(a, 1, 0)); }, wait: 3400 },
      { line: [2], say: '<b>Please</b> helps a little, but “Please send …” is still an instruction. It is not the same as ください with a soft voice.',
        run: function (a) { plP(a, plLadder(a, 2, 1)); }, wait: 3600 },
      { line: [3], say: 'Turn it into a <b>question</b>: “Can you send me the report?” Now the other person can say yes. Fine with teammates.',
        run: function (a) { plP(a, plLadder(a, 3, 2)); }, wait: 3600 },
      { line: [4], say: '<b>Could you …?</b> is the safe default at work, with managers and clients. Adding a date (<b>by Friday</b>) makes it clear, not rude.',
        run: function (a) { plP(a, plLadder(a, 4, 3)); }, wait: 3800 },
      { line: [5], say: '<b>Would you mind + -ing?</b> is very polite: use it for a big ask or extra work. Note the form: mind <b>sending</b>, not mind to send.',
        run: function (a) { plP(a, plLadder(a, 5, 4)); }, wait: 3800 },
      { line: [6], say: 'A trap: the answer “<b>Not at all</b>” means “I don’t mind”, so <b>yes, I will do it</b>. It is not a refusal.',
        run: function (a) { plP(a, plLadder(a, 5, 4).replace(' ben-k3-mt', '') + ' ben-k3-wm'); a.flash('ben-k3-wm'); }, wait: 3800 },
      { line: [3, 4, 5], say: 'Choose by the listener and the size of the request, like you choose a keigo level.',
        run: function (a) { plP(a, 'ben-k3-au'); }, wait: 3400 },
      { line: [8, 9], say: '<b>よろしくお願いします</b> has no single translation. Say what you really mean at that moment.',
        run: function (a) { plP(a, 'ben-k3-au ben-k3-yr'); }, wait: 3600 },
      { line: [10, 12, 13], say: '<b>お疲れ様です</b> also depends on the moment: a greeting, a thank-you or praise.',
        run: function (a) { plP(a, 'ben-k3-au ben-k3-yr ben-k3-ot ben-k3-moral'); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-katakana': {
      facts: [['wasei-eigo', 'English-looking words made in Japan, e.g. サラリーマン, スキルアップ'], ['False friend', 'A word that looks like a word in another language but means something else'],
        ['apartment / flat', 'US / UK words for a home in a shared building'], ['complaint', 'A statement that you are unhappy with a product or service']],
      pitfalls: ['Writing “claim” in a support ticket when the customer complained.', 'Using short forms like “PC” for a laptop or “apo” for an appointment in email.',
        'Thinking every katakana IT word is wrong: most of them are real English.'],
      uses: ['Support tickets and bug reports for overseas clients.', 'Small talk about where you live or what you do.'],
      interview: [{ q: 'A colleague writes “We got a claim from the customer.” What would you check?', a: 'Ask if the customer complained (a complaint) or asked for money (an insurance or warranty claim). Then use the clear word.' }]
    },
    'be-sounds': {
      facts: [['mora (拍)', 'A Japanese timing beat; デスク has three'], ['syllable', 'An English beat built around one vowel sound; desk has one'],
        ['word stress', 'One syllable said louder and longer: de-VEL-op'], ['NATO alphabet', 'Code words for letters: Alpha, Bravo, … Lima, … Romeo …']],
      pitfalls: ['Adding a vowel after every final consonant: “desuku”.', 'Saying every syllable with the same weight, which hides the stressed one.',
        'Reading out an email address letter by letter with no code words.'],
      uses: ['Spelling a server name or customer ID on a call.', 'Short presentations: stress makes key words stand out.'],
      interview: [{ q: 'How do you make sure an ID is understood on a call?', a: 'Spell it with code words (R as in Romeo), then paste it in the chat and ask the listener to read it back.' }]
    },
    'be-polite': {
      facts: [['Modal verbs', 'can, could, would, might: they soften a request'], ['Would you mind + -ing', 'Very polite request; “Not at all” = yes'],
        ['Thanks in advance', 'A common email line after a request'], ['Indirect request', '“I was wondering if you could …” is even softer']],
      pitfalls: ['Thinking “please” makes any sentence polite.', 'Answering “Would you mind …?” with “Yes” when you mean you will do it.',
        'Translating よろしくお願いします word for word.'],
      uses: ['Asking a client for files or approvals.', 'Chat messages to teammates in Slack or Teams.'],
      interview: [{ q: 'How would you ask a busy manager for a review today?', a: '“Could you review my pull request today? It blocks the release. If today is hard, tomorrow morning also works.”' }]
    }
  });
})();

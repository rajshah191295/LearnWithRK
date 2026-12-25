/* JLPT N5 (original) track — Advanced (level 'adv'): the て-form and requests, wanting with 〜たい,
 * existence with あります / います, and a first set of kanji with readings.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest).
 * Japanese is shown with furigana (<ruby>) on kanji, a reading and an English meaning.
 * Every example sentence is original, written for this track. Unofficial practice; not JLPT material.
 * Verb forms are COMPUTED from rule tables and checked against the expected text. Names are fictional.
 * CSS: shared tjlptn5- styles in core.css; adv lesson styles (tjlptn5-a-) in advanced.css. */
(function () {
  'use strict';
  /* ---- shared helpers (CSS lives in core.css, prefix tjlptn5-) ---- */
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
        if (hit < 0) throw new Error('jlpt-n5 ' + name + ': note line not found: ' + arguments[k]);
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
  var R = function (k, r) { return '<ruby>' + k + '<rt>' + r + '</rt></ruby>'; };
  var J = function (s) {
    var rd = (s[1] ? '<span class="tjlptn5-ka">' + s[1] + '</span>' : '') + (s[2] ? '<span class="tjlptn5-ro">' + s[2] + '</span>' : '');
    return '<span class="tjlptn5-jp">' + s[0] + '</span>' + (rd ? '<span class="tjlptn5-rd">' + rd + '</span>' : '') +
      (s[3] ? '<span class="tjlptn5-en">' + s[3] + '</span>' : '');
  };
  var strip = function (id, x, y, w) { return I(id, x || 110, y || 10, '', { w: w || 580, cls: 'tjlptn5-strip purple hidden' }); };
  var FIG = '<svg class="tjlptn5-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tjlptn5-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="tjlptn5-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="tjlptn5-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tjlptn5-eye" cx="27" cy="18.5" r="1.8"/><circle class="tjlptn5-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tjlptn5-mo tjlptn5-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tjlptn5-mo tjlptn5-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tjlptn5-mo tjlptn5-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'tjlptn5-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'tjlptn5-hap tjlptn5-sad'); if (m) a.add(id, 'tjlptn5-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'tjlptn5-bub tjlptn5-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var checkS = function (s, name) { if (!s || s.length !== 4 || s.some(function (v) { return typeof v !== 'string' || !v; })) throw new Error('jlpt-n5 ' + name + ': sentence data'); };

  var S = [];

  /* ======================= 1. The て-form and 〜てください ======================= */
  var teCode = [
    '# て形 te-kei · the て-form',
    'Used for requests and for linking actions',
    '',
    '# る-verbs',
    'drop る + て: たべる → たべて',
    '',
    '# う-verbs: look at the last kana',
    'う つ る → って: かう → かって',
    'む ぶ ぬ → んで: よむ → よんで',
    'く → いて: かく → かいて',
    'ぐ → いで: およぐ → およいで',
    'す → して: はなす → はなして',
    '',
    '# Irregular',
    'する → して · くる → きて',
    'いく → いって (not いいて)',
    '',
    '# Using it',
    '〜てください · please do …',
    'Link actions in order: 〜て、〜て、〜ます'
  ];
  var teAt = finder(teCode, 'n5-te-form');
  var TE_END = { 'う': 'って', 'つ': 'って', 'る': 'って', 'む': 'んで', 'ぶ': 'んで', 'ぬ': 'んで', 'く': 'いて', 'ぐ': 'いで', 'す': 'して' };
  var teForm = function (d, g) {
    if (g === 'ru') return d.slice(0, -1) + 'て';
    if (d === 'する') return 'して';
    if (d === 'くる') return 'きて';
    if (d === 'いく') return 'いって';
    var e = TE_END[d.slice(-1)];
    if (!e) throw new Error('n5-te-form: no rule for ' + d);
    return d.slice(0, -1) + e;
  };
  /* rule rows: [label, rule text, tone, examples [dict kana, group, meaning, expected て-form]] */
  var TE_R = [
    ['る-verbs', 'る → て', 'green', [['たべる', 'ru', 'eat', 'たべて'], ['みる', 'ru', 'see', 'みて']]],
    ['う つ る', '→ って', 'blue', [['かう', 'u', 'buy', 'かって'], ['まつ', 'u', 'wait', 'まって'], ['かえる', 'u', 'go home', 'かえって']]],
    ['む ぶ ぬ', '→ んで', 'purple', [['よむ', 'u', 'read', 'よんで'], ['あそぶ', 'u', 'play', 'あそんで']]],
    ['く', '→ いて', 'amber', [['かく', 'u', 'write', 'かいて']]],
    ['ぐ', '→ いで', 'amber', [['およぐ', 'u', 'swim', 'およいで']]],
    ['す', '→ して', 'blue', [['はなす', 'u', 'speak', 'はなして']]],
    ['irregular', 'する · くる · いく', 'red', [['する', 'irr', 'do', 'して'], ['くる', 'irr', 'come', 'きて'], ['いく', 'u', 'go', 'いって']]]
  ];
  TE_R.forEach(function (r) { r[3].forEach(function (v) { if (teForm(v[0], v[1]) !== v[3]) throw new Error('n5-te-form: ' + v[0] + ' → ' + teForm(v[0], v[1])); }); });
  var TE_ALL = ['tjlptn5-a-1-st', 'tjlptn5-a-1-tb', 'tjlptn5-a-1-mc', 'tjlptn5-a-1-clerk', 'tjlptn5-a-1-guest', 'tjlptn5-a-1-bc', 'tjlptn5-a-1-bg', 'tjlptn5-a-1-ch', 'tjlptn5-a-1-moral'];
  var teRows = function (a, lit) {
    TE_R.forEach(function (r, k) {
      var id = 'tjlptn5-a-1-r' + k;
      a.rm(id, 'tjlptn5-on tjlptn5-dim');
      if (lit) a.add(id, lit.indexOf(k) >= 0 ? 'tjlptn5-on' : 'tjlptn5-dim');
    });
  };
  /* the machine: verbs [row, example] */
  var teMachine = function (a, picks) {
    a.text('tjlptn5-a-1-mc', '<div class="hd">dictionary → て-form</div>' + picks.map(function (p) {
      var r = TE_R[p[0]], v = r[3][p[1]];
      return '<div class="tjlptn5-a-mr ' + r[2] + '"><span><b>' + v[0] + '</b><small>' + v[2] + '</small></span><i>' + r[1] + '</i><b class="tjlptn5-a-te">' + teForm(v[0], v[1]) + '</b></div>';
    }).join(''));
  };
  /* actions linked with て: [japanese, romaji, english] */
  var TE_CH = [
    [R('朝', 'あさ') + ' ' + R('起', 'お') + 'きて', 'asa okite', 'get up in the morning'],
    ['シャワーを あびて', 'shawā o abite', 'take a shower'],
    [R('駅', 'えき') + 'まで ' + R('歩', 'ある') + 'きます', 'eki made arukimasu', 'walk to the station']
  ];
  S.push({
    level: 'adv', id: 'n5-te-form', title: 'The て-Form and 〜てください', pillar: 'Grammar', file: 'n5-te-form.md',
    tag: 'The て-form is the <b>Swiss-army knife</b> of verbs. Learn its sound rules once and use it for <b>requests</b> and for <b>linking actions</b>.',
    code: teCode.join('\n'),
    html: strip('tjlptn5-a-1-st') +
      I('tjlptn5-a-1-tb', 20, 62, '<div class="hd">rules by last kana</div>' + TE_R.map(function (r, k) {
        return '<div class="tjlptn5-li tjlptn5-a-rr ' + r[2] + '" id="tjlptn5-a-1-r' + k + '"><b>' + r[0] + '</b><i>' + r[1] + '</i><span>' + r[3].map(function (v) { return v[0] + '→' + v[3]; }).join(' · ') + '</span></div>';
      }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('tjlptn5-a-1-mc', 510, 62, '', { w: 270, cls: 'card gray hidden' }) +
      fig('tjlptn5-a-1-clerk', 90, 300, 'Ms Ono', 'clinic desk', 'green') +
      fig('tjlptn5-a-1-guest', 680, 300, 'Sam', 'visitor', 'blue') +
      bub('tjlptn5-a-1-bc', 40, 120, 400, 'bl', 'green') +
      bub('tjlptn5-a-1-bg', 420, 214, 340, 'br', 'blue') +
      I('tjlptn5-a-1-ch', 20, 90, '<div class="tjlptn5-a-chain">' + TE_CH.map(function (c, k) {
        return (k ? '<i>→</i>' : '') + '<div class="tjlptn5-li ' + (k < 2 ? 'blue' : 'green') + '" id="tjlptn5-a-1-c' + k + '">' + J([c[0], '', c[1], c[2]]) + '</div>';
      }).join('') + '</div><div class="tjlptn5-a-full">' + J([TE_CH.map(function (c) { return c[0]; }).join('、') + '。', '', TE_CH.map(function (c) { return c[1]; }).join(', '), 'I get up, take a shower, and walk to the station.']) + '</div>' +
        '<div class="tjlptn5-note">Only the <b>last</b> verb shows the tense: change あるきます to あるきました and the whole chain is past.</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('tjlptn5-a-1-moral', 'Read the last kana, apply its sound rule, and you have the て-form'),
    steps: [
      { line: teAt('# て形', 'Used for requests'), say: 'The <b>て-form</b> does not stand alone; it connects. With ください it makes <b>requests</b>, and it links actions into one sentence.', run: function (a) {
        a.text('tjlptn5-a-1-st', J([R('て形', 'てけい'), 'てけい', 'te-kei', 'the て-form']));
        teRows(a, null); teMachine(a, [[0, 0], [1, 0], [2, 0]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 3800 },
      { line: teAt('# る-verbs', 'drop る'), say: '<b>る-verbs</b> are easy again: drop る and add <b>て</b>. たべる → たべて, みる → みて.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['たべ<s>る</s> → たべて', '', 'tabe(ru) → tabete', 'drop る, add て']));
        teRows(a, [0]); teMachine(a, [[0, 0], [0, 1]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 3600 },
      { line: teAt('# う-verbs', 'う つ る'), say: 'For <b>う-verbs</b>, the last kana decides. う, つ and る all become a small <b>って</b>: かう → かって, まつ → まって, かえる → かえって.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['う・つ・る → って', '', 'u · tsu · ru → tte', 'a small っ']));
        teRows(a, [1]); teMachine(a, [[1, 0], [1, 1], [1, 2]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 4200 },
      { line: teAt('む ぶ ぬ'), say: 'む, ぶ and ぬ become <b>んで</b>, with a voiced で: よむ → よんで, あそぶ → あそんで.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['む・ぶ・ぬ → んで', '', 'mu · bu · nu → nde', 'ん + で']));
        teRows(a, [2]); teMachine(a, [[2, 0], [2, 1]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 3800 },
      { line: teAt('く → いて', 'ぐ → いで', 'す → して'), say: 'く → <b>いて</b>, ぐ → <b>いで</b>, す → <b>して</b>. かく → かいて, およぐ → およいで, はなす → はなして.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['く・ぐ・す', '', 'ku · gu · su', 'いて · いで · して']));
        teRows(a, [3, 4, 5]); teMachine(a, [[3, 0], [4, 0], [5, 0]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 4000 },
      { line: teAt('# Irregular', 'する → して', 'いく → いって'), say: 'Three to memorise: する → <b>して</b>, くる → <b>きて</b>, and いく → <b>いって</b>, the one く-verb that breaks the rule.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['して・きて・いって', '', 'shite · kite · itte', 'the exceptions']));
        teRows(a, [6]); teMachine(a, [[6, 0], [6, 1], [6, 2]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
        a.flash('tjlptn5-a-1-r6');
      }, wait: 4000 },
      { line: teAt('# Using it', '〜てください'), say: 'て-form + <b>ください</b> is a polite request. At a clinic desk: “Please write your name here” and “Please wait a moment”.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['〜てください', '', '-te kudasai', 'please do …']));
        a.text('tjlptn5-a-1-bc', J(['ここに ' + R('名前', 'なまえ') + 'を <b>かいて</b>ください。<br>すこし <b>まって</b>ください。', '', 'koko ni namae o kaite kudasai. sukoshi matte kudasai.', 'Please write your name here. Please wait a moment.']));
        a.text('tjlptn5-a-1-bg', J(['はい、わかりました。', '', 'hai, wakarimashita.', 'Yes, I understand.']));
        mood(a, 'tjlptn5-a-1-clerk', 'hap'); mood(a, 'tjlptn5-a-1-guest', null);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-clerk tjlptn5-a-1-guest tjlptn5-a-1-bc tjlptn5-a-1-bg');
      }, wait: 4400 },
      { line: teAt('Link actions'), say: 'The て-form also <b>chains actions in order</b>: get up, shower, walk to the station. Only the last verb carries ます.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['〜て、〜て、〜ます', '', '-te, -te, -masu', 'actions in order']));
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-ch');
        TE_CH.forEach(function (c, k) { a.later(300 + k * 500, function () { a.flash('tjlptn5-a-1-c' + k); }); });
      }, wait: 4400 },
      { line: teAt('# う-verbs', 'う つ る', 'む ぶ ぬ', 'く → いて', 'ぐ → いで', 'す → して'), say: 'Read the <b>last kana</b>, apply its sound rule, and remember the three exceptions. That one table unlocks requests and chains.', run: function (a) {
        a.text('tjlptn5-a-1-st', J([R('て形', 'てけい'), 'てけい', 'te-kei', 'one table, many uses']));
        teRows(a, null); teMachine(a, [[1, 2], [3, 0], [6, 2]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc tjlptn5-a-1-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Wanting: 〜たい ======================= */
  var taCode = [
    '# 〜たい · I want to …',
    'ます stem + たい: のみます → のみたい',
    'Add です to be polite: のみたいです',
    'The object can take を or が',
    '',
    '# たい bends like an い-adjective',
    'たくないです · do not want to',
    'たかったです · wanted to',
    'たくなかったです · did not want to',
    '',
    '# Who wants?',
    'たい is for your own wishes',
    'Ask a friend: なにが したいですか',
    '',
    '# Things vs actions',
    'A thing you want: N が ほしいです',
    'An action you want: V-たいです'
  ];
  var taAt = finder(taCode, 'n5-tai');
  /* forms of たい, built like an い-adjective from the stem 'のみた' */
  var TA_F = [
    ['want to', 'たいです', 'green'],
    ['do not want to', 'たくないです', 'red'],
    ['wanted to', 'たかったです', 'blue'],
    ['did not want to', 'たくなかったです', 'purple']
  ];
  var taForms = function (stem) { return TA_F.map(function (f) { return stem + f[1]; }); };
  var TA_EXP = ['のみたいです', 'のみたくないです', 'のみたかったです', 'のみたくなかったです'];
  if (taForms('のみ').join() !== TA_EXP.join()) throw new Error('n5-tai: forms drifted');
  var TA_ALL = ['tjlptn5-a-2-st', 'tjlptn5-a-2-bd', 'tjlptn5-a-2-fm', 'tjlptn5-a-2-nao', 'tjlptn5-a-2-th', 'tjlptn5-a-2-pr', 'tjlptn5-a-2-hs', 'tjlptn5-a-2-moral'];
  /* the stem builder: [stem, ending, ending tone] */
  var taBuild = function (a, stem, end, endTone, ro) {
    a.text('tjlptn5-a-2-b0', '<b>' + stem + '</b><small>stem</small>');
    a.text('tjlptn5-a-2-b1', '<b>' + end + '</b><small>' + ro + '</small>');
    tone(a, 'tjlptn5-a-2-b1', endTone);
  };
  var taTable = function (a, stem, lit) {
    taForms(stem).forEach(function (f, k) {
      var id = 'tjlptn5-a-2-f' + k;
      a.text(id, '<small>' + TA_F[k][0] + '</small><b>' + f + '</b>');
      a.rm(id, 'tjlptn5-on tjlptn5-dim');
      if (lit !== undefined) a.add(id, k === lit ? 'tjlptn5-on' : 'tjlptn5-dim');
    });
  };
  var taThink = function (a, s, m) { a.text('tjlptn5-a-2-th', J(s)); mood(a, 'tjlptn5-a-2-nao', m); };
  S.push({
    level: 'adv', id: 'n5-tai', title: 'Saying What You Want: 〜たい', pillar: 'Grammar', file: 'n5-tai.md',
    tag: 'Swap ます for <b>たい</b> and a verb becomes a wish. Then たい bends like an <b>い-adjective</b>.',
    code: taCode.join('\n'),
    html: strip('tjlptn5-a-2-st') +
      I('tjlptn5-a-2-bd', 40, 66, '<div class="tjlptn5-a-bld"><div class="tjlptn5-a-blk blue" id="tjlptn5-a-2-b0"></div><i>+</i><div class="tjlptn5-a-blk green" id="tjlptn5-a-2-b1"></div></div>', { w: 330, cls: 'hidden' }) +
      I('tjlptn5-a-2-fm', 420, 62, '<div class="hd">たい = an い-adjective ending</div>' + TA_F.map(function (f, k) {
        return '<div class="tjlptn5-a-fr ' + f[2] + '" id="tjlptn5-a-2-f' + k + '"></div>';
      }).join(''), { w: 360, cls: 'card gray hidden' }) +
      fig('tjlptn5-a-2-nao', 90, 300, 'Nao', 'student', 'purple') +
      I('tjlptn5-a-2-th', 170, 196, '', { w: 230, cls: 'tjlptn5-bub tjlptn5-a-think purple hidden' }) +
      I('tjlptn5-a-2-pr', 420, 276, '<div class="hd">spot the slip</div><div class="tjlptn5-pair">' +
        '<div class="tjlptn5-li tjlptn5-no">✗ ' + J(['のみたいます', '', 'nomitai masu']) + '</div><div class="tjlptn5-li tjlptn5-yes">✓ ' + J(['のみたいです', '', 'nomitai desu']) + '</div>' +
        '<div class="tjlptn5-why">たい takes です, not ます</div></div>', { w: 360, cls: 'card gray hidden' }) +
      I('tjlptn5-a-2-hs', 420, 62, '<div class="hd">a thing or an action?</div>' +
        '<div class="tjlptn5-li amber">' + J(['あたらしい かさが <b>ほしい</b>です。', '', 'atarashii kasa ga hoshii desu.', 'I want a new umbrella. (a thing)']) + '</div>' +
        '<div class="tjlptn5-li green">' + J(['かさを <b>かいたい</b>です。', '', 'kasa o kaitai desu.', 'I want to buy an umbrella. (an action)']) + '</div>', { w: 360, cls: 'card gray hidden' }) +
      moral('tjlptn5-a-2-moral', 'ます stem + たい = “want to”; then bend たい like any い-adjective'),
    steps: [
      { line: taAt('# 〜たい', 'ます stem'), say: 'Take the ます form, drop <b>ます</b>, and add <b>たい</b>: のみます → のみ<b>たい</b>, “want to drink”.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['のみ<s>ます</s> → のみたい', '', 'nomi(masu) → nomitai', 'want to drink']));
        taBuild(a, 'のみ', 'たい', 'green', 'tai');
        taThink(a, ['…のみたい', '', 'nomitai', '(I) want to drink'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 3800 },
      { line: taAt('Add です', 'The object can take'), say: 'Add <b>です</b> to be polite. The thing you want can take <b>を</b> or <b>が</b>: つめたい みずが のみたいです.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たいです', '', '-tai desu', 'polite']));
        taBuild(a, 'のみ', 'たいです', 'green', 'tai desu');
        taThink(a, ['つめたい みずが のみたいです。', '', 'tsumetai mizu ga nomitai desu.', 'I want to drink cold water.'], 'hap');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('# たい bends', 'たくないです'), say: 'たい ends in い, so it <b>bends like an い-adjective</b>. Not wanting: のみ<b>たくない</b>です.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たくないです', '', '-takunai desu', 'do not want to']));
        taBuild(a, 'のみ', 'たくないです', 'red', 'takunai desu');
        taTable(a, 'のみ', 1);
        taThink(a, ['コーヒーは のみたくないです。', '', 'kōhī wa nomitakunai desu.', 'I don’t want to drink coffee.'], 'sad');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('たかったです', 'たくなかったです'), say: 'Past: <b>たかった</b>です (wanted to) and <b>たくなかった</b>です (didn’t want to), exactly like たかい → たかかった.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たかったです', '', '-takatta desu', 'wanted to']));
        taBuild(a, 'のみ', 'たかったです', 'blue', 'takatta desu');
        taTable(a, 'のみ', 2);
        taThink(a, ['ジュースが のみたかったです。', '', 'jūsu ga nomitakatta desu.', 'I wanted to drink juice.'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('# たい bends', 'たくないです', 'たかったです', 'たくなかったです'), say: 'It works with any verb: いきます → <b>いきたい</b>. Nao dreams of a trip: 京都へ いきたいです.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['いき<s>ます</s> → いきたい', '', 'iki(masu) → ikitai', 'want to go']));
        taBuild(a, 'いき', 'たいです', 'green', 'tai desu');
        taTable(a, 'いき', 0);
        taThink(a, [R('京都', 'きょうと') + 'へ いきたいです！', '', 'Kyōto e ikitai desu!', 'I want to go to Kyoto!'], 'hap');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('# Who wants?', 'たい is for your own', 'Ask a friend'), say: 'たい states <b>your own</b> wish. You can ask a friend なにが したいですか, but don’t ask a boss or teacher “do you want to…?”: it sounds too direct.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['なにが したいですか', '', 'nani ga shitai desu ka?', 'What do you want to do?']));
        taBuild(a, 'し', 'たいですか', 'amber', 'tai desu ka');
        taThink(a, ['なにが したいですか。', '', 'nani ga shitai desu ka?', 'What do you want to do? (to a friend)'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4400 },
      { line: taAt('# たい bends'), say: 'A common slip: たい already ends the verb, so it takes <b>です</b>, never ます. のみたいます is wrong; のみたいです is right.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['たい ＋ です', '', 'tai + desu', 'not ます']));
        taBuild(a, 'のみ', 'たいです', 'green', 'tai desu');
        taTable(a, 'のみ', 0);
        taThink(a, ['のみたいです。', '', 'nomitai desu.', 'I want to drink (some).'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-pr tjlptn5-a-2-nao tjlptn5-a-2-th');
        a.flash('tjlptn5-a-2-pr', 'shake');
      }, wait: 4200 },
      { line: taAt('# Things vs actions', 'N が ほしい', 'V-たいです'), say: 'たい is for <b>actions</b>. For a <b>thing</b> you want, use <b>ほしい</b>: かさが ほしいです (I want an umbrella).', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['ほしい ・ 〜たい', '', 'hoshii · -tai', 'a thing · an action']));
        taBuild(a, 'かい', 'たいです', 'green', 'tai desu');
        taThink(a, ['かさが ほしい…', '', 'kasa ga hoshii…', 'I want an umbrella…'], 'sad');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-hs tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4200 },
      { line: taAt('# 〜たい', 'ます stem', '# たい bends'), say: 'Two moves: <b>ます stem + たい</b>, then bend たい like an い-adjective. Things you want take ほしい instead.', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たい', '', '-tai', 'I want to …']));
        taBuild(a, 'のみ', 'たい', 'green', 'tai');
        taTable(a, 'のみ');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. あります / います ======================= */
  var exCode = [
    '# ある・いる · there is / is (somewhere)',
    'あります · things and plants (cannot move)',
    'います · people and animals (move by themselves)',
    '',
    '# Saying where',
    'Place に Thing が あります',
    'つくえの うえに ほんが あります',
    'Thing は Place に あります (answering “where?”)',
    '',
    '# Position words: N の + position',
    'うえ on · した under · なか in',
    'まえ in front · うしろ behind · となり next to',
    '',
    '# Not there',
    'ありません · いません',
    '',
    '# Asking',
    'N は どこに いますか / ありますか'
  ];
  var exAt = finder(exCode, 'n5-exist');
  /* the room's things: id, label (ja), romaji, english, verb (a = あります, i = います) */
  var EX_O = {
    book: ['ほん', 'hon', 'book', 'a'],
    cat: ['ねこ', 'neko', 'cat', 'i'],
    bag: ['かばん', 'kaban', 'bag', 'a'],
    key: ['かぎ', 'kagi', 'key', 'a'],
    ken: ['けんさん', 'Ken-san', 'Ken', 'i']
  };
  /* sentences: [object key, japanese, romaji, english] — the verb must match the object type */
  var EX_S = {
    book: ['book', 'つくえの <b>うえ</b>に ほんが <b>あります</b>。', 'tsukue no ue ni hon ga arimasu.', 'There is a book on the desk.'],
    cat: ['cat', 'つくえの <b>した</b>に ねこが <b>います</b>。', 'tsukue no shita ni neko ga imasu.', 'There is a cat under the desk.'],
    bag: ['bag', 'つくえの <b>となり</b>に かばんが <b>あります</b>。', 'tsukue no tonari ni kaban ga arimasu.', 'There is a bag next to the desk.'],
    key: ['key', 'かぎは かばんの <b>なか</b>に <b>あります</b>。', 'kagi wa kaban no naka ni arimasu.', 'The key is in the bag.'],
    ken: ['ken', 'けんさんは ドアの <b>まえ</b>に <b>います</b>。', 'Ken-san wa doa no mae ni imasu.', 'Ken is in front of the door.']
  };
  Object.keys(EX_S).forEach(function (k) {
    var s = EX_S[k], v = EX_O[s[0]][3];
    if ((v === 'a') !== (s[1].indexOf('あります') >= 0) || (v === 'i') !== (s[1].indexOf('います') >= 0 && s[1].indexOf('あります') < 0)) throw new Error('n5-exist: verb does not match ' + k);
  });
  var EX_P = [['うえ', 'ue', 'on, above'], ['した', 'shita', 'under'], ['なか', 'naka', 'inside'], ['まえ', 'mae', 'in front'], ['うしろ', 'ushiro', 'behind'], ['となり', 'tonari', 'next to']];
  var EX_ALL = ['tjlptn5-a-3-st', 'tjlptn5-a-3-rm', 'tjlptn5-a-3-book', 'tjlptn5-a-3-cat', 'tjlptn5-a-3-bag', 'tjlptn5-a-3-key', 'tjlptn5-a-3-ken',
    'tjlptn5-a-3-av', 'tjlptn5-a-3-iv', 'tjlptn5-a-3-sp', 'tjlptn5-a-3-ps', 'tjlptn5-a-3-qa', 'tjlptn5-a-3-moral'];
  var exLit = function (a, key) {
    ['book', 'cat', 'bag', 'key', 'ken'].forEach(function (k) { a.rm('tjlptn5-a-3-' + k, 'tjlptn5-on'); });
    if (key && key !== 'ken') a.add('tjlptn5-a-3-' + key, 'tjlptn5-on');
  };
  var exSay = function (a, keys) {
    a.text('tjlptn5-a-3-sp', keys.map(function (k) {
      var s = EX_S[k];
      return '<div class="tjlptn5-li ' + (EX_O[s[0]][3] === 'i' ? 'green' : 'blue') + '">' + J([s[1], '', s[2], s[3]]) + '</div>';
    }).join(''));
  };
  var ROOM = '<svg viewBox="0 0 440 300" class="tjlptn5-a-rsvg" aria-hidden="true">' +
    '<rect x="1" y="1" width="438" height="298" rx="14" class="tjlptn5-a-wall"/>' +
    '<rect x="110" y="34" width="100" height="70" rx="4" class="tjlptn5-a-win"/><path d="M160 34 V104 M110 69 H210" class="tjlptn5-a-ln"/>' +
    '<rect x="350" y="64" width="70" height="198" rx="4" class="tjlptn5-a-door"/><circle cx="362" cy="168" r="4" class="tjlptn5-a-knob"/>' +
    '<path d="M1 262 H439" class="tjlptn5-a-floor"/>' +
    '<rect x="88" y="150" width="204" height="12" rx="3" class="tjlptn5-a-desk"/><path d="M100 162 V262 M280 162 V262" class="tjlptn5-a-leg"/></svg>' +
    '<span class="tjlptn5-a-lbl" style="left:160px;top:168px">つくえ desk</span><span class="tjlptn5-a-lbl" style="left:352px;top:44px">ドア door</span>';
  var CAT = '<svg viewBox="0 0 52 40" aria-hidden="true"><path d="M8 38 C6 24 12 16 22 16 L40 16 C46 16 48 24 48 38 Z" class="tjlptn5-a-fur"/>' +
    '<path d="M6 20 L8 6 L15 14 Z M24 14 L28 4 L31 14 Z" class="tjlptn5-a-fur"/><circle cx="17" cy="22" r="10" class="tjlptn5-a-fur"/>' +
    '<circle cx="14" cy="21" r="1.4" class="tjlptn5-a-eye2"/><circle cx="20" cy="21" r="1.4" class="tjlptn5-a-eye2"/></svg>';
  S.push({
    level: 'adv', id: 'n5-exist', title: 'There Is: あります and います', pillar: 'Grammar', file: 'n5-exist.md',
    tag: 'Japanese has two verbs for “there is”: <b>あります</b> for things, <b>います</b> for people and animals. A position word says <b>where</b>.',
    code: exCode.join('\n'),
    html: strip('tjlptn5-a-3-st') +
      I('tjlptn5-a-3-rm', 20, 62, ROOM, { w: 440, h: 300, cls: 'tjlptn5-a-room hidden' }) +
      I('tjlptn5-a-3-book', 168, 191, '<b>ほん</b>', { w: 60, cls: 'tjlptn5-a-obj tjlptn5-a-book blue hidden' }) +
      I('tjlptn5-a-3-cat', 176, 276, CAT + '<b>ねこ</b>', { w: 56, cls: 'tjlptn5-a-obj tjlptn5-a-cat green hidden' }) +
      I('tjlptn5-a-3-bag', 314, 274, '<b>かばん</b>', { w: 52, cls: 'tjlptn5-a-obj tjlptn5-a-bag blue hidden' }) +
      I('tjlptn5-a-3-key', 316, 238, '<b>かぎ</b>', { w: 48, cls: 'tjlptn5-a-obj tjlptn5-a-key amber hidden' }) +
      fig('tjlptn5-a-3-ken', 380, 232, 'Ken', '', 'green') +
      I('tjlptn5-a-3-av', 480, 62, '<div class="hd">あります</div><div class="tjlptn5-a-vt">things, plants</div><div class="tjlptn5-note">ほん · かばん · かぎ · き (tree)</div>', { w: 300, cls: 'card blue tjlptn5-a-vb hidden' }) +
      I('tjlptn5-a-3-iv', 480, 178, '<div class="hd">います</div><div class="tjlptn5-a-vt">people, animals</div><div class="tjlptn5-note">ひと · ねこ · いぬ (dog) · せんせい</div>', { w: 300, cls: 'card green tjlptn5-a-vb hidden' }) +
      I('tjlptn5-a-3-sp', 480, 62, '', { w: 300, cls: 'tjlptn5-a-sp hidden' }) +
      I('tjlptn5-a-3-ps', 480, 62, '<div class="hd">N の + position</div><div class="tjlptn5-grid tjlptn5-a-g2">' + EX_P.map(function (p, k) {
        return '<div class="blue" id="tjlptn5-a-3-p' + k + '"><b>' + p[0] + '</b><small>' + p[1] + ' · ' + p[2] + '</small></div>';
      }).join('') + '</div>', { w: 300, cls: 'card gray hidden' }) +
      I('tjlptn5-a-3-qa', 480, 224, '', { w: 300, cls: 'tjlptn5-a-sp hidden' }) +
      moral('tjlptn5-a-3-moral', 'Can it move by itself? います. If not, あります. Then add the place with に'),
    steps: [
      { line: exAt('# ある・いる', 'あります ·', 'います ·'), say: 'Two verbs mean “there is”. <b>あります</b> is for things and plants; <b>います</b> is for people and animals, things that move by themselves.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['あります・います', '', 'arimasu · imasu', 'there is']));
        exLit(a, null);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-av tjlptn5-a-3-iv');
      }, wait: 4000 },
      { line: exAt('# Saying where', 'Place に Thing', 'つくえの うえに'), say: 'The pattern is <b>place に thing が あります</b>. A book is a thing, so: つくえの うえに ほんが <b>あります</b>.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['〜に 〜が あります', '', 'ni … ga arimasu', 'there is … at …']));
        exLit(a, 'book'); exSay(a, ['book']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-sp');
      }, wait: 4000 },
      { line: exAt('います ·', 'Place に Thing'), say: 'A cat moves by itself, so it takes <b>います</b>: つくえの したに ねこが います.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['〜に 〜が います', '', 'ni … ga imasu', 'there is (a living thing)']));
        exLit(a, 'cat'); exSay(a, ['book', 'cat']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-sp');
      }, wait: 3800 },
      { line: exAt('# Position words', 'うえ on', 'まえ in front'), say: 'Positions are nouns joined with <b>の</b>: つくえの うえ (on the desk), つくえの した (under), となり (next to), なか (inside), まえ, うしろ.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['N の うえ・した・なか', '', 'no ue · shita · naka', 'position words']));
        exLit(a, 'bag');
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ps');
        EX_P.forEach(function (p, k) { a.later(200 + k * 200, function () { a.flash('tjlptn5-a-3-p' + k); }); });
      }, wait: 4400 },
      { line: exAt('Thing は Place に'), say: 'To say <b>where a known thing is</b>, flip it: <b>thing は place に あります</b>. かぎは かばんの なかに あります.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['〜は 〜に あります', '', 'wa … ni arimasu', '… is at …']));
        exLit(a, 'key'); exSay(a, ['bag', 'key']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-key tjlptn5-a-3-sp');
      }, wait: 4200 },
      { line: exAt('# Asking', 'N は どこに'), say: 'Ask with <b>どこに</b>: けんさんは どこに いますか. Ken is a person, so the answer uses います: ドアの まえに います.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['どこに いますか', '', 'doko ni imasu ka?', 'where is (he)?']));
        exLit(a, 'ken'); mood(a, 'tjlptn5-a-3-ken', 'hap');
        exSay(a, ['ken']);
        a.text('tjlptn5-a-3-qa', '<div class="tjlptn5-li amber">' + J(['けんさんは どこに いますか。', '', 'Ken-san wa doko ni imasu ka?', 'Where is Ken?']) + '</div>');
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ken tjlptn5-a-3-sp tjlptn5-a-3-qa');
      }, wait: 4200 },
      { line: exAt('# Not there', 'ありません'), say: 'Not there: <b>ありません</b> and <b>いません</b>. The cat walks off: もう ねこは いません. Use は to contrast what is missing.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['ありません・いません', '', 'arimasen · imasen', 'there is not']));
        exLit(a, null);
        a.text('tjlptn5-a-3-sp', '<div class="tjlptn5-li red">' + J(['つくえの したに ねこは いません。', '', 'tsukue no shita ni neko wa imasen.', 'There is no cat under the desk.']) + '</div>' +
          '<div class="tjlptn5-li red">' + J(['へやに テレビは ありません。', '', 'heya ni terebi wa arimasen.', 'There is no TV in the room.']) + '</div>');
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-bag tjlptn5-a-3-sp');
      }, wait: 4200 },
      { line: exAt('います ·', 'あります ·'), say: 'One test decides the verb: <b>can it move by itself?</b> A teacher, a dog → います. A tree, a car, a key → あります.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['うごく？', '', 'ugoku?', 'does it move by itself?']));
        exLit(a, null);
        exSay(a, ['book', 'cat', 'ken']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ken tjlptn5-a-3-sp');
      }, wait: 4000 },
      { line: exAt('# ある・いる', '# Saying where'), say: 'Choose the verb by <b>alive or not</b>, mark the place with <b>に</b>, and pin the spot with a position word.', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['あります・います', '', 'arimasu · imasu', 'things · living things']));
        exLit(a, null);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ken tjlptn5-a-3-av tjlptn5-a-3-iv tjlptn5-a-3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. First kanji ======================= */
  var kjCode = [
    '# 漢字 kanji · meaning + readings',
    'Each kanji has a meaning and usually 2+ readings',
    'kun (Japanese) reading: 人 ひと',
    'on (Chinese-based) reading: 人 ジン・ニン',
    '',
    '# Numbers',
    '一 二 三 四 五 六 七 八 九 十',
    '百 hundred · 千 thousand · 万 ten thousand · 円 yen',
    '',
    '# Days of the week',
    '日 sun · 月 moon · 火 fire · 水 water',
    '木 tree · 金 gold · 土 earth  + 曜日',
    'Dates: 一日 ついたち (1st) · 二日 ふつか · 三日 みっか',
    '',
    '# People',
    '人 person · 男 man · 女 woman · 子 child',
    '父 father · 母 mother · 友 friend',
    '先生 teacher · 学生 student',
    '',
    '# Readings change in words',
    'Learn kanji inside words, not alone'
  ];
  var kjAt = finder(kjCode, 'n5-kanji');
  /* groups: [kanji, reading shown, meaning] */
  var KJ_G = {
    num: [['一', 'いち', '1'], ['二', 'に', '2'], ['三', 'さん', '3'], ['四', 'よん・し', '4'], ['五', 'ご', '5'], ['六', 'ろく', '6'], ['七', 'なな・しち', '7'], ['八', 'はち', '8'], ['九', 'きゅう・く', '9'], ['十', 'じゅう', '10'],
      ['百', 'ひゃく', '100'], ['千', 'せん', '1,000'], ['万', 'まん', '10,000'], ['円', 'えん', 'yen']],
    day: [['日', 'にち', 'sun · day'], ['月', 'げつ', 'moon · month'], ['火', 'か', 'fire'], ['水', 'すい', 'water'], ['木', 'もく', 'tree'], ['金', 'きん', 'gold · money'], ['土', 'ど', 'earth'],
      ['年', 'ねん', 'year'], ['時', 'じ', 'o’clock'], ['分', 'ふん', 'minute'], ['週', 'しゅう', 'week']],
    ppl: [['人', 'ひと', 'person'], ['男', 'おとこ', 'man'], ['女', 'おんな', 'woman'], ['子', 'こ', 'child'], ['父', 'ちち', 'father'], ['母', 'はは', 'mother'], ['友', 'とも', 'friend'], ['先', 'せん', 'ahead'], ['生', 'せい', 'life'], ['学', 'がく', 'study']]
  };
  var kjCount = KJ_G.num.length + KJ_G.day.length + KJ_G.ppl.length;
  if (kjCount !== 35) throw new Error('n5-kanji: expected 35 kanji, got ' + kjCount);
  /* focus cards: kanji, meaning, kun, on, example words [word (ruby), romaji, english] */
  var KJ_F = {
    hito: ['人', 'person', 'ひと', 'ジン・ニン', [[R('一人', 'ひとり'), 'hitori', 'one person (special)'], [R('日本人', 'にほんじん'), 'nihonjin', 'a Japanese person'], [R('三人', 'さんにん'), 'sannin', 'three people']]],
    yen: ['円', 'yen; circle', 'まる(い)', 'エン', [[R('百円', 'ひゃくえん'), 'hyaku en', '100 yen'], [R('三千円', 'さんぜんえん'), 'sanzen en', '3,000 yen'], [R('一万円', 'いちまんえん'), 'ichiman en', '10,000 yen']]],
    hi: ['日', 'sun; day', 'ひ・か', 'ニチ・ジツ', [[R('日曜日', 'にちようび'), 'nichiyōbi', 'Sunday'], [R('一日', 'ついたち'), 'tsuitachi', 'the 1st (of a month)'], [R('三日', 'みっか'), 'mikka', 'the 3rd; three days']]],
    gaku: ['学', 'study', 'まな(ぶ)', 'ガク', [[R('学生', 'がくせい'), 'gakusei', 'student'], [R('先生', 'せんせい'), 'sensei', 'teacher'], [R('大学', 'だいがく'), 'daigaku', 'university']]]
  };
  var KJ_ALL = ['tjlptn5-a-4-st', 'tjlptn5-a-4-fc', 'tjlptn5-a-4-gr', 'tjlptn5-a-4-wd', 'tjlptn5-a-4-mp', 'tjlptn5-a-4-moral'];
  var kjFocus = function (a, key) {
    var f = KJ_F[key];
    a.text('tjlptn5-a-4-fc', '<div class="tjlptn5-a-big">' + f[0] + '</div><div class="tjlptn5-a-mean">' + f[1] + '</div>' +
      '<div class="field"><span>kun</span><b>' + f[2] + '</b></div><div class="field"><span>on</span><b>' + f[3] + '</b></div>');
    a.text('tjlptn5-a-4-wd', '<div class="tjlptn5-a-words">' + f[4].map(function (w) { return '<div class="tjlptn5-li blue">' + J([w[0], '', w[1], w[2]]) + '</div>'; }).join('') + '</div>');
  };
  var kjGroup = function (a, key, hd, lit) {
    a.text('tjlptn5-a-4-gr', '<div class="hd">' + hd + '</div><div class="tjlptn5-tiles tjlptn5-a-kt">' + KJ_G[key].map(function (k, n) {
      return '<div class="tjlptn5-tile ' + (lit && lit.indexOf(n) >= 0 ? 'amber tjlptn5-on' : 'blue') + '"><b>' + k[0] + '</b><small>' + k[1] + '</small><i>' + k[2] + '</i></div>';
    }).join('') + '</div>');
  };
  S.push({
    level: 'adv', id: 'n5-kanji', title: 'First Kanji: Numbers, Days and People', pillar: 'Kanji', file: 'n5-kanji.md',
    tag: 'Each kanji carries a <b>meaning</b> and usually two kinds of <b>reading</b>. Start with three families: numbers, days and people.',
    code: kjCode.join('\n'),
    html: strip('tjlptn5-a-4-st') +
      I('tjlptn5-a-4-fc', 20, 62, '', { w: 220, cls: 'card purple tjlptn5-a-fc hidden' }) +
      I('tjlptn5-a-4-gr', 260, 62, '', { w: 520, cls: 'card gray hidden' }) +
      I('tjlptn5-a-4-wd', 20, 300, '', { w: 760, cls: 'hidden' }) +
      I('tjlptn5-a-4-mp', 260, 62, '', { w: 520, cls: 'card gray hidden' }) +
      moral('tjlptn5-a-4-moral', 'Learn each kanji inside real words: the word tells you which reading to use'),
    steps: [
      { line: kjAt('# 漢字', 'Each kanji', 'kun', 'on'), say: 'A kanji has a <b>meaning</b> and usually two kinds of reading: a native <b>kun</b> reading (人 ひと) and a Chinese-based <b>on</b> reading (ジン, ニン).', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('漢字', 'かんじ'), 'かんじ', 'kanji', 'meaning + readings']));
        kjFocus(a, 'hito');
        a.text('tjlptn5-a-4-mp', '<div class="hd">one kanji, three readings</div><div class="tjlptn5-a-map">' +
          '<div class="tjlptn5-li green"><b>ひと</b> alone: ' + R('人', 'ひと') + ' (a person)</div><div class="tjlptn5-li blue"><b>じん</b> nationality: ' + R('日本人', 'にほんじん') + '</div><div class="tjlptn5-li amber"><b>にん</b> counting: ' + R('三人', 'さんにん') + '</div></div>');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-mp tjlptn5-a-4-wd');
      }, wait: 4400 },
      { line: kjAt('# Numbers', '一 二 三'), say: 'Numbers first. 一, 二, 三 are simply <b>one, two, three strokes</b>. 四 to 十 are shapes to memorise; their readings are the numbers you know.', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('数字', 'すうじ'), 'すうじ', 'sūji', 'number kanji']));
        kjGroup(a, 'num', 'numbers · 14 kanji', [0, 1, 2]);
        kjFocus(a, 'yen');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-gr');
      }, wait: 4000 },
      { line: kjAt('百 hundred'), say: 'With <b>百 千 万</b> and <b>円</b> you can read any price tag: 三千円 is さんぜんえん, 一万円 is いちまんえん.', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('三千円', 'さんぜんえん'), 'さんぜんえん', 'sanzen en', '3,000 yen']));
        kjGroup(a, 'num', 'numbers · 14 kanji', [10, 11, 12, 13]);
        kjFocus(a, 'yen');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4000 },
      { line: kjAt('# Days of the week', '日 sun', '木 tree'), say: 'The seven days are named after <b>sun, moon and five elements</b>: 日 月 火 水 木 金 土. Add 曜日: 月曜日 げつようび is Monday.', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('曜日', 'ようび'), 'ようび', 'yōbi', 'days of the week']));
        kjGroup(a, 'day', 'days and time · 11 kanji', [0, 1, 2, 3, 4, 5, 6]);
        kjFocus(a, 'hi');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-gr');
      }, wait: 4200 },
      { line: kjAt('Dates:'), say: '日 has many readings. In dates, the first days are special: <b>一日 ついたち</b> (the 1st), 二日 ふつか, 三日 みっか. 一日 read いちにち means “one day”.', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('日', 'ひ'), 'ひ・か・にち', 'hi · ka · nichi', 'one kanji, many readings']));
        kjGroup(a, 'day', 'days and time · 11 kanji', [0, 7, 8, 9, 10]);
        kjFocus(a, 'hi');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4400 },
      { line: kjAt('# People', '人 person', '父 father'), say: 'People kanji often appear together: <b>男の子</b> おとこのこ (a boy), <b>女の人</b> おんなのひと (a woman), <b>友だち</b> ともだち (a friend).', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('人', 'ひと'), 'ひと', 'hito', 'people']));
        kjGroup(a, 'ppl', 'people and school · 10 kanji', [0, 1, 2, 3, 4, 5, 6]);
        a.text('tjlptn5-a-4-wd', '<div class="tjlptn5-a-words">' + [[R('男', 'おとこ') + 'の' + R('子', 'こ'), 'otoko no ko', 'a boy'], [R('女', 'おんな') + 'の' + R('人', 'ひと'), 'onna no hito', 'a woman'], [R('友', 'とも') + 'だち', 'tomodachi', 'a friend']].map(function (w) {
          return '<div class="tjlptn5-li green">' + J([w[0], '', w[1], w[2]]) + '</div>';
        }).join('') + '</div>');
        kjFocus(a, 'hito');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4200 },
      { line: kjAt('先生 teacher'), say: 'Two kanji often team up as one word: <b>先 + 生 = 先生</b> せんせい (teacher), <b>学 + 生 = 学生</b> がくせい (student).', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('先生', 'せんせい') + '・' + R('学生', 'がくせい'), '', 'sensei · gakusei', 'teacher · student']));
        kjGroup(a, 'ppl', 'people and school · 10 kanji', [7, 8, 9]);
        kjFocus(a, 'gaku');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4200 },
      { line: kjAt('# Readings change', 'Learn kanji inside'), say: 'Which reading? The <b>word</b> decides. So learn kanji inside words with their furigana, not as lone characters.', run: function (a) {
        a.text('tjlptn5-a-4-st', J(['ことばで おぼえる', '', 'kotoba de oboeru', 'learn through words']));
        kjFocus(a, 'hito');
        a.text('tjlptn5-a-4-mp', '<div class="hd">same kanji, different readings</div><div class="tjlptn5-a-map">' +
          '<div class="tjlptn5-li green">' + R('人', 'ひと') + ' · ' + R('日本人', 'にほんじん') + ' · ' + R('三人', 'さんにん') + ' · ' + R('一人', 'ひとり') + '</div>' +
          '<div class="tjlptn5-li blue">' + R('日', 'ひ') + ' · ' + R('日曜日', 'にちようび') + ' · ' + R('三日', 'みっか') + ' · ' + R('一日', 'ついたち') + '</div>' +
          '<div class="tjlptn5-li amber">' + R('生', 'い') + 'きる · ' + R('学生', 'がくせい') + ' · ' + R('先生', 'せんせい') + '</div></div>');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-mp tjlptn5-a-4-wd');
      }, wait: 4200 },
      { line: kjAt('# 漢字', '# Numbers', '# Days', '# People'), say: 'Three families, 35 kanji: <b>numbers</b>, <b>days and time</b>, and <b>people</b>. Each one comes with its readings and real words.', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('漢字', 'かんじ'), 'かんじ', 'kanji', 'numbers · days · people']));
        kjFocus(a, 'gaku');
        kjGroup(a, 'num', 'numbers · 14 kanji');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-te-form': {
      facts: [['て形 te-form', 'The connecting form of a verb'], ['う・つ・る → って', 'かう → かって'], ['む・ぶ・ぬ → んで', 'よむ → よんで'],
        ['く → いて · ぐ → いで', 'かく → かいて · およぐ → およいで'], ['す → して', 'はなす → はなして'], ['いく → いって', 'The exception among く-verbs']],
      pitfalls: ['Writing いいて for いく: the て-form is いって.', 'Treating かえる (go home) as a る-verb: it is an う-verb, so かえって.',
        'Putting the tense on every verb in a chain: only the last verb shows past or non-past.'],
      uses: ['Polite requests in shops, offices and clinics: 〜てください.', 'Telling a sequence of actions: your morning, a route, a recipe.'],
      interview: [{ q: 'Give the て-form of まつ, よむ and する.', a: 'まって, よんで, して.' }]
    },
    'n5-tai': {
      facts: [['〜たい', 'Want to (do): ます stem + たい'], ['〜たくない', 'Do not want to'], ['〜たかった', 'Wanted to'], ['ほしい', 'Want (a thing): N が ほしい']],
      pitfalls: ['Saying 〜たいます: たい takes です.', 'Using たい for things: “I want a car” is くるまが ほしいです.',
        'Asking a superior 〜たいですか: it sounds too direct; offer instead.'],
      uses: ['Talking about plans and travel wishes.', 'Ordering: なにが たべたいですか among friends.'],
      interview: [{ q: 'How do you say “I didn’t want to go”?', a: 'いきたくなかったです。 (いきます → いきたい → いきたくなかった + です)' }]
    },
    'n5-exist': {
      facts: [['あります', 'Exists (things, plants)'], ['います', 'Exists (people, animals)'], ['Place に N が あります', 'There is N at the place'],
        ['N は Place に あります', 'N is at the place'], ['うえ・した・なか・まえ・うしろ・となり', 'Position words, joined with の']],
      pitfalls: ['Using あります for a person: people take います.', 'Using で for location of existence: it is に (へやに います).',
        'Forgetting の before a position: つくえの うえ, not つくえ うえ.'],
      uses: ['Asking where things are in a shop or station.', 'Describing your room, office or town.'],
      interview: [{ q: 'Say “There are two students in the classroom.”', a: 'きょうしつに がくせいが ふたり います。' }]
    },
    'n5-kanji': {
      facts: [['訓読み kun’yomi', 'Native reading: 人 ひと'], ['音読み on’yomi', 'Chinese-based reading: 人 ジン・ニン'], ['曜日 yōbi', 'Day of the week: 月曜日'],
        ['一日', 'ついたち = the 1st · いちにち = one day'], ['N5 scope', 'Roughly 100 kanji; this lesson covers 35 of the most common']],
      pitfalls: ['Learning one reading per kanji: most have several.', 'Reading 一人 as いちにん: it is ひとり.',
        'Mixing 人 (person) and 入 (enter): the strokes cross differently.'],
      uses: ['Prices, timetables and calendars use number and day kanji.', 'Signs: 男 and 女 on doors, 円 on price tags.'],
      interview: [{ q: 'Why does 人 have different readings in 日本人 and 三人?', a: 'Both are on readings: ジン for nationality and ニン when counting people. The word decides which one is used.' }]
    }
  });
})();

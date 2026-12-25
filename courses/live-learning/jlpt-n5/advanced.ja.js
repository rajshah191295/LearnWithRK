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
    '# て形 te-kei · て形',
    '依頼と、動作をつなぐときに使います',
    '',
    '# る動詞',
    'る をとって + て: たべる → たべて',
    '',
    '# う動詞: 最後のかなを見ます',
    'う つ る → って: かう → かって',
    'む ぶ ぬ → んで: よむ → よんで',
    'く → いて: かく → かいて',
    'ぐ → いで: およぐ → およいで',
    'す → して: はなす → はなして',
    '',
    '# 不規則動詞',
    'する → して · くる → きて',
    'いく → いって (いいて ではありません)',
    '',
    '# 使い方',
    '〜てください · 〜してください',
    '動作を順番につなぐ: 〜て、〜て、〜ます'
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
    ['る動詞: る をとって + ます (たべる → たべます)', 'る → て', 'green', [['たべる', 'ru', 'eat', 'たべて'], ['みる', 'ru', '見る', 'みて']]],
    ['う つ る', '→ って', 'blue', [['かう', 'u', '買う', 'かって'], ['まつ', 'u', '待つ', 'まって'], ['かえる', 'u', '帰る', 'かえって']]],
    ['む ぶ ぬ', '→ んで', 'purple', [['よむ', 'u', '読む', 'よんで'], ['あそぶ', 'u', '遊ぶ', 'あそんで']]],
    ['く', '→ いて', 'amber', [['かく', 'u', '書く', 'かいて']]],
    ['ぐ', '→ いで', 'amber', [['およぐ', 'u', '泳ぐ', 'およいで']]],
    ['す', '→ して', 'blue', [['はなす', 'u', '話す', 'はなして']]],
    ['不規則', 'する · くる · いく', 'red', [['する', 'irr', 'do', 'して'], ['くる', 'irr', '来る', 'きて'], ['いく', 'u', 'go', 'いって']]]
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
    a.text('tjlptn5-a-1-mc', '<div class="hd">辞書形 → て形</div>' + picks.map(function (p) {
      var r = TE_R[p[0]], v = r[3][p[1]];
      return '<div class="tjlptn5-a-mr ' + r[2] + '"><span><b>' + v[0] + '</b><small>' + v[2] + '</small></span><i>' + r[1] + '</i><b class="tjlptn5-a-te">' + teForm(v[0], v[1]) + '</b></div>';
    }).join(''));
  };
  /* actions linked with て: [japanese, romaji, english] */
  var TE_CH = [
    [R('朝', 'あさ') + ' ' + R('起', 'お') + 'きて', 'asa okite', '朝起きる'],
    ['シャワーを あびて', 'shawā o abite', 'シャワーを浴びる'],
    [R('駅', 'えき') + 'まで ' + R('歩', 'ある') + 'きます', 'eki made arukimasu', '駅まで歩く']
  ];
  S.push({
    level: 'adv', id: 'n5-te-form', title: 'て形と〜てください', pillar: '文法', file: 'n5-te-form.md',
    tag: 'て形は動詞の<b>万能ナイフ</b>です。音のルールを一度覚えれば、<b>依頼</b>にも<b>動作をつなぐ</b>のにも使えます。',
    code: teCode.join('\n'),
    html: strip('tjlptn5-a-1-st') +
      I('tjlptn5-a-1-tb', 20, 62, '<div class="hd">最後のかなで決まるルール</div>' + TE_R.map(function (r, k) {
        return '<div class="tjlptn5-li tjlptn5-a-rr ' + r[2] + '" id="tjlptn5-a-1-r' + k + '"><b>' + r[0] + '</b><i>' + r[1] + '</i><span>' + r[3].map(function (v) { return v[0] + '→' + v[3]; }).join(' · ') + '</span></div>';
      }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('tjlptn5-a-1-mc', 510, 62, '', { w: 270, cls: 'card gray hidden' }) +
      fig('tjlptn5-a-1-clerk', 90, 300, '小野さん', 'クリニック受付', 'green') +
      fig('tjlptn5-a-1-guest', 680, 300, 'サム', '来院者', 'blue') +
      bub('tjlptn5-a-1-bc', 40, 120, 400, 'bl', 'green') +
      bub('tjlptn5-a-1-bg', 420, 214, 340, 'br', 'blue') +
      I('tjlptn5-a-1-ch', 20, 90, '<div class="tjlptn5-a-chain">' + TE_CH.map(function (c, k) {
        return (k ? '<i>→</i>' : '') + '<div class="tjlptn5-li ' + (k < 2 ? 'blue' : 'green') + '" id="tjlptn5-a-1-c' + k + '">' + J([c[0], '', c[1], c[2]]) + '</div>';
      }).join('') + '</div><div class="tjlptn5-a-full">' + J([TE_CH.map(function (c) { return c[0]; }).join('、') + '。', '', TE_CH.map(function (c) { return c[1]; }).join(', '), '朝起きて、シャワーを浴びて、駅まで歩きます。']) + '</div>' +
        '<div class="tjlptn5-note">時制を表すのは<b>最後</b>の動詞だけです。あるきます を あるきました にすると、全体が過去になります。</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('tjlptn5-a-1-moral', '最後のかなを見て、その音のルールを当てはめれば、て形のできあがり'),
    steps: [
      { line: teAt('# て形', '依頼と、動作をつなぐときに使います'), say: '<b>て形</b>は単独では使わず、文をつなぎます。ください と組み合わせると<b>依頼</b>になり、動作を一つの文につなぐこともできます。', run: function (a) {
        a.text('tjlptn5-a-1-st', J([R('て形', 'てけい'), 'てけい', 'te-kei', 'て形']));
        teRows(a, null); teMachine(a, [[0, 0], [1, 0], [2, 0]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 3800 },
      { line: teAt('# る動詞', 'る をとって + て: たべる → たべて'), say: '<b>る動詞</b>はここでも簡単です。る をとって<b>て</b>をつけます。たべる → たべて、みる → みて。', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['たべ<s>る</s> → たべて', '', 'tabe(ru) → tabete', 'る をとって て をつける']));
        teRows(a, [0]); teMachine(a, [[0, 0], [0, 1]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 3600 },
      { line: teAt('# う動詞: 最後のかなを見ます', 'う つ る'), say: '<b>う動詞</b>は最後のかなで決まります。う・つ・る はすべて小さい<b>って</b>になります: かう → かって、まつ → まって、かえる → かえって。', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['う・つ・る → って', '', 'u · tsu · ru → tte', '小さい っ']));
        teRows(a, [1]); teMachine(a, [[1, 0], [1, 1], [1, 2]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 4200 },
      { line: teAt('む ぶ ぬ'), say: 'む・ぶ・ぬ は濁った で をともなう<b>んで</b>になります: よむ → よんで、あそぶ → あそんで。', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['む・ぶ・ぬ → んで', '', 'mu · bu · nu → nde', 'ん + で']));
        teRows(a, [2]); teMachine(a, [[2, 0], [2, 1]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 3800 },
      { line: teAt('く → いて', 'ぐ → いで', 'す → して'), say: 'く → <b>いて</b>, ぐ → <b>いで</b>, す → <b>して</b>. かく → かいて, およぐ → およいで, はなす → はなして.', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['く・ぐ・す', '', 'ku · gu · su', 'いて · いで · して']));
        teRows(a, [3, 4, 5]); teMachine(a, [[3, 0], [4, 0], [5, 0]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
      }, wait: 4000 },
      { line: teAt('# 不規則動詞', 'する → して', 'いく → いって'), say: '覚えるのは3つ: する → <b>して</b>、くる → <b>きて</b>、そして く で終わる動詞の中で唯一ルールから外れる いく → <b>いって</b>。', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['して・きて・いって', '', 'shite · kite · itte', '例外']));
        teRows(a, [6]); teMachine(a, [[6, 0], [6, 1], [6, 2]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc');
        a.flash('tjlptn5-a-1-r6');
      }, wait: 4000 },
      { line: teAt('# 使い方', '〜てください'), say: 'て形 + <b>ください</b>はていねいな依頼です。クリニックの受付で「ここに名前を書いてください」「少し待ってください」。', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['〜てください', '', '-te kudasai', '〜してください']));
        a.text('tjlptn5-a-1-bc', J(['ここに ' + R('名前', 'なまえ') + 'を <b>かいて</b>ください。<br>すこし <b>まって</b>ください。', '', 'koko ni namae o kaite kudasai. sukoshi matte kudasai.', 'ここに名前を書いてください。少し待ってください。']));
        a.text('tjlptn5-a-1-bg', J(['はい、わかりました。', '', 'hai, wakarimashita.', 'はい、わかりました。']));
        mood(a, 'tjlptn5-a-1-clerk', 'hap'); mood(a, 'tjlptn5-a-1-guest', null);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-clerk tjlptn5-a-1-guest tjlptn5-a-1-bc tjlptn5-a-1-bg');
      }, wait: 4400 },
      { line: teAt('動作を順番につなぐ: 〜て、〜て、〜ます'), say: 'て形は<b>動作を順番につなぐ</b>こともできます。起きて、シャワーを浴びて、駅まで歩く。ます がつくのは最後の動詞だけです。', run: function (a) {
        a.text('tjlptn5-a-1-st', J(['〜て、〜て、〜ます', '', '-te, -te, -masu', '順番に並んだ動作']));
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-ch');
        TE_CH.forEach(function (c, k) { a.later(300 + k * 500, function () { a.flash('tjlptn5-a-1-c' + k); }); });
      }, wait: 4400 },
      { line: teAt('# う動詞: 最後のかなを見ます', 'う つ る', 'む ぶ ぬ', 'く → いて', 'ぐ → いで', 'す → して'), say: '<b>最後のかな</b>を見て音のルールを当てはめ、例外3つを覚えましょう。この表一枚で、依頼も動作のつなぎもできるようになります。', run: function (a) {
        a.text('tjlptn5-a-1-st', J([R('て形', 'てけい'), 'てけい', 'te-kei', '表一枚で、いろいろな使い方']));
        teRows(a, null); teMachine(a, [[1, 2], [3, 0], [6, 2]]);
        paint(a, TE_ALL, 'tjlptn5-a-1-st tjlptn5-a-1-tb tjlptn5-a-1-mc tjlptn5-a-1-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Wanting: 〜たい ======================= */
  var taCode = [
    '# 〜たい · 〜したい',
    'ます形の語幹 + たい: のみます → のみたい',
    'です をつけるとていねい: のみたいです',
    '目的語には を も が も使えます',
    '',
    '# たい は い形容詞のように変化します',
    'たくないです · 〜したくない',
    'たかったです · 〜したかった',
    'たくなかったです · 〜したくなかった',
    '',
    '# だれがほしい？',
    'たい は自分の希望に使います',
    '友だちに聞く: なにが したいですか',
    '',
    '# もの と 動作',
    'ほしいもの: N が ほしいです',
    'したいこと: V-たいです'
  ];
  var taAt = finder(taCode, 'n5-tai');
  /* forms of たい, built like an い-adjective from the stem 'のみた' */
  var TA_F = [
    ['〜したい', 'たいです', 'green'],
    ['〜したくない', 'たくないです', 'red'],
    ['〜したかった', 'たかったです', 'blue'],
    ['〜したくなかった', 'たくなかったです', 'purple']
  ];
  var taForms = function (stem) { return TA_F.map(function (f) { return stem + f[1]; }); };
  var TA_EXP = ['のみたいです', 'のみたくないです', 'のみたかったです', 'のみたくなかったです'];
  if (taForms('のみ').join() !== TA_EXP.join()) throw new Error('n5-tai: forms drifted');
  var TA_ALL = ['tjlptn5-a-2-st', 'tjlptn5-a-2-bd', 'tjlptn5-a-2-fm', 'tjlptn5-a-2-nao', 'tjlptn5-a-2-th', 'tjlptn5-a-2-pr', 'tjlptn5-a-2-hs', 'tjlptn5-a-2-moral'];
  /* the stem builder: [stem, ending, ending tone] */
  var taBuild = function (a, stem, end, endTone, ro) {
    a.text('tjlptn5-a-2-b0', '<b>' + stem + '</b><small>語幹</small>');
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
    level: 'adv', id: 'n5-tai', title: 'したいことを言う: 〜たい', pillar: '文法', file: 'n5-tai.md',
    tag: 'ます を<b>たい</b>に替えると、動詞が希望を表します。さらに たい は<b>い形容詞</b>のように変化します。',
    code: taCode.join('\n'),
    html: strip('tjlptn5-a-2-st') +
      I('tjlptn5-a-2-bd', 40, 66, '<div class="tjlptn5-a-bld"><div class="tjlptn5-a-blk blue" id="tjlptn5-a-2-b0"></div><i>+</i><div class="tjlptn5-a-blk green" id="tjlptn5-a-2-b1"></div></div>', { w: 330, cls: 'hidden' }) +
      I('tjlptn5-a-2-fm', 420, 62, '<div class="hd">たい = い形容詞の語尾</div>' + TA_F.map(function (f, k) {
        return '<div class="tjlptn5-a-fr ' + f[2] + '" id="tjlptn5-a-2-f' + k + '"></div>';
      }).join(''), { w: 360, cls: 'card gray hidden' }) +
      fig('tjlptn5-a-2-nao', 90, 300, 'ナオ', '学生', 'purple') +
      I('tjlptn5-a-2-th', 170, 196, '', { w: 230, cls: 'tjlptn5-bub tjlptn5-a-think purple hidden' }) +
      I('tjlptn5-a-2-pr', 420, 276, '<div class="hd">まちがいを見つけよう</div><div class="tjlptn5-pair">' +
        '<div class="tjlptn5-li tjlptn5-no">✗ ' + J(['のみたいます', '', 'nomitai masu']) + '</div><div class="tjlptn5-li tjlptn5-yes">✓ ' + J(['のみたいです', '', 'nomitai desu']) + '</div>' +
        '<div class="tjlptn5-why">たい には です をつけます。ます ではありません</div></div>', { w: 360, cls: 'card gray hidden' }) +
      I('tjlptn5-a-2-hs', 420, 62, '<div class="hd">ものか、動作か?</div>' +
        '<div class="tjlptn5-li amber">' + J(['あたらしい かさが <b>ほしい</b>です。', '', 'atarashii kasa ga hoshii desu.', '新しいかさがほしいです。(もの)']) + '</div>' +
        '<div class="tjlptn5-li green">' + J(['かさを <b>かいたい</b>です。', '', 'kasa o kaitai desu.', 'かさを買いたいです。(動作)']) + '</div>', { w: 360, cls: 'card gray hidden' }) +
      moral('tjlptn5-a-2-moral', 'ます形の語幹 + たい =「〜したい」。あとは たい を い形容詞と同じように変化させます'),
    steps: [
      { line: taAt('# 〜たい', 'ます形の語幹 + たい: のみます → のみたい'), say: 'ます形から<b>ます</b>をとって<b>たい</b>をつけます: のみます → のみ<b>たい</b>、「飲みたい」。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['のみ<s>ます</s> → のみたい', '', 'nomi(masu) → nomitai', '飲みたい']));
        taBuild(a, 'のみ', 'たい', 'green', 'tai');
        taThink(a, ['…のみたい', '', 'nomitai', '(わたしは)飲みたい'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 3800 },
      { line: taAt('です をつけるとていねい: のみたいです', '目的語には を も が も使えます'), say: '<b>です</b>をつけるとていねいになります。ほしいものには<b>を</b>も<b>が</b>も使えます: つめたい みずが のみたいです。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たいです', '', '-tai desu', 'ていねい']));
        taBuild(a, 'のみ', 'たいです', 'green', 'tai desu');
        taThink(a, ['つめたい みずが のみたいです。', '', 'tsumetai mizu ga nomitai desu.', '冷たい水が飲みたいです。'], 'hap');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('# たい は い形容詞のように変化します', 'たくないです'), say: 'たい は い で終わるので、<b>い形容詞のように変化</b>します。したくないとき: のみ<b>たくない</b>です。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たくないです', '', '-takunai desu', '〜したくない']));
        taBuild(a, 'のみ', 'たくないです', 'red', 'takunai desu');
        taTable(a, 'のみ', 1);
        taThink(a, ['コーヒーは のみたくないです。', '', 'kōhī wa nomitakunai desu.', 'コーヒーは飲みたくないです。'], 'sad');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('たかったです', 'たくなかったです'), say: '過去: <b>たかった</b>です (〜したかった) と <b>たくなかった</b>です (〜したくなかった)。たかい → たかかった とまったく同じです。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たかったです', '', '-takatta desu', '〜したかった']));
        taBuild(a, 'のみ', 'たかったです', 'blue', 'takatta desu');
        taTable(a, 'のみ', 2);
        taThink(a, ['ジュースが のみたかったです。', '', 'jūsu ga nomitakatta desu.', 'ジュースが飲みたかったです。'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('# たい は い形容詞のように変化します', 'たくないです', 'たかったです', 'たくなかったです'), say: 'どの動詞にも使えます: いきます → <b>いきたい</b>。ナオさんは旅行を夢見ています: 京都へ いきたいです。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['いき<s>ます</s> → いきたい', '', 'iki(masu) → ikitai', '行きたい']));
        taBuild(a, 'いき', 'たいです', 'green', 'tai desu');
        taTable(a, 'いき', 0);
        taThink(a, [R('京都', 'きょうと') + 'へ いきたいです！', '', 'Kyōto e ikitai desu!', '京都へ行きたい!'], 'hap');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4000 },
      { line: taAt('# だれがほしい？', 'たい は自分の希望に使います', '友だちに聞く: なにが したいですか'), say: 'たい が表すのは<b>自分の</b>希望です。友だちには なにが したいですか と聞けますが、上司や先生に「〜したいですか」と聞くのは直接的すぎます。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['なにが したいですか', '', 'nani ga shitai desu ka?', '何がしたいですか?']));
        taBuild(a, 'し', 'たいですか', 'amber', 'tai desu ka');
        taThink(a, ['なにが したいですか。', '', 'nani ga shitai desu ka?', '何がしたいですか? (友だちに)'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4400 },
      { line: taAt('# たい は い形容詞のように変化します'), say: 'よくあるまちがい: たい で動詞はもう終わっているので、つけるのは<b>です</b>で、ます ではありません。のみたいます は×、のみたいです が○です。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['たい ＋ です', '', 'tai + desu', 'ます ではない']));
        taBuild(a, 'のみ', 'たいです', 'green', 'tai desu');
        taTable(a, 'のみ', 0);
        taThink(a, ['のみたいです。', '', 'nomitai desu.', '(何か)飲みたいです。'], null);
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-pr tjlptn5-a-2-nao tjlptn5-a-2-th');
        a.flash('tjlptn5-a-2-pr', 'shake');
      }, wait: 4200 },
      { line: taAt('# もの と 動作', 'N が ほしい', 'V-たいです'), say: 'たい は<b>動作</b>に使います。<b>もの</b>がほしいときは<b>ほしい</b>を使います: かさが ほしいです (かさがほしい)。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['ほしい ・ 〜たい', '', 'hoshii · -tai', 'もの · 動作']));
        taBuild(a, 'かい', 'たいです', 'green', 'tai desu');
        taThink(a, ['かさが ほしい…', '', 'kasa ga hoshii…', 'かさがほしい…'], 'sad');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-hs tjlptn5-a-2-nao tjlptn5-a-2-th');
      }, wait: 4200 },
      { line: taAt('# 〜たい', 'ます形の語幹 + たい: のみます → のみたい', '# たい は い形容詞のように変化します'), say: 'ポイントは2つ: <b>ます形の語幹 + たい</b>、そして たい を い形容詞のように変化させること。ほしいものには ほしい を使います。', run: function (a) {
        a.text('tjlptn5-a-2-st', J(['〜たい', '', '-tai', '〜したい']));
        taBuild(a, 'のみ', 'たい', 'green', 'tai');
        taTable(a, 'のみ');
        paint(a, TA_ALL, 'tjlptn5-a-2-st tjlptn5-a-2-bd tjlptn5-a-2-fm tjlptn5-a-2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. あります / います ======================= */
  var exCode = [
    '# ある・いる · ある / いる (どこかに)',
    'あります · もの・植物 (自分で動かない)',
    'います · 人・動物 (自分で動く)',
    '',
    '# 場所を言う',
    '場所 に もの が あります',
    'つくえの うえに ほんが あります',
    'もの は 場所 に あります (「どこ?」への答え)',
    '',
    '# 位置のことば: N の + 位置',
    'うえ 上 · した 下 · なか 中',
    'まえ 前 · うしろ 後ろ · となり 隣',
    '',
    '# ないとき',
    'ありません · いません',
    '',
    '# たずねる',
    'N は どこに いますか / ありますか'
  ];
  var exAt = finder(exCode, 'n5-exist');
  /* the room's things: id, label (ja), romaji, english, verb (a = あります, i = います) */
  var EX_O = {
    book: ['ほん', 'hon', 'book', 'a'],
    cat: ['ねこ', 'neko', 'cat', 'i'],
    bag: ['かばん', 'kaban', 'bag', 'a'],
    key: ['かぎ', 'kagi', 'key', 'a'],
    ken: ['けんさん', 'Ken-san', 'ケン', 'i']
  };
  /* sentences: [object key, japanese, romaji, english] — the verb must match the object type */
  var EX_S = {
    book: ['book', 'つくえの <b>うえ</b>に ほんが <b>あります</b>。', 'tsukue no ue ni hon ga arimasu.', '机の上に本があります。'],
    cat: ['cat', 'つくえの <b>した</b>に ねこが <b>います</b>。', 'tsukue no shita ni neko ga imasu.', '机の下にねこがいます。'],
    bag: ['bag', 'つくえの <b>となり</b>に かばんが <b>あります</b>。', 'tsukue no tonari ni kaban ga arimasu.', '机の隣にかばんがあります。'],
    key: ['key', 'かぎは かばんの <b>なか</b>に <b>あります</b>。', 'kagi wa kaban no naka ni arimasu.', 'The key is in the bag.'],
    ken: ['ken', 'けんさんは ドアの <b>まえ</b>に <b>います</b>。', 'Ken-san wa doa no mae ni imasu.', 'ケンさんはドアの前にいます。']
  };
  Object.keys(EX_S).forEach(function (k) {
    var s = EX_S[k], v = EX_O[s[0]][3];
    if ((v === 'a') !== (s[1].indexOf('あります') >= 0) || (v === 'i') !== (s[1].indexOf('います') >= 0 && s[1].indexOf('あります') < 0)) throw new Error('n5-exist: verb does not match ' + k);
  });
  var EX_P = [['うえ', 'ue', '上'], ['した', 'shita', '下'], ['なか', 'naka', '中'], ['まえ', 'mae', '前'], ['うしろ', 'ushiro', 'うしろ'], ['となり', 'tonari', '隣']];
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
    '<span class="tjlptn5-a-lbl" style="left:160px;top:168px">つくえ 机</span><span class="tjlptn5-a-lbl" style="left:352px;top:44px">ドア</span>';
  var CAT = '<svg viewBox="0 0 52 40" aria-hidden="true"><path d="M8 38 C6 24 12 16 22 16 L40 16 C46 16 48 24 48 38 Z" class="tjlptn5-a-fur"/>' +
    '<path d="M6 20 L8 6 L15 14 Z M24 14 L28 4 L31 14 Z" class="tjlptn5-a-fur"/><circle cx="17" cy="22" r="10" class="tjlptn5-a-fur"/>' +
    '<circle cx="14" cy="21" r="1.4" class="tjlptn5-a-eye2"/><circle cx="20" cy="21" r="1.4" class="tjlptn5-a-eye2"/></svg>';
  S.push({
    level: 'adv', id: 'n5-exist', title: '「ある」: あります と います', pillar: '文法', file: 'n5-exist.md',
    tag: '「ある・いる」を表す動詞は2つあります。ものには<b>あります</b>、人や動物には<b>います</b>。位置のことばで<b>どこ</b>かを言います。',
    code: exCode.join('\n'),
    html: strip('tjlptn5-a-3-st') +
      I('tjlptn5-a-3-rm', 20, 62, ROOM, { w: 440, h: 300, cls: 'tjlptn5-a-room hidden' }) +
      I('tjlptn5-a-3-book', 168, 191, '<b>ほん</b>', { w: 60, cls: 'tjlptn5-a-obj tjlptn5-a-book blue hidden' }) +
      I('tjlptn5-a-3-cat', 176, 276, CAT + '<b>ねこ</b>', { w: 56, cls: 'tjlptn5-a-obj tjlptn5-a-cat green hidden' }) +
      I('tjlptn5-a-3-bag', 314, 274, '<b>かばん</b>', { w: 52, cls: 'tjlptn5-a-obj tjlptn5-a-bag blue hidden' }) +
      I('tjlptn5-a-3-key', 316, 238, '<b>かぎ</b>', { w: 48, cls: 'tjlptn5-a-obj tjlptn5-a-key amber hidden' }) +
      fig('tjlptn5-a-3-ken', 380, 232, 'ケン', '', 'green') +
      I('tjlptn5-a-3-av', 480, 62, '<div class="hd">あります</div><div class="tjlptn5-a-vt">もの、植物</div><div class="tjlptn5-note">ほん · かばん · かぎ · き (木)</div>', { w: 300, cls: 'card blue tjlptn5-a-vb hidden' }) +
      I('tjlptn5-a-3-iv', 480, 178, '<div class="hd">います</div><div class="tjlptn5-a-vt">人、動物</div><div class="tjlptn5-note">ひと · ねこ · いぬ (犬) · せんせい</div>', { w: 300, cls: 'card green tjlptn5-a-vb hidden' }) +
      I('tjlptn5-a-3-sp', 480, 62, '', { w: 300, cls: 'tjlptn5-a-sp hidden' }) +
      I('tjlptn5-a-3-ps', 480, 62, '<div class="hd">N の + position</div><div class="tjlptn5-grid tjlptn5-a-g2">' + EX_P.map(function (p, k) {
        return '<div class="blue" id="tjlptn5-a-3-p' + k + '"><b>' + p[0] + '</b><small>' + p[1] + ' · ' + p[2] + '</small></div>';
      }).join('') + '</div>', { w: 300, cls: 'card gray hidden' }) +
      I('tjlptn5-a-3-qa', 480, 224, '', { w: 300, cls: 'tjlptn5-a-sp hidden' }) +
      moral('tjlptn5-a-3-moral', '自分で動ける? なら います。動けないなら あります。場所には に をつけます'),
    steps: [
      { line: exAt('# ある・いる', 'あります ·', 'います ·'), say: '「ある・いる」の動詞は2つ。<b>あります</b>はものや植物に、<b>います</b>は人や動物、つまり自分で動くものに使います。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['あります・います', '', 'arimasu · imasu', 'ある・いる']));
        exLit(a, null);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-av tjlptn5-a-3-iv');
      }, wait: 4000 },
      { line: exAt('# 場所を言う', '場所 に もの が あります', 'つくえの うえに'), say: 'パターンは<b>場所 に もの が あります</b>。本はものなので: つくえの うえに ほんが <b>あります</b>。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['〜に 〜が あります', '', 'ni … ga arimasu', '〜に〜がある']));
        exLit(a, 'book'); exSay(a, ['book']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-sp');
      }, wait: 4000 },
      { line: exAt('います ·', '場所 に もの が あります'), say: 'ねこは自分で動くので<b>います</b>を使います: つくえの したに ねこが います。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['〜に 〜が います', '', 'ni … ga imasu', 'いる (生き物)']));
        exLit(a, 'cat'); exSay(a, ['book', 'cat']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-sp');
      }, wait: 3800 },
      { line: exAt('# 位置のことば: N の + 位置', 'うえ 上 · した 下 · なか 中', 'まえ 前 · うしろ 後ろ · となり 隣'), say: '位置のことばは<b>の</b>でつなぐ名詞です: つくえの うえ (机の上)、つくえの した (下)、となり (隣)、なか (中)、まえ、うしろ。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['N の うえ・した・なか', '', 'no ue · shita · naka', '位置のことば']));
        exLit(a, 'bag');
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ps');
        EX_P.forEach(function (p, k) { a.later(200 + k * 200, function () { a.flash('tjlptn5-a-3-p' + k); }); });
      }, wait: 4400 },
      { line: exAt('もの は 場所 に あります (「どこ?」への答え)'), say: '<b>知っているものがどこにあるか</b>を言うときは、ひっくり返します: <b>もの は 場所 に あります</b>。かぎは かばんの なかに あります。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['〜は 〜に あります', '', 'wa … ni arimasu', '〜は〜にある']));
        exLit(a, 'key'); exSay(a, ['bag', 'key']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-key tjlptn5-a-3-sp');
      }, wait: 4200 },
      { line: exAt('# たずねる', 'N は どこに'), say: '<b>どこに</b>で聞きます: けんさんは どこに いますか。ケンさんは人なので、答えは います を使います: ドアの まえに います。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['どこに いますか', '', 'doko ni imasu ka?', 'どこにいる?']));
        exLit(a, 'ken'); mood(a, 'tjlptn5-a-3-ken', 'hap');
        exSay(a, ['ken']);
        a.text('tjlptn5-a-3-qa', '<div class="tjlptn5-li amber">' + J(['けんさんは どこに いますか。', '', 'Ken-san wa doko ni imasu ka?', 'ケンさんはどこですか?']) + '</div>');
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ken tjlptn5-a-3-sp tjlptn5-a-3-qa');
      }, wait: 4200 },
      { line: exAt('# ないとき', 'ありません'), say: 'ないとき: <b>ありません</b>と<b>いません</b>。ねこが出ていきました: もう ねこは いません。ないものを対比するときは は を使います。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['ありません・いません', '', 'arimasen · imasen', 'ない・いない']));
        exLit(a, null);
        a.text('tjlptn5-a-3-sp', '<div class="tjlptn5-li red">' + J(['つくえの したに ねこは いません。', '', 'tsukue no shita ni neko wa imasen.', '机の下にねこはいません。']) + '</div>' +
          '<div class="tjlptn5-li red">' + J(['へやに テレビは ありません。', '', 'heya ni terebi wa arimasen.', '部屋にテレビはありません。']) + '</div>');
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-bag tjlptn5-a-3-sp');
      }, wait: 4200 },
      { line: exAt('います ·', 'あります ·'), say: '動詞を決めるテストは一つ: <b>自分で動けるか?</b> 先生、犬 → います。木、車、かぎ → あります。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['うごく？', '', 'ugoku?', '自分で動く?']));
        exLit(a, null);
        exSay(a, ['book', 'cat', 'ken']);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ken tjlptn5-a-3-sp');
      }, wait: 4000 },
      { line: exAt('# ある・いる', '# 場所を言う'), say: '<b>生き物かどうか</b>で動詞を選び、場所に<b>に</b>をつけ、位置のことばで場所をしぼります。', run: function (a) {
        a.text('tjlptn5-a-3-st', J(['あります・います', '', 'arimasu · imasu', 'もの · 生き物']));
        exLit(a, null);
        paint(a, EX_ALL, 'tjlptn5-a-3-st tjlptn5-a-3-rm tjlptn5-a-3-book tjlptn5-a-3-cat tjlptn5-a-3-bag tjlptn5-a-3-ken tjlptn5-a-3-av tjlptn5-a-3-iv tjlptn5-a-3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. First kanji ======================= */
  var kjCode = [
    '# 漢字 kanji · 意味 + 読み方',
    '漢字には意味があり、たいてい2つ以上の読み方があります',
    '訓読み (日本のことば): 人 ひと',
    '音読み (中国語由来): 人 ジン・ニン',
    '',
    '# 数字',
    '一 二 三 四 五 六 七 八 九 十',
    '百 100 · 千 1,000 · 万 10,000 · 円 えん',
    '',
    '# 曜日',
    '日 太陽 · 月 つき · 火 ひ · 水 みず',
    '木 き · 金 きん · 土 つち  + 曜日',
    '日付: 一日 ついたち (1日) · 二日 ふつか · 三日 みっか',
    '',
    '# 人',
    '人 ひと · 男 おとこ · 女 おんな · 子 こども',
    '父 ちち · 母 はは · 友 とも',
    '先生 せんせい · 学生 がくせい',
    '',
    '# 読み方はことばの中で変わります',
    '漢字は単独ではなく、ことばの中で覚えましょう'
  ];
  var kjAt = finder(kjCode, 'n5-kanji');
  /* groups: [kanji, reading shown, meaning] */
  var KJ_G = {
    num: [['一', 'いち', '1'], ['二', 'に', '2'], ['三', 'さん', '3'], ['四', 'よん・し', '4'], ['五', 'ご', '5'], ['六', 'ろく', '6'], ['七', 'なな・しち', '7'], ['八', 'はち', '8'], ['九', 'きゅう・く', '9'], ['十', 'じゅう', '10'],
      ['百', 'ひゃく', '100'], ['千', 'せん', '1,000'], ['万', 'まん', '10,000'], ['円', 'えん', 'yen']],
    day: [['日', 'にち', '太陽 · 日'], ['月', 'げつ', '月 · 1か月'], ['火', 'か', '火'], ['水', 'すい', '水'], ['木', 'もく', '木'], ['金', 'きん', '金 · お金'], ['土', 'ど', '土'],
      ['年', 'ねん', '年'], ['時', 'じ', '〜時'], ['分', 'ふん', '分'], ['週', 'しゅう', '週']],
    ppl: [['人', 'ひと', '人'], ['男', 'おとこ', '男'], ['女', 'おんな', '女'], ['子', 'こ', '子ども'], ['父', 'ちち', '父'], ['母', 'はは', '母'], ['友', 'とも', '友だち'], ['先', 'せん', '先'], ['生', 'せい', '生'], ['学', 'がく', '学ぶ']]
  };
  var kjCount = KJ_G.num.length + KJ_G.day.length + KJ_G.ppl.length;
  if (kjCount !== 35) throw new Error('n5-kanji: expected 35 kanji, got ' + kjCount);
  /* focus cards: kanji, meaning, kun, on, example words [word (ruby), romaji, english] */
  var KJ_F = {
    hito: ['人', '人', 'ひと', 'ジン・ニン', [[R('一人', 'ひとり'), 'hitori', 'ひとり (特別な読み)'], [R('日本人', 'にほんじん'), 'nihonjin', '日本人'], [R('三人', 'さんにん'), 'sannin', '3人']]],
    yen: ['円', '円; まる', 'まる(い)', 'エン', [[R('百円', 'ひゃくえん'), 'hyaku en', '100円'], [R('三千円', 'さんぜんえん'), 'sanzen en', '3,000円'], [R('一万円', 'いちまんえん'), 'ichiman en', '10,000円']]],
    hi: ['日', '太陽; 日', 'ひ・か', 'ニチ・ジツ', [[R('日曜日', 'にちようび'), 'nichiyōbi', '日曜日'], [R('一日', 'ついたち'), 'tsuitachi', 'ついたち (月の1日)'], [R('三日', 'みっか'), 'mikka', '3日; 3日間']]],
    gaku: ['学', '学ぶ', 'まな(ぶ)', 'ガク', [[R('学生', 'がくせい'), 'gakusei', '学生'], [R('先生', 'せんせい'), 'sensei', '先生'], [R('大学', 'だいがく'), 'daigaku', '大学']]]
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
    level: 'adv', id: 'n5-kanji', title: 'はじめての漢字: 数字・曜日・人', pillar: '漢字', file: 'n5-kanji.md',
    tag: '漢字には<b>意味</b>があり、たいてい2種類の<b>読み方</b>があります。まずは数字・曜日・人の3つのグループから始めましょう。',
    code: kjCode.join('\n'),
    html: strip('tjlptn5-a-4-st') +
      I('tjlptn5-a-4-fc', 20, 62, '', { w: 220, cls: 'card purple tjlptn5-a-fc hidden' }) +
      I('tjlptn5-a-4-gr', 260, 62, '', { w: 520, cls: 'card gray hidden' }) +
      I('tjlptn5-a-4-wd', 20, 300, '', { w: 760, cls: 'hidden' }) +
      I('tjlptn5-a-4-mp', 260, 62, '', { w: 520, cls: 'card gray hidden' }) +
      moral('tjlptn5-a-4-moral', '漢字は実際のことばの中で覚えましょう。どの読み方を使うかは、ことばが教えてくれます'),
    steps: [
      { line: kjAt('# 漢字', '漢字には意味があり、たいてい2つ以上の読み方があります', '訓読み', '音読み'), say: '漢字には<b>意味</b>があり、たいてい2種類の読み方があります。日本古来の<b>訓読み</b> (人 ひと) と、中国語由来の<b>音読み</b> (ジン、ニン) です。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('漢字', 'かんじ'), 'かんじ', '漢字', '意味 + 読み方']));
        kjFocus(a, 'hito');
        a.text('tjlptn5-a-4-mp', '<div class="hd">一つの漢字に3つの読み方</div><div class="tjlptn5-a-map">' +
          '<div class="tjlptn5-li green"><b>ひと</b> 単独で: ' + R('人', 'ひと') + ' (人)</div><div class="tjlptn5-li blue"><b>じん</b> 国籍: ' + R('日本人', 'にほんじん') + '</div><div class="tjlptn5-li amber"><b>にん</b> 人数: ' + R('三人', 'さんにん') + '</div></div>');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-mp tjlptn5-a-4-wd');
      }, wait: 4400 },
      { line: kjAt('# 数字', '一 二 三'), say: 'まずは数字。一、二、三 はそのまま<b>1本、2本、3本の線</b>です。四 から 十 は形を覚えましょう。読み方は知っている数字と同じです。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('数字', 'すうじ'), 'すうじ', 'sūji', '数字の漢字']));
        kjGroup(a, 'num', '数字 · 漢字14字', [0, 1, 2]);
        kjFocus(a, 'yen');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-gr');
      }, wait: 4000 },
      { line: kjAt('百 100 · 千 1,000 · 万 10,000 · 円 えん'), say: '<b>百 千 万</b>と<b>円</b>があれば、どの値札も読めます: 三千円 は さんぜんえん、一万円 は いちまんえん。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('三千円', 'さんぜんえん'), 'さんぜんえん', 'sanzen en', '3,000円']));
        kjGroup(a, 'num', '数字 · 漢字14字', [10, 11, 12, 13]);
        kjFocus(a, 'yen');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4000 },
      { line: kjAt('# 曜日', '日 太陽 · 月 つき · 火 ひ · 水 みず', '木 き · 金 きん · 土 つち  + 曜日'), say: '7つの曜日は<b>太陽、月、そして5つの要素</b>から名前がついています: 日 月 火 水 木 金 土。曜日 をつけて: 月曜日 げつようび は Monday です。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('曜日', 'ようび'), 'ようび', 'yōbi', '曜日']));
        kjGroup(a, 'day', '曜日と時間 · 漢字11字', [0, 1, 2, 3, 4, 5, 6]);
        kjFocus(a, 'hi');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-gr');
      }, wait: 4200 },
      { line: kjAt('日付: 一日 ついたち (1日) · 二日 ふつか · 三日 みっか'), say: '日 にはたくさんの読み方があります。日付では最初の数日が特別です: <b>一日 ついたち</b> (1日)、二日 ふつか、三日 みっか。一日 を いちにち と読むと「1日間」の意味です。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('日', 'ひ'), 'ひ・か・にち', 'hi · ka · nichi', '一つの漢字、たくさんの読み方']));
        kjGroup(a, 'day', '曜日と時間 · 漢字11字', [0, 7, 8, 9, 10]);
        kjFocus(a, 'hi');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4400 },
      { line: kjAt('# 人', '人 ひと · 男 おとこ · 女 おんな · 子 こども', '父 ちち · 母 はは · 友 とも'), say: '人を表す漢字はよくいっしょに使われます: <b>男の子</b> おとこのこ (男の子)、<b>女の人</b> おんなのひと (女性)、<b>友だち</b> ともだち (友人)。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('人', 'ひと'), 'ひと', 'hito', '人']));
        kjGroup(a, 'ppl', '人と学校 · 漢字10字', [0, 1, 2, 3, 4, 5, 6]);
        a.text('tjlptn5-a-4-wd', '<div class="tjlptn5-a-words">' + [[R('男', 'おとこ') + 'の' + R('子', 'こ'), 'otoko no ko', '男の子'], [R('女', 'おんな') + 'の' + R('人', 'ひと'), 'onna no hito', '女性'], [R('友', 'とも') + 'だち', 'tomodachi', '友だち']].map(function (w) {
          return '<div class="tjlptn5-li green">' + J([w[0], '', w[1], w[2]]) + '</div>';
        }).join('') + '</div>');
        kjFocus(a, 'hito');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4200 },
      { line: kjAt('先生 せんせい · 学生 がくせい'), say: '2つの漢字が組んで一つのことばになることもよくあります: <b>先 + 生 = 先生</b> せんせい、<b>学 + 生 = 学生</b> がくせい。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('先生', 'せんせい') + '・' + R('学生', 'がくせい'), '', 'sensei · gakusei', '先生 · 学生']));
        kjGroup(a, 'ppl', '人と学校 · 漢字10字', [7, 8, 9]);
        kjFocus(a, 'gaku');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-wd');
      }, wait: 4200 },
      { line: kjAt('# 読み方はことばの中で変わります', '漢字は単独ではなく、ことばの中で覚えましょう'), say: 'どの読み方? 決めるのは<b>ことば</b>です。だから漢字は一字ずつではなく、ふりがなつきのことばの中で覚えましょう。', run: function (a) {
        a.text('tjlptn5-a-4-st', J(['ことばで おぼえる', '', 'kotoba de oboeru', 'ことばで覚える']));
        kjFocus(a, 'hito');
        a.text('tjlptn5-a-4-mp', '<div class="hd">同じ漢字、ちがう読み方</div><div class="tjlptn5-a-map">' +
          '<div class="tjlptn5-li green">' + R('人', 'ひと') + ' · ' + R('日本人', 'にほんじん') + ' · ' + R('三人', 'さんにん') + ' · ' + R('一人', 'ひとり') + '</div>' +
          '<div class="tjlptn5-li blue">' + R('日', 'ひ') + ' · ' + R('日曜日', 'にちようび') + ' · ' + R('三日', 'みっか') + ' · ' + R('一日', 'ついたち') + '</div>' +
          '<div class="tjlptn5-li amber">' + R('生', 'い') + 'きる · ' + R('学生', 'がくせい') + ' · ' + R('先生', 'せんせい') + '</div></div>');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-mp tjlptn5-a-4-wd');
      }, wait: 4200 },
      { line: kjAt('# 漢字', '# 数字', '# 曜日', '# 人'), say: '3つのグループで35字: <b>数字</b>、<b>曜日と時間</b>、<b>人</b>。どれも読み方と実際のことばといっしょに覚えます。', run: function (a) {
        a.text('tjlptn5-a-4-st', J([R('漢字', 'かんじ'), 'かんじ', '漢字', '数字 · 曜日 · 人']));
        kjFocus(a, 'gaku');
        kjGroup(a, 'num', '数字 · 漢字14字');
        paint(a, KJ_ALL, 'tjlptn5-a-4-st tjlptn5-a-4-fc tjlptn5-a-4-gr tjlptn5-a-4-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-te-form': {
      facts: [['て形 te-form', '動詞のつなぐ形'], ['う・つ・る → って', 'かう → かって'], ['む・ぶ・ぬ → んで', 'よむ → よんで'],
        ['く → いて · ぐ → いで', 'かく → かいて · およぐ → およいで'], ['す → して', 'はなす → はなして'], ['いく → いって', 'く で終わる動詞の例外']],
      pitfalls: ['いく を いいて と書くこと。て形は いって です。', 'かえる (帰る) を る動詞としてあつかうこと。う動詞なので かえって です。',
        'つないだ動詞すべてに時制をつけること。過去か非過去かを表すのは最後の動詞だけです。'],
      uses: ['お店、会社、クリニックでのていねいな依頼: 〜てください。', '一連の動作を話す: 朝のこと、道順、レシピ。'],
      interview: [{ q: 'まつ、よむ、する のて形を言ってください。', a: 'まって, よんで, して.' }]
    },
    'n5-tai': {
      facts: [['〜たい', '〜したい: ます形の語幹 + たい'], ['〜たくない', '〜したくない'], ['〜たかった', '〜したかった'], ['ほしい', '(もの)がほしい: N が ほしい']],
      pitfalls: ['〜たいます と言うこと: たい には です をつけます。', 'ものに たい を使うこと:「車がほしい」は くるまが ほしいです。',
        '目上の人に 〜たいですか と聞くこと: 直接的すぎるので、申し出る形にしましょう。'],
      uses: ['予定や旅行の希望を話す。', '注文: 友だちどうしで なにが たべたいですか。'],
      interview: [{ q: '「行きたくなかったです」は何と言いますか?', a: 'いきたくなかったです。 (いきます → いきたい → いきたくなかった + です)' }]
    },
    'n5-exist': {
      facts: [['あります', 'ある (もの、植物)'], ['います', 'いる (人、動物)'], ['場所 に N が あります', '場所にNがある'],
        ['N は 場所 に あります', 'Nは場所にある'], ['うえ・した・なか・まえ・うしろ・となり', '位置のことば。の でつなぎます']],
      pitfalls: ['人に あります を使うこと: 人には います を使います。', '存在の場所に で を使うこと: に を使います (へやに います)。',
        '位置のことばの前の の を忘れること: つくえの うえ。つくえ うえ ではありません。'],
      uses: ['お店や駅でものの場所を聞く。', '自分の部屋、会社、町を説明する。'],
      interview: [{ q: '「教室に学生が2人います」と言ってください。', a: 'きょうしつに がくせいが ふたり います。' }]
    },
    'n5-kanji': {
      facts: [['訓読み kun’yomi', '和語の読み: 人 ひと'], ['音読み on’yomi', '中国語由来の読み: 人 ジン・ニン'], ['曜日 yōbi', '曜日: 月曜日'],
        ['一日', 'ついたち = 月の1日 · いちにち = 1日間'], ['N5の範囲', 'およそ100字。このレッスンではよく使う35字を扱います']],
      pitfalls: ['漢字ごとに読み方を一つだけ覚えること: ほとんどの漢字には複数あります。', '一人 を いちにん と読むこと: ひとり です。',
        '人 (ひと) と 入 (はいる) を混同すること: 線の交わり方がちがいます。'],
      uses: ['値段、時刻表、カレンダーには数字と曜日の漢字が使われます。', '表示: トイレのドアの 男 と 女、値札の 円。'],
      interview: [{ q: '日本人 と 三人 で、人 の読み方がちがうのはなぜですか?', a: 'どちらも音読みです。国籍には ジン、人を数えるときには ニン。どちらを使うかはことばで決まります。' }]
    }
  });
})();

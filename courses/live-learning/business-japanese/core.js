/* Business Japanese & Keigo track — Foundations (level 'core'): the three kinds of keigo,
 * introducing yourself at work, phone calls.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is always shown with a reading (Hepburn romaji) and an English meaning. All sentences are original.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: core.css (every class and id prefixed bjp-a-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('business-japanese ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie and phone ---- */
  var FIG = '<svg class="bjp-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="bjp-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="bjp-a-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="bjp-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="bjp-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="bjp-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="bjp-a-mo bjp-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="bjp-a-mo bjp-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="bjp-a-mo bjp-a-mo-sad" d="M26 29 Q32 23.5 38 29"/>' +
    '<path class="bjp-a-ph" d="M47 9 Q55 20 47 31 M45 8 L49 10 M45 32 L49 30"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'bjp-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'bjp-a-hap bjp-a-sad'); if (m) a.add(id, 'bjp-a-' + m); };
  var bow = function (a, id, on) { if (on) a.add(id, 'bjp-a-bow'); else a.rm(id, 'bjp-a-bow'); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'bjp-a-bub bjp-a-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* a key phrase: Japanese, reading, English */
  var jp = function (j, r, e) {
    return '<span class="bjp-a-jp">' + j + '</span>' + (r ? '<span class="bjp-a-ro">' + r + '</span>' : '') + (e ? '<span class="bjp-a-en">' + e + '</span>' : '');
  };
  var strip = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'bjp-a-strip purple hidden' }); };

  var S = [];

  /* ======================= 1. The three kinds of keigo ======================= */
  var kgCode = [
    '# 敬語 keigo · three kinds',
    '尊敬語 sonkeigo · raise THEIR actions',
    '謙譲語 kenjōgo · lower YOUR actions',
    '丁寧語 teineigo · polite to the listener',
    '(Builds on Japanese Culture › Keigo)',
    '',
    '# Special verbs · learn by heart',
    '言う → おっしゃる / 申す',
    '行く・来る → いらっしゃる / 伺う・参る',
    'いる → いらっしゃる / おる',
    'する → なさる / いたす',
    '見る → ご覧になる / 拝見する',
    '食べる → 召し上がる / いただく',
    '知っている → ご存じだ / 存じている',
    '会う → お会いになる / お目にかかる',
    '',
    '# Formula for most other verbs',
    'Sonkeigo: お + stem + になる',
    '  待つ → お待ちになる (they wait)',
    'Kenjōgo: お + stem + する',
    '  待つ → お待ちする (I wait)',
    'Kanji verbs: ご説明する (me)',
    '  説明なさる (them)',
    'Lighter respect: 〜(ら)れる → 帰られる',
    '',
    '# Teineigo extras',
    'です → でございます',
    'あります → ございます',
    '',
    '# Ask first: whose action is it?',
    '- Theirs (client, boss) → sonkeigo',
    '- Mine, or my company’s → kenjōgo',
    '- Always end in です・ます'
  ];
  var kgAt = finder(kgCode, 'keigo-three');
  /* [plain, reading, meaning, sonkeigo, reading, kenjougo, reading] */
  var KG_V = [
    ['言う', 'iu', 'say', 'おっしゃる', 'ossharu', '申す · 申し上げる', 'mōsu · mōshiageru'],
    ['行く · 来る', 'iku · kuru', 'go · come', 'いらっしゃる', 'irassharu', '伺う · 参る', 'ukagau · mairu'],
    ['いる', 'iru', 'be (people)', 'いらっしゃる', 'irassharu', 'おる', 'oru'],
    ['する', 'suru', 'do', 'なさる', 'nasaru', 'いたす', 'itasu'],
    ['見る', 'miru', 'see, look', 'ご覧になる', 'goran ni naru', '拝見する', 'haiken suru'],
    ['食べる', 'taberu', 'eat', '召し上がる', 'meshiagaru', 'いただく', 'itadaku'],
    ['知っている', 'shitte iru', 'know', 'ご存じだ', 'gozonji da', '存じている', 'zonjite iru'],
    ['会う', 'au', 'meet', 'お会いになる', 'o-ai ni naru', 'お目にかかる', 'o-me ni kakaru']
  ];
  if (KG_V.length !== 8 || KG_V.some(function (v) { return v.length !== 7; })) throw new Error('keigo-three: verb data');
  /* every special verb has a note line, so the table and the notes cannot drift */
  KG_V.forEach(function (v) { kgAt(v[3] + ' / '); });
  /* the three kinds: card key, title, what it does, tone */
  var KG_K = [
    ['尊敬語 sonkeigo', 'raise THEIR action ↑', 'purple'],
    ['丁寧語 teineigo', 'polite to the listener', 'blue'],
    ['謙譲語 kenjōgo', 'lower MY action ↓', 'amber']
  ];
  /* forms shown in the three cards for each example: [sonkeigo, teineigo, kenjougo] x [form, reading] */
  var KG_F = {
    blank: [['—', ''], ['—', ''], ['—', '']],
    iu: [['おっしゃる', 'ossharu'], ['言います', 'iimasu'], ['申す', 'mōsu']],
    iku: [['いらっしゃる', 'irassharu'], ['行きます', 'ikimasu'], ['伺う', 'ukagau']],
    desu: [['—', ''], ['でございます', 'de gozaimasu'], ['—', '']]
  };
  /* wrong / right pairs for the last check */
  var KG_P = [
    ['資料を拝見されましたか。', 'shiryō o haiken saremashita ka', '資料をご覧になりましたか。', 'shiryō o goran ni narimashita ka', 'their action → never a humble verb'],
    ['私がお待ちになります。', 'watashi ga o-machi ni narimasu', '私がお待ちします。', 'watashi ga o-machi shimasu', 'my action → never a respect form'],
    ['山本様が参りました。', 'Yamamoto-sama ga mairimashita', '山本様がいらっしゃいました。', 'Yamamoto-sama ga irasshaimashita', 'the client arrived → raise, not lower']
  ];
  if (KG_P.length !== 3) throw new Error('keigo-three: pair data');
  var KG_ALL = ['bjp-a-k1-st', 'bjp-a-k1-c0', 'bjp-a-k1-c1', 'bjp-a-k1-c2', 'bjp-a-k1-you', 'bjp-a-k1-cl', 'bjp-a-k1-bu',
    'bjp-a-k1-wh', 'bjp-a-k1-tb', 'bjp-a-k1-fm', 'bjp-a-k1-pr', 'bjp-a-k1-moral'];
  var KG_TALK = 'bjp-a-k1-st bjp-a-k1-c0 bjp-a-k1-c1 bjp-a-k1-c2 bjp-a-k1-you bjp-a-k1-cl bjp-a-k1-bu bjp-a-k1-wh';
  var kgCards = function (a, key, on) {
    KG_F[key].forEach(function (f, k) {
      a.text('bjp-a-k1-f' + k, f[0]); a.text('bjp-a-k1-r' + k, f[1]);
      a.rm('bjp-a-k1-c' + k, 'bjp-a-on bjp-a-dim');
      if (on >= 0) a.add('bjp-a-k1-c' + k, k === on ? 'bjp-a-on' : 'bjp-a-dim');
    });
  };
  var kgWho = function (a, html, t) { a.text('bjp-a-k1-wh', html); tone(a, 'bjp-a-k1-wh', t); };
  /* formula rows: [label, tone, pieces..., result, example jp, reading, english] */
  var kgFormula = function (rows) {
    return rows.map(function (r, k) {
      return '<div class="bjp-a-fx ' + r.t + '" id="bjp-a-k1-x' + k + '"><span class="bjp-a-lb">' + r.lb + '</span>' +
        r.p.map(function (p) { return '<span class="bjp-a-pc">' + p + '</span>'; }).join('<span class="bjp-a-op">+</span>') +
        '<span class="bjp-a-op">→</span><span class="bjp-a-pc bjp-a-res">' + r.res + '</span></div>' +
        '<div class="bjp-a-ex">' + jp(r.ex[0], r.ex[1], r.ex[2]) + '</div>';
    }).join('');
  };
  var KG_FM1 = [
    { lb: 'sonkeigo ↑', t: 'purple', p: ['お', '待ち', 'になる'], res: 'お待ちになる',
      ex: ['山本様はロビーでお待ちになっています。', 'Yamamoto-sama wa robī de o-machi ni natte imasu', '“Yamamoto-sama is waiting in the lobby.”'] },
    { lb: 'kenjōgo ↓', t: 'amber', p: ['お', '待ち', 'する'], res: 'お待ちする',
      ex: ['ご連絡をお待ちしております。', 'go-renraku o o-machi shite orimasu', '“We look forward to hearing from you.”'] }
  ];
  var KG_FM2 = [
    { lb: 'kenjōgo ↓', t: 'amber', p: ['ご', '説明', 'する'], res: 'ご説明する',
      ex: ['のちほど私からご説明いたします。', 'nochihodo watashi kara go-setsumei itashimasu', '“I will explain it later.”'] },
    { lb: 'lighter ↑', t: 'purple', p: ['帰る', '(ら)れる'], res: '帰られる',
      ex: ['部長はもう帰られました。', 'buchō wa mō kaeraremashita', '“The department head has already left.” (inside the company)'] }
  ];
  var kgFm = function (a, rows) {
    a.text('bjp-a-k1-fm', '<div class="hd">' + (rows === KG_FM1 ? 'the formula · 待つ matsu (wait) → stem 待ち machi' : 'kanji verbs take ご · lighter respect with (ら)れる') + '</div>' + kgFormula(rows));
    a.later(500, function () { a.add('bjp-a-k1-x0', 'bjp-a-on'); });
    a.later(1300, function () { a.add('bjp-a-k1-x1', 'bjp-a-on'); });
  };
  S.push({
    level: 'core', id: 'keigo-three', title: 'The Three Kinds of Keigo', pillar: 'Keigo', file: 'keigo-three.md',
    tag: 'Go past the basics: <b>sonkeigo</b>, <b>kenjōgo</b> and <b>teineigo</b> for the eight verbs you use daily, and the formula for the rest.',
    code: kgCode.join('\n'),
    html: strip('bjp-a-k1-st', 110, 14, 580) +
      KG_K.map(function (c, k) {
        return I('bjp-a-k1-c' + k, 20 + k * 260, 88, '<div class="hd">' + c[0] + '</div><div class="bjp-a-kd">' + c[1] + '</div>' +
          '<div class="bjp-a-kf" id="bjp-a-k1-f' + k + '">—</div><div class="bjp-a-kr" id="bjp-a-k1-r' + k + '"></div>',
          { w: 240, h: 128, cls: 'card bjp-a-kind ' + c[2] + ' hidden' });
      }).join('') +
      fig('bjp-a-k1-you', 50, 326, 'Sam', 'you · Hoshizora Tech', 'blue') +
      fig('bjp-a-k1-cl', 686, 326, 'Yamamoto', 'client', 'purple bjp-a-mgr') +
      bub('bjp-a-k1-bu', 48, 232, 600, 'bl', 'blue') +
      I('bjp-a-k1-wh', 330, 340, '', { w: 300, cls: 'bjp-a-tag gray hidden' }) +
      I('bjp-a-k1-tb', 20, 56, '<div class="bjp-a-vt"><div class="bjp-a-th">plain verb</div><div class="bjp-a-th">meaning</div>' +
        '<div class="bjp-a-th purple">sonkeigo ↑ their action</div><div class="bjp-a-th amber">kenjōgo ↓ my action</div>' +
        KG_V.map(function (v, k) {
          return '<div id="bjp-a-k1-v' + k + '"><b>' + v[0] + '</b><small>' + v[1] + '</small></div><div class="bjp-a-me">' + v[2] + '</div>' +
            '<div class="purple"><b>' + v[3] + '</b><small>' + v[4] + '</small></div><div class="amber"><b>' + v[5] + '</b><small>' + v[6] + '</small></div>';
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('bjp-a-k1-fm', 20, 70, '', { w: 760, cls: 'card gray hidden' }) +
      I('bjp-a-k1-pr', 20, 60, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + KG_P.map(function (p) {
        return '<div class="bjp-a-pair"><div class="bjp-a-li bjp-a-no">✗ ' + jp(p[0], p[1]) + '</div><div class="bjp-a-li bjp-a-yes">✓ ' + jp(p[2], p[3]) + '</div>' +
          '<div class="bjp-a-why">' + p[4] + '</div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      moral('bjp-a-k1-moral', 'Ask “whose action?” first — then raise theirs, lower yours, and stay polite'),
    steps: [
      { line: kgAt('尊敬語 sonkeigo', '謙譲語 kenjōgo', '丁寧語 teineigo'), say: 'Keigo has <b>three</b> everyday kinds: raise <b>their</b> actions, lower <b>yours</b>, and stay polite to the listener.', run: function (a) {
        a.text('bjp-a-k1-st', jp('敬語', 'keigo', 'respectful language'));
        kgCards(a, 'blank', -1);
        paint(a, KG_ALL, 'bjp-a-k1-st bjp-a-k1-c0 bjp-a-k1-c1 bjp-a-k1-c2 bjp-a-k1-you bjp-a-k1-cl');
        mood(a, 'bjp-a-k1-you bjp-a-k1-cl', null);
      }, wait: 3600 },
      { line: kgAt('言う → おっしゃる', '- Theirs'), say: 'The client <b>said</b> something: their action, so 言う becomes <b>おっしゃる</b> (ossharu).', run: function (a) {
        a.text('bjp-a-k1-st', jp('言う → おっしゃる', 'iu → ossharu', 'their “say”, raised'));
        kgCards(a, 'iu', 0);
        a.text('bjp-a-k1-bu', jp('先ほどおっしゃった件ですが、…', 'sakihodo osshatta ken desu ga…', '“About the matter you mentioned earlier…”'));
        kgWho(a, 'whose action? <b>theirs</b> → raise ↑', 'purple');
        paint(a, KG_ALL, KG_TALK);
        mood(a, 'bjp-a-k1-cl', 'hap'); mood(a, 'bjp-a-k1-you', null);
      }, wait: 3800 },
      { line: kgAt('行く・来る', '- Mine'), say: 'Now <b>you</b> will visit them: your action, so 行く becomes humble <b>伺う</b> (ukagau).', run: function (a) {
        a.text('bjp-a-k1-st', jp('行く → 伺う', 'iku → ukagau', 'my “go / visit”, lowered'));
        kgCards(a, 'iku', 2);
        a.text('bjp-a-k1-bu', jp('明日の10時に御社へ伺います。', 'ashita no jū-ji ni onsha e ukagaimasu', '“I will visit your office tomorrow at 10.”'));
        kgWho(a, 'whose action? <b>mine</b> → lower ↓', 'amber');
        paint(a, KG_ALL, KG_TALK);
        mood(a, 'bjp-a-k1-cl', 'hap'); mood(a, 'bjp-a-k1-you', null);
      }, wait: 3800 },
      { line: kgAt('丁寧語 teineigo', 'です → でございます', 'あります → ございます'), say: '<b>Teineigo</b> is about the listener, not an action. です can rise to <b>でございます</b> for clients.', run: function (a) {
        a.text('bjp-a-k1-st', jp('です → でございます', 'desu → de gozaimasu', 'extra-polite “is”'));
        kgCards(a, 'desu', 1);
        a.text('bjp-a-k1-bu', jp('こちらが新しい資料でございます。', 'kochira ga atarashii shiryō de gozaimasu', '“Here are the new materials.”'));
        kgWho(a, 'no action → polite to the <b>listener</b>', 'blue');
        paint(a, KG_ALL, KG_TALK);
        mood(a, 'bjp-a-k1-cl bjp-a-k1-you', null);
      }, wait: 3600 },
      { line: kgAt('# Special verbs', '言う → おっしゃる', '見る → ご覧になる', '会う → お会いになる'), say: 'The most common verbs have <b>special</b> forms. These ' + KG_V.length + ' cover most of a working day: learn them by heart.', run: function (a) {
        paint(a, KG_ALL, 'bjp-a-k1-tb');
        KG_V.forEach(function (v, k) { a.later(200 + k * 180, function () { a.flash('bjp-a-k1-v' + k); }); });
      }, wait: 4400 },
      { line: kgAt('Sonkeigo: お + stem', '待つ → お待ちになる', 'Kenjōgo: お + stem', '待つ → お待ちする'), say: 'Most other verbs follow a <b>formula</b>: お + stem + <b>になる</b> raises them, お + stem + <b>する</b> lowers you.', run: function (a) {
        kgFm(a, KG_FM1);
        paint(a, KG_ALL, 'bjp-a-k1-fm');
      }, wait: 4200 },
      { line: kgAt('Kanji verbs', '説明なさる', 'Lighter respect'), say: 'Kanji verbs (説明する) take <b>ご</b>. For light respect inside the company, many people use <b>〜(ら)れる</b>.', run: function (a) {
        kgFm(a, KG_FM2);
        paint(a, KG_ALL, 'bjp-a-k1-fm');
      }, wait: 4200 },
      { line: kgAt('# Ask first', '- Theirs', '- Mine'), say: 'Most slips mix the two up: a humble verb for <b>their</b> action, or a respect form for <b>your own</b>.', run: function (a) {
        paint(a, KG_ALL, 'bjp-a-k1-pr');
        a.flash('bjp-a-k1-pr', 'shake');
      }, wait: 4400 },
      { line: kgAt('# Ask first', '- Always end'), say: 'So ask one question first: <b>whose action is it?</b> Then choose the verb, and end in です・ます.', run: function (a) {
        paint(a, KG_ALL, 'bjp-a-k1-pr bjp-a-k1-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Introducing yourself at work ======================= */
  var inCode = [
    '# 自己紹介 jikoshōkai · about 30 seconds',
    '1. Greeting: はじめまして',
    '2. Name: リーと申します',
    '3. Team & role: 〜を担当いたします',
    '4. Background: 前職では〜',
    '5. One personal hook: 趣味は〜です',
    '6. Close: よろしくお願いいたします',
    '- Bow at the start and at the end',
    '- 4–6 short sentences, not a life story',
    '',
    '# Your first day (朝礼 chōrei)',
    '本日から配属になりました',
    'わからないことも多いと思いますが',
    '',
    '# To a client (soto)',
    '- Company first, then your name',
    'ほしぞらテックのリーと申します',
    '(Card exchange: Japanese Culture › Meishi)',
    '',
    '# Introducing other people',
    '- Your side to the client first',
    'こちらは部長の中村です (no -san)',
    '- Then the client to your side',
    'こちらはミドリ商事の小川様です',
    '',
    '# Replying',
    'こちらこそ、よろしくお願いいたします'
  ];
  var inAt = finder(inCode, 'business-intro');
  /* the six parts: chip label, seconds, tone, line text, Japanese, reading, English */
  var IN_P = [
    ['① greeting', 3, 'blue', '1. Greeting', 'はじめまして。本日から配属になりました。', 'hajimemashite. honjitsu kara haizoku ni narimashita', '“Nice to meet you. I joined this team today.”', 'はじめまして', 'hajimemashite', 'nice to meet you (first meeting only)'],
    ['② name', 3, 'blue', '2. Name', 'サム・リーと申します。', 'Samu Rī to mōshimasu', '“My name is Sam Lee.” (申す = humble “say”)', '〜と申します', 'to mōshimasu', 'humble “I am called”'],
    ['③ role', 5, 'green', '3. Team & role', '開発部で、テストを担当いたします。', 'kaihatsu-bu de, tesuto o tantō itashimasu', '“I will be in charge of testing in Development.”', '〜を担当いたします', 'o tantō itashimasu', '“I am in charge of …”'],
    ['④ background', 7, 'green', '4. Background', '前職では、5年間システムエンジニアをしておりました。', 'zenshoku de wa, go-nen-kan shisutemu enjinia o shite orimashita', '“In my last job I was a systems engineer for 5 years.”', '前職では', 'zenshoku de wa', 'in my previous job'],
    ['⑤ hook', 7, 'amber', '5. One personal hook', '趣味は山登りです。おすすめの山があれば、ぜひ教えてください。', 'shumi wa yamanobori desu. osusume no yama ga areba, zehi oshiete kudasai', '“I enjoy hiking. Please tell me any mountains you recommend.”', '趣味は〜です', 'shumi wa … desu', 'my hobby is …'],
    ['⑥ close', 5, 'purple', '6. Close', 'わからないことも多いと思いますが、どうぞよろしくお願いいたします。', 'wakaranai koto mo ōi to omoimasu ga, dōzo yoroshiku onegai itashimasu', '“There is a lot I don’t know yet, but I look forward to working with you.”', 'よろしくお願いいたします', 'yoroshiku onegai itashimasu', '“I look forward to working with you.”']
  ];
  var IN_TOTAL = IN_P.reduce(function (s, p) { return s + p[1]; }, 0);
  if (IN_P.length !== 6 || IN_TOTAL !== 30 || IN_P.some(function (p) { return p.length !== 10; })) throw new Error('business-intro: timing data');
  var IN_PX = 620 / IN_TOTAL;   /* bar px per second */
  var inSec = function (k) { var s = 0; for (var j = 0; j <= k; j++) s += IN_P[j][1]; return s; };
  if (inSec(2) !== 11) throw new Error('business-intro: running total');
  var IN_ALL = ['bjp-a-i2-st', 'bjp-a-i2-ch', 'bjp-a-i2-bu', 'bjp-a-i2-bn', 'bjp-a-i2-sam', 'bjp-a-i2-nak', 'bjp-a-i2-aok', 'bjp-a-i2-mor',
    'bjp-a-i2-oga', 'bjp-a-i2-bar', 'bjp-a-i2-bl', 'bjp-a-i2-tg', 'bjp-a-i2-moral'];
  var IN_TEAM = 'bjp-a-i2-st bjp-a-i2-ch bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-aok bjp-a-i2-mor bjp-a-i2-bar bjp-a-i2-bl';
  /* positions: team view vs client view */
  var inTeamView = function (a) {
    a.move('bjp-a-i2-sam', 110, 240); a.move('bjp-a-i2-nak', 470, 240);
    a.text('bjp-a-i2-sam-r', 'new · Hoshizora Tech'); a.text('bjp-a-i2-nak-r', 'your manager'); tone(a, 'bjp-a-i2-nak', 'purple');
    a.add('bjp-a-i2-nak', 'bjp-a-fl');
  };
  var inClientView = function (a) {
    a.move('bjp-a-i2-sam', 90, 240); a.move('bjp-a-i2-nak', 270, 240);
    a.text('bjp-a-i2-sam-r', 'Hoshizora Tech'); a.text('bjp-a-i2-nak-r', 'your manager · uchi'); tone(a, 'bjp-a-i2-nak', 'blue');
    a.rm('bjp-a-i2-nak', 'bjp-a-fl');
  };
  var inBar = function (a, k) {
    IN_P.forEach(function (p, j) { a.rm('bjp-a-i2-g' + j, 'bjp-a-on'); if (j <= k) a.add('bjp-a-i2-g' + j, 'bjp-a-on'); });
    a.text('bjp-a-i2-bl', '<b>' + (k >= 0 ? inSec(k) : 0) + ' s</b> / ' + IN_TOTAL + ' s');
  };
  var inChips = function (a, k) {
    IN_P.forEach(function (p, j) {
      a.rm('bjp-a-i2-c' + j, 'bjp-a-now bjp-a-dim');
      if (k >= 0 && j >= k) a.add('bjp-a-i2-c' + j, j === k ? 'bjp-a-now' : 'bjp-a-dim');
    });
  };
  var inPart = function (k, say, extra) {
    var p = IN_P[k];
    return { line: inAt(p[3]), say: say, run: function (a) {
      inTeamView(a);
      a.text('bjp-a-i2-st', jp(p[7], p[8], p[9]));
      a.text('bjp-a-i2-bu', jp(p[4], p[5], p[6]));
      inChips(a, k); inBar(a, k);
      paint(a, IN_ALL, IN_TEAM + ' bjp-a-i2-bu');
      bow(a, 'bjp-a-i2-sam', k === 0 || k === IN_P.length - 1);
      mood(a, 'bjp-a-i2-sam', null);
      mood(a, 'bjp-a-i2-nak bjp-a-i2-aok bjp-a-i2-mor', k >= 4 ? 'hap' : null);
      if (extra) extra(a);
    }, wait: 3800 };
  };
  S.push({
    level: 'core', id: 'business-intro', title: 'Introducing Yourself at Work', pillar: 'Introductions', file: 'self-introduction.md',
    tag: 'A <b>30-second</b> jikoshōkai in six parts — and how to introduce your boss and a client in the right order.',
    code: inCode.join('\n'),
    html: strip('bjp-a-i2-st', 110, 14, 580) +
      I('bjp-a-i2-ch', 20, 86, '<div class="bjp-a-chips">' + IN_P.map(function (p, k) {
        return '<span class="chip ' + p[2] + '" id="bjp-a-i2-c' + k + '">' + p[0] + '</span>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      bub('bjp-a-i2-bu', 108, 128, 600, 'bl', 'blue') +
      bub('bjp-a-i2-bn', 116, 128, 420, 'br', 'purple') +
      fig('bjp-a-i2-sam', 110, 240, 'Sam Lee', 'new · Hoshizora Tech', 'blue') +
      fig('bjp-a-i2-nak', 470, 240, 'Nakamura', 'your manager', 'purple bjp-a-mgr') +
      fig('bjp-a-i2-aok', 580, 240, 'Aoki', 'team', 'green bjp-a-fl') +
      fig('bjp-a-i2-mor', 690, 240, 'Mori', 'team', 'green bjp-a-fl') +
      fig('bjp-a-i2-oga', 640, 240, 'Ogawa', 'client · Midori Trading', 'purple bjp-a-mgr bjp-a-fl') +
      I('bjp-a-i2-bar', 20, 360, '<div class="bjp-a-bar">' + IN_P.map(function (p, k) {
        return '<i id="bjp-a-i2-g' + k + '" class="' + p[2] + '" style="width:' + (p[1] * IN_PX).toFixed(1) + 'px">' + p[0].charAt(0) + ' ' + p[1] + 's</i>';
      }).join('') + '</div>', { w: 620, cls: 'hidden' }) +
      I('bjp-a-i2-bl', 650, 366, '', { w: 130, cls: 'bjp-a-barl hidden' }) +
      I('bjp-a-i2-tg', 250, 356, '', { w: 300, cls: 'bjp-a-tag amber hidden' }) +
      moral('bjp-a-i2-moral', 'Short, structured, humble — and introduce your own side first'),
    steps: [
      { line: inAt('# 自己紹介', '- 4–6 short'), say: 'Your first morning meeting. The manager hands over to you — you have about <b>30 seconds</b>, in six parts.', run: function (a) {
        inTeamView(a);
        a.text('bjp-a-i2-st', jp('自己紹介', 'jikoshōkai', 'a self-introduction'));
        a.text('bjp-a-i2-bn', jp('今日からチームに加わるリーさんです。', 'kyō kara chīmu ni kuwawaru Rī-san desu', '“This is Lee-san, who joins our team today.”'));
        inChips(a, -1); inBar(a, -1); a.move('bjp-a-i2-bn', 116, 128);
        paint(a, IN_ALL, IN_TEAM + ' bjp-a-i2-bn');
        bow(a, 'bjp-a-i2-sam', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-aok bjp-a-i2-mor', null);
      }, wait: 3800 },
      inPart(0, '① Greet and say you joined today: <b>本日から配属になりました</b>. Bow as you start.'),
      inPart(1, '② Your name with humble <b>と申します</b> (to mōshimasu) — family name is enough.'),
      inPart(2, '③ Team and role: <b>〜を担当いたします</b> (I will be in charge of …).'),
      inPart(3, '④ One line of background — <b>not</b> your whole CV.'),
      inPart(4, '⑤ One personal hook gives people something to talk to you about later.'),
      inPart(5, '⑥ A humble close and a bow: <b>' + IN_TOTAL + ' seconds</b>, done.', function (a) { mood(a, 'bjp-a-i2-sam', 'hap'); }),
      { line: inAt('# To a client', '- Company first', 'ほしぞらテックのリー'), say: 'To a <b>client</b>, lead with your company: “Hoshizora Tech’s Lee”. Your whole company is now <b>uchi</b>.', run: function (a) {
        inClientView(a);
        a.text('bjp-a-i2-st', jp('はじめまして。ほしぞらテックのリーと申します。', 'hajimemashite. Hoshizora Tekku no Rī to mōshimasu', '“Nice to meet you. I am Lee from Hoshizora Tech.”'));
        a.text('bjp-a-i2-tg', 'company first · then your name');
        paint(a, IN_ALL, 'bjp-a-i2-st bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga bjp-a-i2-tg');
        bow(a, 'bjp-a-i2-sam', true); bow(a, 'bjp-a-i2-oga', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga', null);
      }, wait: 3800 },
      { line: inAt('- Your side to the client', 'こちらは部長の中村です'), say: 'Introduce <b>your side first</b>. Your own manager gets <b>no -san</b> and no honorific: 部長の中村です.', run: function (a) {
        inClientView(a);
        a.text('bjp-a-i2-st', jp('こちらは、部長の中村です。', 'kochira wa, buchō no Nakamura desu', '“This is Nakamura, our department head.”'));
        a.text('bjp-a-i2-tg', '① your side first · no -san for your boss');
        paint(a, IN_ALL, 'bjp-a-i2-st bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga bjp-a-i2-tg');
        bow(a, 'bjp-a-i2-sam', false); bow(a, 'bjp-a-i2-nak', true); bow(a, 'bjp-a-i2-oga', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga', null);
      }, wait: 4000 },
      { line: inAt('- Then the client', 'こちらはミドリ商事', 'こちらこそ'), say: 'Then the client to your side, with <b>様 sama</b>. The reply: <b>こちらこそ</b> — “the pleasure is mine”.', run: function (a) {
        inClientView(a);
        a.text('bjp-a-i2-st', jp('こちらは、ミドリ商事の小川様です。', 'kochira wa, Midori Shōji no Ogawa-sama desu', '“This is Ogawa-sama of Midori Trading.”'));
        a.move('bjp-a-i2-bn', 286, 128);
        a.text('bjp-a-i2-bn', jp('こちらこそ、よろしくお願いいたします。', 'kochira koso, yoroshiku onegai itashimasu', '“Likewise — I look forward to working with you.”'));
        paint(a, IN_ALL, 'bjp-a-i2-st bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga bjp-a-i2-bn bjp-a-i2-moral');
        bow(a, 'bjp-a-i2-nak', false); bow(a, 'bjp-a-i2-oga', true); bow(a, 'bjp-a-i2-sam', false);
        mood(a, 'bjp-a-i2-sam bjp-a-i2-nak bjp-a-i2-oga', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Phone calls ======================= */
  var phCode = [
    '# Answering · within 3 rings',
    'はい、ほしぞらテックでございます',
    '- 4+ rings: お待たせいたしました first',
    '',
    '# The caller gives their name',
    'ミドリ商事の小川と申します',
    'いつもお世話になっております',
    '',
    '# Asking for someone · putting on hold',
    '中村部長はいらっしゃいますか',
    '少々お待ちください',
    '',
    '# They are out (your side: no -san)',
    '中村はただいま席を外しております',
    '中村は会議中でございます',
    '中村は外出しております',
    '中村は本日休みをいただいております',
    '',
    '# Offer a next step',
    '折り返しお電話いたしましょうか',
    'よろしければ、ご伝言を承ります',
    '',
    '# Take a message (伝言メモ)',
    '- To, from, number, what, time',
    '念のため、お電話番号を伺えますか',
    '復唱いたします · repeat it back',
    'わたくし、リーが承りました',
    '',
    '# Ending',
    '- 失礼いたします; the caller hangs up first',
    '',
    '# When you are the caller',
    'お忙しいところ恐れ入ります',
    '今、お時間よろしいでしょうか'
  ];
  var phAt = finder(phCode, 'phone-calls');
  var PH_RINGS = 2;   /* rings before Sam picks up */
  if (!(PH_RINGS <= 3)) throw new Error('phone-calls: ring data');
  var PH_FLOW = ['answer', 'names', 'ask', 'out', 'offer', 'memo', 'repeat', 'end'];
  /* absence reasons: Japanese, reading, English */
  var PH_ABS = [
    ['ただいま席を外しております', 'seki o hazushite orimasu', 'away from desk'],
    ['会議中でございます', 'kaigi-chū de gozaimasu', 'in a meeting'],
    ['外出しております', 'gaishutsu shite orimasu', 'out of the office'],
    ['本日休みをいただいております', 'honjitsu yasumi o itadaite orimasu', 'off today']
  ];
  var PH_OUT = 2;   /* Nakamura is out of the office */
  PH_ABS.forEach(function (r) { phAt(r[0]); });
  /* the message memo: label, value */
  var PH_MEMO = [['to', '中村 (Nakamura)'], ['from', 'ミドリ商事 小川様'], ['tel', '03-1234-5678'], ['re', '見積もりの件 · call back'], ['taken', '14:10 · リー (Lee)']];
  /* back at 16:00, call at 14:10 → 110 minutes */
  var PH_CALL = 14 * 60 + 10, PH_BACK = 16 * 60;
  if (PH_MEMO.length !== 5 || PH_BACK - PH_CALL !== 110) throw new Error('phone-calls: memo data');
  var PH_ALL = ['bjp-a-p3-st', 'bjp-a-p3-sam', 'bjp-a-p3-oga', 'bjp-a-p3-bs', 'bjp-a-p3-bo', 'bjp-a-p3-memo', 'bjp-a-p3-abs', 'bjp-a-p3-tg',
    'bjp-a-p3-flow', 'bjp-a-p3-moral'];
  var PH_BASE = 'bjp-a-p3-st bjp-a-p3-sam bjp-a-p3-oga bjp-a-p3-flow';
  var phFlow = function (a, k) {
    PH_FLOW.forEach(function (f, j) { a.rm('bjp-a-p3-f' + j, 'bjp-a-on bjp-a-now'); if (j <= k) a.add('bjp-a-p3-f' + j, 'bjp-a-on'); if (j === k) a.add('bjp-a-p3-f' + j, 'bjp-a-now'); });
  };
  var phMemo = function (a, n) { PH_MEMO.forEach(function (m, k) { a.text('bjp-a-p3-m' + k, k < n ? m[1] : '…'); }); };
  var phSay = function (a, sam, oga) {
    if (sam) a.text('bjp-a-p3-bs', sam);
    if (oga) a.text('bjp-a-p3-bo', oga);
    return (sam ? ' bjp-a-p3-bs' : '') + (oga ? ' bjp-a-p3-bo' : '');
  };
  var phPeople = function (a) { a.add('bjp-a-p3-sam bjp-a-p3-oga', 'bjp-a-tel'); bow(a, 'bjp-a-p3-sam bjp-a-p3-oga', false); mood(a, 'bjp-a-p3-sam bjp-a-p3-oga', null); };
  S.push({
    level: 'core', id: 'phone-calls', title: 'Phone Calls', pillar: 'Phone', file: 'phone-calls.md',
    tag: 'Answer, put on hold, say a colleague is out, take a <b>message</b> and read it back — one complete call, line by line.',
    code: phCode.join('\n'),
    html: strip('bjp-a-p3-st', 110, 14, 580) +
      fig('bjp-a-p3-sam', 40, 250, 'Sam Lee', 'Hoshizora Tech', 'blue') +
      fig('bjp-a-p3-oga', 696, 250, 'Ogawa', 'Midori Trading', 'purple bjp-a-mgr bjp-a-fl') +
      bub('bjp-a-p3-bs', 38, 96, 350, 'bl', 'blue') +
      bub('bjp-a-p3-bo', 412, 96, 350, 'br', 'purple') +
      I('bjp-a-p3-memo', 262, 192, '<div class="hd">伝言メモ · message memo</div>' + PH_MEMO.map(function (m, k) {
        return '<div class="field"><i>' + m[0] + '</i><b id="bjp-a-p3-m' + k + '">…</b></div>';
      }).join(''), { w: 276, cls: 'card amber bjp-a-memo hidden' }) +
      I('bjp-a-p3-abs', 228, 210, '<div class="hd">“Nakamura is …” · no -san</div>' + PH_ABS.map(function (r, k) {
        return '<div class="bjp-a-li" id="bjp-a-p3-a' + k + '"><span class="bjp-a-jp">' + r[0] + '</span><small>' + r[2] + '</small></div>';
      }).join(''), { w: 344, cls: 'card blue bjp-a-abs hidden' }) +
      I('bjp-a-p3-tg', 230, 196, '', { w: 340, cls: 'bjp-a-tag amber hidden' }) +
      I('bjp-a-p3-flow', 20, 404, '<div class="bjp-a-flow">' + PH_FLOW.map(function (f, k) {
        return '<span id="bjp-a-p3-f' + k + '">' + (k + 1) + ' ' + f + '</span>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      moral('bjp-a-p3-moral', 'Set phrases keep you calm; reading the message back keeps you accurate'),
    steps: [
      { line: phAt('# Answering', 'はい、ほしぞらテック', '- 4+ rings'), say: 'The phone rang ' + PH_RINGS + ' times. Answer with the <b>company name</b> — not もしもし. After 4 or more rings, start with お待たせいたしました.', run: function (a) {
        phPeople(a); phFlow(a, 0);
        a.text('bjp-a-p3-st', jp('はい、ほしぞらテックでございます。', 'hai, Hoshizora Tekku de gozaimasu', '“Hello, Hoshizora Tech.”'));
        a.text('bjp-a-p3-tg', '☎ rang ' + PH_RINGS + '× · no need for お待たせ');
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-tg' + phSay(a, jp('はい、ほしぞらテックでございます。', 'hai, Hoshizora Tekku de gozaimasu'), null));
      }, wait: 3800 },
      { line: phAt('ミドリ商事の小川', 'いつもお世話に'), say: 'The caller names themselves. Answer with the same set phrase: <b>こちらこそお世話になっております</b>.', run: function (a) {
        phPeople(a); phFlow(a, 1);
        a.text('bjp-a-p3-st', jp('いつもお世話になっております', 'itsumo osewa ni natte orimasu', '“Thank you for your continued support.” (set phrase)'));
        paint(a, PH_ALL, PH_BASE + phSay(a, jp('こちらこそ、お世話になっております。', 'kochira koso, osewa ni natte orimasu'),
          jp('ミドリ商事の小川と申します。いつもお世話になっております。', 'Midori Shōji no Ogawa to mōshimasu. itsumo osewa ni natte orimasu')));
      }, wait: 4000 },
      { line: phAt('中村部長は', '少々お待ちください'), say: 'They ask for your manager. Confirm the name and put them on hold: <b>少々お待ちください</b>.', run: function (a) {
        phPeople(a); phFlow(a, 2);
        a.text('bjp-a-p3-st', jp('少々お待ちください', 'shōshō o-machi kudasai', '“One moment, please.”'));
        paint(a, PH_ALL, PH_BASE + phSay(a, jp('中村でございますね。少々お待ちください。', 'Nakamura de gozaimasu ne. shōshō o-machi kudasai'),
          jp('恐れ入りますが、中村部長はいらっしゃいますか。', 'osoreirimasu ga, Nakamura-buchō wa irasshaimasu ka')));
      }, wait: 4000 },
      { line: phAt('# They are out', '中村は外出しております'), say: 'Nakamura is out. To a client, your manager is <b>uchi</b>: plain “Nakamura”, humble <b>おります</b>, and when they will be back.', run: function (a) {
        phPeople(a); phFlow(a, 3);
        PH_ABS.forEach(function (r, k) { a.rm('bjp-a-p3-a' + k, 'bjp-a-on'); });
        a.add('bjp-a-p3-a' + PH_OUT, 'bjp-a-on');
        a.text('bjp-a-p3-st', jp('中村は外出しております', 'Nakamura wa gaishutsu shite orimasu', '“Nakamura is out of the office.” (humble, no -san)'));
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-abs' + phSay(a, jp('申し訳ございません。中村は外出しておりまして、16時に戻る予定です。', 'mōshiwake gozaimasen. … jūroku-ji ni modoru yotei desu', '“Sorry — Nakamura is out, due back at 4 p.m.”'), null));
      }, wait: 4400 },
      { line: phAt('# Offer a next step', '折り返し'), say: 'Don’t leave them stuck: offer a <b>call-back</b> (折り返し orikaeshi) or to take a message.', run: function (a) {
        phPeople(a); phFlow(a, 4);
        a.text('bjp-a-p3-st', jp('折り返し', 'orikaeshi', 'a return call'));
        paint(a, PH_ALL, PH_BASE + phSay(a, jp('戻りましたら、折り返しお電話いたしましょうか。', 'modorimashitara, orikaeshi o-denwa itashimashō ka', '“Shall Nakamura call you back on returning?”'),
          jp('では、お願いできますか。', 'dewa, onegai dekimasu ka', '“Yes, could you, please?”')));
      }, wait: 4000 },
      { line: phAt('- To, from', '念のため'), say: 'Fill the <b>message memo</b> as you talk. Ask for the number even if you think Nakamura has it — 念のため, “just in case”.', run: function (a) {
        phPeople(a); phFlow(a, 5); phMemo(a, 4);
        a.text('bjp-a-p3-st', jp('念のため、お電話番号を伺えますか。', 'nen no tame, o-denwa bangō o ukagaemasu ka', '“Just in case, may I have your number?”'));
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-memo' + phSay(a, null, jp('03-1234-5678です。見積もりの件です。', 'zero-san no ichi-ni-san-yon no go-roku-nana-hachi desu. mitsumori no ken desu')));
      }, wait: 4200 },
      { line: phAt('復唱いたします', 'わたくし、リーが'), say: '<b>Read it back</b> (復唱 fukushō) — names, numbers, the topic — then say who took the message.', run: function (a) {
        phPeople(a); phFlow(a, 6); phMemo(a, PH_MEMO.length);
        a.text('bjp-a-p3-st', jp('わたくし、リーが承りました。', 'watakushi, Rī ga uketamawarimashita', '“I, Lee, have taken your message.”'));
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-memo' + phSay(a, jp('復唱いたします。小川様、03-1234-5678、見積もりの件ですね。', 'fukushō itashimasu. Ogawa-sama, … mitsumori no ken desu ne'), null));
        a.flash('bjp-a-p3-memo');
      }, wait: 4400 },
      { line: phAt('# Ending', '- 失礼いたします'), say: 'Close with <b>失礼いたします</b> and wait: the caller (or the more senior person) hangs up first.', run: function (a) {
        phPeople(a); phFlow(a, 7); phMemo(a, PH_MEMO.length);
        bow(a, 'bjp-a-p3-sam bjp-a-p3-oga', true);
        a.text('bjp-a-p3-st', jp('失礼いたします', 'shitsurei itashimasu', '“Goodbye.” (lit. “excuse me”)'));
        a.text('bjp-a-p3-tg', 'wait 1–2 s · let the caller hang up first');
        paint(a, PH_ALL, PH_BASE + ' bjp-a-p3-tg' + phSay(a, jp('失礼いたします。', 'shitsurei itashimasu'), jp('よろしくお願いします。失礼いたします。', 'yoroshiku onegai shimasu. shitsurei itashimasu')));
        mood(a, 'bjp-a-p3-sam bjp-a-p3-oga', 'hap');
      }, wait: 3800 },
      { line: phAt('# When you are the caller', 'お忙しいところ', '今、お時間'), say: 'When <b>you</b> call: name yourself, apologise for the interruption, and check they have time.', run: function (a) {
        phPeople(a); phFlow(a, PH_FLOW.length - 1);
        a.text('bjp-a-p3-st', jp('お忙しいところ恐れ入ります', 'o-isogashii tokoro osoreirimasu', '“Sorry to call when you are busy.”'));
        paint(a, PH_ALL, PH_BASE.replace(' bjp-a-p3-flow', '') + ' bjp-a-p3-moral' + phSay(a, jp('ほしぞらテックのリーです。今、お時間よろしいでしょうか。', 'Hoshizora Tekku no Rī desu. ima, o-jikan yoroshii deshō ka', '“This is Lee from Hoshizora Tech. Do you have a moment?”'),
          jp('はい、大丈夫ですよ。', 'hai, daijōbu desu yo', '“Yes, go ahead.”')));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'keigo-three': {
      facts: [
        ['Three kinds', '尊敬語 sonkeigo (raise the other person’s actions), 謙譲語 kenjōgo (lower your own), 丁寧語 teineigo (です・ます, polite to the listener)'],
        ['Five kinds', 'a widely used guideline from Japan’s Agency for Cultural Affairs (2007) splits kenjōgo in two and adds 美化語 bikago (お茶, ご飯); the three-way model is still the everyday teaching model'],
        ['Special verbs', 'about a dozen common verbs (言う, 行く, いる, する, 見る, 食べる, 知る, 会う …) have their own forms; learn these first'],
        ['Formula', 'お + stem + になる (respect) / お + stem + する (humble); kanji verbs usually take ご: ご説明する, ご連絡する'],
        ['〜(ら)れる', 'a lighter respect form (帰られる, 書かれる); common inside companies, but it looks like the passive, so special verbs sound clearer to clients']
      ],
      pitfalls: [
        'Using a humble verb for the client’s action: 拝見されましたか ✗ → ご覧になりましたか ✓.',
        'Using a respect form for yourself: 私がおっしゃいます ✗ → 私が申します ✓.',
        'Stacking forms: お読みになられる is a double honorific; お読みになる is enough.',
        'One-syllable stems do not fit the formula: お見になる ✗ → ご覧になる ✓.',
        'Forgetting です・ます at the end: keigo verbs still need a polite ending.'
      ],
      uses: [
        'Talking about a client’s plans: いつ頃いらっしゃいますか (When will you come?).',
        'Describing your own actions to a client: 資料を拝見しました (I have looked at the materials).',
        'Reception: 山本様がお見えになりました / いらっしゃいました (Yamamoto-sama has arrived).'
      ],
      interview: [
        { q: 'A client asks whether you have read the document. How do you say “Yes, I have read it”?', a: '「はい、拝見しました。」(hai, haiken shimashita) — your action, so the humble verb 拝見する.' },
        { q: 'How do you ask a client if they know the new address?', a: '「新しい住所はご存じでしょうか。」(atarashii jūsho wa gozonji deshō ka) — their knowing, so the respect form ご存じ.' }
      ]
    },

    'business-intro': {
      facts: [
        ['自己紹介 jikoshōkai', 'a self-introduction; at work it is short, structured and humble'],
        ['と申します to mōshimasu', 'humble “I am called”; more formal than です'],
        ['配属 haizoku', 'being assigned to a department or team; 本日から配属になりました = “I joined (this team) today”'],
        ['担当 tantō', 'being in charge of something; 〜を担当いたします / 担当の〜です'],
        ['Order of introductions', 'introduce your own side (or the junior person) to the other side first, then the other way round']
      ],
      pitfalls: [
        'A two-minute life story: keep it to about 30 seconds.',
        'Saying 中村さん or 中村部長 about your own manager to a client: say 部長の中村です.',
        'Forgetting the company name when you meet someone from outside.',
        'Bragging about past results: many listeners prefer a modest tone (勉強させていただきます “I will learn a lot”).'
      ],
      uses: [
        'The first 朝礼 (chōrei, morning meeting) in a new team.',
        'The first visit to a client together with your manager.',
        'An online kickoff: say your name clearly and type it in the chat in kanji/katakana and romaji.'
      ],
      interview: [
        { q: 'You visit a client with your manager Nakamura. Who do you introduce first, and how?', a: 'My own side first: 「こちらは部長の中村です。」 (no -san). Then the client to my manager: 「こちらはミドリ商事の小川様です。」' },
        { q: 'Give a 30-second self-introduction for your first day.', a: 'Greeting → name (と申します) → team & role (担当いたします) → one line of background → one personal hook → よろしくお願いいたします, with a bow at the start and end.' }
      ]
    },

    'phone-calls': {
      facts: [
        ['でございます', 'the extra-polite form of です; used when answering: はい、ほしぞらテックでございます'],
        ['お待たせいたしました', '“sorry to keep you waiting”; many offices use it when the phone has rung more than about three times'],
        ['折り返し orikaeshi', 'a return call: 折り返しお電話いたします'],
        ['伝言 dengon', 'a message for someone; ご伝言を承ります = “I will take a message”'],
        ['復唱 fukushō', 'reading back names, numbers and dates to check them']
      ],
      pitfalls: [
        'Answering a work line with もしもし.',
        'Calling your own colleague 中村さん to a client — use 中村, and humble おります.',
        'Giving too much detail about why a colleague is away (e.g. a private reason): 外出しております is enough.',
        'Not writing down the number because “they have it”; always ask 念のため.',
        'Hanging up first when talking to a client.'
      ],
      uses: [
        'Covering the team phone while colleagues are in meetings.',
        'Calling a client to confirm a meeting time.',
        'Leaving a voicemail: company, name, purpose, call-back number — slowly, twice for the number.'
      ],
      interview: [
        { q: 'A client calls for your colleague Sato, who is in a meeting until 3. What do you say?', a: '「申し訳ございません。佐藤はただいま会議中でございます。15時には終わる予定ですので、戻りましたら折り返しお電話いたしましょうか。」' },
        { q: 'Why read the message back?', a: 'It catches wrong names and numbers while the caller is still on the line, and it shows care. Then say who took it: 「わたくし、リーが承りました。」' }
      ]
    }
  });
})();

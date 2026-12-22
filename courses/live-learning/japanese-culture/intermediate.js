/* Japanese Culture track — Intermediate lessons (level 'mid'): uchi/soto, honne/tatemae,
 * reading the air, keigo in practice. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (jc2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="jc2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jc2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jc2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jc2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jc2-eye" cx="27" cy="18.5" r="1.8"/><circle class="jc2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jc2-mo jc2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jc2-mo jc2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jc2-mo jc2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'jc2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'jc2-hap jc2-sad'); if (m) a.add(id, 'jc2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'jc2-bub jc2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* a key phrase: Japanese, romaji, English */
  var ph = function (jp, ro, en) {
    return '<span class="jc2-jp">' + jp + '</span><span class="jc2-ro">' + ro + '</span><span class="jc2-en">' + en + '</span>';
  };

  var S = [];

  /* ======================= 1. Uchi & Soto ======================= */
  var usCode = [
    '# Uchi & Soto',
    'Uchi 内 (uchi): inside, “us”',
    'Soto 外 (soto): outside, “them”',
    '(the line moves with the situation)',
    '',
    '# At home',
    '- Family is uchi',
    '  ただいま！ tadaima! = “I’m home!”',
    '',
    '# Inside the company',
    '- Your team is uchi; seniors keep titles',
    '  田中部長は会議中です',
    '  Tanaka-buchou wa kaigi-chuu desu',
    '  = “Manager Tanaka is in a meeting.”',
    '',
    '# With a client (soto)',
    '- Your whole company becomes uchi',
    '- Humble words for your side:',
    '  弊社 heisha = our company (humble)',
    '- Respect words for their side:',
    '  御社 onsha = your company (spoken)',
    '',
    '# The client asks for your boss',
    '  田中部長はいらっしゃいますか？',
    '✗ 田中部長は… Tanaka-buchou wa…',
    '✓ 田中は… Tanaka wa… (no title)',
    '  田中はただいま席を外しております',
    '  = “Tanaka is away from the desk now.”',
    '',
    '# Go easy on yourself',
    '- Many newcomers find this hard',
    '- Effort matters more than perfection'
  ];
  var usAt = finder(usCode, 'uchi-soto');
  /* the uchi ring: left, top, width, height for each situation */
  var RING = {
    solo: [160, 172, 164, 150],
    home: [80, 175, 330, 150],
    team: [85, 178, 215, 145],
    firm: [70, 40, 330, 290]
  };
  var ring = function (a, k) { var r = RING[k]; a.move('jc2-us-ring', r[0], r[1]); a.css('jc2-us-ring', 'width', r[2] + 'px'); a.css('jc2-us-ring', 'height', r[3] + 'px'); };
  var usSay = function (a, ctx, html) { a.show('jc2-us-card'); a.set('jc2-us-ctx', ctx); a.text('jc2-us-ph', html); };
  S.push({
    level: 'mid', id: 'uchi-soto', title: 'Uchi & Soto', pillar: 'Social circles', file: 'uchi-soto.md',
    tag: 'Who counts as <b>inside</b> (uchi) or <b>outside</b> (soto) changes with the situation, and so do your words.',
    code: usCode.join('\n'),
    html:
      I('jc2-us-soto', 24, 44, '<b>外 soto</b><small>outside · “them”</small>', { cls: 'jc2-zone hidden' }) +
      I('jc2-us-ring', RING.solo[0], RING.solo[1], '<span class="jc2-ringl">内 uchi · “us”</span>',
        { w: RING.solo[2], h: RING.solo[3], cls: 'jc2-ring blue hidden' }) +
      fig('jc2-us-you', 210, 200, 'You', '', 'blue hidden') +
      fig('jc2-us-f1', 110, 200, 'Partner', 'family', 'purple hidden') +
      fig('jc2-us-f2', 310, 200, 'Parent', 'family', 'green hidden') +
      fig('jc2-us-sato', 110, 200, 'Sato', 'teammate', 'green hidden') +
      fig('jc2-us-boss', 290, 64, 'Tanaka', 'buchou · manager', 'amber jc2-mgr hidden') +
      fig('jc2-us-cli', 380, 290, 'Mori', 'client · ShopCo', 'purple hidden') +
      bub('jc2-us-bc', 290, 236, 190, 'br', 'purple') +
      bub('jc2-us-by', 40, 160, 252, 'br', 'blue') +
      I('jc2-us-card', 490, 46, '<div class="hd" id="jc2-us-ctx">–</div><div class="jc2-ph" id="jc2-us-ph"></div>',
        { w: 290, h: 150, cls: 'card blue hidden' }) +
      I('jc2-us-words', 490, 212, '<div class="hd">words that flip</div>' +
        '<div class="jc2-wrow amber"><b>弊社</b><span>heisha</span><i>our company (humble)</i></div>' +
        '<div class="jc2-wrow purple"><b>御社</b><span>onsha</span><i>your company (respect)</i></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('jc2-us-x', 490, 322, '<div class="jc2-xrow red">✗ 田中<b>部長</b>は… <small>title to an outsider</small></div>' +
        '<div class="jc2-xrow green">✓ 田中は… <small>no title, humble verb</small></div>', { w: 290, cls: 'hidden' }) +
      moral('jc2-us-moral', 'Raise the outside group, keep your own group humble'),
    steps: [
      { line: usAt('Uchi 内', 'Soto 外', '(the line moves'), say: '<b>Uchi</b> (内) is your inside group, “us”. <b>Soto</b> (外) is the outside, “them”.', run: function (a) {
        a.show('jc2-us-soto jc2-us-ring jc2-us-you'); ring(a, 'solo'); a.flash('jc2-us-ring');
      }, wait: 2800 },
      { line: usAt('- Family is uchi', 'tadaima'), say: 'At home, your <b>family</b> is uchi. Casual, warm words are normal here.', run: function (a) {
        a.show('jc2-us-f1 jc2-us-f2'); ring(a, 'home');
        mood(a, 'jc2-us-you', 'hap'); mood(a, 'jc2-us-f1', 'hap'); mood(a, 'jc2-us-f2', 'hap');
        usSay(a, 'at home · to family', ph('ただいま！', 'tadaima!', '“I’m home!”'));
      }, wait: 3000 },
      { line: usAt('- Your team is uchi', '田中部長は会議中', 'Tanaka-buchou wa kaigi', '= “Manager Tanaka is in'), say: 'At work, your <b>team</b> is uchi. Talking to a teammate, your boss still gets a <b>title</b>: respect goes up.', run: function (a) {
        a.hide('jc2-us-f1 jc2-us-f2'); a.show('jc2-us-sato jc2-us-boss'); ring(a, 'team');
        mood(a, 'jc2-us-you', null);
        usSay(a, 'at work · to teammate Sato', ph('田中部長は会議中です。', 'Tanaka-buchou wa kaigi-chuu desu.', '“Manager Tanaka is in a meeting.”'));
      }, wait: 3400 },
      { line: usAt('# With a client', '- Your whole company'), say: 'A <b>client</b> appears and the line moves: your whole company, boss included, is now uchi.', run: function (a) {
        a.show('jc2-us-cli'); ring(a, 'firm'); a.add('jc2-us-cli', 'glow');
        usSay(a, 'to a client · a standard greeting', ph('いつもお世話になっております。', 'itsumo osewa ni natte orimasu.', '“Thank you for your continued support.”'));
      }, wait: 3400 },
      { line: usAt('- Humble words', '弊社 heisha', '- Respect words', '御社 onsha'), say: 'Now you use <b>humble</b> words for your side (弊社 heisha) and <b>respect</b> words for theirs (御社 onsha).', run: function (a) {
        a.show('jc2-us-words'); a.rm('jc2-us-cli', 'glow');
        usSay(a, 'to a client', ph('御社に伺います。', 'onsha ni ukagaimasu.', '“I will visit your company.” (humble verb)'));
      }, wait: 3400 },
      { line: usAt('# The client asks', '田中部長はいらっしゃいますか'), say: 'The client asks for Tanaka. From <b>outside</b>, the client politely uses the title and a respect verb.', run: function (a) {
        talk(a, 'jc2-us-bc', '田中部長はいらっしゃいますか？');
        usSay(a, 'the client asks (soto → uchi)', ph('田中部長はいらっしゃいますか？', 'Tanaka-buchou wa irasshaimasu ka?', '“Is Manager Tanaka there?”'));
      }, wait: 3200 },
      { line: usAt('✗ 田中部長は…', '✓ 田中は…', '田中はただいま', '= “Tanaka is away'), say: 'You answer <b>without</b> the title and with a humble verb: to an outsider, your boss is part of “us”.', run: function (a) {
        talk(a, 'jc2-us-by', '田中はただいま席を外しております。');
        a.show('jc2-us-x'); a.flash('jc2-us-x');
        usSay(a, 'you answer (uchi, humble)', ph('田中はただいま席を外しております。', 'Tanaka wa tadaima seki wo hazushite orimasu.', '“Tanaka is away from the desk right now.”'));
      }, wait: 3800 },
      { line: usAt('- Many newcomers', '- Effort matters'), say: 'This takes practice. Japanese companies often <b>train</b> new graduates in it too, so effort is noticed.', run: function (a) {
        a.hide('jc2-us-bc jc2-us-by'); mood(a, 'jc2-us-you', 'hap'); mood(a, 'jc2-us-boss', 'hap');
        usSay(a, 'remember', '<span class="jc2-en">Many new staff, Japanese or not, learn this in <b>new-hire training</b>. Getting close is fine; people notice the effort.</span>');
      }, wait: 3200 },
      { say: 'The rule: <b>raise</b> the outside group, keep your own group <b>humble</b>.', run: function (a) {
        a.show('jc2-us-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Honne & Tatemae ======================= */
  var htCode = [
    '# Honne & Tatemae',
    'Honne 本音 (honne): true feelings',
    'Tatemae 建前 (tatemae): the public face',
    '(every culture has both; Japanese names them)',
    '',
    '# Why tatemae helps',
    '- Keeps group harmony: 和 wa',
    '- Saves face for both sides',
    '- Honne often comes later, in private',
    '',
    '# Indirect “no” at work',
    '検討します kentou shimasu',
    '  = “We’ll consider it” (often: not now)',
    'ちょっと難しいですね chotto muzukashii desu ne',
    '  = “That’s a bit difficult” (often: no)',
    '前向きに検討します maemuki ni kentou shimasu',
    '  = “We’ll consider it positively” (not yet a yes)',
    '',
    '# It is not lying',
    '- Both sides usually know the code',
    '- It protects the relationship',
    '',
    '# What you can do',
    '- Don’t push for yes or no in the room',
    '- Ask gently what would make it work',
    '- Follow up later, one-to-one',
    '- Read tone and context, not just words'
  ];
  var htAt = finder(htCode, 'honne-tatemae');
  var DEC = [
    ['検討します。', 'kentou shimasu · “we’ll consider it”', '', 'often: not now'],
    ['ちょっと難しいですね…', 'chotto muzukashii desu ne', '', 'often: no'],
    ['前向きに検討します。', 'maemuki ni kentou shimasu', '', 'not yet a yes']
  ];
  var TT = '<i class="jc2-btag">建前 tatemae</i>', HT = '<i class="jc2-btag">本音 honne</i>';
  S.push({
    level: 'mid', id: 'honne-tatemae', title: 'Honne & Tatemae', pillar: 'Communication', file: 'honne-tatemae.md',
    tag: 'True feelings (<b>honne</b>) and the public face (<b>tatemae</b>): how a polite answer can mean “no”, and why it is not lying.',
    code: htCode.join('\n'),
    html:
      fig('jc2-ht-you', 40, 256, 'You', 'sales', 'blue hidden') +
      fig('jc2-ht-mori', 380, 256, 'Mori', 'client · ShopCo', 'purple hidden') +
      I('jc2-ht-th', 210, 48, '', { w: 250, cls: 'jc2-bub jc2-th purple hidden' }) +
      I('jc2-ht-d1', 444, 150, '', { w: 12, h: 12, cls: 'jc2-dot purple hidden' }) +
      I('jc2-ht-d2', 452, 172, '', { w: 8, h: 8, cls: 'jc2-dot purple hidden' }) +
      bub('jc2-ht-bm', 210, 190, 222, 'br', 'purple') +
      bub('jc2-ht-by', 20, 190, 182, 'bl', 'blue') +
      I('jc2-ht-tag', 372, 360, '', { w: 80, cls: 'jc2-tag gray hidden' }) +
      I('jc2-ht-dec', 480, 46, '<div class="hd">said → often means</div>' + DEC.map(function (d, k) {
        return '<div class="jc2-dec" id="jc2-ht-r' + k + '"><div class="jc2-dl"><span class="jc2-jp">' + d[0] + '</span><b>' + d[3] + '</b></div>' +
          '<span class="jc2-ro">' + d[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card amber hidden' }) +
      I('jc2-ht-why', 480, 268, '<span class="chip green">和 wa · harmony</span> <span class="chip blue">face saved</span>', { w: 300, cls: 'hidden' }) +
      I('jc2-ht-nl', 480, 310, '<span class="chip purple">both sides know the code</span>', { w: 300, cls: 'hidden' }) +
      I('jc2-ht-tip', 480, 352, '<span class="chip green">✓ ask gently</span> <span class="chip green">✓ follow up 1:1</span>', { w: 300, cls: 'hidden' }) +
      moral('jc2-ht-moral', 'Hear the tatemae, look for the honne, and make it safe to share'),
    steps: [
      { line: htAt('Honne 本音', 'Tatemae 建前', '(every culture'), say: '<b>Honne</b> is what someone really feels. <b>Tatemae</b> is the public face they show.', run: function (a) {
        a.show('jc2-ht-mori jc2-ht-d1 jc2-ht-d2');
        talk(a, 'jc2-ht-th', HT + 'what is felt, inside');
        a.later(500, function () { talk(a, 'jc2-ht-bm', TT + 'what is said, in public'); });
      }, wait: 3200 },
      { line: htAt('- Keeps group harmony', '- Saves face', '- Honne often comes'), say: 'Tatemae keeps <b>harmony</b> (和 wa) and lets both sides save face. Honne often comes later, in private.', run: function (a) {
        a.show('jc2-ht-why'); a.flash('jc2-ht-why');
      }, wait: 3000 },
      { line: htAt('検討します kentou', '= “We’ll consider it” (often'), say: 'You pitch. Mori answers “<b>kentou shimasu</b>”: “we’ll consider it”. In many meetings that means “not now”.', run: function (a) {
        a.hide('jc2-ht-th jc2-ht-d1 jc2-ht-d2'); a.show('jc2-ht-you');
        talk(a, 'jc2-ht-by', '“Could we start in April?”');
        a.later(700, function () { talk(a, 'jc2-ht-bm', TT + '検討します。<small>kentou shimasu</small>'); });
        a.later(1200, function () { a.show('jc2-ht-dec jc2-ht-r0'); a.flash('jc2-ht-r0'); });
      }, wait: 3600 },
      { line: htAt('ちょっと難しい', '= “That’s a bit difficult”'), say: 'You push for a clear answer. Mori gets uncomfortable: “<b>chotto muzukashii desu ne</b>” is usually a soft no.', run: function (a) {
        talk(a, 'jc2-ht-by', '“So… is that a yes?”');
        a.later(700, function () {
          talk(a, 'jc2-ht-bm', TT + 'ちょっと難しいですね…<small>chotto muzukashii desu ne</small>');
          mood(a, 'jc2-ht-mori', 'sad'); a.show('jc2-ht-tag'); a.text('jc2-ht-tag', 'awkward'); tone(a, 'jc2-ht-tag', 'red');
        });
        a.later(1100, function () { a.show('jc2-ht-r1'); a.flash('jc2-ht-r1'); });
      }, wait: 3600 },
      { line: htAt('- Ask gently', '前向きに', '= “We’ll consider it positively”'), say: 'You ask <b>gently</b> instead. “Maemuki ni kentou” sounds hopeful, but it is still <b>not a yes</b>.', run: function (a) {
        talk(a, 'jc2-ht-by', '“What would make it work for you?”');
        a.later(700, function () {
          talk(a, 'jc2-ht-bm', TT + '前向きに検討します。<small>maemuki ni kentou shimasu</small>');
          mood(a, 'jc2-ht-mori', null); a.text('jc2-ht-tag', 'relieved'); tone(a, 'jc2-ht-tag', 'blue');
        });
        a.later(1100, function () { a.show('jc2-ht-r2'); a.flash('jc2-ht-r2'); });
      }, wait: 3600 },
      { line: htAt('- Follow up later'), say: 'Later, over coffee, one-to-one: “<b>jitsu wa…</b>” (“to be honest…”) and the honne comes out.', run: function (a) {
        a.hide('jc2-ht-by'); mood(a, 'jc2-ht-mori', 'hap'); mood(a, 'jc2-ht-you', 'hap');
        a.text('jc2-ht-tag', 'one-to-one'); tone(a, 'jc2-ht-tag', 'green');
        talk(a, 'jc2-ht-bm', TT + '実は…<small>jitsu wa… “to be honest…”</small>');
        a.later(600, function () { a.show('jc2-ht-d1 jc2-ht-d2'); talk(a, 'jc2-ht-th', HT + 'I like it, but this year’s budget is frozen. Next April could work.'); });
      }, wait: 3800 },
      { line: htAt('# It is not lying', '- Both sides usually', '- It protects'), say: 'This is <b>not lying</b>. Both sides usually know the code; it protects the relationship.', run: function (a) {
        a.show('jc2-ht-nl'); a.flash('jc2-ht-nl');
      }, wait: 3000 },
      { line: htAt('- Don’t push', '- Ask gently', '- Follow up later', '- Read tone'), say: 'So: don’t corner people in the room. Ask gently, follow up one-to-one, and read the <b>context</b>.', run: function (a) {
        a.show('jc2-ht-tip'); a.flash('jc2-ht-tip');
      }, wait: 3200 },
      { say: 'Hear the tatemae, look for the honne, and make it <b>safe</b> to share.', run: function (a) {
        a.show('jc2-ht-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Reading the Air ======================= */
  var raCode = [
    '# Reading the Air',
    '空気を読む kuuki wo yomu',
    '  = “read the air”',
    '(high-context: much is left unsaid)',
    '',
    '# Aizuchi 相槌: listening sounds',
    'はい hai = “I’m listening” (not always yes)',
    'そうですね sou desu ne = “I see…”',
    'なるほど naruhodo = “I see, got it”',
    '(they show attention, not agreement)',
    '',
    '# Signals that often mean “no”',
    '- A long silence after the key point',
    '- “Sou desu ne…” that trails off',
    '- The senior person says nothing',
    '- The topic moves to “next time”',
    '',
    '# Notice what is NOT said',
    '- No questions about details',
    '- No next step or date',
    '',
    '# What you can do',
    '- Let silence be; don’t rush to fill it',
    '- Offer an easy way out:',
    '  改めてご提案してもよろしいですか？',
    '  aratamete go-teian shite mo yoroshii desu ka?',
    '  = “May I bring a revised proposal?”',
    '(one signal alone proves nothing)'
  ];
  var raAt = finder(raCode, 'reading-the-air');
  /* the "air" meter: 0 = open, 100 = clearly no. Each signal adds its weight. */
  var RA_START = 35, PAUSE_S = 7;
  var SIG = [['long silence after the price', 15, 'amber'], ['“sou desu ne…” trails off', 12, 'amber'],
    ['senior person says nothing', 15, 'red'], ['topic moves to “next time”', 13, 'red']];
  var RA_POS = [RA_START];
  SIG.forEach(function (s, k) { RA_POS.push(RA_POS[k] + s[1]); });
  if (RA_POS[RA_POS.length - 1] !== 90 || SIG.length !== 4) throw new Error('reading-the-air: data');
  var raPtr = function (a, k, txt, t) { a.css('jc2-ra-ptr', 'left', RA_POS[k] + '%'); a.set('jc2-ra-mv', txt); tone(a, 'jc2-ra-mv', t); };
  var raSig = function (a, k) { a.show('jc2-ra-s' + k); a.flash('jc2-ra-s' + k); };
  S.push({
    level: 'mid', id: 'reading-the-air', title: 'Reading the Air (Kuuki wo Yomu)', pillar: 'Communication', file: 'reading-the-air.md',
    tag: 'High-context talk: silences, pauses and <b>aizuchi</b> carry meaning, and what is <b>not</b> said can matter most.',
    code: raCode.join('\n'),
    html:
      I('jc2-ra-slide', 20, 44, '<b>Proposal</b><span>Plan B · ¥4.8M / year · start in April</span>', { w: 440, cls: 'jc2-slide amber hidden' }) +
      fig('jc2-ra-you', 30, 216, 'You', 'presenting', 'blue hidden') +
      fig('jc2-ra-ono', 160, 216, 'Ono', 'senior manager', 'amber jc2-mgr hidden') +
      fig('jc2-ra-mori', 270, 216, 'Mori', 'team lead', 'purple hidden') +
      fig('jc2-ra-kato', 380, 216, 'Kato', 'engineer', 'green hidden') +
      bub('jc2-ra-by', 20, 160, 136, 'bl', 'blue') +
      bub('jc2-ra-by2', 20, 150, 246, 'bl', 'blue') +
      bub('jc2-ra-bo', 150, 160, 80, 'bl', 'amber') +
      bub('jc2-ra-bm', 270, 160, 124, 'bl', 'purple') +
      bub('jc2-ra-bk', 400, 160, 84, 'bl', 'green') +
      I('jc2-ra-lst', 214, 116, 'listening ≠ agreeing', { cls: 'jc2-tag blue hidden' }) +
      I('jc2-ra-pause', 130, 104, '<span class="chip gray big">⏱ … ' + PAUSE_S + ' seconds of silence …</span>', { w: 300, cls: 'hidden', style: 'text-align:center;' }) +
      I('jc2-ra-card', 490, 46, '<div class="hd">signals in the room</div>' +
        SIG.map(function (s, k) { return '<div class="jc2-sig ' + s[2] + ' hidden" id="jc2-ra-s' + k + '"><i>' + (k + 1) + '</i>' + s[0] + '</div>'; }).join('') +
        '<div class="jc2-sub">not said</div>' +
        '<div class="jc2-sig gray hidden" id="jc2-ra-n0"><i>–</i>no questions about details</div>' +
        '<div class="jc2-sig gray hidden" id="jc2-ra-n1"><i>–</i>no next step or date</div>' +
        '<div class="jc2-scale"><span class="jc2-ptr" id="jc2-ra-ptr" style="left:' + RA_START + '%"></span></div>' +
        '<div class="jc2-scl"><span>open</span><b id="jc2-ra-mv" class="gray">just listening</b><span>clear “no”</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      moral('jc2-ra-moral', 'Read several signals together, and leave room for a graceful “no”'),
    steps: [
      { line: raAt('空気を読む', '= “read the air”', '(high-context'), say: '<b>Kuuki wo yomu</b>, “reading the air”: in high-context talk, much of the meaning is <b>left unsaid</b>.', run: function (a) {
        a.show('jc2-ra-slide jc2-ra-you jc2-ra-ono jc2-ra-mori jc2-ra-kato');
      }, wait: 3000 },
      { line: raAt('はい hai', 'そうですね sou', 'なるほど', '(they show attention'), say: 'You give the price. “<b>Hai, hai</b>”, “<b>naruhodo</b>”: that is <b>aizuchi</b>, which means “I’m listening”, not “I agree”.', run: function (a) {
        talk(a, 'jc2-ra-by', '“¥4.8M a year.”');
        a.later(600, function () { talk(a, 'jc2-ra-bm', 'はい、はい'); });
        a.later(900, function () { talk(a, 'jc2-ra-bk', 'なるほど'); });
        a.later(1300, function () { a.show('jc2-ra-lst jc2-ra-card'); raPtr(a, 0, 'just listening', 'gray'); });
      }, wait: 3600 },
      { line: raAt('- A long silence'), say: 'Then a <b>long silence</b>. Many people use silence to think, but after the price it is often a signal.', run: function (a) {
        a.hide('jc2-ra-by jc2-ra-bm jc2-ra-bk jc2-ra-lst'); a.show('jc2-ra-pause'); a.flash('jc2-ra-pause');
        raSig(a, 0); raPtr(a, 1, 'hesitating', 'amber');
      }, wait: 3200 },
      { line: raAt('- “Sou desu ne…”'), say: 'Mori says “<b>sou desu ne…</b>” and lets it trail off: no yes, no question.', run: function (a) {
        a.hide('jc2-ra-pause'); talk(a, 'jc2-ra-bm', 'そうですね……');
        raSig(a, 1); raPtr(a, 2, 'hesitating', 'amber');
      }, wait: 3000 },
      { line: raAt('- The senior person'), say: 'Ono, the <b>senior</b> person, says nothing. Others often wait for the senior view.', run: function (a) {
        talk(a, 'jc2-ra-bo', '……'); a.add('jc2-ra-ono', 'glow');
        raSig(a, 2); raPtr(a, 3, 'leaning “no”', 'red');
      }, wait: 3000 },
      { line: raAt('- The topic moves'), say: 'Then the topic moves to “<b>next time</b>”: “dewa, mata jikai…”.', run: function (a) {
        a.rm('jc2-ra-ono', 'glow'); talk(a, 'jc2-ra-bm', 'では、また次回…');
        raSig(a, 3); raPtr(a, 4, 'likely “no”', 'red');
      }, wait: 3000 },
      { line: raAt('# Notice what is NOT', '- No questions', '- No next step'), say: 'Notice what is <b>not</b> said: nobody asked about details, and nobody proposed a next step.', run: function (a) {
        a.show('jc2-ra-n0'); a.later(400, function () { a.show('jc2-ra-n1'); });
      }, wait: 3000 },
      { line: raAt('- Let silence be', '- Offer an easy', '改めて', 'aratamete', '= “May I bring'), say: 'Don’t rush to fill the silence or force a yes. Offer an <b>easy way out</b>: a revised proposal.', run: function (a) {
        a.hide('jc2-ra-bo jc2-ra-bm jc2-ra-by');
        talk(a, 'jc2-ra-by2', '改めてご提案してもよろしいですか？');
        a.later(700, function () { talk(a, 'jc2-ra-bm', 'ぜひ！<small>zehi!</small>'); mood(a, 'jc2-ra-mori', 'hap'); mood(a, 'jc2-ra-ono', 'hap'); });
      }, wait: 3600 },
      { line: raAt('(one signal alone'), say: 'One signal alone proves nothing: silence can just be thinking. Read <b>several signals together</b>.', run: function (a) {
        a.show('jc2-ra-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Keigo in practice ======================= */
  var kgCode = [
    '# Four politeness levels',
    'Casual 普通体 (futsuutai): friends, family',
    'Teineigo 丁寧語: polite desu / masu',
    'Sonkeigo 尊敬語: raise the other person',
    'Kenjougo 謙譲語: lower yourself',
    '',
    '# One verb, four levels: “go”',
    'Casual: 行く iku',
    'Teineigo: 行きます ikimasu',
    'Sonkeigo: いらっしゃる irassharu',
    'Kenjougo: 参る mairu → 参ります mairimasu',
    '',
    '# “Are you going tomorrow?”',
    'To a friend: 明日行く？ ashita iku?',
    'To a colleague: 明日行きますか？ ashita ikimasu ka?',
    'To a client: 明日いらっしゃいますか？',
    '  ashita irasshaimasu ka?',
    '',
    '# Your answer, about yourself',
    '明日参ります。 ashita mairimasu.',
    '  = “I will go tomorrow.” (humble)',
    '✗ 私がいらっしゃいます (never raise yourself)',
    '',
    '# Who gets which',
    '- Friends, close peers: casual',
    '- Colleagues, people you just met: teineigo',
    '- Clients, seniors (their actions): sonkeigo',
    '- Your own actions toward them: kenjougo',
    '- Your boss, to a client: humble (uchi!)',
    '  田中が参ります Tanaka ga mairimasu',
    '',
    '# In practice',
    '- Teineigo is a safe default',
    '- Many Japanese people find keigo hard too',
    '- Set phrases go a long way'
  ];
  var kgAt = finder(kgCode, 'keigo-in-practice');
  var LV = [
    ['Casual', '行く', 'iku', 'gray'],
    ['Teineigo', '行きます', 'ikimasu', 'blue'],
    ['Sonkeigo', 'いらっしゃる', 'irassharu', 'purple'],
    ['Kenjougo', '参る', 'mairu', 'amber']
  ];
  var WHO = [['casual', 'friends, close peers'], ['teineigo', 'colleagues, new people'], ['sonkeigo', 'their actions: clients, seniors'], ['kenjougo', 'your actions toward them']];
  if (LV.length !== 4 || WHO.length !== LV.length) throw new Error('keigo-in-practice: data');
  var kgRow = function (a, k) { a.rm('jc2-kg-r0 jc2-kg-r1 jc2-kg-r2 jc2-kg-r3', 'jc2-on'); if (k >= 0) a.add('jc2-kg-r' + k, 'jc2-on'); };
  var kgSay = function (a, to, html, t) { a.show('jc2-kg-ph'); a.set('jc2-kg-to', to); a.text('jc2-kg-pt', html); tone(a, 'jc2-kg-ph', t); };
  var kgOther = function (a, name, role, t) { a.text('jc2-kg-oth-n', name); a.text('jc2-kg-oth-r', role); tone(a, 'jc2-kg-oth', t); a.flash('jc2-kg-oth'); };
  S.push({
    level: 'mid', id: 'keigo-in-practice', title: 'Politeness Levels & Keigo in Practice', pillar: 'Language', file: 'keigo.md',
    tag: 'Casual, polite <b>desu/masu</b>, <b>sonkeigo</b> (raise them) and <b>kenjougo</b> (lower yourself): the same “go” at every level.',
    code: kgCode.join('\n'),
    html: svg(
      '<path id="jc2-kg-floor" class="wire dashed jc2-floor" d="M 20 236 L 440 236"/>' +
      wire('jc2-kg-up', 'M 400 236 L 400 106', { cls: 'jc2-arw purple' }) +
      wire('jc2-kg-dn', 'M 40 190 L 40 316', { cls: 'jc2-arw amber' })) +
      fig('jc2-kg-you', 80, 170, 'You', '', 'blue hidden') +
      fig('jc2-kg-boss', 170, 262, 'Tanaka', 'your manager', 'amber jc2-mgr hidden') +
      fig('jc2-kg-oth', 300, 170, 'Yui', 'friend', 'green hidden') +
      I('jc2-kg-upl', 270, 46, '↑ raise them · sonkeigo', { cls: 'jc2-tag purple hidden' }) +
      I('jc2-kg-dnl', 20, 368, '↓ lower yourself · kenjougo', { cls: 'jc2-tag amber hidden' }) +
      I('jc2-kg-mis', 20, 120, '✗ 私がいらっしゃいます <small>never raise yourself</small>', { cls: 'jc2-xrow red hidden' }) +
      I('jc2-kg-tbl', 470, 46, '<div class="hd">“to go” at four levels</div>' + LV.map(function (v, k) {
        return '<div class="jc2-lv ' + v[3] + '" id="jc2-kg-r' + k + '"><b>' + v[0] + '</b><span class="jc2-jp">' + v[1] + '</span><span class="jc2-ro">' + v[2] + '</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('jc2-kg-who', 470, 46, '<div class="hd">who gets which</div>' + WHO.map(function (w, k) {
        return '<div class="jc2-lv ' + LV[k][3] + '"><b>' + w[0] + '</b><span class="jc2-en">' + w[1] + '</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('jc2-kg-ph', 470, 248, '<div class="hd" id="jc2-kg-to">–</div><div class="jc2-ph" id="jc2-kg-pt"></div>', { w: 310, h: 128, cls: 'card gray hidden' }) +
      moral('jc2-kg-moral', 'Teineigo by default; raise their actions, lower your own'),
    steps: [
      { line: kgAt('Casual 普通体', 'Teineigo 丁寧語', 'Sonkeigo 尊敬語', 'Kenjougo 謙譲語'), say: 'Japanese has <b>four</b> everyday politeness levels: casual, polite, raising the other, lowering yourself.', run: function (a) {
        a.show('jc2-kg-tbl jc2-kg-you jc2-kg-oth');
        LV.forEach(function (v, k) { a.later(k * 250, function () { a.flash('jc2-kg-r' + k); }); });
      }, wait: 3000 },
      { line: kgAt('Casual: 行く', 'To a friend'), say: '<b>Casual</b> with a friend: the plain form, “ashita iku?”.', run: function (a) {
        kgOther(a, 'Yui', 'friend', 'green'); kgRow(a, 0); mood(a, 'jc2-kg-you', 'hap'); mood(a, 'jc2-kg-oth', 'hap');
        kgSay(a, 'to a friend', ph('明日行く？', 'ashita iku?', '“Going tomorrow?”'), 'gray');
      }, wait: 2800 },
      { line: kgAt('Teineigo: 行きます', 'To a colleague'), say: '<b>Teineigo</b> (desu/masu) with a colleague or someone new: polite, and the safe default.', run: function (a) {
        kgOther(a, 'Sato', 'colleague', 'blue'); kgRow(a, 1); mood(a, 'jc2-kg-you', null); mood(a, 'jc2-kg-oth', null);
        a.draw('jc2-kg-floor');
        kgSay(a, 'to a colleague', ph('明日行きますか？', 'ashita ikimasu ka?', '“Are you going tomorrow?”'), 'blue');
      }, wait: 3000 },
      { line: kgAt('Sonkeigo: いらっしゃる', 'To a client', '  ashita irasshaimasu'), say: '<b>Sonkeigo</b> raises the other person: for a client’s action, “iku” becomes “<b>irassharu</b>”.', run: function (a) {
        kgOther(a, 'Mori', 'client', 'purple'); kgRow(a, 2);
        a.move('jc2-kg-oth', 300, 80); a.draw('jc2-kg-up'); a.show('jc2-kg-upl');
        kgSay(a, 'to a client (their action)', ph('明日いらっしゃいますか？', 'ashita irasshaimasu ka?', '“Will you be going tomorrow?”'), 'purple');
      }, wait: 3400 },
      { line: kgAt('Kenjougo: 参る', '明日参ります', '= “I will go tomorrow'), say: '<b>Kenjougo</b> lowers yourself: for your own action, “iku” becomes “<b>mairu</b>”.', run: function (a) {
        kgRow(a, 3); a.move('jc2-kg-you', 80, 262); a.draw('jc2-kg-dn'); a.show('jc2-kg-dnl');
        kgSay(a, 'to a client (your action)', ph('明日参ります。', 'ashita mairimasu.', '“I will go tomorrow.”'), 'amber');
      }, wait: 3400 },
      { line: kgAt('✗ 私が'), say: 'A common slip: using sonkeigo for <b>yourself</b>. Never raise your own actions.', run: function (a) {
        a.show('jc2-kg-mis'); a.flash('jc2-kg-mis', 'shake');
      }, wait: 3000 },
      { line: kgAt('- Friends, close', '- Colleagues, people', '- Clients, seniors', '- Your own actions'), say: 'Who gets which: casual for friends, teineigo for colleagues, sonkeigo for <b>their</b> actions, kenjougo for <b>yours</b>.', run: function (a) {
        a.hide('jc2-kg-mis jc2-kg-tbl'); kgRow(a, -1); a.show('jc2-kg-who'); a.flash('jc2-kg-who');
      }, wait: 3400 },
      { line: kgAt('- Your boss, to a client', '田中が参ります'), say: 'Uchi again: to a client, your own boss is on <b>your</b> side, so their action is humble too.', run: function (a) {
        a.show('jc2-kg-boss'); a.flash('jc2-kg-boss');
        kgSay(a, 'to a client, about your boss', ph('田中が参ります。', 'Tanaka ga mairimasu.', '“Tanaka (our manager) will come.”'), 'amber');
      }, wait: 3400 },
      { line: kgAt('- Teineigo is a safe', '- Many Japanese', '- Set phrases'), say: 'In practice, <b>teineigo</b> is a safe default. Many Japanese people find keigo hard too; set phrases go a long way.', run: function (a) {
        a.hide('jc2-kg-ph'); a.show('jc2-kg-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uchi-soto': {
      facts: [
        ['Uchi 内', 'the inside group: “us”. It can be your family, your team, or your whole company'],
        ['Soto 外', 'the outside group: “them”. A client or another company is soto to your company'],
        ['Moving line', 'the boundary depends on <b>who you are talking to</b>, not on a fixed list of people'],
        ['Humble words', '弊社 heisha (our company), 当社 tousha (our company, neutral); 伺う ukagau (humble visit)'],
        ['Respect words', '御社 onsha (your company, spoken) · 貴社 kisha (your company, written)'],
        ['Your boss to a client', 'family name only, no 部長/さん, plus a humble verb: 田中は席を外しております']
      ],
      pitfalls: [
        'Calling your own manager “Tanaka-buchou” or “Tanaka-san” when talking to a client.',
        'Using humble words about the <b>client’s</b> company or people.',
        'Thinking uchi means “friends”: it is about group membership, not how close you feel.',
        'Assuming everyone is equally strict: many startups and foreign-owned firms in Japan are more relaxed, but client calls usually follow the rule.'
      ],
      uses: [
        'Phone calls from clients asking for a colleague who is out.',
        'Business email: 弊社 / 貴社 in the opening lines.',
        'Introducing your team to a visiting client.',
        'Talking about your family to a neighbour: family members get humble words (母 haha, not お母さん okaasan).'
      ],
      interview: [
        { q: 'A client calls and asks for your manager, Tanaka, who is in a meeting. What do you say?', a: 'Treat the manager as uchi: no title, humble verb. “田中はただいま会議中でございます。” (Tanaka wa tadaima kaigi-chuu de gozaimasu), then offer to take a message or call back.' },
        { q: 'Why might a Japanese colleague talk about their own boss differently to you than to a client?', a: 'With you (inside the company) the boss is above them, so they use a title and respect. With a client, the whole company is uchi, so they lower their own side and raise the client.' }
      ]
    },
    'honne-tatemae': {
      facts: [
        ['Honne 本音', 'one’s real feelings or intentions'],
        ['Tatemae 建前', 'the stance shown in public; what fits the situation and keeps harmony'],
        ['Wa 和', 'harmony in the group: a value that tatemae protects'],
        ['Indirect “no”', '検討します · ちょっと難しいですね · 前向きに検討します: context decides how strong the “no” is'],
        ['Not unique to Japan', 'every culture has polite fronts (“let’s do lunch sometime”); Japan has clear words for the pair']
      ],
      pitfalls: [
        'Taking “kentou shimasu” as a promise and planning around it.',
        'Pushing for a yes/no in a group meeting: it forces someone to lose face.',
        'Calling tatemae “fake” or “dishonest”: it is a shared social code.',
        'Over-reading: sometimes “we’ll consider it” really means they will consider it. Check later.'
      ],
      uses: [
        'Sales and client meetings: decoding soft refusals.',
        'Performance talks: feedback may be softer in the room and clearer one-to-one.',
        'After-work dinners or 1:1 chats, where people often share more honne.',
        'Team decisions made through <b>nemawashi</b> (quiet consensus building before the meeting).'
      ],
      interview: [
        { q: 'A client says “maemuki ni kentou shimasu” at the end of your pitch. What next?', a: 'Don’t treat it as a yes. Thank them, agree a light next step (send material, check back on a date), and ask a contact one-to-one what would help the decision.' },
        { q: 'Is tatemae the same as lying?', a: 'No. Both sides usually understand the code; it keeps harmony and lets people say no without damage. The real view (honne) is shared in a safer setting.' }
      ]
    },
    'reading-the-air': {
      facts: [
        ['空気を読む', 'kuuki wo yomu: “read the air”, sensing the mood and what is expected without being told'],
        ['High-context', 'Edward T. Hall’s term: meaning carried by context, relationship and shared background, not only words'],
        ['Aizuchi 相槌', 'listening sounds: hai, ee, sou desu ne, naruhodo, sou desu ka. They show attention, not agreement'],
        ['Silence', 'often a sign of thinking or respect; after a proposal it can also signal doubt'],
        ['KY', 'slang “kuuki yomenai”: someone who cannot read the air']
      ],
      pitfalls: [
        'Hearing “hai” as “yes, I agree”.',
        'Filling every pause with more talk or a lower price.',
        'Judging from one signal; read several together.',
        'Thinking all Japanese people communicate the same way: age, company, region and person vary a lot.'
      ],
      uses: [
        'Client meetings and price discussions.',
        'Online calls, where long silences and muted reactions are easy to misread.',
        'Deciding when to follow up by email vs. one-to-one.',
        'Giving aizuchi yourself: silence while listening can feel cold to many Japanese speakers.'
      ],
      interview: [
        { q: 'After you give the price there is a long silence and the senior person says nothing. What do you do?', a: 'Don’t fill it with a discount. Wait, then offer an easy option: “Shall I bring a revised proposal?” Later, ask your main contact one-to-one what concerns they have.' },
        { q: 'Your Japanese colleague says “hai, hai” all through your explanation. Do they agree?', a: 'Not necessarily. Hai is aizuchi: “I’m listening.” Check understanding and agreement with a clear, gentle question at the end.' }
      ]
    },
    'keigo-in-practice': {
      facts: [
        ['Teineigo 丁寧語', 'polite style: です desu / ます masu. The default with adults you don’t know well'],
        ['Sonkeigo 尊敬語', 'respectful forms for the other person’s actions: いらっしゃる, おっしゃる, 召し上がる'],
        ['Kenjougo 謙譲語', 'humble forms for your own actions: 参る, 申す, 伺う, いただく'],
        ['Five-way split', 'Japan’s Agency for Cultural Affairs (2007) splits keigo into 5 types; e.g. 参る is “teichougo”, 伺う is humble toward someone'],
        ['Go / come / be', 'いらっしゃる covers all three in sonkeigo; 参る covers go/come in kenjougo']
      ],
      pitfalls: [
        'Using sonkeigo for yourself: ✗ 私がいらっしゃいます.',
        'Over-polite “double keigo” (e.g. おっしゃられる); simpler is better.',
        'Switching to casual too early with clients or seniors.',
        'Staying very formal with close colleagues forever: it can feel distant. Follow their lead.'
      ],
      uses: [
        'Phone calls and reception: 少々お待ちください (shoushou omachi kudasai, “one moment please”).',
        'Email openings: いつもお世話になっております.',
        'Talking about your own company to clients (with uchi/soto).',
        'Service settings: shop staff use a lot of keigo; you can answer in teineigo.'
      ],
      interview: [
        { q: 'Say “I will go to your office tomorrow” to a client, politely.', a: '明日、御社に伺います。 (ashita, onsha ni ukagaimasu): humble “visit” for your action, respect word for their company.' },
        { q: 'When is it fine to use teineigo instead of full keigo?', a: 'Most of the time, especially as a learner. Teineigo is always polite. Add sonkeigo/kenjougo for clients, seniors and formal settings, starting with common set phrases.' }
      ]
    }
  });
})();

/* JLPT N3 (original practice) track — Intermediate (level 'mid'): conditionals, passive & causative,
 * kanji strategy.
 * Stage is 800 x 450 px. NOTES panel on the right (lang: 'notes'); each step highlights the note line(s) it
 * illustrates (looked up by text with `at`, which throws if a line is missing). Every step paints its full end
 * state, so a deep link or fast-forward lands on the same picture as live playback.
 * Japanese is always shown with kana, Hepburn romaji (with macrons) and English. Every example sentence is
 * original, written for this track. Unofficial practice; not JLPT material. Names are fictional.
 * Shared styles (figures, bubbles, phrases, grids) live in core.css; this file's own in intermediate.css.
 * Every class and id is prefixed jn3-a-. */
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
        if (hit < 0) throw new Error('jlpt-n3 ' + name + ': note line not found: ' + arguments[k]);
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
  var FIG = '<svg class="jn3-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jn3-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jn3-a-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jn3-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jn3-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="jn3-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jn3-a-mo jn3-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jn3-a-mo jn3-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jn3-a-mo jn3-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'jn3-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'jn3-a-hap jn3-a-sad'); if (m) a.add(id, 'jn3-a-' + m); };
  var J = function (s) {
    var rd = (s[1] ? '<span class="jn3-a-ka">' + s[1] + '</span>' : '') + (s[2] ? '<span class="jn3-a-ro">' + s[2] + '</span>' : '');
    return '<span class="jn3-a-jp">' + s[0] + '</span>' + (rd ? '<span class="jn3-a-rd">' + rd + '</span>' : '') +
      (s[3] ? '<span class="jn3-a-en">' + s[3] + '</span>' : '');
  };
  var strip = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'jn3-a-strip purple hidden' }); };
  var checkS = function (s, name) { if (!s || s.length !== 4 || s.some(function (v) { return typeof v !== 'string' || !v; })) throw new Error('jlpt-n3 ' + name + ': sentence data'); };

  var S = [];

  /* ======================= 4. Conditionals ======================= */
  var cdCode = [
    '# 条件 jōken · four ways to say “if”',
    'と to · always / an automatic result',
    'ば ba · a general “if … then”',
    'たら tara · once / when X happens',
    'なら nara · if that’s the case (advice)',
    '',
    '# Forms',
    'と: dictionary form + と (行くと)',
    'ば: う-verb e-row + ば (行けば)',
    '    る-verb → れば (食べれば)',
    '    い-adj → ければ (安ければ)',
    'たら: た-form + ら (行ったら)',
    'なら: plain form + なら (行くなら)',
    '',
    '# Rules of thumb',
    '- と: no request, “let’s” or plan after it',
    '- ば: general truths, 〜ばいい advice',
    '- たら: fine with requests; most flexible',
    '- たら + past: a discovery (開けたら…)',
    '- なら: reply to what someone just said',
    '- なら: B may happen BEFORE A',
    '',
    '# Choosing',
    'Automatic, always? → と',
    'Advice on their topic? → なら',
    'One-time event, then a request? → たら',
    'General condition? → ば'
  ];
  var cdAt = finder(cdCode, 'n3-conditionals');
  /* the four: key, word, romaji, gloss, tone */
  var CD_K = [
    ['to', 'と', 'to', 'always · automatic', 'blue'],
    ['ba', 'ば', 'ba', 'general if', 'green'],
    ['tara', 'たら', 'tara', 'once / when', 'amber'],
    ['nara', 'なら', 'nara', 'if so · advice', 'purple']
  ];
  var cdIdx = function (k) { for (var j = 0; j < CD_K.length; j++) if (CD_K[j][0] === k) return j; throw new Error('n3-conditionals: no ' + k); };
  /* examples: key, A part, the “if” ending, B part, kana, romaji, English, timeline [first, second], first-is-A */
  var CD_X = {
    to: { k: 'to', a: 'このボタンを押す', c: 'と', b: 'お湯が出ます', ka: 'このボタンをおすと、おゆがでます。', ro: 'kono botan o osu to, oyu ga demasu', en: '“When you press this button, hot water comes out.”', t: ['press the button', 'hot water — every time'], aFirst: true },
    ba: { k: 'ba', a: '毎日少しずつ練習', c: 'すれば', b: '必ず上手になりますよ', ka: 'まいにちすこしずつれんしゅうすれば、かならずじょうずになりますよ。', ro: 'mainichi sukoshi zutsu renshū sureba, kanarazu jōzu ni narimasu yo', en: '“If you practise a little every day, you will surely improve.”', t: ['practise daily', 'get better'], aFirst: true },
    tara: { k: 'tara', a: '駅に着い', c: 'たら', b: '電話してください', ka: 'えきについたら、でんわしてください。', ro: 'eki ni tsuitara, denwa shite kudasai', en: '“When you get to the station, please call me.”', t: ['arrive at the station', 'then call (a request)'], aFirst: true },
    find: { k: 'tara', a: '窓を開け', c: 'たら', b: '外は雪で真っ白だった', ka: 'まどをあけたら、そとはゆきでまっしろだった。', ro: 'mado o aketara, soto wa yuki de masshiro datta', en: '“When I opened the window, everything outside was white with snow.”', t: ['open the window', 'discover: snow!'], aFirst: true },
    nara: { k: 'nara', a: '北海道に行く', c: 'なら', b: '暖かいコートを持って行ったほうがいいですよ', ka: 'ほっかいどうにいくなら、あたたかいコートをもっていったほうがいいですよ。', ro: 'Hokkaidō ni iku nara, atatakai kōto o motte itta hō ga ii desu yo', en: '“If you’re going to Hokkaido, you’d better take a warm coat.”', t: ['pack a warm coat', 'then go to Hokkaido'], aFirst: false }
  };
  Object.keys(CD_X).forEach(function (k) {
    var x = CD_X[k]; cdIdx(x.k);
    checkS([x.a + x.c + '、' + x.b + '。', x.ka, x.ro, x.en], 'n3-conditionals');
    if (x.ka.indexOf('、') < 0 || x.t.length !== 2) throw new Error('n3-conditionals: example ' + k);
  });
  var CD_PRE = ['来週、北海道に行くんです。', 'らいしゅう、ほっかいどうにいくんです。', 'raishū, Hokkaidō ni iku n desu', '“I’m going to Hokkaido next week.”'];
  checkS(CD_PRE, 'n3-conditionals');
  /* forms: [base, romaji, と, ば, たら, なら] each [jp, romaji] */
  var CD_F = [
    ['行く', 'iku', ['行くと', 'iku to'], ['行けば', 'ikeba'], ['行ったら', 'ittara'], ['行くなら', 'iku nara']],
    ['食べる', 'taberu', ['食べると', 'taberu to'], ['食べれば', 'tabereba'], ['食べたら', 'tabetara'], ['食べるなら', 'taberu nara']],
    ['する', 'suru', ['すると', 'suru to'], ['すれば', 'sureba'], ['したら', 'shitara'], ['するなら', 'suru nara']],
    ['安い', 'yasui', ['安いと', 'yasui to'], ['安ければ', 'yasukereba'], ['安かったら', 'yasukattara'], ['安いなら', 'yasui nara']],
    ['静か(だ)', 'shizuka (da)', ['静かだと', 'shizuka da to'], ['静かなら', 'shizuka nara'], ['静かだったら', 'shizuka dattara'], ['静かなら', 'shizuka nara']]
  ];
  CD_F.forEach(function (f) {
    var end = function (s, e) { return s.slice(-e.length) === e; };
    if (!end(f[2][0], 'と') || !(end(f[3][0], 'ば') || end(f[3][0], 'なら')) || !end(f[4][0], 'たら') || !end(f[5][0], 'なら')) throw new Error('n3-conditionals: form data');
  });
  /* ✗ / ✓ pairs */
  var CD_P = [
    [['駅に着くと、電話してください。', 'えきにつくと、でんわしてください。', 'eki ni tsuku to, denwa shite kudasai'], ['駅に着いたら、電話してください。', 'えきについたら、でんわしてください。', 'eki ni tsuitara, denwa shite kudasai'], 'a request follows → たら, not と'],
    [['京都に行ったら、新幹線を早めに予約したほうがいい。', 'きょうとにいったら、しんかんせんをはやめによやくしたほうがいい。', 'Kyōto ni ittara, shinkansen o hayame ni yoyaku shita hō ga ii'], ['京都に行くなら、新幹線を早めに予約したほうがいい。', 'きょうとにいくなら、しんかんせんをはやめによやくしたほうがいい。', 'Kyōto ni iku nara, shinkansen o hayame ni yoyaku shita hō ga ii'], 'booking comes BEFORE the trip → なら (たら = after you arrive)']
  ];
  /* decision chart: question, answer key */
  var CD_D = [
    ['Is B automatic or always true (machines, nature, directions)?', 'to'],
    ['Are you replying to what someone said, with advice?', 'nara'],
    ['One-time event, then a request or plan?', 'tara'],
    ['A general condition, or 〜ばいい advice?', 'ba']
  ];
  CD_D.forEach(function (d) { cdIdx(d[1]); });
  var CD_ALL = ['jn3-a-d1-st', 'jn3-a-d1-ch', 'jn3-a-d1-sn', 'jn3-a-d1-tl', 'jn3-a-d1-t0', 'jn3-a-d1-t1', 'jn3-a-d1-tg', 'jn3-a-d1-fm',
    'jn3-a-d1-pr', 'jn3-a-d1-dc', 'jn3-a-d1-moral'];
  var CD_BASE = 'jn3-a-d1-st jn3-a-d1-ch jn3-a-d1-sn jn3-a-d1-tl jn3-a-d1-t0 jn3-a-d1-t1 jn3-a-d1-tg';
  var cdChips = function (a, k) {
    CD_K.forEach(function (c, j) { a.rm('jn3-a-d1-k' + j, 'jn3-a-on jn3-a-dim'); if (k >= 0) a.add('jn3-a-d1-k' + j, j === k ? 'jn3-a-on' : 'jn3-a-dim'); });
  };
  var cdShow = function (a, key, head, tag, pre) {
    var x = CD_X[key], k = cdIdx(x.k), c = CD_K[k];
    a.text('jn3-a-d1-st', J(head));
    a.text('jn3-a-d1-sn', (pre ? '<div class="jn3-a-pre">A: ' + J(pre) + '</div><div class="jn3-a-lab">B:</div>' : '') +
      '<div class="jn3-a-seg"><span class="jn3-a-sa">' + x.a + '</span><span class="jn3-a-sc ' + c[4] + '">' + x.c + '</span><span class="jn3-a-sb">、' + x.b + '。</span></div>' +
      '<span class="jn3-a-rd"><span class="jn3-a-ka">' + x.ka + '</span></span><span class="jn3-a-rd"><span class="jn3-a-ro">' + x.ro + '</span></span><span class="jn3-a-en">' + x.en + '</span>');
    /* timeline: the first event sits left, the second right */
    a.text('jn3-a-d1-t0', '<i>1</i>' + (x.aFirst ? '<b class="jn3-a-ta">A</b> ' : '<b class="jn3-a-tb">B</b> ') + x.t[0]);
    a.text('jn3-a-d1-t1', '<i>2</i>' + (x.aFirst ? '<b class="jn3-a-tb">B</b> ' : '<b class="jn3-a-ta">A</b> ') + x.t[1]);
    a.text('jn3-a-d1-tg', tag);
    tone(a, 'jn3-a-d1-tg', c[4]);
    cdChips(a, k);
    paint(a, CD_ALL, CD_BASE);
    a.rm('jn3-a-d1-t1', 'jn3-a-on');
    a.later(700, function () { a.add('jn3-a-d1-t1', 'jn3-a-on'); });
  };
  S.push({
    level: 'mid', id: 'n3-conditionals', title: 'Conditionals (と・ば・たら・なら)', pillar: 'Grammar', file: 'n3-conditionals.md',
    tag: 'Four ways to say “if” — <b>と</b>, <b>ば</b>, <b>たら</b>, <b>なら</b> — told apart by timing, requests and who brought up the topic.',
    code: cdCode.join('\n'),
    html: strip('jn3-a-d1-st', 110, 14, 580) +
      I('jn3-a-d1-ch', 24, 84, '<div class="jn3-a-chips jn3-a-big4">' + CD_K.map(function (c, k) {
        return '<span class="chip ' + c[4] + '" id="jn3-a-d1-k' + k + '"><b>' + c[1] + '</b><small>' + c[2] + ' · ' + c[3] + '</small></span>';
      }).join('') + '</div>', { w: 752, cls: 'hidden' }) +
      I('jn3-a-d1-sn', 24, 134, '', { w: 752, cls: 'card gray jn3-a-sent hidden' }) +
      I('jn3-a-d1-tl', 60, 334, '<i class="jn3-a-arrow"></i>', { w: 680, cls: 'jn3-a-tlbar hidden' }) +
      I('jn3-a-d1-t0', 60, 318, '', { w: 300, cls: 'jn3-a-ev hidden' }) +
      I('jn3-a-d1-t1', 440, 318, '', { w: 300, cls: 'jn3-a-ev jn3-a-ev2 hidden' }) +
      I('jn3-a-d1-tg', 200, 364, '', { w: 400, cls: 'jn3-a-tag gray hidden' }) +
      I('jn3-a-d1-fm', 24, 78, '<div class="hd">forms · the same word, four ways</div><div class="jn3-a-grid jn3-a-g5"><div class="jn3-a-th">word</div>' +
        CD_K.map(function (c) { return '<div class="jn3-a-th ' + c[4] + '">' + c[1] + '</div>'; }).join('') +
        CD_F.map(function (f, k) {
          return '<div id="jn3-a-d1-f' + k + '"><b>' + f[0] + '</b><small>' + f[1] + '</small></div>' + [2, 3, 4, 5].map(function (j) {
            return '<div class="' + CD_K[j - 2][4] + '"><b>' + f[j][0] + '</b><small>' + f[j][1] + '</small></div>';
          }).join('');
        }).join('') + '</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d1-pr', 24, 78, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + CD_P.map(function (p) {
        return '<div class="jn3-a-pair jn3-a-pair1"><div class="jn3-a-li jn3-a-no">✗ ' + J(p[0]) + '</div><div class="jn3-a-li jn3-a-yes">✓ ' + J(p[1]) + '</div>' +
          '<div class="jn3-a-why">' + p[2] + '</div></div>';
      }).join(''), { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d1-dc', 24, 78, '<div class="hd">which “if”? ask in this order</div>' + CD_D.map(function (d, k) {
        var c = CD_K[cdIdx(d[1])];
        return '<div class="jn3-a-dq" id="jn3-a-d1-q' + k + '"><i>' + (k + 1) + '</i><span>' + d[0] + '</span><b class="chip ' + c[4] + '">' + c[1] + ' ' + c[2] + '</b></div>';
      }).join(''), { w: 752, cls: 'card gray hidden' }) +
      moral('jn3-a-d1-moral', 'Check the timing, the request, and who raised the topic — then pick the “if”'),
    steps: [
      { line: cdAt('# 条件', 'と to', 'ば ba', 'たら tara', 'なら nara'), say: 'Japanese has <b>four</b> common ways to say “if”. They overlap, but each has a home ground.', run: function (a) {
        a.text('jn3-a-d1-st', J(['条件の表現', 'じょうけんのひょうげん', 'jōken no hyōgen', 'ways to say “if”']));
        cdChips(a, -1);
        paint(a, CD_ALL, 'jn3-a-d1-st jn3-a-d1-ch');
        CD_K.forEach(function (c, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-d1-k' + k); }); });
      }, wait: 3600 },
      { line: cdAt('と to', '- と: no request'), say: '<b>と</b>: whenever A happens, B follows <b>automatically</b> — machines, nature, directions.', run: function (a) {
        cdShow(a, 'to', ['〜と', 'と', 'to', 'whenever / automatically'], 'A → B, every time · no request after と');
      }, wait: 4200 },
      { line: cdAt('ば ba', '- ば: general'), say: '<b>ば</b> states a general condition: <b>if</b> A is true, B follows. The focus is on the condition itself.', run: function (a) {
        cdShow(a, 'ba', ['〜ば', 'ば', 'ba', 'if (general)'], 'the condition is the point · 〜ばいい = “you just need to …”');
      }, wait: 4200 },
      { line: cdAt('# Forms', 'と: dictionary', 'ば: う-verb', 'る-verb → れば', 'い-adj → ければ', 'たら: た-form', 'なら: plain'), say: 'The forms: と after the dictionary form, ば from the <b>e-row</b>, たら from the <b>た-form</b>, なら after the plain form.', run: function (a) {
        a.text('jn3-a-d1-st', J(['活用', 'かつよう', 'katsuyō', 'conjugation']));
        paint(a, CD_ALL, 'jn3-a-d1-st jn3-a-d1-fm');
        CD_F.forEach(function (f, k) { a.later(300 + k * 260, function () { a.flash('jn3-a-d1-f' + k); }); });
      }, wait: 4600 },
      { line: cdAt('たら tara', '- たら: fine with'), say: '<b>たら</b>: once A has happened, then B. It happily takes a <b>request</b>, so it is the safest choice in speech.', run: function (a) {
        cdShow(a, 'tara', ['〜たら', 'たら', 'tara', 'once / when'], 'A happens first, then B · requests OK');
      }, wait: 4200 },
      { line: cdAt('- たら + past'), say: 'With a <b>past</b> ending, たら reports a <b>discovery</b>: I did A, and found B.', run: function (a) {
        cdShow(a, 'find', ['〜たら、〜た', 'たら、た', 'tara, … ta', 'I did A, and found B']);
        a.text('jn3-a-d1-tg', 'past + たら = what you found');
      }, wait: 4200 },
      { line: cdAt('なら nara', '- なら: reply', '- なら: B may'), say: '<b>なら</b> picks up what someone <b>just said</b> and gives advice. Here B (packing) comes <b>before</b> A (the trip).', run: function (a) {
        cdShow(a, 'nara', ['〜なら', 'なら', 'nara', 'if (that’s the case)'], 'B before A · advice on their topic', CD_PRE);
      }, wait: 4800 },
      { line: cdAt('- と: no request', '- なら: B may'), say: 'Two classic slips: a request after <b>と</b>, and たら when the advice must happen <b>before</b> the trip.', run: function (a) {
        a.text('jn3-a-d1-st', J(['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips']));
        paint(a, CD_ALL, 'jn3-a-d1-st jn3-a-d1-pr');
        a.flash('jn3-a-d1-pr', 'shake');
      }, wait: 4800 },
      { line: cdAt('# Choosing', 'Automatic, always?', 'Advice on their', 'One-time event', 'General condition?'), say: 'Stuck in a test? Ask these four questions <b>in order</b>. When in doubt in conversation, たら is the safe default.', run: function (a) {
        a.text('jn3-a-d1-st', J(['どれを使う？', 'どれをつかう？', 'dore o tsukau?', 'which one?']));
        CD_D.forEach(function (d, k) { a.rm('jn3-a-d1-q' + k, 'jn3-a-on'); });
        paint(a, CD_ALL, 'jn3-a-d1-st jn3-a-d1-dc');
        CD_D.forEach(function (d, k) { a.later(400 + k * 500, function () { a.add('jn3-a-d1-q' + k, 'jn3-a-on'); }); });
        a.later(400 + CD_D.length * 500, function () { a.show('jn3-a-d1-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 5. Passive & causative ======================= */
  var pcCode = [
    '# 受身 ukemi · passive (〜れる・〜られる)',
    'う-verb: 書く → 書かれる (a-row + れる)',
    'る-verb: 食べる → 食べられる',
    'する → される · 来る → 来られる',
    'The doer is marked with に',
    '',
    '# Kinds of passive',
    '- Direct: 先生にほめられた',
    '- Suffering (迷惑の受身): 雨に降られた',
    '- Neutral, formal: 8月に行われる',
    '',
    '# 使役 shieki · causative (〜せる・〜させる)',
    '書く → 書かせる · 食べる → 食べさせる',
    'する → させる · 来る → 来させる',
    '- Make someone do: コピーさせた',
    '- Let someone do: 選ばせた',
    '- 〜させてください · please let me',
    '',
    '# 使役受身 · causative-passive',
    '書く → 書かされる (or 書かせられる)',
    '食べる → 食べさせられる',
    'する → させられる · 来る → 来させられる',
    '- “I was made to” (and didn’t want to)',
    '',
    '# Always ask: who really does the action?'
  ];
  var pcAt = finder(pcCode, 'n3-passive-causative');
  /* scenes: left person, right person (name, role, tone), arrow label, arrow direction, who is the topic (は),
     who really does the action, right person's mood, sentence(s), tag */
  var PC_X = {
    act: { l: ['田中先生', 'Tanaka-sensei · teacher', 'purple'], r: ['ミナ', 'Mina · student', 'blue'], arw: 'ほめる homeru · praise', dir: 'r', topic: 'l', doer: 'l', m: 'hap',
      s: [['先生がミナをほめた。', 'せんせいがミナをほめた。', 'sensei ga Mina o hometa', '“The teacher praised Mina.”']], tag: 'active · the doer is the subject (が)' },
    pas: { l: ['田中先生', 'Tanaka-sensei · teacher', 'purple'], r: ['ミナ', 'Mina · student', 'blue'], arw: 'ほめる homeru · praise', dir: 'r', topic: 'r', doer: 'l', m: 'hap',
      s: [['ミナは先生にほめられた。', 'ミナはせんせいにほめられた。', 'Mina wa sensei ni homerareta', '“Mina was praised by the teacher.”']], tag: 'passive · same event, told from Mina’s side · doer + に' },
    suf: { l: ['赤ちゃん', 'the baby next door', 'amber'], r: ['ミナ', 'Mina · trying to sleep', 'blue'], arw: '泣く naku · cry (no object)', dir: 'r', topic: 'r', doer: 'l', m: 'sad',
      s: [['夜中に隣の赤ちゃんに泣かれて、よく眠れなかった。', 'よなかにとなりのあかちゃんになかれて、よくねむれなかった。', 'yonaka ni tonari no akachan ni nakarete, yoku nemurenakatta', '“The baby next door cried in the night, and I couldn’t sleep well.”'],
        ['帰り道で雨に降られた。', 'かえりみちであめにふられた。', 'kaerimichi de ame ni furareta', '“I got caught in the rain on the way home.”']], tag: 'suffering passive · “it happened, and it bothered me”' },
    cau: { l: ['小野部長', 'Ono · manager', 'purple'], r: ['リオ', 'Rio · new hire', 'green'], arw: 'コピーさせる · make copy', dir: 'r', topic: 'l', doer: 'r', m: null,
      s: [['部長はリオに資料をコピーさせた。', 'ぶちょうはリオにしりょうをコピーさせた。', 'buchō wa Rio ni shiryō o kopī saseta', '“The manager had Rio copy the documents.”']], tag: 'causative · Ono decides, Rio does it' },
    let: { l: ['田中先生', 'Tanaka-sensei · teacher', 'purple'], r: ['学生', 'students', 'blue'], arw: '選ばせる · let choose', dir: 'r', topic: 'l', doer: 'r', m: 'hap',
      s: [['先生は学生に好きなテーマを選ばせた。', 'せんせいはがくせいにすきなテーマをえらばせた。', 'sensei wa gakusei ni suki na tēma o erabaseta', '“The teacher let the students choose any topic they liked.”'],
        ['体調が悪いので、今日は早めに帰らせてください。', 'たいちょうがわるいので、きょうははやめにかえらせてください。', 'taichō ga warui node, kyō wa hayame ni kaerasete kudasai', '“I’m not feeling well — please let me go home early today.”']], tag: 'causative · “let” when the person wants it' },
    cp: { l: ['小野部長', 'Ono · manager', 'purple'], r: ['リオ', 'Rio · new hire', 'green'], arw: 'コピーさせる · make copy', dir: 'r', topic: 'r', doer: 'r', m: 'sad',
      s: [['リオは部長に資料をコピーさせられた。', 'リオはぶちょうにしりょうをコピーさせられた。', 'Rio wa buchō ni shiryō o kopī saserareta', '“Rio was made to copy the documents by the manager.”']], tag: 'causative-passive · Rio does it, but didn’t choose to' }
  };
  Object.keys(PC_X).forEach(function (k) { PC_X[k].s.forEach(function (s) { checkS(s, 'n3-passive-causative'); }); });
  var PC_NEU = [['このお祭りは、毎年8月に行われます。', 'このおまつりは、まいとしはちがつにおこなわれます。', 'kono o-matsuri wa, maitoshi hachi-gatsu ni okonawaremasu', '“This festival is held every August.”'],
    ['このお寺は、約400年前に建てられました。', 'このおてらは、やくよんひゃくねんまえにたてられました。', 'kono o-tera wa, yaku yonhyaku-nen mae ni tateraremashita', '“This temple was built about 400 years ago.”']];
  PC_NEU.forEach(function (s) { checkS(s, 'n3-passive-causative'); });
  /* forms: [plain, romaji, passive, romaji, causative, romaji, causative-passive, romaji] */
  var PC_F = [
    ['書く', 'kaku', '書かれる', 'kakareru', '書かせる', 'kakaseru', '書かされる', 'kakasareru'],
    ['食べる', 'taberu', '食べられる', 'taberareru', '食べさせる', 'tabesaseru', '食べさせられる', 'tabesaserareru'],
    ['する', 'suru', 'される', 'sareru', 'させる', 'saseru', 'させられる', 'saserareru'],
    ['来る', 'kuru', '来られる', 'korareru', '来させる', 'kosaseru', '来させられる', 'kosaserareru']
  ];
  PC_F.forEach(function (f) {
    if (f.length !== 8 || f[2].slice(-2) !== 'れる' || f[4].slice(-2) !== 'せる' || f[6].slice(-2) !== 'れる') throw new Error('n3-passive-causative: form data');
  });
  if (PC_F[1][6] !== '食べ' + 'させられる' || PC_F[0][6] !== '書か' + 'される') throw new Error('n3-passive-causative: causative-passive');
  /* the summary: pattern, who acts, who wanted it */
  var PC_SUM = [
    ['passive', 'X は Y に V-(ら)れる', 'Y acts · X receives it', 'blue', 'pas'],
    ['causative', 'X は Y に V-(さ)せる', 'Y acts · X makes or lets', 'amber', 'cau'],
    ['causative-passive', 'X は Y に V-(さ)せられる', 'X acts · because Y made X', 'red', 'cp']
  ];
  var PC_ALL = ['jn3-a-d2-st', 'jn3-a-d2-l', 'jn3-a-d2-r', 'jn3-a-d2-ar', 'jn3-a-d2-tl', 'jn3-a-d2-tr', 'jn3-a-d2-sn', 'jn3-a-d2-tg', 'jn3-a-d2-fm',
    'jn3-a-d2-sm', 'jn3-a-d2-moral'];
  var PC_BASE = 'jn3-a-d2-st jn3-a-d2-l jn3-a-d2-r jn3-a-d2-ar jn3-a-d2-tl jn3-a-d2-tr jn3-a-d2-sn jn3-a-d2-tg';
  var pcScene = function (a, key, head) {
    var x = PC_X[key];
    a.text('jn3-a-d2-st', J(head));
    a.text('jn3-a-d2-l-n', x.l[0]); a.text('jn3-a-d2-l-r', x.l[1]); tone(a, 'jn3-a-d2-l', x.l[2]);
    a.text('jn3-a-d2-r-n', x.r[0]); a.text('jn3-a-d2-r-r', x.r[1]); tone(a, 'jn3-a-d2-r', x.r[2]);
    a.text('jn3-a-d2-ar', '<span>' + x.arw + '</span>');
    /* labels above each person: topic (は) and doer */
    var lab = function (side) {
      var t = [];
      if (x.topic === side) t.push('<b class="jn3-a-tpc">は topic</b>');
      if (x.doer === side) t.push('<b class="jn3-a-dr">does it</b>');
      return t.join(' ');
    };
    a.text('jn3-a-d2-tl', lab('l')); a.text('jn3-a-d2-tr', lab('r'));
    a.rm('jn3-a-d2-l jn3-a-d2-r', 'jn3-a-focus');
    a.add(x.topic === 'l' ? 'jn3-a-d2-l' : 'jn3-a-d2-r', 'jn3-a-focus');
    a.text('jn3-a-d2-sn', x.s.map(function (s) { return '<div class="jn3-a-sline">' + J(s) + '</div>'; }).join(''));
    a.text('jn3-a-d2-tg', x.tag);
    mood(a, 'jn3-a-d2-l', null); mood(a, 'jn3-a-d2-r', x.m);
    paint(a, PC_ALL, PC_BASE);
    a.flash('jn3-a-d2-ar');
  };
  S.push({
    level: 'mid', id: 'n3-passive-causative', title: 'Passive & Causative', pillar: 'Grammar', file: 'n3-passive-causative.md',
    tag: 'Same event, different camera: <b>passive</b> (〜られる), <b>causative</b> (〜させる) and <b>causative-passive</b> (〜させられる) — and how to find who really acts.',
    code: pcCode.join('\n'),
    html: strip('jn3-a-d2-st', 110, 14, 580) +
      I('jn3-a-d2-tl', 40, 92, '', { w: 200, cls: 'jn3-a-labs hidden' }) +
      I('jn3-a-d2-tr', 560, 92, '', { w: 200, cls: 'jn3-a-labs hidden' }) +
      fig('jn3-a-d2-l', 108, 124, '', '', 'purple') +
      fig('jn3-a-d2-r', 628, 124, '', '', 'blue') +
      I('jn3-a-d2-ar', 220, 150, '', { w: 360, cls: 'jn3-a-act hidden' }) +
      I('jn3-a-d2-sn', 24, 248, '', { w: 752, cls: 'card gray jn3-a-sent hidden' }) +
      I('jn3-a-d2-tg', 232, 192, '', { w: 336, cls: 'jn3-a-tag amber hidden' }) +
      I('jn3-a-d2-fm', 24, 78, '<div class="hd">forms · learn the four rows</div><div class="jn3-a-grid jn3-a-g4f"><div class="jn3-a-th">verb</div>' +
        '<div class="jn3-a-th blue">passive</div><div class="jn3-a-th amber">causative</div><div class="jn3-a-th red">causative-passive</div>' +
        PC_F.map(function (f, k) {
          return '<div id="jn3-a-d2-f' + k + '"><b>' + f[0] + '</b><small>' + f[1] + '</small></div><div class="blue"><b>' + f[2] + '</b><small>' + f[3] + '</small></div>' +
            '<div class="amber"><b>' + f[4] + '</b><small>' + f[5] + '</small></div><div class="red"><b>' + f[6] + '</b><small>' + f[7] + '</small></div>';
        }).join('') + '</div><div class="jn3-a-note">う-verbs ending in す keep the long form: 話す → <b>話させられる</b> (not 話さされる)</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d2-sm', 24, 78, '<div class="hd">who really does the action?</div>' + PC_SUM.map(function (r, k) {
        return '<div class="jn3-a-sum ' + r[3] + '" id="jn3-a-d2-s' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b><span>' + r[2] + '</span><small>' + PC_X[r[4]].s[0][0] + ' · ' + PC_X[r[4]].s[0][2] + '</small></div>';
      }).join('') + '<div class="jn3-a-note">に always marks the other person: the doer (passive) or the one who acts on orders (causative)</div>', { w: 752, cls: 'card gray hidden' }) +
      moral('jn3-a-d2-moral', 'Find the doer first — then the verb ending tells you who wanted it'),
    steps: [
      { line: pcAt('# 受身'), say: 'Start with a plain <b>active</b> sentence: the teacher (the doer) praised Mina.', run: function (a) {
        pcScene(a, 'act', ['能動文', 'のうどうぶん', 'nōdōbun', 'an active sentence']);
      }, wait: 3800 },
      { line: pcAt('う-verb: 書く', 'る-verb: 食べる', 'The doer is marked'), say: 'The <b>passive</b> tells the same event from Mina’s side. Mina becomes the topic; the doer takes <b>に</b>.', run: function (a) {
        pcScene(a, 'pas', ['〜(ら)れる', 'られる', '(ra)reru', 'passive']);
      }, wait: 4200 },
      { line: pcAt('- Suffering'), say: 'Japanese also has a <b>suffering</b> passive: something happened and it <b>bothered</b> you — even with verbs like 泣く or 降る.', run: function (a) {
        pcScene(a, 'suf', ['迷惑の受身', 'めいわくのうけみ', 'meiwaku no ukemi', 'the “bothered” passive']);
      }, wait: 4600 },
      { line: pcAt('- Neutral, formal'), say: 'In news, notices and history, the passive is <b>neutral</b>: no doer is named, and nobody suffers.', run: function (a) {
        a.text('jn3-a-d2-st', J(['中立の受身', 'ちゅうりつのうけみ', 'chūritsu no ukemi', 'the neutral passive']));
        a.text('jn3-a-d2-sn', PC_NEU.map(function (s) { return '<div class="jn3-a-sline">' + J(s) + '</div>'; }).join(''));
        a.text('jn3-a-d2-tg', 'no doer · formal and factual');
        paint(a, PC_ALL, 'jn3-a-d2-st jn3-a-d2-sn jn3-a-d2-tg');
      }, wait: 4200 },
      { line: pcAt('# 使役', '書く → 書かせる', '- Make someone'), say: 'The <b>causative</b>: Ono decides, and Rio does the copying. The person who acts takes <b>に</b>.', run: function (a) {
        pcScene(a, 'cau', ['〜(さ)せる', 'させる', '(sa)seru', 'make / let someone do']);
      }, wait: 4400 },
      { line: pcAt('- Let someone', '- 〜させてください'), say: 'If the person <b>wants</b> to, the causative means “let”. 〜させてください politely asks “please let me”.', run: function (a) {
        pcScene(a, 'let', ['〜させてください', 'させてください', 'sasete kudasai', 'please let me …']);
      }, wait: 4600 },
      { line: pcAt('# 使役受身', '書く → 書かされる', '- “I was made to”'), say: 'Combine both: the <b>causative-passive</b>. Rio is the topic, Rio does the work — but did not want to.', run: function (a) {
        pcScene(a, 'cp', ['〜(さ)せられる', 'させられる', '(sa)serareru', 'be made to …']);
      }, wait: 4600 },
      { line: pcAt('う-verb: 書く', '書く → 書かせる', '書く → 書かされる', '食べる → 食べさせられる', 'する → させられる'), say: 'All the forms on one card. The short <b>〜される</b> form (書かされる) is common in speech for う-verbs.', run: function (a) {
        a.text('jn3-a-d2-st', J(['活用表', 'かつようひょう', 'katsuyōhyō', 'conjugation table']));
        paint(a, PC_ALL, 'jn3-a-d2-st jn3-a-d2-fm');
        PC_F.forEach(function (f, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-d2-f' + k); }); });
      }, wait: 4600 },
      { line: pcAt('# Always ask'), say: 'On the test, find <b>who really does the action</b>. The verb ending then tells you who wanted it.', run: function (a) {
        a.text('jn3-a-d2-st', J(['誰がする？', 'だれがする？', 'dare ga suru?', 'who does it?']));
        PC_SUM.forEach(function (r, k) { a.rm('jn3-a-d2-s' + k, 'jn3-a-on'); });
        paint(a, PC_ALL, 'jn3-a-d2-st jn3-a-d2-sm');
        PC_SUM.forEach(function (r, k) { a.later(400 + k * 500, function () { a.add('jn3-a-d2-s' + k, 'jn3-a-on'); }); });
        a.later(400 + PC_SUM.length * 500, function () { a.show('jn3-a-d2-moral'); });
      }, wait: 5000 }
    ]
  });

  /* ======================= 6. Kanji strategy ======================= */
  var kjCode = [
    '# 漢字 kanji for N3 · a strategy',
    '- No official kanji list since the 2010 revision',
    '- Prep lists often cite ~650 kanji (N5–N3)',
    '- Learning How to Learn covers SRS;',
    '  here: how kanji are BUILT',
    '',
    '# Meaning parts (部首 bushu, radicals)',
    '氵 water: 泳 洗 消 港',
    '言 words: 話 語 説 調',
    '扌 hand: 持 押 投 指',
    '',
    '# Sound parts (a hint, not a rule)',
    '交 コウ kō: 校 効 郊',
    '寺 ジ ji: 時 持 · but 待 タイ, 特 トク',
    '',
    '# Two kinds of reading',
    '音読み on’yomi · in compounds: 乗車 jōsha',
    '訓読み kun’yomi · alone + okurigana: 乗る noru',
    '- Learn words, not lone kanji',
    '',
    '# Look-alikes: compare side by side',
    '待 wait · 持 hold · 特 special',
    '未 not yet · 末 end',
    '',
    '# A weekly loop',
    '- 25 new kanji a week, inside words',
    '- Read them in sentences the same day',
    '- Review on day 1, 3 and 7'
  ];
  var kjAt = finder(kjCode, 'n3-kanji');
  /* approximate cumulative totals often cited by prep lists (not official) */
  var KJ_LV = [['N5', 100], ['N4', 300], ['N3', 650]];
  var KJ_KNOWN = KJ_LV[1][1], KJ_GOAL = KJ_LV[2][1], KJ_WEEK = 25;
  var KJ_GAP = KJ_GOAL - KJ_KNOWN, KJ_WEEKS = Math.ceil(KJ_GAP / KJ_WEEK);
  if (KJ_GAP !== 350 || KJ_WEEKS !== 14) throw new Error('n3-kanji: plan numbers');
  kjAt('~' + KJ_GOAL, String(KJ_WEEK) + ' new kanji');
  var KJ_MAX = 700, KJ_PX = 560 / KJ_MAX;
  /* meaning families: radical, label, tone, [kanji, reading, meaning] x4 */
  var KJ_R = [
    ['氵', 'water', 'blue', [['泳', 'およぐ oyogu', 'swim'], ['洗', 'あらう arau', 'wash'], ['消', 'けす kesu', 'put out'], ['港', 'みなと minato', 'harbour']]],
    ['言', 'words', 'purple', [['話', 'はなす hanasu', 'talk'], ['語', 'ご go', 'language'], ['説', 'せつ setsu', 'explain'], ['調', 'しらべる shiraberu', 'look into']]],
    ['扌', 'hand', 'amber', [['持', 'もつ motsu', 'hold'], ['押', 'おす osu', 'push'], ['投', 'なげる nageru', 'throw'], ['指', 'ゆび yubi', 'finger']]]
  ];
  KJ_R.forEach(function (r) { kjAt(r[0] + ' ' + r[1] + ': ' + r[3].map(function (k) { return k[0]; }).join(' ')); });
  /* sound families: part, on reading, members [kanji, reading, word, fits?] */
  var KJ_P = [
    ['交', 'コウ kō', [['校', 'コウ', '学校 gakkō', 1], ['効', 'コウ', '効果 kōka', 1], ['郊', 'コウ', '郊外 kōgai', 1]]],
    ['寺', 'ジ ji', [['時', 'ジ', '時間 jikan', 1], ['持', 'ジ', '持参 jisan', 1], ['待', 'タイ', '期待 kitai', 0], ['特', 'トク', '特別 tokubetsu', 0]]]
  ];
  var KJ_ALL = ['jn3-a-d3-st', 'jn3-a-d3-bars', 'jn3-a-d3-plan', 'jn3-a-d3-rad', 'jn3-a-d3-snd', 'jn3-a-d3-mix', 'jn3-a-d3-rd', 'jn3-a-d3-sn',
    'jn3-a-d3-lk', 'jn3-a-d3-wk', 'jn3-a-d3-wb', 'jn3-a-d3-moral'];
  var kjRange = []; for (var w = 0; w < KJ_WEEKS; w++) kjRange.push(w);
  /* running total after each week (capped at the gap) */
  var kjAfter = function (w) { return Math.min(KJ_GAP, (w + 1) * KJ_WEEK); };
  if (kjAfter(KJ_WEEKS - 1) !== KJ_GAP) throw new Error('n3-kanji: week bar');
  var kjBars = function (a, gap) {
    KJ_LV.forEach(function (l, k) { a.rm('jn3-a-d3-b' + k, 'jn3-a-gapb'); });
    a.text('jn3-a-d3-plan', gap ? '<b>' + KJ_GOAL + '</b> − <b>' + KJ_KNOWN + '</b> = <b>' + KJ_GAP + '</b> new kanji · ÷ <b>' + KJ_WEEK + '</b> a week = <b>' + KJ_WEEKS + ' weeks</b>'
      : 'approximate · prep lists vary · no official list');
    if (gap) a.add('jn3-a-d3-b2', 'jn3-a-gapb');
  };
  /* the weekly loop: day, task, tone */
  var KJ_WK = [['月', 'learn 25 in words', 'blue'], ['火', 'review day 1', 'green'], ['水', 'read in sentences', 'blue'], ['木', 'review day 3', 'green'],
    ['金', 'write 5 sentences', 'amber'], ['土', 'mixed quiz', 'purple'], ['日', 'review day 7', 'green']];
  if (KJ_WK.length !== 7) throw new Error('n3-kanji: week data');
  S.push({
    level: 'mid', id: 'n3-kanji', title: 'Kanji Strategy', pillar: 'Kanji', file: 'n3-kanji-strategy.md',
    tag: 'Not just flashcards: read kanji by their <b>parts</b> (meaning + sound), learn <b>words</b> not single characters, and plan the gap to N3.',
    code: kjCode.join('\n'),
    html: strip('jn3-a-d3-st', 110, 14, 580) +
      I('jn3-a-d3-bars', 40, 96, KJ_LV.map(function (l, k) {
        return '<div class="jn3-a-bar"><i>' + l[0] + '</i><span id="jn3-a-d3-b' + k + '" style="width:' + Math.round(l[1] * KJ_PX) + 'px">' +
          (k === 2 ? '<em style="width:' + Math.round(KJ_GAP * KJ_PX) + 'px"></em>' : '') + '</span><b>~' + l[1] + '</b></div>';
      }).join(''), { w: 720, cls: 'card gray hidden' }) +
      I('jn3-a-d3-plan', 40, 290, '', { w: 720, cls: 'jn3-a-tag amber jn3-a-plan hidden' }) +
      I('jn3-a-d3-rad', 24, 78, KJ_R.map(function (r, k) {
        return '<div class="jn3-a-fam ' + r[2] + '" id="jn3-a-d3-r' + k + '"><div class="jn3-a-radk">' + r[0] + '<small>' + r[1] + '</small></div>' + r[3].map(function (m) {
          return '<div class="jn3-a-kc"><b>' + m[0] + '</b><small>' + m[1] + '</small><em>' + m[2] + '</em></div>';
        }).join('') + '</div>';
      }).join(''), { w: 752, cls: 'hidden' }) +
      I('jn3-a-d3-snd', 24, 78, KJ_P.map(function (p, k) {
        return '<div class="jn3-a-fam green" id="jn3-a-d3-p' + k + '"><div class="jn3-a-radk">' + p[0] + '<small>' + p[1] + '</small></div>' + p[2].map(function (m, j) {
          return '<div class="jn3-a-kc ' + (m[3] ? 'jn3-a-fit' : 'jn3-a-nofit') + '" id="jn3-a-d3-p' + k + 'm' + j + '"><b>' + m[0] + '</b><small>' + m[1] + ' ' + (m[3] ? '✓' : '✗') + '</small><em>' + m[2] + '</em></div>';
        }).join('') + '</div>';
      }).join(''), { w: 752, cls: 'hidden' }) +
      I('jn3-a-d3-mix', 220, 300, '<div class="jn3-a-mixk"><b>持</b><span>=</span><b class="amber">扌</b><small>hand · meaning</small><span>+</span><b class="green">寺</b><small>ジ · sound</small></div>', { w: 360, cls: 'card gray hidden' }) +
      I('jn3-a-d3-rd', 24, 78, '<div class="jn3-a-big1">乗</div><div class="jn3-a-rdcol">' +
        '<div class="jn3-a-rdr purple"><i>訓 kun</i><b>乗る</b><small>のる · noru · ride, get on</small></div>' +
        '<div class="jn3-a-rdr blue"><i>音 on</i><b>乗車</b><small>じょうしゃ · jōsha · boarding</small></div>' +
        '<div class="jn3-a-rdr purple"><i>訓 kun</i><b>乗り換える</b><small>のりかえる · norikaeru · change trains</small></div></div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d3-sn', 24, 270, '', { w: 752, cls: 'card blue jn3-a-sent hidden' }) +
      I('jn3-a-d3-lk', 24, 78, '<div class="hd">look-alikes · learn them side by side</div><div class="jn3-a-lks">' +
        [['待', 'まつ matsu', 'wait', 'purple'], ['持', 'もつ motsu', 'hold', 'amber'], ['特', 'とく toku', 'special', 'blue'], ['未', 'み mi', 'not yet · short top line', 'green'], ['末', 'すえ sue', 'end · long top line', 'red']].map(function (l, k) {
          return '<div class="jn3-a-lk ' + l[3] + '" id="jn3-a-d3-l' + k + '"><b>' + l[0] + '</b><small>' + l[1] + '</small><em>' + l[2] + '</em></div>';
        }).join('') + '</div><div class="jn3-a-note">待 has 彳 (going) · 持 has 扌 (hand) · 特 has 牛 (cow) — the left part is the clue</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d3-wk', 24, 78, '<div class="hd">a weekly loop · ' + KJ_WEEK + ' kanji × ' + KJ_WEEKS + ' weeks</div><div class="jn3-a-wk">' + KJ_WK.map(function (d, k) {
        return '<div class="' + d[2] + '" id="jn3-a-d3-w' + k + '"><i>' + d[0] + '</i><span>' + d[1] + '</span></div>';
      }).join('') + '</div><div class="jn3-a-note">for spaced review itself, see Learning How to Learn › Spaced Repetition</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d3-wb', 24, 262, '<div class="hd">' + KJ_WEEKS + ' weeks to close the gap</div><div class="jn3-a-wb">' + kjRange.map(function (w) {
        return '<i id="jn3-a-d3-g' + w + '">' + (w + 1) + '</i>';
      }).join('') + '</div><div class="jn3-a-wbl" id="jn3-a-d3-wbl"></div>', { w: 752, cls: 'card amber hidden' }) +
      moral('jn3-a-d3-moral', 'Read the parts, learn whole words, and review on a schedule'),
    steps: [
      { line: kjAt('# 漢字', '- No official', '- Prep lists'), say: 'There is <b>no official kanji list</b> for the JLPT any more. Prep lists often put N3 at about <b>' + KJ_GOAL + '</b> kanji in total.', run: function (a) {
        a.text('jn3-a-d3-st', J(['漢字', 'かんじ', 'kanji', 'Chinese characters']));
        kjBars(a, false);
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-bars jn3-a-d3-plan');
      }, wait: 4200 },
      { line: kjAt('- Prep lists', '- 25 new kanji'), say: 'If you know about ' + KJ_KNOWN + ' (N4), the gap is <b>' + KJ_GAP + '</b>. At ' + KJ_WEEK + ' a week, that is <b>' + KJ_WEEKS + ' weeks</b>.', run: function (a) {
        a.text('jn3-a-d3-st', J(['目標', 'もくひょう', 'mokuhyō', 'the target']));
        kjBars(a, true);
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-bars jn3-a-d3-plan');
        a.flash('jn3-a-d3-plan');
      }, wait: 4400 },
      { line: kjAt('# Meaning parts', '氵 water', '言 words', '扌 hand'), say: 'Most kanji are built from parts. The <b>meaning part</b> (radical) hints at the topic: water, words, hands.', run: function (a) {
        a.text('jn3-a-d3-st', J(['部首', 'ぶしゅ', 'bushu', 'radical · meaning part']));
        KJ_R.forEach(function (r, k) { a.rm('jn3-a-d3-r' + k, 'jn3-a-on'); });
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-rad');
        KJ_R.forEach(function (r, k) { a.later(300 + k * 600, function () { a.add('jn3-a-d3-r' + k, 'jn3-a-on'); }); });
      }, wait: 4600 },
      { line: kjAt('# Sound parts', '交 コウ'), say: 'Another part often hints at the <b>sound</b>. Kanji with 交 are usually read <b>コウ</b>: 学校, 効果, 郊外.', run: function (a) {
        a.text('jn3-a-d3-st', J(['音を表す部分', 'おとをあらわすぶぶん', 'oto o arawasu bubun', 'the sound part']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-snd');
        a.add('jn3-a-d3-p0', 'jn3-a-on'); a.rm('jn3-a-d3-p1', 'jn3-a-on');
      }, wait: 4200 },
      { line: kjAt('寺 ジ ji'), say: 'But it is a <b>hint, not a rule</b>: 時 and 持 are ジ, while 待 is タイ and 特 is トク. And 持 = 扌 (hand) + 寺 (sound).', run: function (a) {
        a.text('jn3-a-d3-st', J(['例外もある', 'れいがいもある', 'reigai mo aru', 'there are exceptions']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-snd jn3-a-d3-mix');
        a.add('jn3-a-d3-p1', 'jn3-a-on'); a.rm('jn3-a-d3-p0', 'jn3-a-on');
        a.later(600, function () { a.flash('jn3-a-d3-p1m2', 'shake'); a.flash('jn3-a-d3-p1m3', 'shake'); });
      }, wait: 4800 },
      { line: kjAt('# Two kinds of reading', '音読み', '訓読み'), say: 'Kanji have <b>on</b> readings (from Chinese, used in compounds) and <b>kun</b> readings (native, often with okurigana).', run: function (a) {
        a.text('jn3-a-d3-st', J(['音読みと訓読み', 'おんよみとくんよみ', 'on’yomi to kun’yomi', 'two kinds of reading']));
        a.text('jn3-a-d3-sn', J(['バスに乗る前に、乗車券を買ってください。', 'バスにのるまえに、じょうしゃけんをかってください。', 'basu ni noru mae ni, jōshaken o katte kudasai', '“Please buy a ticket before you get on the bus.”']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-rd');
      }, wait: 4200 },
      { line: kjAt('- Learn words, not lone'), say: 'So learn <b>words</b>, not lone kanji: one sentence can show both readings of 乗, and the context tells you which.', run: function (a) {
        a.text('jn3-a-d3-st', J(['言葉で覚える', 'ことばでおぼえる', 'kotoba de oboeru', 'learn through words']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-rd jn3-a-d3-sn');
        a.later(500, function () { a.flash('jn3-a-d3-sn'); });
      }, wait: 4400 },
      { line: kjAt('# Look-alikes', '待 wait', '未 not yet'), say: 'Look-alikes cause many test mistakes. Study them <b>together</b>, and name the part that differs.', run: function (a) {
        a.text('jn3-a-d3-st', J(['似ている漢字', 'にているかんじ', 'nite iru kanji', 'look-alike kanji']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-lk');
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(300 + k * 250, function () { a.flash('jn3-a-d3-l' + k); }); });
      }, wait: 4400 },
      { line: kjAt('# A weekly loop', '- 25 new kanji', '- Read them', '- Review on day'), say: 'Put it in a <b>weekly loop</b>: learn in words, read them in sentences, review on days 1, 3 and 7.', run: function (a) {
        a.text('jn3-a-d3-st', J(['毎週の流れ', 'まいしゅうのながれ', 'maishū no nagare', 'the weekly loop']));
        KJ_WK.forEach(function (d, k) { a.rm('jn3-a-d3-w' + k, 'jn3-a-on'); });
        kjRange.forEach(function (w) { a.rm('jn3-a-d3-g' + w, 'jn3-a-on'); });
        a.text('jn3-a-d3-wbl', KJ_KNOWN + ' known + <b>0</b> new');
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-wk jn3-a-d3-wb');
        KJ_WK.forEach(function (d, k) { a.later(300 + k * 200, function () { a.add('jn3-a-d3-w' + k, 'jn3-a-on'); }); });
        kjRange.forEach(function (w) {
          a.later(1700 + w * 120, function () { a.add('jn3-a-d3-g' + w, 'jn3-a-on'); a.text('jn3-a-d3-wbl', KJ_KNOWN + ' known + <b>' + kjAfter(w) + '</b> new = <b>' + (KJ_KNOWN + kjAfter(w)) + '</b>'); });
        });
        a.later(1700 + KJ_WEEKS * 120, function () { a.show('jn3-a-d3-moral'); });
      }, wait: 5000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n3-conditionals': {
      facts: [
        ['と', 'natural, automatic or habitual results; also directions (右に曲がると、駅があります); no request, will or invitation after it'],
        ['ば', 'a general or hypothetical condition; 〜ばいい gives advice; 〜ば〜ほど = “the more … the more”'],
        ['たら', 'one-time sequence (“once A happens”); works with requests; with a past ending it reports a discovery'],
        ['なら', 'takes up a topic someone raised; B can happen before A; also “if it’s X, then …” (日本料理なら、すしが好きです)'],
        ['Overlap', 'in many everyday sentences more than one is possible; たら is the safest default in speech']
      ],
      pitfalls: [
        'Request after と: 家に帰ると、連絡してください ✗ → 帰ったら ✓.',
        'たら when B must come first: 留学したら、お金をためたほうがいい ✗ (meaning before) → 留学するなら ✓.',
        'Wrong ば form for い-adjectives: 安いば ✗ → 安ければ ✓.',
        'Forgetting that なら needs a topic from context — out of the blue it can sound odd.'
      ],
      uses: [
        'Instructions: このアプリを開くと、地図が出ます。',
        'Advice: 迷ったら、駅員さんに聞けばいいですよ。',
        'Recommendations: 京都に行くなら、朝早く行くといいですよ。'
      ],
      interview: [
        { q: 'A friend says 「明日、山に登るんだ」. Give advice with なら.', a: '「山に登るなら、雨具を持って行ったほうがいいよ。」 — なら picks up their topic, and packing comes before the climb.' },
        { q: 'Why is 「ドアを開けたら、猫がいた」 not about a condition?', a: 'たら + a past result reports a discovery: “When I opened the door, there was a cat.”' }
      ]
    },

    'n3-passive-causative': {
      facts: [
        ['Passive forms', 'う-verbs: a-row + れる (書かれる); る-verbs: られる; する → される; 来る → 来られる (こられる)'],
        ['Suffering passive', 'used even with intransitive verbs (雨に降られる, 泣かれる) to show the speaker was affected'],
        ['Causative forms', 'う-verbs: a-row + せる (書かせる); る-verbs: させる; する → させる; 来る → 来させる (こさせる)'],
        ['Causative-passive', 'させられる; short form for う-verbs not ending in す: 書かされる, 飲まされる; す-verbs: 話させられる'],
        ['〜させてください / 〜させていただく', 'ask for or describe permission politely (休ませてください)']
      ],
      pitfalls: [
        'Marking the doer with が in a passive: 先生がほめられた means the teacher was praised.',
        'Using the causative for “let” when the person did not want it — then it means “made”.',
        'Mixing up potential and passive: 食べられる can be both; context decides.',
        'Overusing させていただく in business: it can sound stiff when no permission is involved.'
      ],
      uses: [
        'Complaints and bad luck stories: 電車で足を踏まれた。',
        'Asking permission at work: この資料、コピーさせていただけますか。',
        'Talking about childhood: 子どものころ、毎日ピアノを練習させられた。'
      ],
      interview: [
        { q: 'Who did the cleaning in 「弟は母に部屋を掃除させられた」?', a: 'The younger brother (弟) cleaned; the mother made him. Causative-passive: the subject acts, unwillingly.' },
        { q: 'Make this polite: 「明日、休みたいです。」', a: '「明日、休ませていただけないでしょうか。」 or more simply 「明日、休ませてください。」' }
      ]
    },

    'n3-kanji': {
      facts: [
        ['No official list', 'since the 2010 revision the JLPT has not published kanji or vocabulary lists; counts in prep books are estimates'],
        ['~650 for N3', 'a figure often cited by prep lists (cumulative, N5–N3); treat it as a rough target, not a rule'],
        ['Phono-semantic kanji', 'a large share of kanji combine a meaning part and a sound part (持 = 扌 + 寺)'],
        ['On / kun', 'on readings come from Chinese and appear in compounds; kun readings are native Japanese, often with okurigana'],
        ['Different angle', 'Learning How to Learn covers spaced repetition; this lesson focuses on how kanji are built and read']
      ],
      pitfalls: [
        'Learning kanji alone without words: you remember 乗 but not 乗車.',
        'Trusting the sound part blindly: 待 is タイ, not ジ.',
        'Ignoring okurigana: 上がる vs 上げる change the meaning.',
        'Only recognising kanji: N3 also tests choosing the right kanji for a word.'
      ],
      uses: [
        'Guessing an unknown word in a reading passage from its radicals.',
        'Station and shop signs: 乗車口, 出口, 禁止.',
        'Typing Japanese: knowing the reading lets you pick the right kanji from the list.'
      ],
      interview: [
        { q: 'You meet 洗面所 in a text. What can you guess?', a: '洗 has 氵 (water) and means wash; 所 = place. A place for washing — a washroom.' },
        { q: 'Plan the gap: you know ~300 kanji and want ~650. At 25 a week, how long?', a: '650 − 300 = 350; 350 ÷ 25 = 14 weeks, plus review time.' }
      ]
    }
  });
})();

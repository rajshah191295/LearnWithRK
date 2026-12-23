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
    '# 条件 jōken · 「もし」を表す 4 つの言い方',
    'と to · いつも / 自動的な結果',
    'ば ba · 一般的な「A なら B」',
    'たら tara · X が起きたら・起きたとき',
    'なら nara · そういうことなら（助言）',
    '',
    '# 活用形',
    'と: 辞書形 + と (行くと)',
    'ば: う-verb え段 + ば (行けば)',
    '    る-verb → れば (食べれば)',
    '    い-adj → ければ (安ければ)',
    'たら: た-form + ら (行ったら)',
    'なら: 普通形 + なら (行くなら)',
    '',
    '# 経験則',
    '- と: 後に依頼・勧誘・予定は来ない',
    '- ば: 一般的な真理、〜ばいい の助言',
    '- たら: 依頼も OK。最も柔軟',
    '- たら + 過去: 発見 (開けたら…)',
    '- なら: 相手が今言ったことへの返答',
    '- なら: B が A より先に起きることもある',
    '',
    '# 選び方',
    '自動的、いつも？ → と',
    '相手の話題への助言？ → なら',
    '一回の出来事の後に依頼？ → たら',
    '一般的な条件？ → ば'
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
    [['駅に着くと、電話してください。', 'えきにつくと、でんわしてください。', 'eki ni tsuku to, denwa shite kudasai'], ['駅に着いたら、電話してください。', 'えきについたら、でんわしてください。', 'eki ni tsuitara, denwa shite kudasai'], '後に依頼が続く → と ではなく たら'],
    [['京都に行ったら、新幹線を早めに予約したほうがいい。', 'きょうとにいったら、しんかんせんをはやめによやくしたほうがいい。', 'Kyōto ni ittara, shinkansen o hayame ni yoyaku shita hō ga ii'], ['京都に行くなら、新幹線を早めに予約したほうがいい。', 'きょうとにいくなら、しんかんせんをはやめによやくしたほうがいい。', 'Kyōto ni iku nara, shinkansen o hayame ni yoyaku shita hō ga ii'], '予約は旅行の前 → なら（たら = 着いた後）']
  ];
  /* decision chart: question, answer key */
  var CD_D = [
    ['B は自動的、またはいつも成り立つ（機械、自然、道案内）？', 'to'],
    ['相手が言ったことに、助言で返している？', 'nara'],
    ['一回の出来事の後に、依頼や予定が続く？', 'tara'],
    ['一般的な条件、または 〜ばいい の助言？', 'ba']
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
    level: 'mid', id: 'n3-conditionals', title: '条件（と・ば・たら・なら）', pillar: '文法', file: 'n3-conditionals.md',
    tag: '「もし」を表す 4 つの言い方（<b>と</b>、<b>ば</b>、<b>たら</b>、<b>なら</b>）を、タイミング、依頼の有無、話題を出したのは誰かで使い分けます。',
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
      I('jn3-a-d1-fm', 24, 78, '<div class="hd">活用形 · 同じ語を 4 通りに</div><div class="jn3-a-grid jn3-a-g5"><div class="jn3-a-th">語</div>' +
        CD_K.map(function (c) { return '<div class="jn3-a-th ' + c[4] + '">' + c[1] + '</div>'; }).join('') +
        CD_F.map(function (f, k) {
          return '<div id="jn3-a-d1-f' + k + '"><b>' + f[0] + '</b><small>' + f[1] + '</small></div>' + [2, 3, 4, 5].map(function (j) {
            return '<div class="' + CD_K[j - 2][4] + '"><b>' + f[j][0] + '</b><small>' + f[j][1] + '</small></div>';
          }).join('');
        }).join('') + '</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d1-pr', 24, 78, '<div class="hd">間違い探し · ✗ 誤 → ✓ 正</div>' + CD_P.map(function (p) {
        return '<div class="jn3-a-pair jn3-a-pair1"><div class="jn3-a-li jn3-a-no">✗ ' + J(p[0]) + '</div><div class="jn3-a-li jn3-a-yes">✓ ' + J(p[1]) + '</div>' +
          '<div class="jn3-a-why">' + p[2] + '</div></div>';
      }).join(''), { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d1-dc', 24, 78, '<div class="hd">どの「もし」？ この順で確認</div>' + CD_D.map(function (d, k) {
        var c = CD_K[cdIdx(d[1])];
        return '<div class="jn3-a-dq" id="jn3-a-d1-q' + k + '"><i>' + (k + 1) + '</i><span>' + d[0] + '</span><b class="chip ' + c[4] + '">' + c[1] + ' ' + c[2] + '</b></div>';
      }).join(''), { w: 752, cls: 'card gray hidden' }) +
      moral('jn3-a-d1-moral', 'タイミング、依頼の有無、話題を出したのは誰かを確認してから「もし」を選ぶ'),
    steps: [
      { line: cdAt('# 条件', 'と to', 'ば ba', 'たら tara', 'なら nara'), say: '日本語には「もし」を表す一般的な言い方が<b>4 つ</b>あります。重なる部分もありますが、それぞれ得意な場面があります。', run: function (a) {
        a.text('jn3-a-d1-st', J(['条件の表現', 'じょうけんのひょうげん', 'jōken no hyōgen', 'ways to say “if”']));
        cdChips(a, -1);
        paint(a, CD_ALL, 'jn3-a-d1-st jn3-a-d1-ch');
        CD_K.forEach(function (c, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-d1-k' + k); }); });
      }, wait: 3600 },
      { line: cdAt('と to', '- と: 後に依頼'), say: '<b>と</b>：A が起きると、B が<b>自動的に</b>続きます。機械、自然、道案内などです。', run: function (a) {
        cdShow(a, 'to', ['〜と', 'と', 'to', 'whenever / automatically'], 'A → B、毎回 · と の後に依頼は来ない');
      }, wait: 4200 },
      { line: cdAt('ば ba', '- ば: 一般'), say: '<b>ば</b>は一般的な条件を述べます：A が成り立つ<b>なら</b>、B が続きます。焦点は条件そのものにあります。', run: function (a) {
        cdShow(a, 'ba', ['〜ば', 'ば', 'ba', 'if (general)'], '条件そのものが要点 · 〜ばいい = 「〜するだけでいい」');
      }, wait: 4200 },
      { line: cdAt('# 活用形', 'と: 辞書形', 'ば: う-verb', 'る-verb → れば', 'い-adj → ければ', 'たら: た-form', 'なら: 普通形'), say: '活用形：と は辞書形の後、ば は<b>え段</b>から、たら は<b>た形</b>から、なら は普通形の後に付きます。', run: function (a) {
        a.text('jn3-a-d1-st', J(['活用', 'かつよう', 'katsuyō', 'conjugation']));
        paint(a, CD_ALL, 'jn3-a-d1-st jn3-a-d1-fm');
        CD_F.forEach(function (f, k) { a.later(300 + k * 260, function () { a.flash('jn3-a-d1-f' + k); }); });
      }, wait: 4600 },
      { line: cdAt('たら tara', '- たら: 依頼も'), say: '<b>たら</b>：A が起きてから B。<b>依頼</b>とも問題なく使えるので、会話では最も安全な選択です。', run: function (a) {
        cdShow(a, 'tara', ['〜たら', 'たら', 'tara', 'once / when'], 'まず A、次に B · 依頼 OK');
      }, wait: 4200 },
      { line: cdAt('- たら + 過去'), say: '文末が<b>過去形</b>だと、たら は<b>発見</b>を表します：A をしたら、B だとわかった。', run: function (a) {
        cdShow(a, 'find', ['〜たら、〜た', 'たら、た', 'tara, … ta', 'I did A, and found B']);
        a.text('jn3-a-d1-tg', '過去 + たら = 気づいたこと');
      }, wait: 4200 },
      { line: cdAt('なら nara', '- なら: 相手', '- なら: B が'), say: '<b>なら</b>は相手が<b>今言ったこと</b>を受けて助言します。ここでは B（荷造り）が A（旅行）より<b>先に</b>来ます。', run: function (a) {
        cdShow(a, 'nara', ['〜なら', 'なら', 'nara', 'if (that’s the case)'], 'A より先に B · 相手の話題への助言', CD_PRE);
      }, wait: 4800 },
      { line: cdAt('- と: 後に依頼', '- なら: B が'), say: 'よくある 2 つの間違い：<b>と</b>の後の依頼と、助言が旅行の<b>前</b>に必要なのに たら を使うことです。', run: function (a) {
        a.text('jn3-a-d1-st', J(['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common slips']));
        paint(a, CD_ALL, 'jn3-a-d1-st jn3-a-d1-pr');
        a.flash('jn3-a-d1-pr', 'shake');
      }, wait: 4800 },
      { line: cdAt('# 選び方', '自動的、いつも？', '相手の話題', '一回の出来事', '一般的な条件？'), say: '試験で迷ったら？ この 4 つの質問を<b>順番に</b>確認しましょう。会話で迷ったときは、たら が安全な選択です。', run: function (a) {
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
    '# 受身 ukemi · 受身形（〜れる・〜られる）',
    'う-verb: 書く → 書かれる（あ段 + れる）',
    'る-verb: 食べる → 食べられる',
    'する → される · 来る → 来られる',
    '動作主は に で示す',
    '',
    '# 受身の種類',
    '- 直接受身：先生にほめられた',
    '- 迷惑の受身：雨に降られた',
    '- 中立・改まった受身：8月に行われる',
    '',
    '# 使役 shieki · 使役形（〜せる・〜させる）',
    '書く → 書かせる · 食べる → 食べさせる',
    'する → させる · 来る → 来させる',
    '- 強制：コピーさせた',
    '- 許可・放任：選ばせた',
    '- 〜させてください · 許可を求める',
    '',
    '# 使役受身 · 使役受身形',
    '書く → 書かされる（または 書かせられる）',
    '食べる → 食べさせられる',
    'する → させられる · 来る → 来させられる',
    '- 「〜させられた」（したくなかった）',
    '',
    '# 常に確認：実際に動作をするのは誰？'
  ];
  var pcAt = finder(pcCode, 'n3-passive-causative');
  /* scenes: left person, right person (name, role, tone), arrow label, arrow direction, who is the topic (は),
     who really does the action, right person's mood, sentence(s), tag */
  var PC_X = {
    act: { l: ['田中先生', 'Tanaka-sensei · 先生', 'purple'], r: ['ミナ', 'Mina · 学生', 'blue'], arw: 'ほめる homeru · praise', dir: 'r', topic: 'l', doer: 'l', m: 'hap',
      s: [['先生がミナをほめた。', 'せんせいがミナをほめた。', 'sensei ga Mina o hometa', '“The teacher praised Mina.”']], tag: '能動文 · 動作主が主語（が）' },
    pas: { l: ['田中先生', 'Tanaka-sensei · 先生', 'purple'], r: ['ミナ', 'Mina · 学生', 'blue'], arw: 'ほめる homeru · praise', dir: 'r', topic: 'r', doer: 'l', m: 'hap',
      s: [['ミナは先生にほめられた。', 'ミナはせんせいにほめられた。', 'Mina wa sensei ni homerareta', '“Mina was praised by the teacher.”']], tag: '受身 · 同じ出来事を Mina の側から · 動作主 + に' },
    suf: { l: ['赤ちゃん', '隣の赤ちゃん', 'amber'], r: ['ミナ', 'Mina · 寝ようとしている', 'blue'], arw: '泣く naku · cry (no object)', dir: 'r', topic: 'r', doer: 'l', m: 'sad',
      s: [['夜中に隣の赤ちゃんに泣かれて、よく眠れなかった。', 'よなかにとなりのあかちゃんになかれて、よくねむれなかった。', 'yonaka ni tonari no akachan ni nakarete, yoku nemurenakatta', '“The baby next door cried in the night, and I couldn’t sleep well.”'],
        ['帰り道で雨に降られた。', 'かえりみちであめにふられた。', 'kaerimichi de ame ni furareta', '“I got caught in the rain on the way home.”']], tag: '迷惑の受身 · 「それが起きて、困った」' },
    cau: { l: ['小野部長', 'Ono · 部長', 'purple'], r: ['リオ', 'Rio · 新入社員', 'green'], arw: 'コピーさせる · make copy', dir: 'r', topic: 'l', doer: 'r', m: null,
      s: [['部長はリオに資料をコピーさせた。', 'ぶちょうはリオにしりょうをコピーさせた。', 'buchō wa Rio ni shiryō o kopī saseta', '“The manager had Rio copy the documents.”']], tag: '使役 · Ono が決め、Rio が行う' },
    let: { l: ['田中先生', 'Tanaka-sensei · 先生', 'purple'], r: ['学生', 'students', 'blue'], arw: '選ばせる · let choose', dir: 'r', topic: 'l', doer: 'r', m: 'hap',
      s: [['先生は学生に好きなテーマを選ばせた。', 'せんせいはがくせいにすきなテーマをえらばせた。', 'sensei wa gakusei ni suki na tēma o erabaseta', '“The teacher let the students choose any topic they liked.”'],
        ['体調が悪いので、今日は早めに帰らせてください。', 'たいちょうがわるいので、きょうははやめにかえらせてください。', 'taichō ga warui node, kyō wa hayame ni kaerasete kudasai', '“I’m not feeling well — please let me go home early today.”']], tag: '使役 · 本人が望むときは「させてあげる」' },
    cp: { l: ['小野部長', 'Ono · 部長', 'purple'], r: ['リオ', 'Rio · 新入社員', 'green'], arw: 'コピーさせる · make copy', dir: 'r', topic: 'r', doer: 'r', m: 'sad',
      s: [['リオは部長に資料をコピーさせられた。', 'リオはぶちょうにしりょうをコピーさせられた。', 'Rio wa buchō ni shiryō o kopī saserareta', '“Rio was made to copy the documents by the manager.”']], tag: '使役受身 · Rio が行うが、自分で選んだのではない' }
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
    ['受身', 'X は Y に V-(ら)れる', 'Y が動作 · X が受ける', 'blue', 'pas'],
    ['使役', 'X は Y に V-(さ)せる', 'Y が動作 · X がさせる（強制・許可）', 'amber', 'cau'],
    ['使役受身', 'X は Y に V-(さ)せられる', 'X が動作 · Y にさせられて', 'red', 'cp']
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
      if (x.topic === side) t.push('<b class="jn3-a-tpc">は 主題</b>');
      if (x.doer === side) t.push('<b class="jn3-a-dr">動作主</b>');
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
    level: 'mid', id: 'n3-passive-causative', title: '受身と使役', pillar: '文法', file: 'n3-passive-causative.md',
    tag: '同じ出来事を別のカメラで：<b>受身</b>（〜られる）、<b>使役</b>（〜させる）、<b>使役受身</b>（〜させられる）。そして実際に動作をするのは誰かの見つけ方。',
    code: pcCode.join('\n'),
    html: strip('jn3-a-d2-st', 110, 14, 580) +
      I('jn3-a-d2-tl', 40, 92, '', { w: 200, cls: 'jn3-a-labs hidden' }) +
      I('jn3-a-d2-tr', 560, 92, '', { w: 200, cls: 'jn3-a-labs hidden' }) +
      fig('jn3-a-d2-l', 108, 124, '', '', 'purple') +
      fig('jn3-a-d2-r', 628, 124, '', '', 'blue') +
      I('jn3-a-d2-ar', 220, 150, '', { w: 360, cls: 'jn3-a-act hidden' }) +
      I('jn3-a-d2-sn', 24, 248, '', { w: 752, cls: 'card gray jn3-a-sent hidden' }) +
      I('jn3-a-d2-tg', 232, 192, '', { w: 336, cls: 'jn3-a-tag amber hidden' }) +
      I('jn3-a-d2-fm', 24, 78, '<div class="hd">活用形 · 4 行を覚える</div><div class="jn3-a-grid jn3-a-g4f"><div class="jn3-a-th">動詞</div>' +
        '<div class="jn3-a-th blue">受身</div><div class="jn3-a-th amber">使役</div><div class="jn3-a-th red">使役受身</div>' +
        PC_F.map(function (f, k) {
          return '<div id="jn3-a-d2-f' + k + '"><b>' + f[0] + '</b><small>' + f[1] + '</small></div><div class="blue"><b>' + f[2] + '</b><small>' + f[3] + '</small></div>' +
            '<div class="amber"><b>' + f[4] + '</b><small>' + f[5] + '</small></div><div class="red"><b>' + f[6] + '</b><small>' + f[7] + '</small></div>';
        }).join('') + '</div><div class="jn3-a-note">す で終わる う-verb は長い形のまま：話す → <b>話させられる</b>（話さされる ではない）</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d2-sm', 24, 78, '<div class="hd">実際に動作をするのは誰？</div>' + PC_SUM.map(function (r, k) {
        return '<div class="jn3-a-sum ' + r[3] + '" id="jn3-a-d2-s' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b><span>' + r[2] + '</span><small>' + PC_X[r[4]].s[0][0] + ' · ' + PC_X[r[4]].s[0][2] + '</small></div>';
      }).join('') + '<div class="jn3-a-note">に は常に相手を示す：動作主（受身）、または命じられて動作をする人（使役）</div>', { w: 752, cls: 'card gray hidden' }) +
      moral('jn3-a-d2-moral', 'まず動作主を見つける。そうすれば動詞の語尾が、誰が望んだのかを教えてくれる'),
    steps: [
      { line: pcAt('# 受身'), say: 'まずは普通の<b>能動文</b>から：先生（動作主）が Mina をほめました。', run: function (a) {
        pcScene(a, 'act', ['能動文', 'のうどうぶん', 'nōdōbun', 'an active sentence']);
      }, wait: 3800 },
      { line: pcAt('う-verb: 書く', 'る-verb: 食べる', '動作主は'), say: '<b>受身</b>は同じ出来事を Mina の側から伝えます。Mina が主題になり、動作主には<b>に</b>が付きます。', run: function (a) {
        pcScene(a, 'pas', ['〜(ら)れる', 'られる', '(ra)reru', '受身']);
      }, wait: 4200 },
      { line: pcAt('- 迷惑'), say: '日本語には<b>迷惑の</b>受身もあります：何かが起きて<b>困った</b>ことを表し、泣く や 降る のような動詞にも使えます。', run: function (a) {
        pcScene(a, 'suf', ['迷惑の受身', 'めいわくのうけみ', 'meiwaku no ukemi', 'the “bothered” passive']);
      }, wait: 4600 },
      { line: pcAt('- 中立・改まった'), say: 'ニュース、お知らせ、歴史の説明では、受身は<b>中立的</b>です：動作主は示されず、誰も迷惑を受けていません。', run: function (a) {
        a.text('jn3-a-d2-st', J(['中立の受身', 'ちゅうりつのうけみ', 'chūritsu no ukemi', 'the neutral passive']));
        a.text('jn3-a-d2-sn', PC_NEU.map(function (s) { return '<div class="jn3-a-sline">' + J(s) + '</div>'; }).join(''));
        a.text('jn3-a-d2-tg', '動作主なし · 改まった、事実の記述');
        paint(a, PC_ALL, 'jn3-a-d2-st jn3-a-d2-sn jn3-a-d2-tg');
      }, wait: 4200 },
      { line: pcAt('# 使役', '書く → 書かせる', '- 強制'), say: '<b>使役</b>：Ono が決め、Rio がコピーをします。動作をする人には<b>に</b>が付きます。', run: function (a) {
        pcScene(a, 'cau', ['〜(さ)せる', 'させる', '(sa)seru', 'make / let someone do']);
      }, wait: 4400 },
      { line: pcAt('- 許可', '- 〜させてください'), say: '本人が<b>望んで</b>いる場合、使役は「させてあげる」（許可）の意味になります。〜させてください は「〜させてほしい」と丁寧に頼む言い方です。', run: function (a) {
        pcScene(a, 'let', ['〜させてください', 'させてください', 'sasete kudasai', 'please let me …']);
      }, wait: 4600 },
      { line: pcAt('# 使役受身', '書く → 書かされる', '- 「〜させられた」'), say: '両方を組み合わせると<b>使役受身</b>になります。Rio が主題で、Rio が作業をしますが、本人はしたくありませんでした。', run: function (a) {
        pcScene(a, 'cp', ['〜(さ)せられる', 'させられる', '(sa)serareru', 'be made to …']);
      }, wait: 4600 },
      { line: pcAt('う-verb: 書く', '書く → 書かせる', '書く → 書かされる', '食べる → 食べさせられる', 'する → させられる'), say: 'すべての形を 1 枚のカードに。短い<b>〜される</b>の形（書かされる）は、う-verb では会話でよく使われます。', run: function (a) {
        a.text('jn3-a-d2-st', J(['活用表', 'かつようひょう', 'katsuyōhyō', 'conjugation table']));
        paint(a, PC_ALL, 'jn3-a-d2-st jn3-a-d2-fm');
        PC_F.forEach(function (f, k) { a.later(300 + k * 300, function () { a.flash('jn3-a-d2-f' + k); }); });
      }, wait: 4600 },
      { line: pcAt('# 常に確認'), say: '試験では、<b>実際に動作をするのは誰か</b>を見つけましょう。そうすれば動詞の語尾が、誰が望んだのかを教えてくれます。', run: function (a) {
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
    '# 漢字 · N3 の漢字学習戦略',
    '- 公式の漢字リストは 2010 年の改定以降ない',
    '- 対策用リストではよく ~650 字（N5–N3）とされる',
    '- SRS は「学び方を学ぶ」で扱う、',
    '  ここでは：漢字の「成り立ち」',
    '',
    '# 意味を表す部分（部首 bushu）',
    '氵 water: 泳 洗 消 港',
    '言 words: 話 語 説 調',
    '扌 hand: 持 押 投 指',
    '',
    '# 音を表す部分（ヒントであってルールではない）',
    '交 コウ kō: 校 効 郊',
    '寺 ジ ji: 時 持 · ただし 待 タイ、特 トク',
    '',
    '# 2 種類の読み方',
    '音読み on’yomi · 熟語で：乗車 jōsha',
    '訓読み kun’yomi · 単独 + 送り仮名：乗る noru',
    '- 漢字単体ではなく、単語で覚える',
    '',
    '# 似ている漢字：並べて比べる',
    '待 wait · 持 hold · 特 special',
    '未 not yet · 末 end',
    '',
    '# 毎週のサイクル',
    '- 25 new kanji a week, inside words',
    '- 同じ日に文の中で読む',
    '- 復習は 1 日目、3 日目、7 日目'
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
    a.text('jn3-a-d3-plan', gap ? '<b>' + KJ_GOAL + '</b> − <b>' + KJ_KNOWN + '</b> = <b>' + KJ_GAP + '</b> 字（新しい漢字）· ÷ 週 <b>' + KJ_WEEK + '</b> 字 = <b>' + KJ_WEEKS + ' 週</b>'
      : '目安 · リストにより異なる · 公式リストなし');
    if (gap) a.add('jn3-a-d3-b2', 'jn3-a-gapb');
  };
  /* the weekly loop: day, task, tone */
  var KJ_WK = [['月', '25 字を単語で覚える', 'blue'], ['火', '1 日目の復習', 'green'], ['水', '文の中で読む', 'blue'], ['木', '3 日目の復習', 'green'],
    ['金', '5 文書く', 'amber'], ['土', '混合クイズ', 'purple'], ['日', '7 日目の復習', 'green']];
  if (KJ_WK.length !== 7) throw new Error('n3-kanji: week data');
  S.push({
    level: 'mid', id: 'n3-kanji', title: '漢字学習の戦略', pillar: '漢字', file: 'n3-kanji-strategy.md',
    tag: 'フラッシュカードだけではありません：漢字を<b>部分</b>（意味 + 音）で読み、1 字ずつではなく<b>単語</b>で覚え、N3 までの差を計画的に埋めます。',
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
      I('jn3-a-d3-mix', 220, 300, '<div class="jn3-a-mixk"><b>持</b><span>=</span><b class="amber">扌</b><small>手 · 意味</small><span>+</span><b class="green">寺</b><small>ジ · 音</small></div>', { w: 360, cls: 'card gray hidden' }) +
      I('jn3-a-d3-rd', 24, 78, '<div class="jn3-a-big1">乗</div><div class="jn3-a-rdcol">' +
        '<div class="jn3-a-rdr purple"><i>訓 kun</i><b>乗る</b><small>のる · noru · ride, get on</small></div>' +
        '<div class="jn3-a-rdr blue"><i>音 on</i><b>乗車</b><small>じょうしゃ · jōsha · boarding</small></div>' +
        '<div class="jn3-a-rdr purple"><i>訓 kun</i><b>乗り換える</b><small>のりかえる · norikaeru · change trains</small></div></div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d3-sn', 24, 270, '', { w: 752, cls: 'card blue jn3-a-sent hidden' }) +
      I('jn3-a-d3-lk', 24, 78, '<div class="hd">似ている漢字 · 並べて覚える</div><div class="jn3-a-lks">' +
        [['待', 'まつ matsu', 'wait', 'purple'], ['持', 'もつ motsu', 'hold', 'amber'], ['特', 'とく toku', 'special', 'blue'], ['未', 'み mi', 'not yet · 上の横線が短い', 'green'], ['末', 'すえ sue', 'end · 上の横線が長い', 'red']].map(function (l, k) {
          return '<div class="jn3-a-lk ' + l[3] + '" id="jn3-a-d3-l' + k + '"><b>' + l[0] + '</b><small>' + l[1] + '</small><em>' + l[2] + '</em></div>';
        }).join('') + '</div><div class="jn3-a-note">待 には 彳 (going)、持 には 扌 (hand)、特 には 牛 (cow) がある。左側が手がかり</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d3-wk', 24, 78, '<div class="hd">毎週のサイクル · ' + KJ_WEEK + ' kanji × ' + KJ_WEEKS + ' weeks</div><div class="jn3-a-wk">' + KJ_WK.map(function (d, k) {
        return '<div class="' + d[2] + '" id="jn3-a-d3-w' + k + '"><i>' + d[0] + '</i><span>' + d[1] + '</span></div>';
      }).join('') + '</div><div class="jn3-a-note">間隔をあけた復習そのものについては「学び方を学ぶ › 間隔反復」を参照</div>', { w: 752, cls: 'card gray hidden' }) +
      I('jn3-a-d3-wb', 24, 262, '<div class="hd">' + KJ_WEEKS + ' 週間で差を埋める</div><div class="jn3-a-wb">' + kjRange.map(function (w) {
        return '<i id="jn3-a-d3-g' + w + '">' + (w + 1) + '</i>';
      }).join('') + '</div><div class="jn3-a-wbl" id="jn3-a-d3-wbl"></div>', { w: 752, cls: 'card amber hidden' }) +
      moral('jn3-a-d3-moral', '部分を読み、単語で覚え、予定どおりに復習する'),
    steps: [
      { line: kjAt('# 漢字', '- 公式の', '- 対策用リスト'), say: 'JLPT には、もう<b>公式の漢字リストはありません</b>。対策用リストでは、N3 は合計で約 <b>' + KJ_GOAL + '</b> 字とされることが多いです。', run: function (a) {
        a.text('jn3-a-d3-st', J(['漢字', 'かんじ', 'kanji', 'Chinese characters']));
        kjBars(a, false);
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-bars jn3-a-d3-plan');
      }, wait: 4200 },
      { line: kjAt('- 対策用リスト', '- 25 new kanji'), say: '約 ' + KJ_KNOWN + ' 字（N4）を知っているなら、差は <b>' + KJ_GAP + '</b> 字です。週 ' + KJ_WEEK + ' 字のペースなら <b>' + KJ_WEEKS + ' 週間</b>。', run: function (a) {
        a.text('jn3-a-d3-st', J(['目標', 'もくひょう', 'mokuhyō', 'the target']));
        kjBars(a, true);
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-bars jn3-a-d3-plan');
        a.flash('jn3-a-d3-plan');
      }, wait: 4400 },
      { line: kjAt('# 意味を表す部分', '氵 water', '言 words', '扌 hand'), say: 'ほとんどの漢字は部分から成り立っています。<b>意味を表す部分</b>（部首）が、水、言葉、手のように話題を示します。', run: function (a) {
        a.text('jn3-a-d3-st', J(['部首', 'ぶしゅ', 'bushu', 'radical · meaning part']));
        KJ_R.forEach(function (r, k) { a.rm('jn3-a-d3-r' + k, 'jn3-a-on'); });
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-rad');
        KJ_R.forEach(function (r, k) { a.later(300 + k * 600, function () { a.add('jn3-a-d3-r' + k, 'jn3-a-on'); }); });
      }, wait: 4600 },
      { line: kjAt('# 音を表す部分', '交 コウ'), say: '別の部分が<b>音</b>のヒントになることもよくあります。交 を含む漢字は多くが<b>コウ</b>と読みます：学校、効果、郊外。', run: function (a) {
        a.text('jn3-a-d3-st', J(['音を表す部分', 'おとをあらわすぶぶん', 'oto o arawasu bubun', 'the sound part']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-snd');
        a.add('jn3-a-d3-p0', 'jn3-a-on'); a.rm('jn3-a-d3-p1', 'jn3-a-on');
      }, wait: 4200 },
      { line: kjAt('寺 ジ ji'), say: 'ただし、これは<b>ヒントであってルールではありません</b>：時 と 持 は ジ ですが、待 は タイ、特 は トク です。そして 持 = 扌（手）+ 寺（音）です。', run: function (a) {
        a.text('jn3-a-d3-st', J(['例外もある', 'れいがいもある', 'reigai mo aru', 'there are exceptions']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-snd jn3-a-d3-mix');
        a.add('jn3-a-d3-p1', 'jn3-a-on'); a.rm('jn3-a-d3-p0', 'jn3-a-on');
        a.later(600, function () { a.flash('jn3-a-d3-p1m2', 'shake'); a.flash('jn3-a-d3-p1m3', 'shake'); });
      }, wait: 4800 },
      { line: kjAt('# 2 種類の読み方', '音読み', '訓読み'), say: '漢字には<b>音</b>読み（中国語由来で、熟語で使う）と<b>訓</b>読み（日本固有の読みで、送り仮名を伴うことが多い）があります。', run: function (a) {
        a.text('jn3-a-d3-st', J(['音読みと訓読み', 'おんよみとくんよみ', 'on’yomi to kun’yomi', 'two kinds of reading']));
        a.text('jn3-a-d3-sn', J(['バスに乗る前に、乗車券を買ってください。', 'バスにのるまえに、じょうしゃけんをかってください。', 'basu ni noru mae ni, jōshaken o katte kudasai', '“Please buy a ticket before you get on the bus.”']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-rd');
      }, wait: 4200 },
      { line: kjAt('- 漢字単体ではなく'), say: 'だから、漢字単体ではなく<b>単語</b>で覚えましょう。1 つの文で 乗 の 2 つの読みが見られ、どちらの読みかは文脈が教えてくれます。', run: function (a) {
        a.text('jn3-a-d3-st', J(['言葉で覚える', 'ことばでおぼえる', 'kotoba de oboeru', 'learn through words']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-rd jn3-a-d3-sn');
        a.later(500, function () { a.flash('jn3-a-d3-sn'); });
      }, wait: 4400 },
      { line: kjAt('# 似ている漢字', '待 wait', '未 not yet'), say: '似ている漢字は試験でのミスの大きな原因です。<b>一緒に</b>学び、違う部分を言えるようにしましょう。', run: function (a) {
        a.text('jn3-a-d3-st', J(['似ている漢字', 'にているかんじ', 'nite iru kanji', 'look-alike kanji']));
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-lk');
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(300 + k * 250, function () { a.flash('jn3-a-d3-l' + k); }); });
      }, wait: 4400 },
      { line: kjAt('# 毎週のサイクル', '- 25 new kanji', '- 同じ日に', '- 復習は'), say: '<b>毎週のサイクル</b>に組み込みましょう：単語で覚え、文の中で読み、1 日目、3 日目、7 日目に復習します。', run: function (a) {
        a.text('jn3-a-d3-st', J(['毎週の流れ', 'まいしゅうのながれ', 'maishū no nagare', 'the weekly loop']));
        KJ_WK.forEach(function (d, k) { a.rm('jn3-a-d3-w' + k, 'jn3-a-on'); });
        kjRange.forEach(function (w) { a.rm('jn3-a-d3-g' + w, 'jn3-a-on'); });
        a.text('jn3-a-d3-wbl', KJ_KNOWN + ' 字（既習）+ <b>0</b> 字（新出）');
        paint(a, KJ_ALL, 'jn3-a-d3-st jn3-a-d3-wk jn3-a-d3-wb');
        KJ_WK.forEach(function (d, k) { a.later(300 + k * 200, function () { a.add('jn3-a-d3-w' + k, 'jn3-a-on'); }); });
        kjRange.forEach(function (w) {
          a.later(1700 + w * 120, function () { a.add('jn3-a-d3-g' + w, 'jn3-a-on'); a.text('jn3-a-d3-wbl', KJ_KNOWN + ' 字（既習）+ <b>' + kjAfter(w) + '</b> 字（新出）= <b>' + (KJ_KNOWN + kjAfter(w)) + '</b>'); });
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
        ['と', '自然・自動的・習慣的な結果。道案内にも使う（右に曲がると、駅があります）。後に依頼、意志、誘いは来ない'],
        ['ば', '一般的、または仮定の条件。〜ばいい は助言を表す。〜ば〜ほど = 「〜すればするほど」'],
        ['たら', '一回きりの順序（「A が起きたら」）。依頼とも使える。文末が過去形だと発見を表す'],
        ['なら', '相手が出した話題を受ける。B が A より先に起きてもよい。「X なら…」の意味もある（日本料理なら、すしが好きです）'],
        ['重なり', '日常の文の多くでは複数が使える。会話では たら が最も安全な選択']
      ],
      pitfalls: [
        'と の後に依頼：家に帰ると、連絡してください ✗ → 帰ったら ✓。',
        'B が先に必要なのに たら を使う：留学したら、お金をためたほうがいい ✗（「留学の前に」の意味の場合）→ 留学するなら ✓。',
        'い形容詞の ば の形を間違える：安いば ✗ → 安ければ ✓。',
        'なら には文脈からの話題が必要なことを忘れる。唐突に使うと不自然に聞こえることがある。'
      ],
      uses: [
        '説明書き：このアプリを開くと、地図が出ます。',
        '助言：迷ったら、駅員さんに聞けばいいですよ。',
        'おすすめ：京都に行くなら、朝早く行くといいですよ。'
      ],
      interview: [
        { q: '友だちが「明日、山に登るんだ」と言いました。なら を使って助言してください。', a: '「山に登るなら、雨具を持って行ったほうがいいよ。」 なら は相手の話題を受けており、荷造りは登山の前に来ます。' },
        { q: '「ドアを開けたら、猫がいた」が条件の話ではないのはなぜですか？', a: 'たら + 過去の結果は発見を表すからです：“When I opened the door, there was a cat.”' }
      ]
    },

    'n3-passive-causative': {
      facts: [
        ['受身の形', 'う-verb：あ段 + れる（書かれる）、る-verb：られる、する → される、来る → 来られる（こられる）'],
        ['迷惑の受身', '自動詞にも使い（雨に降られる、泣かれる）、話し手が影響を受けたことを表す'],
        ['使役の形', 'う-verb：あ段 + せる（書かせる）、る-verb：させる、する → させる、来る → 来させる（こさせる）'],
        ['使役受身', 'させられる。す で終わらない う-verb の短い形：書かされる、飲まされる。す で終わる動詞：話させられる'],
        ['〜させてください / 〜させていただく', '許可を丁寧に求めたり、許可について述べたりする（休ませてください）']
      ],
      pitfalls: [
        '受身で動作主を が で示す：先生がほめられた だと、ほめられたのは先生という意味になる。',
        '本人が望んでいないのに使役を「許可」の意味で使う。その場合は「強制」の意味になる。',
        '可能形と受身形を混同する：食べられる はどちらにもなり、文脈で決まる。',
        'ビジネスで させていただく を使いすぎる：許可が関係しない場面では堅苦しく聞こえることがある。'
      ],
      uses: [
        '苦情や不運の話：電車で足を踏まれた。',
        '職場で許可を求める：この資料、コピーさせていただけますか。',
        '子どものころの話：子どものころ、毎日ピアノを練習させられた。'
      ],
      interview: [
        { q: '「弟は母に部屋を掃除させられた」で、掃除をしたのは誰ですか？', a: '弟が掃除をし、母がさせました。使役受身：主語が、不本意ながら動作をします。' },
        { q: 'これを丁寧にしてください：「明日、休みたいです。」', a: '「明日、休ませていただけないでしょうか。」 または、もっと簡単に 「明日、休ませてください。」' }
      ]
    },

    'n3-kanji': {
      facts: [
        ['公式リストはない', '2010 年の改定以降、JLPT は漢字や語彙のリストを公表していない。対策本の字数は推定値'],
        ['N3 は約 650 字', '対策用リストでよく引用される数字（N5〜N3 の累計）。ルールではなく、おおよその目標として扱う'],
        ['形声文字', '漢字の多くは、意味を表す部分と音を表す部分の組み合わせ（持 = 扌 + 寺）'],
        ['音読み / 訓読み', '音読みは中国語由来で熟語に現れる。訓読みは日本固有の読みで、送り仮名を伴うことが多い'],
        ['別の角度', '間隔反復は「学び方を学ぶ」で扱う。このレッスンは漢字の成り立ちと読み方に焦点を当てる']
      ],
      pitfalls: [
        '単語なしで漢字だけを覚える：乗 は覚えていても 乗車 がわからない。',
        '音を表す部分をうのみにする：待 は タイ であって ジ ではない。',
        '送り仮名を無視する：上がる と 上げる では意味が変わる。',
        '漢字を認識できるだけで満足する：N3 では単語に合う正しい漢字を選ぶ問題も出る。'
      ],
      uses: [
        '読解文中の知らない単語の意味を部首から推測する。',
        '駅や店の表示：乗車口、出口、禁止。',
        '日本語入力：読みがわかれば、候補一覧から正しい漢字を選べる。'
      ],
      interview: [
        { q: '文章の中で 洗面所 を見かけました。何が推測できますか？', a: '洗 には 氵（水）があり、「洗う」の意味です。所 = 場所。洗うための場所、つまり洗面所です。' },
        { q: '差を計画する：約 300 字を知っていて、約 650 字を目指しています。週 25 字なら、どのくらいかかりますか？', a: '650 − 300 = 350、350 ÷ 25 = 14 週間、さらに復習の時間。' }
      ]
    }
  });
})();

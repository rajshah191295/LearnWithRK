/* Japanese Onomatopoeia track: Intermediate lessons (level 'mid'): the glue words that put onomatopoeia in a
 * sentence, feeling words on a mood map, and weather words.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by a Japanese key (`at` throws if missing).
 * Every step paints its full end state. Every Japanese sentence is original; people are fictional.
 * CSS: intermediate.css (+ shared pieces in core.css). Every class and id starts with onm-. */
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
  var S = [];

  /* ======================= 4. Glue words ======================= */
  var glCode = [
    '# つなぎ方 · five kinds of glue',
    '〜と + verb · how it happens',
    '  雪がふわふわと舞う。(と often optional with ABAB)',
    '  ABっ forms need と: ちらっと見る',
    '〜する · an action or a feeling',
    '  面接の前はどきどきする。',
    '〜だ・です · a state, at the end',
    '  お腹がぺこぺこだ。',
    '〜の / 〜した + noun · describes a thing',
    '  ふわふわのパンケーキ · ざらざらした手',
    '〜に + なる / verb · the result',
    '  雨でびしょびしょになった。',
    '',
    '# まとめ',
    '- 同じ言葉、違うのり · same word, different glue'
  ];
  var glAt = finder(glCode, 'glue');
  /* [pieces, index of the onomatopoeia, index of the glue, reading, english, summary row] */
  var GL = [
    [['雪が', 'ふわふわ', 'と', '舞う。'], 1, 2, 'yuki ga fuwa-fuwa to mau', '“Snow drifts down softly.”', 0],
    [['時計を', 'ちらっ', 'と', '見た。'], 1, 2, 'tokei o chiratto mita', '“I glanced at the clock.”', 1],
    [['面接の前は', 'どきどき', 'する。'], 1, 2, 'mensetsu no mae wa doki-doki suru', '“Before an interview, my heart pounds.”', 2],
    [['お腹が', 'ぺこぺこ', 'だ。'], 1, 2, 'onaka ga peko-peko da', '“I’m starving.”', 3],
    [['ふわふわ', 'の', 'パンケーキ'], 0, 1, 'fuwa-fuwa no pankēki', '“fluffy pancakes”', 4],
    [['ざらざら', 'した', '手'], 0, 1, 'zara-zara shita te', '“rough hands”', 5],
    [['雨で', 'びしょびしょ', 'に', 'なった。'], 1, 2, 'ame de bisho-bisho ni natta', '“I got soaked in the rain.”', 6]
  ];
  if (GL.length !== 7) throw new Error('glue: form data');
  GL.forEach(function (g) { if (g[0].length > 4 || g[1] === g[2]) throw new Error('glue: pieces'); });
  /* every example appears in the notes */
  ['ふわふわと舞う', 'ちらっと見る', 'どきどきする', 'ぺこぺこだ', 'ふわふわのパンケーキ', 'ざらざらした手', 'びしょびしょになった'].forEach(function (t) { glAt(t); });
  var GL_SUM = [['と', 'how it happens'], ['っと', 'ABっ forms always take と'], ['する', 'an action or a feeling'], ['だ', 'a state, at the end'],
    ['の', 'before a noun'], ['した', 'before a noun: “that is …”'], ['に', 'the result: に + なる']];
  var GL_X = [60, 230, 400, 570], GL_Y = 96, GL_Y0 = 186;
  var GL_HUB = [['と', 290, 110], ['する', 470, 110], ['だ', 230, 220], ['の', 530, 220], ['に', 380, 290]];
  var glAll = ['onm-b1-rl', 'onm-b1-ex', 'onm-b1-sm', 'onm-b1-hc', 'onm-b1-moral'].concat([0, 1, 2, 3].map(function (k) { return 'onm-b1-p' + k; }))
    .concat(GL_HUB.map(function (h, k) { return 'onm-b1-h' + k; }));
  var glForm = function (a, k) {
    var g = GL[k], on = ['onm-b1-rl', 'onm-b1-ex', 'onm-b1-sm'];
    [0, 1, 2, 3].forEach(function (j) {
      var id = 'onm-b1-p' + j;
      a.rm(id, 'onm-glue onm-word');
      if (j >= g[0].length) return;
      on.push(id);
      a.text(id, g[0][j]);
      if (j === g[1]) a.add(id, 'onm-word');
      if (j === g[2]) a.add(id, 'onm-glue');
      a.move(id, GL_X[j], GL_Y0);
      a.later(150 + j * 220, function () { a.move(id, GL_X[j], GL_Y); });
    });
    a.text('onm-b1-ex', jp(g[0].join(''), g[3], g[4]));
    GL_SUM.forEach(function (r, j) { if (j <= g[5]) a.add('onm-b1-s' + j, 'onm-on'); else a.rm('onm-b1-s' + j, 'onm-on'); });
    return on.join(' ');
  };
  S.push({
    level: 'mid', id: 'onm-glue', title: 'Glue Words: と, する, だ, の, に', pillar: 'Grammar', file: 'glue.md',
    tag: 'An onomatopoeia needs <b>glue</b> to join a sentence: と for how, する for an action, だ for a state, の for a thing, に for a result.',
    code: glCode.join('\n'),
    html:
      I('onm-b1-hc', 330, 190, 'ふわふわ<small>fuwa-fuwa</small>', { w: 140, cls: 'onm-tok onm-pc purple hidden' }) +
      GL_HUB.map(function (h, k) { return I('onm-b1-h' + k, h[1], h[2], h[0], { w: 80, cls: 'onm-tok onm-pc red hidden' }); }).join('') +
      I('onm-b1-rl', 40, 150, '', { w: 720, h: 4, cls: 'onm-rail hidden' }) +
      [0, 1, 2, 3].map(function (k) { return I('onm-b1-p' + k, GL_X[k], GL_Y, '', { w: 150, cls: 'onm-tok onm-pc gray hidden' }); }).join('') +
      I('onm-b1-ex', 40, 166, '', { w: 720, cls: 'card gray onm-ex hidden' }) +
      I('onm-b1-sm', 40, 250, '<div class="hd">the glue and its job</div><div class="onm-sum">' + GL_SUM.map(function (r, k) {
        return '<div id="onm-b1-s' + k + '"><b>' + r[0] + '</b>' + r[1] + '</div>';
      }).join('') + '</div>', { w: 720, cls: 'card red hidden' }) +
      moral('onm-b1-moral', 'Same word, different glue: と, する, だ, の, に'),
    steps: [
      { line: glAt('つなぎ方'), say: 'An onomatopoeia rarely stands alone. It joins a sentence with <b>glue</b>: と, する, だ, の or に.', run: function (a) {
        paint(a, glAll, 'onm-b1-hc ' + GL_HUB.map(function (h, k) { return 'onm-b1-h' + k; }).join(' '));
        GL_HUB.forEach(function (h, k) { a.later(200 + k * 200, function () { a.flash('onm-b1-h' + k); }); });
      }, wait: 3600 },
      { line: glAt('〜と +', 'ふわふわと舞う'), say: '<b>と + verb</b> says <b>how</b> it happens. With ABAB words the と is often dropped: ふわふわ舞う is fine too.', run: function (a) {
        paint(a, glAll, glForm(a, 0));
      }, wait: 4000 },
      { line: glAt('ちらっと見る'), say: 'ABっ words, the quick ones, <b>keep their と</b>: ちらっと見た, “I glanced”.', run: function (a) {
        paint(a, glAll, glForm(a, 1));
      }, wait: 3800 },
      { line: glAt('〜する', 'どきどきする'), say: '<b>する</b> turns the word into a verb: an action or a feeling. どきどきする, “my heart pounds”.', run: function (a) {
        paint(a, glAll, glForm(a, 2));
      }, wait: 3800 },
      { line: glAt('〜だ・です', 'ぺこぺこだ'), say: '<b>だ</b> or <b>です</b> at the end states how something <b>is</b>: お腹がぺこぺこだ, “I’m starving”.', run: function (a) {
        paint(a, glAll, glForm(a, 3));
      }, wait: 3800 },
      { line: glAt('〜の / 〜した', 'ふわふわのパンケーキ'), say: 'Before a noun, use <b>の</b>: ふわふわのパンケーキ, “fluffy pancakes”.', run: function (a) {
        paint(a, glAll, glForm(a, 4));
      }, wait: 3600 },
      { line: glAt('〜の / 〜した', 'ざらざらした手'), say: 'Or use <b>した</b> before a noun: ざらざらした手, “rough hands”. Many words take both.', run: function (a) {
        paint(a, glAll, glForm(a, 5));
      }, wait: 3800 },
      { line: glAt('〜に + なる', 'びしょびしょになった'), say: '<b>に</b> marks the <b>result</b>: びしょびしょになった, “I ended up soaked”.', run: function (a) {
        paint(a, glAll, glForm(a, 6));
      }, wait: 3800 },
      { line: glAt('まとめ', '同じ言葉'), say: 'So learn each word with its <b>glue</b>. The same word changes its job when the glue changes.', run: function (a) {
        paint(a, glAll, glForm(a, 6) + ' onm-b1-moral');
        a.hide('onm-b1-ex');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Feelings on a mood map ======================= */
  var fmCode = [
    '# 気持ち · feelings on a map',
    '→ pleasant · ← unpleasant · ↑ excited · ↓ calm',
    '',
    'わくわく · excited, looking forward',
    'うきうき · cheerful, light-hearted',
    'どきどき · heart pounding: nervous OR thrilled',
    'いらいら · irritated',
    'はらはら · anxious, watching someone',
    'そわそわ · restless, can’t sit still',
    'もやもや · a vague, unsettled feeling',
    'がっかり · disappointed',
    'ほっと · relieved',
    'すっきり · refreshed, clear',
    '',
    '# 文法 · grammar',
    '- ほとんど〜する · almost all take する: いらいらする, ほっとする',
    '',
    '# まとめ',
    '- 場所で覚える · learn them by place on the map'
  ];
  var fmAt = finder(fmCode, 'feelings');
  /* [word, reading, gloss, pleasant 0-100, excited 0-100, tone, example, reading, english] */
  var FM = [
    ['わくわく', 'waku-waku', '“excited, looking forward”', 85, 80, 'green', '明日から旅行なので、わくわくしている。', 'ashita kara ryokō na node, waku-waku shite iru', '“My trip starts tomorrow, so I’m excited.”'],
    ['うきうき', 'uki-uki', '“cheerful, light-hearted”', 78, 60, 'green', '金曜日の夜は気分がうきうきする。', 'kin’yōbi no yoru wa kibun ga uki-uki suru', '“Friday night puts me in a cheerful mood.”'],
    ['どきどき', 'doki-doki', '“heart pounding”', 50, 90, 'amber', '発表の前は、いつもどきどきする。', 'happyō no mae wa, itsumo doki-doki suru', '“Before a talk, my heart always races.”'],
    ['いらいら', 'ira-ira', '“irritated”', 12, 76, 'red', '電車が遅れて、いらいらした。', 'densha ga okurete, ira-ira shita', '“The train was late and I got irritated.”'],
    ['はらはら', 'hara-hara', '“anxious, watching”', 30, 96, 'red', '弟の自転車の練習をはらはらしながら見ていた。', 'otōto no jitensha no renshū o hara-hara shinagara mite ita', '“I watched my brother learn to ride, my heart in my mouth.”'],
    ['そわそわ', 'sowa-sowa', '“restless”', 36, 64, 'amber', '結果を待って、朝からそわそわしている。', 'kekka o matte, asa kara sowa-sowa shite iru', '“Waiting for the results, I’ve been restless all morning.”'],
    ['もやもや', 'moya-moya', '“vague, unsettled”', 24, 36, 'purple', '説明がはっきりしなくて、もやもやする。', 'setsumei ga hakkiri shinakute, moya-moya suru', '“The explanation was unclear, and it still bugs me.”'],
    ['がっかり', 'gakkari', '“disappointed”', 12, 16, 'purple', '楽しみにしていた店が休みで、がっかりした。', 'tanoshimi ni shite ita mise ga yasumi de, gakkari shita', '“The shop I looked forward to was closed. What a letdown.”'],
    ['ほっと', 'hotto', '“relieved”', 72, 14, 'blue', '子どもが無事に帰ってきて、ほっとした。', 'kodomo ga buji ni kaette kite, hotto shita', '“The kids got home safely, and I was relieved.”'],
    ['すっきり', 'sukkiri', '“refreshed, clear”', 88, 28, 'blue', '部屋を片付けたら、気分がすっきりした。', 'heya o katazuketara, kibun ga sukkiri shita', '“After tidying my room, I felt refreshed.”']
  ];
  if (FM.length !== 10) throw new Error('feelings: word data');
  FM.forEach(function (f) {
    fmAt(f[0] + ' · ');
    if (f[3] < 0 || f[3] > 100 || f[4] < 0 || f[4] > 100) throw new Error('feelings: position out of range');
    /* the map agrees with the word: pleasant words on the right, unpleasant on the left */
    if ((f[5] === 'green' || f[5] === 'blue') !== (f[3] > 50)) throw new Error('feelings: tone and side disagree for ' + f[1]);
  });
  var FM_MX = 40, FM_MY = 56, FM_MW = 470, FM_MH = 336;
  var fmPos = function (f) { return [FM_MX + 14 + f[3] * (FM_MW - 120) / 100, FM_MY + FM_MH - 52 - f[4] * (FM_MH - 80) / 100]; };
  var fmAll = ['onm-b2-map', 'onm-b2-ax0', 'onm-b2-ax1', 'onm-b2-ax2', 'onm-b2-ax3', 'onm-b2-sd', 'onm-b2-gr', 'onm-b2-moral'].concat(FM.map(function (f, k) { return 'onm-b2-w' + k; }));
  var FM_FRAME = 'onm-b2-map onm-b2-ax0 onm-b2-ax1 onm-b2-ax2 onm-b2-ax3';
  /* show words 0..n-1 on the map and word `cur` in the side card */
  var fmShow = function (a, n, cur) {
    var on = [FM_FRAME];
    FM.forEach(function (f, k) {
      a.rm('onm-b2-w' + k, 'onm-on onm-showsuru');
      if (k < n) on.push('onm-b2-w' + k);
    });
    if (cur >= 0) {
      var f = FM[cur];
      a.text('onm-b2-sd', '<div class="hd">' + f[1] + '</div>' + jp(f[0], '', f[2]) + '<div class="onm-exj">' + f[6] + '</div><div class="onm-exr">' + f[7] + '</div><div class="onm-exe">' + f[8] + '</div>');
      tone(a, 'onm-b2-sd', f[5]);
      a.add('onm-b2-w' + cur, 'onm-on');
      a.flash('onm-b2-w' + cur);
      on.push('onm-b2-sd');
    }
    return on.join(' ');
  };
  var fmStep = function (line, say, n, cur, extra) {
    return { line: line, say: say, run: function (a) {
      var on = fmShow(a, n, cur);
      if (extra) a.add('onm-b2-w' + extra, 'onm-on');
      paint(a, fmAll, on);
    }, wait: 4200 };
  };
  S.push({
    level: 'mid', id: 'onm-feelings', title: 'Feelings on a Map: わくわく to がっかり', pillar: 'Feelings', file: 'feelings.md',
    tag: 'Place feeling words on a map: <b>pleasant or not</b>, and <b>excited or calm</b>. Position makes them easy to keep apart.',
    code: fmCode.join('\n'),
    html:
      I('onm-b2-map', FM_MX, FM_MY, '', { w: FM_MW, h: FM_MH, cls: 'onm-map hidden' }) +
      I('onm-b2-ax0', FM_MX + FM_MW - 110, FM_MY + FM_MH / 2 + 6, 'pleasant →', { w: 100, cls: 'onm-ax hidden' }) +
      I('onm-b2-ax1', FM_MX + 14, FM_MY + FM_MH / 2 + 6, '← unpleasant', { w: 110, cls: 'onm-ax hidden' }) +
      I('onm-b2-ax2', FM_MX + FM_MW / 2 + 8, FM_MY + 8, '↑ excited', { w: 90, cls: 'onm-ax hidden' }) +
      I('onm-b2-ax3', FM_MX + FM_MW / 2 + 8, FM_MY + FM_MH - 24, '↓ calm', { w: 90, cls: 'onm-ax hidden' }) +
      FM.map(function (f, k) {
        var p = fmPos(f);
        return I('onm-b2-w' + k, p[0], p[1], f[0] + '<span class="onm-suru">+する</span>', { cls: 'onm-tok ' + f[5] + ' hidden' });
      }).join('') +
      I('onm-b2-sd', 528, 56, '', { w: 252, cls: 'card onm-side gray hidden' }) +
      I('onm-b2-gr', 528, 56, '<div class="hd">Grammar</div>' + jp('いらいらする', 'ira-ira suru', '“be irritated”') + '<br>' + jp('ほっとする', 'hotto suru', '“be relieved”') + '<br>' +
        jp('がっかりする', 'gakkari suru', '“be disappointed”') + '<div class="onm-sub" style="margin-top:8px">Feeling words take する almost every time. Use した for the past: ほっとした.</div>', { w: 252, cls: 'card red hidden' }) +
      moral('onm-b2-moral', 'Learn feelings by place: pleasant or not, excited or calm'),
    steps: [
      { line: fmAt('気持ち', '→'), say: 'Draw two lines: <b>pleasant</b> to the right, unpleasant to the left; <b>excited</b> at the top, calm at the bottom.', run: function (a) {
        paint(a, fmAll, fmShow(a, 0, -1));
      }, wait: 3600 },
      fmStep(fmAt('わくわく · ', 'うきうき · '), 'Top right: <b>わくわく</b> is excited about what is coming; <b>うきうき</b> is lighter, a cheerful mood.', 2, 0, 1),
      fmStep(fmAt('どきどき · '), '<b>どきどき</b> sits in the middle at the top: a racing heart, from nerves <b>or</b> from a thrill.', 3, 2),
      fmStep(fmAt('いらいら · ', 'はらはら · '), 'Top left: <b>いらいら</b> is irritation; <b>はらはら</b> is anxiety while you watch someone else.', 5, 3, 4),
      fmStep(fmAt('そわそわ · '), '<b>そわそわ</b> is restless: you cannot sit still while you wait.', 6, 5),
      fmStep(fmAt('もやもや · ', 'がっかり · '), 'Bottom left: <b>もやもや</b> is a vague feeling that something is not right; <b>がっかり</b> is disappointment.', 8, 6, 7),
      fmStep(fmAt('ほっと · ', 'すっきり · '), 'Bottom right: <b>ほっと</b> is relief after worry; <b>すっきり</b> is fresh and clear, a weight gone.', 10, 8, 9),
      { line: fmAt('文法', 'ほとんど'), say: 'Grammar is easy: feeling words take <b>する</b>. いらいらする, ほっとする, and した for the past.', run: function (a) {
        var on = fmShow(a, 10, -1);
        FM.forEach(function (f, k) { a.add('onm-b2-w' + k, 'onm-showsuru'); });
        paint(a, fmAll, on + ' onm-b2-gr');
      }, wait: 4000 },
      { line: fmAt('まとめ', '場所で'), say: 'Keep the map in your head: each feeling has a <b>place</b>, so similar words stop blurring together.', run: function (a) {
        paint(a, fmAll, fmShow(a, 10, -1) + ' onm-b2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Weather words ======================= */
  var wtCode = [
    '# 雨 · rain, from light to heavy',
    'ぽつぽつ · the first few drops',
    'ぱらぱら · a light sprinkle, on and off',
    'しとしと · gentle, quiet and steady',
    'ザーザー · pouring',
    '',
    '# 風 · wind',
    'そよそよ (a soft breeze) · ビュービュー (howling)',
    '# 日差し · sun',
    'ぽかぽか (warm, pleasant) · じりじり (scorching)',
    '# 空気 · air',
    'じめじめ (humid; 梅雨 the rainy season) · からっと (dry, clear)',
    '# 雪 · snow',
    'しんしん (falling silently) · ちらちら (a few flakes)',
    '',
    '# まとめ',
    '- 強さで並べる · line them up by strength'
  ];
  var wtAt = finder(wtCode, 'weather');
  /* rain: [word, reading, gloss, strength 0-100, level class, example, reading, english] */
  var WR = [
    ['ぽつぽつ', 'potsu-potsu', '“the first few drops”', 15, 'onm-lv1', '雨がぽつぽつ降ってきた。', 'ame ga potsu-potsu futte kita', '“It has started to spit with rain.”'],
    ['ぱらぱら', 'para-para', '“a light sprinkle”', 30, 'onm-lv2', '午後は雨がぱらぱら降るでしょう。', 'gogo wa ame ga para-para furu deshō', '“Light, scattered showers this afternoon.”'],
    ['しとしと', 'shito-shito', '“gentle and steady”', 42, 'onm-lv3', '朝から雨がしとしと降っている。', 'asa kara ame ga shito-shito futte iru', '“A soft rain has been falling since morning.”'],
    ['ザーザー', 'zā-zā', '“pouring”', 95, 'onm-lv4', '急に雨がザーザー降りだした。', 'kyū ni ame ga zā-zā furidashita', '“Suddenly it started pouring.”']
  ];
  if (WR.length !== 4) throw new Error('weather: rain data');
  WR.forEach(function (r, k) { wtAt(r[0] + ' · '); if (k && r[3] <= WR[k - 1][3]) throw new Error('weather: rain must get stronger'); });
  /* other scenes: [key, window classes, word card html parts, example, reading, english, note key] */
  var WO = {
    wind: ['onm-wind onm-strong', ['そよそよ', 'soyo-soyo', '“a soft breeze”'], ['ビュービュー', 'byū-byū', '“howling wind”'], '外は風がビュービュー吹いている。', 'soto wa kaze ga byū-byū fuite iru', '“The wind is howling outside.”'],
    sun: ['onm-sunny onm-hot', ['ぽかぽか', 'poka-poka', '“warm and pleasant”'], ['じりじり', 'jiri-jiri', '“scorching”'], '真昼の太陽がじりじり照りつける。', 'mahiru no taiyō ga jiri-jiri teritsukeru', '“The noon sun beats down.”'],
    air: ['onm-humid', ['じめじめ', 'jime-jime', '“humid, damp”'], ['からっと', 'karatto', '“dry and clear”'], '梅雨の間は、部屋がじめじめする。', 'tsuyu no aida wa, heya ga jime-jime suru', '“During the rainy season, rooms feel damp.”'],
    snow: ['onm-night onm-snow', ['しんしん', 'shin-shin', '“falling silently”'], ['ちらちら', 'chira-chira', '“a few flakes”'], '夜の間に雪がしんしんと降り積もった。', 'yoru no aida ni yuki ga shin-shin to furitsumotta', '“Snow fell silently and piled up overnight.”']
  };
  var WIN_CLS = 'onm-rain onm-lv1 onm-lv2 onm-lv3 onm-lv4 onm-wind onm-strong onm-sunny onm-hot onm-humid onm-night onm-snow onm-light';
  /* fixed drop / flake / gust layout (left px, delay s) so the picture is the same on every visit */
  var DROPS = [], FLAKES = [], GUSTS = [];
  for (var d = 0; d < 24; d++) DROPS.push([12 + (d * 53) % 300, ((d * 37) % 100) / 100]);
  for (var f = 0; f < 24; f++) FLAKES.push([10 + (f * 61) % 300, ((f * 29) % 100) / 25, 3 + (f % 4)]);
  for (var g = 0; g < 5; g++) GUSTS.push([30 + g * 44, g * 0.5, 60 + (g % 3) * 30]);
  var wtAll = ['onm-b3-win', 'onm-b3-wd', 'onm-b3-ld', 'onm-b3-fc', 'onm-b3-moral'];
  var wtWin = function (a, cls) { a.rm('onm-b3-win', WIN_CLS); a.add('onm-b3-win', cls); };
  var wtMeter = function (a, v) { a.css('onm-b3-bar', '--v', v + '%'); };
  var wtRain = function (a, k) {
    var r = WR[k];
    wtWin(a, 'onm-rain ' + r[4]);
    a.text('onm-b3-wd', '<div class="hd">rain · how strong?</div>' + jp(r[0], r[1], r[2]) +
      '<div class="onm-bar blue" style="margin-top:8px"><i id="onm-b3-bar"></i></div><div class="onm-ex" style="margin-top:8px">' + jp(r[5], r[6], r[7]) + '</div>');
    wtMeter(a, 0);
    a.later(300, function () { wtMeter(a, r[3]); });
    WR.forEach(function (x, j) { if (j === k) a.add('onm-b3-l' + j, 'onm-on'); else a.rm('onm-b3-l' + j, 'onm-on'); });
    return 'onm-b3-win onm-b3-wd onm-b3-ld';
  };
  var wtOther = function (a, key) {
    var o = WO[key];
    wtWin(a, o[0]);
    a.text('onm-b3-wd', '<div class="onm-cmp"><div>' + jp(o[1][0], o[1][1], o[1][2]) + '</div><div>' + jp(o[2][0], o[2][1], o[2][2]) + '</div></div>' +
      '<div class="onm-ex" style="margin-top:10px">' + jp(o[3], o[4], o[5]) + '</div>');
    return 'onm-b3-win onm-b3-wd';
  };
  S.push({
    level: 'mid', id: 'onm-weather', title: 'Rain, Wind, Sun and Snow', pillar: 'Nature', file: 'weather.md',
    tag: 'Weather words come in <b>ladders of strength</b>: from ぽつぽつ, the first drops, to ザーザー, pouring rain.',
    code: wtCode.join('\n'),
    html:
      I('onm-b3-win', 40, 60, DROPS.map(function (p) { return '<i class="onm-drop" style="left:' + p[0] + 'px;--dl:' + p[1] + 's"></i>'; }).join('') +
        FLAKES.map(function (p) { return '<i class="onm-flake" style="left:' + p[0] + 'px;--dl:' + p[1] + 's;--d:' + p[2] + 's"></i>'; }).join('') +
        GUSTS.map(function (p) { return '<i class="onm-gust" style="top:' + p[0] + 'px;width:' + p[2] + 'px;--dl:' + p[1] + 's"></i>'; }).join('') +
        '<i class="onm-sun"></i><i class="onm-haze"></i><i class="onm-ground"></i>', { w: 330, h: 300, cls: 'onm-win hidden' }) +
      I('onm-b3-wd', 400, 60, '', { w: 360, cls: 'card blue onm-ex hidden' }) +
      I('onm-b3-ld', 400, 270, '<div class="onm-ladder">' + WR.map(function (r, k) {
        return '<div id="onm-b3-l' + k + '"><b>' + r[0] + '</b>' + r[2] + '</div>';
      }).join('') + '</div>', { w: 360, cls: 'card gray hidden' }) +
      I('onm-b3-fc', 400, 60, '<div class="hd">tomorrow’s forecast, in your own words</div>' +
        jp('朝はしとしと、午後からザーザー。', 'asa wa shito-shito, gogo kara zā-zā', '“Soft rain in the morning, pouring from the afternoon.”') + '<br>' +
        jp('夜はからっと晴れるでしょう。', 'yoru wa karatto hareru deshō', '“Clear and dry by night.”'), { w: 360, cls: 'card green onm-ex hidden' }) +
      moral('onm-b3-moral', 'Line weather words up by strength, then pick the step you need'),
    steps: [
      { line: wtAt('雨 · ', 'ぽつぽつ · '), say: 'Rain starts: <b>ぽつぽつ</b>, a few drops you can count.', run: function (a) { paint(a, wtAll, wtRain(a, 0)); }, wait: 3600 },
      { line: wtAt('ぱらぱら · '), say: '<b>ぱらぱら</b> is a light sprinkle that comes and goes. You hear it in forecasts.', run: function (a) { paint(a, wtAll, wtRain(a, 1)); }, wait: 3800 },
      { line: wtAt('しとしと · '), say: '<b>しとしと</b> is soft, quiet and <b>steady</b>, the calm rain of a long grey day.', run: function (a) { paint(a, wtAll, wtRain(a, 2)); }, wait: 3800 },
      { line: wtAt('ザーザー · '), say: '<b>ザーザー</b> is pouring rain, loud on the roof. It is a sound word, so katakana is common.', run: function (a) { paint(a, wtAll, wtRain(a, 3)); }, wait: 4000 },
      { line: wtAt('風 · ', 'そよそよ'), say: 'Wind: <b>そよそよ</b> is a soft breeze; <b>ビュービュー</b> is a strong wind howling past.', run: function (a) {
        var on = wtOther(a, 'wind');
        a.rm('onm-b3-win', 'onm-strong');
        a.later(1200, function () { a.add('onm-b3-win', 'onm-strong'); });
        paint(a, wtAll, on);
      }, wait: 4000 },
      { line: wtAt('日差し', 'ぽかぽか'), say: 'Sun: <b>ぽかぽか</b> is warm and pleasant, like spring sun; <b>じりじり</b> is a slow, scorching heat.', run: function (a) {
        var on = wtOther(a, 'sun');
        a.rm('onm-b3-win', 'onm-hot');
        a.later(1200, function () { a.add('onm-b3-win', 'onm-hot'); });
        paint(a, wtAll, on);
      }, wait: 4000 },
      { line: wtAt('空気', 'じめじめ'), say: 'Air: <b>じめじめ</b> is humid and damp, typical of 梅雨 (tsuyu), the rainy season. <b>からっと</b> is dry and clear.', run: function (a) {
        paint(a, wtAll, wtOther(a, 'air'));
      }, wait: 4200 },
      { line: wtAt('雪 · ', 'しんしん'), say: 'Snow: <b>ちらちら</b> is a few flakes in the air; <b>しんしん</b> is snow falling silently, deep into the night.', run: function (a) {
        var on = wtOther(a, 'snow');
        a.add('onm-b3-win', 'onm-light');
        a.later(1200, function () { a.rm('onm-b3-win', 'onm-light'); });
        paint(a, wtAll, on);
      }, wait: 4200 },
      { line: wtAt('まとめ', '強さで'), say: 'Now describe a day: <b>pick the step</b> on each ladder. Soft rain in the morning, pouring later, clear at night.', run: function (a) {
        wtWin(a, 'onm-rain onm-lv3');
        a.later(1400, function () { wtWin(a, 'onm-rain onm-lv4'); });
        a.later(2800, function () { wtWin(a, 'onm-night'); });
        paint(a, wtAll, 'onm-b3-win onm-b3-fc onm-b3-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'onm-glue': {
      facts: [
        ['〜と', 'adverb: how something happens (ふわふわと, ちらっと); often optional after ABAB'],
        ['〜する', 'makes a verb: どきどきする, すっきりする'],
        ['〜だ・です', 'a state at the end of a sentence: ぺこぺこだ, ぴかぴかです'],
        ['〜の / 〜した', 'before a noun: ふわふわのパン, ざらざらした手'],
        ['〜に', 'a result: びしょびしょになる, くたくたに疲れる']
      ],
      pitfalls: [
        'Dropping と after ABっ words: ちらっ見る is wrong, ちらっと見る is right.',
        'Using な before a noun: say ふわふわのパン, not ふわふわなパン, in standard speech.',
        'Assuming every word takes every glue: dictionaries show which ones a word uses.'
      ],
      uses: [
        'Turning a word you know into a full sentence in conversation.',
        'Reading menus: ふわふわのオムレツ, とろとろの卵.'
      ],
      interview: [
        { q: 'When can you drop the と?', a: 'Often after ABAB words: にこにこ笑う and にこにこと笑う are both fine. Quick ABっ words keep it: ぱっと, ちらっと.' },
        { q: 'How do you say “fluffy bread” and “my stomach is empty”?', a: 'ふわふわのパン (の before a noun) and お腹がぺこぺこだ (だ for a state).' }
      ]
    },
    'onm-feelings': {
      facts: [
        ['わくわく', 'excited about something coming'],
        ['どきどき', 'a racing heart: nerves, fear or a crush'],
        ['はらはら', 'anxious while watching someone or something risky'],
        ['もやもや', 'a vague, unsettled feeling you cannot name'],
        ['ほっと', 'relief after worry: ほっとする']
      ],
      pitfalls: [
        'Using わくわく for nerves before an exam: that is どきどき.',
        'Using はらはら for your own risk: it is mostly for watching others.',
        'Forgetting the past tense with する: ほっとした, がっかりした.'
      ],
      uses: [
        'Small talk: 週末が楽しみで、わくわくしています。',
        'Explaining a problem politely at work: 少しもやもやしている点があります。'
      ],
      interview: [
        { q: 'What is the difference between わくわく and どきどき?', a: 'わくわく is happy excitement about what is coming. どきどき is a racing heart, from excitement or from nerves.' },
        { q: 'Your friend’s plane landed safely after a storm. Which word?', a: 'ほっとした: relief after worry.' }
      ]
    },
    'onm-weather': {
      facts: [
        ['ぽつぽつ', 'the first few drops of rain'],
        ['しとしと', 'gentle, steady, quiet rain'],
        ['ザーザー', 'pouring rain; also a downpour is 土砂降り (doshaburi)'],
        ['梅雨 tsuyu', 'the early-summer rainy season in most of Japan; じめじめ weather'],
        ['ぽかぽか', 'pleasantly warm, often used for spring sun']
      ],
      pitfalls: [
        'Using しとしと for a storm: it is soft and calm.',
        'Using ぽかぽか for a hot summer day: say じりじり or 暑い.',
        'Writing ザーザー only in hiragana and thinking it is wrong: both are seen.'
      ],
      uses: [
        'Chatting about the weather, the safest small talk in Japan.',
        'Understanding TV and app forecasts.'
      ],
      interview: [
        { q: 'Put these in order of strength: ザーザー, ぽつぽつ, しとしと.', a: 'ぽつぽつ (first drops) → しとしと (gentle and steady) → ザーザー (pouring).' },
        { q: 'How would you describe a humid rainy-season day?', a: 'じめじめしている: 梅雨でじめじめしていますね。' }
      ]
    }
  });
})();

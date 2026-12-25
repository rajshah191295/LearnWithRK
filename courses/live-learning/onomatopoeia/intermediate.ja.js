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
    '# つなぎ方 · 五つの「のり」',
    '〜と + 動詞 · どのように起こるか',
    '  雪がふわふわと舞う。（ABAB では と を省略できることが多い）',
    '  ABっ の形には と が必要：ちらっと見る',
    '〜する · 動作や気持ち',
    '  面接の前はどきどきする。',
    '〜だ・です · 文末で状態を表す',
    '  お腹がぺこぺこだ。',
    '〜の / 〜した + 名詞 · ものを説明する',
    '  ふわふわのパンケーキ · ざらざらした手',
    '〜に + なる / 動詞 · 結果',
    '  雨でびしょびしょになった。',
    '',
    '# まとめ',
    '- 同じ言葉、違うのり'
  ];
  var glAt = finder(glCode, 'glue');
  /* [pieces, index of the onomatopoeia, index of the glue, reading, english, summary row] */
  var GL = [
    [['雪が', 'ふわふわ', 'と', '舞う。'], 1, 2, 'yuki ga fuwa-fuwa to mau', '「雪がふわりと舞い落ちる。」', 0],
    [['時計を', 'ちらっ', 'と', '見た。'], 1, 2, 'tokei o chiratto mita', '「時計を一瞬見た。」', 1],
    [['面接の前は', 'どきどき', 'する。'], 1, 2, 'mensetsu no mae wa doki-doki suru', '「面接の前は胸が高鳴る。」', 2],
    [['お腹が', 'ぺこぺこ', 'だ。'], 1, 2, 'onaka ga peko-peko da', '「とてもお腹がすいた。」', 3],
    [['ふわふわ', 'の', 'パンケーキ'], 0, 1, 'fuwa-fuwa no pankēki', '「ふんわりしたパンケーキ」', 4],
    [['ざらざら', 'した', '手'], 0, 1, 'zara-zara shita te', '「荒れた手」', 5],
    [['雨で', 'びしょびしょ', 'に', 'なった。'], 1, 2, 'ame de bisho-bisho ni natta', '「雨でずぶぬれになった。」', 6]
  ];
  if (GL.length !== 7) throw new Error('glue: form data');
  GL.forEach(function (g) { if (g[0].length > 4 || g[1] === g[2]) throw new Error('glue: pieces'); });
  /* every example appears in the notes */
  ['ふわふわと舞う', 'ちらっと見る', 'どきどきする', 'ぺこぺこだ', 'ふわふわのパンケーキ', 'ざらざらした手', 'びしょびしょになった'].forEach(function (t) { glAt(t); });
  var GL_SUM = [['と', 'どのように起こるか'], ['っと', 'ABっ の形はいつも と をつける'], ['する', '動作や気持ち'], ['だ', '文末で状態を表す'],
    ['の', '名詞の前'], ['した', '名詞の前：「〜している」'], ['に', '結果：に + なる']];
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
    level: 'mid', id: 'onm-glue', title: 'つなぎの言葉：と・する・だ・の・に', pillar: '文法', file: 'glue.md',
    tag: 'オノマトペが文に入るには<b>のり</b>が必要です。どのようには と、動作は する、状態は だ、ものは の、結果は に。',
    code: glCode.join('\n'),
    html:
      I('onm-b1-hc', 330, 190, 'ふわふわ<small>fuwa-fuwa</small>', { w: 140, cls: 'onm-tok onm-pc purple hidden' }) +
      GL_HUB.map(function (h, k) { return I('onm-b1-h' + k, h[1], h[2], h[0], { w: 80, cls: 'onm-tok onm-pc red hidden' }); }).join('') +
      I('onm-b1-rl', 40, 150, '', { w: 720, h: 4, cls: 'onm-rail hidden' }) +
      [0, 1, 2, 3].map(function (k) { return I('onm-b1-p' + k, GL_X[k], GL_Y, '', { w: 150, cls: 'onm-tok onm-pc gray hidden' }); }).join('') +
      I('onm-b1-ex', 40, 166, '', { w: 720, cls: 'card gray onm-ex hidden' }) +
      I('onm-b1-sm', 40, 250, '<div class="hd">のりとその役目</div><div class="onm-sum">' + GL_SUM.map(function (r, k) {
        return '<div id="onm-b1-s' + k + '"><b>' + r[0] + '</b>' + r[1] + '</div>';
      }).join('') + '</div>', { w: 720, cls: 'card red hidden' }) +
      moral('onm-b1-moral', '同じ言葉、違うのり：と・する・だ・の・に'),
    steps: [
      { line: glAt('つなぎ方'), say: 'オノマトペはひとりでは立ちません。<b>のり</b>で文につながります。と、する、だ、の、に。', run: function (a) {
        paint(a, glAll, 'onm-b1-hc ' + GL_HUB.map(function (h, k) { return 'onm-b1-h' + k; }).join(' '));
        GL_HUB.forEach(function (h, k) { a.later(200 + k * 200, function () { a.flash('onm-b1-h' + k); }); });
      }, wait: 3600 },
      { line: glAt('〜と +', 'ふわふわと舞う'), say: '<b>と + 動詞</b>は<b>どのように</b>起こるかを表します。ABAB の言葉では と を省くことも多く、ふわふわ舞う でも大丈夫です。', run: function (a) {
        paint(a, glAll, glForm(a, 0));
      }, wait: 4000 },
      { line: glAt('ちらっと見る'), say: '素早い ABっ の言葉は<b>と を残します</b>。ちらっと見た＝「一瞬見た」。', run: function (a) {
        paint(a, glAll, glForm(a, 1));
      }, wait: 3800 },
      { line: glAt('〜する', 'どきどきする'), say: '<b>する</b>で言葉が動詞になります。動作や気持ちです。どきどきする＝「胸が高鳴る」。', run: function (a) {
        paint(a, glAll, glForm(a, 2));
      }, wait: 3800 },
      { line: glAt('〜だ・です', 'ぺこぺこだ'), say: '文末の<b>だ</b>や<b>です</b>は、ものが<b>どうであるか</b>を表します。お腹がぺこぺこだ＝「とてもお腹がすいた」。', run: function (a) {
        paint(a, glAll, glForm(a, 3));
      }, wait: 3800 },
      { line: glAt('〜の / 〜した', 'ふわふわのパンケーキ'), say: '名詞の前では<b>の</b>を使います。ふわふわのパンケーキ。', run: function (a) {
        paint(a, glAll, glForm(a, 4));
      }, wait: 3600 },
      { line: glAt('〜の / 〜した', 'ざらざらした手'), say: '名詞の前には<b>した</b>も使えます。ざらざらした手。両方使える言葉も多いです。', run: function (a) {
        paint(a, glAll, glForm(a, 5));
      }, wait: 3800 },
      { line: glAt('〜に + なる', 'びしょびしょになった'), say: '<b>に</b>は<b>結果</b>を表します。びしょびしょになった＝「ずぶぬれになった」。', run: function (a) {
        paint(a, glAll, glForm(a, 6));
      }, wait: 3800 },
      { line: glAt('まとめ', '同じ言葉'), say: '言葉は<b>のり</b>と一緒に覚えましょう。のりが変わると、同じ言葉でも役目が変わります。', run: function (a) {
        paint(a, glAll, glForm(a, 6) + ' onm-b1-moral');
        a.hide('onm-b1-ex');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Feelings on a mood map ======================= */
  var fmCode = [
    '# 気持ち · 地図の上の気持ち',
    '→ 快い · ← 不快 · ↑ 高ぶる · ↓ 落ち着く',
    '',
    'わくわく · 期待して楽しみ',
    'うきうき · 陽気で心が軽い',
    'どきどき · 胸が高鳴る：緊張でも興奮でも',
    'いらいら · いら立つ',
    'はらはら · 人を見ていて心配',
    'そわそわ · 落ち着かない、じっとしていられない',
    'もやもや · はっきりしない、すっきりしない気持ち',
    'がっかり · 期待が外れて残念',
    'ほっと · 安心する',
    'すっきり · さわやか、晴れやか',
    '',
    '# 文法 · ぶんぽう',
    '- ほとんど〜する：いらいらする、ほっとする',
    '',
    '# まとめ',
    '- 場所で覚える · 地図の位置で覚える'
  ];
  var fmAt = finder(fmCode, 'feelings');
  /* [word, reading, gloss, pleasant 0-100, excited 0-100, tone, example, reading, english] */
  var FM = [
    ['わくわく', 'waku-waku', '「期待して楽しみ」', 85, 80, 'green', '明日から旅行なので、わくわくしている。', 'ashita kara ryokō na node, waku-waku shite iru', '「明日から旅行なので、楽しみで仕方がない。」'],
    ['うきうき', 'uki-uki', '「陽気で心が軽い」', 78, 60, 'green', '金曜日の夜は気分がうきうきする。', 'kin’yōbi no yoru wa kibun ga uki-uki suru', '「金曜日の夜は楽しい気分になる。」'],
    ['どきどき', 'doki-doki', '「胸が高鳴る」', 50, 90, 'amber', '発表の前は、いつもどきどきする。', 'happyō no mae wa, itsumo doki-doki suru', '「発表の前は、いつも心臓が速くなる。」'],
    ['いらいら', 'ira-ira', '「いら立つ」', 12, 76, 'red', '電車が遅れて、いらいらした。', 'densha ga okurete, ira-ira shita', '「電車が遅れて、腹が立った。」'],
    ['はらはら', 'hara-hara', '「見ていて心配」', 30, 96, 'red', '弟の自転車の練習をはらはらしながら見ていた。', 'otōto no jitensha no renshū o hara-hara shinagara mite ita', '「弟の自転車の練習を、心配しながら見ていた。」'],
    ['そわそわ', 'sowa-sowa', '「落ち着かない」', 36, 64, 'amber', '結果を待って、朝からそわそわしている。', 'kekka o matte, asa kara sowa-sowa shite iru', '「結果を待って、朝から落ち着かない。」'],
    ['もやもや', 'moya-moya', '「はっきりしない、落ち着かない」', 24, 36, 'purple', '説明がはっきりしなくて、もやもやする。', 'setsumei ga hakkiri shinakute, moya-moya suru', '「説明があいまいで、すっきりしない。」'],
    ['がっかり', 'gakkari', '「残念、期待外れ」', 12, 16, 'purple', '楽しみにしていた店が休みで、がっかりした。', 'tanoshimi ni shite ita mise ga yasumi de, gakkari shita', '「楽しみにしていた店が休みで、残念だった。」'],
    ['ほっと', 'hotto', '「安心した」', 72, 14, 'blue', '子どもが無事に帰ってきて、ほっとした。', 'kodomo ga buji ni kaette kite, hotto shita', '「子どもが無事に帰ってきて、安心した。」'],
    ['すっきり', 'sukkiri', '「さわやか、晴れやか」', 88, 28, 'blue', '部屋を片付けたら、気分がすっきりした。', 'heya o katazuketara, kibun ga sukkiri shita', '「部屋を片付けたら、気分が晴れた。」']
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
    level: 'mid', id: 'onm-feelings', title: '気持ちの地図：わくわくからがっかりまで', pillar: '気持ち', file: 'feelings.md',
    tag: '気持ちの言葉を地図に置きましょう。<b>快いか不快か</b>、そして<b>高ぶるか落ち着くか</b>。位置で区別しやすくなります。',
    code: fmCode.join('\n'),
    html:
      I('onm-b2-map', FM_MX, FM_MY, '', { w: FM_MW, h: FM_MH, cls: 'onm-map hidden' }) +
      I('onm-b2-ax0', FM_MX + FM_MW - 110, FM_MY + FM_MH / 2 + 6, '快い →', { w: 100, cls: 'onm-ax hidden' }) +
      I('onm-b2-ax1', FM_MX + 14, FM_MY + FM_MH / 2 + 6, '← 不快', { w: 110, cls: 'onm-ax hidden' }) +
      I('onm-b2-ax2', FM_MX + FM_MW / 2 + 8, FM_MY + 8, '↑ 高ぶる', { w: 90, cls: 'onm-ax hidden' }) +
      I('onm-b2-ax3', FM_MX + FM_MW / 2 + 8, FM_MY + FM_MH - 24, '↓ 落ち着く', { w: 90, cls: 'onm-ax hidden' }) +
      FM.map(function (f, k) {
        var p = fmPos(f);
        return I('onm-b2-w' + k, p[0], p[1], f[0] + '<span class="onm-suru">+する</span>', { cls: 'onm-tok ' + f[5] + ' hidden' });
      }).join('') +
      I('onm-b2-sd', 528, 56, '', { w: 252, cls: 'card onm-side gray hidden' }) +
      I('onm-b2-gr', 528, 56, '<div class="hd">文法</div>' + jp('いらいらする', 'ira-ira suru', '「いら立つ」') + '<br>' + jp('ほっとする', 'hotto suru', '「安心する」') + '<br>' +
        jp('がっかりする', 'gakkari suru', '「がっかりする」') + '<div class="onm-sub" style="margin-top:8px">気持ちの言葉はほぼいつも する をとります。過去は した：ほっとした。</div>', { w: 252, cls: 'card red hidden' }) +
      moral('onm-b2-moral', '気持ちは位置で覚える：快いか不快か、高ぶるか落ち着くか'),
    steps: [
      { line: fmAt('気持ち', '→'), say: '線を二本引きます。右が<b>快い</b>、左が不快。上が<b>高ぶる</b>、下が落ち着く。', run: function (a) {
        paint(a, fmAll, fmShow(a, 0, -1));
      }, wait: 3600 },
      fmStep(fmAt('わくわく · ', 'うきうき · '), '右上：<b>わくわく</b>はこれから来ることへの期待。<b>うきうき</b>はもっと軽い、陽気な気分です。', 2, 0, 1),
      fmStep(fmAt('どきどき · '), '<b>どきどき</b>は上の真ん中。胸の高鳴りで、緊張から<b>でも</b>興奮からでも起こります。', 3, 2),
      fmStep(fmAt('いらいら · ', 'はらはら · '), '左上：<b>いらいら</b>はいら立ち。<b>はらはら</b>は人を見ていて心配な気持ちです。', 5, 3, 4),
      fmStep(fmAt('そわそわ · '), '<b>そわそわ</b>は落ち着かない様子。待っている間、じっとしていられません。', 6, 5),
      fmStep(fmAt('もやもや · ', 'がっかり · '), '左下：<b>もやもや</b>は何かがおかしいという、はっきりしない気持ち。<b>がっかり</b>は期待外れです。', 8, 6, 7),
      fmStep(fmAt('ほっと · ', 'すっきり · '), '右下：<b>ほっと</b>は心配のあとの安心。<b>すっきり</b>は重荷が消えた、さわやかな気持ちです。', 10, 8, 9),
      { line: fmAt('文法', 'ほとんど'), say: '文法はかんたん。気持ちの言葉は<b>する</b>をとります。いらいらする、ほっとする、過去は した。', run: function (a) {
        var on = fmShow(a, 10, -1);
        FM.forEach(function (f, k) { a.add('onm-b2-w' + k, 'onm-showsuru'); });
        paint(a, fmAll, on + ' onm-b2-gr');
      }, wait: 4000 },
      { line: fmAt('まとめ', '場所で'), say: '地図を頭に入れておきましょう。それぞれの気持ちに<b>場所</b>があるので、似た言葉が混ざらなくなります。', run: function (a) {
        paint(a, fmAll, fmShow(a, 10, -1) + ' onm-b2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Weather words ======================= */
  var wtCode = [
    '# 雨 · 弱い雨から強い雨へ',
    'ぽつぽつ · 降り始めの数滴',
    'ぱらぱら · 軽く降ったりやんだり',
    'しとしと · 静かに、絶え間なく',
    'ザーザー · 激しく降る',
    '',
    '# 風 · かぜ',
    'そよそよ（やさしい風）· ビュービュー（うなる風）',
    '# 日差し · ひざし',
    'ぽかぽか（暖かく心地よい）· じりじり（焼けつく）',
    '# 空気 · くうき',
    'じめじめ（湿っぽい、梅雨のころ）· からっと（乾いて晴れやか）',
    '# 雪 · ゆき',
    'しんしん（静かに降り積もる）· ちらちら（わずかに舞う）',
    '',
    '# まとめ',
    '- 強さで並べる'
  ];
  var wtAt = finder(wtCode, 'weather');
  /* rain: [word, reading, gloss, strength 0-100, level class, example, reading, english] */
  var WR = [
    ['ぽつぽつ', 'potsu-potsu', '「降り始めの数滴」', 15, 'onm-lv1', '雨がぽつぽつ降ってきた。', 'ame ga potsu-potsu futte kita', '「雨が降り始めた。」'],
    ['ぱらぱら', 'para-para', '「軽いにわか雨」', 30, 'onm-lv2', '午後は雨がぱらぱら降るでしょう。', 'gogo wa ame ga para-para furu deshō', '「午後は所により小雨でしょう。」'],
    ['しとしと', 'shito-shito', '「静かに、絶え間なく」', 42, 'onm-lv3', '朝から雨がしとしと降っている。', 'asa kara ame ga shito-shito futte iru', '「朝から静かな雨が降り続いている。」'],
    ['ザーザー', 'zā-zā', '「激しく降る」', 95, 'onm-lv4', '急に雨がザーザー降りだした。', 'kyū ni ame ga zā-zā furidashita', '「急に激しい雨が降りだした。」']
  ];
  if (WR.length !== 4) throw new Error('weather: rain data');
  WR.forEach(function (r, k) { wtAt(r[0] + ' · '); if (k && r[3] <= WR[k - 1][3]) throw new Error('weather: rain must get stronger'); });
  /* other scenes: [key, window classes, word card html parts, example, reading, english, note key] */
  var WO = {
    wind: ['onm-wind onm-strong', ['そよそよ', 'soyo-soyo', '「やさしい風」'], ['ビュービュー', 'byū-byū', '「うなる強風」'], '外は風がビュービュー吹いている。', 'soto wa kaze ga byū-byū fuite iru', '「外は強い風がうなっている。」'],
    sun: ['onm-sunny onm-hot', ['ぽかぽか', 'poka-poka', '「暖かく心地よい」'], ['じりじり', 'jiri-jiri', '「焼けつくよう」'], '真昼の太陽がじりじり照りつける。', 'mahiru no taiyō ga jiri-jiri teritsukeru', '「真昼の太陽が照りつける。」'],
    air: ['onm-humid', ['じめじめ', 'jime-jime', '「湿っぽい」'], ['からっと', 'karatto', '「乾いて晴れやか」'], '梅雨の間は、部屋がじめじめする。', 'tsuyu no aida wa, heya ga jime-jime suru', '「梅雨の間は、部屋が湿っぽい。」'],
    snow: ['onm-night onm-snow', ['しんしん', 'shin-shin', '「静かに降る」'], ['ちらちら', 'chira-chira', '「わずかに舞う」'], '夜の間に雪がしんしんと降り積もった。', 'yoru no aida ni yuki ga shin-shin to furitsumotta', '「夜の間に雪が静かに降り積もった。」']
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
    a.text('onm-b3-wd', '<div class="hd">雨 · どのくらい強い？</div>' + jp(r[0], r[1], r[2]) +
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
    level: 'mid', id: 'onm-weather', title: '雨・風・日差し・雪', pillar: '自然', file: 'weather.md',
    tag: '天気の言葉には<b>強さのはしご</b>があります。降り始めの ぽつぽつ から、激しい雨の ザーザー まで。',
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
      I('onm-b3-fc', 400, 60, '<div class="hd">明日の天気予報を自分の言葉で</div>' +
        jp('朝はしとしと、午後からザーザー。', 'asa wa shito-shito, gogo kara zā-zā', '「朝は静かな雨、午後から激しい雨。」') + '<br>' +
        jp('夜はからっと晴れるでしょう。', 'yoru wa karatto hareru deshō', '「夜は乾いて晴れるでしょう。」'), { w: 360, cls: 'card green onm-ex hidden' }) +
      moral('onm-b3-moral', '天気の言葉は強さで並べ、必要な段を選ぶ'),
    steps: [
      { line: wtAt('雨 · ', 'ぽつぽつ · '), say: '雨が降り始めます。<b>ぽつぽつ</b>、数えられるくらいの数滴です。', run: function (a) { paint(a, wtAll, wtRain(a, 0)); }, wait: 3600 },
      { line: wtAt('ぱらぱら · '), say: '<b>ぱらぱら</b>は降ったりやんだりする軽い雨。天気予報でよく聞きます。', run: function (a) { paint(a, wtAll, wtRain(a, 1)); }, wait: 3800 },
      { line: wtAt('しとしと · '), say: '<b>しとしと</b>は柔らかく静かで<b>絶え間ない</b>雨。長い曇りの日の穏やかな雨です。', run: function (a) { paint(a, wtAll, wtRain(a, 2)); }, wait: 3800 },
      { line: wtAt('ザーザー · '), say: '<b>ザーザー</b>は屋根に響く激しい雨。音の言葉なので、カタカナが多いです。', run: function (a) { paint(a, wtAll, wtRain(a, 3)); }, wait: 4000 },
      { line: wtAt('風 · ', 'そよそよ'), say: '風：<b>そよそよ</b>はやさしい風。<b>ビュービュー</b>はうなって吹き抜ける強い風です。', run: function (a) {
        var on = wtOther(a, 'wind');
        a.rm('onm-b3-win', 'onm-strong');
        a.later(1200, function () { a.add('onm-b3-win', 'onm-strong'); });
        paint(a, wtAll, on);
      }, wait: 4000 },
      { line: wtAt('日差し', 'ぽかぽか'), say: '日差し：<b>ぽかぽか</b>は春の日のように暖かく心地よい。<b>じりじり</b>はじわじわ焼けつく暑さです。', run: function (a) {
        var on = wtOther(a, 'sun');
        a.rm('onm-b3-win', 'onm-hot');
        a.later(1200, function () { a.add('onm-b3-win', 'onm-hot'); });
        paint(a, wtAll, on);
      }, wait: 4000 },
      { line: wtAt('空気', 'じめじめ'), say: '空気：<b>じめじめ</b>は湿っぽく、梅雨（つゆ）によくある感じ。<b>からっと</b>は乾いて晴れやかです。', run: function (a) {
        paint(a, wtAll, wtOther(a, 'air'));
      }, wait: 4200 },
      { line: wtAt('雪 · ', 'しんしん'), say: '雪：<b>ちらちら</b>は数片が舞う様子。<b>しんしん</b>は夜更けまで静かに降り続く雪です。', run: function (a) {
        var on = wtOther(a, 'snow');
        a.add('onm-b3-win', 'onm-light');
        a.later(1200, function () { a.rm('onm-b3-win', 'onm-light'); });
        paint(a, wtAll, on);
      }, wait: 4200 },
      { line: wtAt('まとめ', '強さで'), say: '一日を説明してみましょう。それぞれのはしごで<b>段を選ぶ</b>だけです。朝は静かな雨、あとで激しい雨、夜は晴れ。', run: function (a) {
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
        ['〜と', '副詞：どのように起こるか（ふわふわと、ちらっと）。ABAB のあとはよく省略できる'],
        ['〜する', '動詞をつくる：どきどきする、すっきりする'],
        ['〜だ・です', '文末で状態を表す：ぺこぺこだ、ぴかぴかです'],
        ['〜の / 〜した', '名詞の前：ふわふわのパン、ざらざらした手'],
        ['〜に', '結果：びしょびしょになる、くたくたに疲れる']
      ],
      pitfalls: [
        'ABっ の言葉のあとの と を落とすこと：ちらっ見るは誤り、ちらっと見るが正しい。',
        '名詞の前に な を使うこと：標準的な話し方では ふわふわなパン ではなく ふわふわのパン。',
        'どの言葉もすべての のり を使えると思うこと。どれを使うかは辞書に書いてあります。'
      ],
      uses: [
        '知っている言葉を、会話の中で完全な文にする。',
        'メニューを読む：ふわふわのオムレツ、とろとろの卵。'
      ],
      interview: [
        { q: 'と を省略できるのはいつ？', a: 'ABAB の言葉のあとが多いです。にこにこ笑う も にこにこと笑う もどちらも自然です。素早い ABっ の言葉は残します：ぱっと、ちらっと。' },
        { q: '「ふわふわのパン」と「お腹がすいた」はどう言う？', a: 'ふわふわのパン（名詞の前は の）と お腹がぺこぺこだ（状態は だ）。' }
      ]
    },
    'onm-feelings': {
      facts: [
        ['わくわく', 'これから来ることへの期待'],
        ['どきどき', '胸の高鳴り：緊張、恐れ、恋'],
        ['はらはら', '危なっかしい人や物を見ていて心配'],
        ['もやもや', '名前のつけられない、はっきりしない気持ち'],
        ['ほっと', '心配のあとの安心：ほっとする']
      ],
      pitfalls: [
        '試験前の緊張にわくわくを使うこと。それはどきどきです。',
        '自分の危険にはらはらを使うこと。主に人を見ているときに使います。',
        'する の過去形を忘れること：ほっとした、がっかりした。'
      ],
      uses: [
        '世間話：週末が楽しみで、わくわくしています。',
        '仕事で問題を丁寧に伝える：少しもやもやしている点があります。'
      ],
      interview: [
        { q: 'わくわくとどきどきの違いは？', a: 'わくわくはこれから来ることへの楽しい期待。どきどきは胸の高鳴りで、興奮からも緊張からも起こります。' },
        { q: '嵐のあと、友だちの飛行機が無事に着きました。どの言葉？', a: 'ほっとした：心配のあとの安心。' }
      ]
    },
    'onm-weather': {
      facts: [
        ['ぽつぽつ', '降り始めの数滴の雨'],
        ['しとしと', '穏やかで、絶え間ない、静かな雨'],
        ['ザーザー', '激しく降る雨。どしゃ降りは 土砂降り（どしゃぶり）とも言う'],
        ['梅雨 tsuyu', '日本の多くの地域の初夏の雨季。じめじめした天気'],
        ['ぽかぽか', '心地よく暖かい。春の日差しによく使う']
      ],
      pitfalls: [
        '嵐にしとしとを使うこと。しとしとは柔らかく穏やかです。',
        '暑い夏の日にぽかぽかを使うこと。じりじり や 暑い と言います。',
        'ザーザーをひらがなだけで書くのは誤りだと思うこと。どちらも見られます。'
      ],
      uses: [
        '天気の話をする。日本でいちばん無難な世間話です。',
        'テレビやアプリの天気予報を理解する。'
      ],
      interview: [
        { q: '強さの順に並べて：ザーザー、ぽつぽつ、しとしと。', a: 'ぽつぽつ（降り始め）→ しとしと（穏やかで絶え間ない）→ ザーザー（激しい）。' },
        { q: '湿っぽい梅雨の日をどう表す？', a: 'じめじめしている: 梅雨でじめじめしていますね。' }
      ]
    }
  });
})();

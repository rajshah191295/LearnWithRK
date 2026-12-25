/* Japanese Onomatopoeia track: Advanced lessons (level 'adv'): food texture words, pain and body feelings,
 * and translating onomatopoeia into English.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by a Japanese key (`at` throws if missing).
 * Every step paints its full end state. Every Japanese sentence is original; people and shops are fictional.
 * The body lesson is general language education, not medical advice.
 * CSS: advanced.css (+ core.css shared pieces, + the map frame in intermediate.css). Every class and id starts with onm-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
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

  /* ======================= 7. Food texture ======================= */
  var txCode = [
    '# 食感 · 食べ物の口当たり',
    '← 硬い・パリッ · 柔らかい →   ↑ 乾いた · ↓ しっとり・ねばる',
    '',
    'カリカリ · 硬く歯ごたえがある（焼いたベーコン）',
    'パリパリ · 薄く、割れる（のり、ポテトチップス）',
    'サクサク · 軽く、空気を含んだ歯ざわり（天ぷら）',
    'シャキシャキ · 新鮮で、みずみずしい歯ざわり（レタス）',
    'ほくほく · 熱く、柔らかく、ほろほろ（焼き芋）',
    'ふわふわ · 軽く、ふんわり（オムレツ）',
    'もちもち · 柔らかく、弾力があり、かみごたえ（ベーグル）',
    'ぷるぷる · 揺れる（プリン）',
    'とろとろ · とろけて、とろみがある（チーズ）',
    'ねばねば · ねばって糸を引く（納豆）',
    '',
    '# メニューの形 · よくある型',
    '外はカリッ、中はトロッ · 外はパリッと、中はとろける',
    '',
    '# まとめ',
    '- 硬さ × 水分で選ぶ'
  ];
  var txAt = finder(txCode, 'texture');
  /* [word, reading, gloss, soft 0-100, moist 0-100, tone, example, reading, english] */
  var TX = [
    ['カリカリ', 'kari-kari', '「硬く歯ごたえがある」', 6, 10, 'amber', 'ベーコンをカリカリに焼いた。', 'bēkon o kari-kari ni yaita', '「ベーコンを歯ごたえが出るまで焼いた。」'],
    ['パリパリ', 'pari-pari', '「薄くて、パリッと割れる」', 30, 0, 'amber', 'のりがパリパリでおいしい。', 'nori ga pari-pari de oishii', '「のりがパリッとしていておいしい。」'],
    ['サクサク', 'saku-saku', '「軽く、空気を含んだ歯ざわり」', 36, 22, 'amber', '揚げたての天ぷらはサクサクだ。', 'agetate no tenpura wa saku-saku da', '「揚げたての天ぷらは軽い歯ざわりだ。」'],
    ['シャキシャキ', 'shaki-shaki', '「新鮮で、みずみずしい」', 12, 62, 'green', 'シャキシャキのレタスでサラダを作る。', 'shaki-shaki no retasu de sarada o tsukuru', '「新鮮なレタスでサラダを作る。」'],
    ['ほくほく', 'hoku-hoku', '「熱く、柔らかく、ほろほろ」', 66, 30, 'amber', '冬はほくほくの焼き芋が食べたくなる。', 'fuyu wa hoku-hoku no yakiimo ga tabetaku naru', '「冬は熱々の焼き芋が食べたくなる。」'],
    ['ふわふわ', 'fuwa-fuwa', '「軽く、ふんわり」', 84, 14, 'blue', 'ふわふわのオムレツを注文した。', 'fuwa-fuwa no omuretsu o chūmon shita', '「ふんわりしたオムレツを注文した。」'],
    ['もちもち', 'mochi-mochi', '「柔らかく、弾力があり、かみごたえがある」', 64, 50, 'purple', 'このベーグルはもちもちしている。', 'kono bēguru wa mochi-mochi shite iru', '「このベーグルは柔らかく弾力がある。」'],
    ['ぷるぷる', 'puru-puru', '「揺れる」', 86, 62, 'purple', 'ぷるぷるのプリンが好きだ。', 'puru-puru no purin ga suki da', '「揺れるプリンが好きだ。」'],
    ['とろとろ', 'toro-toro', '「とろけて、流れる」', 88, 84, 'red', 'チーズがとろとろに溶けた。', 'chīzu ga toro-toro ni toketa', '「チーズがとろけた。」'],
    ['ねばねば', 'neba-neba', '「ねばって糸を引く」', 62, 90, 'red', '納豆はよく混ぜるとねばねばになる。', 'nattō wa yoku mazeru to neba-neba ni naru', '「納豆はよく混ぜると糸を引く。」']
  ];
  if (TX.length !== 10) throw new Error('texture: word data');
  TX.forEach(function (t) { txAt(t[0] + ' · '); if (t[3] < 0 || t[3] > 100 || t[4] < 0 || t[4] > 100) throw new Error('texture: position'); });
  /* the crisp family must sit on the hard side of the map */
  ['カリカリ', 'パリパリ', 'サクサク', 'シャキシャキ'].forEach(function (w) { if (TX.filter(function (t) { return t[0] === w; })[0][3] >= 50) throw new Error('texture: crisp word on the soft side'); });
  var TX_MATCH = [['天ぷら', 'サクサク'], ['納豆', 'ねばねば'], ['プリン', 'ぷるぷる'], ['焼き芋', 'ほくほく']];
  TX_MATCH.forEach(function (m) { if (!TX.some(function (t) { return t[0] === m[1]; })) throw new Error('texture: match word missing'); });
  var TX_MX = 40, TX_MY = 56, TX_MW = 470, TX_MH = 336;
  var txPos = function (t) { return [TX_MX + 14 + t[3] * (TX_MW - 130) / 100, TX_MY + 40 + t[4] * (TX_MH - 92) / 100]; };
  var txAll = ['onm-c1-map', 'onm-c1-ax0', 'onm-c1-ax1', 'onm-c1-ax2', 'onm-c1-ax3', 'onm-c1-st', 'onm-c1-sd', 'onm-c1-bt', 'onm-c1-mt', 'onm-c1-moral'].concat(TX.map(function (t, k) { return 'onm-c1-w' + k; }));
  var TX_FRAME = 'onm-c1-map onm-c1-ax0 onm-c1-ax1 onm-c1-ax2 onm-c1-ax3';
  /* words with index in `on` are visible; `cur` fills the side card */
  var txShow = function (a, n, cur) {
    var on = [TX_FRAME];
    TX.forEach(function (t, k) { a.rm('onm-c1-w' + k, 'onm-on'); if (k < n) on.push('onm-c1-w' + k); });
    if (cur >= 0) {
      var t = TX[cur];
      a.text('onm-c1-sd', '<div class="hd">' + t[1] + '</div>' + jp(t[0], '', t[2]) + '<div class="onm-exj">' + t[6] + '</div><div class="onm-exr">' + t[7] + '</div><div class="onm-exe">' + t[8] + '</div>');
      tone(a, 'onm-c1-sd', t[5]);
      a.add('onm-c1-w' + cur, 'onm-on');
      a.flash('onm-c1-w' + cur);
      on.push('onm-c1-sd');
    }
    return on.join(' ');
  };
  var txStep = function (line, say, n, cur, also) {
    return { line: line, say: say, run: function (a) {
      var on = txShow(a, n, cur);
      (also || []).forEach(function (k) { a.add('onm-c1-w' + k, 'onm-on'); });
      paint(a, txAll, on);
    }, wait: 4200 };
  };
  S.push({
    level: 'adv', id: 'onm-texture', title: '食感の言葉：サクサクからもちもちまで', pillar: '食べ物', file: 'texture.md',
    tag: '日本の食べ物の話は<b>食感</b>（しょっかん）に大きく頼ります。<b>硬さ</b>と<b>水分</b>で言葉を置けば、混ざらなくなります。',
    code: txCode.join('\n'),
    html:
      I('onm-c1-map', TX_MX, TX_MY, '', { w: TX_MW, h: TX_MH, cls: 'onm-map hidden' }) +
      I('onm-c1-ax0', TX_MX + 14, TX_MY + TX_MH / 2 + 6, '← 硬い・パリッ', { w: 120, cls: 'onm-ax hidden' }) +
      I('onm-c1-ax1', TX_MX + TX_MW - 72, TX_MY + TX_MH / 2 + 6, '柔らかい →', { w: 60, cls: 'onm-ax hidden' }) +
      I('onm-c1-ax2', TX_MX + TX_MW / 2 + 8, TX_MY + 8, '↑ 乾いた', { w: 80, cls: 'onm-ax hidden' }) +
      I('onm-c1-ax3', TX_MX + TX_MW / 2 + 8, TX_MY + TX_MH - 24, '↓ しっとり・ねばる', { w: 130, cls: 'onm-ax hidden' }) +
      TX.map(function (t, k) { var p = txPos(t); return I('onm-c1-w' + k, p[0], p[1], t[0], { cls: 'onm-tok ' + t[5] + ' hidden' }); }).join('') +
      I('onm-c1-st', 528, 56, jp('食感', 'shokkan', '「口の中での手ざわり」'), { w: 252, cls: 'onm-strip amber hidden' }) +
      I('onm-c1-sd', 528, 56, '', { w: 252, cls: 'card onm-side gray hidden' }) +
      I('onm-c1-bt', 528, 56, '<div class="hd">メニューの型 · ABっ</div><div class="onm-bite" style="margin:6px auto"><b class="onm-out">カリッ</b><b class="onm-in">トロッ</b></div>' +
        jp('外はカリッ、中はトロッ。', 'soto wa kari, naka wa toro', '「外はパリッと、中はとろける。」'), { w: 252, cls: 'card amber onm-ex hidden' }) +
      I('onm-c1-mt', 528, 56, '<div class="hd">食べ物と合わせよう</div><div class="onm-match" id="onm-c1-mg">' + TX_MATCH.map(function (m) {
        return '<b>' + m[0] + '</b><span>→</span><b class="onm-ans amber">' + m[1] + '</b>';
      }).join('') + '</div>', { w: 252, cls: 'card gray hidden' }) +
      moral('onm-c1-moral', '食感の言葉は硬さと水分で選ぶ'),
    steps: [
      { line: txAt('食感', '←'), say: '日本では、<b>食感</b>は味と同じくらい食べ物を売ります。地図にしましょう。硬いから柔らかい、乾いたからしっとり。', run: function (a) {
        paint(a, txAll, txShow(a, 0, -1) + ' onm-c1-st');
      }, wait: 3800 },
      txStep(txAt('カリカリ · ', 'パリパリ · ', 'サクサク · '), 'パリッと系：<b>カリカリ</b>は硬く歯ごたえがあり、<b>パリパリ</b>は薄く割れ、<b>サクサク</b>は軽く空気を含みます。', 3, 2, [0, 1]),
      txStep(txAt('シャキシャキ · '), '<b>シャキシャキ</b>は歯ごたえがあり、しかも<b>みずみずしい</b>。新鮮なレタス、もやし、生の玉ねぎ。', 4, 3),
      txStep(txAt('ほくほく · ', 'ふわふわ · '), '柔らかく乾いた側：<b>ほくほく</b>は焼き芋のように熱くほろほろ、<b>ふわふわ</b>は軽く空気をたっぷり含みます。', 6, 4, [5]),
      txStep(txAt('もちもち · '), '<b>もちもち</b>は柔らかいのに弾力があり、かむと押し返してきます。パン屋さんが大好きな言葉です。', 7, 6),
      txStep(txAt('ぷるぷる · ', 'とろとろ · ', 'ねばねば · '), '柔らかくしっとりした側：<b>ぷるぷる</b>は揺れ、<b>とろとろ</b>はとろけて流れ、<b>ねばねば</b>はねばって伸びます。', 10, 8, [7, 9]),
      { line: txAt('メニューの形', '外はカリッ'), say: 'メニューは二つの<b>ABっ</b>の一瞬を組み合わせます。外はカリッ、中はトロッ。', run: function (a) {
        var on = txShow(a, 10, -1);
        a.add('onm-c1-w0', 'onm-on'); a.add('onm-c1-w8', 'onm-on');
        paint(a, txAll, on + ' onm-c1-bt');
      }, wait: 4200 },
      { line: txAt('サクサク · ', 'ほくほく · ', 'ぷるぷる · ', 'ねばねば · '), say: '確認しましょう。天ぷらは<b>サクサク</b>、納豆は<b>ねばねば</b>、プリンは<b>ぷるぷる</b>、焼き芋は<b>ほくほく</b>。', run: function (a) {
        var on = txShow(a, 10, -1);
        a.rm('onm-c1-mg', 'onm-done');
        a.later(1200, function () { a.add('onm-c1-mg', 'onm-done'); [2, 9, 7, 4].forEach(function (k) { a.add('onm-c1-w' + k, 'onm-on'); }); });
        paint(a, txAll, on + ' onm-c1-mt');
      }, wait: 4400 },
      { line: txAt('まとめ', '硬さ'), say: 'どんな食べ物も、二つ聞けば表せます。<b>どのくらい硬い？</b>と<b>どのくらいしっとり？</b>答えが交わる所に言葉があります。', run: function (a) {
        a.add('onm-c1-mg', 'onm-done');
        paint(a, txAll, txShow(a, 10, -1) + ' onm-c1-st onm-c1-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 8. Pain and body feelings ======================= */
  var bdCode = [
    '# 体 · どんな感じかを伝える',
    '病院で：どんな痛みですか。',
    '',
    '# 頭 · あたま',
    'ずきずき · 脈に合わせて痛む',
    'がんがん · ハンマーでたたかれるよう',
    'くらくら · めまい、部屋が回る',
    'ふらふら · 足元がおぼつかない',
    '# お腹 · おなか',
    'きりきり · 鋭く、ねじれるよう',
    'しくしく · 鈍く、しつこい',
    'むかむか · 吐き気（怒りの意味も）',
    '# 肌・のど · はだとのど',
    'ひりひり · しみるよう（日焼け、辛い料理）',
    'ちくちく · 刺すよう（ウールのセーター）',
    'いがいが · のどがいがらっぽい',
    'ぞくぞく · 背中に寒気',
    '',
    '# 伝え方 · 三つに分けて言う',
    'いつから + どこが + どんなふうに',
    '昨日の夜から、頭がずきずきします。',
    '',
    '# まとめ',
    '- 教育用です · 一般的な学習のためで、医療上の助言ではありません'
  ];
  var bdAt = finder(bdCode, 'body');
  /* body spots on the figure: [id, x, y] in stage px */
  var BD_FIG = [50, 62];
  var BD_PIN = { head: [176, 92], legs: [196, 330], belly: [176, 210], arm: [116, 196], throat: [176, 138], back: [214, 168] };
  /* groups: [pins, pin animation, rows [word, reading, gloss]] */
  var BD = [
    [['head'], 'onm-pulse', [['ずきずき', 'zuki-zuki', '「脈に合わせて痛む」'], ['がんがん', 'gan-gan', '「ハンマーでたたかれるよう」']]],
    [['head', 'legs'], 'onm-spin', [['くらくら', 'kura-kura', '「めまい、部屋が回る」'], ['ふらふら', 'fura-fura', '「足元がおぼつかない」']]],
    [['belly'], 'onm-pound', [['きりきり', 'kiri-kiri', '「鋭く、ねじれるよう」'], ['しくしく', 'shiku-shiku', '「鈍く、しつこい」']]],
    [['belly'], 'onm-pulse', [['むかむか', 'muka-muka', '「吐き気。怒りの意味も」']]],
    [['arm'], 'onm-pulse', [['ひりひり', 'hiri-hiri', '「しみるよう」'], ['ちくちく', 'chiku-chiku', '「刺すよう」']]],
    [['throat', 'back'], 'onm-pulse', [['いがいが', 'iga-iga', '「のどがいがらっぽい」'], ['ぞくぞく', 'zoku-zoku', '「寒気」']]]
  ];
  BD.forEach(function (g) { g[2].forEach(function (r) { bdAt(r[0] + ' · '); }); g[0].forEach(function (p) { if (!BD_PIN[p]) throw new Error('body: pin ' + p); }); });
  var BD_EX = [
    ['朝から頭がずきずきする。', 'asa kara atama ga zuki-zuki suru', '「朝から頭が脈打つように痛い。」'],
    ['立ち上がったら、くらくらした。', 'tachiagattara, kura-kura shita', '「立ち上がったら、めまいがした。」'],
    ['胃がきりきり痛む。', 'i ga kiri-kiri itamu', '「胃が鋭く痛む。」'],
    ['船に乗って、胸がむかむかしてきた。', 'fune ni notte, mune ga muka-muka shite kita', '「船に乗って、吐き気がしてきた。」'],
    ['日焼けで背中がひりひりする。', 'hiyake de senaka ga hiri-hiri suru', '「日焼けで背中がしみるように痛い。」'],
    ['のどがいがいがして、背中がぞくぞくする。', 'nodo ga iga-iga shite, senaka ga zoku-zoku suru', '「のどがいがらっぽく、寒気がする。」']
  ];
  if (BD_EX.length !== BD.length) throw new Error('body: one example per group');
  var BD_PARTS = [['昨日の夜から', 'kinō no yoru kara', 'いつから', 'blue'], ['頭が', 'atama ga', 'どこが', 'green'], ['ずきずき', 'zuki-zuki', 'どんなふうに', 'red'], ['します。', 'shimasu', '', 'gray']];
  if (BD_PARTS.map(function (p) { return p[0]; }).join('') !== '昨日の夜から頭がずきずきします。') throw new Error('body: sentence parts');
  var PIN_IDS = Object.keys(BD_PIN).map(function (k) { return 'onm-c2-p-' + k; });
  var bdAll = ['onm-c2-fig', 'onm-c2-q', 'onm-c2-sd', 'onm-c2-bl', 'onm-c2-moral'].concat(PIN_IDS);
  var bdGroup = function (a, k) {
    var g = BD[k], on = ['onm-c2-fig', 'onm-c2-sd'];
    a.rm(PIN_IDS, 'onm-pulse onm-pound onm-spin');
    g[0].forEach(function (p) { on.push('onm-c2-p-' + p); a.add('onm-c2-p-' + p, g[1]); });
    a.text('onm-c2-sd', g[2].map(function (r) { return '<div style="margin-bottom:6px">' + jp(r[0], r[1], r[2]) + '</div>'; }).join('') +
      '<div class="onm-ex" style="margin-top:8px;border-top:1px solid var(--line);padding-top:8px">' + jp(BD_EX[k][0], BD_EX[k][1], BD_EX[k][2]) + '</div>');
    return on.join(' ');
  };
  var BODY_SVG = '<svg viewBox="0 0 240 320" aria-hidden="true"><circle class="onm-sil" cx="120" cy="42" r="30"/>' +
    '<path class="onm-sil" d="M108 72h24v14h-24z"/><path class="onm-sil" d="M70 92q50-12 100 0l18 110-22 4-14-70v84l10 96h-26l-8-80-8 80h-26l10-96v-84l-14 70-22-4z"/></svg>';
  S.push({
    level: 'adv', id: 'onm-body', title: '痛みと体の感覚', pillar: '健康', file: 'body.md',
    tag: '日本の病院では<b>どんな痛みですか</b>と聞かれることがあります。ふつうはオノマトペで答えます。',
    code: bdCode.join('\n'),
    html:
      I('onm-c2-fig', BD_FIG[0], BD_FIG[1], BODY_SVG, { w: 240, cls: 'onm-body hidden' }) +
      Object.keys(BD_PIN).map(function (k) { return I('onm-c2-p-' + k, BD_PIN[k][0] - 11, BD_PIN[k][1] - 11, '', { cls: 'onm-pin hidden' }); }).join('') +
      I('onm-c2-q', 330, 90, '<div class="hd">病院で</div><div class="onm-q">どんな痛みですか。</div><div class="onm-ro" style="margin:0">donna itami desu ka</div><div class="onm-en">「どのような痛みですか。」</div>', { w: 430, cls: 'card blue hidden' }) +
      I('onm-c2-sd', 330, 64, '', { w: 430, cls: 'card red hidden' }) +
      I('onm-c2-bl', 330, 64, '<div class="hd">いつから + どこが + どんなふうに</div><div class="onm-build">' + BD_PARTS.map(function (p, k) {
        return '<span class="' + p[3] + '" id="onm-c2-b' + k + '">' + p[0] + '<small>' + p[1] + '</small>' + (p[2] ? '<small>' + p[2] + '</small>' : '') + '</span>';
      }).join('') + '</div><div class="onm-en" style="margin-top:8px">「昨夜から頭が脈打つように痛みます。」</div>', { w: 430, cls: 'card green hidden' }) +
      moral('onm-c2-moral', 'いつから・どこが・どんなふうに。一般的な学習用で、医療上の助言ではありません'),
    steps: [
      { line: bdAt('体', 'どんな痛み'), say: '看護師や医師に<b>どんな痛みですか</b>と聞かれたら、短いオノマトペで答えるのが自然です。', run: function (a) {
        a.rm(PIN_IDS, 'onm-pulse onm-pound onm-spin');
        paint(a, bdAll, 'onm-c2-fig onm-c2-q');
      }, wait: 3600 },
      { line: bdAt('頭 · ', 'ずきずき · ', 'がんがん · '), say: '頭：<b>ずきずき</b>は脈に合わせて痛み、<b>がんがん</b>はハンマーでたたかれるように痛みます。', run: function (a) { paint(a, bdAll, bdGroup(a, 0)); }, wait: 4000 },
      { line: bdAt('くらくら · ', 'ふらふら · '), say: '<b>くらくら</b>はめまいで部屋が回る感じ、<b>ふらふら</b>は足に力が入らずおぼつかない感じです。', run: function (a) { paint(a, bdAll, bdGroup(a, 1)); }, wait: 4000 },
      { line: bdAt('お腹 · ', 'きりきり · ', 'しくしく · '), say: 'お腹：<b>きりきり</b>は鋭くねじれる痛み、<b>しくしく</b>はなかなか消えない鈍い痛みです。', run: function (a) { paint(a, bdAll, bdGroup(a, 2)); }, wait: 4000 },
      { line: bdAt('むかむか · '), say: '<b>むかむか</b>は胃のあたりが気持ち悪いこと。注意：腹が立つ意味もあります。', run: function (a) { paint(a, bdAll, bdGroup(a, 3)); }, wait: 3800 },
      { line: bdAt('肌・のど', 'ひりひり · ', 'ちくちく · '), say: '肌：<b>ひりひり</b>は日焼けや辛い料理のようにしみる感じ、<b>ちくちく</b>はウールのセーターのように刺す感じです。', run: function (a) { paint(a, bdAll, bdGroup(a, 4)); }, wait: 4000 },
      { line: bdAt('いがいが · ', 'ぞくぞく · '), say: '<b>いがいが</b>はのどのいがらっぽさ、<b>ぞくぞく</b>は背中の寒気で、熱が出る前によくあります。', run: function (a) { paint(a, bdAll, bdGroup(a, 5)); }, wait: 4000 },
      { line: bdAt('伝え方', 'いつから', '昨日の夜から'), say: '三つに分けて言いましょう。<b>いつから</b>、<b>どこが</b>、<b>どんなふうに</b>。昨日の夜から、頭がずきずきします。', run: function (a) {
        a.rm(PIN_IDS, 'onm-pulse onm-pound onm-spin'); a.add('onm-c2-p-head', 'onm-pulse');
        BD_PARTS.forEach(function (p, k) { a.later(300 + k * 350, function () { a.flash('onm-c2-b' + k); }); });
        paint(a, bdAll, 'onm-c2-fig onm-c2-p-head onm-c2-bl');
      }, wait: 4400 },
      { line: bdAt('まとめ', '教育用'), say: '必要になる前に練習しておきましょう。これは<b>語学の練習</b>であり、医療上の助言ではありません。日本で緊急のときは 119 に電話します。', run: function (a) {
        a.rm(PIN_IDS, 'onm-pulse onm-pound onm-spin'); a.add('onm-c2-p-head', 'onm-pulse');
        paint(a, bdAll, 'onm-c2-fig onm-c2-p-head onm-c2-bl onm-c2-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. Into English ======================= */
  var trCode = [
    '# 翻訳 · 日本語：様子の言葉 + ふつうの動詞',
    '英語：豊かな一語が両方を担う（動詞ひとつ）',
    '',
    '# 見る · みる',
    'じろじろ見る → stare（じっと見る）',
    'ちらっと見る → glance（一瞬見る）',
    'きょろきょろ見回す → look around nervously（落ち着きなく見回す）',
    '# 笑う · わらう',
    'にこにこ笑う → beam（満面の笑み）',
    'くすくす笑う → giggle（くすっと笑う）',
    'げらげら笑う → roar with laughter（大笑いする）',
    '# 歩く · あるく',
    'ぶらぶら歩く → stroll（散歩する）',
    'とぼとぼ歩く → trudge（重い足取りで歩く）',
    'よちよち歩く → toddle（幼児が歩く）',
    '',
    '# 四つの方法 · 訳し方の四つの方針',
    '1 豊かな動詞を選ぶ（stare, giggle）',
    '2 副詞にする：雪がしんしんと降る → snow falls silently',
    '3 省く：トントンとたたく → knock',
    '4 残す（注をつける）：もちもち → “mochi-mochi” (soft and chewy)',
    '',
    '# まとめ',
    '- 動詞に任せる'
  ];
  var trAt = finder(trCode, 'translate');
  /* groups: [verb jp, reading, gloss, rows [jp phrase, reading, english]] */
  var TR = [
    ['見る', 'miru', '「見る」', [['じろじろ見る', 'jiro-jiro miru', 'stare'], ['ちらっと見る', 'chiratto miru', 'glance'], ['きょろきょろ見回す', 'kyoro-kyoro mimawasu', 'look around nervously']]],
    ['笑う', 'warau', '「笑う」', [['にこにこ笑う', 'niko-niko warau', 'beam'], ['くすくす笑う', 'kusu-kusu warau', 'giggle'], ['げらげら笑う', 'gera-gera warau', 'roar with laughter']]],
    ['歩く', 'aruku', '「歩く」', [['ぶらぶら歩く', 'bura-bura aruku', 'stroll'], ['とぼとぼ歩く', 'tobo-tobo aruku', 'trudge'], ['よちよち歩く', 'yochi-yochi aruku', 'toddle']]]
  ];
  TR.forEach(function (g) { trAt('# ' + g[0]); g[3].forEach(function (r) { trAt(r[0] + ' → '); }); });
  var TR_Y = [110, 186, 262], TR_LX = 60, TR_RX = 500, TR_W = 240;
  var TR_STRAT = [['豊かな動詞', 'じろじろ見る → stare（じっと見る）'], ['副詞にする', 'しんしんと降る → falls silently'], ['省く', 'トントンとたたく → knock'], ['残して注をつける', 'もちもち → “mochi-mochi” (soft and chewy)']];
  var trAll = ['onm-c3-st', 'onm-c3-eq', 'onm-c3-sg', 'onm-c3-ex', 'onm-c3-moral'].concat([0, 1, 2].map(function (k) { return 'onm-c3-l' + k; }))
    .concat([0, 1, 2].map(function (k) { return 'onm-c3-r' + k; })).concat([0, 1, 2].map(function (k) { return 'onm-c3-a' + k; }));
  var trGroup = function (a, k) {
    var g = TR[k], on = ['onm-c3-st'];
    a.text('onm-c3-st', jp(g[0], g[1], g[2]));
    g[3].forEach(function (r, j) {
      a.text('onm-c3-l' + j, r[0] + '<small>' + r[1] + '</small>');
      a.text('onm-c3-r' + j, r[2]);
      a.rm('onm-c3-a' + j, 'drawn');
      a.later(300 + j * 450, function () { a.draw('onm-c3-a' + j); });
      on.push('onm-c3-l' + j, 'onm-c3-r' + j, 'onm-c3-a' + j);
    });
    return on.join(' ');
  };
  var trStrat = function (a, n) {
    TR_STRAT.forEach(function (s, j) { if (j === n) a.add('onm-c3-s' + j, 'onm-on'); else a.rm('onm-c3-s' + j, 'onm-on'); });
  };
  var TR_EXS = [
    ['雪がしんしんと降る。', 'yuki ga shin-shin to furu', 'Snow falls silently.'],
    ['ドアをトントンとたたく。', 'doa o ton-ton to tataku', 'Knock on the door.（knock だけで音まで伝わる）'],
    ['もちもち食感のパン', 'mochi-mochi shokkan no pan', 'mochi-mochi (soft and chewy) bread']
  ];
  S.push({
    level: 'adv', id: 'onm-translate', title: '英語へ：動詞に任せる', pillar: '翻訳', file: 'translate.md',
    tag: '日本語は様子をオノマトペで表し、英語はふつう<b>動詞の中に</b>入れます。じろじろ見る は stare の一語です。',
    code: trCode.join('\n'),
    html:
      I('onm-c3-st', 250, 14, '', { w: 300, cls: 'onm-strip purple hidden' }) +
      I('onm-c3-eq', 100, 140, '<div class="onm-build" style="justify-content:center"><span class="purple">じろじろ<small>様子</small></span><b>+</b><span class="gray">見る<small>動詞</small></span><b>=</b><span class="green">stare<small>英語の動詞一つ</small></span></div>', { w: 600, cls: 'hidden' }) +
      [0, 1, 2].map(function (k) {
        return I('onm-c3-l' + k, TR_LX, TR_Y[k], '', { w: TR_W, cls: 'card purple onm-col hidden' }) +
          I('onm-c3-r' + k, TR_RX, TR_Y[k] + 8, '', { w: TR_W, cls: 'card green onm-col hidden' });
      }).join('') +
      svg([0, 1, 2].map(function (k) { return wire('onm-c3-a' + k, 'M ' + (TR_LX + TR_W + 8) + ' ' + (TR_Y[k] + 26) + ' L ' + (TR_RX - 8) + ' ' + (TR_Y[k] + 26), { cls: 'onm-arrow hidden' }); }).join('')) +
      I('onm-c3-sg', 40, 60, '<div class="hd">四つの方針</div><div class="onm-strat">' + TR_STRAT.map(function (s, j) {
        return '<div id="onm-c3-s' + j + '"><b>' + (j + 1) + ' · ' + s[0] + '</b> · ' + s[1] + '</div>';
      }).join('') + '</div>', { w: 720, cls: 'card purple hidden' }) +
      I('onm-c3-ex', 40, 250, '', { w: 720, cls: 'card gray onm-ex hidden' }) +
      moral('onm-c3-moral', '英語の動詞に様子を運ばせる'),
    steps: [
      { line: trAt('翻訳', '動詞ひとつ'), say: '日本語はよく<b>様子 + ふつうの動詞</b>で言います。英語は両方を<b>一つの動詞</b>に詰めます。', run: function (a) {
        a.text('onm-c3-st', jp('翻訳', 'hon’yaku', '「翻訳」'));
        paint(a, trAll, 'onm-c3-st onm-c3-eq');
      }, wait: 3800 },
      { line: trAt('# 見る', 'じろじろ見る'), say: '見る方法が三つ：<b>じろじろ</b>は stare、<b>ちらっと</b>は glance、<b>きょろきょろ</b>は look around nervously。', run: function (a) {
        paint(a, trAll, trGroup(a, 0));
      }, wait: 4400 },
      { line: trAt('# 笑う', 'にこにこ笑う'), say: '笑い方が三つ：<b>にこにこ</b>は beam、<b>くすくす</b>は giggle、<b>げらげら</b>は roar with laughter。', run: function (a) {
        paint(a, trAll, trGroup(a, 1));
      }, wait: 4400 },
      { line: trAt('# 歩く', 'ぶらぶら歩く'), say: '歩き方が三つ：<b>ぶらぶら</b>は stroll、<b>とぼとぼ</b>は trudge、<b>よちよち</b>は toddle。', run: function (a) {
        paint(a, trAll, trGroup(a, 2));
      }, wait: 4400 },
      { line: trAt('四つの方法', '豊かな動詞'), say: 'これが方針その一、<b>豊かな動詞</b>です。合う動詞がないときのために、あと三つあります。', run: function (a) {
        trStrat(a, 0);
        a.text('onm-c3-ex', jp('彼にじろじろ見られた。', 'kare ni jiro-jiro mirareta', 'He stared at me.'));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('副詞'), say: '方針その二は<b>副詞</b>。雪がしんしんと降る は snow falls silently になります。', run: function (a) {
        trStrat(a, 1); a.text('onm-c3-ex', jp(TR_EXS[0][0], TR_EXS[0][1], TR_EXS[0][2]));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('省く'), say: '方針その三は、動詞がすでに表しているなら<b>省く</b>こと。トントンとたたく は knock だけです。', run: function (a) {
        trStrat(a, 2); a.text('onm-c3-ex', jp(TR_EXS[1][0], TR_EXS[1][1], TR_EXS[1][2]));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('残す'), say: '方針その四は、短い注をつけて<b>残す</b>こと。言葉そのものが魅力になるブランド、メニュー、マンガで使います。', run: function (a) {
        trStrat(a, 3); a.text('onm-c3-ex', jp(TR_EXS[2][0], TR_EXS[2][1], TR_EXS[2][2]));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('まとめ', '動詞に任せる'), say: '目安：<b>動詞に様子を運ばせる</b>。合う動詞がないときだけ、ほかの方針を使います。', run: function (a) {
        trStrat(a, 0);
        paint(a, trAll, 'onm-c3-sg onm-c3-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'onm-texture': {
      facts: [
        ['食感 shokkan', '口の中での手ざわり。日本のメニューやパッケージによく出る言葉'],
        ['サクサク', '軽く空気を含んだ歯ざわり：天ぷら、パイ生地、クッキー'],
        ['カリカリ', '硬い歯ごたえ：焼いたベーコン、トーストの耳'],
        ['もちもち', '柔らかく、弾力があり、かみごたえがある：ベーグル、一部のパンや麺'],
        ['とろとろ', 'とろける、またはとろみがある：チーズ、半熟卵、煮込んだ肉']
      ],
      pitfalls: [
        '柔らかいケーキをサクサクと言うこと。歯ごたえが必要な言葉です。',
        'ねばねばをほとんどの食べ物のほめ言葉に使うこと。納豆やオクラには合いますが、パンには合いません。',
        'のりを忘れること：丁寧な文章では もちもちパン ではなく もちもちのパン や もちもちしたパン（広告では省くこともある）。'
      ],
      uses: [
        '友だちと食べ物を注文したり話したりする。',
        '商品のコピーを読む：新食感、もちもち食感、サクサク食感。',
        'おいしい 以上のことを伝えるレビューを書く。'
      ],
      interview: [
        { q: 'サクサクとカリカリの違いは？', a: 'サクサクは天ぷらの衣のように軽く空気を含みます。カリカリは焼いたベーコンのように硬く詰まっています。' },
        { q: '外はパリッと、中は柔らかい料理を表してください。', a: '外はカリッと、中はふわふわです。（とろけるなら 中はトロッと）' }
      ]
    },
    'onm-body': {
      facts: [
        ['ずきずき', '脈に合わせて打つ痛み：頭痛、歯痛'],
        ['がんがん', '重くたたかれるような痛み。ひどい頭痛によく使う'],
        ['きりきり', '鋭く、ねじれるような胃の痛み'],
        ['しくしく', '鈍く、しつこく続く痛み'],
        ['119', '日本の消防・救急の緊急番号']
      ],
      pitfalls: [
        '痛いです だけで済ませること。どこが、どんなふうに、いつからを加えましょう。',
        'くらくら（めまい）と ふらふら（足元がおぼつかない、力が入らない）を混同すること。',
        'むかむかが吐き気だけでなく怒りも表すことを忘れること。'
      ],
      uses: [
        '病院や薬局で症状を説明する。',
        '上司に早退の理由を伝える。',
        '夜更かしのあとに 頭ががんがんする と言う友だちを理解する。'
      ],
      interview: [
        { q: '今朝から頭が脈打つように痛みます。言ってみてください。', a: '今朝から、頭がずきずきします。' },
        { q: 'ぞくぞくする はどういう意味？', a: '背中の寒気で、熱が出る前によくあります。わくわくするような興奮を表すこともあります。' }
      ]
    },
    'onm-translate': {
      facts: [
        ['じろじろ見る', 'stare'],
        ['ちらっと見る', 'glance'],
        ['くすくす笑う', 'giggle、chuckle：くすくす笑う'],
        ['とぼとぼ歩く', 'trudge：重い足取りで歩く'],
        ['ぶらぶら歩く', 'stroll：目的もなくぶらぶら歩く']
      ],
      pitfalls: [
        '一語ずつ訳すこと：he stared ではなく “he looked in a staring way” としてしまう。',
        '読者に通じない英語の音の言葉を作ること。',
        'すべてをローマ字で残すこと。注がないと雑音のように読めます。'
      ],
      uses: [
        '商品コピー、字幕、マンガ、小説を翻訳する。',
        '日本人の同僚のために自然な英語のメールを書く。',
        '逆向き：英語の動詞の裏にある日本語の言葉を見つける。'
      ],
      interview: [
        { q: 'にこにこしながら話す はどう訳す？', a: '“Talk with a warm smile” または “beam while talking”。様子を動詞か短い句に入れます。' },
        { q: '日本語の言葉を残すのはいつ？', a: 'ブランド、メニュー、マンガの効果音のように言葉そのものが魅力のとき。短い注を添えます。' }
      ]
    }
  });
})();

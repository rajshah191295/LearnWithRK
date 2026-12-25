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
    '# 食感 · texture, the feel of food',
    '← crisp, hard · soft →   ↑ dry · ↓ moist, sticky',
    '',
    'カリカリ · hard and crunchy (fried bacon)',
    'パリパリ · thin, snaps (nori, crisps)',
    'サクサク · light, airy crunch (tempura)',
    'シャキシャキ · fresh, crisp and juicy (lettuce)',
    'ほくほく · hot, soft and crumbly (baked sweet potato)',
    'ふわふわ · light and fluffy (an omelette)',
    'もちもち · soft, springy, chewy (bagels)',
    'ぷるぷる · jiggly (pudding)',
    'とろとろ · melting, thick and runny (cheese)',
    'ねばねば · sticky and stringy (natto)',
    '',
    '# メニューの形 · the menu pattern',
    '外はカリッ、中はトロッ · crisp outside, melting inside',
    '',
    '# まとめ',
    '- 硬さ × 水分で選ぶ · choose by hardness and moisture'
  ];
  var txAt = finder(txCode, 'texture');
  /* [word, reading, gloss, soft 0-100, moist 0-100, tone, example, reading, english] */
  var TX = [
    ['カリカリ', 'kari-kari', '“hard and crunchy”', 6, 10, 'amber', 'ベーコンをカリカリに焼いた。', 'bēkon o kari-kari ni yaita', '“I fried the bacon until crunchy.”'],
    ['パリパリ', 'pari-pari', '“thin and snappy”', 30, 0, 'amber', 'のりがパリパリでおいしい。', 'nori ga pari-pari de oishii', '“The nori is nice and crisp.”'],
    ['サクサク', 'saku-saku', '“light, airy crunch”', 36, 22, 'amber', '揚げたての天ぷらはサクサクだ。', 'agetate no tenpura wa saku-saku da', '“Fresh tempura is light and crisp.”'],
    ['シャキシャキ', 'shaki-shaki', '“fresh and crisp”', 12, 62, 'green', 'シャキシャキのレタスでサラダを作る。', 'shaki-shaki no retasu de sarada o tsukuru', '“I make a salad with crisp lettuce.”'],
    ['ほくほく', 'hoku-hoku', '“hot, soft, crumbly”', 66, 30, 'amber', '冬はほくほくの焼き芋が食べたくなる。', 'fuyu wa hoku-hoku no yakiimo ga tabetaku naru', '“In winter I crave a hot baked sweet potato.”'],
    ['ふわふわ', 'fuwa-fuwa', '“light and fluffy”', 84, 14, 'blue', 'ふわふわのオムレツを注文した。', 'fuwa-fuwa no omuretsu o chūmon shita', '“I ordered a fluffy omelette.”'],
    ['もちもち', 'mochi-mochi', '“soft, springy, chewy”', 64, 50, 'purple', 'このベーグルはもちもちしている。', 'kono bēguru wa mochi-mochi shite iru', '“This bagel is soft and chewy.”'],
    ['ぷるぷる', 'puru-puru', '“jiggly”', 86, 62, 'purple', 'ぷるぷるのプリンが好きだ。', 'puru-puru no purin ga suki da', '“I love a wobbly pudding.”'],
    ['とろとろ', 'toro-toro', '“melting, runny”', 88, 84, 'red', 'チーズがとろとろに溶けた。', 'chīzu ga toro-toro ni toketa', '“The cheese melted until gooey.”'],
    ['ねばねば', 'neba-neba', '“sticky, stringy”', 62, 90, 'red', '納豆はよく混ぜるとねばねばになる。', 'nattō wa yoku mazeru to neba-neba ni naru', '“Stir natto well and it gets stringy.”']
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
    level: 'adv', id: 'onm-texture', title: 'Food Texture: サクサク to もちもち', pillar: 'Food', file: 'texture.md',
    tag: 'Japanese food talk leans on <b>食感</b> (shokkan), texture. Place each word by <b>hardness</b> and <b>moisture</b> and they stop blurring.',
    code: txCode.join('\n'),
    html:
      I('onm-c1-map', TX_MX, TX_MY, '', { w: TX_MW, h: TX_MH, cls: 'onm-map hidden' }) +
      I('onm-c1-ax0', TX_MX + 14, TX_MY + TX_MH / 2 + 6, '← crisp, hard', { w: 120, cls: 'onm-ax hidden' }) +
      I('onm-c1-ax1', TX_MX + TX_MW - 72, TX_MY + TX_MH / 2 + 6, 'soft →', { w: 60, cls: 'onm-ax hidden' }) +
      I('onm-c1-ax2', TX_MX + TX_MW / 2 + 8, TX_MY + 8, '↑ dry', { w: 80, cls: 'onm-ax hidden' }) +
      I('onm-c1-ax3', TX_MX + TX_MW / 2 + 8, TX_MY + TX_MH - 24, '↓ moist, sticky', { w: 130, cls: 'onm-ax hidden' }) +
      TX.map(function (t, k) { var p = txPos(t); return I('onm-c1-w' + k, p[0], p[1], t[0], { cls: 'onm-tok ' + t[5] + ' hidden' }); }).join('') +
      I('onm-c1-st', 528, 56, jp('食感', 'shokkan', '“texture in the mouth”'), { w: 252, cls: 'onm-strip amber hidden' }) +
      I('onm-c1-sd', 528, 56, '', { w: 252, cls: 'card onm-side gray hidden' }) +
      I('onm-c1-bt', 528, 56, '<div class="hd">menu pattern · ABっ</div><div class="onm-bite" style="margin:6px auto"><b class="onm-out">カリッ</b><b class="onm-in">トロッ</b></div>' +
        jp('外はカリッ、中はトロッ。', 'soto wa kari, naka wa toro', '“Crisp outside, melting inside.”'), { w: 252, cls: 'card amber onm-ex hidden' }) +
      I('onm-c1-mt', 528, 56, '<div class="hd">match the food</div><div class="onm-match" id="onm-c1-mg">' + TX_MATCH.map(function (m) {
        return '<b>' + m[0] + '</b><span>→</span><b class="onm-ans amber">' + m[1] + '</b>';
      }).join('') + '</div>', { w: 252, cls: 'card gray hidden' }) +
      moral('onm-c1-moral', 'Choose a texture word by hardness and moisture'),
    steps: [
      { line: txAt('食感', '←'), say: 'In Japan, <b>texture</b> (食感) sells food as much as taste. Map it: crisp to soft, dry to moist.', run: function (a) {
        paint(a, txAll, txShow(a, 0, -1) + ' onm-c1-st');
      }, wait: 3800 },
      txStep(txAt('カリカリ · ', 'パリパリ · ', 'サクサク · '), 'The crisp family: <b>カリカリ</b> is hard and crunchy, <b>パリパリ</b> thin and snappy, <b>サクサク</b> light and airy.', 3, 2, [0, 1]),
      txStep(txAt('シャキシャキ · '), '<b>シャキシャキ</b> is crisp but <b>full of water</b>: fresh lettuce, bean sprouts, a raw onion.', 4, 3),
      txStep(txAt('ほくほく · ', 'ふわふわ · '), 'Soft and dry: <b>ほくほく</b> is hot and crumbly like a baked sweet potato; <b>ふわふわ</b> is light and full of air.', 6, 4, [5]),
      txStep(txAt('もちもち · '), '<b>もちもち</b> is soft but springy: it pushes back when you bite. Bakeries love this word.', 7, 6),
      txStep(txAt('ぷるぷる · ', 'とろとろ · ', 'ねばねば · '), 'Soft and wet: <b>ぷるぷる</b> wobbles, <b>とろとろ</b> melts and flows, <b>ねばねば</b> sticks and stretches.', 10, 8, [7, 9]),
      { line: txAt('メニューの形', '外はカリッ'), say: 'Menus pair two <b>ABっ</b> snapshots: 外はカリッ、中はトロッ, “crisp outside, melting inside”.', run: function (a) {
        var on = txShow(a, 10, -1);
        a.add('onm-c1-w0', 'onm-on'); a.add('onm-c1-w8', 'onm-on');
        paint(a, txAll, on + ' onm-c1-bt');
      }, wait: 4200 },
      { line: txAt('サクサク · ', 'ほくほく · ', 'ぷるぷる · ', 'ねばねば · '), say: 'Check yourself: tempura is <b>サクサク</b>, natto <b>ねばねば</b>, pudding <b>ぷるぷる</b>, baked sweet potato <b>ほくほく</b>.', run: function (a) {
        var on = txShow(a, 10, -1);
        a.rm('onm-c1-mg', 'onm-done');
        a.later(1200, function () { a.add('onm-c1-mg', 'onm-done'); [2, 9, 7, 4].forEach(function (k) { a.add('onm-c1-w' + k, 'onm-on'); }); });
        paint(a, txAll, on + ' onm-c1-mt');
      }, wait: 4400 },
      { line: txAt('まとめ', '硬さ'), say: 'To describe any food, ask two questions: <b>how hard?</b> and <b>how moist?</b> The word sits where the answers meet.', run: function (a) {
        a.add('onm-c1-mg', 'onm-done');
        paint(a, txAll, txShow(a, 10, -1) + ' onm-c1-st onm-c1-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 8. Pain and body feelings ======================= */
  var bdCode = [
    '# 体 · telling someone how it feels',
    'Clinic: どんな痛みですか。 What kind of pain?',
    '',
    '# 頭 · head',
    'ずきずき · throbbing, with the pulse',
    'がんがん · pounding, like a hammer',
    'くらくら · dizzy, the room spins',
    'ふらふら · unsteady on your feet',
    '# お腹 · stomach',
    'きりきり · sharp, twisting',
    'しくしく · dull, nagging',
    'むかむか · queasy (also: angry)',
    '# 肌・のど · skin and throat',
    'ひりひり · stinging (sunburn, spicy food)',
    'ちくちく · prickly (a wool sweater)',
    'いがいが · scratchy throat',
    'ぞくぞく · chills down the back',
    '',
    '# 伝え方 · say it in three parts',
    'いつから + どこが + どんなふうに',
    '昨日の夜から、頭がずきずきします。',
    '',
    '# まとめ',
    '- 教育用です · general education, not medical advice'
  ];
  var bdAt = finder(bdCode, 'body');
  /* body spots on the figure: [id, x, y] in stage px */
  var BD_FIG = [50, 62];
  var BD_PIN = { head: [176, 92], legs: [196, 330], belly: [176, 210], arm: [116, 196], throat: [176, 138], back: [214, 168] };
  /* groups: [pins, pin animation, rows [word, reading, gloss]] */
  var BD = [
    [['head'], 'onm-pulse', [['ずきずき', 'zuki-zuki', '“throbbing, with the pulse”'], ['がんがん', 'gan-gan', '“pounding, like a hammer”']]],
    [['head', 'legs'], 'onm-spin', [['くらくら', 'kura-kura', '“dizzy, the room spins”'], ['ふらふら', 'fura-fura', '“unsteady on your feet”']]],
    [['belly'], 'onm-pound', [['きりきり', 'kiri-kiri', '“sharp, twisting”'], ['しくしく', 'shiku-shiku', '“dull, nagging”']]],
    [['belly'], 'onm-pulse', [['むかむか', 'muka-muka', '“queasy; also angry”']]],
    [['arm'], 'onm-pulse', [['ひりひり', 'hiri-hiri', '“stinging”'], ['ちくちく', 'chiku-chiku', '“prickly”']]],
    [['throat', 'back'], 'onm-pulse', [['いがいが', 'iga-iga', '“scratchy throat”'], ['ぞくぞく', 'zoku-zoku', '“chills”']]]
  ];
  BD.forEach(function (g) { g[2].forEach(function (r) { bdAt(r[0] + ' · '); }); g[0].forEach(function (p) { if (!BD_PIN[p]) throw new Error('body: pin ' + p); }); });
  var BD_EX = [
    ['朝から頭がずきずきする。', 'asa kara atama ga zuki-zuki suru', '“My head has been throbbing since morning.”'],
    ['立ち上がったら、くらくらした。', 'tachiagattara, kura-kura shita', '“When I stood up, I felt dizzy.”'],
    ['胃がきりきり痛む。', 'i ga kiri-kiri itamu', '“I have a sharp pain in my stomach.”'],
    ['船に乗って、胸がむかむかしてきた。', 'fune ni notte, mune ga muka-muka shite kita', '“On the boat, I started to feel sick.”'],
    ['日焼けで背中がひりひりする。', 'hiyake de senaka ga hiri-hiri suru', '“My back stings from sunburn.”'],
    ['のどがいがいがして、背中がぞくぞくする。', 'nodo ga iga-iga shite, senaka ga zoku-zoku suru', '“My throat is scratchy and I have chills.”']
  ];
  if (BD_EX.length !== BD.length) throw new Error('body: one example per group');
  var BD_PARTS = [['昨日の夜から', 'kinō no yoru kara', 'since when', 'blue'], ['頭が', 'atama ga', 'where', 'green'], ['ずきずき', 'zuki-zuki', 'how', 'red'], ['します。', 'shimasu', '', 'gray']];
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
    level: 'adv', id: 'onm-body', title: 'Pain and Body Feelings', pillar: 'Health', file: 'body.md',
    tag: 'At a clinic in Japan you may hear <b>どんな痛みですか</b>, “what kind of pain?”. Onomatopoeia are the usual answer.',
    code: bdCode.join('\n'),
    html:
      I('onm-c2-fig', BD_FIG[0], BD_FIG[1], BODY_SVG, { w: 240, cls: 'onm-body hidden' }) +
      Object.keys(BD_PIN).map(function (k) { return I('onm-c2-p-' + k, BD_PIN[k][0] - 11, BD_PIN[k][1] - 11, '', { cls: 'onm-pin hidden' }); }).join('') +
      I('onm-c2-q', 330, 90, '<div class="hd">at the clinic</div><div class="onm-q">どんな痛みですか。</div><div class="onm-ro" style="margin:0">donna itami desu ka</div><div class="onm-en">“What kind of pain is it?”</div>', { w: 430, cls: 'card blue hidden' }) +
      I('onm-c2-sd', 330, 64, '', { w: 430, cls: 'card red hidden' }) +
      I('onm-c2-bl', 330, 64, '<div class="hd">since when + where + how</div><div class="onm-build">' + BD_PARTS.map(function (p, k) {
        return '<span class="' + p[3] + '" id="onm-c2-b' + k + '">' + p[0] + '<small>' + p[1] + '</small>' + (p[2] ? '<small>' + p[2] + '</small>' : '') + '</span>';
      }).join('') + '</div><div class="onm-en" style="margin-top:8px">“My head has been throbbing since last night.”</div>', { w: 430, cls: 'card green hidden' }) +
      moral('onm-c2-moral', 'Since when, where, how. General education, not medical advice'),
    steps: [
      { line: bdAt('体', 'どんな痛み'), say: 'A nurse or doctor may ask <b>どんな痛みですか</b>. A short onomatopoeia is the natural answer.', run: function (a) {
        a.rm(PIN_IDS, 'onm-pulse onm-pound onm-spin');
        paint(a, bdAll, 'onm-c2-fig onm-c2-q');
      }, wait: 3600 },
      { line: bdAt('頭 · ', 'ずきずき · ', 'がんがん · '), say: 'Head: <b>ずきずき</b> throbs with your pulse; <b>がんがん</b> pounds like a hammer.', run: function (a) { paint(a, bdAll, bdGroup(a, 0)); }, wait: 4000 },
      { line: bdAt('くらくら · ', 'ふらふら · '), say: '<b>くらくら</b> is dizziness, the room spinning; <b>ふらふら</b> is weak, unsteady legs.', run: function (a) { paint(a, bdAll, bdGroup(a, 1)); }, wait: 4000 },
      { line: bdAt('お腹 · ', 'きりきり · ', 'しくしく · '), say: 'Stomach: <b>きりきり</b> is a sharp, twisting pain; <b>しくしく</b> is a dull ache that will not go away.', run: function (a) { paint(a, bdAll, bdGroup(a, 2)); }, wait: 4000 },
      { line: bdAt('むかむか · '), say: '<b>むかむか</b> is feeling sick to your stomach. Careful: it also means getting angry.', run: function (a) { paint(a, bdAll, bdGroup(a, 3)); }, wait: 3800 },
      { line: bdAt('肌・のど', 'ひりひり · ', 'ちくちく · '), say: 'Skin: <b>ひりひり</b> stings, like sunburn or spicy food; <b>ちくちく</b> prickles, like a wool sweater.', run: function (a) { paint(a, bdAll, bdGroup(a, 4)); }, wait: 4000 },
      { line: bdAt('いがいが · ', 'ぞくぞく · '), say: '<b>いがいが</b> is a scratchy throat; <b>ぞくぞく</b> is chills down your back, often before a fever.', run: function (a) { paint(a, bdAll, bdGroup(a, 5)); }, wait: 4000 },
      { line: bdAt('伝え方', 'いつから', '昨日の夜から'), say: 'Say it in three parts: <b>since when</b>, <b>where</b>, <b>how</b>. 昨日の夜から、頭がずきずきします。', run: function (a) {
        a.rm(PIN_IDS, 'onm-pulse onm-pound onm-spin'); a.add('onm-c2-p-head', 'onm-pulse');
        BD_PARTS.forEach(function (p, k) { a.later(300 + k * 350, function () { a.flash('onm-c2-b' + k); }); });
        paint(a, bdAll, 'onm-c2-fig onm-c2-p-head onm-c2-bl');
      }, wait: 4400 },
      { line: bdAt('まとめ', '教育用'), say: 'Practise the words before you need them. This is <b>language practice only</b>, not medical advice; in an emergency in Japan, call 119.', run: function (a) {
        a.rm(PIN_IDS, 'onm-pulse onm-pound onm-spin'); a.add('onm-c2-p-head', 'onm-pulse');
        paint(a, bdAll, 'onm-c2-fig onm-c2-p-head onm-c2-bl onm-c2-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. Into English ======================= */
  var trCode = [
    '# 翻訳 · Japanese: manner word + plain verb',
    'English: one rich verb does both jobs (動詞ひとつ)',
    '',
    '# 見る · look',
    'じろじろ見る → stare',
    'ちらっと見る → glance',
    'きょろきょろ見回す → look around nervously',
    '# 笑う · laugh',
    'にこにこ笑う → beam',
    'くすくす笑う → giggle',
    'げらげら笑う → roar with laughter',
    '# 歩く · walk',
    'ぶらぶら歩く → stroll',
    'とぼとぼ歩く → trudge',
    'よちよち歩く → toddle',
    '',
    '# 四つの方法 · four strategies',
    '1 A richer verb · 豊かな動詞 (stare, giggle)',
    '2 An adverb · 副詞: 雪がしんしんと降る → snow falls silently',
    '3 Drop it · 省く: トントンとたたく → knock',
    '4 Keep it with a note · 残す: もちもち → “mochi-mochi” (soft and chewy)',
    '',
    '# まとめ',
    '- 動詞に任せる · let the verb carry the manner'
  ];
  var trAt = finder(trCode, 'translate');
  /* groups: [verb jp, reading, gloss, rows [jp phrase, reading, english]] */
  var TR = [
    ['見る', 'miru', '“look”', [['じろじろ見る', 'jiro-jiro miru', 'stare'], ['ちらっと見る', 'chiratto miru', 'glance'], ['きょろきょろ見回す', 'kyoro-kyoro mimawasu', 'look around nervously']]],
    ['笑う', 'warau', '“laugh”', [['にこにこ笑う', 'niko-niko warau', 'beam'], ['くすくす笑う', 'kusu-kusu warau', 'giggle'], ['げらげら笑う', 'gera-gera warau', 'roar with laughter']]],
    ['歩く', 'aruku', '“walk”', [['ぶらぶら歩く', 'bura-bura aruku', 'stroll'], ['とぼとぼ歩く', 'tobo-tobo aruku', 'trudge'], ['よちよち歩く', 'yochi-yochi aruku', 'toddle']]]
  ];
  TR.forEach(function (g) { trAt('# ' + g[0]); g[3].forEach(function (r) { trAt(r[0] + ' → '); }); });
  var TR_Y = [110, 186, 262], TR_LX = 60, TR_RX = 500, TR_W = 240;
  var TR_STRAT = [['A richer verb', 'じろじろ見る → stare'], ['An adverb', 'しんしんと降る → falls silently'], ['Drop it', 'トントンとたたく → knock'], ['Keep it, add a note', 'もちもち → “mochi-mochi” (soft and chewy)']];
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
    ['雪がしんしんと降る。', 'yuki ga shin-shin to furu', '“Snow falls silently.”'],
    ['ドアをトントンとたたく。', 'doa o ton-ton to tataku', '“Knock on the door.” (knock already says it)'],
    ['もちもち食感のパン', 'mochi-mochi shokkan no pan', '“mochi-mochi (soft and chewy) bread”']
  ];
  S.push({
    level: 'adv', id: 'onm-translate', title: 'Into English: Let the Verb Do It', pillar: 'Translation', file: 'translate.md',
    tag: 'Japanese puts the manner in an onomatopoeia; English usually puts it <b>in the verb</b>. じろじろ見る is simply “stare”.',
    code: trCode.join('\n'),
    html:
      I('onm-c3-st', 250, 14, '', { w: 300, cls: 'onm-strip purple hidden' }) +
      I('onm-c3-eq', 100, 140, '<div class="onm-build" style="justify-content:center"><span class="purple">じろじろ<small>manner</small></span><b>+</b><span class="gray">見る<small>look</small></span><b>=</b><span class="green">stare<small>one English verb</small></span></div>', { w: 600, cls: 'hidden' }) +
      [0, 1, 2].map(function (k) {
        return I('onm-c3-l' + k, TR_LX, TR_Y[k], '', { w: TR_W, cls: 'card purple onm-col hidden' }) +
          I('onm-c3-r' + k, TR_RX, TR_Y[k] + 8, '', { w: TR_W, cls: 'card green onm-col hidden' });
      }).join('') +
      svg([0, 1, 2].map(function (k) { return wire('onm-c3-a' + k, 'M ' + (TR_LX + TR_W + 8) + ' ' + (TR_Y[k] + 26) + ' L ' + (TR_RX - 8) + ' ' + (TR_Y[k] + 26), { cls: 'onm-arrow hidden' }); }).join('')) +
      I('onm-c3-sg', 40, 60, '<div class="hd">four strategies</div><div class="onm-strat">' + TR_STRAT.map(function (s, j) {
        return '<div id="onm-c3-s' + j + '"><b>' + (j + 1) + ' · ' + s[0] + '</b> · ' + s[1] + '</div>';
      }).join('') + '</div>', { w: 720, cls: 'card purple hidden' }) +
      I('onm-c3-ex', 40, 250, '', { w: 720, cls: 'card gray onm-ex hidden' }) +
      moral('onm-c3-moral', 'Let the English verb carry the manner'),
    steps: [
      { line: trAt('翻訳', '動詞ひとつ'), say: 'Japanese often says <b>manner + plain verb</b>. English packs both into <b>one verb</b>.', run: function (a) {
        a.text('onm-c3-st', jp('翻訳', 'hon’yaku', '“translation”'));
        paint(a, trAll, 'onm-c3-st onm-c3-eq');
      }, wait: 3800 },
      { line: trAt('# 見る', 'じろじろ見る'), say: 'Three ways to look: <b>じろじろ</b> is to stare, <b>ちらっと</b> to glance, <b>きょろきょろ</b> to look around nervously.', run: function (a) {
        paint(a, trAll, trGroup(a, 0));
      }, wait: 4400 },
      { line: trAt('# 笑う', 'にこにこ笑う'), say: 'Three ways to laugh: <b>にこにこ</b> beam, <b>くすくす</b> giggle, <b>げらげら</b> roar with laughter.', run: function (a) {
        paint(a, trAll, trGroup(a, 1));
      }, wait: 4400 },
      { line: trAt('# 歩く', 'ぶらぶら歩く'), say: 'Three ways to walk: <b>ぶらぶら</b> stroll, <b>とぼとぼ</b> trudge, <b>よちよち</b> toddle.', run: function (a) {
        paint(a, trAll, trGroup(a, 2));
      }, wait: 4400 },
      { line: trAt('四つの方法', '豊かな動詞'), say: 'That is strategy one: <b>a richer verb</b>. There are three more for when no verb fits.', run: function (a) {
        trStrat(a, 0);
        a.text('onm-c3-ex', jp('彼にじろじろ見られた。', 'kare ni jiro-jiro mirareta', '“He stared at me.”'));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('副詞'), say: 'Strategy two: <b>an adverb</b>. 雪がしんしんと降る becomes “snow falls silently”.', run: function (a) {
        trStrat(a, 1); a.text('onm-c3-ex', jp(TR_EXS[0][0], TR_EXS[0][1], TR_EXS[0][2]));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('省く'), say: 'Strategy three: <b>drop it</b> when the verb already says it. トントンとたたく is just “knock”.', run: function (a) {
        trStrat(a, 2); a.text('onm-c3-ex', jp(TR_EXS[1][0], TR_EXS[1][1], TR_EXS[1][2]));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('残す'), say: 'Strategy four: <b>keep it</b> with a short note, for brands, menus and manga where the word is the charm.', run: function (a) {
        trStrat(a, 3); a.text('onm-c3-ex', jp(TR_EXS[2][0], TR_EXS[2][1], TR_EXS[2][2]));
        paint(a, trAll, 'onm-c3-sg onm-c3-ex');
      }, wait: 4000 },
      { line: trAt('まとめ', '動詞に任せる'), say: 'Rule of thumb: <b>let the verb carry the manner</b>. Reach for the other strategies only when no verb fits.', run: function (a) {
        trStrat(a, 0);
        paint(a, trAll, 'onm-c3-sg onm-c3-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'onm-texture': {
      facts: [
        ['食感 shokkan', 'texture in the mouth; a common word on Japanese menus and packaging'],
        ['サクサク', 'light, airy crunch: tempura, pie crust, cookies'],
        ['カリカリ', 'hard crunch: fried bacon, toasted crust'],
        ['もちもち', 'soft, springy and chewy: bagels, some breads and noodles'],
        ['とろとろ', 'melting or thick and runny: cheese, a soft egg, slow-cooked meat']
      ],
      pitfalls: [
        'Calling soft cake サクサク: that word needs crunch.',
        'Using ねばねば as praise for most foods: it fits natto and okra, not bread.',
        'Forgetting the glue: もちもちのパン or もちもちしたパン, not もちもちパン in careful writing (though ads drop it).'
      ],
      uses: [
        'Ordering and talking about food with friends.',
        'Reading product copy: 新食感, もちもち食感, サクサク食感.',
        'Writing a review that says more than おいしい.'
      ],
      interview: [
        { q: 'What is the difference between サクサク and カリカリ?', a: 'サクサク is light and airy, like tempura batter. カリカリ is harder and denser, like fried bacon.' },
        { q: 'Describe a dish that is crisp outside and soft inside.', a: '外はカリッと、中はふわふわです。 (or 中はトロッと if it melts)' }
      ]
    },
    'onm-body': {
      facts: [
        ['ずきずき', 'throbbing pain that beats with the pulse: a headache, a toothache'],
        ['がんがん', 'heavy pounding, often a bad headache'],
        ['きりきり', 'sharp, twisting stomach pain'],
        ['しくしく', 'dull, nagging ache that goes on'],
        ['119', 'the emergency number for fire and ambulance in Japan']
      ],
      pitfalls: [
        'Saying only 痛いです: add where, how and since when.',
        'Mixing くらくら (dizzy) with ふらふら (unsteady legs, weak).',
        'Forgetting that むかむか can mean anger as well as nausea.'
      ],
      uses: [
        'Describing symptoms at a clinic or pharmacy.',
        'Telling your manager why you need to leave early.',
        'Understanding a friend who says 頭ががんがんする after a late night.'
      ],
      interview: [
        { q: 'You have had a throbbing headache since this morning. Say it.', a: '今朝から、頭がずきずきします。' },
        { q: 'What does ぞくぞくする mean?', a: 'Chills down your back, often before a fever. It can also mean a thrill of excitement.' }
      ]
    },
    'onm-translate': {
      facts: [
        ['じろじろ見る', 'stare'],
        ['ちらっと見る', 'glance'],
        ['くすくす笑う', 'giggle, chuckle quietly'],
        ['とぼとぼ歩く', 'trudge, walk along dejectedly'],
        ['ぶらぶら歩く', 'stroll, wander with no aim']
      ],
      pitfalls: [
        'Translating word for word: “he looked in a staring way” instead of “he stared”.',
        'Inventing English sound words that readers will not understand.',
        'Keeping every word as romaji: it reads as noise without a gloss.'
      ],
      uses: [
        'Translating product copy, subtitles, manga and novels.',
        'Writing natural English emails for Japanese colleagues.',
        'Going the other way: finding the Japanese word behind an English verb.'
      ],
      interview: [
        { q: 'How would you translate にこにこしながら話す?', a: '“Talk with a warm smile” or “beam while talking”: put the manner in the verb or a short phrase.' },
        { q: 'When would you keep the Japanese word?', a: 'When the word itself is the charm, as in brands, menus or manga sound effects, and add a short gloss.' }
      ]
    }
  });
})();

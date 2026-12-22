/* Japanese Culture track — advanced lessons: Shinto & Buddhism in everyday life, aesthetics
 * (wabi-sabi, ma, mono no aware), omotenashi, monozukuri & kaizen.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); step `line`
 * numbers are 0-indexed note lines, looked up by text with `at(...)`.
 * Drawings are simple schematic SVGs (torii, temple, tea bowl, workshop) — never real people.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS: advanced.css (every class jc3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('jc3-moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var yen = function (v) { return '¥' + v.toLocaleString('en-US'); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('japanese-culture advanced: no note line for ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var region = function (id, x, y, w, h, label) {
    return I(id, x, y, '<span class="jc3-rl">' + label + '</span>', { w: w, h: h, cls: 'region jc3-reg' });
  };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b id="' + id + '-b">' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'jc3-box ' + (cls || 'gray') });
  };
  var cap = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'jc3-cap ' + (cls || '') + ' hidden' }); };
  /* speech bubble with a tail pointing down */
  var bub = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'jc3-bub ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= A1. Shinto & Buddhism in everyday life ======================= */
  var sbCode = [
    '# Shrine · jinja (神社) · Shinto',
    'Torii（鳥居）：神域への入り口となる門',
    '- bow lightly; walk at the side, not the centre',
    'Temizuya（手水舎）：水盤で身を清める',
    '- rinse left hand, right hand, mouth, then the ladle',
    'Prayer: 2 bows · 2 claps · 1 bow',
    '- nirei nihakushu ichirei (二礼二拍手一礼)',
    '',
    '# Temple · otera (お寺) · Buddhism',
    'Senkō（線香）：お線香の煙を手で体にあおぎかける',
    'Prayer: hands together (gasshō 合掌), no clapping',
    '',
    '# Life events',
    'Birth: first shrine visit (omiyamairi お宮参り)',
    'Wedding: Shinto rite or chapel style',
    'Funeral: usually Buddhist rites',
    '',
    '# To take home',
    'Omamori（お守り）：安全・学業・健康などを願うお守り',
    'Omikuji（おみくじ）：紙に書かれた運勢',
    '- bad luck? tie it up at the shrine and leave it',
    '',
    '# Both, not either',
    'Hatsumōde（初詣）：新年の参拝。神社でもお寺でも',
    '- most people do both, without a strong religious label'
  ];
  var sbAt = finder(sbCode);
  /* the shrine prayer sequence: b = bow, c = clap */
  var PRAYER = ['b', 'b', 'c', 'c', 'b'];
  var PR_LABEL = { b: 'bow', c: 'clap' };
  var cnt = function (arr, v) { return arr.filter(function (x) { return x === v; }).length; };
  if (cnt(PRAYER, 'b') !== 3 || cnt(PRAYER, 'c') !== 2 || PRAYER[4] !== 'b') throw new Error('shinto-buddhism: prayer data');
  var PURIFY = ['left hand', 'right hand', 'mouth (palm)', 'ladle handle'];
  var LIFE = [
    { t: 'Birth', s: 'shrine visit', c: 'amber' },
    { t: 'Wedding', s: 'shrine or chapel', c: 'blue' },
    { t: 'Funeral', s: 'Buddhist rites', c: 'purple' }
  ];
  var lifeX = function (k) { return 32 + k * 164; };

  var TORII = '<svg viewBox="0 0 120 100" width="120" height="100" aria-hidden="true">' +
    '<path class="jc3-ver" d="M2 12 Q60 2 118 12 L115 21 Q60 13 5 21 Z"/>' +
    '<rect class="jc3-ver" x="12" y="21" width="96" height="6"/>' +
    '<rect class="jc3-ver" x="56" y="27" width="8" height="12"/>' +
    '<rect class="jc3-ver" x="10" y="38" width="100" height="7"/>' +
    '<rect class="jc3-ver" x="25" y="21" width="9" height="74"/>' +
    '<rect class="jc3-ver" x="86" y="21" width="9" height="74"/>' +
    '<rect class="jc3-ink" x="22" y="92" width="15" height="6" rx="1"/>' +
    '<rect class="jc3-ink" x="83" y="92" width="15" height="6" rx="1"/></svg>';
  var BASIN = '<svg viewBox="0 0 96 70" width="96" height="70" aria-hidden="true">' +
    '<path class="jc3-stone" d="M6 30 L90 30 L84 62 L12 62 Z"/>' +
    '<path class="jc3-water" d="M10 30 L86 30"/>' +
    '<path class="jc3-ink-s" d="M48 6 L74 26"/><path class="jc3-ladle" d="M70 22 L82 22 L82 32 L70 32 Z"/>' +
    '<circle class="jc3-drop" cx="76" cy="40" r="2.6"/><circle class="jc3-drop jc3-d2" cx="76" cy="40" r="2.6"/></svg>';
  var TEMPLE = '<svg viewBox="0 0 140 100" width="140" height="100" aria-hidden="true">' +
    '<path class="jc3-roof" d="M4 42 Q32 36 46 16 L94 16 Q108 36 136 42 L128 46 L12 46 Z"/>' +
    '<rect class="jc3-roof" x="52" y="10" width="36" height="6" rx="2"/>' +
    '<rect class="jc3-hall" x="22" y="46" width="96" height="40"/>' +
    '<path class="jc3-ink-s" d="M40 46 L40 86 M100 46 L100 86 M56 52 L84 52 L84 86 L56 86 Z M70 52 L70 86"/>' +
    '<rect class="jc3-stone" x="14" y="86" width="112" height="8"/></svg>';
  var INCENSE = '<svg viewBox="0 0 80 100" width="80" height="100" aria-hidden="true">' +
    '<path class="jc3-smoke" d="M34 58 C26 46 42 38 32 24 C26 16 34 8 30 2"/>' +
    '<path class="jc3-smoke jc3-s2" d="M42 58 C50 46 36 36 46 24 C52 16 44 8 48 2"/>' +
    '<path class="jc3-ink-s" d="M34 58 L36 66 M42 58 L41 66 M38 56 L38 66"/>' +
    '<path class="jc3-metal" d="M10 66 L70 66 Q66 88 40 88 Q14 88 10 66 Z"/>' +
    '<path class="jc3-ink-s" d="M20 86 L16 96 M60 86 L64 96 M40 88 L40 96"/></svg>';
  var OMAMORI = '<svg viewBox="0 0 40 52" width="40" height="52" aria-hidden="true">' +
    '<path class="jc3-pouch" d="M6 14 L12 8 L28 8 L34 14 L34 50 L6 50 Z"/>' +
    '<path class="jc3-cord" d="M14 8 Q20 -2 26 8 M17 14 L23 14"/>' +
    '<path class="jc3-ink-s" d="M20 20 L20 42"/></svg>';
  var OMIKUJI = '<svg viewBox="0 0 34 52" width="34" height="52" aria-hidden="true">' +
    '<rect class="jc3-paper" x="4" y="2" width="26" height="48" rx="2"/>' +
    '<path class="jc3-ink-s" d="M11 10 L23 10 M11 18 L23 18 M11 26 L19 26 M11 34 L23 34 M11 42 L17 42"/></svg>';
  var RACK = '<svg viewBox="0 0 96 26" width="96" height="26" aria-hidden="true">' +
    '<path class="jc3-ink-s" d="M2 6 L94 6"/>' +
    [14, 34, 54, 74].map(function (x) { return '<path class="jc3-paper" d="M' + (x - 4) + ' 2 L' + (x + 4) + ' 2 L' + (x + 4) + ' 10 L' + (x + 1) + ' 22 L' + (x - 1) + ' 22 L' + (x - 4) + ' 10 Z"/>'; }).join('') +
    '</svg>';

  S.push({
    level: 'adv', id: 'shinto-buddhism', title: '暮らしの中の神道と仏教', pillar: '信仰', file: 'shrines-and-temples.md',
    tag: '神社とお寺では<b>作法が異なります</b>。そして多くの人が<b>両方</b>を訪れます。',
    code: sbCode.join('\n'),
    html: svg(
      range(2).map(function (k) {
        var x = lifeX(k) + 140;
        return wire('jc3-sb-w' + k, 'M ' + (x + 2) + ' 320 L ' + (x + 22) + ' 320', {});
      }).join('')
    ) +
      region('jc3-sb-rs', 16, 14, 380, 230, '神社 · 神道') +
      region('jc3-sb-rt', 404, 14, 380, 230, 'お寺 · 仏教') +
      region('jc3-sb-rl', 16, 256, 500, 128, '人生の節目') +
      region('jc3-sb-rh', 528, 256, 256, 128, '持ち帰るもの') +
      I('jc3-sb-torii', 36, 44, TORII, { w: 120, h: 100, cls: 'jc3-draw hidden' }) +
      cap('jc3-sb-tc', 22, 148, 150, '<b>鳥居（Torii）</b> · 一礼し、端を歩く') +
      I('jc3-sb-basin', 186, 46, BASIN, { w: 96, h: 70, cls: 'jc3-draw hidden' }) +
      cap('jc3-sb-bc', 180, 120, 110, '<b>手水舎（Temizuya）</b> · 身を清める') +
      I('jc3-sb-pur', 290, 44, PURIFY.map(function (p, k) {
        return '<div class="jc3-li hidden" id="jc3-sb-p' + k + '"><i>' + (k + 1) + '</i>' + p + '</div>';
      }).join(''), { w: 100 }) +
      cap('jc3-sb-pc', 30, 166, 350, 'nirei nihakushu ichirei (二礼二拍手一礼)') +
      PRAYER.map(function (p, k) {
        return I('jc3-sb-a' + k, 30 + k * 70, 190, PR_LABEL[p], { w: 62, cls: 'jc3-act ' + (p === 'c' ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('jc3-sb-temple', 424, 44, TEMPLE, { w: 140, h: 100, cls: 'jc3-draw hidden' }) +
      I('jc3-sb-inc', 610, 40, INCENSE, { w: 80, h: 100, cls: 'jc3-draw hidden' }) +
      cap('jc3-sb-ic', 570, 146, 160, '<b>線香（Senkō）</b> · お線香の煙') +
      I('jc3-sb-tp0', 420, 190, '拍手 ✗', { w: 84, cls: 'jc3-act red hidden' }) +
      I('jc3-sb-tp1', 512, 190, '合掌（gasshō）· 手を合わせる', { w: 170, cls: 'jc3-act green hidden' }) +
      I('jc3-sb-tp2', 690, 190, 'quiet bow', { w: 82, cls: 'jc3-act blue hidden' }) +
      LIFE.map(function (l, k) { return box('jc3-sb-l' + k, lifeX(k), 292, 140, 56, l.t, l.s, l.c + ' hidden'); }).join('') +
      I('jc3-sb-om', 548, 294, OMAMORI + '<b>お守り</b><small>omamori</small>', { w: 96, cls: 'jc3-obj hidden' }) +
      I('jc3-sb-ok', 650, 294, OMIKUJI + '<b>おみくじ</b><small id="jc3-sb-oks">運勢</small>', { w: 120, cls: 'jc3-obj hidden' }) +
      I('jc3-sb-rack', 680, 264, RACK, { w: 96, h: 26, cls: 'jc3-draw hidden' }) +
      I('jc3-sb-both', 230, 230, '<b>初詣（Hatsumōde）</b> · 新年の参拝 · 神社<i>でも</i>お寺でも', { w: 340, cls: 'jc3-pill purple hidden' }) +
      moral(398, '多くの人が両方を訪れます。信仰よりも習慣と地域のつながりです'),
    steps: [
      { line: sbAt('Shrine', 'Torii', 'bow lightly'), say: '<b>鳥居</b>は神社の神域の始まりを示す門です。軽く一礼し、端を歩きます。中央は神様の通り道とされています。', run: function (a) {
        a.show('jc3-sb-torii jc3-sb-tc'); tone(a, 'jc3-sb-rs', 'amber'); a.add('jc3-sb-rs', 'jc3-on');
      }, wait: 3200 },
      { line: sbAt('Temizuya', 'rinse left'), say: '<b>手水舎</b>で身を清めます。左手、右手を洗い、手のひらに受けた水で口をすすぎ、最後に柄杓を清めます。', run: function (a) {
        a.show('jc3-sb-basin jc3-sb-bc'); a.add('jc3-sb-basin', 'jc3-pour');
        range(PURIFY.length).forEach(function (k) { a.later(250 + k * 300, function () { a.show('jc3-sb-p' + k); }); });
      }, wait: 3400 },
      { line: sbAt('Prayer: 2 bows', 'nirei'), say: '拝殿では、お賽銭を入れてから<b>二礼・二拍手</b>し、静かに祈って、最後に<b>一礼</b>します。', run: function (a) {
        a.rm('jc3-sb-basin', 'jc3-pour'); a.show('jc3-sb-pc');
        range(PRAYER.length).forEach(function (k) {
          a.later(200 + k * 380, function () { a.show('jc3-sb-a' + k); a.flash('jc3-sb-a' + k); });
        });
      }, wait: 3600 },
      { line: sbAt('# Temple', 'Senkō'), say: '仏教の<b>お寺</b>では<b>お線香</b>を供え、その煙を体にあおぎかけることがあります。身を清めるしぐさです。', run: function (a) {
        a.rm('jc3-sb-rs', 'jc3-on'); tone(a, 'jc3-sb-rt', 'purple'); a.add('jc3-sb-rt', 'jc3-on');
        a.show('jc3-sb-temple jc3-sb-inc jc3-sb-ic'); a.add('jc3-sb-inc', 'jc3-burn');
      }, wait: 3200 },
      { line: sbAt('hands together'), say: '手のひらを合わせ（<b>合掌</b>）、静かに一礼して祈ります。お寺では<b>拍手をしません</b>。最もよくある間違いです。', run: function (a) {
        a.show('jc3-sb-tp0 jc3-sb-tp1 jc3-sb-tp2'); a.flash('jc3-sb-tp0', 'shake');
      }, wait: 3200 },
      { line: sbAt('# Life events', 'Birth', 'Wedding', 'Funeral'), say: '人生の節目には両方が混ざります。赤ちゃんの初めての<b>神社</b>参り、神前式<b>または</b>チャペルでの結婚式、そして多くの場合<b>仏式</b>の葬儀です。', run: function (a) {
        a.rm('jc3-sb-rt', 'jc3-on'); a.rm('jc3-sb-inc', 'jc3-burn');
        range(LIFE.length).forEach(function (k) {
          a.later(k * 450, function () { a.show('jc3-sb-l' + k); if (k) a.draw('jc3-sb-w' + (k - 1)); });
        });
      }, wait: 3400 },
      { line: sbAt('# To take home', 'Omamori', 'Omikuji'), say: '神社や多くのお寺では、<b>お守り</b>（安全・学業・健康など）を受け、<b>おみくじ</b>を引くことができます。', run: function (a) {
        a.show('jc3-sb-om jc3-sb-ok'); a.text('jc3-sb-oks', 'fortune'); a.flash('jc3-sb-om');
      }, wait: 3200 },
      { line: sbAt('bad luck?'), say: '<b>凶</b>（kyō）を引いたら、おみくじを専用の場所に結んで置いて帰ります。良い結果なら持ち帰ってもかまいません。', run: function (a) {
        a.set('jc3-sb-oks', '凶 kyō · 運が悪い'); a.show('jc3-sb-rack'); a.flash('jc3-sb-rack');
      }, wait: 3200 },
      { line: sbAt('# Both', 'Hatsumōde', 'most people'), say: 'お正月には何百万人もの人が神社<b>や</b>お寺を訪れます。多くの人は、自分を信心深いとは考えずに両方の伝統に参加しています。', run: function (a) {
        tone(a, 'jc3-sb-rs', 'amber'); tone(a, 'jc3-sb-rt', 'purple'); a.add('jc3-sb-rs jc3-sb-rt', 'jc3-on');
        a.show('jc3-sb-both'); a.add('jc3-sb-both', 'glow');
      }, wait: 3400 },
      { say: '訪れる人は、それぞれの場所の作法に従い、静かに興味を持って接すれば、いつでも歓迎されます。', run: function (a) {
        a.rm('jc3-sb-both', 'glow'); a.show('jc3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A2. Wabi-sabi, ma & Japanese aesthetics ======================= */
  var aeCode = [
    '# Wabi-sabi (侘寂)',
    'Wabi (侘)：簡素で慎ましいものに宿る静かな美',
    'Sabi (寂)：年月と使い込みによって深まる美',
    '- uneven glaze, moss on stone, faded wood',
    'Nothing lasts, nothing is finished, nothing is perfect',
    'Kintsugi（金継ぎ）：漆と金で継いで直す',
    '- the repair is shown, part of the story',
    '',
    '# Ma（間）：意味を持つ余白',
    '- empty space in a room, garden or picture',
    '- a pause in speech that carries meaning',
    '',
    '# Mono no aware (物の哀れ)',
    '- gentle sadness at passing things',
    '- sakura（桜）：すぐに散るからこそ愛される',
    '',
    '# Where you see it',
    'Garden (niwa 庭): raked gravel, a few stones',
    'Tea ceremony (sadō 茶道): plain room, handmade bowl',
    'Design: natural wood, clean lines, room to breathe'
  ];
  var aeAt = finder(aeCode);
  /* ma: six crowded things; keep three and give them space */
  var MA_N = 6, MA_KEEP = [0, 2, 4];
  if (MA_KEEP.length * 2 !== MA_N) throw new Error('aesthetics: ma data');
  var maX0 = function (k) { return 296 + k * 30; };
  var maX1 = function (j) { return 304 + j * 72; };
  var PETALS = [[588, 172, 0], [630, 180, 1], [676, 168, 2], [712, 178, 3], [748, 170, 4]];
  var BOWL = '<svg viewBox="0 0 170 110" width="170" height="110" aria-hidden="true">' +
    '<path class="jc3-clay" d="M18 28 Q50 22 85 27 Q122 31 152 24 Q148 78 118 96 L52 96 Q24 80 18 28 Z"/>' +
    '<path class="jc3-glaze" d="M19 30 Q50 25 85 29 Q122 33 151 27 Q150 44 146 52 Q132 46 120 56 Q108 44 92 54 Q78 44 64 56 Q48 46 36 54 Q24 48 22 46 Z"/>' +
    '<rect class="jc3-clay" x="62" y="95" width="46" height="9" rx="2"/>' +
    '<circle class="jc3-moss" cx="40" cy="80" r="3"/><circle class="jc3-moss" cx="128" cy="76" r="2.5"/><circle class="jc3-moss" cx="70" cy="88" r="2"/>' +
    '<path class="jc3-crk" d="M92 29 L85 46 L96 60 L87 78 L93 96"/>' +
    '<path class="jc3-gld" pathLength="1" d="M92 29 L85 46 L96 60 L87 78 L93 96"/></svg>';
  var BRANCH = '<svg viewBox="0 0 210 130" width="210" height="130" aria-hidden="true">' +
    '<path class="jc3-twig" d="M2 30 Q60 40 110 34 Q150 30 206 52 M70 38 Q86 64 120 78 M130 32 Q150 12 180 8"/>' +
    [[40, 30], [66, 46], [96, 30], [118, 74], [100, 62], [150, 30], [176, 10], [190, 46], [160, 20]].map(function (p) {
      return '<circle class="jc3-bloom" cx="' + p[0] + '" cy="' + p[1] + '" r="8"/><circle class="jc3-bc" cx="' + p[0] + '" cy="' + p[1] + '" r="2.4"/>';
    }).join('') + '</svg>';
  var GARDEN = '<svg viewBox="0 0 110 80" width="110" height="80" aria-hidden="true">' +
    '<rect class="jc3-gravel" x="2" y="2" width="106" height="76" rx="6"/>' +
    [14, 26, 38, 62, 74].map(function (y) { return '<path class="jc3-rake" d="M6 ' + y + ' Q30 ' + (y - 3) + ' 55 ' + y + ' T104 ' + y + '"/>'; }).join('') +
    '<ellipse class="jc3-rake" cx="34" cy="48" rx="20" ry="11"/><ellipse class="jc3-rock" cx="34" cy="48" rx="11" ry="6"/>' +
    '<ellipse class="jc3-rock" cx="82" cy="46" rx="7" ry="4.5"/></svg>';
  var TEAROOM = '<svg viewBox="0 0 110 80" width="110" height="80" aria-hidden="true">' +
    '<rect class="jc3-wall" x="2" y="2" width="106" height="56"/>' +
    '<rect class="jc3-alcove" x="10" y="8" width="38" height="50"/><rect class="jc3-scroll" x="22" y="12" width="14" height="34"/>' +
    '<path class="jc3-tatami" d="M2 58 L108 58 L108 78 L2 78 Z M40 58 L40 78 M76 58 L76 78"/>' +
    '<path class="jc3-clay" d="M70 40 Q84 38 96 40 Q94 54 88 56 L76 56 Q71 52 70 40 Z"/></svg>';
  var ROOM = '<svg viewBox="0 0 110 80" width="110" height="80" aria-hidden="true">' +
    '<rect class="jc3-wood" x="2" y="2" width="106" height="76" rx="3"/>' +
    '<rect class="jc3-shoji" x="10" y="10" width="54" height="60"/>' +
    '<path class="jc3-ink-s" d="M28 10 L28 70 M46 10 L46 70 M10 30 L64 30 M10 50 L64 50"/>' +
    '<path class="jc3-clay" d="M84 70 L80 50 Q86 44 92 50 L88 70 Z"/><path class="jc3-twig" d="M86 46 Q84 30 94 22"/></svg>';
  var WHERE = [
    { id: 'jc3-ae-c0', x: 16, d: GARDEN, t: 'Garden', j: 'niwa · 庭', s: '砂紋を描いた砂利、わずかな石' },
    { id: 'jc3-ae-c1', x: 278, d: TEAROOM, t: '茶室', j: 'sadō · 茶道', s: '簡素な部屋、掛け軸一幅' },
    { id: 'jc3-ae-c2', x: 540, d: ROOM, t: '日常のデザイン', j: 'nichijō · 日常', s: '木、紙、すっきりした線' }
  ];

  S.push({
    level: 'adv', id: 'aesthetics', title: '侘寂・間と日本の美意識', pillar: '美意識', file: 'aesthetics.md',
    tag: '<b>不完全なもの</b>、<b>空白</b>、<b>移ろうもの</b>に宿る美。侘寂、間、もののあはれです。',
    code: aeCode.join('\n'),
    html: svg('') +
      region('jc3-ae-ra', 16, 14, 250, 230, '侘寂 · 金継ぎ') +
      region('jc3-ae-rb', 278, 14, 250, 230, '間 · 余白') +
      region('jc3-ae-rc', 540, 14, 244, 230, 'Mono no aware') +
      I('jc3-ae-bowl', 56, 46, BOWL, { w: 170, h: 110, cls: 'jc3-draw jc3-bowl hidden' }) +
      cap('jc3-ae-c1t', 26, 162, 230, '<b>侘（Wabi）</b> · 簡素、慎ましい、手作り') +
      cap('jc3-ae-c2t', 26, 186, 230, '<b>寂（Sabi）</b> · 年月を経た美しさ') +
      cap('jc3-ae-c3t', 26, 210, 230, '<b>金継ぎ（Kintsugi）</b> · 金が修復の跡を見せる', 'jc3-goldt') +
      range(MA_N).map(function (k) { return I('jc3-ae-m' + k, maX0(k), 60, '', { w: 24, h: 24, cls: 'jc3-stone-i hidden' }); }).join('') +
      I('jc3-ae-kanji', 476, 50, '間', { w: 40, cls: 'jc3-kanji hidden' }) +
      cap('jc3-ae-mc', 290, 100, 228, '<span id="jc3-ae-mct">' + MA_N + ' 個 · 目の休まる場所がない</span>') +
      I('jc3-ae-sp', 292, 148, '<span class="jc3-word">言葉</span><span class="jc3-pause">… 間 …</span><span class="jc3-word">言葉</span>', { w: 226, cls: 'jc3-speech hidden' }) +
      cap('jc3-ae-spc', 290, 186, 228, '間が言葉に重みを与える') +
      I('jc3-ae-br', 556, 40, BRANCH, { w: 210, h: 130, cls: 'jc3-draw hidden' }) +
      PETALS.map(function (p, k) { return I('jc3-ae-p' + k, p[0], p[1], '', { w: 10, h: 8, cls: 'jc3-petal jc3-pd' + p[2] + ' hidden' }); }).join('') +
      cap('jc3-ae-mna', 548, 196, 228, '<b>物の哀れ</b> · 移ろうからこそ美しい') +
      WHERE.map(function (w) {
        return I(w.id, w.x, 256, w.d + '<div><b>' + w.t + '</b><i>' + w.j + '</i><small>' + w.s + '</small></div>', { w: w.x === 540 ? 244 : 250, h: 128, cls: 'jc3-where gray hidden' });
      }).join('') +
      moral(398, '余白を残し、年月を敬い、変化を受け入れる'),
    steps: [
      { line: aeAt('# Wabi-sabi', 'Wabi (侘)'), say: '<b>侘</b>：簡素で慎ましいものに宿る静かな美です。縁がいびつな手作りの茶碗のようなものです。', run: function (a) {
        a.show('jc3-ae-bowl jc3-ae-c1t'); tone(a, 'jc3-ae-ra', 'amber'); a.add('jc3-ae-ra', 'jc3-on');
      }, wait: 3000 },
      { line: aeAt('Sabi (寂)', 'uneven glaze'), say: '<b>寂</b>：年月や使用、摩耗とともに深まる美です。古びた風合い、苔、色あせた木のようなものです。', run: function (a) {
        a.add('jc3-ae-bowl', 'jc3-aged'); a.show('jc3-ae-c2t');
      }, wait: 3000 },
      { line: aeAt('Nothing lasts'), say: 'そして茶碗が割れます。永遠に続くものも、完成したものも、完璧なものもありません。捨ててしまいますか？', run: function (a) {
        a.add('jc3-ae-bowl', 'jc3-cracked'); a.flash('jc3-ae-bowl', 'shake');
      }, wait: 3000 },
      { line: aeAt('Kintsugi', 'the repair is shown'), say: '<b>金継ぎ</b>では漆と<b>金</b>で修復します。修復の跡は隠さず、茶碗の物語の一部になります。', run: function (a) {
        a.rm('jc3-ae-bowl', 'jc3-cracked'); a.add('jc3-ae-bowl', 'jc3-mended'); a.show('jc3-ae-c3t');
      }, wait: 3200 },
      { line: aeAt('# Ma', 'empty space'), say: '<b>間</b>は意味を持つ余白です。6 つのものが詰め込まれていると目が疲れます。3 つだけ残し、その間の空間に語らせます。', run: function (a) {
        a.rm('jc3-ae-ra', 'jc3-on'); tone(a, 'jc3-ae-rb', 'blue'); a.add('jc3-ae-rb', 'jc3-on');
        a.show(ids('jc3-ae-m', MA_N) + ' jc3-ae-mc jc3-ae-kanji');
        a.later(900, function () {
          range(MA_N).forEach(function (k) {
            var j = MA_KEEP.indexOf(k);
            if (j < 0) a.hide('jc3-ae-m' + k); else a.move('jc3-ae-m' + k, maX1(j), 60);
          });
          a.set('jc3-ae-mct', MA_KEEP.length + ' 個 · ゆとりのある空間');
        });
      }, wait: 3400 },
      { line: aeAt('a pause in speech'), say: '間は時間の中にもあります。会話や音楽、会議の中の<b>間</b>は空白ではなく、意味を持っています。', run: function (a) {
        a.show('jc3-ae-sp jc3-ae-spc'); a.add('jc3-ae-sp', 'jc3-on');
      }, wait: 3000 },
      { line: aeAt('# Mono no aware', 'gentle sadness', 'sakura'), say: '<b>もののあはれ</b>：移ろいゆくものへの穏やかな哀しみです。桜はすぐに散る<b>からこそ</b>愛されます。', run: function (a) {
        a.rm('jc3-ae-rb', 'jc3-on'); a.rm('jc3-ae-sp', 'jc3-on'); tone(a, 'jc3-ae-rc', 'red'); a.add('jc3-ae-rc', 'jc3-on');
        a.show('jc3-ae-br jc3-ae-mna'); a.show(ids('jc3-ae-p', PETALS.length)); a.add(ids('jc3-ae-p', PETALS.length), 'jc3-fall');
      }, wait: 3400 },
      { line: aeAt('# Where you see it', 'Garden'), say: '<b>枯山水</b>の庭に見られます。砂紋を描いた砂利、わずかな石、そして丁寧に保たれた広い余白です。', run: function (a) {
        a.rm('jc3-ae-rc', 'jc3-on'); a.show('jc3-ae-c0'); tone(a, 'jc3-ae-c0', 'green'); a.add('jc3-ae-c0', 'glow');
      }, wait: 3000 },
      { line: aeAt('Tea ceremony', 'Design:'), say: '<b>茶室</b>（掛け軸一幅、手作りの茶碗）にも、日常の<b>デザイン</b>にも見られます。自然の木、紙、すっきりした線です。', run: function (a) {
        a.rm('jc3-ae-c0', 'glow'); a.show('jc3-ae-c1 jc3-ae-c2'); tone(a, 'jc3-ae-c1', 'amber'); tone(a, 'jc3-ae-c2', 'blue');
      }, wait: 3200 },
      { say: 'まとめると、<b>余白を残し</b>、<b>使い込まれたもの</b>を大切にし、ものごとが<b>変わる</b>ことを受け入れることです。', run: function (a) {
        a.show('jc3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Omotenashi (hospitality) ======================= */
  var omCode = [
    '# Omotenashi (おもてなし)',
    '- wholehearted hospitality',
    '- notice the need before the guest asks',
    '',
    '# お店や飲食店で',
    'いらっしゃいませ（Irasshaimase）：「ようこそ」の意味',
    '- no reply needed; a nod or smile is fine',
    'おしぼり（Oshibori）：温かい、または冷たい濡れタオル',
    '- change on a small tray, or with two hands',
    'ありがとうございました（Arigatō gozaimashita）：お礼の言葉',
    '',
    '# In a ryokan (旅館), a traditional inn',
    '- greeted at the door; shoes put away for you',
    '- tea and a sweet waiting in the room',
    '- futon laid out while you are at dinner',
    '',
    '# Money',
    'No tipping: good service is part of the price',
    '- staff may run after you to return a tip',
    '心付け（Kokorozuke）：任意で渡す小さな封筒。まれ'
  ];
  var omAt = finder(omCode);
  /* the bill: fixed data, everything shown is computed */
  var MEAL = 1500, TAX = 0.10, PAID = 2000, TIP = 0;
  var TAXV = Math.round(MEAL * TAX), TOTAL = MEAL + TAXV, CHANGE = PAID - TOTAL;
  if (TAXV !== 150 || TOTAL !== 1650 || CHANGE !== 350 || TIP !== 0) throw new Error('omotenashi: bill data');
  var ST = [
    { x: 110, t: 'door' }, { x: 300, t: 'table' }, { x: 500, t: 'register' }, { x: 690, t: 'leave' }
  ];
  var gX = function (k) { return ST[k].x - 11; };
  var NOREN = '<svg viewBox="0 0 60 50" width="60" height="50" aria-hidden="true">' +
    '<rect class="jc3-ink" x="2" y="2" width="56" height="4" rx="2"/>' +
    '<path class="jc3-noren" d="M5 6 L21 6 L21 40 L5 40 Z M22 6 L38 6 L38 40 L22 40 Z M39 6 L55 6 L55 40 L39 40 Z"/></svg>';
  var TABLE = '<svg viewBox="0 0 60 50" width="60" height="50" aria-hidden="true">' +
    '<rect class="jc3-wood" x="4" y="26" width="52" height="6" rx="2"/><path class="jc3-ink-s" d="M10 32 L10 48 M50 32 L50 48"/>' +
    '<rect class="jc3-towel" x="12" y="18" width="18" height="8" rx="3"/>' +
    '<path class="jc3-clay" d="M36 14 L48 14 L46 26 L38 26 Z"/></svg>';
  var TRAY = '<svg viewBox="0 0 60 50" width="60" height="50" aria-hidden="true">' +
    '<path class="jc3-tray" d="M4 30 L56 30 L52 40 L8 40 Z"/>' +
    '<rect class="jc3-paper" x="12" y="16" width="16" height="14" rx="1"/>' +
    '<circle class="jc3-coin" cx="38" cy="25" r="5"/><circle class="jc3-coin" cx="47" cy="26" r="4"/></svg>';
  var RYOKAN = '<svg viewBox="0 0 150 100" width="150" height="100" aria-hidden="true">' +
    '<path class="jc3-roof" d="M4 40 Q40 34 52 16 L98 16 Q110 34 146 40 L138 44 L12 44 Z"/>' +
    '<rect class="jc3-hall" x="20" y="44" width="110" height="46"/>' +
    '<rect class="jc3-shoji" x="28" y="52" width="30" height="30"/><rect class="jc3-shoji" x="92" y="52" width="30" height="30"/>' +
    '<path class="jc3-ink-s" d="M43 52 L43 82 M28 67 L58 67 M107 52 L107 82 M92 67 L122 67"/>' +
    '<path class="jc3-noren" d="M64 50 L86 50 L86 72 L64 72 Z"/><path class="jc3-ink-s" d="M75 50 L75 72"/>' +
    '<rect class="jc3-stone" x="12" y="90" width="126" height="7"/></svg>';
  var RY = ['greeted at the door', '靴をしまってもらえる', 'お部屋にお茶 &amp; お菓子', 'futon laid out at dinner'];

  S.push({
    level: 'adv', id: 'omotenashi', title: 'おもてなし（Omotenashi）', pillar: 'おもてなし', file: 'omotenashi.md',
    tag: '頼まれる前に必要なことを<b>先回りして</b>察する、チップを受け取らないおもてなしです。',
    code: omCode.join('\n'),
    html: svg(
      '<path id="jc3-om-path" class="jc3-path" d="M 40 161 L 760 161"/>'
    ) +
      region('jc3-om-rs', 16, 14, 768, 200, 'お店や飲食店') +
      region('jc3-om-rr', 16, 226, 480, 158, '旅館 · Ryokan') +
      region('jc3-om-rm', 508, 226, 276, 158, 'お金') +
      I('jc3-om-s0', ST[0].x - 30, 104, NOREN, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      I('jc3-om-s1', ST[1].x - 30, 104, TABLE, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      I('jc3-om-s2', ST[2].x - 30, 104, TRAY, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      I('jc3-om-s3', ST[3].x - 30, 104, NOREN, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      ST.map(function (s, k) { return I('jc3-om-sl' + k, s.x - 50, 176, s.t, { w: 100, cls: 'jc3-stl' }); }).join('') +
      I('jc3-om-g', 29, 150, '', { w: 22, h: 22, cls: 'jc3-guest blue hidden' }) +
      bub('jc3-om-b0', 24, 36, 178, '<b>いらっしゃいませ！</b><small>Irasshaimase · ようこそ！</small>', 'amber') +
      bub('jc3-om-b1', 212, 36, 176, '<b>おしぼり</b><small>温かいタオル · 頼む前に</small>', 'green') +
      bub('jc3-om-b2', 410, 36, 180, '<b>' + yen(PAID) + ' → お釣り ' + yen(CHANGE) + '</b><small>トレーで、両手で</small>', 'blue') +
      bub('jc3-om-b3', 598, 36, 180, '<b>ありがとうございました</b><small>お礼 · お辞儀とともに</small>', 'purple') +
      I('jc3-om-ry', 34, 256, RYOKAN, { w: 150, h: 100, cls: 'jc3-draw hidden' }) +
      I('jc3-om-rl', 200, 252, RY.map(function (r, k) {
        return '<div class="jc3-li jc3-ry hidden" id="jc3-om-r' + k + '"><i>' + (k + 1) + '</i>' + r + '</div>';
      }).join(''), { w: 280 }) +
      I('jc3-om-bill', 522, 252, '<div class="jc3-rcpt">' +
        '<p><span>食事</span><b>' + yen(MEAL) + '</b></p>' +
        '<p><span>消費税 ' + Math.round(TAX * 100) + '%</span><b>' + yen(TAXV) + '</b></p>' +
        '<p class="jc3-tot"><span>合計</span><b>' + yen(TOTAL) + '</b></p>' +
        '<p class="jc3-tip hidden" id="jc3-om-tip"><span>チップ</span><b>' + yen(TIP) + '</b></p></div>', { w: 150, cls: 'hidden' }) +
      I('jc3-om-coin', 690, 262, '<b>¥</b><i>✗</i>', { w: 64, h: 64, cls: 'jc3-nocoin hidden' }) +
      cap('jc3-om-nt', 680, 330, 90, 'チップなし') +
      I('jc3-om-kz', 520, 352, '<b>心付け（Kokorozuke）</b> · 任意、まれ', { w: 252, cls: 'jc3-pill gray hidden' }) +
      moral(398, '頼まれる前に差し出す心遣い。チップのためではありません'),
    steps: [
      { line: omAt('# Omotenashi', 'wholehearted', 'notice the need'), say: '<b>おもてなし</b>は心からの歓待です。お客様が頼む<b>前に</b>必要なことに気づき、見せびらかさず、見返りも求めません。', run: function (a) {
        a.show('jc3-om-g'); a.draw('jc3-om-path'); tone(a, 'jc3-om-rs', 'amber'); a.add('jc3-om-rs', 'jc3-on');
      }, wait: 3200 },
      { line: omAt('Irasshaimase', 'no reply'), say: 'お店に入ると、店員が<b>「いらっしゃいませ！」</b>と声をかけます。返事は求められていません。会釈や笑顔で十分です。', run: function (a) {
        a.move('jc3-om-g', gX(0), 150); a.add('jc3-om-s0', 'jc3-on'); a.show('jc3-om-b0');
      }, wait: 3000 },
      { line: omAt('Oshibori'), say: '席に着くと、頼む<b>前に</b><b>おしぼり</b>（冬は温かく、夏は冷たい濡れタオル）とお水が出てきます。', run: function (a) {
        a.rm('jc3-om-s0', 'jc3-on'); a.move('jc3-om-g', gX(1), 150); a.add('jc3-om-s1', 'jc3-on');
        a.later(500, function () { a.show('jc3-om-b1'); a.add('jc3-om-b1', 'glow'); });
      }, wait: 3200 },
      { line: omAt('change on a small tray'), say: 'お支払いは ' + yen(PAID) + ' で、お会計は ' + yen(TOTAL) + ' です。お釣りの ' + yen(CHANGE) + ' は、レシートを上に載せて小さなトレーで、または<b>両手</b>で、お辞儀とともに渡されます。', run: function (a) {
        a.rm('jc3-om-b1', 'glow'); a.rm('jc3-om-s1', 'jc3-on');
        a.move('jc3-om-g', gX(2), 150); a.add('jc3-om-s2', 'jc3-on');
        a.show('jc3-om-b2 jc3-om-bill'); tone(a, 'jc3-om-rm', 'blue'); a.add('jc3-om-rm', 'jc3-on');
      }, wait: 3400 },
      { line: omAt('Arigatō'), say: '帰るときは、お辞儀とともに<b>「ありがとうございました」</b>。姿が見えなくなるまで見送られることもあります。', run: function (a) {
        a.rm('jc3-om-s2', 'jc3-on'); a.rm('jc3-om-rm', 'jc3-on');
        a.move('jc3-om-g', gX(3), 150); a.add('jc3-om-s3', 'jc3-on'); a.show('jc3-om-b3');
      }, wait: 3000 },
      { line: omAt('# In a ryokan', 'greeted at the door'), say: '<b>旅館</b>（伝統的な宿）では、おもてなしが最も豊かに表れます。玄関で出迎えられ、靴もしまってもらえます。', run: function (a) {
        a.rm('jc3-om-s3', 'jc3-on'); a.rm('jc3-om-rs', 'jc3-on');
        tone(a, 'jc3-om-rr', 'green'); a.add('jc3-om-rr', 'jc3-on'); a.show('jc3-om-ry');
        a.later(300, function () { a.show('jc3-om-r0'); });
        a.later(700, function () { a.show('jc3-om-r1'); });
      }, wait: 3200 },
      { line: omAt('tea and a sweet', 'futon laid out'), say: 'お部屋にはお茶とお菓子が用意され、夕食の間に<b>布団</b>が敷かれます。誰かに頼む必要はありません。', run: function (a) {
        a.later(200, function () { a.show('jc3-om-r2'); });
        a.later(700, function () { a.show('jc3-om-r3'); a.flash('jc3-om-r3'); });
      }, wait: 3200 },
      { line: omAt('# Money', 'No tipping', 'run after you'), say: '<b>チップは不要</b>です。良いサービスは料金に含まれています。お金を多く置いていくと、店員が追いかけて返しに来ることもあります。', run: function (a) {
        a.rm('jc3-om-rr', 'jc3-on'); tone(a, 'jc3-om-rm', 'blue'); a.add('jc3-om-rm', 'jc3-on');
        a.show('jc3-om-bill jc3-om-tip jc3-om-coin jc3-om-nt'); a.flash('jc3-om-coin', 'shake');
      }, wait: 3200 },
      { line: omAt('Kokorozuke'), say: '唯一の例外として、一部の高級旅館では<b>心付け</b>（小さな封筒に入れたお金）を渡すことがあります。任意で、まれであり、期待されることはありません。', run: function (a) {
        a.show('jc3-om-kz'); a.flash('jc3-om-kz');
      }, wait: 3200 },
      { say: 'おもてなしは、頼まれる<b>前に</b>差し出される心遣いです。チップではなく、感謝の言葉で受け取りましょう。', run: function (a) {
        a.rm('jc3-om-rm', 'jc3-on'); a.show('jc3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A4. Monozukuri & kaizen ======================= */
  var mkCode = [
    '# Monozukuri（ものづくり）：ものを作る技',
    '- pride in the work, care in every detail',
    '- quality built in at each step, not checked at the end',
    '# Kaizen（改善）：小さな改善を続ける',
    '- everyone, every day, a little better',
    '- small gains add up, round after round',
    '# PDCA サイクル',
    'Plan: spot a problem, propose a fix',
    'Do: try it on a small scale',
    'Check: measure the result',
    'Act: make it the new standard, then repeat',
    '# Genba（現場）：「実際の場所」',
    '- go and see where the work happens',
    '- trust facts you see over reports',
    '# 5S：整った安全な職場',
    'Seiri（整理）：不要なものを分けて取り除く',
    'Seiton（整頓）：道具ごとに置き場所を決める',
    'Seisō（清掃）：掃除しながら点検する',
    'Seiketsu（清潔）：最初の 3 つを標準化する',
    'Shitsuke（躾）：習慣にして維持する'
  ];
  var mkAt = finder(mkCode);
  /* the improvement loop: seconds per unit, start + seconds saved each round */
  var T0 = 60, SAVED = [6, 4, 3];
  var TIMES = [T0];
  SAVED.forEach(function (s) { TIMES.push(TIMES[TIMES.length - 1] - s); });
  var TOT = T0 - TIMES[TIMES.length - 1], TOTP = Math.round(100 * TOT / T0);
  if (TIMES.join(',') !== '60,54,50,47' || TOT !== 13 || TOTP !== 22) throw new Error('monozukuri-kaizen: loop data');
  var BAR_MAX = 100, BAR_BASE = 214;
  var barH = function (v) { return Math.round(BAR_MAX * v / T0); };
  var barX = function (k) { return 618 + k * 40; };
  /* slope for the PDCA wheel: P0 → P1; wheel centre sits on the upward normal */
  var P0 = [446, 228], P1 = [600, 120], WR = 32;
  var SL_DX = P1[0] - P0[0], SL_DY = P1[1] - P0[1], SL_L = Math.sqrt(SL_DX * SL_DX + SL_DY * SL_DY);
  var NX = SL_DY / SL_L, NY = -SL_DX / SL_L;   /* (dy, -dx)/len points up-left for this slope */
  var WT = [0.16, 0.42, 0.66, 0.9];
  var onSlope = function (t) { return [P0[0] + SL_DX * t, P0[1] + SL_DY * t]; };
  var wheelPos = function (k) { var p = onSlope(WT[k]); return [Math.round(p[0] + NX * (WR + 2) - WR), Math.round(p[1] + NY * (WR + 2) - WR)]; };
  var wedgePos = function (k) { var p = onSlope(WT[k] - 0.2); return [Math.round(p[0] + NX * 8 - 10), Math.round(p[1] + NY * 8 - 8)]; };
  var SLOPE_DEG = Math.atan2(SL_DY, SL_DX) * 180 / Math.PI;
  var WHEEL = '<svg viewBox="-34 -34 68 68" width="64" height="64" aria-hidden="true">' +
    '<path id="jc3-mk-qP" class="jc3-q" d="M0 0 L0 -32 A32 32 0 0 1 32 0 Z"/>' +
    '<path id="jc3-mk-qD" class="jc3-q" d="M0 0 L32 0 A32 32 0 0 1 0 32 Z"/>' +
    '<path id="jc3-mk-qC" class="jc3-q" d="M0 0 L0 32 A32 32 0 0 1 -32 0 Z"/>' +
    '<path id="jc3-mk-qA" class="jc3-q" d="M0 0 L-32 0 A32 32 0 0 1 0 -32 Z"/>' +
    '<circle class="jc3-rim" r="32"/>' +
    '<text x="13" y="-9">P</text><text x="13" y="17">D</text><text x="-13" y="17">C</text><text x="-13" y="-9">A</text></svg>';
  var STEPS = [{ t: 'cut', x: 30 }, { t: 'join', x: 150 }, { t: 'finish', x: 270 }];
  /* tools on the bench: [label, messy x, y, keep?] ; kept tools go to board slots */
  var TOOLS = [['saw', 44, 182, 1], ['scrap', 104, 150, 0], ['hammer', 160, 196, 1], ['old cup', 36, 146, 0], ['ruler', 196, 154, 1], ['chisel', 96, 204, 1]];
  var SLOT = function (j) { return [36 + j * 56, 120]; };
  var keptIndex = function (k) { var j = -1; for (var i = 0; i <= k; i++) if (TOOLS[i][3]) j++; return j; };
  if (TOOLS.filter(function (t) { return t[3]; }).length !== 4) throw new Error('monozukuri-kaizen: tool data');
  var FIVE = [['Seiri', '整理', 'sort'], ['Seiton', '整頓', 'set in order'], ['Seisō', '清掃', 'shine'], ['Seiketsu', '清潔', 'standardise'], ['Shitsuke', '躾', 'sustain']];
  var fiveOn = function (a, upto) { range(upto + 1).forEach(function (k) { a.show('jc3-mk-f' + k); tone(a, 'jc3-mk-f' + k, 'green'); }); };
  var round = function (a, r) {
    range(r + 1).forEach(function (k) { a.show('jc3-mk-bar' + k + ' jc3-mk-bv' + k + ' jc3-mk-bl' + k); });
    var w = wheelPos(r), g = wedgePos(r);
    a.move('jc3-mk-wheel', w[0], w[1]); a.css('jc3-mk-wheel', '--jc3-rot', (r * 360) + 'deg');
    if (r > 0) { a.show('jc3-mk-wedge'); a.move('jc3-mk-wedge', g[0], g[1]); }
  };
  var quad = function (a, on) { a.rm('jc3-mk-qP jc3-mk-qD jc3-mk-qC jc3-mk-qA', 'jc3-lit'); if (on) a.add(on, 'jc3-lit'); };

  S.push({
    level: 'adv', id: 'monozukuri-kaizen', title: 'ものづくりと改善', pillar: '仕事の文化', file: 'kaizen.md',
    tag: '<b>良いものを作る</b>ことへの誇りと、毎日<b>少しずつ</b>改善する習慣です。',
    code: mkCode.join('\n'),
    html: svg(
      wire('jc3-mk-slope', 'M ' + P0[0] + ' ' + P0[1] + ' L ' + P1[0] + ' ' + P1[1], { marker: 'none', cls: 'jc3-slope' }) +
      range(2).map(function (k) {
        var x = STEPS[k].x + 96;
        return wire('jc3-mk-sw' + k, 'M ' + (x + 2) + ' 66 L ' + (x + 22) + ' 66', {});
      }).join('') +
      '<path class="jc3-axis" d="M 608 ' + BAR_BASE + ' L 776 ' + BAR_BASE + '"/>'
    ) +
      region('jc3-mk-ra', 16, 14, 372, 230, '現場（Genba）· 作業場') +
      region('jc3-mk-rb', 400, 14, 384, 230, '改善（Kaizen）· PDCA') +
      region('jc3-mk-rc', 16, 256, 768, 128, '5S · 整った安全な職場') +
      STEPS.map(function (s, k) { return box('jc3-mk-st' + k, s.x, 44, 96, 44, s.t, '確認 ✓', 'gray hidden'); }).join('') +
      I('jc3-mk-board', 30, 104, '', { w: 234, h: 128, cls: 'jc3-bench hidden' }) +
      range(4).map(function (j) { var p = SLOT(j); return I('jc3-mk-slot' + j, p[0], p[1], '', { w: 54, h: 28, cls: 'jc3-slot hidden' }); }).join('') +
      TOOLS.map(function (t, k) { return I('jc3-mk-t' + k, t[1], t[2], t[0], { w: 50, cls: 'jc3-tool ' + (t[3] ? 'blue' : 'gray') + ' hidden' }); }).join('') +
      I('jc3-mk-rep', 268, 112, '<b>報告</b><small>「問題なし」</small>', { w: 110, cls: 'jc3-note gray hidden' }) +
      I('jc3-mk-seen', 268, 168, '<b>現場で見ると</b><small id="jc3-mk-seen-s">道具が見つけにくい</small>', { w: 110, cls: 'jc3-note red hidden' }) +
      I('jc3-mk-wedge', wedgePos(0)[0], wedgePos(0)[1], '<svg viewBox="0 0 20 16" width="20" height="16" aria-hidden="true"><path d="M0 16 L20 16 L20 0 Z"/></svg>', { w: 20, h: 16, cls: 'jc3-wedge hidden', style: '--jc3-deg:' + SLOPE_DEG.toFixed(1) + 'deg;' }) +
      I('jc3-mk-wheel', wheelPos(0)[0], wheelPos(0)[1], WHEEL, { w: 64, h: 64, cls: 'jc3-wheel hidden' }) +
      cap('jc3-mk-wl', 416, 40, 170, '<b>standard</b> wedge stops rolling back') +
      cap('jc3-mk-ct', 606, 40, 172, 'seconds per unit') +
      TIMES.map(function (v, k) {
        return I('jc3-mk-bar' + k, barX(k), BAR_BASE - barH(v), '', { w: 28, h: barH(v), cls: 'jc3-bar ' + (k ? 'green' : 'gray') + ' hidden' }) +
          I('jc3-mk-bv' + k, barX(k) - 6, BAR_BASE - barH(v) - 18, v + ' s', { w: 40, cls: 'jc3-bv hidden' }) +
          I('jc3-mk-bl' + k, barX(k) - 6, BAR_BASE + 4, k ? 'R' + k : 'start', { w: 40, cls: 'jc3-bl hidden' });
      }).join('') +
      I('jc3-mk-tot', 620, 62, '−' + TOT + ' s · −' + TOTP + '%', { w: 140, cls: 'jc3-pill green hidden' }) +
      FIVE.map(function (f, k) {
        return box('jc3-mk-f' + k, 32 + k * 150, 290, 140, 70, f[0] + ' · ' + f[1], f[2], 'gray hidden');
      }).join('') +
      moral(398, '良いものを作り、毎日少しずつ良くしていく'),
    steps: [
      { line: mkAt('# Monozukuri', 'pride in the work', 'quality built in'), say: '<b>ものづくり</b>：良いものを作ることへの誇りです。品質は最後に検査するだけでなく、各工程で<b>作り込みます</b>。', run: function (a) {
        tone(a, 'jc3-mk-ra', 'amber'); a.add('jc3-mk-ra', 'jc3-on');
        range(STEPS.length).forEach(function (k) {
          a.later(k * 450, function () { a.show('jc3-mk-st' + k); tone(a, 'jc3-mk-st' + k, 'green'); if (k) a.draw('jc3-mk-sw' + (k - 1)); });
        });
      }, wait: 3200 },
      { line: mkAt('# Kaizen', 'everyone, every day'), say: '<b>改善</b>：全員で小さな改善を続けることです。今、この作業台では 1 個あたり <b>' + T0 + ' 秒</b>かかっています。', run: function (a) {
        a.rm('jc3-mk-ra', 'jc3-on'); tone(a, 'jc3-mk-rb', 'blue'); a.add('jc3-mk-rb', 'jc3-on');
        a.draw('jc3-mk-slope'); a.show('jc3-mk-wheel jc3-mk-ct'); round(a, 0); quad(a, null);
      }, wait: 3000 },
      { line: mkAt('# Genba', 'go and see', 'trust facts'), say: '<b>現場</b>とは「実際の場所」のことです。報告では問題なしとされていますが、行って見ると道具が<b>散らかって</b>いて見つけにくい状態です。', run: function (a) {
        a.rm('jc3-mk-rb', 'jc3-on'); tone(a, 'jc3-mk-ra', 'amber'); a.add('jc3-mk-ra', 'jc3-on');
        a.show('jc3-mk-board ' + ids('jc3-mk-t', TOOLS.length) + ' jc3-mk-rep');
        a.later(700, function () { a.show('jc3-mk-seen'); a.add('jc3-mk-seen', 'glow'); a.add('jc3-mk-rep', 'dim'); });
      }, wait: 3400 },
      { line: mkAt('Plan:', 'Do:', 'Seiri'), say: '<b>Plan（計画）</b>：5S で作業台を整えます。<b>Do（実行）</b>は小さく、まず<b>整理</b>で不要なものを分けて取り除きます。', run: function (a) {
        a.rm('jc3-mk-seen', 'glow'); quad(a, 'jc3-mk-qP jc3-mk-qD');
        tone(a, 'jc3-mk-rc', 'green'); a.add('jc3-mk-rc', 'jc3-on'); fiveOn(a, 0);
        TOOLS.forEach(function (t, k) { if (!t[3]) a.hide('jc3-mk-t' + k); });
      }, wait: 3200 },
      { line: mkAt('Seiton'), say: '<b>整頓</b>：すべての道具に決まった置き場所を印で示し、何が足りないか誰でも分かるようにします。', run: function (a) {
        fiveOn(a, 1); a.show(ids('jc3-mk-slot', 4));
        TOOLS.forEach(function (t, k) { if (t[3]) { var p = SLOT(keptIndex(k)); a.move('jc3-mk-t' + k, p[0] + 2, p[1] + 2); } });
      }, wait: 3200 },
      { line: mkAt('Check:', 'Act:'), say: '<b>Check（評価）</b>： ' + T0 + ' s → <b>' + TIMES[1] + ' 秒</b>。<b>Act（改善）</b>：これを新しい標準にします。車輪が後戻りしないよう支える歯止めです。', run: function (a) {
        a.rm('jc3-mk-ra', 'jc3-on'); quad(a, 'jc3-mk-qC jc3-mk-qA');
        round(a, 1); a.show('jc3-mk-wl'); a.flash('jc3-mk-bar1');
        tone(a, 'jc3-mk-seen', 'green'); a.set('jc3-mk-seen-s', '道具がすぐ見つかる');
      }, wait: 3400 },
      { line: mkAt('Seisō', 'Seiketsu'), say: '2 周目：<b>清掃</b>（掃除と点検）と<b>清潔</b>（すべてを標準化）で <b>' + TIMES[2] + ' s</b>.', run: function (a) {
        fiveOn(a, 3); a.add('jc3-mk-board', 'jc3-clean'); quad(a, null); round(a, 2); a.flash('jc3-mk-bar2');
      }, wait: 3200 },
      { line: mkAt('Shitsuke', 'small gains'), say: '3 周目：<b>躾</b>で毎日の習慣にします。<b>' + TIMES[3] + ' 秒</b>。小さな 3 周で短縮できた時間は <b>' + TOT + ' s (' + TOTP + '%)</b>.', run: function (a) {
        fiveOn(a, 4); round(a, 3); a.show('jc3-mk-tot'); a.add('jc3-mk-tot', 'glow'); a.flash('jc3-mk-bar3');
      }, wait: 3400 },
      { say: '大々的な立ち上げはありません。実際に働く人による、測定された小さな一歩の積み重ねです。そしてまたループが始まります。', run: function (a) {
        a.rm('jc3-mk-tot', 'glow'); a.rm('jc3-mk-rc', 'jc3-on'); a.show('jc3-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shinto-buddhism': {
      facts: [
        ['神道（Shinto）', '日本固有の伝統。自然や土地、祖先の神々を<b>神社</b>でまつる'],
        ['仏教', '6 世紀に大陸から伝来。<b>お寺</b>で拝む'],
        ['見分け方', '<b>鳥居</b>があれば神社。大きな香炉や仏像、多くの場合は塔があればお寺'],
        ['神仏習合（Shinbutsu-shūgō）', '千年以上にわたり両者は融合していた。1868 年に政府が正式に分離した'],
        ['Hatsumōde', '年の初めの参拝。最も混む神社やお寺では、正月の参拝者が数百万人にのぼる']
      ],
      pitfalls: [
        'お寺で拍手をする。拍手は神社の作法です。お寺では静かに手を合わせます。',
        '参道や鳥居の真ん中を歩く。端に寄りましょう。',
        '手水舎の柄杓から直接水を飲む。水を手のひらに受けて口をすすぎ、水盤の脇で目立たないように吐き出します。',
        '「二礼二拍手一礼」がどこでも同じだと思い込む。出雲大社など、四拍手の神社もあります。案内があればそれに従いましょう。',
        '撮影禁止の表示がある場所で祭壇や儀式を撮影する。撮る前に確認するか、尋ねましょう。'
      ],
      uses: [
        'お正月に同僚と参拝するとき：同僚に合わせてしぐさをまねましょう。何かを信じることは誰も求めていません。',
        '会社の行事：新しい建物や工場のラインで、短い神道のお祓い（地鎮祭）が行われることがあります。静かに立ち、周りに合わせて一礼しましょう。',
        '葬儀：焼香を勧められることがあります。前の人をよく見て、同じ手順で行いましょう。',
        'お守りはちょっとした贈り物に向いています。たとえば同僚のお子さんに合格祈願のお守りなど。'
      ],
      interview: [
        { q: '多くの日本人が自分は無宗教だと言うのに、なぜ神社やお寺はにぎわっているのですか？', a: '信仰よりも、習慣や地域のつながり、季節の行事としての意味が大きいからです。参拝や開運祈願、先祖の供養は生活の一部であり、他の国の多くの人が強い信仰がなくても祝日を祝うのと同じです。' },
        { q: '外国からの訪問者は、迷ったときどう振る舞えばよいですか？', a: '静かにし、案内表示に従い、地元の人の様子を見てまねることです。心のこもった小さなお辞儀はいつでも正解ですし、係の人はたいてい喜んで説明してくれます。' }
      ]
    },
    'aesthetics': {
      facts: [
        ['侘寂（Wabi-sabi）', '古い 2 つの言葉の組み合わせ：侘（素朴な簡素さ）と寂（年月を経た美）。禅と茶道によって形づくられた'],
        ['千利休（Sen no Rikyū）', '16 世紀の茶人。輸入された贅沢品よりも、簡素な部屋と素朴な手作りの茶碗を重んじた'],
        ['間（Ma）', '漢字は門の間から見える日（または月）を表す。光が差し込むすき間'],
        ['Mono no aware', '18 世紀の国学者・本居宣長が<i>源氏物語</i>を論じる中で広めた言葉'],
        ['金継ぎ（Kintsugi）', '漆で破片をつなぎ、継ぎ目に金粉や銀粉をまく']
      ],
      pitfalls: [
        '侘寂を「散らかっていてもよい」と考える。侘寂は意図的で丁寧な簡素さであり、放置ではありません。',
        '間を「何もないこと」と考える。余白は、ページの白い部分のように意図して設計され、保たれています。',
        'これらの考え方を異国的・神秘的なものと見る。多くの人にとってはごく普通の感覚で、住まいやお店、包装にも表れています。',
        'すべての日本人がこの好みを共有していると思い込む。現代の日本では、明るくにぎやかで「かわいい」デザインも好まれています。'
      ],
      uses: [
        '会議：提案の後の沈黙は、考えている時間かもしれません。すぐに埋めず、少し待ちましょう。',
        'スライドや資料：項目を減らし、余白を増やし、1 ページに 1 つの明確なメッセージ。',
        '製品：正直な修理の跡や使用感（使い込まれた道具、修復された茶碗）を、欠点ではなく価値として見せる。',
        '贈り物と季節：季節のお菓子や一輪の花は、時の移ろいへの感性（もののあはれ）を表します。'
      ],
      interview: [
        { q: '日本人の同僚が答える前に間を置くのはなぜですか？', a: '間は敬意や慎重な思考の表れです。会話の中の間は気まずい沈黙ではなく、急いで埋めようとすると押しつけがましく感じられることがあります。' },
        { q: '金継ぎはチームにとってどんな教訓になりますか？', a: '壊れたことを歴史の一部として扱います。優れた障害の振り返りと同じように、修復を見える形にすることで、結果がより強く、より価値あるものになります。' }
      ]
    },
    'omotenashi': {
      facts: [
        ['おもてなし（Omotenashi）', '「表なし」と説明されることが多い。裏表のない、見せかけではないもてなし'],
        ['Irasshaimase', '店員による丁寧な歓迎の言葉。客は返事をしなくてよい'],
        ['Oshibori', '手を拭くための丸めた濡れタオル。寒い時期は温かく、暑い時期は冷たい'],
        ['カルトン（キャッシュトレー）', '多くのお店では小さなトレー（カルトン）を使い、お金を手から手へ直接渡さない'],
        ['旅館（Ryokan）', '伝統的な宿：畳の部屋、浴衣、決まった夕食と布団。仲居さんが各部屋のお世話をする']
      ],
      pitfalls: [
        'テーブルにチップを置く。店員が返しに追いかけてくることがあります。食後の心からの「ごちそうさまでした」がお礼になります。',
        '高級なお店でおしぼりで顔を拭く。おしぼりは手を拭くためのものです。',
        '畳の上を外履きの靴で歩く。玄関で靴を脱ぎ、畳の上ではスリッパも脱ぎます。',
        'どんな要望にも柔軟に対応してもらえると期待する。おもてなしは丁寧に計画されたサービスなので、大きな変更は難しいことがあります。'
      ],
      uses: [
        '顧客対応：頼まれるのを待たず、会議の前に準備します（資料の印刷、参加者の名前の確認、飲み物の用意）。',
        'ソフトウェアやサービスの設計：ユーザーが頼まなければならないことを減らし、次のニーズを先読みします。',
        '日本からのお客様を迎えるとき：入口で出迎え、案内し、帰るまで見送ります。'
      ],
      interview: [
        { q: 'おもてなしは「お客様は神様」型のサービスとどう違いますか？', a: 'あらゆる要求に従うことではなく、思いやりと調和をもってニーズを先読みすることです。もてなす側ともてなされる側が互いに敬意を示し、もてなす側は穏やかに基準を守ることもあります。' },
        { q: 'チップがないなら、素晴らしいサービスにはどうやって感謝を伝えますか？', a: 'はっきりとお礼を言い（「ありがとうございました」「ごちそうさまでした」）、礼儀正しく時間を守り、旅館なら良い評価を残すのもよいでしょう。心付けは任意で、まれです。' }
      ]
    },
    'monozukuri-kaizen': {
      facts: [
        ['ものづくり（Monozukuri）', '文字どおり「ものを作ること」。職人技と製造技術への誇りを含む'],
        ['改善（Kaizen）', '「改」めて「善」くすること。1980 年代に日本の製造業を通じて世界的に知られるようになった'],
        ['PDCA', 'Plan–Do–Check–Act（計画・実行・評価・改善）。W. Edwards Deming と Walter Shewhart に由来し、日本で広く採用された'],
        ['現場（Genba）', '実際の場所：工場の現場、店舗、厨房など。「現場・現物・現実」＝実際の場所、実際のもの、実際の事実'],
        ['5S', '整理・整頓・清掃・清潔・躾。6 つ目の S として安全を加えることも多い']
      ],
      pitfalls: [
        '改善を一度きりのプロジェクトとして扱う。改善は全員による、小さな変化の毎日の習慣です。',
        '検査のために一度だけ 5S を行う。躾（習慣化）がなければ、数週間で元の散らかった状態に戻ります。',
        'Check を省く。測定していない変更は推測にすぎず、改善ではありません。',
        '報告書やダッシュボードだけで管理する。現場主義では、自分で行って見ることを求めます。'
      ],
      uses: [
        'ソフトウェアチーム：振り返りは PDCA のループです。スプリントごとに小さな変更を 1 つ選び、測定しましょう。',
        'デスクやリポジトリの 5S：使わないものを削除し、それぞれに置き場所を決め、きれいに保ち、ルールを書き、こまめに見直します。',
        '問題解決：決める前に実際の場所（顧客の現場、生産ログ）を確認します。',
        '日本のパートナーと働くとき：品質やプロセスについて細かい質問があることを想定しましょう。それは不信ではなく、丁寧さの表れです。'
      ],
      interview: [
        { q: '1 つの大きな変更よりも、多くの小さな改善を好むのはなぜですか？', a: '小さな変更は低コストで、安全に試せて、測定しやすいからです。一つ一つが標準になるので、成果が積み重なり、後戻りしにくくなります。' },
        { q: 'オフィスで働く人にとって「現場に行く」とはどういう意味ですか？', a: '要約だけに頼らず、実際の仕事やデータを自分の目で確かめることです。ユーザーの隣に座る、生のログを読む、プロセスを観察する、などです。' }
      ]
    }
  });
})();

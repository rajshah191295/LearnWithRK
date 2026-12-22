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
    'Torii (鳥居): the gate into sacred space',
    '- bow lightly; walk at the side, not the centre',
    'Temizuya (手水舎): purify at the water basin',
    '- rinse left hand, right hand, mouth, then the ladle',
    'Prayer: 2 bows · 2 claps · 1 bow',
    '- nirei nihakushu ichirei (二礼二拍手一礼)',
    '',
    '# Temple · otera (お寺) · Buddhism',
    'Senkō (線香): incense; waft the smoke over you',
    'Prayer: hands together (gasshō 合掌), no clapping',
    '',
    '# Life events',
    'Birth: first shrine visit (omiyamairi お宮参り)',
    'Wedding: Shinto rite or chapel style',
    'Funeral: usually Buddhist rites',
    '',
    '# To take home',
    'Omamori (お守り): charm for safety, study, health',
    'Omikuji (おみくじ): a paper fortune',
    '- bad luck? tie it up at the shrine and leave it',
    '',
    '# Both, not either',
    'Hatsumōde (初詣): New Year visit, shrine or temple',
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
    level: 'adv', id: 'shinto-buddhism', title: 'Shinto & Buddhism in Everyday Life', pillar: 'Beliefs', file: 'shrines-and-temples.md',
    tag: 'Shrines and temples have <b>different manners</b>, and most people visit <b>both</b>.',
    code: sbCode.join('\n'),
    html: svg(
      range(2).map(function (k) {
        var x = lifeX(k) + 140;
        return wire('jc3-sb-w' + k, 'M ' + (x + 2) + ' 320 L ' + (x + 22) + ' 320', {});
      }).join('')
    ) +
      region('jc3-sb-rs', 16, 14, 380, 230, 'Shrine · Shinto') +
      region('jc3-sb-rt', 404, 14, 380, 230, 'Temple · Buddhism') +
      region('jc3-sb-rl', 16, 256, 500, 128, 'Life events') +
      region('jc3-sb-rh', 528, 256, 256, 128, 'To take home') +
      I('jc3-sb-torii', 36, 44, TORII, { w: 120, h: 100, cls: 'jc3-draw hidden' }) +
      cap('jc3-sb-tc', 22, 148, 150, '<b>Torii (鳥居)</b> · bow, walk at the side') +
      I('jc3-sb-basin', 186, 46, BASIN, { w: 96, h: 70, cls: 'jc3-draw hidden' }) +
      cap('jc3-sb-bc', 180, 120, 110, '<b>Temizuya</b> · purify') +
      I('jc3-sb-pur', 290, 44, PURIFY.map(function (p, k) {
        return '<div class="jc3-li hidden" id="jc3-sb-p' + k + '"><i>' + (k + 1) + '</i>' + p + '</div>';
      }).join(''), { w: 100 }) +
      cap('jc3-sb-pc', 30, 166, 350, 'nirei nihakushu ichirei (二礼二拍手一礼)') +
      PRAYER.map(function (p, k) {
        return I('jc3-sb-a' + k, 30 + k * 70, 190, PR_LABEL[p], { w: 62, cls: 'jc3-act ' + (p === 'c' ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('jc3-sb-temple', 424, 44, TEMPLE, { w: 140, h: 100, cls: 'jc3-draw hidden' }) +
      I('jc3-sb-inc', 610, 40, INCENSE, { w: 80, h: 100, cls: 'jc3-draw hidden' }) +
      cap('jc3-sb-ic', 570, 146, 160, '<b>Senkō (線香)</b> · incense smoke') +
      I('jc3-sb-tp0', 420, 190, 'clap ✗', { w: 84, cls: 'jc3-act red hidden' }) +
      I('jc3-sb-tp1', 512, 190, 'gasshō · hands together', { w: 170, cls: 'jc3-act green hidden' }) +
      I('jc3-sb-tp2', 690, 190, 'quiet bow', { w: 82, cls: 'jc3-act blue hidden' }) +
      LIFE.map(function (l, k) { return box('jc3-sb-l' + k, lifeX(k), 292, 140, 56, l.t, l.s, l.c + ' hidden'); }).join('') +
      I('jc3-sb-om', 548, 294, OMAMORI + '<b>Omamori</b><small>charm</small>', { w: 96, cls: 'jc3-obj hidden' }) +
      I('jc3-sb-ok', 650, 294, OMIKUJI + '<b>Omikuji</b><small id="jc3-sb-oks">fortune</small>', { w: 120, cls: 'jc3-obj hidden' }) +
      I('jc3-sb-rack', 680, 264, RACK, { w: 96, h: 26, cls: 'jc3-draw hidden' }) +
      I('jc3-sb-both', 230, 230, '<b>Hatsumōde (初詣)</b> · New Year visit · shrine <i>or</i> temple', { w: 340, cls: 'jc3-pill purple hidden' }) +
      moral(398, 'Most people visit both: custom and community more than creed'),
    steps: [
      { line: sbAt('Shrine', 'Torii', 'bow lightly'), say: 'A <b>torii</b> gate marks the start of a shrine’s sacred space. Bow lightly and walk at the side; the centre is said to be for the kami.', run: function (a) {
        a.show('jc3-sb-torii jc3-sb-tc'); tone(a, 'jc3-sb-rs', 'amber'); a.add('jc3-sb-rs', 'jc3-on');
      }, wait: 3200 },
      { line: sbAt('Temizuya', 'rinse left'), say: 'At the <b>temizuya</b> basin you purify yourself: left hand, right hand, rinse the mouth from your palm, then the ladle.', run: function (a) {
        a.show('jc3-sb-basin jc3-sb-bc'); a.add('jc3-sb-basin', 'jc3-pour');
        range(PURIFY.length).forEach(function (k) { a.later(250 + k * 300, function () { a.show('jc3-sb-p' + k); }); });
      }, wait: 3400 },
      { line: sbAt('Prayer: 2 bows', 'nirei'), say: 'At the hall: drop a coin, then <b>2 bows, 2 claps</b>, a silent prayer, and <b>1 final bow</b>.', run: function (a) {
        a.rm('jc3-sb-basin', 'jc3-pour'); a.show('jc3-sb-pc');
        range(PRAYER.length).forEach(function (k) {
          a.later(200 + k * 380, function () { a.show('jc3-sb-a' + k); a.flash('jc3-sb-a' + k); });
        });
      }, wait: 3600 },
      { line: sbAt('# Temple', 'Senkō'), say: 'At a Buddhist <b>temple</b> you may light <b>incense</b> and waft the smoke over yourself, a gesture of cleansing.', run: function (a) {
        a.rm('jc3-sb-rs', 'jc3-on'); tone(a, 'jc3-sb-rt', 'purple'); a.add('jc3-sb-rt', 'jc3-on');
        a.show('jc3-sb-temple jc3-sb-inc jc3-sb-ic'); a.add('jc3-sb-inc', 'jc3-burn');
      }, wait: 3200 },
      { line: sbAt('hands together'), say: 'Pray with palms together (<b>gasshō</b>) and a quiet bow. <b>No clapping</b> at a temple; it is the most common slip.', run: function (a) {
        a.show('jc3-sb-tp0 jc3-sb-tp1 jc3-sb-tp2'); a.flash('jc3-sb-tp0', 'shake');
      }, wait: 3200 },
      { line: sbAt('# Life events', 'Birth', 'Wedding', 'Funeral'), say: 'Life events mix both: a baby’s first <b>shrine</b> visit, a Shinto <b>or</b> chapel wedding, and usually a <b>Buddhist</b> funeral.', run: function (a) {
        a.rm('jc3-sb-rt', 'jc3-on'); a.rm('jc3-sb-inc', 'jc3-burn');
        range(LIFE.length).forEach(function (k) {
          a.later(k * 450, function () { a.show('jc3-sb-l' + k); if (k) a.draw('jc3-sb-w' + (k - 1)); });
        });
      }, wait: 3400 },
      { line: sbAt('# To take home', 'Omamori', 'Omikuji'), say: 'You can buy an <b>omamori</b> charm (for safety, study, health) and draw an <b>omikuji</b> fortune, at shrines and many temples.', run: function (a) {
        a.show('jc3-sb-om jc3-sb-ok'); a.text('jc3-sb-oks', 'fortune'); a.flash('jc3-sb-om');
      }, wait: 3200 },
      { line: sbAt('bad luck?'), say: 'Drew <b>bad luck</b> (凶 kyō)? Tie the slip to the rack and leave it behind. A good fortune you may keep.', run: function (a) {
        a.set('jc3-sb-oks', '凶 kyō · bad luck'); a.show('jc3-sb-rack'); a.flash('jc3-sb-rack');
      }, wait: 3200 },
      { line: sbAt('# Both', 'Hatsumōde', 'most people'), say: 'At New Year, millions visit a shrine <b>or</b> a temple. Most people take part in both traditions without calling themselves religious.', run: function (a) {
        tone(a, 'jc3-sb-rs', 'amber'); tone(a, 'jc3-sb-rt', 'purple'); a.add('jc3-sb-rs jc3-sb-rt', 'jc3-on');
        a.show('jc3-sb-both'); a.add('jc3-sb-both', 'glow');
      }, wait: 3400 },
      { say: 'For a visitor: follow each place’s manners, be quiet and curious, and you will always be welcome.', run: function (a) {
        a.rm('jc3-sb-both', 'glow'); a.show('jc3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A2. Wabi-sabi, ma & Japanese aesthetics ======================= */
  var aeCode = [
    '# Wabi-sabi (侘寂)',
    'Wabi (侘): quiet beauty in simple, humble things',
    'Sabi (寂): beauty that grows with age and wear',
    '- uneven glaze, moss on stone, faded wood',
    'Nothing lasts, nothing is finished, nothing is perfect',
    'Kintsugi (金継ぎ): mend with lacquer and gold',
    '- the repair is shown, part of the story',
    '',
    '# Ma (間): meaningful space',
    '- empty space in a room, garden or picture',
    '- a pause in speech that carries meaning',
    '',
    '# Mono no aware (物の哀れ)',
    '- gentle sadness at passing things',
    '- sakura (桜) loved because they fall so soon',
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
    { id: 'jc3-ae-c0', x: 16, d: GARDEN, t: 'Garden', j: 'niwa · 庭', s: 'raked gravel, few stones' },
    { id: 'jc3-ae-c1', x: 278, d: TEAROOM, t: 'Tea room', j: 'sadō · 茶道', s: 'plain room, one scroll' },
    { id: 'jc3-ae-c2', x: 540, d: ROOM, t: 'Everyday design', j: 'nichijō · 日常', s: 'wood, paper, clean lines' }
  ];

  S.push({
    level: 'adv', id: 'aesthetics', title: 'Wabi-Sabi, Ma & Japanese Aesthetics', pillar: 'Aesthetics', file: 'aesthetics.md',
    tag: 'Beauty in the <b>imperfect</b>, the <b>empty</b> and the <b>passing</b>: wabi-sabi, ma and mono no aware.',
    code: aeCode.join('\n'),
    html: svg('') +
      region('jc3-ae-ra', 16, 14, 250, 230, 'Wabi-sabi · kintsugi') +
      region('jc3-ae-rb', 278, 14, 250, 230, 'Ma · space') +
      region('jc3-ae-rc', 540, 14, 244, 230, 'Mono no aware') +
      I('jc3-ae-bowl', 56, 46, BOWL, { w: 170, h: 110, cls: 'jc3-draw jc3-bowl hidden' }) +
      cap('jc3-ae-c1t', 26, 162, 230, '<b>Wabi (侘)</b> · simple, humble, handmade') +
      cap('jc3-ae-c2t', 26, 186, 230, '<b>Sabi (寂)</b> · the beauty of age') +
      cap('jc3-ae-c3t', 26, 210, 230, '<b>Kintsugi (金継ぎ)</b> · gold shows the repair', 'jc3-goldt') +
      range(MA_N).map(function (k) { return I('jc3-ae-m' + k, maX0(k), 60, '', { w: 24, h: 24, cls: 'jc3-stone-i hidden' }); }).join('') +
      I('jc3-ae-kanji', 476, 50, '間', { w: 40, cls: 'jc3-kanji hidden' }) +
      cap('jc3-ae-mc', 290, 100, 228, '<span id="jc3-ae-mct">' + MA_N + ' things · nowhere to rest</span>') +
      I('jc3-ae-sp', 292, 148, '<span class="jc3-word">words</span><span class="jc3-pause">… ma …</span><span class="jc3-word">words</span>', { w: 226, cls: 'jc3-speech hidden' }) +
      cap('jc3-ae-spc', 290, 186, 228, 'the pause gives the words weight') +
      I('jc3-ae-br', 556, 40, BRANCH, { w: 210, h: 130, cls: 'jc3-draw hidden' }) +
      PETALS.map(function (p, k) { return I('jc3-ae-p' + k, p[0], p[1], '', { w: 10, h: 8, cls: 'jc3-petal jc3-pd' + p[2] + ' hidden' }); }).join('') +
      cap('jc3-ae-mna', 548, 196, 228, '<b>物の哀れ</b> · beautiful because it passes') +
      WHERE.map(function (w) {
        return I(w.id, w.x, 256, w.d + '<div><b>' + w.t + '</b><i>' + w.j + '</i><small>' + w.s + '</small></div>', { w: w.x === 540 ? 244 : 250, h: 128, cls: 'jc3-where gray hidden' });
      }).join('') +
      moral(398, 'Leave room, honour age, accept change'),
    steps: [
      { line: aeAt('# Wabi-sabi', 'Wabi (侘)'), say: '<b>Wabi</b>: quiet beauty in simple, humble things, like a handmade tea bowl with an uneven rim.', run: function (a) {
        a.show('jc3-ae-bowl jc3-ae-c1t'); tone(a, 'jc3-ae-ra', 'amber'); a.add('jc3-ae-ra', 'jc3-on');
      }, wait: 3000 },
      { line: aeAt('Sabi (寂)', 'uneven glaze'), say: '<b>Sabi</b>: beauty that grows with age, use and wear, like patina, moss and faded wood.', run: function (a) {
        a.add('jc3-ae-bowl', 'jc3-aged'); a.show('jc3-ae-c2t');
      }, wait: 3000 },
      { line: aeAt('Nothing lasts'), say: 'Then the bowl cracks. Nothing lasts, nothing is finished, nothing is perfect. Throw it away?', run: function (a) {
        a.add('jc3-ae-bowl', 'jc3-cracked'); a.flash('jc3-ae-bowl', 'shake');
      }, wait: 3000 },
      { line: aeAt('Kintsugi', 'the repair is shown'), say: '<b>Kintsugi</b> mends it with lacquer and <b>gold</b>. The repair is not hidden: it becomes part of the bowl’s story.', run: function (a) {
        a.rm('jc3-ae-bowl', 'jc3-cracked'); a.add('jc3-ae-bowl', 'jc3-mended'); a.show('jc3-ae-c3t');
      }, wait: 3200 },
      { line: aeAt('# Ma', 'empty space'), say: '<b>Ma</b> (間) is meaningful space. Six crowded things tire the eye; keep three and let the space between them speak.', run: function (a) {
        a.rm('jc3-ae-ra', 'jc3-on'); tone(a, 'jc3-ae-rb', 'blue'); a.add('jc3-ae-rb', 'jc3-on');
        a.show(ids('jc3-ae-m', MA_N) + ' jc3-ae-mc jc3-ae-kanji');
        a.later(900, function () {
          range(MA_N).forEach(function (k) {
            var j = MA_KEEP.indexOf(k);
            if (j < 0) a.hide('jc3-ae-m' + k); else a.move('jc3-ae-m' + k, maX1(j), 60);
          });
          a.set('jc3-ae-mct', MA_KEEP.length + ' things · space to breathe');
        });
      }, wait: 3400 },
      { line: aeAt('a pause in speech'), say: 'Ma lives in time too: a <b>pause</b> in speech, music or a meeting is not empty; it carries meaning.', run: function (a) {
        a.show('jc3-ae-sp jc3-ae-spc'); a.add('jc3-ae-sp', 'jc3-on');
      }, wait: 3000 },
      { line: aeAt('# Mono no aware', 'gentle sadness', 'sakura'), say: '<b>Mono no aware</b>: a gentle sadness at passing things. Cherry blossoms are loved <b>because</b> they fall so soon.', run: function (a) {
        a.rm('jc3-ae-rb', 'jc3-on'); a.rm('jc3-ae-sp', 'jc3-on'); tone(a, 'jc3-ae-rc', 'red'); a.add('jc3-ae-rc', 'jc3-on');
        a.show('jc3-ae-br jc3-ae-mna'); a.show(ids('jc3-ae-p', PETALS.length)); a.add(ids('jc3-ae-p', PETALS.length), 'jc3-fall');
      }, wait: 3400 },
      { line: aeAt('# Where you see it', 'Garden'), say: 'You see it in a <b>dry garden</b>: raked gravel, a few stones, and a lot of carefully kept empty space.', run: function (a) {
        a.rm('jc3-ae-rc', 'jc3-on'); a.show('jc3-ae-c0'); tone(a, 'jc3-ae-c0', 'green'); a.add('jc3-ae-c0', 'glow');
      }, wait: 3000 },
      { line: aeAt('Tea ceremony', 'Design:'), say: 'In the <b>tea room</b> (one scroll, a handmade bowl) and in everyday <b>design</b>: natural wood, paper, clean lines.', run: function (a) {
        a.rm('jc3-ae-c0', 'glow'); a.show('jc3-ae-c1 jc3-ae-c2'); tone(a, 'jc3-ae-c1', 'amber'); tone(a, 'jc3-ae-c2', 'blue');
      }, wait: 3200 },
      { say: 'Together: <b>leave room</b>, honour what is <b>worn</b>, and accept that things <b>change</b>.', run: function (a) {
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
    '# In a shop or restaurant',
    'Irasshaimase (いらっしゃいませ): "Welcome!"',
    '- no reply needed; a nod or smile is fine',
    'Oshibori (おしぼり): wet towel, hot or cold',
    '- change on a small tray, or with two hands',
    'Arigatō gozaimashita: "Thank you very much"',
    '',
    '# In a ryokan (旅館), a traditional inn',
    '- greeted at the door; shoes put away for you',
    '- tea and a sweet waiting in the room',
    '- futon laid out while you are at dinner',
    '',
    '# Money',
    'No tipping: good service is part of the price',
    '- staff may run after you to return a tip',
    'Kokorozuke (心付け): optional gift envelope, rare'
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
  var RY = ['greeted at the door', 'shoes put away for you', 'tea &amp; a sweet in the room', 'futon laid out at dinner'];

  S.push({
    level: 'adv', id: 'omotenashi', title: 'Omotenashi (Hospitality)', pillar: 'Hospitality', file: 'omotenashi.md',
    tag: 'Hospitality that <b>anticipates</b> what you need before you ask, and is never tipped.',
    code: omCode.join('\n'),
    html: svg(
      '<path id="jc3-om-path" class="jc3-path" d="M 40 161 L 760 161"/>'
    ) +
      region('jc3-om-rs', 16, 14, 768, 200, 'A shop or restaurant') +
      region('jc3-om-rr', 16, 226, 480, 158, 'Ryokan · 旅館') +
      region('jc3-om-rm', 508, 226, 276, 158, 'Money') +
      I('jc3-om-s0', ST[0].x - 30, 104, NOREN, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      I('jc3-om-s1', ST[1].x - 30, 104, TABLE, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      I('jc3-om-s2', ST[2].x - 30, 104, TRAY, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      I('jc3-om-s3', ST[3].x - 30, 104, NOREN, { w: 60, h: 50, cls: 'jc3-draw jc3-st' }) +
      ST.map(function (s, k) { return I('jc3-om-sl' + k, s.x - 50, 176, s.t, { w: 100, cls: 'jc3-stl' }); }).join('') +
      I('jc3-om-g', 29, 150, '', { w: 22, h: 22, cls: 'jc3-guest blue hidden' }) +
      bub('jc3-om-b0', 24, 36, 178, '<b>Irasshaimase!</b><small>いらっしゃいませ · Welcome!</small>', 'amber') +
      bub('jc3-om-b1', 212, 36, 176, '<b>Oshibori</b><small>hot towel · before you ask</small>', 'green') +
      bub('jc3-om-b2', 410, 36, 180, '<b>' + yen(PAID) + ' → change ' + yen(CHANGE) + '</b><small>on a tray, with two hands</small>', 'blue') +
      bub('jc3-om-b3', 598, 36, 180, '<b>Arigatō gozaimashita</b><small>thank you · with a bow</small>', 'purple') +
      I('jc3-om-ry', 34, 256, RYOKAN, { w: 150, h: 100, cls: 'jc3-draw hidden' }) +
      I('jc3-om-rl', 200, 252, RY.map(function (r, k) {
        return '<div class="jc3-li jc3-ry hidden" id="jc3-om-r' + k + '"><i>' + (k + 1) + '</i>' + r + '</div>';
      }).join(''), { w: 280 }) +
      I('jc3-om-bill', 522, 252, '<div class="jc3-rcpt">' +
        '<p><span>Meal</span><b>' + yen(MEAL) + '</b></p>' +
        '<p><span>Tax ' + Math.round(TAX * 100) + '%</span><b>' + yen(TAXV) + '</b></p>' +
        '<p class="jc3-tot"><span>Total</span><b>' + yen(TOTAL) + '</b></p>' +
        '<p class="jc3-tip hidden" id="jc3-om-tip"><span>Tip</span><b>' + yen(TIP) + '</b></p></div>', { w: 150, cls: 'hidden' }) +
      I('jc3-om-coin', 690, 262, '<b>¥</b><i>✗</i>', { w: 64, h: 64, cls: 'jc3-nocoin hidden' }) +
      cap('jc3-om-nt', 680, 330, 90, 'no tipping') +
      I('jc3-om-kz', 520, 352, '<b>Kokorozuke</b> · optional, rare', { w: 252, cls: 'jc3-pill gray hidden' }) +
      moral(398, 'Care offered before it is asked, and never for a tip'),
    steps: [
      { line: omAt('# Omotenashi', 'wholehearted', 'notice the need'), say: '<b>Omotenashi</b> is wholehearted hospitality: noticing what a guest needs <b>before</b> they ask, with no show and no reward expected.', run: function (a) {
        a.show('jc3-om-g'); a.draw('jc3-om-path'); tone(a, 'jc3-om-rs', 'amber'); a.add('jc3-om-rs', 'jc3-on');
      }, wait: 3200 },
      { line: omAt('Irasshaimase', 'no reply'), say: 'You walk in and staff call <b>“Irasshaimase!”</b> (Welcome!). No reply is expected; a nod or a smile is fine.', run: function (a) {
        a.move('jc3-om-g', gX(0), 150); a.add('jc3-om-s0', 'jc3-on'); a.show('jc3-om-b0');
      }, wait: 3000 },
      { line: omAt('Oshibori'), say: 'At the table an <b>oshibori</b> (wet towel, hot in winter, cold in summer) and water arrive <b>before</b> you ask.', run: function (a) {
        a.rm('jc3-om-s0', 'jc3-on'); a.move('jc3-om-g', gX(1), 150); a.add('jc3-om-s1', 'jc3-on');
        a.later(500, function () { a.show('jc3-om-b1'); a.add('jc3-om-b1', 'glow'); });
      }, wait: 3200 },
      { line: omAt('change on a small tray'), say: 'You pay ' + yen(PAID) + ' for a ' + yen(TOTAL) + ' bill. Your ' + yen(CHANGE) + ' change comes on a small tray or with <b>two hands</b>, receipt on top, with a bow.', run: function (a) {
        a.rm('jc3-om-b1', 'glow'); a.rm('jc3-om-s1', 'jc3-on');
        a.move('jc3-om-g', gX(2), 150); a.add('jc3-om-s2', 'jc3-on');
        a.show('jc3-om-b2 jc3-om-bill'); tone(a, 'jc3-om-rm', 'blue'); a.add('jc3-om-rm', 'jc3-on');
      }, wait: 3400 },
      { line: omAt('Arigatō'), say: 'As you leave: <b>“Arigatō gozaimashita”</b> with a bow, sometimes until you are out of sight.', run: function (a) {
        a.rm('jc3-om-s2', 'jc3-on'); a.rm('jc3-om-rm', 'jc3-on');
        a.move('jc3-om-g', gX(3), 150); a.add('jc3-om-s3', 'jc3-on'); a.show('jc3-om-b3');
      }, wait: 3000 },
      { line: omAt('# In a ryokan', 'greeted at the door'), say: 'A <b>ryokan</b> (traditional inn) shows omotenashi at its fullest: you are greeted at the door and your shoes are put away for you.', run: function (a) {
        a.rm('jc3-om-s3', 'jc3-on'); a.rm('jc3-om-rs', 'jc3-on');
        tone(a, 'jc3-om-rr', 'green'); a.add('jc3-om-rr', 'jc3-on'); a.show('jc3-om-ry');
        a.later(300, function () { a.show('jc3-om-r0'); });
        a.later(700, function () { a.show('jc3-om-r1'); });
      }, wait: 3200 },
      { line: omAt('tea and a sweet', 'futon laid out'), say: 'Tea and a sweet wait in your room, and the <b>futon</b> is laid out while you are at dinner. No one had to be asked.', run: function (a) {
        a.later(200, function () { a.show('jc3-om-r2'); });
        a.later(700, function () { a.show('jc3-om-r3'); a.flash('jc3-om-r3'); });
      }, wait: 3200 },
      { line: omAt('# Money', 'No tipping', 'run after you'), say: '<b>No tipping</b>: good service is part of the price. Leave extra money and staff may run after you to return it.', run: function (a) {
        a.rm('jc3-om-rr', 'jc3-on'); tone(a, 'jc3-om-rm', 'blue'); a.add('jc3-om-rm', 'jc3-on');
        a.show('jc3-om-bill jc3-om-tip jc3-om-coin jc3-om-nt'); a.flash('jc3-om-coin', 'shake');
      }, wait: 3200 },
      { line: omAt('Kokorozuke'), say: 'The one exception: at some high-end ryokan a <b>kokorozuke</b>, money in a small envelope, is optional, rare and never expected.', run: function (a) {
        a.show('jc3-om-kz'); a.flash('jc3-om-kz');
      }, wait: 3200 },
      { say: 'Omotenashi is care offered <b>before</b> it is asked. Receive it with thanks, not a tip.', run: function (a) {
        a.rm('jc3-om-rm', 'jc3-on'); a.show('jc3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A4. Monozukuri & kaizen ======================= */
  var mkCode = [
    '# Monozukuri (ものづくり): the craft of making',
    '- pride in the work, care in every detail',
    '- quality built in at each step, not checked at the end',
    '# Kaizen (改善): continuous small improvement',
    '- everyone, every day, a little better',
    '- small gains add up, round after round',
    '# PDCA cycle',
    'Plan: spot a problem, propose a fix',
    'Do: try it on a small scale',
    'Check: measure the result',
    'Act: make it the new standard, then repeat',
    '# Genba (現場): "the real place"',
    '- go and see where the work happens',
    '- trust facts you see over reports',
    '# 5S: a tidy, safe workplace',
    'Seiri (整理): sort, remove what is not needed',
    'Seiton (整頓): set in order, a place for each tool',
    'Seisō (清掃): shine, clean and inspect',
    'Seiketsu (清潔): standardise the first three',
    'Shitsuke (躾): sustain, make it a habit'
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
    level: 'adv', id: 'monozukuri-kaizen', title: 'Monozukuri & Kaizen', pillar: 'Work culture', file: 'kaizen.md',
    tag: 'Pride in <b>making things well</b>, and the habit of improving them a <b>little</b> every day.',
    code: mkCode.join('\n'),
    html: svg(
      wire('jc3-mk-slope', 'M ' + P0[0] + ' ' + P0[1] + ' L ' + P1[0] + ' ' + P1[1], { marker: 'none', cls: 'jc3-slope' }) +
      range(2).map(function (k) {
        var x = STEPS[k].x + 96;
        return wire('jc3-mk-sw' + k, 'M ' + (x + 2) + ' 66 L ' + (x + 22) + ' 66', {});
      }).join('') +
      '<path class="jc3-axis" d="M 608 ' + BAR_BASE + ' L 776 ' + BAR_BASE + '"/>'
    ) +
      region('jc3-mk-ra', 16, 14, 372, 230, 'Genba (現場) · the workshop') +
      region('jc3-mk-rb', 400, 14, 384, 230, 'Kaizen (改善) · PDCA') +
      region('jc3-mk-rc', 16, 256, 768, 128, '5S · a tidy, safe workplace') +
      STEPS.map(function (s, k) { return box('jc3-mk-st' + k, s.x, 44, 96, 44, s.t, 'check ✓', 'gray hidden'); }).join('') +
      I('jc3-mk-board', 30, 104, '', { w: 234, h: 128, cls: 'jc3-bench hidden' }) +
      range(4).map(function (j) { var p = SLOT(j); return I('jc3-mk-slot' + j, p[0], p[1], '', { w: 54, h: 28, cls: 'jc3-slot hidden' }); }).join('') +
      TOOLS.map(function (t, k) { return I('jc3-mk-t' + k, t[1], t[2], t[0], { w: 50, cls: 'jc3-tool ' + (t[3] ? 'blue' : 'gray') + ' hidden' }); }).join('') +
      I('jc3-mk-rep', 268, 112, '<b>report</b><small>“all fine”</small>', { w: 110, cls: 'jc3-note gray hidden' }) +
      I('jc3-mk-seen', 268, 168, '<b>seen at genba</b><small id="jc3-mk-seen-s">tools hard to find</small>', { w: 110, cls: 'jc3-note red hidden' }) +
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
      moral(398, 'Make it well, then make it a little better, every day'),
    steps: [
      { line: mkAt('# Monozukuri', 'pride in the work', 'quality built in'), say: '<b>Monozukuri</b>: pride in making things well. Quality is <b>built in</b> at every step, not checked only at the end.', run: function (a) {
        tone(a, 'jc3-mk-ra', 'amber'); a.add('jc3-mk-ra', 'jc3-on');
        range(STEPS.length).forEach(function (k) {
          a.later(k * 450, function () { a.show('jc3-mk-st' + k); tone(a, 'jc3-mk-st' + k, 'green'); if (k) a.draw('jc3-mk-sw' + (k - 1)); });
        });
      }, wait: 3200 },
      { line: mkAt('# Kaizen', 'everyone, every day'), say: '<b>Kaizen</b>: continuous small improvement by everyone. Today this bench takes <b>' + T0 + ' s</b> per unit.', run: function (a) {
        a.rm('jc3-mk-ra', 'jc3-on'); tone(a, 'jc3-mk-rb', 'blue'); a.add('jc3-mk-rb', 'jc3-on');
        a.draw('jc3-mk-slope'); a.show('jc3-mk-wheel jc3-mk-ct'); round(a, 0); quad(a, null);
      }, wait: 3000 },
      { line: mkAt('# Genba', 'go and see', 'trust facts'), say: '<b>Genba</b> means “the real place”. The report says all is fine; going to see shows tools <b>scattered</b> and hard to find.', run: function (a) {
        a.rm('jc3-mk-rb', 'jc3-on'); tone(a, 'jc3-mk-ra', 'amber'); a.add('jc3-mk-ra', 'jc3-on');
        a.show('jc3-mk-board ' + ids('jc3-mk-t', TOOLS.length) + ' jc3-mk-rep');
        a.later(700, function () { a.show('jc3-mk-seen'); a.add('jc3-mk-seen', 'glow'); a.add('jc3-mk-rep', 'dim'); });
      }, wait: 3400 },
      { line: mkAt('Plan:', 'Do:', 'Seiri'), say: '<b>Plan</b>: tidy the bench with 5S. <b>Do</b>, small: first <b>Seiri</b>, sort and remove what is not needed.', run: function (a) {
        a.rm('jc3-mk-seen', 'glow'); quad(a, 'jc3-mk-qP jc3-mk-qD');
        tone(a, 'jc3-mk-rc', 'green'); a.add('jc3-mk-rc', 'jc3-on'); fiveOn(a, 0);
        TOOLS.forEach(function (t, k) { if (!t[3]) a.hide('jc3-mk-t' + k); });
      }, wait: 3200 },
      { line: mkAt('Seiton'), say: '<b>Seiton</b>: set in order. Every tool gets a marked place, so anyone can see what is missing.', run: function (a) {
        fiveOn(a, 1); a.show(ids('jc3-mk-slot', 4));
        TOOLS.forEach(function (t, k) { if (t[3]) { var p = SLOT(keptIndex(k)); a.move('jc3-mk-t' + k, p[0] + 2, p[1] + 2); } });
      }, wait: 3200 },
      { line: mkAt('Check:', 'Act:'), say: '<b>Check</b>: ' + T0 + ' s → <b>' + TIMES[1] + ' s</b>. <b>Act</b>: make it the new standard, the wedge that stops the wheel rolling back.', run: function (a) {
        a.rm('jc3-mk-ra', 'jc3-on'); quad(a, 'jc3-mk-qC jc3-mk-qA');
        round(a, 1); a.show('jc3-mk-wl'); a.flash('jc3-mk-bar1');
        tone(a, 'jc3-mk-seen', 'green'); a.set('jc3-mk-seen-s', 'tools easy to find');
      }, wait: 3400 },
      { line: mkAt('Seisō', 'Seiketsu'), say: 'Round 2: <b>Seisō</b> (shine and inspect) and <b>Seiketsu</b> (a standard for all of it): <b>' + TIMES[2] + ' s</b>.', run: function (a) {
        fiveOn(a, 3); a.add('jc3-mk-board', 'jc3-clean'); quad(a, null); round(a, 2); a.flash('jc3-mk-bar2');
      }, wait: 3200 },
      { line: mkAt('Shitsuke', 'small gains'), say: 'Round 3: <b>Shitsuke</b>, make it a daily habit: <b>' + TIMES[3] + ' s</b>. Three small rounds saved <b>' + TOT + ' s (' + TOTP + '%)</b>.', run: function (a) {
        fiveOn(a, 4); round(a, 3); a.show('jc3-mk-tot'); a.add('jc3-mk-tot', 'glow'); a.flash('jc3-mk-bar3');
      }, wait: 3400 },
      { say: 'No big launch: many small, measured steps from the people who do the work, then the loop starts again.', run: function (a) {
        a.rm('jc3-mk-tot', 'glow'); a.rm('jc3-mk-rc', 'jc3-on'); a.show('jc3-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shinto-buddhism': {
      facts: [
        ['Shinto (神道)', 'Japan’s native tradition; kami (spirits) of nature, places and ancestors, worshipped at <b>jinja</b> (shrines)'],
        ['Buddhism (仏教)', 'arrived from the mainland in the 6th century; worship at <b>otera</b> (temples)'],
        ['Telling them apart', 'a <b>torii</b> gate means a shrine; a big incense burner, Buddha statues and often a pagoda mean a temple'],
        ['Shinbutsu-shūgō', 'for over a thousand years the two were blended; the government formally separated them in 1868'],
        ['Hatsumōde', 'the first visit of the year; the busiest shrines and temples count visitors in the millions over New Year']
      ],
      pitfalls: [
        'Clapping at a temple. Clapping belongs to shrines; at a temple, put your palms together quietly.',
        'Walking in the exact centre of the shrine path or through the torii; step to the side.',
        'Drinking straight from the temizuya ladle. Pour water into your cupped hand, rinse, and spit discreetly beside the basin.',
        'Assuming “2 bows, 2 claps, 1 bow” is universal; a few shrines (for example Izumo Taisha) use four claps. Follow the sign if there is one.',
        'Taking photos of altars or ceremonies where signs say no; ask or look before you shoot.'
      ],
      uses: [
        'Visiting with colleagues at New Year: follow their lead and copy the gestures; nobody expects you to believe anything.',
        'Office events: a new building or factory line may hold a short Shinto purification ceremony (jichinsai); stand quietly and bow when others do.',
        'Funerals: you may be invited to offer incense (shōkō); watch the person before you and repeat their steps.',
        'Omamori make good small gifts, e.g. one for exam success (gōkaku) for a colleague’s child.'
      ],
      interview: [
        { q: 'If most Japanese people say they are not religious, why are shrines and temples so busy?', a: 'Because practice is about custom, community and seasons more than belief. Visiting, praying for luck or honouring ancestors is part of life, the way many people elsewhere celebrate holidays without strong faith.' },
        { q: 'How should a foreign visitor behave if unsure?', a: 'Be quiet, follow signs, watch what locals do and copy it. A small, sincere bow is always right, and staff are usually happy to explain.' }
      ]
    },
    'aesthetics': {
      facts: [
        ['Wabi-sabi (侘寂)', 'two older words joined: wabi (rustic simplicity) and sabi (the beauty of age); shaped by Zen and the tea ceremony'],
        ['Sen no Rikyū', '16th-century tea master who championed plain rooms and rough, handmade bowls over imported luxury'],
        ['Ma (間)', 'the kanji shows a sun (or moon) seen through a gate: the gap that lets light in'],
        ['Mono no aware', 'a phrase popularised by the 18th-century scholar Motoori Norinaga when writing about <i>The Tale of Genji</i>'],
        ['Kintsugi (金継ぎ)', 'urushi lacquer joins the pieces; gold or silver powder is dusted on the seam']
      ],
      pitfalls: [
        'Treating wabi-sabi as “messy is fine”. It is careful, intentional simplicity, not neglect.',
        'Thinking ma means “nothing”. Empty space is designed and kept, like the white of a page.',
        'Seeing these ideas as exotic or mystical. They are ordinary taste for many people, visible in homes, shops and packaging.',
        'Assuming every Japanese person shares these tastes; modern Japan also loves bright, busy and cute (kawaii) design.'
      ],
      uses: [
        'Meetings: a silence after a proposal may be people thinking. Wait a moment before filling it.',
        'Slides and documents: fewer items, more white space, one clear message per page.',
        'Products: show honest repairs and wear (a well-used tool, a repaired bowl) as value, not as failure.',
        'Gifts and seasons: seasonal sweets or a single flower show awareness of time passing (mono no aware).'
      ],
      interview: [
        { q: 'Why might a Japanese colleague pause before answering?', a: 'A pause can show respect and careful thought. Ma in conversation is not awkward silence; rushing to fill it can feel pushy.' },
        { q: 'How is kintsugi a lesson for teams?', a: 'It treats breaks as part of the history. Like a good post-incident review, the repair is made visible and the result can be stronger and more valued.' }
      ]
    },
    'omotenashi': {
      facts: [
        ['Omotenashi', 'often explained as “omote-nashi”: service with no front (no hidden face, nothing put on for show)'],
        ['Irasshaimase', 'a formal welcome from staff; customers are not expected to answer'],
        ['Oshibori', 'a rolled wet towel for the hands, hot in cold months and chilled in hot months'],
        ['Cash tray', 'many shops use a small tray (karuton) so money is not passed hand to hand'],
        ['Ryokan', 'traditional inn: tatami rooms, yukata robes, set dinner and futon; staff (nakai) look after each room']
      ],
      pitfalls: [
        'Leaving a tip on the table; staff may chase you to return it. A sincere “gochisōsama deshita” after a meal is the thanks.',
        'Wiping your face with the oshibori in a smart restaurant; it is meant for your hands.',
        'Wearing outdoor shoes on tatami; take them off at the entrance and leave slippers off tatami too.',
        'Expecting flexibility on every request. Omotenashi is careful, planned service; big custom changes can be hard.'
      ],
      uses: [
        'Client work: prepare before the meeting (materials printed, names known, drinks ready) instead of waiting to be asked.',
        'Software and service design: reduce what users must ask for; anticipate the next need.',
        'Hosting Japanese guests: meet them at the entrance, guide them, and see them off until they leave.'
      ],
      interview: [
        { q: 'How is omotenashi different from “customer is king” service?', a: 'It is about anticipating needs with care and harmony, not obeying every demand. The host and guest show mutual respect, and the host may gently keep standards.' },
        { q: 'If there is no tipping, how do you thank great service?', a: 'Say thank you clearly (“arigatō gozaimashita”, “gochisōsama deshita”), be polite and on time, and for a ryokan perhaps leave positive feedback. A kokorozuke envelope is optional and rare.' }
      ]
    },
    'monozukuri-kaizen': {
      facts: [
        ['Monozukuri (ものづくり)', 'literally “making things”; carries pride in craft and manufacturing skill'],
        ['Kaizen (改善)', 'change (kai) for the better (zen); became famous worldwide through Japanese manufacturing in the 1980s'],
        ['PDCA', 'Plan–Do–Check–Act, linked to W. Edwards Deming and Walter Shewhart and widely adopted in Japan'],
        ['Genba (現場)', 'the actual site: factory floor, shop, kitchen; “genba, genbutsu, genjitsu” = real place, real thing, real facts'],
        ['5S', 'seiri, seiton, seisō, seiketsu, shitsuke; often a 6th S for safety is added']
      ],
      pitfalls: [
        'Treating kaizen as a one-off project. It is a daily habit, with small changes, by everyone.',
        'Doing 5S once for an inspection; without shitsuke (habit) the mess returns in weeks.',
        'Skipping Check: a change that is not measured is a guess, not an improvement.',
        'Managing only from reports and dashboards; genba says go and look.'
      ],
      uses: [
        'Software teams: retrospectives are a PDCA loop; pick one small change per sprint and measure it.',
        'Desk or repository 5S: delete what is unused, give each thing a place, keep it clean, write the convention, review it often.',
        'Problem solving: visit the real place (a customer site, the production log) before deciding.',
        'Working with Japanese partners: expect detailed questions on quality and process; it shows care, not distrust.'
      ],
      interview: [
        { q: 'Why prefer many small improvements over one big change?', a: 'Small changes are cheap, safe to try and easy to measure. Each one becomes the standard, so gains add up and rarely slip back.' },
        { q: 'What does “go to genba” mean for an office worker?', a: 'Look at the real work or data yourself: sit with users, read the raw logs, watch the process, rather than relying only on summaries.' }
      ]
    }
  });
})();

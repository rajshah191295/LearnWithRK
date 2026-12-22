/* Japanese Culture track — Foundations (level 'core'): bowing & greetings, shoes & homes,
 * table manners, seasons & festivals.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights
 * the note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * People are simple schematic SVG figures, never real people.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (jc1-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('japanese-culture core: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, t) { return I(id, x, y, '', { w: w, cls: 'jc1-bub jc1-' + tail + ' ' + (t || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* a key phrase: Japanese on top, romaji (and English) underneath */
  var jp = function (ja, ro, en) { return '<span class="jc1-ja">' + ja + '</span><small>' + ro + (en ? ' · ' + en : '') + '</small>'; };
  var yen = function (v) { return '¥' + v.toLocaleString('en-US'); };

  var S = [];

  /* ======================= 1. Bowing & Greetings ======================= */
  var bgCode = [
    '# Bowing (お辞儀 ojigi)',
    'Bend from the waist, back straight',
    'Eyes down, a short pause, then rise',
    '会釈 (eshaku) ≈15° — passing, casual hello',
    '敬礼 (keirei) ≈30° — customers, bosses, meetings',
    '最敬礼 (saikeirei) ≈45° — deep thanks, apology',
    '- Many people even bow on the phone',
    '- With foreigners a handshake is common;',
    '  a small bow with it is fine',
    '',
    '# Greetings through the day',
    'おはようございます (ohayou gozaimasu) — good morning',
    'こんにちは (konnichiwa) — hello, in the daytime',
    'お疲れ様です (otsukaresama desu) — to colleagues:',
    '  “thanks for your hard work”',
    '失礼します (shitsurei shimasu) — entering a room',
    'お先に失礼します (osaki ni shitsurei shimasu)',
    '  — leaving work before others',
    '',
    '# Tips',
    '- Juniors often bow a little lower and longer',
    '- Customs vary by person, company and region',
    '- A sincere small bow beats a perfect angle'
  ];
  var bgAt = finder(bgCode);
  var BOWS = [
    { ja: '会釈', ro: 'eshaku', deg: 15, t: 'green', when: 'passing someone · casual hello', scene: 'passing a colleague in the hall' },
    { ja: '敬礼', ro: 'keirei', deg: 30, t: 'blue', when: 'customers · bosses · meetings', scene: 'greeting a client at a meeting' },
    { ja: '最敬礼', ro: 'saikeirei', deg: 45, t: 'purple', when: 'deep thanks · sincere apology', scene: 'a sincere apology' }
  ];
  BOWS.forEach(function (b, k) { if (b.deg !== 15 * (k + 1)) throw new Error('bowing: data'); });
  var GR = [
    { ja: 'おはようございます', ro: 'ohayou gozaimasu', en: 'good morning', t: 'amber', time: '8:30 · arriving at the office', who: 'colleague',
      ken: ['おはようございます', 'ohayou gozaimasu'], aoi: ['おはようございます', 'ohayou gozaimasu'], kd: 15, ad: 15 },
    { ja: 'こんにちは', ro: 'konnichiwa', en: 'hello (daytime)', t: 'green', time: '12:30 · a neighbour at lunchtime', who: 'neighbour',
      ken: ['こんにちは', 'konnichiwa'], aoi: ['こんにちは', 'konnichiwa'], kd: 15, ad: 15 },
    { ja: 'お疲れ様です', ro: 'otsukaresama desu', en: 'thanks for your hard work', t: 'blue', time: '15:00 · a colleague in the corridor', who: 'colleague',
      ken: ['お疲れ様です', 'otsukaresama desu'], aoi: ['お疲れ様です', 'otsukaresama desu'], kd: 10, ad: 10 },
    { ja: '失礼します', ro: 'shitsurei shimasu', en: 'excuse me (entering)', t: 'purple', time: '16:00 · entering the manager’s room', who: 'manager',
      ken: ['失礼します', 'shitsurei shimasu'], aoi: ['はい、どうぞ', 'hai, douzo · come in'], kd: 30, ad: 5 },
    { ja: 'お先に失礼します', ro: 'osaki ni shitsurei shimasu', en: 'sorry to leave first', t: 'red', time: '18:00 · leaving before the team', who: 'colleague',
      ken: ['お先に失礼します', 'osaki ni shitsurei shimasu'], aoi: ['お疲れ様でした', 'otsukaresama deshita'], kd: 15, ad: 10 }
  ];
  /* side-view figure (faces right) that bends at the hip; the upper body is the <g id="<id>-up"> */
  var bowFig = function (id, x, y, t, flip, hidden) {
    return I(id, x, y, '<svg class="jc1-bsvg' + (flip ? ' jc1-flip' : '') + '" viewBox="0 0 120 170" width="120" height="170" aria-hidden="true">' +
      '<path class="jc1-ref" d="M56 100 L56 8"/>' +
      '<rect class="jc1-leg" x="49" y="96" width="14" height="64" rx="6"/>' +
      '<rect class="jc1-foot" x="49" y="156" width="27" height="9" rx="4"/>' +
      '<g id="' + id + '-up" class="jc1-up">' +
      '<rect class="jc1-torso" x="45" y="44" width="24" height="60" rx="11"/>' +
      '<path class="jc1-arm" d="M57 56 L60 98"/>' +
      '<circle class="jc1-head" cx="57" cy="30" r="13"/><circle class="jc1-eye" cx="64" cy="28" r="1.8"/>' +
      '</g></svg>', { w: 120, h: 170, cls: 'jc1-bfig ' + t + (hidden ? ' hidden' : '') });
  };
  var bow = function (a, id, deg) { a.css(id + '-up', 'transform', 'rotate(' + deg + 'deg)'); };
  /* small angle glyph: dashed upright line + body line tilted by deg (computed from the data) */
  var glyph = function (deg) {
    var r = deg * Math.PI / 180, x = 14 + 26 * Math.sin(r), y = 40 - 26 * Math.cos(r);
    var hx = 14 + 34 * Math.sin(r), hy = 40 - 34 * Math.cos(r);
    return '<svg class="jc1-gl" viewBox="0 0 48 46" width="48" height="46" aria-hidden="true"><path class="jc1-gref" d="M14 42 L14 4"/>' +
      '<path class="jc1-gbody" d="M14 42 L' + x.toFixed(1) + ' ' + y.toFixed(1) + '"/>' +
      '<circle class="jc1-ghd" cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="5.5"/></svg>';
  };
  var bgDepth = function (a, k) {
    var b = BOWS[k];
    a.rm(ids('jc1-bw-r', 3), 'jc1-on'); a.add('jc1-bw-r' + k, 'jc1-on');
    a.show('jc1-bw-ang jc1-bw-sc');
    a.set('jc1-bw-ang', '≈' + b.deg + '° · ' + b.ja + ' ' + b.ro); tone(a, 'jc1-bw-ang', b.t);
    a.text('jc1-bw-sc', b.scene);
    tone(a, 'jc1-bw-ken', b.t);
    bow(a, 'jc1-bw-ken', 0);
    a.later(350, function () { bow(a, 'jc1-bw-ken', b.deg); });
  };
  var bgGreet = function (a, k) {
    var g = GR[k];
    a.rm(ids('jc1-bw-g', 5), 'jc1-on'); a.add('jc1-bw-g' + k, 'jc1-on');
    a.set('jc1-bw-ang', g.time); tone(a, 'jc1-bw-ang', g.t);
    a.text('jc1-bw-na', g.who);
    tone(a, 'jc1-bw-aoi', k === 3 ? 'purple' : 'amber');
    bow(a, 'jc1-bw-ken', 0); bow(a, 'jc1-bw-aoi', 0);
    a.hide('jc1-bw-ba');
    talk(a, 'jc1-bw-bk', jp(g.ken[0], g.ken[1]));
    a.later(300, function () { bow(a, 'jc1-bw-ken', g.kd); });
    a.later(700, function () { talk(a, 'jc1-bw-ba', jp(g.aoi[0], g.aoi[1])); bow(a, 'jc1-bw-aoi', g.ad); });
  };
  S.push({
    level: 'core', id: 'bowing-greetings', title: 'Bowing & Greetings', pillar: 'Etiquette', file: 'bowing-greetings.md',
    tag: 'Three bow depths for three situations, and the everyday greetings that go with them, from <b>ohayou gozaimasu</b> to <b>otsukaresama desu</b>.',
    code: bgCode.join('\n'),
    html: svg(wire('jc1-bw-fl', 'M 40 348 L 450 348', { marker: 'none', cls: 'jc1-floor' })) +
      I('jc1-bw-ang', 40, 46, '', { cls: 'chip big gray hidden' }) +
      I('jc1-bw-sc', 40, 92, '', { w: 400, cls: 'jc1-scn hidden' }) +
      bowFig('jc1-bw-ken', 150, 180, 'gray', false, true) +
      bowFig('jc1-bw-aoi', 300, 180, 'amber', true, true) +
      I('jc1-bw-nk', 150, 356, 'Ken', { w: 120, cls: 'jc1-nmb hidden' }) +
      I('jc1-bw-na', 300, 356, 'colleague', { w: 120, cls: 'jc1-nmb hidden' }) +
      bub('jc1-bw-bk', 40, 112, 210, 'bl', 'blue') +
      bub('jc1-bw-ba', 262, 112, 210, 'br', 'amber') +
      I('jc1-bw-card', 482, 46, '<div class="hd">bow depths · お辞儀</div>' + BOWS.map(function (b, k) {
        return '<div class="jc1-row ' + b.t + '" id="jc1-bw-r' + k + '">' + glyph(b.deg) +
          '<div><b>' + b.ja + ' · ' + b.ro + ' · ≈' + b.deg + '°</b><small>' + b.when + '</small></div></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('jc1-bw-ph', 482, 290, '<span class="chip blue">📞 many bow on the phone too</span>', { w: 300, cls: 'hidden' }) +
      I('jc1-bw-hs', 482, 326, '<span class="chip green">🤝 handshake + small bow: fine</span>', { w: 300, cls: 'hidden' }) +
      I('jc1-bw-gc', 482, 46, '<div class="hd">greetings through the day</div>' + GR.map(function (g, k) {
        return '<div class="jc1-grow ' + g.t + '" id="jc1-bw-g' + k + '"><b>' + g.ja + '</b> <i>' + g.ro + '</i><small>' + g.en + '</small></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      moral('jc1-bw-m', 398, 'A sincere bow and a greeting go a long way'),
    steps: [
      { line: bgAt('Bend from the waist', 'Eyes down'), say: 'A bow (<b>ojigi</b>) bends from the waist with a straight back, eyes down, a short pause, then up again.', run: function (a) {
        a.show('jc1-bw-ken jc1-bw-nk'); a.draw('jc1-bw-fl'); a.add('jc1-bw-ken', 'jc1-showref');
        bow(a, 'jc1-bw-ken', 0);
        a.later(400, function () { bow(a, 'jc1-bw-ken', 30); });
        a.later(1500, function () { bow(a, 'jc1-bw-ken', 0); });
      }, wait: 3000 },
      { line: bgAt('会釈'), say: '<b>Eshaku</b>, about 15°: a light bow when you pass someone or say a casual hello.', run: function (a) {
        a.show('jc1-bw-card'); bgDepth(a, 0);
      }, wait: 3000 },
      { line: bgAt('敬礼'), say: '<b>Keirei</b>, about 30°: the standard polite bow for customers, bosses and meetings.', run: function (a) {
        bgDepth(a, 1);
      }, wait: 3000 },
      { line: bgAt('最敬礼'), say: '<b>Saikeirei</b>, about 45°: the deepest everyday bow, for deep thanks or a sincere apology.', run: function (a) {
        bgDepth(a, 2);
      }, wait: 3200 },
      { line: bgAt('- Many people even bow', '- With foreigners', 'a small bow with it'), say: 'Bowing is a habit: many people even bow on the phone. With foreigners, a <b>handshake</b> is common, and a small bow with it is fine.', run: function (a) {
        a.rm(ids('jc1-bw-r', 3), 'jc1-on');
        a.set('jc1-bw-ang', 'bowing is a habit'); tone(a, 'jc1-bw-ang', 'gray');
        a.text('jc1-bw-sc', 'phone calls, handshakes, thank-yous…');
        bow(a, 'jc1-bw-ken', 10);
        a.show('jc1-bw-ph'); a.later(400, function () { a.show('jc1-bw-hs'); });
      }, wait: 3200 },
      { line: bgAt('おはようございます'), say: 'Morning: <b>ohayou gozaimasu</b>. At work it is often the first greeting of your day, even after noon.', run: function (a) {
        a.hide('jc1-bw-card jc1-bw-ph jc1-bw-hs jc1-bw-sc'); a.rm('jc1-bw-ken', 'jc1-showref');
        tone(a, 'jc1-bw-ken', 'blue');
        a.move('jc1-bw-ken', 110, 180); a.move('jc1-bw-nk', 110, 356);
        a.show('jc1-bw-aoi jc1-bw-na jc1-bw-gc');
        bgGreet(a, 0);
      }, wait: 3200 },
      { line: bgAt('こんにちは'), say: 'Daytime: <b>konnichiwa</b>, for neighbours, shop staff and visitors. Between colleagues it is less common.', run: function (a) {
        bgGreet(a, 1);
      }, wait: 3000 },
      { line: bgAt('お疲れ様です', 'thanks for your hard work'), say: 'At work, <b>otsukaresama desu</b> works almost any time: hello, thanks and goodbye in one, with a small nod.', run: function (a) {
        bgGreet(a, 2);
      }, wait: 3200 },
      { line: bgAt('失礼します (shitsurei'), say: 'Entering a room or office: <b>shitsurei shimasu</b> (“excuse me”), with a polite bow.', run: function (a) {
        bgGreet(a, 3);
      }, wait: 3000 },
      { line: bgAt('お先に失礼します', 'leaving work before others', '- Juniors often', '- Customs vary', '- A sincere'), say: 'Leaving before others: <b>osaki ni shitsurei shimasu</b>; they reply <b>otsukaresama deshita</b>. A sincere bow matters more than the exact angle.', run: function (a) {
        bgGreet(a, 4);
        a.later(900, function () { a.show('jc1-bw-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Shoes, Homes & Indoor Etiquette ======================= */
  var hmCode = [
    '# The genkan (玄関) — the entrance',
    'Shoes come off in the lower area',
    'Step up onto the raised floor in socks',
    'Turn your shoes to face the door',
    '  (or the host may do it for you)',
    '',
    '# Slippers',
    'The host may offer slippers for wood floors',
    'The toilet has its own slippers:',
    '  swap at the door, leave yours outside',
    '✗ Never walk out in the toilet slippers',
    'No slippers on tatami (畳): socks only',
    '',
    '# Visiting a home',
    'お邪魔します (ojama shimasu)',
    '  — “sorry to intrude”, as you enter',
    '手土産 (temiyage) — a small gift, e.g. sweets',
    'Give it with both hands, after greetings',
    'よろしければどうぞ (yoroshikereba douzo)',
    '  — “please, if you like”',
    'お邪魔しました (ojama shimashita) — leaving',
    '',
    '# Tips',
    '- Wear clean socks without holes',
    '- Some restaurants, clinics and schools',
    '  also ask you to take shoes off',
    '- Habits vary: just follow the host'
  ];
  var hmAt = finder(hmCode);
  var GEN_F = 340, UP_F = 304, FIG_H = 146;   /* floor lines: genkan (lower) and raised floor */
  var WEAR = { shoe: ['shoes', 'gray'], sock: ['socks', 'green'], slip: ['slippers', 'blue'], tslip: ['toilet slippers', 'amber'] };
  /* a standing person (front view) with footwear that can change: jc1-w-shoe / sock / slip / tslip */
  var foot = function (k) {
    return '<g class="jc1-ft jc1-ft-' + k + '"><rect x="14" y="90" width="15" height="8" rx="3.5"/><rect x="31" y="90" width="15" height="8" rx="3.5"/></g>';
  };
  var standFig = function (id, x, floor, name, t) {
    return I(id, x, floor - FIG_H, '<span class="jc1-nm">' + name + '</span><svg viewBox="0 0 60 100" width="78" height="130" aria-hidden="true">' +
      '<rect class="jc1-lg" x="19" y="56" width="9" height="37" rx="3"/><rect class="jc1-lg" x="32" y="56" width="9" height="37" rx="3"/>' +
      '<path class="jc1-bd" d="M13 63 C13 37 20 29 30 29 C40 29 47 37 47 63 Z"/>' +
      '<circle class="jc1-hd" cx="30" cy="15" r="11"/><circle class="jc1-eye" cx="26" cy="14" r="1.5"/><circle class="jc1-eye" cx="34" cy="14" r="1.5"/>' +
      '<path class="jc1-mo" d="M26 19.5 Q30 22.5 34 19.5"/>' +
      foot('shoe') + foot('sock') + foot('slip') + foot('tslip') + '</svg>', { w: 78, h: FIG_H, cls: 'jc1-sfig ' + t + ' hidden' });
  };
  var wear = function (a, id, k) {
    a.rm(id, 'jc1-w-shoe jc1-w-sock jc1-w-slip jc1-w-tslip'); a.add(id, 'jc1-w-' + k);
    if (id === 'jc1-hm-g') { a.set('jc1-hm-wv', WEAR[k][0]); tone(a, 'jc1-hm-wear', WEAR[k][1]); }
  };
  var place = function (a, id, x, floor) { a.move(id, x, floor - FIG_H); };
  /* bubble above a figure at x: tail down-left (bubble starts at the figure) or down-right (ends at it) */
  var hmTalk = function (a, id, x, html, right) {
    var w = 200;
    a.rm(id, 'jc1-bl jc1-br'); a.add(id, right ? 'jc1-br' : 'jc1-bl');
    a.move(id, right ? x + 78 - w : x + 6, 62); talk(a, id, html);
  };
  var hmRule = function (a, html, t) { a.set('jc1-hm-rv', html); tone(a, 'jc1-hm-rule', t); a.show('jc1-hm-rule'); };
  var shoesSvg = '<svg viewBox="0 0 56 18" width="56" height="18" aria-hidden="true"><path class="jc1-shoe" d="M2 16 L2 7 Q2 4 6 5 L14 8 Q24 9 25 13 L25 16 Z"/>' +
    '<path class="jc1-shoe" d="M28 16 L28 7 Q28 4 32 5 L40 8 Q50 9 51 13 L51 16 Z"/></svg>';
  var slipSvg = function (cls) {
    return '<svg viewBox="0 0 44 10" width="44" height="10" aria-hidden="true"><rect class="' + cls + '" x="1" y="3" width="19" height="6" rx="3"/><rect class="' + cls + '" x="23" y="3" width="19" height="6" rx="3"/></svg>';
  };
  var tatami = range(6).map(function (k) { return '<rect class="jc1-tat" x="' + (472 + k * 51) + '" y="296" width="49" height="8" rx="1"/>'; }).join('');
  S.push({
    level: 'core', id: 'home-etiquette', title: 'Shoes, Homes & Indoor Etiquette', pillar: 'Home', file: 'home-etiquette.md',
    tag: 'Shoes off in the <b>genkan</b>, slippers on wood, separate slippers for the toilet, socks on <b>tatami</b> — and a small gift when you visit.',
    code: hmCode.join('\n'),
    html: svg(
      '<path class="jc1-wall" d="M20 128 L780 128"/>' +
      '<path class="jc1-door" d="M22 180 L22 ' + GEN_F + '"/>' +
      '<path class="jc1-gfl" d="M20 ' + GEN_F + ' L170 ' + GEN_F + ' L170 ' + UP_F + ' L780 ' + UP_F + '"/>' +
      '<rect id="jc1-hm-td" class="jc1-tdoor" x="362" y="154" width="90" height="150" rx="3"/>' +
      '<path class="jc1-wall" d="M470 128 L470 190"/>' + tatami) +
      I('jc1-hm-l0', 34, 134, '玄関 genkan', { cls: 'jc1-zl' }) +
      I('jc1-hm-l1', 186, 134, 'hallway · wood floor', { cls: 'jc1-zl' }) +
      I('jc1-hm-l2', 362, 134, 'トイレ toilet', { w: 90, cls: 'jc1-zl jc1-c' }) +
      I('jc1-hm-l3', 586, 134, '畳 tatami room', { cls: 'jc1-zl' }) +
      I('jc1-hm-zg', 26, 150, '', { w: 144, h: 186, cls: 'jc1-zone hidden' }) +
      I('jc1-hm-sh', 104, GEN_F - 18, shoesSvg, { w: 56, h: 18, cls: 'jc1-shoes hidden' }) +
      I('jc1-hm-sl', 312, UP_F - 10, slipSvg('jc1-sp'), { w: 44, h: 10, cls: 'hidden' }) +
      I('jc1-hm-ts', 386, UP_F - 10, slipSvg('jc1-tsp'), { w: 44, h: 10, cls: 'hidden' }) +
      I('jc1-hm-sl2', 488, UP_F - 18, slipSvg('jc1-sp'), { w: 44, h: 10, cls: 'hidden' }) +
      standFig('jc1-hm-h', 280, UP_F, 'host', 'amber') +
      standFig('jc1-hm-g', 70, GEN_F, 'you', 'blue') +
      I('jc1-hm-gift', 680, UP_F - 84, '<svg viewBox="0 0 30 24" width="30" height="24" aria-hidden="true"><rect class="jc1-box" x="1" y="5" width="28" height="18" rx="2"/>' +
        '<path class="jc1-rib" d="M15 5 L15 23 M1 13 L29 13"/><path class="jc1-rib" d="M15 5 Q9 0 8 4 Q9 6 15 5 Q21 0 22 4 Q21 6 15 5"/></svg>', { w: 30, h: 24, cls: 'jc1-gift hidden' }) +
      I('jc1-hm-wear', 20, 16, '<span>on your feet:</span> <b id="jc1-hm-wv">shoes</b>', { cls: 'jc1-wear gray hidden' }) +
      bub('jc1-hm-bg', 80, 84, 200, 'bl', 'blue') +
      bub('jc1-hm-bh', 290, 84, 200, 'bl', 'amber') +
      I('jc1-hm-rule', 0, 356, '<span class="chip" id="jc1-hm-rv"></span>', { w: 800, cls: 'jc1-rule gray hidden' }) +
      moral('jc1-hm-m', 398, 'Watch the floor: shoes, slippers or socks — follow the host'),
    steps: [
      { line: hmAt('# The genkan', 'Shoes come off'), say: 'Homes start with a <b>genkan</b>: a lower entrance area where shoes come off.', run: function (a) {
        a.show('jc1-hm-g jc1-hm-h jc1-hm-wear jc1-hm-zg'); wear(a, 'jc1-hm-g', 'shoe'); wear(a, 'jc1-hm-h', 'slip');
        place(a, 'jc1-hm-g', 70, GEN_F); a.flash('jc1-hm-zg');
        hmRule(a, 'outside dirt stays in the genkan', 'gray');
      }, wait: 2800 },
      { line: hmAt('お邪魔します', '“sorry to intrude”'), say: 'The host welcomes you; you say <b>ojama shimasu</b>, “sorry to intrude”, a polite way to enter.', run: function (a) {
        hmTalk(a, 'jc1-hm-bh', 280, jp('いらっしゃい', 'irasshai · welcome!'));
        a.later(700, function () { hmTalk(a, 'jc1-hm-bg', 70, jp('お邪魔します', 'ojama shimasu')); });
      }, wait: 3200 },
      { line: hmAt('Step up onto'), say: 'Shoes off in the lower area, then <b>step up</b> in socks. Shoes never touch the raised floor.', run: function (a) {
        a.hide('jc1-hm-bg jc1-hm-bh jc1-hm-zg');
        a.show('jc1-hm-sh'); a.rm('jc1-hm-sh', 'jc1-turn');
        wear(a, 'jc1-hm-g', 'sock'); place(a, 'jc1-hm-g', 186, UP_F);
        hmRule(a, '✓ socks only above the step', 'green');
      }, wait: 3000 },
      { line: hmAt('Turn your shoes', '(or the host'), say: 'Turn your shoes to <b>face the door</b>, ready for leaving. Some hosts do it for you.', run: function (a) {
        a.add('jc1-hm-sh', 'jc1-turn'); a.flash('jc1-hm-sh');
        hmRule(a, '✓ toes point to the door', 'green');
      }, wait: 2800 },
      { line: hmAt('The host may offer'), say: 'Many hosts offer <b>slippers</b> for the wooden floors.', run: function (a) {
        hmTalk(a, 'jc1-hm-bh', 280, jp('スリッパどうぞ', 'surippa douzo · slippers?'));
        a.later(600, function () { wear(a, 'jc1-hm-g', 'slip'); });
        hmRule(a, 'slippers for the hallway', 'blue');
      }, wait: 3000 },
      { line: hmAt('The toilet has its own', 'swap at the door'), say: 'The toilet has its <b>own slippers</b>: leave yours at the door and swap.', run: function (a) {
        a.hide('jc1-hm-bh');
        place(a, 'jc1-hm-h', 690, UP_F);
        place(a, 'jc1-hm-g', 368, UP_F); a.add('jc1-hm-td', 'jc1-open');
        a.show('jc1-hm-sl'); a.hide('jc1-hm-ts');
        wear(a, 'jc1-hm-g', 'tslip');
        hmRule(a, '✓ toilet slippers stay in the toilet', 'amber');
      }, wait: 3000 },
      { line: hmAt('✗ Never walk out'), say: 'Coming out, swap back. Walking around the house in <b>toilet slippers</b> is a classic, very noticeable mistake.', run: function (a) {
        a.rm('jc1-hm-td', 'jc1-open');
        place(a, 'jc1-hm-g', 280, UP_F); a.hide('jc1-hm-sl'); a.show('jc1-hm-ts');
        wear(a, 'jc1-hm-g', 'slip');
        hmRule(a, '✗ never walk out in the toilet slippers', 'red');
      }, wait: 3200 },
      { line: hmAt('No slippers on tatami'), say: 'Before stepping on <b>tatami</b>, slippers come off too: socks or bare feet only.', run: function (a) {
        place(a, 'jc1-hm-g', 556, UP_F); a.show('jc1-hm-sl2');
        wear(a, 'jc1-hm-g', 'sock');
        hmRule(a, '✓ socks only on tatami', 'green');
      }, wait: 3000 },
      { line: hmAt('手土産', 'Give it with both hands', 'よろしければ', 'please, if you like'), say: 'A small gift (<b>temiyage</b>), like sweets, given with both hands after the greetings.', run: function (a) {
        a.move('jc1-hm-gift', 630, UP_F - 84); a.show('jc1-hm-gift');
        hmTalk(a, 'jc1-hm-bg', 556, jp('よろしければどうぞ', 'yoroshikereba douzo'));
        a.later(700, function () { a.hide('jc1-hm-bg'); a.move('jc1-hm-gift', 664, UP_F - 84); hmTalk(a, 'jc1-hm-bh', 690, jp('ありがとうございます', 'arigatou gozaimasu'), true); });
        hmRule(a, '🎁 both hands · a small, shareable gift', 'purple');
      }, wait: 3400 },
      { line: hmAt('お邪魔しました', '- Wear clean socks', '- Habits vary'), say: 'Leaving, say <b>ojama shimashita</b>. Shoes are waiting, toes to the door. Habits vary, so watch and follow the host.', run: function (a) {
        a.hide('jc1-hm-bh jc1-hm-sl2'); a.add('jc1-hm-sh', 'jc1-turn');
        place(a, 'jc1-hm-g', 70, GEN_F); wear(a, 'jc1-hm-g', 'shoe');
        hmTalk(a, 'jc1-hm-bg', 70, jp('お邪魔しました', 'ojama shimashita'));
        a.hide('jc1-hm-sh');
        hmRule(a, 'clean socks help: you may take shoes off at clinics, schools, some restaurants', 'gray');
        a.later(600, function () { a.show('jc1-hm-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Eating & Table Manners ======================= */
  var tmCode = [
    '# Before and after eating',
    'いただきます (itadakimasu) — before eating',
    'ごちそうさまでした (gochisousama deshita)',
    '  — after eating; thanks for the meal',
    '',
    '# Chopsticks (箸 hashi)',
    '✗ Standing them upright in rice',
    '  (looks like a funeral offering)',
    '✗ Passing food chopstick to chopstick',
    '  (echoes a funeral rite)',
    '✓ Rest them on the holder (箸置き hashioki)',
    '✓ Shared plates: serving chopsticks (取り箸)',
    '',
    '# Noodles',
    'Slurping soba, udon and ramen is normal',
    '  (it cools them; many say it tastes better)',
    '',
    '# Drinks',
    'Pour for others; they will pour for you',
    'Hold your glass up as they pour',
    '乾杯 (kanpai) — wait for the toast',
    '',
    '# Paying',
    '割り勘 (warikan) — split the bill evenly',
    'Or one pays: often the host or the senior',
    '- Thank them: ごちそうさまでした',
    '- Tipping is not expected in Japan'
  ];
  var tmAt = finder(tmCode);
  var DIN = [
    { id: 'k', name: 'Ken', role: 'you', t: 'blue' },
    { id: 'a', name: 'Aoi', role: 'colleague', t: 'green' },
    { id: 'm', name: 'Mori-san', role: 'senior', t: 'purple' }
  ];
  var dC = function (k) { return 182 + 218 * k; };   /* centre of each diner */
  var GY = 226, GY_UP = 204;                          /* glass top: on the table / raised */
  var gX = function (k) { return dC(k) + 44; };
  var BILL = [['ramen × 3', 2850], ['gyoza × 2', 1000], ['drinks × 4', 2150]];
  var BILL_TOTAL = BILL.reduce(function (s, r) { return s + r[1]; }, 0);
  var BILL_EACH = BILL_TOTAL / DIN.length;
  if (BILL_TOTAL !== 6000 || BILL_EACH !== Math.round(BILL_EACH)) throw new Error('table manners: bill data');
  var SEAT = '<svg class="jc1-ssvg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jc1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="jc1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jc1-eye" cx="27" cy="18.5" r="1.8"/><circle class="jc1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jc1-mo" d="M26 25 Q32 30 38 25"/>' +
    '<g class="jc1-hands"><ellipse cx="28.5" cy="50" rx="4" ry="9"/><ellipse cx="35.5" cy="50" rx="4" ry="9"/></g></svg>';
  var bowlSvg = '<svg viewBox="0 0 60 34" width="78" height="44" aria-hidden="true">' +
    '<g class="jc1-steam"><path d="M20 10 Q16 5 20 0"/><path d="M30 10 Q26 5 30 0"/><path d="M40 10 Q36 5 40 0"/></g>' +
    '<path class="jc1-bowl" d="M3 14 L57 14 Q55 33 30 33 Q5 33 3 14 Z"/><path class="jc1-soup" d="M6 14 Q30 19 54 14"/></svg>';
  var glassSvg = function (id) {
    return '<svg viewBox="0 0 22 34" width="28" height="43" aria-hidden="true"><rect id="' + id + '" class="jc1-beer" x="3" y="4" width="16" height="28" rx="2"/>' +
      '<rect class="jc1-glass" x="2" y="2" width="18" height="31" rx="3"/></svg>';
  };
  var stickSvg = '<svg viewBox="0 0 70 12" width="70" height="12" aria-hidden="true"><rect class="jc1-rest" x="50" y="6" width="12" height="6" rx="3"/>' +
    '<path class="jc1-stick" d="M2 7 L68 5"/><path class="jc1-stick" d="M2 10 L68 8"/></svg>';
  /* close-up illustrations (bowl of rice, chopsticks) */
  var riceBowl = '<path class="jc1-bowl" d="M10 52 L90 52 Q87 86 50 86 Q13 86 10 52 Z"/><path class="jc1-rice" d="M14 52 Q50 30 86 52 Z"/>';
  var CU = [
    { bad: true, svg: riceBowl + '<path class="jc1-stick" d="M44 46 L42 2"/><path class="jc1-stick" d="M54 46 L57 2"/>', h: '✗ upright in rice', s: 'looks like a funeral offering' },
    { bad: true, svg: '<path class="jc1-stick" d="M4 26 L46 46"/><path class="jc1-stick" d="M4 34 L46 50"/><path class="jc1-stick" d="M96 26 L54 46"/><path class="jc1-stick" d="M96 34 L54 50"/>' +
      '<ellipse class="jc1-food" cx="50" cy="48" rx="7" ry="5"/>', h: '✗ chopstick to chopstick', s: 'echoes a funeral rite' },
    { bad: false, svg: '<rect class="jc1-rest" x="66" y="44" width="16" height="8" rx="4"/><path class="jc1-stick" d="M6 44 L94 40"/><path class="jc1-stick" d="M6 49 L94 45"/>' +
      '<ellipse class="jc1-plate" cx="50" cy="74" rx="40" ry="9"/>', h: '✓ rest on a holder', s: '箸置き hashioki · or the plate edge' }
  ];
  var cuShow = function (a, k) {
    a.show('jc1-tm-cu');
    a.rm(ids('jc1-tm-c', 3), 'jc1-on'); a.add('jc1-tm-c' + k, 'jc1-on');
  };
  var allD = function (p) { return DIN.map(function (d) { return p + d.id; }).join(' '); };
  var tmFill = function (a, k, v) { a.css('jc1-tm-bf' + DIN[k].id, 'transform', 'scaleY(' + v + ')'); };
  S.push({
    level: 'core', id: 'table-manners', title: 'Eating & Table Manners', pillar: 'Food', file: 'table-manners.md',
    tag: 'Say <b>itadakimasu</b>, keep chopsticks out of two funeral taboos, slurp your noodles, pour for others and settle the bill the Japanese way.',
    code: tmCode.join('\n'),
    html:
      DIN.map(function (d, k) {
        return I('jc1-tm-f' + d.id, dC(k) - 42, 184, SEAT, { w: 84, h: 84, cls: 'jc1-seat ' + d.t + ' hidden' });
      }).join('') +
      I('jc1-tm-tab', 70, 266, '', { w: 660, h: 42, cls: 'jc1-table hidden' }) +
      DIN.map(function (d, k) {
        var cx = dC(k);
        return I('jc1-tm-bw' + d.id, cx - 104, 226, bowlSvg, { w: 78, h: 44, cls: 'jc1-bwl hidden' }) +
          I('jc1-tm-g' + d.id, gX(k), GY, glassSvg('jc1-tm-bf' + d.id), { w: 28, h: 43, cls: 'hidden' }) +
          I('jc1-tm-st' + d.id, cx - 50, 282, stickSvg, { w: 70, h: 12, cls: 'hidden' }) +
          I('jc1-tm-n' + d.id, cx - 70, 316, '<b>' + d.name + '</b> · ' + d.role, { w: 140, cls: 'jc1-place ' + d.t + ' hidden' });
      }).join('') +
      I('jc1-tm-bot', 480, 206, '<svg class="jc1-botsvg" viewBox="0 0 18 50" width="24" height="66" aria-hidden="true"><path class="jc1-bottle" d="M6 2 L12 2 L12 14 Q17 18 17 24 L17 48 L1 48 L1 24 Q1 18 6 14 Z"/></svg>',
        { w: 24, h: 66, cls: 'jc1-bot hidden' }) +
      I('jc1-tm-zz', 14, 180, 'ずずっ zuzu…', { cls: 'chip amber hidden' }) +
      I('jc1-tm-cu', 70, 14, '<div class="jc1-cus">' + CU.map(function (c, k) {
        return '<div class="jc1-cu ' + (c.bad ? 'red' : 'green') + '" id="jc1-tm-c' + k + '"><svg viewBox="0 0 100 90" width="110" height="99" aria-hidden="true">' + c.svg +
          (c.bad ? '<path class="jc1-x" d="M20 14 L80 76 M80 14 L20 76"/>' : '') + '</svg><b>' + c.h + '</b><small>' + c.s + '</small></div>';
      }).join('') + '</div>', { w: 660, cls: 'hidden' }) +
      bub('jc1-tm-b0', 32, 118, 180, 'br', 'blue') +
      bub('jc1-tm-b1', 310, 118, 180, 'bc', 'green') +
      bub('jc1-tm-b2', 588, 118, 180, 'bl', 'purple') +
      I('jc1-tm-bill', 268, 10, '<div class="hd">お会計 · the bill</div>' + BILL.map(function (r) {
        return '<div class="jc1-brow"><span>' + r[0] + '</span><b>' + yen(r[1]) + '</b></div>';
      }).join('') + '<div class="jc1-brow jc1-tot"><span>total</span><b>' + yen(BILL_TOTAL) + '</b></div>' +
        '<div class="jc1-brow jc1-each" id="jc1-tm-each"><span>割り勘 warikan ÷ ' + DIN.length + '</span><b>' + yen(BILL_EACH) + ' each</b></div>',
        { w: 300, cls: 'card amber hidden' }) +
      I('jc1-tm-tip', 20, 352, '<span class="chip red">no tip — just say thanks</span>', { cls: 'hidden' }) +
      moral('jc1-tm-m', 398, 'Thank before, thank after — and look after the others at the table'),
    steps: [
      { line: tmAt('いただきます'), say: 'Before eating: hands together, <b>itadakimasu</b>, a thank-you for the food and those who made it.', run: function (a) {
        a.show(allD('jc1-tm-f') + ' jc1-tm-tab ' + allD('jc1-tm-bw') + ' ' + allD('jc1-tm-g') + ' ' + allD('jc1-tm-st') + ' ' + allD('jc1-tm-n'));
        DIN.forEach(function (d, k) { tmFill(a, k, 0.15); });
        a.add(allD('jc1-tm-f'), 'jc1-pray');
        talk(a, 'jc1-tm-b0', jp('いただきます', 'itadakimasu'));
        a.later(300, function () { talk(a, 'jc1-tm-b1', jp('いただきます', 'itadakimasu')); });
        a.later(600, function () { talk(a, 'jc1-tm-b2', jp('いただきます', 'itadakimasu')); });
      }, wait: 3200 },
      { line: tmAt('✗ Standing them', '(looks like a funeral'), say: 'Never stand chopsticks <b>upright in rice</b>: it looks like the bowl offered to the dead at funerals.', run: function (a) {
        a.rm(allD('jc1-tm-f'), 'jc1-pray'); a.hide('jc1-tm-b0 jc1-tm-b1 jc1-tm-b2');
        cuShow(a, 0);
      }, wait: 3200 },
      { line: tmAt('✗ Passing food', '(echoes a funeral'), say: 'Never pass food <b>from chopsticks to chopsticks</b>: it echoes how bones are passed at a funeral.', run: function (a) {
        cuShow(a, 1);
      }, wait: 3200 },
      { line: tmAt('✓ Rest them', '✓ Shared plates'), say: 'Instead, rest them on a <b>hashioki</b>; to share food, put it on a plate, using serving chopsticks if there are any.', run: function (a) {
        cuShow(a, 2); a.flash(allD('jc1-tm-st'));
      }, wait: 3200 },
      { line: tmAt('Slurping soba', '(it cools them'), say: 'Noodles: <b>slurping</b> soba, udon and ramen is normal. It cools them, and many say it tastes better.', run: function (a) {
        a.hide('jc1-tm-cu'); a.add(allD('jc1-tm-bw'), 'jc1-hot');
        a.show('jc1-tm-zz'); a.flash('jc1-tm-zz');
      }, wait: 3000 },
      { line: tmAt('Pour for others', 'Hold your glass up'), say: 'Drinks: <b>pour for others</b>, not yourself; they will pour for you. Lift your glass while they pour.', run: function (a) {
        a.hide('jc1-tm-zz'); a.rm(allD('jc1-tm-bw'), 'jc1-hot');
        a.show('jc1-tm-bot'); a.rm('jc1-tm-bot', 'jc1-pour'); a.move('jc1-tm-bot', 480, 206);
        a.later(400, function () { a.move('jc1-tm-bot', gX(2) - 34, GY_UP - 34); a.add('jc1-tm-bot', 'jc1-pour'); a.move('jc1-tm-gm', gX(2), GY_UP); });
        a.later(1100, function () { tmFill(a, 2, 0.9); });
        a.later(1700, function () { a.move('jc1-tm-bot', 480, 206); a.rm('jc1-tm-bot', 'jc1-pour'); a.move('jc1-tm-gm', gX(2), GY); });
        talk(a, 'jc1-tm-b1', jp('どうぞ', 'douzo · please'));
        a.later(700, function () { talk(a, 'jc1-tm-b2', jp('ありがとう', 'arigatou · thanks')); });
      }, wait: 3600 },
      { line: tmAt('乾杯'), say: 'Mori-san fills the others’ glasses in return. Everyone waits for <b>kanpai</b> before the first sip.', run: function (a) {
        a.hide('jc1-tm-b1');
        tmFill(a, 0, 0.9); tmFill(a, 1, 0.9); tmFill(a, 2, 0.9);
        DIN.forEach(function (d, k) { a.move('jc1-tm-g' + d.id, gX(k), GY_UP); });
        talk(a, 'jc1-tm-b2', jp('乾杯！', 'kanpai! · cheers!'));
        a.later(400, function () { a.flash(allD('jc1-tm-g')); });
      }, wait: 3000 },
      { line: tmAt('ごちそうさまでした (', '— after eating'), say: 'After the meal: <b>gochisousama deshita</b>, thanks to the cook, the restaurant or whoever treated you.', run: function (a) {
        DIN.forEach(function (d, k) { a.move('jc1-tm-g' + d.id, gX(k), GY); tmFill(a, k, 0.1); });
        a.add(allD('jc1-tm-f'), 'jc1-pray'); a.hide('jc1-tm-b2');
        talk(a, 'jc1-tm-b0', jp('ごちそうさまでした', 'gochisousama deshita'));
      }, wait: 3000 },
      { line: tmAt('割り勘'), say: '<b>Warikan</b>: the bill is often split evenly, ' + yen(BILL_TOTAL) + ' ÷ ' + DIN.length + ' = ' + yen(BILL_EACH) + ' each, whoever ate a bit more.', run: function (a) {
        a.rm(allD('jc1-tm-f'), 'jc1-pray'); a.hide('jc1-tm-b0');
        a.show('jc1-tm-bill'); a.rm('jc1-tm-each', 'jc1-off'); a.flash('jc1-tm-each');
      }, wait: 3200 },
      { line: tmAt('Or one pays', '- Thank them', '- Tipping'), say: 'Or one person pays, often the host or the most senior. Thank them, and remember: <b>no tipping</b>.', run: function (a) {
        a.add('jc1-tm-each', 'jc1-off');
        talk(a, 'jc1-tm-b2', jp('今日は私が', 'kyou wa watashi ga'));
        a.later(700, function () { talk(a, 'jc1-tm-b0', jp('ごちそうさまでした！', 'gochisousama deshita!')); a.show('jc1-tm-tip'); });
        a.later(1200, function () { a.show('jc1-tm-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Seasons & Festivals ======================= */
  var sfCode = [
    '# A year of seasons (季節 kisetsu)',
    'Four clear seasons, plus a rainy season',
    'Dates vary: south (Okinawa) to north (Hokkaido)',
    '',
    '# Winter · 正月 (shogatsu) — New Year',
    '初詣 (hatsumode) — first shrine or temple visit',
    'おせち (osechi) food · 年賀状 (nengajo) cards',
    'あけましておめでとうございます — Happy New Year',
    '',
    '# Spring · お花見 (ohanami) — blossom viewing',
    'Picnics under cherry trees (桜 sakura)',
    'Blossoms move north: Okinawa → Hokkaido',
    '',
    '# Early summer · 梅雨 (tsuyu) — rainy season',
    'About June to mid-July in most regions',
    '',
    '# Summer · 夏祭り (natsu matsuri)',
    'Yukata, food stalls, fireworks (花火 hanabi)',
    'お盆 (obon) — mid-August, honouring ancestors',
    '  Many travel home; trains are packed',
    '',
    '# Autumn · 紅葉狩り (momijigari)',
    'Trips to see red and gold leaves',
    '',
    '# Tips',
    '- Busy travel: New Year, Golden Week, Obon',
    '- Book trains and hotels early'
  ];
  var sfAt = finder(sfCode);
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var CX = 220, CY = 222, R1 = 110, R2 = 152, RA = 163;   /* wheel centre, season band, event arcs */
  /* seasons in months from 1 January (0) — winter wraps over the year end */
  var SEA = [
    { n: 'winter', from: 11, to: 14, t: 'blue' },
    { n: 'spring', from: 2, to: 5, t: 'green' },
    { n: 'summer', from: 5, to: 8, t: 'amber' },
    { n: 'autumn', from: 8, to: 11, t: 'red' }
  ];
  var EV = [
    { ja: '正月', ro: 'shogatsu', en: 'New Year', from: 0, to: 0.1, t: 'blue', ic: 0,
      when: 'Jan 1–3 · many rest Dec 29 – Jan 3',
      act: ['初詣 hatsumode — first shrine or temple visit', 'おせち osechi — special New Year food', '年賀状 nengajo cards · お年玉 otoshidama for kids'],
      ph: ['あけましておめでとうございます', 'akemashite omedetou gozaimasu', 'Happy New Year'] },
    { ja: 'お花見', ro: 'ohanami', en: 'blossom viewing', from: 2.65, to: 3.3, t: 'green', ic: 1,
      when: 'late March – early April (Tokyo, Osaka)',
      act: ['picnics on blue mats under the trees', 'popular spots fill up; some save a place early', 'evening viewing: 夜桜 yozakura'],
      ph: ['桜がきれいですね', 'sakura ga kirei desu ne', 'the blossoms are lovely'] },
    { ja: '梅雨', ro: 'tsuyu', en: 'rainy season', from: 5.2, to: 6.6, t: 'blue', ic: 2,
      when: 'about early June – mid July (Hokkaido: little)',
      act: ['umbrellas every day; humid and warm', 'hydrangea (紫陽花 ajisai) viewing', 'laundry dried indoors; watch for mould'],
      ph: ['梅雨入りしましたね', 'tsuyu iri shimashita ne', 'the rainy season has started'] },
    { ja: '夏祭り', ro: 'natsu matsuri', en: 'summer festivals', from: 6.5, to: 7.95, t: 'amber', ic: 3,
      when: 'July – August, all over Japan',
      act: ['浴衣 yukata — light cotton kimono', '屋台 yatai — food stalls', '花火大会 hanabi taikai — big firework shows'],
      ph: ['花火を見に行きませんか', 'hanabi o mi ni ikimasen ka', 'shall we see the fireworks?'] },
    { ja: 'お盆', ro: 'obon', en: 'honouring ancestors', from: 7.4, to: 7.53, t: 'purple', ic: 4,
      when: 'around Aug 13–16 (July in some areas)',
      act: ['帰省 kisei — many travel to the family home', 'visiting graves; lanterns guide the spirits', '盆踊り bon odori — group dances'],
      ph: ['お盆休み', 'obon yasumi', 'the Obon holidays'] },
    { ja: '紅葉狩り', ro: 'momijigari', en: 'autumn leaf viewing', from: 9.3, to: 10.9, t: 'red', ic: 5,
      when: 'October – early December; north and hills first',
      act: ['hikes, drives and day trips to see the colours', 'temples and gardens lit up at night', 'autumn food: chestnuts, sweet potato, persimmon'],
      ph: ['紅葉がきれいですね', 'kouyou ga kirei desu ne', 'the autumn colours are beautiful'] }
  ];
  var PEAK = [{ n: 'New Year', from: 11.9, to: 12.1 }, { n: 'Golden Week', from: 3.95, to: 4.16 }, { n: 'Obon', from: 7.38, to: 7.55 }];
  (function () {   /* the wheel data must describe one tidy year */
    var cover = SEA.reduce(function (s, x) { return s + (x.to - x.from); }, 0);
    if (cover !== 12) throw new Error('seasons: data');
    EV.forEach(function (e, k) {
      if (!(e.from >= 0 && e.to > e.from && e.to <= 12) || (k && e.from < EV[k - 1].from) || e.act.length !== 3) throw new Error('seasons: event data');
    });
  })();
  var ang = function (m) { return m / 12 * 2 * Math.PI - Math.PI / 2; };
  var P = function (r, m) { return (CX + r * Math.cos(ang(m))).toFixed(1) + ' ' + (CY + r * Math.sin(ang(m))).toFixed(1); };
  var arcD = function (r, m1, m2, rev) {
    var big = (m2 - m1) > 6 ? 1 : 0;
    return rev ? 'M ' + P(r, m2) + ' A ' + r + ' ' + r + ' 0 ' + big + ' 0 ' + P(r, m1)
      : 'M ' + P(r, m1) + ' A ' + r + ' ' + r + ' 0 ' + big + ' 1 ' + P(r, m2);
  };
  var band = function (m1, m2) {
    var big = (m2 - m1) > 6 ? 1 : 0;
    return 'M ' + P(R2, m1) + ' A ' + R2 + ' ' + R2 + ' 0 ' + big + ' 1 ' + P(R2, m2) + ' L ' + P(R1, m2) +
      ' A ' + R1 + ' ' + R1 + ' 0 ' + big + ' 0 ' + P(R1, m1) + ' Z';
  };
  var mid = function (e) { return (e.from + e.to) / 2; };
  /* simple icons, one per event (only the .jc1-on group shows) */
  var petal = range(5).map(function (k) {
    var a = k * 72 * Math.PI / 180 - Math.PI / 2;
    return '<circle cx="' + (28 + 11 * Math.cos(a)).toFixed(1) + '" cy="' + (28 + 11 * Math.sin(a)).toFixed(1) + '" r="9"/>';
  }).join('');
  var rays = range(12).map(function (k) {
    var a = k * 30 * Math.PI / 180;
    return 'M' + (28 + 7 * Math.cos(a)).toFixed(1) + ' ' + (28 + 7 * Math.sin(a)).toFixed(1) + ' L' + (28 + 22 * Math.cos(a)).toFixed(1) + ' ' + (28 + 22 * Math.sin(a)).toFixed(1);
  }).join(' ');
  var ICONS = [
    '<path class="jc1-is" d="M6 40 L50 40"/><path class="jc1-if" d="M14 40 A14 14 0 0 1 42 40 Z"/><path class="jc1-is" d="M28 10 L28 18 M12 18 L17 23 M44 18 L39 23"/>',
    '<g class="jc1-if jc1-pink">' + petal + '</g><circle class="jc1-core" cx="28" cy="28" r="4"/>',
    '<path class="jc1-if" d="M6 28 Q28 2 50 28 Q44 24 39 28 Q33 24 28 28 Q22 24 17 28 Q11 24 6 28 Z"/><path class="jc1-is" d="M28 28 L28 46 Q28 51 23 50"/>' +
      '<path class="jc1-is jc1-thin" d="M10 36 L8 42 M46 36 L44 42 M40 44 L38 50"/>',
    '<path class="jc1-is" d="' + rays + '"/><circle class="jc1-if" cx="28" cy="28" r="4"/>',
    '<path class="jc1-is" d="M28 4 L28 10 M28 48 L28 53"/><rect class="jc1-cap" x="21" y="9" width="14" height="5" rx="1"/><rect class="jc1-cap" x="21" y="44" width="14" height="5" rx="1"/>' +
      '<ellipse class="jc1-if" cx="28" cy="29" rx="16" ry="16"/><path class="jc1-is jc1-thin" d="M13 23 L43 23 M12 29 L44 29 M13 35 L43 35"/>',
    '<path class="jc1-if" d="M28 4 L32 16 L44 10 L39 23 L52 25 L41 32 L46 42 L32 37 L28 50 L24 37 L10 42 L15 32 L4 25 L17 23 L12 10 L24 16 Z"/><path class="jc1-is jc1-thin" d="M28 50 L28 22"/>'
  ];
  var sfEvent = function (a, k) {
    var e = EV[k];
    a.css('jc1-sf-hand', 'transform', 'rotate(' + (mid(e) / 12 * 360).toFixed(1) + 'deg)');
    tone(a, 'jc1-sf-hand jc1-sf-card jc1-sf-ctr', e.t);
    a.draw('jc1-sf-a' + k); a.show('jc1-sf-dot' + k);
    a.rm(ids('jc1-sf-dot', EV.length), 'jc1-on'); a.add('jc1-sf-dot' + k, 'jc1-on');
    a.rm(ids('jc1-sf-i', ICONS.length), 'jc1-on'); a.add('jc1-sf-i' + e.ic, 'jc1-on');
    a.show('jc1-sf-card jc1-sf-ctr');
    a.set('jc1-sf-cja', e.ja); a.text('jc1-sf-cro', e.ro);
    a.text('jc1-sf-ja', e.ja); a.text('jc1-sf-ro', e.ro + ' · ' + e.en);
    a.text('jc1-sf-when', e.when);
    e.act.forEach(function (t, j) { a.text('jc1-sf-li' + j, t); });
    a.text('jc1-sf-ph', jp(e.ph[0], e.ph[1], e.ph[2]));
  };
  S.push({
    level: 'core', id: 'seasons-festivals', title: 'Seasons & Festivals', pillar: 'Seasons', file: 'seasons-festivals.md',
    tag: 'Turn the year wheel: <b>New Year</b>, cherry <b>blossoms</b>, the <b>rainy season</b>, summer <b>festivals</b> and <b>Obon</b>, then autumn <b>leaves</b>.',
    code: sfCode.join('\n'),
    html: svg(
      SEA.map(function (s, k) { return '<path id="jc1-sf-s' + k + '" class="jc1-sea ' + s.t + '" d="' + band(s.from, s.to) + '"/>'; }).join('') +
      SEA.map(function (s, k) {
        var m = (s.from + s.to) / 2 % 12, rev = m > 3 && m < 9;
        return '<path id="jc1-sf-sp' + k + '" class="jc1-nopath" d="' + arcD(rev ? 136 : 128, s.from + 0.3, s.to - 0.3, rev) + '"/>' +
          '<text class="jc1-sname"><textPath href="#jc1-sf-sp' + k + '" startOffset="50%" text-anchor="middle">' + s.n + '</textPath></text>';
      }).join('') +
      range(12).map(function (m) { return '<path class="jc1-tick" d="M ' + P(R1, m) + ' L ' + P(R2, m) + '"/>'; }).join('') +
      range(12).map(function (m) {
        var xy = P(92, m + 0.5).split(' ');
        return '<text class="jc1-mon" x="' + xy[0] + '" y="' + xy[1] + '" text-anchor="middle" dominant-baseline="central">' + MON[m] + '</text>';
      }).join('') +
      EV.map(function (e, k) { return wire('jc1-sf-a' + k, arcD(RA, e.from, Math.max(e.to, e.from + 0.12)), { marker: 'none', cls: 'jc1-evarc ' + e.t }); }).join('') +
      PEAK.map(function (p, k) { return wire('jc1-sf-pk' + k, arcD(RA + 11, p.from, p.to), { marker: 'none', cls: 'jc1-peak' }); }).join('') +
      EV.map(function (e, k) {
        var xy = P(RA, mid(e)).split(' ');
        return '<circle id="jc1-sf-dot' + k + '" class="jc1-evdot ' + e.t + ' hidden" cx="' + xy[0] + '" cy="' + xy[1] + '" r="6"/>';
      }).join('') +
      '<g id="jc1-sf-hand" class="jc1-hand gray"><path d="M ' + CX + ' ' + (CY - 50) + ' L ' + CX + ' ' + (CY - 76) + '"/><circle cx="' + CX + '" cy="' + (CY - 78) + '" r="4"/></g>') +
      I('jc1-sf-ctr', CX - 60, CY - 26, '<b id="jc1-sf-cja"></b><small id="jc1-sf-cro"></small>', { w: 120, cls: 'jc1-ctr gray hidden' }) +
      I('jc1-sf-yr', CX - 60, CY - 14, '1 year', { w: 120, cls: 'jc1-yr' }) +
      I('jc1-sf-card', 436, 46, '<div class="jc1-ch"><svg class="jc1-icon" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">' +
        ICONS.map(function (s, k) { return '<g id="jc1-sf-i' + k + '" class="jc1-ic">' + s + '</g>'; }).join('') + '</svg>' +
        '<div><b id="jc1-sf-ja" class="jc1-ja"></b><small id="jc1-sf-ro"></small></div></div>' +
        '<div class="jc1-when"><i>when</i> <span id="jc1-sf-when"></span></div>' +
        range(3).map(function (j) { return '<div class="jc1-act" id="jc1-sf-li' + j + '"></div>'; }).join('') +
        '<div class="jc1-ph" id="jc1-sf-ph"></div>', { w: 344, cls: 'card gray hidden' }) +
      I('jc1-sf-front', 420, 338, '<span class="chip">Okinawa: Jan</span><span class="chip">Tokyo: late Mar</span><span class="chip">Hokkaido: May</span>', { w: 376, cls: 'jc1-front hidden' }) +
      I('jc1-sf-pkl', 420, 338, '<span class="chip red">busy travel: New Year · Golden Week · Obon</span>', { w: 376, cls: 'hidden', style: 'text-align:center;' }) +
      moral('jc1-sf-m', 398, 'Each season has its events: join in, and plan around the busy weeks'),
    steps: [
      { line: sfAt('Four clear seasons', 'Dates vary'), say: 'Japan’s year has four clear seasons, plus a rainy season. Many customs follow them, and dates shift from south to north.', run: function (a) {
        SEA.forEach(function (s, k) { a.later(k * 250, function () { a.add('jc1-sf-s' + k, 'jc1-on'); }); });
      }, wait: 2800 },
      { line: sfAt('# Winter · 正月', '初詣', 'おせち', 'あけまして'), say: '<b>Shogatsu</b>, New Year: the biggest family holiday. A first shrine or temple visit, special food, and New Year cards.', run: function (a) {
        a.hide('jc1-sf-yr'); sfEvent(a, 0);
      }, wait: 3600 },
      { line: sfAt('# Spring · お花見', 'Picnics under'), say: '<b>Ohanami</b>: picnics under the cherry blossoms with friends, family or colleagues.', run: function (a) {
        sfEvent(a, 1);
      }, wait: 3400 },
      { line: sfAt('Blossoms move north'), say: 'The blossoms move north: Okinawa in winter, Tokyo in late March, Hokkaido around May. TV even forecasts it.', run: function (a) {
        a.show('jc1-sf-front'); a.flash('jc1-sf-front');
      }, wait: 3200 },
      { line: sfAt('# Early summer · 梅雨', 'About June'), say: '<b>Tsuyu</b>, the rainy season: humid weeks of rain from about June to mid-July in most regions.', run: function (a) {
        a.hide('jc1-sf-front'); sfEvent(a, 2);
      }, wait: 3200 },
      { line: sfAt('# Summer · 夏祭り', 'Yukata, food stalls'), say: 'Summer <b>matsuri</b>: yukata, food stalls and big firework shows across July and August.', run: function (a) {
        sfEvent(a, 3);
      }, wait: 3400 },
      { line: sfAt('お盆', 'Many travel home'), say: '<b>Obon</b>, mid-August: families gather to honour their ancestors, and trains and roads are packed.', run: function (a) {
        sfEvent(a, 4);
      }, wait: 3400 },
      { line: sfAt('# Autumn · 紅葉狩り', 'Trips to see red'), say: '<b>Momijigari</b>: trips to see red and gold leaves, starting in the north and the hills.', run: function (a) {
        sfEvent(a, 5);
      }, wait: 3400 },
      { line: sfAt('- Busy travel', '- Book trains'), say: 'Three peaks when the whole country travels: <b>New Year, Golden Week and Obon</b>. Book early.', run: function (a) {
        a.css('jc1-sf-hand', 'transform', 'rotate(' + (4.05 / 12 * 360).toFixed(1) + 'deg)'); tone(a, 'jc1-sf-hand', 'red');
        PEAK.forEach(function (p, k) { a.later(k * 250, function () { a.draw('jc1-sf-pk' + k); }); });
        a.show('jc1-sf-pkl'); a.later(800, function () { a.show('jc1-sf-m'); });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'bowing-greetings': {
      facts: [
        ['Three depths', '会釈 eshaku ≈15°, 敬礼 keirei ≈30°, 最敬礼 saikeirei ≈45°; the angles are guides, not rules'],
        ['How to bow', 'Bend from the hips with a straight back; hands at your sides or together in front; a short pause at the bottom'],
        ['おはようございます', 'In many workplaces it is the first greeting of a shift, even in the afternoon or at night'],
        ['お疲れ様です', 'An all-purpose greeting between colleagues; to customers, use other phrases such as いらっしゃいませ or ありがとうございます']
      ],
      pitfalls: [
        'Saying <b>otsukaresama desu</b> to a customer or a client’s CEO: it is for people you work with.',
        'Bowing and shaking hands at the same moment so heads bump: shake hands, then add a small nod.',
        'Worrying about the exact angle: people forgive a foreigner’s imperfect bow, but not a lack of greeting.'
      ],
      uses: [
        'Starting and ending meetings with clients: a keirei and a clear greeting.',
        'Office life: greeting the team each morning and saying <b>osaki ni shitsurei shimasu</b> when you leave.',
        'Apologising for a mistake, where a deeper and longer bow shows sincerity.'
      ],
      interview: [
        { q: 'You are leaving the office at 18:00 and your team is still working. What do you say?', a: 'お先に失礼します (osaki ni shitsurei shimasu). Colleagues will usually reply お疲れ様でした (otsukaresama deshita).' },
        { q: 'Why might a colleague say “ohayou gozaimasu” at 3 pm?', a: 'In many workplaces it is simply the first greeting of the shift or of the day you meet, not tied to the clock.' }
      ]
    },
    'home-etiquette': {
      facts: [
        ['玄関 genkan', 'The entrance area, one step lower than the floor; the step marks “outside” versus “inside”'],
        ['トイレのスリッパ', 'Separate toilet slippers keep the toilet floor apart from the rest of the home'],
        ['畳 tatami', 'Woven rush-grass mats; walk on them in socks or bare feet, and avoid stepping on the edges (縁 heri) where you can'],
        ['手土産 temiyage', 'A modest gift for the household, such as wrapped sweets; local specialities from your home town are popular']
      ],
      pitfalls: [
        'Stepping onto the raised floor in shoes, even for a second, to grab something.',
        'Walking out of the toilet still wearing the toilet slippers.',
        'Bringing an expensive gift that makes the host feel they must return the favour.'
      ],
      uses: [
        'Visiting a colleague’s or friend’s home, or a homestay family.',
        'Traditional inns (ryokan), some restaurants with tatami rooms, temples, clinics and schools also use shoe areas.',
        'Changing rooms and fitting rooms: shoes off before stepping in.'
      ],
      interview: [
        { q: 'You arrive at a friend’s apartment. What do you say and do at the door?', a: 'Say お邪魔します (ojama shimasu), take your shoes off in the genkan, step up in socks and turn your shoes to face the door (or let the host do it).' },
        { q: 'Why give the gift with both hands?', a: 'Using both hands to give or receive things shows care and respect; it applies to gifts, business cards and documents.' }
      ]
    },
    'table-manners': {
      facts: [
        ['いただきます', 'Literally “I humbly receive”: thanks for the food, the life it came from and the people who prepared it'],
        ['Chopstick taboos', 'Standing them in rice (立て箸 tatebashi) and passing food chopstick to chopstick (箸渡し hashiwatashi) both recall funeral customs'],
        ['Pouring', 'At group dinners people often fill each other’s glasses; when your glass is nearly empty someone may top it up'],
        ['Tipping', 'Not expected; service is included. A sincere ごちそうさまでした is the thanks']
      ],
      pitfalls: [
        'Pointing at people with chopsticks, or waving them while you talk.',
        'Pouring only your own drink at a group dinner while others’ glasses are empty.',
        'Insisting on paying exactly your share when a senior has said “my treat”: thank them and offer to treat next time.'
      ],
      uses: [
        'Team dinners (飲み会 nomikai) and welcome or farewell parties.',
        'Business dinners with clients, where the host usually pays.',
        'Everyday meals at home or school, where itadakimasu and gochisousama are said by almost everyone.'
      ],
      interview: [
        { q: 'You want to share a piece of food with a friend at the table. How?', a: 'Put it on their plate, or let them take it, using serving chopsticks if there are any. Never pass it directly from your chopsticks to theirs.' },
        { q: 'Your glass is empty and the bottle is near you. What do you do?', a: 'Offer to pour for the others first; usually someone will then pour for you.' }
      ]
    },
    'seasons-festivals': {
      facts: [
        ['New Year', 'Many businesses close about Dec 29 – Jan 3. Before New Year say よいお年を (yoi otoshi o); after it, あけましておめでとうございます'],
        ['Sakura front', 'TV and websites forecast the 桜前線 (sakura zensen) as the blossoms move north'],
        ['Golden Week', 'A cluster of holidays around Apr 29 – May 5; one of the busiest travel times'],
        ['Obon dates', 'Most regions keep mid-August; some areas, including parts of Tokyo, keep mid-July']
      ],
      pitfalls: [
        'Booking a trip to see family or friends during Obon or New Year at the last minute: trains and flights sell out.',
        'Sending a client a business email on Jan 2 and expecting a reply before the New Year break ends.',
        'Assuming every region does the same thing on the same date: Okinawa and Hokkaido can be weeks apart.'
      ],
      uses: [
        'Small talk: the season and the weather are classic, safe topics (“暑いですね atsui desu ne” — it’s hot, isn’t it).',
        'Business planning: projects, deliveries and replies slow down during the three holiday peaks.',
        'Team events: a hanami picnic or a year-end party (忘年会 bounenkai) is a common team tradition.'
      ],
      interview: [
        { q: 'A colleague invites you to ohanami. What will happen?', a: 'A picnic under the cherry blossoms, often on blue mats, with food and drinks shared among the group.' },
        { q: 'Why might your Japanese partner company be slow to reply in mid-August?', a: 'Obon: many people take several days off to visit family, and some offices close.' }
      ]
    }
  });
})();

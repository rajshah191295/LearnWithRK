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
    '# お辞儀（ojigi）',
    'Bend from the waist, back straight',
    'Eyes down, a short pause, then rise',
    '会釈 (eshaku) ≈15° — すれ違うとき、気軽なあいさつ',
    '敬礼 (keirei) ≈30° — お客様、上司、会議',
    '最敬礼 (saikeirei) ≈45° — 深い感謝、お詫び',
    '- Many people even bow on the phone',
    '- With foreigners a handshake is common;',
    '  a small bow with it is fine',
    '',
    '# 1 日のあいさつ',
    'おはようございます (ohayou gozaimasu) — 朝のあいさつ',
    'こんにちは (konnichiwa) — 日中のあいさつ',
    'お疲れ様です (otsukaresama desu) — 同僚に：',
    '  “thanks for your hard work”',
    '失礼します (shitsurei shimasu) — 部屋に入るとき',
    'お先に失礼します (osaki ni shitsurei shimasu)',
    '  — leaving work before others',
    '',
    '# ポイント',
    '- Juniors often bow a little lower and longer',
    '- Customs vary by person, company and region',
    '- A sincere small bow beats a perfect angle'
  ];
  var bgAt = finder(bgCode);
  var BOWS = [
    { ja: '会釈', ro: 'eshaku', deg: 15, t: 'green', when: 'すれ違うとき · 気軽なあいさつ', scene: '廊下で同僚とすれ違う' },
    { ja: '敬礼', ro: 'keirei', deg: 30, t: 'blue', when: 'お客様 · 上司 · 会議', scene: '会議で取引先にあいさつする' },
    { ja: '最敬礼', ro: 'saikeirei', deg: 45, t: 'purple', when: '深い感謝 · 心からのお詫び', scene: '心からのお詫び' }
  ];
  BOWS.forEach(function (b, k) { if (b.deg !== 15 * (k + 1)) throw new Error('bowing: data'); });
  var GR = [
    { ja: 'おはようございます', ro: 'ohayou gozaimasu', en: 'good morning', t: 'amber', time: '8:30 · 出社したとき', who: 'colleague',
      ken: ['おはようございます', 'ohayou gozaimasu'], aoi: ['おはようございます', 'ohayou gozaimasu'], kd: 15, ad: 15 },
    { ja: 'こんにちは', ro: 'konnichiwa', en: '日中のあいさつ', t: 'green', time: '12:30 · 昼休みに近所の人と', who: 'neighbour',
      ken: ['こんにちは', 'konnichiwa'], aoi: ['こんにちは', 'konnichiwa'], kd: 15, ad: 15 },
    { ja: 'お疲れ様です', ro: 'otsukaresama desu', en: 'thanks for your hard work', t: 'blue', time: '15:00 · 廊下で同僚と', who: 'colleague',
      ken: ['お疲れ様です', 'otsukaresama desu'], aoi: ['お疲れ様です', 'otsukaresama desu'], kd: 10, ad: 10 },
    { ja: '失礼します', ro: 'shitsurei shimasu', en: '入室のあいさつ', t: 'purple', time: '16:00 · 上司の部屋に入るとき', who: 'manager',
      ken: ['失礼します', 'shitsurei shimasu'], aoi: ['はい、どうぞ', 'hai, douzo · お入りください'], kd: 30, ad: 5 },
    { ja: 'お先に失礼します', ro: 'osaki ni shitsurei shimasu', en: '先に帰るときのあいさつ', t: 'red', time: '18:00 · チームより先に帰るとき', who: 'colleague',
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
    level: 'core', id: 'bowing-greetings', title: 'お辞儀とあいさつ', pillar: 'マナー', file: 'bowing-greetings.md',
    tag: '3 つの場面に応じた 3 種類のお辞儀の深さと、それに添える日常のあいさつ。<b>おはようございます</b>から<b>お疲れ様です</b>まで。',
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
      I('jc1-bw-card', 482, 46, '<div class="hd">お辞儀の深さ</div>' + BOWS.map(function (b, k) {
        return '<div class="jc1-row ' + b.t + '" id="jc1-bw-r' + k + '">' + glyph(b.deg) +
          '<div><b>' + b.ja + ' · ' + b.ro + ' · ≈' + b.deg + '°</b><small>' + b.when + '</small></div></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('jc1-bw-ph', 482, 290, '<span class="chip blue">📞 電話中にお辞儀をする人も多い</span>', { w: 300, cls: 'hidden' }) +
      I('jc1-bw-hs', 482, 326, '<span class="chip green">🤝 握手 + 軽いお辞儀：OK</span>', { w: 300, cls: 'hidden' }) +
      I('jc1-bw-gc', 482, 46, '<div class="hd">1 日のあいさつ</div>' + GR.map(function (g, k) {
        return '<div class="jc1-grow ' + g.t + '" id="jc1-bw-g' + k + '"><b>' + g.ja + '</b> <i>' + g.ro + '</i><small>' + g.en + '</small></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      moral('jc1-bw-m', 398, '心のこもったお辞儀とあいさつは大きな力になる'),
    steps: [
      { line: bgAt('Bend from the waist', 'Eyes down'), say: 'お辞儀（<b>ojigi</b>）は、背筋を伸ばしたまま腰から曲げ、視線を下げ、少し止めてから元に戻ります。', run: function (a) {
        a.show('jc1-bw-ken jc1-bw-nk'); a.draw('jc1-bw-fl'); a.add('jc1-bw-ken', 'jc1-showref');
        bow(a, 'jc1-bw-ken', 0);
        a.later(400, function () { bow(a, 'jc1-bw-ken', 30); });
        a.later(1500, function () { bow(a, 'jc1-bw-ken', 0); });
      }, wait: 3000 },
      { line: bgAt('会釈'), say: '<b>会釈</b>（約 15°）：人とすれ違うときや、気軽なあいさつをするときの軽いお辞儀です。', run: function (a) {
        a.show('jc1-bw-card'); bgDepth(a, 0);
      }, wait: 3000 },
      { line: bgAt('敬礼'), say: '<b>敬礼</b>（約 30°）：お客様や上司、会議の場での標準的な丁寧なお辞儀です。', run: function (a) {
        bgDepth(a, 1);
      }, wait: 3000 },
      { line: bgAt('最敬礼'), say: '<b>最敬礼</b>（約 45°）：日常で最も深いお辞儀で、深い感謝や心からのお詫びのときに使います。', run: function (a) {
        bgDepth(a, 2);
      }, wait: 3200 },
      { line: bgAt('- Many people even bow', '- With foreigners', 'a small bow with it'), say: 'お辞儀は習慣です。電話中にお辞儀をする人も多くいます。外国の方とは<b>握手</b>をすることが多く、軽いお辞儀を添えてもかまいません。', run: function (a) {
        a.rm(ids('jc1-bw-r', 3), 'jc1-on');
        a.set('jc1-bw-ang', 'お辞儀は習慣'); tone(a, 'jc1-bw-ang', 'gray');
        a.text('jc1-bw-sc', '電話、握手、お礼…');
        bow(a, 'jc1-bw-ken', 10);
        a.show('jc1-bw-ph'); a.later(400, function () { a.show('jc1-bw-hs'); });
      }, wait: 3200 },
      { line: bgAt('おはようございます'), say: '朝は<b>「おはようございます」</b>。職場では、昼を過ぎていてもその日最初のあいさつとして使うことがよくあります。', run: function (a) {
        a.hide('jc1-bw-card jc1-bw-ph jc1-bw-hs jc1-bw-sc'); a.rm('jc1-bw-ken', 'jc1-showref');
        tone(a, 'jc1-bw-ken', 'blue');
        a.move('jc1-bw-ken', 110, 180); a.move('jc1-bw-nk', 110, 356);
        a.show('jc1-bw-aoi jc1-bw-na jc1-bw-gc');
        bgGreet(a, 0);
      }, wait: 3200 },
      { line: bgAt('こんにちは'), say: '日中は<b>「こんにちは」</b>。近所の人や店員、来客に使います。同僚どうしではあまり使いません。', run: function (a) {
        bgGreet(a, 1);
      }, wait: 3000 },
      { line: bgAt('お疲れ様です', 'thanks for your hard work'), say: '職場では<b>「お疲れ様です」</b>がほぼいつでも使えます。軽い会釈とともに、あいさつ・感謝・別れのすべてを兼ねます。', run: function (a) {
        bgGreet(a, 2);
      }, wait: 3200 },
      { line: bgAt('失礼します (shitsurei'), say: '部屋やオフィスに入るときは、丁寧なお辞儀とともに<b>「失礼します」</b>と言います。', run: function (a) {
        bgGreet(a, 3);
      }, wait: 3000 },
      { line: bgAt('お先に失礼します', 'leaving work before others', '- Juniors often', '- Customs vary', '- A sincere'), say: '先に帰るときは<b>「お先に失礼します」</b>。周りは<b>「お疲れ様でした」</b>と返します。正確な角度よりも、心のこもったお辞儀が大切です。', run: function (a) {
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
    '# スリッパ',
    'The host may offer slippers for wood floors',
    'The toilet has its own slippers:',
    '  swap at the door, leave yours outside',
    '✗ Never walk out in the toilet slippers',
    'No slippers on tatami (畳): socks only',
    '',
    '# 家を訪ねる',
    'お邪魔します (ojama shimasu)',
    '  — “sorry to intrude”, as you enter',
    '手土産 (temiyage) — お菓子などのちょっとした贈り物',
    'Give it with both hands, after greetings',
    'よろしければどうぞ (yoroshikereba douzo)',
    '  — “please, if you like”',
    'お邪魔しました (ojama shimashita) — 帰るとき',
    '',
    '# ポイント',
    '- Wear clean socks without holes',
    '- レストラン、クリニック、学校でも',
    '  靴を脱ぐよう求められることがある',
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
    level: 'core', id: 'home-etiquette', title: '靴・住まいと室内のマナー', pillar: '住まい', file: 'home-etiquette.md',
    tag: '<b>玄関</b>で靴を脱ぎ、板の間ではスリッパ、トイレでは専用のスリッパ、<b>畳</b>の上では靴下で。訪問時にはちょっとした手土産を。',
    code: hmCode.join('\n'),
    html: svg(
      '<path class="jc1-wall" d="M20 128 L780 128"/>' +
      '<path class="jc1-door" d="M22 180 L22 ' + GEN_F + '"/>' +
      '<path class="jc1-gfl" d="M20 ' + GEN_F + ' L170 ' + GEN_F + ' L170 ' + UP_F + ' L780 ' + UP_F + '"/>' +
      '<rect id="jc1-hm-td" class="jc1-tdoor" x="362" y="154" width="90" height="150" rx="3"/>' +
      '<path class="jc1-wall" d="M470 128 L470 190"/>' + tatami) +
      I('jc1-hm-l0', 34, 134, '玄関 genkan', { cls: 'jc1-zl' }) +
      I('jc1-hm-l1', 186, 134, '廊下 · 板張りの床', { cls: 'jc1-zl' }) +
      I('jc1-hm-l2', 362, 134, 'トイレ toilet', { w: 90, cls: 'jc1-zl jc1-c' }) +
      I('jc1-hm-l3', 586, 134, '畳の部屋 tatami', { cls: 'jc1-zl' }) +
      I('jc1-hm-zg', 26, 150, '', { w: 144, h: 186, cls: 'jc1-zone hidden' }) +
      I('jc1-hm-sh', 104, GEN_F - 18, shoesSvg, { w: 56, h: 18, cls: 'jc1-shoes hidden' }) +
      I('jc1-hm-sl', 312, UP_F - 10, slipSvg('jc1-sp'), { w: 44, h: 10, cls: 'hidden' }) +
      I('jc1-hm-ts', 386, UP_F - 10, slipSvg('jc1-tsp'), { w: 44, h: 10, cls: 'hidden' }) +
      I('jc1-hm-sl2', 488, UP_F - 18, slipSvg('jc1-sp'), { w: 44, h: 10, cls: 'hidden' }) +
      standFig('jc1-hm-h', 280, UP_F, 'host', 'amber') +
      standFig('jc1-hm-g', 70, GEN_F, 'you', 'blue') +
      I('jc1-hm-gift', 680, UP_F - 84, '<svg viewBox="0 0 30 24" width="30" height="24" aria-hidden="true"><rect class="jc1-box" x="1" y="5" width="28" height="18" rx="2"/>' +
        '<path class="jc1-rib" d="M15 5 L15 23 M1 13 L29 13"/><path class="jc1-rib" d="M15 5 Q9 0 8 4 Q9 6 15 5 Q21 0 22 4 Q21 6 15 5"/></svg>', { w: 30, h: 24, cls: 'jc1-gift hidden' }) +
      I('jc1-hm-wear', 20, 16, '<span>足元：</span> <b id="jc1-hm-wv">shoes</b>', { cls: 'jc1-wear gray hidden' }) +
      bub('jc1-hm-bg', 80, 84, 200, 'bl', 'blue') +
      bub('jc1-hm-bh', 290, 84, 200, 'bl', 'amber') +
      I('jc1-hm-rule', 0, 356, '<span class="chip" id="jc1-hm-rv"></span>', { w: 800, cls: 'jc1-rule gray hidden' }) +
      moral('jc1-hm-m', 398, '床に注目：靴か、スリッパか、靴下か。ホストに合わせましょう'),
    steps: [
      { line: hmAt('# The genkan', 'Shoes come off'), say: '家は<b>玄関</b>から始まります。一段低くなった入口のスペースで、ここで靴を脱ぎます。', run: function (a) {
        a.show('jc1-hm-g jc1-hm-h jc1-hm-wear jc1-hm-zg'); wear(a, 'jc1-hm-g', 'shoe'); wear(a, 'jc1-hm-h', 'slip');
        place(a, 'jc1-hm-g', 70, GEN_F); a.flash('jc1-hm-zg');
        hmRule(a, '外の汚れは玄関にとどめる', 'gray');
      }, wait: 2800 },
      { line: hmAt('お邪魔します', '“sorry to intrude”'), say: 'ホストが迎えてくれたら、<b>「お邪魔します」</b>と言います。家に上がるときの丁寧なあいさつです。', run: function (a) {
        hmTalk(a, 'jc1-hm-bh', 280, jp('いらっしゃい', 'irasshai · ようこそ！'));
        a.later(700, function () { hmTalk(a, 'jc1-hm-bg', 70, jp('お邪魔します', 'ojama shimasu')); });
      }, wait: 3200 },
      { line: hmAt('Step up onto'), say: '低いところで靴を脱ぎ、靴下で<b>上がります</b>。靴が上の床に触れることはありません。', run: function (a) {
        a.hide('jc1-hm-bg jc1-hm-bh jc1-hm-zg');
        a.show('jc1-hm-sh'); a.rm('jc1-hm-sh', 'jc1-turn');
        wear(a, 'jc1-hm-g', 'sock'); place(a, 'jc1-hm-g', 186, UP_F);
        hmRule(a, '✓ 段の上は靴下だけ', 'green');
      }, wait: 3000 },
      { line: hmAt('Turn your shoes', '(or the host'), say: '帰るときに備えて、靴を<b>ドアのほうに向けて</b>そろえます。ホストがそろえてくれることもあります。', run: function (a) {
        a.add('jc1-hm-sh', 'jc1-turn'); a.flash('jc1-hm-sh');
        hmRule(a, '✓ つま先をドアに向ける', 'green');
      }, wait: 2800 },
      { line: hmAt('The host may offer'), say: '板張りの床用に<b>スリッパ</b>を出してくれる家が多くあります。', run: function (a) {
        hmTalk(a, 'jc1-hm-bh', 280, jp('スリッパどうぞ', 'surippa douzo · スリッパをどうぞ'));
        a.later(600, function () { wear(a, 'jc1-hm-g', 'slip'); });
        hmRule(a, '廊下用のスリッパ', 'blue');
      }, wait: 3000 },
      { line: hmAt('The toilet has its own', 'swap at the door'), say: 'トイレには<b>専用のスリッパ</b>があります。自分のスリッパは入口に置いて履き替えます。', run: function (a) {
        a.hide('jc1-hm-bh');
        place(a, 'jc1-hm-h', 690, UP_F);
        place(a, 'jc1-hm-g', 368, UP_F); a.add('jc1-hm-td', 'jc1-open');
        a.show('jc1-hm-sl'); a.hide('jc1-hm-ts');
        wear(a, 'jc1-hm-g', 'tslip');
        hmRule(a, '✓ トイレのスリッパはトイレの中だけ', 'amber');
      }, wait: 3000 },
      { line: hmAt('✗ Never walk out'), say: '出るときは履き替えます。<b>トイレのスリッパ</b>のまま家の中を歩くのは、よくある、とても目立つ失敗です。', run: function (a) {
        a.rm('jc1-hm-td', 'jc1-open');
        place(a, 'jc1-hm-g', 280, UP_F); a.hide('jc1-hm-sl'); a.show('jc1-hm-ts');
        wear(a, 'jc1-hm-g', 'slip');
        hmRule(a, '✗ トイレのスリッパのまま出ない', 'red');
      }, wait: 3200 },
      { line: hmAt('No slippers on tatami'), say: '<b>畳</b>に上がる前にはスリッパも脱ぎます。靴下か素足だけです。', run: function (a) {
        place(a, 'jc1-hm-g', 556, UP_F); a.show('jc1-hm-sl2');
        wear(a, 'jc1-hm-g', 'sock');
        hmRule(a, '✓ 畳の上は靴下だけ', 'green');
      }, wait: 3000 },
      { line: hmAt('手土産', 'Give it with both hands', 'よろしければ', 'please, if you like'), say: 'お菓子などのちょっとした贈り物（<b>手土産</b>）を、あいさつの後に両手で渡します。', run: function (a) {
        a.move('jc1-hm-gift', 630, UP_F - 84); a.show('jc1-hm-gift');
        hmTalk(a, 'jc1-hm-bg', 556, jp('よろしければどうぞ', 'yoroshikereba douzo'));
        a.later(700, function () { a.hide('jc1-hm-bg'); a.move('jc1-hm-gift', 664, UP_F - 84); hmTalk(a, 'jc1-hm-bh', 690, jp('ありがとうございます', 'arigatou gozaimasu'), true); });
        hmRule(a, '🎁 両手で · みんなで分けられる小さな贈り物', 'purple');
      }, wait: 3400 },
      { line: hmAt('お邪魔しました', '- Wear clean socks', '- Habits vary'), say: '帰るときは<b>「お邪魔しました」</b>と言います。靴はつま先をドアに向けて待っています。習慣は家ごとに違うので、ホストをよく見て合わせましょう。', run: function (a) {
        a.hide('jc1-hm-bh jc1-hm-sl2'); a.add('jc1-hm-sh', 'jc1-turn');
        place(a, 'jc1-hm-g', 70, GEN_F); wear(a, 'jc1-hm-g', 'shoe');
        hmTalk(a, 'jc1-hm-bg', 70, jp('お邪魔しました', 'ojama shimashita'));
        a.hide('jc1-hm-sh');
        hmRule(a, 'きれいな靴下を：クリニックや学校、一部のレストランでも靴を脱ぐことがある', 'gray');
        a.later(600, function () { a.show('jc1-hm-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Eating & Table Manners ======================= */
  var tmCode = [
    '# 食事の前と後',
    'いただきます (itadakimasu) — 食べる前に',
    'ごちそうさまでした (gochisousama deshita)',
    '  — after eating; thanks for the meal',
    '',
    '# 箸（hashi）',
    '✗ Standing them upright in rice',
    '  (looks like a funeral offering)',
    '✗ Passing food chopstick to chopstick',
    '  (echoes a funeral rite)',
    '✓ Rest them on the holder (箸置き hashioki)',
    '✓ Shared plates: serving chopsticks (取り箸)',
    '',
    '# 麺類',
    'Slurping soba, udon and ramen is normal',
    '  (it cools them; many say it tastes better)',
    '',
    '# 飲み物',
    'Pour for others; they will pour for you',
    'Hold your glass up as they pour',
    '乾杯 (kanpai) — 乾杯の発声を待つ',
    '',
    '# 支払い',
    '割り勘 (warikan) — 均等に分けて支払う',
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
  var BILL = [['ラーメン × 3', 2850], ['餃子 × 2', 1000], ['ドリンク × 4', 2150]];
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
    { bad: true, svg: riceBowl + '<path class="jc1-stick" d="M44 46 L42 2"/><path class="jc1-stick" d="M54 46 L57 2"/>', h: '✗ ご飯に箸を立てる', s: '葬儀のお供えのように見える' },
    { bad: true, svg: '<path class="jc1-stick" d="M4 26 L46 46"/><path class="jc1-stick" d="M4 34 L46 50"/><path class="jc1-stick" d="M96 26 L54 46"/><path class="jc1-stick" d="M96 34 L54 50"/>' +
      '<ellipse class="jc1-food" cx="50" cy="48" rx="7" ry="5"/>', h: '✗ 箸から箸へ渡す', s: '葬儀の儀式を連想させる' },
    { bad: false, svg: '<rect class="jc1-rest" x="66" y="44" width="16" height="8" rx="4"/><path class="jc1-stick" d="M6 44 L94 40"/><path class="jc1-stick" d="M6 49 L94 45"/>' +
      '<ellipse class="jc1-plate" cx="50" cy="74" rx="40" ry="9"/>', h: '✓ 箸置きに置く', s: '箸置き hashioki · またはお皿の縁' }
  ];
  var cuShow = function (a, k) {
    a.show('jc1-tm-cu');
    a.rm(ids('jc1-tm-c', 3), 'jc1-on'); a.add('jc1-tm-c' + k, 'jc1-on');
  };
  var allD = function (p) { return DIN.map(function (d) { return p + d.id; }).join(' '); };
  var tmFill = function (a, k, v) { a.css('jc1-tm-bf' + DIN[k].id, 'transform', 'scaleY(' + v + ')'); };
  S.push({
    level: 'core', id: 'table-manners', title: '食事とテーブルマナー', pillar: '食', file: 'table-manners.md',
    tag: '<b>「いただきます」</b>と言い、葬儀を連想させる 2 つの箸のタブーを避け、麺をすすり、人にお酌をし、日本流にお会計を済ませましょう。',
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
      I('jc1-tm-bill', 268, 10, '<div class="hd">お会計 · 支払い</div>' + BILL.map(function (r) {
        return '<div class="jc1-brow"><span>' + r[0] + '</span><b>' + yen(r[1]) + '</b></div>';
      }).join('') + '<div class="jc1-brow jc1-tot"><span>total</span><b>' + yen(BILL_TOTAL) + '</b></div>' +
        '<div class="jc1-brow jc1-each" id="jc1-tm-each"><span>割り勘 warikan ÷ ' + DIN.length + '</span><b>' + yen(BILL_EACH) + ' each</b></div>',
        { w: 300, cls: 'card amber hidden' }) +
      I('jc1-tm-tip', 20, 352, '<span class="chip red">チップは不要 — お礼の言葉だけで</span>', { cls: 'hidden' }) +
      moral('jc1-tm-m', 398, '食べる前も後も感謝を伝え、同じ席の人に気を配りましょう'),
    steps: [
      { line: tmAt('いただきます'), say: '食べる前に手を合わせて<b>「いただきます」</b>。食べ物と、それを作ってくれた人への感謝の言葉です。', run: function (a) {
        a.show(allD('jc1-tm-f') + ' jc1-tm-tab ' + allD('jc1-tm-bw') + ' ' + allD('jc1-tm-g') + ' ' + allD('jc1-tm-st') + ' ' + allD('jc1-tm-n'));
        DIN.forEach(function (d, k) { tmFill(a, k, 0.15); });
        a.add(allD('jc1-tm-f'), 'jc1-pray');
        talk(a, 'jc1-tm-b0', jp('いただきます', 'itadakimasu'));
        a.later(300, function () { talk(a, 'jc1-tm-b1', jp('いただきます', 'itadakimasu')); });
        a.later(600, function () { talk(a, 'jc1-tm-b2', jp('いただきます', 'itadakimasu')); });
      }, wait: 3200 },
      { line: tmAt('✗ Standing them', '(looks like a funeral'), say: '箸を<b>ご飯に突き立てて</b>はいけません。葬儀で故人に供える茶碗を連想させるからです。', run: function (a) {
        a.rm(allD('jc1-tm-f'), 'jc1-pray'); a.hide('jc1-tm-b0 jc1-tm-b1 jc1-tm-b2');
        cuShow(a, 0);
      }, wait: 3200 },
      { line: tmAt('✗ Passing food', '(echoes a funeral'), say: '食べ物を<b>箸から箸へ渡して</b>はいけません。葬儀でお骨を拾い渡す所作を連想させるからです。', run: function (a) {
        cuShow(a, 1);
      }, wait: 3200 },
      { line: tmAt('✓ Rest them', '✓ Shared plates'), say: '箸は<b>箸置き</b>に置きます。料理を分けるときは、取り箸があれば使って、お皿に取り分けます。', run: function (a) {
        cuShow(a, 2); a.flash(allD('jc1-tm-st'));
      }, wait: 3200 },
      { line: tmAt('Slurping soba', '(it cools them'), say: '麺類：そば、うどん、ラーメンを<b>すすって食べる</b>のは普通のことです。麺が冷め、そのほうがおいしいと感じる人も多いです。', run: function (a) {
        a.hide('jc1-tm-cu'); a.add(allD('jc1-tm-bw'), 'jc1-hot');
        a.show('jc1-tm-zz'); a.flash('jc1-tm-zz');
      }, wait: 3000 },
      { line: tmAt('Pour for others', 'Hold your glass up'), say: '飲み物：自分ではなく<b>相手に注ぎます</b>。相手も注いでくれます。注いでもらうときはグラスを持ち上げます。', run: function (a) {
        a.hide('jc1-tm-zz'); a.rm(allD('jc1-tm-bw'), 'jc1-hot');
        a.show('jc1-tm-bot'); a.rm('jc1-tm-bot', 'jc1-pour'); a.move('jc1-tm-bot', 480, 206);
        a.later(400, function () { a.move('jc1-tm-bot', gX(2) - 34, GY_UP - 34); a.add('jc1-tm-bot', 'jc1-pour'); a.move('jc1-tm-gm', gX(2), GY_UP); });
        a.later(1100, function () { tmFill(a, 2, 0.9); });
        a.later(1700, function () { a.move('jc1-tm-bot', 480, 206); a.rm('jc1-tm-bot', 'jc1-pour'); a.move('jc1-tm-gm', gX(2), GY); });
        talk(a, 'jc1-tm-b1', jp('どうぞ', 'douzo · 相手に勧めるひと言'));
        a.later(700, function () { talk(a, 'jc1-tm-b2', jp('ありがとう', 'arigatou · お礼のひと言')); });
      }, wait: 3600 },
      { line: tmAt('乾杯'), say: '森さんもお返しにみんなのグラスに注ぎます。最初のひと口は、全員で<b>「乾杯」</b>するまで待ちます。', run: function (a) {
        a.hide('jc1-tm-b1');
        tmFill(a, 0, 0.9); tmFill(a, 1, 0.9); tmFill(a, 2, 0.9);
        DIN.forEach(function (d, k) { a.move('jc1-tm-g' + d.id, gX(k), GY_UP); });
        talk(a, 'jc1-tm-b2', jp('乾杯！', 'kanpai! · 乾杯の合図'));
        a.later(400, function () { a.flash(allD('jc1-tm-g')); });
      }, wait: 3000 },
      { line: tmAt('ごちそうさまでした (', '— after eating'), say: '食後は<b>「ごちそうさまでした」</b>。作ってくれた人、お店、ごちそうしてくれた人への感謝です。', run: function (a) {
        DIN.forEach(function (d, k) { a.move('jc1-tm-g' + d.id, gX(k), GY); tmFill(a, k, 0.1); });
        a.add(allD('jc1-tm-f'), 'jc1-pray'); a.hide('jc1-tm-b2');
        talk(a, 'jc1-tm-b0', jp('ごちそうさまでした', 'gochisousama deshita'));
      }, wait: 3000 },
      { line: tmAt('割り勘'), say: '<b>割り勘</b>：少し多く食べた人がいても、会計は均等に分けることがよくあります。 ' + yen(BILL_TOTAL) + ' ÷ ' + DIN.length + ' = ' + yen(BILL_EACH) + ' ずつです。', run: function (a) {
        a.rm(allD('jc1-tm-f'), 'jc1-pray'); a.hide('jc1-tm-b0');
        a.show('jc1-tm-bill'); a.rm('jc1-tm-each', 'jc1-off'); a.flash('jc1-tm-each');
      }, wait: 3200 },
      { line: tmAt('Or one pays', '- Thank them', '- Tipping'), say: 'または、主催者や最も目上の人が 1 人で支払うこともよくあります。お礼を伝えましょう。そして<b>チップは不要</b>です。', run: function (a) {
        a.add('jc1-tm-each', 'jc1-off');
        talk(a, 'jc1-tm-b2', jp('今日は私が', 'kyou wa watashi ga'));
        a.later(700, function () { talk(a, 'jc1-tm-b0', jp('ごちそうさまでした！', 'gochisousama deshita!')); a.show('jc1-tm-tip'); });
        a.later(1200, function () { a.show('jc1-tm-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Seasons & Festivals ======================= */
  var sfCode = [
    '# 季節 kisetsu でめぐる 1 年',
    'はっきりした四季と梅雨',
    '時期は地域で異なる：南（沖縄）から北（北海道）へ',
    '',
    '# 冬 · 正月（shogatsu）— 新年',
    '初詣（hatsumode）— 年が明けて最初の神社・お寺参り',
    'おせち（osechi）料理 · 年賀状（nengajo）',
    'あけましておめでとうございます — 新年のあいさつ',
    '',
    '# 春 · お花見（ohanami）— 桜を楽しむ',
    '桜の木の下でピクニック（桜 sakura）',
    '桜は北上する：沖縄 → 北海道',
    '',
    '# 初夏 · 梅雨（tsuyu）— 雨の季節',
    '多くの地域で 6 月ごろ〜7 月中旬',
    '',
    '# 夏 · 夏祭り（natsu matsuri）',
    '浴衣、屋台、花火（花火 hanabi）',
    'お盆（obon）— 8 月中旬、先祖を供養する',
    '  帰省する人が多く、電車は満員',
    '',
    '# 秋 · 紅葉狩り（momijigari）',
    '赤や黄色に色づいた葉を見に出かける',
    '',
    '# ポイント',
    '- 移動の混雑期：正月、ゴールデンウィーク、お盆',
    '- 電車やホテルは早めに予約'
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
    { ja: '正月', ro: 'shogatsu', en: '正月', from: 0, to: 0.1, t: 'blue', ic: 0,
      when: '1 月 1〜3 日 · 12 月 29 日〜1 月 3 日に休む人が多い',
      act: ['初詣 hatsumode — 年が明けて最初の神社・お寺参り', 'おせち osechi — 正月の特別な料理', '年賀状 nengajo · 子どもには お年玉 otoshidama'],
      ph: ['あけましておめでとうございます', 'akemashite omedetou gozaimasu', '新年のあいさつ'] },
    { ja: 'お花見', ro: 'ohanami', en: 'blossom viewing', from: 2.65, to: 3.3, t: 'green', ic: 1,
      when: '3 月下旬〜4 月上旬（東京、大阪）',
      act: ['桜の木の下でブルーシートを広げてピクニック', '人気の場所はすぐ埋まる。早くから場所取りをする人も', '夜の花見：夜桜 yozakura'],
      ph: ['桜がきれいですね', 'sakura ga kirei desu ne', '桜の美しさを話題にするひと言'] },
    { ja: '梅雨', ro: 'tsuyu', en: 'rainy season', from: 5.2, to: 6.6, t: 'blue', ic: 2,
      when: '6 月上旬ごろ〜7 月中旬（北海道はほとんどない）',
      act: ['毎日傘が必要。蒸し暑い', 'あじさい（紫陽花 ajisai）の見物', '洗濯物は部屋干し。カビに注意'],
      ph: ['梅雨入りしましたね', 'tsuyu iri shimashita ne', '梅雨入りを話題にするひと言'] },
    { ja: '夏祭り', ro: 'natsu matsuri', en: 'summer festivals', from: 6.5, to: 7.95, t: 'amber', ic: 3,
      when: '7〜8 月、日本各地で',
      act: ['浴衣 yukata — 綿の軽い着物', '屋台 yatai — 食べ物の露店', '花火大会 hanabi taikai — 大規模な花火の催し'],
      ph: ['花火を見に行きませんか', 'hanabi o mi ni ikimasen ka', '花火に誘うひと言'] },
    { ja: 'お盆', ro: 'obon', en: 'honouring ancestors', from: 7.4, to: 7.53, t: 'purple', ic: 4,
      when: '8 月 13〜16 日ごろ（一部地域は 7 月）',
      act: ['帰省 kisei — 多くの人が実家に帰る', 'お墓参り。提灯が先祖の霊を導く', '盆踊り bon odori — みんなで踊る'],
      ph: ['お盆休み', 'obon yasumi', 'お盆の休暇'] },
    { ja: '紅葉狩り', ro: 'momijigari', en: 'autumn leaf viewing', from: 9.3, to: 10.9, t: 'red', ic: 5,
      when: '10 月〜12 月上旬。北や山から先に色づく',
      act: ['紅葉を見にハイキング、ドライブ、日帰り旅行', '夜にライトアップされるお寺や庭園', '秋の味覚：栗、さつまいも、柿'],
      ph: ['紅葉がきれいですね', 'kouyou ga kirei desu ne', '紅葉の美しさを話題にするひと言'] }
  ];
  var PEAK = [{ n: '正月', from: 11.9, to: 12.1 }, { n: 'ゴールデンウィーク', from: 3.95, to: 4.16 }, { n: 'お盆', from: 7.38, to: 7.55 }];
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
    level: 'core', id: 'seasons-festivals', title: '季節と行事', pillar: '季節', file: 'seasons-festivals.md',
    tag: '1 年の輪を回してみましょう。<b>正月</b>、<b>桜</b>、<b>梅雨</b>、夏<b>祭り</b>と<b>お盆</b>、そして秋の<b>紅葉</b>。',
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
      I('jc1-sf-yr', CX - 60, CY - 14, '1 年', { w: 120, cls: 'jc1-yr' }) +
      I('jc1-sf-card', 436, 46, '<div class="jc1-ch"><svg class="jc1-icon" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">' +
        ICONS.map(function (s, k) { return '<g id="jc1-sf-i' + k + '" class="jc1-ic">' + s + '</g>'; }).join('') + '</svg>' +
        '<div><b id="jc1-sf-ja" class="jc1-ja"></b><small id="jc1-sf-ro"></small></div></div>' +
        '<div class="jc1-when"><i>when</i> <span id="jc1-sf-when"></span></div>' +
        range(3).map(function (j) { return '<div class="jc1-act" id="jc1-sf-li' + j + '"></div>'; }).join('') +
        '<div class="jc1-ph" id="jc1-sf-ph"></div>', { w: 344, cls: 'card gray hidden' }) +
      I('jc1-sf-front', 420, 338, '<span class="chip">沖縄：1 月</span><span class="chip">東京：3 月下旬</span><span class="chip">北海道：5 月</span>', { w: 376, cls: 'jc1-front hidden' }) +
      I('jc1-sf-pkl', 420, 338, '<span class="chip red">移動の混雑期：正月 · ゴールデンウィーク · お盆</span>', { w: 376, cls: 'hidden', style: 'text-align:center;' }) +
      moral('jc1-sf-m', 398, '季節ごとの行事に参加し、混雑する時期を考えて計画を立てましょう'),
    steps: [
      { line: sfAt('はっきりした四季', '時期は地域で異なる'), say: '日本の 1 年には、はっきりした四季と梅雨があります。多くの習慣は季節に沿っていて、時期は南から北へずれていきます。', run: function (a) {
        SEA.forEach(function (s, k) { a.later(k * 250, function () { a.add('jc1-sf-s' + k, 'jc1-on'); }); });
      }, wait: 2800 },
      { line: sfAt('# 冬 · 正月', '初詣', 'おせち', 'あけまして'), say: '<b>正月</b>は、家族で過ごす最大の休みです。年明け最初の神社・お寺参り、特別な料理、年賀状があります。', run: function (a) {
        a.hide('jc1-sf-yr'); sfEvent(a, 0);
      }, wait: 3600 },
      { line: sfAt('# 春 · お花見', '桜の木の下で'), say: '<b>お花見</b>：友人、家族、同僚と桜の下でピクニックをします。', run: function (a) {
        sfEvent(a, 1);
      }, wait: 3400 },
      { line: sfAt('桜は北上する'), say: '桜は北へ移っていきます。沖縄は冬、東京は 3 月下旬、北海道は 5 月ごろです。テレビでも開花予想が伝えられます。', run: function (a) {
        a.show('jc1-sf-front'); a.flash('jc1-sf-front');
      }, wait: 3200 },
      { line: sfAt('# 初夏 · 梅雨', '多くの地域で 6 月ごろ'), say: '<b>梅雨</b>：多くの地域で 6 月ごろから 7 月中旬まで、蒸し暑く雨の多い日が続きます。', run: function (a) {
        a.hide('jc1-sf-front'); sfEvent(a, 2);
      }, wait: 3200 },
      { line: sfAt('# 夏 · 夏祭り', '浴衣、屋台'), say: '夏の<b>祭り</b>：7〜8 月には浴衣、屋台、大きな花火大会があちこちで楽しめます。', run: function (a) {
        sfEvent(a, 3);
      }, wait: 3400 },
      { line: sfAt('お盆', '帰省する人が多く'), say: '<b>お盆</b>（8 月中旬）：家族が集まって先祖を供養します。電車も道路も大混雑します。', run: function (a) {
        sfEvent(a, 4);
      }, wait: 3400 },
      { line: sfAt('# 秋 · 紅葉狩り', '赤や黄色に色づいた葉を見に'), say: '<b>紅葉狩り</b>：赤や黄色に色づいた葉を見に出かけます。紅葉は北や山から始まります。', run: function (a) {
        sfEvent(a, 5);
      }, wait: 3400 },
      { line: sfAt('- 移動の混雑期', '- 電車やホテルは'), say: '国中が移動する 3 つのピークは<b>正月、ゴールデンウィーク、お盆</b>です。早めに予約しましょう。', run: function (a) {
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
        ['3 つの深さ', '会釈 eshaku ≈15°、敬礼 keirei ≈30°、最敬礼 saikeirei ≈45°。角度は目安で、決まりではありません'],
        ['お辞儀の仕方', '背筋を伸ばして腰から曲げます。手は体の横か前でそろえ、いちばん下で少し止めます'],
        ['おはようございます', '多くの職場では、午後や夜でも、その勤務で最初に交わすあいさつとして使われます'],
        ['お疲れ様です', '同僚どうしの万能なあいさつです。お客様には いらっしゃいませ や ありがとうございます など別の言葉を使います']
      ],
      pitfalls: [
        'お客様や取引先の社長に<b>「お疲れ様です」</b>と言うこと。これは一緒に働く人に使う言葉です。',
        'お辞儀と握手を同時にして頭がぶつかること。握手をしてから、軽く会釈を添えます。',
        '正確な角度を気にしすぎること。外国人のお辞儀が多少不完全でも気にされませんが、あいさつがないことは気にされます。'
      ],
      uses: [
        '顧客との打ち合わせの始めと終わり：敬礼とはっきりしたあいさつ。',
        '職場の日常：毎朝チームにあいさつし、帰るときは<b>「お先に失礼します」</b>と言います。',
        'ミスを謝るとき。深く長いお辞儀が誠意を表します。'
      ],
      interview: [
        { q: '18:00 に退社しようとしていますが、チームはまだ働いています。何と言いますか？', a: 'お先に失礼します（osaki ni shitsurei shimasu）。同僚はたいてい お疲れ様でした（otsukaresama deshita）と返します。' },
        { q: 'なぜ同僚が午後 3 時に「おはようございます」と言うことがあるのでしょうか？', a: '多くの職場では、時刻に関係なく、その勤務やその日に初めて会ったときのあいさつとして使われるからです。' }
      ]
    },
    'home-etiquette': {
      facts: [
        ['玄関 genkan', '床より一段低い入口のスペース。この段差が「外」と「内」の境目です'],
        ['トイレのスリッパ', 'トイレ専用のスリッパで、トイレの床と家のほかの場所を分けます'],
        ['畳 tatami', 'い草を編んだ敷物。靴下か素足で歩き、できるだけ縁（縁 heri）を踏まないようにします'],
        ['手土産 temiyage', '包装したお菓子など、家の人へのささやかな贈り物。出身地の名産品は喜ばれます']
      ],
      pitfalls: [
        '何かを取るために、一瞬でも靴のまま上がった床に足を乗せること。',
        'トイレのスリッパを履いたままトイレから出てしまうこと。',
        '相手がお返しをしなければと感じるような高価な手土産を持っていくこと。'
      ],
      uses: [
        '同僚や友人の家、ホームステイ先を訪ねるとき。',
        '旅館、座敷のある飲食店、お寺、診療所、学校などにも靴を脱ぐ場所があります。',
        '更衣室や試着室：入る前に靴を脱ぎます。'
      ],
      interview: [
        { q: '友人のアパートに着きました。玄関で何と言い、どうしますか？', a: 'お邪魔します（ojama shimasu）と言い、玄関で靴を脱いで靴下で上がり、靴をドアのほうに向けてそろえます（家の人がしてくれることもあります）。' },
        { q: 'なぜ手土産は両手で渡すのでしょうか？', a: '両手で物を渡したり受け取ったりすることは、気配りと敬意を表すからです。贈り物、名刺、書類のどれにも当てはまります。' }
      ]
    },
    'table-manners': {
      facts: [
        ['いただきます', '文字どおりには「ありがたくいただきます」。食べ物、その元になった命、作ってくれた人への感謝です'],
        ['箸のタブー', 'ご飯に箸を突き立てる（立て箸 tatebashi）ことも、箸から箸へ食べ物を渡す（箸渡し hashiwatashi）ことも、葬儀の習慣を連想させます'],
        ['お酌', '大勢での食事では互いにグラスに注ぎ合うことが多く、グラスが空きそうになると誰かが注ぎ足してくれます'],
        ['チップ', '不要です。サービス料は含まれています。心のこもった ごちそうさまでした がお礼になります']
      ],
      pitfalls: [
        '箸で人を指したり、話しながら箸を振り回したりすること。',
        '大勢での食事で、ほかの人のグラスが空なのに自分の分だけ注ぐこと。',
        '目上の人が「おごるよ」と言っているのに、自分の分をきっちり払うと言い張ること。お礼を言い、次は自分がごちそうすると申し出ましょう。'
      ],
      uses: [
        'チームの食事会（飲み会 nomikai）や歓迎会・送別会。',
        '顧客との会食。たいてい招いた側が支払います。',
        '家庭や学校での毎日の食事。ほとんどの人が「いただきます」「ごちそうさま」と言います。'
      ],
      interview: [
        { q: '同じテーブルの友人に料理を少し分けたいときは、どうしますか？', a: '取り箸があれば使って、相手のお皿に載せるか、相手に取ってもらいます。自分の箸から相手の箸へ直接渡してはいけません。' },
        { q: '自分のグラスが空で、近くにボトルがあります。どうしますか？', a: 'まずほかの人に注ぎましょう。たいてい、そのあと誰かが注いでくれます。' }
      ]
    },
    'seasons-festivals': {
      facts: [
        ['正月', '多くの会社は 12 月 29 日〜1 月 3 日ごろ休みです。年内は よいお年を（yoi otoshi o）、年が明けたら あけましておめでとうございます と言います'],
        ['桜前線', '桜が北上するにつれ、テレビやウェブサイトが 桜前線（sakura zensen）を予想します'],
        ['ゴールデンウィーク', '4 月 29 日〜5 月 5 日ごろに祝日が集まる時期。1 年で最も移動が混雑する時期の 1 つです'],
        ['お盆の時期', '多くの地域は 8 月中旬です。東京の一部など、7 月中旬に行う地域もあります']
      ],
      pitfalls: [
        'お盆や正月に家族や友人に会いに行く旅行を直前に予約すること。電車も飛行機も売り切れます。',
        '1 月 2 日に顧客へ仕事のメールを送り、正月休みが明ける前に返事を期待すること。',
        'どの地域も同じ日に同じことをすると思い込むこと。沖縄と北海道では数週間ずれることもあります。'
      ],
      uses: [
        '雑談：季節や天気は定番の無難な話題です（「暑いですね atsui desu ne」）。',
        '業務計画：3 つの休暇のピークには、プロジェクト、納品、返信のペースが落ちます。',
        'チームのイベント：お花見や年末の宴会（忘年会 bounenkai）は、チームでよく行う恒例行事です。'
      ],
      interview: [
        { q: '同僚にお花見に誘われました。どんなことをしますか？', a: '桜の下でのピクニックです。ブルーシートを敷くことが多く、食べ物や飲み物をみんなで分け合います。' },
        { q: '8 月中旬に日本の取引先からの返信が遅いのはなぜでしょうか？', a: 'お盆だからです。多くの人が数日休んで家族のもとへ帰り、休業する会社もあります。' }
      ]
    }
  });
})();

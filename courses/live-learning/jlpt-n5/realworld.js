/* JLPT N5 (original) track — Real world (level 'pro'): shopping, asking the way, a restaurant and a
 * self-introduction at work, each as a short animated dialogue with N5-level Japanese only.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (sc() shows exactly the listed items and hides the rest).
 * Japanese is shown with furigana (<ruby>) on kanji, a reading and an English meaning.
 * Every dialogue is original, written for this track. Unofficial practice; not JLPT material.
 * Shops, the company and all people are fictional. Prices are fixed arrays checked in code.
 * CSS: shared tjlptn5- styles in core.css; real-world styles (tjlptn5-p-) in realworld.css. */
(function () {
  'use strict';
  /* ---- shared helpers (CSS lives in core.css, prefix tjlptn5-) ---- */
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
        if (hit < 0) throw new Error('jlpt-n5 ' + name + ': note line not found: ' + arguments[k]);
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
  var R = function (k, r) { return '<ruby>' + k + '<rt>' + r + '</rt></ruby>'; };
  var J = function (s) {
    var rd = (s[1] ? '<span class="tjlptn5-ka">' + s[1] + '</span>' : '') + (s[2] ? '<span class="tjlptn5-ro">' + s[2] + '</span>' : '');
    return '<span class="tjlptn5-jp">' + s[0] + '</span>' + (rd ? '<span class="tjlptn5-rd">' + rd + '</span>' : '') +
      (s[3] ? '<span class="tjlptn5-en">' + s[3] + '</span>' : '');
  };
  var strip = function (id, x, y, w) { return I(id, x || 110, y || 10, '', { w: w || 580, cls: 'tjlptn5-strip purple hidden' }); };
  var FIG = '<svg class="tjlptn5-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tjlptn5-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="tjlptn5-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="tjlptn5-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tjlptn5-eye" cx="27" cy="18.5" r="1.8"/><circle class="tjlptn5-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tjlptn5-mo tjlptn5-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tjlptn5-mo tjlptn5-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tjlptn5-mo tjlptn5-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'tjlptn5-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'tjlptn5-hap tjlptn5-sad'); if (m) a.add(id, 'tjlptn5-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'tjlptn5-bub tjlptn5-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var checkS = function (s, name) { if (!s || s.length !== 4 || s.some(function (v) { return typeof v !== 'string' || !v; })) throw new Error('jlpt-n5 ' + name + ': sentence data'); };

  var S = [];

  /* ---- a dialogue scene: strip, phrase card, two people with bubbles, and a right-hand panel ---- */
  var scene = function (n, left, right, panels) {
    var p = 'tjlptn5-p-' + n + '-';
    return strip(p + 'st') +
      I(p + 'ph', 20, 62, '', { w: 450, cls: 'card purple tjlptn5-p-ph hidden' }) +
      bub(p + 'bl', 20, 178, 400, 'bl', left[2]) +
      bub(p + 'br', 64, 270, 400, 'br', right[2]) +
      fig(p + 'fl', 40, 354, left[0], left[1], left[2]) +
      fig(p + 'fr', 396, 354, right[0], right[1], right[2]) + panels;
  };
  var sceneIds = function (n, extra) {
    var p = 'tjlptn5-p-' + n + '-';
    return ['st', 'ph', 'bl', 'br', 'fl', 'fr', 'moral'].concat(extra).map(function (k) { return p + k; });
  };
  /* o: { head: [jp, kana, romaji, en], l: line, r: line, ph: html, show: 'panel ids', ml, mr, moral }  line = [jp, romaji, en] */
  var sc = function (n, all) {
    var p = 'tjlptn5-p-' + n + '-';
    return function (a, o) {
      a.text(p + 'st', J(o.head));
      var on = [p + 'st'];
      if (!o.moral) on.push(p + 'fl');
      if (!o.noR && !o.moral) on.push(p + 'fr');
      if (o.ph) { a.text(p + 'ph', o.ph); on.push(p + 'ph'); }
      if (o.l) { a.text(p + 'bl', J([o.l[0], '', o.l[1], o.l[2]])); on.push(p + 'bl'); }
      if (o.r) { a.text(p + 'br', J([o.r[0], '', o.r[1], o.r[2]])); on.push(p + 'br'); }
      mood(a, p + 'fl', o.ml || null); mood(a, p + 'fr', o.mr || null);
      a.rm(p + 'fl', 'tjlptn5-p-bow'); a.rm(p + 'fr', 'tjlptn5-p-bow');
      if (o.bow) a.add(p + o.bow, 'tjlptn5-p-bow');
      (o.show || '').split(' ').filter(Boolean).forEach(function (k) { on.push(p + k); });
      if (o.moral) on.push(p + 'moral');
      paint(a, all, on.join(' '));
    };
  };
  /* phrase card: [[piece, meaning], ...] + optional note */
  var phrase = function (title, parts, note) {
    return '<div class="hd">' + title + '</div><div class="tjlptn5-p-parts">' + parts.map(function (x) {
      return '<span><b>' + x[0] + '</b><small>' + x[1] + '</small></span>';
    }).join('') + '</div>' + (note ? '<div class="tjlptn5-note">' + note + '</div>' : '');
  };

  /* ======================= 1. Shopping ======================= */
  var shCode = [
    '# At a shop · みせで',
    'いらっしゃいませ · Welcome (no reply needed)',
    '',
    '# Pointing words',
    'これ · near me · それ · near you · あれ · over there',
    'この / その / あの + noun: あの ペン',
    '',
    '# Asking and buying',
    'これは いくらですか · How much is this?',
    'これを ふたつ ください · Two of these, please',
    'ぜんぶで 〜円です · That’s … yen in total',
    '',
    '# Paying',
    'ふくろは いりますか · Do you need a bag?',
    'いいえ、だいじょうぶです · No, I’m fine',
    'カードで いいですか · Is a card OK?'
  ];
  var shAt = finder(shCode, 'n5-shopping');
  /* the basket: [item, romaji, unit price, quantity] */
  var SH_B = [['ノート', 'nōto', 180, 2], ['ペン', 'pen', 150, 1]];
  var SH_TOTAL = SH_B.reduce(function (s, b) { return s + b[2] * b[3]; }, 0);
  if (SH_TOTAL !== 510) throw new Error('n5-shopping: total drifted: ' + SH_TOTAL);
  var SH_ALL = sceneIds(1, ['kso', 'rc']);
  var shSc = sc(1, SH_ALL);
  var shRc = function (a, rows, total) {
    a.text('tjlptn5-p-1-rcb', SH_B.slice(0, rows).map(function (b) {
      return '<div class="field"><span>' + b[0] + ' × ' + b[3] + '</span><b>' + (b[2] * b[3]) + R('円', 'えん') + '</b></div>';
    }).join('') + (total ? '<div class="field tjlptn5-p-tot"><span>ぜんぶで · total</span><b>' + SH_TOTAL + R('円', 'えん') + '</b></div>' : ''));
  };
  var shKso = function (a, lit) {
    ['ko', 'so', 'a'].forEach(function (k) { a.rm('tjlptn5-p-1-' + k, 'tjlptn5-on'); if (k === lit) a.add('tjlptn5-p-1-' + k, 'tjlptn5-on'); });
  };
  S.push({
    level: 'pro', id: 'n5-shopping', title: 'At a Shop: Asking, Buying and Paying', pillar: 'Real life', file: 'n5-shopping.md',
    tag: 'A whole shop visit with N5 Japanese: <b>point</b> with これ/それ/あれ, <b>ask</b> the price, <b>order</b> with ください, and <b>pay</b>.',
    code: shCode.join('\n'),
    html: scene(1, ['Lena', 'customer', 'blue'], ['Mr Abe', 'shop staff', 'green'],
      I('tjlptn5-p-1-kso', 490, 62, '<div class="hd">who is it near?</div>' +
        '<div class="tjlptn5-li blue" id="tjlptn5-p-1-ko"><b>これ</b> · near me (the speaker)</div>' +
        '<div class="tjlptn5-li green" id="tjlptn5-p-1-so"><b>それ</b> · near you (the listener)</div>' +
        '<div class="tjlptn5-li amber" id="tjlptn5-p-1-a"><b>あれ</b> · away from both</div>' +
        '<div class="tjlptn5-note">Before a noun: <b>この</b> / <b>その</b> / <b>あの</b> ペン</div>', { w: 290, cls: 'card gray tjlptn5-p-kso hidden' }) +
      I('tjlptn5-p-1-rc', 490, 62, '<div class="hd">Komorebi Shop · receipt</div><div id="tjlptn5-p-1-rcb"></div>', { w: 290, cls: 'card amber hidden' })) +
      moral('tjlptn5-p-1-moral', 'Point, ask いくら, say ください, and listen for ぜんぶで'),
    steps: [
      { line: shAt('# At a shop', 'いらっしゃいませ'), say: 'Shop staff greet you with <b>いらっしゃいませ</b>, “welcome”. You don’t need to answer; a small nod is enough.', run: function (a) {
        shSc(a, { head: ['いらっしゃいませ', '', 'irasshaimase', 'welcome'], r: ['いらっしゃいませ！', 'irasshaimase!', 'Welcome!'], mr: 'hap',
          ph: phrase('いらっしゃいませ', [['いらっしゃい', 'come (honorific)'], ['ませ', 'polite request']], 'Heard in every shop and restaurant.') });
      }, wait: 3800 },
      { line: shAt('これ · near me', 'これは いくらですか'), say: 'Lena holds a notebook, so it is near <b>her</b>: <b>これ</b>. She asks the price: これは <b>いくら</b>ですか.', run: function (a) {
        shKso(a, 'ko');
        shSc(a, { head: ['いくらですか', '', 'ikura desu ka?', 'how much?'], l: ['すみません、これは いくらですか。', 'sumimasen, kore wa ikura desu ka?', 'Excuse me, how much is this?'], show: 'kso',
          ph: phrase('これは いくらですか', [['これ', 'this (near me)'], ['は', 'topic'], ['いくら', 'how much'], ['ですか', 'is …?']]) });
      }, wait: 4200 },
      { line: shAt('これ · near me'), say: 'For Mr Abe the notebook is near the <b>listener</b>, so he says <b>それ</b>: それは 180円です.', run: function (a) {
        shKso(a, 'so');
        shSc(a, { head: ['それは 180' + R('円', 'えん') + 'です', '', 'sore wa hyaku hachijū en desu', 'that is 180 yen'], l: ['すみません、これは いくらですか。', 'sumimasen, kore wa ikura desu ka?', 'Excuse me, how much is this?'], r: ['それは 180' + R('円', 'えん') + 'です。', 'sore wa hyaku hachijū en desu.', 'That is 180 yen.'], show: 'kso',
          ph: phrase('これ ↔ それ', [['これ', 'Lena: it’s near me'], ['それ', 'Abe: it’s near you']], 'Same notebook, two words: it depends on who is speaking.') });
      }, wait: 4200 },
      { line: shAt('# Asking and buying', 'これを ふたつ'), say: 'To buy, name the thing + を + the amount + <b>ください</b>: これを <b>ふたつ</b> ください.', run: function (a) {
        shKso(a, 'ko'); shRc(a, 1, false);
        shSc(a, { head: ['〜を ください', '', 'o kudasai', 'please give me'], l: ['じゃ、これを ふたつ ください。', 'ja, kore o futatsu kudasai.', 'Then two of these, please.'], r: ['はい。', 'hai.', 'Certainly.'], show: 'rc', ml: 'hap',
          ph: phrase('これを ふたつ ください', [['これを', 'this (object)'], ['ふたつ', 'two things'], ['ください', 'please give me']]) });
      }, wait: 4000 },
      { line: shAt('あの ペン'), say: 'A pen on a shelf far from both of them: <b>あの</b> ペン. Add <b>も</b> for “too”: あの ペン<b>も</b> ください.', run: function (a) {
        shKso(a, 'a'); shRc(a, 2, false);
        shSc(a, { head: ['あの ペンも', '', 'ano pen mo', 'that pen too'], l: ['あの ペンも ください。', 'ano pen mo kudasai.', 'That pen over there too, please.'], r: ['はい、どうぞ。', 'hai, dōzo.', 'Here you are.'], show: 'kso',
          ph: phrase('あの ペンも ください', [['あの', 'that … over there'], ['ペン', 'pen'], ['も', 'too, also'], ['ください', 'please']]) });
      }, wait: 4000 },
      { line: shAt('ぜんぶで'), say: 'He totals it up: <b>ぜんぶで</b> 510円です. Two notebooks at 180円 and a pen at 150円.', run: function (a) {
        shRc(a, 2, true);
        shSc(a, { head: ['ぜんぶで 510' + R('円', 'えん'), '', 'zenbu de gohyaku jū en', '510 yen in total'], r: ['ぜんぶで 510' + R('円', 'えん') + 'です。', 'zenbu de gohyaku jū en desu.', 'That’s 510 yen in total.'], show: 'rc',
          ph: phrase('ぜんぶで 510円です', [['ぜんぶで', 'all together'], ['510円', 'ごひゃくじゅうえん'], ['です', 'is']]) });
        a.later(500, function () { a.flash('tjlptn5-p-1-rc'); });
      }, wait: 4000 },
      { line: shAt('# Paying', 'ふくろは', 'いいえ、だいじょうぶ'), say: 'Bags often cost a few yen, so staff ask: <b>ふくろは いりますか</b>. A soft no: <b>いいえ、だいじょうぶです</b>.', run: function (a) {
        shRc(a, 2, true);
        shSc(a, { head: ['ふくろは いりますか', '', 'fukuro wa irimasu ka?', 'do you need a bag?'], l: ['いいえ、だいじょうぶです。', 'iie, daijōbu desu.', 'No, I’m fine.'], r: ['ふくろは いりますか。', 'fukuro wa irimasu ka?', 'Do you need a bag?'], show: 'rc',
          ph: phrase('だいじょうぶです', [['だいじょうぶ', 'OK, fine'], ['です', 'is']], 'Here it politely means “no, thank you”.') });
      }, wait: 4200 },
      { line: shAt('カードで いいですか'), say: 'Paying by card? Ask <b>カードで いいですか</b>: “is it OK by card?”. で marks the means again.', run: function (a) {
        shRc(a, 2, true);
        shSc(a, { head: ['カードで いいですか', '', 'kādo de ii desu ka?', 'is a card OK?'], l: ['カードで いいですか。', 'kādo de ii desu ka?', 'Is a card OK?'], r: ['はい、どうぞ。ありがとうございました。', 'hai, dōzo. arigatō gozaimashita.', 'Yes, go ahead. Thank you very much.'], show: 'rc', ml: 'hap', mr: 'hap', bow: 'fr',
          ph: phrase('カードで いいですか', [['カード', 'card'], ['で', 'by (means)'], ['いいですか', 'is it OK?']]) });
      }, wait: 4200 },
      { line: shAt('# Pointing words', '# Asking and buying'), say: 'A shop visit is four moves: <b>point</b> (これ・それ・あれ), <b>ask</b> いくら, <b>order</b> with ください, and <b>listen</b> for the total.', run: function (a) {
        shRc(a, 2, true); shKso(a, null);
        shSc(a, { head: ['かいもの', '', 'kaimono', 'shopping'], show: 'rc', moral: true, ml: 'hap',
          ph: phrase('four moves', [['これ・それ・あれ', 'point'], ['いくら', 'ask'], ['ください', 'order'], ['ぜんぶで', 'total']]) });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Asking the way ======================= */
  var dvCode = [
    '# Asking the way · みちを きく',
    'すみません。〜は どこですか',
    '',
    '# Directions',
    'まっすぐ いってください · go straight',
    'つぎの かどを みぎに まがってください · turn right',
    'ひだり · left',
    '〜の となりです · it’s next to …',
    '',
    '# Checking',
    'ここから とおいですか · Is it far from here?',
    'あるいて 5ふんぐらいです · about 5 minutes on foot',
    'みぎですね · Right, isn’t it? (repeat to check)',
    '',
    '# Thanks',
    'ありがとうございました'
  ];
  var dvAt = finder(dvCode, 'n5-directions');
  var DV_ALL = sceneIds(2, ['map', 'r1', 'r2', 'r3', 'dict']);
  var dvSc = sc(2, DV_ALL);
  /* the map (inside a 290 x 300 box): streets, places and the route in three legs */
  var MAP = '<svg viewBox="0 0 290 300" class="tjlptn5-p-msvg" aria-hidden="true">' +
    '<rect x="1" y="1" width="288" height="298" rx="12" class="tjlptn5-p-mbg"/>' +
    '<path d="M150 0 V300 M0 120 H290" class="tjlptn5-p-road"/>' +
    '<rect x="166" y="52" width="58" height="52" rx="6" class="tjlptn5-p-bk"/><rect x="230" y="52" width="54" height="52" rx="6" class="tjlptn5-p-po"/>' +
    '<rect x="18" y="140" width="110" height="70" rx="10" class="tjlptn5-p-pk"/><rect x="166" y="236" width="70" height="46" rx="6" class="tjlptn5-p-st"/></svg>' +
    '<span class="tjlptn5-p-ml" style="left:170px;top:70px">' + R('銀行', 'ぎんこう') + '</span>' +
    '<span class="tjlptn5-p-ml tjlptn5-p-goal" style="left:234px;top:62px">ゆうびん<br>きょく</span>' +
    '<span class="tjlptn5-p-ml" style="left:46px;top:166px">こうえん</span>' +
    '<span class="tjlptn5-p-ml" style="left:184px;top:250px">' + R('駅', 'えき') + '</span>' +
    '<span class="tjlptn5-p-you" style="left:140px;top:262px">●</span>';
  var leg = function (id, x, y, w, h, cls) { return I(id, 490 + x, 62 + y, '', { w: w, h: h, cls: 'tjlptn5-p-leg ' + cls + ' hidden' }); };
  S.push({
    level: 'pro', id: 'n5-directions', title: 'Asking the Way', pillar: 'Real life', file: 'n5-directions.md',
    tag: 'Ask with <b>〜は どこですか</b>, follow <b>まっすぐ</b>, <b>みぎ</b> and <b>ひだり</b>, and repeat the key word back to check.',
    code: dvCode.join('\n'),
    html: scene(2, ['Tom', 'visitor', 'blue'], ['Mrs Kato', 'local', 'green'],
      I('tjlptn5-p-2-map', 490, 62, MAP, { w: 290, h: 300, cls: 'tjlptn5-p-map hidden' }) +
      leg('tjlptn5-p-2-r1', 146, 124, 8, 140, 'tjlptn5-p-v') +
      leg('tjlptn5-p-2-r2', 146, 116, 112, 8, 'tjlptn5-p-h') +
      leg('tjlptn5-p-2-r3', 250, 104, 8, 16, 'tjlptn5-p-v') +
      I('tjlptn5-p-2-dict', 490, 62, '<div class="hd">direction words</div><div class="tjlptn5-grid tjlptn5-p-g2">' +
        [['まっすぐ', 'straight on', '↑'], ['みぎ', 'right', '→'], ['ひだり', 'left', '←'], ['かど', 'corner', '┐'], ['となり', 'next to', '⇆'], ['まえ', 'in front of', '▣']].map(function (d) {
          return '<div class="blue"><b>' + d[2] + ' ' + d[0] + '</b><small>' + d[1] + '</small></div>';
        }).join('') + '</div><div class="tjlptn5-note">まがります = turn · あるいて = on foot</div>', { w: 290, cls: 'card gray hidden' })) +
      moral('tjlptn5-p-2-moral', 'Ask どこですか, follow the direction words, and repeat the key word to check'),
    steps: [
      { line: dvAt('# Asking the way', 'すみません。'), say: 'Open with <b>すみません</b> (excuse me), then <b>place は どこですか</b>: “Where is the post office?”', run: function (a) {
        dvSc(a, { head: ['〜は どこですか', '', 'wa doko desu ka?', 'where is …?'], l: ['すみません。ゆうびんきょくは どこですか。', 'sumimasen. yūbinkyoku wa doko desu ka?', 'Excuse me. Where is the post office?'], show: 'map',
          ph: phrase('ゆうびんきょくは どこですか', [['ゆうびんきょく', 'post office'], ['は', 'topic'], ['どこ', 'where'], ['ですか', 'is …?']]) });
      }, wait: 4000 },
      { line: dvAt('まっすぐ'), say: 'Mrs Kato starts with <b>まっすぐ</b>: “go straight along this street”. The route grows on the map.', run: function (a) {
        dvSc(a, { head: ['まっすぐ', '', 'massugu', 'straight on'], r: ['この みちを まっすぐ いってください。', 'kono michi o massugu itte kudasai.', 'Go straight along this street.'], show: 'map r1', mr: 'hap',
          ph: phrase('まっすぐ いってください', [['この みち', 'this street'], ['を', 'along (route)'], ['まっすぐ', 'straight'], ['いってください', 'please go']], 'を marks the road you move along.') });
      }, wait: 4000 },
      { line: dvAt('つぎの かどを'), say: 'Then <b>つぎの かどを みぎに まがってください</b>: turn right at the next corner. まがる (turn) in the て-form + ください.', run: function (a) {
        dvSc(a, { head: ['みぎに まがってください', '', 'migi ni magatte kudasai', 'please turn right'], r: ['つぎの かどを みぎに まがってください。', 'tsugi no kado o migi ni magatte kudasai.', 'Turn right at the next corner.'], show: 'map r1 r2', mr: 'hap',
          ph: phrase('かどを みぎに まがって', [['つぎの かど', 'the next corner'], ['を', 'the point you pass'], ['みぎに', 'to the right'], ['まがって', 'turn (て-form)']]) });
      }, wait: 4400 },
      { line: dvAt('〜の となりです'), say: 'A landmark makes it easy: <b>ぎんこうの となりです</b>, it’s next to the bank.', run: function (a) {
        dvSc(a, { head: [R('銀行', 'ぎんこう') + 'の となり', '', 'ginkō no tonari', 'next to the bank'], r: [R('銀行', 'ぎんこう') + 'の となりです。', 'ginkō no tonari desu.', 'It’s next to the bank.'], show: 'map r1 r2 r3', mr: 'hap',
          ph: phrase('ぎんこうの となりです', [['ぎんこう', 'bank'], ['の となり', 'next to'], ['です', 'is']]) });
        a.later(400, function () { a.flash('tjlptn5-p-2-map'); });
      }, wait: 4000 },
      { line: dvAt('ここから とおい', 'あるいて'), say: 'Is it far? <b>ここから とおいですか</b>. Answer: <b>あるいて 5ふんぐらいです</b>, about five minutes on foot.', run: function (a) {
        dvSc(a, { head: ['とおいですか', '', 'tōi desu ka?', 'is it far?'], l: ['ここから とおいですか。', 'koko kara tōi desu ka?', 'Is it far from here?'], r: ['いいえ、あるいて 5' + R('分', 'ふん') + 'ぐらいです。', 'iie, aruite go-fun gurai desu.', 'No, about five minutes on foot.'], show: 'map r1 r2 r3',
          ph: phrase('あるいて 5ふんぐらい', [['あるいて', 'walking (て-form)'], ['5ふん', 'five minutes'], ['ぐらい', 'about']]) });
      }, wait: 4200 },
      { line: dvAt('みぎですね'), say: 'Repeat the key word with <b>ね</b> to check: <b>つぎの かどを みぎですね</b>. If it’s wrong, she will correct you.', run: function (a) {
        dvSc(a, { head: ['みぎですね', '', 'migi desu ne', 'right, isn’t it?'], l: ['つぎの かどを みぎですね。', 'tsugi no kado o migi desu ne.', 'Right at the next corner, yes?'], r: ['はい、そうです。', 'hai, sō desu.', 'Yes, that’s right.'], show: 'map r1 r2 r3', mr: 'hap',
          ph: phrase('〜ですね', [['ね', 'checking: “…, right?”']], 'Repeating back is normal and polite in Japanese, not rude.') });
      }, wait: 4000 },
      { line: dvAt('# Directions', 'まっすぐ', 'ひだり', '〜の となり'), say: 'Keep a small set of <b>direction words</b>: まっすぐ, みぎ, ひだり, かど, となり, まえ. They cover most answers you will hear.', run: function (a) {
        dvSc(a, { head: ['みちの ことば', '', 'michi no kotoba', 'direction words'], show: 'dict',
          ph: phrase('route pattern', [['まっすぐ いって', 'go straight'], ['かどを みぎに まがって', 'turn right at the corner'], ['〜の となりです', 'it’s next to …']]) });
      }, wait: 4200 },
      { line: dvAt('# Thanks', 'ありがとうございました'), say: 'Thank her with <b>ありがとうございました</b> (past: for help already given) and a small bow.', run: function (a) {
        dvSc(a, { head: ['ありがとうございました', '', 'arigatō gozaimashita', 'thank you (for your help)'], l: ['ありがとうございました。', 'arigatō gozaimashita.', 'Thank you very much.'], r: ['いいえ。', 'iie.', 'Not at all.'], show: 'map r1 r2 r3', ml: 'hap', mr: 'hap', bow: 'fl',
          ph: phrase('ありがとうございました', [['ありがとう', 'thanks'], ['ございました', 'polite, past']]) });
      }, wait: 3800 },
      { line: dvAt('# Asking the way', '# Directions', '# Checking'), say: 'Ask with <b>どこですか</b>, follow the <b>direction words</b>, and <b>repeat back</b> the key word with ね.', run: function (a) {
        dvSc(a, { head: ['みちを きく', '', 'michi o kiku', 'asking the way'], show: 'map r1 r2 r3', moral: true, ml: 'hap',
          ph: phrase('three moves', [['どこですか', 'ask'], ['まっすぐ・みぎ・ひだり', 'follow'], ['〜ですね', 'check']]) });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. At a restaurant ======================= */
  var rsCode = [
    '# At a restaurant · レストランで',
    'なんめいさまですか · How many people?',
    'ふたりです · Two',
    'こちらへ どうぞ · This way, please',
    '',
    '# Ordering',
    'すみません · to call the staff',
    'カレーを ひとつ おねがいします',
    'A と B · A and B',
    'みずを ください · Water, please',
    '',
    '# Eating and paying',
    'いただきます · before eating',
    'おかいけい おねがいします · The bill, please',
    'ごちそうさまでした · after eating, to thank'
  ];
  var rsAt = finder(rsCode, 'n5-restaurant');
  /* the menu: [item, romaji, price], and the order [menu index, qty] */
  var RS_M = [['カレー', 'karē', 850], ['ラーメン', 'rāmen', 750], ['サラダ', 'sarada', 400], ['コーヒー', 'kōhī', 300]];
  var RS_O = [[0, 1], [1, 1]];
  var RS_TOTAL = RS_O.reduce(function (s, o) { return s + RS_M[o[0]][2] * o[1]; }, 0);
  if (RS_TOTAL !== 1600) throw new Error('n5-restaurant: bill drifted: ' + RS_TOTAL);
  var RS_ALL = sceneIds(3, ['mn', 'bill']);
  var rsSc = sc(3, RS_ALL);
  var rsMenu = function (a, lit) {
    RS_M.forEach(function (m, k) { a.rm('tjlptn5-p-3-m' + k, 'tjlptn5-on'); if (lit.indexOf(k) >= 0) a.add('tjlptn5-p-3-m' + k, 'tjlptn5-on'); });
  };
  S.push({
    level: 'pro', id: 'n5-restaurant', title: 'At a Restaurant: Ordering and Paying', pillar: 'Real life', file: 'n5-restaurant.md',
    tag: 'From the door to the bill: say how many you are, <b>order with おねがいします</b>, and use the two mealtime phrases.',
    code: rsCode.join('\n'),
    html: scene(3, ['Ana', 'guest', 'blue'], ['Mr Sato', 'waiter', 'green'],
      I('tjlptn5-p-3-mn', 490, 62, '<div class="hd">Restaurant Yuzu · menu</div>' + RS_M.map(function (m, k) {
        return '<div class="tjlptn5-li tjlptn5-p-mi" id="tjlptn5-p-3-m' + k + '"><span class="tjlptn5-jp">' + m[0] + '</span><small>' + m[1] + '</small><b>' + m[2] + R('円', 'えん') + '</b></div>';
      }).join(''), { w: 290, cls: 'card amber hidden' }) +
      I('tjlptn5-p-3-bill', 490, 62, '<div class="hd">おかいけい · the bill</div>' + RS_O.map(function (o) {
        var m = RS_M[o[0]];
        return '<div class="field"><span>' + m[0] + ' × ' + o[1] + '</span><b>' + (m[2] * o[1]) + R('円', 'えん') + '</b></div>';
      }).join('') + '<div class="field tjlptn5-p-tot"><span>total</span><b>' + RS_TOTAL + R('円', 'えん') + '</b></div>' +
        '<div class="tjlptn5-note">' + J(['せんろっぴゃくえん', '', 'sen roppyaku en', '1,600 yen']) + '</div>', { w: 290, cls: 'card amber hidden' })) +
      moral('tjlptn5-p-3-moral', 'Count yourselves, order with おねがいします, and bracket the meal with いただきます / ごちそうさまでした'),
    steps: [
      { line: rsAt('# At a restaurant', 'なんめいさま', 'ふたりです'), say: 'At the door the waiter asks <b>なんめいさまですか</b>, how many people. Answer with the people counter: <b>ふたりです</b>.', run: function (a) {
        rsSc(a, { head: ['なんめいさまですか', '', 'nanmei-sama desu ka?', 'how many people?'], l: ['ふたりです。', 'futari desu.', 'Two, please.'], r: ['いらっしゃいませ。なんめいさまですか。', 'irasshaimase. nanmei-sama desu ka?', 'Welcome. How many people?'], mr: 'hap',
          ph: phrase('なんめいさまですか', [['なん', 'how many'], ['めい', 'people counter (polite)'], ['さま', 'honorific']], 'Answer ひとり, ふたり, さんにん … + です.') });
      }, wait: 4200 },
      { line: rsAt('こちらへ どうぞ'), say: '<b>こちらへ どうぞ</b>: “this way, please”. The waiter brings the menu: <b>メニューです</b>.', run: function (a) {
        rsMenu(a, []);
        rsSc(a, { head: ['こちらへ どうぞ', '', 'kochira e dōzo', 'this way, please'], r: ['こちらへ どうぞ。メニューです。', 'kochira e dōzo. menyū desu.', 'This way, please. Here is the menu.'], show: 'mn', mr: 'hap',
          ph: phrase('こちらへ どうぞ', [['こちら', 'this way (polite)'], ['へ', 'direction'], ['どうぞ', 'please, go ahead']]) });
      }, wait: 3800 },
      { line: rsAt('# Ordering', 'すみません ·', 'カレーを ひとつ', 'A と B'), say: 'Call the waiter with <b>すみません</b>. Order: item を + number + <b>おねがいします</b>. Join two items with <b>と</b>.', run: function (a) {
        rsMenu(a, [0, 1]);
        rsSc(a, { head: ['〜を おねがいします', '', 'o onegai shimasu', 'I’d like …'], l: ['すみません。カレーを ひとつと ラーメンを ひとつ おねがいします。', 'sumimasen. karē o hitotsu to rāmen o hitotsu onegai shimasu.', 'Excuse me. One curry and one ramen, please.'], show: 'mn', ml: 'hap',
          ph: phrase('カレーを ひとつ おねがいします', [['カレーを', 'curry (object)'], ['ひとつ', 'one'], ['と', 'and'], ['おねがいします', 'please']]) });
      }, wait: 4600 },
      { line: rsAt('みずを ください'), say: 'Drinks? <b>おのみものは？</b> Ask for water with <b>みずを ください</b>. In many restaurants water or tea is free.', run: function (a) {
        rsMenu(a, [0, 1]);
        rsSc(a, { head: ['みずを ください', '', 'mizu o kudasai', 'water, please'], l: ['みずを ください。', 'mizu o kudasai.', 'Water, please.'], r: ['おのみものは？', 'onomimono wa?', 'Anything to drink?'], show: 'mn',
          ph: phrase('おのみものは？', [['お', 'polite prefix'], ['のみもの', 'drink'], ['は？', 'and …? (topic question)']]) });
      }, wait: 4000 },
      { line: rsAt('# Eating and paying', 'いただきます'), say: 'Before eating, say <b>いただきます</b>: a thank-you for the food. Everyone at the table says it.', run: function (a) {
        rsSc(a, { head: ['いただきます', '', 'itadakimasu', 'said before eating'], l: ['いただきます！', 'itadakimasu!', '(Let’s eat — thanks for the food!)'], ml: 'hap', bow: 'fl',
          ph: phrase('いただきます', [['いただく', 'receive (humble)'], ['ます', 'polite']], 'There is no exact English word; it thanks everyone who made the meal.') });
      }, wait: 3800 },
      { line: rsAt('おかいけい'), say: 'For the bill: <b>おかいけい おねがいします</b>. Curry 850円 + ramen 750円 = <b>1,600円</b>.', run: function (a) {
        rsSc(a, { head: ['おかいけい', '', 'okaikei', 'the bill'], l: ['すみません、おかいけい おねがいします。', 'sumimasen, okaikei onegai shimasu.', 'Excuse me, the bill, please.'], r: ['1,600' + R('円', 'えん') + 'です。', 'sen roppyaku en desu.', 'That’s 1,600 yen.'], show: 'bill',
          ph: phrase('おかいけい おねがいします', [['おかいけい', 'the bill (polite)'], ['おねがいします', 'please']], 'In many restaurants you pay at the register by the door.') });
        a.later(500, function () { a.flash('tjlptn5-p-3-bill'); });
      }, wait: 4200 },
      { line: rsAt('ごちそうさまでした'), say: 'Leaving, say <b>ごちそうさまでした</b>: thanks for the meal. The staff answer <b>ありがとうございました</b>.', run: function (a) {
        rsSc(a, { head: ['ごちそうさまでした', '', 'gochisōsama deshita', 'thank you for the meal'], l: ['ごちそうさまでした。', 'gochisōsama deshita.', 'Thank you for the meal.'], r: ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], show: 'bill', ml: 'hap', mr: 'hap', bow: 'fr',
          ph: phrase('ごちそうさまでした', [['ごちそう', 'a feast'], ['さま', 'honorific'], ['でした', 'was (polite)']]) });
      }, wait: 4000 },
      { line: rsAt('いただきます', 'ごちそうさまでした'), say: 'The two mealtime phrases bracket every meal, at home too: <b>いただきます</b> before, <b>ごちそうさまでした</b> after.', run: function (a) {
        rsMenu(a, []);
        rsSc(a, { head: ['いただきます ・ ごちそうさまでした', '', '', 'before · after'], l: ['いただきます。', 'itadakimasu.', 'before eating'], r: ['ごちそうさまでした。', 'gochisōsama deshita.', 'after eating'], ml: 'hap', mr: 'hap',
          ph: phrase('mealtime', [['いただきます', 'before'], ['ごちそうさまでした', 'after']]) });
      }, wait: 3800 },
      { line: rsAt('# At a restaurant', '# Ordering', '# Eating and paying'), say: 'Say how many you are, order with <b>〜を おねがいします</b>, and thank with the two mealtime phrases.', run: function (a) {
        rsSc(a, { head: ['レストランで', '', 'resutoran de', 'at a restaurant'], show: 'bill', moral: true, ml: 'hap',
          ph: phrase('four moves', [['ふたりです', 'how many'], ['おねがいします', 'order'], ['いただきます', 'eat'], ['おかいけい', 'pay']]) });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Introducing yourself at work ======================= */
  var wkCode = [
    '# First day at work · はじめての しごと',
    'Manager: こちらは 〜さんです · This is …',
    '',
    '# Your self-introduction',
    'はじめまして',
    '〜と もうします · (humble) my name is …',
    '〜から きました',
    '〜の しごとを しています',
    'にほんごは まだ すこしです',
    'どうぞ よろしく おねがいします + bow',
    '',
    '# After',
    'Colleagues answer: よろしく おねがいします',
    'Small talk: しゅみは なんですか',
    '',
    '# Business cards · めいし',
    'Give and take with both hands, read it, then put it on the table'
  ];
  var wkAt = finder(wkCode, 'n5-work-intro');
  /* the introduction checklist: [part, japanese] */
  var WK_P = [['greeting', 'はじめまして'], ['name', 'マリア・ロペスと もうします'], ['from', 'ブラジルから きました'], ['job', 'システムの しごとを しています'], ['modesty', 'にほんごは まだ すこしです'], ['closing', 'どうぞ よろしく おねがいします']];
  var WK_ALL = sceneIds(4, ['ck', 'card', 'mgr']);
  var wkSc = sc(4, WK_ALL);
  var wkCheck = function (a, n) {
    WK_P.forEach(function (x, k) {
      var id = 'tjlptn5-p-4-c' + k;
      a.rm(id, 'tjlptn5-on tjlptn5-dim');
      a.add(id, k < n ? 'tjlptn5-on' : 'tjlptn5-dim');
      a.text(id, '<i>' + (k < n ? '✓' : '·') + '</i><b>' + x[0] + '</b><span>' + x[1] + '</span>');
    });
  };
  S.push({
    level: 'pro', id: 'n5-work-intro', title: 'Introducing Yourself at Work', pillar: 'Real life', file: 'n5-work-intro.md',
    tag: 'A first morning at a Japanese office: a <b>six-part self-introduction</b>, a bow, a little small talk and a business card.',
    code: wkCode.join('\n'),
    html: scene(4, ['Maria', 'new engineer', 'blue'], ['Mr Ito', 'teammate', 'green'],
      fig('tjlptn5-p-4-mgr', 396, 354, 'Ms Mori', 'manager', 'purple') +
      I('tjlptn5-p-4-ck', 490, 62, '<div class="hd">self-introduction · 6 parts</div>' + WK_P.map(function (x, k) {
        return '<div class="tjlptn5-li tjlptn5-p-ck green" id="tjlptn5-p-4-c' + k + '"></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('tjlptn5-p-4-card', 490, 62, '<div class="tjlptn5-p-meishi"><small>Sakura Systems Co.</small><div class="tjlptn5-p-co">さくらシステム' + R('株式会社', 'かぶしきがいしゃ') + '</div>' +
        '<div class="tjlptn5-p-nm">マリア・ロペス</div><small>Maria Lopez · システムエンジニア</small><small>' + R('大阪', 'おおさか') + ' · 06-0000-0000</small></div>' +
        '<div class="tjlptn5-note">Hold it with <b>both hands</b>, text facing the other person. Read it, then keep it on the table during the meeting.</div>', { w: 290, cls: 'card gray hidden' })) +
      moral('tjlptn5-p-4-moral', 'Six short parts and a bow: greeting, name, from, job, a modest line, よろしく'),
    steps: [
      { line: wkAt('# First day', 'Manager: こちらは'), say: 'Maria’s first morning at a fictional Osaka company. Her manager introduces her: <b>こちらは マリアさんです</b>, “this is Maria”.', run: function (a) {
        wkCheck(a, 0);
        wkSc(a, { head: ['こちらは 〜さんです', '', 'kochira wa … -san desu', 'this is …'], r: ['こちらは マリアさんです。', 'kochira wa Maria-san desu.', 'This is Maria.'], show: 'mgr ck', noR: true,
          ph: phrase('こちらは マリアさんです', [['こちら', 'this person (polite)'], ['は', 'topic'], ['マリアさん', 'Maria (others use さん)'], ['です', 'is']]) });
      }, wait: 4200 },
      { line: wkAt('# Your self', 'はじめまして', '〜と もうします'), say: 'She opens with <b>はじめまして</b>. At work, <b>〜と もうします</b> is a humble “my name is”; 〜です is also fine.', run: function (a) {
        wkCheck(a, 2);
        wkSc(a, { head: ['〜と もうします', '', 'to mōshimasu', 'my name is … (humble)'], l: ['はじめまして。マリア・ロペスと もうします。', 'hajimemashite. Maria Ropesu to mōshimasu.', 'Nice to meet you. My name is Maria Lopez.'], show: 'mgr ck', noR: true, ml: 'hap',
          ph: phrase('〜と もうします', [['と', 'quoting the name'], ['もうします', 'am called (humble)']], 'Use your own name without さん.') });
      }, wait: 4400 },
      { line: wkAt('〜から きました', '〜の しごとを'), say: 'Where she is from and what she does: <b>ブラジルから きました</b>. <b>システムの しごとを しています</b>, “I work on systems”.', run: function (a) {
        wkCheck(a, 4);
        wkSc(a, { head: ['〜の しごとを しています', '', 'no shigoto o shite imasu', 'I work in …'], l: ['ブラジルから きました。システムの しごとを しています。', 'Burajiru kara kimashita. shisutemu no shigoto o shite imasu.', 'I came from Brazil. I work on systems.'], show: 'mgr ck', noR: true, ml: 'hap',
          ph: phrase('しごとを しています', [['〜の しごと', 'work in …'], ['を', 'object'], ['しています', 'am doing (ongoing)']]) });
      }, wait: 4400 },
      { line: wkAt('にほんごは まだ'), say: 'A <b>modest line</b> is welcome: <b>にほんごは まだ すこしです</b>, “my Japanese is still a little”. Colleagues usually smile and encourage.', run: function (a) {
        wkCheck(a, 5);
        wkSc(a, { head: ['まだ すこしです', '', 'mada sukoshi desu', 'still only a little'], l: [R('日本語', 'にほんご') + 'は まだ すこしです。', 'nihongo wa mada sukoshi desu.', 'My Japanese is still a little.'], show: 'mgr ck', noR: true,
          ph: phrase('にほんごは まだ すこしです', [['にほんご', 'Japanese'], ['まだ', 'still'], ['すこし', 'a little']]) });
      }, wait: 4200 },
      { line: wkAt('どうぞ よろしく'), say: 'Close with <b>どうぞ よろしく おねがいします</b> and a bow. どうぞ makes it a little more formal.', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: ['どうぞ よろしく おねがいします', '', 'dōzo yoroshiku onegai shimasu', 'I look forward to working with you'], l: ['どうぞ よろしく おねがいします。', 'dōzo yoroshiku onegai shimasu.', 'I look forward to working with you.'], show: 'mgr ck', noR: true, ml: 'hap', bow: 'fl',
          ph: phrase('どうぞ よろしく おねがいします', [['どうぞ', 'please (formal)'], ['よろしく', 'kindly, favourably'], ['おねがいします', 'I ask']]) });
      }, wait: 4200 },
      { line: wkAt('# After', 'Colleagues answer', 'しゅみは'), say: 'A teammate answers <b>よろしく おねがいします</b> and makes small talk: <b>しゅみは なんですか</b>, what are your hobbies?', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: ['しゅみは なんですか', '', 'shumi wa nan desu ka?', 'what are your hobbies?'], l: ['サッカーです。', 'sakkā desu.', 'Football.'], r: ['よろしく おねがいします。しゅみは なんですか。', 'yoroshiku onegai shimasu. shumi wa nan desu ka?', 'Nice to meet you. What are your hobbies?'], show: 'ck', ml: 'hap', mr: 'hap',
          ph: phrase('しゅみは なんですか', [['しゅみ', 'hobby'], ['は', 'topic'], ['なん', 'what'], ['ですか', 'is …?']]) });
      }, wait: 4200 },
      { line: wkAt('# Business cards', 'Give and take'), say: 'Business cards (<b>めいし</b>) are given and taken with <b>both hands</b>. Read the card, then keep it on the table, not in your pocket.', run: function (a) {
        wkSc(a, { head: [R('名刺', 'めいし'), 'めいし', 'meishi', 'business card'], l: ['マリア・ロペスです。どうぞ。', 'Maria Ropesu desu. dōzo.', 'I’m Maria Lopez. Here you are.'], r: ['ちょうだいします。', 'chōdai shimasu.', 'Thank you, I accept it. (humble)'], show: 'card', bow: 'fr',
          ph: phrase('めいし', [['どうぞ', 'here you are'], ['ちょうだいします', 'I humbly receive']], 'Stand up, face the person, and pass the card text-side towards them.') });
      }, wait: 4400 },
      { line: wkAt('# Your self', 'はじめまして', '〜から', 'どうぞ よろしく'), say: 'The whole introduction is six short lines. Practise it until you can say it <b>without reading</b>; it is the first thing every new colleague hears.', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: [R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', 'six parts'], show: 'ck mgr', noR: true, ml: 'hap',
          ph: phrase('practise aloud', [['はじめまして', ''], ['〜と もうします', ''], ['〜から きました', ''], ['よろしく…', '']]) });
      }, wait: 4000 },
      { line: wkAt('# Your self'), say: 'Six parts and a bow: <b>greeting, name, from, job, a modest line, よろしく</b>. Short and clear beats long and perfect.', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: [R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', 'self-introduction at work'], show: 'ck', noR: true, moral: true, ml: 'hap', bow: 'fl' });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-shopping': {
      facts: [['これ・それ・あれ', 'this (near me) · that (near you) · that over there'], ['この・その・あの + N', 'The same, before a noun'],
        ['いくらですか', 'How much is it?'], ['〜を ください', 'Please give me …'], ['ぜんぶで', 'In total']],
      pitfalls: ['Using これ for something near the other person: use それ.', 'Saying あれ ペン: before a noun it is あの ペン.',
        'Answering いらっしゃいませ with the same phrase: staff say it; customers just nod.'],
      uses: ['Convenience stores, markets and station kiosks.', 'Asking the price of anything without knowing its name: これは いくらですか.'],
      interview: [{ q: 'Order three of the item the clerk is holding.', a: 'それを みっつ ください。 (それ: it is near the clerk; みっつ: three things.)' }]
    },
    'n5-directions': {
      facts: [['〜は どこですか', 'Where is …?'], ['まっすぐ', 'Straight on'], ['みぎ・ひだり', 'Right · left'], ['〜を まがってください', 'Please turn at …'],
        ['あるいて 〜ふん', '… minutes on foot']],
      pitfalls: ['Confusing みぎ (right) and ひだり (left): repeat back to check.', 'Using に for the road you walk along: it is この みちを.',
        'Forgetting ました in thanks after help: ありがとうございました.'],
      uses: ['Finding a station exit, a post office or a hotel.', 'Understanding directions from station staff.'],
      interview: [{ q: 'Ask where the station is and whether it is far.', a: 'すみません。えきは どこですか。ここから とおいですか。' }]
    },
    'n5-restaurant': {
      facts: [['なんめいさまですか', 'How many people? (polite)'], ['〜を おねがいします', 'I’d like … (ordering)'], ['いただきます', 'Said before eating'],
        ['ごちそうさまでした', 'Said after eating'], ['おかいけい', 'The bill']],
      pitfalls: ['Answering なんめいさま with ふたつ: people take ふたり.', 'Waiting silently for the waiter: call with すみません.',
        'Leaving a tip: tipping is not customary in Japan.'],
      uses: ['Ordering at cafés, family restaurants and izakaya.', 'Eating with Japanese colleagues or a host family.'],
      interview: [{ q: 'Order two coffees and one salad.', a: 'コーヒーを ふたつと サラダを ひとつ おねがいします。' }]
    },
    'n5-work-intro': {
      facts: [['こちらは 〜さんです', 'This is … (introducing someone)'], ['〜と もうします', 'My name is … (humble)'], ['〜の しごとを しています', 'I work in …'],
        ['どうぞ よろしく おねがいします', 'Formal closing of an introduction'], ['名刺 めいし', 'Business card, given with both hands']],
      pitfalls: ['Adding さん to your own name.', 'Making it long: six short lines are better than a speech.',
        'Putting a received business card straight into a pocket: keep it on the table during the meeting.'],
      uses: ['First day at a Japanese company or a new team.', 'Meeting a client or joining a meetup.'],
      interview: [{ q: 'Introduce yourself in under 20 seconds at a new office.', a: 'はじめまして。〜と もうします。〜から きました。〜の しごとを しています。どうぞ よろしく おねがいします。' }]
    }
  });
})();

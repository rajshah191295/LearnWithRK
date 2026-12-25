/* JLPT N5 (original) track — Foundations (level 'core'): hiragana, katakana, special sounds,
 * です/ます sentences and a self-introduction.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is shown with furigana (<ruby>) on kanji, a kana or Hepburn reading and an English meaning.
 * Every example word and sentence is original, written for this track. Unofficial practice; not JLPT material.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: shared tjlptn5- styles + core lesson styles (tjlptn5-c-) in core.css. */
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

  /* ======================= 1. Hiragana: rows and dakuten ======================= */
  var hgCode = [
    '# ひらがな hiragana · 46 basic sounds',
    'Five vowels: あ a · い i · う u · え e · お o',
    'Every other kana = consonant + vowel',
    'か row: か ki く け こ (k + vowel)',
    '',
    '# Sounds that break the pattern',
    'し shi · ち chi · つ tsu · ふ fu',
    'や row has 3 kana: や ゆ よ',
    'わ row: わ and を (を is read “o”)',
    'ん n stands alone: the only consonant-only kana',
    '',
    '# Two marks change the sound',
    '゛ dakuten: か→が  さ→ざ  た→だ  は→ば',
    '゜ handakuten: は→ぱ (only the は row)',
    'じ and ぢ both sound “ji”; ず and づ both “zu”',
    '',
    '# Read a word',
    'さくら sakura · ねこ neko',
    'Read left to right, one kana = one beat'
  ];
  var hgAt = finder(hgCode, 'n5-hiragana');
  /* the 11 columns: [row name, kana a i u e o ('' = no kana), romaji] */
  var HG = [
    ['あ', ['あ', 'い', 'う', 'え', 'お'], ['a', 'i', 'u', 'e', 'o']],
    ['か', ['か', 'き', 'く', 'け', 'こ'], ['ka', 'ki', 'ku', 'ke', 'ko']],
    ['さ', ['さ', 'し', 'す', 'せ', 'そ'], ['sa', 'shi', 'su', 'se', 'so']],
    ['た', ['た', 'ち', 'つ', 'て', 'と'], ['ta', 'chi', 'tsu', 'te', 'to']],
    ['な', ['な', 'に', 'ぬ', 'ね', 'の'], ['na', 'ni', 'nu', 'ne', 'no']],
    ['は', ['は', 'ひ', 'ふ', 'へ', 'ほ'], ['ha', 'hi', 'fu', 'he', 'ho']],
    ['ま', ['ま', 'み', 'む', 'め', 'も'], ['ma', 'mi', 'mu', 'me', 'mo']],
    ['や', ['や', '', 'ゆ', '', 'よ'], ['ya', '', 'yu', '', 'yo']],
    ['ら', ['ら', 'り', 'る', 'れ', 'ろ'], ['ra', 'ri', 'ru', 're', 'ro']],
    ['わ', ['わ', '', '', '', 'を'], ['wa', '', '', '', 'o']],
    ['ん', ['ん', '', '', '', ''], ['n', '', '', '', '']]
  ];
  /* voiced versions by column index */
  var HG_DAK = {
    1: [['が', 'ぎ', 'ぐ', 'げ', 'ご'], ['ga', 'gi', 'gu', 'ge', 'go']],
    2: [['ざ', 'じ', 'ず', 'ぜ', 'ぞ'], ['za', 'ji', 'zu', 'ze', 'zo']],
    3: [['だ', 'ぢ', 'づ', 'で', 'ど'], ['da', 'ji', 'zu', 'de', 'do']],
    5: [['ば', 'び', 'ぶ', 'べ', 'ぼ'], ['ba', 'bi', 'bu', 'be', 'bo']]
  };
  var HG_HAN = { 5: [['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'], ['pa', 'pi', 'pu', 'pe', 'po']] };
  var hgCount = 0;
  HG.forEach(function (c) { c[1].forEach(function (k, v) { if (k) { hgCount++; if (!c[2][v]) throw new Error('n5-hiragana: romaji'); } }); });
  if (hgCount !== 46) throw new Error('n5-hiragana: expected 46 basic kana, got ' + hgCount);
  /* the two words spelled from the chart: [column, vowel] per kana */
  var HG_W = [
    { cells: [[2, 0], [1, 2], [8, 0]], s: ['さくら', '', 'sakura', 'cherry blossom'] },
    { cells: [[4, 3], [1, 4]], s: ['ねこ', '', 'neko', 'cat'] }
  ];
  HG_W.forEach(function (w) {
    var spelt = w.cells.map(function (c) { return HG[c[0]][1][c[1]]; }).join('');
    if (spelt !== w.s[0]) throw new Error('n5-hiragana: word ' + w.s[0] + ' spelt ' + spelt);
  });
  var hgId = function (c, v) { return 'tjlptn5-c-1-t' + c + '-' + v; };
  var HG_ALL = ['tjlptn5-c-1-st', 'tjlptn5-c-1-gr', 'tjlptn5-c-1-mk', 'tjlptn5-c-1-wd', 'tjlptn5-c-1-moral'];
  /* paint the chart: o.vo = {col: 'dak' | 'han'}, o.cols = lit columns, o.warn = ['c-v'] amber cells, o.lit = ['c-v'] lit cells */
  var hgPaint = function (a, o) {
    var cols = o.cols || [], warn = o.warn || [], lit = o.lit || [];
    var anyLit = cols.length || lit.length;
    HG.forEach(function (c, ci) {
      var src = o.vo && o.vo[ci] === 'dak' ? HG_DAK[ci] : o.vo && o.vo[ci] === 'han' ? HG_HAN[ci] : [c[1], c[2]];
      c[1].forEach(function (k, v) {
        if (!k) return;
        var id = hgId(ci, v), key = ci + '-' + v;
        a.text(id, '<b>' + src[0][v] + '</b><small>' + src[1][v] + '</small>');
        a.rm(id, 'tjlptn5-on tjlptn5-dim');
        var on = cols.indexOf(ci) >= 0 || lit.indexOf(key) >= 0;
        tone(a, id, warn.indexOf(key) >= 0 ? 'amber' : on ? (o.vo && o.vo[ci] ? (o.vo[ci] === 'han' ? 'purple' : 'green') : 'blue') : 'gray');
        if (on) a.add(id, 'tjlptn5-on'); else if (anyLit) a.add(id, 'tjlptn5-dim');
      });
    });
  };
  var hgGridHtml = '<div class="tjlptn5-c-gr">' + HG.map(function (c, ci) {
    return '<div class="tjlptn5-c-col"><i>' + c[0] + '</i>' + c[1].map(function (k, v) {
      return k ? '<div class="tjlptn5-tile gray" id="' + hgId(ci, v) + '"><b>' + k + '</b><small>' + c[2][v] + '</small></div>' : '<div class="tjlptn5-c-emp"></div>';
    }).join('') + '</div>';
  }).join('') + '</div>';
  S.push({
    level: 'core', id: 'n5-hiragana', title: 'Hiragana: The Rows and the Two Marks', pillar: 'Writing', file: 'n5-hiragana.md',
    tag: 'All 46 basic hiragana sit in one chart: <b>five vowels</b>, then <b>consonant + vowel</b> rows, and two small marks that add more sounds.',
    code: hgCode.join('\n'),
    html: strip('tjlptn5-c-1-st') +
      I('tjlptn5-c-1-gr', 20, 58, hgGridHtml, { w: 760, cls: 'card gray tjlptn5-c-chart hidden' }) +
      I('tjlptn5-c-1-mk', 20, 364, '', { w: 760, cls: 'tjlptn5-c-mk hidden' }) +
      I('tjlptn5-c-1-wd', 20, 360, '<div class="tjlptn5-c-words">' + HG_W.map(function (w) { return '<div>' + J(w.s) + '</div>'; }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      moral('tjlptn5-c-1-moral', 'Learn the five vowels, then each row is one consonant on the same five'),
    steps: [
      { line: hgAt('# ひらがな', 'Five vowels'), say: 'Japanese has only <b>five vowels</b>: あ a, い i, う u, え e, お o. They make the first column of the chart.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['あいうえお', '', 'a i u e o', 'the five vowels']));
        hgPaint(a, { cols: [0] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3600 },
      { line: hgAt('Every other kana', 'か row'), say: 'Every other kana is <b>a consonant + one of those vowels</b>. The か row is k + a i u e o: ka ki ku ke ko.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['かきくけこ', '', 'ka ki ku ke ko', 'k + the five vowels']));
        hgPaint(a, { cols: [0, 1] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3600 },
      { line: hgAt('し shi'), say: 'A few kana bend the pattern: <b>し shi</b>, <b>ち chi</b> and <b>つ tsu</b> (not si, ti, tu). Say them the way they are written in romaji.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['し・ち・つ', '', 'shi · chi · tsu', 'the odd ones in the さ and た rows']));
        hgPaint(a, { cols: [2, 3], warn: ['2-1', '3-1', '3-2'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3800 },
      { line: hgAt('し shi'), say: 'The な, は and ま rows are regular, except <b>ふ fu</b>: a soft sound between “f” and “h”, made with the lips, not the teeth.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['な・は・ま', '', 'na · ha · ma rows', 'ふ is read fu']));
        hgPaint(a, { cols: [4, 5, 6], warn: ['5-2'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3800 },
      { line: hgAt('や row', 'わ row', 'ん n stands'), say: 'The や row has only <b>three</b> kana and the わ row only two. <b>を</b> is read “o”, and <b>ん</b> is the one kana with no vowel.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['や・ら・わ・ん', '', 'ya · ra · wa · n', 'short rows and ん']));
        hgPaint(a, { cols: [7, 8, 9, 10], warn: ['9-4', '10-0'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 4000 },
      { line: hgAt('# Two marks', '゛ dakuten', 'じ and ぢ'), say: 'Two small strokes <b>゛</b> (dakuten) make a sound voiced: <b>k→g, s→z, t→d, h→b</b>. ぢ and づ sound like じ and ず and are rare.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['か → が', '', 'ka → ga', 'dakuten ゛ adds voice']));
        a.text('tjlptn5-c-1-mk', '<div class="tjlptn5-chips"><span class="chip green"><b>゛</b> dakuten</span><span class="chip green">k → g</span><span class="chip green">s → z</span><span class="chip green">t → d</span><span class="chip green">h → b</span></div>');
        hgPaint(a, { vo: { 1: 'dak', 2: 'dak', 3: 'dak', 5: 'dak' }, cols: [1, 2, 3, 5], warn: ['3-1', '3-2'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-mk');
      }, wait: 4200 },
      { line: hgAt('゜ handakuten'), say: 'A small circle <b>゜</b> (handakuten) works on the は row only: <b>は→ぱ pa</b>. So one row gives three sounds: ha, ba and pa.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['は → ば → ぱ', '', 'ha → ba → pa', 'three sounds from one row']));
        a.text('tjlptn5-c-1-mk', '<div class="tjlptn5-chips"><span class="chip">は ha</span><span class="chip green"><b>゛</b> ば ba</span><span class="chip purple"><b>゜</b> ぱ pa</span></div>');
        hgPaint(a, { vo: { 5: 'han' }, cols: [5] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-mk');
      }, wait: 3800 },
      { line: hgAt('# Read a word', 'さくら', 'Read left'), say: 'Now read: pick each kana off the chart. <b>さ・く・ら</b> is sakura, and <b>ね・こ</b> is neko. One kana is one beat.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['よんでみよう', '', 'yonde miyō', 'let’s read']));
        var lit = [];
        HG_W.forEach(function (w) { w.cells.forEach(function (c) { lit.push(c[0] + '-' + c[1]); }); });
        hgPaint(a, { lit: lit });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-wd');
        lit.forEach(function (k, n) { a.later(300 + n * 350, function () { var p = k.split('-'); a.flash(hgId(+p[0], +p[1])); }); });
      }, wait: 4200 },
      { line: hgAt('# ひらがな', 'Every other kana'), say: 'The whole chart is one idea repeated: <b>five vowels</b>, then one consonant at a time. Learn it row by row, not kana by kana.', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['ごじゅうおん', '', 'gojūon', 'the “fifty sounds” chart']));
        hgPaint(a, {});
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Katakana for loanwords ======================= */
  var kkCode = [
    '# カタカナ katakana · same sounds, new shapes',
    'ア イ ウ エ オ = あ い う え お',
    '',
    '# Used for',
    '- loanwords: テレビ terebi (TV)',
    '- foreign names: エマ Ema',
    '- sound words and emphasis: ドキドキ',
    '',
    '# Making a loanword',
    'English sounds → nearest Japanese beats',
    'Add a vowel after a lone consonant: milk → ミルク',
    'l and r both become the ラ row',
    'Long sound = ー (a dash): ケーキ kēki',
    '',
    '# Look-alikes',
    'シ shi / ツ tsu · ソ so / ン n',
    'シ ン: strokes rise from the bottom-left',
    'ツ ソ: strokes fall from the top',
    '',
    '# Practice',
    'Read a café menu, write your own name'
  ];
  var kkAt = finder(kkCode, 'n5-katakana');
  var KK_P = [['ア', 'あ', 'a'], ['イ', 'い', 'i'], ['ウ', 'う', 'u'], ['エ', 'え', 'e'], ['オ', 'お', 'o'],
    ['カ', 'か', 'ka'], ['キ', 'き', 'ki'], ['ク', 'く', 'ku'], ['ケ', 'け', 'ke'], ['コ', 'こ', 'ko']];
  /* loanword builds: English, kana beats, romaji beats, amber beats (index), meaning, note */
  var KK_B = {
    taxi: { en: 'taxi', k: ['タ', 'ク', 'シ', 'ー'], r: ['ta', 'ku', 'shi', '—'], amb: [], s: ['タクシー', '', 'takushī', 'taxi'], n: 'x = k + s → ク + シ' },
    milk: { en: 'milk', k: ['ミ', 'ル', 'ク'], r: ['mi', 'ru', 'ku'], amb: [1, 2], s: ['ミルク', '', 'miruku', 'milk'], n: 'l → ル (r sound) · a vowel u after the k' },
    cake: { en: 'cake', k: ['ケ', 'ー', 'キ'], r: ['ke', '—', 'ki'], amb: [1], s: ['ケーキ', '', 'kēki', 'cake'], n: 'ー stretches the vowel before it' },
    tom: { en: 'Tom', k: ['ト', 'ム'], r: ['to', 'mu'], amb: [1], s: ['トム', '', 'Tomu', 'Tom (a name)'], n: 'final m → ム mu' }
  };
  Object.keys(KK_B).forEach(function (k) { var b = KK_B[k]; checkS(b.s.map(function (v) { return v || '-'; }), 'n5-katakana'); if (b.k.join('') !== b.s[0] || b.k.length !== b.r.length || b.k.length > 5) throw new Error('n5-katakana: build ' + k); });
  var KK_USE = [
    ['loanwords', ['テレビ', '', 'terebi', 'TV'], 'blue'],
    ['foreign names', ['エマ', '', 'Ema', 'Emma'], 'green'],
    ['sound words', ['ドキドキ', '', 'dokidoki', 'heart pounding'], 'amber']
  ];
  var KK_L = [['シ', 'shi', 'rises ↗'], ['ツ', 'tsu', 'falls ↓'], ['ソ', 'so', 'falls ↓'], ['ン', 'n', 'rises ↗']];
  var KK_M = [['カレー', 'karē', 'curry', 500], ['パン', 'pan', 'bread', 200], ['コーラ', 'kōra', 'cola', 150]];
  var KK_ALL = ['tjlptn5-c-2-st', 'tjlptn5-c-2-pr', 'tjlptn5-c-2-u0', 'tjlptn5-c-2-u1', 'tjlptn5-c-2-u2', 'tjlptn5-c-2-bl', 'tjlptn5-c-2-lk',
    'tjlptn5-c-2-mn', 'tjlptn5-c-2-kai', 'tjlptn5-c-2-bu', 'tjlptn5-c-2-moral'];
  var kkPairs = function (a, lit) {
    KK_P.forEach(function (p, k) {
      var id = 'tjlptn5-c-2-p' + k;
      a.rm(id, 'tjlptn5-on tjlptn5-dim');
      a.add(id, lit.indexOf(k) >= 0 ? 'tjlptn5-on' : 'tjlptn5-dim');
    });
  };
  /* the loanword builder: English word, arrow, kana beats, result */
  var kkBuild = function (a, key) {
    var b = KK_B[key];
    a.text('tjlptn5-c-2-en', '<small>English</small><b>' + b.en + '</b>');
    for (var k = 0; k < 5; k++) {
      var id = 'tjlptn5-c-2-k' + k;
      if (k < b.k.length) {
        a.text(id, '<b>' + b.k[k] + '</b><small>' + b.r[k] + '</small>');
        tone(a, id, b.amb.indexOf(k) >= 0 ? 'amber' : 'blue');
        a.rm(id, 'tjlptn5-c-off');
      } else { a.text(id, ''); a.add(id, 'tjlptn5-c-off'); }
    }
    a.text('tjlptn5-c-2-res', J(b.s));
    a.text('tjlptn5-c-2-nt', b.n);
    for (var j = 0; j < b.k.length; j++) (function (j) { a.later(250 + j * 300, function () { a.flash('tjlptn5-c-2-k' + j); }); })(j);
  };
  S.push({
    level: 'core', id: 'n5-katakana', title: 'Katakana for Loanwords and Names', pillar: 'Writing', file: 'n5-katakana.md',
    tag: 'Katakana spells the <b>same sounds</b> as hiragana with sharper shapes. You meet it in <b>loanwords</b>, foreign names and menus.',
    code: kkCode.join('\n'),
    html: strip('tjlptn5-c-2-st') +
      I('tjlptn5-c-2-pr', 20, 60, '<div class="tjlptn5-tiles tjlptn5-c-pairs">' + KK_P.map(function (p, k) {
        return '<div class="tjlptn5-tile blue" id="tjlptn5-c-2-p' + k + '"><b>' + p[0] + '</b><small>' + p[1] + ' · ' + p[2] + '</small></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      KK_USE.map(function (u, k) {
        return I('tjlptn5-c-2-u' + k, 20 + k * 256, 150, '<div class="hd">' + u[0] + '</div>' + J(u[1]), { w: 240, cls: 'card ' + u[2] + ' tjlptn5-c-use hidden' });
      }).join('') +
      I('tjlptn5-c-2-bl', 20, 150, '<div class="tjlptn5-c-build">' +
        '<div class="tjlptn5-c-en" id="tjlptn5-c-2-en"></div><div class="tjlptn5-c-arw">→</div>' +
        '<div class="tjlptn5-c-beats">' + [0, 1, 2, 3, 4].map(function (k) { return '<div class="tjlptn5-tile blue" id="tjlptn5-c-2-k' + k + '"></div>'; }).join('') + '</div>' +
        '<div class="tjlptn5-c-arw">=</div><div class="tjlptn5-c-res" id="tjlptn5-c-2-res"></div></div>' +
        '<div class="tjlptn5-note" id="tjlptn5-c-2-nt"></div>', { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn5-c-2-lk', 20, 150, '<div class="hd">look-alikes · watch the stroke direction</div><div class="tjlptn5-c-look">' + KK_L.map(function (l, k) {
        return '<div class="tjlptn5-tile ' + (k === 0 || k === 3 ? 'green' : 'amber') + '"><b>' + l[0] + '</b><small>' + l[1] + '</small><i>' + l[2] + '</i></div>';
      }).join('') + '</div><div class="tjlptn5-note"><b>シ</b> and <b>ン</b>: short strokes sit at the left and the long stroke sweeps <b>up</b>. <b>ツ</b> and <b>ソ</b>: short strokes on top, the long stroke sweeps <b>down</b>.</div>', { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn5-c-2-mn', 400, 150, '<div class="hd">Café Hoshi · menu</div>' + KK_M.map(function (m, k) {
        return '<div class="tjlptn5-li tjlptn5-c-mi" id="tjlptn5-c-2-m' + k + '"><span class="tjlptn5-jp">' + m[0] + '</span><span><small class="tjlptn5-ro">' + m[1] + '</small> · ' + m[2] + '</span><b>' + m[3] + '円</b></div>';
      }).join(''), { w: 360, cls: 'card amber hidden' }) +
      fig('tjlptn5-c-2-kai', 60, 300, 'Kai', 'learner', 'blue') +
      bub('tjlptn5-c-2-bu', 40, 180, 320, 'bl', 'blue') +
      moral('tjlptn5-c-2-moral', 'Katakana = the same sounds in new shapes; sound loanwords out beat by beat'),
    steps: [
      { line: kkAt('# カタカナ', 'ア イ ウ'), say: 'Every hiragana has a <b>katakana twin</b> with the same sound. ア is a, カ is ka: you already know the sounds, only the shapes are new.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['カタカナ', '', 'katakana', 'the second kana set']));
        kkPairs(a, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr');
        KK_P.forEach(function (p, k) { a.later(150 + k * 120, function () { a.flash('tjlptn5-c-2-p' + k); }); });
      }, wait: 3800 },
      { line: kkAt('# Used for', '- loanwords', '- foreign names', '- sound words'), say: 'Katakana marks words that come <b>from outside Japanese</b>: loanwords like テレビ, foreign names, and sound words written for effect.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['どこでつかう？', '', 'doko de tsukau?', 'where is it used?']));
        kkPairs(a, []);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-u0 tjlptn5-c-2-u1 tjlptn5-c-2-u2');
      }, wait: 3800 },
      { line: kkAt('# Making a loanword', 'English sounds'), say: 'A loanword is the English sound <b>rebuilt from Japanese beats</b>. “Taxi” becomes タ・ク・シ・ー: x splits into k + s, and the end is stretched.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['がいらいご', '', 'gairaigo', 'loanwords']));
        kkBuild(a, 'taxi');
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 4000 },
      { line: kkAt('Add a vowel', 'l and r'), say: 'Japanese beats end in a vowel, so a lone consonant gets one: milk → <b>ミ・ル・ク</b>. And English l and r both land on the <b>ラ row</b>.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['ミルク', '', 'miruku', 'milk']));
        kkBuild(a, 'milk');
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 4200 },
      { line: kkAt('Long sound = ー'), say: 'A long vowel in katakana is a <b>dash ー</b>. It takes a full beat: ケーキ kēki has three beats.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['ー', '', 'chōon', 'the long-sound mark']));
        kkBuild(a, 'cake');
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 3800 },
      { line: kkAt('# Look-alikes', 'シ shi / ツ', 'シ ン:', 'ツ ソ:'), say: 'Two pairs trip everyone: <b>シ shi / ツ tsu</b> and <b>ソ so / ン n</b>. Watch which way the long stroke goes.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['シ・ツ・ソ・ン', '', 'shi · tsu · so · n', 'look-alikes']));
        kkPairs(a, []);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-lk');
        a.flash('tjlptn5-c-2-lk');
      }, wait: 4200 },
      { line: kkAt('# Practice', 'Read a café'), say: 'Kai reads a café menu. Every item is katakana: <b>カレー</b> karē, <b>パン</b> pan, <b>コーラ</b> kōra. Sound each one out beat by beat.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['メニューをよむ', '', 'menyū o yomu', 'reading a menu']));
        a.text('tjlptn5-c-2-bu', J(['カレーと コーラ！', '', 'karē to kōra!', 'Curry and a cola!']));
        mood(a, 'tjlptn5-c-2-kai', 'hap');
        KK_M.forEach(function (m, k) { a.rm('tjlptn5-c-2-m' + k, 'tjlptn5-on'); if (k !== 1) a.add('tjlptn5-c-2-m' + k, 'tjlptn5-on'); });
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-mn tjlptn5-c-2-kai tjlptn5-c-2-bu');
      }, wait: 4200 },
      { line: kkAt('# Practice', 'write your own name'), say: 'Your own name goes in katakana too. “Tom” has a final m, so it gets a vowel: <b>ト・ム</b> Tomu.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['なまえ', '', 'namae', 'your name']));
        kkBuild(a, 'tom');
        kkPairs(a, []);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 3800 },
      { line: kkAt('# Making a loanword', 'English sounds'), say: 'Katakana is not a new language: it is the <b>same 46 sounds</b>. Say the word, split it into beats, write each beat.', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['カタカナ', '', 'katakana', 'same sounds, new shapes']));
        kkPairs(a, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-u0 tjlptn5-c-2-u1 tjlptn5-c-2-u2 tjlptn5-c-2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Long vowels, small っ and small ゃゅょ ======================= */
  var snCode = [
    '# Beats (mora) · 拍 haku',
    'Every kana is one beat of the same length',
    '',
    '# Small っ · a held beat',
    'きて kite (2 beats) · きって kitte (3 beats)',
    'っ doubles the next consonant: a short pause',
    '',
    '# Long vowels · one extra beat',
    'おばさん aunt · おばあさん grandmother',
    'Rules: ああ · いい · うう · えい/ええ · おう/おお',
    'Katakana uses ー: ビル building · ビール beer',
    '',
    '# Small ゃ ゅ ょ · two kana, one beat',
    'き + ゃ = きゃ kya (one beat)',
    'びよういん beauty salon · びょういん hospital',
    '',
    '# Count the beats',
    'とうきょう = と・う・きょ・う (4)',
    'Wrong beat count = a different word'
  ];
  var snAt = finder(snCode, 'n5-sounds');
  /* beat types: n normal, t small っ, l long, y small ゃゅょ */
  var SN_W = {
    kite: { b: ['き', 'て'], r: ['ki', 'te'], t: 'nn', s: ['きて', '', 'kite', 'come (please)'] },
    kitte: { b: ['き', 'っ', 'て'], r: ['ki', '(t)', 'te'], t: 'ntn', s: [R('切手', 'きって'), 'きって', 'kitte', 'postage stamp'] },
    oba: { b: ['お', 'ば', 'さ', 'ん'], r: ['o', 'ba', 'sa', 'n'], t: 'nnnn', s: ['おばさん', '', 'obasan', 'aunt'] },
    obaa: { b: ['お', 'ば', 'あ', 'さ', 'ん'], r: ['o', 'ba', 'a', 'sa', 'n'], t: 'nnlnn', s: ['おばあさん', '', 'obāsan', 'grandmother'] },
    biru: { b: ['ビ', 'ル'], r: ['bi', 'ru'], t: 'nn', s: ['ビル', '', 'biru', 'building'] },
    biiru: { b: ['ビ', 'ー', 'ル'], r: ['bi', '—', 'ru'], t: 'nln', s: ['ビール', '', 'bīru', 'beer'] },
    biyo: { b: ['び', 'よ', 'う', 'い', 'ん'], r: ['bi', 'yo', 'u', 'i', 'n'], t: 'nnlnn', s: [R('美容院', 'びよういん'), 'びよういん', 'biyōin', 'beauty salon'] },
    byo: { b: ['びょ', 'う', 'い', 'ん'], r: ['byo', 'u', 'i', 'n'], t: 'ylnn', s: [R('病院', 'びょういん'), 'びょういん', 'byōin', 'hospital'] },
    tokyo: { b: ['と', 'う', 'きょ', 'う'], r: ['to', 'u', 'kyo', 'u'], t: 'nlyl', s: [R('東京', 'とうきょう'), 'とうきょう', 'tōkyō', 'Tokyo'] },
    chotto: { b: ['ちょ', 'っ', 'と'], r: ['cho', '(t)', 'to'], t: 'ytn', s: ['ちょっと', '', 'chotto', 'a little'] }
  };
  Object.keys(SN_W).forEach(function (k) {
    var w = SN_W[k], kana = w.s[1] || w.s[0];
    checkS(w.s.map(function (v) { return v || '-'; }), 'n5-sounds');
    if (w.b.length !== w.r.length || w.b.length !== w.t.length || w.b.length > 6) throw new Error('n5-sounds: beats ' + k);
    if (k !== 'biiru' && w.b.join('') !== kana) throw new Error('n5-sounds: beats do not spell ' + k);
  });
  if (SN_W.kitte.b.length - SN_W.kite.b.length !== 1 || SN_W.obaa.b.length - SN_W.oba.b.length !== 1) throw new Error('n5-sounds: pair beat counts');
  var SN_TONE = { n: 'gray', t: 'amber', l: 'blue', y: 'purple' };
  var SN_RULES = [
    ['a + あ', 'おかあさん', 'okāsan', 'mother'],
    ['i + い', 'おにいさん', 'onīsan', 'older brother'],
    ['u + う', 'くうき', 'kūki', 'air'],
    ['e + い (said ē)', 'せんせい', 'sensei', 'teacher'],
    ['o + う (said ō)', 'おとうさん', 'otōsan', 'father']
  ];
  var SN_ALL = ['tjlptn5-c-3-st', 'tjlptn5-c-3-ra', 'tjlptn5-c-3-rb', 'tjlptn5-c-3-tb', 'tjlptn5-c-3-lg', 'tjlptn5-c-3-moral'];
  /* fill a beat row: row 'a' or 'b' */
  var snRow = function (a, row, key, verdict) {
    var w = SN_W[key], base = 'tjlptn5-c-3-r' + row;
    a.text(base + '-w', J(w.s));
    for (var k = 0; k < 6; k++) {
      var id = base + '-b' + k;
      if (k < w.b.length) {
        a.text(id, '<b>' + w.b[k] + '</b><small>' + w.r[k] + '</small>');
        tone(a, id, SN_TONE[w.t[k]]);
        a.rm(id, 'tjlptn5-c-off');
      } else { a.text(id, ''); tone(a, id, 'gray'); a.add(id, 'tjlptn5-c-off'); }
    }
    a.text(base + '-n', '<b>' + w.b.length + '</b> beats' + (verdict ? ' · ' + verdict : ''));
    for (var j = 0; j < w.b.length; j++) (function (j) { a.later(200 + j * 260, function () { a.flash(base + '-b' + j); }); })(j);
  };
  var snRowHtml = function (row, y) {
    var base = 'tjlptn5-c-3-r' + row;
    return I(base, 20, y, '<div class="tjlptn5-c-brow"><div class="tjlptn5-c-bw" id="' + base + '-w"></div><div class="tjlptn5-c-beats tjlptn5-c-b6">' +
      [0, 1, 2, 3, 4, 5].map(function (k) { return '<div class="tjlptn5-tile gray" id="' + base + '-b' + k + '"></div>'; }).join('') +
      '</div><div class="tjlptn5-c-cnt" id="' + base + '-n"></div></div>', { w: 760, cls: 'card gray hidden' });
  };
  var snPair = function (a, ka, kb, head, vb) {
    a.text('tjlptn5-c-3-st', J(head));
    snRow(a, 'a', ka); snRow(a, 'b', kb, vb);
    paint(a, SN_ALL, 'tjlptn5-c-3-st tjlptn5-c-3-ra tjlptn5-c-3-rb tjlptn5-c-3-lg');
  };
  S.push({
    level: 'core', id: 'n5-sounds', title: 'Long Vowels, Small っ and Small ゃゅょ', pillar: 'Sounds', file: 'n5-sounds.md',
    tag: 'Japanese is timed in <b>beats</b>. A small っ, a long vowel or a missing small ゃ changes the beat count, and the <b>word</b> with it.',
    code: snCode.join('\n'),
    html: strip('tjlptn5-c-3-st') + snRowHtml('a', 64) + snRowHtml('b', 186) +
      I('tjlptn5-c-3-lg', 20, 312, '<div class="tjlptn5-chips"><span class="chip">normal beat</span><span class="chip amber">small っ · pause</span><span class="chip blue">long vowel</span><span class="chip purple">small ゃゅょ · glide</span></div>', { w: 760, cls: 'hidden' }) +
      I('tjlptn5-c-3-tb', 20, 64, '<div class="hd">long vowels in hiragana</div><div class="tjlptn5-grid tjlptn5-c-g3">' + SN_RULES.map(function (r, k) {
        return '<div id="tjlptn5-c-3-x' + k + '"><b>' + r[0] + '</b></div><div class="blue"><b>' + r[1] + '</b><small>' + r[2] + '</small></div><div>' + r[3] + '</div>';
      }).join('') + '</div><div class="tjlptn5-note">Most long <b>e</b> sounds are written えい, and most long <b>o</b> sounds おう.</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('tjlptn5-c-3-moral', 'Count the beats: a held っ or a long vowel is a full beat of its own'),
    steps: [
      { line: snAt('# Beats', 'Every kana is one beat'), say: 'Japanese rhythm counts <b>beats</b>, and every kana gets one beat of equal length. きて kite is two beats: き・て.', run: function (a) {
        a.text('tjlptn5-c-3-st', J([R('拍', 'はく'), 'はく', 'haku', 'beats']));
        snRow(a, 'a', 'kite');
        paint(a, SN_ALL, 'tjlptn5-c-3-st tjlptn5-c-3-ra tjlptn5-c-3-lg');
      }, wait: 3600 },
      { line: snAt('# Small っ', 'きて kite', 'っ doubles'), say: 'A <b>small っ</b> is a held beat: a tiny pause before the next consonant. きって kitte has <b>three</b> beats and means “stamp”, not “come”.', run: function (a) {
        snPair(a, 'kite', 'kitte', ['っ', '', 'sokuon', 'the small tsu'], 'new word');
      }, wait: 4200 },
      { line: snAt('っ doubles'), say: 'In romaji the pause shows as a <b>double consonant</b>: kitte, chotto. Clap it: ki · (hold) · te.', run: function (a) {
        snPair(a, 'chotto', 'kitte', ['っ = ・', '', 'a held beat', 'clap it']);
      }, wait: 3800 },
      { line: snAt('# Long vowels', 'おばさん'), say: 'A <b>long vowel</b> is one extra beat. おばさん (4 beats) is “aunt”; おば<b>あ</b>さん (5 beats) is “grandmother”.', run: function (a) {
        snPair(a, 'oba', 'obaa', ['ちょうおん', '', 'chōon', 'long vowels'], 'new word');
      }, wait: 4200 },
      { line: snAt('Rules:'), say: 'In hiragana you stretch a vowel by adding a vowel kana. Long <b>e</b> is usually written <b>えい</b> and long <b>o</b> usually <b>おう</b>.', run: function (a) {
        a.text('tjlptn5-c-3-st', J(['あ・い・う・え・お', '', 'stretch the vowel', 'with a vowel kana']));
        paint(a, SN_ALL, 'tjlptn5-c-3-st tjlptn5-c-3-tb');
        SN_RULES.forEach(function (r, k) { a.later(200 + k * 260, function () { a.flash('tjlptn5-c-3-x' + k); }); });
      }, wait: 4400 },
      { line: snAt('Katakana uses ー'), say: 'Katakana uses the <b>ー</b> dash instead. Miss it and the drink turns into a tower: ビル is a building, ビ<b>ー</b>ル is beer.', run: function (a) {
        snPair(a, 'biru', 'biiru', ['ビル？ ビール？', '', 'biru? bīru?', 'building or beer?'], 'new word');
      }, wait: 4000 },
      { line: snAt('# Small ゃ', 'き + ゃ'), say: 'A <b>small ゃ ゅ ょ</b> glides into the kana before it: き + ゃ = <b>きゃ kya</b>, one beat. Written big, よ is a beat of its own.', run: function (a) {
        snPair(a, 'biyo', 'byo', ['ゃ・ゅ・ょ', '', 'yōon', 'glides'], 'new word');
      }, wait: 4400 },
      { line: snAt('# Count the beats', 'とうきょう'), say: 'Count them: <b>とうきょう</b> is と・う・きょ・う, four beats. <b>ちょっと</b> is ちょ・っ・と, three beats.', run: function (a) {
        snPair(a, 'tokyo', 'chotto', ['かぞえてみよう', '', 'kazoete miyō', 'let’s count']);
      }, wait: 4000 },
      { line: snAt('Wrong beat count'), say: 'Each of these marks is a <b>full beat</b>. Get the count wrong and you say a different word, so listen for the length.', run: function (a) {
        snPair(a, 'kite', 'kitte', [R('拍', 'はく'), 'はく', 'haku', 'every beat counts'], 'new word');
        paint(a, SN_ALL, 'tjlptn5-c-3-st tjlptn5-c-3-ra tjlptn5-c-3-rb tjlptn5-c-3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. です/ます and a self-introduction ======================= */
  var dsCode = [
    '# A は B です · “A is B”',
    'わたし は がくせい です',
    'は (said “wa”) marks the topic',
    'です makes it polite: “is / am / are”',
    '',
    '# Not, and asking',
    'B じゃありません · “is not”',
    '(ではありません is more formal)',
    'B ですか · add か to ask',
    'はい、そうです · いいえ、ちがいます',
    '',
    '# Verbs end in ます',
    'まいにち べんきょうします',
    'ません = does not',
    '',
    '# Self-introduction',
    'はじめまして。 (first meeting)',
    'わたしは [name] です。',
    '[country] から きました。',
    '[job] です。',
    'よろしく おねがいします。 + a small bow',
    'Never add さん to your own name'
  ];
  var dsAt = finder(dsCode, 'n5-desu');
  /* sentences: blocks [japanese, reading, role, tone], English */
  var DS_X = {
    me: { b: [['わたし', 'watashi', 'I', 'blue'], ['は', 'wa', 'topic', 'purple'], [R('学生', 'がくせい'), 'gakusei', 'student', 'green'], ['です', 'desu', 'is / am', 'amber']], en: 'I am a student.' },
    tanaka: { b: [['たなかさん', 'Tanaka-san', 'Ms Tanaka', 'blue'], ['は', 'wa', 'topic', 'purple'], [R('先生', 'せんせい'), 'sensei', 'teacher', 'green'], ['です', 'desu', 'is', 'amber']], en: 'Ms Tanaka is a teacher.' },
    neg: { b: [['たなかさん', 'Tanaka-san', 'Ms Tanaka', 'blue'], ['は', 'wa', 'topic', 'purple'], [R('学生', 'がくせい'), 'gakusei', 'student', 'green'], ['じゃありません', 'ja arimasen', 'is not', 'red']], en: 'Ms Tanaka is not a student.' },
    q: { b: [['たなかさん', 'Tanaka-san', 'Ms Tanaka', 'blue'], ['は', 'wa', 'topic', 'purple'], [R('先生', 'せんせい'), 'sensei', 'teacher', 'green'], ['ですか', 'desu ka', 'is …?', 'amber']], en: 'Is Ms Tanaka a teacher?' },
    masu: { b: [['わたしは', 'watashi wa', 'I (topic)', 'blue'], [R('毎日', 'まいにち'), 'mainichi', 'every day', 'purple'], [R('勉強', 'べんきょう'), 'benkyō', 'study', 'green'], ['します', 'shimasu', 'do (polite)', 'amber']], en: 'I study every day.' }
  };
  Object.keys(DS_X).forEach(function (k) { if (DS_X[k].b.length !== 4 || !DS_X[k].en) throw new Error('n5-desu: sentence ' + k); });
  /* Leo's self-introduction, line by line */
  var DS_I = [
    ['はじめまして。', 'hajimemashite.', 'Nice to meet you. (first meeting)'],
    ['わたしは レオです。', 'watashi wa Reo desu.', 'I am Leo.'],
    ['オーストラリアから きました。', 'Ōsutoraria kara kimashita.', 'I came from Australia.'],
    ['エンジニアです。', 'enjinia desu.', 'I am an engineer.'],
    ['よろしく おねがいします。', 'yoroshiku onegai shimasu.', 'I look forward to working with you.']
  ];
  var DS_ALL = ['tjlptn5-c-4-st', 'tjlptn5-c-4-sn', 'tjlptn5-c-4-tr', 'tjlptn5-c-4-mika', 'tjlptn5-c-4-leo', 'tjlptn5-c-4-bm', 'tjlptn5-c-4-bl',
    'tjlptn5-c-4-in', 'tjlptn5-c-4-moral'];
  var dsShow = function (a, key, head, flash) {
    var x = DS_X[key];
    a.text('tjlptn5-c-4-st', J(head));
    x.b.forEach(function (b, k) {
      var id = 'tjlptn5-c-4-k' + k;
      a.text(id, '<span class="tjlptn5-jp">' + b[0] + '</span><span class="tjlptn5-ro">' + b[1] + '</span><small>' + b[2] + '</small>');
      tone(a, id, b[3]);
    });
    a.text('tjlptn5-c-4-tr', '<span class="tjlptn5-en">“' + x.en + '”</span>');
    if (flash !== undefined) a.flash('tjlptn5-c-4-k' + flash);
  };
  var dsIntro = function (a, n) {
    a.text('tjlptn5-c-4-in', DS_I.map(function (l, k) {
      return '<div class="tjlptn5-li tjlptn5-c-il' + (k < n ? '' : ' tjlptn5-c-off') + (k === n - 1 ? ' tjlptn5-on blue' : '') + '">' + J([l[0], '', l[1], l[2]]) + '</div>';
    }).join(''));
  };
  S.push({
    level: 'core', id: 'n5-desu', title: 'です/ます Sentences and Introducing Yourself', pillar: 'Grammar', file: 'n5-desu-masu.md',
    tag: 'The polite backbone of Japanese is <b>A は B です</b>. Turn it negative, ask with <b>か</b>, then use it to introduce yourself.',
    code: dsCode.join('\n'),
    html: strip('tjlptn5-c-4-st') +
      I('tjlptn5-c-4-sn', 40, 70, '<div class="tjlptn5-c-blocks">' + [0, 1, 2, 3].map(function (k) {
        return '<div class="tjlptn5-c-blk gray" id="tjlptn5-c-4-k' + k + '"></div>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('tjlptn5-c-4-tr', 40, 186, '', { w: 720, cls: 'tjlptn5-c-tr hidden' }) +
      fig('tjlptn5-c-4-leo', 60, 318, 'Leo', 'new engineer', 'blue') +
      fig('tjlptn5-c-4-mika', 676, 318, 'Mika', 'classmate', 'green') +
      bub('tjlptn5-c-4-bl', 40, 232, 300, 'bl', 'blue') +
      bub('tjlptn5-c-4-bm', 460, 232, 300, 'br', 'green') +
      I('tjlptn5-c-4-in', 170, 58, '', { w: 460, cls: 'card gray tjlptn5-c-intro hidden' }) +
      moral('tjlptn5-c-4-moral', 'A は B です is the backbone: swap B, add じゃありません or か, and you can introduce yourself'),
    steps: [
      { line: dsAt('# A は B です', 'わたし は', 'は (said'), say: 'The basic polite sentence is <b>A は B です</b>: “A is B”. は marks the <b>topic</b>, and is read <b>wa</b> here.', run: function (a) {
        dsShow(a, 'me', ['A は B です', '', 'A wa B desu', 'A is B'], 1);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 4000 },
      { line: dsAt('です makes it polite'), say: '<b>です</b> works for “am”, “is” and “are”, for every person. Swap A and B and the frame stays the same.', run: function (a) {
        dsShow(a, 'tanaka', ['です', '', 'desu', 'is / am / are (polite)'], 2);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 3800 },
      { line: dsAt('# Not, and asking', 'B じゃありません', '(ではありません'), say: 'To say “is not”, replace です with <b>じゃありません</b>. In writing and formal speech you also see ではありません.', run: function (a) {
        dsShow(a, 'neg', ['じゃありません', '', 'ja arimasen', 'is not'], 3);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 4000 },
      { line: dsAt('B ですか', 'はい、そうです'), say: 'To ask, just add <b>か</b>: no change in word order. Answer <b>はい、そうです</b> (yes, that’s right) or <b>いいえ、ちがいます</b> (no).', run: function (a) {
        dsShow(a, 'q', ['ですか', '', 'desu ka', 'is it …?'], 3);
        a.text('tjlptn5-c-4-bl', J(['たなかさんは ' + R('先生', 'せんせい') + 'ですか。', '', 'Tanaka-san wa sensei desu ka?', 'Is Ms Tanaka a teacher?']));
        a.text('tjlptn5-c-4-bm', J(['はい、そうです。', '', 'hai, sō desu.', 'Yes, that’s right.']));
        mood(a, 'tjlptn5-c-4-leo', null); mood(a, 'tjlptn5-c-4-mika', 'hap');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-leo tjlptn5-c-4-mika tjlptn5-c-4-bl tjlptn5-c-4-bm');
      }, wait: 4400 },
      { line: dsAt('# Verbs end in ます', 'まいにち', 'ません = does not'), say: 'Polite <b>verbs</b> end in <b>ます</b>, and the verb always comes <b>last</b>. The negative ends in ません: べんきょうしません.', run: function (a) {
        dsShow(a, 'masu', ['〜ます', '', '-masu', 'polite verb ending'], 3);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 4200 },
      { line: dsAt('# Self-introduction', 'はじめまして。'), say: 'A self-introduction (<b>じこしょうかい</b>) opens with <b>はじめまして</b>: you only say it the first time you meet someone.', run: function (a) {
        a.text('tjlptn5-c-4-st', J([R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', 'self-introduction']));
        dsIntro(a, 1);
        mood(a, 'tjlptn5-c-4-leo', 'hap'); a.rm('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-in tjlptn5-c-4-leo tjlptn5-c-4-mika');
      }, wait: 3800 },
      { line: dsAt('わたしは [name]', '[country]', 'Never add さん'), say: 'Then your <b>name</b> with です and where you are <b>from</b>: 〜から きました. Never add さん to your own name.', run: function (a) {
        a.text('tjlptn5-c-4-st', J([R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', 'name and country']));
        dsIntro(a, 3);
        mood(a, 'tjlptn5-c-4-leo', 'hap'); a.rm('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-in tjlptn5-c-4-leo tjlptn5-c-4-mika');
      }, wait: 4200 },
      { line: dsAt('[job] です', 'よろしく'), say: 'Add your job or school with です, and close with <b>よろしく おねがいします</b> and a small bow: “please treat me kindly”.', run: function (a) {
        a.text('tjlptn5-c-4-st', J(['よろしく おねがいします', '', 'yoroshiku onegai shimasu', 'the closing line']));
        dsIntro(a, 5);
        mood(a, 'tjlptn5-c-4-leo', 'hap'); a.add('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-in tjlptn5-c-4-leo tjlptn5-c-4-mika');
      }, wait: 4200 },
      { line: dsAt('# A は B です', 'わたし は'), say: 'Everything in this lesson is one frame: <b>A は B です</b>. Swap B, make it negative, add か, and you can already introduce yourself.', run: function (a) {
        dsShow(a, 'me', ['A は B です', '', 'A wa B desu', 'one frame, many sentences']);
        a.rm('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr tjlptn5-c-4-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-hiragana': {
      facts: [['ひらがな hiragana', 'The basic phonetic script: 46 kana plus marks'], ['五十音 gojūon', 'The “fifty sounds” chart: vowels down, consonant rows across'],
        ['゛ dakuten', 'Two strokes that voice a sound: か→が, さ→ざ, た→だ, は→ば'], ['゜ handakuten', 'A small circle for the は row only: は→ぱ'],
        ['ん n', 'The only kana without a vowel']],
      pitfalls: ['Writing si, ti, tu or hu for し, ち, つ, ふ: the standard romaji is shi, chi, tsu, fu.',
        'Reading the particle を as “wo”: in modern speech it sounds just like お.',
        'Using ぢ and づ for everyday “ji” and “zu”: normally you write じ and ず.'],
      uses: ['Grammar endings, particles and words without common kanji are written in hiragana.',
        'Furigana (small kana above kanji) uses hiragana to show readings.'],
      interview: [{ q: 'How many basic hiragana are there and how are they organised?', a: '46: five vowels, then rows of consonant + vowel (k, s, t, n, h, m, y, r, w) and ん. Dakuten and handakuten add the voiced and p sounds.' }]
    },
    'n5-katakana': {
      facts: [['カタカナ katakana', 'Same sounds as hiragana, angular shapes'], ['外来語 gairaigo', 'Loanwords, mostly from English'],
        ['ー chōon', 'The long-vowel dash used in katakana'], ['シ / ツ', 'shi rises from the bottom-left, tsu falls from the top']],
      pitfalls: ['Mixing up シ and ツ, or ソ and ン: check the stroke direction.',
        'Expecting English spelling: loanwords follow Japanese sounds (milk → ミルク miruku).',
        'Forgetting the ー: ビル (building) and ビール (beer) are different words.'],
      uses: ['Menus, signs and product names are full of katakana.', 'Your own name (if it is not Japanese) is written in katakana on forms and name tags.'],
      interview: [{ q: 'Why does “milk” become ミルク with three beats?', a: 'Japanese beats end in a vowel, so the lone k gets a u (ク), and English l maps to the ラ row, giving mi-ru-ku.' }]
    },
    'n5-sounds': {
      facts: [['拍 haku (mora)', 'A beat; each kana takes one'], ['促音 sokuon', 'Small っ: a held beat, written as a double consonant'],
        ['長音 chōon', 'A long vowel: one extra beat'], ['拗音 yōon', 'Small ゃ ゅ ょ: two kana, one beat (きゃ kya)']],
      pitfalls: ['Dropping the っ pause: きて (come) and きって (stamp) are different words.',
        'Shortening long vowels: おばさん is aunt, おばあさん is grandmother.',
        'Writing small ょ big: びょういん (hospital) vs びよういん (beauty salon).'],
      uses: ['Train and station names (とうきょう) are full of long vowels and glides.', 'Listening tests often contrast words that differ only by one beat.'],
      interview: [{ q: 'How many beats in ちょっと, and why?', a: 'Three: ちょ (one beat, a glide), っ (a held beat) and と.' }]
    },
    'n5-desu': {
      facts: [['A は B です', 'A is B (polite)'], ['じゃありません', 'is not (ではありません is more formal)'],
        ['〜ですか', 'A question: add か'], ['はじめまして', 'Said at a first meeting only'], ['よろしく おねがいします', 'A set phrase that closes an introduction']],
      pitfalls: ['Writing the topic particle as わ: it is written は and read wa.',
        'Adding さん to your own name.', 'Raising the voice without か in polite speech: か makes the question clear.'],
      uses: ['First day at school or work, meeting a neighbour, opening a meeting.', 'Every polite sentence at N5 ends in です or ます.'],
      interview: [{ q: 'Introduce yourself in four short sentences.', a: 'はじめまして。わたしは〜です。〜から きました。よろしく おねがいします。 (Use your name and country; add a job with です if you like.)' }]
    }
  });
})();

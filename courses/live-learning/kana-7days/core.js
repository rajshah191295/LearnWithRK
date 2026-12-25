/* Hiragana & Katakana in 7 Days track: the shared stage engine (window.TKANA, used by every level file) + the
 * Foundations lessons (level 'core', days 1-2): the three scripts, and all 46 hiragana row by row.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step finds its note lines by their text
 * (the `at` list of a step holds full note lines, so the Japanese copy translates both the same way) and throws if a line is missing.
 * Every step paints its full end state: the title strip and the main view are rebuilt from fixed data and
 * everything else is hidden, so a deep link or a jump lands on the same picture as playback.
 * Stroke order: each kana is drawn from simplified stroke paths (viewBox 0 0 100 100), one stroke after the
 * other, with numbered start points. The shapes are teaching sketches, not font outlines.
 * The romaji of every single kana shown in a game is checked against the sound chart below (Hepburn).
 * Every word, sentence, memory hook and name is original, written for this track. People and companies are fictional.
 * CSS: core.css (every class and id starts with tkana7days-). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  /* ---------- data checks ---------- */
  var fail = function (where, what) { throw new Error('kana-7days ' + where + ': ' + what); };
  /* s = [japanese, kana, romaji, english]; kana may be '' (shown only when it differs) */
  var checkS = function (s, where) {
    if (!Array.isArray(s) || s.length < 2 || s.length > 4) fail(where, 'bad sentence ' + JSON.stringify(s));
    s.forEach(function (v, k) { if (typeof v !== 'string' || (!v && k === 0)) fail(where, 'bad sentence ' + JSON.stringify(s)); });
    return s;
  };
  var J = function (s) {
    var ka = s[1] && s[1] !== s[0] ? '<span class="tkana7days-ka">' + s[1] + '</span>' : '';
    var ro = s[2] ? '<span class="tkana7days-ro">' + s[2] + '</span>' : '';
    return '<span class="tkana7days-jp">' + s[0] + '</span>' + (ka || ro ? '<span class="tkana7days-rd">' + ka + ro + '</span>' : '') +
      (s[3] ? '<span class="tkana7days-en">' + s[3] + '</span>' : '');
  };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) fail(name, 'note line not found: ' + arguments[k]);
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
    a.show(on.trim());
  };
  var D = function (ms) { return ' style="--d:' + ms + 'ms"'; };
  var note = function (n, ms) { return n ? '<div class="tkana7days-note tkana7days-pop"' + D(ms || 900) + '>' + n + '</div>' : ''; };
  var cell = function (c) { return Array.isArray(c) ? '<b>' + c[0] + '</b>' + (c[1] ? '<small>' + c[1] + '</small>' : '') : '<b>' + c + '</b>'; };

  /* ---------- the sound chart (gojūon): [row key, hiragana x5, katakana x5, romaji x5]; '' = no kana ---------- */
  var CHART = [
    ['a', ['あ', 'い', 'う', 'え', 'お'], ['ア', 'イ', 'ウ', 'エ', 'オ'], ['a', 'i', 'u', 'e', 'o']],
    ['k', ['か', 'き', 'く', 'け', 'こ'], ['カ', 'キ', 'ク', 'ケ', 'コ'], ['ka', 'ki', 'ku', 'ke', 'ko']],
    ['s', ['さ', 'し', 'す', 'せ', 'そ'], ['サ', 'シ', 'ス', 'セ', 'ソ'], ['sa', 'shi', 'su', 'se', 'so']],
    ['t', ['た', 'ち', 'つ', 'て', 'と'], ['タ', 'チ', 'ツ', 'テ', 'ト'], ['ta', 'chi', 'tsu', 'te', 'to']],
    ['n', ['な', 'に', 'ぬ', 'ね', 'の'], ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'], ['na', 'ni', 'nu', 'ne', 'no']],
    ['h', ['は', 'ひ', 'ふ', 'へ', 'ほ'], ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'], ['ha', 'hi', 'fu', 'he', 'ho']],
    ['m', ['ま', 'み', 'む', 'め', 'も'], ['マ', 'ミ', 'ム', 'メ', 'モ'], ['ma', 'mi', 'mu', 'me', 'mo']],
    ['y', ['や', '', 'ゆ', '', 'よ'], ['ヤ', '', 'ユ', '', 'ヨ'], ['ya', '', 'yu', '', 'yo']],
    ['r', ['ら', 'り', 'る', 'れ', 'ろ'], ['ラ', 'リ', 'ル', 'レ', 'ロ'], ['ra', 'ri', 'ru', 're', 'ro']],
    ['w', ['わ', '', '', '', 'を'], ['ワ', '', '', '', 'ヲ'], ['wa', '', '', '', 'o']],
    ['nn', ['ん', '', '', '', ''], ['ン', '', '', '', ''], ['n', '', '', '', '']],
    ['g', ['が', 'ぎ', 'ぐ', 'げ', 'ご'], ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ'], ['ga', 'gi', 'gu', 'ge', 'go']],
    ['z', ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'], ['ザ', 'ジ', 'ズ', 'ゼ', 'ゾ'], ['za', 'ji', 'zu', 'ze', 'zo']],
    ['d', ['だ', 'ぢ', 'づ', 'で', 'ど'], ['ダ', 'ヂ', 'ヅ', 'デ', 'ド'], ['da', 'ji', 'zu', 'de', 'do']],
    ['b', ['ば', 'び', 'ぶ', 'べ', 'ぼ'], ['バ', 'ビ', 'ブ', 'ベ', 'ボ'], ['ba', 'bi', 'bu', 'be', 'bo']],
    ['p', ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'], ['パ', 'ピ', 'プ', 'ペ', 'ポ'], ['pa', 'pi', 'pu', 'pe', 'po']]
  ];
  var ROW = {}, ROMA = {}, BASIC = 0;
  CHART.forEach(function (r, k) {
    ROW[r[0]] = r;
    r[1].forEach(function (h, j) {
      if (!h) { if (r[2][j] || r[3][j]) fail('chart', 'gap mismatch in row ' + r[0]); return; }
      /* katakana sit 0x60 above hiragana in Unicode: catches a typo in either list */
      if (r[2][j].charCodeAt(0) !== h.charCodeAt(0) + 0x60) fail('chart', h + ' / ' + r[2][j]);
      ROMA[h] = ROMA[r[2][j]] = r[3][j];
      if (k <= 10) BASIC++;
    });
  });
  if (BASIC !== 46) fail('chart', 'expected 46 basic kana, got ' + BASIC);
  /* combined sounds: i-column kana + small ゃ ゅ ょ (きゃ kya, しゃ sha, ちゃ cha, じゃ ja) */
  ['k', 's', 't', 'n', 'h', 'm', 'r', 'g', 'z', 'b', 'p'].forEach(function (key) {
    var r = ROW[key], stem = r[3][1].slice(0, -1);
    [['ゃ', 'a'], ['ゅ', 'u'], ['ょ', 'o']].forEach(function (y) {
      var ro = (stem === 'sh' || stem === 'ch' || stem === 'j') ? stem + y[1] : stem + 'y' + y[1];
      ROMA[r[1][1] + y[0]] = ROMA[r[2][1] + String.fromCharCode(y[0].charCodeAt(0) + 0x60)] = ro;
    });
  });
  if (ROMA['しゅ'] !== 'shu' || ROMA['チョ'] !== 'cho' || ROMA['りゃ'] !== 'rya' || ROMA['じょ'] !== 'jo') fail('chart', 'combined sounds');

  /* ---------- stroke paths (viewBox 0 0 100 100), in stroke order; each path starts where the pen goes down ---------- */
  var K = {
    'あ': ['M22 30 L72 26', 'M44 12 Q42 50 50 86', 'M64 44 Q52 78 34 78 Q20 76 26 62 Q36 46 62 48 Q82 52 80 70 Q76 84 62 88'],
    'い': ['M26 26 Q24 60 34 76 Q38 80 40 72', 'M68 34 Q78 48 78 62'],
    'う': ['M40 14 Q50 18 60 20', 'M30 42 Q50 32 66 42 Q76 56 64 72 Q56 82 42 88'],
    'え': ['M42 14 Q52 18 60 20', 'M28 42 L66 40 L28 82 Q40 66 50 70 Q54 80 74 82'],
    'お': ['M20 34 L64 32', 'M42 14 L42 72 Q40 84 30 80 Q20 74 34 62 Q52 50 68 56 Q82 64 72 82 Q66 88 58 88', 'M70 22 Q78 26 82 34'],
    'か': ['M18 38 L58 34 Q66 36 62 60 Q58 80 50 80', 'M42 16 Q38 54 22 82', 'M72 30 Q80 40 84 52'],
    'き': ['M28 28 L68 24', 'M26 46 L72 42', 'M44 12 L66 62', 'M38 66 Q30 76 44 84 Q56 86 70 84'],
    'く': ['M64 14 L32 50 L64 86'],
    'け': ['M26 18 Q18 50 26 84', 'M42 38 L80 36', 'M64 18 L64 64 Q62 80 50 88'],
    'こ': ['M30 30 Q50 26 68 32 L60 38', 'M28 66 Q34 78 72 76'],
    'さ': ['M24 36 L74 30', 'M42 14 L64 58', 'M38 66 Q30 78 44 84 Q56 86 70 84'],
    'し': ['M38 14 L38 66 Q40 86 58 84 Q70 80 76 66'],
    'す': ['M18 34 L82 32', 'M52 14 L52 56 Q52 64 46 64 Q38 62 40 54 Q44 46 52 52 Q56 70 42 88'],
    'せ': ['M18 44 L82 40', 'M64 18 L64 62 Q62 68 54 64', 'M36 18 L36 70 Q38 84 72 82'],
    'そ': ['M34 20 L64 18 L28 50 L76 46 Q50 56 48 72 Q48 84 62 86'],
    'た': ['M18 32 L52 30', 'M38 14 Q32 50 20 84', 'M56 50 L78 48', 'M54 70 Q56 84 80 82'],
    'ち': ['M22 32 L70 28', 'M44 14 L34 56 Q54 44 68 52 Q80 62 68 78 Q58 86 42 86'],
    'つ': ['M20 40 Q52 26 74 38 Q84 52 70 66 Q56 76 40 76'],
    'て': ['M18 30 L78 26 Q50 40 46 60 Q46 80 66 84'],
    'と': ['M40 18 L48 46', 'M68 36 Q40 50 36 66 Q36 82 72 82'],
    'な': ['M16 32 L48 30', 'M36 14 Q30 46 18 66', 'M66 30 Q76 36 80 44', 'M58 46 L58 78 Q56 88 44 84 Q36 78 46 72 Q58 70 76 84'],
    'に': ['M24 18 Q16 52 24 84', 'M46 34 Q60 30 70 32', 'M46 64 Q50 78 74 76'],
    'ぬ': ['M30 30 Q36 54 52 76', 'M66 22 Q56 60 36 74 Q22 78 22 64 Q26 44 54 42 Q80 44 80 64 Q78 80 66 82 Q60 78 64 74 Q72 72 82 84'],
    'ね': ['M34 14 L34 88', 'M20 36 L42 32 L24 72 Q50 38 70 46 Q84 56 76 72 Q68 84 58 80 Q52 74 60 70 Q70 70 80 82'],
    'の': ['M50 30 Q40 64 28 72 Q18 74 20 56 Q26 32 52 30 Q80 32 80 58 Q78 80 56 86'],
    'は': ['M24 18 Q16 52 24 84', 'M42 38 L80 36', 'M62 18 L62 72 Q60 84 48 82 Q38 78 44 70 Q54 64 82 80'],
    'ひ': ['M18 30 L40 28 Q22 50 26 70 Q36 86 50 74 Q60 56 64 28 Q66 56 86 70'],
    'ふ': ['M44 16 Q54 22 56 28', 'M58 36 Q40 50 50 66 Q58 78 46 84', 'M22 72 Q20 64 30 58', 'M70 58 Q78 64 82 74'],
    'へ': ['M14 62 L38 36 L86 74'],
    'ほ': ['M24 18 Q16 52 24 84', 'M42 26 L78 26', 'M42 44 L78 44', 'M62 26 L62 72 Q60 84 48 82 Q38 78 44 70 Q54 64 82 80'],
    'ま': ['M26 30 L74 28', 'M28 48 L72 46', 'M50 14 L50 72 Q48 84 38 80 Q30 74 40 68 Q54 64 76 80'],
    'み': ['M26 24 L52 22 Q30 60 26 72 Q24 82 36 78 Q56 64 76 60', 'M64 40 Q64 66 56 86'],
    'む': ['M18 34 L56 32', 'M38 14 L38 66 Q30 70 30 62 Q34 56 40 62 Q42 86 70 84 Q78 80 76 64', 'M70 32 Q78 36 82 44'],
    'め': ['M30 30 Q36 54 52 76', 'M66 22 Q56 60 36 74 Q22 78 22 64 Q26 44 54 42 Q80 44 80 64 Q78 80 60 86'],
    'も': ['M40 14 Q30 52 36 74 Q42 88 58 84 Q74 76 72 56', 'M22 36 L62 36', 'M22 54 L62 54'],
    'や': ['M24 40 Q50 22 72 30 Q82 40 72 52 Q64 56 56 52', 'M54 18 Q60 22 62 28', 'M38 14 L58 86'],
    'ゆ': ['M26 30 Q20 54 26 74 Q30 60 50 46 Q76 42 80 60 Q76 80 52 74', 'M54 18 Q60 50 40 88'],
    'よ': ['M50 36 L72 36', 'M48 14 L48 72 Q46 84 36 80 Q28 74 38 68 Q52 64 74 80'],
    'ら': ['M42 14 Q50 20 56 24', 'M34 36 Q30 54 30 64 Q46 46 64 54 Q76 64 64 78 Q54 86 40 86'],
    'り': ['M32 22 Q28 44 34 60 Q36 64 42 52', 'M64 16 Q72 40 68 60 Q62 80 44 88'],
    'る': ['M30 26 L68 24 L28 70 Q48 50 66 58 Q78 68 64 80 Q50 88 46 78 Q46 70 56 74'],
    'れ': ['M34 14 L34 88', 'M20 36 L42 32 L24 72 Q44 40 56 42 Q62 46 60 64 Q60 80 82 76'],
    'ろ': ['M30 26 L68 24 L28 70 Q48 50 66 58 Q78 68 64 80 Q54 86 40 84'],
    'わ': ['M34 14 L34 88', 'M20 36 L42 32 L24 72 Q50 38 70 46 Q84 56 76 72 Q68 82 56 84'],
    'を': ['M24 28 L64 26', 'M44 14 L28 54 Q44 42 54 46 Q58 54 52 60', 'M76 44 Q50 54 46 70 Q46 84 76 84'],
    'ん': ['M54 14 L22 84 Q34 56 46 56 Q54 58 54 74 Q56 86 68 82 Q76 76 80 66'],
    'ア': ['M20 24 L78 24 Q70 40 58 46', 'M48 36 Q48 66 28 86'],
    'イ': ['M66 14 Q50 40 20 54', 'M50 38 L50 88'],
    'ウ': ['M50 12 L50 24', 'M24 28 L26 44', 'M24 28 L76 28 Q72 62 44 86'],
    'エ': ['M26 26 L74 26', 'M50 26 L50 80', 'M16 80 L84 80'],
    'オ': ['M18 36 L82 36', 'M58 12 L58 80 Q58 88 48 84', 'M56 40 Q40 64 18 78'],
    'カ': ['M20 34 L74 34 Q74 66 60 82 L52 76', 'M46 12 Q44 56 22 84'],
    'キ': ['M24 34 L74 30', 'M18 56 L82 52', 'M44 12 L54 88'],
    'ク': ['M44 14 Q38 32 20 46', 'M40 26 L74 26 Q66 60 34 86'],
    'ケ': ['M40 12 Q34 32 18 48', 'M34 32 L82 32', 'M60 32 Q56 64 30 86'],
    'コ': ['M22 26 L76 26 L76 76', 'M22 76 L76 76'],
    'サ': ['M16 38 L84 38', 'M34 18 L34 58', 'M66 16 L66 56 Q62 76 40 86'],
    'シ': ['M24 22 L38 32', 'M18 44 L32 54', 'M22 84 Q56 70 80 30'],
    'ス': ['M24 22 L72 22 Q60 56 22 84', 'M52 54 L80 82'],
    'セ': ['M14 42 L84 34 Q76 46 66 54', 'M36 16 L36 72 Q38 84 74 82'],
    'ソ': ['M28 28 L38 48', 'M76 24 Q70 62 36 86'],
    'タ': ['M42 12 Q36 32 18 46', 'M38 26 L76 26 Q66 60 32 86', 'M34 50 L64 62'],
    'チ': ['M70 14 Q50 22 26 24', 'M14 46 L84 46', 'M50 24 Q50 66 30 86'],
    'ツ': ['M24 30 L32 46', 'M44 24 L52 40', 'M78 26 Q70 64 36 86'],
    'テ': ['M26 22 L74 22', 'M16 44 L84 44', 'M50 44 Q50 70 30 86'],
    'ト': ['M40 12 L40 88', 'M42 44 L70 58'],
    'ナ': ['M14 40 L86 40', 'M54 14 Q54 60 30 86'],
    'ニ': ['M26 30 L72 30', 'M16 74 L84 74'],
    'ヌ': ['M24 22 L72 22 Q60 56 22 84', 'M38 44 L80 82'],
    'ネ': ['M46 12 L52 24', 'M22 34 L74 34 L22 70', 'M50 52 L50 88', 'M60 56 L80 70'],
    'ノ': ['M70 16 Q60 60 26 86'],
    'ハ': ['M38 30 Q32 52 16 70', 'M58 28 Q72 46 86 70'],
    'ヒ': ['M32 44 L72 36', 'M30 16 L30 76 Q30 84 40 84 L80 84'],
    'フ': ['M22 26 L76 26 Q70 64 34 86'],
    'ヘ': ['M16 60 L38 34 L84 74'],
    'ホ': ['M18 36 L82 36', 'M50 12 L50 80 Q50 88 42 84', 'M32 52 Q28 66 16 76', 'M66 54 Q76 64 84 76'],
    'マ': ['M18 26 L80 26 Q66 50 48 62', 'M38 46 L64 76'],
    'ワ': ['M26 24 L26 42', 'M26 24 L76 24 Q72 60 42 86'],
    'ン': ['M22 30 L40 42', 'M22 84 Q56 70 80 30']
  };
  /* stroke counts as taught in Japanese schools: the paths above must match them */
  var COUNT = { 'あ': 3, 'い': 2, 'う': 2, 'え': 2, 'お': 3, 'か': 3, 'き': 4, 'く': 1, 'け': 3, 'こ': 2, 'さ': 3, 'し': 1, 'す': 2, 'せ': 3,
    'た': 4, 'ち': 2, 'つ': 1, 'て': 1, 'と': 2, 'な': 4, 'に': 3, 'ぬ': 2, 'ね': 2, 'の': 1, 'は': 3, 'ひ': 1, 'ふ': 4, 'へ': 1, 'ほ': 4,
    'ま': 3, 'み': 2, 'む': 3, 'め': 2, 'も': 3, 'や': 3, 'ゆ': 2, 'よ': 2, 'ら': 2, 'り': 2, 'る': 1, 'れ': 2, 'ろ': 1, 'わ': 2, 'を': 3, 'ん': 1,
    'ア': 2, 'イ': 2, 'ウ': 3, 'エ': 3, 'オ': 3, 'カ': 2, 'キ': 3, 'ク': 2, 'ケ': 3, 'コ': 2, 'サ': 3, 'シ': 3, 'ス': 2, 'セ': 2, 'ソ': 2,
    'タ': 3, 'チ': 3, 'ツ': 3, 'テ': 3, 'ト': 2, 'ナ': 2, 'ニ': 2, 'ヌ': 2, 'ネ': 4, 'ノ': 1, 'ハ': 2, 'ヒ': 2, 'フ': 1, 'ヘ': 1, 'ホ': 4,
    'マ': 2, 'ワ': 2, 'ン': 2 };
  Object.keys(COUNT).forEach(function (c) {
    if (!K[c] || K[c].length !== COUNT[c]) fail('strokes', c + ' should have ' + COUNT[c] + ' strokes');
  });
  CHART.slice(0, 11).forEach(function (r) { r[1].forEach(function (h) { if (h && !K[h]) fail('strokes', 'no paths for ' + h); }); });

  var STEP = 480;   /* ms per stroke */
  var clamp = function (v) { return Math.max(7, Math.min(93, v)); };
  /* one kana drawn stroke by stroke from t0 ms: grid lines, grey ghost, coloured strokes, numbered start points */
  var strokeSvg = function (ch, t0) {
    var p = K[ch];
    if (!p) fail('strokes', 'no stroke data for ' + ch);
    var s = '<svg class="tkana7days-sv" viewBox="0 0 100 100" aria-hidden="true"><path class="tkana7days-gd" d="M50 3 L50 97 M3 50 L97 50"/>';
    p.forEach(function (d) { s += '<path class="tkana7days-gh" d="' + d + '"/>'; });
    p.forEach(function (d, i) { s += '<path class="tkana7days-sk" pathLength="1" style="--d:' + (t0 + i * STEP) + 'ms" d="' + d + '"/>'; });
    p.forEach(function (d, i) {
      var m = /^M\s*([\d.]+)[ ,]+([\d.]+)/.exec(d), x = clamp(+m[1] - 7), y = clamp(+m[2] - 6);
      s += '<g class="tkana7days-nb tkana7days-fade" style="--d:' + (t0 + i * STEP) + 'ms"><circle cx="' + x + '" cy="' + y + '" r="6.5"/>' +
        '<text x="' + x + '" y="' + (y + 2.6) + '">' + (i + 1) + '</text></g>';
    });
    return s + '</svg>';
  };
  var kanaCheck = function (ch, ro, w) {
    if (ROMA[ch] !== undefined && ROMA[ch] !== ro) fail(w, ch + ' is ' + ROMA[ch] + ', not ' + ro);
  };

  /* ---------- views: each returns the HTML of the main area; L.ms = how long its animation runs ---------- */
  var V = {};
  /* strokes: { ch: [[kana, romaji, hook]], t, note } — up to 5 kana drawn one after the other */
  V.strokes = function (d, w, L) {
    if (!d.ch.length || d.ch.length > 5) fail(w, 'strokes: 1-5 kana');
    var t0 = 200, out = '';
    d.ch.forEach(function (c) {
      kanaCheck(c[0], c[1], w);
      out += '<div class="tkana7days-sc ' + (d.t || 'blue') + '">' + strokeSvg(c[0], t0) +
        '<b class="tkana7days-sro tkana7days-pop"' + D(t0) + '>' + c[1] + '</b>' +
        '<span class="tkana7days-sct">' + K[c[0]].length + (K[c[0]].length === 1 ? L.u1 : L.uN) + '</span>' +
        (c[2] ? '<small class="tkana7days-hook tkana7days-pop"' + D(t0 + 300) + '>' + c[2] + '</small>' : '') + '</div>';
      t0 += K[c[0]].length * STEP + 250;
    });
    L.ms = t0;
    return '<div class="tkana7days-srow" style="--n:' + d.ch.length + '">' + out + '</div>' + note(d.note, t0);
  };
  /* big: { ch, ro, hook, notes: [html], t } — one kana, large, with notes that appear after the strokes */
  V.big = function (d, w, L) {
    kanaCheck(d.ch, d.ro, w);
    var n = K[d.ch] ? K[d.ch].length : fail(w, 'big: no strokes for ' + d.ch), end = 200 + n * STEP;
    L.ms = end + d.notes.length * 500;
    return '<div class="tkana7days-bigw"><div class="tkana7days-bigk ' + (d.t || 'blue') + '">' + strokeSvg(d.ch, 200) +
      '<b class="tkana7days-sro">' + d.ro + '</b><span class="tkana7days-sct">' + n + (n === 1 ? L.u1 : L.uN) + '</span></div>' +
      '<div class="tkana7days-bign">' + (d.hook ? '<div class="card ' + (d.t || 'blue') + ' tkana7days-bh tkana7days-pop"' + D(end) + '>' + d.hook + '</div>' : '') +
      d.notes.map(function (t, k) { return '<div class="tkana7days-bl tkana7days-pop"' + D(end + 300 + k * 450) + '>' + t + '</div>'; }).join('') + '</div></div>';
  };
  /* vs: { g: [[kana, romaji, label]], tip, t } — two or three look-alikes side by side */
  V.vs = function (d, w, L) {
    if (d.g.length < 2 || d.g.length > 3) fail(w, 'vs: 2-3 kana');
    var t0 = 200, tones = ['blue', 'red', 'green'];
    var out = d.g.map(function (c, k) {
      kanaCheck(c[0], c[1], w);
      var h = '<div class="tkana7days-vc ' + tones[k] + '">' + strokeSvg(c[0], t0) + '<b class="tkana7days-sro">' + c[1] + '</b>' +
        (c[2] ? '<small class="tkana7days-hook">' + c[2] + '</small>' : '') + '</div>';
      t0 += K[c[0]].length * STEP + 250;
      return h;
    }).join('<span class="tkana7days-vsx">vs</span>');
    L.ms = t0 + 600;
    return '<div class="tkana7days-vsw">' + out + '</div>' +
      '<div class="card amber tkana7days-tip tkana7days-pop"' + D(t0) + '>' + d.tip + '</div>';
  };
  /* grid: { keys: [row keys], script: 'h' | 'k', on: [row keys], note } — the sound chart, rows as columns */
  V.grid = function (d, w) {
    var sc = d.script === 'k' ? 2 : 1, on = d.on || [];
    var h = '<div class="tkana7days-gw" style="--n:' + d.keys.length + '"><div class="tkana7days-gl"></div>' +
      d.keys.map(function (k) {
        if (!ROW[k]) fail(w, 'grid: no row ' + k);
        return '<div class="tkana7days-gh2' + (on.indexOf(k) >= 0 ? ' tkana7days-on' : '') + '">' + (k === 'nn' ? 'n' : k === 'a' ? '–' : k) + '</div>';
      }).join('');
    ['a', 'i', 'u', 'e', 'o'].forEach(function (v, j) {
      h += '<div class="tkana7days-gl">' + v + '</div>';
      d.keys.forEach(function (k, c) {
        var r = ROW[k], ch = r[sc][j], st = on.length ? (on.indexOf(k) >= 0 ? ' tkana7days-on' : ' tkana7days-dim') : '';
        h += ch ? '<div class="tkana7days-gc tkana7days-pop' + st + '"' + D(c * 70 + j * 30) + '><b>' + ch + '</b><small>' + r[3][j] + '</small></div>'
          : '<div class="tkana7days-gc tkana7days-empty"></div>';
      });
    });
    return h + '</div>' + note(d.note, d.keys.length * 70 + 500);
  };
  /* cards: { items: [{ h, t, big, s, n }], on, cols, note } */
  V.cards = function (d, w) {
    if (!d.items || !d.items.length || d.items.length > 4) fail(w, 'cards: 1-4 items');
    return '<div class="tkana7days-cards" style="--n:' + (d.cols || d.items.length) + '">' + d.items.map(function (c, k) {
      if (c.s) checkS(c.s, w);
      var st = d.on === undefined || d.on < 0 ? '' : d.on === k ? ' tkana7days-on' : ' tkana7days-dim';
      return '<div class="card ' + (c.t || 'gray') + ' tkana7days-cd tkana7days-pop' + st + '"' + D(k * 220) + '>' +
        (c.h ? '<div class="tkana7days-h">' + c.h + '</div>' : '') + (c.big ? '<b class="tkana7days-big">' + c.big + '</b>' : '') +
        (c.s ? J(c.s) : '') + (c.n ? '<div class="tkana7days-nt">' + c.n + '</div>' : '') + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 220 + 300);
  };
  /* flow: { from: S, fh, via: [big, small], to: S, th, t, chips: [text], note } */
  V.flow = function (d, w) {
    checkS(d.from, w); checkS(d.to, w);
    var t = d.t || 'blue';
    return '<div class="tkana7days-flow">' +
      '<div class="card gray tkana7days-fb">' + (d.fh ? '<div class="tkana7days-h">' + d.fh + '</div>' : '') + J(d.from) + '</div>' +
      '<div class="tkana7days-via ' + t + ' tkana7days-pop"' + D(350) + '><b>' + d.via[0] + '</b>' + (d.via[1] ? '<small>' + d.via[1] + '</small>' : '') + '</div>' +
      '<div class="card ' + t + ' tkana7days-fb tkana7days-to tkana7days-pop"' + D(900) + '>' + (d.th ? '<div class="tkana7days-h">' + d.th + '</div>' : '') + J(d.to) + '</div></div>' +
      (d.chips ? '<div class="tkana7days-chips">' + d.chips.map(function (c, k) {
        return '<span class="chip ' + t + ' tkana7days-pop"' + D(1400 + k * 200) + '>' + c + '</span>';
      }).join('') + '</div>' : '') + note(d.note, 1500 + (d.chips ? d.chips.length * 200 : 0));
  };
  /* rows: { cols: [head], ct: [column tone], w: grid template, rows: [[cell]], on: row index, note } */
  V.rows = function (d, w) {
    var n = d.cols.length;
    if (d.rows.some(function (r) { return r.length !== n; })) fail(w, 'rows: cell count');
    var ct = d.ct || [];
    return '<div class="tkana7days-grid' + (d.rows.length > 5 ? ' tkana7days-tight' : '') + '" style="grid-template-columns:' + (d.w || 'repeat(' + n + ', 1fr)') + '">' +
      d.cols.map(function (h, j) { return '<div class="tkana7days-th ' + (ct[j] || 'gray') + '">' + h + '</div>'; }).join('') +
      d.rows.map(function (r, k) {
        return r.map(function (c, j) {
          return '<div class="tkana7days-c ' + (ct[j] || 'gray') + ' tkana7days-pop' + (d.on === k ? ' tkana7days-on' : '') + '"' + D(200 + k * 260 + j * 90) + '>' + cell(c) + '</div>';
        }).join('');
      }).join('') + '</div>' + note(d.note, 400 + d.rows.length * 260);
  };
  /* pairs: { items: [[wrong S, right S, why]] } */
  V.pairs = function (d, w) {
    return d.items.map(function (p, k) {
      checkS(p[0], w); checkS(p[1], w);
      return '<div class="tkana7days-pair"><div class="tkana7days-li tkana7days-no tkana7days-pop"' + D(k * 1300) + '>✗ ' + J(p[0]) + '</div>' +
        '<div class="tkana7days-li tkana7days-yes tkana7days-pop"' + D(k * 1300 + 700) + '>✓ ' + J(p[1]) + '</div>' +
        '<div class="tkana7days-why tkana7days-pop"' + D(k * 1300 + 900) + '>' + p[2] + '</div></div>';
    }).join('');
  };
  /* flash: { items: [[kana, romaji]], cols, t, note } — quick game: read the kana before its romaji drops in */
  V.flash = function (d, w, L) {
    var n = d.items.length;
    if (n < 4 || n > 15) fail(w, 'flash: 4-15 items');
    var cols = d.cols || (n <= 6 ? 3 : n <= 8 ? 4 : 5);
    L.ms = 1200 + n * 300 + 400;
    return '<div class="tkana7days-timer ' + (d.t || 'purple') + '"><i style="--dur:' + (1200 + n * 300) + 'ms"></i></div>' +
      '<div class="tkana7days-fl" style="--n:' + cols + '">' + d.items.map(function (it, k) {
        kanaCheck(it[0], it[1], w);
        var long = it[0].length > 3 ? ' tkana7days-long' : '';
        return '<div class="tkana7days-ft ' + (d.t || 'purple') + ' tkana7days-pop"' + D(k * 60) + '><b class="' + long + '">' + it[0] + '</b>' +
          '<span class="tkana7days-fa"' + D(1200 + k * 300) + '>' + it[1] + '</span></div>';
      }).join('') + '</div>' + note(d.note, 1400 + n * 300);
  };
  /* beats: { words: [[[mora, ...], romaji, english]], note } — one box per beat (mora); small っ, ー and long vowels in amber */
  V.beats = function (d, w, L) {
    if (!d.words.length || d.words.length > 3) fail(w, 'beats: 1-3 words');
    var t = 200, out = d.words.map(function (wd) {
      var h = '<div class="tkana7days-brow"><div class="tkana7days-bm">' + wd[0].map(function (m, k) {
        var sp = (wd[3] || []).indexOf(k) >= 0 ? ' amber' : ' blue';
        var b = '<span class="tkana7days-mo' + sp + ' tkana7days-pop"' + D(t) + '>' + m + '<i>' + (k + 1) + '</i></span>';
        t += 380;
        return b;
      }).join('') + '</div><div class="tkana7days-bx tkana7days-pop"' + D(t) + '><span class="tkana7days-ro">' + wd[1] + '</span>' +
        '<span class="tkana7days-en">' + wd[2] + '</span><b class="tkana7days-bc">' + wd[0].length + L.beats + '</b></div></div>';
      t += 500;
      return h;
    }).join('');
    L.ms = t;
    return '<div class="tkana7days-bw">' + out + '</div>' + note(d.note, t);
  };
  /* sentence: { parts: [[text, 'h' | 'k' | 'j']], ro, en, note } — each script in its own colour */
  V.sentence = function (d, w, L) {
    var cnt = { h: 0, k: 0, j: 0 };
    var s = d.parts.map(function (p, k) {
      if (!L.leg[p[1]]) fail(w, 'sentence: script ' + p[1]);
      cnt[p[1]] += p[0].length;
      return '<span class="tkana7days-sp ' + L.leg[p[1]][1] + ' tkana7days-pop"' + D(300 + k * 350) + '>' + p[0] + '</span>';
    }).join('');
    var t = 300 + d.parts.length * 350;
    return '<div class="tkana7days-sen">' + s + '</div><div class="tkana7days-sr tkana7days-pop"' + D(t) + '><span class="tkana7days-ro">' + d.ro + '</span>' +
      '<span class="tkana7days-en">' + d.en + '</span></div><div class="tkana7days-leg">' +
      ['h', 'k', 'j'].map(function (k, j) {
        return '<div class="card ' + L.leg[k][1] + ' tkana7days-lg tkana7days-pop"' + D(t + 400 + j * 300) + '><b>' + L.leg[k][0] + '</b><span>' + cnt[k] + '</span><small>' + L.leg[k][2] + '</small></div>';
      }).join('') + '</div>' + note(d.note, t + 1400);
  };
  /* keys: { groups: [[[key, ...], output]], screen, note } — romaji keystrokes turn into kana */
  V.keys = function (d, w, L) {
    var t = 200;
    var g = d.groups.map(function (gr) {
      var h = '<div class="tkana7days-kg"><div class="tkana7days-kk">' + gr[0].map(function (k) {
        var b = '<kbd class="tkana7days-pop"' + D(t) + '>' + k + '</kbd>';
        t += 220;
        return b;
      }).join('') + '</div><span class="tkana7days-ka2 tkana7days-pop"' + D(t) + '>↓</span><b class="tkana7days-ko tkana7days-pop"' + D(t + 100) + '>' + gr[1] + '</b></div>';
      t += 300;
      return h;
    }).join('');
    L.ms = t + 600;
    return '<div class="tkana7days-kw">' + g + '</div><div class="tkana7days-scr tkana7days-pop"' + D(t) + '><small>' + L.screen + '</small><b>' + d.screen + '</b></div>' + note(d.note, t + 500);
  };
  /* flick: { ring: [tap, left, up, right, down], on: 0-4, out, note } — a phone kana key and its four flicks */
  V.flick = function (d, w, L) {
    if (d.ring.length !== 5) fail(w, 'flick: 5 kana');
    var pos = [[90, 90], [10, 90], [90, 10], [170, 90], [90, 170]];
    var key = '<div class="tkana7days-ph"><div class="tkana7days-pad">' + d.ring.map(function (k, j) {
      return '<span class="tkana7days-fk' + (j === 0 ? ' tkana7days-c0' : '') + (d.on === j ? ' tkana7days-on' : '') + (j && d.on !== j ? ' tkana7days-dim' : '') + ' tkana7days-pop" style="left:' + pos[j][0] + 'px;top:' + pos[j][1] + 'px;--d:' + (j * 150) + 'ms">' + k + '</span>';
    }).join('') + '</div></div>';
    var list = '<div class="tkana7days-fls">' + d.ring.map(function (k, j) {
      return '<div class="tkana7days-fi' + (d.on === j ? ' tkana7days-on' : '') + ' tkana7days-pop"' + D(700 + j * 200) + '><b>' + k + '</b><span>' + L.flick[j] + '</span></div>';
    }).join('') + (d.out ? '<div class="tkana7days-scr tkana7days-pop"' + D(1900) + '><small>' + L.screen + '</small><b>' + d.out + '</b></div>' : '') + '</div>';
    return '<div class="tkana7days-flw">' + key + list + '</div>' + note(d.note, 2200);
  };
  /* board: { title, lines: [[[text, key]...]], keys: { key: [label, tone, text] }, on: [keys] } — a sign or menu with callouts */
  V.board = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'board: no key ' + k); });
    return '<div class="tkana7days-bwrap"><div class="tkana7days-board' + (d.dark ? ' tkana7days-dark' : '') + '"><div class="tkana7days-bt">' + d.title + '</div>' +
      d.lines.map(function (ln) {
        return '<div class="tkana7days-bl2">' + ln.map(function (sg) {
          if (!sg[1]) return '<span>' + sg[0] + '</span>';
          if (!d.keys[sg[1]]) fail(w, 'board: no key ' + sg[1]);
          return '<span class="tkana7days-mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' tkana7days-on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="tkana7days-calls">' +
      on.map(function (k, j) {
        var c = d.keys[k];
        return '<div class="tkana7days-call ' + c[1] + ' tkana7days-pop"' + D(300 + j * 350) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
      }).join('') + '</div></div>' + note(d.note, 600 + on.length * 350);
  };
  /* form: { title, fields: [[label, value, hint]], on: index, note } — a paper or web form being filled in */
  V.form = function (d, w) {
    return '<div class="tkana7days-form"><div class="tkana7days-ftl">' + d.title + '</div>' + d.fields.map(function (f, k) {
      return '<div class="tkana7days-fr' + (d.on === k ? ' tkana7days-on' : '') + '"><span class="tkana7days-flb">' + f[0] + '</span>' +
        '<span class="tkana7days-fv tkana7days-pop"' + D(400 + k * 500) + '>' + f[1] + '</span>' +
        (f[2] ? '<small class="tkana7days-fh tkana7days-pop"' + D(600 + k * 500) + '>' + f[2] + '</small>' : '<small></small>') + '</div>';
    }).join('') + '</div>' + note(d.note, 600 + d.fields.length * 500);
  };

  /* ---------- lesson builder ----------
     cfg: { level, key (short, unique: c1, m2 ...), id, title, pillar, file, tag, code: [lines], moral, t,
            steps: [{ at: [full note lines], say, head: S, v: view, d: data, wait, t }] } */
  var LABELS = {
    u1: ' stroke', uN: ' strokes', beats: ' beats', screen: 'On screen',
    leg: { h: ['Hiragana', 'blue', 'grammar and native words'], k: ['Katakana', 'green', 'loanwords and names'], j: ['Kanji', 'purple', 'meaning (later)'] },
    flick: ['Tap', 'Flick left', 'Flick up', 'Flick right', 'Flick down']
  };
  var lesson = function (cfg) {
    var P = 'tkana7days-' + cfg.key, w = cfg.id;
    var at = finder(cfg.code, w);
    var ALL = [P + '-hd', P + '-mn', P + '-mo'];
    if (cfg.steps.length < 8 || cfg.steps.length > 10) fail(w, '8-10 steps');
    var steps = cfg.steps.map(function (st, k) {
      if (!V[st.v]) fail(w, 'no view ' + st.v);
      checkS(st.head, w);
      var L = Object.create(LABELS);
      L.ms = 0;
      var html = V[st.v](st.d, w, L), last = k === cfg.steps.length - 1, head = J(st.head);
      return {
        line: at.apply(null, st.at), say: st.say, wait: st.wait || Math.max(4200, L.ms + 2000),
        run: function (a) {
          a.text(P + '-hd', head);
          a.text(P + '-mn', html);
          a.rm(P + '-hd', TONES); a.add(P + '-hd', st.t || cfg.t || 'purple');
          paint(a, ALL, P + '-hd ' + P + '-mn' + (last ? ' ' + P + '-mo' : ''));
        }
      };
    });
    return {
      level: cfg.level, id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.file, tag: cfg.tag,
      code: cfg.code.join('\n'),
      html: I(P + '-hd', 70, 10, '', { w: 660, cls: 'tkana7days-strip purple hidden' }) +
        I(P + '-mn', 20, 66, '', { w: 760, cls: 'hidden' }) +
        I(P + '-mo', 0, 400, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral hidden' }),
      steps: steps
    };
  };
  window.TKANA = { lesson: lesson, ROMA: ROMA, fail: fail };

  /* ================================================================= */
  var S = [];

  /* ======================= 1. Two kana, one sound chart ======================= */
  var PLAN = [['Day 1', 'あ → そ', 'vowels, K and S rows'], ['Day 2', 'た → ん', 'the other 31 hiragana'], ['Days 3–4', 'が · きゃ · っ', 'marks, combos, timing, look-alikes'],
    ['Days 5–6', 'ア → ン', 'katakana and loanwords'], ['Day 7', 'えき · キー', 'signs, typing, your name']];
  if (PLAN.length !== 5) fail('kana-two-scripts', 'plan');
  S.push(lesson({
    level: 'core', key: 'c1', id: 'kana-two-scripts', title: 'Two Kana Sets, One Sound Chart', pillar: 'Overview', file: 'kana-overview.md',
    tag: 'How Japanese mixes <b>hiragana</b>, <b>katakana</b> and kanji, why each kana is one beat, and the <b>sound chart</b> that organises all of them.',
    moral: 'Learn the chart once: hiragana and katakana share every sound',
    code: [
      '# Three scripts in one sentence',
      'Hiragana: grammar endings and native words',
      'Katakana: loanwords, foreign names, emphasis',
      'Kanji: characters that carry meaning (later)',
      '',
      '# One sound, one symbol',
      '46 basic characters in each kana set',
      'Each kana is one beat (a mora)',
      '5 vowels: a i u e o',
      'Consonant + vowel: k + a = ka',
      '',
      '# The sound chart (gojūon)',
      'Rows: a k s t n h m y r w, plus ん',
      'Columns: a i u e o',
      'Same chart for hiragana and katakana',
      '',
      '# Your 7-day plan',
      'Days 1–2: the 46 hiragana',
      'Days 3–4: sound marks, combos, small っ',
      'Days 5–6: katakana and loanwords',
      'Day 7: real signs, typing, review'
    ],
    steps: [
      { at: ['# Three scripts in one sentence', 'Hiragana: grammar endings and native words', 'Katakana: loanwords, foreign names, emphasis', 'Kanji: characters that carry meaning (later)'],
        head: ['日本語の文字', 'にほんごのもじ', 'nihongo no moji', 'Japanese writing'],
        say: 'One everyday sentence uses <b>three scripts</b>: kanji for meaning, <b>katakana</b> for the loanword coffee, and <b>hiragana</b> for the grammar around them.',
        v: 'sentence', d: { parts: [['私', 'j'], ['は', 'h'], ['コーヒー', 'k'], ['を', 'h'], ['飲', 'j'], ['みます', 'h']], ro: 'watashi wa kōhī o nomimasu', en: 'I drink coffee.',
          note: 'No spaces between words: the change of script helps you see where words start.' } },
      { at: ['Hiragana: grammar endings and native words', 'Katakana: loanwords, foreign names, emphasis'], head: ['ひらがなとカタカナ', '', 'hiragana to katakana', 'hiragana and katakana'],
        say: '<b>Hiragana</b> is rounded and writes native words and grammar. <b>Katakana</b> is angular and writes words borrowed from other languages.',
        v: 'cards', d: { items: [
          { h: 'hiragana · rounded', t: 'blue', s: ['ありがとう', '', 'arigatō', 'thank you'] },
          { h: 'katakana · angular', t: 'green', s: ['テレビ', '', 'terebi', 'TV (television)'] },
          { h: 'kanji · meaning', t: 'purple', s: ['山', 'やま', 'yama', 'mountain'] }],
          note: 'A child learns hiragana first; every kanji can also be written in hiragana.' } },
      { at: ['# One sound, one symbol', '46 basic characters in each kana set', 'Each kana is one beat (a mora)'], head: ['一文字・一拍', 'いちもじ・いっぱく', 'ichi moji, ippaku', 'one kana, one beat'],
        say: 'Kana are not letters: each one is a whole <b>syllable-sized beat</b>. Count the kana and you have counted the beats.',
        v: 'beats', d: { words: [[['さ', 'く', 'ら'], 'sakura', 'cherry blossom'], [['カ', 'メ', 'ラ'], 'kamera', 'camera'], [['ね', 'こ'], 'neko', 'cat']] } },
      { at: ['5 vowels: a i u e o'], head: ['あいうえお', '', 'a i u e o', 'the five vowels'],
        say: 'Japanese has only <b>five vowels</b>, always said the same short, clean way. Every kana ends in one of them, except ん.',
        v: 'rows', d: { cols: ['kana', 'romaji', 'sounds like'], ct: ['blue', 'purple', 'gray'], w: '120px 120px 1fr', rows: [
          [['あ', 'ア'], 'a', '“a” in father, but short'], [['い', 'イ'], 'i', '“ee” in see, short'], [['う', 'ウ'], 'u', '“oo” in food, lips not rounded'],
          [['え', 'エ'], 'e', '“e” in pet'], [['お', 'オ'], 'o', '“o” in more, short']] } },
      { at: ['Consonant + vowel: k + a = ka'], head: ['子音＋母音', 'しいん＋ぼいん', 'shiin + boin', 'consonant + vowel'],
        say: 'Most kana are a <b>consonant plus a vowel</b>: k + a gives か ka. Learn the five vowels and each new row is five easy sounds.',
        v: 'flow', d: { from: ['k + a', '', '', 'a consonant and a vowel'], via: ['one kana', 'one beat'], to: ['か', '', 'ka', 'one symbol'], t: 'blue',
          chips: ['k + i = き', 'k + u = く', 'k + e = け', 'k + o = こ'] } },
      { at: ['# The sound chart (gojūon)', 'Rows: a k s t n h m y r w, plus ん', 'Columns: a i u e o'], head: ['五十音図', 'ごじゅうおんず', 'gojūonzu', 'the sound chart'],
        say: 'All 46 hiragana fit in one <b>chart</b>: each column here is a consonant row (k, s, t ...), each line a vowel. Dictionaries use this order too.',
        v: 'grid', d: { keys: ['a', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'nn'], script: 'h',
          note: 'Gaps are normal: the y and w rows have only a few kana.' } },
      { at: ['Rows: a k s t n h m y r w, plus ん'], head: ['か行', 'かぎょう', 'ka-gyō', 'the K row'],
        say: 'Read one column top to bottom: か き く け こ, ka ki ku ke ko. Same consonant, five vowels: that is a <b>row</b> (行, gyō).',
        v: 'grid', d: { keys: ['a', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'nn'], script: 'h', on: ['a', 'k'],
          note: 'Learn the vowels first, then add one consonant row at a time.' } },
      { at: ['Same chart for hiragana and katakana'], head: ['カタカナの五十音図', 'カタカナのごじゅうおんず', 'katakana no gojūonzu', 'the katakana chart'],
        say: 'Katakana uses the <b>very same chart</b>: same sounds in the same places, only the shapes change. Learn the sounds once.',
        v: 'grid', d: { keys: ['a', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'nn'], script: 'k',
          note: 'あ and ア are both <b>a</b>; か and カ are both <b>ka</b>.' } },
      { at: ['# Your 7-day plan', 'Days 1–2: the 46 hiragana', 'Days 3–4: sound marks, combos, small っ', 'Days 5–6: katakana and loanwords', 'Day 7: real signs, typing, review'],
        head: ['七日間の計画', 'なのかかんのけいかく', 'nanokakan no keikaku', 'the 7-day plan'], wait: 5200,
        say: 'The plan: <b>hiragana</b> on days 1–2, sound marks and timing on days 3–4, <b>katakana</b> on days 5–6, and real-world reading and typing on day 7.',
        v: 'rows', d: { cols: ['when', 'kana', 'focus'], ct: ['purple', 'blue', 'gray'], w: '130px 170px 1fr',
          rows: PLAN.map(function (p) { return [p[0], p[1], p[2]]; }), note: 'About 30–45 minutes a day, plus short reviews.' } }
    ]
  }));

  /* ======================= 2. Day 1: vowels, K and S rows ======================= */
  S.push(lesson({
    level: 'core', key: 'c2', id: 'kana-day1-aks', title: 'Day 1: あ to そ (Vowels, K and S Rows)', pillar: 'Hiragana', file: 'kana-day1.md',
    tag: 'Your first <b>15 hiragana</b> with animated stroke order, memory hooks and a quick reading game.',
    moral: 'Say it, write it, read it in a word: three passes fix a kana',
    code: [
      '# Vowels · あいうえお',
      'あ a · い i · う u · え e · お o',
      'Strokes go top to bottom, left to right',
      '',
      '# K row · かきくけこ',
      'か ka · き ki · く ku · け ke · こ ko',
      '',
      '# S row · さしすせそ',
      'さ sa · し shi (not si) · す su · せ se · そ so',
      '',
      '# Memory hooks',
      'い: two reeds by a stream (i)',
      'く: an open beak calling “ku”',
      'し: a fish hook: “she” goes fishing',
      'こ: two koi swimming side by side',
      '',
      '# Practice loop',
      'See it, say it, write it three times',
      'Then read it inside a real word'
    ],
    steps: [
      { at: ['# Vowels · あいうえお', 'あ a · い i · う u · え e · お o', 'Strokes go top to bottom, left to right'], head: ['あいうえお', '', 'a i u e o', 'the vowels'],
        say: 'Watch the <b>stroke order</b>: numbers mark where each stroke starts. Strokes go top to bottom and left to right.',
        v: 'strokes', d: { ch: [['あ', 'a', 'arms open: “Ah!”'], ['い', 'i', 'two reeds'], ['う', 'u', 'a mouth saying “oo”'], ['え', 'e', 'a dancer’s leg out'], ['お', 'o', 'a golfer swinging']] } },
      { at: ['あ a · い i · う u · え e · お o'], head: ['あ', '', 'a', 'the first kana'],
        say: '<b>あ</b> has three strokes: across, down, then one loop that sweeps round to the right.',
        v: 'big', d: { ch: 'あ', ro: 'a', hook: 'A cross with a loop: someone opening their arms to say “Ah!”',
          notes: ['① short line across', '② long line down, slightly curved', '③ cross back, loop round, finish to the right'] } },
      { at: ['# K row · かきくけこ', 'か ka · き ki · く ku · け ke · こ ko'], head: ['か行', 'かぎょう', 'ka-gyō', 'the K row'],
        say: 'The <b>K row</b>: the same five vowels with a k in front. か has a small extra stroke on the right.',
        v: 'strokes', d: { ch: [['か', 'ka', 'a blade and a spark'], ['き', 'ki', 'a key with two teeth'], ['く', 'ku', 'an open beak'], ['け', 'ke', 'a gate post'], ['こ', 'ko', 'two koi']] } },
      { at: ['# Memory hooks', 'い: two reeds by a stream (i)', 'く: an open beak calling “ku”', 'こ: two koi swimming side by side'], head: ['覚え方', 'おぼえかた', 'oboekata', 'memory hooks'],
        say: 'A <b>memory hook</b> links the shape to the sound. Make it silly: silly pictures stick.',
        v: 'cards', d: { items: [
          { h: 'i', t: 'blue', big: 'い', n: 'Two reeds standing by a stream: <b>i</b>' },
          { h: 'ku', t: 'green', big: 'く', n: 'An open beak calling <b>“ku, ku”</b>' },
          { h: 'ko', t: 'amber', big: 'こ', n: 'Two little <b>koi</b> swimming side by side' }] } },
      { at: ['# S row · さしすせそ', 'さ sa · し shi (not si) · す su · せ se · そ so'], head: ['さ行', 'さぎょう', 'sa-gyō', 'the S row'],
        say: 'The <b>S row</b>. し is one smooth stroke; そ is also written in one zigzag stroke here.',
        v: 'strokes', d: { ch: [['さ', 'sa', 'a sail curving left'], ['し', 'shi', 'a fish hook'], ['す', 'su', 'a swing with a loop'], ['せ', 'se', 'a chair seen side-on'], ['そ', 'so', 'a zigzag road']] } },
      { at: ['さ sa · し shi (not si) · す su · せ se · そ so', 'し: a fish hook: “she” goes fishing'], head: ['し', '', 'shi', 'not “si”'],
        say: 's + i is not “si”: it is <b>shi</b>. The Hepburn romaji used on signs and maps writes it that way.',
        v: 'flow', d: { from: ['s + i', '', '', 'what you might expect'], via: ['sounds like', 'shi'], to: ['し', '', 'shi', 'as in sushi'], t: 'red',
          chips: ['すし · sushi', 'しお · shio (salt)', 'いし · ishi (stone)'], note: 'Hook: し looks like a fish hook, and <b>she</b> goes fishing.' } },
      { at: ['Then read it inside a real word'], head: ['ことば', '', 'kotoba', 'words you can read now'],
        say: 'With only these 15 kana you can already read <b>real words</b>. Read each one aloud before you look at the romaji.',
        v: 'cards', d: { items: [
          { h: 'morning', t: 'blue', s: ['あさ', '', 'asa', 'morning'] },
          { h: 'house', t: 'green', s: ['いえ', '', 'ie', 'house, home'] },
          { h: 'face', t: 'amber', s: ['かお', '', 'kao', 'face'] },
          { h: 'sushi', t: 'purple', s: ['すし', '', 'sushi', 'sushi'] }] } },
      { at: ['あ a · い i · う u · え e · お o', 'か ka · き ki · く ku · け ke · こ ko', 'さ sa · し shi (not si) · す su · せ se · そ so'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Quick game: say each kana out loud <b>before</b> its romaji drops in. Mixed order, no peeking.',
        v: 'flash', d: { items: [['え', 'e'], ['こ', 'ko'], ['す', 'su'], ['い', 'i'], ['か', 'ka'], ['そ', 'so'], ['あ', 'a'], ['け', 'ke'], ['し', 'shi'], ['う', 'u'], ['き', 'ki'], ['せ', 'se'], ['お', 'o'], ['く', 'ku'], ['さ', 'sa']] } },
      { at: ['# Practice loop', 'See it, say it, write it three times', 'Then read it inside a real word'], head: ['練習のしかた', 'れんしゅうのしかた', 'renshū no shikata', 'how to practise'],
        say: 'The daily loop: <b>see</b> the kana, <b>say</b> it, <b>write</b> it three times in stroke order, then read it in a word.',
        v: 'rows', d: { cols: ['step', 'do this', 'why'], ct: ['purple', 'blue', 'gray'], w: '120px 1fr 1fr', rows: [
          ['1 · see', 'Look at the shape and its hook', 'Builds the picture'], ['2 · say', 'Say the sound aloud', 'Links shape and sound'],
          ['3 · write', 'Write it three times, in order', 'Hand memory lasts'], ['4 · read', 'Find it in a word', 'Real use, not a list']] } }
    ]
  }));

  /* ======================= 3. Day 2: T, N and H rows ======================= */
  S.push(lesson({
    level: 'core', key: 'c3', id: 'kana-day2-tnh', title: 'Day 2: た to ほ (T, N and H Rows)', pillar: 'Hiragana', file: 'kana-day2-tnh.md',
    tag: 'Fifteen more hiragana, the three <b>odd sounds</b> chi, tsu and fu, and why は and へ change their sound as particles.',
    moral: 'ち chi, つ tsu, ふ fu: three rows, three odd sounds to remember',
    code: [
      '# T row · たちつてと',
      'た ta · ち chi · つ tsu · て te · と to',
      '',
      '# N row · なにぬねの',
      'な na · に ni · ぬ nu · ね ne · の no',
      '',
      '# H row · はひふへほ',
      'は ha · ひ hi · ふ fu · へ he · ほ ho',
      'Particle は is read wa · particle へ is read e',
      '',
      '# Odd sounds',
      'ち chi · つ tsu · ふ fu (lips barely touch)',
      '',
      '# Memory hooks',
      'つ: a wave rolling in: “tsunami”',
      'て: a hand reaching out: “te” means hand',
      'の: a “no entry” swirl',
      'ほ: は with a lid on top: “ho, ho”',
      '',
      '# Quick check',
      'Read each kana aloud before the answer appears'
    ],
    steps: [
      { at: ['# T row · たちつてと', 'た ta · ち chi · つ tsu · て te · と to'], head: ['た行', 'たぎょう', 'ta-gyō', 'the T row'],
        say: 'The <b>T row</b>. Two of its sounds break the pattern: ち is <b>chi</b> and つ is <b>tsu</b>.',
        v: 'strokes', d: { ch: [['た', 'ta', '“ta” = t + a shape'], ['ち', 'chi', 'a round chin'], ['つ', 'tsu', 'a wave: tsunami'], ['て', 'te', 'a hand reaching out'], ['と', 'to', 'a toe with a thorn']] } },
      { at: ['# Odd sounds', 'ち chi · つ tsu · ふ fu (lips barely touch)'], head: ['特別な音', 'とくべつなおと', 'tokubetsu na oto', 'odd sounds'],
        say: 'Three kana do not follow “consonant + vowel” exactly. Say <b>tsu</b> like the end of “cats” plus u.',
        v: 'rows', d: { cols: ['you might expect', 'kana', 'real sound', 'in a word'], ct: ['gray', 'blue', 'red', 'green'], w: '1fr 90px 1fr 1.4fr', rows: [
          ['ti', 'ち', 'chi', ['ちず', 'chizu · map']], ['tu', 'つ', 'tsu', ['つくえ', 'tsukue · desk']], ['hu', 'ふ', 'fu', ['ふね', 'fune · boat']]],
          note: 'ふ <b>fu</b>: blow gently, lips almost touching, teeth not on the lip.' } },
      { at: ['# N row · なにぬねの', 'な na · に ni · ぬ nu · ね ne · の no'], head: ['な行', 'なぎょう', 'na-gyō', 'the N row'],
        say: 'The <b>N row</b> is regular: na ni nu ne no. の is a single swirl, one of the most common kana of all.',
        v: 'strokes', d: { ch: [['な', 'na', 'a knot'], ['に', 'ni', 'a knee and two lines'], ['ぬ', 'nu', 'noodles with a loop'], ['ね', 'ne', 'a cat’s curled tail'], ['の', 'no', 'a “no entry” swirl']] } },
      { at: ['# H row · はひふへほ', 'は ha · ひ hi · ふ fu · へ he · ほ ho'], head: ['は行', 'はぎょう', 'ha-gyō', 'the H row'],
        say: 'The <b>H row</b>. ふ (fu) is the odd one here, and it takes four separate strokes.',
        v: 'strokes', d: { ch: [['は', 'ha', 'a hat by a post'], ['ひ', 'hi', 'a big smile'], ['ふ', 'fu', 'a dancer with arms out'], ['へ', 'he', 'a hill top'], ['ほ', 'ho', 'は with a lid']] } },
      { at: ['ち chi · つ tsu · ふ fu (lips barely touch)'], head: ['ふ', '', 'fu', 'four strokes'],
        say: '<b>ふ</b>: a small dot-like stroke on top, a curve in the middle, then two side marks left and right.',
        v: 'big', d: { ch: 'ふ', ro: 'fu', t: 'green', hook: 'A little dancer: head, body and two arms swinging out',
          notes: ['① short tick at the top', '② the curving middle', '③ left mark', '④ right mark'] } },
      { at: ['Particle は is read wa · particle へ is read e'], head: ['助詞の「は」と「へ」', 'じょしの「は」と「へ」', 'joshi no “wa” to “e”', 'は and へ as particles'],
        say: 'Two spelling quirks: the topic particle は is said <b>wa</b>, and the direction particle へ is said <b>e</b>. Inside words they keep ha and he.',
        v: 'cards', d: { items: [
          { h: 'in a word: ha', t: 'blue', s: ['はな', '', 'hana', 'flower'] },
          { h: 'particle: wa', t: 'red', s: ['これは ねこ', '', 'kore wa neko', 'This is a cat.'] },
          { h: 'particle: e', t: 'amber', s: ['うちへ', '', 'uchi e', 'towards home'] }],
          note: 'Old spelling kept for grammar: you will see it in almost every sentence.' } },
      { at: ['# Memory hooks', 'つ: a wave rolling in: “tsunami”', 'て: a hand reaching out: “te” means hand', 'の: a “no entry” swirl', 'ほ: は with a lid on top: “ho, ho”'], head: ['覚え方', 'おぼえかた', 'oboekata', 'memory hooks'],
        say: 'Hooks for today: a wave for つ, a reaching hand for て, a “no” swirl for の, and は wearing a lid for ほ.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'tsu', t: 'blue', big: 'つ', n: 'A wave rolling in: <b>tsu</b>nami' },
          { h: 'te', t: 'green', big: 'て', n: 'A hand reaching out: て (te) means <b>hand</b>' },
          { h: 'no', t: 'red', big: 'の', n: 'A round “<b>no</b> entry” swirl' },
          { h: 'ho', t: 'amber', big: 'ほ', n: 'は with a lid on top: “<b>ho</b>, ho”' }] } },
      { at: ['# Quick check', 'Read each kana aloud before the answer appears'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Quick game with today’s rows, mixed with a few from day 1. Say it first, then check.',
        v: 'flash', d: { items: [['ね', 'ne'], ['ち', 'chi'], ['ほ', 'ho'], ['と', 'to'], ['ふ', 'fu'], ['ぬ', 'nu'], ['た', 'ta'], ['ひ', 'hi'], ['の', 'no'], ['つ', 'tsu'], ['へ', 'he'], ['な', 'na'], ['て', 'te'], ['は', 'ha'], ['に', 'ni']] } },
      { at: ['た ta · ち chi · つ tsu · て te · と to', 'な na · に ni · ぬ nu · ね ne · の no', 'は ha · ひ hi · ふ fu · へ he · ほ ho'], head: ['読めることば', 'よめることば', 'yomeru kotoba', 'words you can read'],
        say: 'Now read <b>real words</b> built from days 1 and 2. Each one uses at least one new kana.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'cat', t: 'blue', s: ['ねこ', '', 'neko', 'cat'] },
          { h: 'person', t: 'green', s: ['ひと', '', 'hito', 'person'] },
          { h: 'summer', t: 'amber', s: ['なつ', '', 'natsu', 'summer'] },
          { h: 'boat', t: 'purple', s: ['ふね', '', 'fune', 'boat, ship'] }] } }
    ]
  }));

  /* ======================= 4. Day 2: M, Y, R, W and ん ======================= */
  var HIRA_DONE = ['a', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'nn'];
  S.push(lesson({
    level: 'core', key: 'c4', id: 'kana-day2-mn', title: 'Day 2: ま to ん (M, Y, R, W and ん)', pillar: 'Hiragana', file: 'kana-day2-mn.md',
    tag: 'The last 16 hiragana: the M, Y, R and W rows, the object particle を and <b>ん</b>, the only kana with no vowel.',
    moral: 'All 46 hiragana: you can now sound out any word written in kana',
    code: [
      '# M row · まみむめも',
      'ま ma · み mi · む mu · め me · も mo',
      '',
      '# Y row · やゆよ',
      'や ya · ゆ yu · よ yo (only three)',
      '',
      '# R row · らりるれろ',
      'ら ra · り ri · る ru · れ re · ろ ro',
      'R is one light tap of the tongue',
      '',
      '# W row and ん',
      'わ wa · を o (object particle only)',
      'ん n: the only kana with no vowel',
      'ん is a full beat of its own',
      '',
      '# All 46 hiragana done'
    ],
    steps: [
      { at: ['# M row · まみむめも', 'ま ma · み mi · む mu · め me · も mo'], head: ['ま行', 'まぎょう', 'ma-gyō', 'the M row'],
        say: 'The <b>M row</b> is regular. Notice how も starts with its long curved stroke, then the two short lines.',
        v: 'strokes', d: { ch: [['ま', 'ma', 'a mama with a bun'], ['み', 'mi', 'the number 21'], ['む', 'mu', 'a cow saying “moo”'], ['め', 'me', 'an eye'], ['も', 'mo', 'a fish hook with bait']] } },
      { at: ['# Y row · やゆよ', 'や ya · ゆ yu · よ yo (only three)'], head: ['や行', 'やぎょう', 'ya-gyō', 'the Y row'],
        say: 'The <b>Y row</b> has only three kana: や ゆ よ. Remember them well: small versions come back on day 3.',
        v: 'strokes', d: { ch: [['や', 'ya', 'a yak’s horns'], ['ゆ', 'yu', 'a fish swimming'], ['よ', 'yo', 'a yo-yo on a string']] } },
      { at: ['# R row · らりるれろ', 'ら ra · り ri · る ru · れ re · ろ ro'], head: ['ら行', 'らぎょう', 'ra-gyō', 'the R row'],
        say: 'The <b>R row</b>. る ends in a little loop and ろ does not: keep that in mind for day 4.',
        v: 'strokes', d: { ch: [['ら', 'ra', 'a rabbit'], ['り', 'ri', 'a long ribbon'], ['る', 'ru', 'a loop like a ruby ring'], ['れ', 're', 'a leg kicking out'], ['ろ', 'ro', 'an open road']] } },
      { at: ['R is one light tap of the tongue'], head: ['らりるれろの発音', 'らりるれろのはつおん', 'rarirurero no hatsuon', 'saying the R'],
        say: 'Japanese r is <b>one quick tap</b> of the tongue behind the top teeth: somewhere between r, l and d. No rolling, no long “rrr”.',
        v: 'cards', d: { items: [
          { h: 'cherry blossom', t: 'blue', s: ['さくら', '', 'sakura', 'tap once on ら'] },
          { h: 'night', t: 'green', s: ['よる', '', 'yoru', 'tap once on る'] },
          { h: 'colour', t: 'amber', s: ['いろ', '', 'iro', 'tap once on ろ'] }],
          note: 'Tip: say “la” with your tongue flicking forward fast. That is close to ら.' } },
      { at: ['# W row and ん', 'わ wa · を o (object particle only)', 'ん n: the only kana with no vowel'], head: ['わ・を・ん', '', 'wa, o, n', 'the last three'],
        say: 'Last row: <b>わ</b> wa, <b>を</b> o and <b>ん</b> n. を sounds just like お, but it is used only as a particle.',
        v: 'strokes', d: { ch: [['わ', 'wa', 'a swan curving back'], ['を', 'o', 'a person bowing'], ['ん', 'n', 'a lowercase n']] } },
      { at: ['わ wa · を o (object particle only)'], head: ['助詞の「を」', 'じょしの「を」', 'joshi no “o”', 'the particle を'],
        say: 'を marks the <b>object</b> of a verb: the thing you read, eat or buy. In normal words you write お.',
        v: 'cards', d: { items: [
          { h: 'particle を', t: 'red', s: ['ほんを よむ', '', 'hon o yomu', 'read a book'] },
          { h: 'particle を', t: 'red', s: ['みずを のむ', '', 'mizu o nomu', 'drink water'] },
          { h: 'a word with お', t: 'blue', s: ['おかね', '', 'okane', 'money'] }],
          note: 'Same sound, two kana: を for the particle, お everywhere else.' } },
      { at: ['ん n: the only kana with no vowel', 'ん is a full beat of its own'], head: ['ん', '', 'n', 'a beat of its own'],
        say: '<b>ん</b> has no vowel, but it still gets a <b>full beat</b>. Clap the beats and ん gets its own clap.',
        v: 'beats', d: { words: [[['ほ', 'ん'], 'hon', 'book', [1]], [['み', 'か', 'ん'], 'mikan', 'mandarin orange', [2]], [['て', 'ん', 'き'], 'tenki', 'weather', [1]]] } },
      { at: ['# All 46 hiragana done'], head: ['ひらがな 46字', 'ひらがな よんじゅうろくじ', 'hiragana yonjūroku ji', 'all 46 hiragana'],
        say: 'That is the whole chart: <b>46 hiragana</b>. Every word in Japanese can now be sounded out once it is written in kana.',
        v: 'grid', d: { keys: HIRA_DONE, script: 'h', on: HIRA_DONE, note: 'Two days, 46 kana. Next: two small marks that add 25 new sounds.' } },
      { at: ['ま ma · み mi · む mu · め me · も mo', 'ら ra · り ri · る ru · れ re · ろ ro', 'わ wa · を o (object particle only)'], head: ['クイックゲーム', '', 'kuikku gēmu', 'quick game'],
        say: 'Final game for hiragana: today’s last rows in mixed order. Beat the timer.',
        v: 'flash', d: { items: [['め', 'me'], ['ろ', 'ro'], ['ゆ', 'yu'], ['を', 'o'], ['む', 'mu'], ['わ', 'wa'], ['れ', 're'], ['み', 'mi'], ['や', 'ya'], ['ん', 'n'], ['る', 'ru'], ['も', 'mo'], ['り', 'ri'], ['よ', 'yo'], ['ら', 'ra']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kana-two-scripts': {
      facts: [['ひらがな hiragana', 'Rounded kana for grammar endings, particles and native words'], ['カタカナ katakana', 'Angular kana for loanwords, foreign names and emphasis'],
        ['漢字 kanji', 'Characters that carry meaning; read with kana help (furigana) at first'], ['拍 mora', 'One beat of timing; each kana is one beat'],
        ['五十音 gojūon', 'The sound chart that orders kana: a k s t n h m y r w + ん']],
      pitfalls: ['Treating kana like letters (k, a): each kana is a whole beat.', 'Learning katakana as a separate set of sounds; it is the same chart.',
        'Relying on romaji for weeks: it slows reading down later.', 'Skipping stroke order; it makes handwriting hard to read and kana easy to confuse.'],
      uses: ['Reading signs, menus and packaging when you travel or live in Japan.', 'Reading furigana above kanji in learner books and children’s books.',
        'Typing Japanese: every keyboard method starts from kana.'],
      interview: [{ q: 'Why does Japanese need both hiragana and katakana?', a: 'They share the sounds but do different jobs: hiragana writes grammar and native words, katakana marks loanwords, foreign names and emphasis, so the script itself tells you something about the word.' },
        { q: 'How many beats does さくら have?', a: 'Three: さ・く・ら. Each kana is one beat (mora).' }]
    },
    'kana-day1-aks': {
      facts: [['あいうえお', 'a i u e o: the five vowels'], ['かきくけこ', 'ka ki ku ke ko'], ['さしすせそ', 'sa shi su se so (し is shi)'],
        ['書き順 kakijun', 'Stroke order: top to bottom, left to right'], ['Hepburn romaji', 'The spelling used on signs and in passports: shi, chi, tsu, fu']],
      pitfalls: ['Writing し as “si”; it is shi.', 'Drawing あ in the wrong order so the loop ends up on the left.',
        'Mixing き and さ: き has two crossing lines, さ only one.', 'Learning by staring at a chart instead of writing and saying each kana.'],
      uses: ['Reading short words such as あさ, いえ, かお and すし.', 'Recognising the first kana on menus, signs and product labels.'],
      interview: [{ q: 'Which kana on day 1 does not follow the s + vowel pattern?', a: 'し: it is said shi, not si.' }]
    },
    'kana-day2-tnh': {
      facts: [['たちつてと', 'ta chi tsu te to'], ['なにぬねの', 'na ni nu ne no'], ['はひふへほ', 'ha hi fu he ho'],
        ['は as a particle', 'Read wa: これは (kore wa)'], ['へ as a particle', 'Read e: うちへ (uchi e)']],
      pitfalls: ['Reading the particle は as ha.', 'Saying “tu” for つ or “hu” for ふ with the teeth on the lip.', 'Confusing ぬ and ね, which both end in a loop: compare their first stroke.'],
      uses: ['Reading the topic marker は in almost every sentence.', 'Reading common words: ねこ, ひと, なつ, ふね.'],
      interview: [{ q: 'In これは ねこ, how is は read and why?', a: 'As wa: it is the topic particle, which keeps an old spelling with は.' }]
    },
    'kana-day2-mn': {
      facts: [['まみむめも', 'ma mi mu me mo'], ['やゆよ', 'ya yu yo: only three kana'], ['らりるれろ', 'ra ri ru re ro: one tongue tap'],
        ['を', 'Read o; used only as the object particle'], ['ん', 'n: no vowel, but a full beat']],
      pitfalls: ['Writing お for the particle: it is を (ほんを よむ).', 'Giving ん half a beat: ほん is two beats.', 'Rolling the r or saying an English r.'],
      uses: ['Reading the object particle を in sentences.', 'Reading words with ん such as ほん, みかん, てんき.'],
      interview: [{ q: 'How many beats does みかん have?', a: 'Three: み・か・ん. ん counts as a full beat.' }]
    }
  });
})();

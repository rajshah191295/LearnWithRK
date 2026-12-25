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
    '# ひらがな hiragana · 46の基本の音',
    '5つの母音: あ a · い i · う u · え e · お o',
    'ほかのかなはすべて 子音 + 母音',
    'か行: か ki く け こ (k + 母音)',
    '',
    '# パターンから外れる音',
    'し shi · ち chi · つ tsu · ふ fu',
    'や行はかなが3つ: や ゆ よ',
    'わ行: わ と を (を は「お」と読みます)',
    'ん n は単独: 母音のない唯一のかな',
    '',
    '# 2つの記号で音が変わります',
    '゛ dakuten: か→が  さ→ざ  た→だ  は→ば',
    '゜ 半濁点: は→ぱ (は行だけ)',
    'じ と ぢ はどちらも「ji」、ず と づ はどちらも「zu」',
    '',
    '# ことばを読む',
    'さくら sakura · ねこ neko',
    '左から右へ読みます。かな1つ = 1拍'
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
    { cells: [[2, 0], [1, 2], [8, 0]], s: ['さくら', '', 'sakura', '桜'] },
    { cells: [[4, 3], [1, 4]], s: ['ねこ', '', 'neko', 'ねこ'] }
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
    level: 'core', id: 'n5-hiragana', title: 'ひらがな: 行と2つの記号', pillar: '文字', file: 'n5-hiragana.md',
    tag: '46の基本のひらがなは一つの表に収まります: <b>5つの母音</b>、<b>子音 + 母音</b>の行、そして音を増やす2つの小さな記号です。',
    code: hgCode.join('\n'),
    html: strip('tjlptn5-c-1-st') +
      I('tjlptn5-c-1-gr', 20, 58, hgGridHtml, { w: 760, cls: 'card gray tjlptn5-c-chart hidden' }) +
      I('tjlptn5-c-1-mk', 20, 364, '', { w: 760, cls: 'tjlptn5-c-mk hidden' }) +
      I('tjlptn5-c-1-wd', 20, 360, '<div class="tjlptn5-c-words">' + HG_W.map(function (w) { return '<div>' + J(w.s) + '</div>'; }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      moral('tjlptn5-c-1-moral', '5つの母音を覚えれば、あとは各行が同じ5つに子音を一つ足したものです'),
    steps: [
      { line: hgAt('# ひらがな', '5つの母音: あ a · い i · う u · え e · お o'), say: '日本語の母音は<b>5つ</b>だけです: あ a、い i、う u、え e、お o。これが表の最初の列になります。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['あいうえお', '', 'a i u e o', '5つの母音']));
        hgPaint(a, { cols: [0] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3600 },
      { line: hgAt('ほかのかなはすべて 子音 + 母音', 'か行: か ki く け こ (k + 母音)'), say: 'ほかのかなはすべて<b>子音 + その母音のどれか</b>です。か行は k + a i u e o: ka ki ku ke ko。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['かきくけこ', '', 'ka ki ku ke ko', 'k + 5つの母音']));
        hgPaint(a, { cols: [0, 1] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3600 },
      { line: hgAt('し shi'), say: 'パターンから少し外れるかなもあります: <b>し shi</b>、<b>ち chi</b>、<b>つ tsu</b> (si, ti, tu ではありません)。ローマ字のとおりに発音しましょう。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['し・ち・つ', '', 'shi · chi · tsu', 'さ行とた行の例外']));
        hgPaint(a, { cols: [2, 3], warn: ['2-1', '3-1', '3-2'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3800 },
      { line: hgAt('し shi'), say: 'な行・は行・ま行は規則的ですが、<b>ふ fu</b>だけは別です。「f」と「h」の間のやわらかい音で、歯ではなく唇で出します。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['な・は・ま', '', 'な行 · は行 · ま行', 'ふ は fu と読みます']));
        hgPaint(a, { cols: [4, 5, 6], warn: ['5-2'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 3800 },
      { line: hgAt('や行はかなが3つ: や ゆ よ', 'わ行: わ と を (を は「お」と読みます)', 'ん n は単独: 母音のない唯一のかな'), say: 'や行のかなは<b>3つ</b>だけ、わ行は2つだけです。<b>を</b>は「お」と読み、<b>ん</b>は母音のない唯一のかなです。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['や・ら・わ・ん', '', 'ya · ra · wa · n', '短い行と ん']));
        hgPaint(a, { cols: [7, 8, 9, 10], warn: ['9-4', '10-0'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr');
      }, wait: 4000 },
      { line: hgAt('# 2つの記号で音が変わります', '゛ dakuten', 'じ と ぢ はどちらも「ji」、ず と づ はどちらも「zu」'), say: '2つの小さな点<b>゛</b>(濁点)で音がにごります: <b>k→g、s→z、t→d、h→b</b>。ぢ と づ は じ と ず と同じ音で、あまり使いません。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['か → が', '', 'ka → ga', '濁点 ゛ で音がにごります']));
        a.text('tjlptn5-c-1-mk', '<div class="tjlptn5-chips"><span class="chip green"><b>゛</b> 濁点</span><span class="chip green">k → g</span><span class="chip green">s → z</span><span class="chip green">t → d</span><span class="chip green">h → b</span></div>');
        hgPaint(a, { vo: { 1: 'dak', 2: 'dak', 3: 'dak', 5: 'dak' }, cols: [1, 2, 3, 5], warn: ['3-1', '3-2'] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-mk');
      }, wait: 4200 },
      { line: hgAt('゜ 半濁点: は→ぱ (は行だけ)'), say: '小さな丸<b>゜</b>(半濁点)は は行だけにつきます: <b>は→ぱ pa</b>。つまり一つの行から ha、ba、pa の3つの音ができます。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['は → ば → ぱ', '', 'ha → ba → pa', '1つの行から3つの音']));
        a.text('tjlptn5-c-1-mk', '<div class="tjlptn5-chips"><span class="chip">は ha</span><span class="chip green"><b>゛</b> ば ba</span><span class="chip purple"><b>゜</b> ぱ pa</span></div>');
        hgPaint(a, { vo: { 5: 'han' }, cols: [5] });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-mk');
      }, wait: 3800 },
      { line: hgAt('# ことばを読む', 'さくら', '左から右へ読みます。かな1つ = 1拍'), say: 'では読んでみましょう。表からかなを一つずつ選びます。<b>さ・く・ら</b> は sakura、<b>ね・こ</b> は neko。かな1つが1拍です。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['よんでみよう', '', 'yonde miyō', '読んでみよう']));
        var lit = [];
        HG_W.forEach(function (w) { w.cells.forEach(function (c) { lit.push(c[0] + '-' + c[1]); }); });
        hgPaint(a, { lit: lit });
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-wd');
        lit.forEach(function (k, n) { a.later(300 + n * 350, function () { var p = k.split('-'); a.flash(hgId(+p[0], +p[1])); }); });
      }, wait: 4200 },
      { line: hgAt('# ひらがな', 'ほかのかなはすべて 子音 + 母音'), say: '表全体は同じ考え方のくり返しです: <b>5つの母音</b>に子音を一つずつ足すだけ。かな一つずつではなく、行ごとに覚えましょう。', run: function (a) {
        a.text('tjlptn5-c-1-st', J(['ごじゅうおん', '', 'gojūon', '五十音表']));
        hgPaint(a, {});
        paint(a, HG_ALL, 'tjlptn5-c-1-st tjlptn5-c-1-gr tjlptn5-c-1-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Katakana for loanwords ======================= */
  var kkCode = [
    '# カタカナ katakana · 同じ音、新しい形',
    'ア イ ウ エ オ = あ い う え お',
    '',
    '# 使う場面',
    '- 外来語: テレビ terebi',
    '- 外国の名前: エマ Ema',
    '- 音を表すことばや強調: ドキドキ',
    '',
    '# 外来語を作る',
    '英語の音 → いちばん近い日本語の拍',
    '子音だけのところに母音を足します: milk → ミルク',
    'l も r も ラ行になります',
    '長い音 = ー (長音記号): ケーキ kēki',
    '',
    '# にている字',
    'シ shi / ツ tsu · ソ so / ン n',
    'シ ン: 線が左下から上へはね上がります',
    'ツ ソ: 線が上から下へおります',
    '',
    '# 練習',
    'カフェのメニューを読み、自分の名前を書きます'
  ];
  var kkAt = finder(kkCode, 'n5-katakana');
  var KK_P = [['ア', 'あ', 'a'], ['イ', 'い', 'i'], ['ウ', 'う', 'u'], ['エ', 'え', 'e'], ['オ', 'お', 'o'],
    ['カ', 'か', 'ka'], ['キ', 'き', 'ki'], ['ク', 'く', 'ku'], ['ケ', 'け', 'ke'], ['コ', 'こ', 'ko']];
  /* loanword builds: English, kana beats, romaji beats, amber beats (index), meaning, note */
  var KK_B = {
    taxi: { en: 'taxi', k: ['タ', 'ク', 'シ', 'ー'], r: ['ta', 'ku', 'shi', '—'], amb: [], s: ['タクシー', '', 'takushī', 'taxi'], n: 'x = k + s → ク + シ' },
    milk: { en: 'milk', k: ['ミ', 'ル', 'ク'], r: ['mi', 'ru', 'ku'], amb: [1, 2], s: ['ミルク', '', 'miruku', 'milk'], n: 'l → ル (r の音) · k のあとに母音 u' },
    cake: { en: 'cake', k: ['ケ', 'ー', 'キ'], r: ['ke', '—', 'ki'], amb: [1], s: ['ケーキ', '', 'kēki', 'cake'], n: 'ー は直前の母音をのばします' },
    tom: { en: 'トム', k: ['ト', 'ム'], r: ['to', 'mu'], amb: [1], s: ['トム', '', 'Tomu', 'トム (名前)'], n: '最後の m → ム mu' }
  };
  Object.keys(KK_B).forEach(function (k) { var b = KK_B[k]; checkS(b.s.map(function (v) { return v || '-'; }), 'n5-katakana'); if (b.k.join('') !== b.s[0] || b.k.length !== b.r.length || b.k.length > 5) throw new Error('n5-katakana: build ' + k); });
  var KK_USE = [
    ['外来語', ['テレビ', '', 'terebi', 'テレビ'], 'blue'],
    ['外国の名前', ['エマ', '', 'Ema', 'エマ'], 'green'],
    ['擬音語', ['ドキドキ', '', 'dokidoki', 'ドキドキする'], 'amber']
  ];
  var KK_L = [['シ', 'shi', '上へ ↗'], ['ツ', 'tsu', '下へ ↓'], ['ソ', 'so', '下へ ↓'], ['ン', 'n', '上へ ↗']];
  var KK_M = [['カレー', 'karē', 'カレー', 500], ['パン', 'pan', 'パン', 200], ['コーラ', 'kōra', 'コーラ', 150]];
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
    a.text('tjlptn5-c-2-en', '<small>英語</small><b>' + b.en + '</b>');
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
    level: 'core', id: 'n5-katakana', title: 'カタカナ: 外来語と名前', pillar: '文字', file: 'n5-katakana.md',
    tag: 'カタカナはひらがなと<b>同じ音</b>を、角ばった形で書きます。<b>外来語</b>、外国の名前、メニューでよく見かけます。',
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
      I('tjlptn5-c-2-lk', 20, 150, '<div class="hd">似ている字 · 線の向きに注意</div><div class="tjlptn5-c-look">' + KK_L.map(function (l, k) {
        return '<div class="tjlptn5-tile ' + (k === 0 || k === 3 ? 'green' : 'amber') + '"><b>' + l[0] + '</b><small>' + l[1] + '</small><i>' + l[2] + '</i></div>';
      }).join('') + '</div><div class="tjlptn5-note"><b>シ</b>と<b>ン</b>: 短い線は左にあり、長い線は<b>上へ</b>はらいます。<b>ツ</b>と<b>ソ</b>: 短い線は上にあり、長い線は<b>下へ</b>はらいます。</div>', { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn5-c-2-mn', 400, 150, '<div class="hd">カフェ・ホシ · メニュー</div>' + KK_M.map(function (m, k) {
        return '<div class="tjlptn5-li tjlptn5-c-mi" id="tjlptn5-c-2-m' + k + '"><span class="tjlptn5-jp">' + m[0] + '</span><span><small class="tjlptn5-ro">' + m[1] + '</small> · ' + m[2] + '</span><b>' + m[3] + '円</b></div>';
      }).join(''), { w: 360, cls: 'card amber hidden' }) +
      fig('tjlptn5-c-2-kai', 60, 300, 'カイ', '学習者', 'blue') +
      bub('tjlptn5-c-2-bu', 40, 180, 320, 'bl', 'blue') +
      moral('tjlptn5-c-2-moral', 'カタカナ = 同じ音を新しい形で。外来語は1拍ずつ音にしてみましょう'),
    steps: [
      { line: kkAt('# カタカナ', 'ア イ ウ'), say: 'ひらがなにはそれぞれ同じ音の<b>カタカナの双子</b>があります。ア は a、カ は ka。音はもう知っていて、新しいのは形だけです。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['カタカナ', '', 'katakana', '2つめのかな']));
        kkPairs(a, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr');
        KK_P.forEach(function (p, k) { a.later(150 + k * 120, function () { a.flash('tjlptn5-c-2-p' + k); }); });
      }, wait: 3800 },
      { line: kkAt('# 使う場面', '- 外来語: テレビ terebi', '- 外国の名前: エマ Ema', '- 音を表すことばや強調: ドキドキ'), say: 'カタカナは<b>日本語の外から来た</b>ことばの目印です。テレビのような外来語、外国の名前、効果をねらって書く音のことば。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['どこでつかう？', '', 'doko de tsukau?', 'どこで使う?']));
        kkPairs(a, []);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-u0 tjlptn5-c-2-u1 tjlptn5-c-2-u2');
      }, wait: 3800 },
      { line: kkAt('# 外来語を作る', '英語の音 → いちばん近い日本語の拍'), say: '外来語は英語の音を<b>日本語の拍で組み立て直した</b>ものです。「taxi」は タ・ク・シ・ー に。x は k + s に分かれ、最後はのばします。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['がいらいご', '', 'gairaigo', '外来語']));
        kkBuild(a, 'taxi');
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 4000 },
      { line: kkAt('子音だけのところに母音を足します: milk → ミルク', 'l も r も ラ行になります'), say: '日本語の拍は母音で終わるので、子音だけのところに母音がつきます: milk → <b>ミ・ル・ク</b>。英語の l と r はどちらも<b>ラ行</b>になります。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['ミルク', '', 'miruku', 'milk']));
        kkBuild(a, 'milk');
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 4200 },
      { line: kkAt('長い音 = ー (長音記号): ケーキ kēki'), say: 'カタカナの長い母音は<b>長音記号 ー</b>で書きます。これも1拍: ケーキ kēki は3拍です。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['ー', '', 'chōon', '長音記号']));
        kkBuild(a, 'cake');
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 3800 },
      { line: kkAt('# にている字', 'シ shi / ツ', 'シ ン:', 'ツ ソ:'), say: 'だれもがまちがえる2組: <b>シ shi / ツ tsu</b> と <b>ソ so / ン n</b>。長い線の向きを見ましょう。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['シ・ツ・ソ・ン', '', 'shi · tsu · so · n', 'にている字']));
        kkPairs(a, []);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-lk');
        a.flash('tjlptn5-c-2-lk');
      }, wait: 4200 },
      { line: kkAt('# 練習', 'カフェのメニューを読み、自分の名前を書きます'), say: 'カイさんがカフェのメニューを読みます。どれもカタカナ: <b>カレー</b> karē、<b>パン</b> pan、<b>コーラ</b> kōra。1拍ずつ音にしてみましょう。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['メニューをよむ', '', 'menyū o yomu', 'メニューを読む']));
        a.text('tjlptn5-c-2-bu', J(['カレーと コーラ！', '', 'karē to kōra!', 'カレーとコーラ!']));
        mood(a, 'tjlptn5-c-2-kai', 'hap');
        KK_M.forEach(function (m, k) { a.rm('tjlptn5-c-2-m' + k, 'tjlptn5-on'); if (k !== 1) a.add('tjlptn5-c-2-m' + k, 'tjlptn5-on'); });
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-mn tjlptn5-c-2-kai tjlptn5-c-2-bu');
      }, wait: 4200 },
      { line: kkAt('# 練習', '自分の名前を書き'), say: '自分の名前もカタカナで書きます。「Tom」は最後が m なので母音がつきます: <b>ト・ム</b> Tomu。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['なまえ', '', 'namae', 'あなたの名前']));
        kkBuild(a, 'tom');
        kkPairs(a, []);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-bl');
      }, wait: 3800 },
      { line: kkAt('# 外来語を作る', '英語の音 → いちばん近い日本語の拍'), say: 'カタカナは新しい言語ではなく、<b>同じ46の音</b>です。ことばを言って、拍に分けて、1拍ずつ書きましょう。', run: function (a) {
        a.text('tjlptn5-c-2-st', J(['カタカナ', '', 'katakana', '同じ音、新しい形']));
        kkPairs(a, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        paint(a, KK_ALL, 'tjlptn5-c-2-st tjlptn5-c-2-pr tjlptn5-c-2-u0 tjlptn5-c-2-u1 tjlptn5-c-2-u2 tjlptn5-c-2-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Long vowels, small っ and small ゃゅょ ======================= */
  var snCode = [
    '# 拍 (モーラ) · 拍 haku',
    'かなはどれも同じ長さの1拍です',
    '',
    '# 小さい っ · のばさずにためる拍',
    'きて kite (2拍) · きって kitte (3拍)',
    'っ は次の子音を重ねます: 短い間',
    '',
    '# 長い母音 · 1拍ふえます',
    'おばさん · おばあさん',
    'ルール: ああ · いい · うう · えい/ええ · おう/おお',
    'カタカナは ー を使います: ビル · ビール',
    '',
    '# 小さい ゃ ゅ ょ · かな2つで1拍',
    'き + ゃ = きゃ kya (1拍)',
    'びよういん 美容院 · びょういん 病院',
    '',
    '# 拍を数える',
    'とうきょう = と・う・きょ・う (4)',
    '拍の数がちがう = 別のことば'
  ];
  var snAt = finder(snCode, 'n5-sounds');
  /* beat types: n normal, t small っ, l long, y small ゃゅょ */
  var SN_W = {
    kite: { b: ['き', 'て'], r: ['ki', 'te'], t: 'nn', s: ['きて', '', 'kite', '来て (ください)'] },
    kitte: { b: ['き', 'っ', 'て'], r: ['ki', '(t)', 'te'], t: 'ntn', s: [R('切手', 'きって'), 'きって', 'kitte', '切手'] },
    oba: { b: ['お', 'ば', 'さ', 'ん'], r: ['o', 'ba', 'sa', 'n'], t: 'nnnn', s: ['おばさん', '', 'obasan', 'おば'] },
    obaa: { b: ['お', 'ば', 'あ', 'さ', 'ん'], r: ['o', 'ba', 'a', 'sa', 'n'], t: 'nnlnn', s: ['おばあさん', '', 'obāsan', '祖母'] },
    biru: { b: ['ビ', 'ル'], r: ['bi', 'ru'], t: 'nn', s: ['ビル', '', 'biru', 'ビル'] },
    biiru: { b: ['ビ', 'ー', 'ル'], r: ['bi', '—', 'ru'], t: 'nln', s: ['ビール', '', 'bīru', 'ビール'] },
    biyo: { b: ['び', 'よ', 'う', 'い', 'ん'], r: ['bi', 'yo', 'u', 'i', 'n'], t: 'nnlnn', s: [R('美容院', 'びよういん'), 'びよういん', 'biyōin', '美容院'] },
    byo: { b: ['びょ', 'う', 'い', 'ん'], r: ['byo', 'u', 'i', 'n'], t: 'ylnn', s: [R('病院', 'びょういん'), 'びょういん', 'byōin', '病院'] },
    tokyo: { b: ['と', 'う', 'きょ', 'う'], r: ['to', 'u', 'kyo', 'u'], t: 'nlyl', s: [R('東京', 'とうきょう'), 'とうきょう', 'tōkyō', '東京'] },
    chotto: { b: ['ちょ', 'っ', 'と'], r: ['cho', '(t)', 'to'], t: 'ytn', s: ['ちょっと', '', 'chotto', '少し'] }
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
    ['a + あ', 'おかあさん', 'okāsan', '母'],
    ['i + い', 'おにいさん', 'onīsan', '兄'],
    ['u + う', 'くうき', 'kūki', '空気'],
    ['e + い (「ē」と発音)', 'せんせい', 'sensei', '先生'],
    ['o + う (「ō」と発音)', 'おとうさん', 'otōsan', '父']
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
    a.text(base + '-n', '<b>' + w.b.length + '</b> 拍' + (verdict ? ' · ' + verdict : ''));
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
    level: 'core', id: 'n5-sounds', title: '長い母音、小さい っ、小さい ゃゅょ', pillar: '音', file: 'n5-sounds.md',
    tag: '日本語は<b>拍</b>でリズムをとります。小さい っ、長い母音、小さい ゃ があるかないかで拍の数が変わり、<b>ことば</b>も変わります。',
    code: snCode.join('\n'),
    html: strip('tjlptn5-c-3-st') + snRowHtml('a', 64) + snRowHtml('b', 186) +
      I('tjlptn5-c-3-lg', 20, 312, '<div class="tjlptn5-chips"><span class="chip">ふつうの拍</span><span class="chip amber">小さい っ · 間</span><span class="chip blue">長い母音</span><span class="chip purple">小さい ゃゅょ · 拗音</span></div>', { w: 760, cls: 'hidden' }) +
      I('tjlptn5-c-3-tb', 20, 64, '<div class="hd">ひらがなの長い母音</div><div class="tjlptn5-grid tjlptn5-c-g3">' + SN_RULES.map(function (r, k) {
        return '<div id="tjlptn5-c-3-x' + k + '"><b>' + r[0] + '</b></div><div class="blue"><b>' + r[1] + '</b><small>' + r[2] + '</small></div><div>' + r[3] + '</div>';
      }).join('') + '</div><div class="tjlptn5-note">長い<b>e</b>の音はたいてい えい、長い<b>o</b>の音はたいてい おう と書きます。</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('tjlptn5-c-3-moral', '拍を数えましょう: 小さい っ も長い母音も、それぞれ1拍です'),
    steps: [
      { line: snAt('# 拍 (モーラ) · 拍 haku', 'かなはどれも同じ長さの1拍です'), say: '日本語のリズムは<b>拍</b>で数え、かなはどれも同じ長さの1拍です。きて kite は2拍: き・て。', run: function (a) {
        a.text('tjlptn5-c-3-st', J([R('拍', 'はく'), 'はく', 'haku', '拍']));
        snRow(a, 'a', 'kite');
        paint(a, SN_ALL, 'tjlptn5-c-3-st tjlptn5-c-3-ra tjlptn5-c-3-lg');
      }, wait: 3600 },
      { line: snAt('# 小さい っ · のばさずにためる拍', 'きて kite (2拍) · きって kitte (3拍)', 'っ は次の子音を重ねます: 短い間'), say: '<b>小さい っ</b>はためる1拍で、次の子音の前の短い間です。きって kitte は<b>3</b>拍で、「来て」ではなく「切手」です。', run: function (a) {
        snPair(a, 'kite', 'kitte', ['っ', '', 'sokuon', '小さい つ'], '別のことば');
      }, wait: 4200 },
      { line: snAt('っ は次の子音を重ねます: 短い間'), say: 'ローマ字では、この間は<b>子音を重ねて</b>書きます: kitte、chotto。手をたたいてみましょう: き · (ため) · て。', run: function (a) {
        snPair(a, 'chotto', 'kitte', ['っ = ・', '', 'ためる1拍', '手をたたいて']);
      }, wait: 3800 },
      { line: snAt('# 長い母音 · 1拍ふえます', 'おばさん'), say: '<b>長い母音</b>は1拍ふえます。おばさん (4拍) は aunt、おば<b>あ</b>さん (5拍) は grandmother です。', run: function (a) {
        snPair(a, 'oba', 'obaa', ['ちょうおん', '', 'chōon', '長音'], '別のことば');
      }, wait: 4200 },
      { line: snAt('ルール: ああ · いい · うう · えい/ええ · おう/おお'), say: 'ひらがなでは、母音のかなを足して母音をのばします。長い<b>e</b>はたいてい<b>えい</b>、長い<b>o</b>はたいてい<b>おう</b>と書きます。', run: function (a) {
        a.text('tjlptn5-c-3-st', J(['あ・い・う・え・お', '', '母音をのばす', '母音のかなで']));
        paint(a, SN_ALL, 'tjlptn5-c-3-st tjlptn5-c-3-tb');
        SN_RULES.forEach(function (r, k) { a.later(200 + k * 260, function () { a.flash('tjlptn5-c-3-x' + k); }); });
      }, wait: 4400 },
      { line: snAt('カタカナは ー を使います: ビル · ビール'), say: 'カタカナでは代わりに<b>ー</b>を使います。忘れると飲み物が建物に変わります: ビル は建物、ビ<b>ー</b>ル は飲み物です。', run: function (a) {
        snPair(a, 'biru', 'biiru', ['ビル？ ビール？', '', 'biru? bīru?', 'ビル? ビール?'], '別のことば');
      }, wait: 4000 },
      { line: snAt('# 小さい ゃ ゅ ょ · かな2つで1拍', 'き + ゃ'), say: '<b>小さい ゃ ゅ ょ</b>は前のかなとくっついて1拍になります: き + ゃ = <b>きゃ kya</b>。大きく書いた よ は、それだけで1拍です。', run: function (a) {
        snPair(a, 'biyo', 'byo', ['ゃ・ゅ・ょ', '', 'yōon', '拗音'], '別のことば');
      }, wait: 4400 },
      { line: snAt('# 拍を数える', 'とうきょう'), say: '数えてみましょう: <b>とうきょう</b> は と・う・きょ・う で4拍。<b>ちょっと</b> は ちょ・っ・と で3拍です。', run: function (a) {
        snPair(a, 'tokyo', 'chotto', ['かぞえてみよう', '', 'kazoete miyō', '数えてみよう']);
      }, wait: 4000 },
      { line: snAt('拍の数がちがう = 別のことば'), say: 'どの記号も<b>まるごと1拍</b>です。数をまちがえると別のことばになるので、長さをよく聞きましょう。', run: function (a) {
        snPair(a, 'kite', 'kitte', [R('拍', 'はく'), 'はく', 'haku', '1拍も落とさない'], '別のことば');
        paint(a, SN_ALL, 'tjlptn5-c-3-st tjlptn5-c-3-ra tjlptn5-c-3-rb tjlptn5-c-3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. です/ます and a self-introduction ======================= */
  var dsCode = [
    '# A は B です ·「AはBです」',
    'わたし は がくせい です',
    'は (「wa」と読む) は話題を表します',
    'です でていねいに:「〜です」',
    '',
    '# 否定と質問',
    'B じゃありません ·「〜ではない」',
    '(ではありません のほうがかたい言い方)',
    'B ですか · か をつけて質問',
    'はい、そうです · いいえ、ちがいます',
    '',
    '# 動詞は ます で終わる',
    'まいにち べんきょうします',
    'ません = 〜しない',
    '',
    '# 自己紹介',
    'はじめまして。 (初めて会ったとき)',
    'わたしは [name] です。',
    '[国] から きました。',
    '[仕事] です。',
    'よろしく おねがいします。 + 軽くおじぎ',
    '自分の名前に さん はつけません'
  ];
  var dsAt = finder(dsCode, 'n5-desu');
  /* sentences: blocks [japanese, reading, role, tone], English */
  var DS_X = {
    me: { b: [['わたし', 'watashi', 'I', 'blue'], ['は', 'wa', '主題', 'purple'], [R('学生', 'がくせい'), 'gakusei', '学生', 'green'], ['です', 'desu', '〜です', 'amber']], en: 'わたしは学生です。' },
    tanaka: { b: [['たなかさん', 'Tanaka-san', '田中さん', 'blue'], ['は', 'wa', '主題', 'purple'], [R('先生', 'せんせい'), 'sensei', '先生', 'green'], ['です', 'desu', 'です', 'amber']], en: '田中さんは先生です。' },
    neg: { b: [['たなかさん', 'Tanaka-san', '田中さん', 'blue'], ['は', 'wa', '主題', 'purple'], [R('学生', 'がくせい'), 'gakusei', '学生', 'green'], ['じゃありません', 'ja arimasen', '〜ではない', 'red']], en: '田中さんは学生ではありません。' },
    q: { b: [['たなかさん', 'Tanaka-san', '田中さん', 'blue'], ['は', 'wa', '主題', 'purple'], [R('先生', 'せんせい'), 'sensei', '先生', 'green'], ['ですか', 'desu ka', '〜ですか?', 'amber']], en: '田中さんは先生ですか?' },
    masu: { b: [['わたしは', 'watashi wa', 'わたし (話題)', 'blue'], [R('毎日', 'まいにち'), 'mainichi', '毎日', 'purple'], [R('勉強', 'べんきょう'), 'benkyō', '勉強', 'green'], ['します', 'shimasu', 'する (ていねい)', 'amber']], en: 'わたしは毎日勉強します。' }
  };
  Object.keys(DS_X).forEach(function (k) { if (DS_X[k].b.length !== 4 || !DS_X[k].en) throw new Error('n5-desu: sentence ' + k); });
  /* Leo's self-introduction, line by line */
  var DS_I = [
    ['はじめまして。', 'hajimemashite.', 'はじめまして。(初めて会ったとき)'],
    ['わたしは レオです。', 'watashi wa Reo desu.', 'わたしはレオです。'],
    ['オーストラリアから きました。', 'Ōsutoraria kara kimashita.', 'オーストラリアから来ました。'],
    ['エンジニアです。', 'enjinia desu.', 'エンジニアです。'],
    ['よろしく おねがいします。', 'yoroshiku onegai shimasu.', 'よろしくお願いします。']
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
    level: 'core', id: 'n5-desu', title: 'です/ます の文と自己紹介', pillar: '文法', file: 'n5-desu-masu.md',
    tag: 'ていねいな日本語の骨組みは<b>A は B です</b>です。否定にして、<b>か</b>で質問して、それを使って自己紹介しましょう。',
    code: dsCode.join('\n'),
    html: strip('tjlptn5-c-4-st') +
      I('tjlptn5-c-4-sn', 40, 70, '<div class="tjlptn5-c-blocks">' + [0, 1, 2, 3].map(function (k) {
        return '<div class="tjlptn5-c-blk gray" id="tjlptn5-c-4-k' + k + '"></div>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('tjlptn5-c-4-tr', 40, 186, '', { w: 720, cls: 'tjlptn5-c-tr hidden' }) +
      fig('tjlptn5-c-4-leo', 60, 318, 'レオ', '新人エンジニア', 'blue') +
      fig('tjlptn5-c-4-mika', 676, 318, 'ミカ', 'クラスメート', 'green') +
      bub('tjlptn5-c-4-bl', 40, 232, 300, 'bl', 'blue') +
      bub('tjlptn5-c-4-bm', 460, 232, 300, 'br', 'green') +
      I('tjlptn5-c-4-in', 170, 58, '', { w: 460, cls: 'card gray tjlptn5-c-intro hidden' }) +
      moral('tjlptn5-c-4-moral', 'A は B です が骨組み: B を入れ替え、じゃありません や か をつければ自己紹介ができます'),
    steps: [
      { line: dsAt('# A は B です', 'わたし は', 'は (「wa」と読む) は話題を表します'), say: '基本のていねいな文は<b>A は B です</b>。「AはBだ」という意味です。は は<b>話題</b>を表し、ここでは<b>wa</b>と読みます。', run: function (a) {
        dsShow(a, 'me', ['A は B です', '', 'A wa B desu', 'AはBです'], 1);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 4000 },
      { line: dsAt('です でていねいに:「〜です」'), say: '<b>です</b>は主語がだれでも使えます。A と B を入れ替えても、文の形は変わりません。', run: function (a) {
        dsShow(a, 'tanaka', ['です', '', 'desu', '〜です (ていねい)'], 2);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 3800 },
      { line: dsAt('# 否定と質問', 'B じゃありません', '(ではありません'), say: '「〜ではない」と言うときは、です を<b>じゃありません</b>に替えます。書きことばやかたい話しことばでは ではありません も使います。', run: function (a) {
        dsShow(a, 'neg', ['じゃありません', '', 'ja arimasen', '〜ではない'], 3);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 4000 },
      { line: dsAt('B ですか', 'はい、そうです'), say: '質問するときは<b>か</b>をつけるだけで、語順は変わりません。答えは<b>はい、そうです</b>か<b>いいえ、ちがいます</b>。', run: function (a) {
        dsShow(a, 'q', ['ですか', '', 'desu ka', '〜ですか?'], 3);
        a.text('tjlptn5-c-4-bl', J(['たなかさんは ' + R('先生', 'せんせい') + 'ですか。', '', 'Tanaka-san wa sensei desu ka?', '田中さんは先生ですか?']));
        a.text('tjlptn5-c-4-bm', J(['はい、そうです。', '', 'hai, sō desu.', 'はい、そうです。']));
        mood(a, 'tjlptn5-c-4-leo', null); mood(a, 'tjlptn5-c-4-mika', 'hap');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-leo tjlptn5-c-4-mika tjlptn5-c-4-bl tjlptn5-c-4-bm');
      }, wait: 4400 },
      { line: dsAt('# 動詞は ます で終わる', 'まいにち', 'ません = 〜しない'), say: 'ていねいな<b>動詞</b>は<b>ます</b>で終わり、動詞はいつも<b>最後</b>に来ます。否定は ません で終わります: べんきょうしません。', run: function (a) {
        dsShow(a, 'masu', ['〜ます', '', '-masu', 'ていねいな動詞の終わり'], 3);
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr');
      }, wait: 4200 },
      { line: dsAt('# 自己紹介', 'はじめまして。'), say: '自己紹介 (<b>じこしょうかい</b>) は<b>はじめまして</b>で始めます。これは初めて会ったときにだけ言います。', run: function (a) {
        a.text('tjlptn5-c-4-st', J([R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', '自己紹介']));
        dsIntro(a, 1);
        mood(a, 'tjlptn5-c-4-leo', 'hap'); a.rm('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-in tjlptn5-c-4-leo tjlptn5-c-4-mika');
      }, wait: 3800 },
      { line: dsAt('わたしは [name]', '[国] から きました。', '自分の名前に さん はつけません'), say: '次に<b>名前</b>を です で言い、どこ<b>から</b>来たかを言います: 〜から きました。自分の名前に さん はつけません。', run: function (a) {
        a.text('tjlptn5-c-4-st', J([R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', '名前と国']));
        dsIntro(a, 3);
        mood(a, 'tjlptn5-c-4-leo', 'hap'); a.rm('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-in tjlptn5-c-4-leo tjlptn5-c-4-mika');
      }, wait: 4200 },
      { line: dsAt('[仕事] です。', 'よろしく'), say: '仕事や学校を です で言って、<b>よろしく おねがいします</b>と軽いおじぎでしめくくります。', run: function (a) {
        a.text('tjlptn5-c-4-st', J(['よろしく おねがいします', '', 'yoroshiku onegai shimasu', 'しめくくりのことば']));
        dsIntro(a, 5);
        mood(a, 'tjlptn5-c-4-leo', 'hap'); a.add('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-in tjlptn5-c-4-leo tjlptn5-c-4-mika');
      }, wait: 4200 },
      { line: dsAt('# A は B です', 'わたし は'), say: 'このレッスンの内容はすべて一つの形です: <b>A は B です</b>。B を替え、否定にし、か をつければ、もう自己紹介ができます。', run: function (a) {
        dsShow(a, 'me', ['A は B です', '', 'A wa B desu', '一つの形で、たくさんの文']);
        a.rm('tjlptn5-c-4-leo', 'tjlptn5-c-bow');
        paint(a, DS_ALL, 'tjlptn5-c-4-st tjlptn5-c-4-sn tjlptn5-c-4-tr tjlptn5-c-4-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-hiragana': {
      facts: [['ひらがな hiragana', '基本の表音文字: 46のかなと記号'], ['五十音 gojūon', '五十音表: 母音は縦、子音の行は横'],
        ['゛ dakuten', '音をにごらせる2つの点: か→が、さ→ざ、た→だ、は→ば'], ['゜ 半濁点: は→ぱ (は行だけ)', 'は行だけにつく小さな丸: は→ぱ'],
        ['ん n', '母音のない唯一のかな']],
      pitfalls: ['し、ち、つ、ふ を si、ti、tu、hu と書くこと: 標準的なローマ字は shi、chi、tsu、fu です。',
        '助詞の を を「wo」と読むこと: 現代の話しことばでは お と同じ音です。',
        'ふだんの「ji」「zu」に ぢ や づ を使うこと: ふつうは じ と ず を書きます。'],
      uses: ['文法上の語尾、助詞、よく使う漢字のないことばはひらがなで書きます。',
        'ふりがな (漢字の上の小さなかな) は、ひらがなで読み方を示します。'],
      interview: [{ q: '基本のひらがなはいくつあり、どのように並んでいますか?', a: '46です。5つの母音、次に 子音 + 母音 の行 (k, s, t, n, h, m, y, r, w)、そして ん。濁点と半濁点でにごった音と p の音が加わります。' }]
    },
    'n5-katakana': {
      facts: [['カタカナ katakana', 'ひらがなと同じ音、角ばった形'], ['外来語 gairaigo', '外来語。主に英語から'],
        ['ー chōon', 'カタカナで使う長音記号'], ['シ / ツ', 'シ は左下から上へ、ツ は上から下へ']],
      pitfalls: ['シ と ツ、ソ と ン を取りちがえること: 線の向きを確かめましょう。',
        '英語のつづりを期待すること: 外来語は日本語の音に従います (milk → ミルク miruku)。',
        'ー を忘れること: ビル (建物) と ビール (飲み物) は別のことばです。'],
      uses: ['メニュー、看板、商品名はカタカナでいっぱいです。', '自分の名前 (日本の名前でない場合) は、書類や名札にカタカナで書きます。'],
      interview: [{ q: '「milk」はなぜ3拍の ミルク になるのですか?', a: '日本語の拍は母音で終わるので、単独の k に u がつき (ク)、英語の l は ラ行になって、mi-ru-ku となります。' }]
    },
    'n5-sounds': {
      facts: [['拍 haku (mora)', '拍。かな1つが1拍'], ['促音 sokuon', '小さい っ: ためる1拍。ローマ字では子音を重ねて書きます'],
        ['長音 chōon', '長い母音: 1拍ふえます'], ['拗音 yōon', '小さい ゃ ゅ ょ: かな2つで1拍 (きゃ kya)']],
      pitfalls: ['っ の間を落とすこと: きて (来て) と きって (切手) は別のことばです。',
        '長い母音を短くすること: おばさん と おばあさん は別の人です。',
        '小さい ょ を大きく書くこと: びょういん (病院) と びよういん (美容院)。'],
      uses: ['駅名 (とうきょう) には長い母音と拗音がたくさんあります。', '聴解問題では、1拍だけちがうことばを比べる問題がよく出ます。'],
      interview: [{ q: 'ちょっと は何拍ですか? その理由は?', a: '3拍です: ちょ (拗音で1拍)、っ (ためる1拍)、と。' }]
    },
    'n5-desu': {
      facts: [['A は B です', 'AはBです (ていねい)'], ['じゃありません', '〜ではない (ではありません のほうがかたい)'],
        ['〜ですか', '質問: か をつけます'], ['はじめまして', '初めて会ったときだけに言います'], ['よろしく おねがいします', '自己紹介をしめくくる決まった言い方']],
      pitfalls: ['話題の助詞を わ と書くこと: 書くときは は、読むときは wa です。',
        '自分の名前に さん をつけること。', 'ていねいな話しことばで、か をつけずに語尾を上げるだけにすること: か があると質問だとはっきりします。'],
      uses: ['学校や会社の初日、近所の人へのあいさつ、会議の始まりで。', 'N5のていねいな文は、どれも です か ます で終わります。'],
      interview: [{ q: '短い4つの文で自己紹介してください。', a: 'はじめまして。わたしは〜です。〜から きました。よろしく おねがいします。 (自分の名前と国を入れます。仕事を です でつけ足してもかまいません。)' }]
    }
  });
})();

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
    '# お店で · みせで',
    'いらっしゃいませ · ようこそ (返事はいりません)',
    '',
    '# こそあどことば',
    'これ · 自分の近く · それ · 相手の近く · あれ · 遠く',
    'この / その / あの + noun: あの ペン',
    '',
    '# たずねて買う',
    'これは いくらですか · 値段を聞く',
    'これを ふたつ ください · これを2つ',
    'ぜんぶで 〜円です · 合計の金額',
    '',
    '# 払う',
    'ふくろは いりますか · 袋の確認',
    'いいえ、だいじょうぶです · やわらかい断り',
    'カードで いいですか · カードで払えるか'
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
    }).join('') + (total ? '<div class="field tjlptn5-p-tot"><span>ぜんぶで · 合計</span><b>' + SH_TOTAL + R('円', 'えん') + '</b></div>' : ''));
  };
  var shKso = function (a, lit) {
    ['ko', 'so', 'a'].forEach(function (k) { a.rm('tjlptn5-p-1-' + k, 'tjlptn5-on'); if (k === lit) a.add('tjlptn5-p-1-' + k, 'tjlptn5-on'); });
  };
  S.push({
    level: 'pro', id: 'n5-shopping', title: 'お店で: たずねる、買う、払う', pillar: '実生活', file: 'n5-shopping.md',
    tag: 'N5の日本語でお店での買い物をひととおり: これ/それ/あれ で<b>指し</b>、値段を<b>聞き</b>、ください で<b>注文し</b>、<b>払い</b>ます。',
    code: shCode.join('\n'),
    html: scene(1, ['レナ', 'お客さん', 'blue'], ['阿部さん', '店員', 'green'],
      I('tjlptn5-p-1-kso', 490, 62, '<div class="hd">だれの近く?</div>' +
        '<div class="tjlptn5-li blue" id="tjlptn5-p-1-ko"><b>これ</b> · 自分 (話し手) の近く</div>' +
        '<div class="tjlptn5-li green" id="tjlptn5-p-1-so"><b>それ</b> · 相手 (聞き手) の近く</div>' +
        '<div class="tjlptn5-li amber" id="tjlptn5-p-1-a"><b>あれ</b> · どちらからも遠い</div>' +
        '<div class="tjlptn5-note">Before a noun: <b>この</b> / <b>その</b> / <b>あの</b> ペン</div>', { w: 290, cls: 'card gray tjlptn5-p-kso hidden' }) +
      I('tjlptn5-p-1-rc', 490, 62, '<div class="hd">こもれびショップ · レシート</div><div id="tjlptn5-p-1-rcb"></div>', { w: 290, cls: 'card amber hidden' })) +
      moral('tjlptn5-p-1-moral', '指して、いくら と聞いて、ください と言い、ぜんぶで を聞き取りましょう'),
    steps: [
      { line: shAt('# お店で · みせで', 'いらっしゃいませ'), say: '店員さんは<b>いらっしゃいませ</b>とあいさつします。返事はいりません。軽くうなずけば十分です。', run: function (a) {
        shSc(a, { head: ['いらっしゃいませ', '', 'irasshaimase', 'いらっしゃいませ'], r: ['いらっしゃいませ！', 'irasshaimase!', 'いらっしゃいませ!'], mr: 'hap',
          ph: phrase('いらっしゃいませ', [['いらっしゃい', '来る (尊敬語)'], ['ませ', 'ていねいな依頼']], 'どのお店でもレストランでも聞こえます。') });
      }, wait: 3800 },
      { line: shAt('これ · 自分の近く · それ · 相手の近く · あれ · 遠く', 'これは いくらですか'), say: 'レナさんはノートを持っているので、それは<b>彼女</b>の近くにあります: <b>これ</b>。値段を聞きます: これは <b>いくら</b>ですか。', run: function (a) {
        shKso(a, 'ko');
        shSc(a, { head: ['いくらですか', '', 'ikura desu ka?', 'いくら?'], l: ['すみません、これは いくらですか。', 'sumimasen, kore wa ikura desu ka?', 'すみません、これはいくらですか?'], show: 'kso',
          ph: phrase('これは いくらですか', [['これ', 'これ (自分の近く)'], ['は', '主題'], ['いくら', 'いくら'], ['ですか', '〜ですか?']]) });
      }, wait: 4200 },
      { line: shAt('これ · 自分の近く · それ · 相手の近く · あれ · 遠く'), say: '阿部さんから見ると、ノートは<b>聞き手</b>の近くにあるので<b>それ</b>と言います: それは 180円です。', run: function (a) {
        shKso(a, 'so');
        shSc(a, { head: ['それは 180' + R('円', 'えん') + 'です', '', 'sore wa hyaku hachijū en desu', 'それは180円です'], l: ['すみません、これは いくらですか。', 'sumimasen, kore wa ikura desu ka?', 'すみません、これはいくらですか?'], r: ['それは 180' + R('円', 'えん') + 'です。', 'sore wa hyaku hachijū en desu.', 'それは180円です。'], show: 'kso',
          ph: phrase('これ ↔ それ', [['これ', 'レナ: 自分の近くにある'], ['それ', '阿部: 相手の近くにある']], '同じノートでもことばは2つ。だれが話すかで決まります。') });
      }, wait: 4200 },
      { line: shAt('# たずねて買う', 'これを ふたつ'), say: '買うときは、もの + を + 数 + <b>ください</b>: これを <b>ふたつ</b> ください。', run: function (a) {
        shKso(a, 'ko'); shRc(a, 1, false);
        shSc(a, { head: ['〜を ください', '', 'o kudasai', 'ください'], l: ['じゃ、これを ふたつ ください。', 'ja, kore o futatsu kudasai.', 'じゃあ、これを2つください。'], r: ['はい。', 'hai.', 'かしこまりました。'], show: 'rc', ml: 'hap',
          ph: phrase('これを ふたつ ください', [['これを', 'これ (目的語)'], ['ふたつ', '2つ'], ['ください', 'ください']]) });
      }, wait: 4000 },
      { line: shAt('あの ペン'), say: '2人から遠い棚にあるペン: <b>あの</b> ペン。「〜も」は<b>も</b>をつけます: あの ペン<b>も</b> ください。', run: function (a) {
        shKso(a, 'a'); shRc(a, 2, false);
        shSc(a, { head: ['あの ペンも', '', 'ano pen mo', 'あのペンも'], l: ['あの ペンも ください。', 'ano pen mo kudasai.', 'あそこのペンもください。'], r: ['はい、どうぞ。', 'hai, dōzo.', 'どうぞ。'], show: 'kso',
          ph: phrase('あの ペンも ください', [['あの', 'あの… (遠く)'], ['ペン', 'pen'], ['も', '〜も'], ['ください', 'どうぞ']]) });
      }, wait: 4000 },
      { line: shAt('ぜんぶで'), say: '合計します: <b>ぜんぶで</b> 510円です。180円のノートが2冊と150円のペンが1本。', run: function (a) {
        shRc(a, 2, true);
        shSc(a, { head: ['ぜんぶで 510' + R('円', 'えん'), '', 'zenbu de gohyaku jū en', 'ぜんぶで510円'], r: ['ぜんぶで 510' + R('円', 'えん') + 'です。', 'zenbu de gohyaku jū en desu.', 'ぜんぶで510円です。'], show: 'rc',
          ph: phrase('ぜんぶで 510円です', [['ぜんぶで', 'ぜんぶで'], ['510円', 'ごひゃくじゅうえん'], ['です', 'です']]) });
        a.later(500, function () { a.flash('tjlptn5-p-1-rc'); });
      }, wait: 4000 },
      { line: shAt('# 払う', 'ふくろは', 'いいえ、だいじょうぶ'), say: '袋は数円かかることが多いので、店員さんは<b>ふくろは いりますか</b>と聞きます。やわらかく断るなら: <b>いいえ、だいじょうぶです</b>。', run: function (a) {
        shRc(a, 2, true);
        shSc(a, { head: ['ふくろは いりますか', '', 'fukuro wa irimasu ka?', '袋はいりますか?'], l: ['いいえ、だいじょうぶです。', 'iie, daijōbu desu.', 'いいえ、だいじょうぶです。'], r: ['ふくろは いりますか。', 'fukuro wa irimasu ka?', '袋はいりますか?'], show: 'rc',
          ph: phrase('だいじょうぶです', [['だいじょうぶ', 'だいじょうぶ、問題ない'], ['です', 'です']], 'ここでは「けっこうです」というていねいな断りの意味です。') });
      }, wait: 4200 },
      { line: shAt('カードで いいですか'), say: 'カードで払う? <b>カードで いいですか</b>と聞きます。で はここでも手段を表します。', run: function (a) {
        shRc(a, 2, true);
        shSc(a, { head: ['カードで いいですか', '', 'kādo de ii desu ka?', 'カードでいい?'], l: ['カードで いいですか。', 'kādo de ii desu ka?', 'カードでいいですか?'], r: ['はい、どうぞ。ありがとうございました。', 'hai, dōzo. arigatō gozaimashita.', 'はい、どうぞ。ありがとうございました。'], show: 'rc', ml: 'hap', mr: 'hap', bow: 'fr',
          ph: phrase('カードで いいですか', [['カード', 'card'], ['で', '〜で (手段)'], ['いいですか', 'いいですか?']]) });
      }, wait: 4200 },
      { line: shAt('# こそあどことば', '# たずねて買う'), say: 'お店での買い物は4つの動き: (これ・それ・あれ で) <b>指す</b>、いくら と<b>聞く</b>、ください で<b>注文する</b>、合計を<b>聞き取る</b>。', run: function (a) {
        shRc(a, 2, true); shKso(a, null);
        shSc(a, { head: ['かいもの', '', 'kaimono', '買い物'], show: 'rc', moral: true, ml: 'hap',
          ph: phrase('4つの動き', [['これ・それ・あれ', '指す'], ['いくら', 'たずねる'], ['ください', '注文する'], ['ぜんぶで', '合計']]) });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Asking the way ======================= */
  var dvCode = [
    '# 道をたずねる · みちを きく',
    'すみません。〜は どこですか',
    '',
    '# 道案内',
    'まっすぐ いってください · 直進',
    'つぎの かどを みぎに まがってください · 右折',
    'ひだり · 左',
    '〜の となりです · 〜の隣',
    '',
    '# 確認',
    'ここから とおいですか · 距離を聞く',
    'あるいて 5ふんぐらいです · 徒歩5分くらい',
    'みぎですね · 確認のくり返し',
    '',
    '# お礼',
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
    level: 'pro', id: 'n5-directions', title: '道をたずねる', pillar: '実生活', file: 'n5-directions.md',
    tag: '<b>〜は どこですか</b>で聞き、<b>まっすぐ</b>、<b>みぎ</b>、<b>ひだり</b>をたどり、大事なことばをくり返して確認します。',
    code: dvCode.join('\n'),
    html: scene(2, ['トム', '旅行者', 'blue'], ['加藤さん', '地元の人', 'green'],
      I('tjlptn5-p-2-map', 490, 62, MAP, { w: 290, h: 300, cls: 'tjlptn5-p-map hidden' }) +
      leg('tjlptn5-p-2-r1', 146, 124, 8, 140, 'tjlptn5-p-v') +
      leg('tjlptn5-p-2-r2', 146, 116, 112, 8, 'tjlptn5-p-h') +
      leg('tjlptn5-p-2-r3', 250, 104, 8, 16, 'tjlptn5-p-v') +
      I('tjlptn5-p-2-dict', 490, 62, '<div class="hd">方向のことば</div><div class="tjlptn5-grid tjlptn5-p-g2">' +
        [['まっすぐ', 'まっすぐ', '↑'], ['みぎ', '右', '→'], ['ひだり', '左', '←'], ['かど', 'かど', '┐'], ['となり', '隣', '⇆'], ['まえ', '〜の前', '▣']].map(function (d) {
          return '<div class="blue"><b>' + d[2] + ' ' + d[0] + '</b><small>' + d[1] + '</small></div>';
        }).join('') + '</div><div class="tjlptn5-note">まがります = 曲がる · あるいて = 歩いて</div>', { w: 290, cls: 'card gray hidden' })) +
      moral('tjlptn5-p-2-moral', 'どこですか と聞き、方向のことばをたどり、大事なことばをくり返して確かめましょう'),
    steps: [
      { line: dvAt('# 道をたずねる · みちを きく', 'すみません。'), say: '<b>すみません</b>で始めて、<b>場所 は どこですか</b>:「郵便局はどこですか?」', run: function (a) {
        dvSc(a, { head: ['〜は どこですか', '', 'wa doko desu ka?', '〜はどこ?'], l: ['すみません。ゆうびんきょくは どこですか。', 'sumimasen. yūbinkyoku wa doko desu ka?', 'すみません。郵便局はどこですか?'], show: 'map',
          ph: phrase('ゆうびんきょくは どこですか', [['ゆうびんきょく', '郵便局'], ['は', '主題'], ['どこ', 'どこ'], ['ですか', '〜ですか?']]) });
      }, wait: 4000 },
      { line: dvAt('まっすぐ'), say: '加藤さんはまず<b>まっすぐ</b>から:「この道をまっすぐ行って」。地図の上でルートがのびていきます。', run: function (a) {
        dvSc(a, { head: ['まっすぐ', '', 'massugu', 'まっすぐ'], r: ['この みちを まっすぐ いってください。', 'kono michi o massugu itte kudasai.', 'この道をまっすぐ行ってください。'], show: 'map r1', mr: 'hap',
          ph: phrase('まっすぐ いってください', [['この みち', 'この道'], ['を', '〜を (通る道)'], ['まっすぐ', 'まっすぐ'], ['いってください', '行ってください']], 'を は、移動していく道を表します。') });
      }, wait: 4000 },
      { line: dvAt('つぎの かどを'), say: '次に<b>つぎの かどを みぎに まがってください</b>: 次の角で右へ。まがる (曲がる) のて形 + ください です。', run: function (a) {
        dvSc(a, { head: ['みぎに まがってください', '', 'migi ni magatte kudasai', '右に曲がってください'], r: ['つぎの かどを みぎに まがってください。', 'tsugi no kado o migi ni magatte kudasai.', '次の角を右に曲がってください。'], show: 'map r1 r2', mr: 'hap',
          ph: phrase('かどを みぎに まがって', [['つぎの かど', '次の角'], ['を', '通過する地点'], ['みぎに', '右へ'], ['まがって', '曲がる (て形)']]) });
      }, wait: 4400 },
      { line: dvAt('〜の となりです'), say: '目印があると簡単です: <b>ぎんこうの となりです</b>、銀行の隣です。', run: function (a) {
        dvSc(a, { head: [R('銀行', 'ぎんこう') + 'の となり', '', 'ginkō no tonari', '銀行の隣'], r: [R('銀行', 'ぎんこう') + 'の となりです。', 'ginkō no tonari desu.', '銀行の隣です。'], show: 'map r1 r2 r3', mr: 'hap',
          ph: phrase('ぎんこうの となりです', [['ぎんこう', '銀行'], ['の となり', '隣'], ['です', 'です']]) });
        a.later(400, function () { a.flash('tjlptn5-p-2-map'); });
      }, wait: 4000 },
      { line: dvAt('ここから とおい', 'あるいて'), say: '遠い? <b>ここから とおいですか</b>。答え: <b>あるいて 5ふんぐらいです</b>、歩いて5分くらい。', run: function (a) {
        dvSc(a, { head: ['とおいですか', '', 'tōi desu ka?', '遠いですか?'], l: ['ここから とおいですか。', 'koko kara tōi desu ka?', 'ここから遠いですか?'], r: ['いいえ、あるいて 5' + R('分', 'ふん') + 'ぐらいです。', 'iie, aruite go-fun gurai desu.', 'いいえ、歩いて5分くらいです。'], show: 'map r1 r2 r3',
          ph: phrase('あるいて 5ふんぐらい', [['あるいて', '歩いて (て形)'], ['5ふん', '5分'], ['ぐらい', 'ぐらい']]) });
      }, wait: 4200 },
      { line: dvAt('みぎですね'), say: '<b>ね</b>をつけて大事なことばをくり返し、確認します: <b>つぎの かどを みぎですね</b>。まちがっていれば直してくれます。', run: function (a) {
        dvSc(a, { head: ['みぎですね', '', 'migi desu ne', '右ですね?'], l: ['つぎの かどを みぎですね。', 'tsugi no kado o migi desu ne.', '次の角を右、ですね?'], r: ['はい、そうです。', 'hai, sō desu.', 'はい、そうです。'], show: 'map r1 r2 r3', mr: 'hap',
          ph: phrase('〜ですね', [['ね', '確認:「〜ですよね?」']], 'くり返して確認するのは、日本語ではふつうでていねいなことで、失礼ではありません。') });
      }, wait: 4000 },
      { line: dvAt('# 道案内', 'まっすぐ', 'ひだり', '〜の となり'), say: '<b>方向のことば</b>を少しだけ持っておきましょう: まっすぐ、みぎ、ひだり、かど、となり、まえ。聞く答えのほとんどはこれでカバーできます。', run: function (a) {
        dvSc(a, { head: ['みちの ことば', '', 'michi no kotoba', '方向のことば'], show: 'dict',
          ph: phrase('道順のパターン', [['まっすぐ いって', 'まっすぐ行く'], ['かどを みぎに まがって', '角を右に曲がる'], ['〜の となりです', '〜の隣です']]) });
      }, wait: 4200 },
      { line: dvAt('# お礼', 'ありがとうございました'), say: '<b>ありがとうございました</b> (もう受けた助けへのお礼なので過去形) と軽いおじぎでお礼を言います。', run: function (a) {
        dvSc(a, { head: ['ありがとうございました', '', 'arigatō gozaimashita', '(助けてもらった) お礼'], l: ['ありがとうございました。', 'arigatō gozaimashita.', 'ありがとうございました。'], r: ['いいえ。', 'iie.', 'いいえ。'], show: 'map r1 r2 r3', ml: 'hap', mr: 'hap', bow: 'fl',
          ph: phrase('ありがとうございました', [['ありがとう', 'お礼'], ['ございました', 'ていねい、過去']]) });
      }, wait: 3800 },
      { line: dvAt('# 道をたずねる · みちを きく', '# 道案内', '# 確認'), say: '<b>どこですか</b>で聞き、<b>方向のことば</b>をたどり、ね をつけて大事なことばを<b>くり返し</b>ます。', run: function (a) {
        dvSc(a, { head: ['みちを きく', '', 'michi o kiku', '道をたずねる'], show: 'map r1 r2 r3', moral: true, ml: 'hap',
          ph: phrase('3つの動き', [['どこですか', 'たずねる'], ['まっすぐ・みぎ・ひだり', 'ついて行く'], ['〜ですね', '確認']]) });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. At a restaurant ======================= */
  var rsCode = [
    '# レストランで · レストランで',
    'なんめいさまですか · 人数を聞く',
    'ふたりです · 2人',
    'こちらへ どうぞ · 案内',
    '',
    '# 注文',
    'すみません · 店員さんを呼ぶ',
    'カレーを ひとつ おねがいします',
    'A と B · AとB',
    'みずを ください · 水を頼む',
    '',
    '# 食べて払う',
    'いただきます · 食べる前に',
    'おかいけい おねがいします · 会計を頼む',
    'ごちそうさまでした · 食べたあとのお礼'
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
    level: 'pro', id: 'n5-restaurant', title: 'レストランで: 注文と支払い', pillar: '実生活', file: 'n5-restaurant.md',
    tag: '入口から会計まで: 人数を言い、<b>おねがいします で注文し</b>、食事の2つのあいさつを使います。',
    code: rsCode.join('\n'),
    html: scene(3, ['アナ', '客', 'blue'], ['佐藤さん', '店員', 'green'],
      I('tjlptn5-p-3-mn', 490, 62, '<div class="hd">レストラン・ゆず · メニュー</div>' + RS_M.map(function (m, k) {
        return '<div class="tjlptn5-li tjlptn5-p-mi" id="tjlptn5-p-3-m' + k + '"><span class="tjlptn5-jp">' + m[0] + '</span><small>' + m[1] + '</small><b>' + m[2] + R('円', 'えん') + '</b></div>';
      }).join(''), { w: 290, cls: 'card amber hidden' }) +
      I('tjlptn5-p-3-bill', 490, 62, '<div class="hd">おかいけい · 会計</div>' + RS_O.map(function (o) {
        var m = RS_M[o[0]];
        return '<div class="field"><span>' + m[0] + ' × ' + o[1] + '</span><b>' + (m[2] * o[1]) + R('円', 'えん') + '</b></div>';
      }).join('') + '<div class="field tjlptn5-p-tot"><span>合計</span><b>' + RS_TOTAL + R('円', 'えん') + '</b></div>' +
        '<div class="tjlptn5-note">' + J(['せんろっぴゃくえん', '', 'sen roppyaku en', '1,600円']) + '</div>', { w: 290, cls: 'card amber hidden' })) +
      moral('tjlptn5-p-3-moral', '人数を言い、おねがいします で注文し、いただきます / ごちそうさまでした で食事をはさみましょう'),
    steps: [
      { line: rsAt('# レストランで · レストランで', 'なんめいさま', 'ふたりです'), say: '入口で店員さんが<b>なんめいさまですか</b>と人数を聞きます。人の助数詞で答えます: <b>ふたりです</b>。', run: function (a) {
        rsSc(a, { head: ['なんめいさまですか', '', 'nanmei-sama desu ka?', '何名様ですか?'], l: ['ふたりです。', 'futari desu.', '2人です。'], r: ['いらっしゃいませ。なんめいさまですか。', 'irasshaimase. nanmei-sama desu ka?', 'いらっしゃいませ。何名様ですか?'], mr: 'hap',
          ph: phrase('なんめいさまですか', [['なん', '何人'], ['めい', '人を数える助数詞 (ていねい)'], ['さま', '敬語']], 'ひとり、ふたり、さんにん … + です で答えます。') });
      }, wait: 4200 },
      { line: rsAt('こちらへ どうぞ'), say: '<b>こちらへ どうぞ</b>:「こちらへどうぞ」。店員さんがメニューを持ってきます: <b>メニューです</b>。', run: function (a) {
        rsMenu(a, []);
        rsSc(a, { head: ['こちらへ どうぞ', '', 'kochira e dōzo', 'こちらへどうぞ'], r: ['こちらへ どうぞ。メニューです。', 'kochira e dōzo. menyū desu.', 'こちらへどうぞ。メニューです。'], show: 'mn', mr: 'hap',
          ph: phrase('こちらへ どうぞ', [['こちら', 'こちら (ていねい)'], ['へ', '方向'], ['どうぞ', 'どうぞ']]) });
      }, wait: 3800 },
      { line: rsAt('# 注文', 'すみません ·', 'カレーを ひとつ', 'A と B'), say: '<b>すみません</b>で店員さんを呼びます。注文: 品物 を + 数 + <b>おねがいします</b>。2品は<b>と</b>でつなぎます。', run: function (a) {
        rsMenu(a, [0, 1]);
        rsSc(a, { head: ['〜を おねがいします', '', 'o onegai shimasu', '〜をお願いします'], l: ['すみません。カレーを ひとつと ラーメンを ひとつ おねがいします。', 'sumimasen. karē o hitotsu to rāmen o hitotsu onegai shimasu.', 'すみません。カレーを1つとラーメンを1つお願いします。'], show: 'mn', ml: 'hap',
          ph: phrase('カレーを ひとつ おねがいします', [['カレーを', 'カレー (目的語)'], ['ひとつ', '1つ'], ['と', 'と'], ['おねがいします', 'どうぞ']]) });
      }, wait: 4600 },
      { line: rsAt('みずを ください'), say: '飲み物は? <b>おのみものは？</b> 水は<b>みずを ください</b>で頼みます。水やお茶が無料のレストランも多いです。', run: function (a) {
        rsMenu(a, [0, 1]);
        rsSc(a, { head: ['みずを ください', '', 'mizu o kudasai', '水をください'], l: ['みずを ください。', 'mizu o kudasai.', '水をください。'], r: ['おのみものは？', 'onomimono wa?', 'お飲み物は?'], show: 'mn',
          ph: phrase('おのみものは？', [['お', 'ていねいの「お」'], ['のみもの', '飲み物'], ['は？', '〜は? (話題の質問)']]) });
      }, wait: 4000 },
      { line: rsAt('# 食べて払う', 'いただきます'), say: '食べる前に<b>いただきます</b>と言います。食べ物へのお礼です。テーブルのみんなが言います。', run: function (a) {
        rsSc(a, { head: ['いただきます', '', 'itadakimasu', '食べる前に言う'], l: ['いただきます！', 'itadakimasu!', '(いただきます! 食べ物に感謝)'], ml: 'hap', bow: 'fl',
          ph: phrase('いただきます', [['いただく', 'もらう (謙譲語)'], ['ます', 'ていねい']], '英語にぴったりのことばはありません。食事にかかわったすべての人への感謝です。') });
      }, wait: 3800 },
      { line: rsAt('おかいけい'), say: '会計は<b>おかいけい おねがいします</b>。カレー850円 + ラーメン750円 = <b>1,600円</b>。', run: function (a) {
        rsSc(a, { head: ['おかいけい', '', 'okaikei', '会計'], l: ['すみません、おかいけい おねがいします。', 'sumimasen, okaikei onegai shimasu.', 'すみません、お会計お願いします。'], r: ['1,600' + R('円', 'えん') + 'です。', 'sen roppyaku en desu.', '1,600円です。'], show: 'bill',
          ph: phrase('おかいけい おねがいします', [['おかいけい', '会計 (ていねい)'], ['おねがいします', 'どうぞ']], '入口のレジで払うレストランも多いです。') });
        a.later(500, function () { a.flash('tjlptn5-p-3-bill'); });
      }, wait: 4200 },
      { line: rsAt('ごちそうさまでした'), say: '帰るときは<b>ごちそうさまでした</b>: 食事へのお礼です。店員さんは<b>ありがとうございました</b>と答えます。', run: function (a) {
        rsSc(a, { head: ['ごちそうさまでした', '', 'gochisōsama deshita', '食事のお礼'], l: ['ごちそうさまでした。', 'gochisōsama deshita.', 'ごちそうさまでした。'], r: ['ありがとうございました！', 'arigatō gozaimashita!', 'ありがとうございました!'], show: 'bill', ml: 'hap', mr: 'hap', bow: 'fr',
          ph: phrase('ごちそうさまでした', [['ごちそう', 'ごちそう'], ['さま', '敬語'], ['でした', 'でした (ていねい)']]) });
      }, wait: 4000 },
      { line: rsAt('いただきます', 'ごちそうさまでした'), say: '食事の2つのあいさつは、家でも毎回の食事をはさみます: 前に<b>いただきます</b>、あとに<b>ごちそうさまでした</b>。', run: function (a) {
        rsMenu(a, []);
        rsSc(a, { head: ['いただきます ・ ごちそうさまでした', '', '', '前 · あと'], l: ['いただきます。', 'itadakimasu.', '食べる前'], r: ['ごちそうさまでした。', 'gochisōsama deshita.', '食べたあと'], ml: 'hap', mr: 'hap',
          ph: phrase('食事のとき', [['いただきます', '前'], ['ごちそうさまでした', 'あと']]) });
      }, wait: 3800 },
      { line: rsAt('# レストランで · レストランで', '# 注文', '# 食べて払う'), say: '人数を言い、<b>〜を おねがいします</b>で注文し、食事の2つのあいさつでお礼を言いましょう。', run: function (a) {
        rsSc(a, { head: ['レストランで', '', 'resutoran de', 'レストランで'], show: 'bill', moral: true, ml: 'hap',
          ph: phrase('4つの動き', [['ふたりです', '何人'], ['おねがいします', '注文する'], ['いただきます', '食べる'], ['おかいけい', '払う']]) });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Introducing yourself at work ======================= */
  var wkCode = [
    '# はじめての仕事 · はじめての しごと',
    '上司: こちらは 〜さんです · 紹介',
    '',
    '# 自己紹介',
    'はじめまして',
    '〜と もうします · (へりくだって) 名前を言う',
    '〜から きました',
    '〜の しごとを しています',
    'にほんごは まだ すこしです',
    'どうぞ よろしく おねがいします + おじぎ',
    '',
    '# そのあと',
    '同僚の返事: よろしく おねがいします',
    '雑談: しゅみは なんですか',
    '',
    '# 名刺 · めいし',
    '両手で渡して受け取り、読んでから机に置きます'
  ];
  var wkAt = finder(wkCode, 'n5-work-intro');
  /* the introduction checklist: [part, japanese] */
  var WK_P = [['あいさつ', 'はじめまして'], ['名前', 'マリア・ロペスと もうします'], ['出身', 'ブラジルから きました'], ['仕事', 'システムの しごとを しています'], ['けんそん', 'にほんごは まだ すこしです'], ['しめくくり', 'どうぞ よろしく おねがいします']];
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
    level: 'pro', id: 'n5-work-intro', title: '職場での自己紹介', pillar: '実生活', file: 'n5-work-intro.md',
    tag: '日本の会社での最初の朝: <b>6つのパートの自己紹介</b>、おじぎ、少しの雑談、そして名刺。',
    code: wkCode.join('\n'),
    html: scene(4, ['マリア', '新人エンジニア', 'blue'], ['伊藤さん', 'チームメイト', 'green'],
      fig('tjlptn5-p-4-mgr', 396, 354, '森さん', 'マネージャー', 'purple') +
      I('tjlptn5-p-4-ck', 490, 62, '<div class="hd">自己紹介 · 6つのパート</div>' + WK_P.map(function (x, k) {
        return '<div class="tjlptn5-li tjlptn5-p-ck green" id="tjlptn5-p-4-c' + k + '"></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('tjlptn5-p-4-card', 490, 62, '<div class="tjlptn5-p-meishi"><small>Sakura Systems Co.</small><div class="tjlptn5-p-co">さくらシステム' + R('株式会社', 'かぶしきがいしゃ') + '</div>' +
        '<div class="tjlptn5-p-nm">マリア・ロペス</div><small>Maria Lopez · システムエンジニア</small><small>' + R('大阪', 'おおさか') + ' · 06-0000-0000</small></div>' +
        '<div class="tjlptn5-note"><b>両手</b>で持ち、文字を相手に向けます。読んだら、会議中は机の上に置いておきます。</div>', { w: 290, cls: 'card gray hidden' })) +
      moral('tjlptn5-p-4-moral', '短い6つのパートとおじぎ: あいさつ、名前、出身、仕事、ひかえめな一言、よろしく'),
    steps: [
      { line: wkAt('# はじめての仕事 · はじめての しごと', '上司: こちらは 〜さんです · 紹介'), say: 'マリアさんの、大阪にある架空の会社での最初の朝。上司が紹介します: <b>こちらは マリアさんです</b>。', run: function (a) {
        wkCheck(a, 0);
        wkSc(a, { head: ['こちらは 〜さんです', '', 'kochira wa … -san desu', 'こちらは〜です'], r: ['こちらは マリアさんです。', 'kochira wa Maria-san desu.', 'こちらはマリアさんです。'], show: 'mgr ck', noR: true,
          ph: phrase('こちらは マリアさんです', [['こちら', 'この人 (ていねい)'], ['は', '主題'], ['マリアさん', 'マリアさん (他人は さん をつける)'], ['です', 'です']]) });
      }, wait: 4200 },
      { line: wkAt('# 自己紹介', 'はじめまして', '〜と もうします'), say: 'まず<b>はじめまして</b>。会社では<b>〜と もうします</b>がへりくだった名乗り方です。〜です でもかまいません。', run: function (a) {
        wkCheck(a, 2);
        wkSc(a, { head: ['〜と もうします', '', 'to mōshimasu', '〜といいます (謙譲)'], l: ['はじめまして。マリア・ロペスと もうします。', 'hajimemashite. Maria Ropesu to mōshimasu.', 'はじめまして。マリア・ロペスと申します。'], show: 'mgr ck', noR: true, ml: 'hap',
          ph: phrase('〜と もうします', [['と', '名前を引用する と'], ['もうします', '〜といいます (謙譲)']], '自分の名前には さん をつけません。') });
      }, wait: 4400 },
      { line: wkAt('〜から きました', '〜の しごとを'), say: '出身と仕事: <b>ブラジルから きました</b>。<b>システムの しごとを しています</b>、「システムの仕事をしています」。', run: function (a) {
        wkCheck(a, 4);
        wkSc(a, { head: ['〜の しごとを しています', '', 'no shigoto o shite imasu', '〜の仕事をしています'], l: ['ブラジルから きました。システムの しごとを しています。', 'Burajiru kara kimashita. shisutemu no shigoto o shite imasu.', 'ブラジルから来ました。システムの仕事をしています。'], show: 'mgr ck', noR: true, ml: 'hap',
          ph: phrase('しごとを しています', [['〜の しごと', '〜の仕事'], ['を', '目的語'], ['しています', 'している (継続)']]) });
      }, wait: 4400 },
      { line: wkAt('にほんごは まだ'), say: '<b>ひかえめな一言</b>は好印象です: <b>にほんごは まだ すこしです</b>。同僚はたいていほほえんで励ましてくれます。', run: function (a) {
        wkCheck(a, 5);
        wkSc(a, { head: ['まだ すこしです', '', 'mada sukoshi desu', 'まだ少しだけ'], l: [R('日本語', 'にほんご') + 'は まだ すこしです。', 'nihongo wa mada sukoshi desu.', '日本語はまだ少しです。'], show: 'mgr ck', noR: true,
          ph: phrase('にほんごは まだ すこしです', [['にほんご', '日本語'], ['まだ', 'まだ'], ['すこし', '少し']]) });
      }, wait: 4200 },
      { line: wkAt('どうぞ よろしく'), say: '<b>どうぞ よろしく おねがいします</b>とおじぎでしめくくります。どうぞ をつけると少しあらたまった言い方になります。', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: ['どうぞ よろしく おねがいします', '', 'dōzo yoroshiku onegai shimasu', 'どうぞよろしくお願いします'], l: ['どうぞ よろしく おねがいします。', 'dōzo yoroshiku onegai shimasu.', 'よろしくお願いします。'], show: 'mgr ck', noR: true, ml: 'hap', bow: 'fl',
          ph: phrase('どうぞ よろしく おねがいします', [['どうぞ', 'どうぞ (あらたまって)'], ['よろしく', 'よろしく'], ['おねがいします', 'お願いします']]) });
      }, wait: 4200 },
      { line: wkAt('# そのあと', '同僚の返事: よろしく おねがいします', 'しゅみは'), say: 'チームの仲間が<b>よろしく おねがいします</b>と返し、雑談をします: <b>しゅみは なんですか</b>、趣味は何ですか?', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: ['しゅみは なんですか', '', 'shumi wa nan desu ka?', '趣味は何ですか?'], l: ['サッカーです。', 'sakkā desu.', 'サッカーです。'], r: ['よろしく おねがいします。しゅみは なんですか。', 'yoroshiku onegai shimasu. shumi wa nan desu ka?', 'よろしくお願いします。趣味は何ですか?'], show: 'ck', ml: 'hap', mr: 'hap',
          ph: phrase('しゅみは なんですか', [['しゅみ', '趣味'], ['は', '主題'], ['なん', '何'], ['ですか', '〜ですか?']]) });
      }, wait: 4200 },
      { line: wkAt('# 名刺 · めいし', '両手で渡して受け取り、読んでから机に置きます'), say: '名刺 (<b>めいし</b>) は<b>両手</b>で渡し、両手で受け取ります。名刺を読んだら、ポケットではなく机の上に置いておきます。', run: function (a) {
        wkSc(a, { head: [R('名刺', 'めいし'), 'めいし', 'meishi', '名刺'], l: ['マリア・ロペスです。どうぞ。', 'Maria Ropesu desu. dōzo.', 'マリア・ロペスです。どうぞ。'], r: ['ちょうだいします。', 'chōdai shimasu.', 'ちょうだいします。(謙譲)'], show: 'card', bow: 'fr',
          ph: phrase('めいし', [['どうぞ', 'どうぞ'], ['ちょうだいします', 'ありがたく受け取ります']], '立って相手のほうを向き、文字を相手に向けて名刺を渡します。') });
      }, wait: 4400 },
      { line: wkAt('# 自己紹介', 'はじめまして', '〜から', 'どうぞ よろしく'), say: '自己紹介全体は短い6行です。<b>見ないで</b>言えるまで練習しましょう。新しい同僚がみんな最初に聞くことばです。', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: [R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', '6つのパート'], show: 'ck mgr', noR: true, ml: 'hap',
          ph: phrase('声に出して練習', [['はじめまして', ''], ['〜と もうします', ''], ['〜から きました', ''], ['よろしく…', '']]) });
      }, wait: 4000 },
      { line: wkAt('# 自己紹介'), say: '6つのパートとおじぎ: <b>あいさつ、名前、出身、仕事、ひかえめな一言、よろしく</b>。長くて完璧より、短くてはっきりが勝ちます。', run: function (a) {
        wkCheck(a, 6);
        wkSc(a, { head: [R('自己紹介', 'じこしょうかい'), 'じこしょうかい', 'jiko shōkai', '職場での自己紹介'], show: 'ck', noR: true, moral: true, ml: 'hap', bow: 'fl' });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-shopping': {
      facts: [['これ・それ・あれ', 'これ (自分の近く) · それ (相手の近く) · あれ (遠く)'], ['この・その・あの + N', '名詞の前で使う同じ形'],
        ['いくらですか', 'いくらですか?'], ['〜を ください', '〜をください'], ['ぜんぶで', '合計で']],
      pitfalls: ['相手の近くにあるものに これ を使うこと: それ を使います。', 'あれ ペン と言うこと: 名詞の前では あの ペン です。',
        'いらっしゃいませ に同じことばで返すこと: 店員さんが言うことばで、客はうなずくだけです。'],
      uses: ['コンビニ、市場、駅の売店。', '名前を知らないものの値段を聞く: これは いくらですか。'],
      interview: [{ q: '店員さんが持っている品物を3つ注文してください。', a: 'それを みっつ ください。 (それ: 店員さんの近くにある。みっつ: 3つ。)' }]
    },
    'n5-directions': {
      facts: [['〜は どこですか', '〜はどこですか?'], ['まっすぐ', 'まっすぐ'], ['みぎ・ひだり', '右 · 左'], ['〜を まがってください', '〜を曲がってください'],
        ['あるいて 〜ふん', '歩いて〜分']],
      pitfalls: ['みぎ (右) と ひだり (左) を取りちがえること: くり返して確認しましょう。', '歩いていく道に に を使うこと: この みちを です。',
        '助けてもらったあとのお礼で ました を忘れること: ありがとうございました。'],
      uses: ['駅の出口、郵便局、ホテルを探す。', '駅員さんの道案内を理解する。'],
      interview: [{ q: '駅がどこか、遠いかどうかを聞いてください。', a: 'すみません。えきは どこですか。ここから とおいですか。' }]
    },
    'n5-restaurant': {
      facts: [['なんめいさまですか', '何名様ですか? (ていねい)'], ['〜を おねがいします', '〜をお願いします (注文)'], ['いただきます', '食べる前に言う'],
        ['ごちそうさまでした', '食べたあとに言う'], ['おかいけい', '会計']],
      pitfalls: ['なんめいさま に ふたつ と答えること: 人は ふたり です。', 'だまって店員さんを待つこと: すみません で呼びましょう。',
        'チップを置くこと: 日本ではチップの習慣はありません。'],
      uses: ['カフェ、ファミリーレストラン、居酒屋での注文。', '日本の同僚やホストファミリーとの食事。'],
      interview: [{ q: 'コーヒー2つとサラダ1つを注文してください。', a: 'コーヒーを ふたつと サラダを ひとつ おねがいします。' }]
    },
    'n5-work-intro': {
      facts: [['こちらは 〜さんです', 'こちらは〜です (人を紹介する)'], ['〜と もうします', '〜と申します (謙譲)'], ['〜の しごとを しています', '〜の仕事をしています'],
        ['どうぞ よろしく おねがいします', '自己紹介のあらたまったしめくくり'], ['名刺 めいし', '名刺。両手で渡します']],
      pitfalls: ['自分の名前に さん をつけること。', '長くすること: スピーチより短い6行のほうがよいです。',
        '受け取った名刺をすぐポケットに入れること: 会議中は机の上に置いておきます。'],
      uses: ['日本の会社や新しいチームでの初日。', '取引先との顔合わせや勉強会への参加。'],
      interview: [{ q: '新しい職場で、20秒以内で自己紹介してください。', a: 'はじめまして。〜と もうします。〜から きました。〜の しごとを しています。どうぞ よろしく おねがいします。' }]
    }
  });
})();

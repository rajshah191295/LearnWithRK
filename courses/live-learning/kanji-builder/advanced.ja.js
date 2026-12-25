/* Kanji Builder track: Advanced lessons (level 'adv'): compounds, look-alike kanji, spaced review.
 * Adds three views to the engine from core.js (window.TKB): curve (memory over time), cal (review calendar)
 * and bars (sizes). Every step paints its full end state. Review numbers are computed from fixed data and
 * checked below. Learners and figures are fictional examples.
 * CSS: core.css + advanced.css (every class and id starts with tkanjibuild-). */
(function () {
  'use strict';
  var T = window.TKB, lesson = T.lesson, fail = T.fail, D = T.D, P = T.P, note = T.note;
  var S = [];

  /* ---------- extra views ---------- */
  /* curve: { lines: [{ reviews: [day], t, label }], days, note } — memory falls off; a review lifts it back
     up and makes the next fall slower. A teaching picture, not measured data. */
  T.V.curve = function (d, w) {
    var X = function (t) { return 50 + t / d.days * 660; }, Y = function (m) { return 20 + (1 - m) * 180; };
    var out = '<div class="' + P + 'cv"><svg viewBox="0 0 760 240" aria-hidden="true">' +
      '<path class="' + P + 'ax" d="M50 18 L50 200 L716 200"/>' +
      '<path class="' + P + 'th" d="M50 ' + Y(0.5) + ' L716 ' + Y(0.5) + '"/>';
    var labels = '';
    d.lines.forEach(function (ln, j) {
      var rv = ln.reviews.slice().sort(function (a, b) { return a - b; });
      if (rv.some(function (r) { return r <= 0 || r >= d.days; })) fail(w, 'curve: review day out of range');
      var s = 1.6, last = 0, pts = [], k = 0;
      for (var t = 0; t <= d.days + 1e-9; t += 0.25) {
        if (k < rv.length && t >= rv[k]) { pts.push([X(t), Y(Math.exp(-(t - last) / s))]); last = rv[k]; s *= 2.6; k++; }
        pts.push([X(t), Y(Math.exp(-(t - last) / s))]);
      }
      out += '<path class="' + P + 'ln ' + P + 'draw ' + (ln.t || 'blue') + '" pathLength="1" d="M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L') + '"' + D(300 + j * 900) + '/>';
      out += rv.map(function (r, i) {
        return '<circle class="' + P + 'rv ' + (ln.t || 'blue') + ' ' + P + 'pop" cx="' + X(r).toFixed(1) + '" cy="' + Y(1) + '" r="5"' + D(500 + j * 900 + i * 200) + '/>';
      }).join('');
      labels += '<span class="' + P + 'lg ' + (ln.t || 'blue') + ' ' + P + 'pop"' + D(400 + j * 900) + '><i></i>' + ln.label + '</span>';
    });
    for (var dd = 0; dd <= d.days; dd += d.tick || 5) out += '<text class="' + P + 'tk" x="' + X(dd) + '" y="218">' + dd + '</text>';
    return out + '</svg><div class="' + P + 'cvl ' + P + 'cvy">' + d.yLabel + '</div><div class="' + P + 'cvl ' + P + 'cvt">' + d.thLabel + '</div>' +
      '<div class="' + P + 'cvl ' + P + 'cvx">' + d.xLabel + '</div><div class="' + P + 'lgs">' + labels + '</div></div>' + note(d.note, 1400 + d.lines.length * 900);
  };

  /* cal: { days, rows: [[label, learn day, [review days], [missed days]]], dayLabel, note } — one cell per day */
  T.V.cal = function (d, w) {
    if (d.days > 56) fail(w, 'cal: at most 56 days');
    var head = '<div class="' + P + 'cr ' + P + 'chd"><b>' + d.dayLabel + '</b>';
    for (var k = 0; k < d.days; k++) head += '<i>' + (k % 7 === 0 ? k : '') + '</i>';
    head += '</div>';
    return '<div class="' + P + 'cal">' + head + d.rows.map(function (r, j) {
      var html = '<div class="' + P + 'cr"><b>' + r[0] + '</b>';
      for (var k = 0; k < d.days; k++) {
        var c = k === r[1] ? 'learn' : r[3] && r[3].indexOf(k) >= 0 ? 'miss' : r[2].indexOf(k) >= 0 ? 'rev' : '';
        html += '<i class="' + (c ? P + c + ' ' + P + 'pop' : '') + '"' + (c ? D(200 + j * 500 + k * 25) : '') + '></i>';
      }
      return html + '</div>';
    }).join('') + '</div><div class="' + P + 'key">' + d.key.map(function (kk) {
      return '<span><i class="' + P + kk[0] + '"></i>' + kk[1] + '</span>';
    }).join('') + '</div>' + note(d.note, 600 + d.rows.length * 500);
  };

  /* bars: { items: [[label, value, tone, shown text]], max, note } */
  T.V.bars = function (d, w) {
    var max = d.max || Math.max.apply(null, d.items.map(function (b) { return b[1]; }));
    return '<div class="' + P + 'bars">' + d.items.map(function (b, k) {
      if (typeof b[1] !== 'number' || b[1] < 0 || b[1] > max) fail(w, 'bars: value ' + b[1]);
      return '<div class="' + P + 'bl">' + b[0] + '</div><div class="' + P + 'bt"><div class="' + P + 'bb ' + b[2] + ' ' + P + 'grow" style="width:' + (b[1] / max * 100).toFixed(1) + '%;--d:' + (200 + k * 350) + 'ms"></div></div>' +
        '<div class="' + P + 'bv ' + P + 'pop"' + D(600 + k * 350) + '>' + b[3] + '</div>';
    }).join('') + '</div>' + note(d.note, 700 + d.items.length * 350);
  };

  /* ======================= 7. Compounds ======================= */
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'kb-compounds', title: '熟語：2つの漢字でできた言葉', pillar: '語彙', file: 'kb-compounds.md',
    tag: '言葉の多くは<b>2字の熟語</b>(熟語)です。5つのパターンで2つの意味のつながり方がわかり、新しい言葉も推測できます。',
    moral: 'パターンを見つけて、2つの漢字から言葉を推測する',
    code: [
      '# 熟語 · 熟語 (じゅくご)',
      '漢字2つで1語：意味は部品から生まれる',
      '',
      '# よくある5つのパターン',
      '似た意味：森林 道路',
      '反対の意味：上下 売買',
      '説明 + もの：青空 高山',
      '動作 + 対象：読書 登山',
      '否定が先：不安 無料 未定 非常',
      '',
      '# 音の変化',
      '小さい っ：学 + 校 → がっこう',
      '濁音化：青 + 空 → あおぞら',
      '',
      '# 言葉を推測しよう'
    ],
    steps: [
      { at: ['# 熟語 · 熟語 (じゅくご)', '漢字2つで1語：意味は部品から生まれる'], head: ['熟語', 'じゅくご', 'jukugo', '熟語'],
        say: '<b>熟語</b>は2つの漢字を1語にまとめたものです。森 (forest) + 林 (woods) = <b>森林</b>、森の広がる土地です。',
        v: 'build', d: { parts: [['森', '森'], ['林', '林']], result: ['森林', 'しんりん', 'shinrin', '森林、林地'], t: 'green',
          hook: '2つの漢字はほぼ同じ意味：言葉が考えを<b>重ねて</b>強めています。' } },
      { at: ['似た意味：森林 道路'], head: ['似た意味', 'にたいみ', 'nita imi', '似た意味'],
        say: 'パターン1：<b>似た意味</b>の2字。言葉の意味は両方の意味そのものです。',
        v: 'rows', d: { cols: ['言葉', '漢字1', '漢字2', '意味'], ct: ['green', 'gray', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['森林', 'しんりん'], '森', '林', '森林地'],
          [['道路', 'どうろ'], '道', '道路', '道路'],
          [['増加', 'ぞうか'], '増える', '加える', '増えること']] } },
      { at: ['反対の意味：上下 売買'], head: ['反対の意味', 'はんたいのいみ', 'hantai no imi', '反対の意味'],
        say: 'パターン2：2つの<b>反対語</b>。合わせて全体の範囲を表します：上と下、売ると買う。',
        v: 'rows', d: { cols: ['言葉', '漢字1', '漢字2', '意味'], ct: ['amber', 'gray', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['上下', 'じょうげ'], '上', '下', '上と下'],
          [['売買', 'ばいばい'], '売る', '買う', '売買'],
          [['前後', 'ぜんご'], '前', '後ろ', '前後、だいたい'],
          [['男女', 'だんじょ'], '男', '女', '男性と女性']] } },
      { at: ['説明 + もの：青空 高山'], head: ['説明 + もの', 'せつめい + もの', 'setsumei + mono', '説明 + もの'],
        say: 'パターン3：1字目が2字目を<b>説明</b>します。青い空、高い山、新しい車、大量の雨。',
        v: 'rows', d: { cols: ['言葉', '説明', 'もの', '意味'], ct: ['blue', 'purple', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['青空', 'あおぞら'], 'blue', '空', '青空'],
          [['高山', 'こうざん'], '高い', '山', '高い山'],
          [['新車', 'しんしゃ'], '新しい', '車', '新車'],
          [['大雨', 'おおあめ'], '大きい', '雨', '大雨']] } },
      { at: ['動作 + 対象：読書 登山'], head: ['動作 + 対象', 'どうさ + たいしょう', 'dōsa + taishō', '動作 + 対象'],
        say: 'パターン4：<b>動作</b>のあとに、その対象。順番に注意：読書は「読む + 本」ですが、文では「本を<b>読む</b>」と言います。',
        v: 'rows', d: { cols: ['言葉', '動作', '対象', '意味'], ct: ['red', 'red', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['読書', 'どくしょ'], '読む', '本', '読書'],
          [['登山', 'とざん'], '登る', '山', '登山'],
          [['帰国', 'きこく'], '帰る', '国', '帰国 (海外から)'],
          [['開店', 'かいてん'], '開く', '店', '店を開くこと']],
          note: '熟語の順番：<b>動詞が先</b>。文の順番：動詞が最後。' } },
      { at: ['否定が先：不安 無料 未定 非常'], head: ['否定の漢字', 'ひていのかんじ', 'hitei no kanji', '否定の漢字'],
        say: 'パターン5：<b>否定</b>の漢字が先。不 ない、無 なし、未 まだ、非 あらず。',
        v: 'cards', d: { cols: 4, items: [
          { h: '不 · ない', t: 'red', big: '不安', s: ['ふあん', '', 'fuan', 'ない + 安らか = 心配'] },
          { h: '無 · なし', t: 'red', big: '無料', s: ['むりょう', '', 'muryō', 'なし + 料金 = ただ'] },
          { h: '未 · まだ', t: 'amber', big: '未定', s: ['みてい', '', 'mitei', 'まだ + 決まる = 決まっていない'] },
          { h: '非 · あらず', t: 'purple', big: '非常', s: ['ひじょう', '', 'hijō', 'あらず + ふだん = 緊急'] }],
          note: '看板の<b>無料</b>はうれしい知らせ：お金がかかりません。' } },
      { at: ['# 音の変化', '小さい っ：学 + 校 → がっこう', '濁音化：青 + 空 → あおぞら'], head: ['音の変化', 'おとのへんか', 'oto no henka', '音の変化'],
        say: '2つの漢字の境目で音が変わることがあります：<b>小さい っ</b> (がく + こう → がっこう) や<b>濁音化</b> (あお + そら → あおぞら)。',
        v: 'rows', d: { cols: ['言葉', '部品', '変化後', '変化'], ct: ['blue', 'gray', 'green', 'amber'], w: '1fr 1.3fr 1.1fr 1fr', rows: [
          ['学校', 'がく + こう', 'がっこう', '小さい っ'],
          ['発表', 'はつ + ひょう', 'はっぴょう', '小さい っ + ぴ'],
          ['青空', 'あお + そら', 'あおぞら', '濁音化 そ → ぞ'],
          ['本屋', 'ほん + や', 'ほんや', '変化なし']] } },
      { at: ['# 言葉を推測しよう'], head: ['意味を当てよう', 'いみをあてよう', 'imi o ateyō', '意味を当てよう'], wait: 5200,
        say: 'やってみよう：パターンを見つけて意味を推測し、落ちてくる答えで確かめましょう。',
        v: 'guess', d: { items: [
          ['入国', '入る + 国 · <b>動作 + 対象</b>', 'にゅうこく', '国に入ること'],
          ['無理', 'なし + 理由 · <b>否定が先</b>', 'むり', 'できない、無茶な'],
          ['新年', '新しい + 年 · <b>説明 + もの</b>', 'しんねん', '新しい年']] } }
    ]
  }));

  /* ======================= 8. Look-alike kanji ======================= */
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'kb-lookalikes', title: '似ている漢字', pillar: '正確さ', file: 'kb-lookalikes.md',
    tag: '<b>線1本</b>、その<b>長さ</b>、<b>向き</b>だけが違う漢字があります。違いに名前をつけ、フックを作りましょう。',
    moral: 'たった1つの違いを見つけ、その違いに専用の物語をつける',
    code: [
      '# 似ている漢字',
      '同じ部品、小さな違い、別の言葉',
      '',
      '# 線の長さ',
      '未 まだ：上の線が短い · 末 おわり：上の線が長い',
      '土 つち：下の線が長い · 士 さむらい：上の線が長い',
      '',
      '# 点が1つ増える',
      '大 おおきい · 太 ふとい · 犬 いぬ',
      '',
      '# 向き',
      '人 ひと · 入 はいる',
      '',
      '# 横の部品が違う',
      '待 まつ (彳) · 持 もつ (扌) · 時 とき (日)',
      '',
      '# 言葉の中で',
      '未来 週末 · 土曜日 武士 · 人口 入口',
      '',
      '# 直し方',
      '違いを声に出して言い、フックをつける'
    ],
    steps: [
      { at: ['# 線の長さ', '未 まだ：上の線が短い · 末 おわり：上の線が長い'], head: ['未と末', 'みとまつ', 'mi to matsu', 'まだ と おわり'],
        say: '<b>未</b> (まだ) は上の線が<b>短い</b>。<b>末</b> (おわり) は上の線が<b>長い</b>。ほかは全部同じです。',
        v: 'cards', d: { cols: 2, items: [
          { h: '未 · ミ', t: 'blue', big: '未', kj: 1, n: '<b>まだ</b>：木がまだ上の枝を伸ばしていないので、上の線が短い。未来 (みらい) future。' },
          { h: '末 · マツ', t: 'purple', big: '末', kj: 1, n: '<b>おわり</b>：上の線が両端まで届く。週末 (しゅうまつ) weekend。' }] } },
      { at: ['土 つち：下の線が長い · 士 さむらい：上の線が長い'], head: ['土と士', 'どとし', 'do to shi', 'つち と さむらい'],
        say: '<b>土</b> (つち) は長い線が<b>下</b>、地面のようです。<b>士</b> (さむらい、腕の立つ人) は長い線が<b>上</b>です。',
        v: 'cards', d: { cols: 2, items: [
          { h: '土 · ド', t: 'amber', big: '土', kj: 1, n: '<b>つち</b>：広い線は足もとの地面。土曜日 (どようび) Saturday。' },
          { h: '士 · シ', t: 'blue', big: '士', kj: 1, n: '<b>さむらい</b>：上に広い肩。武士 (ぶし) samurai · 弁護士 (べんごし) lawyer。' }] } },
      { at: ['# 点が1つ増える', '大 おおきい · 太 ふとい · 犬 いぬ'], head: ['大・太・犬', 'だい・た・いぬ', 'dai · ta · inu', '大きい、太い、犬'],
        say: '<b>大</b> (大きい) から始めます。下の<b>内側</b>に点で 太 (太い)。<b>右上</b>に点で 犬 (いぬ)。',
        v: 'cards', d: { cols: 3, items: [
          { h: '大 · 大きい', t: 'gray', big: '大', kj: 1, n: '両腕を大きく広げた人。' },
          { h: '太 · 太い', t: 'amber', big: '太', kj: 1, n: '<b>足の間</b>に点：大きなおなか。太い (ふとい) thick。' },
          { h: '犬 · いぬ', t: 'green', big: '犬', kj: 1, n: '<b>右上</b>に点：犬の耳。犬 (いぬ) dog。' }] } },
      { at: ['# 向き', '人 ひと · 入 はいる'], head: ['人と入', 'ひととにゅう', 'hito to nyū', '人 と 入'],
        say: '同じ2画を左右反対に。<b>人</b> (ひと) は左の画が長い。<b>入</b> (はいる) は右の画が長く、中へ導きます。',
        v: 'cards', d: { cols: 2, items: [
          { h: '人 · ひと', t: 'blue', big: '人', kj: 1, n: '<b>立っている</b>人：左足が長い。' },
          { h: '入 · はいる', t: 'green', big: '入', kj: 1, n: '<b>中へ入る</b>矢印：右の画が長い。入口 (いりぐち) entrance。' }] } },
      { at: ['# 横の部品が違う', '待 まつ (彳) · 持 もつ (扌) · 時 とき (日)'], head: ['寺のなかまを見分ける', 'てらのなかまをみわける', '', '寺のなかまを見分ける'],
        say: '3つの漢字が<b>寺</b>を共有。変わるのは<b>左の部品</b>だけで、それが意味を教えてくれます。',
        v: 'rows', d: { cols: ['漢字', '左の部品', 'ヒント', '言葉'], ct: ['blue', 'purple', 'gray', 'green'], w: '90px 1fr 1.4fr 1.3fr', rows: [
          ['待', ['彳', '行く、道'], '道ばたで<b>待つ</b>', ['待つ (まつ)', '待つ']],
          ['持', ['扌', '手'], '手に<b>持つ</b>', ['持つ (もつ)', '持つ、運ぶ']],
          ['時', ['日', '太陽'], '太陽が<b>時</b>を告げる', ['時間 (じかん)', '時間']]],
          note: '<b>左の部品を先に</b>読む：道、手、太陽。' } },
      { at: ['# 言葉の中で', '未来 週末 · 土曜日 武士 · 人口 入口'], head: ['言葉で覚える', 'ことばでおぼえる', 'kotoba de oboeru', '言葉で覚える'],
        say: '似ている漢字は、使う<b>言葉</b>の中でいちばん定着します。それぞれを知っている言葉と組にしましょう。',
        v: 'rows', d: { cols: ['漢字', '言葉', '読書', '意味'], ct: ['blue', 'green', 'gray', 'gray'], w: '80px 1fr 1fr 1.2fr', rows: [
          ['未', '未来', 'みらい', '未来'], ['末', '週末', 'しゅうまつ', '週末'],
          ['土', '土曜日', 'どようび', '土曜日'], ['士', '武士', 'ぶし', '武士'],
          ['人', '人口', 'じんこう', '人口'], ['入', '入口', 'いりぐち', '入口']] } },
      { at: ['# 言葉の中で', '未来 週末 · 土曜日 武士 · 人口 入口'], head: ['よくあるまちがい', '', 'yoku aru machigai', 'よくあるまちがい'],
        say: 'よくある間違い：週末を週<b>未</b>と書く、入口を人口と読む。線1本で言葉が変わります。',
        v: 'pairs', d: { items: [
          [['週未', '', '', '「週未」と書かれた週末のメール'], ['週末', 'しゅうまつ', 'shūmatsu', '週末'], '週の<b>おわり</b>には、上の線が長い 末 が必要です。'],
          [['人口はこちら', '', '', '看板：「人口はこちら」'], ['入口はこちら', 'いりぐちはこちら', 'iriguchi wa kochira', '入口はこちら'], 'ドアの看板には 人 (ひと) ではなく<b>入</b> (はいる) が必要です。']] } },
      { at: ['# 直し方', '違いを声に出して言い、フックをつける'], head: ['見分けるコツ', 'みわけるコツ', 'miwakeru kotsu', '見分け方'],
        say: '直し方：2つを<b>並べて</b>、たった1つの違いを声に出し、その違いに専用のフックをつけます。',
        v: 'cards', d: { items: [
          { h: '1 · 並べる', t: 'blue', big: '未 末', n: '似ている漢字を1つだけで勉強しない。' },
          { h: '2 · 言う', t: 'purple', big: '「上の線」', n: '「未は上の線が短い」' },
          { h: '3 · フック', t: 'green', big: '未', n: '「まだ育っていない」= 上が短い。完了。' }] } }
    ]
  }));

  /* ======================= 9. Spaced review ======================= */
  var GAPS = [1, 3, 7, 14, 30];
  var OFFS = GAPS.reduce(function (a, g) { a.push((a.length ? a[a.length - 1] : 0) + g); return a; }, []);   // days after learning
  if (OFFS.join(',') !== '1,4,11,25,55') fail('kb-review', 'gap data');
  var NEW_PER_DAY = 10;
  /* reviews due on day d when NEW_PER_DAY kanji are learned every day from day 0 and every review is passed */
  var load = function (d) { return NEW_PER_DAY * OFFS.filter(function (o) { return o <= d; }).length; };
  var LOAD_DAYS = [1, 5, 12, 30, 60];
  var LOADS = LOAD_DAYS.map(load);
  if (LOADS.join(',') !== '10,20,30,40,50' || NEW_PER_DAY * OFFS.length !== 50) fail('kb-review', 'load data');
  var LOAD_LBL = [['1日目', '復習10回'], ['5日目', '復習20回'], ['12日目', '復習30回'], ['30日目', '復習40回'], ['60日目', '復習50回']];
  LOAD_LBL.forEach(function (l, k) { if (l[0].replace(/\D/g, '') !== String(LOAD_DAYS[k]) || l[1].replace(/\D/g, '') !== String(LOADS[k])) fail('kb-review', 'label data'); });
  var shift = function (start) { return OFFS.map(function (o) { return o + start; }).filter(function (d) { return d < 56; }); };
  /* a miss on the second review (day 4): back to a 1-day gap, then 3, 7, 14 ... */
  var MISS_REV = [1, 5, 8, 15, 29];
  if (MISS_REV[1] !== 4 + 1 || MISS_REV[2] - MISS_REV[1] !== 3 || MISS_REV[3] - MISS_REV[2] !== 7 || MISS_REV[4] - MISS_REV[3] !== 14) fail('kb-review', 'miss data');
  var CAL_KEY = [['learn', '覚えた日'], ['rev', '復習・合格'], ['miss', '復習・不合格']];
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'kb-review', title: '定着する間隔反復', pillar: '練習', file: 'kb-review.md',
    tag: '各漢字を<b>忘れる直前に</b>、だんだん広がる間隔で復習します。予定表、1日の量、間違えたときの対処を紹介します。',
    moral: '少しずつ何度も、は長くたまにに勝つ',
    code: [
      '# 忘れること',
      '復習しないと、新しい漢字は数日で薄れる',
      '',
      '# 間隔反復',
      '忘れる直前に復習する',
      '間隔は広がる：1 → 3 → 7 → 14 → 30日',
      '',
      '# 見て分かるだけでなく、思い出す',
      '意味を見て漢字を書き、それから確かめる',
      '',
      '# 1日の量',
      '1日10字の新出 → 落ち着くと1日50回の復習',
      '',
      '# 間違えたら',
      '間違えた？間隔1日に戻って、また上る'
    ],
    steps: [
      { at: ['# 忘れること', '復習しないと、新しい漢字は数日で薄れる'], head: ['忘れる', 'わすれる', 'wasureru', '忘れる'],
        say: '漢字を一度覚えて何もしないと、記憶は最初の数日で<b>急に下がります</b>。考え方の図で、測ったデータではありません。',
        v: 'curve', d: { days: 30, yLabel: '記憶', xLabel: '日', thLabel: '忘れ始める', lines: [{ reviews: [], t: 'red', label: '復習なし' }],
          note: '失われる分の大半は<b>最初</b>に起こります。' } },
      { at: ['# 間隔反復', '忘れる直前に復習する', '間隔は広がる：1 → 3 → 7 → 14 → 30日'], head: ['間隔反復', 'かんかくはんぷく', 'kankaku hanpuku', '間隔反復'],
        say: '線の直前に復習：復習のたびに記憶が戻り、次の下がり方が<b>ゆるやか</b>になります。だから間隔を広げられます。',
        v: 'curve', d: { days: 30, yLabel: '記憶', xLabel: '日', thLabel: '忘れ始める', lines: [
          { reviews: [], t: 'red', label: '復習なし' }, { reviews: [1, 4, 11, 25], t: 'green', label: '1・4・11・25日目に復習' }],
          note: '復習のたびに、<b>より長い</b>間隔が手に入ります。' } },
      { at: ['間隔は広がる：1 → 3 → 7 → 14 → 30日'], head: ['一つの漢字の予定', 'ひとつのかんじのよてい', 'hitotsu no kanji no yotei', '1つの漢字の予定'],
        say: '1・3・7・14・30日の間隔だと、休 の復習は覚えてから<b>1・4・11・25・55</b>日目になります。',
        v: 'cal', d: { days: 56, dayLabel: '日', key: CAL_KEY, rows: [['休', 0, shift(0)]],
          note: '約<b>2か月</b>で短い復習が5回。' } },
      { at: ['間隔は広がる：1 → 3 → 7 → 14 → 30日'], head: ['毎日少しずつ', 'まいにちすこしずつ', 'mainichi sukoshi zutsu', '毎日少しずつ'],
        say: '毎日新しい漢字を覚えると、予定が<b>重なり</b>ます。毎日、新しい漢字少しと戻ってきた古い漢字が混ざります。',
        v: 'cal', d: { days: 56, dayLabel: '日', key: CAL_KEY, rows: [['休', 0, shift(0)], ['明', 1, shift(1)], ['森', 2, shift(2)], ['困', 3, shift(3)]],
          note: '特に重い日はありません：復習は<b>分散</b>します。' } },
      { at: ['# 見て分かるだけでなく、思い出す', '意味を見て漢字を書き、それから確かめる'], head: ['思い出す練習', 'おもいだすれんしゅう', 'omoidasu renshū', '思い出す練習'],
        say: '復習では、見て分かるだけでなく<b>思い出す</b>必要があります。意味を見て漢字を書き、それから確かめます。',
        v: 'pairs', d: { labels: ['見て分かる (弱い)', '思い出す (強い)'], items: [
          ['鳴 を見て「あ、知ってる」と思う。', '「(鳥が) 鳴く」を見て、<b>鳴</b> を記憶から書き、確かめる。', '思い出すほうが難しく、その努力が記憶を<b>作り</b>ます。'],
          ['20字のリストを読み直す。', '読みを隠して1つずつ言い、それから見る。', '先にテスト、あとで見る。']] } },
      { at: ['# 1日の量', '1日10字の新出 → 落ち着くと1日50回の復習'], head: ['一日の量', 'いちにちのりょう', 'ichinichi no ryō', '1日の量'],
        say: '1日10字の新出、各5回の復習だと、復習は55日目ごろまで増え、全部合格すれば<b>1日50回で落ち着き</b>ます。',
        v: 'bars', d: { max: 60, items: LOAD_LBL.map(function (l, k) {
          return [l[0], LOADS[k], k === 4 ? 'green' : 'blue', l[1]];
        }), note: '楽な最初の週ではなく、<b>落ち着いたあと</b>の量で計画しましょう。' } },
      { at: ['# 間違えたら', '間違えた？間隔1日に戻って、また上る'], head: ['まちがえたら', '', 'machigaetara', '間違えたら'],
        say: '復習を間違えた？大丈夫：<b>間隔1日</b>に戻って、また上ります：1、3、7、14。',
        v: 'cal', d: { days: 56, dayLabel: '日', key: CAL_KEY, rows: [['休', 0, shift(0)], ['炎', 0, MISS_REV, [4]]],
          note: '炎 は4日目に間違えたので、<b>5日目</b>に戻り、その後8・15・29日目。' } },
      { at: ['# 間隔反復', '忘れる直前に復習する'], head: ['続けるコツ', 'つづけるコツ', 'tsuzukeru kotsu', '続けるコツ'],
        say: '小さく、毎日。無料のフラッシュカードアプリでも、箱に入れた紙のカードでもかまいません。大切なのは<b>予定</b>です。',
        v: 'cards', d: { items: [
          { h: '小さく', t: 'blue', big: '15分', n: '毎日の短い時間は、週1回の長い時間に勝つ。' },
          { h: '毎日', t: 'green', big: '毎日', n: '復習を<b>先に</b>、新しい漢字はあと。' },
          { h: '正直に', t: 'amber', big: '✗ = もう一度', n: '間違いは間違いとして記録。ごまかしても問題が先に延びるだけです。' }] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kb-compounds': {
      facts: [['熟語 (じゅくご)', '2字以上の漢字でできた言葉'], ['5つのパターン', '似た意味 · 反対 · 説明 + もの · 動作 + 対象 · 否定が先'],
        ['否定の漢字', '不 ない · 無 なし · 未 まだ · 非 あらず'], ['音の変化', '小さい っ (がっこう) と濁音化 (あおぞら)']],
      pitfalls: ['動作 + 対象の熟語を文の順番で読む：読書は「読む + 本」。', 'すべての熟語を文字どおりに推測する：非常は「ふつうでない」だけでなく「緊急」の意味。'],
      uses: ['メールやニュースの新しい言葉の意味を、知っている2字から推測する。', '無料 (ただ) や 禁止 (してはいけない) などの看板を読む。'],
      interview: [{ q: '帰国 の意味はどう推測しますか？', a: '帰 は「かえる」、国 は「くに」。動作 + 対象のパターンなので、自分の国へ帰ることです。' }]
    },
    'kb-lookalikes': {
      facts: [['未 / 末', '上の線が短い = まだ · 上の線が長い = おわり'], ['土 / 士', '下が長い = つち · 上が長い = さむらい'],
        ['大 / 太 / 犬', '下の内側に点 = 太い · 右上に点 = 犬'], ['待 / 持 / 時', '同じ 寺。左の部品は 道 · 手 · 太陽']],
      pitfalls: ['似ている漢字を1つだけで勉強し、あとで混同する。', '違いに名前をつけず、漢字を何度も書き写して直そうとする。'],
      uses: ['仕事のメールや文書で 週未 のような誤字を防ぐ。', '入口 などの看板をひと目で読む。'],
      interview: [{ q: '未 と 末 を混同しないためには？', a: '並べて、たった1つの違いに名前をつけます：上の線が 未 (まだ) では短く、末 (おわり) では長い。そして言葉の中で覚えます：未来、週末。' }]
    },
    'kb-review': {
      facts: [['間隔反復 (かんかくはんぷく)', '間隔反復：成功するたびに間隔が広がる'], ['間隔の例', '1 → 3 → 7 → 14 → 30日'],
        ['落ち着いた量', '1日10字 × 各5回 ≈ 1日50回の復習'], ['間違えたら', '間隔1日に戻り、また上る']],
      pitfalls: ['最初の週にたくさん覚え、6週目に復習でおぼれる。', '思い出さずに、見て分かるだけ (読み直し) の復習。'],
      uses: ['1日15〜20分で1,000字以上を保つ。', 'フルタイムの仕事に合う1日の量を計画する。'],
      interview: [{ q: '1日10字を新しく覚え、各5回復習します。1日の量はどれくらいで計画すべきですか？', a: '予定が落ち着くと、復習は約 10 × 5 = 1日50回、それに新しい10字。復習に合格する前提で、間違えればさらに増えます。' }]
    }
  });
})();

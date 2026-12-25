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
    level: 'adv', key: 'a1', id: 'kb-compounds', title: 'Compounds: Words From Two Kanji', pillar: 'Vocabulary', file: 'kb-compounds.md',
    tag: 'Most words are <b>two-kanji compounds</b> (熟語). Five patterns tell you how the two meanings join, so you can guess new words.',
    moral: 'Spot the pattern, then guess the word from its two kanji',
    code: [
      '# Compound · 熟語 (じゅくご)',
      'Two kanji, one word: the meaning comes from the parts',
      '',
      '# Five common patterns',
      'Similar meanings: 森林 道路',
      'Opposites: 上下 売買',
      'Describer + thing: 青空 高山',
      'Action + object: 読書 登山',
      'Negative first: 不安 無料 未定 非常',
      '',
      '# Sound changes',
      'Small っ: 学 + 校 → がっこう',
      'Voicing: 青 + 空 → あおぞら',
      '',
      '# Guess the word'
    ],
    steps: [
      { at: ['# Compound · 熟語 (じゅくご)', 'Two kanji, one word: the meaning comes from the parts'], head: ['熟語', 'じゅくご', 'jukugo', 'compound words'],
        say: 'A <b>compound</b> joins two kanji into one word. 森 (forest) + 林 (woods) = <b>森林</b>, forest land.',
        v: 'build', d: { parts: [['森', 'forest'], ['林', 'woods']], result: ['森林', 'しんりん', 'shinrin', 'forest, woodland'], t: 'green',
          hook: 'Both kanji mean nearly the same thing: the word <b>doubles</b> the idea.' } },
      { at: ['Similar meanings: 森林 道路'], head: ['似た意味', 'にたいみ', 'nita imi', 'similar meanings'],
        say: 'Pattern 1: two kanji with <b>similar meanings</b>. The word means what both mean.',
        v: 'rows', d: { cols: ['word', 'kanji 1', 'kanji 2', 'meaning'], ct: ['green', 'gray', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['森林', 'しんりん'], 'forest', 'woods', 'forest land'],
          [['道路', 'どうろ'], 'way', 'road', 'road'],
          [['増加', 'ぞうか'], 'increase', 'add', 'an increase']] } },
      { at: ['Opposites: 上下 売買'], head: ['反対の意味', 'はんたいのいみ', 'hantai no imi', 'opposite meanings'],
        say: 'Pattern 2: two <b>opposites</b>. Together they name the whole range: up and down, buying and selling.',
        v: 'rows', d: { cols: ['word', 'kanji 1', 'kanji 2', 'meaning'], ct: ['amber', 'gray', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['上下', 'じょうげ'], 'up', 'down', 'up and down'],
          [['売買', 'ばいばい'], 'sell', 'buy', 'trading'],
          [['前後', 'ぜんご'], 'front', 'back', 'around, about'],
          [['男女', 'だんじょ'], 'man', 'woman', 'men and women']] } },
      { at: ['Describer + thing: 青空 高山'], head: ['説明 + もの', 'せつめい + もの', 'setsumei + mono', 'describer + thing'],
        say: 'Pattern 3: the first kanji <b>describes</b> the second. Blue sky, high mountain, new car, heavy rain.',
        v: 'rows', d: { cols: ['word', 'describer', 'thing', 'meaning'], ct: ['blue', 'purple', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['青空', 'あおぞら'], 'blue', 'sky', 'blue sky'],
          [['高山', 'こうざん'], 'high', 'mountain', 'high mountain'],
          [['新車', 'しんしゃ'], 'new', 'car', 'new car'],
          [['大雨', 'おおあめ'], 'big', 'rain', 'heavy rain']] } },
      { at: ['Action + object: 読書 登山'], head: ['動作 + 対象', 'どうさ + たいしょう', 'dōsa + taishō', 'action + object'],
        say: 'Pattern 4: an <b>action</b>, then what it acts on. Note the order: 読書 is read + book, but in a sentence you say 本を<b>読む</b>.',
        v: 'rows', d: { cols: ['word', 'action', 'object', 'meaning'], ct: ['red', 'red', 'gray', 'blue'], w: '1.2fr 1fr 1fr 1.2fr', rows: [
          [['読書', 'どくしょ'], 'read', 'book', 'reading'],
          [['登山', 'とざん'], 'climb', 'mountain', 'mountain climbing'],
          [['帰国', 'きこく'], 'return', 'country', 'going home (abroad)'],
          [['開店', 'かいてん'], 'open', 'shop', 'opening a shop']],
          note: 'Compound order: <b>verb first</b>. Sentence order: verb last.' } },
      { at: ['Negative first: 不安 無料 未定 非常'], head: ['否定の漢字', 'ひていのかんじ', 'hitei no kanji', 'negative kanji'],
        say: 'Pattern 5: a <b>negative</b> kanji first. 不 not, 無 without, 未 not yet, 非 non-.',
        v: 'cards', d: { cols: 4, items: [
          { h: '不 · not', t: 'red', big: '不安', s: ['ふあん', '', 'fuan', 'not + calm = anxiety'] },
          { h: '無 · without', t: 'red', big: '無料', s: ['むりょう', '', 'muryō', 'no + fee = free of charge'] },
          { h: '未 · not yet', t: 'amber', big: '未定', s: ['みてい', '', 'mitei', 'not yet + decided = undecided'] },
          { h: '非 · non-', t: 'purple', big: '非常', s: ['ひじょう', '', 'hijō', 'non + usual = emergency'] }],
          note: '<b>無料</b> on a sign is good news: it costs nothing.' } },
      { at: ['# Sound changes', 'Small っ: 学 + 校 → がっこう', 'Voicing: 青 + 空 → あおぞら'], head: ['音の変化', 'おとのへんか', 'oto no henka', 'sound changes'],
        say: 'Sounds can shift where two kanji meet: a <b>small っ</b> (がく + こう → がっこう) or <b>voicing</b> (あお + そら → あおぞら).',
        v: 'rows', d: { cols: ['word', 'parts', 'becomes', 'change'], ct: ['blue', 'gray', 'green', 'amber'], w: '1fr 1.3fr 1.1fr 1fr', rows: [
          ['学校', 'がく + こう', 'がっこう', 'small っ'],
          ['発表', 'はつ + ひょう', 'はっぴょう', 'small っ + ぴ'],
          ['青空', 'あお + そら', 'あおぞら', 'voicing そ → ぞ'],
          ['本屋', 'ほん + や', 'ほんや', 'no change']] } },
      { at: ['# Guess the word'], head: ['意味を当てよう', 'いみをあてよう', 'imi o ateyō', 'guess the meaning'], wait: 5200,
        say: 'Try it: find the pattern, guess the meaning, then check the answer as it drops in.',
        v: 'guess', d: { items: [
          ['入国', 'enter + country · <b>action + object</b>', 'にゅうこく', 'entering a country'],
          ['無理', 'without + reason · <b>negative first</b>', 'むり', 'impossible, unreasonable'],
          ['新年', 'new + year · <b>describer + thing</b>', 'しんねん', 'the new year']] } }
    ]
  }));

  /* ======================= 8. Look-alike kanji ======================= */
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'kb-lookalikes', title: 'Look-Alike Kanji', pillar: 'Accuracy', file: 'kb-lookalikes.md',
    tag: 'Some kanji differ by <b>one line</b>, its <b>length</b> or its <b>direction</b>. Name the difference and give it a hook.',
    moral: 'Find the one difference, then give that difference its own story',
    code: [
      '# Look-alikes',
      'Same parts, a small difference, a different word',
      '',
      '# Line length',
      '未 not yet: short top line · 末 end: long top line',
      '土 earth: long bottom line · 士 samurai: long top line',
      '',
      '# One extra dot',
      '大 big · 太 thick · 犬 dog',
      '',
      '# Direction',
      '人 person · 入 enter',
      '',
      '# A different side part',
      '待 wait (彳) · 持 hold (扌) · 時 time (日)',
      '',
      '# In words',
      '未来 週末 · 土曜日 武士 · 人口 入口',
      '',
      '# Fix',
      'Say the difference out loud, then hook it'
    ],
    steps: [
      { at: ['# Line length', '未 not yet: short top line · 末 end: long top line'], head: ['未と末', 'みとまつ', 'mi to matsu', 'not yet and end'],
        say: '<b>未</b> (not yet) has a <b>short</b> top line. <b>末</b> (end) has a <b>long</b> top line. Everything else is the same.',
        v: 'cards', d: { cols: 2, items: [
          { h: '未 · ミ', t: 'blue', big: '未', kj: 1, n: '<b>Not yet</b>: the tree has not grown its top branch yet, so the top line is short. 未来 (みらい) future.' },
          { h: '末 · マツ', t: 'purple', big: '末', kj: 1, n: '<b>End</b>: the top line reaches the far ends. 週末 (しゅうまつ) weekend.' }] } },
      { at: ['土 earth: long bottom line · 士 samurai: long top line'], head: ['土と士', 'どとし', 'do to shi', 'earth and samurai'],
        say: '<b>土</b> (earth) has the long line at the <b>bottom</b>, like the ground. <b>士</b> (samurai, a skilled man) has it on <b>top</b>.',
        v: 'cards', d: { cols: 2, items: [
          { h: '土 · ド', t: 'amber', big: '土', kj: 1, n: '<b>Earth</b>: the wide line is the ground under your feet. 土曜日 (どようび) Saturday.' },
          { h: '士 · シ', t: 'blue', big: '士', kj: 1, n: '<b>Samurai</b>: wide shoulders on top. 武士 (ぶし) samurai · 弁護士 (べんごし) lawyer.' }] } },
      { at: ['# One extra dot', '大 big · 太 thick · 犬 dog'], head: ['大・太・犬', 'だい・た・いぬ', 'dai · ta · inu', 'big, thick, dog'],
        say: 'Start from <b>大</b> (big). A dot <b>inside</b> at the bottom gives 太 (thick). A dot at the <b>top right</b> gives 犬 (dog).',
        v: 'cards', d: { cols: 3, items: [
          { h: '大 · big', t: 'gray', big: '大', kj: 1, n: 'A person with arms spread wide.' },
          { h: '太 · thick, fat', t: 'amber', big: '太', kj: 1, n: 'Dot <b>between the legs</b>: a big belly. 太い (ふとい) thick.' },
          { h: '犬 · dog', t: 'green', big: '犬', kj: 1, n: 'Dot at the <b>top right</b>: the dog’s ear. 犬 (いぬ) dog.' }] } },
      { at: ['# Direction', '人 person · 入 enter'], head: ['人と入', 'ひととにゅう', 'hito to nyū', 'person and enter'],
        say: 'Same two strokes, mirrored. In <b>人</b> (person) the left stroke is longer. In <b>入</b> (enter) the right stroke is longer and leads in.',
        v: 'cards', d: { cols: 2, items: [
          { h: '人 · ひと', t: 'blue', big: '人', kj: 1, n: 'A person <b>standing</b>: the left leg is the long one.' },
          { h: '入 · はいる', t: 'green', big: '入', kj: 1, n: 'An arrow <b>going in</b>: the right stroke is the long one. 入口 (いりぐち) entrance.' }] } },
      { at: ['# A different side part', '待 wait (彳) · 持 hold (扌) · 時 time (日)'], head: ['寺のなかまを見分ける', 'てらのなかまをみわける', '', 'telling the 寺 family apart'],
        say: 'Three kanji share <b>寺</b>. Only the <b>left part</b> changes, and it tells you the meaning.',
        v: 'rows', d: { cols: ['kanji', 'left part', 'hint', 'word'], ct: ['blue', 'purple', 'gray', 'green'], w: '90px 1fr 1.4fr 1.3fr', rows: [
          ['待', ['彳', 'going, a road'], 'you <b>wait</b> by the road', ['待つ (まつ)', 'wait']],
          ['持', ['扌', 'hand'], 'you <b>hold</b> it in your hand', ['持つ (もつ)', 'hold, carry']],
          ['時', ['日', 'sun'], 'the sun tells the <b>time</b>', ['時間 (じかん)', 'time']]],
          note: 'Read the <b>left part first</b>: road, hand or sun.' } },
      { at: ['# In words', '未来 週末 · 土曜日 武士 · 人口 入口'], head: ['言葉で覚える', 'ことばでおぼえる', 'kotoba de oboeru', 'learn them in words'],
        say: 'Look-alikes stick best inside <b>words</b> you use. Pair each one with a word you already know.',
        v: 'rows', d: { cols: ['kanji', 'word', 'reading', 'meaning'], ct: ['blue', 'green', 'gray', 'gray'], w: '80px 1fr 1fr 1.2fr', rows: [
          ['未', '未来', 'みらい', 'future'], ['末', '週末', 'しゅうまつ', 'weekend'],
          ['土', '土曜日', 'どようび', 'Saturday'], ['士', '武士', 'ぶし', 'samurai'],
          ['人', '人口', 'じんこう', 'population'], ['入', '入口', 'いりぐち', 'entrance']] } },
      { at: ['# In words', '未来 週末 · 土曜日 武士 · 人口 入口'], head: ['よくあるまちがい', '', 'yoku aru machigai', 'common mistakes'],
        say: 'The classic slips: writing 週<b>未</b> for weekend, or reading 入口 as 人口. One line changes the word.',
        v: 'pairs', d: { items: [
          [['週未', '', '', 'a weekend email signed “週未”'], ['週末', 'しゅうまつ', 'shūmatsu', 'weekend'], 'The <b>end</b> of the week needs 末, the long top line.'],
          [['人口はこちら', '', '', 'a sign: “population this way”'], ['入口はこちら', 'いりぐちはこちら', 'iriguchi wa kochira', 'entrance this way'], 'A door sign needs <b>入</b> (enter), not 人 (person).']] } },
      { at: ['# Fix', 'Say the difference out loud, then hook it'], head: ['見分けるコツ', 'みわけるコツ', 'miwakeru kotsu', 'how to tell them apart'],
        say: 'The fix: put the pair <b>side by side</b>, say the one difference out loud, and give that difference its own hook.',
        v: 'cards', d: { items: [
          { h: '1 · side by side', t: 'blue', big: '未 末', n: 'Never study a look-alike alone.' },
          { h: '2 · say it', t: 'purple', big: '“top line”', n: '“The top line is short in 未.”' },
          { h: '3 · hook it', t: 'green', big: '未', n: '“Not yet grown” = short top. Done.' }] } }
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
  var LOAD_LBL = [['day 1', '10 reviews'], ['day 5', '20 reviews'], ['day 12', '30 reviews'], ['day 30', '40 reviews'], ['day 60', '50 reviews']];
  LOAD_LBL.forEach(function (l, k) { if (l[0].replace(/\D/g, '') !== String(LOAD_DAYS[k]) || l[1].replace(/\D/g, '') !== String(LOADS[k])) fail('kb-review', 'label data'); });
  var shift = function (start) { return OFFS.map(function (o) { return o + start; }).filter(function (d) { return d < 56; }); };
  /* a miss on the second review (day 4): back to a 1-day gap, then 3, 7, 14 ... */
  var MISS_REV = [1, 5, 8, 15, 29];
  if (MISS_REV[1] !== 4 + 1 || MISS_REV[2] - MISS_REV[1] !== 3 || MISS_REV[3] - MISS_REV[2] !== 7 || MISS_REV[4] - MISS_REV[3] !== 14) fail('kb-review', 'miss data');
  var CAL_KEY = [['learn', 'learned'], ['rev', 'review, passed'], ['miss', 'review, missed']];
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'kb-review', title: 'Spaced Review That Sticks', pillar: 'Practice', file: 'kb-review.md',
    tag: 'Review each kanji <b>just before you would forget it</b>, with gaps that grow. Here is the schedule, the daily load and what to do after a miss.',
    moral: 'Little and often beats long and rare',
    code: [
      '# Forgetting',
      'Without review, a new kanji fades within days',
      '',
      '# Spaced review',
      'Review just before you would forget',
      'Gaps grow: 1 → 3 → 7 → 14 → 30 days',
      '',
      '# Recall, do not just recognise',
      'See the meaning, write the kanji, then check',
      '',
      '# Daily load',
      '10 new a day → 50 reviews a day once it settles',
      '',
      '# A miss',
      'Missed? Back to a 1-day gap and climb again'
    ],
    steps: [
      { at: ['# Forgetting', 'Without review, a new kanji fades within days'], head: ['忘れる', 'わすれる', 'wasureru', 'forgetting'],
        say: 'Learn a kanji once and do nothing: your memory of it <b>drops fast</b> in the first days. A picture of the idea, not measured data.',
        v: 'curve', d: { days: 30, yLabel: 'memory', xLabel: 'days', thLabel: 'you start to forget', lines: [{ reviews: [], t: 'red', label: 'no review' }],
          note: 'Most of the loss happens <b>early</b>.' } },
      { at: ['# Spaced review', 'Review just before you would forget', 'Gaps grow: 1 → 3 → 7 → 14 → 30 days'], head: ['間隔反復', 'かんかくはんぷく', 'kankaku hanpuku', 'spaced review'],
        say: 'Review just before the line: each review lifts the memory back up, and the next drop is <b>slower</b>. So the gaps can grow.',
        v: 'curve', d: { days: 30, yLabel: 'memory', xLabel: 'days', thLabel: 'you start to forget', lines: [
          { reviews: [], t: 'red', label: 'no review' }, { reviews: [1, 4, 11, 25], t: 'green', label: 'review on days 1, 4, 11, 25' }],
          note: 'Each review buys a <b>longer</b> gap.' } },
      { at: ['Gaps grow: 1 → 3 → 7 → 14 → 30 days'], head: ['一つの漢字の予定', 'ひとつのかんじのよてい', 'hitotsu no kanji no yotei', 'one kanji’s schedule'],
        say: 'Gaps of 1, 3, 7, 14 and 30 days put the reviews of 休 on days <b>1, 4, 11, 25 and 55</b> after you learn it.',
        v: 'cal', d: { days: 56, dayLabel: 'day', key: CAL_KEY, rows: [['休', 0, shift(0)]],
          note: 'Five short reviews in about <b>two months</b>.' } },
      { at: ['Gaps grow: 1 → 3 → 7 → 14 → 30 days'], head: ['毎日少しずつ', 'まいにちすこしずつ', 'mainichi sukoshi zutsu', 'a little every day'],
        say: 'Learn new kanji every day and the schedules <b>overlap</b>. Each day mixes a few new kanji with older ones coming back.',
        v: 'cal', d: { days: 56, dayLabel: 'day', key: CAL_KEY, rows: [['休', 0, shift(0)], ['明', 1, shift(1)], ['森', 2, shift(2)], ['困', 3, shift(3)]],
          note: 'No single day is heavy: the reviews <b>spread out</b>.' } },
      { at: ['# Recall, do not just recognise', 'See the meaning, write the kanji, then check'], head: ['思い出す練習', 'おもいだすれんしゅう', 'omoidasu renshū', 'practise recall'],
        say: 'A review must make you <b>recall</b>, not just recognise. Look at the meaning, write the kanji, then check.',
        v: 'pairs', d: { labels: ['recognise (weak)', 'recall (strong)'], items: [
          ['See 鳴 and think “oh yes, I know that one”.', 'See “sing (bird)”, write <b>鳴</b> from memory, then check.', 'Recall is harder, and that effort is what <b>builds</b> the memory.'],
          ['Re-read your list of 20 kanji.', 'Cover the readings, say each one, then uncover.', 'Test first, look second.']] } },
      { at: ['# Daily load', '10 new a day → 50 reviews a day once it settles'], head: ['一日の量', 'いちにちのりょう', 'ichinichi no ryō', 'the daily load'],
        say: 'With 10 new kanji a day and 5 reviews each, the reviews grow until about day 55, then <b>settle at 50 a day</b> if you pass them all.',
        v: 'bars', d: { max: 60, items: LOAD_LBL.map(function (l, k) {
          return [l[0], LOADS[k], k === 4 ? 'green' : 'blue', l[1]];
        }), note: 'Plan for the <b>settled</b> load, not the easy first week.' } },
      { at: ['# A miss', 'Missed? Back to a 1-day gap and climb again'], head: ['まちがえたら', '', 'machigaetara', 'after a miss'],
        say: 'Missed a review? No drama: go back to a <b>1-day gap</b> and climb again: 1, 3, 7, 14.',
        v: 'cal', d: { days: 56, dayLabel: 'day', key: CAL_KEY, rows: [['休', 0, shift(0)], ['炎', 0, MISS_REV, [4]]],
          note: '炎 was missed on day 4, so it came back on <b>day 5</b>, then 8, 15, 29.' } },
      { at: ['# Spaced review', 'Review just before you would forget'], head: ['続けるコツ', 'つづけるコツ', 'tsuzukeru kotsu', 'keeping it going'],
        say: 'Keep it small and daily. A free flashcard app or paper cards in boxes both work: what matters is the <b>schedule</b>.',
        v: 'cards', d: { items: [
          { h: 'small', t: 'blue', big: '15 min', n: 'A short daily slot beats a long weekly one.' },
          { h: 'daily', t: 'green', big: '毎日', n: 'Do the reviews <b>first</b>, new kanji second.' },
          { h: 'honest', t: 'amber', big: '✗ = again', n: 'Mark a miss as a miss. Fooling yourself only moves the problem.' }] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kb-compounds': {
      facts: [['熟語 (じゅくご)', 'A word of two or more kanji'], ['Five patterns', 'Similar · opposite · describer + thing · action + object · negative first'],
        ['Negative kanji', '不 not · 無 without · 未 not yet · 非 non-'], ['Sound changes', 'Small っ (がっこう) and voicing (あおぞら)']],
      pitfalls: ['Reading action + object compounds in sentence order: 読書 is read + book.', 'Guessing every compound literally: 非常 means emergency, not just “unusual”.'],
      uses: ['Guessing the meaning of new words in emails and news from two known kanji.', 'Reading signs such as 無料 (free) and 禁止 (prohibited).'],
      interview: [{ q: 'How would you guess the meaning of 帰国?', a: '帰 is return and 国 is country; it is the action + object pattern, so it means returning to your home country.' }]
    },
    'kb-lookalikes': {
      facts: [['未 / 末', 'Short top line = not yet · long top line = end'], ['土 / 士', 'Long bottom = earth · long top = samurai'],
        ['大 / 太 / 犬', 'Dot inside below = thick · dot top right = dog'], ['待 / 持 / 時', 'Same 寺; left part road · hand · sun']],
      pitfalls: ['Studying a look-alike alone, then mixing it up later.', 'Fixing the slip by copying the kanji more, instead of naming the difference.'],
      uses: ['Avoiding typos such as 週未 in work emails and documents.', 'Reading signs such as 入口 at a glance.'],
      interview: [{ q: 'How do you stop mixing up 未 and 末?', a: 'Put them side by side and name the one difference: the top line is short in 未 (not yet) and long in 末 (end). Then learn each inside a word: 未来, 週末.' }]
    },
    'kb-review': {
      facts: [['間隔反復 (かんかくはんぷく)', 'Spaced review: gaps grow after each success'], ['Example gaps', '1 → 3 → 7 → 14 → 30 days'],
        ['Settled load', '10 new a day × 5 reviews each ≈ 50 reviews a day'], ['After a miss', 'Back to a 1-day gap, then climb again']],
      pitfalls: ['Adding many new kanji in week one and drowning in reviews by week six.', 'Reviews that only recognise (re-reading) instead of recalling.'],
      uses: ['Keeping 1,000+ kanji alive with 15–20 minutes a day.', 'Planning a daily load that fits around a full-time job.'],
      interview: [{ q: 'You add 10 new kanji a day with 5 reviews each. What daily load should you plan for?', a: 'Once the schedule settles, about 10 × 5 = 50 reviews a day plus the 10 new ones, assuming you pass the reviews. Misses add more.' }]
    }
  });
})();

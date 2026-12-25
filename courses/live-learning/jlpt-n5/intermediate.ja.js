/* JLPT N5 (original) track — Intermediate (level 'mid'): particles, verb forms, adjectives,
 * numbers, counters and time.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest).
 * Japanese is shown with furigana (<ruby>) on kanji, a reading and an English meaning.
 * Every example sentence is original, written for this track. Unofficial practice; not JLPT material.
 * Forms and number readings are COMPUTED from small rule tables and checked against the expected
 * text, so the stage cannot drift from the rules. Names are fictional.
 * CSS: shared tjlptn5- styles in core.css; mid lesson styles (tjlptn5-m-) in intermediate.css. */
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

  /* ======================= 1. Particles ======================= */
  var ptCode = [
    '# 助詞 joshi · 助詞',
    '助詞は、それが示すことばの「あと」に来ます',
    '',
    'は wa · 話題: 何について話すか',
    'を o · 目的語: 動詞の動作を受けるもの',
    'で de · 動作が行われる場所',
    'に ni · 時の一点 (7時に、日曜日に)',
    '',
    '# どこかへ行く',
    'に / へ (「e」と読む) · 行き先',
    'で · 手段: バスで',
    '',
    '# が ga · 主語',
    '新しい情報と疑問詞: だれが',
    '好きなことや得意なこと: ねこが すきです',
    '',
    '# 語順',
    '話題、時、場所、目的語、動詞 (最後)',
    '役割は助詞が持っているので、ブロックは動かせます'
  ];
  var ptAt = finder(ptCode, 'n5-particles');
  /* particle roles: key, particle, romaji, role, tone, explanation */
  var PT_R = {
    wa: ['は', 'wa', '主題', 'purple', '文が何についてのものか。「wa」と読みます。'],
    o: ['を', 'o', '目的語', 'red', '動詞の動作を受けるもの。「o」と読みます。'],
    de: ['で', 'de', '動作の場所', 'green', '動作が行われる場所。'],
    ni: ['に', 'ni', '時', 'amber', '時刻、曜日、日付。'],
    he: ['へ', 'e', '方向', 'blue', '向かう先。に も使えます。'],
    dem: ['で', 'de', '手段', 'green', 'やり方: バスで、はしで。'],
    ga: ['が', 'ga', '主語', 'blue', 'だれがしたか (新しい情報として)。']
  };
  /* sentences: blocks [word, role key ('' = verb), romaji, gloss] + English */
  var PT_X = {
    base: { b: [['あやさん', 'wa', 'Aya-san', 'あや'], [R('日曜日', 'にちようび'), 'ni', 'nichiyōbi', '日曜日'], [R('駅', 'えき') + 'の' + R('前', 'まえ') + 'の' + R('店', 'みせ'), 'de', 'eki no mae no mise', '駅の前の店'], ['ラーメン', 'o', 'rāmen', 'ramen'], [R('食', 'た') + 'べます', '', 'tabemasu', '食べる']],
      en: '日曜日、あやさんは駅の前の店でラーメンを食べます。' },
    go: { b: [['あやさん', 'wa', 'Aya-san', 'あや'], [R('土曜日', 'どようび'), 'ni', 'doyōbi', '土曜日'], ['バス', 'dem', 'basu', 'バス'], [R('京都', 'きょうと'), 'he', 'Kyōto', '京都'], [R('行', 'い') + 'きます', '', 'ikimasu', '行く']],
      en: '土曜日、あやさんはバスで京都へ行きます。' },
    ga: { b: [['だれ', 'ga', 'dare', 'だれ'], [R('来', 'き') + 'ましたか', '', 'kimashita ka', '来ましたか?']], en: 'だれが来ましたか?',
      b2: [['けんさん', 'ga', 'Ken-san', 'ケン'], [R('来', 'き') + 'ました', '', 'kimashita', '来た']], en2: 'ケンさんが来ました。' }
  };
  Object.keys(PT_X).forEach(function (k) {
    var bs = PT_X[k].b.concat(PT_X[k].b2 || []);
    bs.forEach(function (b) { if (b[1] && !PT_R[b[1]]) throw new Error('n5-particles: role ' + b[1]); });
    if (PT_X[k].b[PT_X[k].b.length - 1][1] !== '') throw new Error('n5-particles: the verb must come last in ' + k);
  });
  /* fill the gap: [before, after, answer key, romaji, English] */
  var PT_Q = [
    ['まいあさ コーヒー', ' のみます。', 'o', 'maiasa kōhī ___ nomimasu', '毎朝コーヒーを飲みます。'],
    [R('図書館', 'としょかん'), ' べんきょうします。', 'de', 'toshokan ___ benkyō shimasu', '図書館で勉強します。'],
    [R('七時', 'しちじ'), ' おきます。', 'ni', 'shichi-ji ___ okimasu', '7時に起きます。']
  ];
  PT_Q.forEach(function (q) { if (!PT_R[q[2]]) throw new Error('n5-particles: quiz key'); });
  var PT_ALL = ['tjlptn5-m-1-st', 'tjlptn5-m-1-sn', 'tjlptn5-m-1-tr', 'tjlptn5-m-1-rc', 'tjlptn5-m-1-s2', 'tjlptn5-m-1-q', 'tjlptn5-m-1-moral'];
  var ptBlocks = function (a, row, blocks, lit) {
    for (var k = 0; k < 5; k++) {
      var id = 'tjlptn5-m-1-' + row + k, b = blocks[k];
      if (!b) { a.text(id, ''); a.rm(id, 'tjlptn5-on tjlptn5-dim'); a.add(id, 'tjlptn5-m-off'); continue; }
      var r = b[1] ? PT_R[b[1]] : null;
      a.rm(id, 'tjlptn5-m-off tjlptn5-on tjlptn5-dim');
      a.text(id, '<span class="tjlptn5-jp">' + b[0] + (r ? '<i class="tjlptn5-m-pt">' + r[0] + '</i>' : '') + '</span><span class="tjlptn5-ro">' + b[2] + (r ? ' ' + r[1] : '') + '</span><small>' + (r ? r[2] : '動詞') + '</small>');
      tone(a, id, r ? r[3] : 'gray');
      if (lit) a.add(id, lit.indexOf(b[1]) >= 0 ? 'tjlptn5-on' : 'tjlptn5-dim');
    }
  };
  var ptRole = function (a, key, ex) {
    var r = PT_R[key];
    a.text('tjlptn5-m-1-rc', '<div class="tjlptn5-m-big">' + r[0] + '</div><div><div class="hd">' + r[1] + ' · ' + r[2] + '</div><div class="tjlptn5-m-ex">' + r[4] + '</div>' + (ex ? '<div class="tjlptn5-note">' + ex + '</div>' : '') + '</div>');
    tone(a, 'tjlptn5-m-1-rc', r[3]);
  };
  var ptShow = function (a, key, lit, head, role, ex) {
    var x = PT_X[key];
    a.text('tjlptn5-m-1-st', J(head));
    ptBlocks(a, 'k', x.b, lit);
    a.text('tjlptn5-m-1-tr', '<span class="tjlptn5-en">“' + x.en + '”</span>');
    if (role) ptRole(a, role, ex);
    paint(a, PT_ALL, 'tjlptn5-m-1-st tjlptn5-m-1-sn tjlptn5-m-1-tr' + (role ? ' tjlptn5-m-1-rc' : ''));
  };
  var blockRow = function (id, y, row) {
    return I(id, 20, y, '<div class="tjlptn5-m-blocks">' + [0, 1, 2, 3, 4].map(function (k) {
      return '<div class="tjlptn5-m-blk gray" id="tjlptn5-m-1-' + row + k + '"></div>';
    }).join('') + '</div>', { w: 760, cls: 'hidden' });
  };
  S.push({
    level: 'mid', id: 'n5-particles', title: '助詞: は、を、で、に、へ、が', pillar: '文法', file: 'n5-particles.md',
    tag: '助詞はことばの<b>あと</b>につける小さな札で、話題・目的語・場所・時・方向・主語といった役割を表します。',
    code: ptCode.join('\n'),
    html: strip('tjlptn5-m-1-st') + blockRow('tjlptn5-m-1-sn', 70, 'k') +
      I('tjlptn5-m-1-tr', 20, 178, '', { w: 760, cls: 'tjlptn5-m-tr hidden' }) +
      I('tjlptn5-m-1-rc', 150, 222, '', { w: 500, cls: 'card gray tjlptn5-m-rc hidden' }) +
      blockRow('tjlptn5-m-1-s2', 222, 'j') +
      I('tjlptn5-m-1-q', 70, 66, '<div class="hd">空欄をうめよう · どの助詞?</div>' + PT_Q.map(function (q, k) {
        return '<div class="tjlptn5-li tjlptn5-m-q"><span class="tjlptn5-jp">' + q[0] + '<i class="tjlptn5-gap" id="tjlptn5-m-1-g' + k + '">？</i>' + q[1] + '</span>' +
          '<span class="tjlptn5-rd"><span class="tjlptn5-ro">' + q[3] + '</span></span><span class="tjlptn5-en">' + q[4] + '</span></div>';
      }).join(''), { w: 660, cls: 'card gray hidden' }) +
      moral('tjlptn5-m-1-moral', '位置ではなく助詞を読みましょう: 助詞が各ことばの役割を教えてくれます'),
    steps: [
      { line: ptAt('# 助詞', '助詞は、それが示すことばの「あと」に来ます'), say: '日本語の文は<b>ブロック</b>の並びです。どのブロックも、そのことばの役割を表す小さな<b>助詞</b>で終わります。動詞は最後です。', run: function (a) {
        ptShow(a, 'base', null, [R('助詞', 'じょし'), 'じょし', 'joshi', '助詞']);
      }, wait: 4000 },
      { line: ptAt('は wa · 話題: 何について話すか'), say: '<b>は</b>は<b>話題</b>を表します:「あやさんについて言うと…」。は の字で書きますが、<b>wa</b>と読みます。', run: function (a) {
        ptShow(a, 'base', ['wa'], ['は', '', 'wa', '話題'], 'wa', 'あやさん<b>は</b> …「あやさんについて言うと…」');
      }, wait: 3800 },
      { line: ptAt('を o'), say: '<b>を</b>は<b>目的語</b>、つまり動詞の動作を受けるものを表します: ラーメン<b>を</b> 食べます。<b>o</b>と読みます。', run: function (a) {
        ptShow(a, 'base', ['o'], ['を', '', 'o', '目的語'], 'o', 'ラーメン<b>を</b> ' + R('食', 'た') + 'べます · ラーメンを食べる');
      }, wait: 3800 },
      { line: ptAt('で de · 動作が行われる場所'), say: '<b>で</b>は<b>動作が行われる場所</b>を表します: 食べるという動作は店で行われます。', run: function (a) {
        ptShow(a, 'base', ['de'], ['で', '', 'de', '動作の場所'], 'de', R('店', 'みせ') + '<b>で</b> ' + R('食', 'た') + 'べます · 店で食べる');
      }, wait: 3800 },
      { line: ptAt('に ni · 時の一点 (7時に、日曜日に)'), say: '<b>に</b>は動作を<b>時</b>に結びつけます: 日曜日<b>に</b>、7時<b>に</b>。きょう や まいにち のような相対的なことばには助詞をつけません。', run: function (a) {
        ptShow(a, 'base', ['ni'], ['に', '', 'ni', '時の一点'], 'ni', R('日曜日', 'にちようび') + '<b>に</b> · 日曜日に · ただし きょう には に をつけません');
      }, wait: 4200 },
      { line: ptAt('# どこかへ行く', 'に / へ', 'で · 手段: バスで'), say: '移動の動詞では、<b>へ</b> (「e」と読む) か<b>に</b>が<b>行き先</b>を表し、<b>で</b>は「<b>〜で (手段)</b>」の意味になります: バスで。', run: function (a) {
        ptShow(a, 'go', ['he', 'dem'], [R('行', 'い') + 'きます', 'いきます', 'ikimasu', 'どこかへ行く'], 'he', R('京都', 'きょうと') + '<b>へ</b> = ' + R('京都', 'きょうと') + '<b>に</b> · バス<b>で</b> = バスを使って');
      }, wait: 4400 },
      { line: ptAt('# が ga · 主語', '新しい情報と疑問詞: だれが', '好きなことや得意なこと: ねこが すきです'), say: '疑問詞には<b>が</b>を使い、は は使いません: だれ<b>が</b> 来ましたか。答えも<b>新しい情報</b>なので が のままです。すき (好き) も が をとります。', run: function (a) {
        var x = PT_X.ga;
        a.text('tjlptn5-m-1-st', J(['が', '', 'ga', '主語 (新しい情報として)']));
        ptBlocks(a, 'k', x.b, ['ga']);
        ptBlocks(a, 'j', x.b2, ['ga']);
        a.text('tjlptn5-m-1-tr', '<span class="tjlptn5-en">“' + x.en + '”  →  “' + x.en2 + '”</span>');
        paint(a, PT_ALL, 'tjlptn5-m-1-st tjlptn5-m-1-sn tjlptn5-m-1-tr tjlptn5-m-1-s2');
      }, wait: 4400 },
      { line: ptAt('# 助詞', 'を o', 'で de · 動作が行われる場所', 'に ni · 時の一点 (7時に、日曜日に)'), say: 'やってみましょう: <b>役割</b>で助詞を選びます。コーヒーは目的語 → <b>を</b>。図書館は勉強する場所 → <b>で</b>。7時は時 → <b>に</b>。', run: function (a) {
        a.text('tjlptn5-m-1-st', J(['どれ？', '', 'dore?', 'どれ?']));
        PT_Q.forEach(function (q, k) { a.text('tjlptn5-m-1-g' + k, '？'); a.rm('tjlptn5-m-1-g' + k, 'tjlptn5-on'); tone(a, 'tjlptn5-m-1-g' + k, null); });
        paint(a, PT_ALL, 'tjlptn5-m-1-st tjlptn5-m-1-q');
        PT_Q.forEach(function (q, k) {
          a.later(800 + k * 700, function () {
            var r = PT_R[q[2]];
            a.text('tjlptn5-m-1-g' + k, r[0]); a.add('tjlptn5-m-1-g' + k, 'tjlptn5-on'); tone(a, 'tjlptn5-m-1-g' + k, r[3]);
          });
        });
      }, wait: 4800 },
      { line: ptAt('# 語順', '話題、時、場所、目的語、動詞 (最後)', '役割は助詞が持っているので、ブロックは動かせます'), say: 'ふつうの語順は 話題、時、場所、目的語、そして<b>動詞が最後</b>。でも意味は助詞が運ぶので、動詞の前のブロックは動かせます。', run: function (a) {
        ptShow(a, 'base', null, ['は・に・で・を', '', 'wa · ni · de · o', 'ブロックごとに役割がある']);
        paint(a, PT_ALL, 'tjlptn5-m-1-st tjlptn5-m-1-sn tjlptn5-m-1-tr tjlptn5-m-1-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Verbs: ます, negative, past ======================= */
  var vbCode = [
    '# 動詞 dōshi · 動詞 (ていねい)',
    '辞書形: たべる · ます形: たべます',
    '',
    '# ます形の作り方',
    'る動詞: る をとって + ます (たべる → たべます)',
    'う動詞: 最後の u → i + ます (いく → いきます)',
    '不規則: する → します · くる → きます',
    '',
    '# 4つのていねいな形',
    'ます · する / するつもり',
    'ません · しない / しないつもり',
    'ました · した',
    'ませんでした · しなかった',
    '',
    '# 時で語尾が決まります',
    'きのう (昨日) → ました',
    'きょう・あした (今日、明日) → ます',
    'ます は今の習慣にも未来にも使えます'
  ];
  var vbAt = finder(vbCode, 'n5-verbs');
  var U2I = { 'う': 'い', 'く': 'き', 'ぐ': 'ぎ', 'す': 'し', 'つ': 'ち', 'ぬ': 'に', 'ぶ': 'び', 'む': 'み', 'る': 'り' };
  /* verbs: [kanji form, dictionary kana, romaji, meaning, group, expected ます kana] */
  var VB = [
    [R('食', 'た') + 'べる', 'たべる', 'taberu', 'eat', 'ru', 'たべます'],
    [R('見', 'み') + 'る', 'みる', 'miru', '見る', 'ru', 'みます'],
    [R('行', 'い') + 'く', 'いく', 'iku', 'go', 'u', 'いきます'],
    [R('飲', 'の') + 'む', 'のむ', 'nomu', '飲む', 'u', 'のみます'],
    ['する', 'する', 'suru', 'do', 'irr', 'します'],
    [R('来', 'く') + 'る', 'くる', 'kuru', 'come', 'irr', 'きます']
  ];
  var masu = function (v) {
    if (v[4] === 'ru') return v[1].slice(0, -1) + 'ます';
    if (v[4] === 'u') return v[1].slice(0, -1) + U2I[v[1].slice(-1)] + 'ます';
    return { 'する': 'します', 'くる': 'きます' }[v[1]];
  };
  VB.forEach(function (v) { if (masu(v) !== v[5]) throw new Error('n5-verbs: ' + v[1] + ' → ' + masu(v)); });
  var VB_END = [['ます', 'masu', 'する / するつもり', 'green'], ['ません', 'masen', 'しない', 'red'], ['ました', 'mashita', 'した', 'blue'], ['ませんでした', 'masen deshita', 'しなかった', 'purple']];
  var VB_T = [['きのう', 'kinō', 'きのう', '過去'], ['きょう', 'kyō', 'きょう', 'now'], ['あした', 'ashita', 'あした', '未来']];
  /* example sentences per step: [japanese, romaji, english, ending index, time index] */
  var VB_S = {
    eat: [R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べます。', 'asagohan o tabemasu.', '朝ごはんを食べます。', 0, 1],
    eatn: [R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べません。', 'asagohan o tabemasen.', '朝ごはんを食べません。', 1, 1],
    eatp: ['きのう ' + R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べました。', 'kinō asagohan o tabemashita.', '昨日、朝ごはんを食べました。', 2, 0],
    eatpn: ['きのう ' + R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べませんでした。', 'kinō asagohan o tabemasen deshita.', '昨日、朝ごはんを食べませんでした。', 3, 0],
    go: ['あした ' + R('映画', 'えいが') + 'を ' + R('見', 'み') + 'ます。', 'ashita eiga o mimasu.', '明日、映画を見ます。', 0, 2]
  };
  var VB_ALL = ['tjlptn5-m-2-st', 'tjlptn5-m-2-vl', 'tjlptn5-m-2-gd', 'tjlptn5-m-2-tl', 'tjlptn5-m-2-sx', 'tjlptn5-m-2-moral'];
  var vbList = function (a, groups) {
    VB.forEach(function (v, k) {
      var id = 'tjlptn5-m-2-v' + k;
      a.rm(id, 'tjlptn5-on tjlptn5-dim');
      a.add(id, groups.indexOf(v[4]) >= 0 ? 'tjlptn5-on' : 'tjlptn5-dim');
    });
  };
  var vbGrid = function (a, stem, lit) {
    VB_END.forEach(function (e, k) {
      var id = 'tjlptn5-m-2-e' + k;
      a.text(id, '<b>' + stem + e[0] + '</b><small>' + e[1] + ' · ' + e[2] + '</small>');
      a.rm(id, 'tjlptn5-on tjlptn5-dim');
      if (lit !== undefined) a.add(id, k === lit ? 'tjlptn5-on' : 'tjlptn5-dim');
    });
  };
  var vbTime = function (a, t) {
    VB_T.forEach(function (x, k) { a.rm('tjlptn5-m-2-t' + k, 'tjlptn5-on'); if (k === t) a.add('tjlptn5-m-2-t' + k, 'tjlptn5-on'); });
  };
  var vbSent = function (a, key) {
    var s = VB_S[key];
    a.text('tjlptn5-m-2-sx', J([s[0], '', s[1], s[2]]));
    tone(a, 'tjlptn5-m-2-sx', VB_END[s[3]][3]);
    vbTime(a, s[4]);
  };
  S.push({
    level: 'mid', id: 'n5-verbs', title: '動詞: ます、ません、ました', pillar: '文法', file: 'n5-verbs.md',
    tag: 'ていねいな動詞には<b>4つの語尾</b>があります: ます、ません、ました、ませんでした。<b>時</b> (過去かどうか) と<b>肯定 / 否定</b>で選びます。',
    code: vbCode.join('\n'),
    html: strip('tjlptn5-m-2-st') +
      I('tjlptn5-m-2-vl', 20, 62, '<div class="hd">辞書形 → ます</div>' + VB.map(function (v, k) {
        return '<div class="tjlptn5-li tjlptn5-m-vr ' + { ru: 'green', u: 'blue', irr: 'amber' }[v[4]] + '" id="tjlptn5-m-2-v' + k + '"><span class="tjlptn5-m-dict"><span class="tjlptn5-jp">' + v[0] + '</span><small>' + v[3] + '</small></span><i>→</i><b>' + v[5] + '</b><small class="tjlptn5-m-grp">' + { ru: 'る動詞', u: 'う動詞', irr: '不規則' }[v[4]] + '</small></div>';
      }).join(''), { w: 340, cls: 'card gray hidden' }) +
      I('tjlptn5-m-2-gd', 380, 62, '<div class="hd" id="tjlptn5-m-2-gh"></div><div class="tjlptn5-m-g2"><div class="tjlptn5-m-ax"></div><div class="tjlptn5-m-ax">肯定</div><div class="tjlptn5-m-ax">否定</div>' +
        '<div class="tjlptn5-m-ax">今 / 未来</div><div class="tjlptn5-m-cell green" id="tjlptn5-m-2-e0"></div><div class="tjlptn5-m-cell red" id="tjlptn5-m-2-e1"></div>' +
        '<div class="tjlptn5-m-ax">過去</div><div class="tjlptn5-m-cell blue" id="tjlptn5-m-2-e2"></div><div class="tjlptn5-m-cell purple" id="tjlptn5-m-2-e3"></div></div>', { w: 400, cls: 'card gray hidden' }) +
      I('tjlptn5-m-2-tl', 380, 246, '<div class="tjlptn5-m-rail"></div>' + VB_T.map(function (t, k) {
        return '<div class="tjlptn5-m-tp" id="tjlptn5-m-2-t' + k + '"><i></i><b>' + t[0] + '</b><small>' + t[1] + ' · ' + t[2] + '</small></div>';
      }).join(''), { w: 400, cls: 'tjlptn5-m-tl hidden' }) +
      I('tjlptn5-m-2-sx', 380, 316, '', { w: 400, cls: 'tjlptn5-bub tjlptn5-m-sx green hidden' }) +
      moral('tjlptn5-m-2-moral', '語幹は一つ、語尾は4つ:「過去かどうか」と「肯定か否定か」を考えます'),
    steps: [
      { line: vbAt('# 動詞', '辞書形: たべる · ます形: たべます'), say: 'どの動詞にも、ふつうの<b>辞書形</b> (たべる) とていねいな<b>ます形</b> (たべます) があります。N5では ます形で話します。', run: function (a) {
        a.text('tjlptn5-m-2-st', J([R('動詞', 'どうし'), 'どうし', 'dōshi', '動詞']));
        vbList(a, ['ru', 'u', 'irr']);
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl');
      }, wait: 3800 },
      { line: vbAt('る動詞: る をとって + ます (たべる → たべます)'), say: '<b>る動詞</b> (たべる、みる) はやさしいグループです: <b>る</b>をとって ます をつけます。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['たべ<s>る</s> → たべます', '', 'tabe(ru) → tabemasu', 'る をとって ます をつける']));
        vbList(a, ['ru']);
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl');
      }, wait: 3800 },
      { line: vbAt('う動詞: 最後の u → i + ます (いく → いきます)', '不規則: する → します · くる → きます'), say: '<b>う動詞</b>は最後の音を u の段から<b>i の段</b>に移します: いく → いきます、のむ → のみます。する と くる は2つの不規則動詞です。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['い<b>く</b> → い<b>き</b>ます', '', 'iku → ikimasu', 'u → i、そして ます']));
        vbList(a, ['u', 'irr']);
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl');
      }, wait: 4200 },
      { line: vbAt('# 4つのていねいな形', 'ます · する / するつもり'), say: 'ます形は<b>習慣と未来</b>の両方を表します: たべます は「食べる」とも「食べるつもりだ」とも言えます。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ます', '', '-masu', '今か未来']));
        a.text('tjlptn5-m-2-gh', 'たべる · 4つの語尾');
        vbList(a, []); vbGrid(a, 'たべ', 0); vbSent(a, 'eat');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('ません'), say: '「〜しない」は、ます を<b>ません</b>に替えます。語幹 たべ は変わりません。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ません', '', '-masen', 'not']));
        a.text('tjlptn5-m-2-gh', 'たべる · 4つの語尾');
        vbList(a, []); vbGrid(a, 'たべ', 1); vbSent(a, 'eatn');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3600 },
      { line: vbAt('ました', '# 時で語尾が決まります', 'きのう'), say: '過去には<b>ました</b>を使います。<b>きのう</b> (昨日) のような時のことばが切り替えの合図です。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ました', '', '-mashita', 'した']));
        a.text('tjlptn5-m-2-gh', 'たべる · 4つの語尾');
        vbList(a, []); vbGrid(a, 'たべ', 2); vbSent(a, 'eatp');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('ませんでした'), say: '過去の否定がいちばん長い形です: <b>ませんでした</b>、「〜しなかった」。これで表が完成します。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ませんでした', '', '-masen deshita', 'しなかった']));
        a.text('tjlptn5-m-2-gh', 'たべる · 4つの語尾');
        vbList(a, []); vbGrid(a, 'たべ', 3); vbSent(a, 'eatpn');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('きょう・あした', 'ます は今の習慣にも未来にも使えます'), say: '同じ表がどの動詞にも使えます。<b>あした</b> (明日) なら ます のままです: 見ます、「見るつもりだ」。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['あした ＋ ます', '', 'ashita + masu', '未来には ます を使います']));
        a.text('tjlptn5-m-2-gh', 'みる · 4つの語尾');
        vbList(a, ['ru']); vbGrid(a, 'み', 0); vbSent(a, 'go');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('# 4つのていねいな形', 'ます · する / するつもり', 'ません', 'ました', 'ませんでした'), say: 'ます形の語幹を一度作ったら、2つの質問をします: <b>過去かどうか?</b> と <b>肯定か否定か?</b> 表が語尾を教えてくれます。', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['ます・ません・ました・ませんでした', '', '', '4つのていねいな形']));
        a.text('tjlptn5-m-2-gh', 'たべる · 4つの語尾');
        vbList(a, ['ru', 'u', 'irr']); vbGrid(a, 'たべ');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. い and な adjectives ======================= */
  var ajCode = [
    '# 形容詞 keiyōshi · 形容詞',
    '2つのグループ: い形容詞 と な形容詞',
    '',
    '# Before a noun',
    'い: たかい やま (高い山)',
    'な: しずかな まち (静かな町)',
    '',
    '# ていねいな形',
    'い: たかいです · たかくないです',
    'い: たかかったです · たかくなかったです',
    'な: しずかです · しずかじゃありません',
    'な: しずかでした · しずかじゃありませんでした',
    '',
    '# 落とし穴',
    'きれい, ゆうめい は い で終わりますが な形容詞です',
    'いい → よくないです · よかったです'
  ];
  var ajAt = finder(ajCode, 'n5-adjectives');
  /* form rows: label, い-ending builder, な-ending builder */
  var AJ_ROWS = [
    ['名詞の前', function (s) { return s + 'い'; }, function (s) { return s + 'な'; }],
    ['is', function (s) { return s + 'いです'; }, function (s) { return s + 'です'; }],
    ['〜ではない', function (s) { return s + 'くないです'; }, function (s) { return s + 'じゃありません'; }],
    ['だった', function (s) { return s + 'かったです'; }, function (s) { return s + 'でした'; }],
    ['〜ではなかった', function (s) { return s + 'くなかったです'; }, function (s) { return s + 'じゃありませんでした'; }]
  ];
  /* adjectives: [stem used in forms, display, romaji, meaning]; for いい the forms use the stem よ */
  var AJ_I = { stem: 'たか', show: R('高', 'たか') + 'い', ro: 'takai', en: '高い', noun: R('山', 'やま'), nounEn: '高い山' };
  var AJ_NA = { stem: 'しずか', show: R('静', 'しず') + 'か', ro: 'shizuka', en: '静か', noun: R('町', 'まち'), nounEn: '静かな町' };
  /* expected forms, checked against the builders */
  var AJ_EXP = { i: ['たかい', 'たかいです', 'たかくないです', 'たかかったです', 'たかくなかったです'], na: ['しずかな', 'しずかです', 'しずかじゃありません', 'しずかでした', 'しずかじゃありませんでした'] };
  AJ_ROWS.forEach(function (r, k) {
    if (r[1](AJ_I.stem) !== AJ_EXP.i[k] || r[2](AJ_NA.stem) !== AJ_EXP.na[k]) throw new Error('n5-adjectives: form row ' + k);
  });
  if (AJ_ROWS[2][1]('よ') !== 'よくないです' || AJ_ROWS[3][1]('よ') !== 'よかったです') throw new Error('n5-adjectives: いい forms');
  var AJ_ALL = ['tjlptn5-m-3-st', 'tjlptn5-m-3-ci', 'tjlptn5-m-3-cn', 'tjlptn5-m-3-tp', 'tjlptn5-m-3-ex', 'tjlptn5-m-3-moral'];
  /* rows: how many form rows are shown; hl: row to highlight */
  var ajCards = function (a, rows, hl, iStem) {
    var st = iStem || AJ_I.stem;
    AJ_ROWS.forEach(function (r, k) {
      ['i', 'n'].forEach(function (f) {
        var id = 'tjlptn5-m-3-' + f + k;
        var form = f === 'n' ? r[2](AJ_NA.stem) : iStem === 'よ' && k < 2 ? ['いい', 'いいです'][k] : r[1](st);
        a.text(id, '<small>' + r[0] + '</small><b>' + form + '</b>');
        a.rm(id, 'tjlptn5-on tjlptn5-m-off');
        if (k >= rows) a.add(id, 'tjlptn5-m-off');
        if (k === hl) a.add(id, 'tjlptn5-on');
      });
    });
    a.text('tjlptn5-m-3-ih', '<span class="tjlptn5-jp">' + (iStem === 'よ' ? 'いい' : AJ_I.show) + '</span><span class="tjlptn5-ro">' + (iStem === 'よ' ? 'ii · よい' : AJ_I.ro + ' · ' + AJ_I.en) + '</span>');
  };
  S.push({
    level: 'mid', id: 'n5-adjectives', title: 'い形容詞と な形容詞', pillar: '文法', file: 'n5-adjectives.md',
    tag: '日本語の形容詞には<b>2つのグループ</b>があります。い形容詞は自分の語尾を変え、な形容詞は形を変えずに後ろのことばを変えます。',
    code: ajCode.join('\n'),
    html: strip('tjlptn5-m-3-st') +
      I('tjlptn5-m-3-ci', 20, 62, '<div class="hd">い形容詞</div><div class="tjlptn5-m-ah" id="tjlptn5-m-3-ih"></div>' + AJ_ROWS.map(function (r, k) {
        return '<div class="tjlptn5-m-fr" id="tjlptn5-m-3-i' + k + '"></div>';
      }).join(''), { w: 370, cls: 'card blue tjlptn5-m-aj hidden' }) +
      I('tjlptn5-m-3-cn', 410, 62, '<div class="hd">な形容詞</div><div class="tjlptn5-m-ah"><span class="tjlptn5-jp">' + AJ_NA.show + '</span><span class="tjlptn5-ro">' + AJ_NA.ro + ' · ' + AJ_NA.en + '</span></div>' + AJ_ROWS.map(function (r, k) {
        return '<div class="tjlptn5-m-fr" id="tjlptn5-m-3-n' + k + '"></div>';
      }).join(''), { w: 370, cls: 'card green tjlptn5-m-aj hidden' }) +
      I('tjlptn5-m-3-tp', 20, 62, '<div class="hd">わな · い に見えて な のように変化</div>' +
        '<div class="tjlptn5-pair"><div class="tjlptn5-li tjlptn5-no">✗ ' + J(['きれくないです', '', 'kirekunai desu']) + '</div><div class="tjlptn5-li tjlptn5-yes">✓ ' + J(['きれいじゃありません', '', 'kirei ja arimasen', 'きれいではありません']) + '</div>' +
        '<div class="tjlptn5-why">きれい (美しい、清潔) と ゆうめい (有名) は な形容詞です: きれい<b>な</b> ' + R('花', 'はな') + ', ゆうめい<b>な</b> ' + R('店', 'みせ') + '</div></div>', { w: 760, cls: 'card amber hidden' }) +
      I('tjlptn5-m-3-ex', 20, 340, '', { w: 760, cls: 'tjlptn5-m-exr hidden' }) +
      moral('tjlptn5-m-3-moral', 'い形容詞は自分の語尾を変え、な形容詞は変わらずに です のほうを変えます'),
    steps: [
      { line: ajAt('# 形容詞', '2つのグループ: い形容詞 と な形容詞'), say: '形容詞には2つのグループがあります。<b>い形容詞</b>は い で終わり (たかい)、<b>な形容詞</b>は名詞に近い性質です (しずか)。', run: function (a) {
        a.text('tjlptn5-m-3-st', J([R('形容詞', 'けいようし'), 'けいようし', 'keiyōshi', '形容詞']));
        ajCards(a, 0, -1);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 3600 },
      { line: ajAt('# Before a noun', 'い: たかい', 'な: しずかな'), say: '名詞の前では、い形容詞はそのまま使います。な形容詞は<b>な</b>でつなぎます: しずか<b>な</b> 町。', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['たかい ' + AJ_I.noun + ' · しずかな ' + AJ_NA.noun, '', 'takai yama · shizuka na machi', '高い山 · 静かな町']));
        ajCards(a, 1, 0);
        a.text('tjlptn5-m-3-ex', '<div class="tjlptn5-chips"><span class="chip blue"><b>' + AJ_I.show + ' ' + AJ_I.noun + '</b> ' + AJ_I.nounEn + '</span><span class="chip green"><b>' + AJ_NA.show + 'な ' + AJ_NA.noun + '</b> ' + AJ_NA.nounEn + '</span></div>');
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn tjlptn5-m-3-ex');
      }, wait: 4000 },
      { line: ajAt('# ていねいな形', 'い: たかいです', 'な: しずかです'), say: '<b>です</b>をつけるとていねいになります。な は消えます: しずか<b>です</b>。しずかなです ではありません。', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜です', '', 'desu', '〜です (ていねい)']));
        ajCards(a, 2, 1);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 3600 },
      { line: ajAt('い: たかいです', 'な: しずかです'), say: '否定: い形容詞は い を<b>くない</b>に替えます: たか<b>くない</b>です。な形容詞は名詞と同じです: しずか<b>じゃありません</b>。', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜くないです ・ 〜じゃありません', '', '', '〜ではない']));
        ajCards(a, 3, 2);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 4200 },
      { line: ajAt('い: たかかったです', 'な: しずかでした'), say: '過去: い は<b>かった</b>になります (たか<b>かった</b>です)。な形容詞は<b>でした</b>を使います。い形容詞では、です 自体は過去になりません。', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜かったです ・ 〜でした', '', '', 'だった']));
        ajCards(a, 4, 3);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 4200 },
      { line: ajAt('たかくなかったです', 'しずかじゃありませんでした'), say: '過去の否定は両方を重ねます: たか<b>くなかった</b>です と しずか<b>じゃありませんでした</b>。これで表が完成です。', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜くなかったです ・ 〜じゃありませんでした', '', '', '〜ではなかった']));
        ajCards(a, 5, 4);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 4200 },
      { line: ajAt('# 落とし穴', 'きれい, ゆうめい'), say: 'わな: <b>きれい</b>と<b>ゆうめい</b>は い で終わりますが、<b>な形容詞</b>です。だから きれいじゃありません で、きれくない ではありません。', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['きれい = な', '', 'kirei = な形容詞', '美しい、清潔']));
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-tp');
        a.flash('tjlptn5-m-3-tp');
      }, wait: 4200 },
      { line: ajAt('いい → よくない'), say: 'そして<b>いい</b> (良い) は、変化するときはいつも古い語幹<b>よ</b>を使います: よくないです、よかったです。', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['いい → よかった', '', 'ii → yokatta', 'いい → よかった']));
        ajCards(a, 5, 3, 'よ');
        a.text('tjlptn5-m-3-ex', J(['きのうの ' + R('天気', 'てんき') + 'は よかったです。', '', 'kinō no tenki wa yokatta desu.', '昨日の天気はよかったです。']));
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-ex');
      }, wait: 4200 },
      { line: ajAt('# ていねいな形'), say: '覚える表は2つ: <b>い形容詞</b>は自分の語尾を変え、<b>な形容詞</b>は変わらずに後ろの です を変えます。', run: function (a) {
        a.text('tjlptn5-m-3-st', J([R('形容詞', 'けいようし'), 'けいようし', 'keiyōshi', '2つのグループ、2つの表']));
        ajCards(a, 5, -1);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn tjlptn5-m-3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Numbers, counters and time ======================= */
  var nmCode = [
    '# 数字 sūji · 数字',
    '1–10: いち に さん よん ご ろく なな はち きゅう じゅう',
    '4 = よん/し · 7 = なな/しち · 9 = きゅう/く',
    '大きな数は組み立てる: 35 = さんじゅう + ご',
    '',
    '# 音の変化',
    '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく',
    '3000 さんぜん · 8000 はっせん',
    '',
    '# 値段 · 円 en',
    'いくらですか · 値段を聞く',
    '',
    '# 助数詞',
    'つ もの: ひとつ ふたつ みっつ',
    '人 人: ひとり ふたり さんにん',
    '本 細長いもの: いっぽん にほん さんぼん',
    '枚 薄いもの: いちまい にまい',
    '語順: 名詞 を + 数 + 動詞',
    '',
    '# Time',
    '時 〜時: よじ (4) · しちじ (7) · くじ (9)',
    '分 〜分: いっぷん · さんぷん · ごふん · じゅっぷん',
    'はん = 〜時半'
  ];
  var nmAt = finder(nmCode, 'n5-numbers-time');
  var NM_D = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  var NM_H = { 1: 'ひゃく', 3: 'さんびゃく', 6: 'ろっぴゃく', 8: 'はっぴゃく' };
  var NM_T = { 1: 'せん', 3: 'さんぜん', 8: 'はっせん' };
  /* reading of 1..9999 from the rule tables */
  var readNum = function (n) {
    if (!(n >= 1 && n <= 9999)) throw new Error('n5-numbers-time: range');
    var th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, u = n % 10, out = '';
    if (th) out += NM_T[th] || NM_D[th] + 'せん';
    if (h) out += NM_H[h] || NM_D[h] + 'ひゃく';
    if (t) out += (t === 1 ? '' : NM_D[t]) + 'じゅう';
    if (u) out += NM_D[u];
    return out;
  };
  var NM_CHECK = [[11, 'じゅういち'], [20, 'にじゅう'], [35, 'さんじゅうご'], [300, 'さんびゃく'], [600, 'ろっぴゃく'], [800, 'はっぴゃく'], [3000, 'さんぜん'], [8000, 'はっせん'], [1500, 'せんごひゃく']];
  NM_CHECK.forEach(function (c) { if (readNum(c[0]) !== c[1]) throw new Error('n5-numbers-time: ' + c[0] + ' read ' + readNum(c[0])); });
  /* a café bill: [item (ruby), romaji, price] */
  var NM_BILL = [[R('お茶', 'おちゃ'), 'ocha', 150], ['パン', 'pan', 230]];
  var NM_TOTAL = NM_BILL.reduce(function (s, b) { return s + b[2]; }, 0);
  if (NM_TOTAL !== 380 || readNum(NM_TOTAL) !== 'さんびゃくはちじゅう') throw new Error('n5-numbers-time: bill drifted');
  var NM_C = [
    ['つ', 'もの', ['ひとつ', 'ふたつ', 'みっつ', 'よっつ'], 'blue'],
    [R('人', 'にん'), '人', ['ひとり', 'ふたり', 'さんにん', 'よにん'], 'green'],
    [R('本', 'ほん'), '長いもの', ['いっぽん', 'にほん', 'さんぼん', 'よんほん'], 'amber'],
    [R('枚', 'まい'), 'うすいもの', ['いちまい', 'にまい', 'さんまい', 'よんまい'], 'purple']
  ];
  var NM_HR = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];
  var NM_MIN = { 1: 'いっぷん', 3: 'さんぷん', 5: 'ごふん', 10: 'じゅっぷん', 15: 'じゅうごふん', 30: 'さんじゅっぷん' };
  /* clock times shown: [hour, minute, reading, English] */
  var NM_CL = { a: [7, 30, 'しちじはん', '7時半'], b: [9, 15, 'くじじゅうごふん', '9時15分'] };
  Object.keys(NM_CL).forEach(function (k) {
    var c = NM_CL[k], r = NM_HR[c[0]] + (c[1] === 30 ? 'はん' : NM_MIN[c[1]]);
    if (r !== c[2]) throw new Error('n5-numbers-time: clock ' + k);
  });
  var NM_ALL = ['tjlptn5-m-4-st', 'tjlptn5-m-4-dg', 'tjlptn5-m-4-bd', 'tjlptn5-m-4-bl', 'tjlptn5-m-4-ct', 'tjlptn5-m-4-cx', 'tjlptn5-m-4-ck', 'tjlptn5-m-4-tm', 'tjlptn5-m-4-moral'];
  var nmDigits = function (a, lit, warn) {
    for (var k = 1; k <= 10; k++) {
      var id = 'tjlptn5-m-4-d' + k;
      a.rm(id, 'tjlptn5-on tjlptn5-dim');
      tone(a, id, warn.indexOf(k) >= 0 ? 'amber' : 'blue');
      if (lit.length) a.add(id, lit.indexOf(k) >= 0 || warn.indexOf(k) >= 0 ? 'tjlptn5-on' : 'tjlptn5-dim');
    }
  };
  var nmBuild = function (a, rows) {
    a.text('tjlptn5-m-4-bd', '<div class="hd">部品から組み立てる</div>' + rows.map(function (n) {
      var r = readNum(n), warn = NM_H[Math.floor(n / 100) % 10] || NM_T[Math.floor(n / 1000)];
      return '<div class="tjlptn5-li tjlptn5-m-nr' + (warn && n >= 300 ? ' amber' : '') + '"><b>' + n + '</b><span class="tjlptn5-jp">' + r + '</span></div>';
    }).join(''));
  };
  var nmClock = function (a, key) {
    var c = NM_CL[key];
    a.css('tjlptn5-m-4-hh', 'transform', 'rotate(' + ((c[0] % 12) * 30 + c[1] * 0.5) + 'deg)');
    a.css('tjlptn5-m-4-mh', 'transform', 'rotate(' + (c[1] * 6) + 'deg)');
    a.text('tjlptn5-m-4-cr', J([c[2], '', c[0] + ':' + (c[1] < 10 ? '0' : '') + c[1], c[3]]));
  };
  S.push({
    level: 'mid', id: 'n5-numbers-time', title: '数字、助数詞、時刻の言い方', pillar: '語彙', file: 'n5-numbers-time.md',
    tag: '大きな数は<b>小さな数から組み立て</b>、音の変化は少しだけです。助数詞は数えるものの<b>形</b>で変わり、時刻には独自の読み方があります。',
    code: nmCode.join('\n'),
    html: strip('tjlptn5-m-4-st') +
      I('tjlptn5-m-4-dg', 20, 62, '<div class="tjlptn5-tiles tjlptn5-m-d10">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
        var alt = { 4: 'よん / し', 7: 'なな / しち', 9: 'きゅう / く' }[n];
        return '<div class="tjlptn5-tile blue" id="tjlptn5-m-4-d' + n + '"><b>' + n + '</b><small>' + (alt || (n === 10 ? 'じゅう' : NM_D[n])) + '</small></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('tjlptn5-m-4-bd', 20, 140, '', { w: 360, cls: 'card gray hidden' }) +
      I('tjlptn5-m-4-bl', 420, 140, '<div class="hd">カフェ・モリ · レシート</div>' + NM_BILL.map(function (b) {
        return '<div class="field"><span>' + b[0] + ' <small>' + b[1] + '</small></span><b>' + b[2] + R('円', 'えん') + '</b></div>';
      }).join('') + '<div class="field tjlptn5-m-tot"><span>合計</span><b>' + NM_TOTAL + R('円', 'えん') + '</b></div>' +
        '<div class="tjlptn5-m-say">' + J([readNum(NM_TOTAL) + 'えん', '', 'sanbyaku hachijū en', '380円']) + '</div>', { w: 360, cls: 'card amber hidden' }) +
      I('tjlptn5-m-4-ct', 20, 62, '<div class="tjlptn5-grid tjlptn5-m-g5"><div class="tjlptn5-th">助数詞</div><div class="tjlptn5-th">1</div><div class="tjlptn5-th">2</div><div class="tjlptn5-th">3</div><div class="tjlptn5-th">4</div>' +
        NM_C.map(function (c, k) {
          return '<div class="' + c[3] + '" id="tjlptn5-m-4-c' + k + '"><b>' + c[0] + '</b><small>' + c[1] + '</small></div>' + c[2].map(function (r, j) {
            return '<div class="' + c[3] + '"><b class="' + ((k === 0 && j < 2) || (k === 1 && j < 2) || (k === 2 && j !== 1 && j !== 3) ? 'tjlptn5-m-irr' : '') + '">' + r + '</b></div>';
          }).join('');
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn5-m-4-cx', 20, 300, '', { w: 760, cls: 'tjlptn5-m-exr hidden' }) +
      I('tjlptn5-m-4-ck', 60, 74, '<div class="tjlptn5-m-face">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) {
        return '<i style="transform: rotate(' + (k * 30) + 'deg)"></i>';
      }).join('') + '<div class="tjlptn5-m-hand tjlptn5-m-hh" id="tjlptn5-m-4-hh"></div><div class="tjlptn5-m-hand tjlptn5-m-mh" id="tjlptn5-m-4-mh"></div><b></b></div>' +
        '<div class="tjlptn5-m-cr" id="tjlptn5-m-4-cr"></div>', { w: 220, cls: 'hidden' }) +
      I('tjlptn5-m-4-tm', 330, 74, '', { w: 450, cls: 'card gray hidden' }) +
      moral('tjlptn5-m-4-moral', '数は部品から組み立て、助数詞は形で選び、少しの音の変化を覚えましょう'),
    steps: [
      { line: nmAt('# 数字', '1–10'), say: '10まで数えます: いち、に、さん … じゅう。この10個をしっかり覚えましょう。大きな数はすべてここから作ります。', run: function (a) {
        a.text('tjlptn5-m-4-st', J([R('数字', 'すうじ'), 'すうじ', 'sūji', '数字']));
        nmDigits(a, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], []);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg');
        for (var k = 1; k <= 10; k++) (function (k) { a.later(100 + k * 120, function () { a.flash('tjlptn5-m-4-d' + k); }); })(k);
      }, wait: 3800 },
      { line: nmAt('4 = よん/し'), say: '読み方が<b>2つ</b>ある数が3つあります: 4 よん/し、7 なな/しち、9 きゅう/く。数えるときや値段では よん、なな、きゅう が安全です。', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['よん・なな・きゅう', '', 'yon · nana · kyū', '安全な読み方']));
        nmDigits(a, [4, 7, 9], [4, 7, 9]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg');
      }, wait: 4000 },
      { line: nmAt('大きな数は組み立てる: 35 = さんじゅう + ご'), say: '大きな数は<b>ブロックのように組み立て</b>ます: 20 は に + じゅう、35 は さん + じゅう + ご。99まで新しいことばはいりません。', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['さんじゅう ＋ ご', '', 'sanjū + go', '30 + 5 = 35']));
        nmDigits(a, [2, 3, 5, 10], []);
        nmBuild(a, [11, 20, 35]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd');
      }, wait: 4000 },
      { line: nmAt('# 音の変化', '300', '3000'), say: '百と千には<b>音の変化</b>が少しあります: さん<b>び</b>ゃく、ろ<b>っぴ</b>ゃく、は<b>っぴ</b>ゃく、さん<b>ぜ</b>ん、は<b>っせ</b>ん。', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['ひゃく・せん', '', 'hyaku · sen', '100 · 1000']));
        nmDigits(a, [3, 6, 8], []);
        nmBuild(a, [300, 600, 800, 3000, 8000]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd');
      }, wait: 4400 },
      { line: nmAt('# 値段 · 円 en', 'いくらですか'), say: '値段は 数 + <b>円 (えん)</b>。お茶150 + パン230 = <b>380円</b>: さんびゃくはちじゅうえん。', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['いくらですか', '', 'ikura desu ka?', 'いくらですか?']));
        nmDigits(a, [3, 8], []);
        nmBuild(a, [150, 230, NM_TOTAL]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd tjlptn5-m-4-bl');
        a.later(700, function () { a.flash('tjlptn5-m-4-bl'); });
      }, wait: 4200 },
      { line: nmAt('# 助数詞', 'つ もの: ひとつ ふたつ みっつ', '人 人: ひとり ふたり さんにん', '本 細長いもの: いっぽん にほん さんぼん', '枚 薄いもの: いちまい にまい'), say: 'ものを数えるときは、形で選んだ<b>助数詞</b>をつけます: 一般的なものは つ、人は 人、細長いものは 本、薄いものは 枚。読み方が変わるものもあります (黄色)。', run: function (a) {
        a.text('tjlptn5-m-4-st', J([R('助数詞', 'じょすうし'), 'じょすうし', 'josūshi', '助数詞']));
        a.text('tjlptn5-m-4-cx', '');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ct');
        NM_C.forEach(function (c, k) { a.later(300 + k * 350, function () { a.flash('tjlptn5-m-4-c' + k); }); });
      }, wait: 4600 },
      { line: nmAt('語順: 名詞 を + 数 + 動詞'), say: '数 + 助数詞は<b>動詞のすぐ前</b>に置き、助詞はつけません: りんごを <b>みっつ</b> ください、学生が <b>ふたり</b> います。', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['りんごを みっつ ください', '', 'ringo o mittsu kudasai', 'りんごを3つください']));
        a.text('tjlptn5-m-4-cx', '<div class="tjlptn5-m-two">' +
          '<div class="tjlptn5-li blue">' + J(['りんごを <b>みっつ</b> ください。', '', 'ringo o mittsu kudasai.', 'りんごを3つください。']) + '</div>' +
          '<div class="tjlptn5-li green">' + J([R('学生', 'がくせい') + 'が <b>ふたり</b> います。', '', 'gakusei ga futari imasu.', '学生が2人います。']) + '</div></div>');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ct tjlptn5-m-4-cx');
      }, wait: 4200 },
      { line: nmAt('# Time', '時 〜時: よじ (4) · しちじ (7) · くじ (9)', 'はん'), say: '時刻は 数 + <b>じ</b>。注意するのは3つ: <b>よじ</b> (4)、<b>しちじ</b> (7)、<b>くじ</b> (9)。30分は<b>はん</b>: しちじはん。', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['〜' + R('時', 'じ'), 'じ', '-ji', '〜時']));
        nmClock(a, 'a');
        a.text('tjlptn5-m-4-tm', '<div class="hd">時 · 〜時</div><div class="tjlptn5-chips tjlptn5-m-left">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (h) {
          return '<span class="chip ' + ([4, 7, 9].indexOf(h) >= 0 ? 'amber' : 'blue') + '"><b>' + h + '</b> ' + NM_HR[h] + '</span>';
        }).join('') + '</div>');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ck tjlptn5-m-4-tm');
      }, wait: 4400 },
      { line: nmAt('分 〜分: いっぷん · さんぷん · ごふん · じゅっぷん'), say: '分は<b>ふん</b>か<b>ぷん</b>: いっぷん、さんぷん、ごふん、じゅっぷん。9:15 は くじ じゅうごふん です。', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['〜' + R('分', 'ふん'), 'ふん / ぷん', 'fun / pun', '分']));
        nmClock(a, 'b');
        a.text('tjlptn5-m-4-tm', '<div class="hd">分 · 〜分</div><div class="tjlptn5-chips tjlptn5-m-left">' + [1, 3, 5, 10, 15, 30].map(function (m) {
          return '<span class="chip ' + (/ぷん$/.test(NM_MIN[m]) ? 'amber' : 'blue') + '"><b>' + m + '</b> ' + NM_MIN[m] + '</span>';
        }).join('') + '</div><div class="tjlptn5-note">' + J(['いま なんじですか。', '', 'ima nanji desu ka?', 'いま何時ですか?']) + '</div>');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ck tjlptn5-m-4-tm');
      }, wait: 4400 },
      { line: nmAt('大きな数は組み立てる: 35 = さんじゅう + ご', '# 助数詞'), say: '数はブロック、助数詞はものの<b>形</b>しだい、あとは短い<b>音の変化</b>のリストで足ります。', run: function (a) {
        a.text('tjlptn5-m-4-st', J([R('数字', 'すうじ') + 'と ' + R('時間', 'じかん'), 'すうじと じかん', 'sūji to jikan', '数字と時間']));
        nmDigits(a, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], []);
        nmBuild(a, [35, 380, 8000]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd tjlptn5-m-4-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-particles': {
      facts: [['は wa · 話題: 何について話すか', '話題:「〜について言うと」'], ['を o', '直接目的語'], ['で de · 動作が行われる場所', '動作の場所。手段も表します (バスで)'],
        ['に ni · 時の一点 (7時に、日曜日に)', '時の一点、行き先、ものがある場所'], ['へ e', 'Direction (destination)'], ['が ga', '新しい情報としての主語。疑問詞のあと']],
      pitfalls: ['疑問詞のあとに は をつけること: だれは は×、だれが と言います。', '動作の場所に に を使うこと: 図書館で べんきょうします で、に ではありません。',
        '相対的な時のことばに に をつけること: きょう、あした、まいにち には助詞をつけません。'],
      uses: ['表示や説明を読む: 助詞が、どこで・いつ・何を、を教えてくれます。', '聞き取り: 助詞は短いので、を・で・に を聞き分ける耳をきたえましょう。'],
      interview: [{ q: '店で と 店に のちがいは何ですか?', a: '店で は動作が行われる場所 (店で食べる)。店に は行き先やものがある場所 (店に行く、店にいる) を表します。' }]
    },
    'n5-verbs': {
      facts: [['ます形 masu-kei', 'ていねいな動詞の形'], ['る動詞 (一段動詞)', 'る をとって + ます: たべる → たべます'], ['う動詞 (五段動詞)', 'u → i + ます: のむ → のみます'],
        ['する / くる', '不規則: します / きます'], ['ませんでした', 'ていねいな過去の否定']],
      pitfalls: ['る で終わる動詞をすべて る動詞とみなすこと: かえる (帰る) は う動詞 → かえります。',
        'あした に過去の語尾を使うこと: 明日には ます を使います。', 'ます が未来も表すことを忘れること: あした いきます = 明日行きます。'],
      uses: ['N5のていねいな会話では、いつもこの4つの語尾を使います。', '昨日のできごとの報告: ました / ませんでした。'],
      interview: [{ q: 'のむ のていねいな4つの形を言ってください。', a: 'のみます, のみません, のみました, のみませんでした.' }]
    },
    'n5-adjectives': {
      facts: [['い形容詞', 'い で終わり、自分で変化します: たかい → たかくない → たかかった'], ['な形容詞', '名詞の前で な をとり、です と使うときは名詞と同じようにふるまいます'],
        ['いい', '不規則: よくない、よかった'], ['きれい / ゆうめい', 'い で終わる な形容詞']],
      pitfalls: ['たかいでした と言うこと: い形容詞の過去は たかかったです です。', 'しずかなです と言うこと: です の前では な は消えます。',
        '「よくない」を いくない と言うこと: よくない です。'],
      uses: ['食べもの、場所、天気を説明する: おいしかったです、にぎやかな まち。', 'お店やレストランで、ていねいに感想を言う。'],
      interview: [{ q: '「テストはむずかしくなかった」は何と言いますか?', a: 'テストは むずかしくなかったです。 (むずかしい は い形容詞: い をとって くなかったです をつけます。)' }]
    },
    'n5-numbers-time': {
      facts: [['円 en', '円。通貨を表すことば: 380円'], ['つ', '一般的な助数詞。和語の読みで とお (10) まで'], ['人 nin', '人: ひとり、ふたり、そのあとは さんにん'],
        ['本 hon', '細長いもの: いっぽん、にほん、さんぼん'], ['枚 mai', '薄いもの: 紙、切符、シャツ'], ['時 / 分', '〜時 / 〜分: よじ、くじ、いっぷん']],
      pitfalls: ['4:00 と 9:00 を よんじ、きゅうじ と言うこと: よじ と くじ です。', 'さんひゃく と言うこと: 300 は さんびゃく です。',
        '人に ひとつ を使うこと: 人には 人 を使います (ひとり、ふたり)。'],
      uses: ['お店での支払いや値札を読むとき。', '電車の時刻、待ち合わせの時間、営業時間。'],
      interview: [{ q: '1,800円を声に出して読んでください。', a: 'せんはっぴゃくえん (sen happyaku en): 1000 = せん, 800 = はっぴゃく.' }]
    }
  });
})();

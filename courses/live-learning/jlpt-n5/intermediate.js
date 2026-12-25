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
    '# 助詞 joshi · particles',
    'A particle comes AFTER the word it marks',
    '',
    'は wa · the topic: what we talk about',
    'を o · the object: what the verb acts on',
    'で de · where the action happens',
    'に ni · a point in time (7時に, 日曜日に)',
    '',
    '# Going somewhere',
    'に / へ (said “e”) · destination',
    'で · means: バスで (by bus)',
    '',
    '# が ga · the subject',
    'New information and question words: だれが',
    'Likes and skills: ねこが すきです',
    '',
    '# Order',
    'Topic, time, place, object, VERB (last)',
    'The particles hold the roles, so blocks can move'
  ];
  var ptAt = finder(ptCode, 'n5-particles');
  /* particle roles: key, particle, romaji, role, tone, explanation */
  var PT_R = {
    wa: ['は', 'wa', 'topic', 'purple', 'What the sentence is about. Read “wa”.'],
    o: ['を', 'o', 'object', 'red', 'The thing the verb acts on. Read “o”.'],
    de: ['で', 'de', 'place of action', 'green', 'Where the action happens.'],
    ni: ['に', 'ni', 'time', 'amber', 'A clock time, day or date.'],
    he: ['へ', 'e', 'direction', 'blue', 'Where you are heading. に also works.'],
    dem: ['で', 'de', 'means', 'green', 'How you do it: by bus, with chopsticks.'],
    ga: ['が', 'ga', 'subject', 'blue', 'Who did it, as new information.']
  };
  /* sentences: blocks [word, role key ('' = verb), romaji, gloss] + English */
  var PT_X = {
    base: { b: [['あやさん', 'wa', 'Aya-san', 'Aya'], [R('日曜日', 'にちようび'), 'ni', 'nichiyōbi', 'Sunday'], [R('駅', 'えき') + 'の' + R('前', 'まえ') + 'の' + R('店', 'みせ'), 'de', 'eki no mae no mise', 'shop by the station'], ['ラーメン', 'o', 'rāmen', 'ramen'], [R('食', 'た') + 'べます', '', 'tabemasu', 'eats']],
      en: 'On Sunday Aya eats ramen at the shop in front of the station.' },
    go: { b: [['あやさん', 'wa', 'Aya-san', 'Aya'], [R('土曜日', 'どようび'), 'ni', 'doyōbi', 'Saturday'], ['バス', 'dem', 'basu', 'bus'], [R('京都', 'きょうと'), 'he', 'Kyōto', 'Kyoto'], [R('行', 'い') + 'きます', '', 'ikimasu', 'goes']],
      en: 'On Saturday Aya goes to Kyoto by bus.' },
    ga: { b: [['だれ', 'ga', 'dare', 'who'], [R('来', 'き') + 'ましたか', '', 'kimashita ka', 'came?']], en: 'Who came?',
      b2: [['けんさん', 'ga', 'Ken-san', 'Ken'], [R('来', 'き') + 'ました', '', 'kimashita', 'came']], en2: 'Ken came.' }
  };
  Object.keys(PT_X).forEach(function (k) {
    var bs = PT_X[k].b.concat(PT_X[k].b2 || []);
    bs.forEach(function (b) { if (b[1] && !PT_R[b[1]]) throw new Error('n5-particles: role ' + b[1]); });
    if (PT_X[k].b[PT_X[k].b.length - 1][1] !== '') throw new Error('n5-particles: the verb must come last in ' + k);
  });
  /* fill the gap: [before, after, answer key, romaji, English] */
  var PT_Q = [
    ['まいあさ コーヒー', ' のみます。', 'o', 'maiasa kōhī ___ nomimasu', 'I drink coffee every morning.'],
    [R('図書館', 'としょかん'), ' べんきょうします。', 'de', 'toshokan ___ benkyō shimasu', 'I study at the library.'],
    [R('七時', 'しちじ'), ' おきます。', 'ni', 'shichi-ji ___ okimasu', 'I get up at seven.']
  ];
  PT_Q.forEach(function (q) { if (!PT_R[q[2]]) throw new Error('n5-particles: quiz key'); });
  var PT_ALL = ['tjlptn5-m-1-st', 'tjlptn5-m-1-sn', 'tjlptn5-m-1-tr', 'tjlptn5-m-1-rc', 'tjlptn5-m-1-s2', 'tjlptn5-m-1-q', 'tjlptn5-m-1-moral'];
  var ptBlocks = function (a, row, blocks, lit) {
    for (var k = 0; k < 5; k++) {
      var id = 'tjlptn5-m-1-' + row + k, b = blocks[k];
      if (!b) { a.text(id, ''); a.rm(id, 'tjlptn5-on tjlptn5-dim'); a.add(id, 'tjlptn5-m-off'); continue; }
      var r = b[1] ? PT_R[b[1]] : null;
      a.rm(id, 'tjlptn5-m-off tjlptn5-on tjlptn5-dim');
      a.text(id, '<span class="tjlptn5-jp">' + b[0] + (r ? '<i class="tjlptn5-m-pt">' + r[0] + '</i>' : '') + '</span><span class="tjlptn5-ro">' + b[2] + (r ? ' ' + r[1] : '') + '</span><small>' + (r ? r[2] : 'verb') + '</small>');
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
    level: 'mid', id: 'n5-particles', title: 'Particles: は, を, で, に, へ and が', pillar: 'Grammar', file: 'n5-particles.md',
    tag: 'Particles are small tags placed <b>after</b> a word to give it a role: topic, object, place, time, direction or subject.',
    code: ptCode.join('\n'),
    html: strip('tjlptn5-m-1-st') + blockRow('tjlptn5-m-1-sn', 70, 'k') +
      I('tjlptn5-m-1-tr', 20, 178, '', { w: 760, cls: 'tjlptn5-m-tr hidden' }) +
      I('tjlptn5-m-1-rc', 150, 222, '', { w: 500, cls: 'card gray tjlptn5-m-rc hidden' }) +
      blockRow('tjlptn5-m-1-s2', 222, 'j') +
      I('tjlptn5-m-1-q', 70, 66, '<div class="hd">fill the gap · which particle?</div>' + PT_Q.map(function (q, k) {
        return '<div class="tjlptn5-li tjlptn5-m-q"><span class="tjlptn5-jp">' + q[0] + '<i class="tjlptn5-gap" id="tjlptn5-m-1-g' + k + '">？</i>' + q[1] + '</span>' +
          '<span class="tjlptn5-rd"><span class="tjlptn5-ro">' + q[3] + '</span></span><span class="tjlptn5-en">' + q[4] + '</span></div>';
      }).join(''), { w: 660, cls: 'card gray hidden' }) +
      moral('tjlptn5-m-1-moral', 'Read the particle, not the position: it tells you each word’s job'),
    steps: [
      { line: ptAt('# 助詞', 'A particle comes AFTER'), say: 'A Japanese sentence is a row of <b>blocks</b>. Each block ends in a small <b>particle</b> that says what job the word does. The verb comes last.', run: function (a) {
        ptShow(a, 'base', null, [R('助詞', 'じょし'), 'じょし', 'joshi', 'particles']);
      }, wait: 4000 },
      { line: ptAt('は wa'), say: '<b>は</b> marks the <b>topic</b>: “as for Aya…”. It is written with the ha kana but read <b>wa</b>.', run: function (a) {
        ptShow(a, 'base', ['wa'], ['は', '', 'wa', 'the topic'], 'wa', 'あやさん<b>は</b> … “as for Aya …”');
      }, wait: 3800 },
      { line: ptAt('を o'), say: '<b>を</b> marks the <b>object</b>, the thing the verb acts on: ラーメン<b>を</b> 食べます, “eats ramen”. It is read <b>o</b>.', run: function (a) {
        ptShow(a, 'base', ['o'], ['を', '', 'o', 'the object'], 'o', 'ラーメン<b>を</b> ' + R('食', 'た') + 'べます · eats ramen');
      }, wait: 3800 },
      { line: ptAt('で de · where'), say: '<b>で</b> marks <b>where the action happens</b>: the eating happens at the shop.', run: function (a) {
        ptShow(a, 'base', ['de'], ['で', '', 'de', 'place of action'], 'de', R('店', 'みせ') + '<b>で</b> ' + R('食', 'た') + 'べます · eats at the shop');
      }, wait: 3800 },
      { line: ptAt('に ni · a point'), say: '<b>に</b> pins an action to a <b>time</b>: 日曜日<b>に</b>, 7時<b>に</b>. Relative words like きょう or まいにち take no particle.', run: function (a) {
        ptShow(a, 'base', ['ni'], ['に', '', 'ni', 'a point in time'], 'ni', R('日曜日', 'にちようび') + '<b>に</b> · on Sunday · but きょう (today) has no に');
      }, wait: 4200 },
      { line: ptAt('# Going somewhere', 'に / へ', 'で · means'), say: 'With movement verbs, <b>へ</b> (read “e”) or <b>に</b> marks the <b>destination</b>, and <b>で</b> now means “<b>by</b>”: バスで, by bus.', run: function (a) {
        ptShow(a, 'go', ['he', 'dem'], [R('行', 'い') + 'きます', 'いきます', 'ikimasu', 'going somewhere'], 'he', R('京都', 'きょうと') + '<b>へ</b> = ' + R('京都', 'きょうと') + '<b>に</b> · バス<b>で</b> = by bus');
      }, wait: 4400 },
      { line: ptAt('# が ga', 'New information', 'Likes and skills'), say: 'Question words take <b>が</b>, never は: だれ<b>が</b> 来ましたか. The answer keeps が for the <b>new information</b>. すき (like) also takes が.', run: function (a) {
        var x = PT_X.ga;
        a.text('tjlptn5-m-1-st', J(['が', '', 'ga', 'the subject, as new information']));
        ptBlocks(a, 'k', x.b, ['ga']);
        ptBlocks(a, 'j', x.b2, ['ga']);
        a.text('tjlptn5-m-1-tr', '<span class="tjlptn5-en">“' + x.en + '”  →  “' + x.en2 + '”</span>');
        paint(a, PT_ALL, 'tjlptn5-m-1-st tjlptn5-m-1-sn tjlptn5-m-1-tr tjlptn5-m-1-s2');
      }, wait: 4400 },
      { line: ptAt('# 助詞', 'を o', 'で de', 'に ni'), say: 'Try it: pick the particle by the <b>role</b>. Coffee is the object → <b>を</b>. The library is where you study → <b>で</b>. Seven o’clock is a time → <b>に</b>.', run: function (a) {
        a.text('tjlptn5-m-1-st', J(['どれ？', '', 'dore?', 'which one?']));
        PT_Q.forEach(function (q, k) { a.text('tjlptn5-m-1-g' + k, '？'); a.rm('tjlptn5-m-1-g' + k, 'tjlptn5-on'); tone(a, 'tjlptn5-m-1-g' + k, null); });
        paint(a, PT_ALL, 'tjlptn5-m-1-st tjlptn5-m-1-q');
        PT_Q.forEach(function (q, k) {
          a.later(800 + k * 700, function () {
            var r = PT_R[q[2]];
            a.text('tjlptn5-m-1-g' + k, r[0]); a.add('tjlptn5-m-1-g' + k, 'tjlptn5-on'); tone(a, 'tjlptn5-m-1-g' + k, r[3]);
          });
        });
      }, wait: 4800 },
      { line: ptAt('# Order', 'Topic, time', 'The particles hold'), say: 'The usual order is topic, time, place, object, <b>verb last</b>. But the particles carry the meaning, so the blocks before the verb can move.', run: function (a) {
        ptShow(a, 'base', null, ['は・に・で・を', '', 'wa · ni · de · o', 'each block carries its role']);
        paint(a, PT_ALL, 'tjlptn5-m-1-st tjlptn5-m-1-sn tjlptn5-m-1-tr tjlptn5-m-1-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Verbs: ます, negative, past ======================= */
  var vbCode = [
    '# 動詞 dōshi · verbs (polite)',
    'Dictionary form: たべる · ます form: たべます',
    '',
    '# Making the ます form',
    'る-verbs: drop る + ます (たべる → たべます)',
    'う-verbs: last u → i + ます (いく → いきます)',
    'Irregular: する → します · くる → きます',
    '',
    '# Four polite endings',
    'ます · do / will do',
    'ません · do not / will not',
    'ました · did',
    'ませんでした · did not',
    '',
    '# Time decides the ending',
    'きのう (yesterday) → ました',
    'きょう・あした (today, tomorrow) → ます',
    'ます covers both now-habits and the future'
  ];
  var vbAt = finder(vbCode, 'n5-verbs');
  var U2I = { 'う': 'い', 'く': 'き', 'ぐ': 'ぎ', 'す': 'し', 'つ': 'ち', 'ぬ': 'に', 'ぶ': 'び', 'む': 'み', 'る': 'り' };
  /* verbs: [kanji form, dictionary kana, romaji, meaning, group, expected ます kana] */
  var VB = [
    [R('食', 'た') + 'べる', 'たべる', 'taberu', 'eat', 'ru', 'たべます'],
    [R('見', 'み') + 'る', 'みる', 'miru', 'see / watch', 'ru', 'みます'],
    [R('行', 'い') + 'く', 'いく', 'iku', 'go', 'u', 'いきます'],
    [R('飲', 'の') + 'む', 'のむ', 'nomu', 'drink', 'u', 'のみます'],
    ['する', 'する', 'suru', 'do', 'irr', 'します'],
    [R('来', 'く') + 'る', 'くる', 'kuru', 'come', 'irr', 'きます']
  ];
  var masu = function (v) {
    if (v[4] === 'ru') return v[1].slice(0, -1) + 'ます';
    if (v[4] === 'u') return v[1].slice(0, -1) + U2I[v[1].slice(-1)] + 'ます';
    return { 'する': 'します', 'くる': 'きます' }[v[1]];
  };
  VB.forEach(function (v) { if (masu(v) !== v[5]) throw new Error('n5-verbs: ' + v[1] + ' → ' + masu(v)); });
  var VB_END = [['ます', 'masu', 'do / will do', 'green'], ['ません', 'masen', 'do not', 'red'], ['ました', 'mashita', 'did', 'blue'], ['ませんでした', 'masen deshita', 'did not', 'purple']];
  var VB_T = [['きのう', 'kinō', 'yesterday', 'past'], ['きょう', 'kyō', 'today', 'now'], ['あした', 'ashita', 'tomorrow', 'future']];
  /* example sentences per step: [japanese, romaji, english, ending index, time index] */
  var VB_S = {
    eat: [R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べます。', 'asagohan o tabemasu.', 'I eat breakfast.', 0, 1],
    eatn: [R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べません。', 'asagohan o tabemasen.', 'I don’t eat breakfast.', 1, 1],
    eatp: ['きのう ' + R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べました。', 'kinō asagohan o tabemashita.', 'Yesterday I ate breakfast.', 2, 0],
    eatpn: ['きのう ' + R('朝', 'あさ') + 'ごはんを ' + R('食', 'た') + 'べませんでした。', 'kinō asagohan o tabemasen deshita.', 'Yesterday I didn’t eat breakfast.', 3, 0],
    go: ['あした ' + R('映画', 'えいが') + 'を ' + R('見', 'み') + 'ます。', 'ashita eiga o mimasu.', 'Tomorrow I will see a film.', 0, 2]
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
    level: 'mid', id: 'n5-verbs', title: 'Verbs: ます, ません, ました', pillar: 'Grammar', file: 'n5-verbs.md',
    tag: 'Polite verbs have <b>four endings</b>: ます, ません, ました, ませんでした. Pick by <b>time</b> (past or not) and <b>yes / no</b>.',
    code: vbCode.join('\n'),
    html: strip('tjlptn5-m-2-st') +
      I('tjlptn5-m-2-vl', 20, 62, '<div class="hd">dictionary → ます</div>' + VB.map(function (v, k) {
        return '<div class="tjlptn5-li tjlptn5-m-vr ' + { ru: 'green', u: 'blue', irr: 'amber' }[v[4]] + '" id="tjlptn5-m-2-v' + k + '"><span class="tjlptn5-m-dict"><span class="tjlptn5-jp">' + v[0] + '</span><small>' + v[3] + '</small></span><i>→</i><b>' + v[5] + '</b><small class="tjlptn5-m-grp">' + { ru: 'る-verb', u: 'う-verb', irr: 'irregular' }[v[4]] + '</small></div>';
      }).join(''), { w: 340, cls: 'card gray hidden' }) +
      I('tjlptn5-m-2-gd', 380, 62, '<div class="hd" id="tjlptn5-m-2-gh"></div><div class="tjlptn5-m-g2"><div class="tjlptn5-m-ax"></div><div class="tjlptn5-m-ax">yes</div><div class="tjlptn5-m-ax">no</div>' +
        '<div class="tjlptn5-m-ax">now / future</div><div class="tjlptn5-m-cell green" id="tjlptn5-m-2-e0"></div><div class="tjlptn5-m-cell red" id="tjlptn5-m-2-e1"></div>' +
        '<div class="tjlptn5-m-ax">past</div><div class="tjlptn5-m-cell blue" id="tjlptn5-m-2-e2"></div><div class="tjlptn5-m-cell purple" id="tjlptn5-m-2-e3"></div></div>', { w: 400, cls: 'card gray hidden' }) +
      I('tjlptn5-m-2-tl', 380, 246, '<div class="tjlptn5-m-rail"></div>' + VB_T.map(function (t, k) {
        return '<div class="tjlptn5-m-tp" id="tjlptn5-m-2-t' + k + '"><i></i><b>' + t[0] + '</b><small>' + t[1] + ' · ' + t[2] + '</small></div>';
      }).join(''), { w: 400, cls: 'tjlptn5-m-tl hidden' }) +
      I('tjlptn5-m-2-sx', 380, 316, '', { w: 400, cls: 'tjlptn5-bub tjlptn5-m-sx green hidden' }) +
      moral('tjlptn5-m-2-moral', 'One stem, four endings: ask “past or not?” and “yes or no?”'),
    steps: [
      { line: vbAt('# 動詞', 'Dictionary form'), say: 'Every verb has a plain <b>dictionary form</b> (たべる) and a polite <b>ます form</b> (たべます). At N5 you speak with the ます form.', run: function (a) {
        a.text('tjlptn5-m-2-st', J([R('動詞', 'どうし'), 'どうし', 'dōshi', 'verbs']));
        vbList(a, ['ru', 'u', 'irr']);
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl');
      }, wait: 3800 },
      { line: vbAt('る-verbs'), say: '<b>る-verbs</b> (たべる, みる) are the easy group: drop the <b>る</b> and add ます.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['たべ<s>る</s> → たべます', '', 'tabe(ru) → tabemasu', 'drop る, add ます']));
        vbList(a, ['ru']);
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl');
      }, wait: 3800 },
      { line: vbAt('う-verbs', 'Irregular'), say: '<b>う-verbs</b> shift their last sound from the u column to the <b>i column</b>: いく → いきます, のむ → のみます. する and くる are the two irregulars.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['い<b>く</b> → い<b>き</b>ます', '', 'iku → ikimasu', 'u → i, then ます']));
        vbList(a, ['u', 'irr']);
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl');
      }, wait: 4200 },
      { line: vbAt('# Four polite endings', 'ます · do'), say: 'The ます form covers <b>habits and the future</b>: たべます is “I eat” or “I will eat”.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ます', '', '-masu', 'now or future']));
        a.text('tjlptn5-m-2-gh', 'たべる · four endings');
        vbList(a, []); vbGrid(a, 'たべ', 0); vbSent(a, 'eat');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('ません'), say: 'For “do not”, swap ます for <b>ません</b>. The stem たべ never changes.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ません', '', '-masen', 'not']));
        a.text('tjlptn5-m-2-gh', 'たべる · four endings');
        vbList(a, []); vbGrid(a, 'たべ', 1); vbSent(a, 'eatn');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3600 },
      { line: vbAt('ました', '# Time decides', 'きのう'), say: 'For the past, use <b>ました</b>. A time word like <b>きのう</b> (yesterday) tells you to switch.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ました', '', '-mashita', 'did']));
        a.text('tjlptn5-m-2-gh', 'たべる · four endings');
        vbList(a, []); vbGrid(a, 'たべ', 2); vbSent(a, 'eatp');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('ませんでした'), say: 'Past negative is the longest: <b>ませんでした</b>, “did not”. That completes the grid.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['〜ませんでした', '', '-masen deshita', 'did not']));
        a.text('tjlptn5-m-2-gh', 'たべる · four endings');
        vbList(a, []); vbGrid(a, 'たべ', 3); vbSent(a, 'eatpn');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('きょう・あした', 'ます covers both'), say: 'The same grid works for every verb. With <b>あした</b> (tomorrow) you stay with ます: 見ます, “I will see”.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['あした ＋ ます', '', 'ashita + masu', 'the future uses ます']));
        a.text('tjlptn5-m-2-gh', 'みる · four endings');
        vbList(a, ['ru']); vbGrid(a, 'み', 0); vbSent(a, 'go');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-gd tjlptn5-m-2-tl tjlptn5-m-2-sx');
      }, wait: 3800 },
      { line: vbAt('# Four polite endings', 'ます · do', 'ません', 'ました', 'ませんでした'), say: 'Make the ます stem once, then ask two questions: <b>past or not?</b> and <b>yes or no?</b> The grid gives the ending.', run: function (a) {
        a.text('tjlptn5-m-2-st', J(['ます・ません・ました・ませんでした', '', '', 'four polite endings']));
        a.text('tjlptn5-m-2-gh', 'たべる · four endings');
        vbList(a, ['ru', 'u', 'irr']); vbGrid(a, 'たべ');
        paint(a, VB_ALL, 'tjlptn5-m-2-st tjlptn5-m-2-vl tjlptn5-m-2-gd tjlptn5-m-2-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. い and な adjectives ======================= */
  var ajCode = [
    '# 形容詞 keiyōshi · adjectives',
    'Two families: い-adjectives and な-adjectives',
    '',
    '# Before a noun',
    'い: たかい やま (a tall mountain)',
    'な: しずかな まち (a quiet town)',
    '',
    '# Polite forms',
    'い: たかいです · たかくないです',
    'い: たかかったです · たかくなかったです',
    'な: しずかです · しずかじゃありません',
    'な: しずかでした · しずかじゃありませんでした',
    '',
    '# Traps',
    'きれい, ゆうめい end in い but are な-adjectives',
    'いい → よくないです · よかったです'
  ];
  var ajAt = finder(ajCode, 'n5-adjectives');
  /* form rows: label, い-ending builder, な-ending builder */
  var AJ_ROWS = [
    ['before a noun', function (s) { return s + 'い'; }, function (s) { return s + 'な'; }],
    ['is', function (s) { return s + 'いです'; }, function (s) { return s + 'です'; }],
    ['is not', function (s) { return s + 'くないです'; }, function (s) { return s + 'じゃありません'; }],
    ['was', function (s) { return s + 'かったです'; }, function (s) { return s + 'でした'; }],
    ['was not', function (s) { return s + 'くなかったです'; }, function (s) { return s + 'じゃありませんでした'; }]
  ];
  /* adjectives: [stem used in forms, display, romaji, meaning]; for いい the forms use the stem よ */
  var AJ_I = { stem: 'たか', show: R('高', 'たか') + 'い', ro: 'takai', en: 'tall / expensive', noun: R('山', 'やま'), nounEn: 'a tall mountain' };
  var AJ_NA = { stem: 'しずか', show: R('静', 'しず') + 'か', ro: 'shizuka', en: 'quiet', noun: R('町', 'まち'), nounEn: 'a quiet town' };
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
    a.text('tjlptn5-m-3-ih', '<span class="tjlptn5-jp">' + (iStem === 'よ' ? 'いい' : AJ_I.show) + '</span><span class="tjlptn5-ro">' + (iStem === 'よ' ? 'ii · good' : AJ_I.ro + ' · ' + AJ_I.en) + '</span>');
  };
  S.push({
    level: 'mid', id: 'n5-adjectives', title: 'い-Adjectives and な-Adjectives', pillar: 'Grammar', file: 'n5-adjectives.md',
    tag: 'Japanese adjectives come in <b>two families</b>. い-adjectives change their own ending; な-adjectives stay still and change the word after them.',
    code: ajCode.join('\n'),
    html: strip('tjlptn5-m-3-st') +
      I('tjlptn5-m-3-ci', 20, 62, '<div class="hd">い-adjective</div><div class="tjlptn5-m-ah" id="tjlptn5-m-3-ih"></div>' + AJ_ROWS.map(function (r, k) {
        return '<div class="tjlptn5-m-fr" id="tjlptn5-m-3-i' + k + '"></div>';
      }).join(''), { w: 370, cls: 'card blue tjlptn5-m-aj hidden' }) +
      I('tjlptn5-m-3-cn', 410, 62, '<div class="hd">な-adjective</div><div class="tjlptn5-m-ah"><span class="tjlptn5-jp">' + AJ_NA.show + '</span><span class="tjlptn5-ro">' + AJ_NA.ro + ' · ' + AJ_NA.en + '</span></div>' + AJ_ROWS.map(function (r, k) {
        return '<div class="tjlptn5-m-fr" id="tjlptn5-m-3-n' + k + '"></div>';
      }).join(''), { w: 370, cls: 'card green tjlptn5-m-aj hidden' }) +
      I('tjlptn5-m-3-tp', 20, 62, '<div class="hd">traps · looks like い, acts like な</div>' +
        '<div class="tjlptn5-pair"><div class="tjlptn5-li tjlptn5-no">✗ ' + J(['きれくないです', '', 'kirekunai desu']) + '</div><div class="tjlptn5-li tjlptn5-yes">✓ ' + J(['きれいじゃありません', '', 'kirei ja arimasen', 'is not pretty / clean']) + '</div>' +
        '<div class="tjlptn5-why">きれい (pretty, clean) and ゆうめい (famous) are な-adjectives: きれい<b>な</b> ' + R('花', 'はな') + ', ゆうめい<b>な</b> ' + R('店', 'みせ') + '</div></div>', { w: 760, cls: 'card amber hidden' }) +
      I('tjlptn5-m-3-ex', 20, 340, '', { w: 760, cls: 'tjlptn5-m-exr hidden' }) +
      moral('tjlptn5-m-3-moral', 'い-adjectives bend their own ending; な-adjectives stay put and change です'),
    steps: [
      { line: ajAt('# 形容詞', 'Two families'), say: 'Adjectives come in two families. <b>い-adjectives</b> end in い (たかい); <b>な-adjectives</b> are more like nouns (しずか).', run: function (a) {
        a.text('tjlptn5-m-3-st', J([R('形容詞', 'けいようし'), 'けいようし', 'keiyōshi', 'adjectives']));
        ajCards(a, 0, -1);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 3600 },
      { line: ajAt('# Before a noun', 'い: たかい', 'な: しずかな'), say: 'Before a noun, an い-adjective goes in as it is. A な-adjective needs <b>な</b> to join: しずか<b>な</b> 町.', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['たかい ' + AJ_I.noun + ' · しずかな ' + AJ_NA.noun, '', 'takai yama · shizuka na machi', 'a tall mountain · a quiet town']));
        ajCards(a, 1, 0);
        a.text('tjlptn5-m-3-ex', '<div class="tjlptn5-chips"><span class="chip blue"><b>' + AJ_I.show + ' ' + AJ_I.noun + '</b> ' + AJ_I.nounEn + '</span><span class="chip green"><b>' + AJ_NA.show + 'な ' + AJ_NA.noun + '</b> ' + AJ_NA.nounEn + '</span></div>');
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn tjlptn5-m-3-ex');
      }, wait: 4000 },
      { line: ajAt('# Polite forms', 'い: たかいです', 'な: しずかです'), say: 'Add <b>です</b> to be polite. The な drops: しずか<b>です</b>, not しずかなです.', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜です', '', 'desu', 'is (polite)']));
        ajCards(a, 2, 1);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 3600 },
      { line: ajAt('い: たかいです', 'な: しずかです'), say: 'Negative: an い-adjective swaps い for <b>くない</b>: たか<b>くない</b>です. A な-adjective works like a noun: しずか<b>じゃありません</b>.', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜くないです ・ 〜じゃありません', '', '', 'is not']));
        ajCards(a, 3, 2);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 4200 },
      { line: ajAt('い: たかかったです', 'な: しずかでした'), say: 'Past: い becomes <b>かった</b> (たか<b>かった</b>です). な-adjectives use <b>でした</b>. Notice: です itself never goes past on an い-adjective.', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜かったです ・ 〜でした', '', '', 'was']));
        ajCards(a, 4, 3);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 4200 },
      { line: ajAt('たかくなかったです', 'しずかじゃありませんでした'), say: 'Past negative stacks both: たか<b>くなかった</b>です and しずか<b>じゃありませんでした</b>. That is the full table.', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['〜くなかったです ・ 〜じゃありませんでした', '', '', 'was not']));
        ajCards(a, 5, 4);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn');
      }, wait: 4200 },
      { line: ajAt('# Traps', 'きれい, ゆうめい'), say: 'Trap: <b>きれい</b> and <b>ゆうめい</b> end in い, but they are <b>な-adjectives</b>. So it is きれいじゃありません, never きれくない.', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['きれい = な', '', 'kirei = na-adjective', 'pretty, clean']));
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-tp');
        a.flash('tjlptn5-m-3-tp');
      }, wait: 4200 },
      { line: ajAt('いい → よくない'), say: 'And <b>いい</b> (good) borrows an old stem <b>よ</b> for every changed form: よくないです, よかったです.', run: function (a) {
        a.text('tjlptn5-m-3-st', J(['いい → よかった', '', 'ii → yokatta', 'good → was good']));
        ajCards(a, 5, 3, 'よ');
        a.text('tjlptn5-m-3-ex', J(['きのうの ' + R('天気', 'てんき') + 'は よかったです。', '', 'kinō no tenki wa yokatta desu.', 'The weather yesterday was good.']));
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-ex');
      }, wait: 4200 },
      { line: ajAt('# Polite forms'), say: 'Two tables to learn: <b>い-adjectives</b> bend their own ending; <b>な-adjectives</b> stay put and change the です after them.', run: function (a) {
        a.text('tjlptn5-m-3-st', J([R('形容詞', 'けいようし'), 'けいようし', 'keiyōshi', 'two families, two tables']));
        ajCards(a, 5, -1);
        paint(a, AJ_ALL, 'tjlptn5-m-3-st tjlptn5-m-3-ci tjlptn5-m-3-cn tjlptn5-m-3-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Numbers, counters and time ======================= */
  var nmCode = [
    '# 数字 sūji · numbers',
    '1–10: いち に さん よん ご ろく なな はち きゅう じゅう',
    '4 = よん/し · 7 = なな/しち · 9 = きゅう/く',
    'Build bigger numbers: 35 = さんじゅう + ご',
    '',
    '# Sound changes',
    '300 さんびゃく · 600 ろっぴゃく · 800 はっぴゃく',
    '3000 さんぜん · 8000 はっせん',
    '',
    '# Prices · 円 en',
    'いくらですか · How much is it?',
    '',
    '# Counters',
    'つ things: ひとつ ふたつ みっつ',
    '人 people: ひとり ふたり さんにん',
    '本 long things: いっぽん にほん さんぼん',
    '枚 flat things: いちまい にまい',
    'Order: noun を + number + verb',
    '',
    '# Time',
    '時 o’clock: よじ (4) · しちじ (7) · くじ (9)',
    '分 minutes: いっぷん · さんぷん · ごふん · じゅっぷん',
    'はん = half past'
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
    ['つ', 'things', ['ひとつ', 'ふたつ', 'みっつ', 'よっつ'], 'blue'],
    [R('人', 'にん'), 'people', ['ひとり', 'ふたり', 'さんにん', 'よにん'], 'green'],
    [R('本', 'ほん'), 'long things', ['いっぽん', 'にほん', 'さんぼん', 'よんほん'], 'amber'],
    [R('枚', 'まい'), 'flat things', ['いちまい', 'にまい', 'さんまい', 'よんまい'], 'purple']
  ];
  var NM_HR = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];
  var NM_MIN = { 1: 'いっぷん', 3: 'さんぷん', 5: 'ごふん', 10: 'じゅっぷん', 15: 'じゅうごふん', 30: 'さんじゅっぷん' };
  /* clock times shown: [hour, minute, reading, English] */
  var NM_CL = { a: [7, 30, 'しちじはん', 'half past seven'], b: [9, 15, 'くじじゅうごふん', 'a quarter past nine'] };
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
    a.text('tjlptn5-m-4-bd', '<div class="hd">build it from the parts</div>' + rows.map(function (n) {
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
    level: 'mid', id: 'n5-numbers-time', title: 'Numbers, Counters and Telling the Time', pillar: 'Vocabulary', file: 'n5-numbers-time.md',
    tag: 'Big numbers are <b>built from small ones</b>, with a few sound changes. Counters change by the <b>shape</b> of what you count, and clock times have their own readings.',
    code: nmCode.join('\n'),
    html: strip('tjlptn5-m-4-st') +
      I('tjlptn5-m-4-dg', 20, 62, '<div class="tjlptn5-tiles tjlptn5-m-d10">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
        var alt = { 4: 'よん / し', 7: 'なな / しち', 9: 'きゅう / く' }[n];
        return '<div class="tjlptn5-tile blue" id="tjlptn5-m-4-d' + n + '"><b>' + n + '</b><small>' + (alt || (n === 10 ? 'じゅう' : NM_D[n])) + '</small></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('tjlptn5-m-4-bd', 20, 140, '', { w: 360, cls: 'card gray hidden' }) +
      I('tjlptn5-m-4-bl', 420, 140, '<div class="hd">Café Mori · receipt</div>' + NM_BILL.map(function (b) {
        return '<div class="field"><span>' + b[0] + ' <small>' + b[1] + '</small></span><b>' + b[2] + R('円', 'えん') + '</b></div>';
      }).join('') + '<div class="field tjlptn5-m-tot"><span>total</span><b>' + NM_TOTAL + R('円', 'えん') + '</b></div>' +
        '<div class="tjlptn5-m-say">' + J([readNum(NM_TOTAL) + 'えん', '', 'sanbyaku hachijū en', '380 yen']) + '</div>', { w: 360, cls: 'card amber hidden' }) +
      I('tjlptn5-m-4-ct', 20, 62, '<div class="tjlptn5-grid tjlptn5-m-g5"><div class="tjlptn5-th">counter</div><div class="tjlptn5-th">1</div><div class="tjlptn5-th">2</div><div class="tjlptn5-th">3</div><div class="tjlptn5-th">4</div>' +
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
      moral('tjlptn5-m-4-moral', 'Build numbers from parts, choose the counter by shape, and learn the few sound changes'),
    steps: [
      { line: nmAt('# 数字', '1–10'), say: 'Counting to ten: いち, に, さん … じゅう. Learn these ten well: every bigger number is built from them.', run: function (a) {
        a.text('tjlptn5-m-4-st', J([R('数字', 'すうじ'), 'すうじ', 'sūji', 'numbers']));
        nmDigits(a, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], []);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg');
        for (var k = 1; k <= 10; k++) (function (k) { a.later(100 + k * 120, function () { a.flash('tjlptn5-m-4-d' + k); }); })(k);
      }, wait: 3800 },
      { line: nmAt('4 = よん/し'), say: 'Three numbers have <b>two readings</b>: 4 よん/し, 7 なな/しち, 9 きゅう/く. For counting and prices, よん, なな and きゅう are safest.', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['よん・なな・きゅう', '', 'yon · nana · kyū', 'the safe readings']));
        nmDigits(a, [4, 7, 9], [4, 7, 9]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg');
      }, wait: 4000 },
      { line: nmAt('Build bigger numbers'), say: 'Bigger numbers are <b>built like blocks</b>: 20 is に + じゅう, 35 is さん + じゅう + ご. No new words up to 99.', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['さんじゅう ＋ ご', '', 'sanjū + go', '30 + 5 = 35']));
        nmDigits(a, [2, 3, 5, 10], []);
        nmBuild(a, [11, 20, 35]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd');
      }, wait: 4000 },
      { line: nmAt('# Sound changes', '300', '3000'), say: 'Hundreds and thousands have a few <b>sound changes</b>: さん<b>び</b>ゃく, ろ<b>っぴ</b>ゃく, は<b>っぴ</b>ゃく, さん<b>ぜ</b>ん, は<b>っせ</b>ん.', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['ひゃく・せん', '', 'hyaku · sen', '100 · 1000']));
        nmDigits(a, [3, 6, 8], []);
        nmBuild(a, [300, 600, 800, 3000, 8000]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd');
      }, wait: 4400 },
      { line: nmAt('# Prices', 'いくらですか'), say: 'Prices are numbers + <b>円 (えん)</b>. Tea 150 + bread 230 = <b>380円</b>: さんびゃくはちじゅうえん.', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['いくらですか', '', 'ikura desu ka?', 'How much is it?']));
        nmDigits(a, [3, 8], []);
        nmBuild(a, [150, 230, NM_TOTAL]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd tjlptn5-m-4-bl');
        a.later(700, function () { a.flash('tjlptn5-m-4-bl'); });
      }, wait: 4200 },
      { line: nmAt('# Counters', 'つ things', '人 people', '本 long', '枚 flat'), say: 'When you count things, add a <b>counter</b> chosen by shape: つ for general things, 人 for people, 本 for long things, 枚 for flat things. Some readings change (amber).', run: function (a) {
        a.text('tjlptn5-m-4-st', J([R('助数詞', 'じょすうし'), 'じょすうし', 'josūshi', 'counters']));
        a.text('tjlptn5-m-4-cx', '');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ct');
        NM_C.forEach(function (c, k) { a.later(300 + k * 350, function () { a.flash('tjlptn5-m-4-c' + k); }); });
      }, wait: 4600 },
      { line: nmAt('Order: noun を'), say: 'The number + counter sits <b>right before the verb</b>, with no particle: りんごを <b>みっつ</b> ください, 学生が <b>ふたり</b> います.', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['りんごを みっつ ください', '', 'ringo o mittsu kudasai', 'three apples, please']));
        a.text('tjlptn5-m-4-cx', '<div class="tjlptn5-m-two">' +
          '<div class="tjlptn5-li blue">' + J(['りんごを <b>みっつ</b> ください。', '', 'ringo o mittsu kudasai.', 'Three apples, please.']) + '</div>' +
          '<div class="tjlptn5-li green">' + J([R('学生', 'がくせい') + 'が <b>ふたり</b> います。', '', 'gakusei ga futari imasu.', 'There are two students.']) + '</div></div>');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ct tjlptn5-m-4-cx');
      }, wait: 4200 },
      { line: nmAt('# Time', '時 o’clock', 'はん'), say: 'Clock hours are number + <b>じ</b>. Watch three: <b>よじ</b> (4), <b>しちじ</b> (7), <b>くじ</b> (9). Half past is <b>はん</b>: しちじはん.', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['〜' + R('時', 'じ'), 'じ', '-ji', 'o’clock']));
        nmClock(a, 'a');
        a.text('tjlptn5-m-4-tm', '<div class="hd">hours · 時</div><div class="tjlptn5-chips tjlptn5-m-left">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (h) {
          return '<span class="chip ' + ([4, 7, 9].indexOf(h) >= 0 ? 'amber' : 'blue') + '"><b>' + h + '</b> ' + NM_HR[h] + '</span>';
        }).join('') + '</div>');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ck tjlptn5-m-4-tm');
      }, wait: 4400 },
      { line: nmAt('分 minutes'), say: 'Minutes are <b>ふん</b> or <b>ぷん</b>: いっぷん, さんぷん, ごふん, じゅっぷん. 9:15 is くじ じゅうごふん.', run: function (a) {
        a.text('tjlptn5-m-4-st', J(['〜' + R('分', 'ふん'), 'ふん / ぷん', 'fun / pun', 'minutes']));
        nmClock(a, 'b');
        a.text('tjlptn5-m-4-tm', '<div class="hd">minutes · 分</div><div class="tjlptn5-chips tjlptn5-m-left">' + [1, 3, 5, 10, 15, 30].map(function (m) {
          return '<span class="chip ' + (/ぷん$/.test(NM_MIN[m]) ? 'amber' : 'blue') + '"><b>' + m + '</b> ' + NM_MIN[m] + '</span>';
        }).join('') + '</div><div class="tjlptn5-note">' + J(['いま なんじですか。', '', 'ima nanji desu ka?', 'What time is it now?']) + '</div>');
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-ck tjlptn5-m-4-tm');
      }, wait: 4400 },
      { line: nmAt('Build bigger numbers', '# Counters'), say: 'Numbers are blocks, counters follow the <b>shape</b> of the thing, and a short list of <b>sound changes</b> covers the rest.', run: function (a) {
        a.text('tjlptn5-m-4-st', J([R('数字', 'すうじ') + 'と ' + R('時間', 'じかん'), 'すうじと じかん', 'sūji to jikan', 'numbers and time']));
        nmDigits(a, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], []);
        nmBuild(a, [35, 380, 8000]);
        paint(a, NM_ALL, 'tjlptn5-m-4-st tjlptn5-m-4-dg tjlptn5-m-4-bd tjlptn5-m-4-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n5-particles': {
      facts: [['は wa', 'Topic: “as for …”'], ['を o', 'Direct object'], ['で de', 'Place of an action; also means (by bus)'],
        ['に ni', 'Point in time; destination; where something is'], ['へ e', 'Direction (destination)'], ['が ga', 'Subject as new information; after question words']],
      pitfalls: ['Putting は after a question word: だれは is wrong, say だれが.', 'Using に for the place of an action: it is 図書館で べんきょうします, not に.',
        'Adding に to relative time words: きょう, あした and まいにち take no particle.'],
      uses: ['Reading signs and instructions: the particle tells you where, when and what.', 'Listening: particles are short, so train your ear for を, で and に.'],
      interview: [{ q: 'What is the difference between 店で and 店に?', a: '店で marks where an action happens (eat at the shop). 店に marks a destination or where something exists (go to the shop, is at the shop).' }]
    },
    'n5-verbs': {
      facts: [['ます形 masu-kei', 'Polite verb form'], ['る-verb (ichidan)', 'Drop る + ます: たべる → たべます'], ['う-verb (godan)', 'u → i + ます: のむ → のみます'],
        ['する / くる', 'Irregular: します / きます'], ['ませんでした', 'Polite past negative']],
      pitfalls: ['Treating every る ending as a る-verb: かえる (go home) is an う-verb → かえります.',
        'Using a past ending with あした: tomorrow takes ます.', 'Forgetting that ます also means “will”: あした いきます = I will go tomorrow.'],
      uses: ['Every polite conversation at N5 uses these four endings.', 'Reports of yesterday’s events: ました / ませんでした.'],
      interview: [{ q: 'Give the four polite forms of のむ.', a: 'のみます, のみません, のみました, のみませんでした.' }]
    },
    'n5-adjectives': {
      facts: [['い-adjective', 'Ends in い and changes itself: たかい → たかくない → たかかった'], ['な-adjective', 'Takes な before a noun and behaves like a noun with です'],
        ['いい', 'Irregular: よくない, よかった'], ['きれい / ゆうめい', 'な-adjectives that end in い']],
      pitfalls: ['Saying たかいでした: the past of an い-adjective is たかかったです.', 'Saying しずかなです: な drops before です.',
        'Saying いくない for “not good”: it is よくない.'],
      uses: ['Describing food, places and weather: おいしかったです, にぎやかな まち.', 'Giving opinions politely in shops and restaurants.'],
      interview: [{ q: 'How do you say “the test was not difficult”?', a: 'テストは むずかしくなかったです。 (むずかしい is an い-adjective: drop い, add くなかったです.)' }]
    },
    'n5-numbers-time': {
      facts: [['円 en', 'Yen, the currency word: 380円'], ['つ', 'General counter, native readings up to とお (10)'], ['人 nin', 'People: ひとり, ふたり, then さんにん'],
        ['本 hon', 'Long objects: いっぽん, にほん, さんぼん'], ['枚 mai', 'Flat objects: paper, tickets, shirts'], ['時 / 分', 'o’clock / minutes: よじ, くじ, いっぷん']],
      pitfalls: ['Saying よんじ or きゅうじ for 4:00 and 9:00: they are よじ and くじ.', 'Saying さんひゃく: 300 is さんびゃく.',
        'Using ひとつ for people: people take 人 (ひとり, ふたり).'],
      uses: ['Paying in shops and reading price tags.', 'Train times, meeting times and opening hours.'],
      interview: [{ q: 'Read 1,800 yen aloud.', a: 'せんはっぴゃくえん (sen happyaku en): 1000 = せん, 800 = はっぴゃく.' }]
    }
  });
})();

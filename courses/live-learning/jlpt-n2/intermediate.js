/* JLPT N2 (original) track — Intermediate (level 'mid'): adding and escalating (〜ばかりか), logic with わけ,
 * certainty (〜に違いない and friends), business keigo.
 * Stage is 800 x 450 px. NOTES panel lines are found by text with `at` (throws if missing); finder keys are
 * Japanese / symbols, so the Japanese copy keeps them. Every step paints its full end state (paint()), so a deep
 * link or a jump lands on the same picture as live playback.
 * Japanese is shown with a kana reading and an English meaning. Every example sentence is original, written for
 * this track. Unofficial practice; not JLPT material. All people and companies are fictional.
 * CSS: core.css (shared tjlptn2- kit) + intermediate.css (tjlptn2-mid- styles). */
(function () {
  'use strict';
  var I = LL.item;

  /* ---------------- shared stage kit (same in every level file) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var ON = 'tjlptn2-on', DIM = 'tjlptn2-dim';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fail = function (m) { throw new Error('jlpt-n2 ' + m); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) fail(name + ': note line not found: ' + arguments[k]);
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
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* [japanese, kana, english]; kana and english optional */
  var J = function (s) {
    return '<span class="tjlptn2-jp">' + s[0] + '</span>' + (s[1] ? '<span class="tjlptn2-ka">' + s[1] + '</span>' : '') +
      (s[2] ? '<span class="tjlptn2-en">' + s[2] + '</span>' : '');
  };
  var strip = function (id) { return I(id, 90, 12, '', { w: 620, cls: 'tjlptn2-strip purple hidden' }); };
  var FIG = '<svg class="tjlptn2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tjlptn2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="tjlptn2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tjlptn2-eye" cx="27" cy="18.5" r="1.8"/><circle class="tjlptn2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'tjlptn2-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'tjlptn2-hap tjlptn2-sad'); if (m) a.add(id, 'tjlptn2-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'tjlptn2-bub tjlptn2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* ✗ / ✓ pairs: [[bad [jp, kana, en]], [good], why] */
  var pairs = function (P) {
    return P.map(function (p) {
      return '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-no">✗ ' + J(p[0]) + '</div><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(p[1]) + '</div>' +
        '<div class="tjlptn2-why">' + p[2] + '</div></div>';
    }).join('');
  };
  /* fill the gap: Q = [before, after, answer, english, why] */
  var gaps = function (id, Q) {
    return Q.map(function (q, k) {
      return '<div class="tjlptn2-li tjlptn2-q"><span class="tjlptn2-jp">' + q[0] + '<i class="tjlptn2-gap" id="' + id + '-q' + k + '">＿＿</i>' + q[1] +
        '<span class="tjlptn2-why2" id="' + id + '-w' + k + '">' + q[4] + '</span></span><span class="tjlptn2-en">' + q[3] + '</span></div>';
    }).join('');
  };
  var gapsRun = function (a, id, Q, t0, step, after) {
    Q.forEach(function (q, k) { a.text(id + '-q' + k, '＿＿'); a.rm(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    Q.forEach(function (q, k) {
      a.later(t0 + k * step, function () { a.text(id + '-q' + k, q[2]); a.add(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    });
    if (after) a.later(t0 + Q.length * step, after);
  };
  var checkQ = function (Q, name) { if (Q.length !== 3 || Q.some(function (q) { return q.length !== 5 || !q[2]; })) fail(name + ': gap data'); };
  var checkP = function (P, name) { if (!P.length || P.some(function (p) { return p.length !== 3 || p[0].length !== 3 || p[1].length !== 3; })) fail(name + ': pair data'); };

  var S = [];
  var svg = LL.svg, wire = LL.wire;

  /* ======================= 1. 〜ばかりか ======================= */
  var bkCode = [
    '# 〜ばかりか · not only A, but even B',
    'A ばかりか、B も / まで · B is the bigger point',
    '',
    '# 接続 · how it connects',
    'V・い形容詞 普通形 + ばかりか',
    'な形容詞 + な / N + ばかりか',
    '',
    '# 仲間 · its relatives',
    '〜だけでなく · not only (neutral, everyday)',
    '〜のみならず · not only (formal, written)',
    '〜どころか · far from A — the opposite is true',
    '',
    '# 順番 · A is smaller, B is bigger',
    '# 注意 · no request or order after ばかりか',
    '',
    '# 練習 · fill the gap'
  ];
  var bkAt = finder(bkCode, 'n2-bakarika');
  /* stair examples: A, B, full sentence [jp, kana, en], mood */
  var BK_X = {
    intro: { a: ['A', '', 'the expected part'], b: ['B も / まで', '', 'the bigger, surprising part'], s: ['A ばかりか、B も / まで …', '', 'not only A, but even B'] },
    b1: { a: ['英語', 'えいご', 'English'], b: ['アラビア語まで話せる', 'アラビアごまではなせる', 'can even speak Arabic'],
      s: ['彼女は英語ばかりか、アラビア語まで話せる。', 'かのじょはえいごばかりか、アラビアごまではなせる。', 'She speaks not only English but even Arabic.'] },
    b2: { a: ['便利な', 'べんりな', 'convenient'], b: ['建物も美しい', 'たてものもうつくしい', 'the building is beautiful too'],
      s: ['新しい駅は便利なばかりか、建物も美しい。', 'あたらしいえきはべんりなばかりか、たてものもうつくしい。', 'The new station is not only convenient; the building is beautiful too.'] },
    b3: { a: ['挨拶をしない', 'あいさつをしない', 'doesn’t greet anyone'], b: ['客の質問も無視する', 'きゃくのしつもんもむしする', 'even ignores customers’ questions'],
      s: ['新しい店長は挨拶をしないばかりか、客の質問も無視する。', 'あたらしいてんちょうはあいさつをしないばかりか、きゃくのしつもんもむしする。', 'The new manager doesn’t greet anyone and even ignores customers’ questions.'], m: 'sad' }
  };
  ['b1', 'b2', 'b3'].forEach(function (k) { var x = BK_X[k]; if (x.s[0].indexOf(x.a[0] + 'ばかりか、' + x.b[0]) < 0) fail('n2-bakarika: example data'); });
  var BK_F = [['verb', '話せる', '話せるばかりか'], ['い-adj', '安い', '安いばかりか'], ['な-adj', '便利', '便利なばかりか'], ['noun', '英語', '英語ばかりか']];
  if (BK_F.some(function (f) { return f[2].indexOf(f[1]) !== 0; })) fail('n2-bakarika: form data');
  /* relatives on a register line: word, register, example [jp, kana, en], tone */
  var BK_R = [
    ['だけでなく', 'everyday · neutral', ['この本は子どもだけでなく、大人にも人気がある。', 'このほんはこどもだけでなく、おとなにもにんきがある。', 'This book is popular not only with children but with adults too.'], 'green'],
    ['ばかりか', 'written · B surprises', ['彼女は英語ばかりか、アラビア語まで話せる。', 'かのじょはえいごばかりか、アラビアごまではなせる。', 'She speaks not only English but even Arabic.'], 'blue'],
    ['のみならず', 'formal · reports, news', ['この問題は国内のみならず、海外でも注目されている。', 'このもんだいはこくないのみならず、かいがいでもちゅうもくされている。', 'This issue draws attention not only at home but abroad.'], 'purple']
  ];
  var BK_PR = [
    [['彼はアラビア語ばかりか、英語も話せる。', 'かれはアラビアごばかりか、えいごもはなせる。', 'the surprising item comes first'],
      ['彼は英語ばかりか、アラビア語まで話せる。', 'かれはえいごばかりか、アラビアごまではなせる。', 'the surprising item comes second'],
      'A < B: put the bigger, more surprising point in B'],
    [['書類ばかりか、印鑑も持ってきてください。', 'しょるいばかりか、いんかんももってきてください。', 'a request after ばかりか'],
      ['書類だけでなく、印鑑も持ってきてください。', 'しょるいだけでなく、いんかんももってきてください。', 'だけでなく is fine before a request'],
      'Requests and orders → use だけでなく']
  ];
  checkP(BK_PR, 'n2-bakarika');
  var BK_Q = [
    ['薬を飲んだが、熱は下がる', '、さらに上がってしまった。', 'どころか', 'I took medicine, but far from going down, my fever went up.', 'the opposite happened'],
    ['パスポート', '、写真も二枚持ってきてください。', 'だけでなく', 'Please bring not only your passport but two photos as well.', 'a request follows'],
    ['この研究は国内', '、海外の学会でも高く評価された。', 'のみならず', 'This research was praised not only at home but at conferences abroad.', 'formal written']
  ];
  checkQ(BK_Q, 'n2-bakarika');
  var BK_ALL = ['tjlptn2-mid-b-st', 'tjlptn2-mid-b-s0', 'tjlptn2-mid-b-s1', 'tjlptn2-mid-b-a', 'tjlptn2-mid-b-b', 'tjlptn2-mid-b-up', 'tjlptn2-mid-b-se', 'tjlptn2-mid-b-fg',
    'tjlptn2-mid-b-tb', 'tjlptn2-mid-b-r0', 'tjlptn2-mid-b-r1', 'tjlptn2-mid-b-r2', 'tjlptn2-mid-b-ln', 'tjlptn2-mid-b-dk', 'tjlptn2-mid-b-pr', 'tjlptn2-mid-b-ch', 'tjlptn2-mid-b-moral'];
  var bkStairs = function (a, key, head) {
    var x = BK_X[key];
    a.text('tjlptn2-mid-b-st', J(head));
    a.text('tjlptn2-mid-b-a', '<div class="hd">A · ばかりか</div>' + J(x.a));
    a.text('tjlptn2-mid-b-b', '<div class="hd">B · も / まで (even)</div>' + J(x.b));
    a.text('tjlptn2-mid-b-se', J(x.s));
    a.rm('tjlptn2-mid-b-w', 'drawn');
    paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-s0 tjlptn2-mid-b-s1 tjlptn2-mid-b-a tjlptn2-mid-b-b tjlptn2-mid-b-up tjlptn2-mid-b-se' + (x.m ? ' tjlptn2-mid-b-fg' : ''));
    mood(a, 'tjlptn2-mid-b-fg', x.m || null);
    a.later(400, function () { a.draw('tjlptn2-mid-b-w'); a.flash('tjlptn2-mid-b-b'); });
  };
  S.push({
    level: 'mid', id: 'n2-bakarika', title: 'Not Only … But Even: 〜ばかりか', pillar: 'Grammar', file: 'n2-bakarika.md',
    tag: '<b>A ばかりか、B も / まで</b> climbs from a smaller point to a bigger one. Meet its relatives だけでなく, のみならず and the reversing どころか.',
    code: bkCode.join('\n'),
    html: strip('tjlptn2-mid-b-st') +
      I('tjlptn2-mid-b-s0', 40, 250, '', { w: 330, h: 30, cls: 'tjlptn2-mid-step hidden' }) +
      I('tjlptn2-mid-b-s1', 430, 180, '', { w: 330, h: 100, cls: 'tjlptn2-mid-step hidden' }) +
      I('tjlptn2-mid-b-a', 40, 150, '', { w: 330, h: 96, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-mid-b-b', 430, 74, '', { w: 330, h: 100, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-mid-b-up', 0, 0, svg(wire('tjlptn2-mid-b-w', 'M 372 196 C 404 196 400 124 428 124', {})), { w: 800, h: 450, cls: 'tjlptn2-mid-wire hidden' }) +
      I('tjlptn2-mid-b-se', 40, 300, '', { w: 720, cls: 'card gray tjlptn2-box hidden' }) +
      fig('tjlptn2-mid-b-fg', 20, 52, 'Ota', 'regular customer', 'red') +
      I('tjlptn2-mid-b-tb', 100, 70, '<div class="hd">how it connects</div><div class="tjlptn2-grid" style="grid-template-columns: 120px 1fr 1.4fr">' +
        '<div class="tjlptn2-th">word type</div><div class="tjlptn2-th">base</div><div class="tjlptn2-th">+ ばかりか</div>' +
        BK_F.map(function (f, k) { return '<div>' + f[0] + '</div><div><b>' + f[1] + '</b></div><div class="tjlptn2-c blue" id="tjlptn2-mid-b-f' + k + '"><b>' + f[2] + '</b></div>'; }).join('') +
        '</div><div class="tjlptn2-note">B usually ends with <b>も</b> or <b>まで</b> (“even”).</div>', { w: 600, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-b-ln', 40, 64, '<div class="tjlptn2-mid-reg"><span>everyday</span><i></i><span>formal</span></div>', { w: 720, cls: 'hidden' }) +
      BK_R.map(function (r, k) {
        return I('tjlptn2-mid-b-r' + k, 20 + k * 260, 104, '<div class="hd">' + r[0] + '</div><div class="tjlptn2-note" style="margin:0 0 4px">' + r[1] + '</div>' + J(r[2]),
          { w: 240, cls: 'card ' + r[3] + ' tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-mid-b-dk', 60, 70, '<div class="tjlptn2-mid-rev"><div class="card gray tjlptn2-box"><div class="hd">A · what you’d expect</div>' + J(['<s>休む</s>', 'やすむ', 'rest']) + '</div>' +
        '<div class="tjlptn2-mid-flip">どころか<small>far from it</small></div><div class="card red tjlptn2-box"><div class="hd">B · the opposite</div>' +
        J(['昼ご飯を食べる時間もなかった', 'ひるごはんをたべるじかんもなかった', 'there wasn’t even time for lunch']) + '</div></div>' +
        '<div class="tjlptn2-li" style="margin-top:12px">' + J(['休むどころか、昼ご飯を食べる時間もなかった。', 'やすむどころか、ひるごはんをたべるじかんもなかった。', 'Far from resting, I didn’t even have time for lunch.']) + '</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-b-pr', 20, 66, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(BK_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-b-ch', 40, 66, '<div class="hd">fill the gap · best fit: どころか, だけでなく or のみならず?</div>' + gaps('tjlptn2-mid-b', BK_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-b-moral', 'ばかりか climbs to a bigger B · どころか flips to the opposite'),
    steps: [
      { line: bkAt('# 〜ばかりか', 'A ばかりか'), say: 'Picture two steps. <b>A</b> is the point you would expect; <b>B</b>, with も or まで, is the bigger, more surprising one.', run: function (a) {
        bkStairs(a, 'intro', ['〜ばかりか', 'ばかりか', 'not only A, but even B']);
      }, wait: 3800 },
      { line: bkAt('A ばかりか', 'な形容詞 + な'), say: 'English is expected, Arabic is the surprise — so Arabic goes on the higher step, with <b>まで</b> (“even”).', run: function (a) {
        bkStairs(a, 'b1', ['〜ばかりか', 'ばかりか', 'English … even Arabic']);
      }, wait: 4000 },
      { line: bkAt('A ばかりか', 'な形容詞 + な'), say: 'It works for good news too. A な-adjective keeps <b>な</b>: 便利<b>な</b>ばかりか.', run: function (a) {
        bkStairs(a, 'b2', ['〜ばかりか', 'ばかりか', 'good news, climbing']);
      }, wait: 3800 },
      { line: bkAt('A ばかりか'), say: '…and very often for bad news that gets worse: the manager doesn’t greet anyone, and even ignores questions.', run: function (a) {
        bkStairs(a, 'b3', ['〜ばかりか', 'ばかりか', 'bad news, getting worse']);
      }, wait: 4000 },
      { line: bkAt('# 接続', 'V・い形容詞', 'な形容詞 + な'), say: 'Plain forms join directly; な-adjectives keep な; nouns join directly: 英語ばかりか.', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['接続', 'せつぞく', 'how it connects']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-tb');
        BK_F.forEach(function (f, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-b-f' + k); }); });
      }, wait: 4000 },
      { line: bkAt('# 仲間', '〜だけでなく', '〜のみならず'), say: 'Same meaning, different register: <b>だけでなく</b> is everyday, <b>のみならず</b> belongs in reports and the news.', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['仲間', 'なかま', 'relatives on a register line']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-ln tjlptn2-mid-b-r0 tjlptn2-mid-b-r1 tjlptn2-mid-b-r2');
        a.rm('tjlptn2-mid-b-r0 tjlptn2-mid-b-r1 tjlptn2-mid-b-r2', ON);
        [0, 1, 2].forEach(function (k) { a.later(300 + k * 600, function () { a.add('tjlptn2-mid-b-r' + k, ON); }); });
      }, wait: 4600 },
      { line: bkAt('〜どころか'), say: '<b>どころか</b> is different: it rejects A and says the <b>opposite</b> is true. Far from resting, there was no time even to eat.', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['〜どころか', 'どころか', 'far from A']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-dk');
      }, wait: 4400 },
      { line: bkAt('# 順番', '# 注意'), say: 'Two traps: keep the order <b>small → big</b>, and use だけでなく, not ばかりか, before a request.', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['注意', 'ちゅうい', 'two traps']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-pr');
        a.flash('tjlptn2-mid-b-pr', 'shake');
      }, wait: 4400 },
      { line: bkAt('# 練習'), say: 'Choose the best fit: a reversal, a request, and a formal report.', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-ch');
        gapsRun(a, 'tjlptn2-mid-b', BK_Q, 1000, 800, function () { a.show('tjlptn2-mid-b-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 2. わけ ======================= */
  var wkCode = [
    '# わけ · the logic behind a statement',
    '〜わけだ · so that is why, it follows',
    '〜わけではない · it is not (always) that … — a partial no',
    '〜わけがない · there is no way … — a strong no',
    '〜わけにはいかない · I can’t — duty or other people stop me',
    '',
    '# 接続 · how it connects',
    '普通形 + わけ (な形容詞 + な · N + の / である)',
    '',
    '# 強さ · how strong is the no?',
    'わけではない < ない < わけがない',
    '',
    '# 注意 · わけがない ≠ わけにはいかない',
    '',
    '# 練習 · fill the gap'
  ];
  var wkAt = finder(wkCode, 'n2-wakedewanai');
  /* the four わけ forms: word, gloss, tone */
  var WK_W = [['わけだ', 'it follows', 'green'], ['わけではない', 'a partial no', 'blue'], ['わけがない', 'no way', 'red'], ['わけにはいかない', 'I can’t (duty)', 'amber']];
  /* strength of “no” on the meter (0–100): label, value */
  var WK_M = [['わけではない', 15], ['〜ない', 55], ['わけがない', 95]];
  if (WK_M.some(function (m, k) { return k && m[1] <= WK_M[k - 1][1]; })) fail('n2-wakedewanai: meter data');
  var WK_X = {
    w3: ['肉が嫌いなわけではないが、最近はあまり食べない。', 'にくがきらいなわけではないが、さいきんはあまりたべない。', 'It’s not that I dislike meat; I just don’t eat much lately.'],
    w4: ['あれだけ練習したチームが、初戦で負けるわけがない。', 'あれだけれんしゅうしたチームが、しょせんでまけるわけがない。', 'There’s no way a team that trained that hard loses in the first round.'],
    w5: ['明日が締め切りなので、今日は早く帰るわけにはいかない。', 'あしたがしめきりなので、きょうははやくかえるわけにはいかない。', 'The deadline is tomorrow, so I can’t go home early today.']
  };
  var WK_G = [1, 1, 1, 0, 0]; /* who agrees: 1 = yes */
  if (WK_G.length !== 5 || WK_G.reduce(function (s, v) { return s + v; }, 0) !== 3) fail('n2-wakedewanai: group data');
  var WK_F = [['verb', '負ける', '負けるわけがない'], ['い-adj', '高い', '高いわけではない'], ['な-adj', '嫌い', '嫌いなわけではない'], ['noun', '本当', '本当のわけがない']];
  if (WK_F.some(function (f) { return f[2].indexOf(f[1]) !== 0; })) fail('n2-wakedewanai: form data');
  var WK_PR = [
    [['締め切りは明日なので、今日は帰るわけがない。', 'しめきりはあしたなので、きょうはかえるわけがない。', 'says going home is impossible, as a fact'],
      ['締め切りは明日なので、今日は帰るわけにはいかない。', 'しめきりはあしたなので、きょうはかえるわけにはいかない。', 'I can’t go home — my duty stops me'],
      'わけがない = impossible · わけにはいかない = not allowed by duty or people'],
    [['全員が賛成しているわけではない。', 'ぜんいんがさんせいしているわけではない。', 'read as: “Nobody agrees.”'],
      ['全員が賛成しているわけではない。', 'ぜんいんがさんせいしているわけではない。', 'read as: “Not everyone agrees — some do.”'],
      'わけではない denies only part: not all, not always']
  ];
  checkP(WK_PR, 'n2-wakedewanai');
  var WK_Q = [
    ['十年も日本に住んでいるのだから、日本語が上手な', '。', 'わけだ', 'She has lived in Japan for ten years, so no wonder her Japanese is good.', 'it follows'],
    ['お金があれば必ず幸せになれる', '。', 'わけではない', 'Having money doesn’t necessarily make you happy.', 'a partial no'],
    ['お客様の個人情報を、友人に話す', '。', 'わけにはいかない', 'I can’t tell a friend a customer’s personal details.', 'duty stops me']
  ];
  checkQ(WK_Q, 'n2-wakedewanai');
  var WK_ALL = ['tjlptn2-mid-w-st', 'tjlptn2-mid-w-ch4', 'tjlptn2-mid-w-cl', 'tjlptn2-mid-w-ar', 'tjlptn2-mid-w-co', 'tjlptn2-mid-w-gr', 'tjlptn2-mid-w-me', 'tjlptn2-mid-w-pt',
    'tjlptn2-mid-w-se', 'tjlptn2-mid-w-fg', 'tjlptn2-mid-w-dl', 'tjlptn2-mid-w-tb', 'tjlptn2-mid-w-pr', 'tjlptn2-mid-w-ch', 'tjlptn2-mid-w-moral'];
  var wkPick = function (a, k) { WK_W.forEach(function (w, j) { a.rm('tjlptn2-mid-w-c' + j, ON + ' ' + DIM); if (k >= 0) a.add('tjlptn2-mid-w-c' + j, j === k ? ON : DIM); }); };
  var wkMeter = function (a, v) { a.move('tjlptn2-mid-w-pt', 80 + Math.round(v * 6.4) - 9, 158); };
  S.push({
    level: 'mid', id: 'n2-wakedewanai', title: 'Logic with わけ: Not That, No Way, Can’t', pillar: 'Logic', file: 'n2-wake.md',
    tag: 'Four uses of <b>わけ</b> (reason, logic): it follows, a <b>partial</b> no, a <b>strong</b> no, and “I can’t” because of duty.',
    code: wkCode.join('\n'),
    html: strip('tjlptn2-mid-w-st') +
      I('tjlptn2-mid-w-ch4', 40, 62, '<div class="tjlptn2-chips">' + WK_W.map(function (w, k) {
        return '<span class="chip ' + w[2] + '" id="tjlptn2-mid-w-c' + k + '"><b>' + w[0] + '</b> ' + w[1] + '</span>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('tjlptn2-mid-w-cl', 50, 112, '<div class="hd">a fact you just learned</div>' + J(['三年もフランスに住んでいた', 'さんねんもフランスにすんでいた', 'she lived in France for three years']), { w: 300, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-ar', 360, 140, '→', { w: 60, cls: 'tjlptn2-mid-arrow hidden' }) +
      I('tjlptn2-mid-w-co', 430, 112, '<div class="hd">so it follows · わけだ</div>' + J(['フランス語が上手な<mark>わけだ</mark>', 'フランスごがじょうずなわけだ', 'no wonder her French is good']), { w: 320, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-gr', 60, 112, '<div class="hd">社員全員が賛成している<mark>わけではない</mark></div><div class="tjlptn2-mid-group">' +
        WK_G.map(function (g, k) { return '<span class="tjlptn2-mid-dot ' + (g ? 'green' : 'red') + '" id="tjlptn2-mid-w-g' + k + '">' + (g ? '賛成' : '反対') + '</span>'; }).join('') +
        '</div><div class="tjlptn2-note">Not every employee agrees: <b>3 of 5</b> do. It does not mean nobody agrees.</div>', { w: 680, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-me', 60, 116, '<div class="tjlptn2-mid-ends"><span>soft no</span><span>strong no</span></div><div class="tjlptn2-mid-track"></div><div class="tjlptn2-mid-ticks">' + WK_M.map(function (m) {
        return '<span style="left:' + (20 + Math.round(m[1] * 6.4)) + 'px">' + m[0] + '</span>';
      }).join('') + '</div>', { w: 680, cls: 'tjlptn2-mid-meter hidden' }) +
      I('tjlptn2-mid-w-pt', 71, 158, '', { w: 18, cls: 'tjlptn2-mid-ptr hidden' }) +
      I('tjlptn2-mid-w-se', 60, 290, '', { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      fig('tjlptn2-mid-w-fg', 110, 130, 'Aoki', 'sales team', 'amber') +
      I('tjlptn2-mid-w-dl', 300, 120, '<div class="hd">締め切り · deadline</div><b class="tjlptn2-mid-big">明日 9:00</b><div class="tjlptn2-note" style="margin-top:2px">The team is counting on the report.</div>', { w: 300, cls: 'card red tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-tb', 100, 70, '<div class="hd">how it connects</div><div class="tjlptn2-grid" style="grid-template-columns: 120px 1fr 1.6fr">' +
        WK_F.map(function (f, k) { return '<div>' + f[0] + '</div><div><b>' + f[1] + '</b></div><div class="tjlptn2-c blue" id="tjlptn2-mid-w-f' + k + '"><b>' + f[2] + '</b></div>'; }).join('') +
        '</div><div class="tjlptn2-note">な-adjectives keep <b>な</b>; nouns take <b>の</b> or <b>である</b>.</div>', { w: 600, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-w-pr', 20, 66, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(WK_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-w-ch', 40, 66, '<div class="hd">fill the gap · which わけ?</div>' + gaps('tjlptn2-mid-w', WK_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-w-moral', 'ではない = not always · がない = no way · にはいかない = I can’t (duty)'),
    steps: [
      { line: wkAt('# わけ'), say: '<b>わけ</b> means “reason, logic”. Four patterns built on it show up again and again at N2.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['わけ', 'わけ', 'reason, logic']));
        wkPick(a, -1);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4');
        WK_W.forEach(function (w, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-w-c' + k); }); });
      }, wait: 3600 },
      { line: wkAt('〜わけだ'), say: '<b>わけだ</b> draws a conclusion from a fact you just learned: “Three years in France? No wonder her French is good.”', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけだ', 'わけだ', 'so that’s why']));
        a.text('tjlptn2-mid-w-se', J(['三年もフランスに住んでいたのか。フランス語が上手なわけだ。', 'さんねんもフランスにすんでいたのか。フランスごがじょうずなわけだ。', 'She lived in France for three years? No wonder her French is so good.']));
        wkPick(a, 0);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-cl tjlptn2-mid-w-ar tjlptn2-mid-w-co tjlptn2-mid-w-se');
        a.flash('tjlptn2-mid-w-co');
      }, wait: 4200 },
      { line: wkAt('〜わけではない'), say: '<b>わけではない</b> denies only <b>part</b> of an idea. “Not every employee agrees” — three do, two don’t.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけではない', 'わけではない', 'a partial no']));
        wkPick(a, 1);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-gr');
        WK_G.forEach(function (g, k) { a.rm('tjlptn2-mid-w-g' + k, ON); a.later(300 + k * 250, function () { a.add('tjlptn2-mid-w-g' + k, ON); }); });
      }, wait: 4200 },
      { line: wkAt('〜わけではない', '# 強さ', 'わけではない <'), say: 'It also softens a denial: “It’s not that I dislike meat …” — a <b>soft</b> no, low on the meter.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけではない', 'わけではない', 'a soft no']));
        a.text('tjlptn2-mid-w-se', J(WK_X.w3));
        wkPick(a, 1); wkMeter(a, WK_M[0][1]);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-me tjlptn2-mid-w-pt tjlptn2-mid-w-se');
      }, wait: 4200 },
      { line: wkAt('〜わけがない', 'わけではない <'), say: '<b>わけがない</b> is the strongest no: “There’s no way that team loses.” The pointer jumps to the end.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけがない', 'わけがない', 'no way']));
        a.text('tjlptn2-mid-w-se', J(WK_X.w4));
        wkPick(a, 2); wkMeter(a, WK_M[0][1]);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-me tjlptn2-mid-w-pt tjlptn2-mid-w-se');
        a.later(500, function () { wkMeter(a, WK_M[2][1]); });
      }, wait: 4200 },
      { line: wkAt('〜わけにはいかない'), say: '<b>わけにはいかない</b>: I could, but duty or other people won’t let me. The report is due tomorrow, so going home early is not an option.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけにはいかない', 'わけにはいかない', 'I can’t, because of duty']));
        a.text('tjlptn2-mid-w-se', J(WK_X.w5));
        wkPick(a, 3);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-fg tjlptn2-mid-w-dl tjlptn2-mid-w-se');
        mood(a, 'tjlptn2-mid-w-fg', 'sad');
      }, wait: 4600 },
      { line: wkAt('# 接続', '普通形 + わけ'), say: 'わけ is a noun, so it connects like one: plain forms, な-adjective + <b>な</b>, noun + <b>の</b>.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['接続', 'せつぞく', 'how it connects']));
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-tb');
        WK_F.forEach(function (f, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-w-f' + k); }); });
      }, wait: 4000 },
      { line: wkAt('# 注意'), say: 'Don’t swap them: <b>わけがない</b> says something is impossible; <b>わけにはいかない</b> says you are not allowed. And わけではない is never a full no.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['注意', 'ちゅうい', 'two traps']));
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-pr');
        a.flash('tjlptn2-mid-w-pr', 'shake');
      }, wait: 4600 },
      { line: wkAt('# 練習'), say: 'Choose the わけ: a conclusion, a partial no, and a duty.', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch');
        gapsRun(a, 'tjlptn2-mid-w', WK_Q, 1000, 800, function () { a.show('tjlptn2-mid-w-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 3. 確信度 · how sure ======================= */
  var nsCode = [
    '# 確信度 · how sure are you?',
    '〜かもしれない · maybe',
    '〜だろう · probably',
    '〜はずだ · should be (by logic, a plan, a fact)',
    '〜に違いない · must be (sure, from clues; written)',
    '〜に決まっている · of course! (spoken, a strong opinion)',
    '',
    '# 接続 · how it connects',
    '普通形 + に違いない (N・な形容詞: no だ)',
    '',
    '# 証拠 → 結論 · clues → conclusion',
    '# はず と に違いない',
    'はず: I know the plan · に違いない: I read the clues',
    '',
    '# 〜とは限らない · not necessarily',
    '',
    '# 練習 · fill the gap'
  ];
  var nsAt = finder(nsCode, 'n2-nichigainai');
  /* the certainty scale: word, value 0-100, tone */
  var NS_M = [['かもしれない', 20, 'gray'], ['だろう', 42, 'blue'], ['はずだ', 62, 'green'], ['に違いない', 80, 'purple'], ['に決まっている', 100, 'red']];
  if (NS_M.some(function (m, k) { return k && m[1] <= NS_M[k - 1][1]; })) fail('n2-nichigainai: scale data');
  var NS_CL = [['玄関にぬれた傘がある', 'げんかんにぬれたかさがある', 'a wet umbrella by the door'], ['床に足あとが残っている', 'ゆかにあしあとがのこっている', 'footprints on the floor'], ['兄の靴が玄関にある', 'あにのくつがげんかんにある', 'my brother’s shoes are by the door']];
  var NS_PR = [
    [['会議は三時に始まるに違いない。', 'かいぎはさんじにはじまるにちがいない。', 'you already know the schedule'],
      ['会議は三時に始まるはずだ。', 'かいぎはさんじにはじまるはずだ。', 'by the plan → はずだ'],
      'Known plan or logic → はずだ · a guess from clues → に違いない'],
    [['この結果は正しいに決まっている。', 'このけっかはただしいにきまっている。', 'pushy and spoken, in a report'],
      ['この結果は正しいと考えられる。', 'このけっかはただしいとかんがえられる。', 'a neutral written conclusion'],
      'に決まっている is for talk; reports prefer 〜と考えられる or 〜に違いない']
  ];
  checkP(NS_PR, 'n2-nichigainai');
  var NS_Q = [
    ['この時間なら、彼はもう家に着いている', '。電話してみよう。', 'はずだ', 'At this hour he should already be home. Let’s call him.', 'by logic and the timetable'],
    ['部屋の電気が全部消えている。みんなもう寝た', '。', 'に違いない', 'All the lights are off. Everyone must have gone to bed.', 'a guess from clues'],
    ['値段が高い薬がよく効く', '。', 'とは限らない', 'Expensive medicine doesn’t necessarily work better.', 'not necessarily']
  ];
  checkQ(NS_Q, 'n2-nichigainai');
  var NS_ALL = ['tjlptn2-mid-n-st', 'tjlptn2-mid-n-me', 'tjlptn2-mid-n-pt', 'tjlptn2-mid-n-se', 'tjlptn2-mid-n-se2', 'tjlptn2-mid-n-pl', 'tjlptn2-mid-n-k0', 'tjlptn2-mid-n-k1', 'tjlptn2-mid-n-k2',
    'tjlptn2-mid-n-co', 'tjlptn2-mid-n-tb', 'tjlptn2-mid-n-fa', 'tjlptn2-mid-n-fb', 'tjlptn2-mid-n-bu', 'tjlptn2-mid-n-lim', 'tjlptn2-mid-n-pr', 'tjlptn2-mid-n-ch', 'tjlptn2-mid-n-moral'];
  var nsAtM = function (a, k) {
    a.move('tjlptn2-mid-n-pt', 80 + Math.round(NS_M[k][1] * 6) - 9, 94);
    NS_M.forEach(function (m, j) { a.rm('tjlptn2-mid-n-m' + j, ON); if (j === k) a.add('tjlptn2-mid-n-m' + j, ON); });
  };
  var NS_BASE = 'tjlptn2-mid-n-st tjlptn2-mid-n-me tjlptn2-mid-n-pt';
  S.push({
    level: 'mid', id: 'n2-nichigainai', title: 'How Sure Are You? 〜に違いない and Friends', pillar: 'Logic', file: 'n2-certainty.md',
    tag: 'A certainty scale from <b>かもしれない</b> to <b>に違いない</b>: guess from clues, reason from plans, and say “not necessarily” with <b>とは限らない</b>.',
    code: nsCode.join('\n'),
    html: strip('tjlptn2-mid-n-st') +
      I('tjlptn2-mid-n-me', 60, 62, '<div class="tjlptn2-mid-scale">' + NS_M.map(function (m, k) {
        return '<span class="chip ' + m[2] + '" id="tjlptn2-mid-n-m' + k + '" style="left:' + (20 + Math.round(m[1] * 6)) + 'px">' + m[0] + '</span>';
      }).join('') + '</div><div class="tjlptn2-mid-track"></div>', { w: 680, cls: 'tjlptn2-mid-meter hidden' }) +
      I('tjlptn2-mid-n-pt', 71, 94, '', { w: 18, cls: 'tjlptn2-mid-ptr hidden' }) +
      I('tjlptn2-mid-n-se', 60, 176, '', { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-se2', 60, 276, '', { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-pl', 60, 166, '<div class="hd">what I know: the plan</div><div class="tjlptn2-mid-plan"><span>昨日 · 発送<small>sent yesterday</small></span><i>→</i><span>一日で届く<small>takes one day</small></span><i>→</i><span class="green">今日 · 到着<small>arrives today</small></span></div>', { w: 680, cls: 'card green tjlptn2-box hidden' }) +
      NS_CL.map(function (c, k) { return I('tjlptn2-mid-n-k' + k, 40 + k * 245, 166, '<div class="hd">clue ' + (k + 1) + '</div>' + J(c), { w: 230, cls: 'card amber tjlptn2-box hidden' }); }).join('') +
      I('tjlptn2-mid-n-co', 120, 296, '', { w: 560, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-tb', 100, 176, '<div class="hd">nouns and な-adjectives drop だ</div>' +
        '<div class="tjlptn2-pair" style="margin-top:0"><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(['犯人はあの男<mark>に違いない</mark>。', 'はんにんはあのおとこにちがいない。', 'The culprit must be that man.']) + '</div>' +
        '<div class="tjlptn2-li tjlptn2-no">✗ ' + J(['犯人はあの男<mark>だ</mark>に違いない。', 'はんにんはあのおとこだにちがいない。', 'no だ before に違いない']) + '</div></div>', { w: 600, cls: 'card gray hidden' }) +
      fig('tjlptn2-mid-n-fa', 80, 300, 'Kenta', 'friend', 'blue') +
      fig('tjlptn2-mid-n-fb', 660, 300, 'Yui', 'friend', 'green') +
      bub('tjlptn2-mid-n-bu', 170, 190, 470, 'bl', 'red') +
      I('tjlptn2-mid-n-lim', 60, 176, '<div class="hd">有名な店がおいしいとは限らない</div><div class="tjlptn2-mid-shops">' +
        [['A店', 'famous', '✓', 'green'], ['B店', 'famous', '✗', 'red'], ['C店', 'famous', '✓', 'green']].map(function (s) {
          return '<span class="tjlptn2-mid-shop ' + s[3] + '"><b>' + s[0] + '</b><small>' + s[1] + '</small><i>' + s[2] + '</i></span>';
        }).join('') + '</div>' + J(['', 'ゆうめいなみせがおいしいとはかぎらない。', 'A famous restaurant isn’t necessarily good — usually, not always.']), { w: 680, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-pr', 20, 66, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(NS_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-n-ch', 40, 66, '<div class="hd">fill the gap · how sure, and why?</div>' + gaps('tjlptn2-mid-n', NS_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-n-moral', 'Ask “how do I know?” — a plan → はず, clues → に違いない'),
    steps: [
      { line: nsAt('# 確信度'), say: 'Japanese has a whole scale for “how sure am I?”. Each word sits at a different height.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['確信度', 'かくしんど', 'how sure are you?']));
        paint(a, NS_ALL, NS_BASE);
        nsAtM(a, 0);
        NS_M.forEach(function (m, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-n-m' + k); }); });
      }, wait: 3800 },
      { line: nsAt('〜かもしれない', '〜だろう'), say: '<b>かもしれない</b> keeps both options open. <b>だろう</b> leans one way: probably.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['かもしれない · だろう', '', 'maybe · probably']));
        a.text('tjlptn2-mid-n-se', J(['午後から雨が降る<mark>かもしれない</mark>。', 'ごごからあめがふるかもしれない。', 'It might rain from the afternoon.']));
        a.text('tjlptn2-mid-n-se2', J(['週末の道は混む<mark>だろう</mark>。', 'しゅうまつのみちはこむだろう。', 'The roads will probably be busy this weekend.']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-se tjlptn2-mid-n-se2');
        nsAtM(a, 0); a.later(900, function () { nsAtM(a, 1); });
      }, wait: 4000 },
      { line: nsAt('〜はずだ'), say: '<b>はずだ</b> reasons from what you <b>know</b>: a plan, a rule, a timetable. I sent it yesterday and it takes a day, so it should arrive today.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜はずだ', 'はずだ', 'should be, by logic']));
        a.text('tjlptn2-mid-n-se2', J(['荷物は昨日送ったので、今日届く<mark>はずだ</mark>。', 'にもつはきのうおくったので、きょうとどくはずだ。', 'I sent the parcel yesterday, so it should arrive today.']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-pl tjlptn2-mid-n-se2');
        nsAtM(a, 2);
      }, wait: 4200 },
      { line: nsAt('〜に違いない', '# 証拠 → 結論'), say: '<b>に違いない</b> is a confident guess built from <b>clues</b>: a wet umbrella, footprints, his shoes … he must have come home.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜に違いない', 'にちがいない', 'must be, from clues']));
        a.text('tjlptn2-mid-n-co', '<div class="hd">conclusion</div>' + J(['兄が帰ってきた<mark>に違いない</mark>。', 'あにがかえってきたにちがいない。', 'My brother must have come home.']));
        paint(a, NS_ALL, NS_BASE);
        nsAtM(a, 2);
        NS_CL.forEach(function (c, k) { a.later(300 + k * 500, function () { a.show('tjlptn2-mid-n-k' + k); }); });
        a.later(300 + NS_CL.length * 500, function () { a.show('tjlptn2-mid-n-co'); nsAtM(a, 3); });
      }, wait: 4800 },
      { line: nsAt('# 接続', '普通形 + に違いない'), say: 'Plain forms join directly, but nouns and な-adjectives <b>drop だ</b>: あの男に違いない, 暇に違いない.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['接続', 'せつぞく', 'how it connects']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-tb');
        nsAtM(a, 3);
      }, wait: 4000 },
      { line: nsAt('〜に決まっている'), say: '<b>に決まっている</b> is spoken and pushy: “Obviously!” Friends say it; reports don’t.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜に決まっている', 'にきまっている', 'of course! (spoken)']));
        a.text('tjlptn2-mid-n-bu', J(['そんなうまい話、うそに決まっているよ。', 'そんなうまいはなし、うそにきまっているよ。', 'A deal that good? It’s obviously a lie.']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-fa tjlptn2-mid-n-fb tjlptn2-mid-n-bu');
        mood(a, 'tjlptn2-mid-n-fa', 'sad'); mood(a, 'tjlptn2-mid-n-fb', null);
        nsAtM(a, 4);
      }, wait: 4000 },
      { line: nsAt('# 〜とは限らない'), say: '<b>とは限らない</b> = “not necessarily”: usually true, but not always. Famous shops are often good — not every one.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜とは限らない', 'とはかぎらない', 'not necessarily']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-lim');
        nsAtM(a, 1);
      }, wait: 4200 },
      { line: nsAt('# はず と に違いない', 'はず: I know'), say: 'Check <b>how you know</b>. A known schedule takes はずだ; a report needs a neutral 〜と考えられる, not に決まっている.', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['注意', 'ちゅうい', 'two traps']));
        paint(a, NS_ALL, 'tjlptn2-mid-n-st tjlptn2-mid-n-pr');
        a.flash('tjlptn2-mid-n-pr', 'shake');
      }, wait: 4600 },
      { line: nsAt('# 練習'), say: 'For each gap, ask: is it a plan, a clue, or a “not always”?', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, NS_ALL, 'tjlptn2-mid-n-st tjlptn2-mid-n-ch');
        gapsRun(a, 'tjlptn2-mid-n', NS_Q, 1000, 800, function () { a.show('tjlptn2-mid-n-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 4. Business keigo ======================= */
  var kgCode = [
    '# 敬語 · three kinds of polite language',
    '尊敬語 · raise the other person’s actions',
    '謙譲語 · lower my own side’s actions',
    '丁寧語 · です・ます for everyone',
    '',
    '# 特別な動詞 · special verbs',
    '行く・来る → いらっしゃる / 参る・伺う',
    'いる → いらっしゃる / おる',
    '言う → おっしゃる / 申す・申し上げる',
    '見る → ご覧になる / 拝見する',
    '食べる → 召し上がる / いただく',
    'する → なさる / いたす',
    '',
    '# 型 · the patterns',
    'お / ご + ます形 + になる → 尊敬語',
    'お / ご + ます形 + する(いたす) → 謙譲語',
    '',
    '# ウチとソト · inside and outside',
    'To a client, my own boss is ウチ: no 尊敬語, no さん',
    '',
    '# よくある間違い · common slips',
    '',
    '# 練習 · fill the gap'
  ];
  var kgAt = finder(kgCode, 'n2-keigo-business');
  /* the three kinds: word, reading, what it does, example, tone */
  var KG_K = [
    ['尊敬語', 'そんけいご', 'raises THEIR actions', 'いらっしゃる · おっしゃる', 'purple'],
    ['謙譲語', 'けんじょうご', 'lowers MY side’s actions', '伺う · 申す · 拝見する', 'blue'],
    ['丁寧語', 'ていねいご', 'polite to the listener', 'です · ます · ございます', 'green']
  ];
  /* special verbs: plain, 尊敬語, 謙譲語, note key */
  var KG_V = [
    ['行く・来る', 'いらっしゃる', '参る・伺う', '行く・来る →'],
    ['いる', 'いらっしゃる', 'おる', 'いる →'],
    ['言う', 'おっしゃる', '申す・申し上げる', '言う →'],
    ['見る', 'ご覧になる', '拝見する', '見る →'],
    ['食べる', '召し上がる', 'いただく', '食べる →'],
    ['する', 'なさる', 'いたす', 'する →']
  ];
  KG_V.forEach(function (v) { kgAt(v[3]); });
  /* figure heights (top y): raised, normal, lowered */
  var KG_Y = { up: 112, mid: 158, down: 200 };
  if (!(KG_Y.up < KG_Y.mid && KG_Y.mid < KG_Y.down)) fail('n2-keigo-business: height data');
  var KG_PR = [
    [['どうぞ、いただいてください。', 'どうぞ、いただいてください。', 'いただく lowers the eater — the guest!'],
      ['どうぞ、召し上がってください。', 'どうぞ、めしあがってください。', '召し上がる raises the guest'],
      'Never use a 謙譲語 verb for the other person’s action'],
    [['森様がおっしゃられたとおりです。', 'もりさまがおっしゃられたとおりです。', 'double keigo: おっしゃる + られる'],
      ['森様がおっしゃったとおりです。', 'もりさまがおっしゃったとおりです。', 'おっしゃる is already 尊敬語'],
      'One layer of keigo is enough: no 〜られる on top of a special verb']
  ];
  checkP(KG_PR, 'n2-keigo-business');
  var KG_Q = [
    ['こちらの資料を', 'ください。', 'ご覧', 'Please take a look at this document.', '尊敬語 of 見る'],
    ['明日の午前中に、私がそちらへ', '。', '伺います', 'I will come to your office tomorrow morning.', '謙譲語 of 行く'],
    ['先ほど森様が', 'とおり、来週から始めます。', 'おっしゃった', 'As Mori-sama said earlier, we will start next week.', '尊敬語 of 言う']
  ];
  checkQ(KG_Q, 'n2-keigo-business');
  var KG_ALL = ['tjlptn2-mid-k-st', 'tjlptn2-mid-k-k0', 'tjlptn2-mid-k-k1', 'tjlptn2-mid-k-k2', 'tjlptn2-mid-k-zu', 'tjlptn2-mid-k-zs', 'tjlptn2-mid-k-me', 'tjlptn2-mid-k-bo', 'tjlptn2-mid-k-cl',
    'tjlptn2-mid-k-tu', 'tjlptn2-mid-k-td', 'tjlptn2-mid-k-bu', 'tjlptn2-mid-k-tb', 'tjlptn2-mid-k-pt', 'tjlptn2-mid-k-pr', 'tjlptn2-mid-k-ch', 'tjlptn2-mid-k-moral'];
  /* place the three people: heights of [me, boss, client]; the boss's x moves */
  var kgScene = function (a, me, boss, cl, bossX) {
    a.move('tjlptn2-mid-k-me', 90, KG_Y[me]);
    a.move('tjlptn2-mid-k-bo', bossX || 250, KG_Y[boss]);
    a.move('tjlptn2-mid-k-cl', 600, KG_Y[cl]);
  };
  var KG_SC = 'tjlptn2-mid-k-st tjlptn2-mid-k-zu tjlptn2-mid-k-zs tjlptn2-mid-k-me tjlptn2-mid-k-cl tjlptn2-mid-k-bu';
  S.push({
    level: 'mid', id: 'n2-keigo-business', title: 'Business Keigo: Raising and Lowering', pillar: 'Keigo', file: 'n2-keigo.md',
    tag: '<b>尊敬語</b> raises the other person, <b>謙譲語</b> lowers your own side. Learn the special verbs, the お〜になる / お〜する patterns and the ウチ・ソト rule.',
    code: kgCode.join('\n'),
    html: strip('tjlptn2-mid-k-st') +
      KG_K.map(function (k, j) {
        return I('tjlptn2-mid-k-k' + j, 20 + j * 260, 80, '<div class="hd">' + k[0] + '</div>' + J([k[3], k[1], k[2]]), { w: 240, cls: 'card ' + k[4] + ' tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-mid-k-zu', 20, 62, '<span>ウチ · our company</span><b>ミナト物流</b>', { w: 370, h: 228, cls: 'tjlptn2-mid-zone blue hidden' }) +
      I('tjlptn2-mid-k-zs', 410, 62, '<span>ソト · the client</span><b>北星商事</b>', { w: 370, h: 228, cls: 'tjlptn2-mid-zone purple hidden' }) +
      fig('tjlptn2-mid-k-me', 90, 158, 'Aoki', 'me · sales', 'blue') +
      fig('tjlptn2-mid-k-bo', 250, 158, 'Tamura', 'my manager', 'blue') +
      fig('tjlptn2-mid-k-cl', 600, 158, 'Mori-sama', 'client', 'purple') +
      I('tjlptn2-mid-k-tu', 680, 120, '↑ 尊敬語', { w: 86, cls: 'tjlptn2-tag purple hidden' }) +
      I('tjlptn2-mid-k-td', 30, 110, '↓ 謙譲語', { w: 86, cls: 'tjlptn2-tag blue hidden' }) +
      I('tjlptn2-mid-k-bu', 40, 304, '', { w: 720, cls: 'tjlptn2-bub tjlptn2-mid-say gray hidden' }) +
      I('tjlptn2-mid-k-tb', 60, 62, '<div class="hd">special verbs · learn them as pairs</div><div class="tjlptn2-grid" style="grid-template-columns: 130px 1fr 1fr">' +
        '<div class="tjlptn2-th">plain</div><div class="tjlptn2-th">尊敬語 · them ↑</div><div class="tjlptn2-th">謙譲語 · me ↓</div>' +
        KG_V.map(function (v, k) {
          return '<div><b>' + v[0] + '</b></div><div class="tjlptn2-c purple" id="tjlptn2-mid-k-v' + k + 'a"><b>' + v[1] + '</b></div><div class="tjlptn2-c blue" id="tjlptn2-mid-k-v' + k + 'b"><b>' + v[2] + '</b></div>';
        }).join('') + '</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-k-pt', 60, 66, '<div class="hd">regular verbs: two patterns · 待つ (to wait)</div>' +
        '<div class="tjlptn2-li" style="--c: var(--purple)"><b class="tjlptn2-mid-pat">お + 待ち + になる</b>' + J(['森様が受付でお待ちになっています。', 'もりさまがうけつけでおまちになっています。', 'Mori-sama is waiting at reception. (raises Mori-sama)']) + '</div>' +
        '<div class="tjlptn2-li" style="--c: var(--blue)"><b class="tjlptn2-mid-pat">お + 待ち + する / いたす</b>' + J(['受付でお待ちしております。', 'うけつけでおまちしております。', 'We will be waiting for you at reception. (lowers us)']) + '</div>' +
        '<div class="tjlptn2-note">Kango verbs take <b>ご</b>: ご説明します, ご連絡いたします, ご確認ください.</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-k-pr', 20, 66, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(KG_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-k-ch', 40, 66, '<div class="hd">fill the gap · raise them or lower me?</div>' + gaps('tjlptn2-mid-k', KG_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-k-moral', 'Raise the client’s actions, lower your own side’s — your boss included'),
    steps: [
      { line: kgAt('# 敬語', '尊敬語 ·', '謙譲語 ·', '丁寧語 ·'), say: 'Keigo comes in three kinds. Two of them work like a <b>see-saw</b>: raise the other person, or lower yourself.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['敬語', 'けいご', 'three kinds']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-k0 tjlptn2-mid-k-k1 tjlptn2-mid-k-k2');
        a.rm('tjlptn2-mid-k-k0 tjlptn2-mid-k-k1 tjlptn2-mid-k-k2', ON);
        [0, 1, 2].forEach(function (k) { a.later(300 + k * 500, function () { a.add('tjlptn2-mid-k-k' + k, ON); }); });
      }, wait: 4000 },
      { line: kgAt('尊敬語 ·', '行く・来る →'), say: 'When the <b>client</b> does something, raise it with 尊敬語: 来る → <b>いらっしゃる</b>. Mori-sama goes up.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['尊敬語', 'そんけいご', 'their action ↑']));
        a.text('tjlptn2-mid-k-bu', J(['森様は何時ごろ<mark>いらっしゃいます</mark>か。', 'もりさまはなんじごろいらっしゃいますか。', 'What time will Mori-sama be arriving?']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-tu');
        kgScene(a, 'mid', 'mid', 'mid');
        a.later(500, function () { kgScene(a, 'mid', 'mid', 'up'); });
      }, wait: 4000 },
      { line: kgAt('謙譲語 ·', '行く・来る →'), say: 'When <b>I</b> do something for the client, lower it with 謙譲語: 行く → <b>伺う</b>. Aoki goes down — the gap between us grows.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['謙譲語', 'けんじょうご', 'my action ↓']));
        a.text('tjlptn2-mid-k-bu', J(['明日の午後、私が御社に<mark>伺います</mark>。', 'あしたのごご、わたしがおんしゃにうかがいます。', 'I will visit your company tomorrow afternoon.']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-tu tjlptn2-mid-k-td');
        kgScene(a, 'mid', 'mid', 'up');
        a.later(500, function () { kgScene(a, 'down', 'mid', 'up'); });
      }, wait: 4200 },
      { line: kgAt('# 特別な動詞', '行く・来る →', 'いる →', '言う →', '見る →', '食べる →', 'する →'), say: 'The most common verbs have <b>special forms</b>. Learn them in pairs: up for them, down for me.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['特別な動詞', 'とくべつなどうし', 'special verbs']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-tb');
        KG_V.forEach(function (v, k) { a.later(300 + k * 300, function () { a.flash('tjlptn2-mid-k-v' + k + 'a tjlptn2-mid-k-v' + k + 'b'); }); });
      }, wait: 4600 },
      { line: kgAt('# 型', 'お / ご + ます形 + になる', 'お / ご + ます形 + する'), say: 'Other verbs use two patterns: <b>お〜になる</b> raises them, <b>お〜する / いたす</b> lowers me. Same verb, opposite direction.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['お〜になる · お〜する', '', 'the two patterns']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-pt');
      }, wait: 4400 },
      { line: kgAt('# ウチとソト', 'To a client'), say: 'On the phone to a client, my own manager is <b>ウチ</b>, inside my group: drop the title and さん, and use humble forms. 田村は … おります.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['ウチとソト', '', 'whose side are you on?']));
        a.text('tjlptn2-mid-k-bu', J(['申し訳ございません。<mark>田村</mark>はただいま席を外して<mark>おります</mark>。', 'もうしわけございません。たむらはただいませきをはずしております。', 'I’m sorry, Tamura is away from the desk at the moment.']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-bo tjlptn2-mid-k-tu tjlptn2-mid-k-td');
        kgScene(a, 'down', 'up', 'up', 250);
        a.later(600, function () { kgScene(a, 'down', 'down', 'up', 230); });
      }, wait: 4800 },
      { line: kgAt('# よくある間違い'), say: 'Two classic slips: a humble verb for the guest’s action, and <b>double keigo</b> — おっしゃる plus 〜られる.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['よくある間違い', 'よくあるまちがい', 'common slips']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-pr');
        a.flash('tjlptn2-mid-k-pr', 'shake');
      }, wait: 4400 },
      { line: kgAt('# 練習'), say: 'For each gap, ask whose action it is. The client’s → raise it. Mine → lower it.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['練習', 'れんしゅう', 'fill the gap']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-ch');
        gapsRun(a, 'tjlptn2-mid-k', KG_Q, 1000, 800);
      }, wait: 4800 },
      { line: kgAt('# 敬語', '# ウチとソト'), say: 'The whole system in one picture: the client up, my company — my manager too — down, and です・ます for everyone.', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['まとめ', 'まとめ', 'takeaway']));
        a.text('tjlptn2-mid-k-bu', J(['弊社の田村と私で、御社に伺います。', 'へいしゃのたむらとわたしで、おんしゃにうかがいます。', 'Tamura from our company and I will come to see you.']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-bo tjlptn2-mid-k-tu tjlptn2-mid-k-td tjlptn2-mid-k-moral');
        kgScene(a, 'down', 'down', 'up', 230);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-bakarika': {
      facts: [
        ['A ばかりか B も / まで', '“not only A, but even B”; B is bigger or more surprising, and can be good or bad news'],
        ['Connections', 'plain form + ばかりか; な-adj + な; noun directly (英語ばかりか)'],
        ['だけでなく · のみならず', 'same idea: だけでなく is everyday and works before requests; のみならず is formal and written'],
        ['どころか', 'rejects A and states the opposite or a much more extreme reality: 休むどころか、寝る時間もない']
      ],
      pitfalls: [
        'Putting the more surprising item in A instead of B.',
        'Using ばかりか before a request or order: use だけでなく.',
        'Reading どころか as “not only”: it means “far from it”.',
        'Forgetting な with な-adjectives: 便利ばかりか ✗.'
      ],
      uses: [
        'Complaints and reviews: 対応が遅いばかりか、説明もない.',
        'Reports and news: 国内のみならず、海外でも.',
        'N2 reading: ばかりか / どころか often mark where the writer escalates the argument.'
      ],
      interview: [
        { q: 'Why does 書類ばかりか、印鑑も持ってきてください sound wrong?', a: 'ばかりか describes facts with a sense of surprise and is not used before requests or orders; だけでなく is the neutral choice there.' },
        { q: 'What does 赤字どころか、過去最高の利益が出た mean?', a: 'Far from being in the red, the company made a record profit: どころか rejects A and states the opposite.' }
      ]
    },
    'n2-wakedewanai': {
      facts: [
        ['〜わけだ', 'a conclusion that follows from known facts: “no wonder”, “that means”'],
        ['〜わけではない', 'partial or soft denial: not always, not all, “it’s not that …”; often followed by が'],
        ['〜わけがない', 'strong denial from reasoning: impossible, no way (casual: わけない)'],
        ['〜わけにはいかない', 'can’t, because duty, common sense or other people forbid it; ないわけにはいかない = must'],
        ['Connections', 'plain form + わけ; な-adj + な; noun + の / である']
      ],
      pitfalls: [
        'Reading わけではない as a full “no”.',
        'Using わけがない for duty: 休むわけがない (impossible) ≠ 休むわけにはいかない (not allowed).',
        'Forgetting that ないわけにはいかない is a positive obligation (must do).'
      ],
      uses: [
        'Softening disagreement at work: 反対しているわけではありませんが、もう少し検討が必要です.',
        'Explaining duty: お客様をお待たせするわけにはいきません.',
        'N2 reading questions on the writer’s real opinion often hinge on わけではない.'
      ],
      interview: [
        { q: 'How is 反対しているわけではない different from 反対していない?', a: 'The first is a softer, partial denial — “it’s not that I oppose it” — and often hints at doubts; the second simply states “I don’t oppose it”.' },
        { q: 'What does 行かないわけにはいかない mean?', a: 'I have to go: not going is not an option, because of duty or social expectations.' }
      ]
    },
    'n2-nichigainai': {
      facts: [
        ['かもしれない', 'possibility; the speaker keeps both outcomes open'],
        ['だろう / でしょう', 'probability; でしょう is the polite form, also used in weather forecasts'],
        ['はずだ', 'expectation from logic, plans or facts you know; はずがない = it cannot be'],
        ['に違いない', 'a confident conclusion from clues; common in writing; N / な-adj drop だ'],
        ['に決まっている', 'spoken and emphatic: “of course”, often an opinion rather than evidence'],
        ['とは限らない', '“not necessarily”; often with 必ずしも or いつも']
      ],
      pitfalls: [
        'Adding だ before に違いない: 本当だに違いない ✗ → 本当に違いない ✓.',
        'Using に違いない for something you already know from a schedule (use はずだ).',
        'Using に決まっている in formal writing or with a client.'
      ],
      uses: [
        'Meetings: 先方はもう資料を確認しているはずです.',
        'Reports: 原因は設定の誤りであると考えられる.',
        'Reading: とは限らない often signals the writer’s caution against a common belief.'
      ],
      interview: [
        { q: 'When would you choose はずだ over に違いない?', a: 'When the conclusion comes from something I know — a plan, a rule, a timetable. に違いない is for a confident guess based on clues.' },
        { q: 'Why might 必ず成功するに決まっています worry an interviewer?', a: 'It sounds over-confident and emotional; 成功させる自信があります sounds more professional.' }
      ]
    },
    'n2-keigo-business': {
      facts: [
        ['尊敬語', 'raises the actions of the person you respect: いらっしゃる, おっしゃる, ご覧になる, お〜になる'],
        ['謙譲語', 'lowers the actions of you and your group: 伺う, 申す, 拝見する, お〜する / いたす'],
        ['丁寧語', 'です, ます, ございます: polite to the listener, used with both'],
        ['ウチ・ソト', 'with outsiders, your own company (boss included) is ウチ: 田村は席を外しております'],
        ['御社 · 弊社', '御社 = your company (spoken), 弊社 = our company; 貴社 is the written form of “your company”']
      ],
      pitfalls: [
        'Using a humble verb for the other person: いただいてください ✗ → 召し上がってください ✓.',
        'Double keigo: おっしゃられる, ご覧になられる.',
        'Calling your own manager 田村部長 or 田村さん to a client.',
        'Using お〜になる for your own actions (私がお送りになります ✗ → お送りします ✓).'
      ],
      uses: [
        'Phone calls and reception: 少々お待ちください, 担当の者が伺います.',
        'Emails: 資料を拝見しました, ご確認のほどよろしくお願いいたします.',
        'Visits: 本日はお時間をいただき、ありがとうございます.'
      ],
      interview: [
        { q: 'A client calls and asks for your manager, 田村部長, who is out. What do you say?', a: '申し訳ございません。田村はただいま外出しております。— no title, no さん, and the humble おります, because the manager is inside your group.' },
        { q: 'What is wrong with ご覧になられましたか?', a: 'It is double keigo: ご覧になる is already honorific, so ご覧になりましたか is correct.' }
      ]
    }
  });
})();

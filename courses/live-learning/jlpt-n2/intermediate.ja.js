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
    '# 〜ばかりか · A だけでなく B まで',
    'A ばかりか、B も / まで · 言いたいのは B',
    '',
    '# 接続 · 接続のしかた',
    'V・い形容詞 普通形 + ばかりか',
    'な形容詞 + な / N + ばかりか',
    '',
    '# 仲間 · 似た表現',
    '〜だけでなく · 〜だけでなく（中立的、日常的）',
    '〜のみならず · 〜だけでなく（改まった、書き言葉）',
    '〜どころか · A どころではない。実際は逆',
    '',
    '# 順番 · A は小さく、B は大きい',
    '# 注意 · ばかりか のあとに依頼や命令は来ない',
    '',
    '# 練習 · 空所を埋める'
  ];
  var bkAt = finder(bkCode, 'n2-bakarika');
  /* stair examples: A, B, full sentence [jp, kana, en], mood */
  var BK_X = {
    intro: { a: ['A', '', '予想どおりの部分'], b: ['B も / まで', '', 'より大きく意外な部分'], s: ['A ばかりか、B も / まで …', '', 'A だけでなく B まで'] },
    b1: { a: ['英語', 'えいご', '英語'], b: ['アラビア語まで話せる', 'アラビアごまではなせる', 'アラビア語まで話せる'],
      s: ['彼女は英語ばかりか、アラビア語まで話せる。', 'かのじょはえいごばかりか、アラビアごまではなせる。', '彼女は英語ばかりか、アラビア語まで話せる。'] },
    b2: { a: ['便利な', 'べんりな', '便利'], b: ['建物も美しい', 'たてものもうつくしい', '建物も美しい'],
      s: ['新しい駅は便利なばかりか、建物も美しい。', 'あたらしいえきはべんりなばかりか、たてものもうつくしい。', '新しい駅は便利なばかりか、建物も美しい。'] },
    b3: { a: ['挨拶をしない', 'あいさつをしない', 'だれにもあいさつしない'], b: ['客の質問も無視する', 'きゃくのしつもんもむしする', '客の質問まで無視する'],
      s: ['新しい店長は挨拶をしないばかりか、客の質問も無視する。', 'あたらしいてんちょうはあいさつをしないばかりか、きゃくのしつもんもむしする。', '新しい店長はだれにもあいさつしないばかりか、客の質問まで無視する。'], m: 'sad' }
  };
  ['b1', 'b2', 'b3'].forEach(function (k) { var x = BK_X[k]; if (x.s[0].indexOf(x.a[0] + 'ばかりか、' + x.b[0]) < 0) fail('n2-bakarika: example data'); });
  var BK_F = [['動詞', '話せる', '話せるばかりか'], ['い形容詞', '安い', '安いばかりか'], ['な形容詞', '便利', '便利なばかりか'], ['名詞', '英語', '英語ばかりか']];
  if (BK_F.some(function (f) { return f[2].indexOf(f[1]) !== 0; })) fail('n2-bakarika: form data');
  /* relatives on a register line: word, register, example [jp, kana, en], tone */
  var BK_R = [
    ['だけでなく', '日常的 · 中立的', ['この本は子どもだけでなく、大人にも人気がある。', 'このほんはこどもだけでなく、おとなにもにんきがある。', 'この本は子どもだけでなく、大人にも人気がある。'], 'green'],
    ['ばかりか', '書き言葉 · B が意外', ['彼女は英語ばかりか、アラビア語まで話せる。', 'かのじょはえいごばかりか、アラビアごまではなせる。', '彼女は英語ばかりか、アラビア語まで話せる。'], 'blue'],
    ['のみならず', '改まった · 報告書、ニュース', ['この問題は国内のみならず、海外でも注目されている。', 'このもんだいはこくないのみならず、かいがいでもちゅうもくされている。', 'この問題は国内のみならず、海外でも注目を集めている。'], 'purple']
  ];
  var BK_PR = [
    [['彼はアラビア語ばかりか、英語も話せる。', 'かれはアラビアごばかりか、えいごもはなせる。', '意外なものが先に来ている'],
      ['彼は英語ばかりか、アラビア語まで話せる。', 'かれはえいごばかりか、アラビアごまではなせる。', '意外なものが後に来ている'],
      'A < B: put the bigger, more surprising point in B'],
    [['書類ばかりか、印鑑も持ってきてください。', 'しょるいばかりか、いんかんももってきてください。', 'ばかりか のあとの依頼'],
      ['書類だけでなく、印鑑も持ってきてください。', 'しょるいだけでなく、いんかんももってきてください。', '依頼の前なら だけでなく でよい'],
      '依頼や命令 → だけでなく を使う']
  ];
  checkP(BK_PR, 'n2-bakarika');
  var BK_Q = [
    ['薬を飲んだが、熱は下がる', '、さらに上がってしまった。', 'どころか', '薬を飲んだが、熱は下がるどころか上がった。', '逆のことが起きた'],
    ['パスポート', '、写真も二枚持ってきてください。', 'だけでなく', 'パスポートだけでなく、写真も2枚お持ちください。', '依頼が続く'],
    ['この研究は国内', '、海外の学会でも高く評価された。', 'のみならず', 'この研究は国内のみならず、海外の学会でも評価された。', '改まった書き言葉']
  ];
  checkQ(BK_Q, 'n2-bakarika');
  var BK_ALL = ['tjlptn2-mid-b-st', 'tjlptn2-mid-b-s0', 'tjlptn2-mid-b-s1', 'tjlptn2-mid-b-a', 'tjlptn2-mid-b-b', 'tjlptn2-mid-b-up', 'tjlptn2-mid-b-se', 'tjlptn2-mid-b-fg',
    'tjlptn2-mid-b-tb', 'tjlptn2-mid-b-r0', 'tjlptn2-mid-b-r1', 'tjlptn2-mid-b-r2', 'tjlptn2-mid-b-ln', 'tjlptn2-mid-b-dk', 'tjlptn2-mid-b-pr', 'tjlptn2-mid-b-ch', 'tjlptn2-mid-b-moral'];
  var bkStairs = function (a, key, head) {
    var x = BK_X[key];
    a.text('tjlptn2-mid-b-st', J(head));
    a.text('tjlptn2-mid-b-a', '<div class="hd">A · ばかりか</div>' + J(x.a));
    a.text('tjlptn2-mid-b-b', '<div class="hd">B · も / まで</div>' + J(x.b));
    a.text('tjlptn2-mid-b-se', J(x.s));
    a.rm('tjlptn2-mid-b-w', 'drawn');
    paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-s0 tjlptn2-mid-b-s1 tjlptn2-mid-b-a tjlptn2-mid-b-b tjlptn2-mid-b-up tjlptn2-mid-b-se' + (x.m ? ' tjlptn2-mid-b-fg' : ''));
    mood(a, 'tjlptn2-mid-b-fg', x.m || null);
    a.later(400, function () { a.draw('tjlptn2-mid-b-w'); a.flash('tjlptn2-mid-b-b'); });
  };
  S.push({
    level: 'mid', id: 'n2-bakarika', title: 'A だけでなく B まで：〜ばかりか', pillar: '文法', file: 'n2-bakarika.md',
    tag: '<b>A ばかりか、B も / まで</b> は小さな点から大きな点へ上がります。仲間の だけでなく、のみならず と、逆転する どころか も見ましょう。',
    code: bkCode.join('\n'),
    html: strip('tjlptn2-mid-b-st') +
      I('tjlptn2-mid-b-s0', 40, 250, '', { w: 330, h: 30, cls: 'tjlptn2-mid-step hidden' }) +
      I('tjlptn2-mid-b-s1', 430, 180, '', { w: 330, h: 100, cls: 'tjlptn2-mid-step hidden' }) +
      I('tjlptn2-mid-b-a', 40, 150, '', { w: 330, h: 96, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-mid-b-b', 430, 74, '', { w: 330, h: 100, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-mid-b-up', 0, 0, svg(wire('tjlptn2-mid-b-w', 'M 372 196 C 404 196 400 124 428 124', {})), { w: 800, h: 450, cls: 'tjlptn2-mid-wire hidden' }) +
      I('tjlptn2-mid-b-se', 40, 300, '', { w: 720, cls: 'card gray tjlptn2-box hidden' }) +
      fig('tjlptn2-mid-b-fg', 20, 52, 'Ota', '常連客', 'red') +
      I('tjlptn2-mid-b-tb', 100, 70, '<div class="hd">接続のしかた</div><div class="tjlptn2-grid" style="grid-template-columns: 120px 1fr 1.4fr">' +
        '<div class="tjlptn2-th">品詞</div><div class="tjlptn2-th">元の形</div><div class="tjlptn2-th">+ ばかりか</div>' +
        BK_F.map(function (f, k) { return '<div>' + f[0] + '</div><div><b>' + f[1] + '</b></div><div class="tjlptn2-c blue" id="tjlptn2-mid-b-f' + k + '"><b>' + f[2] + '</b></div>'; }).join('') +
        '</div><div class="tjlptn2-note">B はたいてい<b>も</b>か<b>まで</b>で終わります。</div>', { w: 600, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-b-ln', 40, 64, '<div class="tjlptn2-mid-reg"><span>日常的</span><i></i><span>改まった</span></div>', { w: 720, cls: 'hidden' }) +
      BK_R.map(function (r, k) {
        return I('tjlptn2-mid-b-r' + k, 20 + k * 260, 104, '<div class="hd">' + r[0] + '</div><div class="tjlptn2-note" style="margin:0 0 4px">' + r[1] + '</div>' + J(r[2]),
          { w: 240, cls: 'card ' + r[3] + ' tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-mid-b-dk', 60, 70, '<div class="tjlptn2-mid-rev"><div class="card gray tjlptn2-box"><div class="hd">A · 予想されること</div>' + J(['<s>休む</s>', 'やすむ', '休む']) + '</div>' +
        '<div class="tjlptn2-mid-flip">どころか<small>とんでもない</small></div><div class="card red tjlptn2-box"><div class="hd">B · 逆のこと</div>' +
        J(['昼ご飯を食べる時間もなかった', 'ひるごはんをたべるじかんもなかった', '昼ご飯を食べる時間さえなかった']) + '</div></div>' +
        '<div class="tjlptn2-li" style="margin-top:12px">' + J(['休むどころか、昼ご飯を食べる時間もなかった。', 'やすむどころか、ひるごはんをたべるじかんもなかった。', '休むどころか、昼ご飯を食べる時間さえなかった。']) + '</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-b-pr', 20, 66, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(BK_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-b-ch', 40, 66, '<div class="hd">空所を埋める · どころか、だけでなく、のみならず のどれが合う？</div>' + gaps('tjlptn2-mid-b', BK_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-b-moral', 'ばかりか は大きな B へ上がる · どころか は逆へひっくり返す'),
    steps: [
      { line: bkAt('# 〜ばかりか', 'A ばかりか'), say: '二段の階段を思い浮かべましょう。<b>A</b> は予想される点、も や まで の付いた <b>B</b> はより大きく意外な点です。', run: function (a) {
        bkStairs(a, 'intro', ['〜ばかりか', 'ばかりか', 'A だけでなく B まで']);
      }, wait: 3800 },
      { line: bkAt('A ばかりか', 'な形容詞 + な'), say: '英語は予想どおり、アラビア語は意外。だからアラビア語は<b>まで</b>と一緒に上の段に来ます。', run: function (a) {
        bkStairs(a, 'b1', ['〜ばかりか', 'ばかりか', '英語 … アラビア語まで']);
      }, wait: 4000 },
      { line: bkAt('A ばかりか', 'な形容詞 + な'), say: 'よい知らせにも使えます。な形容詞は<b>な</b>を残します：便利<b>な</b>ばかりか。', run: function (a) {
        bkStairs(a, 'b2', ['〜ばかりか', 'ばかりか', 'よい知らせ、上がっていく']);
      }, wait: 3800 },
      { line: bkAt('A ばかりか'), say: '…そしてとてもよくあるのが、さらに悪くなる悪い知らせです：店長はあいさつしないばかりか、質問まで無視する。', run: function (a) {
        bkStairs(a, 'b3', ['〜ばかりか', 'ばかりか', '悪い知らせ、さらに悪く']);
      }, wait: 4000 },
      { line: bkAt('# 接続', 'V・い形容詞', 'な形容詞 + な'), say: '普通形はそのままつなぎ、な形容詞は な を残し、名詞もそのままつなぎます：英語ばかりか。', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['接続', 'せつぞく', '接続のしかた']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-tb');
        BK_F.forEach(function (f, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-b-f' + k); }); });
      }, wait: 4000 },
      { line: bkAt('# 仲間', '〜だけでなく', '〜のみならず'), say: '意味は同じで改まり度が違います：<b>だけでなく</b>は日常的、<b>のみならず</b>は報告書やニュースの言葉です。', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['仲間', 'なかま', '改まり度の線上の仲間']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-ln tjlptn2-mid-b-r0 tjlptn2-mid-b-r1 tjlptn2-mid-b-r2');
        a.rm('tjlptn2-mid-b-r0 tjlptn2-mid-b-r1 tjlptn2-mid-b-r2', ON);
        [0, 1, 2].forEach(function (k) { a.later(300 + k * 600, function () { a.add('tjlptn2-mid-b-r' + k, ON); }); });
      }, wait: 4600 },
      { line: bkAt('〜どころか'), say: '<b>どころか</b>は違います。A を否定し、<b>逆</b>が本当だと言います。休むどころか、食べる時間さえなかった。', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['〜どころか', 'どころか', 'A どころか']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-dk');
      }, wait: 4400 },
      { line: bkAt('# 順番', '# 注意'), say: '落とし穴は二つ：順番は<b>小 → 大</b>を守ること。そして依頼の前では ばかりか ではなく だけでなく を使うこと。', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['注意', 'ちゅうい', '二つの落とし穴']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-pr');
        a.flash('tjlptn2-mid-b-pr', 'shake');
      }, wait: 4400 },
      { line: bkAt('# 練習'), say: 'いちばん合うものを選びましょう：逆転、依頼、改まった報告。', run: function (a) {
        a.text('tjlptn2-mid-b-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, BK_ALL, 'tjlptn2-mid-b-st tjlptn2-mid-b-ch');
        gapsRun(a, 'tjlptn2-mid-b', BK_Q, 1000, 800, function () { a.show('tjlptn2-mid-b-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 2. わけ ======================= */
  var wkCode = [
    '# わけ · 発言の裏にある理屈',
    '〜わけだ · だから〜なのだ、当然そうなる',
    '〜わけではない · いつも〜というわけではない。部分的な否定',
    '〜わけがない · 〜はずがない。強い否定',
    '〜わけにはいかない · できない。義務やほかの人がそれを許さない',
    '',
    '# 接続 · 接続のしかた',
    '普通形 + わけ (な形容詞 + な · N + の / である)',
    '',
    '# 強さ · 否定の強さは？',
    'わけではない < ない < わけがない',
    '',
    '# 注意 · わけがない ≠ わけにはいかない',
    '',
    '# 練習 · 空所を埋める'
  ];
  var wkAt = finder(wkCode, 'n2-wakedewanai');
  /* the four わけ forms: word, gloss, tone */
  var WK_W = [['わけだ', '当然そうなる', 'green'], ['わけではない', '部分的な否定', 'blue'], ['わけがない', 'ありえない', 'red'], ['わけにはいかない', 'できない（義務）', 'amber']];
  /* strength of “no” on the meter (0–100): label, value */
  var WK_M = [['わけではない', 15], ['〜ない', 55], ['わけがない', 95]];
  if (WK_M.some(function (m, k) { return k && m[1] <= WK_M[k - 1][1]; })) fail('n2-wakedewanai: meter data');
  var WK_X = {
    w3: ['肉が嫌いなわけではないが、最近はあまり食べない。', 'にくがきらいなわけではないが、さいきんはあまりたべない。', '肉が嫌いなわけではないが、最近はあまり食べない。'],
    w4: ['あれだけ練習したチームが、初戦で負けるわけがない。', 'あれだけれんしゅうしたチームが、しょせんでまけるわけがない。', 'あんなに練習したチームが一回戦で負けるわけがない。'],
    w5: ['明日が締め切りなので、今日は早く帰るわけにはいかない。', 'あしたがしめきりなので、きょうははやくかえるわけにはいかない。', '締め切りは明日なので、今日は早く帰るわけにはいかない。']
  };
  var WK_G = [1, 1, 1, 0, 0]; /* who agrees: 1 = yes */
  if (WK_G.length !== 5 || WK_G.reduce(function (s, v) { return s + v; }, 0) !== 3) fail('n2-wakedewanai: group data');
  var WK_F = [['動詞', '負ける', '負けるわけがない'], ['い形容詞', '高い', '高いわけではない'], ['な形容詞', '嫌い', '嫌いなわけではない'], ['名詞', '本当', '本当のわけがない']];
  if (WK_F.some(function (f) { return f[2].indexOf(f[1]) !== 0; })) fail('n2-wakedewanai: form data');
  var WK_PR = [
    [['締め切りは明日なので、今日は帰るわけがない。', 'しめきりはあしたなので、きょうはかえるわけがない。', '帰ることが不可能だと事実として言っている'],
      ['締め切りは明日なので、今日は帰るわけにはいかない。', 'しめきりはあしたなので、きょうはかえるわけにはいかない。', '帰れない。義務がそれを許さない'],
      'わけがない = 不可能 · わけにはいかない = 義務や人の関係で許されない'],
    [['全員が賛成しているわけではない。', 'ぜんいんがさんせいしているわけではない。', '読み方：「だれも賛成していない。」'],
      ['全員が賛成しているわけではない。', 'ぜんいんがさんせいしているわけではない。', '読み方：「全員が賛成しているわけではない。賛成の人もいる。」'],
      'わけではない は一部だけを否定する：全部ではない、いつもではない']
  ];
  checkP(WK_PR, 'n2-wakedewanai');
  var WK_Q = [
    ['十年も日本に住んでいるのだから、日本語が上手な', '。', 'わけだ', '彼女は日本に10年住んでいるのだから、日本語が上手なわけだ。', '当然そうなる'],
    ['お金があれば必ず幸せになれる', '。', 'わけではない', 'お金があれば幸せになれるというわけではない。', '部分的な否定'],
    ['お客様の個人情報を、友人に話す', '。', 'わけにはいかない', '客の個人情報を友だちに話すわけにはいかない。', '義務があってできない']
  ];
  checkQ(WK_Q, 'n2-wakedewanai');
  var WK_ALL = ['tjlptn2-mid-w-st', 'tjlptn2-mid-w-ch4', 'tjlptn2-mid-w-cl', 'tjlptn2-mid-w-ar', 'tjlptn2-mid-w-co', 'tjlptn2-mid-w-gr', 'tjlptn2-mid-w-me', 'tjlptn2-mid-w-pt',
    'tjlptn2-mid-w-se', 'tjlptn2-mid-w-fg', 'tjlptn2-mid-w-dl', 'tjlptn2-mid-w-tb', 'tjlptn2-mid-w-pr', 'tjlptn2-mid-w-ch', 'tjlptn2-mid-w-moral'];
  var wkPick = function (a, k) { WK_W.forEach(function (w, j) { a.rm('tjlptn2-mid-w-c' + j, ON + ' ' + DIM); if (k >= 0) a.add('tjlptn2-mid-w-c' + j, j === k ? ON : DIM); }); };
  var wkMeter = function (a, v) { a.move('tjlptn2-mid-w-pt', 80 + Math.round(v * 6.4) - 9, 158); };
  S.push({
    level: 'mid', id: 'n2-wakedewanai', title: 'わけの理屈：〜わけではない・〜わけがない・〜わけにはいかない', pillar: '理屈', file: 'n2-wake.md',
    tag: '<b>わけ</b>（理由、理屈）の四つの使い方：当然そうなる、<b>部分的な</b>否定、<b>強い</b>否定、そして義務のための「できない」。',
    code: wkCode.join('\n'),
    html: strip('tjlptn2-mid-w-st') +
      I('tjlptn2-mid-w-ch4', 40, 62, '<div class="tjlptn2-chips">' + WK_W.map(function (w, k) {
        return '<span class="chip ' + w[2] + '" id="tjlptn2-mid-w-c' + k + '"><b>' + w[0] + '</b> ' + w[1] + '</span>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('tjlptn2-mid-w-cl', 50, 112, '<div class="hd">今知った事実</div>' + J(['三年もフランスに住んでいた', 'さんねんもフランスにすんでいた', '彼女はフランスに3年住んでいた']), { w: 300, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-ar', 360, 140, '→', { w: 60, cls: 'tjlptn2-mid-arrow hidden' }) +
      I('tjlptn2-mid-w-co', 430, 112, '<div class="hd">だから当然 · わけだ</div>' + J(['フランス語が上手な<mark>わけだ</mark>', 'フランスごがじょうずなわけだ', 'フランス語が上手なわけだ']), { w: 320, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-gr', 60, 112, '<div class="hd">社員全員が賛成している<mark>わけではない</mark></div><div class="tjlptn2-mid-group">' +
        WK_G.map(function (g, k) { return '<span class="tjlptn2-mid-dot ' + (g ? 'green' : 'red') + '" id="tjlptn2-mid-w-g' + k + '">' + (g ? '賛成' : '反対') + '</span>'; }).join('') +
        '</div><div class="tjlptn2-note">全社員が賛成しているわけではありません。賛成は<b>5人中3人</b>。だれも賛成していないという意味ではありません。</div>', { w: 680, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-me', 60, 116, '<div class="tjlptn2-mid-ends"><span>弱い否定</span><span>強い否定</span></div><div class="tjlptn2-mid-track"></div><div class="tjlptn2-mid-ticks">' + WK_M.map(function (m) {
        return '<span style="left:' + (20 + Math.round(m[1] * 6.4)) + 'px">' + m[0] + '</span>';
      }).join('') + '</div>', { w: 680, cls: 'tjlptn2-mid-meter hidden' }) +
      I('tjlptn2-mid-w-pt', 71, 158, '', { w: 18, cls: 'tjlptn2-mid-ptr hidden' }) +
      I('tjlptn2-mid-w-se', 60, 290, '', { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      fig('tjlptn2-mid-w-fg', 110, 130, 'Aoki', '営業チーム', 'amber') +
      I('tjlptn2-mid-w-dl', 300, 120, '<div class="hd">締め切り · 締め切り</div><b class="tjlptn2-mid-big">明日 9:00</b><div class="tjlptn2-note" style="margin-top:2px">チームは報告書を頼りにしています。</div>', { w: 300, cls: 'card red tjlptn2-box hidden' }) +
      I('tjlptn2-mid-w-tb', 100, 70, '<div class="hd">接続のしかた</div><div class="tjlptn2-grid" style="grid-template-columns: 120px 1fr 1.6fr">' +
        WK_F.map(function (f, k) { return '<div>' + f[0] + '</div><div><b>' + f[1] + '</b></div><div class="tjlptn2-c blue" id="tjlptn2-mid-w-f' + k + '"><b>' + f[2] + '</b></div>'; }).join('') +
        '</div><div class="tjlptn2-note">な形容詞は<b>な</b>を残し、名詞は<b>の</b>か<b>である</b>を取ります。</div>', { w: 600, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-w-pr', 20, 66, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(WK_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-w-ch', 40, 66, '<div class="hd">空所を埋める · どの わけ？</div>' + gaps('tjlptn2-mid-w', WK_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-w-moral', 'ではない = いつもではない · がない = ありえない · にはいかない = できない（義務）'),
    steps: [
      { line: wkAt('# わけ'), say: '<b>わけ</b>は「理由、理屈」という意味です。これをもとにした四つの文型がN2では何度も出てきます。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['わけ', 'わけ', '理由、理屈']));
        wkPick(a, -1);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4');
        WK_W.forEach(function (w, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-w-c' + k); }); });
      }, wait: 3600 },
      { line: wkAt('〜わけだ'), say: '<b>わけだ</b>は今知った事実から結論を出します：「フランスに3年？ フランス語が上手なわけだ。」', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけだ', 'わけだ', 'だからなのか']));
        a.text('tjlptn2-mid-w-se', J(['三年もフランスに住んでいたのか。フランス語が上手なわけだ。', 'さんねんもフランスにすんでいたのか。フランスごがじょうずなわけだ。', 'フランスに3年住んでいたの？ どうりでフランス語が上手なわけだ。']));
        wkPick(a, 0);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-cl tjlptn2-mid-w-ar tjlptn2-mid-w-co tjlptn2-mid-w-se');
        a.flash('tjlptn2-mid-w-co');
      }, wait: 4200 },
      { line: wkAt('〜わけではない'), say: '<b>わけではない</b>は考えの<b>一部</b>だけを否定します。「全社員が賛成しているわけではない」。3人は賛成、2人は反対です。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけではない', 'わけではない', '部分的な否定']));
        wkPick(a, 1);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-gr');
        WK_G.forEach(function (g, k) { a.rm('tjlptn2-mid-w-g' + k, ON); a.later(300 + k * 250, function () { a.add('tjlptn2-mid-w-g' + k, ON); }); });
      }, wait: 4200 },
      { line: wkAt('〜わけではない', '# 強さ', 'わけではない <'), say: '否定をやわらげることもできます：「肉が嫌いなわけではない…」。メーターの低い位置の<b>弱い</b>否定です。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけではない', 'わけではない', '弱い否定']));
        a.text('tjlptn2-mid-w-se', J(WK_X.w3));
        wkPick(a, 1); wkMeter(a, WK_M[0][1]);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-me tjlptn2-mid-w-pt tjlptn2-mid-w-se');
      }, wait: 4200 },
      { line: wkAt('〜わけがない', 'わけではない <'), say: '<b>わけがない</b>はいちばん強い否定です：「あのチームが負けるわけがない。」針が端まで跳ね上がります。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけがない', 'わけがない', 'ありえない']));
        a.text('tjlptn2-mid-w-se', J(WK_X.w4));
        wkPick(a, 2); wkMeter(a, WK_M[0][1]);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-me tjlptn2-mid-w-pt tjlptn2-mid-w-se');
        a.later(500, function () { wkMeter(a, WK_M[2][1]); });
      }, wait: 4200 },
      { line: wkAt('〜わけにはいかない'), say: '<b>わけにはいかない</b>：できなくはないが、義務やほかの人がそれを許さない。報告書は明日が締め切りなので、早く帰るという選択肢はありません。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['〜わけにはいかない', 'わけにはいかない', '義務のためにできない']));
        a.text('tjlptn2-mid-w-se', J(WK_X.w5));
        wkPick(a, 3);
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch4 tjlptn2-mid-w-fg tjlptn2-mid-w-dl tjlptn2-mid-w-se');
        mood(a, 'tjlptn2-mid-w-fg', 'sad');
      }, wait: 4600 },
      { line: wkAt('# 接続', '普通形 + わけ'), say: 'わけ は名詞なので名詞と同じようにつなぎます：普通形、な形容詞 + <b>な</b>、名詞 + <b>の</b>。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['接続', 'せつぞく', '接続のしかた']));
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-tb');
        WK_F.forEach(function (f, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-w-f' + k); }); });
      }, wait: 4000 },
      { line: wkAt('# 注意'), say: '入れ替えないこと：<b>わけがない</b>は不可能だと言い、<b>わけにはいかない</b>は許されないと言います。そして わけではない は決して全面的な否定ではありません。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['注意', 'ちゅうい', '二つの落とし穴']));
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-pr');
        a.flash('tjlptn2-mid-w-pr', 'shake');
      }, wait: 4600 },
      { line: wkAt('# 練習'), say: 'わけ を選びましょう：結論、部分的な否定、そして義務。', run: function (a) {
        a.text('tjlptn2-mid-w-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, WK_ALL, 'tjlptn2-mid-w-st tjlptn2-mid-w-ch');
        gapsRun(a, 'tjlptn2-mid-w', WK_Q, 1000, 800, function () { a.show('tjlptn2-mid-w-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 3. 確信度 · how sure ======================= */
  var nsCode = [
    '# 確信度 · どのくらい確かか',
    '〜かもしれない · 〜かもしれない',
    '〜だろう · たぶん',
    '〜はずだ · 〜のはず（理屈、予定、事実から）',
    '〜に違いない · きっと〜だ（手がかりから確信。書き言葉）',
    '〜に決まっている · 当然だ！（話し言葉。強い意見）',
    '',
    '# 接続 · 接続のしかた',
    '普通形 + に違いない (N・な形容詞は だ なし)',
    '',
    '# 証拠 → 結論 · 手がかり → 結論',
    '# はず と に違いない',
    'はず：予定を知っている · に違いない：手がかりを読む',
    '',
    '# 〜とは限らない · 必ずしも〜ではない',
    '',
    '# 練習 · 空所を埋める'
  ];
  var nsAt = finder(nsCode, 'n2-nichigainai');
  /* the certainty scale: word, value 0-100, tone */
  var NS_M = [['かもしれない', 20, 'gray'], ['だろう', 42, 'blue'], ['はずだ', 62, 'green'], ['に違いない', 80, 'purple'], ['に決まっている', 100, 'red']];
  if (NS_M.some(function (m, k) { return k && m[1] <= NS_M[k - 1][1]; })) fail('n2-nichigainai: scale data');
  var NS_CL = [['玄関にぬれた傘がある', 'げんかんにぬれたかさがある', 'ドアのそばのぬれた傘'], ['床に足あとが残っている', 'ゆかにあしあとがのこっている', '床の足あと'], ['兄の靴が玄関にある', 'あにのくつがげんかんにある', '兄の靴がドアのそばにある']];
  var NS_PR = [
    [['会議は三時に始まるに違いない。', 'かいぎはさんじにはじまるにちがいない。', '予定をもう知っている'],
      ['会議は三時に始まるはずだ。', 'かいぎはさんじにはじまるはずだ。', '予定から → はずだ'],
      '知っている予定や理屈 → はずだ · 手がかりからの推測 → に違いない'],
    [['この結果は正しいに決まっている。', 'このけっかはただしいにきまっている。', '報告書で、押しつけがましい話し言葉'],
      ['この結果は正しいと考えられる。', 'このけっかはただしいとかんがえられる。', '中立的な書き言葉の結論'],
      'に決まっている は会話用。報告書では 〜と考えられる や 〜に違いない が好まれる']
  ];
  checkP(NS_PR, 'n2-nichigainai');
  var NS_Q = [
    ['この時間なら、彼はもう家に着いている', '。電話してみよう。', 'はずだ', 'この時間なら、彼はもう家にいるはずだ。電話してみよう。', '理屈と時刻表から'],
    ['部屋の電気が全部消えている。みんなもう寝た', '。', 'に違いない', '電気が全部消えている。みんなもう寝たに違いない。', '手がかりからの推測'],
    ['値段が高い薬がよく効く', '。', 'とは限らない', '高い薬がよく効くとは限らない。', '必ずしも〜ではない']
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
    level: 'mid', id: 'n2-nichigainai', title: 'どのくらい確か？ 〜に違いない とその仲間', pillar: '理屈', file: 'n2-certainty.md',
    tag: '<b>かもしれない</b>から<b>に違いない</b>までの確信度のものさし。手がかりから推測し、予定から理屈で考え、<b>とは限らない</b>で「必ずしも〜ではない」と言います。',
    code: nsCode.join('\n'),
    html: strip('tjlptn2-mid-n-st') +
      I('tjlptn2-mid-n-me', 60, 62, '<div class="tjlptn2-mid-scale">' + NS_M.map(function (m, k) {
        return '<span class="chip ' + m[2] + '" id="tjlptn2-mid-n-m' + k + '" style="left:' + (20 + Math.round(m[1] * 6)) + 'px">' + m[0] + '</span>';
      }).join('') + '</div><div class="tjlptn2-mid-track"></div>', { w: 680, cls: 'tjlptn2-mid-meter hidden' }) +
      I('tjlptn2-mid-n-pt', 71, 94, '', { w: 18, cls: 'tjlptn2-mid-ptr hidden' }) +
      I('tjlptn2-mid-n-se', 60, 176, '', { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-se2', 60, 276, '', { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-pl', 60, 166, '<div class="hd">知っていること：予定</div><div class="tjlptn2-mid-plan"><span>昨日 · 発送<small>昨日送った</small></span><i>→</i><span>一日で届く<small>一日かかる</small></span><i>→</i><span class="green">今日 · 到着<small>今日届く</small></span></div>', { w: 680, cls: 'card green tjlptn2-box hidden' }) +
      NS_CL.map(function (c, k) { return I('tjlptn2-mid-n-k' + k, 40 + k * 245, 166, '<div class="hd">手がかり ' + (k + 1) + '</div>' + J(c), { w: 230, cls: 'card amber tjlptn2-box hidden' }); }).join('') +
      I('tjlptn2-mid-n-co', 120, 296, '', { w: 560, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-tb', 100, 176, '<div class="hd">名詞とな形容詞は だ を落とす</div>' +
        '<div class="tjlptn2-pair" style="margin-top:0"><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(['犯人はあの男<mark>に違いない</mark>。', 'はんにんはあのおとこにちがいない。', '犯人はあの男に違いない。']) + '</div>' +
        '<div class="tjlptn2-li tjlptn2-no">✗ ' + J(['犯人はあの男<mark>だ</mark>に違いない。', 'はんにんはあのおとこだにちがいない。', 'に違いない の前に だ は付かない']) + '</div></div>', { w: 600, cls: 'card gray hidden' }) +
      fig('tjlptn2-mid-n-fa', 80, 300, 'Kenta', '友だち', 'blue') +
      fig('tjlptn2-mid-n-fb', 660, 300, 'Yui', '友だち', 'green') +
      bub('tjlptn2-mid-n-bu', 170, 190, 470, 'bl', 'red') +
      I('tjlptn2-mid-n-lim', 60, 176, '<div class="hd">有名な店がおいしいとは限らない</div><div class="tjlptn2-mid-shops">' +
        [['A店', '有名', '✓', 'green'], ['B店', '有名', '✗', 'red'], ['C店', '有名', '✓', 'green']].map(function (s) {
          return '<span class="tjlptn2-mid-shop ' + s[3] + '"><b>' + s[0] + '</b><small>' + s[1] + '</small><i>' + s[2] + '</i></span>';
        }).join('') + '</div>' + J(['', 'ゆうめいなみせがおいしいとはかぎらない。', '有名なレストランがおいしいとは限らない。たいていはそうでも、いつもではない。']), { w: 680, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-mid-n-pr', 20, 66, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(NS_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-n-ch', 40, 66, '<div class="hd">空所を埋める · どのくらい確か、そしてなぜ？</div>' + gaps('tjlptn2-mid-n', NS_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-n-moral', '「どうして知っている？」と考える。予定 → はず、手がかり → に違いない'),
    steps: [
      { line: nsAt('# 確信度'), say: '日本語には「どのくらい確かか」を表すものさしがあります。それぞれの言葉が違う高さにあります。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['確信度', 'かくしんど', 'どのくらい確か？']));
        paint(a, NS_ALL, NS_BASE);
        nsAtM(a, 0);
        NS_M.forEach(function (m, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-mid-n-m' + k); }); });
      }, wait: 3800 },
      { line: nsAt('〜かもしれない', '〜だろう'), say: '<b>かもしれない</b>は両方の可能性を残します。<b>だろう</b>は一方に傾きます：たぶん。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['かもしれない · だろう', '', 'かもしれない · たぶん']));
        a.text('tjlptn2-mid-n-se', J(['午後から雨が降る<mark>かもしれない</mark>。', 'ごごからあめがふるかもしれない。', '午後から雨が降るかもしれない。']));
        a.text('tjlptn2-mid-n-se2', J(['週末の道は混む<mark>だろう</mark>。', 'しゅうまつのみちはこむだろう。', '今週末は道が混むだろう。']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-se tjlptn2-mid-n-se2');
        nsAtM(a, 0); a.later(900, function () { nsAtM(a, 1); });
      }, wait: 4000 },
      { line: nsAt('〜はずだ'), say: '<b>はずだ</b>は<b>知っていること</b>から考えます：予定、決まり、時刻表。昨日送って、一日で届くのだから、今日届くはずです。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜はずだ', 'はずだ', '理屈から〜のはず']));
        a.text('tjlptn2-mid-n-se2', J(['荷物は昨日送ったので、今日届く<mark>はずだ</mark>。', 'にもつはきのうおくったので、きょうとどくはずだ。', '昨日小包を送ったから、今日届くはずだ。']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-pl tjlptn2-mid-n-se2');
        nsAtM(a, 2);
      }, wait: 4200 },
      { line: nsAt('〜に違いない', '# 証拠 → 結論'), say: '<b>に違いない</b>は<b>手がかり</b>から組み立てた自信のある推測です：ぬれた傘、足あと、兄の靴…兄は帰ってきたに違いない。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜に違いない', 'にちがいない', '手がかりから〜に違いない']));
        a.text('tjlptn2-mid-n-co', '<div class="hd">結論</div>' + J(['兄が帰ってきた<mark>に違いない</mark>。', 'あにがかえってきたにちがいない。', '兄が帰ってきたに違いない。']));
        paint(a, NS_ALL, NS_BASE);
        nsAtM(a, 2);
        NS_CL.forEach(function (c, k) { a.later(300 + k * 500, function () { a.show('tjlptn2-mid-n-k' + k); }); });
        a.later(300 + NS_CL.length * 500, function () { a.show('tjlptn2-mid-n-co'); nsAtM(a, 3); });
      }, wait: 4800 },
      { line: nsAt('# 接続', '普通形 + に違いない'), say: '普通形はそのままつなぎますが、名詞とな形容詞は<b>だ を落とします</b>：あの男に違いない、暇に違いない。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['接続', 'せつぞく', '接続のしかた']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-tb');
        nsAtM(a, 3);
      }, wait: 4000 },
      { line: nsAt('〜に決まっている'), say: '<b>に決まっている</b>は話し言葉で押しが強い言い方です：「当然でしょ！」友だちは言いますが、報告書では使いません。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜に決まっている', 'にきまっている', '当然だ！（話し言葉）']));
        a.text('tjlptn2-mid-n-bu', J(['そんなうまい話、うそに決まっているよ。', 'そんなうまいはなし、うそにきまっているよ。', 'そんなにうまい話？ うそに決まっている。']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-fa tjlptn2-mid-n-fb tjlptn2-mid-n-bu');
        mood(a, 'tjlptn2-mid-n-fa', 'sad'); mood(a, 'tjlptn2-mid-n-fb', null);
        nsAtM(a, 4);
      }, wait: 4000 },
      { line: nsAt('# 〜とは限らない'), say: '<b>とは限らない</b> =「必ずしも〜ではない」：たいていはそうでも、いつもではない。有名な店はたいていおいしいが、全部ではありません。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['〜とは限らない', 'とはかぎらない', '必ずしも〜ではない']));
        paint(a, NS_ALL, NS_BASE + ' tjlptn2-mid-n-lim');
        nsAtM(a, 1);
      }, wait: 4200 },
      { line: nsAt('# はず と に違いない', 'はず：予定'), say: '<b>どうして知っているか</b>を確かめましょう。わかっている予定なら はずだ。報告書では に決まっている ではなく、中立的な 〜と考えられる が必要です。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['注意', 'ちゅうい', '二つの落とし穴']));
        paint(a, NS_ALL, 'tjlptn2-mid-n-st tjlptn2-mid-n-pr');
        a.flash('tjlptn2-mid-n-pr', 'shake');
      }, wait: 4600 },
      { line: nsAt('# 練習'), say: '空所ごとに考えましょう：予定か、手がかりか、「いつもではない」か。', run: function (a) {
        a.text('tjlptn2-mid-n-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, NS_ALL, 'tjlptn2-mid-n-st tjlptn2-mid-n-ch');
        gapsRun(a, 'tjlptn2-mid-n', NS_Q, 1000, 800, function () { a.show('tjlptn2-mid-n-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 4. Business keigo ======================= */
  var kgCode = [
    '# 敬語 · 三種類のていねいな言葉',
    '尊敬語 · 相手の動作を高める',
    '謙譲語 · 自分側の動作を低める',
    '丁寧語 · だれにでも です・ます',
    '',
    '# 特別な動詞 · 特別な動詞',
    '行く・来る → いらっしゃる / 参る・伺う',
    'いる → いらっしゃる / おる',
    '言う → おっしゃる / 申す・申し上げる',
    '見る → ご覧になる / 拝見する',
    '食べる → 召し上がる / いただく',
    'する → なさる / いたす',
    '',
    '# 型 · 型',
    'お / ご + ます形 + になる → 尊敬語',
    'お / ご + ます形 + する(いたす) → 謙譲語',
    '',
    '# ウチとソト · ウチとソト',
    '取引先に対しては自分の上司もウチ：尊敬語も さん も付けない',
    '',
    '# よくある間違い · よくある間違い',
    '',
    '# 練習 · 空所を埋める'
  ];
  var kgAt = finder(kgCode, 'n2-keigo-business');
  /* the three kinds: word, reading, what it does, example, tone */
  var KG_K = [
    ['尊敬語', 'そんけいご', '相手の動作を高める', 'いらっしゃる · おっしゃる', 'purple'],
    ['謙譲語', 'けんじょうご', '自分側の動作を低める', '伺う · 申す · 拝見する', 'blue'],
    ['丁寧語', 'ていねいご', '聞き手にていねい', 'です · ます · ございます', 'green']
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
    [['どうぞ、いただいてください。', 'どうぞ、いただいてください。', 'いただく は食べる人を低める。それはお客様！'],
      ['どうぞ、召し上がってください。', 'どうぞ、めしあがってください。', '召し上がる はお客様を高める'],
      '相手の動作に謙譲語の動詞を決して使わない'],
    [['森様がおっしゃられたとおりです。', 'もりさまがおっしゃられたとおりです。', '二重敬語：おっしゃる + られる'],
      ['森様がおっしゃったとおりです。', 'もりさまがおっしゃったとおりです。', 'おっしゃる はすでに尊敬語'],
      '敬語は一重で十分：特別な動詞にさらに 〜られる を付けない']
  ];
  checkP(KG_PR, 'n2-keigo-business');
  var KG_Q = [
    ['こちらの資料を', 'ください。', 'ご覧', 'こちらの資料をご覧ください。', '見る の尊敬語'],
    ['明日の午前中に、私がそちらへ', '。', '伺います', '明日の午前中に御社へ伺います。', '行く の謙譲語'],
    ['先ほど森様が', 'とおり、来週から始めます。', 'おっしゃった', '先ほど森様がおっしゃったとおり、来週から始めます。', '言う の尊敬語']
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
    level: 'mid', id: 'n2-keigo-business', title: 'ビジネス敬語：高める言葉と低める言葉', pillar: '敬語', file: 'n2-keigo.md',
    tag: '<b>尊敬語</b>は相手を高め、<b>謙譲語</b>は自分側を低めます。特別な動詞、お〜になる / お〜する の型、そしてウチ・ソトのルールを学びます。',
    code: kgCode.join('\n'),
    html: strip('tjlptn2-mid-k-st') +
      KG_K.map(function (k, j) {
        return I('tjlptn2-mid-k-k' + j, 20 + j * 260, 80, '<div class="hd">' + k[0] + '</div>' + J([k[3], k[1], k[2]]), { w: 240, cls: 'card ' + k[4] + ' tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-mid-k-zu', 20, 62, '<span>ウチ · 自分の会社</span><b>ミナト物流</b>', { w: 370, h: 228, cls: 'tjlptn2-mid-zone blue hidden' }) +
      I('tjlptn2-mid-k-zs', 410, 62, '<span>ソト · 取引先</span><b>北星商事</b>', { w: 370, h: 228, cls: 'tjlptn2-mid-zone purple hidden' }) +
      fig('tjlptn2-mid-k-me', 90, 158, 'Aoki', '私 · 営業', 'blue') +
      fig('tjlptn2-mid-k-bo', 250, 158, 'Tamura', '私の上司', 'blue') +
      fig('tjlptn2-mid-k-cl', 600, 158, 'Mori-sama', '取引先', 'purple') +
      I('tjlptn2-mid-k-tu', 680, 120, '↑ 尊敬語', { w: 86, cls: 'tjlptn2-tag purple hidden' }) +
      I('tjlptn2-mid-k-td', 30, 110, '↓ 謙譲語', { w: 86, cls: 'tjlptn2-tag blue hidden' }) +
      I('tjlptn2-mid-k-bu', 40, 304, '', { w: 720, cls: 'tjlptn2-bub tjlptn2-mid-say gray hidden' }) +
      I('tjlptn2-mid-k-tb', 60, 62, '<div class="hd">特別な動詞 · ペアで覚える</div><div class="tjlptn2-grid" style="grid-template-columns: 130px 1fr 1fr">' +
        '<div class="tjlptn2-th">普通</div><div class="tjlptn2-th">尊敬語 · 相手 ↑</div><div class="tjlptn2-th">謙譲語 · 自分 ↓</div>' +
        KG_V.map(function (v, k) {
          return '<div><b>' + v[0] + '</b></div><div class="tjlptn2-c purple" id="tjlptn2-mid-k-v' + k + 'a"><b>' + v[1] + '</b></div><div class="tjlptn2-c blue" id="tjlptn2-mid-k-v' + k + 'b"><b>' + v[2] + '</b></div>';
        }).join('') + '</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-k-pt', 60, 66, '<div class="hd">一般の動詞：二つの型 · 待つ</div>' +
        '<div class="tjlptn2-li" style="--c: var(--purple)"><b class="tjlptn2-mid-pat">お + 待ち + になる</b>' + J(['森様が受付でお待ちになっています。', 'もりさまがうけつけでおまちになっています。', '森様が受付でお待ちになっています。（森様を高める）']) + '</div>' +
        '<div class="tjlptn2-li" style="--c: var(--blue)"><b class="tjlptn2-mid-pat">お + 待ち + する / いたす</b>' + J(['受付でお待ちしております。', 'うけつけでおまちしております。', '受付でお待ちしております。（自分たちを低める）']) + '</div>' +
        '<div class="tjlptn2-note">漢語の動詞は<b>ご</b>を取ります：ご説明します、ご連絡いたします、ご確認ください。</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-k-pr', 20, 66, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(KG_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-mid-k-ch', 40, 66, '<div class="hd">空所を埋める · 相手を高める？ 自分を低める？</div>' + gaps('tjlptn2-mid-k', KG_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-mid-k-moral', '取引先の動作を高め、自分側（上司も含む）の動作を低める'),
    steps: [
      { line: kgAt('# 敬語', '尊敬語 ·', '謙譲語 ·', '丁寧語 ·'), say: '敬語には三種類あります。そのうち二つは<b>シーソー</b>のように働きます：相手を高めるか、自分を低めるか。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['敬語', 'けいご', '三種類']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-k0 tjlptn2-mid-k-k1 tjlptn2-mid-k-k2');
        a.rm('tjlptn2-mid-k-k0 tjlptn2-mid-k-k1 tjlptn2-mid-k-k2', ON);
        [0, 1, 2].forEach(function (k) { a.later(300 + k * 500, function () { a.add('tjlptn2-mid-k-k' + k, ON); }); });
      }, wait: 4000 },
      { line: kgAt('尊敬語 ·', '行く・来る →'), say: '<b>取引先</b>が何かをするときは、尊敬語で高めます：来る → <b>いらっしゃる</b>。森様が上がります。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['尊敬語', 'そんけいご', '相手の動作 ↑']));
        a.text('tjlptn2-mid-k-bu', J(['森様は何時ごろ<mark>いらっしゃいます</mark>か。', 'もりさまはなんじごろいらっしゃいますか。', '森様は何時にいらっしゃいますか。']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-tu');
        kgScene(a, 'mid', 'mid', 'mid');
        a.later(500, function () { kgScene(a, 'mid', 'mid', 'up'); });
      }, wait: 4000 },
      { line: kgAt('謙譲語 ·', '行く・来る →'), say: '<b>私</b>が取引先のために何かをするときは、謙譲語で低めます：行く → <b>伺う</b>。青木が下がり、二人の差が広がります。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['謙譲語', 'けんじょうご', '自分の動作 ↓']));
        a.text('tjlptn2-mid-k-bu', J(['明日の午後、私が御社に<mark>伺います</mark>。', 'あしたのごご、わたしがおんしゃにうかがいます。', '明日の午後、御社に伺います。']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-tu tjlptn2-mid-k-td');
        kgScene(a, 'mid', 'mid', 'up');
        a.later(500, function () { kgScene(a, 'down', 'mid', 'up'); });
      }, wait: 4200 },
      { line: kgAt('# 特別な動詞', '行く・来る →', 'いる →', '言う →', '見る →', '食べる →', 'する →'), say: 'よく使う動詞には<b>特別な形</b>があります。ペアで覚えましょう：相手には上、自分には下。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['特別な動詞', 'とくべつなどうし', '特別な動詞']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-tb');
        KG_V.forEach(function (v, k) { a.later(300 + k * 300, function () { a.flash('tjlptn2-mid-k-v' + k + 'a tjlptn2-mid-k-v' + k + 'b'); }); });
      }, wait: 4600 },
      { line: kgAt('# 型', 'お / ご + ます形 + になる', 'お / ご + ます形 + する'), say: 'ほかの動詞は二つの型を使います：<b>お〜になる</b>は相手を高め、<b>お〜する / いたす</b>は自分を低めます。同じ動詞で方向が逆です。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['お〜になる · お〜する', '', '二つの型']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-pt');
      }, wait: 4400 },
      { line: kgAt('# ウチとソト', '取引先に対して'), say: '取引先への電話では、自分の上司は<b>ウチ</b>、つまり自分のグループの中の人です。肩書きと さん を外し、謙譲の形を使います。田村は … おります。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['ウチとソト', '', 'あなたはどちら側？']));
        a.text('tjlptn2-mid-k-bu', J(['申し訳ございません。<mark>田村</mark>はただいま席を外して<mark>おります</mark>。', 'もうしわけございません。たむらはただいませきをはずしております。', '申し訳ございません。田村はただいま席を外しております。']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-bo tjlptn2-mid-k-tu tjlptn2-mid-k-td');
        kgScene(a, 'down', 'up', 'up', 250);
        a.later(600, function () { kgScene(a, 'down', 'down', 'up', 230); });
      }, wait: 4800 },
      { line: kgAt('# よくある間違い'), say: '典型的な間違いは二つ：お客様の動作に謙譲語を使うこと、そして<b>二重敬語</b>（おっしゃる に 〜られる）。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['よくある間違い', 'よくあるまちがい', 'よくある間違い']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-pr');
        a.flash('tjlptn2-mid-k-pr', 'shake');
      }, wait: 4400 },
      { line: kgAt('# 練習'), say: '空所ごとに、だれの動作かを考えましょう。取引先の動作 → 高める。自分の動作 → 低める。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, KG_ALL, 'tjlptn2-mid-k-st tjlptn2-mid-k-ch');
        gapsRun(a, 'tjlptn2-mid-k', KG_Q, 1000, 800);
      }, wait: 4800 },
      { line: kgAt('# 敬語', '# ウチとソト'), say: '全体を一枚の絵で：取引先は上、自分の会社（上司も）は下、そしてだれにでも です・ます。', run: function (a) {
        a.text('tjlptn2-mid-k-st', J(['まとめ', 'まとめ', 'まとめ']));
        a.text('tjlptn2-mid-k-bu', J(['弊社の田村と私で、御社に伺います。', 'へいしゃのたむらとわたしで、おんしゃにうかがいます。', '弊社の田村と私が伺います。']));
        paint(a, KG_ALL, KG_SC + ' tjlptn2-mid-k-bo tjlptn2-mid-k-tu tjlptn2-mid-k-td tjlptn2-mid-k-moral');
        kgScene(a, 'down', 'down', 'up', 230);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-bakarika': {
      facts: [
        ['A ばかりか B も / まで', '「A だけでなく B まで」。B はより大きいか意外なことで、よい知らせにも悪い知らせにも使う'],
        ['接続', '普通形 + ばかりか。な形容詞 + な。名詞はそのまま（英語ばかりか）'],
        ['だけでなく · のみならず', '同じ考え：だけでなく は日常的で依頼の前にも使える。のみならず は改まった書き言葉'],
        ['どころか', 'A を否定し、逆の、またはずっと極端な現実を述べる：休むどころか、寝る時間もない']
      ],
      pitfalls: [
        'より意外なものを B ではなく A に置くこと。',
        '依頼や命令の前に ばかりか を使うこと：だけでなく を使う。',
        'どころか を「〜だけでなく」と読むこと：意味は「〜どころではない、とんでもない」。',
        'な形容詞の な を忘れること：便利ばかりか ✗。'
      ],
      uses: [
        '苦情やレビュー：対応が遅いばかりか、説明もない。',
        '報告書やニュース：国内のみならず、海外でも。',
        'N2読解：ばかりか / どころか は筆者が議論を強めるところによく出る。'
      ],
      interview: [
        { q: '書類ばかりか、印鑑も持ってきてください が不自然なのはなぜですか。', a: 'ばかりか は驚きを伴って事実を述べる言葉で、依頼や命令の前には使わないからです。そこでは中立的な だけでなく を選びます。' },
        { q: '赤字どころか、過去最高の利益が出た はどういう意味ですか。', a: '赤字になるどころか、会社は過去最高の利益を上げたという意味です。どころか は A を否定し、逆のことを述べます。' }
      ]
    },
    'n2-wakedewanai': {
      facts: [
        ['〜わけだ', 'わかっている事実から当然出てくる結論：「どうりで」「つまり」'],
        ['〜わけではない', '部分的・やわらかい否定：いつもではない、全部ではない、「〜というわけではない」。あとに が が続くことが多い'],
        ['〜わけがない', '理屈からの強い否定：不可能、ありえない（くだけた形：わけない）'],
        ['〜わけにはいかない', '義務、常識、ほかの人が許さないのでできない。ないわけにはいかない = しなければならない'],
        ['接続', '普通形 + わけ。な形容詞 + な。名詞 + の / である']
      ],
      pitfalls: [
        'わけではない を全面的な「いいえ」と読むこと。',
        '義務に わけがない を使うこと：休むわけがない（不可能）≠ 休むわけにはいかない（許されない）。',
        'ないわけにはいかない が肯定の義務（しなければならない）だと忘れること。'
      ],
      uses: [
        '職場で反対をやわらげる：反対しているわけではありませんが、もう少し検討が必要です。',
        '義務を説明する：お客様をお待たせするわけにはいきません。',
        '筆者の本当の意見を問うN2読解問題は、わけではない が鍵になることが多い。'
      ],
      interview: [
        { q: '反対しているわけではない は 反対していない とどう違いますか。', a: '前者はやわらかい部分的な否定で（「反対というわけではない」）、疑問があることをほのめかすことが多いです。後者はただ「反対していない」と述べています。' },
        { q: '行かないわけにはいかない はどういう意味ですか。', a: '行かなければなりません。義務や周りの期待があるので、行かないという選択肢はありません。' }
      ]
    },
    'n2-nichigainai': {
      facts: [
        ['かもしれない', '可能性。話し手は両方の結果を残している'],
        ['だろう / でしょう', '見込み。でしょう はていねいな形で、天気予報でも使う'],
        ['はずだ', '理屈、予定、知っている事実からの予想。はずがない = ありえない'],
        ['に違いない', '手がかりからの自信のある結論。書き言葉に多い。N / な形容詞は だ を落とす'],
        ['に決まっている', '話し言葉で強調：「当然」。証拠より意見のことが多い'],
        ['とは限らない', '「必ずしも〜ではない」。必ずしも や いつも と一緒に使うことが多い']
      ],
      pitfalls: [
        'に違いない の前に だ を付けること：本当だに違いない ✗ → 本当に違いない ✓。',
        '予定からすでにわかっていることに に違いない を使うこと（はずだ を使う）。',
        '改まった文章や取引先に対して に決まっている を使うこと。'
      ],
      uses: [
        '会議：先方はもう資料を確認しているはずです。',
        '報告書：原因は設定の誤りであると考えられる。',
        '読解：とは限らない は、よくある思い込みに対する筆者の慎重さを示すことが多い。'
      ],
      interview: [
        { q: 'に違いない ではなく はずだ を選ぶのはどんなときですか。', a: '結論が自分の知っていること（予定、決まり、時刻表）から出てくるときです。に違いない は手がかりにもとづく自信のある推測に使います。' },
        { q: '必ず成功するに決まっています が面接官を不安にさせるのはなぜですか。', a: '自信過剰で感情的に聞こえるからです。成功させる自信があります のほうがプロらしく聞こえます。' }
      ]
    },
    'n2-keigo-business': {
      facts: [
        ['尊敬語', '尊敬する相手の動作を高める：いらっしゃる、おっしゃる、ご覧になる、お〜になる'],
        ['謙譲語', '自分や自分のグループの動作を低める：伺う、申す、拝見する、お〜する / いたす'],
        ['丁寧語', 'です、ます、ございます：聞き手へのていねいさ。どちらとも一緒に使う'],
        ['ウチ・ソト', '外の人に対しては、自分の会社（上司も含む）はウチ：田村は席を外しております'],
        ['御社 · 弊社', '御社 = 相手の会社（話し言葉）、弊社 = 自分の会社。貴社 は「相手の会社」の書き言葉']
      ],
      pitfalls: [
        '相手に謙譲語の動詞を使うこと：いただいてください ✗ → 召し上がってください ✓。',
        '二重敬語：おっしゃられる、ご覧になられる。',
        '取引先に対して自分の上司を 田村部長 や 田村さん と呼ぶこと。',
        '自分の動作に お〜になる を使うこと（私がお送りになります ✗ → お送りします ✓）。'
      ],
      uses: [
        '電話や受付：少々お待ちください、担当の者が伺います。',
        'メール：資料を拝見しました、ご確認のほどよろしくお願いいたします。',
        '訪問：本日はお時間をいただき、ありがとうございます。'
      ],
      interview: [
        { q: '取引先から電話があり、外出中の上司の田村部長を呼んでほしいと言われました。何と言いますか。', a: '申し訳ございません。田村はただいま外出しております。上司は自分のグループの人なので、肩書きも さん も付けず、謙譲の おります を使います。' },
        { q: 'ご覧になられましたか のどこがおかしいですか。', a: '二重敬語です。ご覧になる はすでに尊敬語なので、ご覧になりましたか が正しい形です。' }
      ]
    }
  });
})();

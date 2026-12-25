/* JLPT N2 (original) track — Foundations (level 'core'): formal written style (である体), contrast connectors
 * (〜にもかかわらず・〜ものの), 〜うえで, nominalisation.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by text with `at` (throws if a line is missing). Finder keys are Japanese / symbols,
 * so the Japanese copy keeps them.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or a jump lands on the same picture as live playback.
 * Japanese is shown with a kana reading and an English meaning. Every example sentence is original, written
 * for this track. Unofficial practice; not JLPT material. All names are fictional.
 * CSS: core.css (shared tjlptn2- kit + tjlptn2-core- styles). */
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

  /* ======================= 1. である体 · formal written style ======================= */
  var daCode = [
    '# である体 · 書き言葉の文体',
    'です・ます · 丁寧：会話、手紙、メール',
    'だ · 普通体：友だち、日記、チャット',
    'である · 普通体 + 改まった：レポート、作文、論文',
    '',
    '# 名詞・な形容詞 · 名詞とな形容詞',
    '〜です → 〜である',
    '〜ではありません → 〜ではない',
    '〜でした → 〜であった',
    '〜でしょう → 〜であろう',
    '',
    '# 動詞・い形容詞 · 動詞とい形容詞',
    '増えます → 増える · 高いです → 高い',
    '✗ 高いである · い形容詞のあとに である は付かない',
    '',
    '# 書き換え · 段落を書き換える',
    '難しいでしょう → 難しいだろう',
    '',
    '# 一つの文章に一つの文体 · 一つの文章に一つの文体',
    'でも → しかし · ですが → だが',
    '〜ではないでしょうか → 〜ではないだろうか',
    '',
    '# 練習 · 空所を埋める'
  ];
  var daAt = finder(daCode, 'n2-dearu');
  /* the three registers: key, name, kana, gloss, sentence, kana, where used, tone, note key */
  var DA_R = [
    ['masu', 'です・ます体', 'ですますたい', '丁寧', 'これは大きな問題です。', 'これはおおきなもんだいです。', '会話 · 手紙 · メール', 'blue', 'です・ます ·'],
    ['da', 'だ体', 'だたい', '普通体', 'これは大きな問題だ。', 'これはおおきなもんだいだ。', '友だち · 日記 · チャット', 'green', 'だ · 普通体'],
    ['dearu', 'である体', 'であるたい', '普通体 + 改まった', 'これは大きな問題である。', 'これはおおきなもんだいである。', 'レポート · 作文 · 論文 · 社説', 'purple', 'である · 普通体']
  ];
  DA_R.forEach(function (r) { daAt(r[8]); });
  /* noun / な-adjective conversions: polite, formal, example */
  var DA_C = [
    ['〜です', '〜である', '問題です → 問題である'],
    ['〜ではありません', '〜ではない', '簡単ではありません → 簡単ではない'],
    ['〜でした', '〜であった', '畑でした → 畑であった'],
    ['〜でしょう', '〜であろう', '課題でしょう → 課題であろう']
  ];
  DA_C.forEach(function (c) { daAt(c[0] + ' → ' + c[1]); if (c[2].indexOf(c[1].slice(1)) < 0) fail('n2-dearu: conversion data'); });
  /* the paragraph: [polite sentence, formal sentence] — the changed endings are marked */
  var DA_P = [
    ['在宅勤務は便利<mark>です</mark>。', '在宅勤務は便利<mark>である</mark>。'],
    ['しかし、問題も<mark>あります</mark>。', 'しかし、問題も<mark>ある</mark>。'],
    ['特に、新人の教育は難しい<mark>でしょう</mark>。', '特に、新人の教育は難しい<mark>だろう</mark>。']
  ];
  if (DA_P.length !== 3 || DA_P.some(function (p) { return p[0].split('<mark>')[0] !== p[1].split('<mark>')[0]; })) fail('n2-dearu: paragraph data');
  var DA_PR = [
    [['この方法は効果的である。でも、費用が高いです。', 'このほうほうはこうかてきである。でも、ひようがたかいです。', '一つの文章に二つの文体'],
      ['この方法は効果的である。しかし、費用が高い。', 'このほうほうはこうかてきである。しかし、ひようがたかい。', '文体は一つ。でも の代わりに しかし'],
      'です・ます と である を決して混ぜない。書き言葉の接続（しかし、だが）を使う'],
    [['この案は現実的ではないでしょうか。', 'このあんはげんじつてきではないでしょうか。', 'である体の作文の中の丁寧な疑問'],
      ['この案は現実的ではないだろうか。', 'このあんはげんじつてきではないだろうか。', '同じ疑問を書き言葉の普通体で'],
      '作文でのやわらかい主張：〜ではないだろうか']
  ];
  checkP(DA_PR, 'n2-dearu');
  var DA_Q = [
    ['失敗は成功への第一歩', '。', 'である', '失敗は成功への第一歩である。', '名詞 + である'],
    ['その計画は現実的では', '。', 'ない', 'その計画は現実的ではない。', 'ではありません → ではない'],
    ['五十年前、この駅前は一面の畑', '。', 'であった', '50年前、この駅の周りは一面の畑であった。', 'でした → であった']
  ];
  checkQ(DA_Q, 'n2-dearu');
  var DA_ALL = ['tjlptn2-core-d-st', 'tjlptn2-core-d-r0', 'tjlptn2-core-d-r1', 'tjlptn2-core-d-r2', 'tjlptn2-core-d-tb', 'tjlptn2-core-d-vb',
    'tjlptn2-core-d-pa', 'tjlptn2-core-d-ar', 'tjlptn2-core-d-mn', 'tjlptn2-core-d-dc', 'tjlptn2-core-d-rl', 'tjlptn2-core-d-pb', 'tjlptn2-core-d-pr', 'tjlptn2-core-d-ch', 'tjlptn2-core-d-moral'];
  var daReg = function (a, focus) {
    DA_R.forEach(function (r, k) {
      var id = 'tjlptn2-core-d-r' + k;
      a.rm(id, ON + ' ' + DIM);
      if (focus) a.add(id, r[0] === focus ? ON : DIM);
    });
  };
  var daPara = function (a, formal) {
    DA_P.forEach(function (p, k) { a.text('tjlptn2-core-d-pb' + k, formal > k ? p[1] : p[0]); });
  };
  S.push({
    level: 'core', id: 'n2-dearu', title: '書き言葉の文体：である体', pillar: '文体', file: 'n2-dearu.md',
    tag: 'レポート、作文、新聞は改まった普通体の<b>である</b>体で書かれます。である体に書き換える方法を学び、決して です・ます と混ぜないようにしましょう。',
    code: daCode.join('\n'),
    html: strip('tjlptn2-core-d-st') +
      DA_R.map(function (r, k) {
        return I('tjlptn2-core-d-r' + k, 20 + k * 260, 70, '<div class="hd">' + r[1] + ' · ' + r[3] + '</div>' + J([r[4], r[5]]) +
          '<div class="tjlptn2-core-use">' + r[6] + '</div>', { w: 240, cls: 'card ' + r[7] + ' tjlptn2-box tjlptn2-hl tjlptn2-core-reg hidden' });
      }).join('') +
      I('tjlptn2-core-d-mn', 200, 250, '= 意味は同じ：「これは大きな問題です。」 · 変わるのは文末だけ', { w: 400, cls: 'tjlptn2-tag gray hidden' }) +
      I('tjlptn2-core-d-dc', 60, 300, '<div class="hd">である が使われる場所</div><div class="tjlptn2-chips">' +
        [['報告書', 'レポート'], ['論文', '論文'], ['社説', '社説'], ['小論文', '作文'], ['白書', '白書']].map(function (d) {
          return '<span class="chip purple"><b>' + d[0] + '</b> ' + d[1] + '</span>';
        }).join('') + '</div>', { w: 680, cls: 'card purple hidden' }) +
      I('tjlptn2-core-d-rl', 60, 250, '<div class="hd">変わったところ</div><div class="tjlptn2-chips">' +
        '<span class="chip purple">な形容詞のあと <b>です → である</b></span><span class="chip purple">動詞は普通形 <b>あります → ある</b></span>' +
        '<span class="chip purple">い形容詞のあと <b>でしょう → だろう</b></span></div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-core-d-tb', 60, 66, '<div class="hd">名詞・な形容詞：丁寧 → 書き言葉</div><div class="tjlptn2-grid" style="grid-template-columns: 170px 150px 1fr">' +
        '<div class="tjlptn2-th">丁寧</div><div class="tjlptn2-th">である体</div><div class="tjlptn2-th">例</div>' +
        DA_C.map(function (c, k) {
          return '<div class="tjlptn2-c blue" id="tjlptn2-core-d-c' + k + 'a"><b>' + c[0] + '</b></div><div class="tjlptn2-c purple" id="tjlptn2-core-d-c' + k + 'b"><b>' + c[1] + '</b></div><div><b>' + c[2] + '</b></div>';
        }).join('') + '</div><div class="tjlptn2-note">である が置き換えるのは、名詞やな形容詞のあとの<b>です</b>だけです。</div>', { w: 680, cls: 'card gray hidden' }) +
      I('tjlptn2-core-d-vb', 120, 90, '<div class="hd">動詞・い形容詞：普通形を使うだけ</div>' +
        '<div class="tjlptn2-li tjlptn2-yes">✓ ' + J(['人口が増え<mark>ます</mark>。 → 人口が増え<mark>る</mark>。', 'じんこうがふえます → じんこうがふえる', '人口は増えている。']) + '</div>' +
        '<div class="tjlptn2-li tjlptn2-no">✗ ' + J(['費用が高い<mark>である</mark>。 → ✓ 費用が高い。', 'ひようがたかい', 'い形容詞のあとに である は付かない']) + '</div>', { w: 560, cls: 'card green hidden' }) +
      I('tjlptn2-core-d-pa', 20, 70, '<div class="hd">です・ます · 丁寧</div>' + DA_P.map(function (p) { return '<span class="tjlptn2-jp">' + p[0] + '</span>'; }).join(''), { w: 340, cls: 'card blue tjlptn2-core-doc hidden' }) +
      I('tjlptn2-core-d-ar', 370, 140, '→', { w: 60, cls: 'tjlptn2-core-arrow hidden' }) +
      I('tjlptn2-core-d-pb', 440, 70, '<div class="hd">である · 書き言葉</div>' + DA_P.map(function (p, k) { return '<span class="tjlptn2-jp" id="tjlptn2-core-d-pb' + k + '">' + p[0] + '</span>'; }).join(''), { w: 340, cls: 'card purple tjlptn2-core-doc hidden' }) +
      I('tjlptn2-core-d-pr', 20, 66, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(DA_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-core-d-ch', 60, 66, '<div class="hd">空所を埋める · である体で書く</div>' + gaps('tjlptn2-core-d', DA_Q), { w: 680, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-d-moral', '一つの文章に一つの文体：レポートや作文は である、人に向けては です・ます'),
    steps: [
      { line: daAt('# である体', 'です・ます ·', 'だ · 普通体', 'である · 普通体'), say: '日本語には日常の文体が三つあります。「これは大きな問題です」という同じ文でも、文末がそれぞれ違います。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['文体', 'ぶんたい', '三つの文体、一つの意味']));
        daReg(a, null); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-r0 tjlptn2-core-d-r1 tjlptn2-core-d-r2 tjlptn2-core-d-mn');
      }, wait: 3800 },
      { line: daAt('である · 普通体'), say: '<b>である</b>は だ と同じ普通体ですが、改まった中立的な響きがあります。N2の読解文（作文、レポート、社説）はこの文体で書かれています。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['である体', 'であるたい', 'N2読解の書き言葉']));
        daReg(a, 'dearu'); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-r0 tjlptn2-core-d-r1 tjlptn2-core-d-r2 tjlptn2-core-d-dc');
        a.flash('tjlptn2-core-d-r2');
      }, wait: 4000 },
      { line: daAt('# 名詞・な形容詞', '〜です → 〜である', '〜ではありません', '〜でした', '〜でしょう'), say: '<b>名詞</b>や<b>な形容詞</b>のあとでは、です → である、ではありません → ではない、でした → であった、でしょう → であろう になります。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['変換', 'へんかん', '名詞とな形容詞の書き換え']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-tb');
        DA_C.forEach(function (c, k) { a.rm('tjlptn2-core-d-c' + k + 'b', ON); });
        DA_C.forEach(function (c, k) { a.later(400 + k * 450, function () { a.add('tjlptn2-core-d-c' + k + 'b', ON); }); });
      }, wait: 4600 },
      { line: daAt('# 動詞・い形容詞', '増えます', '✗ 高いである'), say: '動詞とい形容詞に である は不要です。ます や です を取るだけ。高いである は学習者によくある誤りです。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['動詞・い形容詞', 'どうし・いけいようし', '動詞とい形容詞']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-vb');
        a.later(500, function () { a.flash('tjlptn2-core-d-vb', 'shake'); });
      }, wait: 4200 },
      { line: daAt('# 書き換え'), say: '在宅勤務についての短い丁寧体の段落です。レポートに入れるには、すべての文末を変える必要があります。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['書き換え', 'かきかえ', '段落を書き換える']));
        daPara(a, 0); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-pa');
      }, wait: 3600 },
      { line: daAt('# 書き換え', '難しいでしょう'), say: 'です → <b>である</b>、あります → <b>ある</b>、い形容詞のあとの でしょう → <b>だろう</b>。内容はそのままで、文末だけが変わります。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['書き換え', 'かきかえ', '丁寧 → 書き言葉']));
        daPara(a, 0); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-pa tjlptn2-core-d-ar tjlptn2-core-d-pb');
        a.later(500 + DA_P.length * 650, function () { a.show('tjlptn2-core-d-rl'); });
        DA_P.forEach(function (p, k) { a.later(500 + k * 650, function () { a.set('tjlptn2-core-d-pb' + k, p[1]); }); });
      }, wait: 4800 },
      { line: daAt('# 一つの文章', 'でも → しかし', '〜ではないでしょうか'), say: '試験でよく問われるルール：<b>一つの文章に一つの文体</b>。接続も書き言葉（しかし、だが）にし、やわらかい主張には 〜ではないだろうか を使います。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['文体を混ぜない', 'ぶんたいをまぜない', '文体を混ぜない']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-pr');
        a.flash('tjlptn2-core-d-pr', 'shake');
      }, wait: 4600 },
      { line: daAt('# 練習'), say: 'やってみましょう。それぞれの文を である体にします。まず空所の前の言葉を見ましょう。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-ch');
        gapsRun(a, 'tjlptn2-core-d', DA_Q, 1000, 800);
      }, wait: 4800 },
      { line: daAt('# である体', '# 一つの文章'), say: 'まとめ：名詞とな形容詞のあとは である、それ以外は普通形。そして最初の行から最後の行まで文体を一つに保ちます。', run: function (a) {
        a.text('tjlptn2-core-d-st', J(['まとめ', 'まとめ', 'まとめ']));
        daReg(a, 'dearu'); paint(a, DA_ALL, 'tjlptn2-core-d-st tjlptn2-core-d-r0 tjlptn2-core-d-r1 tjlptn2-core-d-r2 tjlptn2-core-d-dc tjlptn2-core-d-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. 〜にもかかわらず · 〜ものの ======================= */
  var ctCode = [
    '# 逆接 · 逆接：A、しかし B',
    'にもかかわらず · A なのに（改まった。B は意外）',
    'ものの · A は事実だが、B は不十分',
    'のに · 〜のに（話し言葉。気持ちがこもる）',
    '',
    '# 接続 · 接続のしかた',
    'V・い形容詞 普通形 + にもかかわらず / ものの',
    'N・な形容詞 (である) + にもかかわらず',
    'な形容詞 + な / N + である + ものの',
    '',
    '# 使い分け · 使い分け',
    '→ にもかかわらず：B は予想外。批判のことが多い',
    '→ ものの：A を認めてから限界を言う',
    '→ のに：自分の残念な気持ち',
    '',
    '# 注意 · 制限',
    '✗ 依頼・命令 · あとに依頼や命令は来ない',
    '✗ 予想どおり · B は予想に反していなければならない',
    '',
    '# 練習 · 空所を埋める'
  ];
  var ctAt = finder(ctCode, 'n2-contrast');
  /* examples: A, joint, B, expectation that B breaks, tone */
  var CT_X = {
    intro: { a: ['大雨', 'おおあめ', '大雨'], j: ['？', '？'], b: ['試合は予定どおり行われた', 'しあいはよていどおりおこなわれた', '試合は予定どおり行われた'], e: '中止', en: '予想：中止', t: 'gray' },
    k1: { a: ['大雨', 'おおあめ', '大雨'], j: ['にもかかわらず', '〜なのに'], b: ['試合は予定どおり行われた', 'しあいはよていどおりおこなわれた', '試合は予定どおり行われた'], e: '中止', en: '予想：中止', t: 'purple',
      full: '大雨にもかかわらず、試合は予定どおり行われた。' },
    k2: { a: ['何度も注意した', 'なんどもちゅういした', '何度も注意した'], j: ['にもかかわらず', '〜なのに'], b: ['彼は同じミスを繰り返した', 'かれはおなじミスをくりかえした', '彼はまた同じミスをした'], e: 'もうしない', en: '予想：やめる', t: 'purple',
      full: '何度も注意したにもかかわらず、彼はまた同じミスをした。' },
    k3: { a: ['新しいシステムを導入した', 'あたらしいシステムをどうにゅうした', '新しいシステムを導入した'], j: ['ものの', '〜ではあるが'], b: ['使いこなせる人はまだ少ない', 'つかいこなせるひとはまだすくない', 'まだうまく使える人は少ない'], e: 'みんな使える', en: '期待：みんなが使う', t: 'blue',
      full: '新しいシステムを導入したものの、まだうまく使える人は少ない。' },
    k4: { a: ['頭では分かっている', 'あたまではわかっている', '頭ではわかっている'], j: ['ものの', '〜ではあるが'], b: ['なかなか実行できない', 'なかなかじっこうできない', 'どうしても実行できない'], e: 'すぐできる', en: '期待：できる', t: 'blue',
      full: '頭ではわかっているものの、どうしても実行できない。' }
  };
  var ctFull = function (x) { return [x.a[0] + x.j[0] + '、' + x.b[0] + '。', x.a[1] + x.j[0] + '、' + x.b[1] + '。', x.full]; };
  Object.keys(CT_X).forEach(function (k) { var x = CT_X[k]; if (!x.a[2] || !x.b[2] || (k !== 'intro' && !x.full)) fail('n2-contrast: example data'); });
  var CT_F = [
    ['動詞', '注意した', '注意したにもかかわらず', '注意したものの'],
    ['い形容詞', '高い', '高いにもかかわらず', '高いものの'],
    ['な形容詞', '不便', '不便(である)にもかかわらず', '不便なものの'],
    ['名詞', '休日', '休日(である)にもかかわらず', '休日であるものの']
  ];
  if (CT_F.some(function (f) { return f[2].indexOf(f[1]) !== 0 || f[3].indexOf(f[1]) !== 0; })) fail('n2-contrast: form data');
  /* the three “but” words: word, feel, example [jp, kana, en], tone */
  var CT_C = [
    ['のに', '自分の気持ち · 話し言葉', ['せっかく作ったのに、誰も食べてくれなかった。', 'せっかくつくったのに、だれもたべてくれなかった。', 'せっかく作ったのに、だれも食べなかった。'], 'amber'],
    ['にもかかわらず', '事実 + 意外 · 改まった', ['平日にもかかわらず、店は混んでいた。', 'へいじつにもかかわらず、みせはこんでいた。', '平日にもかかわらず、店は混んでいた。'], 'purple'],
    ['ものの', 'A を認める · そして限界', ['免許は取ったものの、まだ運転に自信がない。', 'めんきょはとったものの、まだうんてんにじしんがない。', '免許は取ったものの、まだ運転に自信がない。'], 'blue']
  ];
  var CT_PR = [
    [['難しいものの、やってみてください。', 'むずかしいものの、やってみてください。', 'ものの のあとの依頼'],
      ['難しいかもしれませんが、やってみてください。', 'むずかしいかもしれませんが、やってみてください。', '依頼の前は が / けれど'],
      'にもかかわらず や ものの のあとに依頼や命令は来ない'],
    [['雨にもかかわらず、傘を持って出かけた。', 'あめにもかかわらず、かさをもってでかけた。', '雨 → 傘、は予想どおり'],
      ['雨にもかかわらず、傘を持たずに出かけた。', 'あめにもかかわらず、かさをもたずにでかけた。', 'B は予想に反する'],
      'にもかかわらず の B には本当の意外さが必要']
  ];
  checkP(CT_PR, 'n2-contrast');
  var CT_Q = [
    ['休日', '、オフィスには多くの社員がいた。', 'にもかかわらず', '休日にもかかわらず、多くの社員が出社していた。', '事実 + 意外'],
    ['ジムの会員にはなった', '、まだ一度も行っていない。', 'ものの', 'ジムに入会したものの、一度も行っていない。', 'A を認めてから限界'],
    ['せっかく手伝ってあげた', '、お礼も言われなかった。', 'のに', 'わざわざ手伝ったのに、お礼も言われなかった。', '自分の残念な気持ち']
  ];
  checkQ(CT_Q, 'n2-contrast');
  var CT_ALL = ['tjlptn2-core-c-st', 'tjlptn2-core-c-a', 'tjlptn2-core-c-j', 'tjlptn2-core-c-b', 'tjlptn2-core-c-ex', 'tjlptn2-core-c-bu', 'tjlptn2-core-c-fg',
    'tjlptn2-core-c-tb', 'tjlptn2-core-c-c0', 'tjlptn2-core-c-c1', 'tjlptn2-core-c-c2', 'tjlptn2-core-c-pr', 'tjlptn2-core-c-ch', 'tjlptn2-core-c-moral'];
  var ctShow = function (a, key, head, m) {
    var x = CT_X[key];
    a.text('tjlptn2-core-c-st', J(head));
    a.text('tjlptn2-core-c-a', '<div class="hd">A · 事実</div>' + J(x.a));
    a.text('tjlptn2-core-c-b', '<div class="hd">B · 起きたこと</div>' + J(x.b));
    a.text('tjlptn2-core-c-j', '<b>' + x.j[0] + '</b><small>' + x.j[1] + '</small>');
    tone(a, 'tjlptn2-core-c-j', x.t);
    a.text('tjlptn2-core-c-ex', '<s>' + x.e + '</s> · ' + x.en);
    a.text('tjlptn2-core-c-bu', key === 'intro' ? J([x.a[0] + '＿＿、' + x.b[0] + '。', '', 'だれも予想しなかった結果を事実につなげるには？']) : J(ctFull(x)));
    paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-a tjlptn2-core-c-j tjlptn2-core-c-b tjlptn2-core-c-ex tjlptn2-core-c-bu tjlptn2-core-c-fg');
    mood(a, 'tjlptn2-core-c-fg', m || null);
    a.flash('tjlptn2-core-c-j');
  };
  S.push({
    level: 'core', id: 'n2-contrast', title: '逆接：〜にもかかわらず · 〜ものの', pillar: '文法', file: 'n2-contrast.md',
    tag: '書き言葉の「しかし」二つ：<b>にもかかわらず</b>（〜なのに。B は意外）と<b>ものの</b>（A は事実だが、B は不十分）。',
    code: ctCode.join('\n'),
    html: strip('tjlptn2-core-c-st') +
      I('tjlptn2-core-c-a', 24, 70, '', { w: 290, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-c-j', 326, 92, '', { w: 148, cls: 'tjlptn2-conn gray hidden' }) +
      I('tjlptn2-core-c-b', 486, 70, '', { w: 290, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-core-c-ex', 486, 184, '', { w: 290, cls: 'tjlptn2-tag red tjlptn2-core-exp hidden' }) +
      bub('tjlptn2-core-c-bu', 130, 236, 640, 'bl', 'purple') +
      fig('tjlptn2-core-c-fg', 40, 300, 'Mori', 'チームリーダー', 'purple') +
      I('tjlptn2-core-c-tb', 60, 66, '<div class="hd">接続のしかた</div><div class="tjlptn2-grid" style="grid-template-columns: 120px 1fr 1fr">' +
        '<div class="tjlptn2-th">品詞</div><div class="tjlptn2-th purple">+ にもかかわらず</div><div class="tjlptn2-th blue">+ ものの</div>' +
        CT_F.map(function (f, k) {
          return '<div id="tjlptn2-core-c-f' + k + '"><b>' + f[1] + '</b><small>' + f[0] + '</small></div><div class="tjlptn2-c purple"><b>' + f[2] + '</b></div><div class="tjlptn2-c blue"><b>' + f[3] + '</b></div>';
        }).join('') + '</div><div class="tjlptn2-note">名詞とな形容詞：にもかかわらず は である を取れます。ものの には<b>な</b>か<b>である</b>が必要です。</div>', { w: 680, cls: 'card gray hidden' }) +
      CT_C.map(function (c, k) {
        return I('tjlptn2-core-c-c' + k, 20 + k * 260, 70, '<div class="hd">' + c[0] + '</div><div class="tjlptn2-note" style="margin:0 0 6px">' + c[1] + '</div>' + J(c[2]),
          { w: 240, cls: 'card ' + c[3] + ' tjlptn2-box tjlptn2-hl hidden' });
      }).join('') +
      I('tjlptn2-core-c-pr', 20, 66, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(CT_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-core-c-ch', 40, 66, '<div class="hd">空所を埋める · にもかかわらず、ものの、のに のどれ？</div>' + gaps('tjlptn2-core-c', CT_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-c-moral', 'にもかかわらず = 〜なのに（意外）· ものの = たしかに〜だが…（限界）'),
    steps: [
      { line: ctAt('# 逆接'), say: 'どちらも事実 <b>A</b> を、A から予想されることに反する結果 <b>B</b> につなげます。', run: function (a) {
        ctShow(a, 'intro', ['逆接', 'ぎゃくせつ', 'A、しかし（意外にも）B']);
      }, wait: 3800 },
      { line: ctAt('にもかかわらず ·'), say: '<b>にもかかわらず</b> =「〜なのに」。改まった言い方で、B は意外なことです：大雨なのに試合が行われた。', run: function (a) {
        ctShow(a, 'k1', ['〜にもかかわらず', 'にもかかわらず', '〜にもかかわらず']);
      }, wait: 4000 },
      { line: ctAt('にもかかわらず ·', '→ にもかかわらず'), say: '<b>批判</b>がこもることもよくあります：「何度も注意したにもかかわらず…」。筆者は B に不満です。', run: function (a) {
        ctShow(a, 'k2', ['〜にもかかわらず', 'にもかかわらず', '〜にもかかわらず（批判）'], 'sad');
      }, wait: 4000 },
      { line: ctAt('ものの ·'), say: '<b>ものの</b>はまず A が事実だと<b>認め</b>、それから限界を加えます：システムは導入したが、まだ使える人は少ない。', run: function (a) {
        ctShow(a, 'k3', ['〜ものの', 'ものの', '〜ものの（実際には）']);
      }, wait: 4000 },
      { line: ctAt('ものの ·', '→ ものの'), say: 'もう一つ：「頭ではわかっているものの…」。現実が A に追いつかないときに ものの はぴったりです。', run: function (a) {
        ctShow(a, 'k4', ['〜ものの', 'ものの', 'A は事実だが…']);
      }, wait: 3800 },
      { line: ctAt('# 接続', 'V・い形容詞', 'N・な形容詞 (である)', 'な形容詞 + な'), say: '動詞とい形容詞は普通形でつなぎます。名詞とな形容詞は<b>である</b>を取れます。ものの には な か である が必要です。', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['接続', 'せつぞく', '接続のしかた']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-tb');
        CT_F.forEach(function (f, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-core-c-f' + k); }); });
      }, wait: 4400 },
      { line: ctAt('# 使い分け', '→ にもかかわらず', '→ ものの', '→ のに'), say: '日常の<b>のに</b>と比べましょう。のに には<b>自分の気持ち</b>（残念さ）がこもります。にもかかわらず は意外な事実を述べ、ものの は認めてから限界を言います。', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['使い分け', 'つかいわけ', '「しかし」の三つの言い方']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-c0 tjlptn2-core-c-c1 tjlptn2-core-c-c2');
        a.rm('tjlptn2-core-c-c0 tjlptn2-core-c-c1 tjlptn2-core-c-c2', ON);
        [0, 1, 2].forEach(function (k) { a.later(300 + k * 700, function () { a.add('tjlptn2-core-c-c' + k, ON); }); });
      }, wait: 4800 },
      { line: ctAt('# 注意', '✗ 依頼', '✗ 予想どおり'), say: '制限は二つ：あとに<b>依頼や命令は来ない</b>こと、そして B が本当に予想に<b>反する</b>こと。', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['注意', 'ちゅうい', '二つの落とし穴']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-pr');
        a.flash('tjlptn2-core-c-pr', 'shake');
      }, wait: 4600 },
      { line: ctAt('# 練習'), say: '空所ごとに選びましょう：意外な事実か、認めたうえでの限界か、自分の残念な気持ちか。', run: function (a) {
        a.text('tjlptn2-core-c-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, CT_ALL, 'tjlptn2-core-c-st tjlptn2-core-c-ch');
        gapsRun(a, 'tjlptn2-core-c', CT_Q, 1000, 800, function () { a.show('tjlptn2-core-c-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 3. 〜うえで ======================= */
  var ueCode = [
    '# 〜うえで (上で) · 三つの使い方',
    '① V-た + うえで · A をしてから B',
    '② V-辞書形 / N の + うえで · A をするとき、A のために',
    '③ N の + 上では · 〜の面では、書類上は',
    '',
    '# ① 手順 · A は慎重な最初の段階',
    '確認したうえで · 確認してから',
    'てから = 単なる順序 · うえで = A が必要',
    '',
    '# ② 場面 · A にとって B が大切',
    '働くうえで · 働くとき',
    '',
    '# ③ 観点 · 一つの観点',
    'データの上では · データによれば',
    '',
    '# 注意 · 動詞の形が意味を決める',
    '',
    '# 練習 · 空所を埋める'
  ];
  var ueAt = finder(ueCode, 'n2-uede');
  /* timeline examples: A (dictionary form), joint, B, full sentence [jp, kana, en] */
  var UE_T = {
    u1: { a: ['内容をよく確認する', 'ないようをよくかくにんする', '内容をよく確認する'], j: 'したうえで', b: ['サインしてください', 'サインしてください', '署名してください'],
      s: ['内容をよく確認したうえで、サインしてください。', 'ないようをよくかくにんしたうえで、サインしてください。', '内容をよく確認したうえで、署名してください。'] },
    u2: { a: ['家族と相談する', 'かぞくとそうだんする', '家族と相談する'], j: 'したうえで', b: ['お返事いたします', 'おへんじいたします', 'お返事します'],
      s: ['家族と相談したうえで、お返事いたします。', 'かぞくとそうだんしたうえで、おへんじいたします。', '家族と相談したうえで、お返事します。'] }
  };
  Object.keys(UE_T).forEach(function (k) { var x = UE_T[k]; if (x.s[0].indexOf(x.j) < 0 || x.s[0].indexOf(x.b[0]) < 0) fail('n2-uede: timeline data'); });
  var UE_F = {
    u3: { a: ['外国で働く', 'がいこくではたらく', '海外で働く'], b: ['一番大切なのは健康だ', 'いちばんたいせつなのはけんこうだ', '健康がいちばん大切'],
      s: ['外国で働くうえで、一番大切なのは健康だ。', 'がいこくではたらくうえで、いちばんたいせつなのはけんこうだ。', '海外で働くうえで、いちばん大切なのは健康だ。'] },
    u4: { a: ['チームで仕事をする', 'チームでしごとをする', 'チームで働く'], b: ['情報共有は欠かせない', 'じょうほうきょうゆうはかかせない', '情報の共有が欠かせない'],
      s: ['チームで仕事をするうえで、情報共有は欠かせない。', 'チームでしごとをするうえで、じょうほうきょうゆうはかかせない。', 'チームで働くうえで、情報の共有は欠かせない。'] }
  };
  Object.keys(UE_F).forEach(function (k) { var x = UE_F[k]; if (x.s[0].indexOf(x.a[0] + 'うえで') !== 0) fail('n2-uede: frame data'); });
  var UE_PR = [
    [['確認するうえで、サインしてください。', 'かくにんするうえで、サインしてください。', '辞書形 =「確認するとき・確認のために」'],
      ['確認したうえで、サインしてください。', 'かくにんしたうえで、サインしてください。', 'た形 = 確認してから'],
      'A が先、そして B → V-た + うえで'],
    [['外国で働いたうえで、健康が一番大切だ。', 'がいこくではたらいたうえで、けんこうがいちばんたいせつだ。', '「海外で働いたあと、健康が大切」？'],
      ['外国で働くうえで、健康が一番大切だ。', 'がいこくではたらくうえで、けんこうがいちばんたいせつだ。', '海外で働くとき'],
      '一般的な場面 → 辞書形 + うえで']
  ];
  checkP(UE_PR, 'n2-uede');
  var UE_Q = [
    ['上司の許可を', 'うえで、資料を社外に送ってください。', '得た', '上司の許可を得たうえで、社外にファイルを送ってください。', '① 〜してから → た形'],
    ['留学先を', 'うえで、費用は大切な条件だ。', '選ぶ', '留学先を選ぶうえで、費用は大切な要素だ。', '② 〜するとき → 辞書形'],
    ['', '上では問題ないが、印象はよくない。', '法律の', '法律の上では問題ないが、印象はよくない。', '③ 観点 → N の上では']
  ];
  checkQ(UE_Q, 'n2-uede');
  var UE_ALL = ['tjlptn2-core-u-st', 'tjlptn2-core-u-m', 'tjlptn2-core-u-a', 'tjlptn2-core-u-g', 'tjlptn2-core-u-b', 'tjlptn2-core-u-s', 'tjlptn2-core-u-cmp',
    'tjlptn2-core-u-fr', 'tjlptn2-core-u-l0', 'tjlptn2-core-u-l1', 'tjlptn2-core-u-pr', 'tjlptn2-core-u-ch', 'tjlptn2-core-u-moral'];
  var UE_M = [['①', 'V-た + うえで', 'A をしてから B', 'blue'], ['②', 'V-辞書形 / N の + うえで', 'A をするとき', 'green'], ['③', 'N の + 上では', '〜の面では', 'amber']];
  var ueMeans = function (a, k) {
    UE_M.forEach(function (m, j) { a.rm('tjlptn2-core-u-m' + j, ON + ' ' + DIM); if (k >= 0) a.add('tjlptn2-core-u-m' + j, j === k ? ON : DIM); });
  };
  var ueLine = function (a, key, head) {
    var x = UE_T[key];
    a.text('tjlptn2-core-u-st', J(head));
    a.text('tjlptn2-core-u-a', '<div class="hd">A · 先に</div>' + J(x.a));
    a.text('tjlptn2-core-u-g', '<b>' + x.j + '</b><small>A 完了 ✓ → それから B</small>');
    a.text('tjlptn2-core-u-b', '<div class="hd">B · それから</div>' + J(x.b));
    a.text('tjlptn2-core-u-s', J(x.s));
    ueMeans(a, 0);
    paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-a tjlptn2-core-u-g tjlptn2-core-u-b tjlptn2-core-u-s');
    tone(a, 'tjlptn2-core-u-a', 'gray');
    a.later(700, function () { tone(a, 'tjlptn2-core-u-a', 'green'); a.flash('tjlptn2-core-u-g'); });
  };
  var ueFrame = function (a, key, head) {
    var x = UE_F[key];
    a.text('tjlptn2-core-u-st', J(head));
    a.text('tjlptn2-core-u-fr', '<div class="hd">A · 場面：' + x.a[0] + 'うえで</div>' + J(['', x.a[1] + 'うえで', x.a[2]]) +
      '<div class="card green tjlptn2-box tjlptn2-core-in"><div class="hd">B · その中で大切なこと</div>' + J(x.b) + '</div>');
    a.text('tjlptn2-core-u-s', J(x.s));
    ueMeans(a, 1);
    paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-fr tjlptn2-core-u-s');
  };
  S.push({
    level: 'core', id: 'n2-uede', title: '〜してから・〜するとき・〜の面では：〜うえで', pillar: '文法', file: 'n2-uede.md',
    tag: '一つの言葉に三つの使い方：<b>V-た + うえで</b>（A をしてから）、<b>V-辞書形 + うえで</b>（A をするとき）、<b>N の上では</b>（〜の面では）。',
    code: ueCode.join('\n'),
    html: strip('tjlptn2-core-u-st') +
      I('tjlptn2-core-u-m', 40, 62, '<div class="tjlptn2-chips">' + UE_M.map(function (m, k) {
        return '<span class="chip ' + m[3] + '" id="tjlptn2-core-u-m' + k + '"><b>' + m[0] + ' ' + m[1] + '</b> ' + m[2] + '</span>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('tjlptn2-core-u-a', 30, 116, '', { w: 270, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-g', 320, 134, '', { w: 160, cls: 'tjlptn2-conn blue tjlptn2-core-gate hidden' }) +
      I('tjlptn2-core-u-b', 500, 116, '', { w: 270, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-s', 80, 304, '', { w: 640, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-cmp', 60, 116, '<div class="hd">てから と したうえで</div>' +
        '<div class="tjlptn2-li">' + J(['手を洗ってから、食べる。', 'てをあらってから、たべる。', '手を洗ってから食べる。（単なる順序）']) + '</div>' +
        '<div class="tjlptn2-li" style="--c: var(--blue)">' + J(['契約内容を理解したうえで、申し込む。', 'けいやくないようをりかいしたうえで、もうしこむ。', '契約を理解したうえで申し込む。（A は必要な段階）']) + '</div>', { w: 680, cls: 'card blue hidden' }) +
      I('tjlptn2-core-u-fr', 80, 116, '', { w: 640, cls: 'card gray tjlptn2-box tjlptn2-core-frame hidden' }) +
      I('tjlptn2-core-u-l0', 40, 116, '<div class="hd">データの上では · データによれば</div>' + J(['売り上げは順調だ', 'うりあげはじゅんちょうだ', '売り上げは順調']), { w: 340, cls: 'card green tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-l1', 420, 116, '<div class="hd">現場では · 現場では</div>' + J(['人手が足りない', 'ひとでがたりない', '人が足りない']), { w: 340, cls: 'card red tjlptn2-box hidden' }) +
      I('tjlptn2-core-u-pr', 20, 62, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(UE_PR), { w: 760, cls: 'card gray hidden' }) +
      I('tjlptn2-core-u-ch', 40, 62, '<div class="hd">空所を埋める · うえで の前はどの形？</div>' + gaps('tjlptn2-core-u', UE_Q), { w: 720, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-u-moral', 'た + うえで = A をしてから · 辞書形 + うえで = A をするとき'),
    steps: [
      { line: ueAt('# 〜うえで', '①', '②', '③'), say: '<b>うえで</b>（上で）には三つの使い方があり、前の形でどれを読んでいるかがわかります。', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['〜うえで', 'うえで', '三つの使い方']));
        ueMeans(a, -1);
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m');
        UE_M.forEach(function (m, k) { a.later(300 + k * 400, function () { a.flash('tjlptn2-core-u-m' + k); }); });
      }, wait: 3600 },
      { line: ueAt('① V-た', '# ① 手順', '確認したうえで'), say: '① <b>V-た + うえで</b>：まず A を慎重に行い、<b>それから初めて</b> B。契約書や申込書によく出ます。', run: function (a) {
        ueLine(a, 'u1', ['① 〜たうえで', 'たうえで', 'A をしてから']);
      }, wait: 4200 },
      { line: ueAt('① V-た', '# ① 手順'), say: 'ビジネスでは慎重で責任感のある響きになります：「家族と相談した<b>うえで</b>お返事します。」', run: function (a) {
        ueLine(a, 'u2', ['① 〜たうえで', 'たうえで', '慎重な最初の段階']);
      }, wait: 4000 },
      { line: ueAt('てから = 単なる順序'), say: '<b>てから</b>と比べましょう。てから は単なる出来事の順序です。<b>うえで</b> は A が B の前に必要な段階だと言います。ただの「それから」ではありません。', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['てから と うえで', 'てから と うえで', '単なる順序と必要な段階']));
        ueMeans(a, 0);
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-cmp');
      }, wait: 4200 },
      { line: ueAt('② V-辞書形', '# ② 場面', '働くうえで'), say: '② <b>辞書形 + うえで</b>：「A をするとき」「A のために」。A は場面で、B はその中で大切なことです。', run: function (a) {
        ueFrame(a, 'u3', ['② 〜するうえで', 'するうえで', 'A をするとき']);
      }, wait: 4200 },
      { line: ueAt('② V-辞書形', '# ② 場面'), say: 'B にはよく<b>大切だ、必要だ、欠かせない</b>、役に立つ のような重要さを表す言葉が来ます。', run: function (a) {
        ueFrame(a, 'u4', ['② 〜するうえで', 'するうえで', 'A にとって B が大切']);
      }, wait: 4000 },
      { line: ueAt('③ N の', '# ③ 観点', 'データの上では'), say: '③ <b>N の上では</b>：「N の面では」。データの上では順調だ。書類の上では問題ないが、現場では人が足りない。', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['③ 〜の上では', 'のうえでは', '〜の上では']));
        a.text('tjlptn2-core-u-s', J(['データの上では順調だが、現場では人手が足りない。', 'データのうえではじゅんちょうだが、げんばではひとでがたりない。', '数字の上では順調だが、現場では人が足りない。']));
        ueMeans(a, 2);
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-m tjlptn2-core-u-l0 tjlptn2-core-u-l1 tjlptn2-core-u-s');
      }, wait: 4400 },
      { line: ueAt('# 注意'), say: '動詞の形で意味が変わります。手順の順序 → <b>た</b>形。一般的な場面 → <b>辞書形</b>。', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['注意', 'ちゅうい', '形が決める']));
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-pr');
        a.flash('tjlptn2-core-u-pr', 'shake');
      }, wait: 4400 },
      { line: ueAt('# 練習'), say: '空所ごとに形を選び、横に出る理由を確認しましょう。', run: function (a) {
        a.text('tjlptn2-core-u-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, UE_ALL, 'tjlptn2-core-u-st tjlptn2-core-u-ch');
        gapsRun(a, 'tjlptn2-core-u', UE_Q, 1000, 800, function () { a.show('tjlptn2-core-u-moral'); });
      }, wait: 5200 }
    ]
  });

  /* ======================= 4. 名詞化 · nominalisation ======================= */
  var nmCode = [
    '# 名詞化 · 節を名詞にする',
    '文 → 名詞 · それを主語や目的語として使う',
    '',
    '# の と こと',
    'の · 場面：見たり聞いたりすること（見える・聞こえる）',
    'こと · 考え、事実、決まり（〜ことにする）',
    '趣味は〜ことです · です / だ の前は こと',
    '〜のは…だ · 最後に焦点を置く',
    '',
    '# 〜さ と 〜み',
    '〜さ · 測れる程度（深さ・重さ）',
    '〜み · 感じられる性質（深み・重み）',
    '',
    '# 漢語の接尾辞 · 名詞を作る接尾辞',
    '〜化 · 〜になること · 〜性 · 性質 · 〜的 · 〜の性質を持つ',
    '',
    '# 書き言葉 · 書き言葉は節を名詞に詰め込む',
    '遅れた → 遅れ · 始まる → 開始',
    '',
    '# 練習 · 空所を埋める'
  ];
  var nmAt = finder(nmCode, 'n2-nominal');
  /* adjective → 〜さ / 〜み: adj, さ-noun, み-noun, reading, meanings */
  var NM_A = [
    ['深い', '深さ', '深み', 'ふかさ · ふかみ', '深み · 味わい'],
    ['重い', '重さ', '重み', 'おもさ · おもみ', '重み · 重要さ'],
    ['楽しい', '楽しさ', '楽しみ', 'たのしさ · たのしみ', '楽しみ · 待ち遠しいこと'],
    ['強い', '強さ', '強み', 'つよさ · つよみ', '強み · 長所']
  ];
  if (NM_A.some(function (r) { var st = r[0].slice(0, -1); return r[1] !== st + 'さ' || r[2] !== st + 'み'; })) fail('n2-nominal: adjective data');
  /* suffixes: suffix, meaning, two examples [word, reading, english] */
  var NM_S = [
    ['〜化', '〜化、〜になること', [['高齢化', 'こうれいか', '高齢化社会'], ['デジタル化', 'デジタルか', 'デジタル化']], 'blue'],
    ['〜性', '〜性、性質', [['安全性', 'あんぜんせい', '安全性'], ['可能性', 'かのうせい', '可能性']], 'green'],
    ['〜的', '〜的', [['経済的', 'けいざいてき', '経済的、安い'], ['具体的', 'ぐたいてき', '具体的']], 'purple']
  ];
  NM_S.forEach(function (s) { s[2].forEach(function (w) { if (w[0].slice(-1) !== s[0].slice(-1)) fail('n2-nominal: suffix data'); }); });
  var NM_Q = [
    ['隣の部屋で誰かが話している', 'が聞こえた。', 'の', '隣の部屋でだれかが話しているのが聞こえた。', '聞こえる音 → の'],
    ['私の夢は、自分の店を持つ', 'だ。', 'こと', '私の夢は自分の店を持つことだ。', 'だ の前 → こと'],
    ['この湖の深', 'は約三十メートルだ。', 'さ', 'この湖は深さが約30メートルある。', '測れるもの → 〜さ']
  ];
  checkQ(NM_Q, 'n2-nominal');
  var NM_ALL = ['tjlptn2-core-n-st', 'tjlptn2-core-n-cl', 'tjlptn2-core-n-ar', 'tjlptn2-core-n-cp', 'tjlptn2-core-n-sn', 'tjlptn2-core-n-no', 'tjlptn2-core-n-ko',
    'tjlptn2-core-n-ex', 'tjlptn2-core-n-fo', 'tjlptn2-core-n-aj', 'tjlptn2-core-n-ae', 'tjlptn2-core-n-sf', 'tjlptn2-core-n-sp', 'tjlptn2-core-n-wr', 'tjlptn2-core-n-ch', 'tjlptn2-core-n-moral'];
  var nmKind = function (a, k) {
    a.rm('tjlptn2-core-n-no tjlptn2-core-n-ko', ON + ' ' + DIM);
    if (k === 'no') { a.add('tjlptn2-core-n-no', ON); a.add('tjlptn2-core-n-ko', DIM); }
    if (k === 'ko') { a.add('tjlptn2-core-n-ko', ON); a.add('tjlptn2-core-n-no', DIM); }
  };
  S.push({
    level: 'core', id: 'n2-nominal', title: '節を名詞にする', pillar: '文法', file: 'n2-nominal.md',
    tag: '書き言葉では節全体を名詞に詰め込みます：<b>の</b>と<b>こと</b>、<b>〜さ</b>と<b>〜み</b>、そして接尾語<b>〜化・〜性・〜的</b>。',
    code: nmCode.join('\n'),
    html: strip('tjlptn2-core-n-st') +
      I('tjlptn2-core-n-cl', 60, 70, '<div class="hd">節 · 文</div>' + J(['若者が地方から都市へ移る', 'わかものがちほうからとしへうつる', '若者が地方から都市へ移る']), { w: 420, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-ar', 500, 96, '→', { w: 50, cls: 'tjlptn2-core-arrow hidden' }) +
      I('tjlptn2-core-n-cp', 470, 170, '<div class="hd">名詞 · 名詞</div>' + J(['若者の都市への移動', 'わかもののとしへのいどう', '若者の都市への移動']), { w: 300, cls: 'card purple tjlptn2-box tjlptn2-core-cap hidden' }) +
      I('tjlptn2-core-n-sn', 60, 290, '<div class="hd">…これで主語になれる</div>' + J(['<mark>若者の都市への移動</mark>が進んでいる。', 'わかもののとしへのいどうがすすんでいる。', '若者の都市への移動が続いている。']), { w: 680, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-no', 40, 66, '<div class="hd">の · 場面</div><div class="tjlptn2-note" style="margin-top:0">見る、聞く、待つ、手伝うもの</div>' +
        J(['子どもたちが公園で遊んでいる<mark>の</mark>が見える。', 'こどもたちがこうえんであそんでいるのがみえる。', '公園で子どもたちが遊んでいるのが見える。']), { w: 350, cls: 'card blue tjlptn2-box tjlptn2-hl hidden' }) +
      I('tjlptn2-core-n-ko', 410, 66, '<div class="hd">こと · 考え</div><div class="tjlptn2-note" style="margin-top:0">事実、決まり、予定。決まった形 〜ことにする、〜ことがある</div>' +
        J(['毎朝三十分歩く<mark>こと</mark>にしている。', 'まいあささんじゅっぷんあるくことにしている。', '毎朝30分歩くことにしている。']), { w: 350, cls: 'card green tjlptn2-box tjlptn2-hl hidden' }) +
      I('tjlptn2-core-n-ex', 40, 250, '', { w: 720, cls: 'card gray tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-fo', 80, 120, '<div class="hd">〜のは…だ · 焦点は最後に</div><span class="tjlptn2-sgs">' +
        ['大切な', 'のは', '、', '毎日続ける', 'こと', 'だ。'].map(function (t, k) { return '<span class="tjlptn2-sg ' + (k === 1 || k === 4 ? 'purple' : 'gray') + '" id="tjlptn2-core-n-f' + k + '">' + t + '</span>'; }).join('') +
        '</span><span class="tjlptn2-ka">たいせつなのは、まいにちつづけることだ。</span><span class="tjlptn2-en">大切なのは毎日続けることです。</span>', { w: 640, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-aj', 40, 70, '<div class="hd">い形容詞 → 名詞 · 〜さ（程度）と 〜み（感覚）</div><div class="tjlptn2-core-adj">' +
        NM_A.map(function (r, k) {
          return '<div id="tjlptn2-core-n-a' + k + '"><b>' + r[0] + '</b><i>↓</i><b><span class="tjlptn2-core-sa">' + r[1] + '</span> · <span class="tjlptn2-core-mi">' + r[2] + '</span></b><small>' + r[3] + '</small><small>' + r[4] + '</small></div>';
        }).join('') + '</div><div class="tjlptn2-note"><b>さ</b>はほとんどのい形容詞に付きます。<b>み</b>は一部だけなので、言葉として覚えましょう。</div>', { w: 720, cls: 'card blue hidden' }) +
      I('tjlptn2-core-n-ae', 40, 276, '<div class="tjlptn2-pair" style="margin-top:0"><div class="tjlptn2-li" style="--c: var(--blue)">' +
        J(['この川の<mark>深さ</mark>は二メートルほどだ。', 'このかわのふかさはにメートルほどだ。', 'この川は深さが2メートルほどある。（程度）']) + '</div><div class="tjlptn2-li" style="--c: var(--purple)">' +
        J(['この絵には不思議な<mark>深み</mark>がある。', 'このえにはふしぎなふかみがある。', 'この絵には不思議な深みがある。（感覚）']) + '</div></div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-core-n-sf', 40, 70, '<div class="hd">漢語 + 接尾語 → 新しい名詞や形容詞</div><div class="tjlptn2-grid" style="grid-template-columns: 150px 1fr 1fr">' +
        NM_S.map(function (s, k) {
          return '<div class="tjlptn2-c ' + s[3] + '" id="tjlptn2-core-n-s' + k + '"><b>' + s[0] + '</b><small>' + s[1] + '</small></div>' +
            s[2].map(function (w) { return '<div><b>' + w[0] + '</b><small>' + w[1] + ' · ' + w[2] + '</small></div>'; }).join('');
        }).join('') + '</div><div class="tjlptn2-note">〜的 はな形容詞になります：具体的<b>な</b>例、経済的<b>に</b>。</div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-core-n-sp', 60, 70, '<div class="hd">話し言葉 · 節</div>' + J(['電車が<mark>遅れた</mark>ので、会議が<mark>始まる</mark>のが遅くなった。', 'でんしゃがおくれたので、かいぎがはじまるのがおそくなった。', '電車が遅れたので、会議が遅れて始まった。']), { w: 680, cls: 'card blue tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-wr', 60, 210, '<div class="hd">書き言葉 · 名詞</div>' + J(['電車の<mark>遅れ</mark>により、会議の<mark>開始</mark>が遅れた。', 'でんしゃのおくれにより、かいぎのかいしがおくれた。', '電車の遅れにより、会議の開始が遅れた。']), { w: 680, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-core-n-ch', 60, 66, '<div class="hd">空所を埋める · の、こと、さ のどれ？</div>' + gaps('tjlptn2-core-n', NM_Q), { w: 680, cls: 'card gray hidden' }) +
      moral('tjlptn2-core-n-moral', '場面は の、考えは こと。そして書き言葉は名詞が大好き'),
    steps: [
      { line: nmAt('# 名詞化', '文 → 名詞'), say: '節全体が一つの<b>名詞</b>になれます。すると新しい文の主語になれます。新聞はこうして短くまとめています。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['名詞化', 'めいしか', '節 → 名詞']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-cl tjlptn2-core-n-ar tjlptn2-core-n-cp tjlptn2-core-n-sn');
        a.flash('tjlptn2-core-n-cp');
      }, wait: 4200 },
      { line: nmAt('# の と こと', 'の · 場面', 'こと · 考え'), say: '日常の名詞化は二つ：知覚する場面には<b>の</b>、考え・事実・決まりには<b>こと</b>。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['の と こと', 'の と こと', '場面か考えか']));
        nmKind(a, null);
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-no tjlptn2-core-n-ko');
      }, wait: 4000 },
      { line: nmAt('の · 場面'), say: '<b>見える、聞こえる、見る、聞く</b>では動作そのものを見聞きするので の を使います。こと だと、それ<b>について</b>聞いただけになります。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['の · 見える・聞こえる', 'の', '知覚する場面']));
        nmKind(a, 'no');
        a.text('tjlptn2-core-n-ex', '<div class="hd">同じ動詞、違う意味</div>' +
          '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-yes">' + J(['彼が歌う<mark>の</mark>を聞いた。', 'かれがうたうのをきいた。', '彼が歌うのを聞いた。（その場にいた）']) + '</div>' +
          '<div class="tjlptn2-li">' + J(['彼が歌う<mark>こと</mark>を聞いた。', 'かれがうたうことをきいた。', '彼が歌うことを聞いた。（話として）']) + '</div></div>');
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-no tjlptn2-core-n-ko tjlptn2-core-n-ex');
      }, wait: 4400 },
      { line: nmAt('こと · 考え', '趣味は〜ことです'), say: '「趣味は…」の<b>です / だ</b>の前や、〜ことにする のような決まった形では<b>こと</b>しか使えません。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['こと · 考え・事実', 'こと', '考えや事実']));
        nmKind(a, 'ko');
        a.text('tjlptn2-core-n-ex', '<div class="hd">です / だ の前は こと</div>' +
          '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(['私の趣味は写真を撮る<mark>こと</mark>です。', 'わたしのしゅみはしゃしんをとることです。', '私の趣味は写真を撮ることです。']) + '</div>' +
          '<div class="tjlptn2-li tjlptn2-no">✗ ' + J(['私の趣味は写真を撮る<mark>の</mark>です。', 'わたしのしゅみはしゃしんをとるのです。', '趣味ではなく説明のように聞こえる']) + '</div></div>');
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-no tjlptn2-core-n-ko tjlptn2-core-n-ex');
      }, wait: 4400 },
      { line: nmAt('〜のは…だ'), say: '<b>〜のは…だ</b>は大切な部分を最後に移します：「大切なのは…毎日続けることだ。」一行に の と こと の両方が出てきます。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['〜のは…だ', 'のは…だ', '焦点は最後に']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-fo');
        [0, 1, 2, 3, 4, 5].forEach(function (k) { a.rm('tjlptn2-core-n-f' + k, ON); });
        a.later(500, function () { a.add('tjlptn2-core-n-f1', ON); });
        a.later(1300, function () { a.add('tjlptn2-core-n-f3 tjlptn2-core-n-f4', ON); });
      }, wait: 4200 },
      { line: nmAt('# 〜さ と 〜み', '〜さ ·', '〜み ·'), say: 'い形容詞は<b>〜さ</b>（測れる程度）や<b>〜み</b>（感じる性質）で名詞になります。強み = 長所。面接で役に立ちます。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['〜さ と 〜み', 'さ と み', '程度か感覚か']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-aj');
        a.later(300 + NM_A.length * 350, function () { a.show('tjlptn2-core-n-ae'); });
        NM_A.forEach(function (r, k) { a.later(300 + k * 350, function () { a.flash('tjlptn2-core-n-a' + k); }); });
      }, wait: 4600 },
      { line: nmAt('# 漢語の接尾辞', '〜化 ·'), say: '漢語の接尾語で新しい言葉ができます：<b>〜化</b>（〜になること）、<b>〜性</b>（性質）、<b>〜的</b>（〜の性質を持つ）。N2の記事にはたくさん出てきます。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['〜化・〜性・〜的', 'か・せい・てき', '名詞を作る接尾語']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-sf');
        NM_S.forEach(function (s, k) { a.later(300 + k * 400, function () { a.flash('tjlptn2-core-n-s' + k); }); });
      }, wait: 4400 },
      { line: nmAt('# 書き言葉', '遅れた → 遅れ'), say: '書き言葉では動詞が名詞になります：遅れた → <b>遅れ</b>、始まる → <b>開始</b>。同じ事実でも、短く改まった文になります。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['書き言葉', 'かきことば', '節 → 名詞']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-sp');
        a.later(900, function () { a.show('tjlptn2-core-n-wr'); });
      }, wait: 4400 },
      { line: nmAt('# 練習'), say: '空所を埋めましょう：聞こえる音、だ の前の夢、そして測った大きさ。', run: function (a) {
        a.text('tjlptn2-core-n-st', J(['練習', 'れんしゅう', '空所を埋める']));
        paint(a, NM_ALL, 'tjlptn2-core-n-st tjlptn2-core-n-ch');
        gapsRun(a, 'tjlptn2-core-n', NM_Q, 1000, 800, function () { a.show('tjlptn2-core-n-moral'); });
      }, wait: 5200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-dearu': {
      facts: [
        ['である体', 'レポート、作文、論文、社説の改まった普通体。文末は である、ではない、であった、であろう'],
        ['だ と である', 'どちらも普通体。である のほうが改まって客観的に聞こえるので、公に向けた文章に合う'],
        ['動詞とい形容詞', 'である は付かない：普通形を使う（増える、高い）。である は名詞とな形容詞のあとだけ'],
        ['書き言葉の接続', 'しかし、だが、また、さらに、したがって が、話し言葉の でも、だけど、それから の代わりになる'],
        ['これは非公式の練習です', 'ここの文はすべてオリジナル。このトラックは公式のJLPTとは関係ない']
      ],
      pitfalls: [
        '一つの作文やレポートで です・ます と である を混ぜること。',
        '高いである や 増えるである と書くこと：である はい形容詞や動詞のあとには決して付かない。',
        '改まった文章に話し言葉の接続（でも、だから）を残すこと：しかし、したがって を使う。',
        '取引先へのメールで である を使うこと：ビジネスメールは です・ます のまま。'
      ],
      uses: [
        'N2の作文、コラム、説明文を読む。ほとんどが である体。',
        '日本語で大学のレポートや社内の研究メモを書く。',
        '記事の中の引用を見つける：急に です・ます の行があれば、たいていだれかの発言。'
      ],
      interview: [
        { q: 'です・ます より である を選ぶのはどんなときですか。', a: '特定の相手に向けない文章のとき：レポート、作文、論文です。メールや手紙のように人に向けたものは です・ます のままです。' },
        { q: '便利でしょう と 難しいでしょう を書き言葉にするとどうなりますか。', a: '便利であろう（な形容詞）と 難しいだろう（い形容詞。とても改まった文章では 難しいであろう も見られます）。' }
      ]
    },
    'n2-contrast': {
      facts: [
        ['にもかかわらず', '「〜なのに」。改まった言い方。B は予想外で、驚きや批判を伴うことが多い。文頭にも置ける：それにもかかわらず'],
        ['ものの', '「〜ではあるが」。A を事実と認め、限界や現実とのずれを加える。〜たものの の形が多い'],
        ['のに', '日常の「〜のに」。話し手自身の気持ち（残念さ、後悔）がこもる'],
        ['接続', '普通形 + にもかかわらず / ものの。N / な形容詞 + (である) にもかかわらず。な形容詞 + な / N + である + ものの'],
        ['制限', 'どちらのあとも、B に依頼、命令、「〜よう」は来ない']
      ],
      pitfalls: [
        'ものの や にもかかわらず のあとに依頼を置くこと（難しいものの、やってください ✗）。',
        'B がまさに予想どおりなのに にもかかわらず を使うこと。',
        '休日なものの と書くこと：名詞は である を取る（休日であるものの）。',
        '改まったレポートで のに を使うこと：感情的に聞こえる。にもかかわらず は中立的。'
      ],
      uses: [
        'ニュースや報告：警告にもかかわらず、多くの人が集まった。',
        '仕事の自己評価：目標は達成したものの、課題も残った。',
        'N2の読解。どちらも予想から現実への転換を示す。'
      ],
      interview: [
        { q: 'にもかかわらず と ものの の違いは何ですか。', a: 'にもかかわらず は、B が A から予想されることに反することを強調し、驚きを伴うことが多いです。ものの はまず A が事実だと認め、現実がそれに及ばないことを言います。' },
        { q: '改まったレポートで のに が不自然なのはなぜですか。', a: 'のに には残念さのような書き手の個人的な気持ちがこもるからです。レポートでは中立的な にもかかわらず や ものの が好まれます。' }
      ]
    },
    'n2-uede': {
      facts: [
        ['V-た + うえで', 'A をしてから（必要で慎重な最初の段階として）B：確認したうえで、サインする'],
        ['V-辞書形 / N の + うえで', 'A をするとき、A のために。B はたいてい 大切だ、必要だ、欠かせない、役に立つ'],
        ['N の上では / N上', 'N の面では、N の上で：計算の上では、法律上、書類上'],
        ['〜たうえでの + N', '修飾語になる：十分に話し合ったうえでの決定']
      ],
      pitfalls: [
        '「〜してから」の意味で辞書形を使うこと：確認するうえで、サインしてください ✗。',
        '日常の単純な順序に うえで を使うこと（手を洗ったうえで食べる は堅苦しい）。てから で十分。',
        '〜うえで と 〜うえに（「〜に加えて」）を混同すること：安いうえに、おいしい。'
      ],
      uses: [
        'ビジネスの返事：社内で検討したうえで、ご連絡いたします。',
        '契約書や申込書：内容をご確認のうえ、ご署名ください（書き言葉の短い形 ご〜のうえ）。',
        '作文：社会で生きていくうえで、コミュニケーション力は欠かせない。'
      ],
      interview: [
        { q: '検討したうえで、ご連絡いたします は取引先に何を伝えますか。', a: 'きちんと社内で話し合ってから答えるということです。その場で答えるのを避ける、慎重で丁寧な言い方です。' },
        { q: '①と②の意味をすばやく見分けるには？', a: 'うえで の前の動詞の形を見ます：た形なら「〜してから」、辞書形なら「〜するとき・〜のために」です。' }
      ]
    },
    'n2-nominal': {
      facts: [
        ['の', '具体的な場面を名詞化する。知覚動詞（見る、聞く、見える、聞こえる）や 待つ、手伝う、止める では必須'],
        ['こと', '考えや事実を名詞化する。です / だ の前（夢は〜ことだ）や決まった形（〜ことにする、〜ことがある、〜ことができる）では必須'],
        ['〜のは…だ', '焦点の構文：新しい部分や大切な部分を最後に置く'],
        ['〜さ / 〜み', 'さ = 測れる程度（深さ）。み = 感じる性質で、一部の形容詞だけ（深み、重み、楽しみ、強み）'],
        ['〜化・〜性・〜的', '漢語の接尾語：〜化、〜性、〜的。〜的 の言葉はな形容詞として働く']
      ],
      pitfalls: [
        '知覚動詞に こと を使うこと：彼が歌うことを聞いた は、歌そのものではなく話を聞いたという意味。',
        '定義で だ の前に の を使うこと：夢は店を持つのだ は説明のように聞こえる。',
        'どの形容詞からも み を作ること：高み や 弱み はあるが、ほとんどの形容詞は さ しか取らない。',
        '〜的 のあとの な を忘れること：具体的例 ✗ → 具体的な例 ✓。'
      ],
      uses: [
        '見出しや報告書を読む。節を名詞に詰め込んでいる（開始、移動、増加）。',
        '面接：私の強みは〜ことです。',
        '簡潔な報告書の文を書く：〜の遅れにより、〜の増加に伴い。'
      ],
      interview: [
        { q: '子どもが遊んでいるのが見える が正しく、こと が誤りなのはなぜですか。', a: '見える は具体的な場面を知覚するので の が必要です。こと は抽象的な考えや事実に使います。' },
        { q: '売り上げが増えた を名詞句にしてください。', a: '売り上げの増加。動詞が漢語の名詞になり、主語は の を取ります。' }
      ]
    }
  });
})();

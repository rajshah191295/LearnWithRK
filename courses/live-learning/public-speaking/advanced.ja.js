/* Public Speaking track: Advanced lessons (level 'adv'): speaking off the cuff, holding attention with stories
 * and resets, microphones, big rooms and online talks. Stage is 800 x 450 px. NOTES panel lines are looked up
 * by fixed keys (N.at). Every step paints its full end state (K.paint), so a deep link lands on the same
 * picture as playback. Every class and id starts with pbs (CSS: advanced.css; shared kit in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('pbs1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  /* a small person: body, head, eyes and three mouths (ok / happy / sad) */
  var FIG = '<svg class="pbs-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pbs-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="pbs-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pbs-eye" cx="27" cy="18.5" r="1.8"/><circle class="pbs-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pbs-mo pbs-mo-ok" d="M27 26.5 L37 26.5"/><path class="pbs-mo pbs-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pbs-mo pbs-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var figHtml = function (name, role) { return FIG + '<b>' + name + '</b><small>' + role + '</small>'; };
  var mood = function (a, id, m) { a.rm(id, 'pbs-hap pbs-sad'); if (m) a.add(id, 'pbs-' + m); };

  var S = [];

  /* ======================= 1. Speaking Off the Cuff ======================= */
  (function () {
    var K = kit('pbs3a-'), it = K.it;
    var N = notes('impromptu', [
      ['h', '# 即興で話す'],
      ['h1', '準備の時間がない？ 決まった型を使う'],
      ['', ''],
      ['bt', '# 数秒を稼ぐ'],
      ['bt1', '- 質問を繰り返し、ひと呼吸おく'],
      ['bt2', '- 話し始める前に答えを決める'],
      ['', ''],
      ['pr', '# 約 1 分の PREP'],
      ['pr1', '- P：Point、答えを 1 行で'],
      ['pr2', '- R：Reason、そう考える理由'],
      ['pr3', '- E：Example、具体的な例を 1 つ'],
      ['pr4', '- P：Point をもう一度、着地させる'],
      ['', ''],
      ['ot', '# ほかの型'],
      ['ot1', '- 過去、現在、未来'],
      ['ot2', '- 問題、解決策、効果'],
      ['', ''],
      ['st', '# 時間どおりに止める'],
      ['st1', '- 要点を着地させたら、話をやめる'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 呼吸して、型を選び、要点を着地させる']
    ]);
    var SEG = [10, 15, 25, 10], LIMIT = 60, RAMBLE = 75;
    var starts = SEG.map(function (s, i) { return SEG.slice(0, i).reduce(function (t, v) { return t + v; }, 0); });
    var TOTAL = starts[3] + SEG[3];
    if (TOTAL !== LIMIT || starts[2] !== 25 || RAMBLE <= LIMIT) throw new Error('impromptu: data drifted');
    var LET = ['P', 'R', 'E', 'P'], TONE = ['purple', 'blue', 'amber', 'purple'];
    var ring = '<svg class="pbs3a-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="pbs3a-bg" cx="50" cy="50" r="40" pathLength="60"/>' +
      SEG.map(function (s, i) {
        return '<circle id="pbs3a-g' + i + '" class="pbs3a-seg ' + TONE[i] + '" cx="50" cy="50" r="40" pathLength="60" stroke-dasharray="' + (s - 0.6) + ' ' + (60 - s + 0.6) + '" stroke-dashoffset="' + (-starts[i]) + '"/>';
      }).join('') + '</svg>';
    var BLOCKS = [
      ['結論', 'はい、10:00 に変えましょう。'],
      ['理由', '3 人が子どもの送りのあと 9:30 に始業します。'],
      ['例', '先週の火曜はチームの半分が遅れて参加し、全員の報告をやり直しました。'],
      ['結論', 'だから 10:00 なら全員が時間どおりにそろいます。']
    ];
    var html =
      it('mgr', 40, 30, figHtml('原さん', 'マネージャー'), { w: 64, cls: 'pbs-fig amber' }) +
      it('ask', 130, 18, '「Yuki さん、朝会を 10:00 に変える案、どう思う？」', { w: 300, cls: 'pbs-bub pbs-bl amber' }) +
      it('spk', 40, 190, figHtml('Yuki', 'エンジニア'), { w: 64, cls: 'pbs-fig blue' }) +
      it('ram', 140, 104, '<div class="hd">1 回目：考えながら話す</div><div class="pbs3a-zig">ええと…朝って…でも一方で…あとお客さんの電話も…まあ、場合によるかな？</div>' +
        '<div class="pbs-cap">' + fmt('{0} 秒話して、答えがはっきりしない', RAMBLE) + '</div>', { w: 380, cls: 'card red' }) +
      it('buy', 140, 104, '<div class="hd">3 秒を稼ぐ</div>「朝会を 10:00 に変える件ですね…」 <span class="pbs3a-br">ひと呼吸</span>', { w: 380, cls: 'card gray' }) +
      it('th', 140, 186, '答え：賛成。', { w: 130, cls: 'pbs-bub pbs-th purple' }) +
      it('clk', 560, 18, '<div class="hd">' + fmt('{0} 秒の答え', LIMIT) + '</div>' + ring +
        '<div class="pbs3a-sec"><b id="pbs3a-s">0</b> s</div>', { w: 220, cls: 'card gray' }) +
      BLOCKS.map(function (b, i) {
        return it('b' + i, 140 + i * 162, 232, '<div class="hd">' + LET[i] + ' · ' + b[0] + '</div>' + b[1] + '<div class="pbs-cap">' + fmt('{0} s', SEG[i]) + '</div>', { w: 152, cls: 'card ' + TONE[i] });
      }).join('') +
      it('oth', 140, 104, '<div class="hd">ほかの決まった型</div>' +
        '<div class="pbs-row"><span>過去・現在・未来</span><b>「以前は…今は…次は…」</b></div>' +
        '<div class="pbs-row"><span>問題・解決策・効果</span><b>「遅刻…10:00…全員そろう」</b></div>', { w: 400, cls: 'card purple' }) +
      I('pbs3a-moral', 0, 398, moralHtml('呼吸して、型を選び、要点を着地させる'), { w: 800, cls: 'moral hidden' });
    var segs = function (a, n) { for (var k = 0; k < 4; k++) a[k < n ? 'add' : 'rm']('pbs3a-g' + k, 'pbs3a-on'); a.text('pbs3a-s', String(n ? starts[n - 1] + SEG[n - 1] : 0)); };
    var blocks = function (n) { return [0, 1, 2, 3].slice(0, n).map(function (k) { return 'b' + k; }).join(' '); };
    S.push({
      level: 'adv', id: 'impromptu', title: '即興で話す', pillar: '即興', file: 'impromptu.md',
      tag: '突然話すよう頼まれたら？ 3 秒を稼ぎ、<b>PREP</b> のような決まった型を使います。結論、理由、例、結論です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: '週次ミーティングで、原さんが予告なしに Yuki に意見を求めます。準備の時間はなく、あるのは<b>数秒</b>だけです。', run: function (a) {
          K.paint(a, 'mgr ask spk clk'); segs(a, 0); mood(a, 'pbs3a-spk', 'sad');
        }, wait: 3600 },
        { line: N.at('h1'), say: fmt('Yuki はまず考えながら話してしまいます。「ええと…でも一方で…」が {0} 秒続き、誰も彼の答えがわかりません。', RAMBLE), run: function (a) {
          K.paint(a, 'mgr ask spk clk ram'); segs(a, 0); a.text('pbs3a-s', String(RAMBLE)); tone(a, 'pbs3a-clk', 'red'); mood(a, 'pbs3a-spk', 'sad');
        }, wait: 4000 },
        { line: N.at('bt', 'bt1'), say: '2 回目。彼は<b>質問を繰り返し</b>、ひと呼吸おきます。思慮深く聞こえ、3 秒を稼げます。', run: function (a) {
          K.paint(a, 'mgr ask spk clk buy'); segs(a, 0); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3800 },
        { line: N.at('bt2'), say: 'その数秒で、まず<b>答えを決めます</b>。賛成です。ほかの内容はすべて、その 1 行を支えるためにあります。', run: function (a) {
          K.paint(a, 'mgr ask spk clk buy th'); segs(a, 0); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3600 },
        { line: N.at('pr', 'pr1'), say: '<b>P、結論</b>：答えを 1 行で、最初に言います。原さんは 10 秒で彼の考えがわかります。', run: function (a) {
          K.paint(a, 'mgr ask spk clk th ' + blocks(1)); segs(a, 1); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3800 },
        { line: N.at('pr2'), say: '<b>R、理由</b>：理由は 5 つではなく 1 つ。3 人が 9:30 始業です。', run: function (a) {
          K.paint(a, 'mgr ask spk clk th ' + blocks(2)); segs(a, 2); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3600 },
        { line: N.at('pr3'), say: '<b>E、例</b>：みんなが覚えている具体例を 1 つ。先週の火曜は、どの報告も 2 回言うことになりました。', run: function (a) {
          K.paint(a, 'mgr ask spk clk th ' + blocks(3)); segs(a, 3); tone(a, 'pbs3a-clk', 'gray'); mood(a, 'pbs3a-spk', null);
        }, wait: 3800 },
        { line: N.at('pr4'), say: fmt('<b>P、もう一度結論</b>を言って着地させます。{0} + {1} + {2} + {3} = <b>{4} 秒</b>で、答えは明確です。', SEG[0], SEG[1], SEG[2], SEG[3], TOTAL), run: function (a) {
          K.paint(a, 'mgr ask spk clk ' + blocks(4)); segs(a, 4); tone(a, 'pbs3a-clk', 'green'); mood(a, 'pbs3a-spk', 'hap'); mood(a, 'pbs3a-mgr', 'hap');
        }, wait: 4000 },
        { line: N.at('ot', 'ot1', 'ot2', 'st', 'st1'), say: 'ほかの型も使えます。<b>過去・現在・未来</b>や<b>問題・解決策・効果</b>です。どの型でも、要点を着地させたら<b>止めます</b>。', run: function (a) {
          K.paint(a, 'mgr spk clk oth ' + blocks(4)); segs(a, 4); tone(a, 'pbs3a-clk', 'green'); mood(a, 'pbs3a-spk', 'hap'); mood(a, 'pbs3a-mgr', 'hap');
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: '言葉は準備できなくても、<b>型</b>は準備できます。呼吸して、型を選び、要点を着地させましょう。', run: function (a) {
          K.paint(a, 'mgr spk clk oth moral ' + blocks(4)); segs(a, 4); tone(a, 'pbs3a-clk', 'green'); mood(a, 'pbs3a-spk', 'hap'); mood(a, 'pbs3a-mgr', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Holding Attention: Stories and Resets ======================= */
  (function () {
    var K = kit('pbs3b-'), it = K.it;
    var N = notes('attention', [
      ['h', '# 注意を保つ'],
      ['h1', '話の長い中盤で注意は薄れる'],
      ['', ''],
      ['cu', '# 注意のカーブ'],
      ['cu1', '- 始まりと、終わりが近づいたときに高い'],
      ['cu2', '- 長い中盤でいちばん低い'],
      ['cu3', '- 単純化した図であり、厳密な法則ではない'],
      ['', ''],
      ['rs', '# 数分ごとにリセットする'],
      ['rs1', '- 実在する人の短いストーリー'],
      ['rs2', '- 会場が手を挙げて答える質問'],
      ['rs3', '- デモ、実物、ペースの変化'],
      ['', ''],
      ['sb', '# 4 つの場面でできたストーリー'],
      ['sb1', '- 誰：会場が思い描ける 1 人'],
      ['sb2', '- 困りごと：その人に何が起きたか'],
      ['sb3', '- 転機：その人が何を試したか'],
      ['sb4', '- 結果：何が変わったか、数字で'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- リセットを計画し、人のストーリーを語る']
    ]);
    /* a simplified attention model for a 20-minute talk, one value every 2 minutes (0-100) */
    var MIN = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
    var A = [90, 78, 64, 54, 47, 43, 42, 44, 50, 62, 80];
    var B = [90, 78, 66, 82, 74, 66, 80, 72, 66, 72, 85];
    var RESETS = [[6, 'ストーリー'], [12, '挙手'], [18, '「最後にひとつ」']];
    var avg = function (v) { return Math.round(v.reduce(function (s, x) { return s + x; }, 0) / v.length); };
    var low = Math.min.apply(null, A), lowAt = MIN[A.indexOf(low)];
    var CALLS = 9, MSGS = 1;
    if (avg(A) !== 59 || avg(B) !== 76 || low !== 42 || lowAt !== 12 || MIN.length !== A.length || B.length !== A.length) throw new Error('attention: data drifted');
    var px = function (m) { return 40 + m * 22; }, py = function (v) { return Math.round(180 - v * 1.6); };
    var path = function (v) { return v.map(function (y, i) { return (i ? 'L' : 'M') + px(MIN[i]) + ' ' + py(y); }).join(' '); };
    var chart = '<svg class="pbs3b-svg" viewBox="0 0 490 205" aria-hidden="true">' +
      '<path class="pbs3b-ax" d="M40 14 L40 180 L484 180"/>' +
      [0, 50, 100].map(function (v) { return '<text class="pbs3b-yl" x="34" y="' + (py(v) + 4) + '">' + v + '</text>'; }).join('') +
      [0, 5, 10, 15, 20].map(function (m) { return '<text class="pbs3b-xl" x="' + px(m) + '" y="197">' + m + '</text>'; }).join('') +
      RESETS.map(function (r, i) { return '<path id="pbs3b-m' + i + '" class="pbs3b-mk" d="M' + px(r[0]) + ' 14 L' + px(r[0]) + ' 180"/>'; }).join('') +
      '<circle id="pbs3b-low" class="pbs3b-low" cx="' + px(lowAt) + '" cy="' + py(low) + '" r="7"/>' +
      '<path id="pbs3b-la" class="pbs3b-ln pbs3b-a" pathLength="1" d="' + path(A) + '"/>' +
      '<path id="pbs3b-lb" class="pbs3b-ln pbs3b-b" pathLength="1" d="' + path(B) + '"/></svg>';
    var BEATS = [
      ['誰', '夜勤の看護師、Emi さん'],
      ['困りごと', fmt('シフト 1 回の交代に電話 {0} 本', CALLS)],
      ['転機', '共有シフト表アプリに交代を投稿した'],
      ['結果', fmt('今はメッセージ {0} 通で交代できる', MSGS)]
    ];
    var html =
      it('ch', 20, 20, '<div class="hd">Ryo の 20 分の話での注意（単純化）</div>' + chart, { w: 500, cls: 'card gray' }) +
      RESETS.map(function (r, i) { return it('r' + i, i < 2 ? 32 + px(r[0]) - 26 : 32 + px(r[0]) - 128, i < 2 ? 64 : 90, r[1], { w: i < 2 ? 0 : 124, cls: 'pbs-tag green' }); }).join('') +
      it('lowt', 32 + px(lowAt) - 70, 180, fmt('最低点：{1} 分で {0}', low, lowAt), { cls: 'pbs-tag red' }) +
      it('law', 20, 300, '説明用のモデルです。実際の注意は、会場、テーマ、時間帯によって変わります。', { w: 500, cls: 'pbs-box amber' }) +
      it('avg', 20, 300, '', { w: 500, cls: 'pbs-box green' }) +
      BEATS.map(function (b, i) {
        return it('b' + i, 540, 20 + i * 84, '<div class="hd">' + (i + 1) + ' · ' + b[0] + '</div>' + b[1], { w: 240, cls: 'card ' + ['blue', 'red', 'amber', 'green'][i] });
      }).join('') +
      I('pbs3b-moral', 0, 398, moralHtml('リセットを計画し、人のストーリーを語る'), { w: 800, cls: 'moral hidden' });
    var draw = function (a, la, lb) { a[la ? 'add' : 'rm']('pbs3b-la', 'drawn'); a[lb ? 'add' : 'rm']('pbs3b-lb', 'drawn'); };
    var marks = function (a, n) { for (var k = 0; k < RESETS.length; k++) a[k < n ? 'add' : 'rm']('pbs3b-m' + k, 'pbs3b-on'); };
    var lowOn = function (a, on) { a[on ? 'add' : 'rm']('pbs3b-low', 'pbs3b-on'); };
    var beats = function (n) { return [0, 1, 2, 3].slice(0, n).map(function (k) { return 'b' + k; }).join(' '); };
    var AVG = fmt('平均の注意：リセットなし <b>{0}</b> → あり <b>{1}</b>', avg(A), avg(B));
    S.push({
      level: 'adv', id: 'attention', title: '注意を保つ：ストーリーとリセット', pillar: '注意', file: 'attention.md',
      tag: '長い話の中盤では注意が下がります。数分ごとに<b>リセット</b>を計画しましょう。最も効くのは<b>人についてのストーリー</b>です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Ryo は病院の管理職にシフト管理アプリを紹介する <b>20 分</b>の枠を持っています。注意の動き方を単純なモデルで見てみます。', run: function (a) {
          K.paint(a, 'ch'); draw(a, 0, 0); marks(a, 0); lowOn(a, 0);
        }, wait: 3600 },
        { line: N.at('cu', 'cu1'), say: '注意は、すべてが新しい<b>始まりで高く</b>、終わりが近いと感じたときに再び上がります。', run: function (a) {
          K.paint(a, 'ch'); draw(a, 1, 0); marks(a, 0); lowOn(a, 0);
        }, wait: 3800 },
        { line: N.at('cu2'), say: fmt('長い中盤では下がります。変化のないスライドが続くと、このモデルでは {1} 分ごろに <b>{0}</b> まで落ちます。', low, lowAt), run: function (a) {
          K.paint(a, 'ch lowt'); draw(a, 1, 0); marks(a, 0); lowOn(a, 1);
        }, wait: 4000 },
        { line: N.at('cu3'), say: 'これは<b>法則ではなく図</b>として扱いましょう。「人はちょうど 10 分で集中が切れる」は経験則であり、測定された事実ではありません。', run: function (a) {
          K.paint(a, 'ch lowt law'); draw(a, 1, 0); marks(a, 0); lowOn(a, 1);
        }, wait: 4200 },
        { line: N.at('rs', 'rs1', 'rs2', 'rs3'), say: 'そこで Ryo は<b>リセット</b>を計画します。6 分にストーリー、12 分に挙手の質問、18 分に短いデモ付きの「最後にひとつ」です。', run: function (a) {
          K.paint(a, 'ch r0 r1 r2'); draw(a, 1, 0); marks(a, 3); lowOn(a, 0);
        }, wait: 4200 },
        { line: N.at('rs'), say: fmt('リセットのたびに、注意が深く沈む前に再び上がります。モデルでは平均が <b>{0}</b> から <b>{1}</b> になります。', avg(A), avg(B)), run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg'); draw(a, 1, 1); marks(a, 3); lowOn(a, 0); a.text('pbs3b-avg', AVG);
        }, wait: 4200 },
        { line: N.at('sb', 'sb1'), say: '最も強いリセットは<b>ストーリー</b>です。Ryo の話は、会場が思い描ける 1 人から始まります。夜勤の看護師、Emi さんです。', run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg ' + beats(1)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 3800 },
        { line: N.at('sb2', 'sb3'), say: fmt('<b>困りごと</b>：シフト 1 回の交代に電話が {0} 本必要でした。<b>転機</b>：共有シフト表に交代を投稿してみました。', CALLS), run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg ' + beats(3)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 4000 },
        { line: N.at('sb4'), say: fmt('<b>結果</b>を数字で：電話 {0} 本がメッセージ {1} 通になりました。管理職たちは機能一覧を忘れても、Emi さんの話は繰り返し語るでしょう。', CALLS, MSGS), run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg ' + beats(4)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: '注意が続くことを期待せず、<b>リセットを計画</b>しましょう。その中心は人についてのストーリーです。', run: function (a) {
          K.paint(a, 'ch r0 r1 r2 avg moral ' + beats(4)); draw(a, 1, 1); marks(a, 3); a.text('pbs3b-avg', AVG);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Microphones, Big Rooms and Online Talks ======================= */
  (function () {
    var K = kit('pbs3c-'), it = K.it;
    var N = notes('mic-room-online', [
      ['h', '# マイク、大きな会場、オンライン'],
      ['h1', '場によって伝え方は変わる'],
      ['', ''],
      ['mi', '# マイク'],
      ['mi1', '- ハンドマイク：口からこぶし 1 つ分'],
      ['mi2', '- 向きを変えてもマイクは口に向けたまま'],
      ['mi3', '- ピンマイク：胸の中央、あごから手のひら 1 つ分下'],
      ['mi4', '- 聴衆が来る前にサウンドチェック'],
      ['', ''],
      ['bg', '# 大きな会場'],
      ['bg1', '- ジェスチャーを大きく、ペースはゆっくり'],
      ['bg2', '- 要点ごとに新しい位置へ歩く'],
      ['', ''],
      ['on', '# オンライン'],
      ['on1', '- カメラは目の高さ、レンズを見る'],
      ['on2', '- 光は後ろではなく前から'],
      ['on3', '- チャットで反応をもらう'],
      ['on4', '- 音声の遅れのために一拍おく'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 機材を確認してから、場に合わせる']
    ]);
    var SEATS = 300, POINTS = ['なぜ', 'どうやって', '次へ'];
    var SPOTS = [[40, 60], [110, 40], [180, 60]];
    var CHECK = ['マイクはこぶし 1 つ分', '口に向ける', 'サウンドチェック済み', '要点ごとに 1 か所', 'カメラは目の高さ', '光は前から'];
    if (SPOTS.length !== POINTS.length || CHECK.length !== 6) throw new Error('mic-room-online: data drifted');
    var html =
      it('ttl', 20, 8, fmt('Sora：月曜は {0} 席のホール、金曜はオンライン', SEATS), { cls: 'pbs-lab' }) +
      it('mic', 20, 30, '<div class="hd">ハンドマイク</div><div class="pbs3c-mp">' +
        '<i class="pbs3c-face" id="pbs3c-face"></i><i class="pbs3c-mic" id="pbs3c-mk"></i>' +
        '<span class="pbs3c-lv"><em id="pbs3c-lv"></em></span></div><div class="pbs-cap" id="pbs3c-mc"></div>', { w: 240, cls: 'card gray' }) +
      it('room', 280, 30, '<div class="hd">' + fmt('ホール · {0} 席', SEATS) + '</div><div class="pbs3c-hall">' +
        SPOTS.map(function (s, i) { return '<b class="pbs3c-spot" id="pbs3c-sp' + i + '" style="left:' + s[0] + 'px;top:' + s[1] + 'px">' + POINTS[i] + '</b>'; }).join('') +
        '<i class="pbs3c-me" id="pbs3c-me"></i><span class="pbs3c-rows"></span></div><div class="pbs-cap" id="pbs3c-rc"></div>', { w: 240, cls: 'card gray' }) +
      it('cam', 540, 30, '<div class="hd">オンライン</div><div class="pbs3c-cam" id="pbs3c-cv">' +
        '<i class="pbs3c-lamp" id="pbs3c-lamp"></i><i class="pbs3c-head" id="pbs3c-hd"></i><i class="pbs3c-lens"></i>' +
        '<span class="pbs3c-chat" id="pbs3c-chat">チャット：+1 · 👍 · 「はい」</span></div><div class="pbs-cap" id="pbs3c-cc"></div>', { w: 240, cls: 'card gray' }) +
      it('chk', 20, 262, '<div class="hd">Sora のチェックリスト</div><div class="pbs3c-list">' +
        CHECK.map(function (c, i) { return '<span id="pbs3c-c' + i + '">' + c + '</span>'; }).join('') + '</div>', { w: 760, cls: 'card blue' }) +
      I('pbs3c-moral', 0, 398, moralHtml('機材を確認してから、場に合わせる'), { w: 800, cls: 'moral hidden' });
    var checks = function (a, n) { for (var k = 0; k < CHECK.length; k++) a[k < n ? 'add' : 'rm']('pbs3c-c' + k, 'pbs3c-ok'); };
    /* mic state: d = distance px from the mouth, lv = level %, turn = head turned */
    var mic = function (a, d, lv, t, cap, turn) {
      a.css('pbs3c-mk', 'left', (70 + d) + 'px'); a.css('pbs3c-lv', 'width', lv + '%');
      a[turn ? 'add' : 'rm']('pbs3c-face', 'pbs3c-turn'); a[turn ? 'add' : 'rm']('pbs3c-mk', 'pbs3c-tilt');
      tone(a, 'pbs3c-mic', t); a.text('pbs3c-mc', cap);
    };
    var spot = function (a, k) {
      var s = SPOTS[k];
      a.css('pbs3c-me', 'left', (s[0] + 6) + 'px'); a.css('pbs3c-me', 'top', (s[1] + 24) + 'px');
      for (var j = 0; j < SPOTS.length; j++) a[j === k ? 'add' : 'rm']('pbs3c-sp' + j, 'pbs3c-on');
    };
    var cam = function (a, eye, front, chat, cap, t) {
      a[eye ? 'add' : 'rm']('pbs3c-hd', 'pbs3c-eye'); a[front ? 'add' : 'rm']('pbs3c-lamp', 'pbs3c-front');
      a[front ? 'add' : 'rm']('pbs3c-cv', 'pbs3c-lit'); a[chat ? 'add' : 'rm']('pbs3c-chat', 'pbs3c-on');
      a.text('pbs3c-cc', cap); tone(a, 'pbs3c-cam', t);
    };
    var MIC_OK = 'こぶし 1 つ分：はっきり安定';
    var base = function (a, n) {
      mic(a, 34, 70, 'green', MIC_OK, false); spot(a, 0); a.text('pbs3c-rc', '');
      cam(a, false, false, false, '', 'gray'); checks(a, n);
    };
    S.push({
      level: 'adv', id: 'mic-room-online', title: 'マイク、大きな会場、オンライン', pillar: '場の設定', file: 'mic-room-online.md',
      tag: 'マイク、大きなホール、カメラ。どれも伝え方を変えます。<b>機材を確認</b>してから、ジェスチャー、動き、アイコンタクトを合わせましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Sora は同じ話を 2 回します。月曜はマイクを使って <b>{0} 席のホール</b>で、金曜は<b>オンライン</b>です。', SEATS), run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 0); mic(a, 34, 0, 'gray', '', false);
        }, wait: 3600 },
        { line: N.at('mi', 'mi1'), say: '唇に当てると、マイクは「p」のたびに響いて破裂音が出ます。<b>こぶし 1 つ分</b>離すと、声ははっきり安定します。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 0); mic(a, 2, 100, 'red', '近すぎ：響く、破裂音', false);
          a.later(1400, function () { mic(a, 34, 70, 'green', MIC_OK, false); checks(a, 1); });
        }, wait: 4200 },
        { line: N.at('mi2'), say: 'スクリーンのほうを向くときは、マイクも<b>口と一緒に向けます</b>。置いていくと、文の途中で声が消えます。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 2); mic(a, 34, 70, 'green', '口と一緒に動く：音量が保たれる', true);
        }, wait: 4000 },
        { line: N.at('mi3', 'mi4'), say: 'ピンマイクなら胸の中央、あごから手のひら 1 つ分下に付けます。どちらでも、人が来る前に<b>サウンドチェック</b>をします。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 3); mic(a, 34, 70, 'green', 'サウンドチェック：「ワン、ツー…後ろまで聞こえますか？」', false);
        }, wait: 4000 },
        { line: N.at('bg', 'bg1'), say: '25 列目からは、小さなジェスチャーは見えません。ジェスチャーを<b>大きく</b>し、少しゆっくり話して、後ろまで言葉を届けます。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 3); a.text('pbs3c-rc', '大きなジェスチャー · ゆっくりしたペース'); tone(a, 'pbs3c-room', 'blue');
        }, wait: 3800 },
        { line: N.at('bg2'), say: '要点ごとに、ステージ上の<b>自分の位置</b>を決めます。なぜ、どうやって、次へ。動くことで話題の切り替えが伝わります。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 4); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', '要点ごとに自分の位置');
          if (a.instant) { spot(a, 2); return; }
          spot(a, 0); a.later(900, function () { spot(a, 1); }); a.later(1800, function () { spot(a, 2); });
        }, wait: 4200 },
        { line: N.at('on', 'on1'), say: 'オンラインでは<b>レンズ</b>が聴衆です。ノートパソコンを目の高さまで上げ、画面の顔ではなくレンズを見ます。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 5); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', '要点ごとに自分の位置');
          cam(a, true, false, false, '目の高さ · レンズを見る', 'blue');
        }, wait: 4000 },
        { line: N.at('on2'), say: '後ろの窓のせいで、彼女は黒い影になっていました。<b>光を前</b>にすると、また顔が見えます。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 6); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', '要点ごとに自分の位置');
          cam(a, true, true, false, '光は後ろではなく前から', 'green');
        }, wait: 3800 },
        { line: N.at('on3', 'on4'), say: 'ほとんどの人がミュートなので、<b>チャットで反応</b>を求め、質問のあとは少し間をおきます。音声は遅れて届くからです。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk'); base(a, 6); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', '要点ごとに自分の位置');
          cam(a, true, true, true, 'チャットで反応 · 遅れのために一拍', 'green');
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: '同じ話でも場は 3 つ。<b>まず機材を確認</b>し、ジェスチャー、動き、アイコンタクトを場に合わせましょう。', run: function (a) {
          K.paint(a, 'ttl mic room cam chk moral'); base(a, 6); spot(a, 2); tone(a, 'pbs3c-room', 'green'); a.text('pbs3c-rc', '要点ごとに自分の位置');
          cam(a, true, true, true, 'チャットで反応 · 遅れのために一拍', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'impromptu': {
      facts: [
        ['即興スピーチ', '準備がほとんどない状態で話すこと：会議、面接、突然の乾杯'],
        ['PREP', 'Point、Reason、Example、Point：短い答えによく使う 4 部構成'],
        ['過去・現在・未来', '時間に沿った型：これまで、現在地、次にすること'],
        ['問題・解決策・効果', '説得の型：痛み、解決、得られるもの'],
        ['時間を稼ぐ', '質問を繰り返す、または考えるために間をおくこと。遅いのではなく思慮深く見える']
      ],
      pitfalls: [
        '答えが決まる前に話し始め、話しながら答えを探す。',
        '強い理由 1 つのほうが伝わるのに、理由を 5 つ挙げる。',
        '止まらない：要点のあとに「…だからまあ、つまり、基本的に…」と続ける。',
        '最初に謝る（「準備していないのですが…」）。その後の話への信頼が下がる。'
      ],
      uses: [
        '会議で意見を求められたとき。',
        '行動面接の質問（「…したときのことを話してください」）。',
        '送別会やイベントで、ひと言を頼まれたとき。'
      ],
      interview: [
        { q: '上司から予告なしに提案への意見を求められました。どう答えますか？', a: '質問を繰り返して少し時間をもらい、立場を決めてから PREP の順で話します。考えを 1 行で、理由を 1 つ、例を 1 つ、そしてもう一度考えを言います。そこで止めます。' },
        { q: '即興で話す練習はどうすればできますか？', a: 'テーマをランダムに引き、タイマーで 60 秒ずつ、PREP などの型を 1 つ使って答えます。いくつか録画し、要点が最初と最後に来ているか確認します。' }
      ]
    },
    'attention': {
      facts: [
        ['初頭効果と新近効果', '人は、並びの中盤より最初と最後をよく覚える傾向がある'],
        ['注意のリセット', '注意を取り戻す変化：ストーリー、質問、デモ、話し手の交代、休憩'],
        ['10 分ルール', '注意の持続時間についてよく言われる経験則。正確な数字の根拠は弱い'],
        ['ストーリーの場面', '誰、困りごと、転機、結果：仕事の話に使えるコンパクトな型'],
        ['具体的な細部', '名前、場所、数字。細部があるとストーリーを思い描きやすく、覚えやすい']
      ],
      pitfalls: [
        'ペースの変化がないまま 20 分スライドが続く。',
        '人が出てこない話（「ユーザーは…と感じました」）で、誰も思い描けない。',
        '長すぎる話、またはこの聴衆にとって要点がはっきりしない話。',
        'クイズや投票を、メッセージと関係のない飾りとして使う。'
      ],
      uses: [
        '研修：数分ごとにリセット、1 時間ごとに短い休憩。',
        '営業や製品の説明：顧客のストーリー 1 つが機能一覧に勝る。',
        'カンファレンス：ストーリーで始め、最後にそこへ戻る。'
      ],
      interview: [
        { q: '30 分の話で聴衆の関心をどう保ちますか？', a: '数分ごとにリセットを計画します。実在する人の短いストーリー、会場が答える質問、デモです。重要なメッセージは、注意が最も高い最初と最後に置きます。' },
        { q: 'ビジネスの話で良いストーリーとは？', a: '会場が思い描ける 1 人、実際の問題、その人が試したこと、数字のある具体的な結果。すべてを 1 分以内に収め、話の要点と結びつけます。' }
      ]
    },
    'mic-room-online': {
      facts: [
        ['ハンドマイク', '口に近づけて持ち（よく「こぶし 1 つ分」と言われる）、口に向けたままにする'],
        ['ピンマイク（ラベリア）', '服の胸の中央に留める。髪、アクセサリー、手でこすらない'],
        ['破裂音（ポップノイズ）', 'マイクが近すぎる、または口の真正面にあるときの「p」「b」のボンという音'],
        ['サウンドチェック', '聴衆が来る前に、本番のマイクと会場で行う短いテスト'],
        ['目の高さのカメラ', 'レンズを目の高さに置き、聴衆を見下ろさず、まっすぐ見る']
      ],
      pitfalls: [
        'ジェスチャーのたびにハンドマイクを下げ、文の半分が聞こえなくなる。',
        'テストのためにマイクを叩いたり、息を吹きかけたりする。',
        'カメラに映る背後に明るい窓がある。',
        'レンズではなく画面の顔を見て話し、目をそらしているように見える。'
      ],
      uses: [
        'PA 設備のあるカンファレンス会場、タウンホール、結婚式。',
        'ウェビナー、リモートの顧客デモ、オンライン面接。',
        'ハイブリッド会議：カメラと会場の両方に話し、会場からの質問は繰り返す。'
      ],
      interview: [
        { q: '大きなホールで話す前に何を確認しますか？', a: 'マイクとその距離、最後列からのサウンドチェック、リモコンとスクリーン、要点ごとに立つ位置、手の届く場所の水です。' },
        { q: 'オンラインの聴衆向けに、話をどう調整しますか？', a: 'カメラは目の高さ、前から十分な光、短いセクション、質問とチャットの呼びかけを増やし、ペースを少し落とし、音声の遅れのための間をとります。' }
      ]
    }
  });
})();

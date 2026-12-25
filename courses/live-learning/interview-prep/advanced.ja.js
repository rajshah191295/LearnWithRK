/* Interview Prep track: Advanced (level 'adv'): scaling a design, hard behavioural questions, getting unstuck.
 * Stage is 800 x 450 px. NOTES panel lines have fixed keys; steps find them with `at(...)`.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * People, companies and figures are fictional examples. CSS: advanced.css + core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };
  var big = function (n) { return n.toLocaleString('en-US'); };

  var S = [];

  /* ======================= 7. Scaling the Design ======================= */
  var L7 = notes([
    ['h', '# 設計をスケールさせる'],
    ['why', '数字が必要と言ったときだけ設計を大きくする'],
    ['', ''],
    ['h2', '# TinyHop の読み取り (見積もりから)'],
    ['n0', '- 平均で約 3,858 reads/s、ピーク時は 3×'],
    ['n1', '- 例: データベース 1 台で 2,000 reads/s を処理'],
    ['', ''],
    ['h3', '# 一手ずつ打つ'],
    ['m0', '- ステートレスなアプリサーバー → ロードバランサーの後ろに追加'],
    ['m1', '- よく使うコードをキャッシュ → 大半の読み取りは DB に届かない'],
    ['m2', '- リードレプリカ → 読み取り能力を増やす'],
    ['m3', '- キュー → 遅い処理 (クリック集計) を高速経路から外す'],
    ['', ''],
    ['h4', '# どの一手にもコストがある'],
    ['c0', '- キャッシュ: 削除したリンクが期限切れまで残ることがある'],
    ['c1', '- レプリカ: コピーが少し遅れることがある'],
    ['c2', '- キュー: 集計が遅れて届く。動かす部品も増える']
  ], 'scaling-design');
  var RPS = 3858, HIT = 0.8, PEAK = 3, CAP = 2000, MAXB = 5000;
  var LOAD = [RPS, RPS, Math.round(RPS * (1 - HIT)), Math.round(RPS * PEAK * (1 - HIT)), Math.round(RPS * PEAK * (1 - HIT))];
  var CAPS = [CAP, CAP, CAP, CAP, CAP * 2];
  var OK = LOAD.map(function (l, i) { return l <= CAPS[i]; });
  if (LOAD.join() !== '3858,3858,772,2315,2315' || OK.join() !== 'false,false,true,false,true') throw new Error('scaling-design: data drifted');
  var pc = function (v) { return (v / MAXB * 100) + '%'; };
  /* state k: 0 = one server, 1 = + load balancer, 2 = + cache, 3 = peak, 4 = + replica */
  var l7Load = function (a, k) {
    a.css('ipp-l7-fill', 'width', pc(LOAD[k])); tone(a, 'ipp-l7-fill', OK[k] ? 'green' : 'red');
    a.css('ipp-l7-cap ipp-l7-capl', 'left', pc(CAPS[k]));
    a.text('ipp-l7-capl', f('容量 {c}', { c: big(CAPS[k]) }));
    a.text('ipp-l7-val', big(LOAD[k]));
    a.text('ipp-l7-st', OK[k] ? 'OK ✓' : '過負荷');
    tone(a, 'ipp-l7-st', OK[k] ? 'green' : 'red');
    if (OK[k]) a.rm('ipp-l7-db', 'ipp-hot'); else a.add('ipp-l7-db', 'ipp-hot');
  };
  var node = function (id, x, y, w, hd, sub, t) {
    return I(id, x, y, '<div class="hd">' + hd + '</div><div class="ipp-sm">' + sub + '</div>', { w: w, cls: 'card ' + t + ' ipp-node hidden' });
  };
  S.push({
    level: 'adv', id: 'scaling-design', title: '設計をスケールさせる', pillar: 'システム設計', file: 'scaling-design.md',
    tag: '設計は<b>一手ずつ</b>大きくします。どの一手も数字に基づき、そのコストを口に出します。',
    code: L7.code,
    html:
      I('ipp-l7-bar', 20, 14, '<div class="ipp-bar" style="--lw:150px;margin-top:14px"><span>DB に届く reads/s</span><div class="ipp-trk">' +
        '<i class="ipp-fill red" id="ipp-l7-fill"></i><i class="ipp-cap" id="ipp-l7-cap"></i><em class="ipp-capl" id="ipp-l7-capl"></em></div><b id="ipp-l7-val"></b></div>',
        { w: 620, cls: 'card gray hidden' }) +
      I('ipp-l7-st', 660, 30, '', { cls: 'ipp-tag gray hidden' }) +
      svg(
        wire('ipp-l7-w0', 'M122 252 L148 252') +
        wire('ipp-l7-w1', 'M252 252 L288 150') + wire('ipp-l7-w2', 'M252 252 L288 252') + wire('ipp-l7-w3', 'M252 252 L288 334') +
        wire('ipp-l7-w4', 'M122 252 L288 252') +
        wire('ipp-l7-w5', 'M412 150 L448 150') +
        wire('ipp-l7-w6', 'M412 252 L618 252') +
        wire('ipp-l7-w7', 'M695 278 L695 300', { cls: 'dashed' }) +
        wire('ipp-l7-w8', 'M412 334 L448 334')) +
      node('ipp-l7-br', 20, 228, 100, 'ブラウザ', 'リダイレクト', 'gray') +
      node('ipp-l7-lb', 150, 228, 100, 'LB', '負荷を分散', 'purple') +
      node('ipp-l7-a1', 290, 126, 120, 'アプリ 2', 'ステートレス', 'green') +
      node('ipp-l7-a0', 290, 228, 120, 'アプリ 1', 'ステートレス', 'green') +
      node('ipp-l7-a2', 290, 310, 120, 'アプリ 3', 'ステートレス', 'green') +
      node('ipp-l7-ca', 450, 126, 140, 'キャッシュ', f('読み取りの {h}%', { h: HIT * 100 }), 'amber') +
      node('ipp-l7-db', 620, 228, 150, 'DB プライマリ', '書き込み + 読み取り', 'blue') +
      node('ipp-l7-rp', 620, 302, 150, 'リードレプリカ', 'コピー、読み取り専用', 'blue') +
      node('ipp-l7-q', 450, 310, 140, 'キュー', 'クリック集計は後で', 'purple') +
      I('ipp-l7-cost', 20, 92, '<div class="hd">コスト</div>' + li('ipp-l7-k0', 'キャッシュ: 削除後も古い') + li('ipp-l7-k1', 'レプリカ: 少し遅れる') + li('ipp-l7-k2', 'キュー: 集計が遅れる'), { w: 250, cls: 'card red hidden' }) +
      moral('ipp-l7-moral', '数字で一手を選び、そのコストを言う'),
    steps: [
      { line: L7.at('h', 'why'), say: 'まずは動く<b>いちばん単純な設計</b>から始めます。アプリサーバー 1 台とデータベース 1 台です。部品は数字が求めたときだけ足します。', run: function (a) {
        a.show('ipp-l7-br ipp-l7-a0 ipp-l7-db'); a.draw('ipp-l7-w4 ipp-l7-w6');
      }, wait: 3400 },
      { line: L7.at('h2', 'n0', 'n1'), say: f('見積もりは <b>{r} reads/s</b> でした。この例ではデータベース 1 台の処理能力は {c} なので、過負荷です。', { r: big(RPS), c: big(CAP) }), run: function (a) {
        a.show('ipp-l7-bar ipp-l7-st'); l7Load(a, 0);
      }, wait: 3800 },
      { line: L7.at('h3', 'm0'), say: 'アプリサーバーは状態を持たないので、ロードバランサーの後ろに<b>台数を増やせます</b>。ただし読み取りはすべて、まだデータベースに届きます。', run: function (a) {
        a.rm('ipp-l7-w4', 'drawn'); a.show('ipp-l7-lb ipp-l7-a1 ipp-l7-a2'); a.draw('ipp-l7-w0 ipp-l7-w1 ipp-l7-w2 ipp-l7-w3');
        l7Load(a, 1);
      }, wait: 3800 },
      { line: L7.at('m1'), say: f('<b>キャッシュ</b>が読み取りの {h}% をメモリから返します。データベースに届くのは {l} reads/s だけになりました。', { h: HIT * 100, l: big(LOAD[2]) }), run: function (a) {
        a.show('ipp-l7-ca'); a.draw('ipp-l7-w5'); l7Load(a, 2);
        a.later(400, function () { a.send('ipp-l7-a1', 'ipp-l7-ca', 'ヒット'); });
      }, wait: 3800 },
      { line: L7.at('n0'), say: f('ピーク時 ({p}×) には、キャッシュがあってもデータベースに <b>{l} reads/s</b> が届きます。また上限を超えました。', { p: PEAK, l: big(LOAD[3]) }), run: function (a) {
        l7Load(a, 3); a.flash('ipp-l7-bar');
      }, wait: 3600 },
      { line: L7.at('m2'), say: f('<b>リードレプリカ</b>を追加します。読み取りを受け持つコピーです。容量は {c} に倍増し、書き込みは引き続きプライマリへ送ります。', { c: big(CAPS[4]) }), run: function (a) {
        a.show('ipp-l7-rp'); a.draw('ipp-l7-w7'); l7Load(a, 4);
      }, wait: 3800 },
      { line: L7.at('m3'), say: 'クリックの集計は遅い処理です。<b>キュー</b>に入れれば、リダイレクトは速いまま、集計は後で書き込まれます。', run: function (a) {
        a.show('ipp-l7-q'); a.draw('ipp-l7-w8');
        a.later(400, function () { a.send('ipp-l7-a2', 'ipp-l7-q', '+1'); });
      }, wait: 3600 },
      { line: L7.at('h4', 'c0', 'c1', 'c2'), say: 'どの一手にも<b>コスト</b>があります。古いキャッシュ、レプリカの遅れ、遅れて届く集計、増える部品です。口に出して説明しましょう。', run: function (a) {
        a.show('ipp-l7-cost'); a.flash('ipp-l7-cost');
      }, wait: 3800 },
      { say: '数字で一手を選び、<b>そのコストを言う</b>。', run: function (a) {
        a.show('ipp-l7-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 8. Hard Behavioural Questions ======================= */
  var L8 = notes([
    ['h', '# 難しい行動面接の質問'],
    ['why', '自分を悪く見せるよう誘う質問。判断力を示す'],
    ['', ''],
    ['h2', '# 落とし穴 → よりよい答え'],
    ['q0', '- 失敗: 自分の本当のミスと、何を変えたか'],
    ['q1', '- 弱み: 本当で、直せる弱点と、その計画'],
    ['q2', '- 対立: 人ではなく仕事についての話'],
    ['q3', '- 退職理由: 何から逃げるかでなく、何に向かうか'],
    ['', ''],
    ['h3', '# 担当範囲 (スコープ) でレベルを示す'],
    ['s0', '- タスク → 機能 → プロジェクト → チームや会社'],
    ['s1', '- 同じ話を、より広い範囲で語る'],
    ['', ''],
    ['h4', '# いつも'],
    ['a0', '- 正直に: 深掘りの質問が続く'],
    ['a1', '- 学んだこと・変えたことで締める']
  ], 'hard-questions');
  var HQ = [
    ['「失敗した経験を教えてください。」', 'うそっぽい失敗 (「働きすぎること」)、または他人のせいにする', '自分が招いた本当のミス → どう直したか → 何を変えたか'],
    ['「あなたの一番の弱みは何ですか?」', '長所の言い換え、または仕事で毎日必要なスキル', '本当で、直せる弱点 → 取っている行動 → ここまでの進歩'],
    ['「対立した経験を教えてください。」', '「相手が問題でした。」', '仕事についての意見の違い → 話を聞き、データを使った → よい関係を保った'],
    ['「なぜ今の会社を辞めるのですか?」', '上司や会社への不満', '次に学びたいこと・作りたいことと、この職が合う理由']
  ];
  var RUNG = [['タスク', 'ジュニア', 'gray'], ['機能', 'mid-level', 'blue'], ['プロジェクト', 'シニア', 'green'], ['チーム / 会社', 'スタッフ以上', 'purple']];
  var TEAMS = 3;
  if (HQ.length !== 4 || RUNG.length !== 4) throw new Error('hard-questions: data drifted');
  var l8Q = function (a, k) {
    HQ.forEach(function (q, i) {
      tone(a, 'ipp-l8-q' + i, i < k ? 'green' : i === k ? 'blue' : 'gray');
      if (i === k) a.add('ipp-l8-q' + i, 'ipp-now'); else a.rm('ipp-l8-q' + i, 'ipp-now');
    });
    a.show('ipp-l8-trap ipp-l8-good');
    a.set('ipp-l8-tt', HQ[k][1]); a.set('ipp-l8-gt', HQ[k][2]);
  };
  S.push({
    level: 'adv', id: 'hard-questions', title: '難しい行動面接の質問', pillar: '行動面接', file: 'hard-questions.md',
    tag: '失敗、弱み、対立、「退職理由」。<b>落とし穴を避け</b>、判断力を示し、担当範囲でレベルを示します。',
    code: L8.code,
    html:
      HQ.map(function (q, i) { return I('ipp-l8-q' + i, 20, 18 + i * 56, q[0], { w: 250, cls: 'card gray ipp-qtab hidden' }); }).join('') +
      I('ipp-l8-trap', 290, 18, '<div class="hd">✗ 落とし穴</div><div class="ipp-t" id="ipp-l8-tt"></div>', { w: 235, h: 120, cls: 'card red hidden' }) +
      I('ipp-l8-good', 545, 18, '<div class="hd">✓ よりよい答え</div><div class="ipp-t" id="ipp-l8-gt"></div>', { w: 235, h: 120, cls: 'card green hidden' }) +
      I('ipp-l8-ver', 290, 158, '<div class="hd">1 つの話、2 つの範囲</div>' +
        li('ipp-l8-v0', '「失敗していたリリース用スクリプトを直しました。」') +
        li('ipp-l8-v1', f('「{n} チームのリリース方法を変え、この種の失敗をなくしました。」', { n: TEAMS })), { w: 490, cls: 'card purple hidden' }) +
      RUNG.map(function (r, i) {
        return I('ipp-l8-r' + i, 20 + i * 192, 290, '<div class="hd center">' + r[0] + '</div><div class="ipp-sm">' + r[1] + '</div>', { w: 176, cls: 'card ' + r[2] + ' ipp-rung hidden' });
      }).join('') +
      svg([0, 1, 2].map(function (i) { return wire('ipp-l8-w' + i, 'M' + (198 + i * 192) + ' 316 L' + (210 + i * 192) + ' 316'); }).join('')) +
      I('ipp-l8-alw', 20, 352, '<div class="ipp-chips"><span class="chip amber">正直に</span><span class="chip amber">約 2 分</span><span class="chip amber">学びで締める</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l8-moral', '責任を持ち、判断力を示し、変えたことで締める'),
    steps: [
      { line: L8.at('h', 'why'), say: '質問の中には<b>自分を悪く見せるよう誘うもの</b>があります。話の中身より、正直さと判断力を見ています。', run: function (a) {
        a.show('ipp-l8-q0 ipp-l8-q1 ipp-l8-q2 ipp-l8-q3');
      }, wait: 3400 },
      { line: L8.at('h2', 'q0'), say: '<b>失敗</b>: うそっぽい失敗や他人のせいにする話は、はぐらかしに聞こえます。本当のミスを認め、時間は修正と改善に使います。', run: function (a) {
        l8Q(a, 0);
      }, wait: 3800 },
      { line: L8.at('q1'), say: '<b>弱み</b>: 仕事の中心ではない本当の弱点を選び、取っている行動を示します。', run: function (a) {
        l8Q(a, 1);
      }, wait: 3600 },
      { line: L8.at('q2'), say: '<b>対立</b>: 人ではなく仕事の話にします。話を聞き、データを使い、関係を保ったことを示します。', run: function (a) {
        l8Q(a, 2);
      }, wait: 3800 },
      { line: L8.at('q3'), say: '<b>退職理由</b>: 何に<b>向かう</b>のかを話します。今の勤務先を批判してはいけません。', run: function (a) {
        l8Q(a, 3);
      }, wait: 3600 },
      { line: L8.at('h3', 's0'), say: '面接官は担当範囲で<b>レベル</b>も判断します。タスク、機能、プロジェクト、あるいはチームや会社全体です。', run: function (a) {
        tone(a, 'ipp-l8-q3', 'green'); a.rm('ipp-l8-q3', 'ipp-now');
        a.show('ipp-l8-r0 ipp-l8-r1 ipp-l8-r2 ipp-l8-r3'); a.draw('ipp-l8-w0 ipp-l8-w1 ipp-l8-w2');
      }, wait: 3600 },
      { line: L8.at('s1'), say: f('<b>同じ話</b>でも、より広い範囲で語れます。修正だけでなく、{n} チームのリリース方法がどう変わったかです。', { n: TEAMS }), run: function (a) {
        a.show('ipp-l8-ver'); a.add('ipp-l8-v0', 'ipp-dim'); a.add('ipp-l8-v1', 'ipp-hit'); a.add('ipp-l8-r2', 'ipp-now');
      }, wait: 3800 },
      { line: L8.at('h4', 'a0', 'a1'), say: '<b>深掘りの質問が続く</b>ので正直に。どの答えも、学んだこと・変えたことで締めます。', run: function (a) {
        a.show('ipp-l8-alw');
      }, wait: 3400 },
      { say: '責任を持ち、判断力を示し、<b>変えたことで締める</b>。', run: function (a) {
        a.show('ipp-l8-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 9. When You Get Stuck ======================= */
  var L9 = notes([
    ['h', '# 行き詰まったとき'],
    ['why', '行き詰まるのは普通。問題は沈黙'],
    ['', ''],
    ['h2', '# 立て直しの手'],
    ['m0', '- どこで、なぜ行き詰まったかを言う'],
    ['m1', '- 小さな例に戻る'],
    ['m2', '- 総当たりに戻る'],
    ['m3', '- 具体的な質問を 1 つする'],
    ['m4', '- ヒントを受け取り、そこから進める'],
    ['', ''],
    ['h3', '# 採点のしかた (評価基準の例)'],
    ['r0', '- 4 つの観点、それぞれ 1–4'],
    ['r1', '- 平均 3 以上: 採用'],
    ['', ''],
    ['h4', '# 選考会議では'],
    ['d0', '- 行き詰まったときに何をしたかがメモに残る'],
    ['d1', '- うまく立て直せば強い証拠になる']
  ], 'when-stuck');
  var KEN = [18, 6, 21], MAI = [18, 17, 10], PXM = 13;
  var SIGS = ['問題解決', 'コーディング', 'コミュニケーション', 'テスト'];
  var SK = [3, 3, 4, 3], SM = [2, 3, 1, 2], BAR = 3;
  var avg = function (r) { return r.reduce(function (s, v) { return s + v; }, 0) / r.length; };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  if (sum(KEN) !== 45 || sum(MAI) !== 45 || avg(SK) !== 3.25 || avg(SM) !== 2 || !(avg(SK) >= BAR && avg(SM) < BAR)) throw new Error('when-stuck: data drifted');
  var MOVES = ['どこで、なぜ行き詰まったかを言う', '小さな例に戻る', '総当たりに戻る', '具体的な質問を 1 つする', 'ヒントを受け取り、そこから進める'];
  var segRow = function (p, r, label, mid) {
    var tn = ['green', mid, 'green'];
    return '<div class="ipp-trow" style="--lw:80px"><span>' + label + '</span><div class="ipp-stack">' +
      r.map(function (v, i) { return '<i class="ipp-seg ' + tn[i] + ' hidden" id="ipp-l9-' + p + i + '" style="width:' + (v * PXM) + 'px">' + v + '</i>'; }).join('') + '</div></div>';
  };
  var dots = function (n, t) { var o = ''; for (var i = 0; i < 4; i++) o += '<i class="' + (i < n ? 'ipp-on' : '') + '"></i>'; return o; };
  var moveTo = function (a, k) {
    MOVES.forEach(function (m, i) {
      var id = 'ipp-l9-m' + i;
      if (i <= k) a.show(id); else a.hide(id);
      if (i === k) a.add(id, 'ipp-hit'); else a.rm(id, 'ipp-hit');
    });
  };
  S.push({
    level: 'adv', id: 'when-stuck', title: '行き詰まったとき', pillar: 'コーディング', file: 'when-stuck.md',
    tag: '誰でも行き詰まります。声に出して<b>どう立て直すか</b>が、面接で最も強いシグナルの 1 つです。',
    code: L9.code,
    html:
      I('ipp-l9-tl', 20, 14, '<div class="hd">同じ問題に挑む 2 人、45 分 (各段階の分数)</div>' + segRow('tk', KEN, 'Kenji', 'amber') + segRow('tm', MAI, 'Mai', 'red'), { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l9-mv', 20, 138, '<div class="hd">Kenji の立て直しの手</div>' + MOVES.map(function (m, i) { return li('ipp-l9-m' + i, (i + 1) + '. ' + m, 'hidden'); }).join(''), { w: 400, cls: 'card amber hidden' }) +
      I('ipp-l9-ask', 20, 340, 'Kenji:「リストはメモリに収まると考えてよいですか?」', { cls: 'ipp-tag blue hidden' }) +
      I('ipp-l9-sc', 440, 138, '<div class="hd">評価シート (1–4)</div><div class="ipp-sc"><span></span><b>Kenji</b><b>Mai</b>' +
        SIGS.map(function (s, i) {
          return '<span>' + s + '</span><span class="ipp-dots green" id="ipp-l9-dk' + i + '">' + dots(0) + '</span><span class="ipp-dots red" id="ipp-l9-dm' + i + '">' + dots(0) + '</span>';
        }).join('') +
        '<span><b>平均</b></span><b id="ipp-l9-ka"></b><b id="ipp-l9-ma"></b></div>', { w: 340, cls: 'card gray hidden' }) +
      I('ipp-l9-vk', 440, 340, f('Kenji: 採用 ({a})', { a: avg(SK) }), { cls: 'ipp-tag green hidden' }) +
      I('ipp-l9-vm', 610, 340, f('Mai: 不採用 ({a})', { a: avg(SM) }), { cls: 'ipp-tag red hidden' }) +
      moral('ipp-l9-moral', '行き詰まりは普通。話し続け、手を使う'),
    steps: [
      { line: L9.at('h', 'why'), say: f('Kenji と Mai は同じ問題に取り組みます。2 人とも<b>{m} 分目で行き詰まります</b>。その後の行動が結果を決めます。', { m: KEN[0] }), run: function (a) {
        a.show('ipp-l9-tl ipp-l9-tk0 ipp-l9-tm0');
      }, wait: 3600 },
      { line: L9.at('why'), say: f('Mai は {m} 分間<b>黙り込みます</b>。面接官は助けられず、聞こえない思考を評価することもできません。', { m: MAI[1] }), run: function (a) {
        a.show('ipp-l9-tm1');
      }, wait: 3800 },
      { line: L9.at('h2', 'm0'), say: 'Kenji は<b>どこで行き詰まったか</b>と、その理由を話します。これで面接官はついていけ、必要ならヒントも出せます。', run: function (a) {
        a.show('ipp-l9-mv'); moveTo(a, 0);
      }, wait: 3600 },
      { line: L9.at('m1', 'm2'), say: '<b>小さな例</b>に戻り、次に<b>総当たり</b>に戻ります。動く答えは白紙の画面に勝ります。', run: function (a) {
        moveTo(a, 1); a.later(900, function () { moveTo(a, 2); });
      }, wait: 3800 },
      { line: L9.at('m3'), say: '「どうすればいいですか?」ではなく、<b>具体的な質問を 1 つ</b>します。鋭い質問は、問題を理解している証拠です。', run: function (a) {
        moveTo(a, 3); a.show('ipp-l9-ask');
      }, wait: 3800 },
      { line: L9.at('m4'), say: f('ヒントを受け取り、そこから進めます。{m} 分後には再び前進し、Mai は残り {r} 分でやり直します。', { m: KEN[1], r: MAI[2] }), run: function (a) {
        moveTo(a, 4); a.show('ipp-l9-tk1 ipp-l9-tk2 ipp-l9-tm2');
      }, wait: 4000 },
      { line: L9.at('h3', 'r0'), say: '面接官はそれぞれ <b>4 つの観点</b>を 1 から 4 で採点します。これは評価基準の一例で、会社によって違います。', run: function (a) {
        a.show('ipp-l9-sc');
        SIGS.forEach(function (s, i) { a.text('ipp-l9-dk' + i, dots(SK[i])); a.text('ipp-l9-dm' + i, dots(SM[i])); });
      }, wait: 3800 },
      { line: L9.at('r1', 'h4', 'd0', 'd1'), say: f('Kenji の平均は <b>{k}</b>。行き詰まっても採用です。Mai の平均は {m}。メモには、行き詰まったときに各自が何をしたかが残ります。', { k: avg(SK), m: avg(SM) }), run: function (a) {
        a.text('ipp-l9-ka', String(avg(SK))); a.text('ipp-l9-ma', String(avg(SM)));
        a.show('ipp-l9-vk ipp-l9-vm');
      }, wait: 4000 },
      { say: '行き詰まりは普通。<b>話し続け</b>、手を使いましょう。', run: function (a) {
        a.show('ipp-l9-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scaling-design': {
      facts: [
        ['ステートレスなサービス', 'リクエスト間でユーザーのデータをメモリに持たないので、どのコピーでもどのリクエストにも応えられる'],
        ['ロードバランサー', 'リクエストを複数のサーバーに振り分け、異常なサーバーには送らない'],
        ['キャッシュヒット率', 'キャッシュが返した読み取りの割合。80% なら DB に届くのは 5 件に 1 件だけ'],
        ['リードレプリカ', '読み取りを受け持つデータベースのコピー。書き込みは引き続きプライマリへ'],
        ['レプリケーション遅延', 'プライマリへの書き込みがレプリカに反映されるまでの短い遅れ'],
        ['キュー', '後でやる処理をためておき、ユーザーを待たせない']
      ],
      pitfalls: [
        '必要とする数字もないのに、全部の部品を一度に足す (「マイクロサービス、Kafka、シャーディング」)。',
        'キャッシュには期限切れか無効化のルールが要ることを忘れる。',
        '一手ごとのコストを言わない。面接官が聞きたいのはそのトレードオフ。'
      ],
      uses: [
        '実際の容量計画でも同じ順で進める: 測る、ボトルネックを見つける、1 つだけ変える。',
        '読み取り中心の製品 (カタログ、短縮 URL サービス、ニュース) はキャッシュとレプリカに頼る。'
      ],
      interview: [
        { q: 'キャッシュが落ちたらどうなりますか?', a: '読み取りがすべてデータベースに流れ、ピーク時は過負荷になります。そこでキャッシュはクラスタで動かし、温まるまで流量を制限します。' },
        { q: 'データベースをシャーディングするのはいつですか?', a: '書き込みやデータ量がプライマリ 1 台を超えたときです。ここでは書き込みは約 39/s なので、まだ不要です。' }
      ]
    },
    'hard-questions': {
      facts: [
        ['失敗の質問', '完璧さではなく、責任感と学ぶ力を見る'],
        ['弱みの質問', '自己認識と、自分を改善しているかを見る'],
        ['対立の質問', '意見が違っても協力し続けられるかを見る'],
        ['担当範囲 (スコープ)', '影響がどこまで広かったか: タスク、機能、プロジェクト、チームや会社']
      ],
      pitfalls: [
        '謙遜を装った自慢 (「弱みは完璧主義です」): 用意した答えに聞こえる。',
        '前の勤務先や同僚を批判する。たとえ正当でも。',
        '最後に学びも変化もない失敗談。'
      ],
      uses: [
        '正直な失敗談と弱みの話を 1 つずつ、「何を変えたか」をはっきりさせて準備する。',
        '上級職では、得意な話をチームや会社の範囲で語り直す。'
      ],
      interview: [
        { q: '上司はあなたの改善点を何と言うでしょうか?', a: 'フィードバックで受けた本当の指摘、それにどう取り組んだか、具体的な進歩の証拠を伝えます。' },
        { q: '上司と意見が合わなかった経験を教えてください。', a: '何について意見が違ったか、どうデータで伝えたか、何が決まったか、その決定をどう支えたかを話します。' }
      ]
    },
    'when-stuck': {
      facts: [
        ['ヒント', '面接官からの後押し。上手に受け取るのはよいシグナル'],
        ['評価基準', '観点ごとに別々に採点。例: 問題解決、コーディング、コミュニケーション、テスト'],
        ['総当たりへの切り替え', '遅くても正しい答えで前に進め、評価も得られる'],
        ['具体的な質問', '理解したことが伝わる、絞った質問 (「…と考えてよいですか?」)']
      ],
      pitfalls: [
        '完璧なアイデアを探して長く黙る。',
        'ヒントを無視する、またはヒントに反論する。',
        '行き詰まっていないふりをして、同じところを回り続ける。'
      ],
      uses: [
        '模擬面接では、相手に 2 分間黙ってもらい、声に出して考える練習をする。',
        '同じ手は、実際のデバッグや、答えがわからない会議でも役に立つ。'
      ],
      interview: [
        { q: '行き詰まっているようですね。何を考えていますか?', a: '試しているアイデア、それがうまくいかない理由、次に試すこと (例: 小さな例) を話します。' },
        { q: 'ヒントが欲しいですか?', a: 'はい、ありがとうございます。そのあとヒントを自分の言葉で言い直し、そこから進めます。' }
      ]
    }
  });
})();

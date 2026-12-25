/* Working in Japan as an Engineer track: Real-world lessons (level 'pro'):
 * a first-90-days plan, a production incident at a client with an incident report, planning a career and
 * permanent residence. Stage is 800 x 450 px; NOTES panel lines are found by key with `at`.
 * Every step paints its full end state. All numbers on stage come from the fixed data below, with checks
 * that throw if they drift. People, companies and figures are fictional examples. Visa rules and points are
 * simplified for education as of 2026, not legal advice: check the Immigration Services Agency.
 * CSS: core.css (wj-) + realworld.css (wj4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="wj-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral wj-moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns their line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': missing note key ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add(k, c); else a.rm(k, c); }); };
  /* grow a bar segment to w px (from 0 during playback) */
  var grow = function (a, id, w) { a.css(id, 'width', '0px'); a.later(80, function () { a.css(id, 'width', w + 'px'); }); };

  var S = [];

  /* ======================= 10. Case: your first 90 days ======================= */
  var nN = notes('wij-first-90-days', [
    ['h1', '# ケース: Kumo Labs でのアルンさんの最初の90日'],
    ['', ''],
    ['h2', '# 1〜3週目: 生活の手続き'],
    ['a1', '- 14日以内に役場で住所を届出'],
    ['a2', '- 銀行口座と携帯電話。求められたら印鑑'],
    ['a3', '- マイナンバーの通知が郵送で届く'],
    ['', ''],
    ['h3', '# 1〜4週目: チームを知る'],
    ['m1', '- 全員と話す。誰が何を決めるか聞く'],
    ['m2', '- ドキュメントと過去の議事録を読む'],
    ['', ''],
    ['h4', '# 2〜3か月目: 成果を出す'],
    ['d1', '- 小さな作業から始め、きちんと仕上げる'],
    ['d2', '- 毎日報告。レビューは早めに(相談)'],
    ['', ''],
    ['h5', '# 90日目: 試用期間の面談'],
    ['p1', '- 上司と目標を書面で合意する'],
    ['p2', '- 日本語の学習を計画する'],
    ['', ''],
    ['h6', '# ポイント'],
    ['t1', '- 手続きが先、人が次、成果はその次']
  ]);
  /* [column, day, text] */
  var N_TASKS = [
    [0, 1, '空港で在留カード'], [0, 4, '役場で住所を届出'], [0, 10, '銀行口座と携帯電話'], [0, 18, 'マイナンバーの通知が届く'],
    [1, 2, 'チームと会う: 誰が何を決める?'], [1, 7, 'ドキュメントと過去の議事録を読む'], [1, 15, '上司と最初の1on1'],
    [2, 30, '最初の小さな作業をマージ'], [2, 45, 'チームのチャットで毎日報告'], [2, 60, '小さな機能を担当'], [2, 90, '試用期間の面談']
  ];
  var N_DAYS = 90, N_REG_LIMIT = 14, N_PX = 8, N_X0 = 40;
  var nx = function (d) { return N_X0 + d * N_PX; };
  if (N_TASKS.length !== 11 || N_TASKS[1][1] > N_REG_LIMIT || nx(N_DAYS) !== 760) throw new Error('wij-first-90-days: data');
  var N_COLS = [['生活の手続き', 'amber'], ['人', 'blue'], ['成果', 'green']];
  var N_T = N_TASKS.map(function (t, k) { return 'wj4-nt' + k; });
  var N_D = N_TASKS.map(function (t, k) { return 'wj4-nd' + k; });
  var N_TRUST = [0, 15, 30, 50, 70, 85];             /* trust meter, % of width at each stage (illustration) */
  var N_ALL = N_T.concat(N_D, ['wj4-naxis', 'wj4-ntok', 'wj4-nc0', 'wj4-nc1', 'wj4-nc2', 'wj4-ntrust', 'wj4-nrev', 'wj4-nmoral']);
  var N_BASE = 'wj4-naxis wj4-ntok wj4-nc0 wj4-nc1 wj4-nc2 wj4-ntrust';
  var nOn = function (list) { return list.map(function (k) { return N_T[k] + ' ' + N_D[k]; }).join(' '); };
  var nState = function (a, day, trust) { a.move('wj4-ntok', Math.min(nx(day) - 40, 690), 10); a.css('wj4-ntf', 'width', N_TRUST[trust] + '%'); };
  S.push({
    level: 'pro', id: 'wij-first-90-days', title: 'ケース: 最初の90日', pillar: 'オンボーディング', file: 'first-90-days.md',
    tag: '日本で新しい仕事を始めるときのシンプルな順番: <b>手続きが先</b>、人が次、成果はその次。',
    code: nN.code,
    html:
      I('wj4-naxis', N_X0, 64, '<div class="wj4-axis"></div><div class="wj-axis"><span>0日目</span><span>30</span><span>60</span><span>90</span></div>', { w: N_DAYS * N_PX, cls: 'hidden' }) +
      N_TASKS.map(function (t, k) { return I('wj4-nd' + k, nx(t[1]) - 6, 59, '', { w: 12, h: 12, cls: 'wj4-dot ' + N_COLS[t[0]][1] + ' hidden' }); }).join('') +
      I('wj4-ntok', nx(0) - 40, 10, '👤 アルン', { w: 80, cls: 'wj-tok hidden' }) +
      N_COLS.map(function (c, k) {
        return I('wj4-nc' + k, 20 + k * 260, 104, hd(c[0]) +
          N_TASKS.map(function (t, j) { return t[0] === k ? '<div class="wj-li" id="wj4-nt' + j + '"><b>' + f('{0}日目', t[1]) + '</b> · ' + t[2] + '</div>' : ''; }).join(''),
          { w: 240, cls: 'card ' + c[1] + ' hidden' });
      }).join('') +
      I('wj4-ntrust', 20, 350, '<div class="wj-cap">チームからの信頼</div><div class="wj4-meter"><i id="wj4-ntf"></i></div>', { w: 500, cls: 'hidden' }) +
      I('wj4-nrev', 540, 300, hd('90日目 · 面談') + li('次の6か月の目標を3つ書面で') + li('日本語: 次の JLPT のレベルを目指す'), { w: 240, cls: 'card purple hidden' }) +
      moral('wj4-nmoral', '手続きが先、人が次、成果はその次'),
    steps: [
      { line: nN.at('h1'), say: 'アルンさんは東京の Kumo Labs で働き始めます。生活の手続き・人・成果の3つのレーンで<b>90日プラン</b>を描きます。', run: function (a) {
        paint(a, N_ALL, N_BASE); nState(a, 0, 0);
      }, wait: 3600 },
      { line: nN.at('h2', 'a1'), say: f('1週目は書類です。空港で在留カード、そして{0}日目に<b>役場で住所</b>を届け出ます。{1}日の期限に十分間に合います。', N_TASKS[1][1], N_REG_LIMIT), run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1])); nState(a, 4, 0);
      }, wait: 4000 },
      { line: nN.at('a2', 'a3'), say: '次に<b>銀行口座</b>と携帯電話。給与や多くのサービスに必要です。マイナンバーの通知も郵送で届きます。', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3])); nState(a, 18, 1);
      }, wait: 3800 },
      { line: nN.at('h3', 'm1'), say: '並行して人を知ります: 誰が何を決め、誰がコードをレビューし、誰がお客様と話すか。上司との<b>1on1</b>で期待をすり合わせます。', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 6])); nState(a, 18, 2);
      }, wait: 4000 },
      { line: nN.at('m2'), say: '設計書と過去の<b>議事録</b>を読みます。なぜその決定になったかが分かり、よりよい質問ができます。', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 5, 6])); nState(a, 18, 2);
      }, wait: 3800 },
      { line: nN.at('h4', 'd1'), say: '30日目: 最初の<b>小さな作業</b>がマージされます。大きくて遅いより、小さくてもきちんと。チームが彼を信頼し始めます。', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 5, 6, 7])); nState(a, 30, 3);
      }, wait: 3800 },
      { line: nN.at('d2'), say: '短い<b>日報</b>を投稿し、レビューを早めに頼みます。60日目には小さな機能を最初から最後まで担当します。', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])); nState(a, 60, 4);
      }, wait: 4000 },
      { line: nN.at('h5', 'p1', 'p2'), say: '90日目: <b>試用期間の面談</b>。目標を3つ書面で合意し、アルンさんは7月と12月に行われる次の JLPT に向けて日本語の学習を計画します。', run: function (a) {
        paint(a, N_ALL, N_BASE + ' wj4-nrev ' + nOn(range(11))); nState(a, 90, 5);
      }, wait: 4400 },
      { line: nN.at('h6', 't1'), say: '順番が大事: <b>書類</b>は早く片づけ、<b>人</b>には早めに時間を使い、信頼につながる小さな成果を出しましょう。', run: function (a) {
        paint(a, N_ALL, N_BASE + ' wj4-nmoral ' + nOn(range(11))); nState(a, 90, 5);
      }, wait: 3600 }
    ]
  });

  /* ======================= 11. Case: a production incident at a client ======================= */
  var iN = notes('wij-incident-report', [
    ['h1', '# ケース: お客様の注文画面が止まる'],
    ['i1', '- まずリーダーとお客様の窓口に伝える'],
    ['i2', '- 短い第一報は、完璧で遅い報告に勝る'],
    ['', ''],
    ['h2', '# 障害報告書'],
    ['r1', '- 発生日時: いつ始まり、いつ終わったか'],
    ['r2', '- 影響範囲: 誰と何に影響したか'],
    ['r3', '- 原因: 根本原因'],
    ['r4', '- 暫定対応: 応急の修正'],
    ['r5', '- 恒久対策: 恒久的な修正'],
    ['r6', '- 再発防止策: 二度と起こさない方法'],
    ['', ''],
    ['h3', '# お詫びと信頼'],
    ['a1', '- 影響をお詫びし、それから事実を伝える'],
    ['a2', '- プロセスを直す。個人を責めない'],
    ['', ''],
    ['h4', '# ポイント'],
    ['t1', '- 速く報告し、速く直し、そして防ぐ']
  ]);
  var I_T0 = 0;                                       /* 10:00 = minute 0 */
  var I_EV = [[5, '発生', 'red'], [12, 'アラート', 'amber'], [20, '第一報', 'blue'], [48, '切り戻し', 'purple'], [55, '復旧', 'green']];
  var I_FAILED = 340;
  var I_DUR = I_EV[4][0] - I_EV[0][0], I_DETECT = I_EV[1][0] - I_EV[0][0], I_REPORT = I_EV[2][0] - I_EV[1][0];
  var clock = function (m) { return '10:' + (m < 10 ? '0' : '') + m; };
  if (I_DUR !== 50 || I_DETECT !== 7 || I_REPORT !== 8 || I_T0 !== 0) throw new Error('wij-incident-report: data');
  var I_PX = 12, I_X0 = 40;
  var ix = function (m) { return I_X0 + m * I_PX; };
  var I_WHY = ['注文画面にエラーが出る', 'データベース接続が尽きた', '設定変更でプールが50から5に減った', 'その変更はレビューされなかった', '設定変更のチェックリストがない'];
  var I_SEC = [
    ['発生日時', f('{0}–{1}({2}分)', clock(I_EV[0][0]), clock(I_EV[4][0]), I_DUR)],
    ['影響範囲', f('{0}件の注文が失敗。影響は注文画面のみ', I_FAILED)],
    ['原因', 'レビューされていない変更で接続プールが5に'],
    ['暫定対応', f('{0}に設定を切り戻し', clock(I_EV[3][0]))],
    ['恒久対策', '正しい値をコードに。プール使用率80%でアラート'],
    ['再発防止策', '設定変更にはレビューとチェックリストを必須に']
  ];
  var I_E = ids('wj4-ie', 5), I_S = ids('wj4-is', 6), I_W = ids('wj4-iw', 5);
  var I_ALL = I_E.concat(I_S, I_W, ['wj4-iaxis', 'wj4-imsg', 'wj4-idoc', 'wj4-iapo', 'wj4-imoral']);
  var iEv = function (n) { return I_E.slice(0, n).join(' '); };
  var iSec = function (n) { return I_S.slice(0, n).join(' '); };
  S.push({
    level: 'pro', id: 'wij-incident-report', title: 'ケース: お客様先での本番障害', pillar: '障害対応', file: 'incident.md',
    tag: '日本のお客様の仕事では、障害をどう<b>報告</b>するかが、どう直すかと同じくらい大切です。',
    code: iN.code,
    html:
      I('wj4-iaxis', I_X0, 50, '<div class="wj4-axis"></div><div class="wj-axis"><span>10:00</span><span>10:20</span><span>10:40</span><span>11:00</span></div>', { w: 60 * I_PX, cls: 'hidden' }) +
      I_EV.map(function (e, k) {
        return I('wj4-ie' + k, ix(e[0]) - 36, 16, '<b>' + clock(e[0]) + '</b><small>' + e[1] + '</small>', { w: 72, cls: 'wj4-ev ' + e[2] + ' hidden' });
      }).join('') +
      I('wj4-imsg', 460, 96, hd('第一報 · 10:20') +
        '<div class="wj4-jp">10:05頃から注文画面でエラーが発生しています。影響を調査中です。次回は10:50にご報告します。</div>' +
        li('何が起きたか、何をしているか、次の報告はいつか'), { w: 320, cls: 'card blue hidden' }) +
      I('wj4-idoc', 20, 96, hd('障害報告書 · Tsubame 注文システム') +
        I_SEC.map(function (s, k) { return '<div class="field" id="wj4-is' + k + '"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join(''), { w: 420, cls: 'card gray wj4-doc hidden' }) +
      I_WHY.map(function (w, k) {
        return I('wj4-iw' + k, 460, 96 + k * 58, '<small>' + (k ? f('なぜ? {0}', k) : '症状') + '</small><b>' + w + '</b>', { w: 320, cls: 'wj4-why' + (k === 4 ? ' red' : '') + ' hidden' });
      }).join('') +
      I('wj4-iapo', 460, 96, hd('お客様との打ち合わせ') +
        '<div class="wj4-jp">ご迷惑をおかけし、誠に申し訳ございません。</div>' +
        li('1. 影響をお詫びする') + li('2. 事実: 時間、影響、原因') + li('3. 再発しないために何を変えるか'), { w: 320, cls: 'card amber hidden' }) +
      moral('wj4-imoral', '速く報告し、速く直し、そして防ぐ'),
    steps: [
      { line: iN.at('h1', 'i1'), say: f('{0}、お客様である Tsubame の注文画面が止まり始めます。アラートは{2}分後の{1}に鳴ります。レンさんはすぐリーダーとお客様の窓口に伝えます。', clock(I_EV[0][0]), clock(I_EV[1][0]), I_DETECT), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis ' + iEv(2));
      }, wait: 4200 },
      { line: iN.at('i2'), say: f('{0}に<b>第一報</b>を送ります: 何が起きたか、何をしているか、次の報告はいつか。原因はまだ分かりませんが、それでかまいません。', clock(I_EV[2][0])), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-imsg ' + iEv(3));
      }, wait: 4400 },
      { line: iN.at('h2', 'r1'), say: f('その後、チームは<b>障害報告書</b>を書きます。決まった形があります。まず発生日時: 合計{0}分です。', I_DUR), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(1));
      }, wait: 4000 },
      { line: iN.at('r2'), say: f('次に<b>影響範囲</b>を数字で: {0}件の注文が失敗し、影響は注文画面だけでした。', I_FAILED), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(2));
      }, wait: 3600 },
      { line: iN.at('r3'), say: '<b>原因</b>は、プロセスが見えるまで「なぜ?」を繰り返して探します: エラー、接続が尽きたから、設定変更でプールが減ったから、レビューを通らなかったから…', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(3));
        I_W.forEach(function (id, k) { a.hide(id); a.later(250 + 500 * k, function () { a.show(id); }); });
      }, wait: 5000 },
      { line: iN.at('r3'), say: '根本原因は人ではありません: 設定変更の<b>チェックリストがなかった</b>ことです。報告書が直すべきはそこです。', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(3) + ' ' + I_W.join(' ')); a.flash('wj4-iw4');
      }, wait: 3800 },
      { line: iN.at('r4'), say: f('<b>暫定対応</b>は{0}の切り戻しで、{1}にサービスが復旧しました。', clock(I_EV[3][0]), clock(I_EV[4][0])), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(4) + ' ' + I_W.join(' '));
      }, wait: 3600 },
      { line: iN.at('r5', 'r6'), say: '<b>恒久対策</b>は正しい値をコードに入れてアラートを付けること、<b>再発防止策</b>はレビューのルールとチェックリストです。日本のお客様はこの部分を最もよく読みます。', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(6) + ' ' + I_W.join(' '));
      }, wait: 4400 },
      { line: iN.at('h3', 'a1', 'a2'), say: '打ち合わせでは、リーダーがまず影響を<b>お詫び</b>し、次に事実と再発防止策を伝えます。誰の名前も出さず、責めません。', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc wj4-iapo ' + iEv(5) + ' ' + iSec(6));
      }, wait: 4200 },
      { line: iN.at('h4', 't1'), say: '速く報告し、速く直し、そして防ぐ。分かりやすい報告と本当の再発防止策があれば、お客様の<b>信頼が前より増す</b>こともあります。', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc wj4-iapo wj4-imoral ' + iEv(5) + ' ' + iSec(6));
      }, wait: 3600 }
    ]
  });

  /* ======================= 12. Case: planning a career in Japan ======================= */
  var pN = notes('wij-career-paths', [
    ['h1', '# 社内のキャリアパス'],
    ['c1', '- マネージャーコース: 人、予算、採用'],
    ['c2', '- スペシャリストコース: アーキテクト、スタッフエンジニア'],
    ['c3', '- 多くの日本企業はジョブローテーションでゼネラリストも育てる'],
    ['', ''],
    ['h2', '# 社外のキャリアパス'],
    ['o1', '- 転職: 自社開発、外資系、スタートアップ'],
    ['o2', '- フリーランス: まず在留資格を確認'],
    ['', ''],
    ['h3', '# 永住許可(簡略化)'],
    ['p1', '- 通常は日本に10年、そのうち5年は就労'],
    ['p2', '- 高度専門職ポイント: 70点以上で3年'],
    ['p3', '- または80点以上で1年'],
    ['p4', '- さらに: 税金・年金・保険を期限どおりに'],
    ['', ''],
    ['h4', '# ポイント'],
    ['t1', '- 方向を決め、記録をきれいに保つ']
  ]);
  var R_ROUTES = [['通常の道', 10, 'gray'], ['70点以上', 3, 'amber'], ['80点以上', 1, 'green']];
  /* example points for Arun (illustration only; check the official points table) */
  var R_PTS = [['修士号', 20], ['職歴7年', 15], ['年収', 20], ['32歳', 10], ['JLPT N2', 10]];
  var R_N1 = 15;
  var R_SUM = sum(R_PTS.map(function (p) { return p[1]; })), R_SUM_N1 = R_SUM - R_PTS[4][1] + R_N1;
  if (R_SUM !== 75 || R_SUM_N1 !== 80 || R_ROUTES[0][1] !== 10 || R_ROUTES[1][1] !== 3 || R_ROUTES[2][1] !== 1) throw new Error('wij-career-paths: data');
  var R_YPX = 46, R_X0 = 200;
  var R_B = ids('wj4-rb', 3);
  var R_N = ['wj4-rnow', 'wj4-rmgr', 'wj4-rspec', 'wj4-rrot', 'wj4-rjob', 'wj4-rfree'];
  var R_W = ids('wj4-rw', 5);
  var R_ALL = R_N.concat(R_B, ['wj4-ryears', 'wj4-rpts', 'wj4-rcond', 'wj4-rplan', 'wj4-rmoral']);
  var rWires = function (a, n) { R_W.forEach(function (id, k) { if (k < n) a.draw(id); else a.rm(id, 'drawn'); }); };
  var rRoutes = function (a, n) { R_B.forEach(function (id, k) { a.css(id + 'f', 'width', (k < n ? R_ROUTES[k][1] * R_YPX : 0) + 'px'); if (k < n) a.show(id); else a.hide(id); }); };
  var rPts = function (a, n1) {
    a.text('wj4-rpts', hd('アルンさんのポイント(例の値)') +
      R_PTS.map(function (p, k) {
        var n1row = k === 4 && n1;
        return '<div class="field' + (n1row ? ' wj-hot' : '') + '"><i>' + (n1row ? 'JLPT N1' : p[0]) + '</i><b>' + (n1row ? R_N1 : p[1]) + '</b></div>';
      }).join('') +
      '<div class="field wj4-total"><i>合計</i><b>' + (n1 ? R_SUM_N1 : R_SUM) + '</b></div>');
  };
  S.push({
    level: 'pro', id: 'wij-career-paths', title: 'ケース: 日本でのキャリアを計画する', pillar: 'キャリア', file: 'career.md',
    tag: '社内か社外かで<b>コース</b>を選び、永住許可への道を理解しましょう。',
    code: pN.code,
    html:
      svg(wire('wj4-rw0', 'M 300 250 L 300 156', {}) + wire('wj4-rw1', 'M 360 250 L 470 156', {}) + wire('wj4-rw2', 'M 240 250 L 130 156', {}) +
        wire('wj4-rw3', 'M 360 300 L 470 330', {}) + wire('wj4-rw4', 'M 240 300 L 130 330', {})) +
      I('wj4-rnow', 220, 250, '<b>アルン · 3年目</b><small>バックエンドエンジニア</small>', { w: 160, h: 56, cls: 'wj-node wj-on hidden' }) +
      I('wj4-rmgr', 220, 96, '<b>マネージャーコース</b><small>人、予算、採用</small>', { w: 160, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rspec', 430, 96, '<b>スペシャリストコース</b><small>アーキテクト、スタッフエンジニア</small>', { w: 170, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rrot', 20, 96, '<b>ローテーション</b><small>数年ごとに新しい部署へ</small>', { w: 170, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rjob', 430, 320, '<b>転職</b><small>自社開発、外資系、スタートアップ</small>', { w: 170, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rfree', 20, 320, '<b>フリーランス</b><small>まず在留資格を確認</small>', { w: 170, h: 58, cls: 'wj-node wj-bad hidden' }) +
      I('wj4-ryears', R_X0, 20, '<div class="wj-axis" style="width:' + (10 * R_YPX) + 'px">' + range(11).map(function (y) { return '<span>' + y + '</span>'; }).join('') + '</div><div class="wj-cap">申請までの年数(簡略化)</div>', { w: 10 * R_YPX + 10, cls: 'hidden' }) +
      R_ROUTES.map(function (r, k) {
        return I('wj4-rb' + k, 20, 76 + k * 46, '<span class="wj4-rl">' + r[0] + '</span><i class="wj-seg ' + r[2] + '" id="wj4-rb' + k + 'f"><span>' + f('{0} 年', r[1]) + '</span></i>', { w: 680, cls: 'wj4-route hidden' });
      }).join('') +
      I('wj4-rpts', 20, 220, '', { w: 340, cls: 'card amber wj-compact hidden' }) +
      I('wj4-rcond', 380, 220, hd('ほかに確認されること') + li('税金を期限どおりに納付') + li('年金と健康保険を期限どおりに納付') + li('素行が良いこと。安定した収入'), { w: 400, cls: 'card gray hidden' }) +
      I('wj4-rplan', 380, 220, hd('アルンさんの計画') + li('12月に JLPT N1 に合格: +5点') + li(f('{0}点以上を1年保つ', R_SUM_N1)) + li('そのうえで公式ルールを確認して申請'), { w: 400, cls: 'card green hidden' }) +
      moral('wj4-rmoral', '方向を決め、記録をきれいに保つ'),
    steps: [
      { line: pN.at('h1', 'c1', 'c2'), say: 'アルンさんは3年目。社内には2つのコースがあります: 人と予算を率いる<b>マネージャー</b>か、アーキテクトとして深める<b>スペシャリスト</b>か。', run: function (a) {
        paint(a, R_ALL, 'wj4-rnow wj4-rmgr wj4-rspec'); rWires(a, 2);
      }, wait: 4200 },
      { line: pN.at('c3'), say: '伝統的な日本企業の多くは、部署間で社員を<b>ローテーション</b>させてゼネラリストも育てます。自分の会社のやり方を聞きましょう。', run: function (a) {
        paint(a, R_ALL, 'wj4-rnow wj4-rmgr wj4-rspec wj4-rrot'); rWires(a, 3);
      }, wait: 3800 },
      { line: pN.at('h2', 'o1', 'o2'), say: '社外では、<b>転職</b>やフリーランスもあります。フリーランスの仕事も在留資格に合う必要があるので、まず入管に確認します。', run: function (a) {
        paint(a, R_ALL, R_N.join(' ')); rWires(a, 5);
      }, wait: 4200 },
      { line: pN.at('h3', 'p1'), say: '多くのエンジニアは<b>永住許可</b>も計画します。通常の目安: 日本に10年、そのうち5年以上は就労。', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears'); rWires(a, 0); rRoutes(a, 0);
        a.later(100, function () { rRoutes(a, 1); });
      }, wait: 4200 },
      { line: pN.at('p2'), say: '高度専門職の<b>ポイント</b>制度には短い道があります: 70点以上なら3年。', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears'); rWires(a, 0); rRoutes(a, 1);
        a.later(100, function () { rRoutes(a, 2); });
      }, wait: 3800 },
      { line: pN.at('p2'), say: f('アルンさんは例の値でポイントを足します: 学歴、職歴、年収、年齢、日本語。合計 <b>{0}</b> 点で、3年の道です。', R_SUM), run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts'); rWires(a, 0); rRoutes(a, 2); rPts(a, false);
      }, wait: 4200 },
      { line: pN.at('p3'), say: f('<b>80点</b>なら1年です。N2 ではなく JLPT N1 に合格すれば、{0}点から{1}点になります。', R_SUM, R_SUM_N1), run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts wj4-rplan'); rWires(a, 0); rRoutes(a, 3); rPts(a, true);
      }, wait: 4400 },
      { line: pN.at('p4'), say: 'ポイントだけでは足りません。入管は<b>税金・年金・保険</b>が期限どおりに払われたかも確認します。1回の未払いで申請がだめになることもあります。', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts wj4-rcond'); rWires(a, 0); rRoutes(a, 3); rPts(a, true);
      }, wait: 4200 },
      { line: pN.at('h4', 't1'), say: '説明できる方向を選び、支払いの記録をきれいに保ち、申請の前に<b>公式ルール</b>を読みましょう。ルールは変わります。', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts wj4-rplan wj4-rmoral'); rWires(a, 0); rRoutes(a, 3); rPts(a, true);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-first-90-days': {
      facts: [
        ['住民登録', '入居から14日以内に役場で住所を届出'],
        ['マイナンバー', 'マイナンバー: 税と社会保障のための12桁の番号。郵送で届く'],
        ['1on1', '上司との定期的な1対1の面談'],
        ['試用期間', '試用期間。最後に面談があることが多い'],
        ['JLPT', '日本語能力試験。7月と12月に実施']
      ],
      pitfalls: [
        '目立とうと大きな作業から始め、遅れて終える。',
        '最初の数週間、誰が何を決めるか聞かずに黙っている。',
        '給与の支払いや保険が止まるまで手続きを放置する。'
      ],
      uses: [
        '上司と共有する1枚の30-60-90日プラン。',
        '期限つきの手続きのチェックリスト。'
      ],
      interview: [
        { q: '日本のチームでの最初の1か月に何をする?', a: '手続きを済ませ、全員と会って誰が何を決めるかを知り、ドキュメントと議事録を読み、毎日報告しながら小さな作業を1つきちんと仕上げます。' }
      ]
    },
    'wij-incident-report': {
      facts: [
        ['第一報', '第一報: 何が起きたか、何をしているか、次の報告はいつか'],
        ['障害報告書', '決まった構成の障害報告書'],
        ['暫定対応', 'サービスを戻す応急の修正'],
        ['恒久対策', '原因の恒久的な修正'],
        ['再発防止策', '二度と起こさないためのプロセスの変更']
      ],
      pitfalls: [
        '原因が分かるまでお客様に何も伝えない。',
        '個人のミスで分析を止める。',
        '「もっと注意する」だけの再発防止策。'
      ],
      uses: [
        '次の報告時刻を入れた第一報のテンプレート。',
        '変えられるプロセスにたどり着くまで「なぜ?」を繰り返す。'
      ],
      interview: [
        { q: '日本の障害報告書には何を書く?', a: '発生日時、影響範囲、根本原因、暫定対応、恒久対策、再発防止策を、時刻と数字とともに書きます。' }
      ]
    },
    'wij-career-paths': {
      facts: [
        ['永住許可', '永住許可。在留期間の制限も活動の制限もない'],
        ['10年', '通常の居住年数の目安。うち5年は就労資格か居住資格'],
        ['高度専門職ポイント', '高度専門職ポイント: 70点以上か80点以上で短い道が開ける'],
        ['支払いの記録', '税金・年金・健康保険を期限どおりに払ったかが確認される'],
        ['専門職コース', '一部の会社がマネジメントと並んで用意する専門職コース']
      ],
      pitfalls: [
        '例のポイントを公式の表だと思う。',
        '申請前の数年に年金や税金の支払いを忘れる。',
        '仕事が在留資格に合うか確認せずにフリーランスになる。'
      ],
      uses: [
        '毎年のポイントと支払い記録の確認。',
        '会社にどんなコースがあるか上司に聞く。'
      ],
      interview: [
        { q: '5年後、どうなっていたいですか?', a: '方向(スペシャリストかマネージャー)と、そのために身につけているスキル、今の仕事がどう役立つかを話します。会社と結びつけて答えましょう。' }
      ]
    }
  });
})();

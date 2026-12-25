/* AI for Everyday Work track — Advanced lessons (level 'adv'): reusable templates, delegating multi-step
 * tasks, verifying numbers and citations, privacy and confidential data.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by the FULL line text
 * (finder throws if a line is missing, so notes, steps and their Japanese copies cannot drift apart).
 * Every step paints its full end state (paint() shows exactly the listed items and every row state is set),
 * so a deep link lands on the same picture as playback. Every class and id starts with taieveryday-adv-
 * (CSS: advanced.css). Provider-neutral: "the assistant". All people, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'taieveryday-adv-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var STATES = P + 'ok ' + P + 'bad ' + P + 'fix ' + P + 'gone ' + P + 'off ' + P + 'run';
  var state = function (a, id, s) { a.rm(id, STATES); if (s) a.add(id, P + s); };
  var moral = function (id, text) { return I(P + id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* paint(a, 'k1 k2'): show exactly these short keys of the lesson, hide the rest */
  var painter = function (all) {
    var keys = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
      if (off.length) a.hide(off.map(function (k) { return P + k; }).join(' '));
      if (on.length) a.show(on.map(function (k) { return P + k; }).join(' '));
    };
  };

  /* at('full line', ...) -> index (or array of indexes) of the note line equal to each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  var S = [];

  /* ======================= 1. Reusable Workflows and Templates ======================= */
  var tpCode = [
    '# 再利用できるワークフローとテンプレート',
    '毎週同じ作業？一から打ち込むのをやめる',
    '依頼文をスロット付きテンプレートとして保存',
    '',
    '# 5 つのスロット',
    '- 役割: アシスタントが誰として振る舞うか',
    '- 背景: アシスタントが推測できない事実',
    '- タスク: 明確な動詞 1 つと目的',
    '- 形式: 長さ・レイアウト・言語',
    '- チェック: 指摘すべきこと・避けるべきこと',
    '',
    '# チェックリストと一緒に保存',
    '- テンプレートとレビュー用チェックリストをセットで保管',
    '- 毎週スロットを埋めるだけ。枠組みは書き直さない',
    '',
    '# バージョン管理する',
    '- v1、v2、v3: 一度に変えるのは 1 つだけ',
    '- 何をなぜ変えたかを書き残す',
    '',
    '# 効果を測る',
    '- 1 回あたりの所要時間（導入前と導入後）',
    '- 下書きに残る修正の数',
    '- 両方が減ったバージョンだけを残す'
  ];
  var tpAt = finder(tpCode, 'reusable-templates');
  /* minutes and fixes per weekly run: no template, then template v1..v3 */
  var RUNS = [{ min: 45, fix: 6 }, { min: 20, fix: 4 }, { min: 15, fix: 2 }, { min: 12, fix: 1 }];
  var RUN_LABEL = ['テンプレなし', 'v1', 'v2', 'v3'];
  var WEEKS = 48;
  var SAVED = RUNS[0].min - RUNS[3].min;
  var YEAR_H = (SAVED * WEEKS / 60).toFixed(1);
  for (var r = 1; r < RUNS.length; r++) {
    if (!(RUNS[r].min < RUNS[r - 1].min && RUNS[r].fix < RUNS[r - 1].fix)) throw new Error('reusable-templates: data');
  }
  if (SAVED !== 33 || YEAR_H !== '26.4') throw new Error('reusable-templates: data drifted');
  var SLOTS = [
    ['役割', 'Bluepine Consulting のプロジェクトコーディネーター'],
    ['背景', '{今週のメモ}'],
    ['タスク', 'Kawabe Foods 向け週次状況報告の下書き'],
    ['形式', '箇条書き 5 点＋日本語 2 行の要約'],
    ['チェック', '遅れた日付や未解決のリスクを指摘']
  ];
  var VERS = [
    ['v1', '5 つのスロットのみ'],
    ['v2', '形式ルールを追加：下書きが長すぎた'],
    ['v3', 'チェック欄を追加：日程の遅れを見逃した']
  ];
  var tpSlots = SLOTS.map(function (s, k) {
    return '<div class="' + P + 'row" id="' + P + 'tp-s' + k + '"><i>' + s[0] + '</i><span>' + s[1] + '</span></div>';
  }).join('');
  var tpVers = VERS.map(function (v, k) {
    return '<div class="' + P + 'row" id="' + P + 'tp-v' + k + '"><i>' + v[0] + '</i><span>' + v[1] + '</span></div>';
  }).join('');
  var tpBars = RUNS.map(function (u, k) {
    return '<div class="' + P + 'brow" id="' + P + 'tp-b' + k + '"><i>' + RUN_LABEL[k] + '</i>' +
      '<div class="' + P + 'track"><s class="' + (k ? 'green' : 'red') + '" style="width:' + Math.round(u.min / RUNS[0].min * 100) + '%"></s></div>' +
      '<b>' + u.min + ' 分</b><em>' + u.fix + ' 件修正</em></div>';
  }).join('');
  var tpAll = 'tp-old tp-tpl tp-chk tp-ver tp-bars tp-save tp-moral';
  var tpPaint = painter(tpAll);
  /* rows: which template slots / versions / bars are visible */
  var tpRows = function (a, slots, vers, bars) {
    for (var k = 0; k < SLOTS.length; k++) state(a, P + 'tp-s' + k, k < slots ? null : 'off');
    for (k = 0; k < VERS.length; k++) state(a, P + 'tp-v' + k, k < vers ? null : 'off');
    for (k = 0; k < RUNS.length; k++) state(a, P + 'tp-b' + k, k < bars ? null : 'off');
  };
  S.push({
    level: 'adv', id: 'reusable-templates', title: '再利用できるワークフローとテンプレート', pillar: 'ワークフロー', file: 'reusable-templates.md',
    tag: '繰り返す作業を<b>スロット付きテンプレート</b>にし、バージョンごとに改善して、節約できた時間を測ります。',
    code: tpCode.join('\n'),
    html:
      I(P + 'tp-old', 20, 40, '<div class="hd">月曜 9:00 · 毎回手打ち</div>' +
        '<p class="' + P + 'p">「Kawabe Foods の状況報告を書いてもらえますか？今週は試食会があって、ラベル印刷が遅れて、それから…」</p>' +
        '<div class="' + P + 'row ' + P + 'bad"><span>毎週内容が違う · 改善のしようがない</span></div>',
        { w: 340, cls: 'card red hidden' }) +
      I(P + 'tp-tpl', 20, 40, '<div class="hd">状況報告テンプレート</div>' + tpSlots, { w: 340, cls: 'card blue hidden' }) +
      I(P + 'tp-chk', 20, 298, '<div class="hd">レビュー用チェックリスト</div><div class="' + P + 'cells">' +
        '<span>✓ 日付が計画どおり</span><span>✓ 名前・数字を確認</span></div>',
        { w: 340, cls: 'card purple hidden' }) +
      I(P + 'tp-ver', 400, 40, '<div class="hd">バージョン</div>' + tpVers, { w: 380, cls: 'card amber hidden' }) +
      I(P + 'tp-bars', 400, 200, '<div class="hd">毎週の 1 回あたり</div>' + tpBars, { w: 380, cls: 'card gray hidden' }) +
      I(P + 'tp-save', 400, 340, '削減: 週 <b>' + SAVED + ' 分</b> · <b>' + YEAR_H + ' 時間</b>（' + WEEKS + ' 週）',
        { w: 380, cls: P + 'note green hidden' }) +
      moral('tp-moral', '枠組みを保存し、スロットを埋め、毎回のバージョンを測る'),
    steps: [
      { line: tpAt('# 再利用できるワークフローとテンプレート', '毎週同じ作業？一から打ち込むのをやめる'),
        say: 'Aiko は毎週月曜、Kawabe Foods の状況報告の依頼を<b>一から</b>打ち込んでいます。毎回 ' + RUNS[0].min + ' 分かかり、下書きには ' + RUNS[0].fix + ' 件の修正が必要です。',
        run: function (a) { tpPaint(a, 'tp-old tp-bars'); tpRows(a, 0, 0, 1); a.flash(P + 'tp-old'); }, wait: 3600 },
      { line: tpAt('依頼文をスロット付きテンプレートとして保存', '# 5 つのスロット', '- 役割: アシスタントが誰として振る舞うか'),
        say: '依頼を 5 つのスロットを持つ<b>テンプレート</b>として保存します。1 つ目の<b>役割</b>は、アシスタントが誰として振る舞うかです。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-bars'); tpRows(a, 1, 0, 1); a.flash(P + 'tp-s0'); }, wait: 3400 },
      { line: tpAt('- 背景: アシスタントが推測できない事実', '- タスク: 明確な動詞 1 つと目的'),
        say: '<b>背景</b>には推測できない事実、つまり今週のメモを入れます。<b>タスク</b>は明確な動詞 1 つと目的です。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-bars'); tpRows(a, 3, 0, 1); a.flash(P + 'tp-s1 ' + P + 'tp-s2'); }, wait: 3600 },
      { line: tpAt('- 形式: 長さ・レイアウト・言語', '- チェック: 指摘すべきこと・避けるべきこと'),
        say: '<b>形式</b>で長さ・レイアウト・言語を決めます。<b>チェック</b>には、日程の遅れなど指摘すべきことを書きます。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-bars'); tpRows(a, 5, 0, 1); a.flash(P + 'tp-s3 ' + P + 'tp-s4'); }, wait: 3600 },
      { line: tpAt('# チェックリストと一緒に保存', '- テンプレートとレビュー用チェックリストをセットで保管', '- 毎週スロットを埋めるだけ。枠組みは書き直さない'),
        say: 'テンプレートの横には短い<b>レビュー用チェックリスト</b>を置きます。毎週埋めるのは背景のスロットだけで、枠組みは変えません。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-bars'); tpRows(a, 5, 0, 1); a.flash(P + 'tp-s1'); }, wait: 3800 },
      { line: tpAt('# バージョン管理する', '- v1、v2、v3: 一度に変えるのは 1 つだけ'),
        say: 'v1 は 5 つのスロットだけです。最初の実行にかかった時間は ' + RUNS[1].min + ' 分。以前は ' + RUNS[0].min + ' 分でした。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars'); tpRows(a, 5, 1, 2); a.flash(P + 'tp-v0 ' + P + 'tp-b1'); }, wait: 3600 },
      { line: tpAt('- v1、v2、v3: 一度に変えるのは 1 つだけ', '- 何をなぜ変えたかを書き残す'),
        say: '変えるのは<b>一度に 1 つだけ</b>で、理由も書き残します。v2 で形式ルール、v3 でチェック欄を追加しました。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars'); tpRows(a, 5, 3, 2); a.flash(P + 'tp-v1 ' + P + 'tp-v2'); }, wait: 3800 },
      { line: tpAt('# 効果を測る', '- 1 回あたりの所要時間（導入前と導入後）', '- 下書きに残る修正の数', '- 両方が減ったバージョンだけを残す'),
        say: '所要時間は ' + RUNS.map(function (u) { return u.min; }).join(' → ') + ' と減り、修正は ' + RUNS.map(function (u) { return u.fix; }).join(' → ') + 'と減りました。両方が下がったので、どのバージョンも採用です。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars'); tpRows(a, 5, 3, 4); a.flash(P + 'tp-b2 ' + P + 'tp-b3'); }, wait: 4000 },
      { line: tpAt('- 1 回あたりの所要時間（導入前と導入後）'),
        say: '所要時間が ' + RUNS[0].min + ' 分から ' + RUNS[3].min + ' 分になり、週 <b>' + SAVED + ' 分</b>の節約になります。年間では約 <b>' + YEAR_H + ' 時間</b>（稼働 ' + WEEKS + ' 週）。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars tp-save'); tpRows(a, 5, 3, 4); a.flash(P + 'tp-save'); }, wait: 3800 },
      { say: '<b>枠組み</b>を保存し、スロットを埋め、すべてのバージョンを測りましょう。',
        run: function (a) { tpPaint(a, 'tp-tpl tp-chk tp-ver tp-bars tp-save tp-moral'); tpRows(a, 5, 3, 4); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Delegating Multi-Step Tasks ======================= */
  var dlCode = [
    '# 複数ステップの作業を任せる',
    '大きな依頼を一度に出すと、気づかないうちに失敗する',
    '作業をステップに分け、間にゲートを置く',
    '',
    '# アシスタントへの指示書',
    '- 入力: 使うファイルと事実を正確に',
    '- 目的: 誰が何のために結果を読むか',
    '- 完了の定義: 確認できるゴール',
    '',
    '# ステップとゲート',
    '- 1. 3 つのファイルから価格を抜き出す',
    '- 2. 比較表を作る',
    '- 3. 1 ページの要約を下書きする',
    '- ゲート: 次のステップの前にあなたが確認する',
    '',
    '# 誤りは早く見つける',
    '- ステップ 1 の数字の誤りは、後のすべてのステップに広がる',
    '- ゲートで直せば数時間ではなく数分で済む',
    '',
    '# 人が判断に関わり続ける',
    '- 送信・署名・支払い: 人が決める',
    '- 最終判断と文面のトーン: 人が決める'
  ];
  var dlAt = finder(dlCode, 'delegate-multistep');
  var DSTEPS = [['価格の抽出', 10], ['表の作成', 15], ['要約の下書き', 20]];
  var PRODUCTS = 12, FIX_GATE = 5;
  var FIX_LATE = FIX_GATE + DSTEPS[1][1] + DSTEPS[2][1];
  var WRONG = 3800, RIGHT = 380;
  if (FIX_LATE !== 40 || WRONG !== RIGHT * 10) throw new Error('delegate-multistep: data drifted');
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var DX = [300, 465, 630];
  var dlSteps = DSTEPS.map(function (s, k) {
    return I(P + 'dl-s' + k, DX[k], 40, '<div class="hd">ステップ ' + (k + 1) + '</div><div class="' + P + 'big">' + s[0] + '</div><small class="' + P + 'sm">' + s[1] + ' 分</small>',
      { w: 150, h: 64, cls: 'card gray hidden' });
  }).join('');
  var dlGates = DSTEPS.map(function (s, k) {
    return I(P + 'dl-g' + k, DX[k], 140, '<span id="' + P + 'dl-gt' + k + '">ゲート · あなたが確認</span>', { w: 150, cls: P + 'gate gray hidden' });
  }).join('');
  var BRIEF = [
    ['入力', '仕入先 3 社の価格表（添付）'],
    ['目的', 'Kawabe Foods の営業責任者が仕入先を選ぶ'],
    ['完了', PRODUCTS + ' 品目、各価格に出典ファイルを明記、1 ページの要約付き']
  ];
  var dlBrief = BRIEF.map(function (b, k) {
    return '<div class="' + P + 'row" id="' + P + 'dl-r' + k + '"><i>' + b[0] + '</i><span>' + b[1] + '</span></div>';
  }).join('');
  var dlKeys = 'dl-big dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost dl-human dl-moral';
  var dlPaintBase = painter(dlKeys);
  var GATE_TEXT = { wait: 'ゲート · あなたが確認', bad: '✗ 価格の誤り', ok: '✓ 合格' };
  /* brief rows shown, then per step: '' waiting, 'run' running/done, and gate: wait / bad / ok */
  var dlState = function (a, briefRows, steps, gates) {
    for (var k = 0; k < BRIEF.length; k++) state(a, P + 'dl-r' + k, k < briefRows ? null : 'off');
    for (k = 0; k < 3; k++) {
      tone(a, P + 'dl-s' + k, steps[k] === 'd' ? 'green' : steps[k] === 'r' ? 'blue' : 'gray');
      var g = gates[k] === 'b' ? 'bad' : gates[k] === 'o' ? 'ok' : 'wait';
      tone(a, P + 'dl-g' + k, g === 'bad' ? 'red' : g === 'ok' ? 'green' : 'gray');
      a.text(P + 'dl-gt' + k, GATE_TEXT[g]);
    }
    tone(a, P + 'dl-err', gates.charAt(0) === 'o' ? 'green' : 'red');
  };
  S.push({
    level: 'adv', id: 'delegate-multistep', title: '複数ステップの作業を任せる', pillar: '委任', file: 'delegate-multistep.md',
    tag: 'アシスタントに<b>指示書</b>を渡し、作業をステップに分けて<b>ゲートごとに確認</b>します。最終判断は人が持ちます。',
    code: dlCode.join('\n'),
    html:
      I(P + 'dl-big', 20, 40, '<div class="hd">大きな依頼 1 つ</div>' +
        '<p class="' + P + 'p">「仕入先の価格を全部比べて、クライアント向けにまとめて」</p>' +
        '<div class="' + P + 'row ' + P + 'bad"><span>入力もゴールもなく、途中で確認できる点もない</span></div>',
        { w: 250, cls: 'card red hidden' }) +
      I(P + 'dl-brief', 20, 40, '<div class="hd">指示書</div>' + dlBrief, { w: 250, cls: 'card blue hidden' }) +
      dlSteps + dlGates +
      I(P + 'dl-err', 300, 195, '<div class="hd">ゲート 1 で発見</div>' +
        '<div class="' + P + 'row"><span>Yuzu Ponzu 500 ml</span></div>' +
        '<div class="' + P + 'row ' + P + 'bad"><i>ステップ 1</i><span>' + yen(WRONG) + '</span></div>' +
        '<div class="' + P + 'row ' + P + 'ok"><i>ファイル B</i><span>' + yen(RIGHT) + ' （7 行目）</span></div>',
        { w: 230, cls: 'card red hidden' }) +
      I(P + 'dl-cost', 545, 195, '<div class="hd">修正にかかる時間</div>' +
        '<div class="' + P + 'brow"><i>ゲート 1 で</i><div class="' + P + 'track"><s class="green" style="width:' + Math.round(FIX_GATE / FIX_LATE * 100) + '%"></s></div><b>' + FIX_GATE + ' 分</b></div>' +
        '<div class="' + P + 'brow"><i>最後に発見</i><div class="' + P + 'track"><s class="red" style="width:100%"></s></div><b>' + FIX_LATE + ' 分</b></div>',
        { w: 235, cls: 'card amber hidden' }) +
      I(P + 'dl-human', 20, 312, '<div class="hd">人だけが行う</div><div class="' + P + 'cells">' +
        '<span>✉ クライアントへ送信</span><span>✍ 署名</span><span>¥ 支払い</span><span>⚖ 最終判断</span></div>',
        { w: 760, cls: 'card purple hidden' }) +
      moral('dl-moral', '指示書を書き、分け、ゲートで確認し、最終判断は自分で'),
    steps: [
      { line: dlAt('# 複数ステップの作業を任せる', '大きな依頼を一度に出すと、気づかないうちに失敗する'),
        say: 'Dev はアシスタントに、仕入先の価格比較とまとめを<b>一度に</b>頼みます。結果は整って見えますが、どの数字が正しいのか誰にも分かりません。',
        run: function (a) { dlPaintBase(a, 'dl-big'); dlState(a, 0, '...', '...'); a.flash(P + 'dl-big'); }, wait: 3800 },
      { line: dlAt('# アシスタントへの指示書', '- 入力: 使うファイルと事実を正確に', '- 目的: 誰が何のために結果を読むか'),
        say: 'そこで<b>指示書</b>を書きます。正確な<b>入力</b>（3 つの価格表）と、誰が何のために結果を読むかという<b>目的</b>です。',
        run: function (a) { dlPaintBase(a, 'dl-brief'); dlState(a, 2, '...', '...'); a.flash(P + 'dl-r0 ' + P + 'dl-r1'); }, wait: 3600 },
      { line: dlAt('- 完了の定義: 確認できるゴール'),
        say: 'さらに確認できるゴールも決めます: ' + PRODUCTS + ' 品目、<b>すべての価格に出典ファイルを明記</b>し、1 ページの要約を付けること。',
        run: function (a) { dlPaintBase(a, 'dl-brief'); dlState(a, 3, '...', '...'); a.flash(P + 'dl-r2'); }, wait: 3600 },
      { line: dlAt('# ステップとゲート', '- 1. 3 つのファイルから価格を抜き出す', '- 2. 比較表を作る', '- 3. 1 ページの要約を下書きする', '- ゲート: 次のステップの前にあなたが確認する'),
        say: '次に作業を<b>3 つのステップ</b>に分け、それぞれの後に<b>ゲート</b>を置きます。次のステップの前に Dev が確認します。',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2'); dlState(a, 3, '...', '...'); }, wait: 3600 },
      { line: dlAt('- 1. 3 つのファイルから価格を抜き出す', '- ゲート: 次のステップの前にあなたが確認する'),
        say: 'ゲート 1 で Dev は 3 つの価格をファイルと照合します。Yuzu Ponzu の価格は ' + yen(WRONG) + '。ファイル B では <b>' + yen(RIGHT) + '</b> です。',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err'); dlState(a, 3, 'r..', 'b..'); a.flash(P + 'dl-err'); }, wait: 3800 },
      { line: dlAt('# 誤りは早く見つける', '- ステップ 1 の数字の誤りは、後のすべてのステップに広がる', '- ゲートで直せば数時間ではなく数分で済む'),
        say: '今直せば ' + FIX_GATE + ' 分で済みます。最後に見つかれば、ステップ 2 と 3 のやり直しが必要です: ' + FIX_GATE + ' + ' + DSTEPS[1][1] + ' + ' + DSTEPS[2][1] + ' = <b>' + FIX_LATE + ' 分</b>。',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost'); dlState(a, 3, 'r..', 'b..'); a.flash(P + 'dl-cost'); }, wait: 4000 },
      { line: dlAt('- 2. 比較表を作る', '- 3. 1 ページの要約を下書きする'),
        say: '修正を反映してステップ 2 と 3 を進め、どちらもゲートを通過します。<b>1 つ 1 つのステップが小さい</b>ので、確認もすぐ終わります。',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost'); dlState(a, 3, 'ddd', 'ooo'); a.flash(P + 'dl-g1 ' + P + 'dl-g2'); }, wait: 3600 },
      { line: dlAt('# 人が判断に関わり続ける', '- 送信・署名・支払い: 人が決める', '- 最終判断と文面のトーン: 人が決める'),
        say: 'アシスタントに任せないステップもあります。<b>送信・署名・支払い</b>と最終判断は人が行います。',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost dl-human'); dlState(a, 3, 'ddd', 'ooo'); a.flash(P + 'dl-human'); }, wait: 3800 },
      { say: '<b>指示書</b>を書き、分割し、ゲートごとに確認し、最終判断は自分で持ちましょう。',
        run: function (a) { dlPaintBase(a, 'dl-brief dl-s0 dl-s1 dl-s2 dl-g0 dl-g1 dl-g2 dl-err dl-cost dl-human dl-moral'); dlState(a, 3, 'ddd', 'ooo'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. Verifying Numbers and Citations ======================= */
  var vfCode = [
    '# 数字と出典を検証する',
    '流暢な文章は、誤った数字を隠すことがある',
    '手元を離れる前に、すべての数字を確認する',
    '',
    '# 計算し直す',
    '- 合計を自分で足し直す',
    '- 割合は元の数字から計算し直す',
    '',
    '# 数字の出どころをたどる',
    '- どの数字にも 1 つの出典がある',
    '- 単位をそろえる: 円・千円・百万円',
    '',
    '# 出典を確認する',
    '- 出典は実在するか？開いて確かめる',
    '- 下書きの主張どおりのことが書いてあるか？',
    '- 日付は十分新しいか、明記されているか？',
    '',
    '# 結果を記録する',
    '- 各行を「確認済み・修正・削除」に分ける',
    '- 出典が見つからない主張は削除する'
  ];
  var vfAt = finder(vfCode, 'verify-numbers-citations');
  var REG = [420, 260, 180, 140];           /* ¥M by region */
  var TOTAL = REG.reduce(function (s, v) { return s + v; }, 0);
  var DRAFT_TOTAL = 1100, LAST = 900, DRAFT_GROWTH = 12;
  var GROWTH = ((TOTAL - LAST) / LAST * 100).toFixed(1);
  if (TOTAL !== 1000 || GROWTH !== '11.1' || DRAFT_TOTAL === TOTAL) throw new Error('verify-numbers-citations: data drifted');
  var DRAFT = [
    '関東: ¥' + REG[0] + 'M',
    '関西: ¥' + REG[1] + 'M',
    '中部: ¥' + REG[2] + 'M',
    '九州: 140,000（千円）',
    '合計: ¥1,100M',
    '前年比 ' + DRAFT_GROWTH + '% 増 (2024 年: ¥' + LAST + 'M) [1]',
    '買い物客の 62% がラベルを読む [2]',
    '市場は年 5% 成長している [3]'
  ];
  var FIXED = [
    DRAFT[0], DRAFT[1], DRAFT[2],
    '九州: ¥' + REG[3] + 'M',
    '合計: ¥1,000M',
    '前年比 ' + GROWTH + '% 増 (2024 年: ¥' + LAST + 'M) [1]',
    '買い物客の 62% がラベルを読む [2]',
    '市場は年 5% 成長（2019 年のデータ） [3]'
  ];
  var MARK = { n: '', o: '✓', b: '✗', f: '✎', x: '–' };
  var FINAL = 'ooofffxf';
  var tally = { o: 0, f: 0, x: 0 };
  FINAL.split('').forEach(function (c) { tally[c]++; });
  if (tally.o !== 3 || tally.f !== 4 || tally.x !== 1 || FINAL.length !== DRAFT.length) throw new Error('verify-numbers-citations: tally');
  var vfRowsHtml = DRAFT.map(function (t, k) {
    return '<div class="' + P + 'row' + (k === 4 ? ' ' + P + 'sum' : '') + '" id="' + P + 'vf-r' + k + '"><span id="' + P + 'vf-t' + k + '">' + t + '</span><b class="' + P + 'mk" id="' + P + 'vf-m' + k + '"></b></div>';
  }).join('');
  /* spec: one char per draft line: n neutral, o verified, b wrong, f corrected, x removed */
  var vfRows = function (a, spec) {
    for (var k = 0; k < DRAFT.length; k++) {
      var c = spec.charAt(k);
      state(a, P + 'vf-r' + k, c === 'o' ? 'ok' : c === 'b' ? 'bad' : c === 'f' ? 'fix' : c === 'x' ? 'gone' : null);
      a.text(P + 'vf-t' + k, c === 'f' ? FIXED[k] : DRAFT[k]);
      a.text(P + 'vf-m' + k, MARK[c]);
    }
  };
  var vfCalc = function (a, n) { for (var k = 0; k < 3; k++) state(a, P + 'vf-c' + k, k < n ? null : 'off'); };
  var vfSrc = function (a, n) { for (var k = 0; k < 3; k++) state(a, P + 'vf-q' + k, k < n ? null : 'off'); };
  var vfPaint = painter('vf-draft vf-calc vf-src vf-tally vf-moral');
  S.push({
    level: 'adv', id: 'verify-numbers-citations', title: '数字と出典を検証する', pillar: '検証', file: 'verify-numbers-citations.md',
    tag: '下書きを出す前に、すべての数字を<b>計算し直し</b>、出典まで<b>たどり</b>、引用元を 1 つずつ開いて確かめます。',
    code: vfCode.join('\n'),
    html:
      I(P + 'vf-draft', 20, 40, '<div class="hd">アシスタントの下書き · 地域別売上</div>' + vfRowsHtml, { w: 370, cls: 'card gray hidden' }) +
      I(P + 'vf-calc', 410, 40, '<div class="hd">計算し直す</div>' +
        '<div class="' + P + 'row" id="' + P + 'vf-c0"><span>' + REG.join(' + ') + ' = <b>' + TOTAL.toLocaleString('en-US') + '</b>（下書き: ' + DRAFT_TOTAL.toLocaleString('en-US') + ')</span></div>' +
        '<div class="' + P + 'row" id="' + P + 'vf-c1"><span>(' + TOTAL.toLocaleString('en-US') + ' − ' + LAST + ') ÷ ' + LAST + ' = <b>' + GROWTH + '%</b>（下書き: ' + DRAFT_GROWTH + '%)</span></div>' +
        '<div class="' + P + 'row" id="' + P + 'vf-c2"><span>140,000 千円 = <b>¥140M</b>: 値は同じで、単位をそろえた</span></div>',
        { w: 370, cls: 'card blue hidden' }) +
      I(P + 'vf-src', 410, 206, '<div class="hd">出典を 1 つずつ開く</div>' +
        '<div class="' + P + 'row ' + P + 'ok" id="' + P + 'vf-q0"><i>[1]</i><span>Kawabe Foods 年次報告書: 実在。2024 年は ¥' + LAST + 'M</span></div>' +
        '<div class="' + P + 'row ' + P + 'bad" id="' + P + 'vf-q1"><i>[2]</i><span>「Food Trends Weekly」の記事: 存在しない</span></div>' +
        '<div class="' + P + 'row ' + P + 'fix" id="' + P + 'vf-q2"><i>[3]</i><span>業界調査: 実在するが 2019 年のもの</span></div>',
        { w: 370, cls: 'card purple hidden' }) +
      I(P + 'vf-tally', 20, 352, '<span class="chip green">✓ ' + tally.o + ' 件 確認済み</span> <span class="chip amber">✎ ' + tally.f + ' 件 修正</span> <span class="chip red">– ' + tally.x + ' 件 削除</span>',
        { w: 400, cls: P + 'chips hidden' }) +
      moral('vf-moral', '計算し直し、たどり、出典を開く。それから送る'),
    steps: [
      { line: vfAt('# 数字と出典を検証する', '流暢な文章は、誤った数字を隠すことがある', '手元を離れる前に、すべての数字を確認する'),
        say: 'アシスタントが Kawabe Foods の地域別売上のまとめを下書きしました。読みやすい文章ですが、<b>すべての数字</b>の確認が必要です。',
        run: function (a) { vfPaint(a, 'vf-draft'); vfRows(a, 'nnnnnnnn'); vfCalc(a, 0); vfSrc(a, 0); a.flash(P + 'vf-draft'); }, wait: 3600 },
      { line: vfAt('# 計算し直す', '- 合計を自分で足し直す'),
        say: '地域の数字を自分で足します: ' + REG.join(' + ') + ' = <b>' + TOTAL.toLocaleString('en-US') + '</b>。下書きの合計 ' + DRAFT_TOTAL.toLocaleString('en-US') + ' は誤りです。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc'); vfRows(a, 'nnnnbnnn'); vfCalc(a, 1); vfSrc(a, 0); a.flash(P + 'vf-c0 ' + P + 'vf-r4'); }, wait: 3800 },
      { line: vfAt('- 割合は元の数字から計算し直す'),
        say: '成長率を元の数字から計算し直します: (' + TOTAL + ' − ' + LAST + ') ÷ ' + LAST + ' = <b>' + GROWTH + '%</b> です。下書きの ' + DRAFT_GROWTH + '% ではありません。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc'); vfRows(a, 'nnnnbbnn'); vfCalc(a, 2); vfSrc(a, 0); a.flash(P + 'vf-c1 ' + P + 'vf-r5'); }, wait: 3800 },
      { line: vfAt('# 数字の出どころをたどる', '- どの数字にも 1 つの出典がある', '- 単位をそろえる: 円・千円・百万円'),
        say: '各地域を売上ファイルまでたどると、3 つは一致します。九州だけが<b>千円</b>単位で、他は百万円単位なので ¥140M と書き直します。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc'); vfRows(a, 'ooofbbnn'); vfCalc(a, 3); vfSrc(a, 0); a.flash(P + 'vf-c2 ' + P + 'vf-r3'); }, wait: 4000 },
      { line: vfAt('# 出典を確認する', '- 出典は実在するか？開いて確かめる', '- 下書きの主張どおりのことが書いてあるか？'),
        say: '出典を 1 つずつ開きます。[1] は実在し、2024 年は ¥' + LAST + 'M です。[2] は<b>存在しません</b>。アシスタントがそれらしい題名を作り出していました。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, 'ooofbbbn'); vfCalc(a, 3); vfSrc(a, 2); a.flash(P + 'vf-q1 ' + P + 'vf-r6'); }, wait: 4000 },
      { line: vfAt('- 日付は十分新しいか、明記されているか？'),
        say: '[3] は実在しますが <b>2019 年</b>のもので、下書きは現在の傾向のように書いていました。年を明記するよう直します。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, 'ooofbbbf'); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-q2 ' + P + 'vf-r7'); }, wait: 3800 },
      { line: vfAt('# 結果を記録する', '- 各行を「確認済み・修正・削除」に分ける'),
        say: '合計と成長率の行を修正し、すべての行が<b>確認済みか修正済み</b>になりました。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, 'ooofffbf'); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-r4 ' + P + 'vf-r5'); }, wait: 3400 },
      { line: vfAt('- 出典が見つからない主張は削除する'),
        say: '「62%」の主張には実在する出典がないので、表現をぼかすのではなく<b>削除</b>します。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src'); vfRows(a, FINAL); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-r6'); }, wait: 3200 },
      { line: vfAt('- 各行を「確認済み・修正・削除」に分ける'),
        say: '結果: ' + tally.o + ' 行を確認、 ' + tally.f + ' 行を修正、 ' + tally.x + ' 行を削除。ここで初めてクライアントに送ります。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src vf-tally'); vfRows(a, FINAL); vfCalc(a, 3); vfSrc(a, 3); a.flash(P + 'vf-tally'); }, wait: 3600 },
      { say: '<b>計算し直し</b>、たどり、出典を開く。それから送りましょう。',
        run: function (a) { vfPaint(a, 'vf-draft vf-calc vf-src vf-tally vf-moral'); vfRows(a, FINAL); vfCalc(a, 3); vfSrc(a, 3); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Privacy and Confidential Data ======================= */
  var pvCode = [
    '# プライバシーと機密データ',
    '貼り付けた内容は、自分の管理を離れるかもしれない',
    '貼り付ける前にデータの区分を確認する',
    '',
    '# 4 つの区分',
    '- 公開: すでに公開済み、使ってよい',
    '- 社内: 社員向け、承認済みツールのみ',
    '- 機密: 顧客や取引のデータ、必要な人だけ',
    '- 個人: 氏名・連絡先・ID は削除か匿名化',
    '',
    '# 承認済みツールだけを使う',
    '- 会社が承認したアシスタントを使う',
    '- 設定を知る: データ保存期間、学習への利用',
    '',
    '# 貼り付ける前に伏せる',
    '- 名前は役割に置き換える: 顧客 A、担当者 1',
    '- 電話番号・メール・ID 番号を削除する',
    '- 作業に必要な情報だけを残す',
    '',
    '# 契約と法律',
    '- NDA で顧客データの外部サービスへの共有が禁じられている場合がある',
    '- 日本の個人情報保護法などのプライバシー法が個人情報を守る',
    '- 迷ったら、先に上司か法務に相談する'
  ];
  var pvAt = finder(pvCode, 'privacy-rules');
  var CLS = ['pub', 'int', 'con', 'per'];
  var CLS_TONE = { pub: 'green', int: 'blue', con: 'amber', per: 'red' };
  var CLS_NAME = ['公開', '社内', '機密', '個人'];
  var CLS_RULE = ['使ってよい', '承認済みツールのみ', '必要な人だけ', '削除か匿名化'];
  var RAW = [
    ['商品', 'Yuzu Ponzu 500 ml', 'pub'],
    ['苦情', '配送中にキャップから漏れた', 'int'],
    ['週間販売数', '1,240 本', 'int'],
    ['Kawabe 割引', '定価から 18% 引き', 'con'],
    ['顧客', '石田 陽翔', 'per'],
    ['電話', '090-0000-1111', 'per']
  ];
  var count = function (upto) {
    var c = { pub: 0, int: 0, con: 0, per: 0 };
    for (var k = 0; k < upto; k++) c[RAW[k][2]]++;
    return c;
  };
  var ALLC = count(RAW.length);
  if (ALLC.pub !== 1 || ALLC.int !== 2 || ALLC.con !== 1 || ALLC.per !== 2) throw new Error('privacy-rules: data drifted');
  var pvRaw = RAW.map(function (r, k) {
    return '<div class="' + P + 'row" id="' + P + 'pv-r' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
  }).join('');
  var BX = [390, 590], BY = [40, 135];
  var pvBins = CLS.map(function (c, k) {
    return I(P + 'pv-b' + k, BX[k % 2], BY[k >> 1], '<div class="hd">' + CLS_NAME[k] + ' <b class="' + P + 'cnt" id="' + P + 'pv-n' + k + '">0</b></div><small class="' + P + 'sm">' + CLS_RULE[k] + '</small>',
      { w: 190, cls: 'card ' + CLS_TONE[c] + ' hidden' });
  }).join('');
  var REDACT = [['名前', '→ 顧客 A'], ['電話', '→ 削除'], ['割引・販売数', '→ 不要']];
  var pvRed = REDACT.map(function (r, k) {
    return '<div class="' + P + 'row" id="' + P + 'pv-x' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
  }).join('');
  var pvPaint = painter('pv-raw pv-red pv-b0 pv-b1 pv-b2 pv-b3 pv-tools pv-law pv-moral');
  /* classify the first n raw rows; show the first m redaction rows */
  var pvState = function (a, n, m) {
    var c = count(n);
    for (var k = 0; k < RAW.length; k++) tone(a, P + 'pv-r' + k, k < n ? CLS_TONE[RAW[k][2]] : null);
    CLS.forEach(function (key, j) { a.text(P + 'pv-n' + j, String(c[key])); });
    for (k = 0; k < REDACT.length; k++) state(a, P + 'pv-x' + k, k < m ? null : 'off');
  };
  var BINS = 'pv-b0 pv-b1 pv-b2 pv-b3';
  S.push({
    level: 'adv', id: 'privacy-rules', title: 'プライバシーと機密データ', pillar: '安全', file: 'privacy-rules.md',
    tag: 'データを<b>区分</b>し、<b>承認済みツール</b>だけを使い、貼り付ける前に作業に不要な情報を<b>伏せ</b>ます。',
    code: pvCode.join('\n'),
    html:
      I(P + 'pv-raw', 20, 40, '<div class="hd">Aiko のメモ</div>' + pvRaw, { w: 350, cls: 'card gray hidden' }) +
      I(P + 'pv-red', 20, 40, '<div class="hd">Aiko が貼り付ける内容</div>' +
        '<p class="' + P + 'p">「顧客 A から、Yuzu Ponzu 500 ml のキャップが配送中に漏れたとの連絡がありました。交換の提案を含む丁寧なお詫びを下書きしてください。」</p>' + pvRed,
        { w: 350, cls: 'card green hidden' }) +
      pvBins +
      I(P + 'pv-tools', 390, 232, '<div class="' + P + 'cells">' +
        '<span class="' + P + 'bad">✗ 個人の無料アカウント</span><span class="' + P + 'ok">✓ 会社承認のアシスタント</span></div>',
        { w: 390, cls: P + 'plain hidden' }) +
      I(P + 'pv-law', 20, 300, '<div class="hd">契約と法律</div><div class="' + P + 'cells">' +
        '<span>NDA: 顧客データの共有を禁じる場合あり</span><span>個人情報保護法: 個人情報を守る</span><span>迷ったら先に相談</span></div>',
        { w: 760, cls: 'card purple hidden' }) +
      moral('pv-moral', '区分し、承認済みツールで、必要な分だけ貼り付ける'),
    steps: [
      { line: pvAt('# プライバシーと機密データ', '貼り付けた内容は、自分の管理を離れるかもしれない'),
        say: 'Aiko は顧客からの苦情への返信を手伝ってほしいと考えています。メモには<b>何種類ものデータ</b>が混ざっており、貼り付けた内容は自分の管理を離れるかもしれません。',
        run: function (a) { pvPaint(a, 'pv-raw'); pvState(a, 0, 0); a.flash(P + 'pv-raw'); }, wait: 3800 },
      { line: pvAt('貼り付ける前にデータの区分を確認する', '# 4 つの区分', '- 公開: すでに公開済み、使ってよい', '- 社内: 社員向け、承認済みツールのみ'),
        say: 'まず各行を<b>区分</b>に振り分けます。商品名は公開情報、苦情の内容と販売数は社内情報です。',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS); pvState(a, 3, 0); a.flash(P + 'pv-b0 ' + P + 'pv-b1'); }, wait: 3800 },
      { line: pvAt('- 機密: 顧客や取引のデータ、必要な人だけ'),
        say: 'Kawabe Foods と交渉した割引率は<b>機密</b>です。顧客との取引データで、知る必要のある人だけが扱います。',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS); pvState(a, 4, 0); a.flash(P + 'pv-r3 ' + P + 'pv-b2'); }, wait: 3600 },
      { line: pvAt('- 個人: 氏名・連絡先・ID は削除か匿名化'),
        say: '顧客の氏名と電話番号は<b>個人データ</b>です。対象の ' + ALLC.per + ' 行とも削除か匿名化が必要です。',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS); pvState(a, 6, 0); a.flash(P + 'pv-r4 ' + P + 'pv-r5 ' + P + 'pv-b3'); }, wait: 3600 },
      { line: pvAt('# 承認済みツールだけを使う', '- 会社が承認したアシスタントを使う', '- 設定を知る: データ保存期間、学習への利用'),
        say: '社内データは<b>会社が承認した</b>アシスタントにだけ入力し、個人の無料アカウントには入れません。データの保存期間と、学習に使われるかどうかも把握しています。',
        run: function (a) { pvPaint(a, 'pv-raw ' + BINS + ' pv-tools'); pvState(a, 6, 0); a.flash(P + 'pv-tools'); }, wait: 4000 },
      { line: pvAt('# 貼り付ける前に伏せる', '- 名前は役割に置き換える: 顧客 A、担当者 1', '- 電話番号・メール・ID 番号を削除する'),
        say: '貼り付ける前に<b>伏せ字</b>にします。氏名は「顧客 A」に置き換え、電話番号は削除します。',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools'); pvState(a, 6, 2); a.flash(P + 'pv-x0 ' + P + 'pv-x1'); }, wait: 3600 },
      { line: pvAt('- 作業に必要な情報だけを残す'),
        say: 'お詫びに割引率や販売数は不要なので入れません。<b>作業に必要な情報だけを残します。</b>',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools'); pvState(a, 6, 3); a.flash(P + 'pv-x2'); }, wait: 3600 },
      { line: pvAt('# 契約と法律', '- NDA で顧客データの外部サービスへの共有が禁じられている場合がある', '- 日本の個人情報保護法などのプライバシー法が個人情報を守る', '- 迷ったら、先に上司か法務に相談する'),
        say: 'ルールは外部からも来ます。顧客との<b>NDA</b>が外部サービスの利用を禁じている場合があり、日本の個人情報保護法などが個人情報を守っています。迷ったら先に相談しましょう。',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools pv-law'); pvState(a, 6, 3); a.flash(P + 'pv-law'); }, wait: 4200 },
      { say: '<b>区分</b>し、承認済みツールを使い、作業に必要な分だけ貼り付けましょう。',
        run: function (a) { pvPaint(a, 'pv-red ' + BINS + ' pv-tools pv-law pv-moral'); pvState(a, 6, 3); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'reusable-templates': {
      facts: [
        ['プロンプトテンプレート', '決まった枠組みと、毎回埋めるスロットを持つ保存済みの依頼文'],
        ['スロット', '{今週のメモ} のような印付きの空欄。枠組みはそのままで、実行ごとに中身が変わる'],
        ['役割 · 背景 · タスク · 形式 · チェック', 'ほとんどの業務依頼をカバーする 5 つのスロット'],
        ['バージョンメモ', '変更ごとに 1 行: 何を、なぜ変え、時間と修正数がどうなったか'],
        ['節約時間', '1 回あたりの所要時間の差（導入前 − 導入後）× 実行回数']
      ],
      pitfalls: [
        '毎週テンプレート全体を書き直し、何も比較できなくなる。',
        '一度に 3 つ変えて、どれが効いたのか分からなくなる。',
        '速さだけを測る。速くても修正が増えた下書きは改善ではない。',
        '実際の顧客データをスロットではなくテンプレート本体に保存してしまう。'
      ],
      uses: [
        '週次の状況報告、会議後のフォローアップ、月次のまとめ。',
        '担当者とバージョン履歴を持つ、チーム共有のテンプレート集。',
        'よくある顧客の質問への定型返信（送信前に人が確認）。'
      ],
      interview: [
        { q: 'AI を使った作業を、チームで繰り返し使える形にするには？', a: '明確なスロット（役割・背景・タスク・形式・チェック）を持つテンプレートにし、レビュー用チェックリストと一緒に保管します。担当者とバージョンメモを付け、1 回あたりの時間と修正数を記録します。' },
        { q: '新しいテンプレートのバージョンが良くなったと、どう判断しますか？', a: '変えるのは 1 つだけにし、同じ種類の入力で実行して、1 回あたりの時間と修正数を比べます。品質が保たれるか向上した場合だけ採用します。' }
      ]
    },
    'delegate-multistep': {
      facts: [
        ['依頼内容', '作業開始前に書く、入力・目的・完了の定義'],
        ['完了の定義', '確認できるゴール。例:「すべての価格に出典ファイルを明記」'],
        ['ゲート', 'ステップ間の確認ポイント。通過して初めて次のステップに進む'],
        ['誤りの波及', '前のステップの誤りが、後のすべてのステップに引き継がれること'],
        ['ヒューマン・イン・ザ・ループ', '送信・署名・支払いなど、実際に影響のある行動は人が承認する']
      ],
      pitfalls: [
        'あいまいな一行の依頼を渡し、最終結果だけを確認する。',
        '特定のファイルを使ってほしいのに、出典選びをアシスタントに任せる。',
        '最初の出力が「良さそうに見えた」ので、ゲートを飛ばす。',
        '人の確認なしに、自動化された流れで送信や承認をさせる。'
      ],
      uses: [
        '渡したファイルを元にした価格比較や業者比較。',
        '報告書のための 調査 → 構成 → 下書き → 翻訳 の流れ。',
        '段階ごとに抜き取り確認をしながら進めるデータ整理。'
      ],
      interview: [
        { q: '長い作業を AI アシスタントに安全に任せるには？', a: '入力・目的・確認できる完了条件を含む指示書を書き、小さなステップに分け、各ステップ後のゲートで確認します。送信・署名・支払いなどの行動は人が担います。' },
        { q: '最後だけでなく、各ステップの後に確認するのはなぜですか？', a: '誤りは広がるからです。ステップ 1 の誤った数字は後のすべてのステップに流れ込むので、早く見つければ全部をやり直さず数分で済みます。' }
      ]
    },
    'verify-numbers-citations': {
      facts: [
        ['再計算', '合計を足し直し、割合を元の数字から自分で計算し直す'],
        ['出どころの追跡', 'どの数字も、開いて確認できる 1 つの出典につながっている'],
        ['単位の確認', '円・千円・百万円、月あたりか年あたりか'],
        ['架空の出典', '本物らしく見えるが実在しない出典。アシスタントが作ってしまうことがある'],
        ['古いデータ', '昔の年の実在する数字を、現在のものとして示すこと']
      ],
      pitfalls: [
        '周りの文章が流暢だからといって数字を信じる。',
        '出典が実在するかは確認しても、下書きの主張どおりかは確認しない。',
        '根拠のない主張を削除せず、（「約 60%」のように）ぼかして残す。',
        '1 つの表で単位が混ざり、合計が気づかないうちに間違う。'
      ],
      uses: [
        '数字を含む顧客向けの報告書・提案書・スライド。',
        '外部の調査を引用する市場のまとめ。',
        '数字が意思決定や価格を左右するあらゆるメッセージ。'
      ],
      interview: [
        { q: 'AI の下書きが、見つからない調査を引用しています。どうしますか？', a: '根拠のないものとして扱います。探しても見つからなければ、主張を削除するか確認済みの出典に差し替えます。自分で開いていない出典は残しません。' },
        { q: '下書きの割合をどう確認しますか？', a: '元になった数字を探して計算し直し、基準・期間・単位が主張と合っているかを確認します。' }
      ]
    },
    'privacy-rules': {
      facts: [
        ['公開', 'すでに公開済み。使ってよい'],
        ['社内', '社員向け。会社が承認したツールでのみ扱う'],
        ['機密', '顧客・取引・戦略のデータ。必要な人だけが扱う'],
        ['個人情報', '個人を特定できるデータ: 氏名、連絡先、ID 番号など'],
        ['個人情報保護法（APPI）', '日本の「個人情報の保護に関する法律」。日本の個人データに関する中心的な法律'],
        ['伏せ字・墨消し', 'removing or replacing identifying details before sharing']
      ],
      pitfalls: [
        '1 文だけ必要なのに、メールのスレッドを丸ごと貼り付ける。',
        '承認済みツールが「遅い」からと、個人アカウントを使う。',
        'NDA が人だけでなくツールにも及ぶことを忘れる。',
        '名前は置き換えたが、本人を特定できる注文番号や電話番号を残す。'
      ],
      uses: [
        '名前を削除した上での、顧客の苦情への返信の下書き。',
        '契約書や提案書の要約は承認済みツールでのみ行う。',
        'どのデータ区分をどのツールに入れてよいかを定めたチームのルール。'
      ],
      interview: [
        { q: '同僚が顧客のスプレッドシートを AI アシスタントに貼り付けようとしています。何を確認しますか？', a: 'データの区分、ツールが会社承認か、顧客との契約や NDA、個人データを削除できるかを確認します。作業に必要な分だけを貼り付け、迷ったら相談します。' },
        { q: '効果的な伏せ字とは？', a: '名前だけでなく、連絡先・ID や注文番号・本人を特定できる珍しい情報など、すべての識別子を取り除き、作業に必要な情報は残すことです。' }
      ]
    }
  });
})();

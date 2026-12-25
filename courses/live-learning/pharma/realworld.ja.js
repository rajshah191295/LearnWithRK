/* Pharmaceuticals track — Real-world lessons (level 'pro'): a client project, the Japan market and an incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Japan rules described as of 2026. General education,
 * not legal or medical advice. CSS: realworld.css (every class and id prefixed tpharma-r-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-r-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('pharma ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k, y) { return I($(k), 470, y || 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t) { return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden' }); };
  var chip = function (k, x, y, w, h, t, c) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'chip ' + (c || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: P + 'cap hidden' }); };
  var tag = function (k, x, y, w, t, c) { return I($(k), x, y, t, { w: w, cls: P + 'tag ' + (c || 'gray') + ' hidden' }); };
  var bar = function (k, x, y, w, h, t, c, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: P + 'bar ' + (c || 'gray') + (out ? ' ' + P + 'out' : '') + ' hidden' }); };
  var vbar = function (k, x, base, w, h, t, c) { return I($(k), x, base - h, '<span>' + t + '</span>', { w: w, h: h, style: 'align-items:flex-start;justify-content:center;padding-top:4px', cls: P + 'bar ' + (c || 'gray') + ' hidden' }); };
  var blab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'blab hidden' }); };
  var seg = function (k, x, y, w, h, s, b, c) { return I($(k), x, y, '<span>' + s + '</span>' + (b ? '<b>' + b + '</b>' : ''), { w: w, h: h, cls: P + 'seg ' + (c || 'gray') + ' hidden' }); };
  var row = function (k, x, y, w, i, t, c) { return I($(k), x, y, '<i>' + i + '</i><span>' + t + '</span>', { w: w, cls: P + 'row ' + (c || 'gray') + ' hidden' }); };
  var big = function (k, x, y, w, t, s, c) { return I($(k), x, y, t + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: P + 'big ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Client case: faster database lock ======================= */
  var dbCode = [
    '# クライアント',
    'ホシ製薬は最終被験者の最終来院からデータベース固定まで 12 週かかる',
    '',
    '# 依頼内容',
    '次の治験で、品質を落とさずに 6 週に短縮する',
    '',
    '# 12 週の内訳',
    '- 施設でのデータ入力の遅れ：3 週',
    '- 未解決のクエリ：5 週',
    '- コーディングと照合：2 週',
    '- レビューと承認：2 週',
    '',
    '# 根本原因',
    'クエリが治験中にたまり、最後にまとめて処理される',
    '',
    '# 変更点',
    '- エディットチェックを最後にまとめてではなく、入力時に実行する',
    '- リスクに基づくモニタリング：重要なデータに集中する',
    '- 安全性データとラボデータを毎月照合する',
    '',
    '# パイロットの結果',
    '6 週で固定。最終来院時の未解決クエリは 4,000 件から 900 件に減少',
    '',
    '# 教訓',
    '- ツールの前に、まずプロセスを変える',
    '- 「きれいなデータ」の意味を統計担当者と早めに合意する',
    '',
    '# まとめ',
    'スピードは、データを進めながらきれいにすることから生まれる'
  ];
  var dbAt = finder('ph-case-dblock', dbCode);
  var DB_L = ['入力遅れ', 'クエリ', 'コード化', '承認'], DB_C = ['blue', 'red', 'purple', 'gray'];
  var DB_BEF = [3, 5, 2, 2], DB_AFT = [1, 2, 1, 2];
  var DB_TB = sum(DB_BEF), DB_TA = sum(DB_AFT), DB_GOAL = 6;
  var DB_OPEN = [500, 1200, 2100, 3000, 4000], DB_Q1 = 4000, DB_Q2 = 900, DB_QCUT = Math.round(100 * (DB_Q1 - DB_Q2) / DB_Q1);
  var DB_CRIT = ['主要評価項目', '重篤な有害事象', '同意', '投与'], DB_REST = ['その他の来院データ', '質問票', '患者背景'];
  if (DB_TB !== 12 || DB_TA !== DB_GOAL || DB_OPEN[4] !== DB_Q1 || DB_QCUT !== 78) throw new Error('ph-case-dblock: data');
  var DB_WK = 35;
  var DB_X = function (arr) { var out = []; arr.reduce(function (x, v) { out.push(x); return x + v * DB_WK; }, 20); return out; };
  var DB_BX = DB_X(DB_BEF), DB_AX = DB_X(DB_AFT);
  var DB_ALL = ['brief', 'tot', 'goal', 'gt', 'oh', 'e0', 'e1', 'e2', 'rbh', 'rc0', 'rc1', 'rc2', 'rct', 'bl', 'al', 'qb', 'side', 'moral']
    .concat(keys('b', 4), keys('a', 4), keys('o', 5), keys('om', 5), keys('cr', 4), keys('rs', 3), keys('ls', 2));
  var DB_W = ['w0', 'w1', 'w2', 'w3'];
  var DB_BEFS = keys('b', 4).concat(['bl']);
  S.push({
    level: 'pro', id: 'ph-case-dblock', title: 'クライアント事例：データベース固定までの期間を半分に', pillar: 'クライアントプロジェクト', file: 'case-dblock.md',
    tag: '依頼者は治験の結果を早く知りたいと考えています。答えは、治験の後ではなく治験中にデータをきれいにする<b>プロセス</b>です。',
    code: dbCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 160 L 165 160', {}) + wire($('w1'), 'M 295 160 L 310 160', {}) +
      wire($('w2'), 'M 150 110 L 290 110', {}) + wire($('w3'), 'M 290 150 L 150 150', {})) +
      card('brief', 20, 40, 424, hd('クライアントの依頼（架空）') + li('<b>クライアント</b>：ホシ製薬、臨床データチーム。') +
        li('<b>課題</b>：結果が経営陣に届くのは最終来院の 3 か月後。') + li('<b>あなたの役割</b>：コンサルタント。8 週間の評価とパイロット。'), 'purple') +
      seg('tot', 20, 220, DB_TB * DB_WK, 50, '現在：LPLV → 固定', f('{0} 週', DB_TB), 'red') +
      seg('goal', 20, 290, DB_GOAL * DB_WK, 50, '目標', f('{0} 週', DB_GOAL), 'green') +
      tag('gt', 250, 300, 190, '同じ品質で、半分の時間', 'green') +
      blab('bl', 20, 80, 150, 24, '変更前') + blab('al', 20, 210, 150, 24, '変更後（パイロット）') +
      DB_BEF.map(function (v, k) { return seg('b' + k, DB_BX[k], 110, v * DB_WK, 64, DB_L[k], f('{0} 週', v), DB_C[k]); }).join('') +
      DB_AFT.map(function (v, k) { return seg('a' + k, DB_AX[k], 240, v * DB_WK, 64, v > 1 ? DB_L[k] : '', v > 1 ? f('{0} 週', v) : String(v), DB_C[k]); }).join('') +
      cap('oh', 20, 40, 424, '前回の治験の各月末の未解決クエリ') +
      DB_OPEN.map(function (v, k) {
        return vbar('o' + k, 40 + k * 80, 330, 56, Math.round(v / 20), num(v), k === 4 ? 'red' : 'amber') +
          cap('om' + k, 30 + k * 80, 336, 76, k === 4 ? 'LPLV' : f('{0} か月目', 3 * (k + 1)));
      }).join('') +
      node('e0', 20, 130, 130, 60, '施設がデータ入力', '', 'green') + node('e1', 165, 130, 130, 60, '入力時にチェック', '範囲、日付、論理', 'blue') +
      node('e2', 310, 130, 130, 60, 'その日のうちに修正', '記憶が新しいうちに', 'green') +
      cap('rbh', 20, 40, 424, 'モニターは重要なデータを 100% 確認し、残りは抜き取りで確認') +
      DB_CRIT.map(function (t, k) { return chip('cr' + k, 20 + (k % 2) * 214, 70 + Math.floor(k / 2) * 58, 206, 48, t, 'green'); }).join('') +
      DB_REST.map(function (t, k) { return chip('rs' + k, 20 + k * 142, 200, 136, 48, t, 'gray'); }).join('') +
      node('rc0', 20, 100, 130, 60, '安全性データベース', '重篤な事象', 'purple') +
      node('rc1', 290, 100, 150, 60, 'EDC', '治験データベース', 'blue') +
      node('rc2', 20, 190, 130, 60, '中央検査機関', '検査結果', 'amber') +
      tag('rct', 20, 280, 420, '最後に 1 回ではなく、毎月照合', 'green') +
      big('qb', 20, 320, 424, f('{0} → {1}', num(DB_Q1), num(DB_Q2)), f('最終来院時の未解決クエリ（−{0}%）', DB_QCUT), 'green') +
      ['ツールの前に、まずプロセスを変える', '「きれいなデータ」の意味を統計担当者と早めに合意する'].map(function (t, k) {
        return row('ls' + k, 20, 130 + k * 60, 424, String(k + 1), t, 'purple');
      }).join('') +
      side('side') +
      moral('moral', 'スピードは、データを進めながらきれいにすることから生まれる'),
    steps: [
      { line: dbAt('# クライアント', 'ホシ製薬は最終被験者の最終来院からデータベース固定まで 12 週かかる'), say: f('ホシ製薬は、最終被験者の最終来院からデータベース固定まで <b>{0} 週</b>かかります。経営陣は毎回、結果を 3 か月待っています。', DB_TB), run: function (a) {
        a.text($('side'), hd('クライアントが気にする理由') + li('1 週遅れるごとに、特許のある期間が 1 週減る。') +
          li('投資家とパートナーがトップライン結果を待っている。') + li('ライバルも似た治験を進めている。'));
        paint(a, DB_ALL, ['brief', 'tot', 'side']); wires(a, DB_W, []);
      }, wait: 3800 },
      { line: dbAt('# 依頼内容', '次の治験で、品質を落とさずに 6 週に短縮する'), say: f('依頼内容：次の治験で、品質を落とさずに <b>{0} 週</b>。最初の仕事は、時間がどこに使われているかを突き止めることです。', DB_GOAL), run: function (a) {
        a.text($('side'), hd('プロジェクトの枠組み') + li('<b>測る</b>：今、何に時間がかかっているか？') + li('<b>パイロット</b>：1 つの治験で変更を試す。') +
          li('<b>品質を守る</b>：固定時のエラー率も監査証跡も同じ。'));
        paint(a, DB_ALL, ['brief', 'tot', 'goal', 'gt', 'side']); wires(a, DB_W, []);
        a.flash($('goal'));
      }, wait: 3800 },
      { line: dbAt('# 12 週の内訳', '- 施設でのデータ入力の遅れ：3 週', '- 未解決のクエリ：5 週', '- コーディングと照合：2 週', '- レビューと承認：2 週'), say: f('インタビューとシステムのデータで内訳がわかります。<b>未解決のクエリ</b>が {1} 週のうち {0} 週を占め、群を抜いて最大です。', DB_BEF[1], DB_TB), run: function (a) {
        a.text($('side'), hd('どう突き止めたか') + li('EDC の監査証跡：データとクエリがいつ入力され、いつ閉じられたか。') +
          li('データマネージャー、モニター、施設へのインタビュー。') + li('チーム全員が合意する 1 本のタイムライン。'));
        paint(a, DB_ALL, DB_BEFS.concat(['side'])); wires(a, DB_W, []);
        a.flash($('b1'));
      }, wait: 4000 },
      { line: dbAt('# 根本原因', 'クエリが治験中にたまり、最後にまとめて処理される'), say: f('チェックが大きなまとまりで実行されていたため、クエリが月ごとに<b>たまり</b>、最終来院時に {0} 件が未解決でした。施設はそれを慌てて回答しました。', num(DB_Q1)), run: function (a) {
        a.text($('side'), hd('根本原因') + li('エディットチェックは数か月ごとにまとめて実行されていた。') +
          li('古いクエリは時間がかかる：施設スタッフが古い記録を掘り起こす必要がある。') + li('モニターがすべての項目を確認していたので、重要な項目が後回しになった。'));
        paint(a, DB_ALL, ['oh', 'side'].concat(keys('o', 5), keys('om', 5))); wires(a, DB_W, []);
        a.flash($('o4'));
      }, wait: 4200 },
      { line: dbAt('# 変更点', '- エディットチェックを最後にまとめてではなく、入力時に実行する'), say: '変更 1：<b>エディットチェックを入力時に実行</b>。誤った日付や範囲外の値はすぐに示され、施設はその日のうちに直します。', run: function (a) {
        a.text($('side'), hd('チェックの設計') + li('範囲、日付の順序、項目間の論理。') + li('看護師がすぐ対応できる明確なメッセージ。') +
          li('各チェックを EDC で仕様化し、テストし、バリデーションする。'));
        paint(a, DB_ALL, ['e0', 'e1', 'e2', 'side']); wires(a, DB_W, ['w0', 'w1']);
        a.send($('e0'), $('e1'), '値');
        a.later(700, function () { a.send($('e1'), $('e2'), '修正済み'); });
      }, wait: 4000 },
      { line: dbAt('- リスクに基づくモニタリング：重要なデータに集中する'), say: '変更 2：<b>リスクに基づくモニタリング</b>。主要評価項目や重篤な事象など、最も重要な値はすべて確認し、残りは抜き取りで確認します。', run: function (a) {
        a.text($('side'), hd('リスクに基づくモニタリング') + li('ICH E6（GCP）のガイダンスが後押ししています。') +
          li('中央でのチェックで、データから異常な施設を見つける。') + li('訪問はどこでも同じではなく、リスクのあるところへ。'));
        paint(a, DB_ALL, ['rbh', 'side'].concat(keys('cr', 4), keys('rs', 3))); wires(a, DB_W, []);
      }, wait: 4000 },
      { line: dbAt('- 安全性データとラボデータを毎月照合する'), say: '変更 3：<b>安全性データベース</b>と<b>ラボデータ</b>を EDC と<b>毎月</b>照合します。食い違いは小さく新しいうちに見つかり、最後に山になりません。', run: function (a) {
        a.text($('side'), hd('照合') + li('安全性データベースの重篤な事象は、すべて EDC と一致しなければならない。') +
          li('検査結果は正しい患者と来院に一致しなければならない。') + li('医学用語は届いた時点でコード化する。'));
        paint(a, DB_ALL, ['rc0', 'rc1', 'rc2', 'rct', 'side']); wires(a, DB_W, ['w2', 'w3']);
        a.send($('rc0'), $('rc1'), '一致？');
        a.later(600, function () { a.send($('rc2'), $('rc1'), '一致？'); });
      }, wait: 4000 },
      { line: dbAt('# パイロットの結果', '6 週で固定。最終来院時の未解決クエリは 4,000 件から 900 件に減少'), say: f('パイロットの治験では、固定まで <b>{0} 週</b>でした。最終来院時の未解決クエリは {1} 件から {2} 件へ：<b>−{3}%</b>。', DB_TA, num(DB_Q1), num(DB_Q2), DB_QCUT), run: function (a) {
        a.text($('side'), hd('正直に報告する') + li('1 回のパイロットは良い兆しであって、証明ではない。') + li('承認にまだ 2 週かかる：次の目標。') +
          li('固定時の品質は以前と同じだった。'));
        paint(a, DB_ALL, DB_BEFS.concat(keys('a', 4), ['al', 'qb', 'side'])); wires(a, DB_W, []);
        a.flash($('qb'));
      }, wait: 4200 },
      { line: dbAt('# 教訓', '- ツールの前に、まずプロセスを変える', '- 「きれいなデータ」の意味を統計担当者と早めに合意する', '# まとめ', 'スピードは、データを進めながらきれいにすることから生まれる'), say: 'チームは新しいシステムを買いませんでした。作業を<b>いつ</b>行うかを変えたのです。「きれいなデータ」の意味を早めに合意したことで、最後のやり直しがなくなりました。', run: function (a) {
        a.text($('side'), hd('展開計画') + li('新しいチェックとモニタリング計画を標準にする。') +
          li('CRO と施設を教育し、未解決クエリを毎月追う。') + li('KPI：治験ごとの LPLV から固定までの週数。'));
        paint(a, DB_ALL, keys('ls', 2).concat(['side', 'moral'])); wires(a, DB_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Japan market ======================= */
  var jpCode = [
    '# 日本：大きく、高齢化する市場',
    '世界最大級の医薬品市場の 1 つ',
    '国民皆保険。患者負担は通常 10〜30%',
    '',
    '# 薬価基準（薬価）',
    '- 新薬の価格は類似薬との比較、または原価から決める',
    '- 薬価は毎年改定され、たいてい下がる',
    '',
    '# 後発品',
    '- 後発品は今や数量の約 80%',
    '',
    '# 誰が売るか',
    '- 卸が届け、MR が医師に情報を提供する',
    '',
    '# ドラッグラグとドラッグロス',
    '- ドラッグラグ：米国や EU から何年も遅れて日本に届く',
    '- ドラッグロス：日本向けに開発されない新薬がある',
    '',
    '# 最近の動き',
    '- 日本が国際共同治験に早くから参加する',
    '',
    '# まとめ',
    '日本では国が価格を決めるので、タイミングとアクセスが成否を分ける'
  ];
  var jpAt = finder('ph-japan', jpCode);
  var JP_CO = [['30%', '70 歳未満の多くの人', 'blue'], ['20%', '70〜74 歳、および就学前の子ども', 'green'], ['10%', '75 歳以上の多くの人', 'purple']];
  var JP_COST = 10000, JP_PAY = 30, JP_PT = JP_COST * JP_PAY / 100, JP_INS = JP_COST - JP_PT;
  /* HP-101 list price per pack (fictional): about −4% at each yearly revision */
  var JP_P = [10000, 9600, 9216, 8847], JP_VOL = 1000000;
  var JP_R0 = JP_P[0] * JP_VOL / 1e9, JP_R3 = Math.round(JP_P[3] * JP_VOL / 1e8) / 10, JP_CUT = Math.round(100 * (JP_P[0] - JP_P[3]) / JP_P[0]);
  var JP_GEN = 80, JP_LAG = 3;
  if (JP_PT !== 3000 || JP_INS !== 7000 || JP_R0 !== 10 || JP_R3 !== 8.8 || JP_CUT !== 12 || Math.round(JP_P[1] * 0.96) !== JP_P[2]) throw new Error('ph-japan: data');
  var JP_ALL = ['mk', 'cs0', 'cs1', 'csh', 'cap', 'np', 'ph', 'rv0', 'rv1', 'rvc', 'gh', 'g0', 'g1', 'mk2', 'wh', 'hp', 'mr', 'dr', 'lh', 'lus', 'ljp', 'loss',
    'now', 'side', 'moral'].concat(keys('co', 3), keys('p', 4), keys('pl', 4));
  var JP_W = ['w0', 'w1', 'w2'];
  S.push({
    level: 'pro', id: 'ph-japan', title: '日本の医薬品市場', pillar: '日本市場', file: 'japan.md',
    tag: '日本では<b>国がすべての価格を決め</b>、毎年引き下げるので、発売のタイミングとアクセスが最も重要です。',
    code: jpCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 120 L 190 120', {}) + wire($('w1'), 'M 320 120 L 340 120', {}) + wire($('w2'), 'M 85 280 L 85 300', {})) +
      card('mk', 20, 40, 424, hd('日本の概要') + li('世界最大級の医薬品市場の 1 つ。') +
        li('すべての人が公的な<b>医療保険</b>に加入している。') + li('高齢化で、医薬品の使用量は毎年増えている。'), 'gray') +
      JP_CO.map(function (c, k) { return row('co' + k, 20, 210 + k * 50, 424, c[0], c[1], c[2]); }).join('') +
      cap('csh', 20, 40, 424, f('70 歳未満の患者への {0} 円の処方', num(JP_COST))) +
      seg('cs0', 20, 80, JP_PAY * 4.2, 60, '患者', f('¥{0}', num(JP_PT)), 'green') +
      seg('cs1', 20 + JP_PAY * 4.2, 80, (100 - JP_PAY) * 4.2, 60, '保険', f('¥{0}', num(JP_INS)), 'blue') +
      card('cap', 20, 170, 424, hd('月ごとの上限') + li('高額療養費：所得に応じて、患者が払う額に月ごとの上限がある。'), 'gray') +
      card('np', 20, 40, 424, hd('新薬の薬価の決まり方') + li('<b>類似薬効比較方式</b>：似た薬の価格から出発する。') +
        li('<b>原価計算方式</b>：似た薬がないとき、原価から積み上げる。') +
        li('本当の革新性や有用性があれば加算がつくことがある。'), 'amber') +
      cap('ph', 20, 40, 424, 'HP-101 の 1 箱あたりの薬価（円、架空）') +
      JP_P.map(function (v, k) {
        return vbar('p' + k, 40 + k * 100, 330, 70, Math.round(v / 40), num(v), k ? 'amber' : 'blue') + cap('pl' + k, 30 + k * 100, 336, 90, f('{0} 年目', k + 1));
      }).join('') +
      big('rv0', 20, 60, 200, f('¥{0}bn', JP_R0.toFixed(1)), '1 年目の売上', 'blue') +
      big('rv1', 244, 60, 200, f('¥{0}bn', JP_R3.toFixed(1)), '4 年目、同じ数量', 'red') +
      tag('rvc', 20, 160, 424, f('毎年 {0} 百万箱でも、売上は {1}% 減る', JP_VOL / 1e6, JP_CUT), 'red') +
      cap('gh', 20, 40, 424, '後発品がある薬での数量シェア') +
      seg('g0', 20, 80, JP_GEN * 4.2, 60, '後発品', f('約 {0}%', JP_GEN), 'green') +
      seg('g1', 20 + JP_GEN * 4.2, 80, (100 - JP_GEN) * 4.2, 60, '先発品', '', 'gray') +
      node('mk2', 20, 90, 130, 60, '製薬会社', '製造販売業者', 'purple') + node('wh', 190, 90, 130, 60, '卸', '卸', 'gray') +
      node('hp', 340, 90, 100, 60, '病院 · 薬局', '', 'blue') +
      node('mr', 20, 220, 130, 60, 'MR', '医薬情報担当者', 'purple') + node('dr', 20, 300, 130, 60, '医師', '処方する', 'blue') +
      cap('lh', 20, 40, 424, '海外での最初の承認からの年数（架空の例）') +
      seg('lus', 20, 80, 100, 56, '米国 / EU', '0 年目', 'blue') +
      seg('ljp', 20 + JP_LAG * 100, 80, 100, 56, '日本', f('{0} 年目', JP_LAG), 'amber') +
      card('loss', 20, 170, 424, hd('ドラッグロス') + li('海外で承認されても、日本向けの<b>計画がまったくない</b>薬がある。') +
        li('多くは日本のパートナーを持たない小さなバイオテック企業の新薬。'), 'red') +
      card('now', 20, 40, 424, hd('最近の動き') + li('日本人患者が早くから<b>国際共同治験</b>に参加し、同時に申請できるようになっている。') +
        li('場合によっては、日本人だけの初期の治験を別に行う必要性が緩和された。') +
        li('薬価のルールは変わり続ける：毎年の改革を確認する。'), 'green') +
      side('side') +
      moral('moral', '日本では国が価格を決めるので、タイミングとアクセスが成否を分ける'),
    steps: [
      { line: jpAt('# 日本：大きく、高齢化する市場', '世界最大級の医薬品市場の 1 つ', '国民皆保険。患者負担は通常 10〜30%'), say: '日本は世界<b>最大級</b>の医薬品市場の 1 つです。すべての人が公的保険に入り、患者は年齢と所得に応じて通常費用の <b>10〜30%</b> を払います。', run: function (a) {
        a.text($('side'), hd('自己負担のルール') + li('割合は年齢で決まり、高齢者は所得にもよる。') +
          li('多くの自治体が子どもの医療費も助成している。') + li('2026 年時点のルール。'));
        paint(a, JP_ALL, ['mk', 'side'].concat(keys('co', 3))); wires(a, JP_W, []);
      }, wait: 3800 },
      { line: jpAt('国民皆保険。患者負担は通常 10〜30%'), say: f('{0} 円の処方なら、70 歳未満の患者が払うのは <b>{1} 円</b>、保険が {2} 円を払います。つまり価格の本当の顧客は<b>保険制度</b>です。', num(JP_COST), num(JP_PT), num(JP_INS)), run: function (a) {
        a.text($('side'), hd('なぜ重要か') + li('患者が感じるのは価格の一部だけ。') +
          li('政府は支出を抑えるために価格を管理する。') + li('医師が選び、薬局が調剤し、保険者が払う。'));
        paint(a, JP_ALL, ['csh', 'cs0', 'cs1', 'cap', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# 薬価基準（薬価）', '- 新薬の価格は類似薬との比較、または原価から決める'), say: '新薬は承認後まもなく<b>薬価基準</b>に収載されます。価格は<b>類似薬</b>との比較、または原価から決まり、加算がつくこともあります。', run: function (a) {
        a.text($('side'), hd('誰が決めるか') + li('厚生労働省（MHLW）が、専門家の審議会（中医協）の意見を聞いて決める。') +
          li('保険で払われるには、会社はその薬価で売るしかない。') + li('発売時の価格が何年も売上を左右する。'));
        paint(a, JP_ALL, ['np', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- 薬価は毎年改定され、たいてい下がる'), say: f('2021 年から、薬価は病院が実際に払う価格をもとに<b>毎年</b>改定されています。HP-101 は 3 回の改定で {0} 円から {1} 円に下がります。', num(JP_P[0]), num(JP_P[3])), run: function (a) {
        a.text($('side'), hd('価格が下がる理由') + li('卸が値引きし、調査で実際の価格がわかる。') +
          li('次の薬価はそこへ近づく。') + li('条件を満たす革新的な新薬は、特許期間中、加算で価格が守られることがある。'));
        paint(a, JP_ALL, ['ph', 'side'].concat(keys('p', 4), keys('pl', 4))); wires(a, JP_W, []);
        a.flash($('p3'));
      }, wait: 4200 },
      { line: jpAt('- 薬価は毎年改定され、たいてい下がる'), say: f('数量は同じで価格が下がる：売上は <b>¥{0}bn</b> から <b>¥{1}bn</b> へ −{2}%。患者は 1 人も減っていません。', JP_R0.toFixed(1), JP_R3.toFixed(1), JP_CUT), run: function (a) {
        a.text($('side'), hd('織り込んで計画する') + li('価格の引き下げを予測に組み込む。') +
          li('新しい使い方（適応）で数量を伸ばす。') + li('落ちていく薬を置き換える新薬を発売する。'));
        paint(a, JP_ALL, ['rv0', 'rv1', 'rvc', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# 後発品', '- 後発品は今や数量の約 80%'), say: f('長年の政策で、後発品がある薬では<b>後発品</b>が数量の約 <b>{0}%</b> になりました。古い先発品は特許が切れると急速に売上を失います。', JP_GEN), run: function (a) {
        a.text($('side'), hd('何が後押ししたか') + li('後発品の使用に対する薬局と病院へのインセンティブ。') +
          li('一般名での処方。') + li('一部の後発品メーカーの供給問題が最近の課題になっている。'));
        paint(a, JP_ALL, ['gh', 'g0', 'g1', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# 誰が売るか', '- 卸が届け、MR が医師に情報を提供する'), say: '少数の大手<b>卸</b>が病院と薬局に届け、価格を取り決めます。<b>MR</b> は医師に薬の情報を提供し、安全性の報告を集めます。', run: function (a) {
        a.text($('side'), hd('チャネル') + li('卸：物流と価格交渉。') +
          li('MR：厳しいプロモーションのルールのもと、製品と安全性の情報を提供。') + li('オンラインで共有される情報がますます増えている。'));
        paint(a, JP_ALL, ['mk2', 'wh', 'hp', 'mr', 'dr', 'side']); wires(a, JP_W, JP_W);
        a.send($('mk2'), $('wh'), '製品');
      }, wait: 4000 },
      { line: jpAt('# ドラッグラグとドラッグロス', '- ドラッグラグ：米国や EU から何年も遅れて日本に届く', '- ドラッグロス：日本向けに開発されない新薬がある'), say: f('<b>ドラッグラグ</b>：薬が米国や EU から何年も遅れて日本に届くこと。ここでは {0} 年。<b>ドラッグロス</b>はもっと深刻で、まったく来ない薬もあります。', JP_LAG), run: function (a) {
        a.text($('side'), hd('なぜ起きるか') + li('価格が下がるので、日本での発売の魅力が薄れる。') +
          li('日本独自の追加の治験がコストと時間を増やす。') + li('小さな会社は日本にチームを持たないことがある。'));
        paint(a, JP_ALL, ['lh', 'lus', 'ljp', 'loss', 'side']); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('# 最近の動き', '- 日本が国際共同治験に早くから参加する', '# まとめ', '日本では国が価格を決めるので、タイミングとアクセスが成否を分ける'), say: '答えは<b>早くから国際共同治験に参加し</b>、他の地域と同時に申請することです。企業の成功は<b>タイミング、価格、アクセス</b>にかかっています。', run: function (a) {
        a.text($('side'), hd('コンサルタントとして') + li('発売を計画する前に価格のルールを知る。') +
          li('すべての予測に価格の引き下げを組み込む。') + li('毎年の改革を追う。'));
        paint(a, JP_ALL, ['now', 'side', 'moral']); wires(a, JP_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: cold-chain excursion ======================= */
  var exCode = [
    '# アラート',
    'ロガーが、バイオ医薬品のバイアル 2,400 本が 8 °C を超えたことを示す',
    '表示：2〜8 °C で保管',
    '',
    '# 最初の 1 時間',
    '- 出荷品を隔離する：使わない、廃棄しない',
    '- 逸脱を起票し、QA と製造販売業者の品質部門に知らせる',
    '',
    '# まず事実',
    '- ロガーのデータを取り出す：最高温度と 8 °C 超の時間',
    '- 製品の安定性データと比べる',
    '',
    '# 判断',
    '- 証明された範囲内：記録を残して QA が出荷を判定できる',
    '- 範囲外、または不明：不合格にする',
    '',
    '# 根本原因と CAPA',
    '- 原因：修理後に冷却装置の設定が間違っていた',
    '- CAPA：修理のたびに確認し、アラームを運送会社にも送る',
    '',
    '# 製品が患者に届いていたら',
    '- リスクを評価する。回収が必要になることもある',
    '',
    '# まとめ',
    'まず隔離、データで判断、仕組みを直す'
  ];
  var exAt = finder('ph-excursion', exCode);
  /* logger readings every 30 minutes (°C), fictional */
  var EX_T = [5, 6, 9, 12, 14, 14, 13, 10, 7, 5], EX_HI = 8, EX_N = 2400, EX_VAL = 80000;
  var EX_OVER = EX_T.filter(function (t) { return t > EX_HI; }).length * 0.5, EX_PEAK = Math.max.apply(null, EX_T);
  /* stability data (fictional): up to 24 hours in total at or below 25 °C; 2 hours already used earlier */
  var EX_BUD = 24, EX_USED = 2, EX_TOT = EX_USED + EX_OVER, EX_LEFT = EX_BUD - EX_TOT;
  var EX_M = EX_N * EX_VAL / 1e6;
  if (EX_OVER !== 3 || EX_PEAK !== 14 || EX_TOT !== 5 || EX_LEFT !== 19 || EX_M !== 192 || EX_PEAK > 25) throw new Error('ph-excursion: data');
  var EX_H = function (t) { return t * 12; };
  var EX_HX = 17;
  var EX_ALL = ['lh', 'hl', 'alert', 'ship', 'qt', 'qa', 'mah', 'car', 'pk', 'ov', 'bh', 'bu0', 'bu1', 'bu2', 'bt', 'dq', 'dy', 'dn', 'side', 'moral']
    .concat(keys('t', 10), keys('y', 3), keys('c', 3), ['rcl']);
  var EX_W = ['w0', 'w1', 'w2', 'w3', 'w4'];
  var EX_CH = ['lh', 'hl'].concat(keys('t', 10));
  S.push({
    level: 'pro', id: 'ph-excursion', title: 'インシデント：コールドチェーンの温度逸脱', pillar: 'インシデント', file: 'excursion.md',
    tag: f('バイアル {0} 本の出荷品が温まりすぎました。<b>隔離し、データを確認し、判断し、原因を直します。</b>', num(EX_N)),
    code: exCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 120 L 290 70', {}) + wire($('w1'), 'M 150 120 L 290 140', {}) + wire($('w2'), 'M 150 120 L 290 210', {}) +
      wire($('w3'), 'M 230 150 L 130 200', {}) + wire($('w4'), 'M 230 150 L 330 200', {})) +
      cap('lh', 20, 40, 424, 'トラックのロガー、30 分ごとの測定値（°C）') +
      EX_T.map(function (t, k) { return vbar('t' + k, 30 + k * 42, 300, 34, EX_H(t), t, t > EX_HI ? 'red' : 'blue'); }).join('') +
      I($('hl'), 26, 300 - EX_H(EX_HI), '<span>8 °C</span>', { w: 414, h: 0, style: 'border-top:2px dashed var(--red)', cls: P + 'line hidden' }) +
      tag('alert', 20, 320, 424, f('アラート：バイオ医薬品 HP-310（架空）のバイアル {0} 本 · 価値 {1} 百万円', num(EX_N), EX_M), 'red') +
      node('ship', 20, 90, 130, 60, '出荷品', f('{0} 本', num(EX_N)), 'red') +
      tag('qt', 20, 170, 130, '隔離中', 'red') +
      node('qa', 290, 40, 150, 56, '拠点の QA', '逸脱の責任者', 'amber') +
      node('mah', 290, 110, 150, 56, '製造販売業者の品質部門', 'GQP', 'purple') +
      node('car', 290, 180, 150, 56, '運送会社', 'ロガー、トラック', 'gray') +
      tag('pk', 20, 320, 200, f('最高 {0} °C', EX_PEAK), 'red') + tag('ov', 240, 320, 200, f('8 °C 超：{0} 時間', EX_OVER), 'red') +
      cap('bh', 20, 60, 424, f('安定性データ：≤ 25 °C で合計 {0} 時間まで（架空）', EX_BUD)) +
      seg('bu0', 20, 100, EX_USED * EX_HX, 60, '', f('{0} h', EX_USED), 'gray') +
      seg('bu1', 20 + EX_USED * EX_HX, 100, EX_OVER * EX_HX, 60, '', f('{0} h', EX_OVER), 'red') +
      seg('bu2', 20 + EX_TOT * EX_HX, 100, EX_LEFT * EX_HX, 60, '残り', f('{0} h', EX_LEFT), 'green') +
      tag('bt', 20, 180, 424, f('以前 {0} 時間 + 今回 {1} 時間 = 許容 {3} 時間のうち {2} 時間', EX_USED, EX_OVER, EX_TOT, EX_BUD), 'green') +
      node('dq', 140, 90, 180, 60, '証明された範囲内？', '最高温度と時間', 'amber') +
      node('dy', 20, 200, 200, 70, 'はい：QA が出荷判定できる', '記録と理由を残して', 'green') +
      node('dn', 240, 200, 200, 70, 'いいえ・不明：不合格', '他の出荷品も確認', 'red') +
      [['なぜ温まりすぎた？', '冷却装置が 15 °C に設定されていた。'], ['なぜ？', '前日の修理でリセットされた。'], ['なぜ気づかなかった？', '修理後に設定を確認する手順がなく、アラームは運転手にしか届かなかった。']].map(function (r, k) {
        return row('y' + k, 20, 50 + k * 64, 424, String(k + 1), '<b>' + r[0] + '</b> ' + r[1], k === 2 ? 'red' : 'amber');
      }).join('') +
      [['是正', 'トラックを再設定し、今週中に運送会社の他のトラックも確認する', 'blue'], ['予防', '修理のたびに設定を確認し、アラームを運送会社と QA にリアルタイムで送る', 'green'],
        ['確認', '3 か月後にすべての逸脱を見直す：止まったか？', 'purple']].map(function (r, k) {
        return row('c' + k, 20, 50 + k * 64, 424, String(k + 1), '<b>' + r[0] + '</b>: ' + r[1], r[2]);
      }).join('') +
      card('rcl', 20, 50, 424, hd('製品が患者に届いていたら') + li('医学と品質の専門家と健康リスクを評価する。') +
        li('<b>回収</b>とそのクラスを決め、当局に報告する。') +
        li('日本では、健康リスクの重さによって回収はクラス I〜III に分類される。'), 'red') +
      side('side') +
      moral('moral', 'まず隔離、データで判断、仕組みを直す'),
    steps: [
      { line: exAt('# アラート', 'ロガーが、バイオ医薬品のバイアル 2,400 本が 8 °C を超えたことを示す', '表示：2〜8 °C で保管'), say: f('ロガーによると、バイアル <b>{0} 本</b>の出荷品が <b>8 °C</b> を超えました。表示は 2〜8 °C で、バイオ医薬品は熱で傷むことがあります。', num(EX_N)), run: function (a) {
        a.text($('side'), hd('あなたは') + li('物流センターの品質責任者（架空）。') +
          li('トラックが到着したばかりで、バイアルは冷蔵室にある。') + li(f('在庫の価値は {0} 百万円で、患者が待っている。', EX_M)));
        paint(a, EX_ALL, EX_CH.concat(['alert', 'side'])); wires(a, EX_W, []);
      }, wait: 3800 },
      { line: exAt('# 最初の 1 時間', '- 出荷品を隔離する：使わない、廃棄しない'), say: 'まず<b>隔離</b>：システムで在庫を止め、表示をつけます。出荷せず、捨ててもいけません：まだ良品かもしれないからです。', run: function (a) {
        a.text($('side'), hd('隔離') + li('物理的に：表示をつけた別の場所で、2〜8 °C のまま。') +
          li('システムで：ERP や倉庫システムでステータスを「保留」に。') + li('今廃棄すると、証拠もお金も失う。'));
        paint(a, EX_ALL, ['ship', 'qt', 'side']); wires(a, EX_W, []);
        a.flash($('qt'));
      }, wait: 3800 },
      { line: exAt('- 逸脱を起票し、QA と製造販売業者の品質部門に知らせる'), say: '<b>逸脱</b>を起票し、判断する人たちに知らせます：拠点の QA、製造販売業者の品質部門、運送会社。', run: function (a) {
        a.text($('side'), hd('誰が知るべきか') + li('<b>QA</b>：調査の責任者。') +
          li('<b>製造販売業者</b>：市場への出荷を判定する（GQP）。') + li('<b>運送会社</b>：ロガーの全データとトラックの記録を送る。'));
        paint(a, EX_ALL, ['ship', 'qt', 'qa', 'mah', 'car', 'side']); wires(a, EX_W, ['w0', 'w1', 'w2']);
        a.send($('ship'), $('qa'), '逸脱');
        a.later(500, function () { a.send($('ship'), $('mah'), '通知'); });
      }, wait: 4000 },
      { line: exAt('# まず事実', '- ロガーのデータを取り出す：最高温度と 8 °C 超の時間'), say: f('ロガーのデータでは最高 <b>{0} °C</b>、8 °C 超が <b>{1} 時間</b>でした。推測ではなく事実で判断します。', EX_PEAK, EX_OVER), run: function (a) {
        a.text($('side'), hd('データそのものを確認する') + li('ロガーは校正済みで、ファイルは完全か？') +
          li('トラックのどこにあったか：扉の近くか、中央か？') + li('時間は記憶ではなく、測定値から数える。'));
        paint(a, EX_ALL, EX_CH.concat(['pk', 'ov', 'side'])); wires(a, EX_W, []);
        a.flash($('t4'));
      }, wait: 4000 },
      { line: exAt('- 製品の安定性データと比べる'), say: f('安定性試験では、25 °C 以下で合計 <b>{0} 時間</b>まで許容されます。以前に {1} 時間使っているので、このロットはこれで <b>{2}</b> 時間を使いました。', EX_BUD, EX_USED, EX_TOT), run: function (a) {
        a.text($('side'), hd('安定性データ') + li('高めの温度で製品が規格内にとどまる時間を試験で示す。') +
          li('逸脱時間は製品の一生を通じて積み上がる。') + li('その条件のデータがなければ、答えは不合格。'));
        paint(a, EX_ALL, ['bh', 'bu0', 'bu1', 'bu2', 'bt', 'side']); wires(a, EX_W, []);
      }, wait: 4200 },
      { line: exAt('# 判断', '- 証明された範囲内：記録を残して QA が出荷を判定できる', '- 範囲外、または不明：不合格にする'), say: f('最高 {0} °C、合計 {1} 時間は<b>証明された範囲内</b>です。QA は逸脱の記録と理由を残して、在庫の出荷を判定します。', EX_PEAK, EX_TOT), run: function (a) {
        a.text($('side'), hd('妥当な判断') + li('営業や物流ではなく、QA が行う。') +
          li('データと理由を添えて記録する。') + li('ロットの残りの逸脱許容時間を更新する。'));
        paint(a, EX_ALL, ['dq', 'dy', 'dn', 'side']); wires(a, EX_W, ['w3', 'w4']);
        a.flash($('dy'));
      }, wait: 4000 },
      { line: exAt('# 根本原因と CAPA', '- 原因：修理後に冷却装置の設定が間違っていた'), say: '次に<b>なぜ</b>を何度も問います。修理の後、冷却装置が 15 °C に設定され、その後誰も設定を確認しませんでした。', run: function (a) {
        a.text($('side'), hd('責めるのではなく根本原因を') + li('「運転手のミス」で話が終わることはまずない。') +
          li('それを許したプロセスの穴を探す。') + li('ここでは：修理後の確認がなく、アラームが 1 人にしか届かない。'));
        paint(a, EX_ALL, keys('y', 3).concat(['side'])); wires(a, EX_W, []);
      }, wait: 4000 },
      { line: exAt('- CAPA：修理のたびに確認し、アラームを運送会社にも送る'), say: '<b>CAPA</b> でこのトラックを直し、車両全体での再発を防ぎ、<b>効果</b>の確認を計画します。', run: function (a) {
        a.text($('side'), hd('良い CAPA') + li('各対策に担当者と期限がある。') +
          li('他のトラック、ルート、運送会社も対象にする。') + li('対策の実施ではなく、効果の確認で完了とする。'));
        paint(a, EX_ALL, keys('c', 3).concat(['side'])); wires(a, EX_W, []);
      }, wait: 4000 },
      { line: exAt('# 製品が患者に届いていたら', '- リスクを評価する。回収が必要になることもある', '# まとめ', 'まず隔離、データで判断、仕組みを直す'), say: '今回、在庫は出て行きませんでした。範囲外の製品が患者に届いていたら、チームはリスクを評価し、<b>回収</b>が必要になったかもしれません。', run: function (a) {
        a.text($('side'), hd('型') + li('<b>封じ込める</b>：隔離。') + li('<b>判断する</b>：データに基づき、QA が。') +
          li('<b>直す</b>：根本原因を、仕組み全体で。'));
        paint(a, EX_ALL, ['rcl', 'side', 'moral']); wires(a, EX_W, []);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-case-dblock': {
      facts: [['LPLV', '治験の最終被験者の最終来院'], ['エディットチェック', '疑わしい値を示す EDC の自動ルール'],
        ['リスクに基づくモニタリング', '最も重要なデータと施設に集中したモニタリング'], ['照合', '安全性と EDC など、2 つのシステムのデータを突き合わせること'],
        ['トップライン結果', 'データベース固定後の最初の主要な結果']],
      pitfalls: ['作業のタイミングを直す前に、新しいツールを買う。', '固定時の品質基準を下げて時間を短縮する。',
        '展開計画なしに、1 回のパイロットで大成功と主張する。'],
      uses: ['臨床データマネジメントを速くするコンサルティング。', 'LPLV から固定までの週数の KPI ダッシュボード。'],
      interview: [{ q: '最終来院からデータベース固定までの期間をどう短縮しますか？', a: 'まず時間がどこに使われているかを測ります。たいていクエリがたまっているので、エディットチェックを入力時に実行し、モニタリングを重要なデータに集中させ、照合とコード化を継続的に行い、きれいなデータの意味を統計担当者と早めに合意します。' },
        { q: '速くしても質が落ちないことをどう確かめますか？', a: '固定時の品質チェックを同じに保ち、エラー率と未解決事項を追い、監査証跡を残します。短縮した時間は、作業を省くのではなく、早めに行うことから生まれるべきです。' }]
    },
    'ph-japan': {
      facts: [['薬価', '保険で支払われる薬の公定価格'], ['薬価改定', '薬価を実際の市場価格に近づける毎年の改定'],
        ['中医協', '診療報酬と薬価について厚生労働省に意見を述べる中央の審議会'], ['MR', '医師に医薬品の情報を提供する医薬情報担当者'],
        ['ドラッグラグ / ドラッグロス', '日本への遅れた到着 / 日本向けの開発がまったくない']],
      pitfalls: ['日本の売上を横ばいの価格で予測する。', '日本を世界計画の後付けとして扱い、ドラッグラグを招く。',
        '他の市場のように自社で価格を決められると思い込む。'],
      uses: ['日本での発売に向けた市場アクセスと価格の計画。', '世界のチームや海外のバイオテック企業のパートナーに日本を説明する。'],
      interview: [{ q: '日本で数量が安定していても売上が下がるのはなぜですか？', a: '薬価は毎年、実際に払われた価格に近づくよう改定され、たいてい下がるからです。売上は数量 × 薬価なので、数量や新しい適応が伸びない限り下がります。' },
        { q: 'ドラッグロスとは何で、どう減らせますか？', a: '海外で承認された薬が日本向けに開発されないことです。早くから国際共同治験に参加する、同時に申請する、日本企業と提携する、革新性に報いる薬価のルールなどが役立ちます。' }]
    },
    'ph-excursion': {
      facts: [['温度逸脱', '表示された保管温度の範囲外にあった時間'], ['隔離', '判断が出るまで在庫の使用を止めること'],
        ['安定性データ', '製品が一定の条件でどれだけ規格内にとどまるかを示す試験'], ['CAPA', '効果の確認を含む、是正措置・予防措置'],
        ['回収のクラス（日本）', '健康リスクの重さによるクラス I〜III']],
      pitfalls: ['すぐに在庫を廃棄する：証拠を失い、良品を無駄にするかもしれない。', 'QA ではなく物流や営業に出荷を判断させる。',
        '「ヒューマンエラー」で調査を終える。'],
      uses: ['コールドチェーンのアラートに対応する品質・物流チーム。', '物流システムのアラームとエスカレーションの流れの設計。'],
      interview: [{ q: 'コールドチェーンのロガーが逸脱を示しています。最初に何をしますか？', a: '在庫を廃棄せずに隔離し、逸脱を起票して QA と製造販売業者に知らせます。そのうえで、判断の前にロガーのデータを取り出し、安定性データと比べます。' },
        { q: '逸脱の後の良い CAPA とは？', a: '直接の原因を直し、車両やルート全体での再発を防ぎ、担当者と期限があり、後で問題が本当に止まったかの確認を含むものです。' }]
    }
  });
})();

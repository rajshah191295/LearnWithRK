/* AI Product Management track — Real world lessons (level 'pro'), builder B:
 * case studies — shipping a writing assistant, when the model isn't good enough, an AI PRD end to end.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies, people, prices and figures are fictional. Every class and id is prefixed apm-b-.
 * CSS: realworld.css, plus the shared apm-b- building blocks in advanced.css. */
(function () {
  'use strict';
  var P = 'apm-b-';
  var I0 = LL.item, svg = LL.svg, wire0 = LL.wire;

  /* ---------- helpers: every id below is written WITHOUT the prefix and gets it here ---------- */
  var K = function (ids) {
    var list = Array.isArray(ids) ? ids : String(ids).split(/\s+/);
    return list.filter(Boolean).map(function (t) { return P + t; }).join(' ');
  };
  var I = function (id, x, y, html, o) {
    o = o || {};
    return I0(P + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  var wire = function (id, d, o) { return wire0(P + id, d, o); };
  var wrap = function (a) {
    var w = {};
    ['show', 'hide', 'add', 'rm', 'css', 'move', 'text', 'set', 'draw', 'flash'].forEach(function (m) {
      w[m] = function (ids) { var args = [].slice.call(arguments); args[0] = K(ids); return a[m].apply(a, args); };
    });
    w.send = function (f, t, label, cls) { a.send(P + f, P + t, label, cls); };
    w.later = function (ms, fn) { a.later(ms, fn); };
    return w;
  };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var finder = function (name, lines) {
    lines.forEach(function (l) { if (l.length > 44) throw new Error(name + ': note line too long: ' + l); });
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var step = function (line, say, fn, wait) { return { line: line, say: say, run: function (a) { fn(wrap(a)); }, wait: wait || 4000 }; };
  var fmt = function (n) { return n.toLocaleString('en-US'); };

  var FIG = '<svg class="apm-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="apm-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="apm-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="apm-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="apm-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="apm-b-mo apm-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="apm-b-mo apm-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="apm-b-mo apm-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'apm-b-fig ' + (t || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'apm-b-hap apm-b-sad'); if (m) a.add(id, 'apm-b-' + m); };
  var bub = function (id, x, y, w, tail, t) { return I(id, x, y, '', { w: w, cls: 'apm-b-bub apm-b-' + tail + ' ' + (t || 'gray') }); };
  var li = function (html, cls) { return '<div class="apm-b-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var field = function (k, v, cls) { return '<div class="field' + (cls ? ' ' + cls : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };

  var S = [];

  /* ======================= 1. Case: shipping a writing assistant ======================= */
  var waCode = [
    '# ブリーフ（MailNest、架空）',
    'サポート担当者：返信 1 件に約 6 分',
    '目標：返信を速く、品質は同じに',
    '',
    '# 自律性のレベルを選ぶ',
    '提案 → 下書き → 自動送信',
    '- まずは人がレビューする下書きから',
    '',
    '# 成功を定義してから作る',
    '- 採用率：軽い編集で送信された下書き',
    '- 返信あたりの時間 · CSAT は下げない',
    '- 下書きあたりのコストは予算内',
    '',
    '# ベータ：担当者 40 人、2 週間',
    '- すべての下書きを記録：そのまま、編集、破棄',
    '',
    '# 評価で見逃した失敗',
    '- 下書きが注文番号をでっち上げた',
    '- ガードレール：事実はチケットからのみ',
    '- 不明な事実 → 埋めるべき [プレースホルダー]',
    '',
    '# 数字で判断する',
    '- 節約した時間 vs. 維持した品質',
    '- 段階的にローンチし、キルスイッチを維持'
  ];
  var waAt = finder('ap-writing-assistant', waCode);
  /* beta outcome of every draft: [label, count, tone] — fictional */
  var WA_B = [['そのまま送信', 360, 'green'], ['軽い編集', 540, 'blue'], ['大幅な編集', 180, 'amber'], ['破棄', 120, 'red']];
  var WA_N = WA_B.reduce(function (s, b) { return s + b[1]; }, 0);
  var WA_ACC = (WA_B[0][1] + WA_B[1][1]) / WA_N * 100;
  if (WA_N !== 1200 || WA_ACC !== 75) throw new Error('ap-writing-assistant: beta data');
  var WA_T0 = 6.0, WA_T1 = 3.9, WA_AGENTS = 40, WA_PER_DAY = 60, WA_COST = 0.006;
  var WA_SAVE_MIN = Math.round(WA_AGENTS * WA_PER_DAY * (WA_T0 - WA_T1));
  var WA_SAVE_H = WA_SAVE_MIN / 60, WA_DAYCOST = WA_AGENTS * WA_PER_DAY * WA_COST;
  if (WA_SAVE_MIN !== 5040 || WA_SAVE_H !== 84 || !near(WA_DAYCOST, 14.4)) throw new Error('ap-writing-assistant: time data');
  var WA_INV0 = 18, WA_INV1 = 1;
  if ((WA_INV0 / WA_N * 100).toFixed(1) !== '1.5' || (WA_INV1 / WA_N * 100).toFixed(2) !== '0.08') throw new Error('ap-writing-assistant: guardrail data');
  var WA_TGT = [
    ['採用率（そのまま送信 + 軽い編集）', '≥ 60%', WA_ACC + '%'],
    ['返信 1 件あたりの時間', '−25%', WA_T0.toFixed(1) + ' → ' + WA_T1.toFixed(1) + ' 分'],
    ['CSAT（1〜5）', '≥ 4.3', '4.4 → 4.4'],
    ['サンプル中のでっち上げた事実', '既知 0 件', WA_INV0 + ' → ' + WA_INV1],
    ['下書き 1 件あたりのコスト', '≤ $0.01', '$' + WA_COST.toFixed(3)]
  ];
  var WA_AUTO = [
    ['提案', '入力中に次の語を提案', 'gray'],
    ['Draft', '返信全体。担当者が編集して送信', 'blue'],
    ['自動送信', '人のチェックなし', 'red']
  ];
  var waTargets = function (a, withResult) {
    a.text('wa-tgt', '<div class="hd">成功の定義（作る前に）</div><div class="apm-b-tgt apm-b-tgth"><span>指標</span><em>目標</em><b>' + (withResult ? 'ベータ' : '') + '</b></div>' +
      WA_TGT.map(function (t, k) {
        var ok = withResult && !(k === 3);
        return '<div class="apm-b-tgt' + (withResult ? (ok ? ' apm-b-ok' : ' apm-b-bad') : '') + '"><span>' + t[0] + '</span><em>' + t[1] + '</em><b>' + (withResult ? t[2] : '') + '</b></div>';
      }).join(''));
  };
  var WA_ALL = ['wa-brief', 'wa-rin', 'wa-omar', 'wa-lea', 'wa-br', 'wa-bo', 'wa-bl', 'wa-tgt', 'wa-funnel', 'wa-ticket', 'wa-draft', 'wa-fix', 'wa-rule',
    'wa-time', 'wa-plan', 'wa-why', 'wa-moral'].concat(ids('wa-a', 3));
  var WA_TEAM = 'wa-rin wa-omar wa-lea';
  S.push({
    level: 'pro', id: 'ap-writing-assistant', title: '事例：文章作成アシスタントをリリースする', pillar: 'ケース', file: 'writing-assistant.md',
    tag: 'サポートチームが AI の返信下書きを使います。自律性のレベルを選び、成功を定義し、ベータを実施し、失敗を見つけ、そして判断します。',
    code: waCode.join('\n'),
    html: I('wa-brief', 90, 24, '<div class="hd">ブリーフ · MailNest のサポート受信箱（架空）</div>' +
        li('担当者は返信 1 件の作成に <b>約' + WA_T0.toFixed(0) + ' 分</b>かけている。月曜日はキューが伸びる') +
        li('目標：<b>返信を速く、品質は同じに</b>（CSAT は下げない）') +
        li('アイデア：チケットから返信を下書きする AI'), { w: 620, cls: 'card blue' }) +
      fig('wa-rin', 130, 288, 'Rin', 'AI PM', 'blue') +
      fig('wa-omar', 368, 288, 'Omar', 'エンジニアリング', 'purple') +
      fig('wa-lea', 606, 288, 'Lea', 'デザイン', 'green') +
      bub('wa-br', 60, 204, 300, 'bl', 'blue') +
      bub('wa-bo', 300, 204, 330, 'bl', 'purple') +
      bub('wa-bl', 440, 204, 300, 'br', 'green') +
      WA_AUTO.map(function (m, k) {
        return I('wa-a' + k, 60 + k * 236, 40, '<b>' + m[0] + '</b><small>' + m[1] + '</small>', { w: 210, h: 86, cls: 'apm-b-box ' + m[2] });
      }).join('') +
      I('wa-why', 60, 150, '', { w: 680, cls: 'card gray' }) +
      I('wa-tgt', 90, 24, '', { w: 620, cls: 'card purple' }) +
      I('wa-funnel', 40, 40, '<div class="hd">ベータ · 担当者 ' + WA_AGENTS + ' 人 · 下書き ' + fmt(WA_N) + ' 件（架空）</div><div class="apm-b-stack apm-b-tall">' +
        WA_B.map(function (b) { return '<i class="' + b[2] + '" style="width:' + (b[1] / WA_N * 100) + '%">' + b[0] + '<br>' + b[1] + '</i>'; }).join('') +
        '</div><div class="apm-b-brace"><span style="width:' + WA_ACC + '%">採用： ' + (WA_B[0][1] + WA_B[1][1]) + ' / ' + fmt(WA_N) + ' = <b>' + WA_ACC + '%</b>（目標 ≥ 60%）</span></div>' +
        '<div class="apm-b-p">すべての下書きを、担当者の操作と一緒に記録します。破棄された下書きは毎日読みます。モデルがどこで失敗するかがわかるからです。</div>', { w: 720, cls: 'card gray' }) +
      I('wa-ticket', 30, 30, '<div class="hd">チケット #2231</div><div class="apm-b-p">「こんにちは。荷物がまだ届いていません。もう 9 日になります。確認してもらえますか？」— Dana</div>' +
        '<div class="apm-b-meta">注文番号：<b>記載なし</b></div>', { w: 330, cls: 'card gray' }) +
      I('wa-draft', 390, 30, '<div class="hd">AI の下書き</div><div class="apm-b-p">Dana 様、お待たせして申し訳ありません！ ご注文 <mark class="apm-b-bad">#48213</mark> は月曜日に倉庫を出荷され、<mark class="apm-b-bad">明日</mark>到着予定です。</div>' +
        '<div class="apm-b-meta red">でっち上げた事実：<b>' + WA_INV0 + ' / ' + fmt(WA_N) + '</b> 件の下書き (' + (WA_INV0 / WA_N * 100).toFixed(1) + '%)</div>', { w: 380, cls: 'card red' }) +
      I('wa-fix', 390, 30, '<div class="hd">AI の下書き · ガードレール適用後</div><div class="apm-b-p">Dana 様、お待たせして申し訳ありません！ <mark class="apm-b-ph">[注文番号]</mark> をお送りいただけますか？ すぐに配送状況を確認します。</div>' +
        '<div class="apm-b-meta green">同じチケットで再テスト：<b>' + WA_INV1 + ' / ' + fmt(WA_N) + '</b> (' + (WA_INV1 / WA_N * 100).toFixed(2) + '%)</div>', { w: 380, cls: 'card green' }) +
      I('wa-rule', 30, 226, '<div class="hd">仕様に追加したガードレール</div>' +
        li('注文番号、日付、価格：チケットか注文システムにある場合<b>のみ</b>使う') +
        li('不明な場合は、送信前に担当者が埋めなければならない黄色の <b>[プレースホルダー]</b> を挿入') +
        li('新しい評価ケース：注文番号のないチケット 50 件'), { w: 740, cls: 'card amber' }) +
      I('wa-time', 90, 30, '<div class="hd">判断のための数字</div>' +
        '<div class="apm-b-hbar"><span>導入前</span><i class="gray" style="width:100%"></i><b>' + WA_T0.toFixed(1) + ' 分</b></div>' +
        '<div class="apm-b-hbar"><span>下書きあり</span><i class="green" style="width:' + (100 * WA_T1 / WA_T0).toFixed(1) + '%"></i><b>' + WA_T1.toFixed(1) + ' 分</b></div>' +
        field(WA_AGENTS + ' 人 × ' + WA_PER_DAY + ' 件の返信 × ' + (WA_T0 - WA_T1).toFixed(1) + ' 分', fmt(WA_SAVE_MIN) + ' 分 = ' + WA_SAVE_H + ' 時間 / 日') +
        field('AI コスト： ' + fmt(WA_AGENTS * WA_PER_DAY) + ' 件の下書き × $' + WA_COST.toFixed(3), '$' + WA_DAYCOST.toFixed(2) + ' / 日') +
        field('CSAT', '4.4 → 4.4 · 維持'), { w: 620, cls: 'card green' }) +
      I('wa-plan', 90, 24, '<div class="hd">判断：段階的にローンチ</div>' +
        li('担当者の 25% で 1 週間 → 全員へ。ゲートはベータと同じ') +
        li('キルスイッチ：フラグ 1 つ。担当者は保存済みの返信テンプレートに戻る') +
        li('すべての下書きに「AI の下書き — 送信前に確認」とラベルを付ける') +
        li('破棄された下書きを毎週レビューし、失敗を評価セットに加える'), { w: 620, cls: 'card blue' }) +
      moral('wa-moral', 'ヒューマンインザループで始め、担当者の行動を計測し、ベータで見つかったことを直す'),
    steps: [
      step(waAt('# ブリーフ', 'サポート担当者', '目標：'), '<b>MailNest</b>（架空）はサポートの返信を速くしたいと考えています。チーム：Rin（PM）、Omar（エンジニアリング）、Lea（デザイン）。', function (a) {
        a.text('wa-br', '「目標は返信を速くすること。ただし品質は<b>落とさずに</b>。」');
        mood(a, 'wa-rin wa-omar wa-lea', null);
        paint(a, WA_ALL, 'wa-brief ' + WA_TEAM + ' wa-br');
      }, 4200),
      step(waAt('# 自律性のレベル', '提案 →', '- まずは'), '最初の選択：<b>どこまで自律させるか</b>？ Rin は<b>下書き</b>を選びます。AI が書き、担当者が確認して送信します。', function (a) {
        a.rm(ids('wa-a', 3), 'apm-b-now'); a.add('wa-a1', 'apm-b-now');
        a.text('wa-why', '<div class="hd">なぜ「下書き」？</div>' +
          li('提案：効果は小さい。担当者が返信の大半をまだ入力する') +
          li('自動送信：でっち上げた約束が 1 つでも、そのまま顧客に届く', 'apm-b-no') +
          li('下書き：大きな時間短縮になり、すべてのメッセージに人が責任を持てる', 'apm-b-yes'));
        paint(a, WA_ALL, ids('wa-a', 3).join(' ') + ' wa-why');
      }, 4400),
      step(waAt('# 成功を定義', '- 採用率', '- 返信あたりの時間', '- 下書きあたりのコスト'), '作る前に、チームは<b>成功</b>を書き出します：採用率、返信あたりの時間、CSAT、でっち上げた事実、コストです。', function (a) {
        waTargets(a, false);
        paint(a, WA_ALL, 'wa-tgt');
      }, 4400),
      step(waAt('# ベータ：', '- すべての下書きを記録'), '2 週間のベータ、担当者 ' + WA_AGENTS + ' 人。下書き ' + fmt(WA_N) + ' 件のうち <b>' + WA_ACC + '%</b> がそのまま、または軽い編集で送信されました。', function (a) {
        paint(a, WA_ALL, 'wa-funnel');
      }, 4400),
      step(waAt('# 評価で見逃した', '- 下書きが'), '破棄された下書きを読んで、Omar はパターンを見つけます。チケットに注文番号がないと、AI が<b>番号をでっち上げる</b>のです。', function (a) {
        a.text('wa-bo', '「破棄された下書きにパターンがある。チケットに注文番号がない → AI が作り出している。」');
        mood(a, 'wa-omar', 'sad');
        paint(a, WA_ALL, 'wa-ticket wa-draft wa-omar wa-bo');
        a.later(500, function () { a.flash('wa-draft', 'shake'); });
      }, 4400),
      step(waAt('- ガードレール：', '- 不明な事実'), '修正：事実はチケットからのみ。不明なものは、担当者が埋めなければならない<b>[プレースホルダー]</b>にします。', function (a) {
        paint(a, WA_ALL, 'wa-ticket wa-fix wa-rule');
      }, 4600),
      step(waAt('# 数字で判断', '- 節約した時間'), '返信あたりの時間は ' + WA_T0.toFixed(1) + ' → ' + WA_T1.toFixed(1) + ' 分に短縮。1 日あたり約 <b>' + WA_SAVE_H + ' 時間</b>の節約で、CSAT は維持されました。', function (a) {
        paint(a, WA_ALL, 'wa-time');
      }, 4400),
      step(waAt('- 節約した時間', '- 採用率'), '目標と照らすと、すべて緑です。例外はでっち上げた事実でしたが、ガードレールにより件数は ' + WA_INV1 + '.', function (a) {
        waTargets(a, true);
        paint(a, WA_ALL, 'wa-tgt');
      }, 4400),
      step(waAt('- 段階的にローンチ'), '判断：段階的にローンチします。キルスイッチ、明確な「AI の下書き」ラベル、破棄された下書きの毎週のレビュー付きです。', function (a) {
        a.text('wa-br', '「リリースしよう。そして破棄された下書きを読み続けよう。」');
        a.text('wa-bl', '「すべての下書きに<b>AI の下書き</b>と表示し、プレースホルダーは黄色にします。」');
        mood(a, 'wa-rin wa-omar wa-lea', 'hap');
        paint(a, WA_ALL, 'wa-plan ' + WA_TEAM + ' wa-br wa-bl wa-moral');
      }, 4400)
    ]
  });

  /* ======================= 2. Case: when the model isn't good enough ======================= */
  var ngCode = [
    '# 状況（ClaimCo、架空）',
    '目標：簡単な請求を自動承認',
    'モデル：正解率 89.7% · 基準：99%',
    '',
    '# エラーは同じではない',
    '- 誤った承認は、はるかに高くつく',
    '- 人が請求を審査するよりも',
    '',
    '# 品質が足りないときの選択肢',
    '1 スコープを絞る',
    '2 人をループに残す',
    '3 AI の役割を変える',
    '4 データに投資し、再テスト',
    '5 中止し、はっきり伝える',
    '',
    '# 信頼度でスライスする',
    '- 一部のスライスは既に基準を満たすかも',
    '- 満たすスライスだけを自動化する',
    '',
    '# 残りは AI の役割を変える',
    '- AI が要約し、人が判断する',
    '',
    '# 撤退基準を事前に決める',
    '- 再テストの日付と基準を書き留める',
    '- サンクコストでずるずる続けない'
  ];
  var ngAt = finder('ap-not-good-enough', ngCode);
  var NG_N = 10000, NG_BAR = 99;
  /* confidence slices: [label, share, accuracy %, tone] — fictional */
  var NG_SL = [['高信頼度', 0.45, 99.2, 'green'], ['中程度', 0.35, 90.0, 'amber'], ['低', 0.2, 68.0, 'red']];
  var NG_ACC = NG_SL.reduce(function (s, x) { return s + x[1] * x[2]; }, 0);
  if (NG_ACC.toFixed(1) !== '89.7') throw new Error('ap-not-good-enough: slice data');
  var NG_ERR_ALL = Math.round(NG_N * (100 - NG_ACC) / 100);
  var NG_HI = NG_N * NG_SL[0][1], NG_ERR_HI = Math.round(NG_HI * (100 - NG_SL[0][2]) / 100);
  if (NG_ERR_ALL !== 1026 || NG_HI !== 4500 || NG_ERR_HI !== 36) throw new Error('ap-not-good-enough: error data');
  var NG_WRONG = 600, NG_REVIEW = 9, NG_MIN = 12, NG_SUM_MIN = 9, NG_SPOT = 0.05;
  var NG_COST_AUTO = NG_ERR_ALL * NG_WRONG, NG_COST_PEOPLE = NG_N * NG_REVIEW;
  if (NG_COST_AUTO !== 615600 || NG_COST_PEOPLE !== 90000) throw new Error('ap-not-good-enough: cost data');
  var NG_H0 = NG_N * NG_MIN / 60;
  var NG_H_SPOT = NG_HI * NG_SPOT * NG_MIN / 60, NG_H_REST = (NG_N - NG_HI) * NG_SUM_MIN / 60;
  var NG_H1 = NG_H_SPOT + NG_H_REST, NG_SAVED = (1 - NG_H1 / NG_H0) * 100;
  if (NG_H0 !== 2000 || NG_H_SPOT !== 45 || NG_H_REST !== 825 || NG_H1 !== 870 || NG_SAVED.toFixed(1) !== '56.5') throw new Error('ap-not-good-enough: hours data');
  var NG_OPT = [
    ['1', 'スコープを絞る', '基準を満たすものだけ自動化', 'green'],
    ['2', '人をループに', 'AI が提案し、人が承認', 'blue'],
    ['3', '役割を変える', '判断せず、要約して警告', 'purple'],
    ['4', 'データに投資', 'ケースを追加でラベル付けし、期日に再テスト', 'amber'],
    ['5', 'やめる', 'はっきり伝え、学びを残す', 'red']
  ];
  /* bar chart geometry */
  var ngY = function (v) { return 250 - (v - 60) * 5.4; };
  var ngChart = (function () {
    var s = '<svg class="apm-b-chart" viewBox="0 0 470 290" width="470" height="290" aria-hidden="true">';
    [60, 70, 80, 90, 100].forEach(function (v) {
      s += '<line class="apm-b-grid" x1="50" x2="460" y1="' + ngY(v) + '" y2="' + ngY(v) + '"/><text class="apm-b-ax" x="42" y="' + (ngY(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    });
    NG_SL.forEach(function (x, k) {
      var cx = 120 + k * 130;
      s += '<rect id="' + P + 'ng-b' + k + '" class="apm-b-col ' + x[3] + '" x="' + (cx - 40) + '" y="' + ngY(x[2]) + '" width="80" height="' + (250 - ngY(x[2])) + '" rx="6"/>' +
        '<text class="apm-b-ptl" x="' + cx + '" y="' + (ngY(x[2]) - 8) + '" text-anchor="middle">' + x[2].toFixed(1) + '%</text>' +
        '<text class="apm-b-ax" x="' + cx + '" y="270" text-anchor="middle">' + x[0] + '</text>' +
        '<text class="apm-b-ax" x="' + cx + '" y="286" text-anchor="middle">' + Math.round(x[1] * 100) + '% の請求</text>';
    });
    return s + '<line class="apm-b-bar green" x1="50" x2="460" y1="' + ngY(NG_BAR) + '" y2="' + ngY(NG_BAR) + '"/>' +
      '<text class="apm-b-barl green" x="456" y="' + (ngY(NG_BAR) - 22) + '" text-anchor="end">基準 ' + NG_BAR + '%</text></svg>';
  })();
  var NG_ALL = ['ng-mei', 'ng-jo', 'ng-bm', 'ng-bj', 'ng-gap', 'ng-cost', 'ng-opt', 'ng-chart', 'ng-side', 'ng-flow', 'ng-hours', 'ng-data', 'ng-kill', 'ng-final', 'ng-sum', 'ng-moral']
    .concat(ids('ng-o', 5), ids('ng-f', 3));
  var ngOpt = function (a, on) { range(5).forEach(function (k) { if (on.indexOf(k) >= 0) a.add('ng-o' + k, 'apm-b-now'); else a.rm('ng-o' + k, 'apm-b-now'); }); };
  var ngDim = function (a, on) { range(3).forEach(function (k) { if (on && k > 0) a.add('ng-b' + k, 'apm-b-dim'); else a.rm('ng-b' + k, 'apm-b-dim'); }); };
  var NG_OPTS = ids('ng-o', 5).join(' ');
  S.push({
    level: 'pro', id: 'ap-not-good-enough', title: '事例：モデルの品質が足りないとき', pillar: 'ケース', file: 'not-good-enough.md',
    tag: 'モデルは 89.7%、基準は 99%。無理に出さず、<b>絞り込む</b>、人をループに残す、<b>役割を変える</b>、あるいは中止します。',
    code: ngCode.join('\n'),
    html: svg(wire('ng-w0', 'M 222 200 L 306 200', {}) + wire('ng-w1', 'M 492 200 L 576 200', {})) +
      I('ng-gap', 90, 24, '<div class="hd">ClaimCo · 簡単な請求の自動承認（架空）</div>' +
        '<div class="apm-b-hbar"><span>モデル</span><i class="amber" style="width:' + NG_ACC.toFixed(1) + '%"></i><b>' + NG_ACC.toFixed(1) + '%</b></div>' +
        '<div class="apm-b-hbar"><span>基準</span><i class="green" style="width:' + NG_BAR + '%"></i><b>' + NG_BAR + '%</b></div>' +
        '<div class="apm-b-p">6 か月の作業。デモはすばらしく見えました。評価セットの結論：単独で請求を承認するには<b>品質が足りない</b>。</div>', { w: 620, cls: 'card amber' }) +
      fig('ng-mei', 140, 288, 'Mei', 'AI PM', 'blue') +
      fig('ng-jo', 596, 288, 'Jo', '請求チームのリード', 'purple') +
      bub('ng-bm', 70, 204, 320, 'bl', 'blue') +
      bub('ng-bj', 410, 204, 320, 'br', 'purple') +
      I('ng-cost', 90, 24, '<div class="hd">1 か月 · 請求 ' + fmt(NG_N) + ' 件 · 架空のコスト</div>' +
        '<div class="apm-b-vs"><div class="apm-b-vsc red"><em>auto-approve everything</em><b>' + fmt(NG_ERR_ALL) + '</b><span>誤った判断 × $' + NG_WRONG + '</span><strong>$' + fmt(NG_COST_AUTO) + '</strong></div>' +
        '<div class="apm-b-vsc green"><em>people review everything</em><b>' + fmt(NG_N) + '</b><span>審査 × $' + NG_REVIEW + ' (' + NG_MIN + ' 分)</span><strong>$' + fmt(NG_COST_PEOPLE) + '</strong></div></div>' +
        '<div class="apm-b-p">誤った承認（確認が必要な請求を支払うこと）は、審査よりはるかに高くつきます。正解率だけではそれが見えません。</div>', { w: 620, cls: 'card gray' }) +
      NG_OPT.map(function (o, k) {
        return I('ng-o' + k, 30 + k * 150, 40, '<b>' + o[0] + '</b><span>' + o[1] + '</span><small>' + o[2] + '</small>', { w: 140, h: 150, cls: 'apm-b-opt ' + o[3] });
      }).join('') +
      I('ng-opt', 90, 216, '「出すか中止か」ではありません。選択肢は 5 つあり、組み合わせることもできます。', { w: 620, cls: 'apm-b-tag gray' }) +
      I('ng-chart', 24, 40, ngChart, { w: 470, h: 290, cls: 'apm-b-chartbox' }) +
      I('ng-side', 510, 40, '', { w: 266, cls: 'card gray' }) +
      ['請求（中 / 低）', 'AI：要約 + 警告', '人が判断'].map(function (t, k) {
        return I('ng-f' + k, 40 + k * 270, 160, '<b>' + t + '</b><small>' + ['' + fmt(NG_N - NG_HI) + ' 件 / 月', '書類の不足、不自然な金額', NG_MIN + ' → ' + NG_SUM_MIN + ' 分 / 件'][k] + '</small>', { w: 180, h: 80, cls: 'apm-b-box ' + ['gray', 'purple', 'blue'][k] });
      }).join('') +
      I('ng-sum', 150, 270, '<div class="hd">担当者に見えるもの</div>' + li('3 行にまとめた請求内容') + li('警告：領収書がない、金額がポリシーの上限を超えている') + li('最終判断は請求担当者が行う'), { w: 500, cls: 'card purple' }) +
      I('ng-flow', 90, 40, '残りについては、AI が別の役割を担います。案件を準備するのです。判断するのは引き続き人です。', { w: 620, cls: 'apm-b-tag purple' }) +
      I('ng-hours', 90, 30, '<div class="hd">請求チームの月間作業時間</div>' +
        '<div class="apm-b-hbar"><span>導入前</span><i class="gray" style="width:100%"></i><b>' + fmt(NG_H0) + ' h</b></div>' +
        '<div class="apm-b-hbar"><span>導入後</span><i class="green" style="width:' + (100 * NG_H1 / NG_H0).toFixed(1) + '%"></i><b>' + NG_H1 + ' h</b></div>' +
        field('抜き取り検査 ' + Math.round(NG_SPOT * 100) + '% × ' + fmt(NG_HI) + ' 件の自動承認 × ' + NG_MIN + ' 分', NG_H_SPOT + ' h') +
        field(fmt(NG_N - NG_HI) + ' 件の AI 要約付き請求 × ' + NG_SUM_MIN + ' 分', NG_H_REST + ' h') +
        field('削減', '<b>' + NG_SAVED.toFixed(1) + '%</b>', 'apm-b-tot'), { w: 620, cls: 'card green' }) +
      I('ng-data', 90, 30, '<div class="hd">選択肢 4 · 中程度のスライスのデータに投資</div>' +
        li('信頼度が中程度の請求 2,000 件に、請求チームとラベルを付ける') +
        li('それを学習データと評価セットに加える') +
        li('新しいデモではなく、同じ評価セットで<b>第 8 週に再テスト</b>'), { w: 620, cls: 'card amber' }) +
      I('ng-kill', 90, 30, '<div class="hd">撤退基準（今日、書き留める）</div>' +
        li('第 8 週：中程度のスライスが &lt; ' + NG_BAR + '% → 人が担当し続ける。延長はしない。', 'apm-b-no') +
        li('抜き取り検査で誤った自動承認が &gt; 1% → 自動承認をオフにする') +
        li('責任者：Mei。Jo と財務部門でレビュー済み。') +
        li('中止する場合：学んだことを書き残し、はっきり伝える。'), { w: 620, cls: 'card red' }) +
      I('ng-final', 90, 24, '<div class="hd">Mei がステアリング会議に持っていく計画</div>' +
        li('信頼度の高いスライスを<b>自動承認</b>：月 ' + fmt(NG_HI) + ' 件、うち ' + Math.round(NG_SPOT * 100) + '% を抜き取り検査', 'apm-b-yes') +
        li('<b>AI 要約</b>：残りの ' + fmt(NG_N - NG_HI) + '件。判断は人が行う') +
        li('中程度のスライスを、書き留めた撤退基準に照らして第 8 週に<b>再テスト</b>'), { w: 620, cls: 'card green' }) +
      moral('ng-moral', 'すべてには足りなくても、何かには大いに役立つ'),
    steps: [
      step(ngAt('# 状況', '目標：', 'モデル：'), '<b>ClaimCo</b>（架空）は、簡単な保険金請求を自動承認したいと考えていました。モデルの正解率は <b>' + NG_ACC.toFixed(1) + '%</b>、基準は ' + NG_BAR + '%.', function (a) {
        a.text('ng-bm', '「6 か月かけて、まだ 9 ポイント足りない。」');
        a.text('ng-bj', '「とりあえずローンチして、後で直せないの？」');
        mood(a, 'ng-mei', 'sad'); mood(a, 'ng-jo', null);
        paint(a, NG_ALL, 'ng-gap ng-mei ng-jo ng-bm ng-bj');
      }, 4400),
      step(ngAt('# エラーは同じ', '- 誤った承認', '- 人が請求を審査'), 'エラーは同じではありません。すべてを自動承認すると、誤った判断が月に約' + fmt(NG_ERR_ALL) + ' 件。審査よりはるかに高くつきます。', function (a) {
        paint(a, NG_ALL, 'ng-cost');
      }, 4600),
      step(ngAt('# 品質が足りない', '1 スコープ', '2 人を', '3 AI の役割', '4 データに投資', '5 中止'), '「出すか中止か」ではありません。Mei は<b>5 つの選択肢</b>を挙げます。組み合わせることもできます。', function (a) {
        ngOpt(a, []);
        paint(a, NG_ALL, NG_OPTS + ' ng-opt');
        range(5).forEach(function (k) { a.later(200 + k * 220, function () { a.flash('ng-o' + k); }); });
      }, 4400),
      step(ngAt('# 信頼度でスライスする', '- 一部のスライス'), 'モデルの<b>信頼度</b>で評価セットをスライスします。平均の陰に、すでに基準を満たすスライスが隠れています。', function (a) {
        ngDim(a, false);
        a.text('ng-side', '<div class="hd">スライス別の正解率</div>' + NG_SL.map(function (x) {
          return li('<b>' + x[0] + '</b> · ' + Math.round(x[1] * 100) + '% の請求 · ' + x[2].toFixed(1) + '%', x[2] >= NG_BAR ? 'apm-b-yes' : 'apm-b-no');
        }).join('') + li('平均： ' + NG_ACC.toFixed(1) + '%'));
        paint(a, NG_ALL, 'ng-chart ng-side');
      }, 4600),
      step(ngAt('1 スコープ', '- 満たすスライスだけ'), '選択肢 1：<b>スコープを絞る</b>。信頼度の高いスライスだけを自動承認します： ' + fmt(NG_HI) + ' 件、エラーは約' + NG_ERR_HI + ' 件。抜き取り検査付きです。', function (a) {
        ngDim(a, true);
        a.text('ng-side', '<div class="hd">自動承認：高スライスのみ</div>' +
          field('請求 / 月', fmt(NG_HI)) + field('想定エラー数', '~' + NG_ERR_HI) +
          li(NG_SL[0][2] + '% ≥ 基準 ' + NG_BAR + '% ✓', 'apm-b-yes') +
          li('毎週その ' + Math.round(NG_SPOT * 100) + '% を抜き取り検査'));
        paint(a, NG_ALL, 'ng-chart ng-side');
      }, 4600),
      step(ngAt('3 AI の役割を変える', '# 残りは', '- AI が要約'), '残りには選択肢 2 + 3：AI が案件を<b>準備</b>し（要約、警告）、人が判断します。1 件あたり ' + NG_MIN + ' → ' + NG_SUM_MIN + ' 分。', function (a) {
        a.draw('ng-w0 ng-w1');
        paint(a, NG_ALL, 'ng-flow ng-sum ' + ids('ng-f', 3).join(' '));
        a.later(400, function () { a.send('ng-f0', 'ng-f1', '請求'); });
        a.later(1200, function () { a.send('ng-f1', 'ng-f2', '要約'); });
      }, 4600),
      step(ngAt('2 人を', '3 AI の役割'), '合わせると、チームの作業時間は ' + fmt(NG_H0) + ' → ' + NG_H1 + ' 時間 / 月に減少。<b>' + NG_SAVED.toFixed(1) + '%</b> の削減で、判断の品質は落ちません。', function (a) {
        a.rm('ng-w0 ng-w1', 'drawn');
        paint(a, NG_ALL, 'ng-hours');
      }, 4600),
      step(ngAt('4 データに投資'), '選択肢 4 は後で：中程度のスライスの請求に追加でラベルを付け、<b>決めた期日に再テスト</b>します。', function (a) {
        a.rm('ng-w0 ng-w1', 'drawn');
        paint(a, NG_ALL, 'ng-data');
      }, 4200),
      step(ngAt('# 撤退基準', '- 再テストの日付', '- サンクコスト', '5 中止'), '誰も結果に執着していない今のうちに、<b>撤退基準</b>を書きます：日付、基準、責任者。サンクコストでずるずる続けません。', function (a) {
        paint(a, NG_ALL, 'ng-kill');
      }, 4400),
      step(ngAt('- サンクコスト'), 'Mei と Jo は合意します：絞り込んだ版をローンチし、残りは人が担当し、第 8 週に再テストします。', function (a) {
        a.text('ng-bm', '「明確なケースは今すぐ自動承認。残りは人が担当します。」');
        a.text('ng-bj', '「それにチームには要約が届く。それなら社内で説明できる。」');
        mood(a, 'ng-mei ng-jo', 'hap');
        paint(a, NG_ALL, 'ng-final ng-mei ng-jo ng-bm ng-bj ng-moral');
      }, 4200)
    ]
  });

  /* ======================= 3. Case: an AI PRD, end to end ======================= */
  var pdCode = [
    '# AI PRD · StayEasy 掲載文ライター',
    '1 課題とユーザー',
    '2 AI の役割（入力 → 出力）',
    '3 良い例と悪い例',
    '4 品質基準 + 評価セット',
    '5 ガードレール：絶対にしてはいけないこと',
    '6 不確実な出力：UX + フォールバック',
    '7 指標：成功、ガードレール、コスト',
    '8 データとプライバシー',
    '9 ローンチ計画 + キルスイッチ',
    '10 リスクと未解決の問題',
    '',
    '# ポイント',
    '- 1 ページに収め、詳細はリンク',
    '- 例は形容詞に勝る',
    '- すべての数字に責任者を'
  ];
  var pdAt = finder('ap-prd', pdCode);
  var PD_SEC = ['課題とユーザー', 'AI の役割', '例', '品質基準', 'ガードレール', 'UX + フォールバック', '評価指標', 'データとプライバシー', 'ローンチ計画', 'リスクと問題'];
  var PD_DRAFTS = 20000, PD_COST = 0.02, PD_BUDGET = PD_DRAFTS * PD_COST;
  if (PD_BUDGET !== 400) throw new Error('ap-prd: cost data');
  var PD_EVAL = 150, PD_T0 = 25, PD_T1 = 10;
  var PD_CARDS = [
    ['1 · 課題とユーザー', 'blue',
      li('新しいホストは掲載文の作成に <b>約' + PD_T0 + ' 分</b>かかる。新規掲載の 30% は 50 語未満') +
      li('ユーザー：StayEasy（架空の民泊サービス）の<b>初めてのホスト</b>') +
      li('目標：<b>正確</b>でわかりやすい掲載文を、より速く公開する') +
      li('対象外：価格、写真、翻訳')],
    ['2 · AI の役割', 'purple',
      '<div class="apm-b-io"><div><em>入力</em>' + li('ホストのチェックリスト：部屋、設備') + li('写真のタグ（例：「バルコニー」）') + li('地域名') + '</div>' +
      '<div><em>出力</em>' + li('タイトル ≤ 60 文字') + li('説明文、120〜180 語') + li('ホストが編集してから公開。AI は決して公開しない') + '</div></div>'],
    ['3 · 良い例と悪い例', 'gray',
      li('✓「駅から徒歩 5 分、小さなバルコニーと高速 Wi-Fi 付きの明るい 2 ベッドルームのフラット。」', 'apm-b-yes') +
      li('✗「プール付きの豪華なヴィラ」— チェックリストにプールはない（設備をでっち上げ）', 'apm-b-no') +
      li('✗「若いカップルに最適」— どんな宿泊客であるべきかを述べている', 'apm-b-no') +
      li('例は形容詞に勝る：それぞれ 10 件ずつ PRD に書く')],
    ['4 · 品質基準 + 評価セット', 'amber',
      field('評価セット', PD_EVAL + ' 件のサンプル掲載文、レビュー担当 2 人') +
      field('でっち上げた設備', '0 件 / ' + PD_EVAL) +
      field('読みやすさ ≥ 4 / 5', '≥ 85% で達成') +
      field('長さが範囲内', '≥ 95% で達成') +
      li('プロンプトやモデルを変えるたびに再実行')],
    ['5 · ガードレール · 絶対にしてはいけないこと', 'red',
      li('設備、眺望、距離をでっち上げる', 'apm-b-no') +
      li('どんな宿泊客であるべきか、あるべきでないかを述べる', 'apm-b-no') +
      li('安全性、価格、法律に関する約束をする', 'apm-b-no') +
      li('方法：チェックリストのみを入力 + 本文の設備がすべてチェックリストにあるかの確認')],
    ['6 · 不確実な出力：UX + フォールバック', 'green',
      li('ラベル：「<b>AI の下書き</b> — 公開前に確認」') +
      li('各設備を強調表示。ホバーで対応するチェックリスト項目を表示') +
      li('ボタン：再生成 · 短くする · 自分で書く') +
      li('モデルが停止中または遅い → 代わりに<b>穴埋めテンプレート</b>')],
    ['7 · 指標', 'blue',
      field('成功：AI の下書きを公開したホストの割合', '≥ 60%') +
      field('公開までの時間', PD_T0 + ' → ' + PD_T1 + ' 分') +
      field('ガードレール：「説明と違う」という苦情', '増加なし') +
      field('コスト： ' + (PD_DRAFTS / 1000) + 'k 件の下書き × $' + PD_COST.toFixed(2), '≤ $' + PD_BUDGET + ' / 月')],
    ['8 · データとプライバシー', 'purple',
      li('モデルに送るのは掲載データだけ。宿泊客のデータは送らない') +
      li('品質レビューのため、下書きを 30 日間記録する') +
      li('ベンダーとの契約を確認：自社データは学習に使われるか？') +
      li('プライバシーチームが承認する（一般的な情報であり、法的助言ではありません）')],
    ['9 · ローンチ計画 + キルスイッチ', 'green',
      li('社員がテスト掲載 → 新規ホストの 5% → 25% → 全員') +
      li('ゲート：確認されたでっち上げ設備 0 件 · 苦情は横ばい · コストは予算内') +
      li('キルスイッチ：フラグ 1 つ → 穴埋めテンプレート') +
      li('責任者：PM、オンコール：掲載チーム')],
    ['10 · リスクと未解決の問題', 'amber',
      li('ベンダーのモデル更新で口調が変わる → バージョンを固定し、評価セットを再実行') +
      li('ホストが読まずに公開する → 強調表示を維持し、1% を抜き取り確認') +
      li('未解決：ほかの言語は？ フラグ付きの下書きは誰がレビューする？')]
  ];
  var PD_WHY = [
    '通常の PRD と同じ。ただし、ここで AI が適切な道具である理由を書く。',
    'モデルの役割と限界を、それぞれ 1 行で書く。',
    '例は最初の評価ケースにもなる。',
    '基準がなければ、「準備完了」と言う方法がない。',
    '強制する仕組みのないルールは、ただの願望にすぎない。',
    '正しいときだけでなく、誤ったとき、遅いとき、停止したときにも備える。',
    'AI のコストは使うたびに増えるので、予算を立てる。',
    'プロンプトやログには個人データが含まれうる。',
    'キルスイッチの切り替え先は、確実に動くものでなければならない。',
    'モデルは知らないうちに変わりうる。それに備える。'
  ];
  if (PD_CARDS.length !== PD_SEC.length || PD_WHY.length !== PD_SEC.length) throw new Error('ap-prd: sections');
  var pdDoc = function (a, n) {
    range(PD_SEC.length).forEach(function (k) {
      a.rm('pd-d' + k, 'apm-b-done apm-b-cur');
      if (k < n) a.add('pd-d' + k, 'apm-b-done');
      if (k === n) a.add('pd-d' + k, 'apm-b-cur');
    });
    a.text('pd-cnt', Math.min(n + 1, PD_SEC.length) + ' / ' + PD_SEC.length + ' セクション');
  };
  var pdCard = function (a, k) {
    a.text('pd-card', '<div class="hd">' + PD_CARDS[k][0] + '</div>' + PD_CARDS[k][2]);
    tone(a, 'pd-card', PD_CARDS[k][1]);
    a.text('pd-why', '<span class="chip purple">AI 特有</span> ' + PD_WHY[k]);
  };
  var PD_ALL = ['pd-doc', 'pd-card', 'pd-why', 'pd-moral'];
  var pdStep = function (k, say) {
    return step(pdAt((k + 1) + ' ' + PD_CARDS[k][0].split(' · ')[1].split(' ')[0]), say, function (a) {
      pdDoc(a, k); pdCard(a, k);
      paint(a, PD_ALL, 'pd-doc pd-card pd-why');
    }, 4600);
  };
  S.push({
    level: 'pro', id: 'ap-prd', title: '事例：AI PRD を最初から最後まで', pillar: 'ケース', file: 'ai-prd.md',
    tag: '1 ページの<b>AI PRD</b>を順に見ていきます：振る舞い、例、品質基準、ガードレール、フォールバック、指標、データ、ローンチ。',
    code: pdCode.join('\n'),
    html: I('pd-doc', 24, 24, '<div class="apm-b-doch">PRD · 掲載文ライター<small>StayEasy（架空）· v0.3</small></div>' +
        PD_SEC.map(function (t, k) { return '<div id="' + P + 'pd-d' + k + '" class="apm-b-sec"><i>' + (k + 1) + '</i><span>' + t + '</span><b>✓</b></div>'; }).join('') +
        '<div id="' + P + 'pd-cnt" class="apm-b-cnt"></div>', { w: 250, cls: 'apm-b-doc' }) +
      I('pd-card', 296, 40, '', { w: 458, cls: 'card gray' }) +
      I('pd-why', 296, 324, '', { w: 458, cls: 'apm-b-why' }) +
      moral('pd-moral', '良い AI PRD は、「良い」とは何か、そしてそうでないときに何が起きるかを書いている'),
    steps: [
      step(pdAt('# AI PRD', '1 課題'), 'AI PRD には通常の項目に加えて、AI 特有の項目があります。モデルからではなく、<b>課題</b>とユーザーから始めます。', function (a) {
        pdDoc(a, 0); pdCard(a, 0);
        paint(a, PD_ALL, 'pd-doc pd-card pd-why');
      }, 4600),
      pdStep(1, 'AI の役割を<b>入力 → 出力</b>として書き、最終決定権を持つのは誰か（ホスト）を示します。'),
      pdStep(2, '<b>良い例と悪い例</b>を示します。エンジニア、レビュー担当者、そしてモデルにとって「良い」が具体的になります。'),
      pdStep(3, '<b>品質基準</b>は、掲載文 ' + PD_EVAL + ' 件の固定した評価セットで設定します。あらゆる変更のゲートです。'),
      pdStep(4, '<b>ガードレール</b>を挙げます：絶対にしてはいけないことと、各ルールを強制する方法です。'),
      pdStep(5, '<b>不確実な出力</b>に備えて設計します：明確なラベル、見える根拠、簡単な編集、そしてフォールバックです。'),
      pdStep(6, '<b>指標</b>：成功の指標を 1 つ、悪化させてはならないガードレールを 1 つ、そして月間のコスト予算：$' + PD_BUDGET + ' です。'),
      pdStep(7, '<b>データとプライバシー</b>：何をモデルに送り、何を保存し、誰が承認するか。'),
      pdStep(8, '<b>ローンチ計画</b>は、上級レッスンの階段、ゲート、キルスイッチをそのまま使います。'),
      step(pdAt('10 リスク', '# ポイント', '- 1 ページ', '- 例は形容詞', '- すべての数字'), '最後に<b>リスクと未解決の問題</b>を書きます。1 ページに収め、すべての数字に責任者を付けます。', function (a) {
        pdDoc(a, PD_SEC.length); pdCard(a, 9);
        paint(a, PD_ALL, 'pd-doc pd-card pd-why pd-moral');
      }, 4600)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ap-writing-assistant': {
      facts: [
        ['自律性のレベル', '提案 → 下書き → 自動送信。1 段上がるごとに、より高い品質基準とより強いガードレールが必要です'],
        ['採用率', 'そのまま、または軽い編集で送信された下書きの割合。大幅な編集と破棄は別に追跡します'],
        ['破棄された下書き', '失敗ケースの最も豊かな情報源。定期的に読み、評価セットに加えます'],
        ['グラウンディングのガードレール', '注文番号、日付、価格などの事実は、チケットか基幹システムからのみ取得できます'],
        ['プレースホルダー', '不明な事実は、送信前に人が埋めなければならない、目に見える [プレースホルダー] になります']
      ],
      pitfalls: [
        'デモが良く見えたからといって、いきなり自動送信にすること。',
        '担当者が下書きをどう扱ったかではなく、「生成された下書きの数」だけを測ること。',
        '時間短縮を祝う一方で、顧客満足度を無視すること。',
        '1 つの失敗をプロンプトで直すだけで、評価セットに加えないこと。',
        'モデルが停止したときのフォールバックがないこと。担当者は停止中も返信できなければなりません。'
      ],
      uses: [
        'サポート受信箱や営業メールツールでの返信の下書き。',
        '人が送信者となる社内の文章作成支援（リリースノート、インシデントの要約）。',
        '「AI が書き、人が送る」すべての機能。'
      ],
      interview: [
        { q: 'AI の返信下書き機能をどう計測しますか？', a: '採用率（そのまま、または軽い編集で送信）、大幅な編集と破棄、返信あたりの時間、ガードレールとしての CSAT、抜き取り確認によるでっち上げ事実の率、下書きあたりのコスト。すべてベータの前に定義します。' },
        { q: 'ベータで、AI が注文番号をでっち上げることがわかりました。どうしますか？', a: 'ガードレールを追加します。事実はチケットか注文システムからのみとし、不明なものはプレースホルダーにします。そのケースを評価セットに加え、同じチケットで再テストし、それから展開を続けます。' }
      ]
    },

    'ap-not-good-enough': {
      facts: [
        ['平均とスライス', '全体の正解率は、すでに基準を満たすスライス（信頼度、種類、顧客別）を隠すことがあります'],
        ['エラーのコスト', 'エラーの種類ごとにコストで重み付けします。誤った承認と誤った却下は同じではありません'],
        ['5 つの選択肢', 'スコープを絞る、人をループに残す、役割を変える、データに投資する、中止する'],
        ['役割を変える', '判断から準備へ：要約、警告、振り分け。完全な自律なしでも価値を生みます'],
        ['撤退基準', '再テストの日付、基準、責任者を、結果がわかる前に書き留めたもの']
      ],
      pitfalls: [
        'エラーが高くつくのに、とにかくローンチして「後で直す」こと。',
        '全体の正解率だけで判断すること。',
        'すでに多くを費やしたからと、毎月プロジェクトを延長すること（サンクコスト）。',
        '黙って中止すること。チームとステークホルダーが学びを失います。',
        '自動化するスライスの抜き取り検査を忘れること。'
      ],
      uses: [
        '請求、返金、与信判断、コンテンツモデレーションのキュー。',
        'モデルが基準に近いが届いていない、あらゆる自動化の提案。',
        '長期の AI プロジェクトのステアリング委員会でのレビュー。'
      ],
      interview: [
        { q: 'モデルの正解率は 90% ですが、ビジネスには 99% が必要です。どんな選択肢がありますか？', a: '結果をスライスして、すでに 99% を満たす部分を見つけ、そこだけを自動化します。残りは人をループに残し、場合によっては AI の役割を要約と警告に変えます。決まった再テスト日を設けてデータに投資するか、中止してはっきり伝えます。' },
        { q: 'AI プロジェクトでサンクコストによる惰性をどう防ぎますか？', a: '撤退基準を事前に書きます：日付、固定の評価セットでの測定可能な基準、責任者、そして未達の場合にどうするか。そのうえで、それに従います。' }
      ]
    },

    'ap-prd': {
      facts: [
        ['AI 特有のセクション', 'AI の振る舞い（入力 → 出力）、例、品質基準 + 評価セット、ガードレール、不確実な出力の UX、データとプライバシー'],
        ['例', '具体的な良い出力と悪い出力は、最も明確な仕様です。評価セットの種にもなります'],
        ['指標の 3 点セット', '成功の指標、悪化させてはならないガードレールの指標、そしてコスト予算'],
        ['フォールバック', 'モデルが停止中、遅い、またはオフのときにユーザーが得るもの'],
        ['ここでは扱わないこと', '一般的な PRD の構成はプロダクトマネジメントのトラック（PRD を書く）で扱います。この事例では AI の部分を加えます'],
        ['プライバシー', 'どんなデータをモデルに送り、誰が承認するかを書きます。一般的な情報であり、法的助言ではありません']
      ],
      pitfalls: [
        '「AI がすばらしい説明文を書く」。例と測定可能な基準の代わりに形容詞を使うこと。',
        'AI が誤ったときや使えないときにどうなるかの節がないこと。',
        '責任者もコスト予算もない指標。',
        '誰も読まない 10 ページの PRD。詳細はリンクにし、核心は 1 ページに収めます。',
        'ベンダーのモデル更新で振る舞いが変わりうることを忘れること。'
      ],
      uses: [
        'デザイン、エンジニアリング、法務、サポートと始める、あらゆる AI 機能のキックオフ。',
        'レビューゲート：評価セットとガードレールがローンチのチェックリストになる。',
        'AI 機能に新しく加わるチームメンバーのオンボーディング。'
      ],
      interview: [
        { q: '通常の PRD にはなく、AI PRD に必要なものは何ですか？', a: 'AI の入力と出力の説明、良い例と悪い例、固定の評価セットでの品質基準、ガードレールとその強制方法、フォールバック付きの不確実な出力の UX、データとプライバシーの注記、コスト予算、そしてキルスイッチ付きの段階的ローンチです。' },
        { q: '「良い出力」をテスト可能にするにはどうしますか？', a: '良い出力と悪い出力の具体例を書き、明確な合格ルール付きの評価セットにし、作る前に基準（例：掲載文 150 件で、でっち上げた設備 0 件）を設定します。' }
      ]
    }
  });
})();

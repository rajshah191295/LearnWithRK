/* Software Development Methodologies track — Intermediate lessons (level 'mid'):
 * the Agile Manifesto, Scrum, Kanban, user stories / estimation / velocity.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (sm2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="sm2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="sm2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="sm2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="sm2-eye" cx="27" cy="18.5" r="1.8"/><circle class="sm2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="sm2-mo sm2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="sm2-mo sm2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="sm2-mo sm2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'sm2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'sm2-hap sm2-sad'); if (m) a.add(id, 'sm2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'sm2-bub sm2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. The Agile Manifesto ======================= */
  var amCode = [
    '# アジャイルソフトウェア開発宣言（2001 年）',
    '- 17 人の実践者がユタ州スノーバードで起草',
    '- 重厚でドキュメント優先のプロジェクトへの反動',
    '',
    '# 4 つの価値：「私たちは…に価値をおくようになった」',
    '個人と対話を、プロセスやツールよりも',
    '動くソフトウェアを、包括的なドキュメントよりも',
    '顧客との協調を、契約交渉よりも',
    '変化への対応を、計画に従うことよりも',
    '「…右側の項目にも価値はあるが、',
    '  左側の項目をより重視する。」',
    '',
    '# 12 の原則（4 つのグループ）',
    '- 顧客とデリバリー：早く、頻繁に、動くソフトウェアを',
    '- 人：ビジネス側と開発者が毎日一緒に、信頼、対面',
    '- 品質とペース：持続可能なペース、優れた設計、シンプルさ',
    '- 改善：定期的に振り返り、調整する',
    '',
    '# なぜ効果があるか：素早いフィードバック',
    '- ビッグバン：ユーザーが価値を得るのは最後だけ',
    '- 小さなリリースを 2 週間ごとに：価値と学びを早く',
    '',
    '# よくある誤解',
    '✗ 「アジャイルならドキュメント不要」',
    '✗ 「アジャイルなら計画不要」',
    '✗ 「アジャイルなら速くなる、代償なしで」',
    '✓ 必要十分なドキュメントと、変わる前提の計画',
    '',
    '# 向いている場面',
    '- 要件が不明確、または変わる見込み',
    '- 顧客が頻繁にフィードバックできる',
    '- （安定してよく分かっているスコープなら計画駆動型も合う）'
  ];
  var amAt = finder(amCode, 'agile-manifesto');
  var VAL = [
    ['個人と対話', 'プロセスやツール'],
    ['動くソフトウェア', '包括的なドキュメント'],
    ['顧客との協調', '契約交渉'],
    ['変化への対応', '計画に従うこと']
  ];
  /* the 12 principles, by number, in four groups */
  var PG = [
    ['顧客とデリバリー', [1, 2, 3, 7], 'blue', '早く、頻繁に、動くソフトウェアを。変化を歓迎'],
    ['人', [4, 5, 6, 11], 'purple', '毎日一緒に、信頼、対面、自己組織化'],
    ['品質とペース', [8, 9, 10], 'green', '持続可能なペース、優れた設計、シンプルさ'],
    ['改善', [12], 'amber', '定期的に振り返って調整']
  ];
  var PALL = [];
  PG.forEach(function (g) { PALL = PALL.concat(g[1]); });
  PALL.sort(function (x, y) { return x - y; });
  if (VAL.length !== 4 || PALL.length !== 12 || PALL.join() !== range(12).map(function (k) { return k + 1; }).join()) throw new Error('agile-manifesto: data');
  /* value-in-users'-hands chart: one year, release every 2 weeks vs one big release */
  var AM_WEEKS = 52, AM_EVERY = 2, AM_REL = AM_WEEKS / AM_EVERY;
  if (AM_REL !== 26) throw new Error('agile-manifesto: releases');
  var AX0 = 50, AX1 = 420, AY0 = 236, AY1 = 30;
  var axX = function (w) { return +(AX0 + (w / AM_WEEKS) * (AX1 - AX0)).toFixed(1); };
  var axY = function (v) { return +(AY0 - (v / 100) * (AY0 - AY1)).toFixed(1); };
  var stairs = 'M ' + AX0 + ' ' + AY0;
  for (var r = 1; r <= AM_REL; r++) stairs += ' H ' + axX(r * AM_EVERY) + ' V ' + axY(100 * r / AM_REL);
  var amChart = '<svg class="sm2-plot" viewBox="0 0 440 280" width="440" height="280" aria-hidden="true">' +
    '<path class="sm2-axis" d="M ' + AX0 + ' ' + (AY1 - 8) + ' V ' + AY0 + ' H ' + (AX1 + 8) + '"/>' +
    '<text class="sm2-tx" x="' + (AX0 - 8) + '" y="' + (AY1 + 4) + '" text-anchor="end">100%</text>' +
    '<text class="sm2-tx" x="' + (AX0 - 8) + '" y="' + (AY0 + 4) + '" text-anchor="end">0</text>' +
    '<text class="sm2-tx" x="' + AX0 + '" y="' + (AY0 + 18) + '" text-anchor="middle">0 週</text>' +
    '<text class="sm2-tx" x="' + axX(26) + '" y="' + (AY0 + 18) + '" text-anchor="middle">26</text>' +
    '<text class="sm2-tx" x="' + AX1 + '" y="' + (AY0 + 18) + '" text-anchor="middle">52</text>' +
    wire('sm2-am-big', 'M ' + AX0 + ' ' + AY0 + ' H ' + AX1 + ' V ' + AY1, { cls: 'sm2-ln red', marker: 'none' }) +
    wire('sm2-am-inc', stairs, { cls: 'sm2-ln green', marker: 'none' }) + '</svg>';
  S.push({
    level: 'mid', id: 'agile-manifesto', title: 'アジャイルソフトウェア開発宣言と原則', pillar: 'アジャイル', file: 'agile-manifesto.md',
    tag: '4 つの価値と 12 の原則：要件が動くとき、なぜ 1 回の<b>ビッグバン</b>より短いフィードバックループが勝るのか。',
    code: amCode.join('\n'),
    html:
      I('sm2-am-head', 20, 46, '<b>アジャイルソフトウェア開発宣言</b><small>2001 年 · 実践者 17 人 · ユタ州スノーバード</small>',
        { w: 440, cls: 'sm2-doc blue hidden' }) +
      VAL.map(function (v, k) {
        var y = 116 + k * 54;
        return I('sm2-am-l' + k, 20, y, v[0], { w: 192, cls: 'sm2-val green hidden' }) +
          I('sm2-am-o' + k, 212, y + 10, '＞', { w: 44, cls: 'sm2-over hidden' }) +
          I('sm2-am-r' + k, 256, y, '<span>' + v[1] + '</span><i>✓</i>', { w: 204, cls: 'sm2-val sm2-right gray hidden' });
      }).join('') +
      I('sm2-am-cap', 20, 336, '<span class="chip green">左：より重視</span> <span class="chip gray">右：これも価値がある</span>', { w: 440, cls: 'hidden' }) +
      I('sm2-am-pr', 490, 46, '<div class="hd">12 の原則 · 4 グループ</div>' + PG.map(function (g, k) {
        return '<div class="sm2-pg ' + g[2] + ' hidden" id="sm2-am-g' + k + '"><div class="sm2-pgh"><b>' + g[0] + '</b><span>' +
          g[1].map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</span></div><small>' + g[3] + '</small></div>';
      }).join('') + '<div class="sm2-tot hidden" id="sm2-am-tot">= ' + PALL.length + ' の原則</div>', { w: 290, cls: 'card gray hidden' }) +
      I('sm2-am-ct', 20, 46, '<b>ユーザーに届いた価値</b><small>ShopCo アプリ · 1 年間</small>', { w: 440, cls: 'sm2-doc gray hidden' }) +
      I('sm2-am-chart', 20, 96, amChart, { w: 440, h: 280, cls: 'hidden' }) +
      I('sm2-am-lg', 70, 108, '<span class="chip green">' + AM_EVERY + ' 週ごと · ' + AM_REL + ' 回リリース</span><br>' +
        '<span class="chip red">ビッグバン · リリース 1 回</span>', { w: 260, cls: 'sm2-lg hidden' }) +
      I('sm2-am-mis', 490, 46, '<div class="hd">よくある誤解</div>' +
        '<div class="sm2-xrow red">✗ ドキュメント不要</div><div class="sm2-xrow red">✗ 計画不要</div>' +
        '<div class="sm2-xrow red">✗ 速くなる、代償なし</div>' +
        '<div class="sm2-xrow green">✓ 必要十分なドキュメント、柔軟な計画</div>', { w: 290, cls: 'card gray hidden' }) +
      I('sm2-am-fit', 490, 250, '<div class="hd">向いているのは…</div>' +
        '<span class="chip blue">スコープが不明確・変化する</span> <span class="chip blue">顧客が頻繁にフィードバックする</span>' +
        '<div class="sm2-note">安定してよく分かっているスコープなら計画駆動型も合う</div>', { w: 290, cls: 'card blue hidden' }) +
      moral('sm2-am-moral', 'アジャイルは価値観：短いループ、本物のソフトウェア、人と人との対話'),
    steps: [
      { line: amAt('# アジャイルソフトウェア開発宣言', '- 17 人の実践者が', '- 重厚でドキュメント優先'), say: '2001 年、<b>17 人の実践者</b>がユタ州スノーバードに集まり、<b>アジャイルソフトウェア開発宣言</b>を書きました。重厚でドキュメント優先のプロジェクトへの反動です。', run: function (a) {
        a.show('sm2-am-head'); a.flash('sm2-am-head');
      }, wait: 3200 },
      { line: amAt('# 4 つの価値', '個人と対話'), say: '価値 1：プロセスやツールよりも<b>個人と対話</b>。ツールでは解決できないことも、良い会話で解決できることがよくあります。', run: function (a) {
        a.show('sm2-am-l0 sm2-am-o0 sm2-am-r0'); a.flash('sm2-am-l0');
      }, wait: 3200 },
      { line: amAt('動くソフトウェアを、'), say: '価値 2：包括的なドキュメントよりも<b>動くソフトウェア</b>。動くソフトウェアこそが進捗の最も明確な証拠です。', run: function (a) {
        a.show('sm2-am-l1 sm2-am-o1 sm2-am-r1'); a.flash('sm2-am-l1');
      }, wait: 3200 },
      { line: amAt('顧客との協調を、', '変化への対応を、'), say: '価値 3 と 4：契約で争うより顧客と<b>協調</b>し、計画を守り通すより<b>変化に対応</b>します。', run: function (a) {
        a.show('sm2-am-l2 sm2-am-o2 sm2-am-r2'); a.flash('sm2-am-l2');
        a.later(600, function () { a.show('sm2-am-l3 sm2-am-o3 sm2-am-r3'); a.flash('sm2-am-l3'); });
      }, wait: 3600 },
      { line: amAt('「…右側の項目にも価値', '左側の項目をより重視'), say: '細かい部分も読みましょう。右側も<b>価値が認められています</b>。アジャイルでもツール、ドキュメント、契約、計画は残ります。左側をより重視するだけです。', run: function (a) {
        a.add(ids('sm2-am-r', range(4)), 'sm2-kept'); a.show('sm2-am-cap'); a.flash(ids('sm2-am-r', range(4)));
      }, wait: 3400 },
      { line: amAt('# 12 の原則', '- 顧客とデリバリー', '- 人：', '- 品質とペース', '- 改善：'), say: '価値の背後には <b>12 の原則</b>があります。デリバリー、人、品質とペース、継続的改善の 4 つのグループに分かれます。', run: function (a) {
        a.show('sm2-am-pr');
        PG.forEach(function (g, k) { a.later(k * 350, function () { a.show('sm2-am-g' + k); a.flash('sm2-am-g' + k); }); });
        a.later(PG.length * 350, function () { a.show('sm2-am-tot'); });
      }, wait: 3800 },
      { line: amAt('# なぜ効果があるか', '- ビッグバン', '- 小さなリリース'), say: 'なぜ効果があるか：<b>ビッグバン</b>が 1 回だけだと、ユーザーは 1 年間何も目にしません。リリース間隔 <b>' + AM_EVERY + ' 週間</b>なら ' + AM_REL + ' 回の学習機会になります。', run: function (a) {
        a.hide('sm2-am-head sm2-am-cap ' + ids('sm2-am-l', range(4)) + ' ' + ids('sm2-am-o', range(4)) + ' ' + ids('sm2-am-r', range(4)));
        a.show('sm2-am-ct sm2-am-chart sm2-am-lg');
        a.draw('sm2-am-big'); a.later(700, function () { a.draw('sm2-am-inc'); });
      }, wait: 4000 },
      { line: amAt('✗ 「アジャイルならドキュメント不要', '✗ 「アジャイルなら計画不要', '✗ 「アジャイルなら速くなる', '✓ 必要十分'), say: 'よくある誤解：アジャイルはドキュメントなし、計画なし、タダで速くなる、という意味では<b>ありません</b>。必要十分なものを用意し、計画は変わる前提で持つ、という意味です。', run: function (a) {
        a.hide('sm2-am-pr'); a.show('sm2-am-mis'); a.flash('sm2-am-mis');
      }, wait: 3600 },
      { line: amAt('# 向いている', '- 要件が', '- 顧客が', '- （安定'), say: 'アジャイルが最も向いているのは、スコープが<b>不明確または変わりやすく</b>、顧客が頻繁に参加できるときです。安定してよく分かっているスコープなら、計画駆動型の手法も合います。', run: function (a) {
        a.show('sm2-am-fit'); a.later(500, function () { a.show('sm2-am-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Scrum: one sprint end to end ======================= */
  var scCode = [
    '# スクラム（スクラムガイド 2020）',
    '- 軽量なフレームワーク（複雑な仕事向け）',
    '- 経験主義：透明性、検査、適応',
    '',
    '# 3 つの責任',
    '- プロダクトオーナー：価値を最大化し、バックログを並べる',
    '- スクラムマスター：チームと組織がスクラムをうまく使えるよう支援',
    '- 開発者：毎スプリント、使えるインクリメントを作る',
    '',
    '# 3 つの作成物 + 確約',
    '- プロダクトバックログ → プロダクトゴール',
    '- スプリントバックログ → スプリントゴール',
    '- インクリメント → 完成の定義',
    '',
    '# 5 つのイベント（1 か月スプリントでの上限）',
    '- スプリント：固定の長さ、1 か月以下',
    '- スプリントプランニング：最大 8 時間',
    '- デイリースクラム：15 分、同じ時間と場所',
    '- スプリントレビュー：最大 4 時間',
    '- スプリントレトロスペクティブ：最大 3 時間',
    '（スプリントが短ければ、イベントも通常は短い）',
    '',
    '# スプリント中',
    '- 緊急の新しい仕事？ PO が判断し、ゴールは守られる',
    '- 未完成 = インクリメントに含めず、バックログへ戻す',
    '',
    '# よくある落とし穴',
    '- デイリースクラムがマネージャーへの状況報告になる',
    '- レトロスペクティブを忙しいときに省く',
    '- PO がいつも不在'
  ];
  var scAt = finder(scCode, 'scrum');
  /* tickets: name, story points. 0-5 start in the Product Backlog; 6 arrives mid-sprint; 7 comes from the review */
  var TK = [['ゲスト購入', 5], ['住所の自動入力', 3], ['カード情報の保存', 8], ['注文確認メール', 2],
    ['ギフト包装', 5], ['ほしい物リスト', 3], ['セールバナー', 3], ['後払い', 5]];
  var SC_DAYS = 10, SC_CAP = 18, SC_PICK = [0, 1, 2, 3], SC_DONE = [0, 1, 2];
  var pts = function (list) { return list.reduce(function (s, k) { return s + TK[k][1]; }, 0); };
  if (pts(SC_PICK) !== SC_CAP || pts(SC_DONE) !== 16 || pts([0, 1]) !== 8) throw new Error('scrum: data');
  var PBX = 28, PBY = 104, SBX = 498, SBY = 104, ROW = 30;
  var pbSlot = function (a, k, s) { a.move('sm2-sc-t' + k, PBX, PBY + s * ROW); a.css('sm2-sc-t' + k, 'width', '134px'); };
  var sbSlot = function (a, k, s) { a.move('sm2-sc-t' + k, SBX, SBY + s * ROW); a.css('sm2-sc-t' + k, 'width', '158px'); };
  var evOn = function (a, k) { a.rm(ids('sm2-sc-e', range(4)), 'glow'); if (k >= 0) { a.add('sm2-sc-e' + k, 'glow'); a.flash('sm2-sc-e' + k); } };
  var scDay = function (a, d) { a.text('sm2-sc-day', 'Day ' + d + '/' + SC_DAYS); };
  var scStat = function (a, big, small, t) { a.text('sm2-sc-sb-n', big); a.text('sm2-sc-sb-s', small); tone(a, 'sm2-sc-stat', t); };
  /* the sprint loop: a nearly full circle with an arrow */
  var CX = 330, CY = 165, CR = 90;
  S.push({
    level: 'mid', id: 'scrum', title: 'スクラム：役割、イベント、作成物', pillar: 'アジャイル', file: 'scrum.md',
    tag: '2 週間の<b>スプリント</b>を最初から最後まで：スクラムガイドの 3 つの責任、5 つのイベント、3 つの作成物。',
    code: scCode.join('\n'),
    html: svg(
      wire('sm2-sc-loop', 'M ' + (CX + 8) + ' ' + (CY - CR) + ' A ' + CR + ' ' + CR + ' 0 1 1 ' + (CX - 8) + ' ' + (CY - CR), { cls: 'sm2-loop' })) +
      I('sm2-sc-mid', CX - 48, CY - 34, '<b>スプリント 7</b><small>2 週間</small><span id="sm2-sc-day">Day 0/' + SC_DAYS + '</span>',
        { w: 96, cls: 'sm2-mid hidden' }) +
      I('sm2-sc-e0', CX - CR - 42, CY - 13, 'プランニング', { w: 84, cls: 'sm2-ev blue hidden' }) +
      I('sm2-sc-e1', CX - 52, CY - CR - 13, 'デイリースクラム', { w: 104, cls: 'sm2-ev purple hidden' }) +
      I('sm2-sc-e2', CX + CR - 42, CY - 13, '見直し', { w: 84, cls: 'sm2-ev green hidden' }) +
      I('sm2-sc-e3', CX - 52, CY + CR - 13, 'レトロ', { w: 104, cls: 'sm2-ev amber hidden' }) +
      I('sm2-sc-pb', 20, 46, '<div class="hd">プロダクトバックログ</div><div class="sm2-goal">ゴール：決済を速く</div>', { w: 150, h: 236, cls: 'card blue hidden' }) +
      I('sm2-sc-sb', 490, 46, '<div class="hd">スプリントバックログ</div><div class="sm2-goal">スプリントゴール：ゲストが支払える</div>', { w: 290, h: 190, cls: 'card purple hidden' }) +
      I('sm2-sc-stat', 666, 104, '<b id="sm2-sc-sb-n">–</b><small id="sm2-sc-sb-s"></small>', { w: 104, cls: 'sm2-stat gray hidden' }) +
      TK.map(function (t, k) {
        return I('sm2-sc-t' + k, k < 6 ? PBX : 186, k < 6 ? PBY + k * ROW : 40, '<b>' + t[0] + '</b><i>' + t[1] + '</i>', { w: 134, cls: 'sm2-tk hidden' });
      }).join('') +
      I('sm2-sc-inc', 490, 250, '<div class="hd">インクリメント</div>' +
        '<div class="sm2-dod">完成の定義：<span class="chip green">レビュー済み</span> <span class="chip green">テスト済み</span> <span class="chip green">デプロイ可能</span></div>' +
        '<div class="sm2-incv" id="sm2-sc-incv">–</div>', { w: 290, cls: 'card green hidden' }) +
      fig('sm2-sc-po', 180, 288, 'Aiko', 'プロダクトオーナー', 'blue hidden') +
      fig('sm2-sc-sm', 290, 288, 'Ken', 'スクラムマスター', 'amber hidden') +
      fig('sm2-sc-dv', 400, 288, '開発者', '3 人', 'purple hidden') +
      bub('sm2-sc-bpo', 176, 236, 104, 'bl', 'blue') +
      bub('sm2-sc-bst', 376, 104, 106, 'bl', 'green') +
      I('sm2-sc-imp', CX - 64, CY + 48, 'レビューはペアで', { w: 128, cls: 'sm2-tag amber hidden' }) +
      moral('sm2-sc-moral', 'シンプルなルール、短いループ：スプリントごとに検査と適応'),
    steps: [
      { line: scAt('# スクラム', '- 軽量なフレームワーク', '- 経験主義'), say: '<b>スクラム</b>は複雑な仕事のための軽量なフレームワークです。<b>経験主義</b>に基づき、仕事を見える化し、検査し、適応します。', run: function (a) {
        a.draw('sm2-sc-loop'); a.show('sm2-sc-mid ' + ids('sm2-sc-e', range(4)));
        scDay(a, 0);
      }, wait: 3200 },
      { line: scAt('# 3 つの責任', '- プロダクトオーナー：', '- スクラムマスター：', '- 開発者：'), say: '3 つの責任：<b>プロダクトオーナー</b>（価値とバックログの順序）、<b>スクラムマスター</b>（全員がスクラムを使えるよう支援）、そして<b>開発者</b>です。', run: function (a) {
        a.show('sm2-sc-po'); a.later(300, function () { a.show('sm2-sc-sm'); }); a.later(600, function () { a.show('sm2-sc-dv'); });
      }, wait: 3400 },
      { line: scAt('- プロダクトバックログ →'), say: '<b>プロダクトバックログ</b>は、<b>プロダクトゴール</b>を目指す、順序付けされた 1 つの作業リストです。Aiko が価値の順に並べ続けます。', run: function (a) {
        a.show('sm2-sc-pb'); range(6).forEach(function (k) { pbSlot(a, k, k); a.later(k * 150, function () { a.show('sm2-sc-t' + k); }); });
        a.add('sm2-sc-po', 'glow');
      }, wait: 3200 },
      { line: scAt('- スプリントバックログ →', '- スプリントプランニング：'), say: '<b>スプリントプランニング</b>では、チームが<b>スプリントゴール</b>を決めて上位の項目を取り込みます： ' + SC_PICK.length + ' 件、 ' + SC_CAP + ' ポイント。1 スプリントで終えられるおおよその量です。', run: function (a) {
        a.rm('sm2-sc-po', 'glow'); evOn(a, 0); a.show('sm2-sc-sb sm2-sc-stat');
        SC_PICK.forEach(function (k, s) { a.later(s * 250, function () { sbSlot(a, k, s); }); });
        a.later(SC_PICK.length * 250, function () { pbSlot(a, 4, 0); pbSlot(a, 5, 1); });
        scStat(a, SC_CAP + ' ポイント', '予測', 'purple');
      }, wait: 3800 },
      { line: scAt('- スプリント：', '- デイリースクラム：'), say: '毎日 15 分の<b>デイリースクラム</b>：開発者がゴールへの進捗を確認し、翌日の計画を立て直します。', run: function (a) {
        evOn(a, 1);
        range(5).forEach(function (d) { a.later(d * 350, function () { scDay(a, d + 1); }); });
        a.later(700, function () { a.add('sm2-sc-t0', 'sm2-done'); });
        a.later(1400, function () { a.add('sm2-sc-t1', 'sm2-done'); scStat(a, pts([0, 1]) + ' / ' + SC_CAP, '完成ポイント', 'purple'); });
      }, wait: 3600 },
      { line: scAt('- 緊急の新しい仕事？'), say: '6 日目：営業が今すぐ<b>セールバナー</b>を出してほしいと言ってきました。Aiko はスプリントゴールを守り、次回に向けてプロダクトバックログに入れます。', run: function (a) {
        evOn(a, -1); scDay(a, 6);
        a.show('sm2-sc-t6'); a.add('sm2-sc-t6', 'sm2-urg'); a.flash('sm2-sc-t6');
        a.later(500, function () { talk(a, 'sm2-sc-bpo', '「次のスプリントで。」'); });
        a.later(1100, function () { a.rm('sm2-sc-t6', 'sm2-urg'); pbSlot(a, 6, 2); });
      }, wait: 3600 },
      { line: scAt('- インクリメント → 完成の定義', '- 未完成 ='), say: '10 日目：3 つの項目が<b>完成の定義</b>を満たしました。「注文確認メール」は完成していないので、プロダクトバックログに戻ります。', run: function (a) {
        a.hide('sm2-sc-bpo'); evOn(a, 1);
        range(4).forEach(function (d) { a.later(d * 250, function () { scDay(a, d + 7); }); });
        a.add('sm2-sc-t2', 'sm2-done');
        a.later(800, function () { a.add('sm2-sc-t3', 'sm2-nd'); });
        a.later(1300, function () { pbSlot(a, 3, 0); pbSlot(a, 4, 1); pbSlot(a, 5, 2); pbSlot(a, 6, 3); });
        scStat(a, pts(SC_DONE) + ' / ' + SC_CAP, '完成ポイント', 'green');
        a.show('sm2-sc-inc'); a.text('sm2-sc-incv', SC_DONE.length + ' 件 · ' + pts(SC_DONE) + ' ポイント · 利用可能');
      }, wait: 4000 },
      { line: scAt('- スプリントレビュー：'), say: '<b>スプリントレビュー</b>では、ステークホルダーがインクリメントを試します。そのフィードバックが新しいバックログ項目「後払い」になります。', run: function (a) {
        a.rm('sm2-sc-t3', 'sm2-nd'); evOn(a, 2);
        talk(a, 'sm2-sc-bst', '「後払いはできる？」');
        a.later(700, function () { a.show('sm2-sc-t7'); pbSlot(a, 7, 4); a.add('sm2-sc-po', 'glow'); });
      }, wait: 3600 },
      { line: scAt('- スプリントレトロスペクティブ：', '（スプリントが短ければ'), say: '<b>レトロスペクティブ</b>では、チームが仕事の進め方を改善します。レビューが遅かったので、次のスプリントではレビューをペアで行います。', run: function (a) {
        a.hide('sm2-sc-bst'); a.rm('sm2-sc-po', 'glow'); evOn(a, 3);
        a.show('sm2-sc-imp'); a.flash('sm2-sc-imp'); mood(a, 'sm2-sc-dv', 'hap'); mood(a, 'sm2-sc-sm', 'hap');
      }, wait: 3400 },
      { line: scAt('# よくある落とし穴', '- デイリースクラムが', '- レトロスペクティブを', '- PO が'), say: '落とし穴に注意：<b>状況報告</b>になったデイリー、省かれたレトロ、不在の PO。そしてスプリント 8 がすぐに始まります。', run: function (a) {
        evOn(a, -1); a.show('sm2-sc-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Kanban ======================= */
  /* cumulative flow over 10 days: Done (cumulative), work in progress, waiting in To do */
  var KB_DONE = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
  var KB_WIP = [4, 6, 8, 10, 10, 8, 6, 5, 5, 5, 5];
  var KB_TODO = [6, 4, 3, 2, 2, 4, 6, 7, 7, 7, 7];
  var KB_LIMIT_DAY = 4, KB_TP = 2;
  var KB_START = KB_DONE.map(function (d, k) { return d + KB_WIP[k]; });
  var KB_ARR = KB_START.map(function (s, k) { return s + KB_TODO[k]; });
  var mono = function (l) { return l.every(function (v, k) { return !k || v >= l[k - 1]; }); };
  var WIP_A = Math.max.apply(null, KB_WIP), WIP_B = KB_WIP[KB_WIP.length - 1];
  if (!mono(KB_DONE) || !mono(KB_START) || !mono(KB_ARR) || KB_DONE.some(function (d, k) { return k && d - KB_DONE[k - 1] !== KB_TP; }) ||
    WIP_A !== 10 || WIP_B !== 5 || KB_WIP[KB_LIMIT_DAY] !== WIP_A) throw new Error('kanban: data');
  var LT_A = WIP_A / KB_TP, LT_B = WIP_B / KB_TP;
  var kbLine = function (w) { return '  ' + w + ' 件 ÷ ' + KB_TP + ' 件/日 = ' + (w / KB_TP) + ' 日'; };
  var kbCode = [
    '# カンバン（David J. Anderson、2010 年）',
    '- 今やっていることから始める',
    '- 合意した小さなステップで変える',
    '',
    '# 1. 可視化',
    '- 作業項目 1 つにカード 1 枚、列 = 工程',
    '',
    '# 2. 仕掛り作業（WIP）を制限する',
    '- 制限なし：何でも始め、ほとんど終わらない',
    '- 作業中 ≤ 3、レビュー ≤ 2',
    '- 新しい仕事のプルは枠が空いたときだけ',
    '- 「始めるのをやめ、終わらせ始めよう」',
    '',
    '# 3. フローを管理する',
    '- ブロックされたカードは全員の問題',
    '- リトルの法則：リードタイム = WIP ÷ スループット',
    kbLine(WIP_A),
    kbLine(WIP_B),
    '- 累積フロー：帯が平行 = 安定したフロー',
    '',
    '# 4. ポリシーを明示する',
    '- カードはいつ動かせる？ ボードに書く',
    '- 特急レーンは本当の緊急時だけ（最大 1 件）',
    '',
    '# カンバンとスクラム',
    '- 固定のスプリントも新しい役割も不要',
    '- 継続的なフロー。準備ができたらリリース',
    '- 多くのチームは両方を組み合わせる（「スクラムバン」）'
  ];
  var kbAt = finder(kbCode, 'kanban');
  var KCOL = [['未着手', 0, 'gray'], ['作業中', 3, 'blue'], ['見直し', 2, 'purple'], ['完了', 0, 'green']];
  var KC = ['#31 ログイン', '#32 検索', '#33 返金', '#34 エクスポート', '#35 メール', '#36 クーポン', '#37 キャッシュ', '#38 監査', '#39 レポート', '#40 請求書', '#29 新規登録', '#30 ログアウト'];
  /* board states: card indexes per column (To do, Doing, Review, Done) */
  var KS = {
    see: [[0, 1, 2, 3, 4], [5, 6, 7], [8, 9], [10, 11]],
    flood: [[], [0, 1, 2, 3, 4, 5], [6, 7, 8, 9], [10, 11]],
    limit: [[0, 1, 2], [3, 4, 5], [6, 7], [10, 11, 8, 9]],
    pull1: [[0, 1, 2], [3, 4, 5], [6], [10, 11, 8, 9, 7]],
    pull2: [[0, 1, 2], [3, 4], [6, 5], [10, 11, 8, 9, 7]],
    pull3: [[0, 1], [3, 4, 2], [6, 5], [10, 11, 8, 9, 7]]
  };
  var wipOf = function (st) { return st[1].length + st[2].length; };
  Object.keys(KS).forEach(function (k) {
    var all = [].concat.apply([], KS[k]).sort(function (x, y) { return x - y; });
    if (all.join() !== range(KC.length).join()) throw new Error('kanban: board ' + k);
  });
  if (wipOf(KS.flood) !== WIP_A || wipOf(KS.limit) !== WIP_B || wipOf(KS.pull3) !== WIP_B ||
    KS.pull3[1].length > KCOL[1][1] || KS.pull3[2].length > KCOL[2][1]) throw new Error('kanban: limits');
  var COLX = function (c) { return 20 + c * 114; };
  var place = function (a, st) {
    st.forEach(function (col, c) { col.forEach(function (k, i) { a.move('sm2-kb-c' + k, COLX(c) + 6, 90 + i * 34); }); });
  };
  var kbMet = function (a, w, lt, t) { a.text('sm2-kb-wip', w); a.text('sm2-kb-lt', lt); tone(a, 'sm2-kb-met', t); };
  /* CFD geometry */
  var CW = 266, CH = 90, CB = 96, cfx = function (d) { return +(6 + d * (CW - 12) / 10).toFixed(1); }, cfy = function (v) { return +(CB - v * CH / 32).toFixed(1); };
  if (Math.max.apply(null, KB_ARR) > 32) throw new Error('kanban: cfd scale');
  var band = function (lo, hi) {
    var p = 'M ' + cfx(0) + ' ' + cfy(lo[0]);
    for (var d = 1; d <= 10; d++) p += ' L ' + cfx(d) + ' ' + cfy(lo[d]);
    for (var e = 10; e >= 0; e--) p += ' L ' + cfx(e) + ' ' + cfy(hi[e]);
    return p + ' Z';
  };
  var ZERO = KB_DONE.map(function () { return 0; });
  var cfd = '<svg class="sm2-plot" viewBox="0 0 ' + CW + ' 108" width="' + CW + '" height="108" aria-hidden="true">' +
    '<path id="sm2-kb-b0" class="sm2-band green hidden" d="' + band(ZERO, KB_DONE) + '"/>' +
    '<path id="sm2-kb-b1" class="sm2-band blue hidden" d="' + band(KB_DONE, KB_START) + '"/>' +
    '<path id="sm2-kb-b2" class="sm2-band gray hidden" d="' + band(KB_START, KB_ARR) + '"/>' +
    '<path class="sm2-axis" d="M 6 4 V ' + CB + ' H ' + (CW - 2) + '"/>' +
    '<path id="sm2-kb-mk" class="sm2-mark hidden" d="M ' + cfx(KB_LIMIT_DAY) + ' 6 V ' + CB + '"/>' +
    '<text class="sm2-tx" x="' + (cfx(KB_LIMIT_DAY) + 4) + '" y="14">制限を設定</text>' +
    '<text class="sm2-tx" x="' + cfx(10) + '" y="' + (CB + 11) + '" text-anchor="end">10 日目</text></svg>';
  S.push({
    level: 'mid', id: 'kanban', title: 'カンバン：可視化、WIP 制限、フロー管理', pillar: 'フロー', file: 'kanban.md',
    tag: 'ボード、いくつかの <b>WIP 制限</b>、そしてプルのルール：同じチームが半分の時間で仕事を終えます。',
    code: kbCode.join('\n'),
    html:
      KCOL.map(function (c, k) {
        return I('sm2-kb-col' + k, COLX(k), 46, '<div class="sm2-colh"><b>' + c[0] + '</b>' +
          (c[1] ? '<i class="hidden" id="sm2-kb-lim' + k + '">≤ ' + c[1] + '</i>' : '') + '</div>', { w: 108, h: 270, cls: 'sm2-col ' + c[2] + ' hidden' });
      }).join('') +
      KC.map(function (t, k) {
        var home = 0, pos = 0;
        KS.see.forEach(function (col, c) { var i = col.indexOf(k); if (i >= 0) { home = c; pos = i; } });
        return I('sm2-kb-c' + k, COLX(home) + 6, 90 + pos * 34, t, { w: 96, cls: 'sm2-kc hidden' });
      }).join('') +
      I('sm2-kb-pol', 20, 326, '<span class="chip gray">制限未満のときだけプル</span> <span class="chip gray">完了 = レビュー済み + テスト済み</span> ' +
        '<span class="chip red">特急：最大 1 件</span>', { w: 450, cls: 'hidden' }) +
      I('sm2-kb-met', 490, 46, '<div class="hd">フローのメトリクス</div>' +
        '<div class="field"><i>仕掛り作業</i><b id="sm2-kb-wip">–</b></div>' +
        '<div class="field"><i>スループット</i><b>' + KB_TP + ' 件/日</b></div>' +
        '<div class="field"><i>リードタイム</i><b id="sm2-kb-lt">–</b></div>' +
        '<div class="sm2-law hidden" id="sm2-kb-law">リードタイム = WIP ÷ スループット<br>' +
        '<span class="sm2-r">' + WIP_A + ' ÷ ' + KB_TP + ' = ' + LT_A + ' 日</span> → <span class="sm2-g">' + WIP_B + ' ÷ ' + KB_TP + ' = ' + LT_B + ' 日</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('sm2-kb-cfd', 490, 256, '<div class="hd">累積フロー · 10 日間</div>' + cfd +
        '<div class="sm2-key"><span class="green">完了</span><span class="blue">進行中</span><span class="gray">未着手</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('sm2-kb-vs', 490, 46, '<div class="hd">カンバンとスクラムの比較</div>' +
        '<div class="sm2-vs sm2-vsh"><span></span><b>スクラム</b><b>カンバン</b></div>' +
        '<div class="sm2-vs"><span>リズム</span><i>スプリント</i><i>継続的なフロー</i></div>' +
        '<div class="sm2-vs"><span>役割</span><i>PO · SM · 開発者</i><i>不要</i></div>' +
        '<div class="sm2-vs"><span>変更</span><i>次のスプリント</i><i>いつでも</i></div>' +
        '<div class="sm2-vs"><span>指標</span><i>ベロシティ</i><i>リードタイム</i></div>', { w: 290, cls: 'card gray hidden' }) +
      I('sm2-kb-blk', 140, 196, 'ブロック中：API キー', { cls: 'sm2-tag red hidden' }) +
      moral('sm2-kb-moral', '始めるのをやめ、終わらせ始めよう：WIP を減らせばフローが速くなる'),
    steps: [
      { line: kbAt('# カンバン', '- 今やっていること', '# 1. 可視化', '- 作業項目 1 つにカード 1 枚'), say: '<b>カンバン</b>は今のやり方から始めます。Sakura Systems のサポートチームは、作業項目ごとにカードを 1 枚作り、工程ごとに 1 列を用意します。', run: function (a) {
        a.show(ids('sm2-kb-col', range(4)));
        range(KC.length).forEach(function (k) { a.later(k * 80, function () { a.show('sm2-kb-c' + k); }); });
        place(a, KS.see);
      }, wait: 3200 },
      { line: kbAt('- 制限なし'), say: '<b>制限なし</b>だと、全員が新しいことを始めます。 ' + WIP_A + ' 件が進行中で、レビュー待ちが積み上がっています。', run: function (a) {
        place(a, KS.flood); a.show('sm2-kb-met'); kbMet(a, WIP_A, LT_A + ' 日', 'red');
        tone(a, 'sm2-kb-col2', 'red'); a.flash('sm2-kb-col2', 'shake');
      }, wait: 3400 },
      { line: kbAt('# 2. 仕掛り作業', '- 作業中 ≤ 3'), say: 'チームは <b>WIP 制限</b>に合意します：作業中 ≤ 3、レビュー ≤ 2。まずレビューを終わらせ、着手前の仕事は「未着手」列に戻します。', run: function (a) {
        tone(a, 'sm2-kb-col2', 'purple'); a.show('sm2-kb-lim1 sm2-kb-lim2'); a.flash('sm2-kb-lim1 sm2-kb-lim2');
        place(a, KS.limit); kbMet(a, WIP_B, '…', 'amber');
      }, wait: 3600 },
      { line: kbAt('- 新しい仕事のプル', '- 「始めるのをやめ'), say: 'これで仕事は<b>プル</b>されます。レビューが 1 つ終わると作業中のカードをレビューへ移せ、すると未着手のカードを始められます。', run: function (a) {
        place(a, KS.limit);
        a.later(300, function () { place(a, KS.pull1); });
        a.later(900, function () { place(a, KS.pull2); });
        a.later(1500, function () { place(a, KS.pull3); });
      }, wait: 3800 },
      { line: kbAt('- ブロックされたカード'), say: '「#34 エクスポート」が<b>ブロック</b>されています。制限があるので誰も別の仕事を始められず、チーム全員でブロックの解消に取り組みます。', run: function (a) {
        place(a, KS.pull3); a.add('sm2-kb-c3', 'sm2-blk'); a.show('sm2-kb-blk'); a.flash('sm2-kb-c3', 'shake');
      }, wait: 3400 },
      { line: kbAt('- リトルの法則', kbLine(WIP_A).trim(), kbLine(WIP_B).trim()), say: '<b>リトルの法則</b>：リードタイム = WIP ÷ スループット。1 日あたり同じ ' + KB_TP + ' 件を終えても、WIP が半分なら待ち時間も半分です： ' + LT_A + ' → ' + LT_B + ' 日。', run: function (a) {
        a.rm('sm2-kb-c3', 'sm2-blk'); a.hide('sm2-kb-blk');
        a.show('sm2-kb-law'); a.flash('sm2-kb-law'); kbMet(a, WIP_B, LT_B + ' 日', 'green');
      }, wait: 4000 },
      { line: kbAt('- 累積フロー'), say: '<b>累積フロー</b>図で時間の経過を見ると、進行中の帯は制限を設けるまで広がり、その後は<b>平行</b>に進みました。安定したフローです。', run: function (a) {
        a.show('sm2-kb-cfd');
        ['b0', 'b1', 'b2'].forEach(function (b, k) { a.later(k * 300, function () { a.show('sm2-kb-' + b); }); });
        a.later(1000, function () { a.show('sm2-kb-mk'); });
      }, wait: 3800 },
      { line: kbAt('# 4. ポリシーを', '- カードはいつ', '- 特急レーン'), say: '<b>ポリシーを明示</b>します：カードはいつ動かせるか、何を完了とみなすか、そして本当の緊急時用の小さな特急レーン。', run: function (a) {
        a.show('sm2-kb-pol'); a.flash('sm2-kb-pol');
      }, wait: 3400 },
      { line: kbAt('# カンバンとスクラム', '- 固定のスプリント', '- 継続的なフロー', '- 多くのチームは'), say: 'カンバンには<b>スプリントも新しい役割も不要</b>で、サポートや運用の仕事によく合います。多くのチームはスクラムと組み合わせています。', run: function (a) {
        a.hide('sm2-kb-met sm2-kb-cfd'); a.show('sm2-kb-vs'); a.flash('sm2-kb-vs');
        a.later(500, function () { a.show('sm2-kb-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. User stories, estimation & velocity ======================= */
  var VEL = [21, 18, 24], LEFT = 105;
  var VAVG = VEL.reduce(function (s, v) { return s + v; }, 0) / VEL.length;
  var VMIN = Math.min.apply(null, VEL), VMAX = Math.max.apply(null, VEL);
  var FC_LO = Math.ceil(LEFT / VMAX), FC_HI = Math.ceil(LEFT / VMIN);
  var BD = [21, 20, 17, 15, 15, 15, 11, 8, 5, 2, 0];
  var R1 = [3, 8, 5, 3], R2 = [5, 5, 5, 5], FIB = [1, 2, 3, 5, 8, 13];
  if (VAVG !== 21 || FC_LO !== 5 || FC_HI !== 6 || BD.length !== 11 || BD[0] !== VAVG || BD[10] !== 0 ||
    BD.some(function (v, k) { return k && v > BD[k - 1]; }) || BD[3] !== BD[5] ||
    R1.concat(R2).some(function (v) { return FIB.indexOf(v) < 0; }) || Math.max.apply(null, R1) !== 8 || Math.min.apply(null, R1) !== 3) throw new Error('stories-estimation: data');
  var stCode = [
    '# ユーザーストーリー',
    '<who> として、<what> したい。それは <why> のためだ',
    '- 会話の約束であり、完全な仕様ではない',
    '- INVEST：Independent（独立している）、Negotiable（交渉可能）、Valuable（価値がある）、',
    '  Estimable（見積もり可能）、Small（小さい）、Testable（テスト可能）',
    '',
    '# 受け入れ基準（Given / When / Then）',
    'Given 買い物客のカートに商品が入っている',
    'When ログアウトして戻ってくる',
    'Then 同じ商品がまだカートに入っている',
    '',
    '# ストーリーポイント：相対的な大きさ',
    '- 基準ストーリーと比べる（時間ではない）',
    '- スケール： ' + FIB.join(', ') + ' （不確かさが大きいほど間隔も広がる）',
    '',
    '# プランニングポーカー',
    '- 全員が同時にカードを見せる',
    '- 最高と最低の人が説明し、もう一度投票',
    '',
    '# ベロシティと予測',
    '- ベロシティ = スプリントごとの完成ポイント（平均）',
    '- 直近 3 スプリント： ' + VEL.join(', ') + ' → 平均 ' + VAVG,
    '- ' + LEFT + ' ポイント（残り）÷ ' + VMIN + '–' + VMAX + ' → 約 ' + FC_LO + '–' + FC_HI + ' スプリント',
    '',
    '# スプリントバーンダウン',
    '- 残作業を日ごとに理想線と比べる',
    '- 横ばい = 停滞。デイリースクラムで共有する',
    '',
    '# 注意して使う',
    '- ポイントはチーム固有：チーム間で比べない',
    '- ベロシティ目標はポイントの水増しを招く',
    '- 予測は範囲で、単一の日付にしない'
  ];
  var stAt = finder(stCode, 'stories-estimation');
  var INV = [['I', '独立している'], ['N', '交渉可能'], ['V', '価値がある'], ['E', '見積もり可能'], ['S', '小さい'], ['T', 'テスト可能']];
  var PK = [['Mina', '開発者', 'blue'], ['Ravi', '開発者', 'purple'], ['Jo', 'テスター', 'green'], ['Kenta', '開発者', 'amber']];
  var pkShow = function (a, vals, cls) {
    vals.forEach(function (v, k) { a.text('sm2-st-pc' + k, '<b>' + v + '</b>'); a.rm('sm2-st-pc' + k, 'sm2-flip sm2-hi sm2-lo'); if (cls) a.add('sm2-st-pc' + k, cls); });
  };
  /* velocity chart */
  var VB = 250, VS = 8.5, vbx = function (k) { return 80 + k * 110; };
  var velSvg = '<svg class="sm2-plot" viewBox="0 0 440 280" width="440" height="280" aria-hidden="true">' +
    '<path class="sm2-axis" d="M 50 30 V ' + VB + ' H 420"/>' +
    VEL.map(function (v, k) {
      return '<rect id="sm2-st-v' + k + '" class="sm2-bar purple" x="' + vbx(k) + '" y="' + (VB - v * VS) + '" width="70" height="' + (v * VS) + '" rx="4"/>' +
        '<text class="sm2-tx sm2-txb" x="' + (vbx(k) + 35) + '" y="' + (VB - v * VS - 7) + '" text-anchor="middle">' + v + '</text>' +
        '<text class="sm2-tx" x="' + (vbx(k) + 35) + '" y="' + (VB + 16) + '" text-anchor="middle">スプリント ' + (4 + k) + '</text>';
    }).join('') +
    '<path id="sm2-st-avg" pathLength="1" class="wire dashed sm2-avg" d="M 56 ' + (VB - VAVG * VS) + ' H 380"/>' +
    '<text class="sm2-tx sm2-avgt" x="384" y="' + (VB - VAVG * VS + 4) + '">平均 ' + VAVG + '</text></svg>';
  /* burndown chart */
  var BX0 = 50, BX1 = 420, BY0 = 240, BS = 9.5, bdx = function (d) { return +(BX0 + d * (BX1 - BX0) / 10).toFixed(1); }, bdy = function (v) { return +(BY0 - v * BS).toFixed(1); };
  var bdPath = BD.map(function (v, d) { return (d ? 'L ' : 'M ') + bdx(d) + ' ' + bdy(v); }).join(' ');
  var bdSvg = '<svg class="sm2-plot" viewBox="0 0 440 280" width="440" height="280" aria-hidden="true">' +
    '<path class="sm2-axis" d="M ' + BX0 + ' 26 V ' + BY0 + ' H ' + (BX1 + 8) + '"/>' +
    '<text class="sm2-tx" x="' + (BX0 - 8) + '" y="' + (bdy(BD[0]) + 4) + '" text-anchor="end">' + BD[0] + '</text>' +
    '<text class="sm2-tx" x="' + (BX0 - 8) + '" y="' + (BY0 + 4) + '" text-anchor="end">0</text>' +
    '<text class="sm2-tx" x="' + BX0 + '" y="' + (BY0 + 18) + '" text-anchor="middle">0 日目</text>' +
    '<text class="sm2-tx" x="' + bdx(5) + '" y="' + (BY0 + 18) + '" text-anchor="middle">5</text>' +
    '<text class="sm2-tx" x="' + BX1 + '" y="' + (BY0 + 18) + '" text-anchor="middle">10</text>' +
    '<path id="sm2-st-ideal" pathLength="1" class="wire dashed sm2-ideal" d="M ' + bdx(0) + ' ' + bdy(BD[0]) + ' L ' + bdx(10) + ' ' + bdy(0) + '"/>' +
    wire('sm2-st-real', bdPath, { cls: 'sm2-ln blue', marker: 'none' }) +
    wire('sm2-st-flat', 'M ' + bdx(3) + ' ' + bdy(BD[3]) + ' L ' + bdx(5) + ' ' + bdy(BD[5]), { cls: 'sm2-ln sm2-thick red', marker: 'none' }) +
    '<text class="sm2-tx" x="' + bdx(4) + '" y="' + (bdy(BD[3]) - 10) + '" text-anchor="middle">横ばい：ブロック中</text></svg>';
  S.push({
    level: 'mid', id: 'stories-estimation', title: 'ユーザーストーリー、見積もり、ベロシティ', pillar: 'アジャイルな計画', file: 'stories.md',
    tag: 'ストーリーを書き、<b>プランニングポーカー</b>で見積もり、<b>ベロシティ</b>で予測し、<b>バーンダウン</b>でスプリントを追跡します。',
    code: stCode.join('\n'),
    html:
      I('sm2-st-card', 20, 46, '<small>STORY-42 · ShopCo</small><div class="sm2-story"><span class="purple">買い物客</span>として、<span class="blue">カートを保存</span>したい。それは<span class="green">あとで購入を完了できる</span>ようにするためだ。</div>',
        { w: 440, cls: 'sm2-sc hidden' }) +
      I('sm2-st-inv', 20, 178, INV.map(function (v, k) {
        return '<span class="sm2-inv hidden" id="sm2-st-i' + k + '"><b>' + v[0] + '</b>' + v[1] + '</span>';
      }).join(''), { w: 440, cls: 'hidden' }) +
      I('sm2-st-ac', 490, 46, '<div class="hd">受け入れ基準</div>' +
        '<div class="sm2-gwt"><b>Given</b>買い物客のカートに商品が入っている</div>' +
        '<div class="sm2-gwt"><b>When</b>ログアウトして戻ってくる</div>' +
        '<div class="sm2-gwt"><b>Then</b>同じ商品がまだ入っている</div>', { w: 290, cls: 'card green hidden' }) +
      I('sm2-st-fib', 20, 178, FIB.map(function (v, k) {
        return '<span class="sm2-fc" id="sm2-st-f' + k + '">' + v + '</span>';
      }).join('') + '<span class="sm2-ref">2 = 基準：「メール文面の変更」</span>', { w: 440, cls: 'hidden' }) +
      PK.map(function (p, k) {
        return fig('sm2-st-p' + k, 24 + k * 112, 268, p[0], p[1], p[2] + ' hidden') +
          I('sm2-st-pc' + k, 92 + k * 112, 270, '', { w: 34, h: 48, cls: 'sm2-pc ' + p[2] + ' hidden' });
      }).join('') +
      bub('sm2-st-b1', 120, 196, 160, 'bl', 'purple') +
      bub('sm2-st-b0', 20, 196, 96, 'bl', 'blue') +
      I('sm2-st-est', 490, 214, '<div class="hd">プランニングポーカー</div>' +
        '<div class="field hidden" id="sm2-st-r1"><i>ラウンド 1</i><b>' + R1.join(' · ') + '</b></div>' +
        '<div class="field hidden" id="sm2-st-r2"><i>ラウンド 2</i><b>' + R2.join(' · ') + '</b></div>' +
        '<div class="sm2-res hidden" id="sm2-st-res">STORY-42 = ' + R2[0] + ' ポイント</div>', { w: 290, cls: 'card blue hidden' }) +
      I('sm2-st-vt', 20, 46, '<b>ベロシティ</b><small>スプリントごとの完成ポイント · 決済チーム</small>', { w: 440, cls: 'sm2-doc purple hidden' }) +
      I('sm2-st-vel', 20, 96, velSvg, { w: 440, h: 280, cls: 'hidden' }) +
      I('sm2-st-fc', 490, 46, '<div class="hd">予測</div>' +
        '<div class="field"><i>残りのバックログ</i><b>' + LEFT + ' ポイント</b></div>' +
        '<div class="field"><i>最良 ' + LEFT + ' ÷ ' + VMAX + '</i><b>' + FC_LO + ' スプリント</b></div>' +
        '<div class="field"><i>最悪 ' + LEFT + ' ÷ ' + VMIN + '</i><b>' + FC_HI + ' スプリント</b></div>' +
        '<div class="sm2-res">約 ' + FC_LO + '–' + FC_HI + ' スプリント</div>', { w: 290, cls: 'card purple hidden' }) +
      I('sm2-st-bt', 20, 46, '<b>スプリント 7 のバーンダウン</b><small>残りポイント · 理想と実績</small>', { w: 440, cls: 'sm2-doc blue hidden' }) +
      I('sm2-st-bd', 20, 96, bdSvg, { w: 440, h: 280, cls: 'hidden' }) +
      I('sm2-st-lg', 330, 110, '<span class="sm2-k sm2-kd">理想</span><span class="sm2-k blue">実績</span>', { w: 120, cls: 'hidden' }) +
      I('sm2-st-care', 490, 228, '<div class="hd">注意して使う</div>' +
        '<div class="sm2-xrow red">✗ ベロシティでチームを比較</div><div class="sm2-xrow red">✗ ベロシティを目標にする</div>' +
        '<div class="sm2-xrow green">✓ 日付ではなく範囲で予測</div>', { w: 290, cls: 'card gray hidden' }) +
      moral('sm2-st-moral', '相対的に見積もり、完成したものを測り、範囲で予測する'),
    steps: [
      { line: stAt('# ユーザーストーリー', '<who> として', '- 会話の約束'), say: '<b>ユーザーストーリー</b>：誰が、何を、なぜ望むのか。わざと短くしてあります。完全な仕様ではなく、<b>会話</b>の約束です。', run: function (a) {
        a.show('sm2-st-card'); a.flash('sm2-st-card');
      }, wait: 3200 },
      { line: stAt('- INVEST', '  Estimable'), say: '良いストーリーは <b>INVEST</b> を満たします：独立していて、交渉可能で、価値があり、見積もり可能で、小さく、テスト可能です。', run: function (a) {
        a.show('sm2-st-inv');
        INV.forEach(function (v, k) { a.later(k * 200, function () { a.show('sm2-st-i' + k); }); });
      }, wait: 3200 },
      { line: stAt('# 受け入れ基準', 'Given 買い物客', 'When ログアウト', 'Then 同じ商品'), say: '<b>受け入れ基準</b>は、ストーリーがいつ完成するかを示します。多くの場合 Given / When / Then の形で書き、そのままテストになります。', run: function (a) {
        a.show('sm2-st-ac'); a.flash('sm2-st-ac');
      }, wait: 3200 },
      { line: stAt('# ストーリーポイント', '- 基準ストーリーと比べる', '- スケール：'), say: '<b>ストーリーポイント</b>は時間ではなく相対的な大きさです。チームは<b>基準</b>ストーリーと比べます。スケールの間隔は不確かさとともに広がります。', run: function (a) {
        a.hide('sm2-st-inv'); a.show('sm2-st-fib'); a.add('sm2-st-f1', 'sm2-on'); a.flash('sm2-st-f1');
      }, wait: 3400 },
      { line: stAt('# プランニングポーカー', '- 全員が同時に'), say: '<b>プランニングポーカー</b>：全員がこっそりカードを選び、一斉に見せます。だから誰も声の大きい人に引きずられません。ラウンド 1： ' + R1.join(', ') + '.', run: function (a) {
        a.show(ids('sm2-st-p', range(4)) + ' ' + ids('sm2-st-pc', range(4)) + ' sm2-st-est');
        pkShow(a, R1, '');
        a.later(600, function () { pkShow(a, R1, 'sm2-flip'); a.show('sm2-st-r1'); });
      }, wait: 3600 },
      { line: stAt('- 最高と最低'), say: '<b>最高</b>と<b>最低</b>の人が説明します。Ravi は古いカートが 2 つのデータベースにあることを知っていて、Mina は再利用できるセッションストアを知っています。', run: function (a) {
        a.hide('sm2-st-fib'); pkShow(a, R1, 'sm2-flip'); a.add('sm2-st-pc1', 'sm2-hi'); a.add('sm2-st-pc0', 'sm2-lo');
        talk(a, 'sm2-st-b0', '「セッションを再利用しよう。」');
        a.later(600, function () { talk(a, 'sm2-st-b1', '「古いカートは 2 つの DB にある！」'); });
      }, wait: 3600 },
      { line: stAt('- 最高と最低'), say: 'もう一度投票します： ' + R2.join(', ') + '。これでチームは<b>1 つの共通理解</b>を持てました。数字よりも大切なことです。', run: function (a) {
        a.hide('sm2-st-b0 sm2-st-b1'); pkShow(a, R2, 'sm2-flip');
        PK.forEach(function (p, k) { mood(a, 'sm2-st-p' + k, 'hap'); });
        a.show('sm2-st-r2 sm2-st-res'); a.flash('sm2-st-res');
      }, wait: 3400 },
      { line: stAt('# ベロシティ', '- ベロシティ =', '- 直近 3 スプリント', 'ポイント（残り）÷'), say: '<b>ベロシティ</b>はスプリントごとの完成ポイントです： ' + VEL.join(', ') + '、平均 ' + VAVG + '。残り ' + LEFT + ' ポイントなので、<b>範囲</b>で予測します： ' + FC_LO + '–' + FC_HI + ' スプリントです。', run: function (a) {
        a.hide('sm2-st-card sm2-st-ac sm2-st-est ' + ids('sm2-st-p', range(4)) + ' ' + ids('sm2-st-pc', range(4)));
        a.show('sm2-st-vt sm2-st-vel sm2-st-fc');
        VEL.forEach(function (v, k) { a.later(k * 250, function () { a.add('sm2-st-v' + k, 'sm2-grown'); }); });
        a.later(900, function () { a.draw('sm2-st-avg'); });
      }, wait: 4000 },
      { line: stAt('# スプリントバーンダウン', '- 残作業', '- 横ばい'), say: '<b>バーンダウン</b>は、毎日の残りポイントを理想線と比べて示します。3–5 日目は<b>横ばい</b>です。チームはブロックされていて、デイリーでそれを伝えました。', run: function (a) {
        a.hide('sm2-st-vt sm2-st-vel'); a.show('sm2-st-bt sm2-st-bd sm2-st-lg');
        a.draw('sm2-st-ideal'); a.later(400, function () { a.draw('sm2-st-real'); }); a.later(1200, function () { a.draw('sm2-st-flat'); });
      }, wait: 4000 },
      { line: stAt('# 注意して使う', '- ポイントはチーム固有', '- ベロシティ目標', '- 予測は範囲で'), say: '注意して使いましょう：ポイントの意味はチームごとに違い、ベロシティを<b>目標</b>にするとポイントが水増しされるだけです。範囲で予測します。', run: function (a) {
        a.show('sm2-st-care'); a.flash('sm2-st-care'); a.later(500, function () { a.show('sm2-st-moral'); });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'agile-manifesto': {
      facts: [
        ['宣言（2001 年）', 'ユタ州スノーバードで、XP、スクラム、DSDM、Crystal などの「軽量」手法の実践者 17 人が起草'],
        ['4 つの価値', '個人と対話、動くソフトウェア、顧客との協調、変化への対応。どれも、それ自体も価値のある何かよりも重視するもの'],
        ['例：頻繁に届ける、後からの変更を歓迎する、持続可能なペース、シンプルさ、自己組織化チーム、定期的な振り返り', '12 の原則'],
        ['方法ではなくマインドセット', 'スクラム、カンバン、XP などは、価値を実践するための具体的な方法'],
        ['フィードバックループ', '短いリリースでユーザーとチームが早く学べるので、間違いを安く直せる']
      ],
      pitfalls: [
        'アジャイルを「ドキュメント不要」や「計画不要」と捉えること。',
        '価値観（信頼、本物のフィードバック）抜きで儀式（スタンドアップ、ボード）だけを取り入れること。',
        'スコープ、期日、コストがすべて固定で変更も拒むのに、プロジェクトをアジャイルと呼ぶこと。',
        '状況にかかわらず、アジャイルは常に計画駆動型の手法に勝ると思い込むこと。'
      ],
      uses: [
        'ユーザーのニーズを進めながら発見していくプロダクト開発。',
        '頻繁にリリースするスタートアップやデジタルサービス。',
        'ユーザーが新しいバージョンを頻繁に試せる社内ツール。',
        'あらゆるプロセスを見直す視点として：本物のフィードバックを早く得られているか？'
      ],
      interview: [
        { q: 'アジャイルソフトウェア開発宣言は、ドキュメントは悪いと言っていますか？', a: 'いいえ。包括的なドキュメントより動くソフトウェアを<b>より</b>重視しますが、右側の項目にも価値はあると述べています。必要十分で役に立つドキュメントを目指します。' },
        { q: 'アジャイルなアプローチを選ばないのはどんなときですか？', a: 'スコープが安定していてよく分かっており、変更のコストが高く（例：一部の規制対象の仕事やハードウェアの仕事）、顧客が頻繁には参加できないときです。計画駆動型やハイブリッドのアプローチのほうが合うことがあります。' }
      ]
    },
    'scrum': {
      facts: [
        ['スクラムガイド 2020', 'スクラムの考案者による公式で短い定義。無料で読める'],
        ['責任', 'プロダクトオーナー、スクラムマスター、開発者：1 つのスクラムチームで、通常 10 人以下'],
        ['イベント', 'スプリントの中に、スプリントプランニング、デイリースクラム、スプリントレビュー、スプリントレトロスペクティブがある'],
        ['作成物', 'プロダクトバックログ（プロダクトゴール）、スプリントバックログ（スプリントゴール）、インクリメント（完成の定義）'],
        ['タイムボックス', '1 か月スプリントの場合：プランニング ≤ 8 時間、デイリー 15 分、レビュー ≤ 4 時間、レトロ ≤ 3 時間。短いスプリントでは通常もっと短い']
      ],
      pitfalls: [
        'デイリースクラムがマネージャーへの状況報告になる。',
        '未完成の仕事が「90% 完了」としてインクリメントに数えられる。',
        'プロダクトオーナーを通さずに新しい仕事がスプリントに押し込まれ、スプリントゴールが崩れる。',
        'レトロスペクティブを省き、チームがいつまでも改善しない。'
      ],
      uses: [
        '短く規則的なサイクルで機能を作るプロダクトチーム。',
        'ステークホルダーが数週間ごとに動くソフトウェアをレビューできるプロジェクト。',
        'アジャイルが初めてで、分かりやすい出発点の構造がほしいチーム。',
        '1 つのプロダクトに取り組む複数チームで共有するリズム。'
      ],
      interview: [
        { q: '緊急の新しい仕事をスプリントに入れるかどうかは誰が決めますか？', a: 'スプリントバックログを持つのは開発者ですが、変更はプロダクトオーナーと合意します。スプリントゴールは守られます。ゴールが意味をなさなくなった場合、スプリントを中止できるのはプロダクトオーナーだけです。' },
        { q: 'スプリントの終わりに完成していない項目はどうなりますか？', a: 'インクリメントには含まれず、完了としても示されません。プロダクトバックログに戻り、プロダクトオーナーが並べ直します。' }
      ]
    },
    'kanban': {
      facts: [
        ['起源', 'トヨタ生産方式のかんばん（看板、「signboard」）カード。David J. Anderson（2010 年）が知識労働向けに応用'],
        ['中核となるプラクティス', '可視化、WIP 制限、フロー管理、ポリシーの明示、フィードバックループ、協調しながら改善'],
        ['リトルの法則', '平均リードタイム = 平均 WIP ÷ 平均スループット（安定したシステムの場合）'],
        ['プル型システム', '誰かがアイデアを思いついたときに押し込むのではなく、余力があるときに仕事を引き取る'],
        ['フローのメトリクス', 'リードタイム、サイクルタイム、スループット、WIP、累積フロー図']
      ],
      pitfalls: [
        'WIP 制限のないボード：それはカンバンではなく To-Do リスト。',
        'ボトルネックを解消せず、つらくなるたびに制限を引き上げること。',
        'ボードに現れない隠れた仕事（ついでの依頼、サポート）。',
        '何にでも特急レーンを使い、結局どれも本当の緊急ではなくなること。'
      ],
      uses: [
        '依頼が予測できないタイミングで来るサポート、運用、保守のチーム。',
        '継続的にリリースし、スプリントを必要としないチーム。',
        '個人のタスク管理（パーソナルカンバン）。',
        '大規模な組織変更なしに、既存のプロセスを一歩ずつ改善すること。'
      ],
      interview: [
        { q: 'チームは 12 件の仕事を進行中で、1 日に 3 件終えます。平均リードタイムはどれくらいで、どうすれば短くできますか？', a: '12 ÷ 3 = 4 日です。WIP を（例えば 6 に）減らし、新しい仕事を始めるのをやめます。スループットが同じなら、リードタイムは約 2 日に下がります。' },
        { q: 'カンバンはスクラムとどう違いますか？', a: 'カンバンには固定のスプリントも必須の役割もなく、仕事は継続的に流れ、WIP 制限でそれを制御します。スクラムは固定のスプリント、3 つの責任、決められたイベントを使います。多くのチームは両者を組み合わせています。' }
      ]
    },
    'stories-estimation': {
      facts: [
        ['ユーザーストーリー', '「… として、… したい。それは … のためだ」：会話のためのプレースホルダー（Card、Conversation、Confirmation）'],
        ['INVEST', 'Independent（独立している）、Negotiable（交渉可能）、Valuable（価値がある）、Estimable（見積もり可能）、Small（小さい）、Testable（テスト可能）（Bill Wake、2003 年）'],
        ['ストーリーポイント', '労力、複雑さ、不確かさを含む相対的な大きさ。修正フィボナッチ数列のスケールがよく使われる'],
        ['プランニングポーカー', '一斉に見せることでアンカリングを防ぐ。外れ値の人が説明し、再投票する'],
        ['ベロシティ', 'スプリントごとの完成ポイント。1 つのチームの計画の助けであり、成績の指標ではない']
      ],
      pitfalls: [
        'ポイントをそのまま 1 人あたりの時間や日数に換算すること。',
        'チーム間でベロシティを比べたり、高いベロシティに報酬を与えたりすること。',
        'ユーザー価値のない技術タスク（「DB テーブルを作る」）として書かれたストーリー。',
        '範囲ではなく、平均ベロシティから正確なリリース日を 1 つだけ示すこと。'
      ],
      uses: [
        'スプリントプランニング前のバックログリファインメント。',
        'プロダクトマネージャーや顧客向けのリリース予測。',
        'バーンダウンチャートでスプリント途中の問題に気づくこと。',
        '大きなストーリー（エピック）を、それぞれが 1 スプリントに収まるまで分割すること。'
      ],
      interview: [
        { q: 'ベロシティは 21、18、24 でした。残りは 105 ポイントです。いつ終わりますか？', a: '範囲で予測します：105 ÷ 24 ≈ 4.4 → 最良で 5 スプリント、105 ÷ 18 ≈ 5.8 → 最悪で 6 スプリント。「約 5–6 スプリント」と伝え、スプリントごとに更新します。' },
        { q: 'プランニングポーカーで、ある人は 3、別の人は 13 と言いました。どうしますか？', a: '両方に説明してもらいます。差があるのは、たいてい誰かが他の人の知らないリスクや近道を知っているからです。話し合ってからもう一度投票し、不確かさが大きいままならストーリーを分割します。' }
      ]
    }
  });
})();

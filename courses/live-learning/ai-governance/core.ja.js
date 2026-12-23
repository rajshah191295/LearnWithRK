/* AI Governance & Regulation track — Foundations lessons (level 'core'): why AI governance, risk-based rules
 * (the EU AI Act's tiers as the main example), and turning principles into practice (OECD AI Principles,
 * NIST AI RMF).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Company, people and incidents are fictional. Laws and standards are described by structure, as of 2026.
 * General education, not legal advice.
 * CSS: core.css (every class and id prefixed agv-a-; intermediate.js reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(n / d * 1000) / 10; };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-governance core ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-governance ' + nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` (array or space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    [].concat(on).join(' ').split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    var shown = all.filter(function (k) { return keep[k]; });
    if (shown.length) a.show(shown);
  };
  /* a schematic person: head, body, eyes, mouth; name + role under it */
  var FIG = '<svg class="agv-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-a-mo" d="M26.5 25.5 Q32 29.5 37.5 25.5"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, y) { return I(id, 516, y || 60, '', { w: 264, cls: 'card gray agv-a-side hidden' }); };
  var li = function (html, t) { return '<div class="agv-a-li' + (t ? ' ' + t : '') + '">' + html + '</div>'; };
  var kv = function (k, v, t) { return '<div class="agv-a-kv' + (t ? ' ' + t : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var bar = function (lab, n, d, t) {
    return '<div class="agv-a-bar ' + (t || 'blue') + '"><span>' + lab + '</span><span class="agv-a-track"><i style="width:' +
      (n / d * 100).toFixed(1) + '%"></i></span><b>' + n + '</b></div>';
  };
  var note = function (html) { return '<div class="agv-a-note">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Why AI governance ======================= */
  var wgCode = [
    '# AI ガバナンスはなぜ必要？',
    '- AI はすでに多くのチームのツールに入り込んでいる',
    '- Brightwell Co. の調査：「使っている AI ツールは 3 つ」',
    '- 実際に探すと AI の用途が 11 件見つかった',
    '',
    '# 何が起きたか（架空）',
    '- CV 選考ツールが職歴の空白を減点した',
    '- チャットボットが、ポリシーで禁じられた返金を約束した',
    '- 社員が顧客データを公開ツールに貼り付けた',
    '- 根本原因：責任者なし、レビューなし、記録なし',
    '',
    '# ガバナンス = 3 つの問い',
    '- 誰が決める？（責任者、承認）',
    '- どのルールで？（ポリシー、リスクレベル）',
    '- どう確かめる？（テスト、ログ、監査）',
    '',
    '# なぜ取り組むのか',
    '- 信頼 · 品質 · スピード：明確なルールが',
    '  安全な「イエス」を早める',
    '',
    '# ルールが整いつつある（2026 年時点）',
    '- 拘束力のある法律：例 EU AI 法（リスクベース）',
    '- ガイドライン：例 日本の「AI 事業者',
    '  ガイドライン」',
    '- 標準規格：NIST AI RMF、ISO/IEC 42001',
    '',
    '# リスク比例：低リスクには軽く、',
    '  高リスクには深く',
    '# スターターキット：責任者 · AI 台帳 ·',
    '  リスクレビュー · ポリシー · インシデント報告ルート',
    '',
    '一般的な教育目的の情報であり、法的助言ではありません。'
  ];
  var wgAt = finder(wgCode, 'why-governance');
  /* the 11 AI uses found: [name, known in the survey?, tier 0 high / 1 medium / 2 low, incident?] */
  var WG_USES = [
    ['CV 選考ツール', 1, 0, 1], ['サポートチャットボット', 1, 1, 1], ['需要予測', 1, 2, 0],
    ['返品不正の検知', 0, 0, 0], ['公開チャットツール', 0, 1, 1], ['会議の文字起こし', 0, 1, 0],
    ['価格の提案', 0, 1, 0], ['コーディングアシスタント', 0, 2, 0], ['広告コピー作成', 0, 2, 0],
    ['翻訳プラグイン', 0, 2, 0], ['スライド作成', 0, 2, 0]
  ];
  var WG_N = WG_USES.length;
  var WG_KNOWN = WG_USES.filter(function (u) { return u[1]; }).length;
  check(WG_N === 11 && WG_KNOWN === 3, 'why-governance uses');
  var WG_TIER_N = [0, 1, 2].map(function (t) { return WG_USES.filter(function (u) { return u[2] === t; }).length; });
  check(WG_TIER_N.join() === '2,4,5', 'why-governance tiers');
  check(WG_USES.filter(function (u) { return u[3]; }).length === 3, 'why-governance incidents');
  /* how the 11 were found (a use can be found by several sources) and what existed for them */
  var WG_SRC = [['購買記録', 5], ['経費精算', 3], ['ブラウザ拡張機能の一覧', 4], ['チームへのアンケート', 3]];
  var WG_HAS = [['責任者が明確', 4], ['何らかのリスクレビュー', 2], ['いずれかの一覧に記載', 3]];
  check(WG_HAS[0][1] / WG_N < 0.5 && pct(WG_HAS[1][1], WG_N) === 18.2, 'why-governance gaps');
  var WG_TT = ['red', 'amber', 'green'], WG_TN = ['高', '中', '低'];
  var wgX = function (k) { return 36 + (k % 2) * 232; }, wgY = function (k) { return 70 + Math.floor(k / 2) * 44; };
  var WG_CH = ids('agv-a-w-u', WG_N);
  var WG_Q = [['誰が決める？', '責任者 · 承認 · エスカレーション', 'blue'], ['どのルールで？', 'ポリシー · リスクレベル · レッドライン', 'purple'], ['どう確かめる？', 'テスト · ログ · レビュー · 監査', 'green']];
  var WG_L = [['拘束力のある法律', '例：EU AI 法。リスクに応じて義務が増える', 'red'], ['ガイドライン（ソフトロー）', '例：日本の AI 事業者ガイドライン', 'amber'], ['標準規格とフレームワーク', 'NIST AI RMF（任意）· ISO/IEC 42001（認証可能）', 'blue']];
  var WG_KIT = ['AI の用途ごとに責任者を明確に', 'AI 台帳', 'リリース前のリスクレビュー', '短い AI ポリシー', 'インシデント報告ルート'];
  var WG_ALL = ['agv-a-w-reg', 'agv-a-w-side', 'agv-a-w-mina', 'agv-a-w-tiers', 'agv-a-w-moral'].concat(WG_CH, ids('agv-a-w-q', 3), ids('agv-a-w-l', 3), ids('agv-a-w-k', WG_KIT.length));
  /* chip colours: mode 'known' / 'all' / 'inc' / 'tier' */
  var wgChips = function (a, mode) {
    WG_USES.forEach(function (u, k) {
      var id = 'agv-a-w-u' + k, t = 'gray';
      if (mode === 'known') t = u[1] ? 'blue' : 'gray';
      if (mode === 'all') t = u[1] ? 'blue' : 'amber';
      if (mode === 'inc') t = u[3] ? 'red' : 'gray';
      if (mode === 'tier') t = WG_TT[u[2]];
      tone(a, id, t);
      a.text(id + 'm', mode === 'tier' ? WG_TN[u[2]] : mode === 'inc' && u[3] ? '⚠' : mode === 'all' && !u[1] ? '新規' : '');
    });
  };

  S.push({
    level: 'core', id: 'why-governance', title: 'AI ガバナンスはなぜ必要か', pillar: '基礎', file: 'why-governance.md',
    tag: 'ガバナンスは、すべての AI の用途について 3 つの問いに答えます。<b>誰が決めるのか、どのルールで決めるのか、そしてうまく機能していることをどう確かめるのか</b>です。',
    code: wgCode.join('\n'),
    html: svg('') +
      I('agv-a-w-reg', 20, 24, '<span class="region-l">Brightwell Co. · 使用中の AI</span>', { w: 480, h: 362, cls: 'region hidden' }) +
      WG_USES.map(function (u, k) {
        return I('agv-a-w-u' + k, wgX(k), wgY(k), '<span>' + u[0] + '</span><i id="agv-a-w-u' + k + 'm"></i>', { w: 216, h: 34, cls: 'agv-a-chip gray hidden' });
      }).join('') +
      I('agv-a-w-tiers', 36, 330, WG_TN.map(function (n, k) { return '<span class="chip ' + WG_TT[k] + '">' + n + ' · ' + WG_TIER_N[k] + '</span>'; }).join(''), { w: 450, cls: 'agv-a-row hidden' }) +
      WG_Q.map(function (q, k) {
        return I('agv-a-w-q' + k, 36 + k * 156, 70, '<b>' + q[0] + '</b><small>' + q[1] + '</small>', { w: 144, h: 120, cls: 'agv-a-pillar ' + q[2] + ' hidden' });
      }).join('') +
      fig('agv-a-w-mina', 228, 230, 'Mina', 'AI ガバナンス責任者', 'purple') +
      WG_L.map(function (l, k) {
        return I('agv-a-w-l' + k, 36, 70 + k * 96, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 448, h: 80, cls: 'agv-a-layer ' + l[2] + ' hidden' });
      }).join('') +
      WG_KIT.map(function (t, k) {
        return I('agv-a-w-k' + k, 36, 66 + k * 60, '<i>' + (k + 1) + '</i><span>' + t + '</span>', { w: 448, h: 46, cls: 'agv-a-step green hidden' });
      }).join('') +
      side('agv-a-w-side') +
      moral('agv-a-w-moral', 'AI に安全に「イエス」と言えるのは、その判断に責任を持つ人がいるときだけ'),
    steps: [
      { line: wgAt('# AI ガバナンスはなぜ必要？', '- AI はすでに', '- Brightwell Co. の調査'), say: 'Brightwell Co. は、各チームに AI の使い方を尋ねます。答えは <b>' + WG_KNOWN + ' つのツール</b>でした。', run: function (a) {
        wgChips(a, 'known');
        a.text('agv-a-w-side', '<div class="hd">チームへのアンケート</div>' + kv('報告された AI ツール', WG_KNOWN) +
          note('多くの人は、意図して購入したツールしか数えません。'));
        tone(a, 'agv-a-w-side', 'blue');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH.filter(function (_, k) { return WG_USES[k][1]; })));
      }, wait: 3200 },
      { line: wgAt('- 実際に探すと'), say: '実際に探すと、<b>' + WG_N + '</b> 件の AI 用途が見つかります。その多くは、他のツールに組み込まれていたものや、経費精算で購入されたものです。', run: function (a) {
        wgChips(a, 'all');
        a.text('agv-a-w-side', '<div class="hd">見つかった場所 · ' + WG_N + ' 件</div>' +
          WG_SRC.map(function (s) { return bar(s[0], s[1], WG_N, 'amber'); }).join('') +
          note('情報源は重なります。1 つのツールが複数の場所に現れることがあります。'));
        tone(a, 'agv-a-w-side', 'amber');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH));
        if (!a.instant) WG_CH.forEach(function (id, k) { if (!WG_USES[k][1]) a.flash(id); });
      }, wait: 3400 },
      { line: wgAt('# 何が起きたか', '- CV 選考ツール', '- チャットボットが', '- 社員が'), say: '今年は 3 つの問題が起きました。<b>不公平な</b>選考ツール、店が守れない<b>約束</b>をしたチャットボット、そして<b>データ漏えい</b>です。', run: function (a) {
        wgChips(a, 'inc');
        a.text('agv-a-w-side', '<div class="hd">インシデント（架空）</div>' +
          li('CV 選考ツールが、<b>職歴に空白</b>のある人を低く評価した。', 'red') +
          li('チャットボットが、<b>ポリシーで禁じられた</b>返金を約束した。', 'red') +
          li('顧客データが<b>公開</b>チャットツールに貼り付けられた。', 'red'));
        tone(a, 'agv-a-w-side', 'red');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH));
      }, wait: 3600 },
      { line: wgAt('- 根本原因'), say: '根本原因は「悪い AI」ではありませんでした。責任者がいた用途は <b>' + WG_HAS[0][1] + ' / ' + WG_N + '</b> だけで、何らかのレビューを受けていたのは ' + WG_HAS[1][1] + ' 件だけでした。', run: function (a) {
        wgChips(a, 'inc');
        a.text('agv-a-w-side', '<div class="hd">全 ' + WG_N + ' 件の AI 用途のうち…</div>' +
          WG_HAS.map(function (h) { return bar(h[0], h[1], WG_N, 'red'); }).join('') +
          note('欠けていたのは技術ではなく、意思決定です。'));
        tone(a, 'agv-a-w-side', 'red');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH));
      }, wait: 3400 },
      { line: wgAt('# ガバナンス = 3', '- 誰が決める', '- どのルール', '- どう確かめ'), say: 'AI ガバナンスとは、組織が 3 つの問いに答える仕組みです。<b>誰が</b>決めるのか、<b>どのルール</b>で決めるのか、そして<b>どう確かめる</b>のか。', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">AI ガバナンス</div>' +
          li('AI をどう選び、作り、使うかを導く<b>人</b>、<b>ルール</b>、<b>チェック</b>のこと。') +
          li('取りまとめるのは Mina ですが、AI の用途ごとに、事業部門にそれぞれの<b>責任者</b>がいます。') +
          note('1 つのチームが「ノー」と言う仕組みではありません。安全に「イエス」と言うための共通のやり方です。'));
        tone(a, 'agv-a-w-side', 'purple');
        paint(a, WG_ALL, ['agv-a-w-side', 'agv-a-w-mina'].concat(ids('agv-a-w-q', 3)));
      }, wait: 3800 },
      { line: wgAt('# なぜ取り組むのか', '- 信頼 ·', '安全な「イエス」'), say: 'なぜ取り組むのでしょうか？ <b>信頼</b>、<b>品質</b>、そして<b>スピード</b>のためです。明確なルールがあれば、何週間ものメールのやり取りが、すばやく見通しの立つ手順に変わります。', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">新しい AI ツールの承認</div>' +
          kv('以前：場当たり的なメール', '≈ 6 週間', 'red') + kv('以後：低リスク向けの手順', '2 日', 'green') +
          li('顧客も社員も、チェック済みのツールを信頼します。') + li('リリース後の想定外が減ります。'));
        tone(a, 'agv-a-w-side', 'green');
        paint(a, WG_ALL, ['agv-a-w-side', 'agv-a-w-mina'].concat(ids('agv-a-w-q', 3)));
      }, wait: 3400 },
      { line: wgAt('# ルールが整いつつある', '- 拘束力のある法律', '- ガイドライン', '- 標準規格'), say: '外部のルールには 3 つの層があります（2026 年時点）。<b>拘束力のある法律</b>、<b>ガイドライン</b>、そして準拠したり認証を受けたりできる<b>標準規格</b>です。', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">2026 年時点</div>' +
          li('法律は国によって異なり、頻繁に変わります。') +
          li('多くに共通する考え方は 1 つ：<b>リスクが大きいほど → 義務が増える</b>。') +
          li('標準規格は、管理できていることを示す共通の方法になります。') +
          note('一般的な教育目的の情報であり、法的助言ではありません。最新のルールは法務チームに確認してください。'));
        tone(a, 'agv-a-w-side', 'gray');
        paint(a, WG_ALL, ['agv-a-w-side'].concat(ids('agv-a-w-l', 3)));
      }, wait: 3800 },
      { line: wgAt('# リスク比例', '高リスクには深く'), say: '<b>リスクに比例</b>させます。全 ' + WG_N + ' 件の用途のうち、<b>' + WG_TIER_N[0] + '</b> 件だけが高リスクで、詳しいレビューが必要です。 ' + WG_TIER_N[2] + ' 件は軽いチェックで十分です。', run: function (a) {
        wgChips(a, 'tier');
        a.text('agv-a-w-side', '<div class="hd">労力はリスクに比例</div>' +
          bar('高 · 詳細レビュー', WG_TIER_N[0], WG_N, 'red') + bar('中 · 標準', WG_TIER_N[1], WG_N, 'amber') + bar('低 · 軽いチェック', WG_TIER_N[2], WG_N, 'green') +
          note('高：仕事、お金、権利に関わる判断。低：スライドの下書き。'));
        tone(a, 'agv-a-w-side', 'amber');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side', 'agv-a-w-tiers'].concat(WG_CH));
      }, wait: 3600 },
      { line: wgAt('# スターターキット', 'リスクレビュー · ポリシー'), say: '<b>スターターキット</b>は 1 ページに収まります。責任者、AI 台帳、リスクレビュー、短いポリシー、そしてインシデントを報告する手段です。', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">次のレッスン</div>' +
          li('リスクレベルの仕組み → <b>リスクベースのルール</b>') + li('原則を実践へ → <b>OECD、NIST</b>') +
          li('AI 台帳の作り方 → <b>中級</b>') + note('一般的な教育目的の情報であり、法的助言ではありません。'));
        tone(a, 'agv-a-w-side', 'green');
        paint(a, WG_ALL, ['agv-a-w-side', 'agv-a-w-moral'].concat(ids('agv-a-w-k', WG_KIT.length)));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Risk-based rules ======================= */
  var rtCode = [
    '# リスクベースのルール',
    '- 技術ではなく「用途」を規制する',
    '- 起こりうる害が大きい → 義務が増える',
    '- 代表例：EU AI 法（2026 年時点）',
    '',
    '# 4 つのレベル',
    '1. 禁止（許容できないリスク）',
    '   例：ソーシャルスコアリング、有害な操作',
    '2. 高リスク：リリース前に厳しい義務',
    '   例：採用、与信、教育、サービス',
    '3. 限定リスク：透明性を確保',
    '   例：チャットボットだと伝える、AI 生成メディアに表示',
    '4. 最小リスク：新たな義務なし',
    '   例：スパムフィルター、ゲーム AI',
    '',
    '# 高リスクの義務（概要）',
    '- リスク管理 · データ品質',
    '- 文書化 · ログ · 人による監督',
    '- 正確性と堅牢性 · リリース前の確認',
    '',
    '# 同じモデルでも用途が違えば → 区分も違う',
    '# 役割：提供者（作る）vs 導入者（使う）',
    '- 汎用 AI モデル：独自の義務がある',
    '# 時期：2024 年から段階的に適用 —',
    '  最新の日付（current dates）を確認。一部は議論あり',
    '',
    '一般的な教育目的の情報であり、法的助言ではありません。'
  ];
  var rtAt = finder(rtCode, 'risk-tiers');
  /* tiers: [label, short, tone, bar width] — narrow at the top, like a pyramid */
  var RT_T = [['禁止', '禁止', 'red', 236, 'ソーシャルスコアリング · 有害な操作'], ['高リスク', '提供前に厳格な義務', 'amber', 300, '採用 · 与信 · 教育 · サービス'], ['限定リスク', '透明性の義務', 'blue', 390, 'チャットボット · AI 生成の画像や動画'], ['最小リスク', '新たな義務なし', 'green', 460, 'スパムフィルター · ゲーム AI · 予測']];
  var RT_Y0 = 52, RT_H = 74, RT_G = 8;
  var rtY = function (t) { return RT_Y0 + t * (RT_H + RT_G); };
  var rtX = function (t) { return 250 - RT_T[t][3] / 2; };
  /* Brightwell's uses: [name, tier] */
  var RT_U = [['CV 選考ツール', 1], ['ストアカードの与信審査', 1], ['サポートチャットボット', 2], ['AI による商品写真', 2], ['需要予測', 3], ['スパムフィルター', 3], ['コーディングアシスタント', 3]];
  var RT_CNT = [0, 1, 2, 3].map(function (t) { return RT_U.filter(function (u) { return u[1] === t; }).length; });
  check(RT_CNT.join() === '0,2,2,3' && sum(RT_CNT) === RT_U.length, 'risk-tiers counts');
  var RT_UW = 142;
  var rtUPos = function (k, t) {
    var same = RT_U.map(function (u, j) { return [u, j]; }).filter(function (p) { return p[0][1] === t; });
    var n = same.length, j = same.map(function (p) { return p[1]; }).indexOf(k);
    var w = n * RT_UW + (n - 1) * 6, x0 = 250 - w / 2;
    return { x: x0 + j * (RT_UW + 6), y: rtY(t) + 38 };
  };
  check(rtUPos(4, 3).x >= rtX(3) && rtUPos(6, 3).x + RT_UW <= rtX(3) + RT_T[3][3], 'risk-tiers layout');
  /* "same model, different use": a chatbot model reused to rank job applicants */
  var RT_MV_HOME = { x: 155, y: rtY(2) + 38 }, RT_MV_HIGH = { x: 155, y: rtY(1) + 38 };
  var RT_BARS = ids('agv-a-r-t', 4), RT_UC = ids('agv-a-r-u', RT_U.length);
  var RT_ALL = ['agv-a-r-side', 'agv-a-r-mv', 'agv-a-r-none', 'agv-a-r-roles', 'agv-a-r-moral'].concat(RT_BARS, RT_UC);
  var rtFocus = function (a, t) {
    RT_BARS.forEach(function (id, k) { if (t < 0 || k === t) a.rm(id, 'dim'); else a.add(id, 'dim'); });
    a.rm(RT_BARS, 'glow'); if (t >= 0) a.add(RT_BARS[t], 'glow');
  };
  var rtCounts = function (a, on) {
    RT_T.forEach(function (_, t) {
      a.text('agv-a-r-t' + t + 'n', on ? RT_CNT[t] : '');
    });
    if (on) a.add(RT_BARS, 'agv-a-sorted'); else a.rm(RT_BARS, 'agv-a-sorted');
  };
  var rtMv = function (a, high) {
    var p = high ? RT_MV_HIGH : RT_MV_HOME;
    a.move('agv-a-r-mv', p.x, p.y); tone(a, 'agv-a-r-mv', high ? 'amber' : 'blue');
    a.text('agv-a-r-mv', high ? '同じモデル · 応募者を順位付け' : 'チャットモデル · FAQ に回答');
  };

  S.push({
    level: 'core', id: 'risk-tiers', title: 'リスクベースのルール', pillar: '規制', file: 'risk-tiers.md',
    tag: 'リスクベースの法律は、AI の<b>用途</b>をレベルに分けます。禁止されるものはわずかで、高リスクの用途には厳しい義務があり、大半の用途には義務がほとんど、またはまったくありません。',
    code: rtCode.join('\n'),
    html: svg('') +
      RT_T.map(function (t, k) {
        return I('agv-a-r-t' + k, rtX(k), rtY(k), '<div class="agv-a-tierh"><b>' + t[0] + '</b><small>' + t[1] + '</small><em id="agv-a-r-t' + k + 'n"></em></div><div class="agv-a-tierx">' + t[4] + '</div>',
          { w: t[3], h: RT_H, cls: 'agv-a-tier ' + t[2] + ' hidden' });
      }).join('') +
      RT_U.map(function (u, k) {
        var p = rtUPos(k, u[1]);
        return I('agv-a-r-u' + k, p.x, p.y, u[0], { w: RT_UW, cls: 'agv-a-mini ' + RT_T[u[1]][2] + ' hidden' });
      }).join('') +
      I('agv-a-r-none', rtX(0) + 10, rtY(0) + 40, 'Brightwell には該当なし ✓', { w: RT_T[0][3] - 20, cls: 'agv-a-mini gray hidden' }) +
      I('agv-a-r-mv', RT_MV_HOME.x, RT_MV_HOME.y, '', { w: 190, cls: 'agv-a-mini agv-a-mv blue hidden' }) +
      I('agv-a-r-roles', 20, 52, '<div class="agv-a-role blue"><b>提供者（provider）</b><small>AI システムを作る、または自社名で市場に出す</small><span>高リスクシステムの義務の大半を負う</span></div>' +
        '<div class="agv-a-arrow">→</div>' +
        '<div class="agv-a-role purple"><b>導入者（deployer）</b><small>自社の業務でシステムを使う（Brightwell）</small><span>指示どおりの使用、人による監督、モニタリング、人々への通知</span></div>' +
        '<div class="agv-a-role gray agv-a-wide"><b>汎用 AI モデルの提供者</b><small>独自の義務がある（文書化、著作権ポリシー。最大規模のモデルにはさらに多くの義務）</small></div>',
        { w: 470, cls: 'agv-a-roles hidden' }) +
      side('agv-a-r-side') +
      moral('agv-a-r-moral', 'リスクは用途にある：同じモデルでも、仕事が違えばルールも違う'),
    steps: [
      { line: rtAt('# リスクベースのルール', '- 技術ではなく「用途」を規制', '- 起こりうる害が大きい', '- 代表例'), say: 'あらゆる AI に同じルールを課すと、スパムフィルターには重すぎ、採用には軽すぎます。そこで多くの法律は、<b>リスクに応じて義務を変えます</b>。', run: function (a) {
        rtFocus(a, -1); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">考え方</div>' + li('ルールは技術ではなく、<b>AI を何に使うか</b>に結びつきます。') +
          li('最もよく知られた例がEU AI 法（EU AI Act）です（2024 年に発効し、段階的に適用）。') + note('ここでは 2026 年時点の構造として説明します。一般的な教育目的の情報であり、法的助言ではありません。'));
        tone(a, 'agv-a-r-side', 'gray');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('1. 禁止', '例：ソーシャルスコアリング'), say: '最上位は、短い<b>禁止</b>行為のリストです。害が大きすぎて、そもそも認められないと判断された用途です。', run: function (a) {
        rtFocus(a, 0); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">禁止 · 例</div>' +
          li('不公平な扱いにつながるソーシャルスコアリング。', 'red') + li('害を生むような操作や、弱みにつけ込む行為。', 'red') +
          li('生体情報の一部の利用。例：職場や学校での感情認識。', 'red') + note('限られた例外があり、正確なリストは法律に記載されています。'));
        tone(a, 'agv-a-r-side', 'red');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('2. 高リスク', '例：採用'), say: '<b>高リスク</b>：人に関する重要な判断（仕事、与信、教育、必要不可欠なサービス）を左右する AI、または安全性が重要な製品の一部となる AI です。', run: function (a) {
        rtFocus(a, 1); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">高リスク分野 · 例</div>' +
          li('採用と労働者の管理') + li('信用スコアリング、一部の保険料算定') + li('教育と試験') +
          li('必要不可欠な公共・民間サービスへのアクセス') + li('規制対象製品の安全部品（例：医療機器）'));
        tone(a, 'agv-a-r-side', 'amber');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('# 高リスクの義務', '- リスク管理', '- 文書化', '- 正確性'), say: '高リスクシステムには、リリース前に実際の<b>エビデンス</b>が必要です。リスク管理、良質なデータ、文書化、ログ、人による監督、そしてテストです。', run: function (a) {
        rtFocus(a, 1); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">高リスクの義務 · 概要</div>' +
          ['リスク管理システム', 'データ品質とデータガバナンス', '技術文書', '自動ログ', '人による監督', '正確性、堅牢性、セキュリティ', 'リリース前の適合性確認']
            .map(function (d) { return li('✓ ' + d, 'amber'); }).join(''));
        tone(a, 'agv-a-r-side', 'amber');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('3. 限定リスク', '例：チャットボットだと伝える'), say: '<b>限定リスク</b>で主に求められるのは<b>透明性</b>です。人々が AI と話していることを知らされ、AI が作ったメディアには表示が付くべきです。', run: function (a) {
        rtFocus(a, 2); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">透明性 · 例</div>' +
          '<div class="agv-a-chat"><b>Helper</b> こんにちは！Brightwell の <u>AI アシスタント</u>です。いつでも「担当者」と入力できます。</div>' +
          li('チャットボットと話していることを人々に伝える。', 'blue') + li('AI が生成した画像、音声、動画に表示を付ける。', 'blue'));
        tone(a, 'agv-a-r-side', 'blue');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3600 },
      { line: rtAt('4. 最小リスク', '例：スパムフィルター'), say: 'ほとんどの AI は<b>最小リスク</b>です。スパムフィルター、ゲーム AI、予測などです。新たな法的義務はありませんが、良い慣行や自主的な行動規範はやはり役立ちます。', run: function (a) {
        rtFocus(a, 3); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">最小リスク</div>' + li('スパムフィルター、ゲーム AI、在庫予測。', 'green') +
          li('AI 法上の新たな義務はありませんが、他の法律（プライバシー、消費者、安全）は引き続き適用されます。', 'green') + note('自社のポリシーで、責任者と軽いチェックを求めることはできます。'));
        tone(a, 'agv-a-r-side', 'green');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3600 },
      { line: rtAt('# 4 つのレベル'), say: 'Brightwell の ' + RT_U.length + ' 件の用途を分類します。禁止 <b>' + RT_CNT[0] + '</b> 件、高リスク <b>' + RT_CNT[1] + '</b> 件、限定リスク <b>' + RT_CNT[2] + '</b> 件、最小リスク <b>' + RT_CNT[3] + '</b> 件です。', run: function (a) {
        rtFocus(a, -1); rtCounts(a, 'on'); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">Brightwell · 分類結果</div>' +
          RT_T.map(function (t, k) { return bar(t[0], RT_CNT[k], RT_U.length, t[2]); }).join('') +
          note('労力はまず 2 つの高リスク用途に向けます。'));
        tone(a, 'agv-a-r-side', 'gray');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-none'].concat(RT_BARS, RT_UC));
        if (!a.instant) RT_UC.forEach(function (id, k) { a.later(k * 140, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: rtAt('# 同じモデルでも用途が違えば'), say: '今度は、あるチームがチャットボットのモデルを使って<b>応募者を順位付け</b>したいと言います。モデルは同じでも、用途が変わることで<b>高リスク</b>になります。', run: function (a) {
        rtFocus(a, -1); rtCounts(a, null); rtMv(a, false); a.add(RT_BARS, 'agv-a-sorted');
        a.text('agv-a-r-side', '<div class="hd">用途が変わったら再確認</div>' +
          li('FAQ への回答 → <b>限定</b>（透明性を確保）。', 'blue') + li('応募者の順位付け → <b>高</b>（すべての義務）。', 'amber') +
          note('コードが変わらなくても、新しい用途には新しいリスクレビューが必要です。'));
        tone(a, 'agv-a-r-side', 'amber');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-mv'].concat(RT_BARS));
        a.later(500, function () { rtMv(a, true); });
      }, wait: 3800 },
      { line: rtAt('# 役割：', '- 汎用'), say: '義務は<b>役割</b>によっても変わります。システムを作る<b>提供者</b>が義務の大半を負い、それを使う<b>導入者</b>にも独自の義務があります。', run: function (a) {
        rtFocus(a, -1); rtCounts(a, null); rtMv(a, true);
        a.text('agv-a-r-side', '<div class="hd">Brightwell の役割</div>' +
          li('CV 選考ツールを購入 → 主に<b>導入者</b>。') + li('自社ツールを作って販売 → <b>提供者</b>。') +
          note('システムを大きく変更したり、自社名を付けたりすると、提供者になることがあります。'));
        tone(a, 'agv-a-r-side', 'purple');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-roles']);
      }, wait: 3800 },
      { line: rtAt('# 時期：', 'current dates', '一般的な教育目的'), say: 'ルールは<b>段階的に</b>適用され、日付については議論もありました。構造を理解したうえで、<b>最新のスケジュール</b>は法務チームに確認してください。', run: function (a) {
        rtFocus(a, -1); rtCounts(a, 'on'); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">2026 年時点</div>' +
          li('2024 年に発効し、段階的に適用。') + li('禁止事項と汎用 AI モデルの義務が先に適用され、高リスクの義務の大半はその後。') +
          li('一部の高リスクの日付については変更が提案されています。要確認。') + note('一般的な教育目的の情報であり、法的助言ではありません。'));
        tone(a, 'agv-a-r-side', 'gray');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-none', 'agv-a-r-moral'].concat(RT_BARS, RT_UC));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. From principles to practice ======================= */
  var ppCode = [
    '# 原則は「何を」、実践は「どうやって」',
    '',
    '# OECD AI 原則（2019 年、2024 年改訂）',
    '1. 包摂的な成長とウェルビーイング',
    '2. 人権、公平性、プライバシー',
    '3. 透明性と説明可能性',
    '4. 堅牢性、セキュリティ、安全性',
    '5. 説明責任',
    '- それぞれを確認できる習慣に変える',
    '',
    '# NIST AI RMF 1.0（米国、2023 年、任意）',
    '- 4 つの機能をループとして使う：',
    '  GOVERN · MAP · MEASURE · MANAGE',
    '',
    'GOVERN: 責任者、ポリシー、リスク許容度',
    'MAP: 状況、利用者、起こりうる問題',
    'MEASURE: 許容値に照らしてテスト',
    'MANAGE: 修正、判断、監視、対応',
    '',
    '# 例：Brightwell のサポートチャットボット',
    '- 許容値：誤った返金約束 < 2%',
    '- 500 件のチャットでテスト：40 件誤り → 8.0% ✗',
    '- 修正して再テスト：6 件誤り → 1.2% ✓',
    '- その後ライブで監視し、再びループ',
    '',
    '一般的な教育目的の情報であり、法的助言ではありません。'
  ];
  var ppAt = finder(ppCode, 'principles-practice');
  /* OECD principle → a practice you can check */
  var PP_P = [
    ['成長とウェルビーイング', '誰が恩恵を受け、誰が受けないかを明記', 'green'],
    ['権利、公平性、プライバシー', 'グループ別にテスト結果を確認。データは最小限に', 'purple'],
    ['透明性', 'AI であることを伝える。モデルカードを用意', 'blue'],
    ['堅牢性と安全性', 'エッジケースをテスト。代替手段を用意', 'amber'],
    ['説明責任', '明確な責任者が承認。記録を残す', 'red']
  ];
  var PP_TOL = 2.0, PP_N = 500, PP_BAD0 = 40, PP_BAD1 = 6;
  var PP_R0 = pct(PP_BAD0, PP_N), PP_R1 = pct(PP_BAD1, PP_N);
  check(PP_R0 === 8 && PP_R1 === 1.2 && PP_R0 > PP_TOL && PP_R1 < PP_TOL, 'principles-practice rates');
  /* weekly live sample after launch */
  var PP_LIVE = [[200, 2], [200, 3], [200, 2], [200, 7]];
  var PP_LR = PP_LIVE.map(function (w) { return pct(w[1], w[0]); });
  check(PP_LR.join() === '1,1.5,1,3.5' && PP_LR[3] > PP_TOL, 'principles-practice live');
  var PP_F = { gov: [180, 166, 140, 92], map: [190, 52, 120, 56], mea: [352, 270, 128, 56], man: [28, 270, 128, 56] };
  var PP_OI = ids('agv-a-p-o', 5), PP_PR = ids('agv-a-p-r', 5), PP_WR = ids('agv-a-p-w', 5);
  var PP_FN = ['agv-a-p-gov', 'agv-a-p-map', 'agv-a-p-mea', 'agv-a-p-man'];
  var PP_ALL = ['agv-a-p-side', 'agv-a-p-hd', 'agv-a-p-loop', 'agv-a-p-moral'].concat(PP_OI, PP_PR, PP_FN);
  var ppWires = function (a, on) { if (on) a.draw(PP_WR); else a.rm(PP_WR, 'drawn'); };
  var ppLoop = function (a, on) { if (on) a.draw('agv-a-p-c0 agv-a-p-c1 agv-a-p-c2'); else a.rm('agv-a-p-c0 agv-a-p-c1 agv-a-p-c2', 'drawn'); };
  var ppFn = function (a, k) { PP_FN.forEach(function (id, j) { if (k < 0 || j === k) a.rm(id, 'dim'); else a.add(id, 'dim'); a.rm(id, 'glow'); }); if (k >= 0) a.add(PP_FN[k], 'glow'); };
  var fbox = function (id, key, name, sub, t) { var b = PP_F[key]; return I(id, b[0], b[1], '<b>' + name + '</b><small>' + sub + '</small>', { w: b[2], h: b[3], cls: 'agv-a-fn ' + t + ' hidden' }); };
  var cx = function (k) { return PP_F[k][0] + PP_F[k][2] / 2; }, cy = function (k) { return PP_F[k][1] + PP_F[k][3] / 2; };

  S.push({
    level: 'core', id: 'principles-practice', title: '原則から実践へ（OECD、NIST AI RMF）', pillar: 'フレームワーク', file: 'principles-to-practice.md',
    tag: '原則は、良い AI とは<b>何か</b>を示します。NIST AI RMF のようなフレームワークは、それを<b>どうやって</b>確認するかを、エビデンスとともに示します。',
    code: ppCode.join('\n'),
    html: svg(PP_P.map(function (_, k) { var y = 84 + k * 62 + 22; return wire('agv-a-p-w' + k, 'M218 ' + y + ' L268 ' + y); }).join('') +
        wire('agv-a-p-c0', 'M' + (cx('map') + 64) + ' ' + cy('map') + ' Q' + (cx('mea') + 20) + ' ' + cy('map') + ' ' + cx('mea') + ' ' + (PP_F.mea[1] - 4)) +
        wire('agv-a-p-c1', 'M' + PP_F.mea[0] + ' ' + (cy('mea') + 12) + ' L' + (PP_F.man[0] + PP_F.man[2] + 4) + ' ' + (cy('man') + 12)) +
        wire('agv-a-p-c2', 'M' + cx('man') + ' ' + (PP_F.man[1] - 4) + ' Q' + (cx('man') - 20) + ' ' + cy('map') + ' ' + (cx('map') - 64) + ' ' + cy('map'))) +
      I('agv-a-p-hd', 20, 44, '', { w: 480, cls: 'agv-a-strip hidden' }) +
      PP_P.map(function (p, k) {
        return I('agv-a-p-o' + k, 20, 84 + k * 62, '<i>' + (k + 1) + '</i><span>' + p[0] + '</span>', { w: 196, h: 44, cls: 'agv-a-step ' + p[2] + ' hidden' }) +
          I('agv-a-p-r' + k, 272, 84 + k * 62, p[1], { w: 228, h: 44, cls: 'agv-a-prac ' + p[2] + ' hidden' });
      }).join('') +
      fbox('agv-a-p-gov', 'gov', 'GOVERN', '文化 · 役割 · ポリシー', 'purple') +
      fbox('agv-a-p-map', 'map', 'MAP', '状況とリスク', 'blue') +
      fbox('agv-a-p-mea', 'mea', 'MEASURE', 'テストと追跡', 'amber') +
      fbox('agv-a-p-man', 'man', 'MANAGE', '対処と対応', 'green') +
      I('agv-a-p-loop', 120, 350, 'Govern は他の 3 つすべてに関わり、ループは終わらない', { w: 300, cls: 'label agv-a-c hidden' }) +
      side('agv-a-p-side') +
      moral('agv-a-p-moral', '原則は「何を」· フレームワークは「どうやって」· エビデンスがそれを示す'),
    steps: [
      { line: ppAt('# 原則は「何を」', '# OECD AI 原則'), say: 'AI のルールの多くは、共有された<b>原則</b>から生まれます。<b>OECD AI 原則</b>は、最も広く採用されているものの 1 つです。', run: function (a) {
        a.text('agv-a-p-hd', 'OECD AI 原則 · 価値');
        ppWires(a, false); ppLoop(a, false);
        a.text('agv-a-p-side', '<div class="hd">OECD AI 原則</div>' + kv('採択', '2019') + kv('改訂', '2024') +
          li('OECD 加盟国とその他の国々が合意。G20 の AI 原則もこれを基にしています。') + note('手順ではなく価値：「良い」とは何かを示します。'));
        tone(a, 'agv-a-p-side', 'blue');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-hd'].concat(PP_OI));
      }, wait: 3600 },
      { line: ppAt('1. 包摂的', '2. 人権', '3. 透明性', '4. 堅牢性', '5. 説明責任'), say: '価値に関する 5 つの原則：<b>ウェルビーイング</b>、<b>権利と公平性</b>、<b>透明性</b>、<b>堅牢性と安全性</b>、そして<b>説明責任</b>です。', run: function (a) {
        a.text('agv-a-p-hd', 'OECD AI 原則 · 価値');
        ppWires(a, false); ppLoop(a, false);
        a.text('agv-a-p-side', '<div class="hd">立派な言葉、でも…</div>' +
          li('「公平であれ」では、エンジニアは何をテストすればよいかわかりません。') + li('「説明責任を果たせ」では、誰が承認するのかわかりません。') +
          note('OECD は政府に向けた 5 つの提言（研究、スキル、政策、協力）も示しています。'));
        tone(a, 'agv-a-p-side', 'gray');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-hd'].concat(PP_OI));
        if (!a.instant) PP_OI.forEach(function (id, k) { a.later(k * 160, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: ppAt('- それぞれを確認できる習慣'), say: 'そこで、各原則を<b>確認できる習慣</b>に置き換えます。テスト、通知、明確な責任者です。', run: function (a) {
        a.text('agv-a-p-hd', '原則 → 確認できる実践');
        ppLoop(a, false);
        a.text('agv-a-p-side', '<div class="hd">確認の基準</div>' + li('監査人が、それが実行された<b>エビデンス</b>を確認できるか？') +
          li('「私たちは公平性を重視します」✗', 'red') + li('「リリースごとにグループ別の結果を確認」✓', 'green'));
        tone(a, 'agv-a-p-side', 'green');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-hd'].concat(PP_OI, PP_PR));
        ppWires(a, false); a.later(200, function () { ppWires(a, true); });
      }, wait: 3800 },
      { line: ppAt('# NIST AI RMF', '- 4 つの機能', 'GOVERN · MAP'), say: '<b>NIST AI リスクマネジメントフレームワーク</b>が「どうやって」を示します。4 つの機能、<b>Govern、Map、Measure、Manage</b> です。', run: function (a) {
        ppWires(a, false); ppFn(a, -1);
        a.text('agv-a-p-side', '<div class="hd">NIST AI RMF 1.0</div>' + kv('発行元', '米国 NIST、2023 年') + kv('位置づけ', '任意') +
          li('信頼できる AI：妥当で信頼性がある、安全、セキュアでレジリエント、説明責任と透明性がある、説明可能、プライバシーが強化されている、公平。') +
          note('生成 AI プロファイル（2024 年）は、生成 AI に特有のリスクを追加しています。'));
        tone(a, 'agv-a-p-side', 'purple');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
        ppLoop(a, false); a.later(300, function () { ppLoop(a, true); });
      }, wait: 4000 },
      { line: ppAt('GOVERN:', '# 例：', '- 許容値'), say: '最初は <b>Govern</b>：Brightwell はサポートチャットボットの責任者を決め、<b>リスク許容度</b>を設定します。誤った返金約束を次の値未満に抑えます：<b>' + PP_TOL + '%</b>.', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 0);
        a.text('agv-a-p-side', '<div class="hd">Govern · サポートチャットボット</div>' + kv('責任者', 'Ana、サポート部門長') +
          kv('ポリシー', 'AI ポリシー v1') + kv('許容値', '誤った約束 &lt; ' + PP_TOL + '%', 'green') + note('テストの<b>前に</b>、「十分に良い」の意味を決めておきます。'));
        tone(a, 'agv-a-p-side', 'purple');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('MAP:'), say: '<b>Map</b> で状況を把握します。誰が使うのか、何に影響しうるのか、何が起こりうるのか。', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 1);
        a.text('agv-a-p-side', '<div class="hd">Map · 起こりうる問題</div>' +
          li('ポリシーで認められていない返金を約束する', 'red') + li('顧客がチャットでカード番号を共有する', 'amber') +
          li('利用の少ない言語では回答の質が下がる', 'amber') + note('利用者：顧客。影響を受ける人：顧客、サポート担当者。'));
        tone(a, 'agv-a-p-side', 'blue');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('MEASURE:', '- 500 件のチャットでテスト'), say: '<b>Measure</b>：テスト用チャット ' + PP_N + ' 件中、誤った返金約束は <b>' + PP_BAD0 + '</b> 件、つまり <b>' + PP_R0.toFixed(1) + '%</b> で、許容値の ' + PP_TOL + '% を大きく上回ります。', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 2);
        a.text('agv-a-p-side', '<div class="hd">Measure · テストセット</div>' + kv('テスト会話', PP_N) + kv('誤った約束', PP_BAD0) +
          kv('割合', PP_R0.toFixed(1) + '% ✗', 'red') + kv('許容値', '&lt; ' + PP_TOL + '%') + note('まだ準備不足。決めるのはデモではなく数値です。'));
        tone(a, 'agv-a-p-side', 'red');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('MANAGE:', '- 修正して再テスト'), say: '<b>Manage</b>：返金に関する質問にはポリシーの文面だけを根拠に回答し、難しいケースは人に引き継ぎ、再テストします。結果は <b>' + PP_R1 + '%</b> ✓.', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 3);
        a.text('agv-a-p-side', '<div class="hd">Manage · 修正と再テスト</div>' + li('返金の回答ではポリシーを引用') + li('例外は「担当者と話す」へ') +
          kv('誤った約束', PP_BAD1 + ' / ' + PP_N) + kv('割合', PP_R1 + '% ✓', 'green') + note('責任者が承認し、モニタリング付きでリリース。'));
        tone(a, 'agv-a-p-side', 'green');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('- その後ライブで監視', '一般的な教育目的'), say: 'ライブでのチェックがループを回し続けます。4 週目、ポリシー変更の後に率が <b>' + PP_LR[3] + '%</b> に跳ね上がりました。Map と Measure に戻ります。', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, -1);
        a.text('agv-a-p-side', '<div class="hd">ライブのサンプル · 週 200 チャット</div>' +
          PP_LIVE.map(function (w, k) { return kv('週 ' + (k + 1), PP_LR[k].toFixed(1) + '%' + (PP_LR[k] > PP_TOL ? ' ✗' : ''), PP_LR[k] > PP_TOL ? 'red' : ''); }).join('') +
          note('一般的な教育目的の情報であり、法的助言ではありません。'));
        tone(a, 'agv-a-p-side', 'amber');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop', 'agv-a-p-moral'].concat(PP_FN));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-governance': {
      facts: [
        ['内容', '組織が AI をどう選び、作り、使うかを導く人、ルール、チェック'],
        ['3 つの質問', '誰が決めるのか · どのルールで · うまく機能していることをどう確かめるのか'],
        ['外部のルール（2026 年時点）', '拘束力のある法律（例：EU AI 法）、政府のガイドライン（例：日本の AI 事業者ガイドライン）、標準規格（NIST AI RMF、ISO/IEC 42001）'],
        ['リスク比例', '労力はリスクに比例：仕事、お金、権利に関わる判断には詳細なレビュー、低リスクのツールには軽いチェック'],
        ['メモ', '一般的な教育目的の情報であり、法的助言ではありません。法律は国によって異なり、頻繁に変わります']
      ],
      pitfalls: [
        '意図して購入した AI だけを数えること。AI はオフィスツール、プラグイン、経費精算の中からも入ってきます。',
        'ガバナンスを 1 つのチームの仕事にすること。AI の用途ごとに、事業部門の責任者がそのリスクを負う必要があります。',
        'すべてのツールに 1 つの重いプロセスを課し、人々がそれを迂回してしまうこと。',
        '原則を書いただけで終わり、チェックもエビデンスもないこと。',
        '法律が確定するまで何もしないこと。'
      ],
      uses: [
        'すでに多くのツールが非公式に使われている会社で、AI の取り組みを始めるとき。',
        '顧客や規制当局からの「AI をどう管理していますか？」という質問に答えるとき。',
        '明確な低リスク向けの手順で、新しい AI ツールの承認を速めるとき。'
      ],
      interview: [
        { q: 'CEO から「AI ツールを買うだけなら、AI ガバナンスは必要か？」と聞かれました。どう答えますか？', a: '必要です。ツールを買えば、開発のリスクはベンダーに移ります。しかし、顧客、社員、データに対して<b>どう使うか</b>は、引き続き自社のリスクであり、導入者としての法的義務であることも多いのです。まずは小さく始めます。AI 台帳、用途ごとの責任者、リスクレビュー、短いポリシーです。' },
        { q: 'ガバナンスがすべてを遅くしないようにするには、どうしますか？', a: '<b>リスクに比例</b>させます。低リスクの用途には事前承認済みの速い手順、中リスクには標準的なレビュー、高リスクの用途にだけ詳細なレビューを行います。手順を公開して、チームが何を期待できるかわかるようにします。' }
      ]
    },
    'risk-tiers': {
      facts: [
        ['考え方', 'ルールは AI の用途に結びつき、起こりうる害に応じて重くなる'],
        ['EU AI 法のレベル', '禁止行為 · 高リスク · 限定リスク（透明性）· 最小リスク。これとは別に汎用 AI モデルの義務'],
        ['高リスクの例', '採用と労働者の管理、信用スコアリング、教育、必要不可欠なサービスへのアクセス、規制対象製品の安全部品'],
        ['高リスクの義務', 'リスク管理、データガバナンス、技術文書、ログの記録、人による監督、正確性・堅牢性・セキュリティ、適合性評価'],
        ['ロール', '提供者（作る、または市場に出す）と導入者（使う）。義務が異なる'],
        ['時期（2026 年時点）', '2024 年に発効し、段階的に適用。一部の高リスクの日付には変更が提案されているため、最新の日付を確認すること'],
        ['メモ', '一般的な教育目的の情報であり、法的助言ではありません。詳細は公式の条文を読むか、弁護士に相談すること']
      ],
      pitfalls: [
        '用途ではなくモデルを分類すること。同じモデルでも、ある仕事では最小リスク、別の仕事では高リスクになりえます。',
        '会社が EU 域外にあるから法律は適用されないと考えること。システムが EU 域内で使われる場合は適用されることがあります。',
        '「最小リスク」を「ルールなし」と考えること。プライバシー、消費者、平等に関する法律は引き続き適用されます。',
        'チームが既存ツールの新しい用途を見つけたときに、区分を再確認しないこと。',
        '最新の公式スケジュールを確認せず、正確な期限を記憶だけで引用すること。'
      ],
      uses: [
        '会社の AI 台帳を、レビューのレベルごとに振り分けるとき。',
        'プロジェクトの早い段階で、ある機能に高リスク向けのエビデンスが必要かを判断するとき。',
        'ベンダーとの交渉で、導入者として必要な文書を提供者に求めるとき。'
      ],
      interview: [
        { q: 'あるチームが、サポートチャットボットのモデルを応募者の選考に再利用したいと言っています。どうしますか？', a: '<b>新しい用途</b>として扱い、新たにリスクレビューを行います。応募者の選考は高リスク分野なので、リリース前にはるかに強いエビデンス（バイアステスト、文書化、人による監督、ログ）が必要です。あわせて、自社の役割（提供者か導入者か）も確認します。' },
        { q: '提供者と導入者の違いは何ですか？', a: '<b>提供者</b>はシステムを開発し（または自社名で市場に出し）、高リスクの義務の大半を負います。<b>導入者</b>は自社の業務でそれを使い、指示どおりに使うこと、人による監督を保つこと、監視すること、必要な場合は影響を受ける人々に知らせることが求められます。' }
      ]
    },
    'principles-practice': {
      facts: [
        ['OECD AI 原則', '2019 年に採択、2024 年に改訂：包摂的な成長とウェルビーイング。人権、民主的価値、公平性、プライバシー。透明性と説明可能性。堅牢性、セキュリティ、安全性。説明責任'],
        ['NIST AI RMF 1.0', '米国 NIST、2023 年 1 月、任意。4 つの機能：Govern、Map、Measure、Manage'],
        ['信頼できる AI（NIST）', '妥当で信頼性がある。安全。セキュアでレジリエント。説明責任と透明性がある。説明可能で解釈可能。プライバシーが強化されている。有害なバイアスが管理され公平'],
        ['生成 AI', 'NIST は 2024 年に、RMF を生成 AI のリスクに適用する生成 AI プロファイルを公開した'],
        ['鍵となる一手', 'テストの前にリスク許容度を決め、測定したエビデンスで判断する'],
        ['メモ', '一般的な教育目的の情報であり、法的助言ではありません']
      ],
      pitfalls: [
        '誰が何をすべきかを示さないまま、原則をポリシーに書き写すこと。',
        '先にテストして、合格ラインを後から決めること。',
        '4 つの機能をループではなく、一度きりのチェックリストとして扱うこと。',
        '平均的な品質だけを測り、弱いグループや言語を見落とすこと。',
        '責任者がおらず、ライブ監視で赤信号が出ても誰も動かないこと。'
      ],
      uses: [
        '各原則を管理策に対応づけた、会社の AI ポリシーを書くとき。',
        'AI 機能のリリースレビューを組み立てるとき。',
        '顧客や監査人に、共通の言葉で自社の取り組みを説明するとき。'
      ],
      interview: [
        { q: '「公平性」を、エンジニアが実行できることにどう落とし込みますか？', a: '影響を受けるグループを定め、指標（例：グループ別の誤り率や承認率）を選び、差の許容値を決め、リリースごとにテストし、差が大きすぎるときに誰が判断するかを決めます。これはスローガンではなく、エビデンスです。' },
        { q: 'NIST AI RMF を 1 分で説明してください。', a: '4 つの機能です。<b>Govern</b>：役割、ポリシー、リスク許容度、文化。すべてに関わります。<b>Map</b>：状況と、起こりうる問題を理解します。<b>Measure</b>：それらのリスクをテストし、追跡します。<b>Manage</b>：修正、判断、監視、対応を行い、そしてループします。' }
      ]
    }
  });
})();

/* Project Management track — Foundations lessons (level 'core'): what a project is, the work breakdown
 * structure, and three-point (PERT) estimating.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * The running example is a fictional clinic ("Tidewell Clinic") building an online booking website.
 * CSS: core.css (every class and id prefixed pmg-a-; intermediate.css reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var f1 = function (v) { return r1(v).toFixed(1); };
  var check = function (ok, nm) { if (!ok) throw new Error('project-management ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* show rows 0..n-1 of a group, hide the rest */
  var upto = function (a, pre, total, n) {
    range(total).forEach(function (k) { if (k < n) a.show(pre + k); else a.hide(pre + k); });
  };
  var money = function (v) { return '$' + (v >= 1000 ? (v / 1000) + 'k' : v); };

  var S = [];

  /* ======================= 1. What a project is ======================= */
  var pbCode = [
    '# プロジェクトとは',
    '- 有期性：明確な開始と終了がある',
    '- 独自性：新しいものを生み出す',
    '- 成果：製品、サービス、または結果',
    '',
    '# プロジェクトと定常業務',
    '- 定常業務：継続的に繰り返す仕事',
    '- プロジェクト：終わりのある一度きりの仕事',
    '',
    '# 三大制約',
    '- スコープ・時間・コスト、その中心に品質',
    '- 1 つ変えると、ほかも動く',
    '- 期日固定なら？ スコープかコストで調整',
    '',
    '# 5 つのプロセス群（PMI）',
    '- 立ち上げ、計画、実行、終結',
    '- 監視・コントロールは全期間を通じて行う',
    '',
    '# プロジェクト憲章',
    '- 理由、目標、スポンサー、PM、予算、期間',
    '- スポンサーが署名：これで正式に開始',
    '# 成功 = 事前に合意した基準'
  ];
  var pbAt = finder(pbCode, 'project-basics');
  /* the baseline: 10 features in 12 weeks; the team costs $5k a week */
  var PB = { feat: 10, weeks: 12, perWeek: 5000, add: 2 };
  var PB_WPF = PB.weeks / PB.feat;
  var PB_COST = PB.weeks * PB.perWeek;
  var PB2 = { feat: PB.feat + PB.add, weeks: r1((PB.feat + PB.add) * PB_WPF) };
  PB2.cost = Math.round(PB2.weeks * PB.perWeek);
  check(PB_WPF === 1.2 && PB_COST === 60000 && PB2.weeks === 14.4 && PB2.cost === 72000, 'project-basics triangle');
  var PB_TRAITS = [['有期性', '3 月 → 8 月'], ['独自性', 'クリニック初のオンライン予約'], ['成果物', '動作する予約サイト']];
  var PB_OPTS = [
    ['green', 'スコープを削る', '価値の低い機能を 2 つ外す'],
    ['amber', 'コストを足す', '開発者を 6 週間 1 人追加'],
    ['amber', '期日を動かす', 'まずスポンサーに相談'],
    ['red', '品質を削る', 'テストを省く：後で隠れたコストに']
  ];
  var PB_PH = [['立ち上げ', '憲章、スポンサー、開始承認'], ['計画', 'スコープ、スケジュール、予算、リスク'], ['実行', '作って届ける'], ['終結', '引き渡し、教訓']];
  var PB_CH = [['理由', '午前中ずっと電話がつながらない'], ['目標', '12 月までに予約の 40% をオンライン化'], ['スポンサー', 'Dr Okafor（クリニック院長）'], ['PM', 'Asha'], ['予算', money(PB_COST)], ['日付', '3 月 → 8 月']];
  var PB_OK = [['予約の 40% がオンライン', '12 月までに'], ['電話の待ち時間 < 2 分', '午前 9 時の時点で'], ['予算内', money(PB_COST) + ' ± 10%'], ['受付スタッフが使っている', '初日から']];

  var PB_ALL = ['pmg-a-pb-ops', 'pmg-a-pb-prj', 'pmg-a-pb-tri', 'pmg-a-pb-sc', 'pmg-a-pb-tm', 'pmg-a-pb-co', 'pmg-a-pb-ql',
    'pmg-a-pb-traits', 'pmg-a-pb-tc', 'pmg-a-pb-opt', 'pmg-a-pb-ph', 'pmg-a-pb-ch', 'pmg-a-pb-ok', 'pmg-a-pb-moral'];
  var PB_TRI = 'pmg-a-pb-tri pmg-a-pb-sc pmg-a-pb-tm pmg-a-pb-co pmg-a-pb-ql';
  var pbVals = function (a, changed) {
    a.text('pmg-a-pb-scv', (changed ? PB2.feat : PB.feat) + ' 機能');
    a.text('pmg-a-pb-tmv', (changed ? PB2.weeks : PB.weeks) + ' 週間');
    a.text('pmg-a-pb-cov', money(changed ? PB2.cost : PB_COST));
    tone(a, 'pmg-a-pb-sc', changed ? 'amber' : 'blue');
    tone(a, 'pmg-a-pb-tm pmg-a-pb-co', changed ? 'red' : 'blue');
  };
  var pbTraitVals = function (a, on) { if (on) a.show('pmg-a-pb-tv0 pmg-a-pb-tv1 pmg-a-pb-tv2'); else a.hide('pmg-a-pb-tv0 pmg-a-pb-tv1 pmg-a-pb-tv2'); };
  var LOOP = '<svg class="pmg-a-loop" viewBox="0 0 44 44" aria-hidden="true"><path d="M36 22a14 14 0 1 1-4.1-9.9"/><path d="M33 5v8h-8"/></svg>';

  S.push({
    level: 'core', id: 'project-basics', title: 'プロジェクトとは', pillar: '基礎', file: 'project-basics.md',
    tag: 'プロジェクトとは、新しいものを生み出す<b>有期的な</b>仕事です。スコープ・時間・コストのバランスの上に成り立ちます。',
    code: pbCode.join('\n'),
    html: svg('') +
      I('pmg-a-pb-ops', 20, 48, '<span class="region-l">定常業務</span><div class="pmg-a-rg">' + LOOP +
        '<div><b>クリニックの運営</b><small>予約、電話対応を毎日。終わりの日はない</small></div></div>', { w: 220, h: 112, cls: 'region hidden' }) +
      I('pmg-a-pb-prj', 260, 48, '<span class="region-l">プロジェクト</span><div class="pmg-a-rg pmg-a-col">' +
        '<div class="pmg-a-span"><i>開始</i><span></span><i>終了</i></div>' +
        '<div><b>予約サイトの構築</b><small>3 月 → 8 月、そこで完了</small></div></div>', { w: 220, h: 112, cls: 'region hidden' }) +
      I('pmg-a-pb-tri', 20, 200, '<svg viewBox="0 0 460 160" width="460" height="160" aria-hidden="true">' +
        '<polygon class="pmg-a-tri" points="230,10 70,150 390,150"/></svg>', { w: 460, h: 160, cls: 'hidden' }) +
      I('pmg-a-pb-sc', 165, 168, '<i>スコープ</i><b id="pmg-a-pb-scv"></b>', { w: 130, cls: 'pmg-a-box blue hidden' }) +
      I('pmg-a-pb-tm', 20, 352, '<i>時間</i><b id="pmg-a-pb-tmv"></b>', { w: 120, cls: 'pmg-a-box blue hidden' }) +
      I('pmg-a-pb-co', 340, 352, '<i>コスト</i><b id="pmg-a-pb-cov"></b>', { w: 120, cls: 'pmg-a-box blue hidden' }) +
      I('pmg-a-pb-ql', 200, 290, '<i>品質</i>', { w: 100, cls: 'pmg-a-box purple pmg-a-q hidden' }) +
      I('pmg-a-pb-traits', 510, 48, '<div class="hd">プロジェクトの 3 つの特徴</div>' +
        PB_TRAITS.map(function (t, k) {
          return '<div class="pmg-a-trait" id="pmg-a-pb-t' + k + '"><b>' + t[0] + '</b><span class="hidden" id="pmg-a-pb-tv' + k + '">' + t[1] + '</span></div>';
        }).join('') +
        '<div class="pmg-a-note">オンライン予約サイトを構築中の Tidewell Clinic。</div>', { w: 270, cls: 'card blue hidden' }) +
      I('pmg-a-pb-tc', 510, 48, '<div class="hd">三大制約</div>' +
        '<div class="pmg-a-sub">ベースライン： ' + PB.feat + ' 機能、 ' + PB.weeks + ' 週間、 ' + money(PB.perWeek) + ' ／週。</div>' +
        '<div class="pmg-a-calc hidden" id="pmg-a-pb-c0">+' + PB.add + ' 機能 × ' + PB_WPF + ' 週間</div>' +
        '<div class="pmg-a-calc hidden" id="pmg-a-pb-c1">= ' + PB2.weeks + ' 週間（合計）</div>' +
        '<div class="pmg-a-calc hidden" id="pmg-a-pb-c2">' + PB2.weeks + ' × ' + money(PB.perWeek) + ' = ' + money(PB2.cost) + '</div>' +
        '<div class="pmg-a-note">品質は中心にあります。辺を締めつけると、壊れるのは品質です。</div>', { w: 270, cls: 'card purple hidden' }) +
      I('pmg-a-pb-opt', 510, 48, '<div class="hd">期日は固定：どれを選ぶ？</div>' +
        PB_OPTS.map(function (o) { return '<div class="pmg-a-kv ' + o[0] + '"><i>' + o[1] + '</i><b>' + o[2] + '</b></div>'; }).join('') +
        '<div class="pmg-a-note">トレードオフを見える化し、スポンサーに決めてもらいます。</div>', { w: 270, cls: 'card amber hidden' }) +
      I('pmg-a-pb-ph', 510, 48, '<div class="hd">5 つのプロセス群</div>' +
        PB_PH.map(function (p, k) { return '<div class="pmg-a-step hidden" id="pmg-a-pb-p' + k + '"><i>' + (k + 1) + '</i><span><b>' + p[0] + '</b> ' + p[1] + '</span></div>'; }).join('') +
        '<div class="pmg-a-mc hidden" id="pmg-a-pb-mc"><b>監視・コントロール</b>はすべてと並行して進みます：実績を計画と比べ、手を打ちます。</div>', { w: 270, cls: 'card blue hidden' }) +
      I('pmg-a-pb-ch', 510, 48, '<div class="hd">プロジェクト憲章 · 1 ページ</div>' +
        PB_CH.map(function (c) { return '<div class="pmg-a-kv"><i>' + c[0] + '</i><b>' + c[1] + '</b></div>'; }).join('') +
        '<div class="pmg-a-sign">✓ スポンサーが署名済み</div>', { w: 270, cls: 'card green hidden' }) +
      I('pmg-a-pb-ok', 510, 48, '<div class="hd">成功基準</div>' +
        PB_OK.map(function (c) { return '<div class="pmg-a-kv green"><i>✓ ' + c[0] + '</i><b>' + c[1] + '</b></div>'; }).join('') +
        '<div class="pmg-a-note">作業を始める前に合意しておけば、最後に「完了」や「良い」の定義で揉めません。</div>', { w: 270, cls: 'card green hidden' }) +
      moral('pmg-a-pb-moral', '有期的で、独自で、バランスが取れていて、書面で合意されている'),
    steps: [
      { line: pbAt('# プロジェクトとは', '- 有期性', '- 独自性', '- 成果'), say: '<b>プロジェクト</b>は有期的で、新しいものを生み出し、製品・サービス・結果という成果で終わります。', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-traits'); pbTraitVals(a, false);
        range(3).forEach(function (k) { a.later(k * 350, function () { a.flash('pmg-a-pb-t' + k); }); });
      }, wait: 3200 },
      { line: pbAt('# プロジェクトと定常業務', '- 定常業務：', '- プロジェクト：'), say: 'クリニックを毎日運営するのは<b>定常業務</b>です。終わりなく繰り返します。予約サイトの構築は<b>プロジェクト</b>です。始まりがあり、終わりがあります。', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-traits pmg-a-pb-ops pmg-a-pb-prj'); pbTraitVals(a, false);
      }, wait: 3600 },
      { line: pbAt('- 有期性', '- 独自性', '- 成果'), say: 'Tidewell Clinic のプロジェクトは 3 つの条件をすべて満たします：<b>3 月から 8 月</b>まで、クリニック初の取り組み、そして最後にサイトが残ります。', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-traits pmg-a-pb-ops pmg-a-pb-prj'); pbTraitVals(a, true);
      }, wait: 3400 },
      { line: pbAt('# 三大制約', '- スコープ・時間'), say: 'どのプロジェクトも<b>スコープ・時間・コスト</b>のバランスを取り、その中心に品質があります： ' + PB.feat + ' 機能、 ' + PB.weeks + ' 週間、 ' + money(PB_COST) + '.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-tc ' + PB_TRI); pbVals(a, false);
      }, wait: 3400 },
      { line: pbAt('- 1 つ変えると'), say: 'スポンサーが<b>機能をあと' + PB.add + ' つ</b>追加するよう求めます。同じチームのままだと、期間は ' + PB2.weeks + ' 週間に、コストは <b>' + money(PB2.cost) + '</b>.', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-tc pmg-a-pb-c0 pmg-a-pb-c1 pmg-a-pb-c2 ' + PB_TRI); pbVals(a, true);
        a.flash('pmg-a-pb-sc'); a.later(600, function () { a.flash('pmg-a-pb-tm pmg-a-pb-co'); });
      }, wait: 3800 },
      { line: pbAt('- 期日固定なら？'), say: '期日を動かせないなら、別の何かを動かすしかありません：<b>スコープを削る</b>か<b>コストを足す</b>かです。黙って品質を削るのが落とし穴です。', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-opt ' + PB_TRI); pbVals(a, true);
        a.flash('pmg-a-pb-ql', 'shake');
      }, wait: 3600 },
      { line: pbAt('# 5 つのプロセス群', '- 立ち上げ', '- 監視・'), say: 'PMI は仕事を<b>立ち上げ・計画・実行・終結</b>に分け、その間ずっと<b>監視・コントロール</b>が並行して走ります。', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-ph ' + PB_TRI); pbVals(a, false);
        a.hide('pmg-a-pb-p0 pmg-a-pb-p1 pmg-a-pb-p2 pmg-a-pb-p3 pmg-a-pb-mc');
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('pmg-a-pb-p' + k); }); });
        a.later(1500, function () { a.show('pmg-a-pb-mc'); });
      }, wait: 3800 },
      { line: pbAt('# プロジェクト憲章', '- 理由、目標', '- スポンサーが署名'), say: 'すべては<b>憲章</b>から始まります：理由、目標、スポンサー、PM、予算、期間。そしてスポンサーが署名します。', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-ch ' + PB_TRI); pbVals(a, false);
      }, wait: 3600 },
      { line: pbAt('# 成功 ='), say: '<b>成功</b>の意味を、数字で、始める前に合意しておきます。そうすれば最後に誰も揉めません。', run: function (a) {
        paint(a, PB_ALL, 'pmg-a-pb-ops pmg-a-pb-prj pmg-a-pb-ok ' + PB_TRI); pbVals(a, false);
        a.later(800, function () { a.show('pmg-a-pb-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Work breakdown structure ======================= */
  var wbCode = [
    '# 作業分解構成図（WBS）',
    '- すべてのスコープを成果物に分解する',
    '- 名詞（もの）で書く。動詞（作業）ではない',
    '',
    '# レベル 1：プロジェクト全体',
    '# レベル 2：主要な成果物',
    '# レベル 3：ワークパッケージ',
    '- 見積もりと割り当てができる大きさにする',
    '- 8/80 ルール：工数 8〜80 時間',
    '',
    '# 100% ルール',
    '- 子要素の合計 = 親の 100%',
    '- 漏れなく、余分なく',
    '# プロジェクトマネジメント自体も含める',
    '',
    '# WBS 辞書',
    '- 各パッケージ：スコープ、担当者、完了条件',
    '',
    '# 次へ：アクティビティ、見積もり、スケジュール'
  ];
  var wbAt = finder(wbCode, 'wbs');
  /* level 2 deliverables and their work packages [name, hours]; key 'eng' is split, key 'trn' is added later */
  var WB = [
    { n: '設計', p: [['wf', 'ワイヤーフレーム', 24], ['vis', 'ビジュアルデザイン', 40]] },
    { n: '構築', p: [['eng', '予約エンジン', 120], ['cal', 'カレンダーと枠', 64], ['frm', '予約フォーム', 56], ['acc', '患者アカウント', 48]] },
    { n: 'テスト', p: [['tp', 'テスト計画', 16], ['st', 'システムテスト', 56], ['uat', '受け入れテスト', 24]] },
    { n: '公開', p: [['mig', 'データ移行', 32], ['trn', '従業員研修', 16], ['go', '本番稼働', 12]] },
    { n: 'マネジメント', p: [['pln', 'プランニング', 24], ['sta', '状況報告', 40]] }
  ];
  var WB_LIMIT = 80;
  /* which packages are live in each state: 0 = first draft, 1 = after the split, 2 = after the 100% check */
  var wbLive = function (st, key) {
    if (key === 'eng') return st === 0;
    if (key === 'cal' || key === 'frm') return st >= 1;
    if (key === 'trn') return st >= 2;
    return true;
  };
  var wbHours = function (st, c) { return sum(WB[c].p.filter(function (p) { return wbLive(st, p[0]); }).map(function (p) { return p[2]; })); };
  var wbTotal = function (st) { return sum(range(WB.length).map(function (c) { return wbHours(st, c); })); };
  var WB_ENG = WB[1].p[0][2], WB_SPLIT = WB[1].p[1][2] + WB[1].p[2][2];
  check(WB_ENG === WB_SPLIT && WB_ENG > WB_LIMIT && WB[1].p[1][2] <= WB_LIMIT && WB[1].p[2][2] <= WB_LIMIT, 'wbs split');
  check(wbTotal(0) === 436 && wbTotal(1) === 436 && wbTotal(2) === 452, 'wbs totals');
  check(wbHours(2, 0) === 64 && wbHours(2, 1) === 168 && wbHours(2, 2) === 96 && wbHours(2, 3) === 60 && wbHours(2, 4) === 64, 'wbs branches');
  var WB_PM_PCT = Math.round(wbHours(2, 4) / wbTotal(2) * 100);
  check(WB_PM_PCT === 14, 'wbs pm share');
  /* every package's slot (row) under its parent in each state */
  var wbSlot = function (st, c, key) {
    var live = WB[c].p.filter(function (p) { return wbLive(st, p[0]); }).map(function (p) { return p[0]; });
    return live.indexOf(key);
  };
  var WB_COLX = function (c) { return 20 + c * 154; };
  var WB_ROWY = function (r) { return 146 + r * 40; };
  var WB_PK = [];
  WB.forEach(function (d, c) { d.p.forEach(function (p) { WB_PK.push([c, p]); }); });
  var wbPos = function (a, st) {
    WB_PK.forEach(function (x) {
      var c = x[0], key = x[1][0], s = wbSlot(st, c, key);
      a.move('pmg-a-wb-k-' + key, WB_COLX(c) + 10, WB_ROWY(s < 0 ? (key === 'eng' ? 0 : 1) : s));
    });
  };
  var wbRails = function (a, st) {
    WB.forEach(function (d, c) {
      var n = d.p.filter(function (p) { return wbLive(st, p[0]); }).length;
      a.text('pmg-a-wb-sum' + c, wbHours(st, c) + 'h');
      ['pmg-a-wb-r' + c + '-0', 'pmg-a-wb-r' + c + '-1', 'pmg-a-wb-r' + c + '-2'].forEach(function (id, j) { if (j < n) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
    });
  };
  /* state: shows level 3 packages for state st (or none when st < 0) */
  var wbPk = function (a, st) {
    var on = [], off = [];
    WB_PK.forEach(function (x) { (st >= 0 && wbLive(st, x[1][0]) ? on : off).push('pmg-a-wb-k-' + x[1][0]); });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
    wbPos(a, st < 0 ? 0 : st);
    if (st >= 0) wbRails(a, st); else WB.forEach(function (_, c) { a.rm(['pmg-a-wb-r' + c + '-0', 'pmg-a-wb-r' + c + '-1', 'pmg-a-wb-r' + c + '-2'], 'drawn'); });
  };
  var WB_NPK = WB_PK.filter(function (x) { return wbLive(2, x[1][0]); }).length;
  check(WB_NPK === 13, 'wbs package count');
  var WB_L2W = range(WB.length).map(function (c) { return 'pmg-a-wb-w' + c; });
  var wbL2 = function (a, on) {
    if (on) { a.show(range(WB.length).map(function (c) { return 'pmg-a-wb-l' + c; })); a.add(WB_L2W, 'drawn'); }
    else { a.hide(range(WB.length).map(function (c) { return 'pmg-a-wb-l' + c; })); a.rm(WB_L2W, 'drawn'); }
  };
  var wbMarks = function (a, on) {
    var sums = range(WB.length).map(function (c) { return 'pmg-a-wb-sum' + c; });
    if (on) a.show(sums); else a.hide(sums);
  };
  var wbFlags = function (a, k) {
    a.rm('pmg-a-wb-k-eng pmg-a-wb-k-trn pmg-a-wb-l3 pmg-a-wb-l4', 'glow pmg-a-bad pmg-a-new');
    if (k === 'eng') a.add('pmg-a-wb-k-eng', 'pmg-a-bad');
    if (k === 'trn') a.add('pmg-a-wb-k-trn', 'pmg-a-new');
    if (k === 'pm') a.add('pmg-a-wb-l4', 'glow');
  };
  var WB_ALL = ['pmg-a-wb-nv', 'pmg-a-wb-lv', 'pmg-a-wb-880', 'pmg-a-wb-100', 'pmg-a-wb-pm', 'pmg-a-wb-dic', 'pmg-a-wb-next', 'pmg-a-wb-moral'];
  var WB_DIC = [['ID', '4.1'], ['スコープ', '旧システムから患者記録を移す'], ['担当者', 'Chen'], ['工数', WB[3].p[0][2] + ' 時間'], ['完了条件', '試行で記録の欠落が 0 件']];
  var wbRailSvg = WB.map(function (d, c) {
    var x = WB_COLX(c) + 4;
    return range(3).map(function (j) {
      var y = WB_ROWY(j) + 17;
      return wire('pmg-a-wb-r' + c + '-' + j, 'M' + x + ' 126 V' + y + ' H' + (x + 6), { marker: 'none', cls: 'pmg-a-rail' });
    }).join('');
  }).join('');

  S.push({
    level: 'core', id: 'wbs', title: '作業分解構成図（WBS）', pillar: 'スコープ', file: 'wbs.md',
    tag: 'スコープ全体を<b>成果物</b>と小さな<b>ワークパッケージ</b>に分解します。すべてを含め、余分なものは入れません。',
    code: wbCode.join('\n'),
    html: svg(
      WB.map(function (_, c) { return wire('pmg-a-wb-w' + c, 'M400 56 V71 H' + (WB_COLX(c) + 73) + ' V86', { marker: 'none' }); }).join('') + wbRailSvg) +
      I('pmg-a-wb-root', 310, 14, '<b>予約サイト</b><small>レベル 1</small>', { w: 180, h: 42, cls: 'pmg-a-node pmg-a-root' }) +
      WB.map(function (d, c) {
        return I('pmg-a-wb-l' + c, WB_COLX(c), 86, '<b><i>' + (c + 1) + '</i>' + d.n + '</b><small class="hidden" id="pmg-a-wb-sum' + c + '"></small>', { w: 146, h: 40, cls: 'pmg-a-node pmg-a-l2 hidden' });
      }).join('') +
      WB_PK.map(function (x) {
        return I('pmg-a-wb-k-' + x[1][0], WB_COLX(x[0]) + 10, WB_ROWY(0), '<span>' + x[1][1] + '</span><b>' + x[1][2] + 'h</b>', { w: 136, h: 34, cls: 'pmg-a-pk hidden' });
      }).join('') +
      I('pmg-a-wb-nv', 20, 272, '<div class="hd">動詞ではなく名詞で</div>' +
        '<div class="pmg-a-kv red"><i>✗ 動詞</i><b>コードを書く · 会議をする</b></div>' +
        '<div class="pmg-a-kv green"><i>✓ 名詞</i><b>予約エンジン · テスト計画</b></div>' +
        '<div class="pmg-a-note">「もの」なら確認できます。あるか、ないかです。</div>', { w: 370, cls: 'card blue hidden' }) +
      I('pmg-a-wb-lv', 20, 272, '<div class="hd">レベル</div>' +
        '<div class="pmg-a-kv"><i>レベル 1</i><b>プロジェクト</b></div>' +
        '<div class="pmg-a-kv"><i>レベル 2</i><b>' + WB.length + ' 個の成果物</b></div>' +
        '<div class="pmg-a-kv"><i>レベル 3</i><b>ワークパッケージ（時間付き）</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I('pmg-a-wb-880', 410, 272, '<div class="hd">8/80 ルール</div>' +
        '<div class="pmg-a-kv red"><i>予約エンジン</i><b>' + WB_ENG + 'h &gt; ' + WB_LIMIT + 'h</b></div>' +
        '<div class="pmg-a-kv green"><i>分割後</i><b>' + WB[1].p[1][2] + 'h + ' + WB[1].p[2][2] + 'h</b></div>' +
        '<div class="pmg-a-note">大きすぎて、うまく見積もれず進捗も見えません。分割します。</div>', { w: 370, cls: 'card amber hidden' }) +
      I('pmg-a-wb-100', 410, 272, '<div class="hd">100% ルールのチェック</div>' +
        '<div class="pmg-a-kv"><i>リリース（初版）</i><b>' + wbHours(1, 3) + 'h</b></div>' +
        '<div class="pmg-a-kv amber"><i>漏れ：スタッフ研修</i><b>+' + WB[3].p[1][2] + 'h</b></div>' +
        '<div class="pmg-a-kv green"><i>合計</i><b>' + wbTotal(1) + ' → ' + wbTotal(2) + 'h</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('pmg-a-wb-pm', 410, 272, '<div class="hd">プロジェクトマネジメントも仕事</div>' +
        '<div class="pmg-a-kv purple"><i>計画 + 状況報告</i><b>' + wbHours(2, 4) + 'h</b></div>' +
        '<div class="pmg-a-kv"><i>全作業に占める割合</i><b>' + WB_PM_PCT + '%</b></div>' +
        '<div class="pmg-a-note">これを抜くと、計画はその分だけ足りなくなります。</div>', { w: 370, cls: 'card purple hidden' }) +
      I('pmg-a-wb-dic', 20, 272, '<div class="hd">WBS 辞書 · ' + WB_DIC[0][1] + ' データ移行</div><div class="pmg-a-grid2">' +
        WB_DIC.slice(1).map(function (d) { return '<div class="pmg-a-kv"><i>' + d[0] + '</i><b>' + d[1] + '</b></div>'; }).join('') + '</div>', { w: 760, cls: 'card green hidden' }) +
      I('pmg-a-wb-next', 410, 272, '<div class="hd">WBS から計画へ</div>' +
        '<div class="pmg-a-big"><b>' + wbTotal(2) + '</b><small>時間 · ' + WB_NPK + ' 個のワークパッケージ</small></div>' +
        '<div class="pmg-a-note">次は、パッケージをアクティビティにし、見積もってからスケジュールを組みます。</div>', { w: 370, cls: 'card green hidden' }) +
      moral('pmg-a-wb-moral', '作業ではなく「もの」 · スコープの 100% · 見積もれる小ささ'),
    steps: [
      { line: wbAt('# 作業分解構成図', '- すべての'), say: '<b>WBS</b> はスコープ全体（ここでは Tidewell の予約サイト）を取り上げ、計画できる単位に分解します。', run: function (a) {
        paint(a, WB_ALL, ''); wbL2(a, false); wbPk(a, -1); wbMarks(a, false); wbFlags(a, '');
        a.flash('pmg-a-wb-root');
      }, wait: 3000 },
      { line: wbAt('- 名詞'), say: '要素には、活動ではなく、納品する<b>もの</b>の名前を付けます。予約エンジンは、あるか、ないかのどちらかです。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-nv'); wbL2(a, false); wbPk(a, -1); wbMarks(a, false); wbFlags(a, '');
      }, wait: 3200 },
      { line: wbAt('# レベル 1', '# レベル 2'), say: 'レベル 2 には<b>主要な成果物</b>が入ります：設計、構築、テスト、リリース、そしてプロジェクトマネジメントです。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv'); wbL2(a, true); wbPk(a, -1); wbMarks(a, false); wbFlags(a, '');
      }, wait: 3200 },
      { line: wbAt('# レベル 3', '- 見積もりと割り当て'), say: 'レベル 3 には<b>ワークパッケージ</b>が入ります：時間単位で見積もれて、1 人の担当者に任せられる大きさです。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv'); wbL2(a, true); wbPk(a, 0); wbMarks(a, false); wbFlags(a, '');
      }, wait: 3200 },
      { line: wbAt('- 8/80 ルール'), say: '<b>予約エンジン</b>は ' + WB_ENG + ' 時間で、8/80 の上限を超えています。「カレンダーと枠」と「予約フォーム」に分割します。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv pmg-a-wb-880'); wbL2(a, true); wbMarks(a, false);
        wbPk(a, 0); wbFlags(a, 'eng'); a.flash('pmg-a-wb-k-eng', 'shake');
        a.later(1400, function () { wbPk(a, 1); wbFlags(a, ''); });
      }, wait: 3800 },
      { line: wbAt('# 100% ルール', '- 子要素の合計', '- 漏れなく'), say: '<b>100% ルール</b>：子要素を合計すると親のすべてになる必要があります。リリースには<b>スタッフ研修</b>が抜けていたので、追加しました。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv pmg-a-wb-100'); wbL2(a, true); wbMarks(a, true);
        wbPk(a, 1); wbFlags(a, '');
        a.later(1000, function () { wbPk(a, 2); wbFlags(a, 'trn'); a.flash('pmg-a-wb-sum3'); });
      }, wait: 3800 },
      { line: wbAt('# プロジェクトマネジメント'), say: '計画、状況報告、会議も立派な仕事です：<b>' + wbHours(2, 4) + ' 時間</b>、全体の ' + WB_PM_PCT + '% です。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-lv pmg-a-wb-pm'); wbL2(a, true); wbMarks(a, true); wbPk(a, 2); wbFlags(a, 'pm');
      }, wait: 3400 },
      { line: wbAt('# WBS 辞書', '- 各パッケージ'), say: '<b>WBS 辞書</b>は、各パッケージの意味を記述します：スコープ、担当者、工数、そして何をもって完了とするかです。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-dic'); wbL2(a, true); wbMarks(a, true); wbPk(a, 2); wbFlags(a, '');
        a.add('pmg-a-wb-k-mig', 'glow');
      }, wait: 3600 },
      { line: wbAt('# 次へ：'), say: 'これでスコープが揃いました：<b>' + wbTotal(2) + ' 時間</b>、 ' + WB_NPK + ' パッケージ。見積もりとスケジュール作成に進めます。', run: function (a) {
        paint(a, WB_ALL, 'pmg-a-wb-next pmg-a-wb-lv'); a.rm('pmg-a-wb-k-mig', 'glow'); wbL2(a, true); wbMarks(a, true); wbPk(a, 2); wbFlags(a, '');
        a.later(700, function () { a.show('pmg-a-wb-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Estimating: three-point and PERT ======================= */
  var esCode = [
    '# 三点見積もり',
    '- 数字か図を 1 つだけ示すと、リスクが隠れる',
    '- 3 つの値を聞く：楽観値（O）、',
    '  most likely（最頻値 M）、悲観値（P）',
    '',
    '# 三角分布の平均：(O + M + P) / 3',
    '# PERT 平均：(O + 4M + P) / 6',
    '- 最頻値の重みを大きくする',
    '# ばらつき：σ ≈ (P − O) / 6',
    '',
    '# パス上のタスクを足し合わせる',
    '- 平均はそのまま足す',
    '- 分散（σ²）を足す。σ ではない',
    '# 信頼度（ほぼ正規分布として）',
    '- 平均 + 1σ ≈ 84% · 平均 + 2σ ≈ 98%',
    '',
    '# 良い習慣',
    '- 作業する人と一緒に見積もる',
    '- 書き出す：自分の前提条件',
    '- 再見積もり：わかってきたら見直す',
    '- （ストーリーポイント：「開発手法」トラック）'
  ];
  var esAt = finder(esCode, 'estimation');
  /* three Build/Test packages, durations in working days */
  var ES = [['カレンダーと枠', 6, 8, 16], ['予約フォーム', 4, 6, 11], ['システムテスト', 5, 7, 15]];
  var pert = function (t) { return (t[1] + 4 * t[2] + t[3]) / 6; };
  var tri = function (t) { return (t[1] + t[2] + t[3]) / 3; };
  var sd = function (t) { return (t[3] - t[1]) / 6; };
  var ES_PERT = ES.map(pert), ES_SD = ES.map(sd);
  var ES_SUM = sum(ES_PERT), ES_M = sum(ES.map(function (t) { return t[2]; }));
  var ES_VAR = sum(ES_SD.map(function (s) { return s * s; })), ES_SDT = Math.sqrt(ES_VAR), ES_SDSUM = sum(ES_SD);
  var ES_P84 = ES_SUM + ES_SDT, ES_P98 = ES_SUM + 2 * ES_SDT;
  check(tri(ES[0]) === 10 && ES_PERT[0] === 9 && f1(ES_SD[0]) === '1.7', 'estimation task one');
  check(ES_PERT[1] === 6.5 && ES_PERT[2] === 8 && ES_SUM === 23.5 && ES_M === 21, 'estimation totals');
  check(f1(ES_VAR) === '6.9' && f1(ES_SDT) === '2.6' && f1(ES_SDSUM) === '4.5' && f1(ES_P84) === '26.1' && f1(ES_P98) === '28.8', 'estimation spread');
  /* number line: x = 20 + day * 22 inside the line item */
  var ESX = function (d) { return 20 + d * 22; };
  var T0 = ES[0];
  var ES_LO = ES_PERT[0] - ES_SD[0], ES_HI = ES_PERT[0] + ES_SD[0];
  var esMark = function (id, d, lab, cls, below) {
    return '<div class="pmg-a-mk ' + cls + (below ? ' pmg-a-mk-b' + below : '') + ' hidden" id="' + id + '" style="left:' + ESX(d) + 'px"><i></i><span>' + lab + '</span></div>';
  };
  var ES_ALL = ['pmg-a-es-mo', 'pmg-a-es-mm', 'pmg-a-es-mp', 'pmg-a-es-mt', 'pmg-a-es-mpe', 'pmg-a-es-band', 'pmg-a-es-one',
    'pmg-a-es-three', 'pmg-a-es-ftri', 'pmg-a-es-fpert', 'pmg-a-es-fsd', 'pmg-a-es-tbl', 'pmg-a-es-add', 'pmg-a-es-var', 'pmg-a-es-conf',
    'pmg-a-es-hab', 'pmg-a-es-moral'];
  var ES_LINE = 'pmg-a-es-mo pmg-a-es-mm pmg-a-es-mp';
  var esCols = function (a, n) {
    /* n = 0: O/M/P only · 1: + PERT · 2: + sigma */
    var pc = ES.map(function (_, k) { return 'pmg-a-es-pe' + k; }).concat(['pmg-a-es-pet', 'pmg-a-es-ph', 'pmg-a-es-mt2']);
    var sc = ES.map(function (_, k) { return 'pmg-a-es-sd' + k; }).concat(['pmg-a-es-sdt', 'pmg-a-es-sh']);
    if (n >= 1) a.show(pc); else a.hide(pc);
    if (n >= 2) a.show(sc); else a.hide(sc);
  };

  S.push({
    level: 'core', id: 'estimation', title: '見積もり（三点見積もり、PERT）', pillar: '見積もり', file: 'estimates.md',
    tag: '1 つではなく<b>3 つの数字</b>を聞きます。PERT 見積もりとそのばらつきで、当て推量を約束できる幅に変えます。',
    code: esCode.join('\n'),
    html: svg('') +
      I('pmg-a-es-line', 20, 48, '<span class="region-l">' + T0[0] + ' · 日数</span>' +
        '<div class="pmg-a-axis"></div>' +
        '<div class="pmg-a-band hidden" id="pmg-a-es-band" style="left:' + ESX(ES_LO) + 'px;width:' + (ESX(ES_HI) - ESX(ES_LO)) + 'px"></div>' +
        range(11).map(function (k) { return '<div class="pmg-a-tick" style="left:' + ESX(k * 2) + 'px">' + (k * 2) + '</div>'; }).join('') +
        esMark('pmg-a-es-mo', T0[1], 'O ' + T0[1], 'green') + esMark('pmg-a-es-mm', T0[2], 'M ' + T0[2], 'blue') + esMark('pmg-a-es-mp', T0[3], 'P ' + T0[3], 'red') +
        esMark('pmg-a-es-mpe', ES_PERT[0], 'PERT ' + f1(ES_PERT[0]), 'purple', 1) + esMark('pmg-a-es-mt', tri(T0), '三角分布 ' + f1(tri(T0)), 'amber', 2),
        { w: 480, h: 150, cls: 'region' }) +
      I('pmg-a-es-tbl', 20, 214, '<table class="pmg-a-tbl"><tr><th>パッケージ（日）</th><th>O</th><th>M</th><th>P</th>' +
        '<th class="pmg-a-pc"><span class="hidden" id="pmg-a-es-ph">PERT</span></th><th class="pmg-a-sc"><span class="hidden" id="pmg-a-es-sh">σ</span></th></tr>' +
        ES.map(function (t, k) {
          return '<tr><td>' + t[0] + '</td><td>' + t[1] + '</td><td>' + t[2] + '</td><td>' + t[3] + '</td>' +
            '<td class="pmg-a-pc"><span class="hidden" id="pmg-a-es-pe' + k + '">' + f1(ES_PERT[k]) + '</span></td>' +
            '<td class="pmg-a-sc"><span class="hidden" id="pmg-a-es-sd' + k + '">' + f1(ES_SD[k]) + '</span></td></tr>';
        }).join('') +
        '<tr class="pmg-a-tot"><td>パス合計</td><td></td><td><span class="hidden" id="pmg-a-es-mt2">' + ES_M + '</span></td><td></td>' +
        '<td class="pmg-a-pc"><span class="hidden" id="pmg-a-es-pet">' + f1(ES_SUM) + '</span></td>' +
        '<td class="pmg-a-sc"><span class="hidden" id="pmg-a-es-sdt">' + f1(ES_SDT) + '</span></td></tr></table>', { w: 480, cls: 'card gray hidden' }) +
      I('pmg-a-es-one', 520, 48, '<div class="hd">1 つの数字</div>' +
        '<div class="pmg-a-quote">Ben：「カレンダーと枠ですか？ <b>' + T0[2] + ' 日</b>です」</div>' +
        '<div class="pmg-a-note">それは最良の場合？ 普通の場合？ 決済カレンダー API の習得に手間取ったら？</div>', { w: 260, cls: 'card gray hidden' }) +
      I('pmg-a-es-three', 520, 48, '<div class="hd">3 つの値</div>' +
        '<div class="pmg-a-kv green"><i>O · 楽観値</i><b>' + T0[1] + ' 日</b></div>' +
        '<div class="pmg-a-kv blue"><i>M · 最頻値</i><b>' + T0[2] + ' 日</b></div>' +
        '<div class="pmg-a-kv red"><i>P · 悲観値</i><b>' + T0[3] + ' 日</b></div>' +
        '<div class="pmg-a-note">P は M から遠く離れています。たいていそうであるように、遅れる側の裾が長いのです。</div>', { w: 260, cls: 'card blue hidden' }) +
      I('pmg-a-es-ftri', 520, 48, '<div class="hd">三角分布の平均</div>' +
        '<div class="pmg-a-calc">(' + T0[1] + ' + ' + T0[2] + ' + ' + T0[3] + ') / 3</div>' +
        '<div class="pmg-a-big amber"><b>' + f1(tri(T0)) + '</b><small>日</small></div>' +
        '<div class="pmg-a-note">3 つの値を同じ重みで数えます。</div>', { w: 260, cls: 'card amber hidden' }) +
      I('pmg-a-es-fpert', 520, 48, '<div class="hd">PERT 平均</div>' +
        '<div class="pmg-a-calc">(' + T0[1] + ' + 4×' + T0[2] + ' + ' + T0[3] + ') / 6</div>' +
        '<div class="pmg-a-big purple"><b>' + f1(ES_PERT[0]) + '</b><small>日</small></div>' +
        '<div class="pmg-a-note">最頻値を 4 倍の重みで数えます。それでも M より上になるのは、リスクが遅れる側にあるからです。</div>', { w: 260, cls: 'card purple hidden' }) +
      I('pmg-a-es-fsd', 520, 48, '<div class="hd">ばらつき（標準偏差）</div>' +
        '<div class="pmg-a-calc">σ ≈ (' + T0[3] + ' − ' + T0[1] + ') / 6</div>' +
        '<div class="pmg-a-big purple"><b>' + f1(ES_SD[0]) + '</b><small>日</small></div>' +
        '<div class="pmg-a-note">網掛けの帯は ' + f1(ES_LO) + ' 〜 ' + f1(ES_HI) + ' 日：平均 ± 1σ。</div>', { w: 260, cls: 'card purple hidden' }) +
      I('pmg-a-es-add', 520, 48, '<div class="hd">パスを合計する</div>' +
        '<div class="pmg-a-kv"><i>M の合計</i><b>' + ES_M + ' 日</b></div>' +
        '<div class="pmg-a-kv purple"><i>PERT の合計</i><b>' + f1(ES_SUM) + ' 日</b></div>' +
        '<div class="pmg-a-note">「最頻値」で組んだ計画は、作業を始める前から ' + f1(ES_SUM - ES_M) + ' 日足りません。</div>', { w: 260, cls: 'card purple hidden' }) +
      I('pmg-a-es-var', 520, 48, '<div class="hd">パスのばらつき</div>' +
        '<div class="pmg-a-kv red"><i>✗ σ を足す</i><b>' + ES_SD.map(f1).join(' + ') + ' = ' + f1(ES_SDSUM) + '</b></div>' +
        '<div class="pmg-a-kv green"><i>✓ σ² を足す</i><b>√' + f1(ES_VAR) + ' = ' + f1(ES_SDT) + '</b></div>' +
        '<div class="pmg-a-note">早く終わるタスクも遅れるタスクもあり、一部が打ち消し合います。</div>', { w: 260, cls: 'card green hidden' }) +
      I('pmg-a-es-conf', 520, 48, '<div class="hd">幅で約束する</div>' +
        [['50%', ES_SUM, 'gray'], ['84%', ES_P84, 'blue'], ['98%', ES_P98, 'green']].map(function (c, k) {
          return '<div class="pmg-a-cf ' + c[2] + '"><i>' + c[0] + '</i><span class="pmg-a-track"><b id="pmg-a-es-cb' + k + '" style="width:0"></b></span><em>' + f1(c[1]) + ' d</em></div>';
        }).join('') +
        '<div class="pmg-a-note">「約 24 日。信頼度 84% なら 26 日」。あくまで目安です。実際のタスクは完全な正規分布ではありません。</div>', { w: 260, cls: 'card blue hidden' }) +
      I('pmg-a-es-hab', 520, 48, '<div class="hd">良い習慣</div>' +
        '<div class="pmg-a-step"><i>1</i><span>実際に作業する人に聞く</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span>数字の横に前提条件を書く</span></div>' +
        '<div class="pmg-a-step"><i>3</i><span>わかってきたら再見積もり：初期の幅は広い</span></div>' +
        '<div class="pmg-a-note">ストーリーポイントとベロシティは「開発手法」トラックで扱います。</div>', { w: 260, cls: 'card green hidden' }) +
      moral('pmg-a-es-moral', '3 つの数字を入れて幅を出す。1 つの数字で約束しない'),
    steps: [
      { line: esAt('# 三点見積もり', '- 数字か図を 1 つ'), say: '「どれくらいかかる？」と聞かれて、Ben は <b>' + T0[2] + ' 日</b>と答えます。1 つの数字では、どれほど外れうるかが見えません。', run: function (a) {
        paint(a, ES_ALL, 'pmg-a-es-mm pmg-a-es-one'); esCols(a, 0);
      }, wait: 3200 },
      { line: esAt('- 3 つの値を聞く', '  most likely'), say: '<b>3 つ</b>の値を聞きます：楽観値 ' + T0[1] + '、最頻値 ' + T0[2] + '、悲観値 <b>' + T0[3] + '</b>。遅れる側のほうが長くなっています。', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-three'); esCols(a, 0);
        a.flash('pmg-a-es-mp');
      }, wait: 3400 },
      { line: esAt('# 三角分布の平均'), say: 'いちばん単純な平均が<b>三角分布の平均</b>です：(' + T0[1] + ' + ' + T0[2] + ' + ' + T0[3] + ') / 3 = <b>' + f1(tri(T0)) + '</b> 日です。', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mt pmg-a-es-ftri'); esCols(a, 0);
      }, wait: 3400 },
      { line: esAt('# PERT 平均', '- 最頻値の'), say: '<b>PERT</b> は最頻値に 4 倍の重みを付けます：<b>' + f1(ES_PERT[0]) + '</b> 日です。', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mt pmg-a-es-mpe pmg-a-es-fpert'); esCols(a, 0);
      }, wait: 3400 },
      { line: esAt('# ばらつき'), say: 'ばらつき：σ ≈ (P − O) / 6 = <b>' + f1(ES_SD[0]) + '</b> 日です。ばらつきが大きい = リスクの高いタスクです。', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-fsd'); esCols(a, 0);
      }, wait: 3400 },
      { line: esAt('# パス上のタスク', '- 平均はそのまま足す'), say: '3 つのパッケージが直列に並びます：PERT 平均の合計は <b>' + f1(ES_SUM) + '</b> 日です。「最頻値」を足すと、わずか ' + ES_M + '.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-add'); esCols(a, 1);
      }, wait: 3800 },
      { line: esAt('- 分散'), say: 'パスのばらつきは、<b>分散</b>を足してから平方根を取ります：<b>' + f1(ES_SDT) + '</b> 日です。σ をそのまま足すと ' + f1(ES_SDSUM) + '.', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-var'); esCols(a, 2);
      }, wait: 3800 },
      { line: esAt('# 信頼度', '- 平均 + 1σ'), say: 'これで幅を示せます：<b>' + f1(ES_SUM) + '</b> 日は五分五分、<b>' + f1(ES_P84) + '</b> なら約 84% 安全、 ' + f1(ES_P98) + ' なら約 98% です。', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-conf'); esCols(a, 2);
        [ES_SUM, ES_P84, ES_P98].forEach(function (v, k) { a.css('pmg-a-es-cb' + k, 'width', '0'); });
        a.later(300, function () { [ES_SUM, ES_P84, ES_P98].forEach(function (v, k) { a.css('pmg-a-es-cb' + k, 'width', Math.round(v / 30 * 100) + '%'); }); });
      }, wait: 4000 },
      { line: esAt('# 良い習慣', '- 作業する人と', '- 書き出す', '- 再見積もり'), say: '実際に作業する人と<b>一緒に</b>見積もり、前提条件を書き出し、わかってきたら再見積もりします。', run: function (a) {
        paint(a, ES_ALL, ES_LINE + ' pmg-a-es-mpe pmg-a-es-band pmg-a-es-tbl pmg-a-es-hab'); esCols(a, 2);
        a.later(700, function () { a.show('pmg-a-es-moral'); });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'project-basics': {
      facts: [
        ['プロジェクト', '独自の製品、サービス、または結果を生み出すための有期的な取り組み（PMI の一般的な定義）'],
        ['三大制約', 'スコープ・時間・コスト。多くの人は中心に品質を描き、最近のガイドではリスク・資源・ベネフィットも加えます'],
        ['プロセス群', '立ち上げ、計画、実行、監視・コントロール、終結'],
        ['憲章', 'プロジェクトを正式に承認し、スポンサーと PM を指名する短い文書'],
        ['スポンサー', 'プロジェクトに資金を出し、ビジネスケースを持ち、大きなトレードオフを決める人']
      ],
      pitfalls: [
        '継続的な仕事を終わりのないプロジェクトとして扱い、いつまでも終結しない。',
        '新しいスコープを、時間やコストへの影響を示さずに受け入れる。',
        '誰も憲章に署名せず、スポンサーも決まらないうちに作業を始める。',
        '成功を「納期どおり・予算どおり」だけで定義し、ビジネス上の成果がない。',
        '黙ってテストを削って期日を守る。'
      ],
      uses: [
        'ある仕事にそもそもプロジェクトマネジメントが必要かを判断する。',
        'スコープ変更で期日や予算が動く理由をスポンサーに説明する。',
        'キックオフで 1 ページの憲章を書く。'
      ],
      interview: [
        { q: 'プロジェクトと定常業務の違いは何ですか？', a: 'プロジェクトは<b>有期的で独自</b>です：開始と終了があり、新しいものを生み出します。定常業務は継続的に繰り返されます。プロジェクトは最後に成果を定常業務へ引き渡すことがよくあります。' },
        { q: 'スポンサーがスコープを追加しましたが、期日は固定です。どうしますか？', a: '数字でトレードオフを示します：スコープを増やすには<b>時間かコスト</b>が増えるか、ほかのスコープを外す必要があります。選択肢（価値の低い機能を削る、人を増やす、期日を動かす）を示し、スポンサーに選んでもらいます。品質を黙って削ってはいけません。' }
      ]
    },
    'wbs': {
      facts: [
        ['WBS', 'プロジェクトのすべての成果物を、全体からワークパッケージまで階層で表したもの'],
        ['ワークパッケージ', '最下位のレベル：見積もれて、1 人の担当者に割り当てて追跡できる大きさ'],
        ['100% ルール', '各レベルは親の作業をすべて含む。漏れなく、余分なく'],
        ['8/80 ルール', 'よく使われる目安：1 つのワークパッケージの工数は 8〜80 時間'],
        ['WBS 辞書', '各パッケージを記述する表：スコープ、担当者、工数、受け入れ基準']
      ],
      pitfalls: [
        '成果物（名詞）ではなく活動（動詞）を並べる。',
        'プロジェクトマネジメント、研修、ドキュメント、データ移行を忘れる。',
        'ワークパッケージが大きすぎて、何週間も進捗が見えない。',
        '細かくしすぎて、WBS の維持が作業そのものより大変になる。',
        '作業をよく知る人と一緒にではなく、1 人で WBS を作る。'
      ],
      uses: [
        '見積もりとスケジュールより前の、計画の最初のステップ。',
        '顧客とチームが共有するスコープの全体像。',
        'コスト見積もりの土台、そして何も忘れていないかの確認。'
      ],
      interview: [
        { q: 'WBS が完全だとどうやってわかりますか？', a: 'すべてのレベルで<b>100% ルール</b>を当てはめます：子要素を合計すると親のすべてになるか？ チームや顧客と一緒に見直し、過去のプロジェクトやチェックリストと比べ、プロジェクトマネジメント、研修、移行といった「見えない」作業がないか確認します。' },
        { q: 'ワークパッケージはどのくらい小さくすべきですか？', a: '確実に見積もれて、1 人の担当者に任せられ、進捗が見える大きさです。目安は<b>8〜80 時間</b>、または報告周期 1 回分以内です。' }
      ]
    },
    'estimation': {
      facts: [
        ['三点見積もり', '楽観値（O）、最頻値（M）、悲観値（P）の 3 つの見積もり'],
        ['三角分布の平均', '(O + M + P) / 3'],
        ['PERT（ベータ分布）平均', '(O + 4M + P) / 6、σ ≈ (P − O) / 6'],
        ['パスの合計', '平均は足し合わせる。分散（σ²）も足し合わせるので、パスの σ は合計の平方根'],
        ['確信度', 'ほぼ正規分布の合計なら、平均 + 1σ ≈ 84%、平均 + 2σ ≈ 98%']
      ],
      pitfalls: [
        '数字を 1 つだけ出し、それを約束として扱う。',
        '「最頻値」を合計して、それを計画と呼ぶ。',
        '分散ではなく標準偏差を足す。',
        '作業する人ではなくマネージャーが見積もる。',
        '最初の数週間で実際のペースがわかっても、再見積もりしない。'
      ],
      uses: [
        'リスクの高いワークパッケージや新しいワークパッケージの見積もり。',
        '信頼度を明示した期日の設定（例：「26 日までに 84% の確度」）。',
        'クリティカルパスのばらつきからスケジュール予備を見積もる。'
      ],
      interview: [
        { q: 'PERT 平均が最頻値より大きくなりやすいのはなぜですか？', a: 'タスクの所要時間は<b>偏っている</b>からです：予想よりずっと悪くなることはあっても、良くなるのは少しだけです。P は O よりも M から遠いため、加重平均は遅れる側にずれます。' },
        { q: '直列に並ぶタスクの見積もりはどう組み合わせますか？', a: '平均を足します。ばらつきは<b>分散</b>を足してから平方根を取ります。独立したタスクは一部が打ち消し合うので、全体のばらつきは σ の単純合計より小さくなります。' }
      ]
    }
  });
})();

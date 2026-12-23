/* Product Management track — Real world lessons (level 'pro'), builder B:
 * 1. launching a feature (tier, success criteria, readiness, rollout, day-7 and day-30 reviews),
 * 2. the feature-request flood (one inbox, problems not features, weigh, decide, close the loop),
 * 3. a product strategy on one page (diagnosis, who, how we win, bets, non-goals, metrics).
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and every moving item is
 * placed explicitly), so a deep link or fast-forward lands on the same picture as playback.
 * Numbers are computed from the fixed data next to each lesson, with checks that throw if they drift.
 * The product (PlanPal), people, customers and all figures are fictional.
 * CSS: realworld.css + the shared pieces in advanced.css (every class and id prefixed prm-b-). */
(function () {
  'use strict';
  var P = 'prm-b-';
  var TONES = 'gray blue green red amber purple';
  var pid = function (s) {
    return [].concat(s).join(' ').trim().split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' ');
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var txt = function (a, id, h) { a.text(pid(id), h); };
  var tone = function (a, id, t) { a.rm(pid(id), TONES); if (t) a.add(pid(id), t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (name, lines) {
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
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(pid(off));
    if (on.trim()) a.show(pid(on));
  };
  var FIG = '<svg class="prm-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="prm-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="prm-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="prm-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="prm-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="prm-b-mo prm-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="prm-b-mo prm-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="prm-b-mo prm-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, c) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'prm-b-fig ' + (c || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(pid(id), 'prm-b-hap prm-b-sad'); if (m) a.add(pid(id), 'prm-b-' + m); };
  var bub = function (id, x, y, w, tail, c) { return I(id, x, y, '', { w: w, cls: 'prm-b-bub prm-b-' + tail + ' ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Case: launching a feature ======================= */
  var lnCode = [
    '# ローンチはデプロイではない',
    'コードのリリース + 周知 + サポート体制',
    '',
    '# ローンチティアを選ぶ',
    'ティア 1 大 · ティア 2 中 · ティア 3 控えめ',
    '- リーチ、戦略的価値、リスクを採点する',
    '',
    '# 成功基準はローンチ前に',
    '- 利用率：30 日でアクティブチームの 20%',
    '- ガードレール：1,000 チームあたりのサポートチケット',
    '',
    '# 準備状況を部門ごとに',
    '開発 · サポート · マーケティング · 営業 · 法務',
    '- 赤が 1 つでも → 直すか、日付を動かす',
    '',
    '# 段階的にロールアウトする',
    'ベータ → 10% → 50% → 100%、ゲート付き',
    '',
    '# ローンチ当日',
    '- リリースノート、アプリ内ヒント、セグメント別メール',
    '- チャネルは 1 つ：問題はここへ。担当者が待機',
    '',
    '# 7 日目と 30 日目にレビュー',
    '- 基準と比較してから決める',
    '- 短いローンチ振り返りを書く'
  ];
  var lnAt = finder('pd-launch', lnCode);
  var LN_SCORE = [['リーチ · 影響を受ける顧客', 2], ['戦略的価値', 3], ['リスク · 習慣の変化', 1]];
  var LN_TOT = sum(LN_SCORE.map(function (s) { return s[1]; }));
  var LN_TIERS = [['ティア 1', 7, 'プレス、全員へのメール、営業研修、ウェビナー', 'red'], ['ティア 2', 5, 'アプリ内ヒント、セグメント別メール、ブログ記事', 'amber'], ['ティア 3', 3, 'リリースノートのみ', 'gray']];
  var LN_TIER = LN_TIERS.findIndex(function (t) { return LN_TOT >= t[1]; });
  if (LN_TOT !== 6 || LN_TIER !== 1) throw new Error('pd-launch: tier');
  var LN_READY = [
    ['エンジニアリング', 'Jordan', 'フラグ、監視、ロールバック計画', 'green'],
    ['支援', 'Sam', 'ヘルプ記事、定型返信、研修', 'red'],
    ['マーケティング', 'Rio', 'リリースノート、アプリ内ヒント、メール', 'green'],
    ['営業', 'Ava', '1 枚資料、デモ台本', 'amber'],
    ['プライバシーと法務', 'Mina', '新たな個人データなし（確認済み）', 'green']
  ];
  var lnCount = function (t) { return LN_READY.filter(function (r) { return r[3] === t; }).length; };
  if (lnCount('green') !== 3 || lnCount('amber') !== 1 || lnCount('red') !== 1) throw new Error('pd-launch: readiness');
  var LN_ROLL = [['ベータ', '20 社', '1 週間', '致命的なバグなし'], ['10%', 'のチーム', '3 日', 'エラー < 1%'], ['50%', 'のチーム', '3 日', 'チケット ≤ 5 / 1,000'], ['100%', '全員', 'ローンチ日', '告知を配信']];
  /* day 7: adoption so far, the straight-line pace needed for 20% by day 30, tickets per 1k teams */
  var LN_TARGET = 20, LN_D7 = 9.0, LN_PACE = Math.round(10 * LN_TARGET * 7 / 30) / 10, LN_TK7 = 6.1, LN_TK_MAX = 5;
  if (LN_PACE !== 4.7 || !(LN_D7 >= LN_PACE) || !(LN_TK7 > LN_TK_MAX)) throw new Error('pd-launch: day 7');
  /* day 30: [metric, value, target, higher is better] */
  var LN_D30 = [['利用率 · 使っているアクティブチーム', 22, 20, 1, '%'], ['3 サイクル後も利用中', 64, 60, 1, '%'], ['サポートチケット / 1,000 チーム', 3.2, 5, 0, ''], ['エラー率', 0.3, 1, 0, '%']];
  var LN_OK = LN_D30.map(function (r) { return r[3] ? r[1] >= r[2] : r[1] <= r[2]; });
  if (!LN_OK.every(Boolean)) throw new Error('pd-launch: day 30');

  var LN_PEOPLE = [['mina', 'Mina', 'プロダクトマネージャー', 'blue'], ['jordan', 'Jordan', 'エンジニアリング', 'green'], ['sam', 'Sam', 'サポート', 'amber'], ['rio', 'Rio', 'マーケティング', 'purple']];
  var LN_FX = [90, 270, 450, 630];
  var lnFigs = 'r1-mina r1-jordan r1-sam r1-rio';
  var lnPlace = function (a, xs) { LN_PEOPLE.forEach(function (p, k) { a.move(pid('r1-' + p[0]), xs[k], 268); }); };
  var lnRoll = function (n) {
    return '<div class="hd">ロールアウト · フィーチャーフラグがゲートを段階的に開く</div><div class="prm-b-roll">' + LN_ROLL.map(function (r, k) {
      return '<div class="prm-b-stage ' + (k < n ? 'prm-b-done green' : k === n ? 'prm-b-now blue' : 'gray') + '"><b>' + r[0] + '</b>' + r[1] + '<em>' + r[2] + '</em><em>ゲート： ' + r[3] + '</em></div>';
    }).join('') + '</div>';
  };
  var LN_ALL = ['r1-hd', 'r1-feat', 'r1-t1', 'r1-score', 'r1-tiers', 'r1-crit', 'r1-ready', 'r1-move', 'r1-roll', 'r1-rn', 'r1-comms', 'r1-b', 'r1-d7', 'r1-d30', 'r1-sum', 'r1-moral',
    'r1-mina', 'r1-jordan', 'r1-sam', 'r1-rio'];
  S.push({
    level: 'pro', id: 'pd-launch', title: 'ケース：機能をローンチする', pillar: '公開', file: 'launch-plan.md',
    tag: 'PlanPal が<b>定期計画</b>をローンチします：ティアを選び、成功基準を決め、準備状況を確認し、段階的にロールアウトし、7 日目と 30 日目に<b>レビュー</b>します。',
    code: lnCode.join('\n'),
    html: I('r1-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip blue hidden' }) +
      I('r1-feat', 200, 64, '<div class="prm-b-k">新機能</div><div class="prm-b-big">🔁 定期計画</div><div class="prm-b-sub">計画を毎週または毎月繰り返す · コードはマージ済み、フィーチャーフラグの裏に</div>', { w: 400, h: 108, cls: 'card blue prm-b-feat hidden' }) +
      I('r1-t1', 200, 186, 'デプロイ ≠ ローンチ：誰が知っていて、誰が手助けできる？', { w: 400, cls: 'prm-b-tag amber hidden' }) +
      LN_PEOPLE.map(function (p, k) { return fig('r1-' + p[0], LN_FX[k], 268, p[1], p[2], p[3]); }).join('') +
      I('r1-score', 40, 66, '<div class="hd">ローンチティアのスコア · 1（低）〜 3（高）</div><table class="prm-b-tbl">' +
        LN_SCORE.map(function (s) { return '<tr><td>' + s[0] + '</td><td class="prm-b-n">' + s[1] + ' / 3</td></tr>'; }).join('') +
        '<tr class="prm-b-tot"><td>合計</td><td class="prm-b-n">' + LN_TOT + ' / 9</td></tr></table>' +
        '<div class="prm-b-li amber" style="margin-top:10px">→ <b>' + LN_TIERS[LN_TIER][0] + '</b>：中規模のローンチ。プレス発表ではない</div>', { w: 420, cls: 'card gray hidden' }) +
      I('r1-tiers', 490, 66, '<div class="hd">ティア</div>' + LN_TIERS.map(function (t, k) {
        return '<div class="prm-b-li ' + (k === LN_TIER ? 'prm-b-warn' : '') + '"><b>' + t[0] + '</b> (スコア ≥ ' + t[1] + ')<br><small>' + t[2] + '</small></div>';
      }).join(''), { w: 270, cls: 'card gray hidden' }) +
      I('r1-crit', 110, 66, '<div class="hd">成功基準 · ローンチ前に記述</div>' +
        '<div class="prm-b-li blue"><b>利用率：</b>30 日以内にアクティブチームの 20% 以上が定期計画を作成</div>' +
        '<div class="prm-b-li blue"><b>価値：</b>そのチームの 60% 以上が 3 サイクル後も利用</div>' +
        '<div class="prm-b-li prm-b-warn"><b>ガードレール：</b>サポートチケットがアクティブチーム 1,000 あたり 5 件以下</div>' +
        '<div class="prm-b-li prm-b-warn"><b>ガードレール：</b>エラー率 1% 未満</div>' +
        '<div class="prm-b-fict" style="margin-top:6px">目標値は架空</div>', { w: 580, cls: 'card blue hidden' }) +
      I('r1-ready', 40, 62, '<div class="hd">準備状況レビュー · ローンチ 1 週間前</div><table class="prm-b-tbl"><tr><th>部門</th><th>担当者</th><th>「準備完了」の条件</th><th>状況</th></tr>' +
        LN_READY.map(function (r) {
          return '<tr class="' + (r[3] === 'red' ? 'prm-b-bad' : '') + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><span class="prm-b-dot ' + r[3] + '"></span>' +
            (r[3] === 'green' ? '準備完了' : r[3] === 'amber' ? '金曜' : '未研修') + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card gray hidden' }) +
      I('r1-move', 60, 300, '赤が 1 つ → ローンチを火曜から木曜に延期。Sam のチームは 1 時間の研修を受ける', { w: 680, cls: 'prm-b-tag red hidden' }) +
      I('r1-roll', 40, 70, '', { w: 720, cls: 'card gray hidden' }) +
      I('r1-rn', 120, 272, '各ゲートは、フラグをさらに開く前にダッシュボードで確認する', { w: 560, cls: 'prm-b-tag gray hidden' }) +
      I('r1-comms', 30, 62, '<div class="hd">ローンチ当日（ティア 2）</div>' +
        '<div class="prm-b-li purple">📝 リリースノート + 短いブログ記事</div>' +
        '<div class="prm-b-li purple">💡 計画画面のアプリ内ヒント</div>' +
        '<div class="prm-b-li purple">✉️ 毎週計画を立てる 1,900 チームにメール</div>' +
        '<div class="prm-b-li amber">📚 ヘルプ記事を公開、定型返信を準備済み</div>' +
        '<div class="prm-b-li blue">💬 #launch チャネルを 1 つ、Jordan が待機</div>', { w: 420, cls: 'card gray hidden' }) +
      bub('r1-b', 400, 170, 300, 'br', 'amber') +
      I('r1-d7', 40, 62, '<div class="hd">7 日目のレビュー</div>' +
        '<div class="prm-b-hb green"><span>現在の利用率</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + LN_D7 * 4 + '%"></span></span><span class="prm-b-v">' + LN_D7.toFixed(1) + '%</span></div>' +
        '<div class="prm-b-hb gray"><span>20% に必要なペース</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + LN_PACE * 4 + '%"></span></span><span class="prm-b-v">' + LN_PACE + '%</span></div>' +
        '<div class="prm-b-hb red"><span>チケット / 1,000 チーム</span><span class="prm-b-tr"><span class="prm-b-fl" style="display:block;width:' + LN_TK7 * 10 + '%"></span></span><span class="prm-b-v">' + LN_TK7 + ' &gt; ' + LN_TK_MAX + '</span></div>' +
        '<div class="prm-b-li prm-b-no" style="margin-top:10px">チケットの最多理由：「繰り返しの計画が違う日に表示される」（タイムゾーン）</div>' +
        '<div class="prm-b-li prm-b-yes">9 日目に修正をリリース。定型返信を更新し、チケットは 3.0 に戻る</div>', { w: 720, cls: 'card gray hidden' }) +
      I('r1-d30', 40, 62, '<div class="hd">30 日目のレビュー</div><table class="prm-b-tbl"><tr><th>基準</th><th class="prm-b-n">結果</th><th class="prm-b-n">目標</th><th></th></tr>' +
        LN_D30.map(function (r, k) {
          return '<tr><td>' + r[0] + '</td><td class="prm-b-n">' + r[1] + r[4] + '</td><td class="prm-b-n">' + (r[3] ? '≥ ' : '≤ ') + r[2] + r[4] + '</td><td class="' + (LN_OK[k] ? 'prm-b-ok">✓' : 'prm-b-x">✗') + '</td></tr>';
        }).join('') + '</table>' +
        '<div class="prm-b-li green" style="margin-top:10px"><b>決定：</b>ローンチ完了。小さなフォローアップ 2 件をバックログへ。チームは次へ進む。</div>' +
        '<div class="prm-b-li"><b>振り返り：</b>準備状況レビューは続ける。次回はベータの前にサポートを研修する。</div>', { w: 720, cls: 'card green hidden' }) +
      I('r1-sum', 40, 196, '<span class="chip amber">ティア</span><span class="chip blue">基準を先に</span><span class="chip red">準備状況</span>' +
        '<span class="chip green">段階的ロールアウト</span><span class="chip purple">ローンチの告知</span><span class="chip gray">7 日目 · 30 日目</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      moral('r1-moral', 'ローンチ = リリース + 周知 + サポート + 測定'),
    steps: [
      { line: lnAt('# ローンチはデプロイではない', 'コードのリリース'), say: '定期計画は開発され、フラグの裏でマージされています。しかし<b>デプロイはローンチではありません</b>：顧客に知ってもらい、サポートが準備でき、誰かが測定しなければなりません。', run: function (a) {
        txt(a, 'r1-hd', '機能は完成…<b>ローンチ</b>はまだ');
        lnPlace(a, LN_FX); mood(a, 'r1-mina r1-jordan r1-sam r1-rio', null);
        paint(a, LN_ALL, 'r1-hd r1-feat r1-t1 ' + lnFigs);
      }, wait: 4000 },
      { line: lnAt('# ローンチティアを選ぶ', 'ティア 1 大', '- リーチ、戦略的価値'), say: 'すべての機能に大きなローンチが必要なわけではありません。リーチ、戦略的価値、リスクで手早く採点すると<b>ティア 2</b>：アプリ内ヒント、セグメント別メール、ブログ記事です。', run: function (a) {
        paint(a, LN_ALL, 'r1-score r1-tiers');
      }, wait: 4200 },
      { line: lnAt('# 成功基準', '- 利用率', '- ガードレール'), say: 'Mina はローンチ前に<b>成功基準</b>を書きます。そうすれば 30 日目のレビューは議論ではなく確認になります。', run: function (a) {
        paint(a, LN_ALL, 'r1-crit');
      }, wait: 4000 },
      { line: lnAt('# 準備状況', '開発 · サポート', '- 赤が 1 つでも'), say: '1 週間前に<b>準備状況レビュー</b>を行います：各部門に担当者がいて、「準備完了」の意味が明確です。サポートは赤です。まだ誰も研修を受けていません。', run: function (a) {
        paint(a, LN_ALL, 'r1-ready r1-move');
      }, wait: 4400 },
      { line: lnAt('# 段階的にロールアウトする', 'ベータ →'), say: '<b>段階的</b>にロールアウトします：ベータ顧客 20 社、次にチームの 10%、50%、100%。各段階はゲートを通過したときだけ開きます。', run: function (a) {
        txt(a, 'r1-roll', lnRoll(2));
        paint(a, LN_ALL, 'r1-roll r1-rn');
      }, wait: 4200 },
      { line: lnAt('# ローンチ当日', '- リリースノート', '- チャネルは 1 つ'), say: 'ローンチ当日：ティア 2 の告知が出され、すべての問題は担当者が待機する<b>1 つのチャネル</b>に集められます。', run: function (a) {
        txt(a, 'r1-b', '定型返信は準備できています。おかしなことがあれば #launch へ、Jordan をタグ付けします。 <small>— Sam（サポート）</small>');
        lnPlace(a, [90, 270, 640, 630]);
        mood(a, 'r1-sam', 'hap');
        paint(a, LN_ALL, 'r1-comms r1-b r1-sam');
      }, wait: 4200 },
      { line: lnAt('# 7 日目', '- 基準と比較'), say: '7 日目：利用率はペースを上回っていますが、チケットが<b>ガードレールを超えて</b>います。原因はタイムゾーンで、修正は 9 日目にリリースされます。', run: function (a) {
        lnPlace(a, LN_FX);
        paint(a, LN_ALL, 'r1-d7');
      }, wait: 4400 },
      { line: lnAt('- 基準と比較', '- 短いローンチ振り返り'), say: '30 日目：すべての基準を満たしました。Mina はローンチを<b>完了</b>し、フォローアップを 2 件記録して、短い振り返りを行います。', run: function (a) {
        paint(a, LN_ALL, 'r1-d30');
      }, wait: 4200 },
      { line: lnAt('# ローンチはデプロイではない', '# 7 日目'), say: '良いローンチはプロダクトのように計画します：適切な規模、まず基準、人の準備、慎重なロールアウト、そして誠実なレビュー。', run: function (a) {
        txt(a, 'r1-hd', '定期計画：<b>ローンチ完了</b>');
        lnPlace(a, LN_FX); mood(a, 'r1-mina r1-jordan r1-sam r1-rio', 'hap');
        paint(a, LN_ALL, 'r1-hd r1-feat r1-sum r1-moral ' + lnFigs);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Case: the feature-request flood ======================= */
  var rfCode = [
    '# 要望の洪水',
    '1 か月で 40 件の要望、あらゆる所から',
    '',
    '# 1. 受け口を 1 つに',
    '- 誰が、何を、なぜ、どの顧客かを記録する',
    '',
    '# 2. 機能ではなく課題を聞く',
    '「何をしようとしていたのですか？」',
    '',
    '# 3. 課題ごとにまとめる',
    '- 要望は多く、本当の課題は少ない',
    '',
    '# 4. 数えるだけでなく重み付けする',
    '- アカウント数、売上、戦略との適合',
    '',
    '# 5. 決める：now · next · later · no',
    '- 次に「now」を RICE などで並べる',
    '',
    '# 6. ループを閉じる',
    '- 何を選んだか周りに伝える（理由も）',
    '- リリースしたときにもう一度伝える',
    '',
    '# 落とし穴',
    '✗ 最も声の大きい人が勝つ',
    '✗ 1 社の顧客のために作る',
    '✗ 黙って去った人を忘れる'
  ];
  var rfAt = finder('pd-request-flood', rfCode);
  var RF_SRC = [['支援', 'amber'], ['営業', 'blue'], ['コミュニティ', 'green'], ['リーダー', 'purple']];
  /* themes: [name, requests by source (support, sales, community, leaders), accounts, MRR of asking accounts $, fit, decision] */
  var RF_TH = [
    ['週次の状況報告', [6, 4, 3, 1], 11, 2100, 'yes', 0],
    ['カレンダー同期', [5, 1, 2, 1], 8, 900, '一部', 2],
    ['管理者権限', [2, 5, 0, 1], 3, 6400, 'yes', 1],
    ['ダークモード', [3, 0, 2, 0], 5, 300, 'no', 3],
    ['単発の要望', [2, 2, 0, 0], 4, 500, '—', 3]
  ];
  var RF_N = RF_TH.map(function (t) { return sum(t[1]); });
  var RF_BYSRC = RF_SRC.map(function (s, k) { return sum(RF_TH.map(function (t) { return t[1][k]; })); });
  if (sum(RF_N) !== 40 || RF_N.join() !== '14,9,8,5,4' || RF_BYSRC.join() !== '18,12,7,3') throw new Error('pd-request-flood: request data');
  var rfTop = function (col) { var best = 0; RF_TH.forEach(function (t, k) { if (t[col] > RF_TH[best][col]) best = k; }); return best; };
  if (rfTop(3) !== 2) throw new Error('pd-request-flood: weigh data');
  /* chips: one per request, grouped by theme; arrival order is a fixed shuffle */
  var RF_C = [];
  RF_TH.forEach(function (t, ti) { t[1].forEach(function (n, si) { for (var j = 0; j < n; j++) RF_C.push({ t: ti, s: si }); }); });
  var RF_ORDER = (function () {
    var o = range(RF_C.length), seed = 7;
    for (var k = o.length - 1; k > 0; k--) { seed = (seed * 1103515245 + 12345) % 2147483648; var j = seed % (k + 1); var tmp = o[k]; o[k] = o[j]; o[j] = tmp; }
    return o;
  })();
  var RF_POS = RF_C.map(function () { return 0; });
  RF_ORDER.forEach(function (c, k) { RF_POS[c] = k; });
  var CW = 30, CH = 14;
  var rfScatter = function (k) {
    var p = RF_POS[k], col = p % 10, row = Math.floor(p / 10);
    return [52 + col * 72 + ((row * 37 + col * 13) % 30), 72 + row * 66 + ((col * 29 + row * 11) % 34)];
  };
  var rfInbox = function (k) { var p = RF_POS[k]; return [56 + (p % 8) * 44, 104 + Math.floor(p / 8) * 46]; };
  var RF_SLOT = (function () { var seen = RF_TH.map(function () { return 0; }); return RF_C.map(function (c) { return seen[c.t]++; }); })();
  var RF_BASE = 316;
  var rfCol = function (t) { return 52 + t * 146; };
  var rfCluster = function (k) { return [rfCol(RF_C[k].t) + 36, RF_BASE - (RF_SLOT[k] + 1) * (CH + 3)]; };
  var rfChips = function (a, where) {
    RF_C.forEach(function (c, k) { var p = where(k); a.move(pid('r2-c' + k), p[0], p[1]); });
  };
  var RF_CHIPS = keys('r2-c', RF_C.length);
  var RF_ALL = ['r2-hd', 'r2-leg', 'r2-inbox', 'r2-log', 'r2-mina', 'r2-ava', 'r2-b1', 'r2-b2', 'r2-prob', 'r2-weigh', 'r2-wn', 'r2-board',
    'r2-mail', 'r2-tr0', 'r2-tr1', 'r2-tr2', 'r2-sum', 'r2-moral'].concat(RF_CHIPS, keys('r2-l', RF_TH.length));
  var DEC = [['今', 'green'], ['Next', 'blue'], ['後で', 'amber'], ['No · 今はやらない', 'gray']];
  var DEC_WHY = [
    '要望 14 件、11 アカウント、戦略に合致。ディスカバリー完了',
    '大口 3 アカウント、MRR $6,400。まずインタビュー',
    '要望 9 件。まず現在の連携の利用状況を確認',
    'ダークモード：価値が低く 7 月に再検討 · 単発の要望：個別に返信'
  ];
  S.push({
    level: 'pro', id: 'pd-request-flood', title: 'ケース：機能要望の洪水', pillar: 'バックログ',
    file: 'requests.md',
    tag: '1 か月で 40 件の要望。<b>1 つの受け口</b>に集め、<b>課題</b>を掘り下げ、数えるだけでなく重み付けし、決めて<b>ループを閉じ</b>ます。',
    code: rfCode.join('\n'),
    html: I('r2-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip amber hidden' }) +
      I('r2-leg', 40, 350, RF_SRC.map(function (s, k) { return '<span class="chip ' + s[1] + '">' + s[0] + ' · ' + RF_BYSRC[k] + '</span>'; }).join(''), { w: 720, cls: 'prm-b-row hidden' }) +
      I('r2-inbox', 36, 64, '<span class="region-l">1 つの受け口 · 要望 40 件</span>', { w: 380, h: 272, cls: 'region hidden' }) +
      I('r2-log', 440, 64, '<div class="hd">要望 #17</div>' +
        '<div class="prm-b-li"><b>依頼者：</b>Ava（営業）</div>' +
        '<div class="prm-b-li"><b>顧客：</b>Northwind Studio · チームプラン · 12 メンバー</div>' +
        '<div class="prm-b-li"><b>要望：</b>「全計画の Excel エクスポート」</div>' +
        '<div class="prm-b-li prm-b-warn"><b>理由：</b>？ — まだ聞いていない</div>' +
        '<div class="prm-b-li"><b>日付 · リンク：</b>11 月 4 日 · 商談メモ</div>', { w: 330, cls: 'card blue hidden' }) +
      RF_C.map(function (c, k) { var p = rfScatter(k); return I('r2-c' + k, p[0], p[1], '', { w: CW, h: CH, cls: 'prm-b-req ' + RF_SRC[c.s][1] + ' hidden' }); }).join('') +
      RF_TH.map(function (t, k) {
        return I('r2-l' + k, rfCol(k) - 14, RF_BASE + 6, '<b>' + RF_N[k] + '</b>' + t[0], { w: 130, cls: 'prm-b-lab hidden' });
      }).join('') +
      fig('r2-ava', 120, 268, 'Ava', '営業', 'blue') +
      fig('r2-mina', 600, 268, 'Mina', 'プロダクトマネージャー', 'purple') +
      bub('r2-b1', 100, 170, 240, 'bl', 'blue') +
      bub('r2-b2', 360, 170, 296, 'br', 'purple') +
      I('r2-prob', 170, 70, '', { w: 460, cls: 'prm-b-tag green hidden' }) +
      I('r2-weigh', 40, 62, '<div class="hd">数えるだけでなく重み付けする · 戦略：10〜50 人のチームが計画と報告をできるよう支援</div><table class="prm-b-tbl"><tr><th>課題</th><th class="prm-b-n">要望数</th><th class="prm-b-n">アカウント</th><th class="prm-b-n">その MRR</th><th>戦略に合うか？</th></tr>' +
        RF_TH.map(function (t, k) {
          return '<tr class="' + (k === 2 ? 'prm-b-hi blue' : '') + '"><td>' + t[0] + '</td><td class="prm-b-n">' + RF_N[k] + '</td><td class="prm-b-n">' + t[2] + '</td><td class="prm-b-n">$' + fmt(t[3]) + '</td><td>' +
            (t[4] === 'yes' ? '<span class="prm-b-ok">✓ はい</span>' : t[4] === 'no' ? '<span class="prm-b-x">✗ いいえ</span>' : t[4]) + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card gray hidden' }) +
      I('r2-wn', 90, 312, '件数では状況レポートが首位。売上では権限が首位：3 アカウント、$6,400', { w: 620, cls: 'prm-b-tag blue hidden' }) +
      I('r2-board', 40, 62, '<div class="prm-b-board">' + DEC.map(function (d, k) {
        return '<div class="' + d[1] + '"><div class="hd">' + d[0] + '</div>' + RF_TH.map(function (t) {
          return t[5] === k ? '<div class="prm-b-li"><b>' + t[0] + '</b></div>' : '';
        }).join('') + '<div class="prm-b-li"><small>' + DEC_WHY[k] + '</small></div></div>';
      }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('r2-mail', 40, 62, '<div class="hd">ループを閉じる · Ava（と Northwind）への返信</div><div class="prm-b-mail">' +
        '<p>Ava さん、Northwind の要望を伝えてくれてありがとうございます。</p>' +
        '<p><b>似た要望 13 件</b>とまとめました：チームには週次の状況レポートが必要です。これは今四半期の <b>Now</b> 項目です。</p>' +
        '<p>Excel エクスポートにはならないかもしれません。Northwind に 30 分の通話に参加してもらい、レポートの試作版を試してもらえますか？</p>' +
        '<p>リリースしたらその日にお知らせします。— Mina</p></div>', { w: 420, cls: 'card green hidden' }) +
      I('r2-tr0', 40, 62, '<div class="hd">✗ 声の大きい人が勝つ</div><div class="prm-b-li">リーダーの要望も 1 つの入力です。他と同じように重み付けし、判断を説明しましょう。</div>', { w: 230, cls: 'card red hidden' }) +
      I('r2-tr1', 285, 62, '<div class="hd">✗ 1 社のための開発</div><div class="prm-b-li">大型案件でカスタム機能を求められても、共通の課題を解く場合にだけ作ります。</div>', { w: 230, cls: 'card red hidden' }) +
      I('r2-tr2', 530, 62, '<div class="hd">✗ 黙って去る人</div><div class="prm-b-li">解約した人は要望を送ってきません。退会アンケートや解約理由も読みましょう。</div>', { w: 230, cls: 'card red hidden' }) +
      I('r2-sum', 40, 250, '<span class="chip amber">1 つの受け口</span><span class="chip green">機能ではなく課題</span><span class="chip blue">まとめる</span>' +
        '<span class="chip purple">重み付け</span><span class="chip gray">決める</span><span class="chip green">ループを閉じる</span>', { w: 720, cls: 'prm-b-row hidden' }) +
      moral('r2-moral', '要望は課題の手がかりであって、やることリストではない'),
    steps: [
      { line: rfAt('# 要望の洪水', '40 件の要望'), say: '1 か月で PlanPal には<b>40 件の機能要望</b>が届きます。サポートチケット、営業の電話、コミュニティフォーラム、そしてリーダーから。どれも緊急に感じられます。', run: function (a) {
        txt(a, 'r2-hd', '要望 40 件 · どれも「緊急」');
        rfChips(a, rfScatter);
        paint(a, RF_ALL, 'r2-hd r2-leg ' + RF_CHIPS.join(' '));
      }, wait: 4000 },
      { line: rfAt('# 1. 受け口を 1 つに', '- 誰が、何を'), say: 'ステップ 1：すべての要望を<b>1 つの受け口</b>に入れ、同じ形式で記録します。誰が、どの顧客のために、なぜ求めたか。', run: function (a) {
        txt(a, 'r2-hd', '受け口も形式も 1 つ');
        rfChips(a, rfInbox);
        paint(a, RF_ALL, 'r2-hd r2-leg r2-inbox r2-log ' + RF_CHIPS.join(' '));
      }, wait: 4000 },
      { line: rfAt('# 2. 機能ではなく課題を', '「何をしようとしていた'), say: '要望とは、誰かが思い描いた<b>解決策</b>です。何をしようとしていたのか、その背後にある課題を聞きましょう。', run: function (a) {
        txt(a, 'r2-b1', 'Northwind が全計画の <b>Excel エクスポート</b>を必要としています。至急です！');
        txt(a, 'r2-b2', 'それで何をするのでしょう？ <small>「マネージャーが毎週月曜に状況レポートを手作業で作っていて、1 時間かかる。」</small>');
        txt(a, 'r2-prob', '課題：週次の状況報告に時間がかかりすぎる');
        mood(a, 'r2-mina r2-ava', 'hap');
        a.move(pid('r2-mina'), 600, 268); a.move(pid('r2-b2'), 360, 170); a.css(pid('r2-b2'), 'width', '296px');
        paint(a, RF_ALL, 'r2-ava r2-mina r2-b1 r2-b2 r2-prob');
      }, wait: 4400 },
      { line: rfAt('# 3. 課題ごとにまとめる', '- 要望は多く'), say: '言い回しではなく<b>課題</b>ごとにまとめます。40 件の要望は、4 つの本当の課題といくつかの単発の要望に絞られます。', run: function (a) {
        txt(a, 'r2-hd', '要望 40 件 → 課題 4 つ + 単発');
        rfChips(a, rfCluster);
        paint(a, RF_ALL, 'r2-hd ' + RF_CHIPS.join(' ') + ' ' + keys('r2-l', RF_TH.length).join(' '));
      }, wait: 4200 },
      { line: rfAt('# 4. 数えるだけでなく', '- アカウント数'), say: '次に<b>重み付け</b>します：アカウント数、売上の規模、戦略との適合。数えるだけでは権限の課題を見落とします。', run: function (a) {
        paint(a, RF_ALL, 'r2-weigh r2-wn');
      }, wait: 4400 },
      { line: rfAt('# 5. 決める', '- 次に「now」を'), say: '4 つのバケツで決めます：<b>now、next、later、no</b>。それぞれに声に出して言える理由があります。その後 RICE で Now 列を並べられます。', run: function (a) {
        paint(a, RF_ALL, 'r2-board');
      }, wait: 4400 },
      { line: rfAt('# 6. ループを閉じる', '- 何を選んだか周りに伝える', '- リリースしたときにもう一度'), say: '<b>ループを閉じます</b>：依頼者に何を決めたかと理由を伝え、顧客をディスカバリーに招きます。', run: function (a) {
        txt(a, 'r2-b2', '明確な「今はやらない、なぜなら…」は、沈黙よりも信頼を築く。');
        mood(a, 'r2-mina', 'hap');
        a.move(pid('r2-mina'), 660, 268);
        paint(a, RF_ALL, 'r2-mail r2-mina r2-b2');
        a.move(pid('r2-b2'), 480, 170);
        a.css(pid('r2-b2'), 'width', '250px');
      }, wait: 4400 },
      { line: rfAt('# 落とし穴', '✗ 最も声の大きい', '✗ 1 社の顧客', '✗ 黙って去った'), say: '3 つの落とし穴：<b>最も声の大きい人</b>、<b>1 社の顧客</b>のための開発、そして何も言わずに去ったユーザーを忘れることです。', run: function (a) {
        a.move(pid('r2-mina'), 600, 268); a.move(pid('r2-b2'), 360, 170); a.css(pid('r2-b2'), 'width', '296px');
        paint(a, RF_ALL, 'r2-tr0 r2-tr1 r2-tr2 r2-sum r2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Case: a product strategy on one page ======================= */
  var stCode = [
    '# なぜ 1 ページか',
    '戦略：思い出せる少数の選択',
    '',
    '# 1. 診断：本当は何が起きているか',
    '- 願望ではなく根拠',
    '',
    '# 2. 誰に応えるか、誰に応えないか',
    '',
    '# 3. どう勝つか（基本方針）',
    '',
    '# 4. 3 つの賭け、それぞれに指標',
    '',
    '# 5. 非ゴール：ノーと言うもの',
    '',
    '# 6. 指標：ノーススター + インプット',
    '',
    '# 検証する',
    '✗ 目標は戦略ではない',
    '✗ どの競合でも同じページを書けるか？',
    '✓ チームがノーと言う助けになるか？',
    '',
    '# 生きた文書に保つ',
    '- 四半期ごとに見直し、レビューで使う',
    'カーネル：診断 · 方針 · 行動'
  ];
  var stAt = finder('pd-strategy', stCode);
  /* MRR by team size ($) and monthly churn (%) — fictional, matches the pricing lesson total */
  var ST_SEG = [['1〜9 人', 12000, 4.0, 'gray'], ['10〜50 人', 29000, 1.8, 'green'], ['51 人以上', 9000, 6.5, 'red']];
  var ST_TOT = sum(ST_SEG.map(function (s) { return s[1]; }));
  var ST_SHARE = Math.round(100 * ST_SEG[1][1] / ST_TOT);
  if (ST_TOT !== 50000 || ST_SHARE !== 58) throw new Error('pd-strategy: segment data');
  var ST_NS = [3120, 4000], ST_UP = Math.round(100 * (ST_NS[1] - ST_NS[0]) / ST_NS[0]);
  if (ST_UP !== 28) throw new Error('pd-strategy: north star target');
  var ST_SEC = [
    ['診断', '10〜50 人のチームが売上の ' + ST_SHARE + '% をもたらし、解約が最も少ない。51 人以上のチームは数か月で離れる：私たちにない管理機能が必要だから。私たちは全員に労力を分散させている。', 'red'],
    ['誰に応えるか', '毎週計画を立てる 10〜50 人のチームのリーダー。対象外：大企業、個人ユーザー。', 'blue'],
    ['どう勝つか', '中規模チームが週の計画を立てて報告する、最も簡単な方法。セットアップ不要、管理チーム不要。', 'purple'],
    ['3 つの賭け', '① 週次の状況レポート ② 計画テンプレート ③ 50 人までの簡易な権限管理', 'amber'],
    ['非ゴール', '今年はエンタープライズ向けスイートなし · 新しいモバイルアプリなし · 1 社向けのカスタム開発なし', 'gray'],
    ['評価指標', 'ノーススター：毎週アクティブに計画を立てるチーム数 ' + fmt(ST_NS[0]) + ' → ' + fmt(ST_NS[1]) + ' (+' + ST_UP + '%) · 賭けごとのインプット', 'green']
  ];
  var stDoc = function (n) {
    return '<div class="prm-b-dt">PlanPal · プロダクト戦略 2027（1 ページ）</div>' + ST_SEC.map(function (s, k) {
      return '<div class="prm-b-sec ' + s[2] + (k >= n ? ' prm-b-todo' : k === n - 1 ? ' prm-b-new' : '') + '"><i>' + (k + 1) + '</i><span><b>' + s[0] + '</b>' + (k < n ? ' · ' + s[1] : '') + '</span></div>';
    }).join('');
  };
  var ST_MAX = Math.max.apply(null, ST_SEG.map(function (s) { return s[2]; }));
  var stChart = '<div class="hd">根拠 · チーム規模別</div><div class="prm-b-sub">月次解約率（棒） · MRR の割合</div><div class="prm-b-vbar">' + ST_SEG.map(function (s) {
    return '<div class="' + s[3] + '"><b>' + s[2].toFixed(1) + '%</b><i style="height:' + Math.round(80 * s[2] / ST_MAX) + 'px"></i>' + s[0] + '<br>' + Math.round(100 * s[1] / ST_TOT) + '% MRR</div>';
  }).join('') + '</div><div class="prm-b-fict" style="margin-top:6px">架空のデータ</div>';
  var ST_SIDE = [
    '<div class="hd">戦略がないと</div><div class="prm-b-li prm-b-no">14 個の機能が並ぶロードマップ、それぞれにファン</div><div class="prm-b-li prm-b-no">どの要望も「戦略的」</div><div class="prm-b-li prm-b-no">あるものが別のものより優先される理由を説明できない</div>',
    stChart,
    '<div class="hd">誰に応えるかを選ぶ</div><div class="prm-b-li">誰に応え<b>ない</b>かを名指しすることで、それは選択になります。</div><div class="prm-b-li">大企業も購入はできます。今年は彼らのために作らないだけです。</div>',
    '<div class="hd">基本方針</div><div class="prm-b-li">選択肢を排除する一文。診断を方向性に変えます。</div><div class="prm-b-li">リーダーシップトラック：どこで戦い、どう勝つか。</div>',
    '<div class="hd">約束ではなく賭け</div><div class="prm-b-li">① 週次レポートを送るチームの割合（%）</div><div class="prm-b-li">② 最初の計画までの時間</div><div class="prm-b-li">③ 30〜50 人のチームの解約率</div><div class="prm-b-li">どの賭けも失敗しうる。それを教えてくれるのが指標です。</div>',
    '<div class="hd">先にノーと言っておく</div><div class="prm-b-li">非ゴールは議論が始まる前に終わらせます。</div><div class="prm-b-li">ダークモード？エンタープライズ向けサインオン？「今年はやりません。1 ページ目を参照。」</div>',
    '<div class="hd">指標</div><div class="prm-b-li green">★ ' + fmt(ST_NS[0]) + ' → ' + fmt(ST_NS[1]) + ' 毎週アクティブに計画を立てるチーム数</div><div class="prm-b-li">賭けごとにインプット指標を 1 つ、1 つのチームが担当。</div>',
    '<div class="hd">ページを検証する</div><div class="prm-b-li prm-b-no">✗「No.1 の計画ツールになる」：目標であって戦略ではない</div><div class="prm-b-li prm-b-no">✗ 競合がこのページをそのまま署名できるか？</div><div class="prm-b-li prm-b-yes">✓ チームがダークモードにノーと言える</div><div class="prm-b-li prm-b-yes">✓ データに裏付けられた診断</div>',
    '<div class="hd">生きた文書に保つ</div><div class="prm-b-li">四半期ごと：診断と賭けの指標を確認する。</div><div class="prm-b-li">ロードマップのレビューは毎回このページから始める。</div><div class="prm-b-li"><b>カーネル</b>（Rumelt）：診断 · 基本方針 · 一貫した行動</div>'
  ];
  var ST_ALL = ['r3-hd', 'r3-doc', 'r3-side', 'r3-moral'];
  var stShow = function (a, n, side, extra) {
    txt(a, 'r3-doc', stDoc(n));
    txt(a, 'r3-side', ST_SIDE[side]);
    paint(a, ST_ALL, 'r3-doc r3-side ' + (extra || ''));
  };
  S.push({
    level: 'pro', id: 'pd-strategy', title: 'ケース：1 ページのプロダクト戦略', pillar: '戦略', file: 'strategy.md',
    tag: 'Mina は PlanPal の戦略を<b>1 ページ</b>に書きます：診断、誰に応えるか、どう勝つか、3 つの賭け、<b>非ゴール</b>、指標。',
    code: stCode.join('\n'),
    html: I('r3-hd', 40, 14, '', { w: 560, cls: 'prm-b-strip purple hidden' }) +
      I('r3-doc', 30, 44, '', { w: 450, cls: 'prm-b-doc hidden' }) +
      I('r3-side', 500, 44, '', { w: 270, cls: 'card gray hidden' }) +
      moral('r3-moral', '戦略とは、ロードマップを自明にする選択のこと'),
    steps: [
      { line: stAt('# なぜ 1 ページか', '戦略：'), say: '戦略がなければ、ロードマップはファンの付いた機能のリストです。<b>1 ページ</b>の戦略は、誰もが覚えていられる短い選択の集まりです。', run: function (a) {
        stShow(a, 0, 0);
      }, wait: 4000 },
      { line: stAt('# 1. 診断', '- 願望ではなく'), say: '根拠に基づく<b>診断</b>から始めます：中規模チームが売上の 58% をもたらし解約も最も少ない一方、大規模チームはすぐに離れていきます。', run: function (a) {
        stShow(a, 1, 1);
      }, wait: 4400 },
      { line: stAt('# 2. 誰に応えるか'), say: '<b>誰に</b>応えるかを選び、誰に応えないかも明言します。それが選択というものです。', run: function (a) {
        stShow(a, 2, 2);
      }, wait: 4000 },
      { line: stAt('# 3. どう勝つか'), say: '<b>基本方針</b>：その顧客のためにどう勝つかを一文で表し、多くの選択肢を排除します。', run: function (a) {
        stShow(a, 3, 3);
      }, wait: 4000 },
      { line: stAt('# 4. 3 つの賭け'), say: '3 つの<b>賭け</b>、それぞれに指標を付けます。失敗しうるから賭けなのです。指標がそれを早く教えてくれます。', run: function (a) {
        stShow(a, 4, 4);
      }, wait: 4200 },
      { line: stAt('# 5. 非ゴール'), say: '<b>非ゴール</b>はページで最も役に立つ行です：議論が始まる前に終わらせます。', run: function (a) {
        stShow(a, 5, 5);
      }, wait: 4000 },
      { line: stAt('# 6. 指標'), say: '最後に<b>指標</b>です：ノーススターの目標と、賭けごとのインプットを 1 つずつ。それぞれチームが担当します。', run: function (a) {
        stShow(a, 6, 6);
      }, wait: 4000 },
      { line: stAt('# 検証する', '✗ 目標は', '✗ どの競合でも', '✓ チームがノーと言う'), say: 'ページを<b>検証</b>します：目標は戦略ではなく、どの競合でも署名できるページは曖昧すぎ、良い戦略はチームがノーと言う助けになります。', run: function (a) {
        stShow(a, 6, 7);
      }, wait: 4400 },
      { line: stAt('# 生きた文書に保つ', '- 四半期ごとに見直し', 'カーネル：'), say: '<b>生きた</b>文書に保ちます：四半期ごとに見直し、ロードマップのレビューは毎回これから始めます。診断、方針、行動。Rumelt のカーネルです。', run: function (a) {
        stShow(a, 6, 8, 'r3-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pd-launch': {
      facts: [
        ['ローンチティア', 'リーチ、戦略的価値、リスクから選ぶローンチの規模（大、中、控えめ）。告知と労力の量を決める'],
        ['成功基準', 'ローンチ前に書き、決まったレビュー日に確認する利用率、価値、ガードレールの目標'],
        ['準備状況レビュー', '各部門（エンジニアリング、サポート、マーケティング、営業、法務）に担当者がいて、「準備完了」の定義が明確であること'],
        ['フィーチャーフラグ', '新たなデプロイなしに、ユーザーの一部に対して機能をオンにしたり、またオフにしたりできる'],
        ['ローンチの振り返り', '次のローンチに向けて、続けることと変えることを短く振り返る']
      ],
      pitfalls: [
        '「main へのマージ」をローンチとみなすこと。',
        '顧客から問い合わせが来始めてからサポートを研修すること。',
        'ロールアウトが 100% に達する前に全員に告知すること。',
        '成功基準がなく、どんな結果も成功と呼べてしまうこと。'
      ],
      uses: [
        '機能ごとの 1 ページのローンチ計画：ティア、基準、担当者、ロールアウト、告知、レビュー日。',
        'マーケティングとサポートが不意を突かれないよう、共有のローンチカレンダーを持つ。',
        'AI 特有のローンチリスク（モデルの挙動に対するキルスイッチ）は、AI プロダクトマネジメントのトラックで扱います。'
      ],
      interview: [
        { q: 'ローンチは 2 日後なのに、サポートの準備ができていません。どうしますか？', a: '赤の項目として扱います：日付を少し動かすかロールアウトの範囲を絞り、顧客の目に触れる前に、ヘルプ記事と定型返信でサポートを研修します。' },
        { q: 'ローンチがうまくいったかどうか、どうやってわかりますか？', a: '7 日目と 30 日目の結果を、ローンチ前に書いた成功基準（利用率、継続利用、ガードレール）と比べ、改善するか、さらに投資するか、次に進むかを決めます。' }
      ]
    },
    'pd-request-flood': {
      facts: [
        ['受け口の一本化', 'あらゆるチャネルからの要望を 1 つの場所と 1 つの形式で受け付け、顧客と理由に結びつける'],
        ['課題として捉え直す', '「何をしようとしていたのですか？」と聞くことで、求められた機能を、いくつもの方法で解ける課題に変える'],
        ['重み付け', '要望の数は 1 つのシグナルにすぎない。アカウント、失うおそれのある売上、セグメント、戦略との適合のほうが重要'],
        ['Now / Next / Later / No', '意思決定を見える化するシンプルなバケツ。その後 RICE などの枠組みでバケツ内を並べる'],
        ['ループを閉じる', '依頼者に決定とその理由を伝え、何かがリリースされたときにもう一度伝える']
      ],
      pitfalls: [
        '最もアクティブなユーザーがロードマップを決める、公開投票ボード。',
        '何にでも「リストに入っています」と言うこと。それは無言のノー。',
        '大口顧客 1 社のためだけの、他に誰も必要としないカスタム機能。',
        '現在のユーザーの声だけを聞き、人が去った理由を見落とすこと。'
      ],
      uses: [
        'サポートと営業による月次の要望レビュー。最後に決定と返信まで行う。',
        '要望を課題とセグメントでタグ付けし、時間とともにパターンが見えるようにする。',
        '「now」の項目について、要望した顧客をディスカバリーのインタビューに招く。'
      ],
      interview: [
        { q: 'CEO が友人の会社からの要望を転送してきました。どう扱いますか？', a: '他の要望と同じように記録し、根本の課題を見つけ、戦略や他の要望と比べて重み付けし、根拠とともに CEO に決定を説明します。' },
        { q: '営業が、商談にはカスタム機能が必要だと言います。どんな質問をしますか？', a: 'それはどんな課題を解決するのか？他の顧客も抱えているか？商談の価値は、開発と保守のコストと比べてどうか？カスタムではない方法でニーズを満たせないか？' }
      ]
    },
    'pd-strategy': {
      facts: [
        ['戦略のカーネル', 'Richard Rumelt の考え方：診断、基本方針、一貫した行動'],
        ['診断', '主要な課題についての、根拠に基づく明確な説明。目標のリストではない'],
        ['非ゴール', 'やらないことを明示したもの。選択を本物にする'],
        ['賭け', '少数の大きな取り組み。それぞれに、うまくいっているかを示す指標がある'],
        ['プロダクト戦略と全社戦略', '全社戦略は市場とその勝ち方を選び（リーダーシップトラックを参照）、プロダクト戦略はそれを 1 つのプロダクトの選択に落とし込む']
      ],
      pitfalls: [
        '目標（「No.1 になる」「50% 成長」）を書いて、それを戦略と呼ぶこと。',
        'すべてのセグメントに平等に応えようとすること。',
        '曖昧すぎて、どの競合でも署名できてしまう戦略。',
        '一度書いたきりで、ロードマップの意思決定に使わないこと。'
      ],
      uses: [
        '四半期計画を 1 ページ戦略から始め、ロードマップの各項目を賭けと非ゴールに照らして確認する。',
        '機能要望に答えるときに非ゴールのリストを使う。',
        '新しいメンバーに初日に共有する。'
      ],
      interview: [
        { q: '目標と戦略の違いは何ですか？', a: '目標は何を望むか（売上を 30% 伸ばす）を示します。戦略は、状況の診断に基づいてどうやるかと、どの選択をするか（やらないことも含む）を説明します。' },
        { q: '戦略がうまくいっているかどうか、どうやってわかりますか？', a: '各賭けには指標があります。四半期ごとにノーススターと合わせて見直し、診断がまだ成り立っているかを確認し直します。' }
      ]
    }
  });
})();

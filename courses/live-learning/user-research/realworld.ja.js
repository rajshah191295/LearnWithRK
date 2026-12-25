/* User Research track: Real-world lessons (level 'pro'): research in Japan, planning a study on a deadline,
 * turning findings into decisions. Stage is 800 x 450 px. NOTES panel; steps find their note line by full text.
 * Every step calls view(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with uxr4- (CSS: realworld.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr4-off'); else a.rm(ids, 'uxr4-off'); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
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
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 10. Research in Japan ======================= */
  var jpCode = [
    '# 日本でのリサーチ',
    '同じ手法、違うシグナル',
    '',
    '# 募集',
    '- 役職ではなく行動でスクリーニングする',
    '- 謝礼は一般的。招待の時点で明記する',
    '',
    '# 礼儀が問題を隠すことがある',
    '- 「大丈夫です」は苦労を隠しているかもしれない',
    '- 行動を見る：やり直しと間を数える',
    '- 間接的に聞く：「友達ならどこでつまずくと思いますか？」',
    '',
    '# グループと地位',
    '- グループでは、最も目上の人の声に従いがち',
    '- 1 対 1 のセッションを選ぶ',
    '',
    '# 言葉と端末',
    '- 司会の台本は丁寧語で',
    '- まずスマホでテスト。LINE は一般的な連絡手段'
  ];
  var jpAt = finder(jpCode, 'japan-research');
  var JP_RETRY = 3, JP_PAUSE = 48, JP_GROUP = 1, JP_SOLO = 4, JP_SOLO_N = 4;
  if (JP_SOLO <= JP_GROUP || JP_SOLO_N !== 4 || JP_RETRY < 2) throw new Error('japan-research: data drifted');
  var jpAv = function (id, ch, cls) { return '<i class="uxr4-av ' + cls + '" id="' + id + '">' + ch + '</i>'; };
  var JP_ALL = 'uxr4-jp-scr uxr4-jp-ses uxr4-jp-ind uxr4-jp-grp uxr4-jp-solo uxr4-jp-dev uxr4-jp-moral';
  S.push({
    level: 'pro', id: 'japan-research', title: '日本でのリサーチ', pillar: '日本市場', file: 'japan-research.md',
    tag: '日本では、礼儀正しい答えが問題を隠すことがあります：<b>行動を見て</b>、間接的に聞き、1 対 1 のセッションを選びましょう。',
    code: jpCode.join('\n'),
    html:
      I('uxr4-jp-scr', 20, 26, '<div class="hd">スクリーナー · Kumo Kitchen Japan</div>' +
        '<div class="uxr4-li uxr4-bad" id="uxr4-jp-s0">「管理職ですか？」</div>' +
        '<div class="uxr4-li uxr4-good" id="uxr4-jp-s1">「この 30 日以内にネットで食料品を注文しましたか？」</div>' +
        '<div class="uxr4-li" id="uxr4-jp-s2">謝礼：¥5,000 分のギフトカード（金額は例）</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr4-jp-ses', 20, 168, '<div class="hd">セッション · タスク「来週を休止」</div>' +
        '<div class="uxr4-row">' + jpAv('uxr4-jp-p', 'P5', 'purple') + '<div class="uxr4-bub">「大丈夫です」 <small>（問題ない、の意味）</small></div></div>' +
        '<div class="uxr4-log" id="uxr4-jp-log"><span>やり直し <b>' + JP_RETRY + '</b></span><span>間 <b>' + JP_PAUSE + ' 秒</b></span><span>ヒント <b>必要</b></span></div>' +
        '<div class="uxr4-gap" id="uxr4-jp-gap">言葉：大丈夫 · 行動：苦戦</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr4-jp-ind', 410, 26, '<div class="hd">間接的に聞く</div><div class="uxr4-li">「友達ならここでどこにつまずくと思いますか？」</div><div class="uxr4-li uxr4-ans">「母ならこのボタンは絶対に見つけられません。」</div>', { w: 370, cls: 'card blue hidden' }) +
      I('uxr4-jp-grp', 410, 156, '<div class="hd">グループセッション</div><div class="uxr4-row">' + jpAv('uxr4-jp-g0', 'S', 'amber') + jpAv('uxr4-jp-g1', 'A', 'gray') + jpAv('uxr4-jp-g2', 'B', 'gray') + jpAv('uxr4-jp-g3', 'C', 'gray') +
        '<div class="uxr4-small">目上の人：「いいですね。」<br>ほかの人：「同じです」</div></div><div class="uxr4-res">見つかった問題：<b>' + JP_GROUP + '</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('uxr4-jp-solo', 410, 284, '<div class="hd">1 対 1 のセッション</div><div class="uxr4-res">' + JP_SOLO_N + ' セッション → 見つかった問題：<b>' + JP_SOLO + '</b></div>', { w: 370, cls: 'card green hidden' }) +
      I('uxr4-jp-dev', 20, 358, '<span class="chip blue">まずスマホ</span> <span class="chip green">連絡は LINE</span> <span class="chip purple">丁寧語の台本</span>', { w: 760, cls: 'uxr4-chips hidden' }) +
      moral('uxr4-jp-moral', '丁寧な言葉より、実際の行動を信じる'),
    steps: steps([
      [jpAt('# 日本でのリサーチ', '同じ手法、違うシグナル', '# 募集', '- 役職ではなく行動でスクリーニングする'), 'Kumo Kitchen が日本でサービスを始めます。最初のスクリーナーは<b>役職</b>を聞いていますが、食料品の買い方については何もわかりません。', 3600],
      [jpAt('- 謝礼は一般的。招待の時点で明記する'), '代わりに<b>行動</b>でスクリーニングし、謝礼を招待ではっきり伝えます。', 3600],
      [jpAt('# 礼儀が問題を隠すことがある', '- 「大丈夫です」は苦労を隠しているかもしれない'), 'タスクのあと、P5 は<b>「大丈夫です」</b>と言います。本当でしょうか？'],
      [jpAt('- 行動を見る：やり直しと間を数える'), 'ログは違うことを語っています：<b>3 回のやり直し</b>、48 秒の間、そしてヒントが必要でした。', 3600],
      [jpAt('- 行動を見る：やり直しと間を数える'), '礼儀や謙遜は問題を隠すことがあります。根拠は<b>行動</b>で、コメントは背景情報です。', 3600],
      [jpAt('- 間接的に聞く：「友達ならどこでつまずくと思いますか？」'), '<b>間接的に</b>聞くと批判しやすくなります：「友達ならどこでつまずくと思いますか？」これで本当の問題が出てきます。', 3800],
      [jpAt('# グループと地位', '- グループでは、最も目上の人の声に従いがち'), 'グループセッションでは最も<b>目上</b>の人が先に話し、ほかの人は同意します：見つかった問題は 1 つだけ。', 3800],
      [jpAt('- 1 対 1 のセッションを選ぶ'), '似た人との<b>1 対 1</b> のセッション 4 回では、違う問題が 4 つ見つかります。一人ひとりが自由に話せます。', 3600],
      [jpAt('# 言葉と端末', '- 司会の台本は丁寧語で', '- まずスマホでテスト。LINE は一般的な連絡手段'), '丁寧な台本を使い、まず<b>スマホ</b>でテストし、参加者が同意すれば日程調整に LINE を使うことも検討します。', 3800],
      [jpAt('同じ手法、違うシグナル'), '丁寧な言葉より、実際の<b>行動</b>を信じましょう。']
    ], function (a, k) {
      var on = ['uxr4-jp-scr'];
      if (k >= 2) on.push('uxr4-jp-ses');
      if (k >= 5) on.push('uxr4-jp-ind');
      if (k >= 6) on.push('uxr4-jp-grp');
      if (k >= 7) on.push('uxr4-jp-solo');
      if (k >= 8) on.push('uxr4-jp-dev');
      if (k >= 9) on.push('uxr4-jp-moral');
      a.hide(JP_ALL); a.show(on.join(' '));
      a.rm('uxr4-jp-s0', 'uxr4-struck'); if (k >= 1) a.add('uxr4-jp-s0', 'uxr4-struck');
      off(a, 'uxr4-jp-s1 uxr4-jp-s2', k < 1);
      tone(a, 'uxr4-jp-scr', k >= 1 ? 'green' : 'red');
      off(a, 'uxr4-jp-log', k < 3);
      off(a, 'uxr4-jp-gap', k < 4);
      tone(a, 'uxr4-jp-ses', k >= 3 ? 'red' : 'gray');
      a.rm('uxr4-jp-g0', 'glow'); if (k === 6) a.add('uxr4-jp-g0', 'glow');
      if (k === 3) a.flash('uxr4-jp-log');
    })
  });

  /* ======================= 11. Planning a Study on a Deadline ======================= */
  var rpCode = [
    '# 締め切りのある調査を計画する',
    'クライアント：Hoshino 保険（架空）',
    '依頼：「なぜアプリで保険金請求が途中で放棄されるのか？」',
    '意思決定は 10 営業日後',
    '',
    '# 意思決定から始める',
    '- 意思決定：今のフローを直すか、作り直すか？',
    '- リサーチクエスチョンはその意思決定のためにある',
    '',
    '# それに答える最小の調査',
    '- 分析の見直し：1〜2 日目',
    '- 募集：1〜3 日目（スクリーナーは 1 日目に送る）',
    '- リモートのユーザビリティテスト 6 回：4〜6 日目',
    '- 分析・統合：7〜8 日目 · 報告会：9 日目 · 予備：10 日目',
    '',
    '# 多めに募集する',
    '- 6 回のセッションに 8 人予約：キャンセルが出る',
    '',
    '# 1 ページにまとめて承認をもらう',
    '- 目的、問い、手法、参加者、日程、リスク',
    '- 最初のセッションの前にクライアントが承認する'
  ];
  var rpAt = finder(rpCode, 'research-plan');
  var RP_DAYS = 10;
  var RP = [
    { t: '分析', s: 1, e: 2, c: 'blue', at: 3 },
    { t: '募集', s: 1, e: 3, c: 'amber', at: 4 },
    { t: 'セッション', s: 4, e: 6, c: 'purple', at: 4 },
    { t: '統合・分析', s: 7, e: 8, c: 'green', at: 5 },
    { t: '報告会', s: 9, e: 9, c: 'red', at: 5 },
    { t: '予備', s: 10, e: 10, c: 'gray', at: 5 }
  ];
  var RP_BOOK = 8, RP_CANCEL = 2, RP_SEATS = 6;
  if (RP_BOOK - RP_CANCEL !== RP_SEATS || RP[2].s <= RP[1].e || RP[5].e !== RP_DAYS || RP[4].e >= RP_DAYS) throw new Error('research-plan: data drifted');
  var rpHead = '<div class="uxr4-gr uxr4-gday"><span></span><div>';
  for (var d = 1; d <= RP_DAYS; d++) rpHead += '<i>' + d + '</i>';
  rpHead += '</div></div>';
  var rpRows = RP.map(function (r, i) {
    return '<div class="uxr4-gr"><span>' + r.t + '</span><div class="uxr4-lane"><i class="uxr4-bar ' + r.c + '" id="uxr4-rp-b' + i + '" style="left:' + ((r.s - 1) / RP_DAYS * 100) + '%;width:' + ((r.e - r.s + 1) / RP_DAYS * 100) + '%"></i></div></div>';
  }).join('');
  var rpSq = '';
  for (var q = 0; q < RP_BOOK; q++) rpSq += '<i class="uxr4-sq" id="uxr4-rp-q' + q + '"></i>';
  var RP_ALL = 'uxr4-rp-ask uxr4-rp-dec uxr4-rp-gantt uxr4-rp-over uxr4-rp-one uxr4-rp-sign uxr4-rp-moral';
  S.push({
    level: 'pro', id: 'research-plan', title: '締め切りのある調査を計画する', pillar: 'クライアント案件', file: 'research-plan.md',
    tag: 'クライアントの<b>意思決定</b>から始め、それに答える最小の調査を選び、日程を組みます。',
    code: rpCode.join('\n'),
    html:
      I('uxr4-rp-ask', 20, 26, '<div class="hd">依頼 · Hoshino 保険</div><div class="uxr4-q">「なぜアプリで保険金請求が放棄されるのか？」</div><div class="uxr4-small">意思決定は 10 営業日後</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr4-rp-dec', 410, 26, '<div class="hd">意思決定</div><div class="uxr4-q">今のフローを直すか、作り直すか？</div>' +
        '<div class="uxr4-chips" id="uxr4-rp-rq"><span class="chip blue">どこでやめる？</span><span class="chip purple">なぜそこで？</span><span class="chip green">今のフローで直せる？</span></div>', { w: 370, cls: 'card purple hidden' }) +
      I('uxr4-rp-gantt', 20, 150, '<div class="hd">計画 · 10 営業日</div>' + rpHead + rpRows, { w: 520, cls: 'card gray hidden' }) +
      I('uxr4-rp-over', 560, 150, '<div class="hd">募集</div><div class="uxr4-sqs">' + rpSq + '</div><div class="uxr4-small">8 人予約 · 2 人辞退 · 6 回</div>', { w: 220, cls: 'card amber hidden' }) +
      I('uxr4-rp-one', 560, 268, '<div class="hd">1 ページの計画</div><div class="uxr4-small">目的 · 問い · 手法 · 参加者 · 日程 · リスク</div>', { w: 220, cls: 'card blue hidden' }) +
      I('uxr4-rp-sign', 20, 352, '<span class="chip green">✓ 1 日目にクライアントのプロダクトオーナーが承認</span>', { w: 520, cls: 'uxr4-chips hidden' }) +
      moral('uxr4-rp-moral', 'まず意思決定、次に最小の調査、日程は 1 ページに'),
    steps: steps([
      [rpAt('# 締め切りのある調査を計画する', 'クライアント：Hoshino 保険（架空）', '依頼：「なぜアプリで保険金請求が途中で放棄されるのか？」', '意思決定は 10 営業日後'), 'クライアントの Hoshino 保険が聞きます：なぜアプリで<b>保険金請求が放棄される</b>のか？ 10 営業日で決めなければなりません。', 3800],
      [rpAt('# 意思決定から始める', '- 意思決定：今のフローを直すか、作り直すか？'), 'まず問いの裏にある<b>意思決定</b>を見つけます：今のフローを直すか、作り直すか？', 3600],
      [rpAt('- リサーチクエスチョンはその意思決定のためにある'), '次にその意思決定に役立つ<b>リサーチクエスチョン</b>を書きます：どこで、なぜ、そして直せるか？', 3600],
      [rpAt('# それに答える最小の調査', '- 分析の見直し：1〜2 日目'), 'それに答える<b>最小の調査</b>を選びます。まず 2 日間の分析：請求はどこで止まっているか？', 3600],
      [rpAt('- 募集：1〜3 日目（スクリーナーは 1 日目に送る）', '- リモートのユーザビリティテスト 6 回：4〜6 日目'), '参加者には事前の連絡が必要なので、募集は<b>1 日目</b>に始めます。リモートセッション 6 回は 4〜6 日目です。', 3800],
      [rpAt('- 分析・統合：7〜8 日目 · 報告会：9 日目 · 予備：10 日目'), '分析・統合に 2 日、<b>報告会</b>は 9 日目、そして想定外に備えた予備日を 1 日。', 3600],
      [rpAt('# 多めに募集する', '- 6 回のセッションに 8 人予約：キャンセルが出る'), '<b>多めに募集</b>します：6 枠に 8 人を予約。2 人キャンセルしても計画は崩れません。', 3600],
      [rpAt('# 1 ページにまとめて承認をもらう', '- 目的、問い、手法、参加者、日程、リスク'), 'すべてを<b>1 ページ</b>にまとめます：目的、問い、手法、参加者、日程、リスク。'],
      [rpAt('- 最初のセッションの前にクライアントが承認する'), 'クライアントは 1 日目に<b>計画を承認</b>します。だから報告会で範囲について揉めません。'],
      [rpAt('意思決定は 10 営業日後'), 'まず意思決定、次に<b>最小の調査</b>、日程は 1 ページに。']
    ], function (a, k) {
      var on = ['uxr4-rp-ask'];
      if (k >= 1) on.push('uxr4-rp-dec');
      if (k >= 3) on.push('uxr4-rp-gantt');
      if (k >= 6) on.push('uxr4-rp-over');
      if (k >= 7) on.push('uxr4-rp-one');
      if (k >= 8) on.push('uxr4-rp-sign');
      if (k >= 9) on.push('uxr4-rp-moral');
      a.hide(RP_ALL); a.show(on.join(' '));
      off(a, 'uxr4-rp-rq', k < 2);
      RP.forEach(function (r, i) { a.rm('uxr4-rp-b' + i, 'uxr4-on'); if (k >= r.at) a.add('uxr4-rp-b' + i, 'uxr4-on'); });
      for (var i = 0; i < RP_BOOK; i++) { a.rm('uxr4-rp-q' + i, 'uxr4-x'); if (i >= RP_SEATS) a.add('uxr4-rp-q' + i, 'uxr4-x'); }
    })
  });

  /* ======================= 12. Turning Findings into Decisions ======================= */
  var fdCode = [
    '# 発見を意思決定につなげる',
    '誰も動かない発見は無駄になる',
    '',
    '# 各発見をスコア化する',
    '- 深刻度：1 軽微、2 重大、3 ブロッカー',
    '- 影響範囲：影響を受けるユーザーの %',
    '- スコア = 深刻度 × 影響範囲',
    '',
    '# スコアで並べ、次に工数を見る',
    '- スコア 70 以上で工数小：すぐ直す',
    '- スコア 70 以上で工数大：計画する',
    '- 70 未満：バックログ',
    '',
    '# 20 分で報告する',
    '- 主な発見に、それぞれクリップか発言を 1 つ',
    '- 発見ごとに明確な提案を 1 つ',
    '',
    '# ループを閉じる',
    '- 意思決定、担当者、日付を記録する',
    '- リリース後に指標を測る'
  ];
  var fdAt = finder(fdCode, 'findings-decisions');
  var FD = [
    { id: 'F1', t: '古いスマホで写真のアップロードに失敗する', sev: 3, reach: 40, eff: 'high' },
    { id: 'F2', t: '送信後の請求の状況がわからない', sev: 2, reach: 70, eff: 'low' },
    { id: 'F3', t: '証券番号が見つけにくい', sev: 3, reach: 25, eff: 'low' },
    { id: 'F4', t: '高齢の利用者には文字が小さすぎる', sev: 2, reach: 20, eff: 'low' },
    { id: 'F5', t: '「免責金額」という言葉がわかりにくい', sev: 1, reach: 50, eff: 'low' }
  ];
  var FD_CUT = 70;
  FD.forEach(function (f) { f.score = f.sev * f.reach; f.bucket = f.score >= FD_CUT ? (f.eff === 'low' ? 0 : 1) : 2; });
  var FD_ORDER = FD.map(function (f, i) { return i; }).sort(function (x, y) { return FD[y].score - FD[x].score; });
  var FD_B0 = 31, FD_B1 = 22; /* claim abandonment before / after the release, % */
  if (FD_ORDER.join() !== '1,0,2,4,3' || FD.map(function (f) { return f.bucket; }).join() !== '1,0,0,2,2' || FD[1].score !== 140) throw new Error('findings-decisions: data drifted');
  var FD_Y = function (pos) { return 62 + pos * 40; };
  var FD_BK = ['すぐ直す', '計画する', 'バックログ'], FD_BT = ['green', 'blue', 'gray'];
  var fdRows = FD.map(function (f, i) {
    return I('uxr4-fd-r' + i, 20, FD_Y(i), '<span class="uxr4-fid">' + f.id + '</span><span class="uxr4-ft">' + f.t + '</span>' +
      '<b id="uxr4-fd-s' + i + '">' + f.sev + '</b><b id="uxr4-fd-p' + i + '">' + f.reach + '%</b><b class="uxr4-sc" id="uxr4-fd-x' + i + '">' + f.score + '</b>', { w: 450, cls: 'uxr4-frow hidden' });
  }).join('');
  var fdBk = FD_BK.map(function (b, bi) {
    return '<div class="uxr4-bk ' + FD_BT[bi] + '"><b>' + b + '</b><div>' + FD_ORDER.filter(function (i) { return FD[i].bucket === bi; }).map(function (i) { return '<span class="chip ' + FD_BT[bi] + '">' + FD[i].id + '</span>'; }).join(' ') + '</div></div>';
  }).join('');
  var FD_RIDS = FD.map(function (f, i) { return 'uxr4-fd-r' + i; }).join(' ');
  var FD_ALL = FD_RIDS + ' uxr4-fd-head uxr4-fd-bk uxr4-fd-read uxr4-fd-log uxr4-fd-met uxr4-fd-moral';
  S.push({
    level: 'pro', id: 'findings-decisions', title: '発見を意思決定につなげる', pillar: 'インパクト', file: 'findings-decisions.md',
    tag: '発見を<b>深刻度 × 影響範囲</b>でスコア化し、工数で並べ、明確に提案し、リリース後に結果を確かめます。',
    code: fdCode.join('\n'),
    html:
      I('uxr4-fd-head', 20, 30, '<span class="uxr4-fid"></span><span class="uxr4-ft">発見 · Hoshino 請求アプリ</span><b>深刻度</b><b>範囲</b><b>スコア</b>', { w: 450, cls: 'uxr4-frow uxr4-fhead hidden' }) +
      fdRows +
      I('uxr4-fd-bk', 490, 30, fdBk, { w: 290, cls: 'card gray hidden' }) +
      I('uxr4-fd-read', 20, 268, '<div class="hd">20 分の報告会</div><div class="uxr4-small"><b>F2</b> · クリップ：「送れたのかな？ ヘルプデスクに電話しました。」→ <b>状況画面を追加</b></div>' +
        '<div class="uxr4-small"><b>F3</b> · 発言：「証券番号はどこ？」→ <b>ホーム画面に表示</b></div>', { w: 450, cls: 'card purple hidden' }) +
      I('uxr4-fd-log', 490, 236, '<div class="hd">意思決定ログ</div><div class="uxr4-small">F2 · すぐ直す · 担当：佐藤 · スプリント 14</div>', { w: 290, cls: 'card blue hidden' }) +
      I('uxr4-fd-met', 490, 318, '<div class="uxr4-mrow"><span>放棄された請求</span><b id="uxr4-fd-m">' + FD_B0 + '% → ' + FD_B1 + '%</b></div>', { w: 290, cls: 'card green hidden' }) +
      moral('uxr4-fd-moral', 'スコア化し、決め、担当者を決め、測る'),
    steps: steps([
      [fdAt('# 発見を意思決定につなげる', '誰も動かない発見は無駄になる'), 'Hoshino の調査で 5 つの問題が見つかりました。誰も動かない発見は<b>無駄</b>なので、チームは順位をつけます。', 3600],
      [fdAt('# 各発見をスコア化する', '- 深刻度：1 軽微、2 重大、3 ブロッカー'), '各発見に<b>深刻度</b>をつけます：請求を止めるなら 3、遅らせるなら 2、不満を生むなら 1。', 3600],
      [fdAt('- 影響範囲：影響を受けるユーザーの %'), '次に<b>影響範囲</b>を見積もります：分析やセッションの数から、どれだけのユーザーが出会うか。'],
      [fdAt('- スコア = 深刻度 × 影響範囲'), 'スコア = 深刻度 × 影響範囲。F2 は「重大」ですが、70% のユーザーに影響します：<b>2 × 70 = 140</b> で最高です。', 3800],
      [fdAt('# スコアで並べ、次に工数を見る'), 'スコア順：<b>F2</b>（140）、F1（120）、F3（75）、次に F5（50）と F4（40）。', 3600],
      [fdAt('- スコア 70 以上で工数小：すぐ直す', '- スコア 70 以上で工数大：計画する', '- 70 未満：バックログ'), '工数を加えます：F2 と F3 はすぐできるので<b>すぐ直す</b>。F1 は大きな作業なので計画します。F4 と F5 はバックログへ。', 4000],
      [fdAt('# 20 分で報告する', '- 主な発見に、それぞれクリップか発言を 1 つ', '- 発見ごとに明確な提案を 1 つ'), '<b>報告会</b>は 20 分：主な発見それぞれにクリップか発言を 1 つと、明確な提案を 1 つ。', 3800],
      [fdAt('# ループを閉じる', '- 意思決定、担当者、日付を記録する'), 'すべての意思決定を担当者と日付つきで<b>ログ</b>に残します。会議のあとに立ち消えになりません。', 3600],
      [fdAt('- リリース後に指標を測る'), 'リリース後に<b>測ります</b>：放棄された請求は 31% から 22% に下がりました。調査が成果を生みました。', 3600],
      [fdAt('誰も動かない発見は無駄になる'), 'スコア化し、決め、<b>担当者</b>を決め、測りましょう。']
    ], function (a, k) {
      var on = [FD_RIDS, 'uxr4-fd-head'];
      if (k >= 5) on.push('uxr4-fd-bk');
      if (k >= 6) on.push('uxr4-fd-read');
      if (k >= 7) on.push('uxr4-fd-log');
      if (k >= 8) on.push('uxr4-fd-met');
      if (k >= 9) on.push('uxr4-fd-moral');
      a.hide(FD_ALL); a.show(on.join(' '));
      FD.forEach(function (f, i) {
        var pos = k >= 4 ? FD_ORDER.indexOf(i) : i;
        a.move('uxr4-fd-r' + i, 20, FD_Y(pos));
        off(a, 'uxr4-fd-s' + i, false); a.rm('uxr4-fd-s' + i + ' uxr4-fd-p' + i + ' uxr4-fd-x' + i, 'uxr4-blank');
        if (k < 1) a.add('uxr4-fd-s' + i, 'uxr4-blank');
        if (k < 2) a.add('uxr4-fd-p' + i, 'uxr4-blank');
        if (k < 3) a.add('uxr4-fd-x' + i, 'uxr4-blank');
        tone(a, 'uxr4-fd-r' + i, k >= 5 ? FD_BT[f.bucket] : 'gray');
        a.rm('uxr4-fd-r' + i, 'glow');
        if (k === 3 && i === 1) a.add('uxr4-fd-r' + i, 'glow');
      });
      if (k === 8) a.flash('uxr4-fd-m');
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-research': {
      facts: [
        ['謝礼（しゃれい）', '参加者へのお礼。現金やギフトカードが多い。事前に伝える'],
        ['スクリーナー', 'その人が調査に合うかを確かめる短い質問。最近の行動について聞くのが理想'],
        ['本音 / 建前', '本当の気持ちと礼儀上の表の顔。観察した行動を頼りにする理由'],
        ['丁寧語', '「です・ます」を使う丁寧な日本語。司会の台本の無難な基本'],
        ['リクルーティング会社 / パネル', '参加者を見つける一般的な方法。スクリーニングと謝礼の方法を確認する']
      ],
      pitfalls: [
        '「大丈夫です」や「いいと思います」を、行動を確認せずに賛成と受け取る。',
        '同じ会社の上司と部下を同じグループセッションに入れる。',
        '英語のガイドを直訳する：質問がぶっきらぼうに、または不自然に聞こえる。',
        'ユーザーの多くがスマホなのに、デスクトップだけでテストする。'
      ],
      uses: [
        '海外のアプリを日本市場向けにローカライズする。',
        '上下関係が重要な日本の大企業クライアントとの B2B リサーチ。',
        '日本の高齢ユーザーとのアクセシビリティ・ユーザビリティ調査。'
      ],
      interview: [
        { q: '日本の参加者向けにユーザビリティテストをどう調整しますか？', a: '丁寧な台本を使い、1 対 1 のセッションにし、やり直しや間などの行動を根拠にし、間接的な質問をし、まずスマホでテストします。' },
        { q: '参加者は問題ないと言いますが、タスクのログには苦労が見えます。どちらを報告しますか？', a: '行動を発見として、コメントを背景として報告します。礼儀は批判をやわらげがちなので、観察された苦労のほうが強い根拠です。' }
      ]
    },
    'research-plan': {
      facts: [
        ['調査計画', '目的、意思決定、リサーチクエスチョン、手法、参加者、日程、リスクをまとめた 1 ページ'],
        ['リサーチクエスチョン', 'チームが学ぶ必要のあること。参加者に聞く質問とは別物'],
        ['多めの募集', 'キャンセルや無断欠席に備えて、参加者を多めに予約すること'],
        ['報告会', '発見と提案を関係者に発表する場'],
        ['予備', 'キャンセルや想定外に備えた、日程の中の余裕']
      ],
      pitfalls: [
        'クライアントと意思決定や問いを合意する前に現場調査を始める。',
        '募集が遅すぎる：セッションがずれ、分析の時間が削られる。',
        '小さな手法で答えられるのに、大きな手法（アンケート、日記調査）を選ぶ。',
        '予備がない：1 件のキャンセルで日程が崩れる。'
      ],
      uses: [
        '締め切りが決まったエージェンシーやコンサルの案件。',
        'プロダクトの意思決定前のリサーチスプリント。',
        '2 週間の開発スプリントの中で調査を計画する。'
      ],
      interview: [
        { q: 'クライアントから、ユーザーがフローを放棄する理由を 2 週間で知りたいと言われました。どう計画しますか？', a: '意思決定を明確にし、リサーチクエスチョンを書き、まず分析を見直し、1 日目に募集し、6 回ほどセッションを行い、分析・統合に 2 日を確保し、1 ページの計画に承認をもらいます。' },
        { q: 'リサーチクエスチョンとインタビューの質問の違いは何ですか？', a: 'リサーチクエスチョンはチームが学ぶ必要のあることで、インタビューの質問はそれに答えるために参加者に投げかける中立でオープンな問いです。' }
      ]
    },
    'findings-decisions': {
      facts: [
        ['深刻度', '問題がユーザーにどれだけ痛いか：ブロッカー、重大、軽微'],
        ['影響範囲', 'その問題に出会うユーザーの割合'],
        ['インパクト × 工数', '作業を並べる簡単な方法：インパクトが大きく工数が小さいものから'],
        ['意思決定ログ', '何が、誰によって、いつ決まったかの記録'],
        ['リサーチリポジトリ', '後のチームが再利用できる、発見を検索できる保管場所']
      ],
      pitfalls: [
        '誰も読まない 60 ページのレポート。',
        '提案のない発見：何も変わらない。',
        '根拠ではなく、関係者の声の大きさで順位をつける。',
        'リリース後に一度も測らず、効いたかどうか誰にもわからない。'
      ],
      uses: [
        '調査ラウンド後にプロダクトのバックログに反映する。',
        'クライアントの運営委員会への報告会。',
        'リサーチの価値を示す前後比較の指標。'
      ],
      interview: [
        { q: 'リサーチを確実に行動につなげるには？', a: '深刻度と影響範囲で発見をスコア化し、それぞれに明確な提案をつけ、報告会で担当者と日付を合意し、意思決定を記録し、リリース後に指標を測ります。' },
        { q: '発見が 10 個あり、直せるのは 2 つです。どう選びますか？', a: 'インパクト（深刻度 × 影響範囲）と工数で順位をつけます。インパクトが大きく工数が小さいものから選び、インパクトも工数も大きいものは計画します。' }
      ]
    }
  });
})();

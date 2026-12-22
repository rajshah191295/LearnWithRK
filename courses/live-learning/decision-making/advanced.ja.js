/* Decision Making & Critical Thinking track — Advanced lessons (level 'adv'):
 * pre-mortems & red teams, groupthink & healthy dissent, one-way vs two-way doors.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights
 * the note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * People are simple schematic SVG figures (the team lead wears a tie); moods change the mouth.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: advanced.css (every class dm3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };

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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="dm3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="dm3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="dm3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm3-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm3-mo dm3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm3-mo dm3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm3-mo dm3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'dm3-fig ' + (cls || 'gray') });
  };
  var mood = function (a, list, m) { a.rm(list, 'dm3-hap dm3-sad'); if (m) a.add(list, 'dm3-' + m); };
  /* thought bubble + two dots leading down to a head */
  var think = function (id, x, y, w, dx, dy) {
    return I(id, x, y, '', { w: w, cls: 'dm3-bub dm3-th blue hidden' }) +
      I(id + 'd1', dx, dy, '', { w: 12, h: 12, cls: 'dm3-dot blue hidden' }) +
      I(id + 'd2', dx - 4, dy + 20, '', { w: 8, h: 8, cls: 'dm3-dot blue hidden' });
  };

  var S = [];

  /* ======================= 1. Pre-mortems & Red Teams ======================= */
  var pmCode = [
    '# プレモーテムとレッドチーム',
    '失敗に見つかる前に、失敗を見つける',
    '',
    '# 計画が静かに失敗する理由',
    '- 楽観：成功ばかりを思い描く',
    '- 人は計画への疑問を胸にしまう',
    '',
    '# プレモーテムの手順（Gary Klein）',
    '1. 「6 か月後、計画は失敗した」',
    '2. 各自が 1 人で理由を書く',
    '3. 1 人 1 つずつ、順番に理由を共有',
    '4. 採点：発生可能性 × 影響度（各 1–5）',
    '5. 上位リスクに対策：アクションと担当者',
    '',
    '# なぜ効くのか',
    '- 失敗を確実と想像すると、より多くの理由が見つかる',
    '- 疑問を言っても安全、むしろ歓迎される',
    '',
    '# レッドチーム',
    '- 別のグループが計画を攻撃する',
    '- 攻撃するのは計画で、人ではない',
    '- 担当者が回答するか、計画を変える',
    '',
    '# 軽く行う',
    '- 30–45 分、決定を確定する前に',
    '- 拒否権ではない：改善策のリスト'
  ];
  var pmAt = finder(pmCode, 'pre-mortem');
  /* the team (x positions on stage) and what each person wrote */
  var PM_TEAM = [
    { n: 'Kai', r: 'チームリーダー', x: 24, t: 'amber dm3-mgr' },
    { n: 'Ana', r: 'デザイン', x: 98, t: 'purple' },
    { n: 'Ravi', r: 'エンジニア', x: 172, t: 'green' },
    { n: 'Mei', r: 'サポート', x: 246, t: 'blue' }
  ];
  /* risks: text, written by (team index), likelihood, impact, fix, fix owner (team index) */
  var PM_RISK = [
    { t: '決済プロバイダーの障害', by: 0, L: 3, I: 5, fix: '2 つ目の決済プロバイダーを待機', own: 0 },
    { t: 'セールのピーク時にサイトが遅い', by: 2, L: 4, I: 4, fix: '前回セールのピークの 3 倍で負荷テスト', own: 2 },
    { t: '新しいチェックアウトでユーザーが混乱', by: 1, L: 3, I: 3, fix: '', own: -1 },
    { t: 'サポートの研修が間に合わない', by: 3, L: 4, I: 2, fix: '', own: -1 },
    { t: 'データ規則のレビュー漏れ', by: 2, L: 2, I: 5, fix: '第 2 週にデータ規則のレビュー', own: 1 }
  ];
  PM_RISK.forEach(function (r) { r.s = r.L * r.I; });
  var PM_TOP = range(PM_RISK.length).sort(function (p, q) { return PM_RISK[q].s - PM_RISK[p].s; }).slice(0, 3);
  var PM_REST = range(PM_RISK.length).filter(function (k) { return PM_TOP.indexOf(k) < 0; });
  var PM_COUNT = PM_TEAM.map(function (p, k) { return PM_RISK.filter(function (r) { return r.by === k; }).length; });
  if (PM_RISK.map(function (r) { return r.s; }).join() !== '15,16,9,8,10' || PM_TOP.join() !== '1,0,4' ||
      PM_COUNT.join() !== '1,1,2,1' || PM_TOP.some(function (k) { return !PM_RISK[k].fix || PM_RISK[k].own < 0; })) {
    throw new Error('pre-mortem: data');
  }
  var pmFigIds = ids('dm3-pm-p', range(PM_TEAM.length));
  S.push({
    level: 'adv', id: 'pre-mortem', title: 'プレモーテムとレッドチーム', pillar: 'リスク', file: 'pre-mortem.md',
    tag: '計画が<b>すでに失敗した</b>と想像し、その理由を挙げ、始める前に上位の理由に対処します。そのうえでレッドチームに攻撃させます。',
    code: pmCode.join('\n'),
    html:
      I('dm3-pm-plan', 24, 16, '<div class="hd">計画 · ShopCo</div><div class="dm3-planrow"><b>6 週間で FastPay チェックアウトを公開</b>' +
        '<span class="chip amber" id="dm3-pm-conf">自信：90%</span></div>', { w: 462, cls: 'card blue hidden' }) +
      think('dm3-pm-th', 150, 162, 270, 282, 226) +
      I('dm3-pm-head', 24, 104, '<div class="hd">想像 · 6 か月後</div><div class="dm3-news">「FastPay の公開は失敗した。」</div>' +
        '<small class="dm3-sub">なぜ失敗したのか？ 各自が 1 人で、思いつく理由をすべて書きます。</small>', { w: 462, cls: 'card red dm3-dash hidden' }) +
      I('dm3-pm-fix', 24, 104, '<div class="hd">上位 3 リスク → アクション · 担当者</div>' + PM_TOP.map(function (k, j) {
        return '<div class="dm3-fixrow"><i>' + (j + 1) + '</i><span>' + PM_RISK[k].fix + '</span><b>' + PM_TEAM[PM_RISK[k].own].n + '</b></div>';
      }).join(''), { w: 462, cls: 'card green hidden' }) +
      PM_TEAM.map(function (p, k) {
        return fig('dm3-pm-p' + k, p.x, 280, p.n, p.r, p.t + ' hidden') +
          I('dm3-pm-n' + k, p.x + 42, 260, '✎ ' + PM_COUNT[k], { cls: 'dm3-tag gray hidden' });
      }).join('') +
      I('dm3-pm-rt', 322, 258, '<span class="dm3-regl">レッドチーム</span>', { w: 166, h: 122, cls: 'dm3-region red hidden' }) +
      fig('dm3-pm-r0', 334, 280, 'Zoe', '経理', 'red hidden') +
      fig('dm3-pm-r1', 410, 280, 'Lin', '運用', 'red hidden') +
      I('dm3-pm-board', 500, 54, '<div class="hd">リスクボード</div>' +
        '<div class="dm3-rrow dm3-rhead"><span>失敗の理由</span><i>L</i><i>I</i><b>L×I</b></div>' +
        PM_RISK.map(function (r, k) {
          return '<div class="dm3-rrow hidden" id="dm3-pm-row' + k + '"><span>' + r.t + '</span>' +
            '<i id="dm3-pm-l' + k + '">–</i><i id="dm3-pm-i' + k + '">–</i><b id="dm3-pm-s' + k + '">–</b>' +
            '<em class="dm3-rank hidden" id="dm3-pm-k' + k + '">' + (PM_TOP.indexOf(k) + 1) + '</em></div>';
        }).join(''), { w: 284, cls: 'card amber hidden' }) +
      I('dm3-pm-why', 500, 290, '<span class="chip purple">「失敗した」→「失敗しうるか？」より多くの理由</span>' +
        '<small class="dm3-cite">予見的後知恵（prospective hindsight）· Mitchell, Russo &amp; Pennington, 1989</small>', { w: 284, cls: 'hidden' }) +
      I('dm3-pm-ask', 500, 272, '<div class="hd">レッドチームの質問</div><div class="dm3-q">ピーク時に決済プロバイダーが落ちたら、それでも支払いはできますか？</div>' +
        '<div class="dm3-ans hidden" id="dm3-pm-ans"><b>担当者：</b>はい、待機中のプロバイダーがあります。10 分の切り替え訓練を追加します</div>', { w: 284, cls: 'card red hidden' }) +
      moral('dm3-pm-moral', '失敗したと仮定し、理由を突き止め、まずそこを直す'),
    steps: [
      { line: pmAt('失敗を見つける'), say: 'ShopCo のチームは、新しいチェックアウトを <b>6 週間</b>で公開する計画です。全員がうまくいくと確信しています。', run: function (a) {
        a.show('dm3-pm-plan ' + pmFigIds); mood(a, pmFigIds, 'hap');
      }, wait: 3000 },
      { line: pmAt('- 楽観', '- 人は計画への疑問'), say: '計画は実際より安全に見えるものです。<b>Mei</b> には不安がありますが、明るい雰囲気の中ではその不安は口に出されません。', run: function (a) {
        mood(a, 'dm3-pm-p3', null);
        a.show('dm3-pm-th dm3-pm-thd1 dm3-pm-thd2'); a.text('dm3-pm-th', '前回のセールでは決済ページが遅かった…言うべきかな？'); a.flash('dm3-pm-th');
      }, wait: 3400 },
      { line: pmAt('# プレモーテムの手順', '1. 「6 か月後'), say: 'Kai が<b>プレモーテム</b>を行います：「6 か月後、公開が<b>失敗した</b>と想像してください。なぜでしょう？」', run: function (a) {
        a.hide('dm3-pm-th dm3-pm-thd1 dm3-pm-thd2'); a.show('dm3-pm-head'); a.flash('dm3-pm-head');
        mood(a, pmFigIds, null);
      }, wait: 3200 },
      { line: pmAt('2. 各自が'), say: 'まず全員が<b>1 人で</b>理由を書きます。こうすれば、声の大きい人に流されません。Ravi は 2 つ見つけます。', run: function (a) {
        a.show(ids('dm3-pm-n', range(PM_TEAM.length))); a.flash(ids('dm3-pm-n', range(PM_TEAM.length)));
      }, wait: 3000 },
      { line: pmAt('3. 1 人 1 つずつ'), say: 'リストが出そろうまで、順番に<b>1 人 1 つずつ</b>理由を共有します。Mei の不安もボードに載りました。', run: function (a) {
        a.hide(ids('dm3-pm-n', range(PM_TEAM.length))); a.show('dm3-pm-board');
        PM_RISK.forEach(function (r, k) { a.later(250 * k, function () { a.show('dm3-pm-row' + k); }); });
        mood(a, 'dm3-pm-p3', 'hap');
      }, wait: 3400 },
      { line: pmAt('4. 採点'), say: '各理由に<b>発生可能性</b> × <b>影響度</b>を 1〜5 で付けます。「セールのピーク時にサイトが遅い」は 4 × 4 = <b>16</b> です。', run: function (a) {
        PM_RISK.forEach(function (r, k) {
          a.text('dm3-pm-l' + k, r.L); a.text('dm3-pm-i' + k, r.I); a.text('dm3-pm-s' + k, r.s);
          tone(a, 'dm3-pm-row' + k, r.s >= 15 ? 'red' : r.s >= 10 ? 'amber' : 'gray');
        });
        a.flash(ids('dm3-pm-s', range(PM_RISK.length)));
      }, wait: 3400 },
      { line: pmAt('5. 上位リスクに対策'), say: '<b>上位 3 つ</b>には、それぞれアクションと<b>担当者</b>を決めます。残りは記録して見守ります。', run: function (a) {
        a.hide('dm3-pm-head'); a.show('dm3-pm-fix ' + ids('dm3-pm-k', PM_TOP)); a.add(ids('dm3-pm-row', PM_REST), 'dm3-dim');
        a.set('dm3-pm-conf', '上位 3 リスクに担当者あり'); tone(a, 'dm3-pm-conf', 'green');
      }, wait: 3600 },
      { line: pmAt('- 失敗を確実と想像', '- 疑問を言っても安全'), say: '効く理由：失敗を<b>確実</b>なものとして扱うと、より多くの理由が見つかり、疑問を言うことが仕事の当たり前の一部になります。', run: function (a) {
        a.show('dm3-pm-why'); a.flash('dm3-pm-why');
      }, wait: 3600 },
      { line: pmAt('# レッドチーム', '- 別のグループ', '- 攻撃するのは計画', '- 担当者が回答'), say: '外部の<b>レッドチーム</b>が、人ではなく計画を攻撃します。担当者は回答するか、計画を変えます。', run: function (a) {
        a.hide('dm3-pm-why'); a.show('dm3-pm-rt dm3-pm-r0 dm3-pm-r1 dm3-pm-ask'); a.flash('dm3-pm-ask');
        a.later(1300, function () { a.show('dm3-pm-ans'); a.flash('dm3-pm-ans'); });
      }, wait: 4000 },
      { line: pmAt('- 30–45 分', '- 拒否権ではない'), say: '決定を確定する前に、短く行います。目的は計画を止めることではなく、<b>改善策のリスト</b>です。', run: function (a) {
        mood(a, pmFigIds + ' dm3-pm-r0 dm3-pm-r1', 'hap'); a.show('dm3-pm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Groupthink & Healthy Dissent ======================= */
  var gtCode = [
    '# 集団思考と健全な反対意見',
    '集団思考：最善の答えよりも',
    '  合意を優先すること（Irving Janis, 1972）',
    '',
    '# どう現れるか',
    '- リーダーが最初に意見を言う',
    '- 沈黙が同意と受け取られる',
    '- 疑問を胸にしまう（自己検閲）',
    '- 反対者は周りに合わせる圧力を感じる',
    '- 100% 合意しているように見える',
    '',
    '# 健全な反対意見：役立つこと',
    '- リーダーは最後に話す',
    '- まず全員が 1 人で意見を書く',
    '- 持ち回りの反対役（devil’s advocate）',
    '- 外部の視点を取り入れる',
    '- 反対した人に感謝する',
    '',
    '# 決定のあと',
    '- 反対してもコミット：議論し、決まれば全力で',
    '- 懸念を書き留め、あとで見直す'
  ];
  var gtAt = finder(gtCode, 'groupthink');
  /* says: what they said out loud; thinks: their private view; vote: written vote alone ('A' = for Plan A, 'N' = not yet) */
  var GT = [
    { n: 'Ana', r: 'デザイン', x: 24, t: 'purple', says: '「もちろん！」', thinks: '高齢の顧客は電話してくる', vote: 'N' },
    { n: 'Ravi', r: 'エンジニア', x: 104, t: 'green', says: '（うなずく）', thinks: 'チャット担当が少なすぎる', vote: 'N' },
    { n: 'Kai', r: 'チームリーダー', x: 184, t: 'amber dm3-mgr', says: '「プラン A！」', thinks: 'プラン A に賛成', vote: 'A' },
    { n: 'Mei', r: 'サポート', x: 264, t: 'blue', says: '（沈黙）', thinks: 'まだデータがない', vote: 'N' },
    { n: 'Jo', r: '営業', x: 344, t: 'red', says: '「賛成」', thinks: 'プラン A に賛成', vote: 'A' }
  ];
  var GT_LEAD = 2;
  var gtFor = GT.filter(function (p) { return p.vote === 'A'; }).length;
  var gtNot = GT.length - gtFor;
  var GT_DOUBT = range(GT.length).filter(function (k) { return GT[k].vote !== 'A'; });
  if (GT.length !== 5 || gtFor !== 2 || gtNot !== 3 || GT_DOUBT.join() !== '0,1,3' || GT[GT_LEAD].vote !== 'A') throw new Error('groupthink: data');
  var gtFigIds = ids('dm3-gt-p', range(GT.length));
  var chat = function (a, lines) {
    a.text('dm3-gt-log', lines.map(function (l) {
      return '<div class="dm3-line"><b class="' + GT[l[0]].t.split(' ')[0] + '">' + GT[l[0]].n + '</b><span>' + l[1] + '</span></div>';
    }).join(''));
  };
  var speak = function (a, k) { a.rm(gtFigIds, 'glow'); if (k >= 0) a.add('dm3-gt-p' + k, 'glow'); };
  S.push({
    level: 'adv', id: 'groupthink', title: '集団思考と健全な反対意見', pillar: 'グループでの意思決定', file: 'groupthink.md',
    tag: 'グループが最善の答えよりも<b>合意</b>を求めると、疑問は声にならなくなります。いくつかのシンプルな習慣で、それを取り戻せます。',
    code: gtCode.join('\n'),
    html:
      I('dm3-gt-plan', 24, 16, '<div class="hd">議題</div><div class="dm3-planrow"><b id="dm3-gt-pt">プラン A：顧客サポートをすべてチャットのみに移行</b></div>',
        { w: 440, cls: 'card blue hidden' }) +
      I('dm3-gt-chat', 24, 98, '<div class="hd">会議にて</div><div id="dm3-gt-log"></div>', { w: 440, h: 128, cls: 'card gray hidden' }) +
      GT.map(function (p, k) {
        return fig('dm3-gt-p' + k, p.x, 266, p.n, p.r, p.t + ' hidden') +
          (p.vote === 'A' ? '' : I('dm3-gt-q' + k, p.x + 44, 246, '?', { w: 22, cls: 'dm3-tag blue dm3-qm hidden' }));
      }).join('') +
      I('dm3-gt-da', 84, 240, '反対役', { cls: 'dm3-tag red hidden' }) +
      I('dm3-gt-tbl', 480, 54, '<div class="hd">口に出すこと vs 心の中</div>' +
        '<div class="dm3-grow dm3-rhead"><span>誰</span><i>発言</i><b>本音</b></div>' +
        GT.map(function (p, k) {
          return '<div class="dm3-grow" id="dm3-gt-row' + k + '"><span>' + p.n + '</span><i>' + p.says + '</i>' +
            '<b class="hidden" id="dm3-gt-th' + k + '">' + p.thinks + '</b></div>';
        }).join(''), { w: 304, cls: 'card amber hidden' }) +
      I('dm3-gt-t1', 480, 276, '<span class="chip amber">口頭では ' + GT.length + ' / ' + GT.length + ' 人がプラン A に賛成</span>', { w: 304, cls: 'hidden' }) +
      I('dm3-gt-t2', 480, 314, '<span class="chip green">1 人で書くと ' + gtFor + ' 人が賛成 · ' + gtNot + ' 人が保留</span>', { w: 304, cls: 'hidden' }) +
      I('dm3-gt-out', 480, 352, '<span class="chip purple">外部の視点：実際の通話を 10 件聞く</span>', { w: 304, cls: 'hidden' }) +
      moral('dm3-gt-moral', '反対意見を言いやすくし、そのうえで全員でコミットする'),
    steps: [
      { line: gtAt('集団思考：', '  合意を優先すること', '- リーダーが最初に意見を言う'), say: 'チームリーダーの Kai が、まず自分の意見を述べます：「<b>プラン A</b> がいいと思う。みんな賛成だよね？」', run: function (a) {
        a.show('dm3-gt-plan dm3-gt-chat ' + gtFigIds); mood(a, 'dm3-gt-p' + GT_LEAD, 'hap'); speak(a, GT_LEAD);
        chat(a, [[GT_LEAD, 'プラン A がいいと思う。みんな賛成だよね？']]);
      }, wait: 3200 },
      { line: gtAt('- 沈黙が同意と', '- 100% 合意'), say: '皆うなずくか、黙っています。部屋は一致しているように<b>見えます</b>：5 人中 5 人がプラン A に賛成。', run: function (a) {
        speak(a, -1); a.show('dm3-gt-tbl dm3-gt-t1'); a.flash('dm3-gt-t1');
        mood(a, gtFigIds, 'hap');
        chat(a, [[GT_LEAD, 'プラン A がいいと思う。みんな賛成だよね？'], [0, 'もちろん！'], [4, '賛成です。']]);
      }, wait: 3400 },
      { line: gtAt('- 疑問を胸に'), say: '内心では、<b>5 人中 3 人</b>が疑問を抱えています。誰も、物事を遅らせる人にはなりたくないのです。', run: function (a) {
        a.show(ids('dm3-gt-th', range(GT.length)) + ' ' + ids('dm3-gt-q', GT_DOUBT)); a.flash(ids('dm3-gt-q', GT_DOUBT));
        mood(a, ids('dm3-gt-p', GT_DOUBT), null);
        GT_DOUBT.forEach(function (k) { tone(a, 'dm3-gt-row' + k, 'red'); });
      }, wait: 3400 },
      { line: gtAt('- 反対者は'), say: 'Ana が声を上げます。返ってきた「前向きにいこう」という言葉が、<b>疑問は歓迎されない</b>ことを全員に伝えます。', run: function (a) {
        speak(a, 0); mood(a, 'dm3-gt-p0', 'sad');
        chat(a, [[0, '心配です。高齢のお客様の多くは電話をかけてきます。'], [4, '前向きにいこう。早く進めないと。'], [GT_LEAD, 'そうだね。次の議題へ。']]);
      }, wait: 3600 },
      { line: gtAt('- リーダーは最後に話す', '- まず全員が'), say: '翌週、Kai は<b>最後に話し</b>、まず全員が<b>1 人で</b>意見を書きます：賛成 2、保留 3。', run: function (a) {
        speak(a, -1); mood(a, gtFigIds, null); a.hide(ids('dm3-gt-q', GT_DOUBT));
        a.show('dm3-gt-t2'); a.add('dm3-gt-t1', 'dm3-dim'); a.flash('dm3-gt-t2');
        chat(a, [[GT_LEAD, '私が話す前に、まず各自 1 人で意見を書いてください。'], [GT_LEAD, '賛成 2、保留 3。疑問を聞かせてください。']]);
      }, wait: 3800 },
      { line: gtAt('- 持ち回りの反対役（devil’s advocate）', '- 外部の視点を取り入れる'), say: 'Ravi は今週の<b>反対役</b>です。反対意見を言うのが Ravi の役目なので、安心して言えます。さらに<b>外部の視点</b>も取り入れます。', run: function (a) {
        a.show('dm3-gt-da dm3-gt-out'); a.flash('dm3-gt-da'); speak(a, 1);
        chat(a, [[1, '反対役として：チャットの待ち時間が 20 分になったらどうしますか？'], [3, 'まず実際のサポート通話を 10 件聞いてみてはどうでしょう。']]);
      }, wait: 3800 },
      { line: gtAt('- 反対した人に感謝'), say: 'Kai は反対した人たちに<b>感謝</b>します。次からは、疑問がもっと早く出てくるようになります。', run: function (a) {
        speak(a, GT_LEAD); mood(a, 'dm3-gt-p0 dm3-gt-p' + GT_LEAD, 'hap');
        chat(a, [[GT_LEAD, 'Ana、Ravi、ありがとう。まさに聞きたかった意見です。'], [0, '高齢のお客様向けに電話サポートを残せませんか？']]);
      }, wait: 3400 },
      { line: gtAt('- 反対してもコミット', '- 懸念を書き留め'), say: 'チームは<b>プラン A+</b> を選びます。全員が気に入ったわけではありませんが、全員が<b>コミット</b>し、懸念は見直しのために書き留められます。', run: function (a) {
        speak(a, -1); mood(a, gtFigIds, 'hap');
        a.set('dm3-gt-pt', 'プラン A+：チャット優先、電話は 3 か月残し、その後見直す');
        GT.forEach(function (p, k) { tone(a, 'dm3-gt-row' + k, 'green'); });
        chat(a, [[GT_LEAD, '決定：プラン A+。3 か月後に待ち時間を見直します。'], [1, '第一希望ではないけど、協力します。']]);
      }, wait: 3800 },
      { say: '合意に価値があるのは、<b>反対することもできた</b>場合だけです。', run: function (a) {
        a.show('dm3-gt-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. One-Way vs Two-Way Doors ======================= */
  var rdCode = [
    '# 一方通行と双方向のドア',
    '問い：間違っていたら、元に戻すのはどれほど難しいか？',
    '',
    '# 双方向のドア（簡単に戻せる）',
    '- 数日で、低コストで元に戻せる',
    '- 少人数で素早く決める',
    '- 欲しい情報の約 70% で動く',
    '- 結果を見て調整する',
    '',
    '# 一方通行のドア（戻すのが難しい）',
    '- 元に戻すのに数か月、または不可能',
    '- ペースを落とす：選択肢を増やし、多くの声を聞く',
    '- プレモーテムを行い、一晩寝かせる',
    '',
    '# よくある間違い',
    '- すべての選択を一方通行扱い：遅くなる',
    '- 本当の一方通行のドアで急ぐ',
    '',
    '# 一方通行を双方向に変える',
    '- パイロット、試用期間、段階的ロールアウト',
    '- 短い契約、撤退の選択肢',
    '- 削除の前にアーカイブ'
  ];
  var rdAt = finder(rdCode, 'reversible-decisions');
  /* decisions: text, days to undo (Infinity = never), expected door key; two-way if undo <= RD_LIMIT days */
  var RD_LIMIT = 7, RD_SLOW = 14, RD_FAST = 1;
  var RD = [
    { t: '購入ボタンの新しい色', undo: 0.5, u: '戻す：数時間', door: 'two' },
    { t: '5 年間のオフィス賃貸契約に署名', undo: 1825, u: '戻す：数年', door: 'one' },
    { t: 'ユーザーの 5% で価格テスト', undo: 1, u: '戻す：1 日', door: 'two' },
    { t: '古い顧客記録を削除', undo: Infinity, u: '戻す：不可能', door: 'one' },
    { t: '新しいチャットツールを 30 日間試用', undo: 2, u: '戻す：2 日', door: 'two' },
    { t: 'アプリを新しいデータベースに移行', undo: 180, u: '戻す：約 6 か月', door: 'one' }
  ];
  var RD_TWO = range(RD.length).filter(function (k) { return RD[k].undo <= RD_LIMIT; });
  var RD_ONE = range(RD.length).filter(function (k) { return RD[k].undo > RD_LIMIT; });
  RD_TWO.concat(RD_ONE).forEach(function (k) { if ((RD[k].undo <= RD_LIMIT ? 'two' : 'one') !== RD[k].door) throw new Error('reversible-decisions: door'); });
  var rdAllSlow = RD.length * RD_SLOW;
  var rdMatched = RD_ONE.length * RD_SLOW + RD_TWO.length * RD_FAST;
  if (RD_TWO.join() !== '0,2,4' || RD_ONE.join() !== '1,3,5' || rdAllSlow !== 84 || rdMatched !== 45) throw new Error('reversible-decisions: data');
  var RD_BAR = 180; /* px for the longest bar */
  var rdSlot = function (k) {
    var two = RD_TWO.indexOf(k) >= 0, j = two ? RD_TWO.indexOf(k) : RD_ONE.indexOf(k);
    return [two ? 298 : 556, 130 + j * 52];
  };
  var DOOR = function (two) {
    return '<svg class="dm3-door" viewBox="0 0 44 48" aria-hidden="true"><rect class="dm3-fr" x="6" y="4" width="22" height="40" rx="2"/>' +
      '<path class="dm3-lf" d="M6 4 L20 9 L20 48 L6 44 Z"/>' +
      (two ? '<path class="dm3-ar" d="M30 18 H42 M38 14 L42 18 L38 22 M42 30 H30 M34 26 L30 30 L34 34"/>'
        : '<path class="dm3-ar" d="M30 24 H42 M38 20 L42 24 L38 28"/>') + '</svg>';
  };
  var rdIds = ids('dm3-rd-d', range(RD.length));
  S.push({
    level: 'adv', id: 'reversible-decisions', title: '一方通行と双方向のドア', pillar: '速度', file: 'reversible-decisions.md',
    tag: 'ほとんどの決定は<b>簡単に元に戻せます</b>。だから素早く決めましょう。じっくり慎重に考えるのは、<b>取り消せない</b>少数の決定のためにとっておきます。',
    code: rdCode.join('\n'),
    html:
      I('dm3-rd-inl', 24, 38, '今週の決定', { cls: 'dm3-lbl hidden' }) +
      I('dm3-rd-two', 290, 64, '<div class="dm3-dh">' + DOOR(true) + '<div><b>双方向のドア</b><small>簡単に戻せる</small></div></div>',
        { w: 236, h: 234, cls: 'dm3-panel green hidden' }) +
      I('dm3-rd-one', 548, 64, '<div class="dm3-dh">' + DOOR(false) + '<div><b>一方通行のドア</b><small>戻すのが難しい</small></div></div>',
        { w: 236, h: 234, cls: 'dm3-panel red hidden' }) +
      RD.map(function (d, k) {
        return I('dm3-rd-d' + k, 24, 64 + k * 46, '<b>' + d.t + '</b><small id="dm3-rd-u' + k + '">' + d.u + '</small>',
          { w: 220, h: 40, cls: 'dm3-dec gray hidden' });
      }).join('') +
      I('dm3-rd-r2', 290, 312, '<span class="chip green">1 日で決める</span><span class="chip green">少人数</span><span class="chip green">情報は約 70%</span>',
        { w: 236, cls: 'dm3-chips hidden' }) +
      I('dm3-rd-r1', 548, 312, '<span class="chip red">ペースを落とす</span><span class="chip red">より多くの声</span><span class="chip red">プレモーテム</span>',
        { w: 236, cls: 'dm3-chips hidden' }) +
      I('dm3-rd-q', 24, 348, '<span class="chip big amber">間違っていたら、元に戻すのはどれほど難しい？</span>', { w: 500, cls: 'hidden' }) +
      I('dm3-rd-bars', 24, 64, '<div class="hd">待ち時間 · 6 件の決定</div>' +
        '<div class="dm3-bl">すべてを一方通行として扱う</div><div class="dm3-bar red" style="width:' + RD_BAR + 'px"><b>' + rdAllSlow + ' 日</b></div>' +
        '<div class="dm3-bl">ドアに合わせて速度を変える</div><div class="dm3-bar green" style="width:' + Math.round(RD_BAR * rdMatched / rdAllSlow) + 'px"><b>' + rdMatched + ' 日</b></div>' +
        '<small class="dm3-sub">遅い = ' + RD_SLOW + ' 日、速い = ' + RD_FAST + ' 日</small>' +
        '<div class="dm3-warn">✗ ただし賃貸契約や削除は決して急がない</div>', { w: 244, cls: 'card amber hidden' }) +
      I('dm3-rd-conv', 24, 64, '<div class="hd">より双方向にする</div>' +
        '<div class="dm3-cv"><span>5 年の賃貸契約</span><b>1 年 + 延長オプション</b></div>' +
        '<div class="dm3-cv"><span>記録の削除</span><b>90 日間アーカイブしてから削除</b></div>' +
        '<div class="dm3-cv"><span>新しいデータベース</span><b>まず両方を並行稼働</b></div>', { w: 244, cls: 'card green hidden' }) +
      moral('dm3-rd-moral', '双方向のドアは素早く、一方通行のドアは慎重に'),
    steps: [
      { line: rdAt('問い：間違っていたら'), say: 'ShopCo には今週<b>6 つの決定</b>があります。それぞれの鍵となる問いは、「間違っていたら、<b>元に戻す</b>のはどれほど難しいか？」です。', run: function (a) {
        a.show('dm3-rd-inl dm3-rd-q ' + rdIds); a.flash('dm3-rd-q');
      }, wait: 3200 },
      { line: rdAt('# 双方向のドア', '# 一方通行のドア'), say: 'ある選択は<b>双方向のドア</b>です。部屋が気に入らなければ、また外に出られます。ほかの選択は<b>一方通行</b>です。', run: function (a) {
        a.show('dm3-rd-two dm3-rd-one'); a.flash('dm3-rd-two dm3-rd-one');
      }, wait: 3200 },
      { line: rdAt('- 数日で'), say: 'ボタンの色、5% での価格テスト、30 日間の試用：どれも<b>数日</b>で元に戻せます。双方向のドアです。', run: function (a) {
        a.hide('dm3-rd-inl');
        RD_TWO.forEach(function (k, j) { a.later(300 * j, function () { var p = rdSlot(k); a.move('dm3-rd-d' + k, p[0], p[1]); tone(a, 'dm3-rd-d' + k, 'green'); }); });
      }, wait: 3400 },
      { line: rdAt('- 元に戻すのに数か月'), say: '5 年の賃貸契約、削除した記録、データベースの移行：戻すのに数か月かかるか、<b>二度と</b>戻せません。一方通行のドアです。', run: function (a) {
        a.hide('dm3-rd-inl');
        RD_ONE.forEach(function (k, j) { a.later(300 * j, function () { var p = rdSlot(k); a.move('dm3-rd-d' + k, p[0], p[1]); tone(a, 'dm3-rd-d' + k, 'red'); }); });
      }, wait: 3400 },
      { line: rdAt('- 少人数で素早く', '- 欲しい情報の約 70%', '- 結果を見て'), say: '双方向のドア：少人数で、情報が約 70% そろったら<b>素早く</b>決めます。結果を見て調整します。', run: function (a) {
        a.hide('dm3-rd-q'); a.show('dm3-rd-r2'); a.flash('dm3-rd-r2');
      }, wait: 3400 },
      { line: rdAt('- ペースを落とす', '- プレモーテムを行い'), say: '一方通行のドア：<b>ペースを落とします</b>。選択肢を増やし、多くの声を聞き、プレモーテムを行います。', run: function (a) {
        a.show('dm3-rd-r1'); a.flash('dm3-rd-r1');
      }, wait: 3400 },
      { line: rdAt('- すべての選択を', '- 本当の一方通行'), say: '6 つすべてを一方通行として扱うと、待ち時間は <b>' + rdAllSlow + ' 日</b>。ドアに合わせて速度を変えれば <b>' + rdMatched + ' 日</b>です。', run: function (a) {
        a.show('dm3-rd-bars'); a.flash('dm3-rd-bars');
      }, wait: 3800 },
      { line: rdAt('- パイロット、試用期間', '- 短い契約', '- 削除の前に'), say: 'さらに良いのは、一方通行のドアを<b>双方向</b>に変えることです：賃貸契約を短くする、削除の前にアーカイブする、まず両方のシステムを動かす。', run: function (a) {
        a.hide('dm3-rd-bars'); a.show('dm3-rd-conv'); a.flash('dm3-rd-conv');
        RD_ONE.forEach(function (k) { a.add('dm3-rd-d' + k, 'dm3-soft'); });
      }, wait: 3800 },
      { say: 'ほとんどのドアは両方向に開きます。そうしたドアは<b>素早く</b>通り、残りはじっくり時間をかけましょう。', run: function (a) {
        a.show('dm3-rd-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pre-mortem': {
      facts: [
        ['プレモーテム（Pre-mortem）', 'Gary Klein の手法（Harvard Business Review, 2007）：プロジェクトが失敗したと仮定し、その理由を説明する'],
        ['予見的後知恵（Prospective hindsight）', 'Mitchell, Russo & Pennington（1989）：出来事がすでに起きたと想像すると、人が見つける理由の数が約 30% 増えた'],
        ['計画錯誤（Planning fallacy）', 'Kahneman & Tversky：人は自分の計画の時間・コスト・リスクを過小評価しがち'],
        ['リスクスコア', '発生可能性 × 影響度（各 1–5）。順位付けのための簡単な方法で、精密な測定ではない'],
        ['レッドチーム', '計画を打ち破ろうとする独立したグループ。セキュリティ、軍事、戦略レビューで一般的']
      ],
      pitfalls: [
        '1 人で書く前に口頭で議論すること：最初の発言や最も上の立場の人の声がリストを左右します。',
        '責任追及の場にすること。人ではなく、計画について話しましょう。',
        'リスクを挙げても、担当者やアクションを決めないこと。',
        '決定が確定し、誰も何も変えられなくなってから行うこと。',
        'レッドチームに拒否権で「勝たせる」こと：レッドチームは担当者に情報を与える役で、決めるのは担当者です。'
      ],
      uses: [
        '製品の公開、移行、大規模リリース。',
        '重要ポジションの採用や、新しいチームの立ち上げ。',
        '個人の計画：転職や海外移住。',
        'セキュリティレビュー（レッドチームが侵入を試みる）。'
      ],
      interview: [
        { q: '来月始まるプロジェクトで、プレモーテムをどう進めますか？', a: '30–45 分で行います。「6 か月後、プロジェクトは失敗した」と伝えます。全員が 1 人で理由を書き（5 分）、順番に 1 人 1 つずつ共有し、発生可能性 × 影響度で採点し、上位 3 つにアクションと担当者を決めます。次のマイルストーンでリストを見直します。' },
        { q: 'レッドチームはプレモーテムとどう違いますか？', a: 'プレモーテムはチーム自身の想像力を使います。レッドチームは別のグループで、多くの場合新鮮な目を持ち、計画を攻撃するのが役目です。どちらも改善策を生み出し、決めるのは担当者です。' }
      ]
    },
    'groupthink': {
      facts: [
        ['集団思考（Groupthink）', 'Irving Janis（1972）：調和を求めるグループの願いが、選択肢の現実的な検討に勝ってしまうこと'],
        ['Janis が挙げた症状', '例：不敗の幻想、自己検閲、全員一致の幻想、反対者への圧力、「マインドガード」（mindguards）'],
        ['Asch の同調実験', '1950 年代、多くの人が集団に合わせて明らかに間違った答えを言うことがあった。味方が 1 人いるだけで、それはずっと少なくなった'],
        ['反対役（Devil’s advocate）', '計画に反対する立場で議論する役。1 人に固定されないよう持ち回りにする'],
        ['反対してもコミットする（Disagree and commit）', '決定前はオープンに議論し、決まったら全面的に支持する']
      ],
      pitfalls: [
        'リーダーが冒頭で「最初の考えを共有するだけ」と言うこと：それがアンカーになります。',
        '沈黙やうなずきを同意と受け取ること。特にオンライン会議で。',
        '誰も本気で耳を傾けない、形だけの反対役。',
        '悪い知らせを伝えた人を罰すること。表情や冗談であっても。',
        '調和と合意を混同すること：大きな会議ではめったに反対しない文化もあるので、書面や 1 対 1 で尋ねましょう。'
      ],
      uses: [
        'リーダーシップ会議や計画会議。',
        '採用面接パネル：振り返りの前に、各面接官が 1 人で採点します。',
        'インシデントレビューや設計レビュー。',
        'オープンに反対することがリスクに感じられる、異文化混成のチーム。'
      ],
      interview: [
        { q: '会議を主導していて、全員がすぐにあなたに賛成しました。どうしますか？', a: '警告サインとして受け止めます。まず書面で意見を集め、反対役を指名し、「何があれば失敗するか？」と問い、懸念を挙げた人に感謝します。' },
        { q: '「反対してもコミットする」とはどういう意味で、何があれば公平と言えますか？', a: 'オープンに議論し、そのあと最終決定を全面的に支持することです。本当に意見を聞いてもらえた、理由が説明された、懸念が書き留められあとで見直される、という場合に公平と言えます。' }
      ]
    },
    'reversible-decisions': {
      facts: [
        ['タイプ 1 / タイプ 2', 'Amazon の 2015 年の株主への手紙で広まった考え方：一方通行（タイプ 1）の決定は慎重に、双方向（タイプ 2）の決定は素早く'],
        ['約 70% ルール', '2016 年の手紙では、ほとんどの決定は欲しい情報の約 70% がそろった時点で下すべきだとしている'],
        ['可逆性', '元に戻すコストと時間で考える：お金、信頼、データ、人のキャリア'],
        ['選択肢', '試用期間、パイロット、解約条項によって、一方通行のドアを部分的に双方向にできる。多くの場合わずかなコストで'],
        ['遅延コスト', '遅い決定にもコストがある：学びの損失、時間の損失、エネルギーの損失']
      ],
      pitfalls: [
        'すべての決定に同じ重いプロセスを使うこと。',
        '元に戻すと顧客、データ、信頼を損なうのに、その決定を「双方向」と呼ぶこと。',
        '隠れた一方通行の部分を見落とすこと：公式発表、人員削減、データ削除。',
        'うまくいっていない双方向の決定を、実際には一度も元に戻さないこと。'
      ],
      uses: [
        '製品の実験や A/B テスト（双方向）。',
        '契約、採用、アーキテクチャ、データ削除（多くは一方通行）。',
        'チームのプロセス変更：「4 週間試してみよう」。',
        '個人の選択：学位を取る前に講座を試す。'
      ],
      interview: [
        { q: '1 つの決定にどれだけ時間をかけるか、どう判断しますか？', a: '元に戻すコストがどれほど高いか、影響がどれほど大きいかを問います。簡単に戻せるなら、少人数で素早く決めて結果を見守ります。戻すのが難しいなら、ペースを落とし、選択肢を広げ、プレモーテムを行います。' },
        { q: '一方通行のドアを双方向のドアに変える例を挙げてください。', a: '全ユーザーを一度に移行する代わりに、フィーチャーフラグの裏で 5% に展開し、旧システムも動かし続けます。そうすれば問題が出たときに切り戻せます。' }
      ]
    }
  });
})();

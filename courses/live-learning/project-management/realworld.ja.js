/* Project Management track — Real world lessons (level 'pro'): rescuing a late project, kicking off a fixed-price
 * project, closing a project well. Builder B.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a deep link
 * or fast-forward lands on the same picture as live playback. Numbers come from fixed data with throw checks.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed pmg-b-); generic pmg-b- panel/list/table classes live in advanced.css. */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('project-management realworld: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s).split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  var lit = function (a, all, on) {
    a.rm(all, 'pmg-b-on');
    if (words(on).length) a.add(words(on), 'pmg-b-on');
  };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var li = function (html, cls) { return '<div class="pmg-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var cap = function (t) { return '<div class="pmg-b-cap">' + t + '</div>'; };
  var kv = function (k, v, cls) { return '<div class="pmg-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="pmg-b-fsvg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pmg-b-fbd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pmg-b-fhd" cx="32" cy="20" r="14"/>' +
    '<circle class="pmg-b-feye" cx="27" cy="18.5" r="1.8"/><circle class="pmg-b-feye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pmg-b-fmo pmg-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pmg-b-fmo pmg-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pmg-b-fmo pmg-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pmg-b-fig ' + (t || 'gray') + ' hidden' });
  };
  var mood = function (a, ids, m) { a.rm(ids, 'pmg-b-hap pmg-b-sad'); if (m) a.add(ids, 'pmg-b-' + m); };
  var bub = function (id, x, y, w, tail, t) { return I(id, x, y, '', { w: w, cls: 'pmg-b-bub pmg-b-' + tail + ' ' + (t || 'gray') + ' hidden' }); };
  /* a checklist with ticks up to `done` and the current item highlighted */
  var checklist = function (title, items, done, cur) {
    return hd(title) + items.map(function (t, k) {
      return '<div class="pmg-b-ck' + (k < done ? ' pmg-b-ckd' : '') + (k === cur ? ' pmg-b-ckc' : '') + '"><i>' + (k < done ? '✓' : k + 1) + '</i><span>' + t + '</span></div>';
    }).join('');
  };

  var S = [];

  /* ======================= 1. Case: rescuing a late project ======================= */
  var rsCode = [
    '# ケース：遅れたプロジェクトの立て直し',
    'Kumo Logistics · 倉庫アプリ、12 週中 8 週目',
    '状況報告は緑のまま 6 週間',
    '',
    '# 1 止まって事実を集める',
    '- 再見積もり：残作業をチームと見積もり直す',
    '- 評価と証拠：実際のキャパシティと比べる',
    '',
    '# 2 原因を探す。犯人探しではなく',
    '',
    '# 3 選択肢を並べる',
    'スコープを削る · 期日を動かす · 人を増やす',
    'ファストトラッキング · 残業（短期間だけ）',
    '終盤に人を増やすと、かえって遅くなることが多い',
    '',
    '# 4 スコープの選別：must / should / could',
    '',
    '# 5 スポンサーと新しい計画に合意する',
    '- 言い訳ではなく、選択肢と数字を持っていく',
    '',
    '# 6 立て直しを見える形で進める',
    '- 毎週のバーンダウン、リスク、サプライズなし',
    '- 集中を守る：同時に進めるタスクを減らす'
  ];
  var rsAt = finder(rsCode);
  var RS_PEOPLE = 4, RS_WEEKS = 4, RS_OVERHEAD = 0.1;
  var rsGross = RS_PEOPLE * 5 * RS_WEEKS, rsCap = Math.round(rsGross * (1 - RS_OVERHEAD)), rsWeekCap = rsCap / RS_WEEKS;
  /* remaining work in person-days by MoSCoW class */
  var RS_SCOPE = [['Must', 64, 'red', '入庫スキャン · ピッキングリスト · 出荷確認'], ['Should', 34, 'amber', '返品 · 在庫アラート'], ['Could', 22, 'gray', 'ダッシュボード · ダークモード']];
  var rsLeft = sum(RS_SCOPE.map(function (s) { return s[1]; })), rsGap = rsLeft - rsCap;
  var rsR2Weeks = Math.ceil(RS_SCOPE[1][1] / rsWeekCap);
  var RS_BURN = [64, 50, 34, 17, 0];   /* must-have work left at the end of each recovery week */
  (function () {
    if (rsGross !== 80 || rsCap !== 72 || rsWeekCap !== 18) throw new Error('pg-rescue: capacity');
    if (rsLeft !== 120 || rsGap !== 48 || RS_SCOPE[0][1] > rsCap || rsR2Weeks !== 2) throw new Error('pg-rescue: scope');
    if (RS_BURN[0] !== RS_SCOPE[0][1] || RS_BURN[RS_WEEKS] !== 0) throw new Error('pg-rescue: burndown ends');
    for (var w = 1; w <= RS_WEEKS; w++) if (RS_BURN[w - 1] - RS_BURN[w] > rsWeekCap) throw new Error('pg-rescue: burndown above capacity');
  })();
  var RS_STATUS = ['第 3 週', '第 4 週', '5 週', '第 6 週', '7 週', '8 週'];
  var RS_CAUSES = [
    ['スコープ', '記録されない依頼でスコープが約 30% 増加', 'amber'],
    ['人', '4 週目にリード開発者が別プロジェクトへ異動', 'red'],
    ['要件定義', 'スキャナーのフロールールが不明確で、2 回作り直し', 'purple'],
    ['集中', '全員が 4 つ以上のタスクを同時に抱えている', 'blue']
  ];
  var RS_OPT = [
    ['スコープを削る', '期日にはマストを出荷', '公開時の機能が減る', 'green'],
    ['期日を動かす', '全作業が収まる', '繁忙期を逃す', 'amber'],
    ['2 人追加', '人手は増える… ただし後で', 'オンボーディングで今はチームが遅くなる', 'red'],
    ['ファストトラッキング', '構築と並行してテスト', '構築が変われば手戻り', 'amber'],
    ['残業', '少しだけ、1〜2 週間', '疲れた人はバグを作る', 'amber']
  ];
  /* burndown chart (480 x 330 svg) */
  var BX = function (w) { return 70 + w * 92; }, BY = function (v) { return 290 - v * 3.6; };
  var bpts = function (arr) { return arr.map(function (v, w) { return BX(w) + ',' + BY(v).toFixed(1); }).join(' '); };
  var rsSvg = (function () {
    var g = '';
    [0, 16, 32, 48, 64].forEach(function (v) {
      g += '<line class="pmg-b-gr" x1="70" x2="440" y1="' + BY(v) + '" y2="' + BY(v) + '"/><text class="pmg-b-tx pmg-b-r" x="60" y="' + (BY(v) + 4) + '">' + v + '</text>';
    });
    for (var w = 0; w <= RS_WEEKS; w++) g += '<text class="pmg-b-tx pmg-b-m" x="' + BX(w) + '" y="310">' + (w === 0 ? '開始' : '週 ' + w) + '</text>';
    g += '<text class="pmg-b-tx" x="12" y="40">残り人日（マスト）</text>' +
      '<line class="pmg-b-axl" x1="70" y1="290" x2="440" y2="290"/><line class="pmg-b-axl" x1="70" y1="290" x2="70" y2="50"/>' +
      '<polyline id="pmg-b-r-ideal" class="pmg-b-sv pmg-b-ideal" points="' + bpts([64, 48, 32, 16, 0]) + '"/>' +
      '<polyline id="pmg-b-r-act" class="pmg-b-ln pmg-b-burn" pathLength="1" points="' + bpts(RS_BURN) + '"/>' +
      RS_BURN.map(function (v, w) {
        return '<g id="pmg-b-r-d' + w + '" class="pmg-b-sv"><circle class="pmg-b-dot" cx="' + BX(w) + '" cy="' + BY(v).toFixed(1) + '" r="5"/>' +
          '<text class="pmg-b-tx pmg-b-b" x="' + (BX(w) + 9) + '" y="' + (BY(v) - 8).toFixed(1) + '">' + v + '</text></g>';
      }).join('') +
      '<g class="pmg-b-sv pmg-b-on"><line class="pmg-b-lgl pmg-b-idl" x1="280" x2="302" y1="72" y2="72"/><text class="pmg-b-tx pmg-b-b" x="310" y="76">理想</text>' +
      '<line class="pmg-b-lgl pmg-b-burnl" x1="280" x2="302" y1="92" y2="92"/><text class="pmg-b-tx pmg-b-b" x="310" y="96">実績</text></g>';
    return '<svg class="pmg-b-svg" viewBox="0 0 480 330" width="480" height="330" aria-hidden="true">' + g + '</svg>';
  })();
  var RS_DOTS = RS_BURN.map(function (v, w) { return 'pmg-b-r-d' + w; });
  var RS_ALL = ['pmg-b-r-main', 'pmg-b-r-side', 'pmg-b-r-chart', 'pmg-b-r-noa', 'pmg-b-r-ines', 'pmg-b-r-bn', 'pmg-b-r-bi', 'pmg-b-r-moral'];
  var RS_TALK = 'pmg-b-r-noa pmg-b-r-ines pmg-b-r-bn pmg-b-r-bi';
  var rsShow = function (a, main, side, items) {
    if (main) a.text('pmg-b-r-main', main);
    if (side) a.text('pmg-b-r-side', side);
    paint(a, RS_ALL, (main ? 'pmg-b-r-main ' : '') + (side ? 'pmg-b-r-side ' : '') + (items || ''));
  };
  var rsTalk = function (a, noa, ines, mn, mi) {
    a.text('pmg-b-r-bn', noa); a.text('pmg-b-r-bi', ines);
    mood(a, 'pmg-b-r-noa', mn); mood(a, 'pmg-b-r-ines', mi);
  };
  var hbar = function (label, v, max, t, note) {
    return '<div class="pmg-b-hb"><span>' + label + '</span><div><i class="' + t + '" style="width:' + (100 * v / max).toFixed(1) + '%">' + v + ' 人日</i></div>' + (note ? '<small>' + note + '</small>' : '') + '</div>';
  };
  S.push({
    level: 'pro', id: 'pg-rescue', title: 'ケース：遅れたプロジェクトの立て直し', pillar: 'ケーススタディ', file: 'rescue-plan.md',
    tag: '12 週中 8 週目で大幅な遅れ：<b>事実</b>を集め、<b>原因</b>を見つけ、意図してスコープを削り、守れる計画に合意します。',
    code: rsCode.join('\n'),
    html: I('pmg-b-r-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-r-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      I('pmg-b-r-chart', 16, 56, rsSvg, { w: 480, h: 330, cls: 'pmg-b-chart hidden' }) +
      bub('pmg-b-r-bi', 520, 64, 256, 'br', 'purple') +
      bub('pmg-b-r-bn', 520, 172, 256, 'bl', 'blue') +
      fig('pmg-b-r-noa', 548, 284, 'Noa', 'プロジェクトマネージャー', 'blue') +
      fig('pmg-b-r-ines', 684, 284, 'Ines', 'スポンサー', 'purple') +
      moral('pmg-b-r-moral', '早めに真実を伝え、意図してスコープを削り、チームを守る'),
    steps: [
      { line: rsAt('Kumo Logistics', '状況報告は緑'), say: 'Kumo Logistics の倉庫アプリは<b>12 週中 8 週目</b>です。報告はずっと緑でしたが、終わったスコープは<b>40%</b>だけ。Noa が引き継ぎを頼まれます。', run: function (a) {
        rsTalk(a, '2 日ください。本当の状況をつかみます。そのあと一緒に決めましょう。', '緑の報告が 6 回… それで今になって期日に間に合わないかもしれないって？', null, 'sad');
        rsShow(a, cap('週次の状況報告') + '<div class="pmg-b-row">' + RS_STATUS.map(function (w) { return '<span class="chip green">' + w + ' · 順調</span>'; }).join('') + '</div>' +
          cap('8 週目の実態') + '<div class="pmg-b-mel"><div class="pmg-b-melt"><i style="width:67%"></i><span>経過時間 67%</span></div>' +
          '<div class="pmg-b-melt pmg-b-red"><i style="width:40%"></i><span>完了スコープ 40%</span></div></div>' +
          li('<b>スイカ・プロジェクト</b>：外は緑、中は赤。', 'pmg-b-no'), null, RS_TALK);
      }, wait: 4400 },
      { line: rsAt('# 1 止まって', '- 再見積もり', '- 評価と証拠'), say: 'チームが残りの項目をすべて見積もり直します：<b>' + rsLeft + ' 人日</b>。4 週間の実際のキャパシティは <b>' + rsCap + '</b> しかありません。差は <b>' + rsGap + '</b>.', run: function (a) {
        rsShow(a, cap('残作業 vs キャパシティ（残り 4 週間）') + hbar('残作業', rsLeft, rsLeft, 'red', '作業する本人たちが再見積もり') +
          hbar('キャパシティ', rsCap, rsLeft, 'green', RS_PEOPLE + ' 人 × 5 日 × ' + RS_WEEKS + ' 週 = ' + rsGross + '、そこから ' + Math.round(RS_OVERHEAD * 100) + '% は会議とサポート') +
          kv('差', rsGap + ' 人日', 'red pmg-b-tot'),
          hd('Noa が事実をつかんだ方法') + li('チームと一緒に、項目ごとに') + li('実際のキャパシティだけを数えた') + li('まだ責めない、まだ約束しない', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: rsAt('# 2 原因を探す'), say: '犯人ではなく<b>原因</b>を探します。目立つ原因は 4 つ。それぞれに対策が必要です。でないと新しい計画も遅れます。', run: function (a) {
        rsShow(a, cap('なぜ遅れたのか？') + RS_CAUSES.map(function (c) { return '<div class="pmg-b-cause ' + c[2] + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join(''),
          hd('ブレームレスな問い') + li('「何が難しかった？」') + li('「最初に気づいたのはいつ？」') + li('「何があれば、もっと早く気づけた？」'));
      }, wait: 4200 },
      { line: rsAt('# 3 選択肢', 'スコープを削る', 'ファストトラッキング', '終盤に人を増やす'), say: '<b>すべての選択肢</b>を、その効果とリスクとともに並べます。この段階で人を増やすと、まずチームが<b>遅く</b>なることがよくあります（ブルックスの法則）。', run: function (a) {
        rsShow(a, cap('差を埋める選択肢（ ' + rsGap + '日分）') + '<table class="pmg-b-tbl"><tr><th>選択肢</th><th>効果</th><th>リスク</th></tr>' + RS_OPT.map(function (o) {
          return '<tr class="' + o[3] + '"><td><b>' + o[0] + '</b></td><td>' + o[1] + '</td><td>' + o[2] + '</td></tr>';
        }).join('') + '</table>', hd('ブルックスの法則') + li('新メンバーには、いちばん忙しい人たちによるオンボーディングが必要です。') + li('人が増える = 調整が増える。') + li('たいていは、いくつかの選択肢を組み合わせるのが最善です。', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: rsAt('# 4 スコープの選別'), say: '残りのスコープを顧客と選別します。<b>マスト</b>に必要なのは ' + RS_SCOPE[0][1] + ' 人日。キャパシティ ' + rsCap + 'に収まり、 ' + (rsCap - RS_SCOPE[0][1]) + ' の余裕があります。', run: function (a) {
        rsShow(a, cap('残りのスコープ · MoSCoW') + '<div class="pmg-b-stk">' + RS_SCOPE.map(function (s) {
          return '<i class="' + s[2] + '" style="width:' + (100 * s[1] / rsLeft).toFixed(1) + '%">' + s[0] + ' ' + s[1] + '</i>';
        }).join('') + '<em style="left:' + (100 * rsCap / rsLeft).toFixed(1) + '%">キャパシティ ' + rsCap + '</em></div>' +
          RS_SCOPE.map(function (s) { return kv(s[0], s[3], s[2]); }).join(''),
          hd('MoSCoW') + li('<b>Must</b>：これがないと公開できない') + li('<b>Should</b>：重要だが、少し後でもよい') + li('<b>Could</b>：あるとうれしい') + li('<b>Won’t</b>（今回は）：はっきり口に出す'));
      }, wait: 4400 },
      { line: rsAt('# 5 スポンサーと', '- 言い訳ではなく'), say: 'Noa は Ines に<b>選択肢と数字</b>を示します。合意内容：リリース 1 は期日どおりにマストを、リリース 2 は <b>' + rsR2Weeks + ' 週間</b>後にシュッドを出す。', run: function (a) {
        rsTalk(a, '期日にマスト、 ' + rsR2Weeks + ' 週間後にシュッド、クッドはバックログへ。または全部を 3 週間後ろにずらす案です。', 'リリースは 2 回で。繁忙期に必要なのはスキャンで、ダッシュボードじゃないわ。', 'hap', 'hap');
        rsShow(a, cap('提案') + kv('リリース 1 · 期日どおり', 'マスト · ' + RS_SCOPE[0][1] + ' 人日', 'green') + kv('リリース 2 · +' + rsR2Weeks + ' 週間', 'シュッド · ' + RS_SCOPE[1][1] + ' 人日', 'amber') +
          kv('バックログ', 'クッド · ' + RS_SCOPE[2][1] + ' 人日', 'gray') + li('リリース 2： ' + RS_SCOPE[1][1] + ' 人日 ÷ ' + rsWeekCap + ' 人日／週 ≈ ' + rsR2Weeks + ' 週間。') +
          li('決定を記録し、その日のうちに顧客へ伝えた。', 'pmg-b-ok'), null, RS_TALK);
      }, wait: 4600 },
      { line: rsAt('# 6 立て直し', '- 集中を守る'), say: 'ベースラインを引き直し、立て直しをオープンに進めます：短い毎日のチェックイン、Ines への毎週のバーンダウン、そして<b>1 人 1 タスク</b>ずつ。', run: function (a) {
        rsShow(a, cap('立て直しのリズム') + kv('毎日', '15 分のチェックイン：まず障害から') + kv('毎週', 'バーンダウン + 主要リスクを Ines へ') + kv('常に', '1 人が進めるタスクは 1 つ') +
          kv('変更', '新しい依頼はすべて → 変更ログ') + li('リード開発者が 4 週間フルタイムで復帰（もう一方のプロジェクトと合意）。', 'pmg-b-ok'),
          hd('原因への対策') + li('スコープ → 変更ログ') + li('人 → リード開発者が復帰') + li('要件 → 具体例で承認') + li('集中 → WIP 制限'));
      }, wait: 4400 },
      { line: rsAt('- 毎週のバーンダウン'), say: 'バーンダウンが毎週、真実を示します。最初の週は遅いものの、その後チームは安定し、マストは期日どおりに完了します。', run: function (a) {
        rsShow(a, null, hd('バーンダウン · マスト') + RS_BURN.slice(1).map(function (v, w) {
          return kv('週 ' + (w + 1), (RS_BURN[w] - v) + ' 件完了 · ' + v + ' 件残り', v <= 16 * (RS_WEEKS - w - 1) ? 'green' : 'amber');
        }).join('') + li('週 ' + rsWeekCap + ' 人日を超えない。無理な頑張りはなし。'), 'pmg-b-r-chart');
        lit(a, ['pmg-b-r-ideal', 'pmg-b-r-act'].concat(RS_DOTS), 'pmg-b-r-ideal pmg-b-r-act ' + RS_DOTS.join(' '));
      }, wait: 4400 },
      { line: rsAt('状況報告は緑', '- 毎週のバーンダウン'), say: '次への教訓：<b>証拠</b>のない緑の状況報告には意味がありません。早期の警告サインに注意しましょう。', run: function (a) {
        rsShow(a, null, hd('早期の警告サイン') + li('状況は緑なのに、終わった作業を測っていない') + li('何週間も「ほぼ完了」') + li('キーパーソンが引き抜かれた') +
          li('依頼が「ついでに」処理されている') + li('対策：1 週目からアーンドバリューかバーンダウンを報告する', 'pmg-b-ok'), 'pmg-b-r-chart pmg-b-r-moral');
        lit(a, ['pmg-b-r-ideal', 'pmg-b-r-act'].concat(RS_DOTS), 'pmg-b-r-ideal pmg-b-r-act ' + RS_DOTS.join(' '));
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Case: kicking off a fixed-price project ======================= */
  var koCode = [
    '# ケース：固定価格プロジェクトの立ち上げ',
    'Bluebird Systems が予約サイトを構築',
    '顧客は Hoshi Hotels · 固定価格 260k',
    '固定価格：超過分はベンダーが負担',
    '',
    '# 1 SOW を 1 行ずつ読む',
    '- あいまいな言葉を書面の質問に変える',
    '',
    '# 2 前提条件と除外事項を書き出す',
    '',
    '# 3 受け入れ基準と承認方法に合意する',
    '',
    '# 4 お金を把握する：コスト、予備、利益',
    '',
    '# 5 変更プロセスを初日に合意する',
    '',
    '# 6 役割、会議のリズム、エスカレーション',
    '',
    '# 7 キックオフ会議を開く',
    '- スコープ、計画、リスクの全体像をそろえる'
  ];
  var koAt = finder(koCode);
  var KO_PD = 400, KO_RATE = 0.5;   /* estimate in person-days, cost per person-day in k */
  var koCost = KO_PD * KO_RATE, koRes = Math.round(koCost * 0.15), koMargin = 30, koPrice = koCost + koRes + koMargin;
  var KO_OVER = 50;   /* what-if overrun, k */
  var koMarginLeft = koMargin - Math.max(0, KO_OVER - koRes);
  var KO_CR = { name: '韓国語対応の追加', pd: 16 };
  var koCrK = KO_CR.pd * KO_RATE;
  var KO_AGENDA = [['目標と成功の指標', 10], ['スコープ：含むものと含まないもの', 15], ['マイルストーン', 15], ['役割と連絡先', 10],
    ['進め方：状況報告、変更', 10], ['主要リスク', 15], ['受け入れと承認', 10], ['次のステップ', 5]];
  var koMin = sum(KO_AGENDA.map(function (r) { return r[1]; }));
  (function () {
    if (koCost !== 200 || koRes !== 30 || koPrice !== 260) throw new Error('pg-kickoff: price build-up');
    if (koMarginLeft !== 10 || koCrK !== 8 || koMin !== 90) throw new Error('pg-kickoff: data');
  })();
  var KO_VAGUE = [['support all browsers', 'どのブラウザーとバージョン？ モバイルも？'], ['user-friendly booking', '誰がテストし、何をもって合格とする？'],
    ['integrate with existing systems', 'どのシステム？ 読み取りのみ、それとも書き込みも？']];
  var KO_ALL = ['pmg-b-k-main', 'pmg-b-k-side', 'pmg-b-k-mika', 'pmg-b-k-tomas', 'pmg-b-k-bm', 'pmg-b-k-bt', 'pmg-b-k-moral'];
  var KO_TALK = 'pmg-b-k-mika pmg-b-k-tomas pmg-b-k-bm pmg-b-k-bt';
  var koShow = function (a, main, side, items) {
    a.text('pmg-b-k-main', main);
    if (side) a.text('pmg-b-k-side', side);
    paint(a, KO_ALL, 'pmg-b-k-main ' + (side ? 'pmg-b-k-side ' : '') + (items || ''));
  };
  var koTalk = function (a, m, t, mm, mt) {
    a.text('pmg-b-k-bm', m); a.text('pmg-b-k-bt', t);
    mood(a, 'pmg-b-k-mika', mm); mood(a, 'pmg-b-k-tomas', mt);
  };
  var sowText = function (mark) {
    var s = '3.2 The site shall <u>support all browsers</u> and offer a <u>user-friendly booking</u> flow. It shall <u>integrate with existing systems</u> and go live in 16 weeks.';
    return '<div class="pmg-b-sow' + (mark ? ' pmg-b-mark' : '') + '"><small>作業範囲記述書（SOW）· 第 3 節</small>' + s + '</div>';
  };
  var stack = function (parts, total) {
    return '<div class="pmg-b-stk">' + parts.map(function (p) { return '<i class="' + p[2] + '" style="width:' + (100 * p[1] / total).toFixed(1) + '%">' + (p[1] >= 60 ? p[0] + ' ' : '') + p[1] + '</i>'; }).join('') + '</div>' +
      '<div class="pmg-b-row">' + parts.map(function (p) { return '<span class="chip ' + p[2] + '">' + p[0] + ' ' + p[1] + 'k</span>'; }).join('') + '</div>';
  };
  S.push({
    level: 'pro', id: 'pg-kickoff', title: 'ケース：固定価格プロジェクトの立ち上げ', pillar: 'ケーススタディ', file: 'kickoff-plan.md',
    tag: '契約は締結済み。最初の 1 行のコードを書く前に、あいまいなスコープを<b>書面の</b>前提条件、基準、変更プロセスに変えます。',
    code: koCode.join('\n'),
    html: I('pmg-b-k-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-k-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      bub('pmg-b-k-bm', 520, 64, 256, 'br', 'purple') +
      bub('pmg-b-k-bt', 520, 172, 256, 'bl', 'blue') +
      fig('pmg-b-k-tomas', 548, 284, 'Tomás', 'ベンダー側 PM', 'blue') +
      fig('pmg-b-k-mika', 684, 284, 'Mika', 'クライアント側の責任者', 'purple') +
      moral('pmg-b-k-moral', '最初に書き出す。あいまいな言葉は、後ですべて揉め事になる'),
    steps: [
      { line: koAt('Bluebird', '顧客は Hoshi', '固定価格：'), say: 'Bluebird Systems は<b>固定価格</b>の契約を獲得しました：Hoshi Hotels の予約サイトで、金額は <b>' + koPrice + 'k</b>。作業が増えれば、その分は Bluebird の負担です。', run: function (a) {
        koTalk(a, 'よかった。じゃあ、思い描いていたものが全部、固定価格で手に入るのね？', 'その「全部」が何なのか、一緒に正確に書き出しましょう。', 'hap', null);
        koShow(a, cap('契約内容') + kv('クライアント', 'Hoshi Hotels') + kv('ベンダー', 'Bluebird Systems') + kv('価格', koPrice + 'k（固定）') + kv('本番稼働', '16 週間後') +
          li('固定価格なら<b>スコープも固定でなければなりません</b>。あいまいさはすべてベンダーのリスクです。', 'pmg-b-warn') +
          li('契約形態の選び方は「開発手法」で扱っています。このケースは、契約をうまく始めることがテーマです。'), null, KO_TALK);
      }, wait: 4400 },
      { line: koAt('# 1 SOW', '- あいまいな'), say: 'Tomás は作業範囲記述書（SOW）を<b>1 行ずつ</b>読みます。ほとんど何とでも取れる表現が 3 つあり、それぞれを書面の質問にします。', run: function (a) {
        koShow(a, cap('SOW を読む') + sowText(true) + KO_VAGUE.map(function (v, k) { return '<div class="pmg-b-q"><b>Q' + (k + 1) + '</b><span>“' + v[0] + '” → ' + v[1] + '</span></div>'; }).join(''),
          hd('確認事項ログ') + KO_VAGUE.map(function (v, k) { return kv('Q' + (k + 1), '回答期限は 1 週目', 'amber'); }).join('') + li('回答は書面で合意し、契約書に添付します。'));
      }, wait: 4600 },
      { line: koAt('# 2 前提条件'), say: '価格の前提となる<b>前提条件</b>と、<b>含まれない</b>ものを書き出します。前提条件が崩れたら、それはお願いではなく変更です。', run: function (a) {
        koShow(a, cap('前提条件と除外事項') + '<div class="pmg-b-two"><div class="blue"><b>前提条件</b><small>Hoshi が 3 週目までにテストデータを送付</small><small>2 週目までに客室システムの API ドキュメント</small>' +
          '<small>デザインごとのレビューは最大 2 回</small><small>Hoshi は 5 営業日以内にレビュー</small></div>' +
          '<div class="red"><b>含まれないもの</b><small>旧サイトからのデータ移行</small><small>ホスティング費用</small><small>コンテンツの執筆と翻訳</small></div></div>',
          hd('機能させるには') + li('各前提条件に<b>担当者</b>と<b>期日</b>を付ける。') + li('RAID ログで追跡する。') + li('前提条件が崩れた → 変更依頼。', 'pmg-b-ok'));
      }, wait: 4600 },
      { line: koAt('# 3 受け入れ基準'), say: '成果物ごとに、<b>どう</b>受け入れるかを合意します：基準、誰が承認するか、レビューにかける期間。', run: function (a) {
        koShow(a, cap('受け入れ計画') + '<table class="pmg-b-tbl"><tr><th>成果物</th><th>受け入れ条件</th><th>署名者</th></tr>' +
          '<tr><td><b>画面デザイン</b></td><td>全 14 画面が承認済み、≤ 2 回</td><td>Mika</td></tr>' +
          '<tr><td><b>予約フロー</b></td><td>合意したテストケース 40 件すべて合格</td><td>Mika</td></tr>' +
          '<tr><td><b>本番稼働</b></td><td>UAT 合格、重大な欠陥 0 件</td><td>Haru（スポンサー）</td></tr></table>' +
          li('レビュー期間：成果物ごとに 5 営業日。'),
          hd('なぜ重要か') + li('「完了」は、双方が確認できる事実になります。') + li('支払いを承認に連動させられます。') + li('終わりのない「もう 1 回」がなくなります。', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: koAt('# 4 お金'), say: '価格の内訳を把握します：コスト <b>' + koCost + 'k</b>（' + KO_PD + ' 人日）、リスク予備 <b>' + koRes + 'k</b>、利益 <b>' + koMargin + 'k</b>。超過額 ' + KO_OVER + 'k なら、' + koMarginLeft + 'k の利益しか残りません。', run: function (a) {
        koShow(a, cap('価格の内訳') + stack([['コスト', koCost, 'blue'], ['予備', koRes, 'amber'], ['利益', koMargin, 'green']], koPrice) +
          kv('コスト', KO_PD + ' 人日 × ' + KO_RATE + 'k = ' + koCost + 'k · 予備 15%') +
          cap('作業が超過したら？ 超過額 ' + KO_OVER + 'k?') + stack([['コスト', koCost, 'blue'], ['使った予備', koRes, 'amber'], ['超過', KO_OVER - koRes, 'red'], ['利益', koMarginLeft, 'green']], koPrice),
          hd('予備を守る') + li('予備の使用状況を毎週追跡する。') + li('使うのは<b>リスク</b>に対してで、価格に入っていないスコープには使わない。') + li('スコープの増加 → 変更依頼。', 'pmg-b-ok'));
      }, wait: 4800 },
      { line: koAt('# 5 変更プロセス'), say: '<b>変更プロセス</b>は、単価表とともに初日に合意します。例：韓国語の追加には ' + KO_CR.pd + ' 人日 → <b>' + koCrK + 'k</b>。作業開始前に署名します。', run: function (a) {
        koShow(a, cap('変更プロセス（契約に記載）') + '<div class="pmg-b-row">' + ['書面で依頼', '3 日以内に影響を提示', '単価表から価格を算出', 'スポンサーが署名', '作業開始'].map(function (s, k) {
          return '<span class="chip ' + (k === 3 ? 'purple' : 'blue') + '">' + (k + 1) + ' ' + s + '</span>';
        }).join('') + '</div>' + kv('例', KO_CR.name) + kv('工数', KO_CR.pd + ' 人日 × ' + KO_RATE + 'k') + kv('価格', koCrK + 'k', 'blue pmg-b-tot'),
          hd('事前の合意事項') + li('誰が依頼でき、誰が承認するか') + li('役割ごとの単価表') + li('小さな項目は予算内で入れ替え') + li('署名前に作業しない', 'pmg-b-ok'));
      }, wait: 4600 },
      { line: koAt('# 6 役割'), say: '担当者、会議の<b>リズム</b>、<b>エスカレーション</b>の経路を決めておけば、行き詰まった課題が何週間ではなく数日でスポンサーに届きます。', run: function (a) {
        koShow(a, cap('誰が誰か') + '<table class="pmg-b-tbl"><tr><th>人</th><th>側</th><th>役割</th></tr>' +
          '<tr><td><b>Haru</b></td><td>Hoshi</td><td>スポンサー · 最終承認</td></tr><tr><td><b>Mika</b></td><td>Hoshi</td><td>プロダクトオーナー · 日々の意思決定</td></tr>' +
          '<tr><td><b>Tomás</b></td><td>Bluebird</td><td>プロジェクトマネージャー</td></tr><tr><td><b>Sana</b></td><td>Bluebird</td><td>テックリード</td></tr></table>',
          hd('リズムとエスカレーション') + kv('毎週', '状況報告 · 月曜') + kv('毎月', 'ステアリング · スポンサー') + li('Mika ↔ Tomás で 2 日止まったら → スポンサーへ。') + li('状況報告：RAG + 事実。形容詞ではなく。'));
      }, wait: 4400 },
      { line: koAt('# 7 キックオフ', '- スコープ、計画'), say: '<b>' + koMin + '分の</b>キックオフで、両チームが同じ全体像を共有します：目標、スコープに含むものと含まないもの、計画、役割、リスク、そして変更の進め方。', run: function (a) {
        koShow(a, cap('キックオフの議題 · ' + koMin + ' 分') + KO_AGENDA.map(function (r) { return kv(r[0], r[1] + ' 分'); }).join(''),
          hd('出力') + li('共有スコープリスト（含む / 含まない）') + li('担当者付きの主要リスク 5 つ') + li('最初の承認の日程') + li('議事録は当日中に送付', 'pmg-b-ok'));
      }, wait: 4400 },
      { line: koAt('- スコープ、計画', '固定価格：'), say: '2 週間後、双方が同じ全体像を書面で持っています。後からの想定外は、言い争いではなく<b>変更依頼</b>になります。', run: function (a) {
        koTalk(a, 'これで、何がいつ手に入るのか、追加をどう頼めばいいのかがはっきりしたわ。', 'そして私たちは、価格が何をカバーするのかがわかっています。さあ、作りましょう。', 'hap', 'hap');
        koShow(a, cap('最初の 2 週間 · 完了') + ['SOW の質問に回答済み', '前提条件と除外事項に署名済み', '受け入れ計画に合意済み', '予備と利益を追跡中',
          '変更プロセスと単価表', '役割、リズム、エスカレーション', 'キックオフ実施、議事録送付済み'].map(function (t) { return '<div class="pmg-b-ck pmg-b-ckd"><i>✓</i><span>' + t + '</span></div>'; }).join(''),
          null, KO_TALK + ' pmg-b-k-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Case: closing a project well ======================= */
  var clCode = [
    '# ケース：プロジェクトをきちんと終える',
    'Hoshi Hotels の予約サイト · 6 月 1 日に公開',
    '多くのプロジェクトは、終結せずに尻すぼみで終わる',
    '',
    '# 1 正式な受け入れを得る',
    '- 成果物を 1 つずつ確認し、承認を得る',
    '',
    '# 2 運用チームへ引き渡す',
    '- 運用手順書、既知の問題、サポート窓口',
    '',
    '# 3 計画と実績を正直に比べる',
    '',
    '# 4 教訓を残す：次のチームが使える形で',
    '- 各教訓：何が、なぜ、対応、担当者',
    '',
    '# 5 事務手続きを閉じる',
    '- 契約、請求書、アクセス権、アーカイブ',
    '',
    '# 6 メンバーを解放し、感謝を伝える',
    '',
    '# 7 ベネフィットを後で確認する',
    '- 例：公開 3 か月後'
  ];
  var clAt = finder(clCode);
  var CL_STEPS = ['正式な受け入れ', '運用チームへの引き渡し', '計画 vs 実績', '教訓', '事務手続き完了', 'メンバー解放と感謝', 'ベネフィットレビューを予約'];
  /* plan vs actual (vendor view; cost and reserve continue the kickoff case) */
  var CL = { wkP: 16, wkA: 17, costP: 200, costA: 214, res: 30, featP: 44, featA: 42, crs: 5, crOk: 3, crK: 18 };
  var clCostPct = Math.round(100 * (CL.costA - CL.costP) / CL.costP), clResUsed = CL.costA - CL.costP;
  /* benefits: [measure, baseline, target, at 3 months, unit] */
  var CL_BEN = [['予約に占めるオンラインの割合', 30, 45, 41, '%'], ['1 日あたりの電話件数', 120, 96, 100, '']];
  (function () {
    if (clCostPct !== 7 || clResUsed !== 14 || clResUsed > CL.res) throw new Error('pg-closure: cost data');
    if (CL.featP - CL.featA !== 2 || CL.wkA - CL.wkP !== 1) throw new Error('pg-closure: scope/time data');
    if (Math.round(100 * (CL_BEN[1][2] - CL_BEN[1][1]) / CL_BEN[1][1]) !== -20) throw new Error('pg-closure: benefit target');
  })();
  var CL_ALL = ['pmg-b-l-main', 'pmg-b-l-side', 'pmg-b-l-f0', 'pmg-b-l-f1', 'pmg-b-l-f2', 'pmg-b-l-moral'];
  var CL_FIGS = 'pmg-b-l-f0 pmg-b-l-f1 pmg-b-l-f2';
  var clShow = function (a, main, done, cur, items) {
    a.text('pmg-b-l-main', main);
    a.text('pmg-b-l-side', checklist('終結チェックリスト', CL_STEPS, done, cur));
    paint(a, CL_ALL, 'pmg-b-l-main pmg-b-l-side ' + (items || ''));
    mood(a, CL_FIGS, null);
  };
  var row3 = function (a, b, c, t) { return '<tr class="' + (t || '') + '"><td><b>' + a + '</b></td><td>' + b + '</td><td>' + c + '</td></tr>'; };
  S.push({
    level: 'pro', id: 'pg-closure', title: 'ケース：プロジェクトをきちんと終える', pillar: 'ケーススタディ', file: 'closure-report.md',
    tag: 'プロジェクトを尻すぼみで終わらせない：<b>承認</b>を得て、きれいに引き渡し、正直に学び、事務手続きを閉じ、人に感謝します。',
    code: clCode.join('\n'),
    html: I('pmg-b-l-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-l-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      fig('pmg-b-l-f0', 70, 290, 'Sana', 'テックリード', 'blue') +
      fig('pmg-b-l-f1', 220, 290, 'Ken', '運用', 'green') +
      fig('pmg-b-l-f2', 370, 290, 'Mika', 'クライアント側の責任者', 'purple') +
      moral('pmg-b-l-moral', '意図して終える：受け入れ、引き渡し、学び、閉じ、感謝する'),
    steps: [
      { line: clAt('Hoshi Hotels', '多くのプロジェクト'), say: 'Hoshi Hotels のサイトは 6 月 1 日に公開されました。ここからが危ない部分です：人は新しい仕事へ流れていき、やり残しが何か月も放置されます。Tomás は<b>きちんとした終結</b>を計画します。', run: function (a) {
        clShow(a, cap('2 つの終わり方') + '<div class="pmg-b-two"><div class="red"><b>尻すぼみ</b><small>人が 1 人ずつ抜けていく</small><small>承認なし、最後の請求で揉める</small><small>サポートが「これ、誰がわかる？」と聞く</small><small>次回も同じ失敗</small></div>' +
          '<div class="green"><b>きちんと終える</b><small>正式な受け入れ</small><small>きれいな引き渡し</small><small>担当者付きの教訓</small><small>事務手続き完了、感謝を伝える</small></div></div>', 0, -1);
      }, wait: 4400 },
      { line: clAt('# 1 正式な', '- 成果物を'), say: 'すべての成果物を合意した基準と照らし合わせ、<b>書面での承認</b>を得ます。軽微な欠陥 3 件は、保証期間内の修正日を決めたうえで受け入れられます。', run: function (a) {
        clShow(a, cap('受け入れ') + '<table class="pmg-b-tbl"><tr><th>成果物</th><th>基準</th><th>状況</th></tr>' +
          row3('画面デザイン', '14 画面を承認', '✓ 署名済み', 'green') + row3('予約フロー', 'テストケース 40 / 40 合格', '✓ 署名済み', 'green') +
          row3('本番稼働', 'UAT 合格、重大 0 件', '✓ 署名済み', 'green') + row3('軽微な欠陥 3 件', '30 日間の保証期間内に修正', '日程合意済み', 'amber') + '</table>' +
          '<div class="pmg-b-stamp">受け入れ済み · Haru（スポンサー）· 6 月 5 日</div>', 0, 0);
      }, wait: 4400 },
      { line: clAt('# 2 運用', '- 運用手順書'), say: '夜中にプロジェクトチームへ電話しなくても運用できるよう、必要なものをすべて添えてシステムを<b>運用チーム</b>に引き渡します。', run: function (a) {
        clShow(a, cap('Ken の運用チーム向け引き渡しパック') + ['運用手順書：起動、停止、復旧、よくあるアラート', '既知の問題リスト（軽微 3 件、日付付き）', 'サポート窓口と保証条件',
          'アクセス権とパスワードを運用の保管庫へ移管', '受付スタッフ向けの研修を 2 回', '運用チームが自分たちで手順書を一度実行'].map(function (t) {
          return '<div class="pmg-b-ck pmg-b-ckd"><i>✓</i><span>' + t + '</span></div>';
        }).join(''), 1, 1);
      }, wait: 4400 },
      { line: clAt('# 3 計画と実績'), say: '計画と実績を<b>正直に</b>比べます：1 週間の遅れ、コストは +' + clCostPct + '%（予備の範囲内）、2 つの機能は変更依頼によってフェーズ 2 へ移動。', run: function (a) {
        clShow(a, cap('計画 vs 実績') + '<table class="pmg-b-tbl"><tr><th>項目</th><th>計画 → 実績</th><th>理由</th></tr>' +
          row3('スケジュール', CL.wkP + ' → ' + CL.wkA + ' 週間', 'テストデータが 2 週間遅れた', 'amber') +
          row3('コスト', CL.costP + 'k → ' + CL.costA + 'k (+' + clCostPct + '%)', '予備の使用： ' + clResUsed + ' / ' + CL.res + 'k', 'amber') +
          row3('スコープ', CL.featP + ' → ' + CL.featA + ' 機能', '2 つをフェーズ 2 へ（CR）', 'blue') +
          row3('変更', CL.crs + ' 件起票、 ' + CL.crOk + ' 件承認', '+' + CL.crK + 'k を請求', 'green') +
          row3('品質', '公開時に重大 0 件', '保証期間内に軽微 3 件', 'green') + '</table>', 2, 2);
      }, wait: 4600 },
      { line: clAt('# 4 教訓', '- 各教訓'), say: '教訓は、何かを変えて初めて意味があります。それぞれに<b>原因</b>、<b>対応</b>、<b>担当者</b>を付け、次のチームが見る場所に置きます。', run: function (a) {
        clShow(a, cap('教訓（会社のテンプレートへ）') + '<table class="pmg-b-tbl"><tr><th>起きたこと</th><th>対応</th><th>担当者</th></tr>' +
          row3('テストデータが 2 週間遅れた', 'キックオフで顧客側のデータ責任者を決める', 'Tomás') +
          row3('「レビューは最大 2 回」で数週間を節約', 'SOW テンプレートに残す', 'Sana') +
          row3('予約ルールの UAT バグが終盤に発覚', 'ルールを構築前に具体例として書く', 'Mika') + '</table>' +
          li('チームのふりかえりとは違い、これらは<b>組織</b>へ届けます：テンプレート、チェックリスト、見積もり。'), 3, 3);
      }, wait: 4600 },
      { line: clAt('# 5 事務手続きを閉じる', '- 契約'), say: '<b>事務手続き</b>を閉じます：最終請求、サプライヤー契約、プロジェクト勘定、一時的なアクセス権、ドキュメントのアーカイブ。', run: function (a) {
        clShow(a, cap('事務手続きの終結') + ['承認後に最終請求書を送付', 'テストツールのライセンスを解約', 'プロジェクトのコストコードを閉鎖', '一時アカウントとアクセス権を削除',
          '運用チームが見つけられる場所にドキュメントをアーカイブ'].map(function (t) { return '<div class="pmg-b-ck pmg-b-ckd"><i>✓</i><span>' + t + '</span></div>'; }).join('') +
          li('開いたままのアクセス権や動き続けるライセンスは、セキュリティリスクであり、じわじわとコストも漏れます。', 'pmg-b-warn'), 4, 4);
      }, wait: 4400 },
      { line: clAt('# 6 メンバーを'), say: '<b>合意した日付</b>でメンバーを解放し、各自の上司に良かった点を伝え、具体的に感謝を伝えます。', run: function (a) {
        clShow(a, cap('人') + li('各上司とロールオフ日を合意') + li('各メンバーの評価用に書面でフィードバック') +
          li('「Sana のテストデータの回避策が公開日を救いました」', 'pmg-b-ok'), 5, 5, CL_FIGS);
        mood(a, CL_FIGS, 'hap');
      }, wait: 4200 },
      { line: clAt('# 7 ベネフィット', '- 例：公開 3 か月後'), say: 'ベネフィットは公開の<b>後</b>にやってきます。3 か月後、オンライン予約は 30% から 41% に増え、目標の 45% に近づいています。このレビューはスポンサーが担当します。', run: function (a) {
        clShow(a, cap('ベネフィットレビュー · 公開 3 か月後') + CL_BEN.map(function (b) {
          var up = b[2] > b[1], hit = up ? b[3] >= b[2] : b[3] <= b[2];
          return '<div class="pmg-b-ben"><b>' + b[0] + '</b><span>以前 ' + b[1] + b[4] + '</span><span>目標 ' + b[2] + b[4] + '</span><span class="' + (hit ? 'green' : 'amber') + '">現在 ' + b[3] + b[4] + '</span></div>';
        }).join('') + li('担当：Haru（スポンサー）。プロジェクトは終わっても、ベネフィットは終わっていません。') + li('次の確認は 6 か月後。'), 6, 6);
      }, wait: 4600 },
      { line: clAt('# ケース：プロジェクトを'), say: '1 ページでまとめます：納品したもの、計画 vs 実績、主な教訓、担当者付きの未完了項目。これでプロジェクトは<b>終結</b>です。', run: function (a) {
        clShow(a, cap('終結報告書 · 1 ページ') + kv('納品物', CL.featA + ' / ' + CL.featP + ' 機能（6 月 5 日に受け入れ）') + kv('期間 · コスト', '+' + (CL.wkA - CL.wkP) + ' 週 · +' + clCostPct + '%') +
          kv('主な教訓', '顧客側のデータ責任者を決める') + kv('未完了項目', '軽微な欠陥 3 件 · 担当 Sana') + kv('ベネフィット', '6 か月後にレビュー · Haru') +
          li('状態：<b>終結</b>。', 'pmg-b-ok'), 7, -1, 'pmg-b-l-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pg-rescue': {
      facts: [
        ['スイカ型の状況報告', '外は緑、中は赤：測定した進捗ではなく、感覚に基づく報告'],
        ['再見積もり', '作業する本人たちと、残りの見積もりをボトムアップで作り直す'],
        ['ブルックスの法則', 'Fred Brooks：遅れているソフトウェアプロジェクトに人を追加すると、オンボーディングと調整のせいでさらに遅れやすい'],
        ['クラッシング / ファストトラッキング', 'クリティカルなタスクに資源を追加する / 順番に行う計画だったタスクを重ねる。どちらもコストかリスクが増える'],
        ['MoSCoW', 'must、should、could、won’t。顧客とスコープを選別するシンプルな方法'],
        ['再ベースライン', '新しい計画が承認されたら、それが新しい物差しになる。古い計画は教訓のために残しておく']
      ],
      pitfalls: [
        '事実を知る前に新しい期日を約束する。',
        '直すべき原因ではなく、責める相手を探す。',
        '長時間の残業を計画に組み込む。欠陥と燃え尽きが増える。',
        '「時間を節約する」ためにテストを削り、問題を公開後に先送りする。'
      ],
      uses: [
        'ほかの PM から問題を抱えたプロジェクトを引き継ぐ。',
        '状況報告と実態が食い違うときのプロジェクト中間の健全性チェック。',
        'ステアリングコミッティ向けに選択肢を準備する。'
      ],
      interview: [
        { q: '12 週中 8 週目で大幅に遅れているプロジェクトに加わりました。最初に何をしますか？', a: '事実を集めます：チームと残作業を見積もり直し、実際のキャパシティと比べ、原因を探します。そのうえで、数字付きの選択肢をスポンサーに示します。' },
        { q: 'スポンサーが開発者を 5 人追加したいと言っています。あなたの考えは？', a: '作業をうまく分割でき、時間があるなら役立つこともありますが、終盤の追加はたいてい、まずチームを遅くします（ブルックスの法則）。スコープを削る・分割する案と比べます。' }
      ]
    },

    'pg-kickoff': {
      facts: [
        ['固定価格', 'スコープと価格が固定。超過のリスクはベンダーが負うので、スコープは正確でなければならない'],
        ['SOW', '作業範囲記述書（statement of work）：何を、いつまでに、どんな条件で納品するか'],
        ['前提条件と除外事項', '価格の前提となるものと、含まれないもの。前提条件が崩れたら変更依頼になる'],
        ['予備 vs 利益', 'コンティンジェンシー予備は既知のリスクに備えるもの。利益はベンダーの儲け。超過はまず予備を、次に利益を食う'],
        ['単価表', '変更の価格を決めるための、役割ごとまたは人日あたりの合意済み単価'],
        ['関連レッスン', '「開発手法」→ 固定価格契約 vs アジャイルで契約形態を比較しています。このケースは、契約をうまく始めることがテーマです']
      ],
      pitfalls: [
        'SOW のあいまいな言葉を明確にしないまま、構築を始める。',
        '前提条件を書面にせず、誰かの頭の中にだけ置いておく。',
        '価格に入っていない追加スコープに予備を使う。',
        'レビュー期間を合意しておらず、承認が何週間も長引く。'
      ],
      uses: [
        '固定価格または固定予算のベンダー・顧客間のあらゆるプロジェクト。',
        '固定予算の社内プロジェクトにも、同じ考え方を使える。',
        'ドキュメントと承認が正式な、公共案件や日本の SI 案件。'
      ],
      interview: [
        { q: '固定価格プロジェクトの最初の 2 週間で何をしますか？', a: 'SOW を明確にし、前提条件と除外事項を書き、受け入れ基準と変更プロセスに合意し、役割とエスカレーションを決め、双方が同じ全体像を共有できるようキックオフを開きます。' },
        { q: '顧客が「それは当然含まれていたはずだ」と言います。どうすれば防げますか？', a: 'あいまいな表現を最初に書面で明確にし、除外事項をはっきり列挙し、その範囲外のものは合意した変更プロセスで扱います。' }
      ]
    },

    'pg-closure': {
      facts: [
        ['正式な受け入れ', '成果物が合意した基準を満たしていることを示す書面での承認。最終支払いのきっかけになることが多い'],
        ['引き渡し', 'システムを運用するチームのための運用手順書、既知の問題、連絡先、アクセス権、研修'],
        ['教訓', '原因、対応、担当者付きの知見。将来のプロジェクトが見る場所（テンプレート、チェックリスト）に保存する'],
        ['事務的な終結', '契約、請求書、コストコード、ライセンス、アカウント、アーカイブを閉じる'],
        ['ベネフィットレビュー', '期待したビジネス上のベネフィットが実現したかを数か月後に確認する。通常はスポンサーが担当する'],
        ['関連レッスン', '「チーム」→ 良いレトロスペクティブの進め方ではチームの改善を扱います。終結はそれに受け入れ、引き渡し、事務手続きを加えます']
      ],
      pitfalls: [
        '承認と引き渡しの前に、メンバーが抜けていくのを放置する。',
        '誰も読まず、誰も行動しない「教訓」ドキュメント。',
        'アカウント、アクセス権、ライセンスを開いたままにする。',
        'ベネフィットを確認せずに、公開時点で成功を宣言する。'
      ],
      uses: [
        '顧客プロジェクトや大きなリリースの終わり。',
        '次のフェーズを始める前に、今のフェーズを閉じる。',
        'プロジェクトを途中で中止する場合：同じ手順に加え、中止の理由を明確に記録する。'
      ],
      interview: [
        { q: '良いプロジェクト終結には何が含まれますか？', a: '正式な受け入れ、運用へのきれいな引き渡し、正直な計画 vs 実績、担当者付きの教訓、事務的な終結、メンバーの解放と感謝、そして後日のベネフィットレビューです。' },
        { q: '教訓を役立つものにするにはどうしますか？', a: 'それぞれを、何が起きたか、なぜか、対応、担当者の形で書き、その対応を次のプロジェクトが実際に使うテンプレートやチェックリストに反映します。' }
      ]
    }
  });
})();

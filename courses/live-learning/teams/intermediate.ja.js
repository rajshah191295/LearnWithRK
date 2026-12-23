/* Managing Teams track — Intermediate lessons (level 'mid'): running good retrospectives, writing a team
 * charter, running effective meetings, and making working agreements.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback.
 * Reuses the track's people/cards (tm-* in track.css); new visuals live in intermediate.css (dtm-m-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var check = function (ok, nm) { if (!ok) throw new Error(nm + ': data drifted'); };
  /* a person (track figure) and a centred name under it */
  var fig = function (id, x, y, t, cls) { return I(id, x, y, '', { w: 34, h: 44, cls: 'tm-fig ' + (t || 'gray') + (cls ? ' ' + cls : '') }); };
  var name = function (id, cx, y, text) { return I(id, cx - 40, y, text, { w: 80, cls: 'tm-name' }); };
  var bub = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'tm-bub dtm-m-wrap ' + (cls || '') + ' hidden' }); };
  /* show exactly one card out of a group */
  var only = function (a, group, id) { a.hide(group); if (id) a.show(id); };

  var S = [];

  /* ======================= 1. Running good retrospectives ======================= */
  var rtCode = [
    '# 良い振り返りの進め方',
    '- ゴール：改善するのは「何を作るか」ではなく「どう働くか」',
    '- 5 つのフェーズ（Derby & Larsen）、2 週間なら 60 分',
    '',
    '1. 場を整える（5 分）',
    '- プライムディレクティブを読む（Norm Kerth）：',
    '  「全員がその時できる最善を尽くした」',
    '- 匿名で安全度チェック、1–5',
    '2. データを集める（15 分）',
    '- まず各自で書き、それから共有',
    '- 今回の形式：始める / やめる / 続ける',
    '3. 洞察を得る（20 分）',
    '- 付箋をグループ化し、ドット投票：1 人 3 票',
    '- 「なぜ？」を繰り返し、原因にたどり着く',
    '4. やることを決める（15 分）',
    '- アクションは 1–2 個：担当者、期日、確認方法',
    '5. 締めくくる（5 分）',
    '- 時間対効果（ROTI）を 1–5 で評価',
    '',
    '# フォローアップ',
    '- 前回の振り返りのアクションを最初に確認',
    '- アクションをスプリントボードに載せる',
    '# マンネリを防ぐ：形式を変える',
    '- Mad/Sad/Glad · セールボート · 4Ls · タイムライン'
  ];
  var rtAt = finder(rtCode, 'retrospectives');
  var RT_PH = [['場を整える', 5], ['データを集める', 15], ['洞察を得る', 20], ['やることを決める', 15], ['締め', 5]];
  var RT_MIN = sum(RT_PH.map(function (p) { return p[1]; }));
  check(RT_MIN === 60, 'retrospectives minutes');
  /* six sticky notes: [column 0 Start / 1 Stop / 2 Keep, text]; dots from a 6-person team, 3 dots each */
  var RT_COLS = ['始める', 'やめる', '続ける'];
  var RT_NOTES = [
    [0, 'リリースをペアで'], [0, 'デモを早めに'],
    [1, 'スコープの後出し変更'], [1, '金曜日のデプロイ'],
    [2, '毎日のペア作業'], [2, '明確なスプリントゴール']
  ];
  var RT_PEOPLE = 6, RT_DOTS_EACH = 3;
  var RT_DOTS = [2, 1, 7, 4, 3, 1];
  check(sum(RT_DOTS) === RT_PEOPLE * RT_DOTS_EACH, 'retrospectives dots');
  var RT_ORDER = range(RT_NOTES.length).sort(function (x, y) { return RT_DOTS[y] - RT_DOTS[x] || x - y; });
  var RT_TOP = RT_ORDER[0];
  check(RT_TOP === 2, 'retrospectives top note');
  var RT_SAFE = [4, 3, 5, 2, 4, 3];
  check(RT_SAFE.length === RT_PEOPLE, 'retrospectives safety votes');
  var RT_SAFE_AVG = r1(sum(RT_SAFE) / RT_SAFE.length), RT_SAFE_MIN = Math.min.apply(null, RT_SAFE);
  check(RT_SAFE_AVG === 3.5 && RT_SAFE_MIN === 2, 'retrospectives safety');
  var RT_ROTI = [4, 4, 5, 3, 4, 4];
  var RT_ROTI_AVG = sum(RT_ROTI) / RT_ROTI.length;
  check(RT_ROTI_AVG === 4, 'retrospectives roti');
  var RT_WHY = ['依頼がスプリント途中に来る', '関係者がスプリント計画に不参加', '招待が前日に送られる', '計画の固定枠がない'];
  /* follow-through: last quarter (many actions, never reviewed) vs this quarter (few, reviewed first) */
  var RT_FT = [{ made: 12, done: 2, t: 'red', lab: '前四半期 · アクションを見直さず' }, { made: 6, done: 5, t: 'green', lab: '今四半期 · 最初に見直し' }];
  var pct = function (d, m) { return Math.round(d / m * 100); };
  check(pct(RT_FT[0].done, RT_FT[0].made) === 17 && pct(RT_FT[1].done, RT_FT[1].made) === 83, 'retrospectives follow-through');
  var RT_FMT = ['始める / やめる / 続ける', 'Mad / Sad / Glad', 'セールボート', '4Ls', 'タイムライン'];

  var rtNx = function (k) { return 20 + RT_NOTES[k][0] * 160 + 10; };
  var rtNy = function (k) { return 140 + (k % 2) * 46; };
  var RT_RIGHT = 'dtm-m-rt-safe dtm-m-rt-gd dtm-m-rt-vote dtm-m-rt-why dtm-m-rt-act dtm-m-rt-roti dtm-m-rt-ft dtm-m-rt-fmt';
  var rtPhase = function (a, k) { a.rm(ids('dtm-m-rt-p', 5), 'tm-on'); if (k >= 0) a.add('dtm-m-rt-p' + k, 'tm-on'); };

  S.push({
    level: 'mid', id: 'retrospectives', title: '良い振り返りの進め方', pillar: '改善', file: 'retro-plan.md',
    tag: '振り返りは短く安心できる会議で、<b>1〜2 個の本当の変化</b>で終わり、次回それを確認します。',
    code: rtCode.join('\n'),
    html: svg('') +
      RT_PH.map(function (p, k) {
        return I('dtm-m-rt-p' + k, 20 + k * 152, 40, '<b>' + p[0] + '</b><small>' + p[1] + ' 分</small>', { w: 144, h: 42, cls: 'dtm-m-pill' });
      }).join('') +
      I('dtm-m-rt-tot', 20, 88, '合計：<b>' + RT_MIN + ' 分</b>（2 週間スプリントの場合）', { w: 300, cls: 'label' }) +
      RT_COLS.map(function (c, k) {
        return I('dtm-m-rt-c' + k, 20 + k * 160, 108, '<span class="region-l">' + c + '</span>', { w: 150, h: 204, cls: 'region' });
      }).join('') +
      RT_NOTES.map(function (n, k) {
        return I('dtm-m-rt-n' + k, rtNx(k), rtNy(k), '<span>' + n[1] + '</span><i class="dtm-m-dot hidden" id="dtm-m-rt-d' + k + '">' + RT_DOTS[k] + '</i>',
          { w: 130, h: 38, cls: 'dtm-m-sticky ' + ['blue', 'red', 'green'][n[0]] + ' hidden' });
      }).join('') +
      I('dtm-m-rt-pd', 20, 322, '<b>プライムディレクティブ</b>「その時点でわかっていたことを踏まえ、全員ができる最善を尽くした。」',
        { w: 470, cls: 'dtm-m-quote hidden' }) +
      I('dtm-m-rt-safe', 516, 108, '<div class="hd">安全度チェック · 匿名</div>' +
        '<div class="dtm-m-votes">' + RT_SAFE.map(function (v, k) { return '<i class="dtm-m-v ' + (v <= 2 ? 'red' : v >= 4 ? 'green' : 'amber') + '" id="dtm-m-rt-s' + k + '">' + v + '</i>'; }).join('') + '</div>' +
        '<div class="dtm-m-kv"><i>平均</i><b>' + RT_SAFE_AVG + ' / 5</b></div>' +
        '<div class="dtm-m-kv"><i>最低</i><b>' + RT_SAFE_MIN + '</b></div>' +
        '<div class="dtm-m-note">低いスコアがあれば：うまくいったことから始め、名前は出さない。</div>', { w: 264, cls: 'card purple hidden' }) +
      I('dtm-m-rt-gd', 516, 108, '<div class="hd">データを集める</div>' +
        '<div class="dtm-m-step"><i>1</i>各自で黙って書く（5 分）</div>' +
        '<div class="dtm-m-step"><i>2</i>一人ずつ読み上げる</div>' +
        '<div class="dtm-m-step"><i>3</i>事実が先、気持ちは後</div>' +
        '<div class="dtm-m-note">黙って書くことで、声の大きい人が流れを決める前に、静かな人の意見も届きます。</div>', { w: 264, cls: 'card blue hidden' }) +
      I('dtm-m-rt-vote', 516, 108, '<div class="hd">ドット投票 · 上位 3 件</div>' +
        RT_ORDER.slice(0, 3).map(function (k, j) {
          return '<div class="dtm-m-bar' + (j === 0 ? ' dtm-m-hot' : '') + '"><span>' + RT_NOTES[k][1] + '</span><span class="dtm-m-track"><i style="width:' +
            (RT_DOTS[k] / RT_DOTS[RT_TOP] * 100).toFixed(0) + '%"></i></span><b>' + RT_DOTS[k] + '</b></div>';
        }).join('') +
        '<div class="dtm-m-calc">' + RT_PEOPLE + ' 人 × ' + RT_DOTS_EACH + ' 票 = ' + (RT_PEOPLE * RT_DOTS_EACH) + '</div>', { w: 264, cls: 'card amber hidden' }) +
      I('dtm-m-rt-why', 516, 108, '<div class="hd">「なぜ？」と問う</div>' +
        RT_WHY.map(function (w, k) {
          return '<div class="dtm-m-why' + (k === RT_WHY.length - 1 ? ' dtm-m-root' : '') + ' hidden" id="dtm-m-rt-w' + k + '"><i>' + (k === RT_WHY.length - 1 ? '★' : (k + 1)) + '</i>' + w + '</div>';
        }).join('') +
        '<div class="dtm-m-note">チームが変えられる原因で止める。</div>', { w: 264, cls: 'card amber hidden' }) +
      I('dtm-m-rt-act', 516, 108, '<div class="hd">アクション · 1 つで十分</div>' +
        '<div class="dtm-m-kv"><i>内容</i><b>計画の固定枠</b></div>' +
        '<div class="dtm-m-kv"><i>担当</i><b>Mia</b></div>' +
        '<div class="dtm-m-kv"><i>期限</i><b>次のスプリント</b></div>' +
        '<div class="dtm-m-kv"><i>確認</i><b>次回の振り返りで</b></div>', { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-rt-roti', 516, 108, '<div class="hd">締め · ROTI</div>' +
        '<div class="dtm-m-sub">この 1 時間に価値はあった？ 1 = いいえ、5 = とても</div>' +
        '<div class="dtm-m-votes">' + RT_ROTI.map(function (v) { return '<i class="dtm-m-v ' + (v >= 4 ? 'green' : 'amber') + '">' + v + '</i>'; }).join('') + '</div>' +
        '<div class="dtm-m-kv"><i>平均</i><b>' + RT_ROTI_AVG.toFixed(1) + ' / 5</b></div>' +
        '<div class="dtm-m-note">3 を付けた人に、5 にするには何が必要か聞く。</div>', { w: 264, cls: 'card purple hidden' }) +
      I('dtm-m-rt-ft', 516, 108, '<div class="hd">フォローアップ</div>' +
        RT_FT.map(function (f, k) {
          return '<div class="dtm-m-ft ' + f.t + '"><small>' + f.lab + '</small><span class="dtm-m-track"><i id="dtm-m-rt-fi' + k + '" style="width:0"></i></span>' +
            '<b>' + f.done + ' / ' + f.made + ' 件完了 · ' + pct(f.done, f.made) + '%</b></div>';
        }).join('') +
        '<div class="dtm-m-note">アクションを絞り、最初に見直せば、実際に実行される。</div>', { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-rt-fmt', 516, 108, '<div class="hd">形式を変える</div>' +
        '<div class="dtm-m-chips">' + RT_FMT.map(function (f, k) { return '<span class="chip' + (k === 0 ? ' dtm-m-cur' : '') + '">' + f + '</span>'; }).join('') + '</div>' +
        '<div class="dtm-m-note">毎回同じ質問 → 同じ答え。新しい形式は新しい視点をくれる。</div>', { w: 264, cls: 'card blue hidden' }) +
      moral('dtm-m-rt-moral', '振り返りの価値は、それが生む変化で決まる'),
    steps: [
      { line: rtAt('# 良い振り返り', '- ゴール：', '- 5 つのフェーズ'), say: '振り返りは、チームが<b>どう</b>働くかを改善する場です。良い振り返りには<b>5 つのフェーズ</b>があり、2 週間スプリントなら約 ' + RT_MIN + ' 分です。', run: function (a) {
        rtPhase(a, -1); a.flash(ids('dtm-m-rt-p', 5));
      }, wait: 3000 },
      { line: rtAt('1. 場を整える', '- プライムディレクティブを読む', '「全員が', '- 匿名で安全度チェック'), say: '<b>場を整える</b>：プライムディレクティブを読み、匿名で安全度をチェックします。平均は ' + RT_SAFE_AVG + 'ですが、1 人が <b>' + RT_SAFE_MIN + '</b> を付けています。穏やかに始めましょう。', run: function (a) {
        rtPhase(a, 0); a.show('dtm-m-rt-pd'); only(a, RT_RIGHT, 'dtm-m-rt-safe');
        a.flash('dtm-m-rt-s3', 'shake');
      }, wait: 3600 },
      { line: rtAt('2. データを集める', '- まず各自で書き', '- 今回の形式'), say: '<b>データを集める</b>：まず全員が各自で付箋を書き、それから読み上げます。始める、やめる、続ける。', run: function (a) {
        rtPhase(a, 1); only(a, RT_RIGHT, 'dtm-m-rt-gd');
        RT_NOTES.forEach(function (_, k) { a.later(k * 200, function () { a.show('dtm-m-rt-n' + k); }); });
      }, wait: 3400 },
      { line: rtAt('3. 洞察を得る', '- 付箋をグループ化'), say: '<b>ドット投票</b>： ' + RT_PEOPLE + ' 人 × ' + RT_DOTS_EACH + ' 票。最多は「スコープの後出し変更」で <b>' + RT_DOTS[RT_TOP] + '</b> 票（全 ' + sum(RT_DOTS) + '）。', run: function (a) {
        rtPhase(a, 2); a.show(RT_NOTES.map(function (_, k) { return 'dtm-m-rt-n' + k; }));
        only(a, RT_RIGHT, 'dtm-m-rt-vote');
        RT_NOTES.forEach(function (_, k) { a.later(k * 150, function () { a.show('dtm-m-rt-d' + k); }); });
        a.later(1000, function () { a.add('dtm-m-rt-n' + RT_TOP, 'glow'); });
      }, wait: 3400 },
      { line: rtAt('- 「なぜ？」'), say: '次に、チームが変えられる原因にたどり着くまで<b>なぜ</b>を繰り返します：<b>計画の固定枠がない</b>のが原因です。', run: function (a) {
        rtPhase(a, 2); only(a, RT_RIGHT, 'dtm-m-rt-why'); a.add('dtm-m-rt-n' + RT_TOP, 'glow');
        RT_WHY.forEach(function (_, k) { a.later(k * 450, function () { a.show('dtm-m-rt-w' + k); }); });
      }, wait: 3600 },
      { line: rtAt('4. やることを決める', '- アクションは 1–2 個'), say: '<b>決める</b>：<b>担当者</b>、<b>期日</b>、確認方法を備えたアクションを 1 つ。願い事リストではありません。', run: function (a) {
        rtPhase(a, 3); a.rm('dtm-m-rt-n' + RT_TOP, 'glow'); only(a, RT_RIGHT, 'dtm-m-rt-act');
        a.send('dtm-m-rt-n' + RT_TOP, 'dtm-m-rt-act', 'アクション', 'ok');
      }, wait: 3200 },
      { line: rtAt('5. 締めくくる', '- 時間対効果'), say: '<b>締め</b>：「時間対効果（ROTI）」の簡単な投票。平均は <b>' + RT_ROTI_AVG.toFixed(1) + '</b>。3 を付けた人に、5 にするには何が必要か聞きます。', run: function (a) {
        rtPhase(a, 4); only(a, RT_RIGHT, 'dtm-m-rt-roti');
      }, wait: 3200 },
      { line: rtAt('# フォローアップ', '- 前回の振り返りの', '- アクションをスプリントボードに'), say: '本当の試金石は<b>フォローアップ</b>です： ' + RT_FT[0].made + ' 個のアクションを見直さなかった場合 → 完了は ' + pct(RT_FT[0].done, RT_FT[0].made) + '%。 ' + RT_FT[1].made + ' 個のアクションを最初に見直した場合 → <b>' + pct(RT_FT[1].done, RT_FT[1].made) + '%</b>。', run: function (a) {
        rtPhase(a, -1); only(a, RT_RIGHT, 'dtm-m-rt-ft');
        a.css('dtm-m-rt-fi0', 'width', '0'); a.css('dtm-m-rt-fi1', 'width', '0');
        a.later(300, function () { RT_FT.forEach(function (f, k) { a.css('dtm-m-rt-fi' + k, 'width', pct(f.done, f.made) + '%'); }); });
      }, wait: 3600 },
      { line: rtAt('# マンネリを防ぐ', '- Mad/Sad'), say: 'ときどき<b>形式</b>を変えて、スプリントを新しい角度から見られるようにします。そして、本当の変化を 1 つ起こし、次回確認します。', run: function (a) {
        rtPhase(a, -1); only(a, RT_RIGHT, 'dtm-m-rt-fmt');
        a.later(600, function () { a.show('dtm-m-rt-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Team charter ======================= */
  var chCode = [
    '# チーム憲章：1 ページ、全員で書く',
    '- 新チーム「Lumio Pay」、5 人',
    '- 検証：各自に「このチームは何のため？」と聞く',
    '',
    '# 1. 目的：存在する理由を 1 文で',
    '# 2. 顧客：誰のために働くか',
    '# 3. 目標：それぞれに数値を',
    '- 現状値から目標値へ',
    '# 4. 範囲：含むもの、そして含まないもの',
    '- 「対象外」リストでスコープクリープを防ぐ',
    '# 5. 役割とスキル',
    '- 誰が、何をするか。不足は早めに見つける',
    '# 6. 働き方',
    '- ステークホルダー：誰と、どう、どのくらいの頻度で',
    '- 私たちのワーキングアグリーメント（別レッスン）',
    '',
    '# キックオフワークショップで書く',
    '- 全員で下書きし、全員で署名',
    '# 生きた文書に保つ',
    '- 四半期ごとに見直す。また、目標や',
    '  メンバーが変わったときも'
  ];
  var chAt = finder(chCode, 'team-charter');
  var CH_PEOPLE = [['Mia', 'blue'], ['Theo', 'green'], ['Ines', 'purple'], ['Ravi', 'amber'], ['Sol', 'blue']];
  /* each person's answer to "what is this team for?", as a key into CH_ANS */
  var CH_ANS = ['速いバグ修正', '新機能', 'コスト削減', '決済 API', 'サポート支援'];
  var CH_BEFORE = [0, 1, 2, 3, 4];
  var distinct = function (arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }).length; };
  check(distinct(CH_BEFORE) === 5 && CH_BEFORE.length === CH_PEOPLE.length, 'team-charter answers');
  var CH_CELLS = [
    ['目的', '小規模店舗が初日から入金を受けられる'],
    ['顧客', '新規の店舗オーナーと自社の営業チーム'],
    ['目標', '目標 3 つ、それぞれ数値付き'],
    ['範囲', '対象：登録から初回決済まで'],
    ['役割とスキル', '5 人 · スキル不足 1 つ'],
    ['働き方', 'ステークホルダーと取り決め']
  ];
  var CH_GOALS = [
    ['登録から初回決済までの日数', 5, 1, ''],
    ['30 日後も利用中の店舗', 40, 60, '%'],
    ['登録 100 件あたりの問い合わせ件数', 12, 6, '']
  ];
  var CH_IN = ['登録と本人確認', '初回決済の設定', 'オンボーディング支援'];
  var CH_OUT = ['カードリーダー', '融資', '大企業の顧客'];
  var CH_SKILLS = ['バックエンド', 'モバイル', '決済', '不正対策'];
  var CH_MATRIX = [[1, 0, 1, 0], [1, 1, 0, 0], [0, 1, 0, 0], [1, 0, 1, 0], [0, 0, 1, 0]];
  var CH_COVER = CH_SKILLS.map(function (_, s) { return sum(CH_MATRIX.map(function (row) { return row[s]; })); });
  var CH_GAP = CH_COVER.indexOf(0);
  check(CH_GAP === 3 && CH_COVER.filter(function (c) { return c === 0; }).length === 1, 'team-charter skills');
  var CH_STAKE = [['リスクチーム', '毎週 30 分の定例'], ['営業', '毎スプリントでデモ'], ['サポート', '共有チャンネル、毎日']];
  var chFx = function (k) { return 56 + k * 94; };
  var CH_RIGHT = 'dtm-m-ch-goals dtm-m-ch-scope dtm-m-ch-skills dtm-m-ch-stake dtm-m-ch-sign dtm-m-ch-live';
  var chCell = function (a, k) { a.show('dtm-m-ch-v' + k); a.add('dtm-m-ch-c' + k, 'dtm-m-filled'); };
  var chFocus = function (a, k) { a.rm(ids('dtm-m-ch-c', 6), 'glow'); if (k >= 0) a.add('dtm-m-ch-c' + k, 'glow'); };
  var chAnswers = function (a, aligned) {
    CH_PEOPLE.forEach(function (_, k) {
      if (aligned) { a.text('dtm-m-ch-a' + k, '初日から決済'); tone(a, 'dtm-m-ch-a' + k, 'green'); }
      else { a.text('dtm-m-ch-a' + k, CH_ANS[CH_BEFORE[k]]); tone(a, 'dtm-m-ch-a' + k, 'red'); }
    });
  };

  S.push({
    level: 'mid', id: 'team-charter', title: 'チーム憲章の書き方', pillar: 'チームづくり', file: 'team-charter.md',
    tag: '1 ページを全員で書く：チームが<b>なぜ</b>存在し、何を目指し、何が対象外で、誰が何をするのか。',
    code: chCode.join('\n'),
    html: svg('') +
      I('dtm-m-ch-q', 20, 18, '質問：<b>「このチームは何のため？」</b>', { w: 480, cls: 'label' }) +
      CH_PEOPLE.map(function (p, k) {
        return fig('dtm-m-ch-f' + k, chFx(k), 42, p[1]) + name('dtm-m-ch-n' + k, chFx(k) + 17, 88, p[0]) +
          I('dtm-m-ch-a' + k, chFx(k) + 17 - 45, 106, CH_ANS[CH_BEFORE[k]], { w: 90, cls: 'dtm-m-ans red hidden' });
      }).join('') +
      CH_CELLS.map(function (c, k) {
        return I('dtm-m-ch-c' + k, 20 + (k % 2) * 244, 154 + Math.floor(k / 2) * 76, '<b>' + (k + 1) + '. ' + c[0] + '</b>' +
          '<span class="hidden" id="dtm-m-ch-v' + k + '">' + c[1] + '</span>', { w: 234, h: 70, cls: 'dtm-m-cell blue' });
      }).join('') +
      I('dtm-m-ch-goals', 516, 40, '<div class="hd">目標 · 現状値 → 目標値</div>' +
        CH_GOALS.map(function (g, k) {
          return '<div class="dtm-m-goal hidden" id="dtm-m-ch-g' + k + '"><small>' + g[0] + '</small><b>' + g[1] + g[3] + ' → ' + g[2] + g[3] + '</b></div>';
        }).join(''), { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-ch-scope', 516, 40, '<div class="hd">範囲</div>' +
        '<div class="dtm-m-lst green"><b>対象</b>' + CH_IN.map(function (s) { return '<span>✓ ' + s + '</span>'; }).join('') + '</div>' +
        '<div class="dtm-m-lst red hidden" id="dtm-m-ch-out"><b>対象外（当面）</b>' + CH_OUT.map(function (s) { return '<span>✗ ' + s + '</span>'; }).join('') + '</div>',
        { w: 264, cls: 'card blue hidden' }) +
      I('dtm-m-ch-skills', 516, 40, '<div class="hd">スキルマップ</div>' +
        '<table class="dtm-m-mx"><tr><th></th>' + CH_SKILLS.map(function (s, j) { return '<th id="dtm-m-ch-sk' + j + '">' + s + '</th>'; }).join('') + '</tr>' +
        CH_PEOPLE.map(function (p, k) {
          return '<tr><td>' + p[0] + '</td>' + CH_MATRIX[k].map(function (v, j) { return '<td class="' + (v ? 'dtm-m-y' : 'dtm-m-n') + (j === CH_GAP ? ' dtm-m-gapc' : '') + '">' + (v ? '●' : '·') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</table>' +
        '<div class="dtm-m-note hidden" id="dtm-m-ch-fix">不足：不正対策を知る人がいない → リスクチームから専門家を週 1 日借りる。</div>',
        { w: 264, cls: 'card purple hidden' }) +
      I('dtm-m-ch-stake', 516, 40, '<div class="hd">ステークホルダー · 対話の方法</div>' +
        CH_STAKE.map(function (s) { return '<div class="dtm-m-kv"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join('') +
        '<div class="dtm-m-note">加えてワーキングアグリーメント：レビュー、会議、意思決定の進め方。</div>', { w: 264, cls: 'card amber hidden' }) +
      I('dtm-m-ch-sign', 516, 40, '<div class="hd">キックオフワークショップ · 2 時間</div>' +
        '<div class="dtm-m-sub">各セクションを一緒に下書きし、署名する。</div>' +
        '<div class="dtm-m-sigs">' + CH_PEOPLE.map(function (p, k) { return '<span class="dtm-m-sig hidden" id="dtm-m-ch-s' + k + '">✓ ' + p[0] + '</span>'; }).join('') + '</div>' +
        '<div class="dtm-m-kv"><i>署名</i><b>' + CH_PEOPLE.length + ' / ' + CH_PEOPLE.length + '</b></div>' +
        '<div class="dtm-m-kv"><i>答えの種類</i><b>' + distinct(CH_BEFORE) + ' → 1</b></div>', { w: 264, cls: 'card green hidden' }) +
      I('dtm-m-ch-live', 516, 40, '<div class="hd">生きた文書に保つ</div>' +
        '<div class="dtm-m-sub">憲章を見直すのは…</div>' +
        '<div class="dtm-m-step"><i>1</i>新しい四半期が始まるとき</div>' +
        '<div class="dtm-m-step"><i>2</i>誰かが加わる・抜けるとき</div>' +
        '<div class="dtm-m-step"><i>3</i>目標や範囲が変わるとき</div>' +
        '<div class="dtm-m-ver"><span class="chip">v1 · 3 月</span><span class="chip green">v2 · 6 月</span></div>', { w: 264, cls: 'card blue hidden' }) +
      moral('dtm-m-ch-moral', '全員で書き、1 ページに収め、こまめに見直す'),
    steps: [
      { line: chAt('# チーム憲章', '- 新チーム', '- 検証：'), say: '新しい <b>Lumio Pay</b> チームの 5 人に、チームの目的を聞くと：<b>' + distinct(CH_BEFORE) + ' 通りの答え</b>が返ってきます。', run: function (a) {
        chAnswers(a, false); a.show(ids('dtm-m-ch-a', 5)); a.flash(ids('dtm-m-ch-a', 5), 'shake'); only(a, CH_RIGHT, null); chFocus(a, -1);
      }, wait: 3000 },
      { line: chAt('# 1. 目的', '# 2. 顧客'), say: '憲章はまず<b>目的</b>（チームが存在する理由を 1 文で）と、<b>誰のためのチームか</b>から始めます。', run: function (a) {
        chCell(a, 0); a.later(600, function () { chCell(a, 1); }); chFocus(a, 0);
        a.later(600, function () { chFocus(a, 1); });
      }, wait: 3200 },
      { line: chAt('# 3. 目標', '- 現状値から'), say: '<b>目標</b>にはそれぞれ、今日の現状値から目標値までの数値を付けます。初回決済までの日数： ' + CH_GOALS[0][1] + ' 日 → <b>' + CH_GOALS[0][2] + ' 日</b>。', run: function (a) {
        chCell(a, 2); chFocus(a, 2); only(a, CH_RIGHT, 'dtm-m-ch-goals');
        CH_GOALS.forEach(function (_, k) { a.later(k * 350, function () { a.show('dtm-m-ch-g' + k); }); });
      }, wait: 3400 },
      { line: chAt('# 4. 範囲', '- 「対象外」リスト'), say: '<b>範囲</b>：何を含むかを書き、さらに<b>対象外</b>リストも書きます。後からスコープクリープを断る一番簡単な方法です。', run: function (a) {
        chCell(a, 3); chFocus(a, 3); only(a, CH_RIGHT, 'dtm-m-ch-scope');
        a.later(700, function () { a.show('dtm-m-ch-out'); });
      }, wait: 3400 },
      { line: chAt('# 5. 役割', '- 誰が、何を'), say: '<b>役割とスキル</b>：誰が何を知っているかを書き出します。<b>不正対策</b>を知る人がいません。この不足は初日に見つけておくのが得策です。', run: function (a) {
        chCell(a, 4); chFocus(a, 4); only(a, CH_RIGHT, 'dtm-m-ch-skills');
        a.add('dtm-m-ch-sk' + CH_GAP, 'dtm-m-gaph');
        a.later(800, function () { a.show('dtm-m-ch-fix'); });
      }, wait: 3600 },
      { line: chAt('# 6. 働き方', '- ステークホルダー：', '- 私たちのワーキング'), say: '<b>働き方</b>：ステークホルダーと対話の頻度を書き出し、チームのワーキングアグリーメントにリンクします。', run: function (a) {
        chCell(a, 5); chFocus(a, 5); only(a, CH_RIGHT, 'dtm-m-ch-stake');
      }, wait: 3200 },
      { line: chAt('# キックオフワークショップで', '- 全員で下書き'), say: 'キックオフワークショップで<b>一緒に</b>書き、署名します。もう一度質問すると、<b>答えは 1 つ</b>です。', run: function (a) {
        chFocus(a, -1); only(a, CH_RIGHT, 'dtm-m-ch-sign');
        CH_PEOPLE.forEach(function (_, k) { a.later(k * 220, function () { a.show('dtm-m-ch-s' + k); }); });
        a.later(1300, function () { chAnswers(a, true); a.flash(ids('dtm-m-ch-a', 5)); });
      }, wait: 3600 },
      { line: chAt('# 生きた文書に保つ', '- 四半期ごとに見直す', '  メンバーが変わった'), say: '憲章は<b>生きた文書</b>です。四半期ごとに見直し、誰かが加わったり抜けたり、目標が変わったりしたときにも見直します。', run: function (a) {
        chFocus(a, -1); only(a, CH_RIGHT, 'dtm-m-ch-live');
      }, wait: 3200 },
      { say: '1 ページを全員で書き、こまめに見直す。そうすればチーム全員が<b>同じ答え</b>を返します。', run: function (a) {
        only(a, CH_RIGHT, 'dtm-m-ch-live'); a.show('dtm-m-ch-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Effective meetings ======================= */
  var mtCode = [
    '# 効果的な会議の進め方',
    '- 週次プロジェクト定例：10 人、60 分',
    '- アジェンダなし、明確な成果なし',
    '',
    '# 事前に：これは会議にすべきか？',
    '- 状況共有 → 代わりに文書で',
    '- 決める、解決する、信頼を築く → 会議',
    '# 目的と成果を招待に書く',
    '- 「v2 のリリース日を決める」',
    '# タイムボックス付きのアジェンダ',
    '# 必要な人だけを呼ぶ',
    '- 他の人には議事メモを送る',
    '# 役割',
    '- ファシリテーター、タイムキーパー、記録係',
    '',
    '# 会議中',
    '- 脱線した話題 → パーキングロット',
    '- 全員の声を聞く（順番に発言）',
    '# 締め：決定事項とアクションを読み上げる',
    '- すべてのアクションに担当者と期日',
    '- 議事メモは当日中に送る',
    '',
    '# コスト = 人数 × 時間（毎週）',
    '- 定例会議を四半期ごとに棚卸し：',
    '  継続、縮小、非同期化、廃止'
  ];
  var mtAt = finder(mtCode, 'effective-meetings');
  var MT_BEFORE = { n: 10, min: 60 }, MT_AFTER = { n: 5, min: 30 };
  var MT_WEEKS = 52;
  var ph = function (m) { return m.n * m.min / 60; };
  var MT_AGENDA = [['未解決のリスク', 10], ['2 つの日程を比較', 10], ['決定と次のステップ', 10]];
  check(sum(MT_AGENDA.map(function (x) { return x[1]; })) === MT_AFTER.min, 'effective-meetings agenda');
  var MT_SAVE = ph(MT_BEFORE) - ph(MT_AFTER);
  check(ph(MT_BEFORE) === 10 && ph(MT_AFTER) === 2.5 && Math.round(MT_SAVE / ph(MT_BEFORE) * 100) === 75 && MT_SAVE * MT_WEEKS === 390, 'effective-meetings cost');
  var MT_KEEP = [0, 1, 2, 5, 7];   /* seats that stay: decider + contributors */
  check(MT_KEEP.length === MT_AFTER.n, 'effective-meetings people');
  var MT_ROLES = [[0, 'F', 'ファシリテーター', '目的とアジェンダを守る'], [1, 'T', 'タイムキーパー', '各タイムボックスの終了を告げる'], [5, 'N', '記録係', '決定とアクションを記録']];
  var mtX = function (k) { return 50 + (k % 5) * 64; }, mtY = function (k) { return k < 5 ? 72 : 144; };
  var MT_RIGHT = 'dtm-m-mt-test dtm-m-mt-roles dtm-m-mt-park dtm-m-mt-close dtm-m-mt-audit';
  var mtCost = function (a, m) {
    a.set('dtm-m-mt-ph', String(ph(m))); a.text('dtm-m-mt-calc', m.n + ' 人 × ' + m.min + ' 分');
    a.text('dtm-m-mt-yr', '= ' + ph(m) * MT_WEEKS + ' 人時（年間）');
  };

  S.push({
    level: 'mid', id: 'effective-meetings', title: '効果的な会議の進め方', pillar: 'プロセス', file: 'meetings.md',
    tag: '会議がコストに見合うには、明確な<b>目的</b>、時間配分付きのアジェンダ、必要な少数の参加者、そして記録された決定事項が必要です。',
    code: mtCode.join('\n'),
    html: svg('') +
      I('dtm-m-mt-room', 20, 40, '<span class="region-l">週次プロジェクト定例</span>', { w: 360, h: 186, cls: 'region' }) +
      range(10).map(function (k) {
        return fig('dtm-m-mt-f' + k, mtX(k), mtY(k), ['blue', 'green', 'purple', 'amber', 'blue'][k % 5]) +
          I('dtm-m-mt-m' + k, mtX(k) + 24, mtY(k) - 8, '', { cls: 'tm-mark gray hidden' });
      }).join('') +
      I('dtm-m-mt-gone', 30, 196, '他の 5 人には代わりに議事メモを送る', { w: 340, cls: 'dtm-m-sub hidden' }) +
      I('dtm-m-mt-inv', 400, 40, '<div class="hd">招待</div>' +
        '<div class="dtm-m-kv"><i>目的</i><b id="dtm-m-mt-pu">—</b></div>' +
        '<div class="dtm-m-kv"><i>成果</i><b id="dtm-m-mt-ou">—</b></div>' +
        '<div class="dtm-m-kv"><i>アジェンダ</i><b id="dtm-m-mt-agv">なし</b></div>' +
        MT_AGENDA.map(function (x, k) { return '<div class="dtm-m-ag hidden" id="dtm-m-mt-ag' + k + '"><span>' + x[0] + '</span><b>' + x[1] + ' 分</b></div>'; }).join('') +
'', { w: 380, cls: 'card gray dtm-m-tight' }) +
      I('dtm-m-mt-cost', 20, 240, '<div class="hd">この会議のコスト</div>' +
        '<div class="tm-big"><b id="dtm-m-mt-ph">' + ph(MT_BEFORE) + '</b><small>人時（毎週）</small></div>' +
        '<div class="tm-calc" id="dtm-m-mt-calc">' + MT_BEFORE.n + ' 人 × ' + MT_BEFORE.min + ' 分</div>' +
        '<div class="tm-calc" id="dtm-m-mt-yr">= ' + ph(MT_BEFORE) * MT_WEEKS + ' 人時（年間）</div>' +
        '<div class="dtm-m-save hidden" id="dtm-m-mt-save">削減： ' + MT_SAVE + ' 時間／週 · ' + (MT_SAVE * MT_WEEKS) + ' 時間／年</div>', { w: 360, cls: 'card red' }) +
      I('dtm-m-mt-test', 400, 240, '<div class="hd">会議か、文書か？</div>' +
        '<div class="dtm-m-ag"><span>状況共有</span><b class="dtm-m-tagc amber">文書で</b></div>' +
        '<div class="dtm-m-ag"><span>決定 · 解決 · 信頼構築</span><b class="dtm-m-tagc green">会議</b></div>' +
        '<div class="dtm-m-note">この定例では v2 のリリース日を決める必要があるため、会議として残す。</div>', { w: 380, cls: 'card blue hidden' }) +
      I('dtm-m-mt-roles', 400, 240, '<div class="hd">役割</div>' +
        MT_ROLES.map(function (r) { return '<div class="dtm-m-ag"><span><span class="dtm-m-rl">' + r[1] + '</span>' + r[2] + '</span><b>' + r[3] + '</b></div>'; }).join(''), { w: 380, cls: 'card purple hidden' }) +
      I('dtm-m-mt-park', 400, 240, '<div class="hd">パーキングロット</div>' +
        '<div class="dtm-m-ag hidden" id="dtm-m-mt-pk"><span>v2 の新しいロゴは？</span><b>来週</b></div>' +
        '<div class="dtm-m-note">脱線したアイデアは失われずに保管され、会議は目的からそれない。順番に発言し、全員の声を聞く。</div>', { w: 380, cls: 'card amber hidden' }) +
      I('dtm-m-mt-close', 400, 240, '<div class="hd">解散前に読み上げる</div>' +
        '<div class="dtm-m-ag"><span><b class="dtm-m-tagc purple">決定</b> v2 は 5 月 14 日リリース</span><b></b></div>' +
        '<div class="dtm-m-ag"><span><b class="dtm-m-tagc green">アクション</b> リリース計画</span><b>Ravi · 金</b></div>' +
        '<div class="dtm-m-ag"><span><b class="dtm-m-tagc green">アクション</b> サポートに連絡</span><b>Mia · 木</b></div>' +
        '<div class="dtm-m-note">議事メモは当日中に全員へ。</div>', { w: 380, cls: 'card green hidden' }) +
      I('dtm-m-mt-audit', 400, 240, '<div class="hd">四半期ごとの会議の棚卸し</div>' +
        '<div class="dtm-m-chips"><span class="chip green">継続</span><span class="chip blue">縮小</span><span class="chip amber">非同期化</span><span class="chip red">廃止</span></div>' +
        '<div class="dtm-m-note">すべての定例会議を確認：まだ必要か？ 参加者は適切か？ 長さは適切か？</div>', { w: 380, cls: 'card blue hidden' }) +
      moral('dtm-m-mt-moral', '明確な目的、少人数、時間配分付きのアジェンダ、記録された決定'),
    steps: [
      { line: mtAt('# 効果的な会議', '- 週次プロジェクト定例', '- アジェンダなし'), say: '週次定例：<b>' + MT_BEFORE.n + ' 人</b>、 ' + MT_BEFORE.min + ' 分、アジェンダなし。毎週 <b>' + ph(MT_BEFORE) + ' 人時</b>を使っています。', run: function (a) {
        a.flash(ids('dtm-m-mt-f', 10)); mtCost(a, MT_BEFORE); tone(a, 'dtm-m-mt-cost', 'red'); only(a, MT_RIGHT, null);
      }, wait: 3200 },
      { line: mtAt('# 事前に：これは会議に', '- 状況共有', '- 決める、解決する'), say: 'まず問います：これは会議にすべきか？ <b>状況報告</b>は文書で済みます。会議は<b>決める</b>、解決する、信頼を築くために開きます。', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-test');
      }, wait: 3200 },
      { line: mtAt('# 目的と成果', '- 「v2 のリリース日'), say: '望む<b>目的</b>と<b>成果</b>を招待に書いておけば、参加者は準備して来られます。', run: function (a) {
        a.text('dtm-m-mt-pu', 'v2 のリリース日を決める'); a.text('dtm-m-mt-ou', '日付と担当者');
        tone(a, 'dtm-m-mt-inv', 'blue'); a.flash('dtm-m-mt-inv');
      }, wait: 3000 },
      { line: mtAt('# タイムボックス付き'), say: '<b>タイムボックス付きのアジェンダ</b>：3 項目を各 10 分、計 ' + MT_AFTER.min + ' 分（以前は ' + MT_BEFORE.min + '）。', run: function (a) {
        a.text('dtm-m-mt-agv', '計 ' + MT_AFTER.min + ' 分');
        MT_AGENDA.forEach(function (_, k) { a.later(k * 300, function () { a.show('dtm-m-mt-ag' + k); }); });
      }, wait: 3200 },
      { line: mtAt('# 必要な人だけ', '- 他の人には'), say: '決定や貢献に必要な人だけを招待します：<b>' + MT_AFTER.n + '</b> 人に絞ります（以前は ' + MT_BEFORE.n + '人）。残りの人は議事メモを読みます。', run: function (a) {
        range(10).forEach(function (k) { if (MT_KEEP.indexOf(k) < 0) a.add('dtm-m-mt-f' + k, 'tm-faded'); });
        a.show('dtm-m-mt-gone');
      }, wait: 3200 },
      { line: mtAt('# 役割', '- ファシリテーター'), say: '3 つの<b>役割</b>を割り当てます：ファシリテーター、タイムキーパー、記録係。', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-roles');
        MT_ROLES.forEach(function (r, k) { a.later(k * 250, function () { a.text('dtm-m-mt-m' + r[0], r[1]); tone(a, 'dtm-m-mt-m' + r[0], 'purple'); a.show('dtm-m-mt-m' + r[0]); }); });
      }, wait: 3000 },
      { line: mtAt('# 会議中', '- 脱線', '- 全員の声'), say: '脱線した新しいアイデアが出たら、<b>パーキングロット</b>に置いて目的に集中します。', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-park');
        a.send('dtm-m-mt-f2', 'dtm-m-mt-park', 'アイデア'); a.later(700, function () { a.show('dtm-m-mt-pk'); });
      }, wait: 3200 },
      { line: mtAt('# 締め：決定事項', '- すべてのアクションに担当者', '- 議事メモは当日'), say: '<b>締め</b>：決定事項と、担当者・期日付きのすべてのアクションを読み上げます。議事メモは当日中に送ります。', run: function (a) {
        only(a, MT_RIGHT, 'dtm-m-mt-close');
      }, wait: 3200 },
      { line: mtAt('# コスト = 人数', '- 定例会議を', '  継続、縮小'), say: '新しいコスト：週 <b>' + ph(MT_AFTER) + '</b> 人時。年間 ' + MT_SAVE * MT_WEEKS + ' 時間を取り戻せます。定例会議は四半期ごとに棚卸ししましょう。', run: function (a) {
        mtCost(a, MT_AFTER); tone(a, 'dtm-m-mt-cost', 'green'); a.show('dtm-m-mt-save'); only(a, MT_RIGHT, 'dtm-m-mt-audit');
        a.later(900, function () { a.show('dtm-m-mt-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Working agreements ======================= */
  var waCode = [
    '# ワーキングアグリーメント',
    '- チームが自分たちのために書くルール',
    '- 実際の摩擦から始める（前回の振り返り）',
    '',
    '# 良い取り決めは 3 つのテストに合格する',
    '- 具体的：何をするかを正確に述べる',
    '- 観察可能：実行されたか確認できる',
    '- 自分たちのもの：チームが書き、合意した',
    '✗ 「迅速に対応する」',
    '✓ 「プルリクエストは 1 営業日以内にレビューする」',
    '',
    '# 同意で決める：フィスト・オブ・ファイブ',
    '- 5 = 大賛成 … 1 = 反対（ブロック）',
    '- 1 か 2 が出たら：懸念を聞き、修正',
    '- 全員が 3 以上なら採用',
    '',
    '# 見える場所に、短く',
    '- 取り決めは 5–7 個、作業場所にピン留め',
    '# その場で活用する',
    '- 誰でも、やさしく指摘できる',
    '# 振り返りで見直す',
    '- 測定し、機能しないものは変更か廃止'
  ];
  var waAt = finder(waCode, 'working-agreements');
  var WA_PAIN = ['プルリクエストが 3 日待ち', '会議が延長する', '22:00 に連絡が来る', 'オンコールは誰？'];
  var WA_AGREE = ['プルリクエストは 1 営業日以内にレビューする', '時間どおり終了。延長 → 別枠を予約', 'オンコール以外、19:00 以降は連絡しない', 'オンコール担当者名をチャンネルにピン留め'];
  var WA_AMEND = '返信は各自の勤務時間内に。緊急 → オンコールに電話';
  var WA_VAGUE = '迅速に対応する';
  var WA_PEOPLE = [['Mia', 'blue'], ['Theo', 'green'], ['Kai', 'purple'], ['Ines', 'amber'], ['Ravi', 'blue']];
  var WA_V1 = [5, 4, 1, 4, 3], WA_V2 = [5, 4, 4, 5, 4];
  var low = function (v) { return Math.min.apply(null, v); };
  var WA_BLOCK = WA_V1.indexOf(low(WA_V1));
  check(low(WA_V1) === 1 && WA_BLOCK === 2 && low(WA_V2) >= 3 && WA_V1.length === WA_PEOPLE.length && WA_V2.length === WA_PEOPLE.length, 'working-agreements votes');
  /* pull-request wait (days) for five PRs before and after the agreement */
  var WA_PR0 = [3, 2.5, 4, 3, 2.5], WA_PR1 = [1, 0.5, 1, 0.5, 1];
  var avg = function (v) { return r1(sum(v) / v.length); };
  check(avg(WA_PR0) === 3 && avg(WA_PR1) === 0.8, 'working-agreements pr wait');
  var waY = function (k) { return 62 + k * 50; };
  var waFx = function (k) { return 36 + k * 98; };
  var WA_RIGHT = 'dtm-m-wa-test dtm-m-wa-fist dtm-m-wa-board dtm-m-wa-rev';
  var waVotes = function (a, v) {
    v.forEach(function (n, k) { a.text('dtm-m-wa-v' + k, String(n)); tone(a, 'dtm-m-wa-v' + k, n <= 2 ? 'red' : n >= 4 ? 'green' : 'amber'); a.show('dtm-m-wa-v' + k); });
    a.text('dtm-m-wa-low', String(low(v))); tone(a, 'dtm-m-wa-lowr', low(v) <= 2 ? 'red' : 'green');
  };
  var waTests = function (a, ok) {
    range(3).forEach(function (k) { a.text('dtm-m-wa-t' + k, ok ? '✓' : '✗'); tone(a, 'dtm-m-wa-t' + k, ok ? 'green' : 'red'); });
  };

  S.push({
    level: 'mid', id: 'working-agreements', title: 'ワーキングアグリーメント', pillar: 'チームの規範', file: 'working-agreements.md',
    tag: '実際の摩擦を、少数の<b>具体的でチームが作った</b>ルールに変え、同意で合意し、振り返りで確認します。',
    code: waCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire('dtm-m-wa-ar' + k, 'M 246 ' + (waY(k) + 21) + ' L 270 ' + (waY(k) + 21), { cls: 'dtm-m-arrow' }); }).join('')) +
      I('dtm-m-wa-h0', 20, 38, '摩擦 · 前回の振り返りから', { w: 220, cls: 'label' }) +
      I('dtm-m-wa-h1', 276, 38, '取り決めの案', { w: 240, cls: 'label hidden' }) +
      WA_PAIN.map(function (p, k) { return I('dtm-m-wa-p' + k, 20, waY(k), p, { w: 222, h: 42, cls: 'dtm-m-sticky red hidden' }); }).join('') +
      WA_AGREE.map(function (p, k) { return I('dtm-m-wa-a' + k, 276, waY(k), p, { w: 240, h: 42, cls: 'dtm-m-sticky dtm-m-wrap green hidden' }); }).join('') +
      WA_PEOPLE.map(function (p, k) {
        return fig('dtm-m-wa-f' + k, waFx(k), 322, p[1]) + name('dtm-m-wa-n' + k, waFx(k) + 17, 368, p[0]) +
          I('dtm-m-wa-v' + k, waFx(k) + 26, 312, '', { cls: 'tm-mark gray hidden' });
      }).join('') +
      bub('dtm-m-wa-b0', 150, 272, 250, '「私の勤務は 12:00 から 21:00 です。」', 'purple') +
      bub('dtm-m-wa-b1', 20, 268, 300, '「取り決めでは 1 営業日以内ですよね。今レビューしましょうか？」', 'green') +
      I('dtm-m-wa-test', 540, 40, '<div class="hd">3 つのテスト</div>' +
        '<div class="dtm-m-quote" id="dtm-m-wa-q">“' + WA_VAGUE + '”</div>' +
        [['具体的', '何をするかを正確に述べる'], ['観察可能', '実行されたか確認できる'], ['自分たちのもの', 'チームが書いた']].map(function (t, k) {
          return '<div class="dtm-m-ag"><span><b>' + t[0] + '</b> · ' + t[1] + '</span><b class="dtm-m-tagc red" id="dtm-m-wa-t' + k + '">✗</b></div>';
        }).join(''), { w: 240, cls: 'card purple hidden' }) +
      I('dtm-m-wa-fist', 540, 40, '<div class="hd">フィスト・オブ・ファイブ</div>' +
        '<div class="dtm-m-sub">5 大賛成 · 3 受け入れられる · 1 反対</div>' +
        '<div class="dtm-m-quote" id="dtm-m-wa-fq">“' + WA_AGREE[2] + '”</div>' +
        '<div class="dtm-m-kv red" id="dtm-m-wa-lowr"><i>最低票</i><b id="dtm-m-wa-low">–</b></div>' +
        '<div class="dtm-m-note" id="dtm-m-wa-fn">1 か 2 が出たら：懸念を聞き、修正する。</div>', { w: 240, cls: 'card amber hidden' }) +
      I('dtm-m-wa-board', 540, 40, '<div class="hd">チームチャンネルにピン留め</div>' +
        range(4).map(function (k) { return '<div class="dtm-m-pin" id="dtm-m-wa-pn' + k + '">' + (k === 2 ? WA_AMEND : WA_AGREE[k]) + '</div>'; }).join('') +
        '<div class="dtm-m-note">5–7 個、1 画面に収める。</div>', { w: 240, cls: 'card green hidden' }) +
      I('dtm-m-wa-rev', 540, 40, '<div class="hd">振り返りで確認 · PR 待ち時間</div>' +
        '<div class="dtm-m-ft red"><small>導入前 · 平均日数</small><span class="dtm-m-track"><i id="dtm-m-wa-r0" style="width:0"></i></span><b>' + avg(WA_PR0) + ' 日</b></div>' +
        '<div class="dtm-m-ft green"><small>導入後 · 平均日数</small><span class="dtm-m-track"><i id="dtm-m-wa-r1" style="width:0"></i></span><b>' + avg(WA_PR1) + ' 日</b></div>' +
        '<div class="dtm-m-note">機能する → 続ける。無視される → 変更か廃止。</div>', { w: 240, cls: 'card blue hidden' }) +
      moral('dtm-m-wa-moral', '少数で、具体的で、全員が合意し、毎回の振り返りで確認する'),
    steps: [
      { line: waAt('# ワーキングアグリーメント', '- チームが自分たち', '- 実際の摩擦から'), say: 'ワーキングアグリーメントは、チームが<b>自分たちのために</b>書くルールです。実際の摩擦から始めます：前回の振り返りで出た 4 つの困りごとです。', run: function (a) {
        only(a, WA_RIGHT, null);
        WA_PAIN.forEach(function (_, k) { a.later(k * 250, function () { a.show('dtm-m-wa-p' + k); }); });
      }, wait: 3200 },
      { line: waAt('# 良い取り決め', '- 具体的', '- 観察可能', '- 自分たちのもの', '✗ 「迅速に対応する」'), say: 'レビューが遅い問題への最初の案：「' + WA_VAGUE + '」。これは<b>3 つのテスト</b>すべてに不合格です。具体的でなく、観察できず、誰も合意していません。', run: function (a) {
        a.show('dtm-m-wa-h1 dtm-m-wa-a0'); a.text('dtm-m-wa-a0', WA_VAGUE); tone(a, 'dtm-m-wa-a0', 'red'); a.draw('dtm-m-wa-ar0');
        only(a, WA_RIGHT, 'dtm-m-wa-test'); a.text('dtm-m-wa-q', '“' + WA_VAGUE + '”'); waTests(a, false);
      }, wait: 3400 },
      { line: waAt('✓ 「プルリクエスト'), say: '書き直します：「<b>' + WA_AGREE[0] + '</b>」。これなら、実行されたかを誰でも確認できます。他の案も同じように書きます。', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-test');
        a.text('dtm-m-wa-a0', WA_AGREE[0]); tone(a, 'dtm-m-wa-a0', 'green'); a.flash('dtm-m-wa-a0');
        a.text('dtm-m-wa-q', '“' + WA_AGREE[0] + '”'); waTests(a, true);
        [1, 2, 3].forEach(function (k, j) { a.later(500 + j * 250, function () { a.show('dtm-m-wa-a' + k); a.draw('dtm-m-wa-ar' + k); }); });
      }, wait: 3400 },
      { line: waAt('# 同意で決める', '- 5 = 大賛成', '- 1 か 2 が'), say: '「19:00 以降は連絡しない」について<b>フィスト・オブ・ファイブ</b>： ' + WA_PEOPLE[WA_BLOCK][0] + ' が <b>' + low(WA_V1) + '</b>。いったん止めて、理由を聞きます。', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-fist'); a.text('dtm-m-wa-fq', '“' + WA_AGREE[2] + '”'); a.text('dtm-m-wa-a2', WA_AGREE[2]);
        a.add('dtm-m-wa-a2', 'glow'); waVotes(a, WA_V1);
        a.later(900, function () { a.show('dtm-m-wa-b0'); a.flash('dtm-m-wa-v' + WA_BLOCK, 'shake'); });
      }, wait: 3600 },
      { line: waAt('- 1 か 2 が', '- 全員が 3 以上'), say: 'Kai にも合うように修正します：「<b>' + WA_AMEND + '</b>」。最低票は <b>' + low(WA_V2) + '</b> になり、採用です。', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-fist'); a.hide('dtm-m-wa-b0');
        a.text('dtm-m-wa-a2', WA_AMEND); a.text('dtm-m-wa-fq', '“' + WA_AMEND + '”'); a.flash('dtm-m-wa-a2');
        waVotes(a, WA_V2); a.set('dtm-m-wa-fn', '全員が 3 以上：採用。');
      }, wait: 3600 },
      { line: waAt('# 見える場所に', '- 取り決めは 5–7 個'), say: '<b>見える場所</b>に：短いリストをチームの作業場所にピン留めします。5〜7 個で十分です。', run: function (a) {
        a.rm('dtm-m-wa-a2', 'glow'); a.hide(ids('dtm-m-wa-v', 5)); only(a, WA_RIGHT, 'dtm-m-wa-board');
        a.flash(ids('dtm-m-wa-pn', 4));
      }, wait: 3000 },
      { line: waAt('# その場で活用する', '- 誰でも、やさしく'), say: '<b>その場で</b>活用します：プルリクエストが 2 日待たされていて、チームメイトが取り決めを指摘します。やさしく、手伝いを申し出ながら。', run: function (a) {
        only(a, WA_RIGHT, 'dtm-m-wa-board'); a.hide(ids('dtm-m-wa-v', 5)); a.show('dtm-m-wa-b1'); a.add('dtm-m-wa-pn0', 'dtm-m-pin-on');
      }, wait: 3400 },
      { line: waAt('# 振り返りで見直す', '- 測定し'), say: '次の振り返りで<b>測定</b>します：プルリクエストの待ち時間は平均 ' + avg(WA_PR0) + ' 日でしたが、今は <b>' + avg(WA_PR1) + '</b> 日です。機能するものは続け、それ以外は変更か廃止します。', run: function (a) {
        a.hide('dtm-m-wa-b1'); a.rm('dtm-m-wa-pn0', 'dtm-m-pin-on'); only(a, WA_RIGHT, 'dtm-m-wa-rev');
        a.css('dtm-m-wa-r0', 'width', '0'); a.css('dtm-m-wa-r1', 'width', '0');
        a.later(300, function () {
          a.css('dtm-m-wa-r0', 'width', '100%'); a.css('dtm-m-wa-r1', 'width', (avg(WA_PR1) / avg(WA_PR0) * 100).toFixed(0) + '%');
        });
      }, wait: 3600 },
      { say: '少数で具体的、チームが作り、毎回の振り返りで確認する。それが規範を<b>定着</b>させる方法です。', run: function (a) {
        a.hide('dtm-m-wa-b1'); only(a, WA_RIGHT, 'dtm-m-wa-rev'); a.show('dtm-m-wa-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'retrospectives': {
      facts: [
        ['5 つのフェーズ', '場を整える · データを集める · 洞察を得る · やることを決める · 締めくくる（Esther Derby &amp; Diana Larsen, <i>Agile Retrospectives</i>, 2006）'],
        ['プライムディレクティブ', 'Norm Kerth（2001）：その時点での知識、スキル、使える資源、状況のもとで、全員ができる最善を尽くした'],
        ['時間', '2 週間スプリントで約 45–60 分。大きなリリースやインシデントの後は長めに'],
        ['アクション', '1 回の振り返りで 1〜2 個。それぞれに担当者、期日、確認方法']
      ],
      pitfalls: [
        'アクションを 10 個も抱えて担当者を決めずに終わり、二度と見返さない。',
        'マネージャーが最初に話して場の空気を決めてしまい、静かな人が書かなくなる。',
        '振り返りを 1 人の人物を責める場にしてしまう。',
        '毎回同じ形式を使い続け、みんなが同じ答えしか出さなくなる。',
        'チームが忙しいときに振り返りを省く。まさに最も必要なときに。'
      ],
      uses: [
        '毎スプリント（イテレーション）の終わり。',
        'リリース、インシデント、プロジェクトのフェーズの後（長めの「プロジェクト振り返り」）。',
        '新しいチームの最初の 1 か月後に、早めの改善点を合意するため。'
      ],
      interview: [
        { q: 'チームの振り返りが無意味に感じられ、何も変わりません。どうしますか？', a: 'フォローアップを見える化します。毎回の振り返りを前回のアクションの確認から始め、成果を<b>担当者と期日</b>付きのアクション 1〜2 個に絞り、スプリントボードに載せます。形式を変え、心理的安全性も確認します。人が発言しなければ、本当の問題は出てきません。' },
        { q: 'ある議題が 1 人のミスに関わるとき、振り返りの安全をどう保ちますか？', a: 'プライムディレクティブを読み、人ではなく<b>仕組み</b>（プロセス、ツール、情報）に焦点を当てます。安全度のスコアが低ければ匿名で意見を集め、必要なら事前にその人と個別に話しておきます。' }
      ]
    },
    'team-charter': {
      facts: [
        ['内容', '目的、顧客、目標、範囲、役割、働き方について 1 ページにまとめた合意'],
        ['タイミング', '新しいチームのキックオフワークショップで、またはチームのミッションが変わったとき'],
        ['目標', '各目標に現状値と目標値があり、進捗を測れる'],
        ['有効期間', '生きた文書：四半期ごとに、またメンバーや目標が変わったときに見直す']
      ],
      pitfalls: [
        'マネージャーが 1 人で書いて配るだけ：誰も当事者意識を持たない。',
        '目標に数値がなく、チームがうまくいっているのか誰にもわからない。',
        '「対象外」リストがなく、あらゆる依頼がチームに押し寄せる。',
        '10 ページも書いてしまい、誰も 1 ページ目より先を読まない。',
        'キックオフの後にしまい込み、二度と見直さない。'
      ],
      uses: [
        '新しいプロダクトチームやプラットフォームチームの立ち上げ。',
        '2 つのチームの統合、または組織再編の後。',
        '共通の目的が必要な、会社をまたぐプロジェクトチーム（顧客 + ベンダー）。'
      ],
      interview: [
        { q: '優先順位についてすでに意見が割れている新しいチームを任されました。何から始めますか？', a: '短いチーム憲章ワークショップを開きます。まず<b>目的</b>と顧客について合意し、次に測定可能な目標と明確な<b>対象外</b>リストを決めます。意見の対立はたいてい、口に出されていない目標の違いから生じます。一緒に書き出すことで、それが表に出ます。' },
        { q: 'チーム憲章はプロジェクト計画とどう違いますか？', a: '計画は<b>何を</b>、<b>いつ</b>行うかを示します。憲章は、チームが<b>なぜ</b>存在し、誰のために働き、成功をどう測り、どう協力するかを示します。個々の計画よりも長く使われます。' }
      ]
    },
    'effective-meetings': {
      facts: [
        ['コスト', '人数 × 時間：10 人で 60 分の会議のコストは 10 人時'],
        ['目的', '会議は決定、問題解決、関係づくりのために開く。状況報告は文書にする'],
        ['ロール', 'ファシリテーター、タイムキーパー、記録係（小さな会議では 1 人が 2 役を兼ねてもよい）'],
        ['締め', '決定事項とアクションを読み上げ、それぞれに担当者と期日を付ける']
      ],
      pitfalls: [
        '議事メモを送る代わりに、「情報共有のため」と全員を招待する。',
        '招待に成果が書かれておらず、何も決まらずに会議が終わる。',
        '最も上の立場の人や声の大きい人に、時間の大半を使わせてしまう。',
        '決定しても記録せず、翌週また同じ議論をする。',
        '誰も見直さない定例会議が、存在理由がなくなった後も続く。'
      ],
      uses: [
        '週次のプロジェクト定例や進捗確認。',
        'ステークホルダーとの意思決定会議。',
        'チームの会議カレンダーの四半期ごとの棚卸し。'
      ],
      interview: [
        { q: 'チームが会議に時間を取られすぎていると言っています。どうしますか？', a: '定例会議を棚卸しします。それぞれを人数 × 長さで一覧にし、<b>継続、縮小、非同期化、廃止</b>のどれにするか決めます。状況報告は文書に移し、参加者を意思決定者に絞り、残す会議には目的とアジェンダを付けます。1 か月後にもう一度確認します。' },
        { q: '1 人が話を独占する会議はどう進めますか？', a: 'アジェンダとタイムボックスを最初に決め、ファシリテーターを置き、<b>順番に発言</b>してもらうか黙って書くことから始め、脱線した話題はパーキングロットに置きます。それが続くなら、後でその人と個別に話します。' }
      ]
    },
    'working-agreements': {
      facts: [
        ['内容', 'チームが協力の仕方について自分たちのために書く、短いルールのリスト'],
        ['良いテスト', '具体的、観察可能、チームが当事者'],
        ['フィスト・オブ・ファイブ', '同意の確認：5 = 大賛成、3 = 受け入れられる、1 = 反対。全員が 3 以上になるまで修正する'],
        ['サイズ', '取り決めは 5–7 個ほど。チームの作業場所で見えるようにする']
      ],
      pitfalls: [
        '誰も確認できない、あいまいな価値観（「互いを尊重する」）。',
        'マネージャーがルールを押し付ける：生まれるのは服従で、当事者意識ではない。',
        '誰も覚えていない 20 個の取り決め。',
        'その場で誰も取り決めを指摘せず、形骸化する。',
        '一度も見直さず、古いルールが壁に残り続ける。'
      ],
      uses: [
        'チーム憲章の後の新しいチーム、または振り返りで同じ摩擦が繰り返し出たとき。',
        '分散チームが返信時間や会議の時間帯を合意する。',
        '顧客のプロジェクトに参加し、双方のレビューや連絡の方法を合意する。'
      ],
      interview: [
        { q: 'チームメイトの 1 人が、チームで決めた取り決めを何度も破ります。どうしますか？', a: '早めに、やさしく取り決めを指摘します。できれば手伝いも申し出ます。それでも続くなら、1 対 1 で話して理由を探ります。ルールがその人の状況に合っていないのかもしれません。振り返りで取り上げ、人だけでなく、<b>取り決めを変える</b>か仕組みを変えます。' },
        { q: '黙ってうなずくだけでなく、本当の合意を得るにはどうしますか？', a: '<b>フィスト・オブ・ファイブ</b>のような目に見える同意の確認を使います。1 か 2 が出たら、いったん止めて懸念を聞き、採用する前に文言を修正します。' }
      ]
    }
  });
})();

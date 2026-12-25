/* Growth & Product Analytics track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one paint(a, k) that sets the whole picture for step k (toolkit TGRA from core.js).
 * Every class and id starts with tgrowthanal- (CSS: realworld.css + shared pieces in core.css).
 * People, companies and figures are fictional examples; prices are example prices. Rules on rewards and
 * personal data are mentioned for awareness only: general education, not legal advice. */
(function () {
  'use strict';
  var T = window.TGRA, PFX = 'tgrowthanal-';
  var lesson = T.lesson, steps = T.steps, cell = T.cell, pct = T.pct, comma = T.comma;
  var S = [];

  /* ======================= 12. Incident: a metric drop ======================= */
  (function () {
    var L = lesson('md');
    var PL = [['iOS', 700, 690], ['Web', 500, 495], ['Android', 800, 215]];
    var LAST = PL.reduce(function (s, p) { return s + p[1]; }, 0), NOW = PL.reduce(function (s, p) { return s + p[2]; }, 0);
    var CHG = PL.map(function (p) { return Math.round(100 * (p[2] / p[1] - 1)); });
    var DB = [2010, 1985];
    var AND = [200, 15];
    if (LAST !== 2000 || NOW !== 1400 || Math.round(100 * (NOW / LAST - 1)) !== -30 || CHG.join() !== '-1,-1,-73' ||
      AND[0] + AND[1] !== PL[2][2] || (100 * (DB[1] / DB[0] - 1)).toFixed(1) !== '-1.2') throw new Error('ga-metric-drop: data');
    var Q = ['1 · 本当か、トラッキングか？', '2 · どこで起きている？', '3 · いつから？ 何が変わった？', '4 · 直して、伝える'];
    var QDONE = [5, 3, 4, 7];

    S.push({
      level: 'pro', id: 'ga-metric-drop', title: 'インシデント：登録が一晩で 30% 減少', pillar: 'インシデント', file: 'triage.py',
      tag: 'ダッシュボード上の怖い落ち込みは、プロダクトではなく<b>トラッキング</b>の問題であることがよくあります。落ち着いて切り分けます：<b>本当かトラッキングか</b>、<b>どこで</b>、<b>いつから</b>、そして<b>直して伝える</b>。',
      code: [
        '# Monday 09:30 JST: "sign-ups -30%!" — triage',
        'LAST = {"ios": 700, "web": 500, "android": 800}',
        'NOW  = {"ios": 690, "web": 495, "android": 215}',
        'print(sum(LAST.values()), sum(NOW.values()))   # 2000 1400',
        'for p in LAST:',
        '    print(p, f"{NOW[p] / LAST[p] - 1:+.0%}")   # -1% -1% -73%',
        'ANDROID_NOW = {"5.1": 200, "5.2": 15}          # 5.2 shipped Sunday',
        'DB = {"last": 2010, "now": 1985}               # backend truth',
        'print(f"{DB[\'now\'] / DB[\'last\'] - 1:+.1%}")   # -1.2%',
        '# verdict: tracking bug in Android 5.2, not a real drop'
      ].join('\n'),
      html:
        T.kpi(L, 'al', 20, 30, 250, '分析上の登録数 · 月曜同士の比較', 'red', 76) +
        L.I('an', 285, 30, '<div class="hd">Android のバージョン別</div><div class="' + PFX + 'mono">v5.1 · 200<br>v5.2 · <b>15</b> <small>（日曜にリリース）</small></div>', { w: 255, h: 76, cls: 'card amber hidden' }) +
        Q.map(function (q, i) { return L.I('q' + i, 560, 30 + i * 44, '<span id="' + L.id('q' + i) + '-t">' + q + '</span>', { w: 220, h: 36, cls: PFX + 'chk gray hidden' }); }).join('') +
        PL.map(function (p, i) { return T.bar(L, 'p' + i, 20, 124 + i * 40, 520, p[0], 'blue', { lw: 70, vw: 150, h: 34 }); }).join('') +
        T.kpi(L, 'db', 20, 248, 250, 'データベースのアカウント数', 'green', 62) +
        L.I('fx', 285, 248, '<span id="' + L.id('fx') + '-t">–</span>', { w: 495, h: 62, cls: PFX + 'note purple hidden' }) +
        T.note(L, 'n', 20, 322, 760, 'gray') +
        T.moral(L, 'moral', '落ち込みに反応する前に、トラッキングを確認する'),
      steps: steps([
        [[0, 3], '東京、月曜の 09:30。ダッシュボードでは登録が <b>30%</b> 減っています。先週の月曜は 2,000、今日は 1,400。チームのチャットは大騒ぎです。'],
        [[0], '推測はやめましょう。落ち着いて<b>切り分け</b>ます。本当か、トラッキングの問題か？ どこで？ いつから、何が変わった？ そして直して伝えます。'],
        [[1, 2, 4, 5], 'プラットフォーム別に分けます：iOS <b>−1%</b>、Web <b>−1%</b>、Android <b>−73%</b>。落ち込みは 1 か所にあります。'],
        [[6], 'Android をアプリのバージョン別に分けます。v5.1 は今も 200 件の登録を送っていますが、日曜にリリースした v5.2 は <b>15</b> 件だけです。'],
        [[7, 8], '信頼できる情報源と比べます。データベースでは今日 <b>1,985</b> 件のアカウントが作成され、先週は 2,010 件、−1.2%。登録自体は問題ありません。'],
        [[9], '判定：<b>トラッキングのバグ</b>です。バージョン 5.2 で登録イベントの名前が変わり、トラッキングプランの検証で却下されました。本当の減少はありません。'],
        [[9], '直します：正しいイベント名の 5.2.1 をリリースし、欠けた日をサーバーの記録から<b>バックフィル</b>し、アプリのバージョン別にイベント件数のアラートを設定します。'],
        [[0], '早く、わかりやすく伝えます：何が起きたか、影響（レポートだけでユーザーには影響なし）、数字がいつ直るか。グラフに注記も付けます。'],
        [[0], 'その後、リリースチェックリストにこの件を加えます。新しいバージョンはすべて、出す前にトラッキングのテストを受けます。', 3400]
      ], function (a, k) {
        var on = ['al'];
        if (k >= 1) on.push('q0', 'q1', 'q2', 'q3');
        if (k >= 2) on.push('p0', 'p1', 'p2');
        if (k >= 3) on.push('an');
        if (k >= 4) on.push('db');
        if (k >= 6) on.push('fx');
        if (k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.t(a, 'al-v', k >= 5 ? '1,400 <small>（トラッキング）</small>' : '2,000 → 1,400 (−30%)');
        L.tone(a, 'al', k >= 5 ? 'gray' : 'red');
        L.t(a, 'db-v', '2,010 → 1,985 (−1.2%)');
        Q.forEach(function (q, i) {
          var done = k >= QDONE[i], now = (k === 1 && i === 0) || (k === 2 && i === 1) || (k === 3 && i === 2) || (k === 4 && i === 0) || (k === 6 && i === 3);
          L.tone(a, 'q' + i, done ? 'green' : now ? 'amber' : 'gray');
          L.t(a, 'q' + i + '-t', (done ? '✓ ' : '') + q);
        });
        PL.forEach(function (p, i) {
          T.setBar(a, L, 'p' + i, p[2] / 800, comma(p[1]) + ' → ' + comma(p[2]) + ' (' + (CHG[i] < 0 ? '−' : '+') + Math.abs(CHG[i]) + '%)');
          L.tone(a, 'p' + i, i === 2 && k >= 2 ? 'red' : 'blue');
          L.on(a, 'p' + i, PFX + 'hot', i === 2 && k === 2);
        });
        if (k >= 6) L.t(a, 'fx-t', k === 6 ? '<b>修正：</b>5.2.1 で <b>signed_up</b> を再び送信 · サーバーの記録からバックフィル · アラート：バージョン別イベントが 50% 超減少' :
          '<b>連絡：</b>「Android 5.2 の登録<i>レポート</i>が日曜から壊れていました。実際の登録は正常です（−1.2%）。水曜までに数字を修正します。」');
        if (k === 0) T.setNote(a, L, 'n', 'red', '最初の反応：「新しいランディングページが登録を壊した！ 戻せ！」 10 分だけこらえましょう。');
        if (k === 1) T.setNote(a, L, 'n', 'amber', '4 つの問いを順番に。どれも、分割するか 2 つ目の情報源で答えます。');
        if (k === 2) T.setNote(a, L, 'n', 'amber', '本当のプロダクトの問題はふつうすべてのプラットフォームに出ます。1 つだけの落ち込みはリリースのにおいがします。');
        if (k === 3) T.setNote(a, L, 'n', 'amber', 'v5.2 が出た日曜からです。古いバージョンのユーザーは今も正常に見えます。');
        if (k === 4) T.setNote(a, L, 'n', 'green', 'バックエンドは正常 → ユーザーは問題なく、壊れているのは<b>測定</b>です。');
        if (k === 5) T.setNote(a, L, 'n', 'purple', 'v5.2 は <b>signed_up</b> の代わりに「sign_up_completed」を送信 → 不明なイベントとして却下。');
        if (k === 6) T.setNote(a, L, 'n', 'purple', '原因を直し、履歴を修復し、日曜に気づけたはずのアラートを加えます。');
        if (k === 7) T.setNote(a, L, 'n', 'blue', 'ダッシュボードに注記を付けます：「Android 5.2 トラッキングのバグ、日〜火、バックフィル済み」。未来の読み手が感謝します。');
        if (k === 2) L.flash(a, 'p2');
        if (k === 4) L.flash(a, 'db');
      })
    });
  })();

  /* ======================= 13. Japan launch: a referral loop ======================= */
  (function () {
    var L = lesson('jp');
    var CH = [['LINE', 0.9, 0.25], ['リンクのコピー', 0.3, 0.15], ['メール', 0.1, 0.05]];
    var K = CH.reduce(function (s, c) { return s + c[1] * c[2]; }, 0);
    var SEED = 10000, TOTAL = SEED / (1 - K);
    var GEN = [0, 1, 2, 3].map(function (g) { return Math.round(SEED * Math.pow(K, g)); });
    var SHOWN = 0.168, HOLD = 0.140;
    if (K.toFixed(3) !== '0.275' || Math.round(TOTAL) !== 13793 || GEN.join() !== '10000,2750,756,208' ||
      (100 * (SHOWN - HOLD)).toFixed(1) !== '2.8' || 300 * 2 !== 600) throw new Error('ga-japan-launch: data');
    var W = [110, 96, 96, 110];
    var GX = [20, 166, 312, 458];

    S.push({
      level: 'pro', id: 'ga-japan-launch', title: '日本でのローンチ：紹介ループを測る', pillar: '日本市場', file: 'referral.py',
      tag: '紹介ループは<b>バイラル係数</b> k = 招待数 × 転換率で育ちます。チャネル別に測り、<b>ホールドアウト</b>で証明し、k < 1 は獲得を<b>増幅する</b>ものだと覚えておきます。',
      code: [
        '# TabiLog Japan · referral loop before Golden Week',
        'CHANNELS = {          # invites per new user, invite -> sign-up',
        '    "line":  (0.9, 0.25),',
        '    "link":  (0.3, 0.15),',
        '    "email": (0.1, 0.05),',
        '}',
        'k = sum(i * c for i, c in CHANNELS.values())',
        'print(round(k, 3))                 # 0.275  (< 1: the loop fades)',
        'seed = 10_000                      # new users in April',
        'total = seed / (1 - k)             # seed + seed*k + seed*k**2 + ...',
        'print(round(total))                # 13793',
        '# holdout: 10% of new users never see the invite prompt',
        'shown, holdout = 0.168, 0.140      # share who brought a friend',
        'print(f"{shown - holdout:+.1%}")   # +2.8% (points of real effect)',
        'reward = 300 * 2                   # ¥300 credit to each side'
      ].join('\n'),
      html:
        T.head(L, 'hd', 20, 34, 460, cell(W[0], 'チャネル') + cell(W[1], '招待 / 人', 'r') + cell(W[2], '→ 登録', 'r') + cell(W[3], '新規 / 人', 'r')) +
        CH.map(function (c, i) {
          return T.row(L, 'c' + i, 20, 58 + i * 40, 460, cell(W[0], '<b>' + c[0] + '</b>') + cell(W[1], '<span id="' + L.id('c' + i) + '-i">–</span>', 'r m') +
            cell(W[2], '<span id="' + L.id('c' + i) + '-c">–</span>', 'r m') + cell(W[3], '<span id="' + L.id('c' + i) + '-k">–</span>', 'r m b'), i ? 'gray' : 'green', 34);
        }).join('') +
        T.kpi(L, 'kk', 500, 34, 280, 'バイラル係数 k', 'purple', 62) +
        L.I('ho', 500, 108, '<div class="hd">10% ホールドアウト</div><div class="' + PFX + 'mono">表示 16.8% · 対照 14.0%<br>本当の効果 <b>+2.8 ポイント</b></div>', { w: 280, h: 82, cls: 'card amber hidden' }) +
        T.label(L, 'gl', 20, 184, 'ループの各回で増える新規ユーザー') +
        GEN.map(function (g, i) {
          return L.I('g' + i, GX[i], 206, '<small>' + (i ? '{n} 回目'.replace('{n}', i) : '4 月') + '</small><b>' + comma(g) + '</b>', { w: 120, h: 56, cls: PFX + 'gen ' + (i ? 'purple' : 'blue') + ' hidden' });
        }).join('') +
        LL.svg([0, 1, 2].map(function (i) { return L.A('a' + i, 'M ' + (GX[i] + 122) + ' 234 L ' + (GX[i + 1] - 4) + ' 234', PFX + 'arrow purple'); }).join('')) +
        T.kpi(L, 'kt', 600, 202, 180, '合計 ≈ 種 ÷ (1 − k)', 'green', 64) +
        T.note(L, 'n', 20, 282, 760, 'gray') +
        T.moral(L, 'moral', 'ループを測り、ホールドアウトで証明してから拡大する'),
      steps: steps([
        [[0], 'TabiLog は日本でローンチします。旅行の計画は<b>ゴールデンウィーク</b>（4 月下旬〜5 月上旬）の前にピークを迎えるので、チームは 4 月に紹介ループを動かしたいと考えています。'],
        [[1, 2, 3, 4, 5], 'チャネル別に招待を追跡します。新規ユーザー 1 人は平均で LINE で <b>0.9</b> 件、リンクのコピーで 0.3 件、メールで 0.1 件の招待を送ります。日本では、友だちとの会話は LINE が中心です。'],
        [[1, 2, 3, 4, 5], '次に招待が登録になる割合：LINE は <b>25%</b>、リンクは 15%、メールは 5%。友だちからの個人的なメッセージが最もよく転換します。'],
        [[6, 7], '掛けて足します：0.9 × 25% + 0.3 × 15% + 0.1 × 5% = 新規ユーザー 1 人あたり <b>k = 0.275</b> 人。これが<b>バイラル係数</b>です。'],
        [[8, 9], 'ループを追います：4 月の 10,000 人が 2,750 人を連れてきて、その人たちが 756 人、さらに 208 人…。k が 1 未満なので、回ごとに小さくなります。'],
        [[9, 10], '合計 10,000 ÷ (1 − 0.275) ≈ <b>13,793</b> 人。k が 1 未満のループは獲得を<b>増幅</b>しますが、獲得の代わりにはなりません。'],
        [[11, 12, 13], 'プロンプトが原因でしょうか。<b>10% のホールドアウト</b>はプロンプトを見ませんが、それでも 14.0% が友だちを連れてきます。プロンプトありは 16.8%。新たに生まれたのは <b>+2.8 ポイント</b>だけです。'],
        [[14], '報酬の費用を見積もります：双方に ¥300 のクレジットなら紹介 1 件あたり ¥600。日本では報酬は景品や広告表示のルールの対象になるので、消費者庁の公式ガイダンスを確認してください。'],
        [[0], 'k をチャネル別に毎週報告します。LINE のプレビューやメッセージの変更で動けば、数日でわかります。', 3400]
      ], function (a, k) {
        var on = ['hd', 'c0', 'c1', 'c2'];
        if (k >= 3) on.push('kk');
        if (k >= 4) on.push('gl', 'g0', 'g1', 'g2', 'g3', 'a0', 'a1', 'a2');
        if (k >= 5) on.push('kt');
        if (k >= 6) on.push('ho');
        if (k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        CH.forEach(function (c, i) {
          L.t(a, 'c' + i + '-i', k >= 1 ? c[1].toFixed(1) : '–');
          L.t(a, 'c' + i + '-c', k >= 2 ? pct(c[2]) : '–');
          L.t(a, 'c' + i + '-k', k >= 3 ? (c[1] * c[2]).toFixed(3) : '–');
        });
        L.t(a, 'kk-v', '0.275');
        L.t(a, 'kt-v', '≈ 13,793');
        if (k === 0) T.setNote(a, L, 'n', 'blue', '目標：ゴールデンウィークのピーク前に、有料広告より安く旅行プランナーを増やすこと。架空の計画、例の数字です。');
        if (k === 1) T.setNote(a, L, 'n', 'green', 'LINE での共有を簡単に：1 タップで、旅行名と日付が入ったわかりやすいプレビューカード。');
        if (k === 2) T.setNote(a, L, 'n', 'gray', '転換率 = 招待からの登録 ÷ 送った招待。リンク内の招待 ID で追跡します。');
        if (k === 3) T.setNote(a, L, 'n', 'purple', '0.225 + 0.045 + 0.005 = <b>0.275</b>。LINE だけでループの 80% 以上を占めます。');
        if (k === 4) T.setNote(a, L, 'n', 'purple', '10,000 × 0.275 = 2,750 · × 0.275 = 756 · × 0.275 = 208 · …');
        if (k === 5) T.setNote(a, L, 'n', 'green', 'k < 1：獲得したユーザー 1 人ごとに、ループが約 38% を上乗せします。k > 1 ならひとりでに増えますが、それはまれです。');
        if (k === 6) T.setNote(a, L, 'n', 'amber', 'ホールドアウトがなければ、16.8% すべてをプロンプトの手柄にしてしまいます。お金を払う対象は増分の効果です。');
        if (k === 7) T.setNote(a, L, 'n', 'red', '紹介 1 件の報酬 ¥600 対 検索広告の CAC ¥3,000。ローンチ前に報酬の設計を法務と確認します（一般的な教育目的で、法的助言ではありません）。');
        if (k === 3) L.flash(a, 'kk');
        if (k === 5) L.flash(a, 'kt');
      })
    });
  })();

  /* ======================= 14. The weekly growth review ======================= */
  (function () {
    var L = lesson('wr');
    var W11 = [5000, 0.80, 0.30], W12 = [5250, 0.80, 0.30];
    var ns = function (w) { return Math.round(w[0] * w[1] * w[2]); };
    var GUARD = [0.040, 0.065, 0.05];
    var IDEAS = [['保存後の招待プロンプト', 7, 8, 8], ['LINE 共有カードのプレビュー', 8, 7, 6], ['毎日のプッシュ通知', 6, 5, 9], ['新しいオンボーディング', 9, 4, 3]];
    var ICE = IDEAS.map(function (d) { return d[1] * d[2] * d[3]; });
    if (ns(W11) !== 1200 || ns(W12) !== 1260 || !(GUARD[1] > GUARD[2]) || ICE.join() !== '448,336,270,108') throw new Error('ga-weekly-review: data');
    var IN = [['i0', 'アクティブプランナー', '5,000 → 5,250', '+5%'], ['i1', '1 人あたりの旅行数', '0.80 → 0.80', '±0'], ['i2', '共有率', '30% → 30%', '±0']];
    var W = [208, 34, 34, 34, 64];

    S.push({
      level: 'pro', id: 'ga-weekly-review', title: '週次のグロースレビューを回す', pillar: '運営のリズム', file: 'weekly_review.py',
      tag: '毎週：ノーススターを<b>インプット</b>で説明し、<b>ガードレール</b>を確認し、簡単な<b>スコア</b>で次の実験を選び、<b>決定を書き残します</b>。',
      code: [
        '# Weekly growth review · week 12 vs week 11',
        'W11 = {"planners": 5000, "trips_pp": 0.80, "share": 0.30}',
        'W12 = {"planners": 5250, "trips_pp": 0.80, "share": 0.30}',
        'def north_star(w): return w["planners"] * w["trips_pp"] * w["share"]',
        'print(round(north_star(W11)), round(north_star(W12)))   # 1200 1260',
        'GUARD = {"push_optout": (0.040, 0.065, 0.05)}   # last, now, limit',
        'for g, (last, now, limit) in GUARD.items():',
        '    print(g, "BREACH" if now > limit else "ok")  # push_optout BREACH',
        'IDEAS = {                      # impact, confidence, ease (1-10)',
        '    "invite prompt after save": (7, 8, 8),',
        '    "LINE share card preview":  (8, 7, 6),',
        '    "daily push reminder":      (6, 5, 9),',
        '    "new onboarding":           (9, 4, 3),',
        '}',
        'ice = {k: i * c * e for k, (i, c, e) in IDEAS.items()}',
        'print(max(ice, key=ice.get), ice)   # invite prompt after save: 448'
      ].join('\n'),
      html:
        T.kpi(L, 'ns', 20, 30, 200, 'ノーススター · 共有旅行', 'blue', 70) +
        IN.map(function (n, i) {
          return L.I(n[0], 232 + i * 184, 30, '<i>' + n[1] + '</i><b>' + n[2] + '</b><small>' + n[3] + '</small>', { w: 172, h: 70, cls: PFX + 'kpi ' + PFX + 'inp gray hidden' });
        }).join('') +
        L.I('g0', 20, 114, '<b class="' + PFX + 'bl" style="width:104px">プッシュ停止率</b><span class="' + PFX + 'bt ' + PFX + 'lim"><i id="' + L.id('g0') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('g0') + '-v" style="min-width:120px">–</b>', { w: 370, h: 40, cls: PFX + 'bar gray hidden' }) +
        L.I('g1', 410, 114, '<b class="' + PFX + 'bl" style="width:104px">クラッシュなし</b><span class="' + PFX + 'bt"><i id="' + L.id('g1') + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id('g1') + '-v" style="min-width:120px">–</b>', { w: 370, h: 40, cls: PFX + 'bar green hidden' }) +
        L.I('ann', 20, 162, 'グラフの注記 · 火：毎日のプッシュキャンペーン開始', { cls: PFX + 'ann hidden' }) +
        T.head(L, 'hd', 20, 200, 470, cell(W[0], 'idea') + cell(W[1], 'I', 'r') + cell(W[2], 'C', 'r') + cell(W[3], 'E', 'r') + cell(W[4], 'ICE', 'r')) +
        IDEAS.map(function (d, i) {
          return T.row(L, 'r' + i, 20, 224 + i * 36, 470, cell(W[0], d[0]) + cell(W[1], String(d[1]), 'r m') + cell(W[2], String(d[2]), 'r m') + cell(W[3], String(d[3]), 'r m') +
            cell(W[4], '<span id="' + L.id('r' + i) + '-s">–</span>', 'r m b'), 'gray', 30);
        }).join('') +
        T.note(L, 'n', 510, 200, 270, 'gray') +
        T.moral(L, 'moral', '数字を説明し、ガードレールを守り、決めて書き残す'),
      steps: steps([
        [[0, 1, 2, 3, 4], '月曜のグロースレビュー。ノーススターは共有旅行 <b>1,200</b> から <b>1,260</b> へ、+5% です。よい知らせでしょうか？'],
        [[1, 2, 3], 'インプットで説明します：アクティブプランナーが +5%（5,000 → 5,250）、1 人あたりの旅行数と共有率は横ばい。成長はすべてリーチから来ました。'],
        [[5, 6, 7], '次はガードレール。プッシュのオプトアウトは 4.0% から <b>6.5%</b> に跳ね、上限の 5% を超えました。クラッシュのないセッションは問題ありません。'],
        [[5], 'グラフの注記が理由を教えてくれます：火曜に<b>毎日のプッシュキャンペーン</b>が始まりました。人を呼び戻した一方で、通知を切る人も増やしました。'],
        [[8, 9, 10, 11, 12, 13], '次に、何を試すかを選びます。各アイデアを<b>インパクト</b>、<b>確信度</b>、<b>容易さ</b>で 1〜10 点に採点します。'],
        [[14, 15], 'ICE = I × C × E。旅行保存後の招待プロンプトは <b>448</b>、LINE 共有カードは 336、毎日のプッシュは 270、新しいオンボーディングは 108。'],
        [[11], 'ICE は大まかな並べ替えの道具で、正確な真実ではありません。毎日のプッシュは容易さで高得点ですが、ガードレールを破るので外します。'],
        [[15], '決定を書き残します：毎日のプッシュを停止、招待プロンプトを A/B テスト（担当：Mei、2 週間後に結果報告）、オプトアウトは来週の月曜に再確認。'],
        [[0], '毎週同じ議題：ノーススター、インプット、ガードレール、実験、決定。30 分、議事メモ付き。', 3400]
      ], function (a, k) {
        var on = ['ns'];
        if (k >= 1) on.push('i0', 'i1', 'i2');
        if (k >= 2) on.push('g0', 'g1');
        if (k >= 3) on.push('ann');
        if (k >= 4) on.push('hd', 'r0', 'r1', 'r2', 'r3');
        if (k >= 1 && k !== 8) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.t(a, 'ns-v', '1,200 → 1,260');
        L.tone(a, 'i0', k >= 1 ? 'green' : 'gray');
        L.on(a, 'i0', 'glow', k === 1);
        T.setBar(a, L, 'g0', 0.065 / 0.10, '4.0% → 6.5%');
        L.tone(a, 'g0', 'red');
        L.on(a, 'g0', PFX + 'hot', k === 2 || k === 3);
        T.setBar(a, L, 'g1', 0.995, '99.5% · 正常');
        IDEAS.forEach(function (d, i) {
          L.t(a, 'r' + i + '-s', k >= 5 ? String(ICE[i]) : '–');
          L.tone(a, 'r' + i, k >= 5 && i === 0 ? 'green' : k >= 6 && i === 2 ? 'red' : 'gray');
          L.on(a, 'r' + i, PFX + 'off', k >= 6 && i === 2);
        });
        if (k === 1) T.setNote(a, L, 'n', 'green', '5,250 × 0.80 × 30% = <b>1,260</b>。今週はリーチがすべてを担いました。');
        if (k === 2) T.setNote(a, L, 'n', 'red', '上限 5%、現在 <b>6.5%</b>：ガードレール違反は、お祝いの前に話し合う必要があります。');
        if (k === 3) T.setNote(a, L, 'n', 'amber', 'プッシュでリーチが上がり、同じ理由でオプトアウトも上がりました。代償のある成長です。');
        if (k === 4) T.setNote(a, L, 'n', 'gray', 'インパクト：インプットをどれだけ動かせるか？ 確信度：どれだけ確かか？ 容易さ：試すのがどれだけ安いか？');
        if (k === 5) T.setNote(a, L, 'n', 'green', '7 × 8 × 8 = <b>448</b> · 8 × 7 × 6 = 336 · 6 × 5 × 9 = 270 · 9 × 4 × 3 = 108');
        if (k === 6) T.setNote(a, L, 'n', 'red', 'ガードレールは点数に勝ちます：ユーザーを傷つけるアイデアは、どんなに簡単でも外します。');
        if (k === 7) T.setNote(a, L, 'n', 'purple', '<b>決定ログ · 第 12 週</b><br>1. 毎日のプッシュを停止<br>2. 招待プロンプトを A/B テスト · Mei · 2 週間<br>3. 来週の月曜にオプトアウトを再確認');
        if (k === 5) L.flash(a, 'r0');
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-metric-drop': {
      facts: [['トリアージ', '問題をすばやく切り分ける：本当か測定か、どこで、いつから、何が変わったか'], ['信頼できる情報源', 'アカウントのテーブルのような、独立した 2 つ目の集計'],
        ['バックフィル', 'バグを直した後、欠けた履歴や誤った履歴を読み込み直すこと'], ['注記', 'データの既知の途切れを説明する、グラフ上のメモ']],
      pitfalls: ['トラッキングを確認する前にプロダクトの変更を戻す。', 'バグを直しても、壊れた日を注記なしでグラフに残す。',
        '根本原因が完全にわかるまで、関係者に何も伝えない。'],
      uses: ['アプリのリリースごとに、分析チームが当番制でチェックする。', '重要なイベントについて、プラットフォームとアプリのバージョン別に件数アラートを設定する。'],
      interview: [{ q: '重要な指標が一晩で 30% 下がりました。最初の 1 時間の動きを説明してください。', a: '本当かどうかを確かめます：独立した情報源と比べます。プラットフォーム、バージョン、国、チャネルで分けて場所を探します。リリースやキャンペーンと時期を照らし合わせます。そして修正、バックフィル、注記をし、短くわかりやすい報告を送ります。' }]
    },
    'ga-japan-launch': {
      facts: [['バイラル係数 k', '新規ユーザー 1 人が連れてくる新規ユーザー数：1 人あたりの招待数 × 招待の転換率'], ['ホールドアウト群', '機能の本当の効果を測るため、その機能から外しておくユーザー'],
        ['増分効果', '何もしなくても起きる分を超えて、変更によって生じた結果の部分'], ['ゴールデンウィーク', '4 月下旬から 5 月上旬にかけて日本の祝日が集まる期間で、旅行の繁忙期']],
      pitfalls: ['もともと登録したはずのユーザーまで紹介プログラムの手柄にする。', 'k > 1 を前提に、とめどない成長を見込んで予算を組む。',
        '景品や広告表示の現地ルールを確認せずに報酬を設計する。'],
      uses: ['ゴールデンウィークや年末年始などの季節のピークに合わせてローンチを計画する。', '日本の LINE のように、現地の習慣に合った共有チャネルを選ぶ。'],
      interview: [{ q: '紹介プログラムでは、ユーザーの 16.8% が友だちを紹介しています。これがプログラムの効果ですか？', a: 'そうとは限りません。プロンプトを見なかったホールドアウトと比べます。そちらでも 14.0% が紹介するなら、増分は 2.8 ポイントだけで、報酬の費用はそれと比べて判断すべきです。' }]
    },
    'ga-weekly-review': {
      facts: [['指標ツリー', '頂点にノーススター、その下にインプット指標、横にガードレール'], ['ICE スコア', 'インパクト × 確信度 × 容易さ。アイデアをすばやく並べる方法'],
        ['ガードレール違反', '守るべき指標が上限を越えた状態。最初に話し合う必要がある'], ['決定ログ', '何を、誰が決め、いつ再確認するかを日付付きで書いた記録']],
      pitfalls: ['どのインプットが動かしたかを問わずにノーススターを祝う。', 'ICE スコアを正確な値として扱い、1 点の差で議論する。',
        '担当者と期日を決めずに会議を終える。'],
      uses: ['プロダクトチームの週次グロース会議。', '週次の決定を積み上げる四半期計画。'],
      interview: [{ q: '週次のグロース会議をどう運営しますか？', a: '議題を固定します：ノーススターとインプット、ガードレール、実験の結果、そして簡単なスコアで並べた新しい実験。最後に決定、担当者、期日を書き残して終えます。' }]
    }
  });
})();

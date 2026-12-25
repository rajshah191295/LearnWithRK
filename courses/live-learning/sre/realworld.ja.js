/* Site Reliability Engineering track: Real-world lessons (level 'pro'):
 * a New Year sale peak (capacity, degradation, load shedding), bringing SRE to a Japanese enterprise,
 * a production readiness review before a launch.
 * Stage is 800 x 450 px. Notes panel; step `line` values are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. Shared styles: core.css; this level: realworld.css (prefix tsre-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="tsre-li">' + h + '</div>'; };
  var side = function (a, id, h, lines) { a.text(id, hd(h) + lines.map(li).join('')); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tsre-moral hidden' }); };
  var check = function (ok, name) { if (!ok) throw new Error('sre-data-' + name); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var S = [];

  /* ======================= 1. New Year sale peak ======================= */
  /* hourly requests/s, 20:00 .. 04:00 (9 points): a normal night and the sale night */
  var M_HRS = ['20', '21', '22', '23', '00', '01', '02', '03', '04'];
  var M_NORM = [4000, 3800, 3200, 2400, 1500, 900, 600, 500, 500];
  var M_SALE = [4200, 4300, 5200, 8000, 12000, 9000, 5000, 2500, 1500];
  var M_PEAK = Math.max.apply(null, M_SALE), M_POD = 400, M_NEED = M_PEAK / M_POD, M_ZONES = 3, M_RUN = M_NEED * M_ZONES / (M_ZONES - 1);
  var M_DB = 13000, M_ACT = 13400, M_SHED_MIN = 6, M_RETRY = 3, M_STORM = M_RETRY + 1;
  check(M_PEAK === 12000 && M_NEED === 30 && M_RUN === 45 && M_ACT > M_DB && M_STORM === 4, 'peak');
  var mx = function (k) { return Math.round(60 + k * 52); }, my = function (v) { return Math.round(330 - v * 0.019); };
  var mpath = function (arr) { return arr.map(function (v, k) { return (k ? 'L ' : 'M ') + mx(k) + ' ' + my(v); }).join(' '); };
  var M_PODS = ids('tsre-m-p', 45);
  var M_PRI = [['チェックアウト', 'red', '捨てない'], ['カート', 'amber', '最後に捨てる'], ['閲覧と検索', 'blue', 'キャッシュ、次にシェディング'], ['おすすめ', 'gray', '最初にオフ']];
  var M_PR = ids('tsre-m-r', 4), M_X = ids('tsre-m-x', 9);
  var M_ALL = M_PODS.concat(M_PR, M_X, ['tsre-m-cap', 'tsre-m-pk', 'tsre-m-ax', 'tsre-m-calc', 'tsre-m-z0', 'tsre-m-z1', 'tsre-m-z2', 'tsre-m-zx', 'tsre-m-lt', 'tsre-m-dbl', 'tsre-m-shed', 'tsre-m-retry', 'tsre-m-plan', 'tsre-m-res', 'tsre-m-side', 'tsre-m-moral']);
  var M_W = ['tsre-m-w0', 'tsre-m-w1', 'tsre-m-w2'];
  var M_CH = 'tsre-m-cap tsre-m-ax ' + M_X.join(' ');
  var pods = function (a, lostZone) {
    M_PODS.forEach(function (p, k) { tone(a, p, lostZone >= 0 && Math.floor(k / 15) === lostZone ? 'red' : 'green'); });
  };
  var M_POD_ON = M_PODS.join(' ') + ' tsre-m-z0 tsre-m-z1 tsre-m-z2';
  S.push({
    level: 'pro', id: 'peak-sale', title: '初売りセールのピークを乗り切る', pillar: '容量', file: 'peak.md',
    tag: 'ピークを予測し、ゾーンを失う前提で計画し、試験で本当の限界を見つけ、<b>何を最初に捨てるか</b>を決めます。',
    code: [
      '# Sakura Mart（架空）· 初売りセール',
      '1 月 1 日 0:00 にオンラインで初売りが始まる',
      'ピーク予測：12,000 req/s（ふだんの夜の 3 倍）',
      '',
      '# 容量',
      '1 pod は安全な負荷で 400 req/s を処理',
      '12,000 ÷ 400 = 30 pod',
      '3 ゾーン中 1 つを失っても耐える：30 × 3 ÷ 2 = 45 pod',
      '',
      '# 当日の前に負荷試験',
      'アプリは問題なし。データベースが 13,000 req/s で限界',
      '',
      '# 上手に縮退する',
      '優先順位：チェックアウト > カート > 閲覧 > おすすめ',
      '重要度の低い機能から先にオフにする',
      '',
      '# 負荷を捨て、崩壊しない',
      '優先度の低いリクエストは 503 ですぐ断る',
      '再試行：3 回の再試行は 4 倍の負荷になりうる → バックオフ + ジッター',
      '',
      '# 当日',
      '12 月 28 日から変更凍結 · 作戦室 · ランブック準備済み'
    ].join('\n'),
    html: svg(wire('tsre-m-w0', mpath(M_NORM), { cls: 'tsre-wblue', marker: 'none' }) + wire('tsre-m-w1', mpath(M_SALE), { cls: 'tsre-wred', marker: 'none' }) +
      wire('tsre-m-w2', 'M 40 ' + my(M_DB) + ' L 500 ' + my(M_DB), { cls: 'tsre-wamber dashed', marker: 'none' })) +
      I('tsre-m-cap', 30, 34, '毎秒リクエスト数 · ふだんの夜（青）と初売りの夜（赤）', { w: 480, cls: 'tsre-cap hidden' }) +
      I('tsre-m-ax', 40, 332, '', { w: 460, h: 2, cls: 'tsre-axis hidden' }) +
      M_HRS.map(function (h, k) { return I('tsre-m-x' + k, mx(k) - 20, 340, h + ':00', { w: 40, cls: 'tsre-ax tsre-c hidden' }); }).join('') +
      I('tsre-m-pk', mx(4) + 10, my(M_PEAK) - 4, fmt('ピーク {0}', num(M_PEAK)), { w: 120, cls: 'tsre-mark red tsre-l hidden' }) +
      I('tsre-m-dbl', 300, my(M_DB) - 26, fmt('DB の限界 {0}', num(M_DB)), { w: 150, cls: 'tsre-mark amber tsre-l hidden' }) +
      I('tsre-m-calc', 30, 34, hd('必要な pod') + '<div class="tsre-big">' + num(M_PEAK) + ' ÷ ' + M_POD + ' = <b>' + M_NEED + ' pod</b></div>', { w: 470, cls: 'card blue hidden' }) +
      [0, 1, 2].map(function (z) { return I('tsre-m-z' + z, 40 + z * 160, 130, 'ゾーン ' + 'ABC'.charAt(z), { w: 140, cls: 'tsre-cap tsre-c hidden' }); }).join('') +
      M_PODS.map(function (p, k) {
        var z = Math.floor(k / 15), j = k % 15;
        return I(p, 46 + z * 160 + (j % 5) * 26, 156 + Math.floor(j / 5) * 26, '', { w: 20, h: 20, cls: 'tsre-px green hidden' });
      }).join('') +
      I('tsre-m-zx', 30, 250, fmt('ゾーン A が停止：{0} pod で {1} req/s を処理', M_NEED, num(M_PEAK)), { w: 470, cls: 'tsre-tag amber hidden' }) +
      I('tsre-m-lt', 30, 34, hd('負荷試験の結果') + '<div class="field"><i>アプリの pod</i><b>15,000 req/s でも問題なし</b></div>' +
        '<div class="field tsre-hl"><i>database</i><b>limit at ' + num(M_DB) + ' req/s</b></div>' + li('本当の限界は、たいてい予想と違う場所にある'), { w: 470, cls: 'card amber hidden' }) +
      M_PRI.map(function (p, k) { return I('tsre-m-r' + k, 60 + k * 24, 60 + k * 62, '<b>' + (k + 1) + ' · ' + p[0] + '</b><small>' + p[2] + '</small>', { w: 300, h: 50, cls: 'tsre-node ' + p[1] + ' hidden' }); }).join('') +
      I('tsre-m-shed', 30, 310, hd('過負荷') + li('優先度の低いものにすぐ 503 を返すほうが、全員に遅いページを返すより良い'), { w: 470, cls: 'card red hidden' }) +
      I('tsre-m-retry', 30, 34, hd('再試行の嵐') + '<div class="tsre-big">1 リクエスト + 再試行 3 回 = 最大 <b>4×</b> の負荷</div>' +
        '<div class="row"><span class="chip green">指数バックオフ</span><span class="chip green">ランダムなジッター</span><span class="chip green">再試行の予算</span></div>', { w: 470, cls: 'card red hidden' }) +
      I('tsre-m-plan', 30, 34, hd('当日') + '<div class="field"><i>12 月 28 日から</i><b>変更凍結</b></div><div class="field"><i>12 月 31 日 22:00</i><b>作戦室を開く</b></div>' +
        '<div class="field"><i>0:00</i><b>セール開始</b></div><div class="field"><i>切り替え</i><b>おすすめオフ · 検索キャッシュオン</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-m-res', 30, 34, hd('何が起きたか') + '<div class="field"><i>実際のピーク</i><b>' + num(M_ACT) + ' req/s（00:02）</b></div>' +
        '<div class="field"><i>おすすめのシェディング</i><b>' + M_SHED_MIN + ' 分</b></div><div class="field tsre-hl"><i>チェックアウトの SLO</i><b>達成</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('tsre-m-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-m-moral', 10, 396, 510, 'ピークを計画し、捨てるものも計画する'),
    steps: [
      { line: [0, 1, 2], say: fmt('Sakura Mart の初売りは深夜 0 時に始まります。ピーク予測は<b>毎秒 {0} リクエスト</b>、ふだんの夜の 3 倍です。', num(M_PEAK)), run: function (a) {
        side(a, 'tsre-m-side', '初売り', ['初売りは日本の大きな買い物の伝統です。', '昨年のデータとマーケティング計画から予測します。']);
        paint(a, M_ALL, M_CH + ' tsre-m-pk tsre-m-side'); wires(a, M_W, 'tsre-m-w0 tsre-m-w1');
      }, wait: 4000 },
      { line: [4, 5, 6], say: fmt('1 pod は安全な負荷で {0} req/s を処理するので、ピークには <b>{1} pod</b> 必要です。', M_POD, M_NEED), run: function (a) {
        side(a, 'tsre-m-side', '安全な負荷', ['推測ではなく負荷試験で測ります。', '余裕を残します。100% 近くではレイテンシが上がります。']);
        pods(a, -1);
        paint(a, M_ALL, 'tsre-m-calc tsre-m-side ' + M_PODS.slice(0, 30).join(' ')); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [7], say: fmt('ゾーンはまるごと落ちることがあります。3 ゾーンなら残り 2 つでピークを支える必要があるので、<b>{0} pod</b> を動かします。', M_RUN), run: function (a) {
        side(a, 'tsre-m-side', 'ゾーンの N+1', ['ゾーンあたり 15 pod。', '1 ゾーンを失うと 30 pod が残り、ちょうど足ります。']);
        pods(a, 0);
        paint(a, M_ALL, 'tsre-m-calc tsre-m-zx tsre-m-side ' + M_POD_ON); wires(a, M_W, '');
      }, wait: 4000 },
      { line: [9, 10], say: fmt('2 週間前の負荷試験で本当の限界が見つかります。pod ではなく、<b>{0} req/s のデータベース</b>です。', num(M_DB)), run: function (a) {
        side(a, 'tsre-m-side', '経路全体を試す', ['現実的なトラフィックの構成で試します。', '直すか、回避策を計画する時間ができました。']);
        paint(a, M_ALL, 'tsre-m-lt tsre-m-side'); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [10], say: fmt('予測は限界を下回っていますが、差は {0} しかありません。需要がもっと多ければ、何かを諦める必要があります。', num(M_DB - M_PEAK)), run: function (a) {
        side(a, 'tsre-m-side', 'わずかな余裕', ['大きなイベントの予測は外れることがよくあります。', '何を最初に諦めるかを事前に決めます。']);
        paint(a, M_ALL, M_CH + ' tsre-m-pk tsre-m-dbl tsre-m-side'); wires(a, M_W, 'tsre-m-w1 tsre-m-w2');
      }, wait: 3800 },
      { line: [12, 13, 14], say: 'チームは機能に順位をつけます。<b>おすすめ</b>を最初にオフにし、<b>チェックアウト</b>は何としても守ります。', run: function (a) {
        side(a, 'tsre-m-side', 'グレースフル・デグラデーション', ['当日より前に順番を事業部門と合意します。', '切り替えはそれぞれ事前に試します。']);
        paint(a, M_ALL, M_PR.join(' ') + ' tsre-m-side'); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [16, 17], say: '過負荷なら<b>負荷を捨てます</b>。すべてのページが遅くなるのに任せず、優先度の低いリクエストをすぐ断ります。', run: function (a) {
        side(a, 'tsre-m-side', 'ロードシェディング', ['すばやい「あとで試してください」は 30 秒待たせるより良いのです。', '遅いリクエストはリソースを抱え込み、過負荷を広げます。']);
        paint(a, M_ALL, M_PR.join(' ') + ' tsre-m-shed tsre-m-side'); wires(a, M_W, '');
        a.flash('tsre-m-r3');
      }, wait: 3800 },
      { line: [18], say: fmt('再試行はトラブルを崩壊に変えることがあります。{0} 回再試行すると、1 リクエストが <b>{1}</b> になりえます。バックオフし、ジッターを加え、再試行に上限を設けます。', M_RETRY, M_STORM), run: function (a) {
        side(a, 'tsre-m-side', '連鎖障害', ['多くのクライアントが一斉に再試行すると、苦しんでいるサーバーをさらに強く叩きます。', 'ジッターで再試行を時間的にばらします。']);
        paint(a, M_ALL, 'tsre-m-retry tsre-m-side'); wires(a, M_W, '');
      }, wait: 4000 },
      { line: [20, 21], say: '当日の前に：変更凍結、作戦室、すべての切り替えのランブック。深夜に即興で動く人はいません。', run: function (a) {
        side(a, 'tsre-m-side', '人を準備する', ['その夜の名前と役割。', 'リハーサルで切り替えを練習します。']);
        paint(a, M_ALL, 'tsre-m-plan tsre-m-side'); wires(a, M_W, '');
      }, wait: 3800 },
      { line: [2, 13], say: fmt('実際のピークは {0} req/s で、予測も DB の限界も超えました。おすすめは {1} 分間シェディングされ、チェックアウトは SLO を満たしました。', num(M_ACT), M_SHED_MIN), run: function (a) {
        side(a, 'tsre-m-side', 'うまくいった', ['計画が外れた予測を吸収しました。', 'それでもポストモーテム：15,000 では何が壊れる？']);
        paint(a, M_ALL, 'tsre-m-res tsre-m-side tsre-m-moral'); wires(a, M_W, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. SRE in a Japanese enterprise ======================= */
  var N_BEFORE = { rel: 1, mttr: 180, hid: 0 }, N_AFTER = { rel: 4, mttr: 40 };
  var N_SLO = 99.5, N_DAYS = 28, N_MIN = N_DAYS * 24 * 60, N_BUD = Math.round(N_MIN * (100 - N_SLO) / 100);
  var N_STEPS = 120, N_AUTO = 104, N_LEFT = N_STEPS - N_AUTO;
  check(N_MIN === 40320 && N_BUD === 202 && N_LEFT === 16 && N_BEFORE.hid === 0 && N_AFTER.rel === 4, 'japan');
  var N_TERMS = [['SLO', 'サービスレベル目標'], ['error budget', 'エラーバジェット'], ['postmortem', 'ポストモーテム'], ['toil', 'トイル'], ['runbook', '手順書 · ランブック']];
  var N_ALL = ['tsre-n-own', 'tsre-n-ops', 'tsre-n-dev', 'tsre-n-cab', 'tsre-n-kpi', 'tsre-n-hide', 'tsre-n-slo', 'tsre-n-bud', 'tsre-n-old', 'tsre-n-new', 'tsre-n-xl', 'tsre-n-xa', 'tsre-n-rep', 'tsre-n-terms', 'tsre-n-res', 'tsre-n-side', 'tsre-n-moral'];
  var N_W = ['tsre-n-w0', 'tsre-n-w1', 'tsre-n-w2'];
  var N_MAP = 'tsre-n-own tsre-n-ops tsre-n-dev';
  S.push({
    level: 'pro', id: 'sre-in-japan', title: '日本の企業に SRE を導入する', pillar: '導入', file: 'adoption.md',
    tag: '<b>ジャーニーひとつと SLO ひとつ</b>から始め、契約、ランブック、報告書を一歩ずつ変えます。',
    code: [
      '# Minato Logistics（架空）',
      'システム所有者 + 運用保守の SIer + 開発ベンダー',
      '月 1 回の変更委員会。リリースは月 1 回',
      '',
      '# 問題',
      'KPI：障害件数 0',
      '→ 小さなインシデントが報告されない。どの変更も危なく感じる',
      '',
      '# 小さく始める',
      'ジャーニーひとつ：配送状況の追跡',
      '28 日で SLO 99.5%、事業部門と合意',
      '予算：28 日あたり悪かった分数 202 分',
      '',
      '# 契約の KPI を変える（法務レビューつき）',
      'インシデント件数 → SLO 達成 + トイル削減',
      '',
      '# 手順書 → 自動化',
      '120 ステップの Excel 手順書 → スクリプト。人に残るのは 16 ステップ',
      '',
      '# 報告書',
      '社内：ブレームレス・ポストモーテム',
      '経営層 / 顧客：それをもとにした障害報告書',
      '',
      '# よく使われる言葉',
      'SLO · エラーバジェット · ポストモーテム · トイル'
    ].join('\n'),
    html: svg(wire('tsre-n-w0', 'M 180 95 L 300 95', { marker: 'none' }) + wire('tsre-n-w1', 'M 115 125 L 115 175', { marker: 'none' }) + wire('tsre-n-w2', 'M 180 205 L 300 205', { cls: 'dashed', marker: 'none' })) +
      I('tsre-n-own', 40, 65, '<b>Minato Logistics</b><small>システム所有者</small>', { w: 150, h: 60, cls: 'tsre-node blue hidden' }) +
      I('tsre-n-ops', 300, 65, '<b>SIer</b><small>運用保守契約</small>', { w: 170, h: 60, cls: 'tsre-node amber hidden' }) +
      I('tsre-n-dev', 40, 175, '<b>開発ベンダー</b><small>機能を開発</small>', { w: 150, h: 60, cls: 'tsre-node purple hidden' }) +
      I('tsre-n-cab', 300, 175, '<b>変更委員会</b><small>月 1 回</small>', { w: 170, h: 60, cls: 'tsre-node gray hidden' }) +
      I('tsre-n-kpi', 30, 34, hd('契約の KPI') + '<div class="tsre-big">障害件数 = <b>0</b></div>', { w: 470, cls: 'card red hidden' }) +
      I('tsre-n-hide', 30, 150, hd('何が起きるか') + li('小さなインシデントが報告されない') + li('「念のため」リリースが延期される') + li('ヒヤリハットから誰も学ばない'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-n-slo', 30, 34, hd('最初の SLO · 配送状況の追跡') + '<div class="field"><i>SLI</i><b>2 秒未満で表示される追跡ページ</b></div>' +
        '<div class="field"><i>SLO</i><b>' + N_SLO + '%、期間 ' + N_DAYS + ' 日</b></div><div class="field"><i>合意した相手</i><b>事業部門 + SIer + 開発ベンダー</b></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-n-bud', 30, 200, hd('エラーバジェット') + '<div class="tsre-big">' + num(N_MIN) + ' 分 × 0.5% ≈ <b>' + N_BUD + ' 分（悪かった時間）</b></div>' + li('予算あり → 変更委員会がもっと頻繁に承認できる'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-n-old', 30, 34, hd('以前の KPI') + li('インシデント件数 = 0') + li('インシデントごとにおわびつきで報告'), { w: 225, cls: 'card red hidden' }) +
      I('tsre-n-new', 275, 34, hd('新しい KPI') + li('毎月 SLO を達成') + li('トイル時間を四半期ごとに削減') + li('ポストモーテムのアクションを完了'), { w: 225, cls: 'card green hidden' }) +
      I('tsre-n-xl', 30, 34, hd('手順書 · restart.xlsx') + '<div class="tsre-steps">' + range(30).map(function (k) { return '<i class="' + (k < 26 ? 'tsre-auto' : '') + '"></i>'; }).join('') + '</div>' +
        li(fmt('{0} ステップ · 1 マス ≈ 4 ステップ', N_STEPS)), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-n-xa', 30, 220, hd('自動化のあと') + '<div class="field"><i>スクリプトで実行</i><b>' + N_AUTO + ' ステップ</b></div><div class="field"><i>人に残る</i><b>' + N_LEFT + ' ステップ（確認と判断）</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('tsre-n-rep', 30, 34, '<div class="tsre-cols2"><div>' + hd('社内 · ブレームレス') + li('タイムライン、要因、アクション') + li('原因に個人名を書かない') + '</div><div>' + hd('障害報告書 · 正式') +
        li('概要、原因') + li('再発防止策') + '</div></div>', { w: 470, cls: 'card blue hidden' }) +
      I('tsre-n-terms', 30, 34, hd('よく耳にする言葉') + N_TERMS.map(function (t) { return '<div class="field"><i>' + t[0] + '</i><b>' + t[1] + '</b></div>'; }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-n-res', 30, 34, hd('6 か月後（ジャーニーひとつ）') + '<div class="field"><i>月あたりのリリース</i><b>' + N_BEFORE.rel + ' → ' + N_AFTER.rel + '</b></div>' +
        '<div class="field"><i>復旧までの時間</i><b>' + N_BEFORE.mttr + ' 分 → ' + N_AFTER.mttr + ' 分</b></div><div class="field"><i>次</i><b>さらに 2 つのジャーニー</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('tsre-n-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-n-moral', 10, 396, 510, 'ジャーニーひとつ、SLO ひとつ、そして広げる'),
    steps: [
      { line: [0, 1, 2], say: 'Minato Logistics はシステムを所有していますが、運用は運用保守契約の SIer が行い、機能は開発ベンダーが作っています。', run: function (a) {
        side(a, 'tsre-n-side', 'よくある体制', ['多くの日本企業は運用を SIer に委託しています。', '信頼性が 3 つの会社に分かれています。']);
        paint(a, N_ALL, N_MAP + ' tsre-n-cab tsre-n-side'); wires(a, N_W, N_W.join(' '));
      }, wait: 4000 },
      { line: [4, 5, 6], say: 'SIer の KPI は<b>障害件数ゼロ</b>です。だから小さな問題は報告されず、どの変更も脅威に見えます。', run: function (a) {
        side(a, 'tsre-n-side', '間違った目標', ['障害ゼロは形を変えた 100% の目標です。', '学びではなく、隠すことに報いてしまいます。']);
        paint(a, N_ALL, 'tsre-n-kpi tsre-n-hide tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [8, 9, 10], say: fmt('小さく始めます。ユーザージャーニーひとつ（配送状況の追跡）について、3 社すべてが合意した {1} 日で {0}% の SLO を置きます。', N_SLO, N_DAYS), run: function (a) {
        side(a, 'tsre-n-side', 'まずジャーニーひとつ', ['顧客が気づくものを選びます。', '目に見える成功が次の一歩を楽にします。']);
        paint(a, N_ALL, 'tsre-n-slo tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [11], say: fmt('SLO から {1} 日あたり約 <b>{0} 分の悪かった時間</b>という予算が決まります。予算が残っている間は、変更をもっと頻繁に承認できます。', N_BUD, N_DAYS), run: function (a) {
        side(a, 'tsre-n-side', '新しい会話', ['「予算はあとどれだけ？」が「100% 安全？」に代わる', '変更委員会がデータを使います。']);
        paint(a, N_ALL, 'tsre-n-slo tsre-n-bud tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [13, 14], say: '契約更新のとき、KPI をインシデント件数から <b>SLO 達成とトイル削減</b>に移します。契約の変更は法務レビューを通します。', run: function (a) {
        side(a, 'tsre-n-side', 'インセンティブ', ['人は評価されるものに従います。', 'SLO のダッシュボードを SIer と共有します。']);
        paint(a, N_ALL, 'tsre-n-old tsre-n-new tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [16, 17], say: fmt('再起動のための {0} ステップの Excel 手順書がスクリプトになります。人に残るのは確認と判断の {1} ステップだけです。', N_STEPS, N_LEFT), run: function (a) {
        side(a, 'tsre-n-side', '手順 → コード', ['詳しい手順書は自動化の素晴らしい出発点です。', '判断が必要なところには人の手順を残します。']);
        paint(a, N_ALL, 'tsre-n-xl tsre-n-xa tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [19, 20, 21], say: '社内ではインシデントに<b>ブレームレス・ポストモーテム</b>を行い、経営層には同じ事実から作った正式な障害報告書を出します。', run: function (a) {
        side(a, 'tsre-n-side', '両方の要望を大切に', ['正式な報告書は期待されているので、続けます。', 'その再発防止策をポストモーテムのアクションアイテムにします。']);
        paint(a, N_ALL, 'tsre-n-rep tsre-n-side'); wires(a, N_W, '');
      }, wait: 4000 },
      { line: [23, 24], say: '日本の多くのチームは英語の用語をカタカナで使うので、両方の形を覚えます。', run: function (a) {
        side(a, 'tsre-n-side', '共通の言葉', ['早めに小さな用語集を合意します。', '文書、ツール、会議で同じ言葉を使います。']);
        paint(a, N_ALL, 'tsre-n-terms tsre-n-side'); wires(a, N_W, '');
      }, wait: 3600 },
      { line: [8, 9], say: fmt('6 か月後、そのジャーニーでは、リリースは月 {0} 回から {1} 回に、復旧までの時間は {2} 分から {3} 分になりました。', N_BEFORE.rel, N_AFTER.rel, N_BEFORE.mttr, N_AFTER.mttr), run: function (a) {
        side(a, 'tsre-n-side', '成功から広げる', ['数字を使って次のジャーニーを加えます。', '数字は架空です。実際の変化には時間がかかります。']);
        paint(a, N_ALL, 'tsre-n-res tsre-n-side tsre-n-moral'); wires(a, N_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Production readiness review ======================= */
  /* [area, result: g / a / r, finding] */
  var O_AREA = [['SLOs', 'g', '決済とチャージで定義済み'], ['アラート', 'a', 'ランブックのないアラート 2 件'], ['ランブック', 'a', '下書きのみ'], ['オンコール', 'g', '7 人のローテーション'],
    ['容量', 'g', 'ローンチ時ピークの 2 倍まで試験済み'], ['ロールバック', 'r', '試験したことがない'], ['依存先', 'a', '99.5% の KYC API がひとつ'], ['バックアップ', 'r', '復元したことがない'], ['セキュリティ', 'g', 'レビュー合格']];
  var O_CNT = { g: 0, a: 0, r: 0 };
  O_AREA.forEach(function (o) { O_CNT[o[1]]++; });
  check(O_AREA.length === 9 && O_CNT.g === 4 && O_CNT.a === 3 && O_CNT.r === 2, 'prr');
  var O_KYC = 99.5, O_CORE = 99.95, O_CHAIN = Math.round(O_KYC * O_CORE) / 100;
  check(Math.abs(O_CHAIN - 99.45) < 0.01, 'prr-chain');
  var O_PEAK = 800, O_TEST = 1600, O_SOFT = 5;
  check(O_TEST === 2 * O_PEAK, 'prr-cap');
  var O_TONE = { g: 'green', a: 'amber', r: 'red' };
  var O_A = ids('tsre-o-a', 9);
  var O_ALL = O_A.concat(['tsre-o-req', 'tsre-o-kyc', 'tsre-o-app', 'tsre-o-q', 'tsre-o-dep', 'tsre-o-cap', 'tsre-o-go', 'tsre-o-soft', 'tsre-o-side', 'tsre-o-moral']);
  var O_W = ['tsre-o-w0', 'tsre-o-w1'];
  var areas = function (a, mode, hl) {
    O_AREA.forEach(function (o, k) {
      a.text('tsre-o-a' + k, '<b>' + o[0] + '</b><small>' + (mode === 'blank' ? '未確認' : o[2]) + '</small>');
      var t = mode === 'blank' ? 'gray' : mode === 'fixed' && o[1] === 'r' ? 'green' : O_TONE[o[1]];
      tone(a, 'tsre-o-a' + k, t);
      if (hl && hl.indexOf(o[1]) >= 0) a.add('tsre-o-a' + k, 'tsre-on'); else a.rm('tsre-o-a' + k, 'tsre-on');
    });
  };
  var O_GRID = O_A.join(' ');
  S.push({
    level: 'pro', id: 'production-readiness', title: '本番準備レビュー', pillar: 'ローンチ', file: 'prr.md',
    tag: 'SRE が新サービスの呼び出し担当を引き受ける前に、<b>運用できる状態か</b>を確かめます。赤の項目はローンチを止めます。',
    code: [
      '# Hikari Pay ウォレット（架空）· 3 週間後にローンチ',
      'プロダクトチームが SRE に本番の支援を頼む',
      '',
      '# 本番準備レビュー（PRR）',
      'SLO · アラート · ランブック · オンコール · 容量',
      'ロールバック · 依存先 · バックアップ · セキュリティ',
      '',
      '# 結果',
      '緑 4 · 黄 3 · 赤 2',
      '赤：ロールバックを試していない。バックアップを復元していない',
      '',
      '# 依存先',
      'KYC API 99.5% × ウォレット 99.95% ≈ 99.45%',
      '対策：KYC 停止中は新規登録をキューへ。決済は動き続ける',
      '',
      '# ゴー / ノーゴー',
      '赤の項目は残っていない。黄はすべて担当者と期限あり',
      '',
      '# 慎重にローンチ',
      '招待ユーザーの 5% にソフトローンチ',
      'SLO を 4 週間守れたら SRE が呼び出し担当を引き受ける'
    ].join('\n'),
    html: svg(wire('tsre-o-w0', 'M 190 120 L 290 120', {}) + wire('tsre-o-w1', 'M 190 210 L 290 140', { cls: 'dashed' })) +
      I('tsre-o-req', 30, 34, hd('プロダクトチームからの依頼') + li('「Hikari Pay は 3 週間後にローンチします。SRE で運用できますか？」') + li('SRE は「はい / いいえ」ではなく、レビューで答えます。'), { w: 470, cls: 'card blue hidden' }) +
      O_A.map(function (o, k) { return I(o, 30 + (k % 3) * 160, 34 + Math.floor(k / 3) * 92, '', { w: 150, h: 80, cls: 'tsre-node gray hidden' }); }).join('') +
      I('tsre-o-q', 30, 316, hd('PRR の問い') + li('壊れたら見える？変更を戻せる？データを復元できる？'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-o-app', 30, 90, '<b>ウォレット</b><small>' + O_CORE + '%</small>', { w: 160, h: 60, cls: 'tsre-node green hidden' }) +
      I('tsre-o-kyc', 290, 90, '<b>KYC API（外部）</b><small>' + O_KYC + '%</small>', { w: 200, h: 60, cls: 'tsre-node amber hidden' }) +
      I('tsre-o-dep', 30, 190, '', { w: 470, cls: 'card amber hidden' }) +
      I('tsre-o-cap', 30, 316, fmt('負荷試験：{0} req/s = 想定ローンチ時ピーク {1} の 2 倍', num(O_TEST), O_PEAK), { w: 470, cls: 'tsre-tag green hidden' }) +
      I('tsre-o-go', 30, 316, hd('ゴー / ノーゴー') + li('ロールバック試験済み ✓ · バックアップを 35 分で復元 ✓ · 黄には担当者あり'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-o-soft', 30, 34, hd('ローンチ計画') + '<div class="field"><i>1 週目</i><b>ソフトローンチ：招待ユーザーの ' + O_SOFT + '%</b></div>' +
        '<div class="field"><i>2〜4 週目</i><b>段階的に広げ、SLO を見る</b></div><div class="field"><i>SLO 内で 4 週間後</i><b>SRE が呼び出し担当に</b></div>' +
        li('トイルや呼び出しが多すぎれば、呼び出し担当はプロダクトチームに戻る'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-o-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-o-moral', 10, 396, 510, '出荷できるだけでなく、運用できる状態に'),
    steps: [
      { line: [0, 1], say: 'Hikari Pay のウォレットは 3 週間後にローンチし、プロダクトチームは SRE に運用を頼みます。', run: function (a) {
        side(a, 'tsre-o-side', '「はい」だけではない', ['SRE の支援はレビューのあとです。', '共通の目標：落ち着いたローンチ。']);
        paint(a, O_ALL, 'tsre-o-req tsre-o-side'); wires(a, O_W, '');
      }, wait: 3600 },
      { line: [3, 4, 5], say: '<b>本番準備レビュー</b>は 9 つの領域を確かめます。見えるか、運用できるか、変更できるか、復旧できるか？', run: function (a) {
        side(a, 'tsre-o-side', 'PRR', ['チェックリストと対話です。', '見つかったことを直せるだけ早く行います。']);
        areas(a, 'blank');
        paint(a, O_ALL, O_GRID + ' tsre-o-q tsre-o-side'); wires(a, O_W, '');
      }, wait: 3800 },
      { line: [7, 8], say: fmt('結果：緑 {0}、黄 {1}、赤 {2}。', O_CNT.g, O_CNT.a, O_CNT.r), run: function (a) {
        side(a, 'tsre-o-side', '信号の色', ['緑：準備完了。', '黄：担当者をつけて早めに直す。', '赤：ローンチを止める。']);
        areas(a, 'res');
        paint(a, O_ALL, O_GRID + ' tsre-o-side'); wires(a, O_W, '');
      }, wait: 3800 },
      { line: [9], say: '赤は 2 つ：<b>ロールバックを一度も試していない</b>ことと、<b>バックアップを一度も復元していない</b>ことです。試していないバックアップは計画ではなく、ただの希望です。', run: function (a) {
        side(a, 'tsre-o-side', '赤の項目', ['どちらも悪い日にだけ問題になります。', 'まさにそのとき動かなければなりません。']);
        areas(a, 'res', ['r']);
        paint(a, O_ALL, O_GRID + ' tsre-o-side'); wires(a, O_W, '');
      }, wait: 4000 },
      { line: [11, 12], say: fmt('ウォレットは {0}% の外部 KYC API を必要とします。ハードな依存のままだと、新規登録の上限は約 {1}% です。', O_KYC, O_CHAIN), run: function (a) {
        side(a, 'tsre-o-side', '依存先', ['KYC：新規ユーザーの本人確認。', '直列の可用性は掛け算します。']);
        a.text('tsre-o-dep', hd('ハードな依存') + '<div class="tsre-big">' + O_KYC + '% × ' + O_CORE + '% ≈ <b>' + O_CHAIN + '%</b></div>');
        paint(a, O_ALL, 'tsre-o-app tsre-o-kyc tsre-o-dep tsre-o-side'); wires(a, O_W, 'tsre-o-w0');
      }, wait: 4000 },
      { line: [13], say: '対策：KYC が止まっているとき、新規登録は<b>キュー</b>で待ち、あとで完了します。既存ユーザーの決済には KYC は要りません。', run: function (a) {
        side(a, 'tsre-o-side', '依存を弱める', ['ほとんどのトラフィックにとって、依存はソフトになります。', 'ユーザーにはエラーではなく「まもなく確認します」と表示されます。']);
        a.text('tsre-o-dep', hd('ソフトな依存') + li('新規登録：KYC 停止中はキューへ') + li('決済：KYC を呼ばないので影響なし'));
        tone(a, 'tsre-o-dep', 'green');
        paint(a, O_ALL, 'tsre-o-app tsre-o-kyc tsre-o-dep tsre-o-side'); wires(a, O_W, 'tsre-o-w1');
      }, wait: 4000 },
      { line: [4], say: fmt('ローンチの予測はよく外れるので、容量は想定ピークの 2 倍の {0} req/s まで試験しました。', num(O_TEST)), run: function (a) {
        side(a, 'tsre-o-side', '余裕', ['マーケティングが成功すると、一晩でトラフィックが 2 倍になることもあります。', 'ユーザーに見つかる前に、どこで壊れるかを知っておきます。']);
        tone(a, 'tsre-o-dep', 'amber');
        areas(a, 'res', ['g']);
        paint(a, O_ALL, O_GRID + ' tsre-o-cap tsre-o-side'); wires(a, O_W, '');
      }, wait: 3800 },
      { line: [15, 16], say: 'ゴー / ノーゴーの時点で赤は 2 つとも直りました。ロールバックは動き、復元は 35 分でした。黄にはすべて担当者と期限があります。', run: function (a) {
        side(a, 'tsre-o-side', 'はっきりしたルール', ['ローンチ時に赤はゼロ。', '黄は忘れずに追跡します。']);
        areas(a, 'fixed');
        paint(a, O_ALL, O_GRID + ' tsre-o-go tsre-o-side'); wires(a, O_W, '');
      }, wait: 4000 },
      { line: [18, 19, 20], say: fmt('ローンチは招待ユーザーの {0}% から始めます。SRE が呼び出し担当を引き受けるのは、SLO を 4 週間守れてからです。', O_SOFT), run: function (a) {
        side(a, 'tsre-o-side', '引き継ぎは実績で', ['最初はプロダクトチームがオンコールを続けます。', '責任を共有することで、信頼性は全員の仕事であり続けます。']);
        paint(a, O_ALL, 'tsre-o-soft tsre-o-side tsre-o-moral'); wires(a, O_W, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'peak-sale': {
      facts: [
        ['容量計画', 'ピーク予測 ÷ インスタンスあたりの安全な負荷、さらにゾーンを失う分の余裕'],
        ['ゾーンの N+1', '3 ゾーンなら必要数の 1.5 倍を動かし、2 ゾーンでピークを支える'],
        ['グレースフル・デグラデーション', '重要度の低い機能をオフにし、中心のジャーニーを守る'],
        ['ロードシェディング', '一部のリクエストをすぐ断り、残りを速く保つ'],
        ['再試行の嵐', '多くのクライアントの一斉再試行は負荷を何倍にもする。バックオフ、ジッター、再試行の予算を使う']
      ],
      pitfalls: [
        'アプリサーバーだけを負荷試験し、データベースや外部サービスを見逃す。',
        '何をオフにするかを事前ではなく、インシデントの最中に決める。',
        'すぐに、いつまでも再試行するクライアント。'
      ],
      uses: [
        'セール、チケット発売、テレビ CM に備える。',
        '年末のような年 1 回のピークの容量計画を書く。',
        'API の優先度レベルを設計する。'
      ],
      interview: [
        { q: '1 インスタンスが安全に 400 を処理し、3 ゾーン中 1 つを失っても耐える必要があるとき、12,000 req/s のピークにはどう台数を決めますか？', a: '12,000 ÷ 400 = 30 インスタンスが必要。1 ゾーン停止に耐えるには残り 2 ゾーンで 30 を持つ必要があるので、45（ゾーンあたり 15）を動かします。' },
        { q: 'グレースフル・デグラデーションとロードシェディングの違いは？', a: 'デグラデーションは全員に対して重要度の低い機能を外し、シェディングは一部のリクエスト（多くは優先度の低いもの）を断って残りをきちんと処理します。' }
      ]
    },
    'sre-in-japan': {
      facts: [
        ['運用保守', 'unyou hoshu：運用と保守。SIer に委託されることが多い'],
        ['障害件数', 'shougai kensuu：インシデント件数。目標がゼロだと危うい、よくある KPI'],
        ['手順書', 'tejunsho：文書化された手順。ランブックや自動化の良い出発点'],
        ['障害報告書', '多くの組織が求める正式なインシデント報告書'],
        ['小さく始める', 'ジャーニーひとつ、SLO ひとつ、目に見える成功ひとつ、それから広げる']
      ],
      pitfalls: [
        '全システムで一度に「今日から SRE をやります」と宣言する。',
        'エラーバジェットと並べて障害ゼロの KPI を残す：ふたつはぶつかり合う。',
        'ポストモーテムから作らずに、正式な報告書をやめてしまう。'
      ],
      uses: [
        '運用を委託している顧客に SRE のプラクティスを提案する。',
        '契約更新でベンダーの KPI を書き直す。',
        'Excel の手順書をスクリプトにする。'
      ],
      interview: [
        { q: 'なぜ「障害ゼロ」は良くない KPI なのですか？', a: '形を変えた 100% の目標だからです。小さなインシデントを隠し、変更を避けることに報い、学ぶ余地を与えません。' },
        { q: '運用を委託している会社で、SRE をどう始めますか？', a: '重要なジャーニーをひとつ選び、事業部門とベンダーで SLO を合意し、ダッシュボードを共有し、変更の判断に予算を使い、それから契約の KPI を SLO とトイルの目標に移します。' }
      ]
    },
    'production-readiness': {
      facts: [
        ['PRR', '本番準備レビュー：サービスを観測・運用・変更・復旧できるか確かめる'],
        ['赤 / 黄 / 緑', '赤はローンチを止め、黄は担当者と期限が必要、緑は準備完了'],
        ['ソフトローンチ', 'まず少数のユーザーに公開すること'],
        ['復元試験', 'バックアップが本当に復元できるか、どれだけかかるかを確かめること'],
        ['呼び出し担当の引き継ぎ', 'サービスが SLO を満たし、トイルが許容範囲になったときだけ SRE がオンコールを引き受ける']
      ],
      pitfalls: [
        '何も直せないローンチ前の週にレビューする。',
        '一度も復元していないバックアップを数に入れる。',
        'ほかに誰も理解していないサービスの呼び出し担当を SRE が引き受ける。'
      ],
      uses: [
        'すべての新サービスのローンチ前チェックリスト。',
        '既存のサービスを SRE が支援すべきか決める。',
        'プロダクトリーダーとゴー / ノーゴーの基準を合意する。'
      ],
      interview: [
        { q: '本番準備レビューでは何を確認しますか？', a: 'SLO、アラートとランブック、オンコール、容量と負荷試験、ロールバック、依存先とフォールバック、復元試験つきのバックアップ、セキュリティです。' },
        { q: '新サービスが 99.5% の外部 API に依存しています。どうしますか？', a: 'SLO への影響を測り、依存を弱めます。キャッシュ、キュー、縮退でほとんどのトラフィックが API を必要としないようにするか、低い SLO で合意します。' }
      ]
    }
  });
})();

/* Decision Making track — Real world lessons (level 'pro'): decision journals & calibration,
 * data-driven decisions & metric traps, and a strategic call made end to end.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * All numbers on stage are computed from fixed data below, with checks that throw if the data drifts.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed dm4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (x) { return Math.round(x * 100) + '%'; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('decision-making realworld (' + name + '): note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="dm4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="dm4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm4-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm4-mo dm4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm4-mo dm4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm4-mo dm4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'dm4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'dm4-hap dm4-sad'); if (m) a.add(id, 'dm4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'dm4-bub dm4-t' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var strip = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'dm4-strip ' + (cls || 'purple') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Decision journals & calibration ======================= */
  var djCode = [
    '# 意思決定ジャーナル',
    '結果を知る「前に」書く',
    '',
    '決定：何を選んだか、いつ選んだか',
    '選択肢：他に検討した案',
    '予想：何が起きるはずか、その理由',
    '確信度：数値で。例: 70%',
    '状態：疲れている？急いでいる？プレッシャー下？',
    '振り返り日：見直す日付',
    '',
    '# 結果ではなく決定を評価する',
    '- 良い判断 + 不運 = それでも良い判断',
    '- 悪い判断 + 幸運 = それでも悪い判断',
    '- 結果だけで評価する = 「結果論（resulting）」',
    '- ジャーナルは当時わかっていたことを示す',
    '',
    '# キャリブレーション',
    '- 「70%」と言った予測は約 70% 当たるべき',
    '- 対角線より下 = 自信過剰',
    '- ブライアスコア：(p − 結果)² の平均',
    '- 低いほど良い。常に「50%」なら 0.25',
    '',
    '# 習慣',
    '- 大きな決定や繰り返す決定だけを記録',
    '- 毎月振り返り、パターンを探す'
  ];
  var djAt = finder(djCode, 'decision-journal');
  /* Maya's journal entry (fictional product lead at the fictional ShopCo) */
  var DJ_ROWS = [
    ['決定', '新しい 1 ページ決済を 11 月 3 日に公開'],
    ['選択肢', '今すぐ公開 · 1 月まで待つ'],
    ['予想', 'コンバージョン +5%。2,000 ユーザーのテストでは +6%'],
    ['確信度', '4 週間以内にコンバージョンが上がる確率 70%'],
    ['State', '落ち着いている · テスト報告書あり · 締め切りの焦りなし'],
    ['振り返り日', '12 月 1 日']
  ];
  /* calibration: a year of forecasts. [said p, forecasts n, came true (year 1), came true (year 2)] */
  var DJ_CAL = [
    [0.5, 4, 2, 2],
    [0.6, 5, 3, 3],
    [0.7, 10, 7, 7],
    [0.8, 10, 6, 8],
    [0.9, 10, 6, 9]
  ];
  var djBrier = function (col) {
    var tot = 0, n = 0;
    DJ_CAL.forEach(function (b) { var p = b[0], hit = b[col], miss = b[1] - hit; tot += hit * (1 - p) * (1 - p) + miss * p * p; n += b[1]; });
    return tot / n;
  };
  var DJ_B1 = djBrier(2), DJ_B2 = djBrier(3), DJ_N = sum(DJ_CAL.map(function (b) { return b[1]; }));
  if (DJ_N !== 39 || Math.round(DJ_B1 * 100) !== 27 || Math.round(DJ_B2 * 100) !== 17) throw new Error('decision-journal: calibration data');
  /* chart geometry (inside a 440 x 330 svg): forecast 40%..100% on x, came-true 40%..100% on y */
  var DJ_X = function (p) { return Math.round(70 + (p - 0.4) / 0.6 * 340); };
  var DJ_Y = function (p) { return Math.round(280 - (p - 0.4) / 0.6 * 250); };
  var djChart = function () {
    var g = '';
    [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach(function (t) {
      g += '<line class="dm4-grid" x1="' + DJ_X(t) + '" y1="' + DJ_Y(0.4) + '" x2="' + DJ_X(t) + '" y2="' + DJ_Y(1) + '"/>' +
        '<line class="dm4-grid" x1="' + DJ_X(0.4) + '" y1="' + DJ_Y(t) + '" x2="' + DJ_X(1) + '" y2="' + DJ_Y(t) + '"/>' +
        '<text class="dm4-tick" x="' + DJ_X(t) + '" y="' + (DJ_Y(0.4) + 17) + '" text-anchor="middle">' + pct(t) + '</text>' +
        '<text class="dm4-tick" x="' + (DJ_X(0.4) - 8) + '" y="' + (DJ_Y(t) + 4) + '" text-anchor="end">' + pct(t) + '</text>';
    });
    g += '<line class="dm4-diag" x1="' + DJ_X(0.4) + '" y1="' + DJ_Y(0.4) + '" x2="' + DJ_X(1) + '" y2="' + DJ_Y(1) + '"/>' +
      '<text class="dm4-diagl" x="' + (DJ_X(0.95) - 6) + '" y="' + (DJ_Y(0.95) - 8) + '" text-anchor="end">完全に較正された状態</text>' +
      '<text class="dm4-axl" x="' + DJ_X(0.7) + '" y="' + (DJ_Y(0.4) + 38) + '" text-anchor="middle">言った確率（予測）</text>' +
      '<text class="dm4-axl" transform="translate(16 ' + DJ_Y(0.7) + ') rotate(-90)" text-anchor="middle">実際に当たった割合</text>';
    DJ_CAL.forEach(function (b) {
      [2, 3].forEach(function (col) {
        var r = b[col] / b[1], cls = col === 2 ? 'dm4-p1' : 'dm4-p2';
        var off = r < b[0] - 0.001;
        g += '<g class="' + cls + (off ? ' dm4-off' : '') + '"><circle cx="' + DJ_X(b[0]) + '" cy="' + DJ_Y(r) + '" r="7"/>' +
          '<text x="' + (DJ_X(b[0]) + 11) + '" y="' + (DJ_Y(r) + (off ? 16 : -8)) + '">' + b[col] + '/' + b[1] + '</text></g>';
      });
    });
    return '<svg class="dm4-chart" viewBox="0 0 440 330" width="440" height="330" aria-hidden="true">' + g + '</svg>';
  };
  var DJ_Q = [
    ['green', '良い判断 · 良い結果', '当然の成功'],
    ['amber', '良い判断 · 悪い結果', '不運'],
    ['amber', '悪い判断 · 良い結果', 'まぐれ'],
    ['red', '悪い判断 · 悪い結果', '当然の失敗']
  ];
  var DJ_ALL = ['dm4-a-hd', 'dm4-a-jr', 'dm4-a-maya', 'dm4-a-bm', 'dm4-a-out', 'dm4-a-grid', 'dm4-a-cal', 'dm4-a-side', 'dm4-a-hab', 'dm4-a-moral'];
  var djRows = function (a, n) {
    range(DJ_ROWS.length).forEach(function (k) {
      a.rm('dm4-a-r' + k, 'dm4-on dm4-now');
      if (k < n) a.add('dm4-a-r' + k, 'dm4-on');
      if (k === n - 1) a.add('dm4-a-r' + k, 'dm4-now');
    });
  };
  var djQuad = function (a, k, label) {
    range(4).forEach(function (j) { a.rm('dm4-a-q' + j, 'dm4-on'); a.text('dm4-a-m' + j, ''); });
    if (k >= 0) { a.add('dm4-a-q' + k, 'dm4-on'); a.text('dm4-a-m' + k, label); }
  };
  var djSide = function (a, after) {
    var row = function (lab, v, t, note) {
      return '<div class="dm4-bri"><span>' + lab + '</span><i class="' + t + '" style="width:' + Math.round(v * 380) + 'px"></i><b>' + v.toFixed(2) + '</b></div>' +
        (note ? '<small class="dm4-brn">' + note + '</small>' : '');
    };
    a.text('dm4-a-side', '<div class="hd">ブライアスコア · ' + DJ_N + ' 件の予測</div>' +
      row('1 年目', DJ_B1, 'amber', '80% と 90% と言った予測は 60% しか当たらなかった') +
      row('常に 50% と言う', 0.25, 'gray', '「何も知らない」場合の基準') +
      (after ? row('2 年目', DJ_B2, 'green', '毎月の振り返り後：点が対角線上に並ぶ') : '') +
      '<div class="dm4-p">低いほど良い。自信過剰のせいで、1 年目は常に 50% と言うより<b>悪い</b>結果に。</div>');
  };
  S.push({
    level: 'pro', id: 'decision-journal', title: '意思決定ジャーナルとキャリブレーション', pillar: '学習ループ', file: 'decision-journal.md',
    tag: '結果が出る前に<b>わかっていたことと予想</b>を書き留め、自分の確信度が現実とどれだけ一致するかを確かめます。',
    code: djCode.join('\n'),
    html: strip('dm4-a-hd', 24, 12, 650) +
      I('dm4-a-jr', 24, 64, '<div class="dm4-jh"><b>意思決定ジャーナル</b><small>記録 #14 · 10 月 28 日記入</small></div>' +
        DJ_ROWS.map(function (r, k) {
          return '<div id="dm4-a-r' + k + '" class="dm4-jrow"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
        }).join(''), { w: 440, cls: 'dm4-journal hidden' }) +
      fig('dm4-a-maya', 600, 262, 'Maya', 'プロダクトリード · ShopCo', 'blue') +
      bub('dm4-a-bm', 490, 112, 290, 'bl', 'blue') +
      I('dm4-a-out', 24, 368, '', { w: 440, cls: 'dm4-tag red hidden' }) +
      I('dm4-a-grid', 486, 64, '<div class="dm4-gh"><span>良い結果</span><span>悪い結果</span></div><div class="dm4-quads">' +
        DJ_Q.map(function (q, k) {
          return '<div id="dm4-a-q' + k + '" class="dm4-quad ' + q[0] + '"><small>' + q[1] + '</small><b>' + q[2] + '</b><em id="dm4-a-m' + k + '"></em></div>';
        }).join('') + '</div>', { w: 290, cls: 'dm4-gridbox hidden' }) +
      I('dm4-a-cal', 24, 56, djChart(), { w: 440, h: 330, cls: 'dm4-calbox hidden' }) +
      I('dm4-a-side', 486, 64, '', { w: 290, cls: 'card purple hidden' }) +
      I('dm4-a-hab', 486, 64, '<div class="hd">習慣にする</div>' +
        '<div class="dm4-li">大きな決定や繰り返す決定を記録：採用、リリース、予算</div>' +
        '<div class="dm4-li">行動する前に 5 分</div>' +
        '<div class="dm4-li">毎月の振り返り：どこで自信過剰・自信不足だったか？</div>' +
        '<div class="dm4-li">パターンを探す：「急いでいると判断を誤る」</div>', { w: 290, cls: 'card green hidden' }) +
      moral('dm4-a-moral', '決定は当時わかっていたことで評価し、自分の確信度の成績をつける'),
    steps: [
      { line: djAt('# 意思決定ジャーナル', '結果を知る「前に」'), say: 'Maya は年末商戦の前に新しい決済画面を公開するかどうかを決めなければなりません。まず<b>意思決定ジャーナル</b>を開きます。', run: function (a) {
        a.text('dm4-a-hd', '結果がわかる<b>前に</b>、どう決めているかを書き留める');
        a.text('dm4-a-bm', '記憶は結果が出た後で書き換わってしまう。だから<b>今</b>書いておく。');
        djRows(a, 0); mood(a, 'dm4-a-maya', null);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3600 },
      { line: djAt('決定：', '選択肢：'), say: 'まず<b>決定</b>とその日付、次に検討した<b>選択肢</b>を書きます。', run: function (a) {
        a.text('dm4-a-hd', '<b>決定</b> + <b>選択肢</b>：選んだものと選ばなかったもの');
        a.text('dm4-a-bm', '待つことも本当の選択肢だった。それも書いておく。');
        djRows(a, 2); mood(a, 'dm4-a-maya', null);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3400 },
      { line: djAt('予想：', '確信度：'), say: '何を<b>予想</b>していて、その理由は？ そしてどれくらい確信しているか。「たぶん大丈夫」ではなく<b>数値</b>で書きます。', run: function (a) {
        a.text('dm4-a-hd', '<b>予想</b> + <b>確信度</b>：後で検証できる数値');
        a.text('dm4-a-bm', '「たぶん」は 55% にも 90% にもなる。だから <b>70%</b> と書く。');
        djRows(a, 4); mood(a, 'dm4-a-maya', null);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3600 },
      { line: djAt('状態：', '振り返り日：'), say: '自分の<b>状態</b>（落ち着いている？急いでいる？疲れている？）を書き、<b>振り返り日</b>を決めます。', run: function (a) {
        a.text('dm4-a-hd', '<b>状態</b> + <b>振り返り日</b>：未来の自分が忘れてしまう文脈');
        a.text('dm4-a-bm', '5 分で完了。12 月 1 日にまた見よう。');
        djRows(a, DJ_ROWS.length); mood(a, 'dm4-a-maya', 'hap');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-maya dm4-a-bm');
      }, wait: 3400 },
      { line: djAt('# 結果ではなく決定を評価', '- 良い判断 + 不運'), say: '振り返り日：コンバージョンは 2% 下がりました。決済事業者のシステムが 3 日間停止していたのです。これは<b>悪い決定</b>だったのでしょうか？', run: function (a) {
        a.text('dm4-a-hd', '12 月 1 日 · 結果が出た。<b>決定の質</b>と<b>結果</b>を切り分ける');
        a.text('dm4-a-out', '12 月 1 日 · コンバージョン −2% · 決済事業者の障害 3 日間');
        djRows(a, DJ_ROWS.length); djQuad(a, 1, '● Maya の決済画面');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-out dm4-a-grid');
      }, wait: 4000 },
      { line: djAt('- 悪い判断 + 幸運', '- 結果だけで評価', '- ジャーナルは当時'), say: '彼女の推論は妥当でした。つまり<b>不運</b>です。結果だけで評価する「結果論（resulting）」では、間違った教訓を学んでしまいます。', run: function (a) {
        a.text('dm4-a-hd', '雑な判断がまぐれで当たっても、<b>やはり</b>雑な判断');
        a.text('dm4-a-out', 'Leo のテストなしの値上げはうまくいった → 実力ではなく、まぐれ');
        djRows(a, DJ_ROWS.length); djQuad(a, 2, '● Leo の価格変更');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-jr dm4-a-out dm4-a-grid');
      }, wait: 4200 },
      { line: djAt('# キャリブレーション', '- 「70%」と言った予測', '- 対角線より下'), say: '1 年分のジャーナル記録で、Maya は自分の<b>キャリブレーション</b>を確かめられます。70% と言った予測は、約 70% の割合で当たっているでしょうか？', run: function (a) {
        a.text('dm4-a-hd', 'キャリブレーション · ' + DJ_N + ' 件の予測（1 年分のジャーナル記録より）');
        a.rm('dm4-a-cal', 'dm4-y2');
        djSide(a, false);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-cal dm4-a-side');
      }, wait: 4400 },
      { line: djAt('- ブライアスコア', '- 低いほど良い'), say: '<b>ブライアスコア</b>は (予測 − 結果)² の平均です。1 年間毎月振り返った結果、点は対角線上に並びました： ' + DJ_B1.toFixed(2) + ' → ' + DJ_B2.toFixed(2) + '.', run: function (a) {
        a.text('dm4-a-hd', '2 年目：同じ種類の判断で、キャリブレーションが改善');
        a.add('dm4-a-cal', 'dm4-y2');
        djSide(a, true);
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-cal dm4-a-side');
      }, wait: 4400 },
      { line: djAt('- 大きな決定', '- 毎月振り返り'), say: '負担は軽く。重要な決定だけを記録し、<b>毎月振り返って</b>パターンを探します。', run: function (a) {
        a.text('dm4-a-hd', '小さな習慣が、長く効いてくる');
        a.add('dm4-a-cal', 'dm4-y2');
        paint(a, DJ_ALL, 'dm4-a-hd dm4-a-cal dm4-a-hab dm4-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Data-driven decisions & metric traps ======================= */
  var mtCode = [
    '# データ駆動であって、データ盲信ではない',
    '- まず決定、次にデータ',
    '- 指標は目標の代理にすぎない',
    '',
    '# グッドハートの法則',
    '「指標が目標になると、',
    '  良い指標ではなくなる。」',
    '- 目標：週あたりのクローズ済みチケット数',
    '- クローズ数は増え、問題は再発する',
    '- 対策：指標を組み合わせる（クローズ + 再オープン + CSAT）',
    '',
    '# 生存者バイアス',
    '- 見えるのは生き残ったものだけ',
    '- 第二次大戦の爆撃機：装甲すべきは、帰還機に',
    '  穴が「なかった」場所（Abraham Wald）',
    '- 問う：失敗例はどこにある？',
    '',
    '# シンプソンのパラドックス',
    '- どのグループでも成り立つ傾向が、合計では逆転しうる',
    '- 同じ条件同士で比べる：まずセグメントに分ける',
    '',
    '# 数値を信じる前に',
    '- それはどの決定を変えるか？',
    '- データに何が欠けているか？',
    '- 人はどうやって数値を操作しうるか？'
  ];
  var mtAt = finder(mtCode, 'metric-traps');
  /* Goodhart: a support team is targeted on tickets closed from week 2 */
  var MT_W = ['W1', 'W2', 'W3', 'W4'];
  var MT_CLOSED = [120, 150, 190, 240];
  var MT_REOPEN = [10, 25, 60, 110];
  var MT_CSAT = [4.4, 4.1, 3.7, 3.2];
  var MT_FIXED = MT_CLOSED.map(function (c, k) { return c - MT_REOPEN[k]; });
  if (MT_FIXED.join() !== '110,125,130,130' || MT_CLOSED[3] < 200) throw new Error('metric-traps: goodhart data');
  var MT_PX = 1, MT_BASE = 44;   /* px per ticket; height of the week labels under the bars */
  /* survivorship: 100 shops; did X = launched with a big ad campaign */
  var MT_N = 100, MT_WIN = 5, MT_WIN_X = 4, MT_LOSE_X = 76;
  var mtDot = function (k) { var win = k < MT_WIN, x = win ? k < MT_WIN_X : (k - MT_WIN) < MT_LOSE_X; return { win: win, x: x }; };
  var MT_DOTS = range(MT_N).map(mtDot);
  var mtCount = function (f) { return MT_DOTS.filter(f).length; };
  var MT_X = mtCount(function (d) { return d.x; }), MT_NX = MT_N - MT_X;
  var MT_RX = mtCount(function (d) { return d.x && d.win; }) / MT_X, MT_RNX = mtCount(function (d) { return !d.x && d.win; }) / MT_NX;
  if (MT_X !== 80 || Math.round(MT_RX * 100) !== 5 || Math.round(MT_RNX * 100) !== 5 || MT_WIN_X / MT_WIN !== 0.8) throw new Error('metric-traps: survivorship data');
  /* Simpson: [visits, conversions] per segment */
  var MT_SIMP = {
    old: { desk: [400, 40], mob: [100, 4] },
    neu: { desk: [100, 11], mob: [400, 20] }
  };
  var mtRate = function (v) { return v[1] / v[0]; };
  var mtTot = function (r) { return [r.desk[0] + r.mob[0], r.desk[1] + r.mob[1]]; };
  (function () {
    var o = MT_SIMP.old, n = MT_SIMP.neu;
    if (!(mtRate(n.desk) > mtRate(o.desk) && mtRate(n.mob) > mtRate(o.mob) && mtRate(mtTot(n)) < mtRate(mtTot(o)))) throw new Error('metric-traps: simpson data');
    if (mtTot(o)[0] !== 500 || mtTot(n)[0] !== 500) throw new Error('metric-traps: simpson totals');
  })();
  var mtCell = function (v, cls) {
    var r = mtRate(v), s = (Math.round(r * 1000) / 10).toFixed(1).replace(/\.0$/, '');
    return '<td class="' + (cls || '') + '"><b>' + s + '%</b><small>' + v[1] + ' / ' + v[0] + '</small></td>';
  };
  /* bomber, seen from above (440 x 330 svg): engines [cx, cy, rx, ry]; bullet holes on returning planes */
  var MT_ENG = [[90, 166, 9, 16], [150, 150, 9, 16], [290, 150, 9, 16], [350, 166, 9, 16]];
  var MT_HOLES = [[60, 192], [75, 186], [115, 180], [125, 190], [175, 170], [185, 180], [40, 200],
    [380, 195], [335, 190], [318, 188], [262, 176], [405, 203], [215, 180], [226, 200], [220, 222], [212, 150], [228, 120],
    [170, 295], [270, 296], [220, 288]];
  (function () {
    MT_HOLES.forEach(function (h) {
      MT_ENG.forEach(function (e) {
        var d = Math.pow((h[0] - e[0]) / e[2], 2) + Math.pow((h[1] - e[1]) / e[3], 2);
        if (d < 1.6) throw new Error('metric-traps: a hole sits on an engine');
      });
      if (h[1] < 90) throw new Error('metric-traps: a hole sits on the cockpit');
    });
  })();
  var mtPlane = function () {
    var wingL = 'M198 140 L20 190 L20 210 L198 185 Z', tailL = 'M205 270 L150 298 L150 310 L208 292 Z';
    var mirror = function (d) { return d.replace(/(\d+) (\d+)/g, function (m, x, y) { return (440 - x) + ' ' + y; }); };
    return '<svg class="dm4-plane" viewBox="0 0 440 330" width="440" height="330" aria-hidden="true">' +
      '<path class="dm4-hull" d="' + wingL + '"/><path class="dm4-hull" d="' + mirror(wingL) + '"/>' +
      '<path class="dm4-hull" d="' + tailL + '"/><path class="dm4-hull" d="' + mirror(tailL) + '"/>' +
      '<ellipse class="dm4-hull" cx="220" cy="170" rx="22" ry="145"/>' +
      MT_ENG.map(function (e) { return '<ellipse class="dm4-eng" cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '"/>'; }).join('') +
      '<ellipse class="dm4-eng" cx="220" cy="55" rx="13" ry="22"/>' +
      MT_HOLES.map(function (h) { return '<circle class="dm4-hole" cx="' + h[0] + '" cy="' + h[1] + '" r="4"/>'; }).join('') +
      '<text class="dm4-armt" x="220" y="20" text-anchor="middle">コックピット</text>' +
      '<text class="dm4-armt" x="120" y="128" text-anchor="middle">エンジン</text>' +
      '<text class="dm4-armt" x="320" y="128" text-anchor="middle">エンジン</text>' +
      '</svg>';
  };
  var MT_ALL = ['dm4-b-hd', 'dm4-b-t0', 'dm4-b-t1', 'dm4-b-t2', 'dm4-b-px', 'dm4-b-bars', 'dm4-b-side', 'dm4-b-plane', 'dm4-b-dots', 'dm4-b-simp', 'dm4-b-chk', 'dm4-b-moral'];
  var mtBars = function (a, split) { if (split) a.add('dm4-b-bars', 'dm4-split'); else a.rm('dm4-b-bars', 'dm4-split'); };
  var mtSide = function (a, t, html) { tone(a, 'dm4-b-side', t); a.text('dm4-b-side', html); };
  S.push({
    level: 'pro', id: 'metric-traps', title: 'データに基づく意思決定と指標の罠', pillar: 'エビデンス', file: 'metric-traps.md',
    tag: '数値が役立つのは、そこから<b>抜け落ちているもの</b>を問うときだけです。グッドハートの法則、生存者バイアス、シンプソンのパラドックスを学びます。',
    code: mtCode.join('\n'),
    html: strip('dm4-b-hd', 24, 12, 650) +
      I('dm4-b-t0', 40, 84, '<b>①</b><span>決定</span><small>新しく採用した人をどのサポートチームに配属するか？</small>', { w: 220, h: 112, cls: 'dm4-tile blue hidden' }) +
      I('dm4-b-t1', 290, 84, '<b>②</b><span>何があれば考えが変わるか？</span><small>未解決の問題が多いのはどのチームか</small>', { w: 220, h: 112, cls: 'dm4-tile purple hidden' }) +
      I('dm4-b-t2', 540, 84, '<b>③</b><span>データ</span><small>② に答えるものだけ。手元のグラフ全部ではない</small>', { w: 220, h: 112, cls: 'dm4-tile green hidden' }) +
      I('dm4-b-px', 110, 240, '<div class="dm4-px"><span class="dm4-pg">目標<b>顧客の問題が解決されること</b></span><span class="dm4-pq">≈ ?</span><span class="dm4-pm">指標<b>週あたりのクローズ済みチケット数</b></span></div>' +
        '<small>指標は目標を指し示すもの。目標そのものではない。</small>', { w: 580, cls: 'dm4-pxbox hidden' }) +
      I('dm4-b-bars', 24, 60, '<div class="dm4-cap">サポートチーム · 週ごと</div><div class="dm4-cols">' + MT_W.map(function (w, k) {
        return '<div class="dm4-col"><em>' + MT_CLOSED[k] + '</em>' +
          '<i class="dm4-re" style="height:' + MT_REOPEN[k] * MT_PX + 'px"><span>' + MT_REOPEN[k] + ' 件再発</span></i>' +
          '<i class="dm4-fx" style="height:' + MT_FIXED[k] * MT_PX + 'px"><span>' + MT_FIXED[k] + ' 件修正</span></i>' +
          '<div class="dm4-foot"><b>' + w + (k === 0 ? ' · 導入前' : '') + '</b><small>CSAT ' + MT_CSAT[k].toFixed(1) + '</small></div></div>';
      }).join('') + '<div class="dm4-goal" style="bottom:' + (200 * MT_PX + MT_BASE) + 'px"><span>目標 200</span></div></div>', { w: 450, h: 330, cls: 'dm4-barbox hidden' }) +
      I('dm4-b-side', 500, 64, '', { w: 276, cls: 'card gray hidden' }) +
      I('dm4-b-plane', 24, 56, mtPlane(), { w: 440, h: 330, cls: 'dm4-planebox hidden' }) +
      I('dm4-b-dots', 24, 60, '<div class="dm4-cap">100 店舗 · ● 大規模な広告キャンペーンを実施 · ○ 実施せず</div><div class="dm4-dots">' +
        MT_DOTS.map(function (d, k) {
          return '<i id="dm4-b-d' + k + '" class="' + (d.win ? 'dm4-win' : 'dm4-lose') + (d.x ? ' dm4-x' : '') + '"></i>';
        }).join('') + '</div><div class="dm4-dleg"><span class="dm4-lw">成功</span><span class="dm4-ll">閉店</span></div>', { w: 450, cls: 'dm4-dotbox hidden' }) +
      I('dm4-b-simp', 40, 64, '<div class="dm4-cap">A/B テスト · 決済のコンバージョン · 各 500 訪問</div><table class="dm4-tab"><thead><tr><th></th><th>デスクトップ</th><th>モバイル</th><th>全訪問</th></tr></thead><tbody>' +
        '<tr><th>旧決済画面</th>' + mtCell(MT_SIMP.old.desk) + mtCell(MT_SIMP.old.mob) + mtCell(mtTot(MT_SIMP.old), 'dm4-tot') + '</tr>' +
        '<tr><th>新決済画面</th>' + mtCell(MT_SIMP.neu.desk, 'dm4-good') + mtCell(MT_SIMP.neu.mob, 'dm4-good') + mtCell(mtTot(MT_SIMP.neu), 'dm4-tot dm4-bad') + '</tr>' +
        '</tbody></table><div class="dm4-sn"><span class="dm4-tag green">新はデスクトップでもモバイルでも勝つ</span><span class="dm4-tag red">…なのに合計では負ける</span></div>' +
        '<div class="dm4-p">なぜか？ 新決済画面は訪問 <b>500 件のうち 400 件</b>がモバイルからで、モバイルはどちらの画面でもコンバージョンが低いからです。変わったのは構成比で、品質ではありません。</div>', { w: 720, cls: 'card gray dm4-simpbox hidden' }) +
      I('dm4-b-chk', 120, 70, '<div class="hd">数値を信じる前に</div>' +
        '<div class="dm4-li"><b>1</b> この数値はどの決定を変えるか？</div>' +
        '<div class="dm4-li"><b>2</b> 何が欠けているか。失敗例、他のセグメント、小さなサンプル？</div>' +
        '<div class="dm4-li"><b>3</b> どうすれば数値を操作できるか？ どの組み合わせ指標がそれを防ぐか？</div>' +
        '<div class="dm4-li"><b>4</b> 因果を示しているか、相関だけか？</div>', { w: 560, cls: 'card blue hidden' }) +
      moral('dm4-b-moral', 'データを使って決める。そして、データが示していないものを常に問う'),
    steps: [
      { line: mtAt('# データ駆動', '- まず決定'), say: '<b>データ駆動</b>は<b>決定</b>から始まります。何があれば考えが変わるか？ そのデータだけを集めます。', run: function (a) {
        a.text('dm4-b-hd', '決定が先、データは後');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-t0 dm4-b-t1 dm4-b-t2');
      }, wait: 3800 },
      { line: mtAt('- 指標は目標の代理'), say: 'どの指標も<b>代理</b>です。クローズしたチケット数は、解決した問題の代わりにすぎません。両者のずれに罠が潜んでいます。', run: function (a) {
        a.text('dm4-b-hd', '指標は目標の代理');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-t0 dm4-b-t1 dm4-b-t2 dm4-b-px');
      }, wait: 3800 },
      { line: mtAt('# グッドハート', '「指標が目標になると', '良い指標ではなくなる', '- 目標：週あたり'), say: '第 2 週から、サポートチームはクローズしたチケット数で<b>評価・報酬</b>を受けるようになります。数値は上がります： ' + MT_CLOSED[0] + ' → ' + MT_CLOSED[3] + '。目標達成！', run: function (a) {
        a.text('dm4-b-hd', '<b>グッドハートの法則</b> · 指標が目標になると…');
        mtBars(a, false);
        mtSide(a, 'green', '<div class="hd">ダッシュボードの表示</div><div class="dm4-big">' + MT_CLOSED[3] + '</div><div class="dm4-p">W4 のクローズ済みチケット数。目標設定から ' + Math.round((MT_CLOSED[3] / MT_CLOSED[0] - 1) * 100) + '% 増加。</div><div class="dm4-li">ボーナス支給 ✓</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-bars dm4-b-side');
      }, wait: 4000 },
      { line: mtAt('- クローズ数は増え'), say: 'よく見ると、急いでクローズしたチケットが<b>再オープン</b>で戻ってきています。本当の解決数はほとんど変わらず、顧客満足度は下がりました。', run: function (a) {
        a.text('dm4-b-hd', '…良い指標ではなくなる');
        mtBars(a, true);
        mtSide(a, 'red', '<div class="hd">実際に起きたこと</div>' +
          '<div class="dm4-li">再オープン： ' + MT_REOPEN[0] + ' → <b>' + MT_REOPEN[3] + '</b></div>' +
          '<div class="dm4-li">本当に解決： ' + MT_FIXED[0] + ' → ' + MT_FIXED[3] + ' （横ばい）</div>' +
          '<div class="dm4-li">CSAT： ' + MT_CSAT[0].toFixed(1) + ' → <b>' + MT_CSAT[3].toFixed(1) + '</b></div>' +
          '<div class="dm4-p">誰も意図的に不正をしたわけではない。目標が静かに行動を変えたのです。</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-bars dm4-b-side');
      }, wait: 4400 },
      { line: mtAt('- 対策：指標を組み合わせる'), say: '対策は、数値操作を見抜く指標と<b>組み合わせる</b>ことです。クローズ数<b>と</b>再オープン数<b>と</b>満足度を見ます。', run: function (a) {
        a.text('dm4-b-hd', 'すべての目標にカウンター指標を組み合わせる');
        mtBars(a, true);
        mtSide(a, 'blue', '<div class="hd">バランスト・スコアカード</div>' +
          '<div class="dm4-li"><b>スピード</b> · クローズ済みチケット数</div>' +
          '<div class="dm4-li"><b>品質</b> · 再オープン 10% 未満</div>' +
          '<div class="dm4-li"><b>成果</b> · CSAT 4.2 以上</div>' +
          '<div class="dm4-p">1 つの数値を操作すると、別の数値に表れるようになる。</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-bars dm4-b-side');
      }, wait: 4000 },
      { line: mtAt('# 生存者', '- 見えるのは'), say: '<b>生存者バイアス</b>：第二次世界大戦中、分析者たちは<b>帰還した</b>爆撃機の弾痕を図にしました。穴がある場所に装甲を追加すべきでしょうか？', run: function (a) {
        a.text('dm4-b-hd', '<b>生存者バイアス</b> · 帰還した爆撃機の弾痕');
        a.rm('dm4-b-plane', 'dm4-wald');
        mtSide(a, 'amber', '<div class="hd">最初の考え</div><div class="dm4-p">' + MT_HOLES.length + ' 個の穴が主翼・胴体・尾翼に。エンジンとコックピットには 1 つもない。</div><div class="dm4-li">「主翼と胴体を装甲しよう。そこが被弾する場所だ」</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-plane dm4-b-side');
      }, wait: 4200 },
      { line: mtAt('- 第二次大戦の爆撃機', '穴が「なかった」場所'), say: '統計学者 <b>Abraham Wald</b> は見抜きました。エンジンやコックピットに被弾した機体は<b>戻ってこなかった</b>のです。装甲すべきは穴が<b>ない</b>場所です。', run: function (a) {
        a.text('dm4-b-hd', '欠けているデータこそ、最も重要なデータ');
        a.add('dm4-b-plane', 'dm4-wald');
        mtSide(a, 'green', '<div class="hd">Wald の答え</div><div class="dm4-p">これらの機体は穴があっても<b>生還した</b>。失われた機体は別の場所に被弾していた。</div><div class="dm4-li">エンジンとコックピットを装甲する。</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-plane dm4-b-side');
      }, wait: 4400 },
      { line: mtAt('- 問う：失敗例はどこにある'), say: 'ビジネス書も同じことをします。成功事例の <b>' + MT_WIN_X + ' / ' + MT_WIN + '</b> が大規模な広告キャンペーンで始まっていました。では広告は効くのでしょうか？ 失敗例も見せてもらいましょう。', run: function (a) {
        a.text('dm4-b-hd', '勝者だけを調べる：「みんな X をやっていた！」');
        a.add('dm4-b-dots', 'dm4-only');
        mtSide(a, 'amber', '<div class="hd">勝者だけ</div><div class="dm4-big">' + pct(MT_WIN_X / MT_WIN) + '</div><div class="dm4-p">の成功事例が大規模な広告キャンペーンを実施。</div>');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-dots dm4-b-side');
        a.later(1400, function () {
          a.rm('dm4-b-dots', 'dm4-only');
          mtSide(a, 'green', '<div class="hd">全 ' + MT_N + ' 店</div>' +
            '<div class="dm4-li">キャンペーンあり： ' + mtCount(function (d) { return d.x && d.win; }) + ' / ' + MT_X + ' が成功 = <b>' + pct(MT_RX) + '</b></div>' +
            '<div class="dm4-li">なし： ' + mtCount(function (d) { return !d.x && d.win; }) + ' / ' + MT_NX + ' = <b>' + pct(MT_RNX) + '</b></div>' +
            '<div class="dm4-p">失敗した店舗の大半も実施していた。X による<b>差はなかった</b>。</div>');
        });
      }, wait: 5200 },
      { line: mtAt('# シンプソン', '- どのグループでも', '- 同じ条件同士'), say: '<b>シンプソンのパラドックス</b>：新しい決済画面はデスクトップでもモバイルでも勝っている<b>のに</b>、全体では負けています。トラフィックの構成比が違ったためです。', run: function (a) {
        a.text('dm4-b-hd', '<b>シンプソンのパラドックス</b> · 比較する前にセグメントに分ける');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-simp');
      }, wait: 5000 },
      { line: mtAt('# 数値を信じる前に', '- それはどの決定', '- データに何が欠けて', '- 人はどうやって'), say: '数値をもとに決定する前に、4 つの質問をします。', run: function (a) {
        a.text('dm4-b-hd', 'どんな指標にも使える 30 秒チェック');
        paint(a, MT_ALL, 'dm4-b-hd dm4-b-chk dm4-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. A strategic call, end to end ======================= */
  var scCode = [
    '# 戦略的な決定を最初から最後まで',
    '1. フレーム：問い、決定者、期限',
    '2. 選択肢：最低 3 つ + 「何もしない」',
    '3. 基準：採点の「前に」重みを合意',
    '4. 採点：重み付き意思決定マトリクス',
    '5. 確率：上位 2 案の期待値',
    '6. プレモーテム：「失敗した。なぜ？」',
    '7. ドア：一方通行か双方向か？ パイロットで試す',
    '8. 決定：理由 + 撤退基準を伝える',
    '9. ジャーナル：確信度 + 振り返り日',
    '',
    '# 注意点',
    '- 1 つの案に早くから惚れ込まない',
    '- 反対意見は決定の後ではなく前に求める',
    '- 「反対してもコミット」を決定後に',
    '- 撤退基準は事前に決める'
  ];
  var scAt = finder(scCode, 'strategic-call');
  /* Leafline: a fictional online plant shop */
  var SC_OPT = [
    ['A', '新地域', '2 か国目で販売', 'amber'],
    ['B', '定期便ボックス', '毎月届く植物ボックス', 'green'],
    ['C', 'アプリ改善', '検索の修正、決済の高速化', 'blue'],
    ['D', '何もしない', '現在の計画を継続（ベースライン）', 'gray']
  ];
  var SC_CRIT = [['売上の伸びしろ', 40], ['低コスト・低リスク', 25], ['強みとの適合', 20], ['成果が出る速さ', 15]];
  var SC_SCORE = [[5, 2, 2, 2], [4, 4, 4, 3], [3, 4, 4, 4], [1, 5, 3, 5]];
  var SC_TOT = SC_SCORE.map(function (r) { return sum(r.map(function (s, j) { return s * SC_CRIT[j][1]; })) / 100; });
  var SC_BEST = SC_TOT.indexOf(Math.max.apply(null, SC_TOT));
  if (sum(SC_CRIT.map(function (c) { return c[1]; })) !== 100 || SC_BEST !== 1 ||
    SC_TOT.map(function (t) { return t.toFixed(2); }).join() !== '3.20,3.85,3.60,3.00') throw new Error('strategic-call: matrix data');
  /* expected value, year-1 profit in $k: [option index, [[p, value, label], ...]] */
  var SC_EV = [
    [1, [[0.6, 900, '契約者が継続'], [0.4, -300, '解約率が高い']]],
    [2, [[0.8, 400, '売上増'], [0.2, -100, 'ほぼ変化なし']]]
  ];
  var scEv = function (br) { return sum(br.map(function (b) { return b[0] * b[1]; })); };
  if (Math.round(scEv(SC_EV[0][1])) !== 420 || Math.round(scEv(SC_EV[1][1])) !== 300 ||
    SC_EV.some(function (e) { return Math.abs(sum(e[1].map(function (b) { return b[0]; })) - 1) > 1e-9; })) throw new Error('strategic-call: ev data');
  var money = function (v) { return (v < 0 ? '−' : '+') + '$' + Math.abs(Math.round(v)) + 'k'; };
  var SC_PM = [
    ['配送中に植物が枯れる', 'まず冬に梱包をテストする'],
    ['3 か月後に解約される', '第 1 週から月次解約率を追跡'],
    ['競合が値下げする', '価格ではなく育て方のアドバイスで勝負']
  ];
  var SC_KILL = [['月次解約率', '15% 超'], ['契約者 1 人あたりのコスト', '$40 超']];
  var SC_STAGES = ['フレーム', '選択肢', '基準', 'スコア', '確率', 'プレモーテム（Pre-mortem）', 'ドア', '決定', 'ジャーナル'];
  var SC_ALL = ['dm4-c-pipe', 'dm4-c-frame', 'dm4-c-mx', 'dm4-c-ev', 'dm4-c-pmh', 'dm4-c-doors', 'dm4-c-dana', 'dm4-c-sam',
    'dm4-c-bs', 'dm4-c-msg', 'dm4-c-jr', 'dm4-c-crit', 'dm4-c-moral'].concat(ids('dm4-c-o', 4), ids('dm4-c-pm', 3));
  var scPipe = function (a, k) {
    SC_STAGES.forEach(function (s, j) {
      a.rm('dm4-c-s' + j, 'dm4-on dm4-now');
      if (j < k) a.add('dm4-c-s' + j, 'dm4-on');
      if (j === k) a.add('dm4-c-s' + j, 'dm4-now');
    });
  };
  var scOpts = function (a, pick) {
    range(4).forEach(function (k) { a.rm('dm4-c-o' + k, 'dm4-pick dm4-dim'); if (pick >= 0) a.add('dm4-c-o' + k, k === pick ? 'dm4-pick' : 'dm4-dim'); });
  };
  var scMx = function (a, done) { if (done) a.add('dm4-c-mx', 'dm4-done'); else a.rm('dm4-c-mx', 'dm4-done'); };
  var scView = function (a, k, on) { scPipe(a, k); paint(a, SC_ALL, 'dm4-c-pipe ' + on); };
  S.push({
    level: 'pro', id: 'strategic-call', title: '戦略的な決定を最初から最後まで', pillar: '戦略', file: 'strategic-call.md',
    tag: '1 つの実際の決定を最初から最後まで：<b>フレーム、選択肢、マトリクス、期待値、プレモーテム、可逆性、決定、ジャーナル</b>。',
    code: scCode.join('\n'),
    html: I('dm4-c-pipe', 24, 12, SC_STAGES.map(function (s, j) {
      return '<span id="dm4-c-s' + j + '"><b>' + (j + 1) + '</b>' + s + '</span>';
    }).join(''), { w: 680, cls: 'dm4-pipe hidden' }) +
      I('dm4-c-frame', 150, 70, '<div class="hd">決定のフレーム · オンライン植物店 Leafline</div>' +
        '<div class="field"><i>問い</i><b>来年、どう成長するか？</b></div>' +
        '<div class="field"><i>決定者</i><b>CEO の Dana（チームは助言）</b></div>' +
        '<div class="field"><i>期限</i><b>6 週間 · 予算 $500k</b></div>' +
        '<div class="field"><i>対象外</i><b>ブランド名、価格</b></div>', { w: 500, cls: 'card purple hidden' }) +
      SC_OPT.map(function (o, k) {
        return I('dm4-c-o' + k, 24 + k * 190, 78, '<b>' + o[0] + '</b><span>' + o[1] + '</span><small>' + o[2] + '</small>', { w: 172, h: 120, cls: 'dm4-opt ' + o[3] + ' hidden' });
      }).join('') +
      I('dm4-c-crit', 150, 230, '<div class="hd">基準 · 重みは採点前に合意</div>' + SC_CRIT.map(function (c) {
        return '<div class="dm4-wt"><span>' + c[0] + '</span><i style="width:' + c[1] * 6 + 'px"></i><b>' + c[1] + '%</b></div>';
      }).join(''), { w: 500, cls: 'card blue hidden' }) +
      I('dm4-c-mx', 40, 64, '<table class="dm4-tab dm4-mxt"><thead><tr><th>選択肢</th>' + SC_CRIT.map(function (c) {
        return '<th>' + c[0] + '<small>' + c[1] + '%</small></th>';
      }).join('') + '<th>加重合計</th></tr></thead><tbody>' + SC_OPT.map(function (o, k) {
        return '<tr class="' + (k === SC_BEST ? 'dm4-best' : '') + '"><th>' + o[0] + ' · ' + o[1] + '</th>' + SC_SCORE[k].map(function (s) {
          return '<td><b class="dm4-s' + s + '">' + s + '</b></td>';
        }).join('') + '<td class="dm4-tot"><b>' + SC_TOT[k].toFixed(2) + '</b></td></tr>';
      }).join('') + '</tbody></table><div class="dm4-p dm4-mxn">スコアは 1–5。加重合計 = Σ スコア × 重み。 ' + SC_OPT[SC_BEST][0] + ' がトップで、C が僅差。考えるための道具であって、神のお告げではありません。</div>', { w: 720, cls: 'card gray dm4-mxbox hidden' }) +
      I('dm4-c-ev', 60, 70, SC_EV.map(function (e) {
        var o = SC_OPT[e[0]];
        return '<div class="dm4-evc ' + o[3] + '"><div class="hd">' + o[0] + ' · ' + o[1] + '</div>' + e[1].map(function (b) {
          return '<div class="dm4-br"><span>' + Math.round(b[0] * 100) + '%</span><i>' + b[2] + '</i><b class="' + (b[1] < 0 ? 'dm4-neg' : 'dm4-pos') + '">' + money(b[1]) + '</b></div>';
        }).join('') + '<div class="dm4-evt">EV = ' + e[1].map(function (b, j) { return (j ? (b[1] < 0 ? ' − ' : ' + ') : '') + b[0] + '×' + Math.abs(b[1]); }).join('') + ' = <b>' + money(scEv(e[1])) + '</b></div></div>';
      }).join('') + '<div class="dm4-p">B のほうが EV は高いが、振れ幅も大きい。$300k を失う可能性もある。</div>', { w: 680, cls: 'dm4-evbox hidden' }) +
      I('dm4-c-pmh', 110, 64, '「1 年後、定期便ボックスは<b>失敗</b>した。何がまずかったのか？」', { w: 580, cls: 'dm4-strip red hidden' }) +
      SC_PM.map(function (p, k) {
        return I('dm4-c-pm' + k, 40 + k * 245, 140, '<div class="dm4-why">' + p[0] + '</div><div class="dm4-fix">→ ' + p[1] + '</div>', { w: 225, cls: 'dm4-sticky hidden' });
      }).join('') +
      I('dm4-c-doors', 40, 64, '<div class="dm4-door red"><div class="hd">一方通行のドア</div><b>全国展開</b><div class="dm4-li">3 年間の倉庫賃貸契約</div><div class="dm4-li">$400k、元に戻しにくい</div></div>' +
        '<div class="dm4-door green"><div class="hd">双方向のドア ✓</div><b>2 都市でパイロット</b><div class="dm4-li">3 か月 · $80k</div><div class="dm4-li">いつでも中止できる</div></div>' +
        '<div class="dm4-kill"><div class="hd">撤退基準 · 今決める</div>' + SC_KILL.map(function (k) { return '<div class="dm4-li">中止条件： ' + k[0] + ' が <b>' + k[1] + '</b></div>'; }).join('') + '</div>', { w: 720, cls: 'dm4-doorbox hidden' }) +
      fig('dm4-c-dana', 200, 292, 'Dana', 'CEO · 決定者', 'purple') +
      fig('dm4-c-sam', 660, 292, 'Sam', 'プロダクト責任者', 'blue') +
      bub('dm4-c-bs', 440, 186, 300, 'br', 'blue') +
      I('dm4-c-msg', 24, 60, '<div class="hd">決定メモ · 全社員へ</div>' +
        '<div class="dm4-li"><b>実施内容</b> 定期便ボックスを 2 都市で 3 か月間パイロット運用する。</div>' +
        '<div class="dm4-li"><b>理由</b> 最高スコア（' + SC_TOT[SC_BEST].toFixed(2) + '）と EV（' + money(scEv(SC_EV[0][1])) + '）。パイロットなら後戻りできる。</div>' +
        '<div class="dm4-li"><b>中止条件</b> 月間解約率が 15% を超えるか、加入者 1 人あたりのコストが $40 を超えた場合。</div>' +
        '<div class="dm4-li"><b>あわせて</b> 案 C からアプリの小さな修正を 2 つ実施。</div>', { w: 400, cls: 'card purple hidden' }) +
      I('dm4-c-jr', 150, 70, '<div class="dm4-jh"><b>意思決定ジャーナル</b><small>Dana · パイロット前に記入</small></div>' +
        '<div class="dm4-jrow dm4-on"><i>決定</i><span>2 都市でボックスをパイロット、3 か月</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>選択肢</i><span>A · B · C · 何もしない</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>予想</i><span>月間解約率 10% 未満</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>確信度</i><span>65%</span></div>' +
        '<div class="dm4-jrow dm4-on"><i>振り返り日</i><span>3 か月目の末</span></div>', { w: 500, cls: 'dm4-journal hidden' }) +
      moral('dm4-c-moral', '良いプロセスは良い決定の可能性を高め、悪い結果も乗り越えられるものにする'),
    steps: [
      { line: scAt('# 戦略的な決定', '1. フレーム'), say: 'Leafline はどう成長するかを選ばなければなりません。最初のステップは<b>フレーム</b>づくりです。問い、誰が決めるか、いつまでに決めるか、何が対象外かを決めます。', run: function (a) {
        scView(a, 0, 'dm4-c-frame');
      }, wait: 4000 },
      { line: scAt('2. 選択肢', '- 1 つの案に早くから'), say: '誰かが 1 つの案に惚れ込む前に、<b>最低 3 つの選択肢</b>と、ベースラインとしての「何もしない」を出します。', run: function (a) {
        scOpts(a, -1);
        scView(a, 1, ids('dm4-c-o', 4).join(' '));
      }, wait: 3800 },
      { line: scAt('3. 基準'), say: '<b>基準と重みを先に</b>合意します。そうすれば、誰も自分の案に有利になるよう調整できません。', run: function (a) {
        scOpts(a, -1);
        scView(a, 2, ids('dm4-c-o', 4).join(' ') + ' dm4-c-crit');
      }, wait: 3800 },
      { line: scAt('4. 採点'), say: '各案を基準ごとに 1–5 で採点し、重みを掛けます。<b>トップは B で ' + SC_TOT[SC_BEST].toFixed(2) + '</b>、僅差で続く C は ' + SC_TOT[2].toFixed(2) + '.', run: function (a) {
        scMx(a, false);
        scView(a, 3, 'dm4-c-mx');
        a.later(900, function () { scMx(a, true); });
      }, wait: 4600 },
      { line: scAt('5. 確率'), say: '確率を加えます。<b>期待値</b>は B が ' + money(scEv(SC_EV[0][1])) + ', C ' + money(scEv(SC_EV[1][1])) + ' ですが、B は下振れも大きくなります。', run: function (a) {
        scView(a, 4, 'dm4-c-ev');
      }, wait: 4600 },
      { line: scAt('6. プレモーテム', '- 反対意見は'), say: '<b>プレモーテム</b>：B がすでに失敗したと想像し、その理由を挙げます。理由の 1 つ 1 つが安全策になります。', run: function (a) {
        scView(a, 5, 'dm4-c-pmh ' + ids('dm4-c-pm', 3).join(' '));
      }, wait: 4400 },
      { line: scAt('7. ドア', '- 撤退基準は事前に'), say: '全国展開は<b>一方通行のドア</b>です。3 か月のパイロットは<b>双方向のドア</b>です。撤退基準は後ではなく今決めます。', run: function (a) {
        scView(a, 6, 'dm4-c-doors');
      }, wait: 4400 },
      { line: scAt('8. 決定', '- 「反対してもコミット」'), say: 'Dana が<b>決定</b>し、撤退基準とともに理由を説明します。Sam は C を推しており、決定前にそう伝えましたが、今は<b>コミット</b>します。', run: function (a) {
        a.text('dm4-c-bs', 'C を推したし、ちゃんと聞いてもらえた。乗ります。パイロットを成功させよう。');
        mood(a, 'dm4-c-dana', 'hap'); mood(a, 'dm4-c-sam', null);
        scView(a, 7, 'dm4-c-dana dm4-c-sam dm4-c-msg dm4-c-bs');
      }, wait: 4600 },
      { line: scAt('9. ジャーナル'), say: '最後に、確信度と振り返り日を添えて<b>ジャーナルに記録</b>します。何が起きても、チームが学べるようにするためです。', run: function (a) {
        scView(a, 8, 'dm4-c-jr dm4-c-moral');
        a.add('dm4-c-s8', 'dm4-on');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'decision-journal': {
      facts: [
        ['意思決定ジャーナル', '結果が出る前に書く短い記録。選んだもの、選択肢、理由、予想される結果、確信度、自分の状態、振り返り日を書く'],
        ['後知恵バイアス', '結果が出た後、人は「最初からわかっていた」と思い込む。書いた記録がその処方箋になる'],
        ['結果論（resulting）', '決定を結果だけで評価すること。意思決定の戦略家 Annie Duke が広めた用語'],
        ['キャリブレーション', '表明した確信度と実際に当たる頻度がどれだけ一致しているか。Philip Tetlock などの予測研究で研究されている'],
        ['ブライアスコア（Brier score）', '(予測 − 結果)² の平均。結果は 1 か 0。0 が完璧で、常に 50% と言うと 0.25 になる']
      ],
      pitfalls: [
        '結果がわかってから記録を書くこと。それでは考えではなく後知恵を記録することになります。',
        '後で採点できない、あいまいな確信の言葉（「おそらく」「たぶん」）。',
        '何でも記録して習慣が続かなくなること。重要な決定だけに絞ります。',
        '失敗だけを振り返ること。運が良かった成功からも同じくらい学べます。'
      ],
      uses: [
        '採用：候補者が活躍すると予想する理由を書き、6 か月後に振り返る。',
        '製品リリースや実験：予想される指標の変化と確信度を記録する。',
        '転職などの個人的な選択を、1 年後に振り返る。'
      ],
      interview: [
        { q: 'あなたが承認したプロジェクトが失敗しました。悪い決定だったかどうかをどう見分けますか？', a: '結果とは切り離して、当時わかっていたことと妥当だったこと、つまり選択肢、情報、推論を見ます。推論が妥当で、失敗が予見できない出来事によるものなら不運です。既知のリスクを無視していたなら、悪い決定です。' },
        { q: '自分が自信過剰かどうかは、どうすればわかりますか？', a: '予測を確率付きで記録し、表明した確信度ごとにまとめて、実際に当たった頻度と比べます。90% と言った予測が 90% を大きく下回る割合でしか当たらないなら、自信過剰です。ブライアスコアで経時的に追跡できます。' }
      ]
    },

    'metric-traps': {
      facts: [
        ['グッドハートの法則', '経済学者 Charles Goodhart が 1975 年に指摘したこと。よく知られた「指標が目標になると…」という表現は人類学者 Marilyn Strathern によるもの'],
        ['キャンベルの法則', '社会科学における同様の考え方。数値が決定を左右するほど、その数値はゆがめられる'],
        ['生存者バイアス', 'ふるいを生き残った事例だけから結論を出すこと。Abraham Wald による第二次世界大戦の航空機分析が古典的な例'],
        ['シンプソンのパラドックス', 'どのグループでも成り立つ傾向が、グループを合わせると逆転すること。原因はグループの大きさの違い'],
        ['カウンター指標', '目標と、数値操作を明らかにする指標を組み合わせること（スピードと品質、量と満足度）']
      ],
      pitfalls: [
        'まずあらゆる数値を集め、それから都合のよいストーリーを探すこと。',
        '1 つの指標だけに報酬を与えること。人はそれを最適化し、多くの場合は悪意なく、目標を犠牲にしてしまいます。',
        '成功した企業、プロジェクト、人からだけ学ぶこと。',
        '背後にあるグループの構成比が違うのに、合計同士を比べること。',
        '小さなサンプルで見えた大きな変化を信じること。'
      ],
      uses: [
        '品質指標を組み合わせて、チームの KPI や OKR を設計する。',
        'A/B テストの結果をセグメント別（デバイス、国、新規ユーザーとリピーター）に読む。',
        '中止されたプロジェクトや公開されなかったプロジェクトも含めて事後検証（ポストモーテム）を行う。'
      ],
      interview: [
        { q: 'チームの目標が「クローズしたチケット数」です。何がまずくなり得て、あなたなら何を変えますか？', a: '解決せずに急いでクローズしたり、チケットを分割したり、難しいものを避けたりする可能性があります。再オープン率と顧客満足度を組み合わせ、チケットの一部をサンプルとして確認します。' },
        { q: 'テストのバリアントがどのセグメントでも勝っているのに、全体では負けています。どちらの結果を信じますか？', a: 'おそらくセグメント別の結果です。トラフィックの構成比の違いによるシンプソンのパラドックスです。構成比が同じになるよう割り当てを直してから、もう一度確認します。' }
      ]
    },

    'strategic-call': {
      facts: [
        ['フレーミング', '選択肢を見る前に、本当の問い、決定者、期限、対象外のものを明確にする'],
        ['選択肢', '本当の選択肢を最低 3 つと「何もしない」を用意する。2 択だけで決めると、より良い選択肢を見落としがち'],
        ['重み付きマトリクス', 'まず基準と重みに合意してから採点する。判断を構造化するもので、判断の代わりではない'],
        ['プレモーテム（Pre-mortem）', 'Gary Klein の手法。実行を決める前に、計画が失敗したと想像してその理由を説明する'],
        ['一方通行のドアと双方向のドア', '元に戻せない決定は時間をかけて慎重に。元に戻せる決定は素早く行い、パイロットで試せる'],
        ['反対してもコミットする（Disagree and commit）', '決定前には率直に議論し、決まったら全面的に支持する']
      ],
      pitfalls: [
        '先に選んでから、それを正当化する分析を組み立てること。',
        'スコアを見てから重みを変えること。',
        '期待値が良く見えるからと、下振れを無視すること。',
        '誰も聞きたがらない決定後にプレモーテムを行うこと。',
        'パイロットが苦戦してから撤退基準を決めること。'
      ],
      uses: [
        '成長への賭け、新市場、大型投資を選ぶ。',
        'ソフトウェアやツールを自作するか購入するかの決定。',
        'チームが後で支持し、他の人に説明しなければならないあらゆる決定。'
      ],
      interview: [
        { q: '大きな戦略的決定をどのように下すか、順を追って説明してください。', a: '問いと決定者を定め、「何もしない」を含む複数の選択肢を出し、重み付きの基準に合意して採点し、上位の案について期待値と下振れを確認し、プレモーテムを行い、可能ならパイロットで後戻りできる形にし、撤退基準を設定し、決定して理由を伝え、振り返りのために意思決定ジャーナルに記録します。' },
        { q: 'チームがあなたの決定に反対しています。どうしますか？', a: '決定前に反対意見がきちんと聞かれたこと、そして理由が明確であることを確かめます。決まったら「反対してもコミットする」ことを求め、見直しのきっかけになる基準を設定します。そうすれば、反対意見にも公正な戻り道ができます。' }
      ]
    }
  });
})();

/* AI Product Management track — Intermediate lessons (level 'mid'): metrics for AI features, feedback loops &
 * data flywheels, and build / buy / partner for models.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * All names and companies are fictional.
 * CSS: intermediate.css + shared pieces in core.css (every class and id prefixed apm-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(100 * n / d); };
  var fmt = function (n) { return n.toLocaleString('en-US'); };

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
  var ider = function (pre) {
    return function (s) { return String(s).trim().split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }).join(' '); };
  };
  var painter = function (Q, all) {
    var list = all.trim().split(/\s+/);
    return function (a, on) {
      var keep = {};
      on.trim().split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
      var off = list.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(Q(off.join(' ')));
      if (on.trim()) a.show(Q(on));
    };
  };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var li = function (html, cls) { return '<div class="apm-a-li ' + (cls || '') + '">' + html + '</div>'; };
  var bar = function (label, w, val, t) {
    return '<div class="apm-a-bar ' + (t || 'gray') + '"><span>' + label + '</span><em><i style="width:' + w + '%"></i></em><b>' + val + '</b></div>';
  };
  var card = function (id, x, y, w, t, h) { return I(id, x, y, '', { w: w, h: h, cls: 'card ' + (t || 'gray') + ' apm-a-side hidden' }); };
  var chips = function (Q, id, labels) {
    return I(Q(id), 30, 12, labels.map(function (l, k) { return '<span id="' + Q(id + k) + '" class="chip purple">' + l + '</span>'; }).join(''), { w: 640, cls: 'apm-a-row hidden' });
  };
  /* ---- a person (schematic) + speech bubble, used as the narrator in each lesson ---- */
  var FIG = '<svg class="apm-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="apm-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="apm-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="apm-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="apm-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="apm-a-mo apm-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="apm-a-mo apm-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="apm-a-mo apm-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var narrator = function (Q, name, role, t, bx, bw) {
    return I(Q('pm'), 706, 300, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'apm-a-fig ' + t + ' hidden' }) +
      I(Q('say'), bx, 326, '', { w: bw, cls: 'apm-a-bub ' + t + ' hidden' });
  };
  var pmSay = function (a, Q, txt) { a.text(Q('say'), txt); };
  var chipOn = function (a, Q, id, n, on) {
    range(n).forEach(function (k) { a.rm(Q(id + k), 'apm-a-on apm-a-dim'); a.add(Q(id + k), on.indexOf(k) >= 0 ? 'apm-a-on' : 'apm-a-dim'); });
  };

  var S = [];

  /* ======================= 4. Metrics for AI Features ======================= */
  var mtCode = [
    '# 3 つの層の指標',
    '- モデル：出力は正しいか？',
    '- ユーザー：人々は使い、使い続けるか？',
    '- ビジネス：目標を動かすか？',
    '',
    '# モデル品質（オフライン）',
    '- 適合率：フラグのうち正しかった割合',
    '- 再現率：実際のケースのうち見つけた割合',
    '- しきい値はエラーのコストで選ぶ',
    '',
    '# ユーザーシグナル（オンライン）',
    '- 採用率：使われた提案の割合',
    '- 編集率：どれだけ変更されたか',
    '- 上書き / 取り消し：無言の「ノー」',
    '',
    '# ビジネス成果',
    '- 例：チケットの解決時間',
    '',
    '# ガードレール（悪化させてはならない）',
    '- タスクあたりのコスト、p95 レイテンシ',
    '- 誤答の送信率'
  ];
  var mtAt = finder(mtCode, 'ai-metrics');
  var Mq = ider('apm-a-m-');
  /* "urgent" flag on 1,000 tickets, 100 truly urgent, at two thresholds */
  var MT_N = 1000, MT_POS = 100;
  var MT_TH = [{ t: 0.5, tp: 80, fp: 40 }, { t: 0.8, tp: 60, fp: 10 }];
  var MT_FP = 1, MT_FN = 20;   /* $ per false alarm / per missed urgent ticket */
  MT_TH.forEach(function (h) {
    h.fn = MT_POS - h.tp; h.tn = MT_N - MT_POS - h.fp;
    h.p = pct(h.tp, h.tp + h.fp); h.r = pct(h.tp, MT_POS);
    h.cost = h.fp * MT_FP + h.fn * MT_FN;
  });
  if (MT_TH.map(function (h) { return h.p + '/' + h.r + '/' + h.cost; }).join() !== '67/80/440,86/60/810') throw new Error('ai-metrics: threshold data');
  /* reply suggestions shown to agents in one week */
  var MT_SHOWN = 1000, MT_USED = 640, MT_ASIS = 480, MT_EDIT = MT_USED - MT_ASIS;
  var MT_ACC = pct(MT_USED, MT_SHOWN), MT_EDR = pct(MT_EDIT, MT_USED);
  var MT_UNFLAG = 30, MT_FLAGS = MT_TH[0].tp + MT_TH[0].fp;
  if (MT_ACC !== 64 || MT_EDR !== 25 || pct(MT_UNFLAG, MT_FLAGS) !== 25) throw new Error('ai-metrics: user data');
  /* business: minutes to resolve, before / after */
  var MT_BIZ = [9.0, 7.2], MT_DROP = Math.round(100 * (MT_BIZ[0] - MT_BIZ[1]) / MT_BIZ[0]);
  if (MT_DROP !== 20) throw new Error('ai-metrics: business data');
  /* guardrails: [name, value, limit, unit, scale max] */
  var MT_G = [['チケットあたりのコスト', 0.04, 0.05, '$', 0.08], ['p95 レイテンシ', 2.4, 2.0, 's', 3.2], ['誤答の送信率', 0.3, 0.5, '%', 0.8]];
  var MT_OK = MT_G.map(function (g) { return g[1] <= g[2]; });
  if (MT_OK.join() !== 'true,false,true') throw new Error('ai-metrics: guardrail data');
  var mtUnit = function (g, v) { return g[3] === '$' ? '$' + v.toFixed(2) : v.toFixed(1) + g[3]; };
  var MT_LAYERS = ['モデル', 'ユーザー', 'ビジネス', 'ガードレール'];
  var mtCm = function (h) {
    return '<div class="hd">しきい値 ' + h.t + ' · ' + MT_POS + ' 件が緊急 / 全 ' + fmt(MT_N) + '</div><div class="apm-a-cm">' +
      '<span class="apm-a-ch"></span><span class="apm-a-ch">フラグあり</span><span class="apm-a-ch">フラグなし</span>' +
      '<span class="apm-a-cl">実際に緊急</span><span class="apm-a-cc green"><b>' + h.tp + '</b><small>捕捉</small></span><span class="apm-a-cc red"><b>' + h.fn + '</b><small>見逃し</small></span>' +
      '<span class="apm-a-cl">緊急でない</span><span class="apm-a-cc amber"><b>' + h.fp + '</b><small>誤報</small></span><span class="apm-a-cc gray"><b>' + h.tn + '</b><small>正しく静観</small></span></div>' +
      '<div class="apm-a-pr"><div class="blue"><b>' + h.p + '%</b><small>適合率 ' + h.tp + '/' + (h.tp + h.fp) + '</small></div><div class="purple"><b>' + h.r + '%</b><small>再現率 ' + h.tp + '/' + MT_POS + '</small></div></div>';
  };
  var mtPaint = painter(Mq, 'title l0 l1 l2 l3 chips cm side moral pm say');
  var MT_V = 'chips cm side';
  var mtSide = function (a, html, t) { a.text(Mq('side'), html); tone(a, Mq('side'), t); };
  S.push({
    level: 'mid', id: 'ai-metrics', title: 'AI 機能の評価指標', pillar: '評価指標', file: 'ai-metrics.md',
    tag: '<b>モデル</b>、<b>ユーザー</b>、<b>ビジネス</b>を計測し、ガードレールは決して破らないようにします。',
    code: mtCode.join('\n'),
    html: I(Mq('title'), 30, 12, 'Kumo Help Assist · 緊急チケットにフラグを立て、返信を提案', { w: 620, cls: 'apm-a-strip purple hidden' }) +
      I(Mq('l2'), 160, 70, 'ビジネス<small>目標を動かすか？（解決時間）</small>', { w: 300, h: 76, cls: 'apm-a-layer green hidden' }) +
      I(Mq('l1'), 110, 156, 'ユーザー<small>人々は使い、使い続けるか？</small>', { w: 400, h: 76, cls: 'apm-a-layer blue hidden' }) +
      I(Mq('l0'), 60, 242, 'モデル<small>出力は正しいか？</small>', { w: 500, h: 76, cls: 'apm-a-layer purple hidden' }) +
      I(Mq('l3'), 590, 70, 'ガードレール<small>コスト · 速度 · 害。悪化させてはならない</small>', { w: 180, h: 216, cls: 'apm-a-layer red apm-a-guard hidden' }) +
      chips(Mq, 'chips', MT_LAYERS) +
      I(Mq('cm'), 30, 60, '', { w: 360, cls: 'card gray hidden' }) +
      card(Mq('side'), 410, 60, 360, 'gray') +
      narrator(Mq, 'Priya', 'AI PM', 'blue', 410, 280) +
      moral(Mq('moral'), '良いモデル + 満足したユーザー + 良くなったビジネス。すべてガードレールの内側で'),
    steps: [
      { line: mtAt('# 3 つの層', '- モデル：', '- ユーザー：', '- ビジネス：'), say: '数字 1 つでは決して足りません。AI 機能には<b>3 つの層</b>の指標と、そのすべてを囲むガードレールが必要です。', run: function (a) {
        pmSay(a, Mq, 'Assist が機能していると証明できる数字はどれ？'); mtPaint(a, 'title' + ' pm say');
        ['l0', 'l1', 'l2', 'l3'].forEach(function (k, i) { a.later(200 + i * 400, function () { a.show(Mq(k)); }); });
      }, wait: 3600 },
      { line: mtAt('- 適合率', '- 再現率'), say: 'モデル層（オフライン）。しきい値 0.5 で、フラグが捕捉した緊急チケットは ' + MT_TH[0].tp + ' / ' + MT_POS + ' 件：<b>再現率 ' + MT_TH[0].r + '%</b>、<b>適合率 ' + MT_TH[0].p + '%</b>.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0]);
        a.text(Mq('cm'), mtCm(MT_TH[0])); tone(a, Mq('cm'), 'purple');
        mtSide(a, '<div class="hd">2 つの問い</div>' + li('<b>適合率：</b>フラグを立てたとき、それは正しいか？') + li('<b>再現率：</b>実際の緊急チケットのうち、いくつ見つけたか？') +
          li('このレッスンは PM として指標を<b>選ぶ</b>ことがテーマです。テストセットの作り方は AI 評価とレッドチーミングのトラックで扱います。', 'apm-a-hi'), 'purple');
        pmSay(a, Mq, 'まだ緊急チケットの 5 件に 1 件を見逃している。'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('- 適合率', '- 再現率'), say: 'しきい値を 0.8 に上げると、誤報は減ります（適合率 ' + MT_TH[1].p + '%）が、見逃しが増えます（再現率 ' + MT_TH[1].r + '%）。どのしきい値も<b>トレードオフ</b>です。', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0]);
        a.text(Mq('cm'), mtCm(MT_TH[1])); tone(a, Mq('cm'), 'purple');
        mtSide(a, '<div class="hd">同じモデル、2 つのしきい値</div><table class="apm-a-tbl"><tr><th>しきい値</th><th class="apm-a-n">適合率</th><th class="apm-a-n">再現率</th><th class="apm-a-n">見逃し</th></tr>' +
          MT_TH.map(function (h) { return '<tr><td>' + h.t + '</td><td class="apm-a-n">' + h.p + '%</td><td class="apm-a-n">' + h.r + '%</td><td class="apm-a-n">' + h.fn + '</td></tr>'; }).join('') + '</table>' +
          li('どちらが良いか？ 正解率だけでは決まりません。決めるのは<b>コスト</b>です。', 'apm-a-hi'), 'purple');
        pmSay(a, Mq, '誤報は減る。でも見逃しは 2 倍。'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('- しきい値'), say: '誤報 1 件のコストは $' + MT_FP + '、緊急チケットの見逃しは $' + MT_FN + '。しきい値 0.5 では <b>$' + MT_TH[0].cost + '</b>、0.8 では $' + MT_TH[1].cost + ' → 0.5 を維持します。', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0]);
        a.text(Mq('cm'), mtCm(MT_TH[0])); tone(a, Mq('cm'), 'green');
        var mx = Math.max(MT_TH[0].cost, MT_TH[1].cost);
        mtSide(a, '<div class="hd">エラーのコスト（ ' + fmt(MT_N) + ' 件）</div>' +
          MT_TH.map(function (h, k) {
            return '<div class="apm-a-cap">しきい値 ' + h.t + ': ' + h.fp + ' × $' + MT_FP + ' + ' + h.fn + ' × $' + MT_FN + '</div>' + bar('合計', pct(h.cost, mx), '$' + h.cost, k === 0 ? 'green' : 'red');
          }).join('') + li('見た目の良い数字ではなく、<b>総コストが最も低い</b>しきい値を選びます。', 'apm-a-hi'), 'green');
        pmSay(a, Mq, '見逃しは 20 倍高くつく。0.5 のままにしよう。'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4400 },
      { line: mtAt('# ユーザーシグナル', '- 採用率'), say: 'ユーザー層（オンライン）。返信の提案 ' + fmt(MT_SHOWN) + ' 件のうち、担当者が使ったのは ' + MT_USED + ': <b>' + MT_ACC + '% の採用率</b>。', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [1]);
        a.text(Mq('cm'), '<div class="hd">返信の提案 · 1 週間</div>' + bar('表示', 100, fmt(MT_SHOWN), 'gray') + bar('使用', pct(MT_USED, MT_SHOWN), MT_USED, 'blue') +
          bar('そのまま使用', pct(MT_ASIS, MT_SHOWN), MT_ASIS, 'green') + bar('編集して使用', pct(MT_EDIT, MT_SHOWN), MT_EDIT, 'amber') + bar('無視', pct(MT_SHOWN - MT_USED, MT_SHOWN), MT_SHOWN - MT_USED, 'red'));
        tone(a, Mq('cm'), 'blue');
        mtSide(a, '<div class="hd">採用率</div>' + li('<b>' + MT_ACC + '%</b> の提案が使われた') + li('オフラインの「正しい」≠ オンラインの「役に立つ」：正しい答えでも口調が合わなければ無視される') +
          li('セグメント別に見る：新人とベテランの担当者、話題、言語', 'apm-a-hi'), 'blue');
        pmSay(a, Mq, '64% が使われた。好調な出だし。でも、どう使われた？'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('- 編集率', '- 上書き'), say: '編集と上書きは無言の投票です。 ' + MT_EDR + '% の使用済み返信が編集され、担当者は緊急フラグ ' + MT_UNFLAG + ' / ' + MT_FLAGS + ' 件を外しました。', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [1]);
        a.text(Mq('cm'), '<div class="hd">無言のシグナル</div>' + bar('編集率', MT_EDR, MT_EDR + '%', 'amber') + '<div class="apm-a-cap">' + MT_EDIT + ' / ' + MT_USED + ' 件の使用済み返信が変更</div>' +
          bar('外されたフラグ', pct(MT_UNFLAG, MT_FLAGS), pct(MT_UNFLAG, MT_FLAGS) + '%', 'red') + '<div class="apm-a-cap">' + MT_UNFLAG + ' / ' + MT_FLAGS + ' 件の緊急フラグを担当者が取り消し</div>');
        tone(a, Mq('cm'), 'amber');
        mtSide(a, '<div class="hd">注意して読む</div>' + li('オフライン： ' + MT_TH[0].fp + ' / ' + MT_FLAGS + ' 件のフラグが誤報') + li('オンライン：担当者が外したのは ' + MT_UNFLAG + ' 件 → 大半は見抜くが、<b>すべてではない</b>') +
          li('大幅な編集 = 弱い下書き。編集したかどうかだけでなく、<b>どれだけ</b>変更したかを追跡します。', 'apm-a-hi'), 'amber');
        pmSay(a, Mq, '担当者は誤ったフラグの大半を見抜く。でも全部ではない。'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4400 },
      { line: mtAt('# ビジネス成果', '- 例：チケット'), say: 'ビジネス層：目標は解決の迅速化でした。解決時間（分）は ' + MT_BIZ[0].toFixed(1) + ' → ' + MT_BIZ[1].toFixed(1) + ' 分に短縮、<b>−' + MT_DROP + '%</b>.', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [2]);
        a.text(Mq('cm'), '<div class="hd">チケットの解決時間（分）</div><div class="apm-a-vs"><div class="gray"><b>' + MT_BIZ[0].toFixed(1) + '</b><small>Assist 導入前</small></div>' +
          '<div class="green"><b>' + MT_BIZ[1].toFixed(1) + '</b><small>Assist 導入後</small></div></div>' + li('<b>−' + MT_DROP + '%</b>。導入前後の比較だけでなく、対照群と比較', 'apm-a-yes'));
        tone(a, Mq('cm'), 'green');
        mtSide(a, '<div class="hd">この層が重要な理由</div>' + li('誰も使わない優れたモデル = 価値なし') + li('採用率は高いがチケット処理が遅くなる = 価値なし') +
          li('ビジネス指標は作る<b>前に</b>合意する。それがこの機能の存在理由', 'apm-a-hi'), 'green');
        pmSay(a, Mq, 'これがリーダーの気にする数字。'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4200 },
      { line: mtAt('# ガードレール', '- タスクあたりのコスト', '- 誤答の送信'), say: 'ガードレールは<b>悪化させてはなりません</b>。コストと誤答の送信率は問題ありませんが、p95 レイテンシは ' + MT_G[1][1] + ' 秒で、上限 ' + MT_G[1][2].toFixed(1) + ' 秒を超えています。', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [3]);
        a.text(Mq('cm'), '<div class="hd">ガードレール · バー = 値、破線 = 上限</div>' + MT_G.map(function (g, k) {
          return '<div class="apm-a-gauge ' + (MT_OK[k] ? 'green' : 'red') + '" style="grid-template-columns:96px 1fr 64px"><span>' + g[0] + '</span><em><i style="width:' + pct(g[1], g[4]) + '%"></i><u style="left:' + pct(g[2], g[4]) + '%"></u></em><b>' + mtUnit(g, g[1]) + '</b></div>';
        }).join(''));
        tone(a, Mq('cm'), 'red');
        mtSide(a, '<div class="hd">ガードレールの確認</div>' + MT_G.map(function (g, k) {
          return li((MT_OK[k] ? '✓ ' : '✗ ') + g[0] + ': ' + mtUnit(g, g[1]) + ' （上限 ' + mtUnit(g, g[2]) + ')', MT_OK[k] ? 'apm-a-yes' : 'apm-a-no');
        }).join('') + li('ガードレールが 1 つでも不合格なら、展開の拡大は止める', 'apm-a-hi'), 'red');
        pmSay(a, Mq, 'レイテンシが不合格。全員向けにはまだ早い。'); mtPaint(a, MT_V + ' pm say');
      }, wait: 4400 },
      { line: mtAt('# 3 つの層', '# ガードレール'), say: 'スコアカード：モデル、ユーザー、ビジネスは良好です。全チームに展開する<b>前に</b>レイテンシを直します。', run: function (a) {
        chipOn(a, Mq, 'chips', 4, [0, 1, 2, 3]);
        var rows = [['モデル', '再現率 ' + MT_TH[0].r + '%（しきい値 0.5）、エラーコストが最小', 'green', 'ok'], ['ユーザー', MT_ACC + '% の採用率、 ' + MT_EDR + '% が編集', 'green', 'ok'],
          ['ビジネス', '−' + MT_DROP + '%（解決時間）', 'green', 'ok'], ['ガードレール', 'p95 レイテンシ ' + MT_G[1][1] + ' s > ' + MT_G[1][2].toFixed(1) + ' s', 'red', '要修正']];
        a.text(Mq('cm'), '<div class="hd">AI 機能のスコアカード</div><div class="apm-a-score">' + rows.map(function (r) {
          return '<span>' + r[0] + '</span><em>' + r[1] + '</em><b class="' + r[2] + '">' + r[3] + '</b>';
        }).join('') + '</div>');
        tone(a, Mq('cm'), 'gray');
        mtSide(a, '<div class="hd">判断</div>' + li('パイロットは継続', 'apm-a-yes') + li('レイテンシを修正（返信のストリーミング、下書きには小さいモデル）') + li('すべてのガードレールを再確認してから、展開を拡大', 'apm-a-hi'), 'blue');
        pmSay(a, Mq, 'まずレイテンシを直して、それから展開。'); mtPaint(a, MT_V + ' moral' + ' pm say');
      }, wait: 4400 }
    ]
  });

  /* ======================= 5. Feedback Loops & Data Flywheels ======================= */
  var dfCode = [
    '# フライホイール',
    '- 人々が機能を使う',
    '- その行動がシグナルになる',
    '- シグナルがモデルを改善する',
    '- より良い製品がさらに使われる',
    '',
    '# 明示的シグナルと暗黙的シグナル',
    '- 明示的：高評価・低評価、評価、修正',
    '- 暗黙的：採用、編集、取り消し、無視',
    '- 明示的なものは明確だが、まれ',
    '',
    '# 記録の設計',
    '- 入力、出力、操作、バージョンを記録',
    '- 同意とオプトアウトを尊重する',
    '',
    '# ループはうまくいかないこともある',
    '- 見せたものについてしか学べない',
    '- 人気のものがさらに人気になる',
    '- 悪いラベルは悪い癖を教える',
    '',
    '# 健全に保つ',
    '- 少し探索し、ラベルのサンプルを確認する'
  ];
  var dfAt = finder(dfCode, 'data-flywheel');
  var Dq = ider('apm-a-d-');
  var DF_NODES = [['n0', 320, 46, '人々が使う', 'Kumo Help Assist', 'blue'], ['n1', 570, 168, 'シグナル', '採用 · 編集 · 取り消し', 'amber'],
    ['n2', 320, 290, 'より良いモデル', '再学習、再テスト', 'purple'], ['n3', 70, 168, 'より良い製品', '→ さらに使われる', 'green']];
  /* months: cumulative labels and quality on the team's test set */
  var DF_M = [['Jan', 0, 74], ['Feb', 6000, 79], ['Mar', 12000, 83], ['Apr', 18000, 85]];
  var DF_GAIN = DF_M.slice(1).map(function (m, k) { return m[2] - DF_M[k][2]; });
  if (DF_GAIN.join() !== '5,4,2') throw new Error('data-flywheel: month data');
  /* signals per 10,000 sessions */
  var DF_SESS = 10000, DF_EXP = 0.02, DF_IMP = 0.6, DF_OPT = 0.1;
  var DF_NE = Math.round(DF_SESS * DF_EXP), DF_NI = Math.round(DF_SESS * DF_IMP), DF_USE = Math.round(DF_NI * (1 - DF_OPT));
  if (DF_NE !== 200 || DF_NI !== 6000 || DF_USE !== 5400) throw new Error('data-flywheel: signal data');
  /* reply templates: [name, shown, clicks] before exploring; after exploring D and E get some slots */
  var DF_T = [['A', 400, 120], ['B', 300, 60], ['C', 300, 45], ['D', 0, 0], ['E', 0, 0]];
  var DF_X = [['A', 360, 108], ['B', 270, 54], ['C', 270, 41], ['D', 50, 20], ['E', 50, 5]];
  var ctr = function (t) { return t[1] ? pct(t[2], t[1]) : null; };
  if (DF_T.map(ctr).join() !== '30,20,15,,' || DF_X.map(ctr).join() !== '30,20,15,40,10' ||
    sum(DF_T.map(function (t) { return t[1]; })) !== 1000 || sum(DF_X.map(function (t) { return t[1]; })) !== 1000) throw new Error('data-flywheel: template data');
  var DF_SHARE = [40, 55, 70];   /* share of clicks on template A over three retrains with no exploration */
  /* label check: 200 sampled corrections, 18 wrong (positions spread by a fixed step) */
  var DF_SAMPLE = 200, DF_BAD = 18, DF_BADSET = {};
  range(DF_BAD).forEach(function (k) { DF_BADSET[(k * 11 + 7) % DF_SAMPLE] = 1; });
  if (Object.keys(DF_BADSET).length !== DF_BAD || pct(DF_BAD, DF_SAMPLE) !== 9) throw new Error('data-flywheel: label sample');
  var dfChart = function () {
    var X = function (k) { return 70 + k * 110; }, Y = function (v) { return 200 - (v - 70) * 10; };
    return '<div class="hd">集めたラベル数 → テストセットでの品質</div><svg width="440" height="230" viewBox="0 0 440 230">' +
      '<line class="apm-a-ax" x1="40" y1="205" x2="430" y2="205"/><line class="apm-a-ax" x1="40" y1="20" x2="40" y2="205"/>' +
      '<polyline class="apm-a-ln" points="' + DF_M.map(function (m, k) { return X(k) + ',' + Y(m[2]); }).join(' ') + '"/>' +
      DF_M.map(function (m, k) {
        return '<circle class="apm-a-dot" cx="' + X(k) + '" cy="' + Y(m[2]) + '" r="5"/><text class="apm-a-v" x="' + (X(k) - 9) + '" y="' + (Y(m[2]) - 11) + '">' + m[2] + '%</text>' +
          '<text x="' + (X(k) - 12) + '" y="222">' + m[0] + ' · ' + (m[1] / 1000) + 'k</text>';
      }).join('') + '</svg>';
  };
  var dfTpl = function (rows, title, note) {
    return '<div class="hd">' + title + '</div><table class="apm-a-tbl"><tr><th>テンプレート</th><th class="apm-a-n">表示</th><th class="apm-a-n">クリック</th><th class="apm-a-n">クリック率</th></tr>' +
      rows.map(function (t, k) {
        var c = ctr(t);
        return '<tr class="' + (k === 3 && c !== null ? 'apm-a-hi' : '') + '"><td>' + t[0] + '</td><td class="apm-a-n">' + t[1] + '</td><td class="apm-a-n">' + t[2] + '</td><td class="apm-a-n">' + (c === null ? '未表示' : c + '%') + '</td></tr>';
      }).join('') + '</table>' + (note || '');
  };
  var dfWires = function (a, n) { range(4).forEach(function (k) { if (k < n) a.draw(Dq('w' + k)); else a.rm(Dq('w' + k), 'drawn'); }); };
  var dfNode = function (a, on) { DF_NODES.forEach(function (d, k) { if (k === on) a.add(Dq(d[0]), 'apm-a-on'); else a.rm(Dq(d[0]), 'apm-a-on'); }); };
  var DF_WHEEL = 'n0 n1 n2 n3 hub';
  var dfPaint = painter(Dq, DF_WHEEL + ' chips main side moral pm say');
  var DF_V = 'chips main side';
  var dfBox = function (a, main, side, t1, t2) { a.text(Dq('main'), main); tone(a, Dq('main'), t1); a.text(Dq('side'), side); tone(a, Dq('side'), t2); };
  var DF_CH = ['回転', 'シグナル', '記録', 'リスク', '健全'];
  S.push({
    level: 'mid', id: 'data-flywheel', title: 'フィードバックループとデータフライホイール', pillar: 'データ', file: 'data-flywheel.md',
    tag: '利用がシグナルを生み、シグナルがモデルを改善します。ただし、うまく記録し、<b>偏ったループ</b>に注意することが条件です。',
    code: dfCode.join('\n'),
    html: svg(wire(Dq('w0'), 'M 462 86 Q 600 96 640 162') + wire(Dq('w1'), 'M 640 232 Q 600 310 462 326') +
      wire(Dq('w2'), 'M 318 326 Q 180 310 140 236') + wire(Dq('w3'), 'M 140 162 Q 180 96 318 84')) +
      DF_NODES.map(function (d) { return I(Dq(d[0]), d[1], d[2], d[3] + '<small>' + d[4] + '</small>', { w: 160, h: 66, cls: 'apm-a-node ' + d[5] + ' hidden' }); }).join('') +
      I(Dq('hub'), 300, 180, '1 周ごとに<br>次の 1 周が楽になる', { w: 200, cls: 'apm-a-hub hidden' }) +
      chips(Dq, 'chips', DF_CH) +
      I(Dq('main'), 30, 60, '', { w: 470, cls: 'card gray apm-a-chart hidden' }) +
      card(Dq('side'), 520, 60, 250, 'gray') +
      narrator(Dq, 'Ana', 'ML エンジニア', 'purple', 510, 186) +
      moral(Dq('moral'), 'フライホイールは良いシグナルで回る。うまく記録し、探索を続けよう'),
    steps: [
      { line: dfAt('# フライホイール', '- 人々が', '- その行動', '- シグナルがモデル', '- より良い製品'), say: '<b>データフライホイール</b>：人々が機能を使い、その行動がシグナルになり、シグナルがモデルを改善し、より良い製品がさらに使われます。', run: function (a) {
        dfWires(a, 0); dfNode(a, -1);
        dfPaint(a, DF_WHEEL);
        range(4).forEach(function (k) { a.later(300 + k * 500, function () { dfNode(a, k); dfWires(a, k + 1); }); });
        a.later(300 + 4 * 500, function () { dfNode(a, -1); });
      }, wait: 4200 },
      { line: dfAt('- シグナルがモデル'), say: 'ラベルが 1 か月分増えるごとに品質が上がります： ' + DF_M[0][2] + '% → ' + DF_M[DF_M.length - 1][2] + '%。伸びは縮小していくので、フライホイールだけでは戦略になりません。', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [0]);
        dfBox(a, dfChart(), '<div class="hd">曲線が示すこと</div>' + li(fmt(DF_M[3][1]) + ' 件の実利用ラベル') + li('伸び：+' + DF_GAIN.join(', +') + ' ポイント') +
          li('収穫逓減：量を増やすだけでなく、新しい<b>種類</b>のデータを加える', 'apm-a-hi'), 'blue', 'purple');
        pmSay(a, Dq, 'ラベルは増えても、伸びは小さくなる。'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- 明示的：', '- 暗黙的：', '- 明示的なもの'), say: 'セッション ' + fmt(DF_SESS) + ' 件のうち、高評価・低評価を付けるのは ' + DF_NE + ' 件だけですが、 ' + fmt(DF_NI) + ' 件は<b>暗黙的な</b>シグナルを残します。', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [1]);
        dfBox(a, '<div class="hd">シグナル数 / ' + fmt(DF_SESS) + ' sessions</div><div style="--lw:210px">' +
          bar('明示的 · 高評価・低評価、評価', DF_EXP * 100, fmt(DF_NE), 'purple') + bar('暗黙的 · 採用、編集、取り消し', DF_IMP * 100, fmt(DF_NI), 'amber') + '</div>' +
          li('暗黙的シグナルの方が <b>' + DF_NI / DF_NE + '×</b> 多い', 'apm-a-hi'),
          '<div class="hd">トレードオフ</div>' + li('<b>明示的：</b>意味は明確だが、まれで、強い感情に偏る') + li('<b>暗黙的：</b>大量にあるがノイズが多い。編集は誤りではなく好みの問題かもしれない'), 'amber', 'gray');
        pmSay(a, Dq, '高評価・低評価はまれ。編集はどこにでもある。'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- 入力、出力', '- 同意'), say: '記録を設計します。入力、出力、ユーザーの操作、<b>モデルのバージョン</b>を記録します。対象は許可した人だけです。', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [2]);
        dfBox(a, '<div class="hd">フィードバックイベントの例</div><div class="apm-a-log">' +
          '<i>event:</i> <b>reply_edited</b><br><i>ticket:</i> T-20931（ID のみ、氏名なし）<br><i>suggested:</i> 「申し訳ありません。返金を手配しました。」<br>' +
          '<i>sent:</i> 「申し訳ありません。¥2,400 の返金を手配しました。」<br><i>model:</i> <b>reply-v7</b> · <i>prompt:</i> p12<br><i>time:</i> 2026-11-04 10:12</div>',
          '<div class="hd">同意</div>' + li('<span class="apm-a-tog"></span>Assist の改善に協力する') + li(pct(DF_OPT * DF_NI, DF_NI) + '% のユーザーがオプトアウト') +
          li(fmt(DF_NI) + ' → <b>' + fmt(DF_USE) + '</b> 件の使えるシグナル', 'apm-a-hi'), 'purple', 'green');
        pmSay(a, Dq, 'バージョンがなければ比較できない。'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4400 },
      { line: dfAt('- 見せたもの'), say: 'ループは誤解を招くことがあります。ボットはテンプレート A〜C しか表示しないので、D と E は<b>一度も</b>クリックされず、モデルはそれらを悪いと「学習」してしまいます。', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [3]);
        dfBox(a, dfTpl(DF_T, '返信テンプレートの提案 · 先週'), '<div class="hd">フィードバックバイアス</div>' + li('表示されない → クリックされない → データがない') +
          li('「クリックされない」≠「悪い」', 'apm-a-no') + li('学べるのは、見せると<b>選んだ</b>ものについてだけ', 'apm-a-hi'), 'red', 'red');
        pmSay(a, Dq, 'D と E にはチャンスすらなかった。'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- 人気の'), say: 'そのクリックで再学習すると、A はさらに多く表示されます。クリックのシェアは ' + DF_SHARE.join('% → ') + '% と増加。人気のものがさらに人気になります。', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [3]);
        dfBox(a, '<div class="hd">テンプレート A のクリックシェア</div><div style="--lw:120px">' +
          DF_SHARE.map(function (v, k) { return bar('再学習 ' + (k + 1), v, v + '%', k === DF_SHARE.length - 1 ? 'red' : 'amber'); }).join('') + '</div>' +
          li('ループが自分自身の選択で学習している', 'apm-a-no'), '<div class="hd">よく見られる場所</div>' + li('レコメンド、検索ランキング、フィード') + li('返信やテンプレートの提案') + li('少数の選択肢を見せるあらゆるシステム'), 'amber', 'gray');
        pmSay(a, Dq, 'A が勝つのは、表示し続けているから。'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4200 },
      { line: dfAt('- 悪いラベル'), say: 'すべてのシグナルが良いラベルとは限りません。担当者の修正 ' + DF_SAMPLE + ' 件のサンプルでは、<b>' + DF_BAD + '</b> 件の修正自体が誤りでした（' + pct(DF_BAD, DF_SAMPLE) + '%).', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [3]);
        dfBox(a, '<div class="hd">修正のサンプル ' + DF_SAMPLE + ' 件 · 赤 = 誤り</div><div class="apm-a-dots">' +
          range(DF_SAMPLE).map(function (k) { return '<i' + (DF_BADSET[k] ? ' class="apm-a-bad"' : '') + '></i>'; }).join('') + '</div>' +
          li(DF_BAD + ' / ' + DF_SAMPLE + ' = <b>' + pct(DF_BAD, DF_SAMPLE) + '%</b> のラベルノイズ：急いだ編集、コピー＆ペースト、新しいスタッフ', 'apm-a-no'),
          '<div class="hd">学習の前に直す</div>' + li('サイクルごとにランダムなサンプルをレビュー') + li('ノイズの多いソースは除外するか重みを下げる') + li('短いラベル付けガイドを書く', 'apm-a-hi'), 'red', 'amber');
        pmSay(a, Dq, 'ラベルの 9% が間違っている！'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4400 },
      { line: dfAt('- 少し探索'), say: '健全に保つために、枠の 10% を<b>探索</b>に回します。意外にも、テンプレート D のクリック率が全体で最高でした。', run: function (a) {
        dfWires(a, 0); chipOn(a, Dq, 'chips', 5, [4]);
        dfBox(a, dfTpl(DF_X, '同じ週、枠の 10% で D と E を探索'), '<div class="hd">探索は報われる</div>' + li('D: ' + ctr(DF_X[3]) + '% のクリック率。全体で最高', 'apm-a-yes') +
          li('E: ' + ctr(DF_X[4]) + '%。弱いと<b>わかった</b>') + li('小さなコスト：検証の少ない提案がいくつか出る', 'apm-a-hi'), 'green', 'green');
        pmSay(a, Dq, 'D がずっと最高だった。'); dfPaint(a, DF_V + ' pm say');
      }, wait: 4400 },
      { line: dfAt('# 健全に保つ', '- 少し探索'), say: '健全なフライホイール：良い記録、同意、探索、ラベルの確認。そうすれば本当に 1 周ごとに良くなります。', run: function (a) {
        dfWires(a, 4); dfNode(a, -1);
        dfPaint(a, DF_WHEEL + ' moral');
        range(4).forEach(function (k) { a.later(200 + k * 400, function () { dfNode(a, k); }); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 6. Build, Buy or Partner ======================= */
  var bbCode = [
    '# 3 つの道：モデルをどう用意するか',
    '- 購入：既製の AI 製品やモデル API',
    '- パートナー：専門企業と一緒に作る',
    '- 構築：自社モデルやオープンモデルをホストする',
    '',
    '# まず：この AI は自社の強みか？',
    '- 勝ち方の中核 → 構築寄り',
    '- 誰にとっても同じ → 購入',
    '',
    '# 選択肢を採点する',
    '- 重要な項目に重みを付け、1〜5 で採点',
    '',
    '# コストは利用量で変わる',
    '- API：呼び出しごとに課金、始めるのは安い',
    '- セルフホスト：固定費、1 回あたりは安い',
    '- 分岐点となる利用量を見つける',
    '',
    '# すべてのベンダーに聞く',
    '- 自社データが学習に使われるか？',
    '- モデルのバージョンを固定できるか？',
    '',
    '# 撤退の計画を立てる',
    '- アプリとモデルの間に薄い層を置く',
    '- 自社のテストセットでモデルを比較する'
  ];
  var bbAt = finder(bbCode, 'build-buy');
  var Bq = ider('apm-a-b-');
  var BB_PATHS = [
    ['購入', 'blue', ['モデル API または既製品', '数週間で稼働', 'コントロールは最小']],
    ['パートナー', 'amber', ['専門企業が一緒に作る', '2〜4 か月で稼働', 'ノウハウを共有']],
    ['構築', 'purple', ['自社モデルまたはオープンモデルをセルフホスト', '6 か月以上で稼働', 'コントロールは最大、作業も最大']]
  ];
  /* weighted scorecard: [criterion, weight, buy, partner, build] */
  var BB_SC = [
    ['ローンチまでの速さ', 0.25, 5, 3, 1],
    ['自社規模でのコスト', 0.20, 3, 3, 4],
    ['コントロールと品質', 0.20, 2, 4, 5],
    ['データプライバシー', 0.20, 3, 4, 5],
    ['社内にあるスキル', 0.15, 5, 4, 1]
  ];
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var BB_TOT = [2, 3, 4].map(function (c) { return r2(sum(BB_SC.map(function (r) { return r[1] * r[c]; }))); });
  if (r2(sum(BB_SC.map(function (r) { return r[1]; }))) !== 1 || BB_TOT.join() !== '3.6,3.55,3.2') throw new Error('build-buy: scorecard data');
  /* monthly cost: API per call vs self-host fixed + per call */
  var BB_API = 0.002, BB_FIX = 6000, BB_SELF = 0.0002;
  var bbApi = function (n) { return BB_API * n; }, bbSelf = function (n) { return BB_FIX + BB_SELF * n; };
  var BB_X = Math.round(BB_FIX / (BB_API - BB_SELF));
  var BB_NOW = 1.2e6, BB_NEXT = 5e6;
  if (BB_X !== 3333333 || Math.round(bbApi(BB_NOW)) !== 2400 || Math.round(bbSelf(BB_NOW)) !== 6240 ||
    Math.round(bbApi(BB_NEXT)) !== 10000 || Math.round(bbSelf(BB_NEXT)) !== 7000) throw new Error('build-buy: cost data');
  /* our test set (120 trip questions): % good answers */
  var BB_PIN = 86, BB_LATEST = 81, BB_B = 84;
  var bbChart = function () {
    var MX = 6e6, MY = 13000;
    var X = function (n) { return 50 + n / MX * 370; }, Y = function (c) { return 200 - c / MY * 180; };
    var line = function (f) { return [0, MX].map(function (n) { return X(n) + ',' + Y(f(n)); }).join(' '); };
    var mk = function (n, lab, cls, ty) {
      return '<line class="apm-a-ax" x1="' + X(n) + '" y1="20" x2="' + X(n) + '" y2="200" style="stroke-dasharray:4 4"/><text class="' + cls + '" x="' + (X(n) - 22) + '" y="' + (ty || 16) + '">' + lab + '</text>';
    };
    return '<div class="hd">月間呼び出し回数別の月額コスト</div><svg width="440" height="236" viewBox="0 0 440 236">' +
      '<line class="apm-a-ax" x1="50" y1="200" x2="430" y2="200"/><line class="apm-a-ax" x1="50" y1="20" x2="50" y2="200"/>' +
      '<polyline class="apm-a-ln" points="' + line(bbApi) + '"/><polyline class="apm-a-ln2" points="' + line(bbSelf) + '"/>' +
      '<g id="' + Bq('cx') + '">' + mk(BB_X, '分岐点 ' + (BB_X / 1e6).toFixed(1) + 'M', 'apm-a-v') + '</g>' +
      '<g id="' + Bq('cn') + '" style="opacity:0">' + mk(BB_NOW, '現在 ' + BB_NOW / 1e6 + 'M', 'apm-a-tgl') + mk(BB_NEXT, '来年 ' + BB_NEXT / 1e6 + 'M', 'apm-a-v', 34) + '</g>' +
      [0, 2, 4, 6].map(function (m) { return '<text x="' + (X(m * 1e6) - 8) + '" y="218">' + m + 'M</text>'; }).join('') +
      [0, 5000, 10000].map(function (c) { return '<text x="4" y="' + (Y(c) + 4) + '">$' + c / 1000 + 'k</text>'; }).join('') +
      '<text class="apm-a-v" x="' + (X(2.2e6) - 30) + '" y="' + (Y(bbApi(2.2e6)) - 10) + '" style="fill:var(--blue)">API</text>' +
      '<text class="apm-a-v" x="330" y="' + (Y(bbSelf(5.6e6)) + 20) + '" style="fill:var(--amber)">セルフホスト</text></svg>';
  };
  var bbPaint = painter(Bq, 'title p0 p1 p2 main side app ad va vb own ts moral pm say');
  var BB_V = 'title main side';
  var bbBox = function (a, main, side, t1, t2) { a.text(Bq('main'), main); tone(a, Bq('main'), t1); a.text(Bq('side'), side); tone(a, Bq('side'), t2); };
  var bbWires = function (a, on) { range(4).forEach(function (k) { if (on) a.draw(Bq('w' + k)); else a.rm(Bq('w' + k), 'drawn'); }); };
  var bbPath = function (a, on) { range(3).forEach(function (k) { if (on.indexOf(k) >= 0) a.add(Bq('p' + k), 'apm-a-on'); else a.rm(Bq('p' + k), 'apm-a-on'); }); };
  S.push({
    level: 'mid', id: 'build-buy', title: '構築・購入・パートナー', pillar: '戦略', file: 'build-buy.md',
    tag: '強み、重み付きスコア、利用量で<b>モデルの道</b>を選び、必ず撤退の道を残しておきます。',
    code: bbCode.join('\n'),
    html: svg(wire(Bq('w0'), 'M 400 222 L 186 290') + wire(Bq('w1'), 'M 400 222 L 400 290') + wire(Bq('w2'), 'M 400 222 L 614 290') + wire(Bq('w3'), 'M 400 110 L 400 168')) +
      I(Bq('title'), 30, 12, 'Kumo Travel · AI 旅行アシスタントを動かすモデルはどれ？', { w: 620, cls: 'apm-a-strip purple hidden' }) +
      BB_PATHS.map(function (p, k) {
        return I(Bq('p' + k), 30 + k * 252, 70, '<div class="hd">' + p[0] + '</div>' + p[2].map(function (t) { return li(t); }).join(''), { w: 236, cls: 'card ' + p[1] + ' apm-a-path hidden' });
      }).join('') +
      I(Bq('main'), 30, 60, '', { w: 470, cls: 'card gray apm-a-chart hidden' }) +
      card(Bq('side'), 520, 60, 250, 'gray') +
      I(Bq('app'), 300, 60, '旅行アシスタントアプリ', { w: 200, h: 50, cls: 'apm-a-box blue hidden' }) +
      I(Bq('ad'), 260, 168, 'モデルアダプター<small>1 つのインターフェース · ログ · フォールバック</small>', { w: 280, h: 54, cls: 'apm-a-box purple hidden' }) +
      I(Bq('va'), 106, 290, 'Vendor A<small>' + BB_PIN + '% · 固定</small>', { w: 160, h: 54, cls: 'apm-a-box green hidden' }) +
      I(Bq('vb'), 320, 290, 'Vendor B<small>' + BB_B + '% · 待機中のバックアップ</small>', { w: 160, h: 54, cls: 'apm-a-box amber hidden' }) +
      I(Bq('own'), 534, 290, '自社モデル<small>後で、規模が大きくなったら</small>', { w: 160, h: 54, cls: 'apm-a-box gray apm-a-dash hidden' }) +
      I(Bq('ts'), 560, 168, '120 問のテストセット<small>どのモデルにも同じテスト</small>', { w: 210, h: 54, cls: 'apm-a-box gray hidden' }) +
      narrator(Bq, 'Priya', 'AI PM', 'blue', 510, 186) +
      moral(Bq('moral'), '早く学ぶには購入、AI が強みになる所では構築。そして撤退の道を残す'),
    steps: [
      { line: bbAt('# 3 つの道', '- 購入：', '- パートナー：', '- 構築：'), say: 'Kumo Travel は旅行アシスタント用のモデルを必要としています。<b>3 つの道</b>があります：購入、パートナー、構築です。', run: function (a) {
        bbWires(a, false); bbPath(a, []);
        pmSay(a, Bq, '安全に稼働まで持っていけるのはどの道？'); bbPaint(a, 'title' + ' pm say');
        range(3).forEach(function (k) { a.later(200 + k * 350, function () { a.show(Bq('p' + k)); }); });
      }, wait: 3800 },
      { line: bbAt('# まず：', '- 勝ち方の中核', '- 誰にとっても同じ'), say: '最初の問い：この AI は<b>自社の勝ち方</b>の一部か？ 予約に関する FAQ はどこでも同じですが、自社データから生まれる旅行のアイデアは強みになりえます。', run: function (a) {
        bbWires(a, false); bbPath(a, []);
        bbBox(a, '<div class="hd">ここで AI は自社の強みか？</div><div class="apm-a-two">' +
          '<div class="apm-a-tile blue"><b>予約 FAQ への回答</b><small>「日付を変更できますか？」</small><small>どの旅行会社でも同じ</small><span class="chip blue">→ 購入</span></div>' +
          '<div class="apm-a-tile purple"><b>個人向けの旅行アイデア</b><small>自社の予約履歴から</small><small>競合がまねしにくい</small><span class="chip purple">→ パートナー / 後で構築</span></div></div>',
          '<div class="hd">なぜ重要か</div>' + li('<b>差別化</b>になる所では構築する') + li('<b>コモディティ</b>は購入する') +
          li('applied-ai トラックの「構築か購入か &amp; ROI」は 3 年間の ROI を扱います。ここで選ぶのは<b>モデルの道</b>です。', 'apm-a-hi'), 'gray', 'gray');
        pmSay(a, Bq, 'FAQ は購入。旅行データは自社の強み。'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4400 },
      { line: bbAt('# 選択肢を採点する', '- 重要な項目に重み'), say: '重要な項目で各道を 1〜5 で採点し、重みを掛けます。購入 ' + BB_TOT[0].toFixed(2) + '、パートナー ' + BB_TOT[1].toFixed(2) + '、構築 ' + BB_TOT[2].toFixed(2) + ' 。上位 2 つは<b>僅差</b>です。', run: function (a) {
        bbWires(a, false);
        bbBox(a, '<div class="hd">重み付きスコアカード（1〜5）</div><table class="apm-a-tbl"><tr><th>評価基準</th><th class="apm-a-n">重み</th><th class="apm-a-n">購入</th><th class="apm-a-n">パートナー</th><th class="apm-a-n">構築</th></tr>' +
          BB_SC.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="apm-a-n">' + r[1].toFixed(2) + '</td><td class="apm-a-n">' + r[2] + '</td><td class="apm-a-n">' + r[3] + '</td><td class="apm-a-n">' + r[4] + '</td></tr>'; }).join('') +
          '<tr class="apm-a-hi"><td>重み付き合計</td><td></td>' + BB_TOT.map(function (t) { return '<td class="apm-a-n">' + t.toFixed(2) + '</td>'; }).join('') + '</tr></table>',
          '<div class="hd">読み方</div>' + li('購入は速さとスキルで勝る') + li('構築はコントロールとプライバシーで勝る') +
          li('0.05 の差は<b>ノイズ</b>。決める前に、最もリスクの高い前提（データの条件？ コスト？）を検証する', 'apm-a-hi'), 'blue', 'amber');
        pmSay(a, Bq, 'スコアだけでは決めきれない。'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4600 },
      { line: bbAt('- API：呼び出し', '- セルフホスト：', '- 分岐点'), say: 'コストは利用量で変わります。API は 1 回 $' + BB_API + ' 、セルフホストは月 $' + fmt(BB_FIX) + ' + 1 回 $' + BB_SELF + ' です。両者は月 約 <b>' + (BB_X / 1e6).toFixed(1) + 'M 回</b>で交差します。', run: function (a) {
        bbWires(a, false);
        bbBox(a, bbChart(), '<div class="hd">分岐点</div>' + li('API = $' + BB_API + ' × 呼び出し回数') + li('セルフホスト = $' + fmt(BB_FIX) + ' + $' + BB_SELF + ' × 呼び出し回数') +
          li('等しくなるのは $' + fmt(BB_FIX) + ' ÷ ($' + BB_API + ' − $' + BB_SELF + ') ≈ <b>' + fmt(BB_X) + '</b> 回', 'apm-a-hi') +
          li('セルフホストには運用する人も必要。その人件費も加える'), 'blue', 'purple');
        a.css(Bq('cn'), 'opacity', '0');
        pmSay(a, Bq, '2 本の線はどこで交わる？'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4600 },
      { line: bbAt('- 分岐点'), say: '現在：' + BB_NOW / 1e6 + 'M 回 → API $' + fmt(bbApi(BB_NOW)) + ' vs セルフホスト $' + fmt(bbSelf(BB_NOW)) + '。来年の ' + BB_NEXT / 1e6 + 'M 回ではセルフホストが有利：$' + fmt(bbSelf(BB_NEXT)) + ' vs $' + fmt(bbApi(BB_NEXT)) + '.', run: function (a) {
        bbWires(a, false);
        bbBox(a, bbChart(), '<div class="hd">現在と来年</div><table class="apm-a-tbl"><tr><th>呼び出し回数 / 月</th><th class="apm-a-n">API</th><th class="apm-a-n">セルフホスト</th></tr>' +
          [BB_NOW, BB_NEXT].map(function (n) {
            var w = bbApi(n) < bbSelf(n) ? 0 : 1;
            return '<tr><td>' + n / 1e6 + 'M</td><td class="apm-a-n"' + (w === 0 ? ' style="color:var(--green)"' : '') + '>$' + fmt(Math.round(bbApi(n))) + '</td><td class="apm-a-n"' + (w === 1 ? ' style="color:var(--green)"' : '') + '>$' + fmt(Math.round(bbSelf(n))) + '</td></tr>';
          }).join('') + '</table>' + li('今は購入。<b>再判断</b>のトリガーを月 ' + (BB_X / 1e6).toFixed(0) + 'M 回に設定', 'apm-a-hi'), 'blue', 'green');
        a.css(Bq('cn'), 'opacity', '1');
        pmSay(a, Bq, '今は購入。300 万回で再判断。'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4600 },
      { line: bbAt('# すべてのベンダーに聞く', '- 自社データが', '- モデルのバージョンを固定'), say: '契約の前に、すべてのベンダーに同じ質問をします。特に<b>自社のデータ</b>と<b>モデルのバージョン</b>についてです。', run: function (a) {
        bbWires(a, false);
        bbBox(a, '<div class="hd">ベンダーのチェックリスト</div>' + li('自社データは先方のモデルの学習に使われるか？ オプトアウトできるか？') + li('データはどこに、どのくらいの期間保存されるか？') +
          li('モデルのバージョンを固定できるか？ 廃止の何日前に通知があるか？') + li('稼働率、レート制限、サポート時間') + li('価格変更の通知、撤退とデータエクスポートの条件'),
          '<div class="hd">なぜ</div>' + li('顧客データはプライバシー法や自社の約束の対象になりうる') + li('答えは営業の電話だけでなく、<b>契約書に</b>書いてもらう', 'apm-a-hi'), 'amber', 'gray');
        pmSay(a, Bq, 'この答えは契約書に書いてほしい。'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4400 },
      { line: bbAt('- モデルのバージョンを固定'), say: 'なぜバージョンを固定するのか？ Kumo 自社のテストセットでは、固定したモデルのスコアは ' + BB_PIN + '%。ベンダーの新しい「latest」は、これらの質問で <b>' + BB_LATEST + '%</b> にとどまります。', run: function (a) {
        bbWires(a, false);
        bbBox(a, '<div class="hd">Kumo のテストセット · 旅行の質問 120 問</div><div style="--lw:150px">' + bar('Vendor A · 固定', BB_PIN, BB_PIN + '%', 'green') + bar('Vendor A · 「latest」', BB_LATEST, BB_LATEST + '%', 'red') + '</div>' +
          li('「全般的に優秀」が<b>自社のタスクで</b>優秀とは限らない', 'apm-a-no'),
          '<div class="hd">ルール</div>' + li('本番ではバージョンを固定する') + li('新バージョンが出るたびにテストセットを再実行する') + li('<b>自社の</b>テストセットで勝ったときだけ切り替える', 'apm-a-hi'), 'gray', 'green');
        pmSay(a, Bq, '「latest」はうちには合わない。固定しよう。'); bbPaint(a, BB_V + ' pm say');
      }, wait: 4400 },
      { line: bbAt('# 撤退の計画を立てる', '- アプリとモデルの間', '- 自社のテストセット'), say: '撤退の計画は初日に立てます。アプリとモデルの間に薄い<b>アダプター</b>を置き、モデルを比較するテストセットを 1 つ用意します。', run: function (a) {
        bbWires(a, true);
        bbPaint(a, 'app ad va vb own ts');
        a.send(Bq('app'), Bq('ad'), '質問');
        a.later(700, function () { a.send(Bq('ad'), Bq('va'), '呼び出し'); });
      }, wait: 4200 },
      { line: bbAt('# 3 つの道', '# 撤退の計画を立てる'), say: '結論：今は Vendor A を<b>購入</b>し（バージョン固定）、Vendor B を待機させ、月 ' + (BB_X / 1e6).toFixed(0) + 'M 回に達するか、データの条件が変わったら見直します。', run: function (a) {
        bbWires(a, false); bbPath(a, [0]);
        pmSay(a, Bq, '数週間で稼働、撤退の道も確保。'); bbPaint(a, 'title p0 p1 p2 moral' + ' pm say');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-metrics': {
      facts: [
        ['3 つの層', 'モデル品質（オフライン）、ユーザー行動（オンライン）、ビジネス成果。どれかが良く見えても、別の層が失敗していることがあります'],
        ['適合率 / 再現率', '適合率 = 正しいフラグ ÷ 全フラグ、再現率 = 正しいフラグ ÷ 実際の全ケース。しきい値はどちらかを犠牲にしてもう一方を取ります'],
        ['暗黙的なユーザー指標', '採用率、編集率または編集量、取り消し / 上書き率、最初の有用な回答までの時間'],
        ['ガードレール指標', 'タスクあたりのコスト、p95 レイテンシ、有害な出力や誤答の送信率。リリース時に悪化させてはなりません'],
        ['別の角度', '製品全体の指標（ノーススター、ファネル、リテンション）はプロダクトマネジメントのトラック、テストセットの作り方は AI 評価とレッドチーミングのトラックで扱います']
      ],
      pitfalls: [
        'しきい値もエラーのコストもユーザーデータもなしに、正解率の数字を 1 つだけ報告すること。',
        'ユーザーが AI のエラーをすべて見抜くと思い込むこと。上書きが示すのは、人が気付いたエラーだけです。',
        'ビジネス指標が横ばいなのに、採用率を祝うこと。',
        '請求書や苦情が届くまで、コストとレイテンシを無視すること。'
      ],
      uses: [
        '機能ごとに 1 ページの AI スコアカード：モデル、ユーザー、ビジネス、ガードレール、それぞれに目標を付ける。',
        'エラーコスト表から分類器のしきい値を選ぶ。',
        '顧客セグメント別に、編集量と上書き率を毎週レビューする。'
      ],
      interview: [
        { q: 'AI の返信提案機能では、どの指標を追跡しますか？', a: 'モデル：ラベル付きセットでの品質。ユーザー：採用率、編集率、取り消し。ビジネス：解決時間、CSAT。ガードレール：チケットあたりのコスト、p95 レイテンシ、誤答の送信率。' },
        { q: 'AI 分類器のしきい値はどう選びますか？', a: 'エラーの種類ごとにコストを付け、ラベル付きデータでいくつかのしきい値の総コストを計算し、最も安いものを選びます。その後、オンラインのシグナルで確認します。' }
      ]
    },
    'data-flywheel': {
      facts: [
        ['データフライホイール', '利用 → シグナル → より良いモデル → さらなる利用。データが自社製品に固有であるほど強力です'],
        ['明示的フィードバック', '高評価・低評価、評価、書かれた修正。明確だがまれで、強い意見に偏ります'],
        ['暗黙的フィードバック', '採用、編集、取り消し、無視、滞在時間。大量にあるがノイズが多い'],
        ['フィードバックバイアス', '見せたものへの反応しか観察できないため、見せていない選択肢にはチャンスが回ってきません'],
        ['探索', '検証の少ない選択肢を意図的に少しだけ見せ、それらについて学ぶこと']
      ],
      pitfalls: [
        'モデルとプロンプトのバージョンなしに出力を記録し、どの変更が効いたのかわからなくなること。',
        '品質のサンプル確認をせずに、ユーザーの編集をすべて学習に使うこと。',
        '共有に同意していないデータを集めたり、オプトアウトを無視したりすること。',
        '毎月伸びが縮んでいるのに、フライホイールだけで勝てると期待すること。'
      ],
      uses: [
        '担当者の編集を、プロンプト、検索、ファインチューニング用の新しい事例に変える。',
        'レコメンドと検索：探索用に枠をいくつか確保する。',
        'ランダムに選んだシグナル 100〜200 件で、毎月ラベル品質をレビューする。'
      ],
      interview: [
        { q: 'AI の文章作成機能のデータフライホイールをどう作りますか？', a: '同意したユーザーについて、提案、最終テキスト、操作、バージョンを記録します。編集を事例の候補にし、サンプルを確認し、再学習またはプロンプトを更新し、再テストし、リリースし、繰り返します。' },
        { q: 'フィードバックループでは何がうまくいかなくなりえますか？', a: 'フィードバックバイアス（見せたものについてしか学べない）、富める者がさらに富む効果、ノイズや偏りのあるラベル、プライバシーの問題です。少し探索し、ラベルを監査します。' }
      ]
    },
    'build-buy': {
      facts: [
        ['購入', 'ベンダーのモデル API や既製の AI 製品を使う。最も速く、コントロールは最小で、利用ごとのコストが続きます'],
        ['パートナー', '専門企業が一緒に構築またはチューニングする。ノウハウを共有でき、しっかりした契約が必要です'],
        ['構築', '自社モデルやオープンモデルをホストして適応させる。コントロールとプライバシーは最大で、スキルと固定費が必要です'],
        ['分岐点となる利用量', '固定費 ÷（API の 1 回あたりの価格 − セルフホストの 1 回あたりの価格）。セルフホストの方が安くなる利用量です'],
        ['モデルアダプター', 'コード内の薄い層。製品を書き直さずにモデルを切り替えたり組み合わせたりできます']
      ],
      pitfalls: [
        '「AI を自前で持つ」ために、コモディティなタスクで自社モデルを構築すること。',
        'テストなしで、ベンダーに本番のモデルを自動アップグレードさせること。',
        '学習への利用、保持期間、データエクスポートについての明確な条件なしに契約すること。',
        '自前で運用する人員やオンコールの時間を考えず、1 回あたりの価格だけを比較すること。'
      ],
      uses: [
        'まず API で始めてユーザーに必要なものを学び、利用量のトリガーで見直す。',
        '2 社目のベンダーをテスト済みで待機させ、フォールバックにする。',
        'モデルやベンダーを切り替える前に、毎回自社のテストセットを再実行する。'
      ],
      interview: [
        { q: '自社モデルを構築すべきでしょうか？', a: 'AI が本当の強みで、固有のデータとスキルがあり、利用量によって安くなる場合だけです。そうでなければ購入し、バージョンを固定し、アダプターを加え、再判断のトリガーを設定します。' },
        { q: '契約前に AI ベンダーに何を聞きますか？', a: '自社データが学習に使われるか、どこにどのくらいの期間保存されるか、バージョンを固定できるか、変更前の通知期間、稼働率と制限、そしてどうエクスポートして撤退できるか。' }
      ]
    }
  });
})();

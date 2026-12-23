/* Cloud Cost & FinOps track — real-world lessons (level 'pro'): cutting a bill by 30% with stacked
 * savings, a monthly showback report to teams, and starting a FinOps practice. Fictional company:
 * Brightcart; all prices and targets are fictional examples. Stage is 800 x 450 px. Step `line`
 * numbers are 0-indexed lines of `code`. Every number on stage is computed from the fixed data below
 * and checked (throws if it drifts); every step sets its end state, so fast-forward matches playback.
 * Every class and element id is prefixed fno-b-. CSS: realworld.css (+ shared helpers in advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'fno-b-';
  var q = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return P + x; }); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var must = function (ok, what) { if (!ok) throw new Error('finops realworld: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (v, d) {
    var s = Math.abs(v).toFixed(d || 0), parts = s.split('.');
    return (v < 0 ? '−' : '') + '$' + fmt(parts[0]) + (parts[1] ? '.' + parts[1] : '');
  };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var spc = function (v) { return (v >= 0 ? '+' : '−') + (100 * Math.abs(v)).toFixed(1) + '%'; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (label, k, v) {
    return '<div class="fno-b-kv"><i>' + label + '</i><b' + hid(k) + '>' + (v === undefined ? '–' : v) + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Case: cutting a bill by 30% ======================= */
  var CT_BILL = [['コンピューティング · 本番', 20000], ['コンピューティング · 開発/テスト', 6000], ['データベース', 9000],
    ['ストレージ', 7000], ['データ転送', 4000], ['その他', 4000]];
  var CT_TOTAL = sum(CT_BILL.map(function (r) { return r[1]; }));
  var CT_TARGET = 0.30 * CT_TOTAL;
  var CT_PROD = CT_BILL[0][1], CT_NONPROD = CT_BILL[1][1];
  var CT_S1 = CT_NONPROD * (1 - 264 / 720);
  var CT_S2 = CT_PROD * 0.5 * 0.5;
  var CT_PROD2 = CT_PROD - CT_S2;
  var CT_S3 = CT_PROD2 * 0.8 * 0.30;
  var CT_S4 = CT_BILL[3][1] * 0.6 * 0.45;
  var CT_S5 = CT_BILL[4][1] * 0.25;
  var CT_S = [CT_S1, CT_S2, CT_S3, CT_S4, CT_S5].map(function (v) { return Math.round(v * 100) / 100; });
  var CT_SAVED = sum(CT_S);
  var CT_NAIVE3 = CT_PROD * 0.8 * 0.30;
  var CT_NAIVE = CT_SAVED - CT_S3 + CT_NAIVE3;
  var CT_LEVEL = [CT_TOTAL];
  CT_S.forEach(function (v, k) { CT_LEVEL.push(CT_LEVEL[k] - v); });
  must(CT_TOTAL === 50000 && CT_TARGET === 15000 && CT_S.join() === '3800,5000,3600,1890,1000' && CT_SAVED === 15290 &&
    CT_PROD2 === 15000 && CT_NAIVE3 === 4800 && CT_NAIVE === 16490 && CT_LEVEL[5] === 34710 && (CT_SAVED / CT_TOTAL).toFixed(4) === '0.3058', 'cut-30 data');
  var CT_NAME = ['開発/テストの<br>稼働時間', 'ライト<br>サイジング', 'コミット', 'ストレージ<br>階層', 'キャッシュ'];
  var CT_TONE = ['green', 'amber', 'purple', 'green', 'green'];
  /* waterfall geometry: $30k..$50k over y 300..70 */
  var CT_BASE = 300, CT_K = 230 / 20000;
  var ctY = function (v) { return Math.round(CT_BASE - (v - 30000) * CT_K); };
  var ctX = function (k) { return 334 + k * 64; };
  var ctBar = function (id, k, hi, lo, cls) {
    return I(P + id, ctX(k), ctY(hi), '', { w: 46, h: Math.max(3, ctY(lo) - ctY(hi)), cls: 'fno-b-wf ' + cls + ' hidden' });
  };
  var ctLever = function (a, k) {                /* reveal lever k (0-based) */
    a.show(q(['w' + (k + 1), 'wv' + (k + 1), 'wn' + (k + 1)]));
    var saved = sum(CT_S.slice(0, k + 1));
    a.set(P + 'g0', money(saved));
    a.set(P + 'g1', pc(saved / CT_TOTAL));
    a.css(P + 'gb', 'width', pc(Math.min(1, saved / CT_TARGET), 1));
  };

  S.push({
    level: 'pro', id: 'fo-cut-30', title: 'ケース：請求額を 30% 削減する', pillar: '節約計画', file: 'cut_30.py',
    tag: '経営層は <b>30% 削減</b>を求めています。対象は月 ' + money(CT_TOTAL) + ' の請求額です。レバーは正しい<b>順序</b>（無駄 → サイズ → コミット）で積み重ねます。節約は足し算ではなく、掛け算で効くからです。',
    code: [
      'bill = {"compute": 26_000,',
      '        "database": 9_000,',
      '        "storage": 7_000,',
      '        "transfer": 4_000,',
      '        "other": 4_000}',
      'total = sum(bill.values())       # 50000',
      'target = 0.30 * total            # 15000',
      'nonprod, prod = 6_000, 20_000    # compute',
      '',
      '# 1 dev/test on 264 of 720 hours',
      's1 = nonprod * (1 - 264 / 720)   # 3800',
      '# 2 rightsize: half the fleet -1 size',
      's2 = prod * 0.5 * 0.5            # 5000',
      'prod -= s2                       # 15000',
      '# 3 commit 80% of the NEW base, -30%',
      's3 = prod * 0.8 * 0.30           # 3600',
      '# 4 cold data to a cheaper tier',
      's4 = bill["storage"] * 0.6 * 0.45  # 1890',
      '# 5 cache, so less data transfer',
      's5 = bill["transfer"] * 0.25     # 1000',
      'saved = s1 + s2 + s3 + s4 + s5   # 15290',
      'print(saved / total)             # 0.3058',
      '# commit BEFORE rightsizing claims',
      '# 20000 * 0.8 * 0.30 = 4800: too much'
    ].join('\n'),
    html: svg(
      wire(P + 'wx', 'M300,' + CT_BASE + ' L770,' + CT_BASE, { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'wt', 'M300,' + ctY(CT_TOTAL - CT_TARGET) + ' L770,' + ctY(CT_TOTAL - CT_TARGET), { cls: 'fno-b-line red fno-b-dash', marker: 'none' })
    ) +
      I(P + 'bill', 20, 14, '<div class="hd">Brightcart · 月額請求</div>' +
        CT_BILL.map(function (r, k) { return kv(r[0], 'bl' + k, money(r[1])); }).join('') +
        '<div class="fno-b-kv fno-b-tot"><i>合計</i><b>' + money(CT_TOTAL) + '</b></div>', { w: 250, cls: 'card blue hidden' }) +
      I(P + 'goal', 20, 220, '<div class="hd">目標：−30% = ' + money(CT_TARGET) + '</div>' +
        kv('これまでの削減額', 'g0', '$0') + kv('請求額に占める割合', 'g1', '0.0%') +
        '<div class="fno-b-gauge"><i' + hid('gb') + '></i></div>', { w: 250, cls: 'card amber hidden' }) +
      I(P + 'wch', 286, 14, '<span class="region-l">月額請求の段階的な推移 · 軸は $30k から</span>', { w: 494, h: 326, cls: 'region hidden' }) +
      I(P + 'wy1', 292, ctY(40000) - 7, '$40k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'wtl', ctX(1) - 6, ctY(CT_TOTAL - CT_TARGET) - 18, '目標 ' + money(CT_TOTAL - CT_TARGET), { cls: 'fno-b-tiny red hidden' }) +
      ctBar('w0', 0, CT_TOTAL, 30000, 'blue') +
      I(P + 'wv0', ctX(0) - 8, ctY(CT_TOTAL) - 18, money(CT_TOTAL), { w: 62, cls: 'fno-b-tiny fno-b-center hidden' }) +
      I(P + 'wn0', ctX(0) - 8, CT_BASE + 6, 'bill', { w: 62, cls: 'fno-b-wn hidden' }) +
      CT_S.map(function (v, k) {
        return ctBar('w' + (k + 1), k + 1, CT_LEVEL[k], CT_LEVEL[k + 1], CT_TONE[k]) +
          I(P + 'wv' + (k + 1), ctX(k + 1) - 8, ctY(CT_LEVEL[k]) - 18, '−' + money(v), { w: 62, cls: 'fno-b-tiny fno-b-center ' + CT_TONE[k] + ' hidden' }) +
          I(P + 'wn' + (k + 1), ctX(k + 1) - 8, CT_BASE + 6, (k + 1) + ' ' + CT_NAME[k], { w: 62, cls: 'fno-b-wn hidden' });
      }).join('') +
      ctBar('w6', 6, CT_LEVEL[5], 30000, 'green') +
      I(P + 'wv6', ctX(6) - 8, ctY(CT_LEVEL[5]) - 18, money(CT_LEVEL[5]), { w: 62, cls: 'fno-b-tiny fno-b-center green hidden' }) +
      I(P + 'wn6', ctX(6) - 8, CT_BASE + 6, '実施後', { w: 62, cls: 'fno-b-wn hidden' }) +
      I(P + 'trap', 20, 348, '–', { w: 760, cls: 'fno-b-note red hidden' }) +
      moral('ctm', 398, '無駄を取り除き、サイズを見直し、残ったものにコミットする'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'Brightcart のクラウド請求額は月 <b>' + money(CT_TOTAL) + '</b> です。経営層は、顧客に影響を与えずに、次の四半期にこれを<b>30% 下げたい</b>と考えています。', run: function (a) {
        a.show(q('bill wch wy1 w0 wv0 wn0'));
        a.draw(q('wx'));
      }, wait: 2800 },
      { line: [6], say: '30% は月 <b>' + money(CT_TARGET) + '</b> なので、目標ラインは <b>' + money(CT_TOTAL - CT_TARGET) + '</b> です。レバーごとに請求額が段階的に下がります。', run: function (a) {
        a.show(q('goal wtl'));
        a.draw(q('wt'));
      }, wait: 2800 },
      { line: [7, 9, 10], say: 'レバー 1（リスクなし）：開発・テスト用のマシンは月の <b>720 時間</b>すべて稼働しています。平日に 1 日 12 時間（<b>264 時間</b>）だけ動かします：−' + money(CT_S1) + '.', run: function (a) {
        ctLever(a, 0);
        a.add(q('bl1'), 'fno-b-hit');
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'レバー 2：本番は平均 CPU が低いので、<b>フリートの半分</b>を 1 サイズ下げます（価格は半分）：−' + money(CT_S2) + '。本番のコンピューティングは <b>' + money(CT_PROD2) + '</b>.', run: function (a) {
        a.rm(q('bl1'), 'fno-b-hit');
        ctLever(a, 1);
        a.add(q('bl0'), 'fno-b-hit');
      }, wait: 3200 },
      { line: [14, 15], say: 'レバー 3：<b>新しく小さくなった基盤の 80%</b> にコミットして 30% 割引を得ます：15,000 × 0.8 × 0.3 = −' + money(CT_S3) + '。コミットはサイズ変更の後にだけ行います。', run: function (a) {
        a.rm(q('bl0'), 'fno-b-hit');
        ctLever(a, 2);
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'レバー 4 と 5：データの 60% をよりコールドな階層へ移し（−' + money(CT_S4) + '）、キャッシュでデータ転送を減らします（−' + money(CT_S5) + ').', run: function (a) {
        ctLever(a, 3); ctLever(a, 4);
        a.add(q('bl3 bl4'), 'fno-b-hit');
      }, wait: 3200 },
      { line: [20, 21], say: '下がった後の請求額は <b>' + money(CT_LEVEL[5]) + '</b>: ' + money(CT_SAVED) + ' を削減、<b>' + pc(CT_SAVED / CT_TOTAL) + '</b> です。目標達成です。データベースは次の四半期に残しています。', run: function (a) {
        a.rm(q('bl3 bl4'), 'fno-b-hit');
        a.show(q('w6 wv6 wn6'));
        tone(a, q('goal'), 'green');
        a.add(q('w6'), 'glow');
      }, wait: 3200 },
      { line: [22, 23], say: '落とし穴：すべてのレバーを<b>元の</b>請求額で見積もって合計すると、約束する額は <b>' + money(CT_NAIVE) + '</b> (' + pc(CT_NAIVE / CT_TOTAL) + '). ' +
        money(CT_NAIVE - CT_SAVED) + ' 分は実在しない節約です。', run: function (a) {
        a.rm(q('w6'), 'glow');
        a.show(q('trap'));
        a.set(P + 'trap', '<b>順序が重要です。</b>コンピューティング ' + money(CT_PROD) + ' を基準にしたコミットメントは ' + money(CT_PROD * 0.8) + 'をカバーしますが、ライトサイジング後に使われるのは ' +
          money(CT_PROD2) + ' だけです。一部は支払っているのにアイドルです。個別の見積もりを合計すると ' + money(CT_NAIVE) + 'ですが、積み重ねた計画で節約できるのは ' + money(CT_SAVED) + '.');
      }, wait: 3600 },
      { line: [9, 11, 14], say: 'まず無駄、次にサイズ、最後にコミット。節約は残った額に対して数える。', run: function (a) {
        a.show(q('ctm'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: showback to teams ======================= */
  var SB_T = ['shop', 'search', 'data', 'mobile'];
  var SB_DIR = [14000, 8000, 9500, 3500];
  var SB_CPU = [400, 250, 300, 50];
  var SB_SHARED = 10000;
  var SB_APR = [17000, 9000, 10000, 4200];
  var SB_BUD = [18500, 10000, 11000, 4500];
  var SB_DA = [85000, 3000, 200, 42], SB_DM = [100000, 3000, 250, 50];
  var SB_UNIT = ['$/注文', '$/1k クエリ', '$/TB', '$/1k ユーザー'];
  var SB_UD = [2, 2, 0, 0];
  var SB = SB_T.map(function (t, i) {
    var share = SB_SHARED * SB_CPU[i] / sum(SB_CPU), may = SB_DIR[i] + share;
    return { share: share, may: may, mom: may / SB_APR[i] - 1, over: may - SB_BUD[i], u0: SB_APR[i] / SB_DA[i], u1: may / SB_DM[i], dem: SB_DM[i] / SB_DA[i] - 1 };
  });
  must(SB.map(function (r) { return r.may; }).join() === '18000,10500,12500,4000' && sum(SB.map(function (r) { return r.may; })) === 45000 &&
    SB.map(function (r) { return (100 * r.mom).toFixed(1); }).join() === '5.9,16.7,25.0,-4.8' && SB.map(function (r) { return r.over; }).join() === '-500,500,1500,-500' &&
    SB.map(function (r, i) { return r.u0.toFixed(SB_UD[i]) + '>' + r.u1.toFixed(SB_UD[i]); }).join() === '0.20>0.18,3.00>3.50,50>50,100>80' &&
    SB[2].dem === 0.25 && SB[1].dem === 0, 'showback data');
  var SB_VERD = [['効率的', 'green'], ['要調査', 'red'], ['実需の伸び', 'amber'], ['効率的', 'green']];
  var SB_COLS = [['チーム', 64], ['直接', 70], ['+ 共有', 70], ['= 5 月', 74], ['4 月比', 70], ['予算比', 76], ['単位コスト 4 月 → 5 月', 200], ['判定', 112]];
  var sbCell = function (i, j, v) { return '<span class="fno-b-sc"' + (i < 0 ? '' : hid('s' + i + 'c' + j)) + ' style="width:' + SB_COLS[j][1] + 'px">' + v + '</span>'; };
  var sbRow = function (t, i) {
    return I(P + 'sr' + i, 20, 72 + i * 44, sbCell(i, 0, '<b>' + t + '</b>') + sbCell(i, 1, money(SB_DIR[i])) +
      range(6).map(function (k) { return sbCell(i, k + 2, '–'); }).join(''), { w: 760, h: 36, cls: 'fno-b-srow blue hidden' });
  };
  var sbRows = range(4).map(function (i) { return 'sr' + i; });
  var sbSet = function (a, j, f) { range(4).forEach(function (i) { a.set(P + 's' + i + 'c' + j, f(SB[i], i)); }); };
  var sbNote = function (a, html, t) { a.show(q('sn')); a.set(P + 'sn', html); tone(a, q('sn'), t); };

  S.push({
    level: 'pro', id: 'fo-showback', title: 'ケース：チームへのショーバック', pillar: 'ショーバック', file: 'showback.py',
    tag: '各チームが読んで行動する月次のコストレポート：配分されたコスト、変化、予算、そして実際の成長と無駄を見分ける<b>単位コスト</b>。',
    code: [
      'TEAMS = ["shop", "search", "data", "mobile"]',
      'direct = [14_000, 8_000, 9_500, 3_500]',
      'cpu_h = [400, 250, 300, 50]    # on k8s',
      'SHARED = 10_000                # cluster',
      'april = [17_000, 9_000, 10_000, 4_200]',
      'budget = [18_500, 10_000, 11_000, 4_500]',
      '# demand: orders, 1k queries, TB, 1k users',
      'dem_apr = [85_000, 3_000, 200, 42]',
      'dem_may = [100_000, 3_000, 250, 50]',
      '',
      'for i, t in enumerate(TEAMS):',
      '    share = SHARED * cpu_h[i] / sum(cpu_h)',
      '    may = direct[i] + share',
      '    mom = may / april[i] - 1',
      '    over = may - budget[i]',
      '    u0 = april[i] / dem_apr[i]',
      '    u1 = may / dem_may[i]',
      '    print(t, may, f"{mom:+.1%}", over,',
      '          round(u0, 2), round(u1, 2))',
      '# search: +16.7%, flat demand, 3.0 -> 3.5',
      '# data: +25.0%, demand +25%, unit flat'
    ].join('\n'),
    html: svg() +
      I(P + 'stl', 20, 12, 'Brightcart · 5 月のショーバック · ' + money(sum(SB.map(function (r) { return r.may; }))) + ' （合計）', { cls: 'label hidden' }) +
      I(P + 'shd', 20, 42, SB_COLS.map(function (c, j) { return sbCell(-1, j, c[0]); }).join(''), { w: 760, h: 24, cls: 'fno-b-srow fno-b-head hidden' }) +
      SB_T.map(sbRow).join('') +
      I(P + 'ssh', 20, 256, '<div class="hd">共有 k8s クラスター · ' + money(SB_SHARED) + '</div>' +
        SB_T.map(function (t, i) { return kv(t + ' · ' + SB_CPU[i] + ' CPU-h', 'sh' + i, pc(SB_CPU[i] / sum(SB_CPU), 0) + ' = ' + money(SB[i].share)); }).join(''),
        { w: 280, cls: 'card purple hidden' }) +
      I(P + 'sn', 320, 256, '–', { w: 460, cls: 'fno-b-note blue hidden' }) +
      I(P + 'scb', 320, 256, '<div class="hd">ショーバック → チャージバック</div>' +
        '<div class="fno-b-cmp"><b>ショーバック</b><span>チームは自分のコストを見るだけで、お金は動かない。まずここから始め、一緒にデータを直す。</span></div>' +
        '<div class="fno-b-cmp"><b>チャージバック</b><span>コストを各チームの予算に計上する。チームが数字を信頼してからにする。</span></div>',
        { w: 460, cls: 'card green hidden' }) +
      moral('sbm', 398, 'コストを需要と並べる：単位コストで成長と無駄を見分ける'),
    steps: [
      { line: [0, 1], say: '5 月の請求額を<b>タグ</b>ですでに分けたもの：各チームの直接コストです。（分け方はコスト配分のレッスンで扱いました。このケースはレポートが主題です。）', run: function (a) {
        a.show(q(['stl', 'shd'].concat(sbRows)));
      }, wait: 2800 },
      { line: [2, 3, 11], say: '共有 k8s クラスター（' + money(SB_SHARED) + '）は、各チームの <b>CPU 時間</b>で分けます。チームが自分で確認できる使用量の指標です。', run: function (a) {
        a.show(q('ssh'));
        sbSet(a, 2, function (r) { return money(r.share); });
      }, wait: 3000 },
      { line: [12], say: '直接 + 共有 = 各チームの 5 月のコスト。4 チームの合計は <b>' + money(45000) + '</b> で、請求額全体と一致します。持ち主のいないコストは残りません。', run: function (a) {
        sbSet(a, 3, function (r) { return '<b>' + money(r.may) + '</b>'; });
      }, wait: 2800 },
      { line: [4, 13], say: '前月比で最も増えたのは <b>data</b> で（' + spc(SB[2].mom) + '）、search は ' + spc(SB[1].mom) + '。この数字だけを見ると、data が問題に見えます。', run: function (a) {
        a.hide(q('ssh'));
        sbSet(a, 4, function (r) { return spc(r.mom); });
        tone(a, q('sr2'), 'red');
        sbNote(a, '単純な変化で見ると、<b>data +25%</b> が最悪です。しかし、それは無駄でしょうか、それとも仕事が増えたのでしょうか？', 'red');
      }, wait: 3000 },
      { line: [5, 14], say: '予算比：data は <b>' + money(SB[2].over) + '</b> 超過、search は ' + money(SB[1].over) + ' 超過。shop と mobile は予算内です。', run: function (a) {
        sbSet(a, 5, function (r) { return (r.over > 0 ? '+' : '') + money(r.over); });
        tone(a, q('sr1'), 'amber');
      }, wait: 3000 },
      { line: [6, 7, 8, 15, 16], say: '次に<b>需要</b>で割ります。data の TB あたりのコストは $50 で横ばい：処理したデータが 25% 増えただけです。search はトラフィックが横ばいなのに、1k クエリあたり <b>$3.00 → $3.50</b> になっています。', run: function (a) {
        sbSet(a, 6, function (r, i) { return money(r.u0, SB_UD[i]) + ' → ' + money(r.u1, SB_UD[i]) + ' <i>' + SB_UNIT[i] + '</i>'; });
        sbNote(a, '単位コスト = コスト ÷ 需要。<b>横ばい</b>の単位コスト + 需要の増加 = 健全な成長。<b>上昇</b>する単位コスト + 横ばいの需要 = 無駄。', 'blue');
      }, wait: 3400 },
      { line: [19, 20], say: 'そのため判定は逆転します：<b>search</b> は確認が必要（同じ仕事でコストが 17% 増）、<b>data</b> は予算の増額が必要、shop と mobile は単位あたりで安くなりました。', run: function (a) {
        range(4).forEach(function (i) { a.set(P + 's' + i + 'c7', SB_VERD[i][0]); tone(a, q('sr' + i), SB_VERD[i][1]); });
        a.add(q('sr1'), 'glow');
        sbNote(a, '各チームには<b>自分の行</b>と要因、そして質問を 1 つ送ります。例：search には「5 月に何が変わりましたか？」', 'red');
      }, wait: 3400 },
      { line: [17, 18], say: 'まずは<b>ショーバック</b>から：コストを見せ、お金は動かしません。チームが配分方法を信頼してから<b>チャージバック</b>へ移ります。', run: function (a) {
        a.rm(q('sr1'), 'glow');
        a.hide(q('sn'));
        a.show(q('scb'));
      }, wait: 3200 },
      { line: [15, 16], say: 'コストを需要と並べて示し、持ち主に送る。', run: function (a) {
        a.show(q('sbm'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: starting a FinOps practice ======================= */
  var PR_PH = ['Inform', 'Optimize', 'Operate'];
  /* key, label, phase index, value, walk, run, higher is better */
  var PR_K = [
    ['allocated', '持ち主のいる支出', 0, 0.78, 0.80, 0.95, 1],
    ['fc_error', '予測誤差', 0, 0.12, 0.15, 0.05, 0],
    ['coverage', 'コミットメントのカバレッジ', 1, 0.45, 0.40, 0.70, 1],
    ['waste', 'アイドルな支出', 1, 0.09, 0.10, 0.05, 0],
    ['fix_2d', '2 日以内に修正', 2, 0.75, 0.70, 0.90, 1]
  ];
  var prMeets = function (v, g, up) { return up ? v >= g : v <= g; };
  var PR_LV = PR_K.map(function (k) { return prMeets(k[3], k[5], k[6]) ? 2 : prMeets(k[3], k[4], k[6]) ? 1 : 0; });
  var PR_AVG = PR_PH.map(function (_, p) {
    var l = PR_LV.filter(function (_, i) { return PR_K[i][2] === p; });
    return sum(l) / l.length;
  });
  var PR_FIRST = PR_AVG.indexOf(Math.min.apply(null, PR_AVG));
  must(PR_LV.join() === '0,1,1,1,1' && PR_AVG.join() === '0.5,1,1' && PR_FIRST === 0, 'practice data');
  var PR_LVN = ['crawl', 'walk', 'run'], PR_LVT = ['red', 'amber', 'green'];
  var PR_Q = ['誰が何に、なぜ使っているか？', '1 ドルあたりの価値を高める', '毎月の習慣にする'];
  var PR_POS = [[95, 46], [170, 178], [20, 178]];
  var goal = function (g, up) { return (up ? '≥ ' : '≤ ') + pc(g, 0); };
  var PR_COLS = [['KPI', 150], ['フェーズ', 70], ['現在', 46], ['walk', 54], ['run', 50], ['レベル', 54]];
  var prCell = function (i, j, v) { return '<span class="fno-b-sc"' + (i < 0 ? '' : hid('p' + i + 'c' + j)) + ' style="width:' + PR_COLS[j][1] + 'px">' + v + '</span>'; };

  S.push({
    level: 'pro', id: 'fo-practice', title: 'ケース：FinOps の実践を始める', pillar: '実践', file: 'scorecard.py',
    tag: 'コストへの取り組みを習慣にします：<b>Inform → Optimize → Operate</b> のループ、crawl / walk / run で採点する少数の KPI、そして最も弱いフェーズから始める 90 日計画です。',
    code: [
      '# KPI: phase, value, walk, run, higher?',
      'KPI = {',
      '  "allocated": ("Inform", .78, .80, .95, 1),',
      '  "fc_error": ("Inform", .12, .15, .05, 0),',
      '  "coverage": ("Optimize", .45, .4, .7, 1),',
      '  "waste": ("Optimize", .09, .10, .05, 0),',
      '  "fix_2d": ("Operate", .75, .70, .90, 1),',
      '}   # example targets: set your own',
      '',
      'def meets(v, goal, up):',
      '    return v >= goal if up else v <= goal',
      '',
      'def level(v, walk, run, up):  # 0, 1, 2',
      '    if meets(v, run, up): return 2',
      '    if meets(v, walk, up): return 1',
      '    return 0                  # crawl',
      '',
      'phase = {}',
      'for k, (ph, v, w, r, up) in KPI.items():',
      '    lv = level(v, w, r, up)',
      '    phase.setdefault(ph, []).append(lv)',
      'avg = {p: sum(l) / len(l)',
      '       for p, l in phase.items()}',
      'first = min(avg, key=avg.get)  # Inform',
      'print(avg)   # Inform 0.5, others 1.0'
    ].join('\n'),
    html: svg(
      wire(P + 'pa0', 'M232,80 C292,96 300,140 268,176', {}) +
      wire(P + 'pa1', 'M168,212 L152,212', {}) +
      wire(P + 'pa2', 'M70,176 C40,140 50,96 92,80', {})
    ) +
      I(P + 'plp', 20, 14, '<span class="region-l">FinOps のループ</span>', { w: 300, h: 272, cls: 'region hidden' }) +
      PR_PH.map(function (ph, p) {
        return I(P + 'pn' + p, PR_POS[p][0], PR_POS[p][1], '<b>' + ph + '</b><small>' + PR_Q[p] + '</small>' +
          '<em class="hidden"' + hid('pl' + p) + '>–</em>', { w: 132, h: 70, cls: 'fno-b-ph blue hidden' });
      }).join('') +
      I(P + 'pcl', 108, 136, '↻ 毎月繰り返す', { w: 126, cls: 'fno-b-tiny fno-b-center hidden' }) +
      I(P + 'ppl', 20, 298, '<div class="hd">参加するのは</div><div class="fno-b-chips">' +
        ['エンジニア', '財務', 'プロダクト', 'リーダー', 'FinOps リード'].map(function (r, k) {
          return '<span class="chip ' + (k === 4 ? 'purple' : 'blue') + '">' + r + '</span>';
        }).join('') + '</div>', { w: 300, cls: 'card gray hidden' }) +
      I(P + 'phd', 340, 18, PR_COLS.map(function (c, j) { return prCell(-1, j, c[0]); }).join(''), { w: 440, h: 24, cls: 'fno-b-srow fno-b-head hidden' }) +
      PR_K.map(function (k, i) {
        return I(P + 'pr' + i, 340, 46 + i * 42, prCell(i, 0, '<b>' + k[1] + '</b>') + prCell(i, 1, PR_PH[k[2]]) + prCell(i, 2, pc(k[3], 0)) +
          prCell(i, 3, '–') + prCell(i, 4, '–') + prCell(i, 5, '–'), { w: 440, h: 34, cls: 'fno-b-srow blue hidden' });
      }).join('') +
      I(P + 'pplan', 340, 266, '<div class="hd">最初の 90 日 · 重点： ' + PR_PH[PR_FIRST] + '</div>' +
        '<div class="fno-b-wk"><b>1〜4 週目</b><span>タグポリシー、すべてのアカウントに持ち主を</span></div>' +
        '<div class="fno-b-wk"><b>5〜8 週目</b><span>毎月のショーバックと毎週の予測</span></div>' +
        '<div class="fno-b-wk"><b>9〜12 週目</b><span>持ち主へのアラート、最初の小さなコミットメント</span></div>', { w: 440, cls: 'card green hidden' }) +
      moral('prm', 398, '小さく始め、測定し、ループする：Inform → Optimize → Operate'),
    steps: [
      { line: [0], say: 'Brightcart は、コストへの取り組みを年に一度の大慌てで終わらせたくありません。FinOps Foundation のフレームワークは、チームが<b>繰り返し回す</b> 3 つのフェーズを示しています。', run: function (a) {
        a.show(q('plp pn0 pn1 pn2 pcl'));
        a.draw(q('pa0 pa1 pa2'));
      }, wait: 3000 },
      { line: [7], say: 'これはチーム戦です：<b>エンジニア</b>は自分の支出に責任を持ち、<b>財務</b>は予算を立て、<b>プロダクト</b>はコストと価値を比べ、小さな <b>FinOps リード</b>がそれを支えます。', run: function (a) {
        a.show(q('ppl'));
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 5, 6], say: '<b>KPI</b> をいくつか選びます。フェーズごとに 1〜2 個、すでに持っているデータから測れるものにします。', run: function (a) {
        a.show(q(['phd'].concat(range(5).map(function (i) { return 'pr' + i; }))));
      }, wait: 2800 },
      { line: [7, 9, 10], say: '各 KPI に <b>walk</b> と <b>run</b> の目標を設定します（ここでは例示の目標）。誤差と無駄は<b>低い</b>ほど良い指標です。', run: function (a) {
        PR_K.forEach(function (k, i) { a.set(P + 'p' + i + 'c3', goal(k[4], k[6])); a.set(P + 'p' + i + 'c4', goal(k[5], k[6])); });
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 18, 19], say: '各 KPI を採点します：<b>crawl</b>、<b>walk</b>、<b>run</b>。持ち主のいる支出はわずか ' + pc(PR_K[0][3], 0) + ' です。walk の目標を下回るので crawl です。', run: function (a) {
        PR_K.forEach(function (k, i) { a.set(P + 'p' + i + 'c5', PR_LVN[PR_LV[i]]); tone(a, q('pr' + i), PR_LVT[PR_LV[i]]); });
      }, wait: 3200 },
      { line: [17, 20, 21, 22], say: 'フェーズ別の平均：Inform <b>' + PR_AVG[0] + '</b>、Optimize ' + PR_AVG[1].toFixed(1) + '、Operate ' + PR_AVG[2].toFixed(1) + '。最も弱いのは <b>Inform</b> です。', run: function (a) {
        PR_PH.forEach(function (_, p) {
          a.show(q('pl' + p)); a.set(P + 'pl' + p, 'スコア ' + PR_AVG[p].toFixed(1));
          tone(a, q('pn' + p), PR_AVG[p] < 1 ? 'red' : 'amber');
        });
      }, wait: 3000 },
      { line: [23, 24], say: '最も弱いところから始めます。誰も持ち主のいない支出は最適化できないので、最初の 90 日は<b>可視化</b>に取り組みます。', run: function (a) {
        a.add(q('pn0'), 'glow');
        a.show(q('pplan'));
      }, wait: 3200 },
      { line: [4, 23], say: '走る前に這う：持ち主と予測が整うまでは、3 年の大きなコミットメントはしません。四半期ごとに採点し直し、ループに沿って重点を移します。', run: function (a) {
        a.rm(q('pn0'), 'glow');
        a.add(q('pr2'), 'glow');
      }, wait: 3200 },
      { line: [21, 22, 23], say: '毎月測る小さな習慣は、一度きりのコスト削減スプリントに勝る。', run: function (a) {
        a.rm(q('pr2'), 'glow');
        a.show(q('prm'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fo-cut-30': {
      facts: [
        ['レバーの順序', '無駄を取り除く（停止、削除）→ ライトサイジング → 残ったものにコミットメントを購入'],
        ['積み重ね', '各レバーは、前のレバーが残した請求額に対して効く。すべてを元の請求額で見積もらず、順番に見積もる'],
        ['スケジューリング', '平日 12 時間のスケジュールは月約 720 時間のうち 264 時間：開発/テストで約 63% 削減'],
        ['カバレッジ', '安定した基盤（多くはその 70〜80%）にコミットし、ピークはオンデマンドかスポットに任せる'],
        ['サイト内の関連コンテンツ', 'クラウドと DevOps › ケース：クラウド請求の無駄を見つける では、持ち主とアイドルな支出を見つけた。このケースでは節約目標に向けて計画し、レバーを順番に積み重ねる']
      ],
      pitfalls: [
        'ライトサイジングの前に 1 年や 3 年のコミットメントを購入すること。削減する予定の容量に対して支払い続けることになります。',
        '個別の見積もりの合計を約束すること。レバーは重なり合うため、実際の合計はもっと小さくなります。',
        '数字を達成するために、顧客に影響するもの（バックアップ、冗長性、監視）を削ること。'
      ],
      uses: [
        '「X% 削減」の要求に、優先順位付きの現実的な計画とレバーごとの期日で応える。',
        '四半期ごとの節約レビュー：基盤を測り直し、コミットメントを更新する。',
        'エンジニアが作業を始める前に、各レバーの手間とリスクを比較する。'
      ],
      interview: [
        { q: 'コミットメントを購入する前にライトサイジングすべきなのはなぜですか？', a: 'コミットメントは現在の使用量に合わせて決めます。後からライトサイジングすると使用量がコミットメントを下回り、もう使わない容量に支払い続けることになります。まずライトサイジングし、小さくなった安定した基盤にコミットします。' },
        { q: '3 つのレバーがそれぞれ単独で 10% 節約します。合わせて 30% 節約できますか？', a: '同じコストに作用するなら、通常はできません。各レバーは前のレバーが残したものに効くため、節約は足し算ではなく掛け算になります。残った請求額に対して順番に見積もります。' },
        { q: '節約のレバーにはどう優先順位を付けますか？', a: '節約額、手間、リスクで決めます。アイドルなリソースや本番以外のリソースの停止は速く安全です。ライトサイジングにはテストが必要です。コミットメントは何年も続く財務上の判断なので、最後にします。' }
      ]
    },

    'fo-showback': {
      facts: [
        ['ショーバック', '各チームに自分のコストを報告する。予算間でお金は動かない'],
        ['チャージバック', 'コストを各チームの予算に計上する。チームが信頼し、合意できるデータが必要'],
        ['共有コスト', 'チームが確認できる使用量の指標（CPU 時間、リクエスト数、ストレージ）で分け、どれを使ったかを明記する'],
        ['単価', 'コスト ÷ 需要（注文あたり、1k クエリあたり、TB あたり）。成長と非効率を見分ける']
      ],
      pitfalls: [
        '単純な前月比の変化でチームを評価すること：成長しているプロダクトは毎月「悪く」見えてしまいます。',
        '誰も説明できない共有コストの分け方。チームは行動する代わりに方法について議論します。',
        '全員向けの大きなレポート 1 つ。各チームには、自分の行、要因、そして明確な質問 1 つが必要です。'
      ],
      uses: [
        'エンジニアリングマネージャーやプロダクトオーナーとの毎月のコストレビュー。',
        '単位コスト × 想定需要から次の四半期の予算を立てる。',
        '需要が横ばいなのに単位コストが上がっているチームを見つける。'
      ],
      interview: [
        { q: 'ショーバックとチャージバックの違いは何ですか？', a: 'ショーバックは、お金を動かさずに各チームにコストを見せます。チャージバックは、コストを各チームの予算に計上します。多くの企業は、タグ付けと共有コストの分け方が信頼されるまでショーバックから始めます。' },
        { q: 'あるチームのコストが今月 25% 増えました。これは悪いことですか？', a: 'それだけでは分かりません。需要で割ります。仕事が 25% 増えて単位コストが横ばいなら、健全な成長であり、予算もそれに合わせるべきです。需要が横ばいで単位コストが上がっているなら、何かが非効率です。' },
        { q: '共有の Kubernetes クラスターのコストをどう分けますか？', a: 'namespace やチームごとの、要求または使用した CPU 時間やメモリなど、測定した使用量の割合で分けます。チームが確認できるよう、方法も公開します。クラスターのアイドルな容量は独立した行として示せます。' }
      ]
    },

    'fo-practice': {
      facts: [
        ['フェーズ', 'FinOps Foundation のフレームワークでは 3 つ：Inform（可視化、配分）、Optimize（料金と使用量）、Operate（目標、プロセス、習慣）'],
        ['成熟度', 'crawl、walk、run。会社全体ではなく、ケイパビリティごとに判定する'],
        ['KPI', '例：持ち主のいる支出、予測誤差、コミットメントのカバレッジ、アイドルな支出、異常の修正までの時間'],
        ['人', 'エンジニア、財務、プロダクト、経営層が仕事を分担し、小さな中央チームがそれを支える']
      ],
      pitfalls: [
        '誰も支出に責任を持たないうちに、大きなコミットメントやツールから始めること。',
        '中央チームが削減をすべて自分で行うこと。そのチームが他の仕事で忙しくなると、節約が止まります。',
        'KPI が多すぎること。毎月見直す少数の KPI のほうが、誰も読まないダッシュボードより役立ちます。'
      ],
      uses: [
        'クラウドのコスト管理を始めたばかりの会社向けの、最初の 90 日計画。',
        '経営層に進捗を示し、次の重点を選ぶための四半期ごとのスコアカード。',
        '新しいチームへのタグ付け、ショーバック、アラートの導入。'
      ],
      interview: [
        { q: 'FinOps のライフサイクルの 3 つのフェーズは何ですか？', a: 'Inform：コストを可視化して配分する。Optimize：料金と使用量を改善する。Operate：目標、プロセス、習慣を整えて継続させる。チームはこれを何度も繰り返します。' },
        { q: 'FinOps の実践はどこから始めますか？', a: '通常は Inform からです：タグ付け、持ち主の明確化、ショーバック。見えない支出や持ち主のいない支出は、誰も最適化できないからです。スコアカードでどのフェーズが最も弱いかが分かります。' },
        { q: 'クラウドのコストは誰が持つべきですか？', a: 'コストを生み出すエンジニアリングチームが、財務とプロダクトをパートナーとして持ちます。中央の FinOps 機能は標準を定め、データとツールを提供し、コミットメントなどの共通の判断を担います。' }
      ]
    }
  });
})();

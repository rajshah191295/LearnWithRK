/* Vector Databases track: Real-world lessons (level 'pro'): choosing a store (pgvector vs a dedicated vector
 * database), sizing and cost, an incident with stale embeddings after a model change, multi-tenancy.
 * Uses the stage kit window.VDB from core.js. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state; numbers on stage come from fixed data and a check throws if they drift.
 * Prices are example prices; overhead factors and benchmark figures are stated assumptions. Prefix vdb-d-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var V = window.VDB, fmt = V.fmt, range = V.range, comma = V.comma;
  var moral = function (K, id, text) { return K.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var S = [];

  /* ======================= 1. Choosing a store ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    /* criterion, weight, pgvector score, dedicated score (1-5) */
    var CR = [['運用するシステムが 1 つ', 3, 5, 2], ['アプリのデータとの結合とトランザクション', 3, 5, 2], ['5,000 万ベクトルへの拡張', 2, 3, 5],
      ['ハイブリッド検索とテナント機能が組み込み', 1, 2, 5], ['チームがすでに使い慣れている', 2, 5, 2]];
    var tot = function (w) { var p = 0, d = 0; CR.forEach(function (c, i) { p += w[i] * c[2]; d += w[i] * c[3]; }); return [p, d]; };
    var W0 = CR.map(function (c) { return c[1]; }), W1 = W0.slice(); W1[2] = 5;
    var T0 = tot(W0), T1 = tot(W1);
    var MAX0 = 5 * W0.reduce(function (s, w) { return s + w; }, 0), MAX1 = 5 * W1.reduce(function (s, w) { return s + w; }, 0);
    if (T0.join() !== '48,31' || T1.join() !== '57,46' || MAX0 !== 55 || MAX1 !== 70) throw new Error('choosing-a-store: data');
    var rows = CR.map(function (c, i) { return 'vdb-d-cs-r' + i; });
    var fill = function (a, scores, w) {
      CR.forEach(function (c, i) {
        a.text(rows[i] + 'w', '× ' + w[i]);
        a.text(rows[i] + 'p', scores ? String(c[2]) : '–');
        a.text(rows[i] + 'd', scores ? String(c[3]) : '–');
      });
    };
    var totals = function (a, t, max) {
      a.text('vdb-d-cs-totp', fmt('{0} / {1}', t[0], max)); a.text('vdb-d-cs-totd', fmt('{0} / {1}', t[1], max));
      K.tone(a, 'vdb-d-cs-tot', 'green');
    };
    var base = 'vdb-d-cs-c vdb-d-cs-a vdb-d-cs-b';
    var table = base + ' vdb-d-cs-h ' + rows.join(' ');
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'choosing-a-store', title: 'ストアを選ぶ：pgvector か専用 DB か', pillar: 'アーキテクチャ', file: 'choose_store.py',
      tag: 'クライアントの事例です。すでに運用している <b>Postgres</b> の中にベクトルを置く（pgvector）か、<b>専用のベクトルデータベース</b>を使うか。重み付きの基準で選択肢を評価し、答えがどれだけ揺らぐかを試し、いつ見直すかを合意します。',
      code: [
        '# Hikari Support: pgvector or a dedicated vector DB?',
        'CRITERIA = {  # weight, pgvector, dedicated (1-5)',
        '    "one system to run":        (3, 5, 2),',
        '    "joins + transactions":     (3, 5, 2),',
        '    "scale to 50M vectors":     (2, 3, 5),',
        '    "built-in hybrid/tenancy":  (1, 2, 5),',
        '    "team already knows it":    (2, 5, 2)}',
        '',
        'def totals(c):',
        '    pg = sum(w * a for w, a, _ in c.values())',
        '    dd = sum(w * b for w, _, b in c.values())',
        '    return pg, dd',
        'print(totals(CRITERIA))                 # (48, 31)',
        '',
        'CRITERIA["scale to 50M vectors"] = (5, 3, 5)  # what if?',
        'print(totals(CRITERIA))                 # (57, 46)',
        '',
        '# pgvector, for reference (SQL):',
        '# CREATE INDEX ON docs',
        '#   USING hnsw (embedding vector_cosine_ops);',
        '# SELECT id FROM docs',
        '#   ORDER BY embedding <=> :q LIMIT 10;'
      ].join('\n'),
      html:
        I('vdb-d-cs-c', 20, 12, '<span class="vdb-d-client"><b>Hikari Support</b> · 東京のヘルプデスク SaaS · 現在 <b>3M</b> ベクトル、2 年後に 50M かも · Postgres を運用中</span>',
          { w: 760, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-d-cs-a', 20, 64, '<div class="hd">A · Postgres の pgvector</div><ul><li>ベクトル列 + <b>HNSW</b> または <b>IVFFlat</b> インデックス</li>' +
          '<li><code>&lt;-&gt;</code> L2 · <code>&lt;#&gt;</code> −内積 · <code>&lt;=&gt;</code> コサイン</li><li>同じ SQL、結合、バックアップ、アクセス規則</li></ul>',
          { w: 370, cls: 'vdb-box vdb-d-opt', tone: 'blue' }) +
        I('vdb-d-cs-b', 410, 64, '<div class="hd">B · 専用ベクトル DB</div><ul><li>スケールアウト向け：シャードとレプリカ</li>' +
          '<li>ハイブリッド検索、テナント、量子化が組み込みのことが多い</li><li>運用・保護・同期・支払いの対象が 1 つ増える</li></ul>',
          { w: 370, cls: 'vdb-box vdb-d-opt', tone: 'amber' }) +
        I('vdb-d-cs-h', 20, 192, '<span class="vdb-c g">基準</span><span class="vdb-c r" style="width:60px">重み</span><span class="vdb-c r" style="width:90px">pgvector</span>' +
          '<span class="vdb-c r" style="width:90px">専用</span>', { w: 760, h: 16, cls: 'vdb-row vdb-head' }) +
        CR.map(function (c, i) {
          return I(rows[i], 20, 212 + i * 29, '<span class="vdb-c g">' + c[0] + '</span><span class="vdb-c m r" style="width:60px">' + K.dyn(rows[i] + 'w', '× ' + c[1]) + '</span>' +
            '<span class="vdb-c m r" style="width:90px">' + K.dyn(rows[i] + 'p', '–') + '</span><span class="vdb-c m r" style="width:90px">' + K.dyn(rows[i] + 'd', '–') + '</span>',
            { w: 760, h: 26, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-d-cs-tot', 20, 358, '<span class="vdb-c g"><b>重み付き合計</b></span><span class="vdb-c r" style="width:60px"></span><span class="vdb-c m r" style="width:90px">' + K.dyn('vdb-d-cs-totp', '–') + '</span>' +
          '<span class="vdb-c m r" style="width:90px">' + K.dyn('vdb-d-cs-totd', '–') + '</span>', { w: 760, h: 30, cls: 'vdb-row', tone: 'gray' }) +
        I('vdb-d-cs-n', 20, 192, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-cs-moral', 'データがある場所から始め、いつ移るかを書いておく'),
      steps: [
        { line: [0], say: '<b>Hikari Support</b> はヘルプ記事とチケットの意味検索を求めています。現在は 3M ベクトルと、チームがよく知る Postgres データベースです。', run: function (a) {
          paint(a, 'vdb-d-cs-c');
        }, wait: 3600 },
        { line: [17, 18, 19, 20, 21], say: '選択肢 A：Postgres の拡張機能 <b>pgvector</b>。ベクトルは説明する行の隣に置かれ、HNSW や IVFFlat のインデックスと普通の SQL を使えます。', run: function (a) {
          paint(a, 'vdb-d-cs-c vdb-d-cs-a');
        }, wait: 3800 },
        { line: [0], say: '選択肢 B：<b>専用のベクトルデータベース</b>。スケールアウト向けに作られ、ハイブリッド検索やテナント機能を備えることが多いですが、運用と同期の対象が 1 つ増えます。', run: function (a) {
          paint(a, base);
        }, wait: 3800 },
        { line: [1, 2, 3, 4, 5, 6], say: '評価の前に、クライアントと<b>基準と重み</b>を合意します。ここでは運用とトランザクションが最も重要です（重み 3）。', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, false, W0);
        }, wait: 3800 },
        { line: [2, 3, 4, 5, 6], say: '各選択肢を 1〜5 で評価します。pgvector はシンプルさ、結合、スキルで勝ち、専用ストアはスケールと組み込み機能で勝ちます。', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, true, W0);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
        }, wait: 3800 },
        { line: [8, 9, 10, 11, 12], say: '重み付き合計：pgvector <b>48</b>、専用 <b>31</b>（55 点満点）。現在の要件には pgvector が合っています。', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, true, W0);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
          totals(a, T0, MAX0);
        }, wait: 3800 },
        { line: [14, 15], say: '<b>感度確認</b>：スケールがずっと重要なら（重み 2 → 5）？ pgvector 57、専用 46。判断は変わらないので頑健です。', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, true, W1);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
          a.add(rows[2], 'glow');
          totals(a, T1, MAX1);
        }, wait: 4000 },
        { line: [4], say: '判断記録に<b>見直しの条件</b>を書き、感覚ではなく事実で選択を見直せるようにします。', run: function (a) {
          paint(a, base + ' vdb-d-cs-n');
          K.tone(a, 'vdb-d-cs-n', 'amber');
          a.text('vdb-d-cs-n', '見直す時（条件の例）：<b>20M ベクトル超</b> · 調整後もゴールデンセットの <b>p95 が 100 ms 超</b> · インデックス構築が<b>メインのデータベースを乱す</b> · 顧客の契約が<b>隔離されたインデックス</b>を求める。');
        }, wait: 4200 },
        { line: [0], say: '今の要件を満たす最もシンプルなストアを選び、データで証明し、何があれば移るかを前もって合意しましょう。', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot vdb-d-cs-moral');
          fill(a, true, W0);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
          totals(a, T0, MAX0);
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Sizing and cost ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var N = 20000000, D = 1024, OVH = 1.5, REP = 2, NODE = 48, PRICE = 0.50, HOURS = 730, SSD = 0.10, PQM = 128;
    var RAW = N * D * 4 / 1e9;
    var plan = function (bpv, ssdGb) {
      var ram = N * bpv * OVH * REP / 1e9, nodes = Math.ceil(ram / NODE);
      return [ram, nodes, nodes * PRICE * HOURS + (ssdGb || 0) * REP * SSD];
    };
    var P = [plan(D * 4), plan(D * 2), plan(PQM, RAW)];
    var RECALL = [0.98, 0.98, 0.95];
    var OPT = ['float32', 'float16', 'PQ 128 B + SSD'];
    if (RAW !== 81.92 || P.map(function (p) { return p[0].toFixed(2) + '/' + p[1] + '/' + p[2].toFixed(2); }).join() !== '245.76/6/2190.00,122.88/3/1095.00,7.68/1/381.38')
      throw new Error('sizing-cost: data');
    var chain = [['raw = N × d × 4 バイト', RAW.toFixed(2) + ' GB'], ['× 1.5 インデックスのオーバーヘッド', (RAW * OVH).toFixed(2) + ' GB'],
      ['× 2 レプリカ', (RAW * OVH * REP).toFixed(2) + ' GB'], ['÷ 1 ノード 48 GB', fmt('{0} ノード', P[0][1])], ['× $0.50 × 730 h', '$' + comma(P[0][2]) + ' / 月']];
    var ch = chain.map(function (c, i) { return 'vdb-d-sz-c' + i; });
    var opts = OPT.map(function (o, i) { return 'vdb-d-sz-o' + i; });
    var MAXC = P[0][2];
    var optBars = function (a, n) { P.forEach(function (p, i) { if (i < n) a.css(opts[i] + 'b', 'width', (100 * p[2] / MAXC).toFixed(0) + '%'); }); };
    var recalls = function (a) { RECALL.forEach(function (r, i) { a.text(opts[i] + 'r', r.toFixed(2)); }); };
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'sizing-cost', title: 'サイジングとコスト', pillar: 'キャパシティ', file: 'sizing.py',
      tag: 'ベクトルインデックスの主なコストはメモリです：<b>N × d × バイト数 × オーバーヘッド × レプリカ数</b>。買う前に計算し、float32、半精度、量子化を recall の目標と比べましょう。',
      code: [
        '# Sizing a vector index · example prices',
        'import math',
        'N, D = 20_000_000, 1024',
        'OVERHEAD, REPLICAS = 1.5, 2     # assumed: measure yours',
        'NODE_GB, NODE_USD_H = 48, 0.50  # usable RAM, example',
        'SSD_USD_GB_MO = 0.10            # example price',
        '',
        'def plan(bytes_per_vec, ssd_gb=0):',
        '    ram = N * bytes_per_vec * OVERHEAD * REPLICAS / 1e9',
        '    nodes = math.ceil(ram / NODE_GB)',
        '    usd = nodes * NODE_USD_H * 730',
        '    usd += ssd_gb * REPLICAS * SSD_USD_GB_MO',
        '    return round(ram, 2), nodes, round(usd, 2)',
        '',
        'raw = N * D * 4 / 1e9',
        'print(raw)                     # 81.92 GB',
        'print(plan(D * 4))             # (245.76, 6, 2190.0)',
        'print(plan(D * 2))             # (122.88, 3, 1095.0)',
        'print(plan(128, ssd_gb=raw))   # (7.68, 1, 381.38)'
      ].join('\n'),
      html:
        I('vdb-d-sz-in', 20, 14, '<div class="hd">入力 · Lumen Docs の検索</div>' +
          '<div class="field"><i>ベクトル数 N</i><b>20,000,000</b></div><div class="field"><i>ベクトルあたりの数 d</i><b>1,024</b></div>' +
          '<div class="field"><i>レプリカ · オーバーヘッド（仮定）</i><b>2 · ×1.5</b></div><div class="field"><i>ノード RAM · 価格例</i><b>48 GB · $0.50/h</b></div>',
          { w: 360, cls: 'card', tone: 'purple' }) +
        chain.map(function (c, i) {
          return I(ch[i], 400, 14 + i * 38, '<span class="vdb-c g">' + c[0] + '</span><span class="vdb-c m r">' + c[1] + '</span>', { w: 380, h: 32, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-d-sz-oh', 20, 214, '<span class="vdb-c" style="width:150px">選択肢</span><span class="vdb-c r" style="width:90px">RAM</span><span class="vdb-c r" style="width:56px">ノード</span>' +
          '<span class="vdb-c r" style="width:96px">$ / 月</span><span class="vdb-c g"></span><span class="vdb-c r" style="width:70px">recall</span>', { w: 760, h: 16, cls: 'vdb-row vdb-head' }) +
        OPT.map(function (o, i) {
          return I(opts[i], 20, 234 + i * 38, '<span class="vdb-c m" style="width:150px">' + o + '</span><span class="vdb-c m r" style="width:90px">' + P[i][0].toFixed(2) + ' GB</span>' +
            '<span class="vdb-c m r" style="width:56px">' + P[i][1] + '</span><span class="vdb-c m r" style="width:96px">$' + comma(P[i][2]) + '</span><span class="vdb-c g">' + K.bar(opts[i] + 'b') + '</span>' +
            '<span class="vdb-c m r" style="width:70px">' + K.dyn(opts[i] + 'r', '?') + '</span>', { w: 760, h: 32, cls: 'vdb-row', tone: ['gray', 'blue', 'green'][i] });
        }).join('') +
        I('vdb-d-sz-n', 20, 352, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-sz-moral', 'RAM = N × d × バイト数 × オーバーヘッド × レプリカ数：買う前に計算する'),
      steps: [
        { line: [2, 3, 4, 5], say: 'Lumen Docs は 1,024 個の数の埋め込みで <b>2,000 万</b>チャンクの検索を計画しています。入力から始め、仮定は仮定と明記します。', run: function (a) {
          paint(a, 'vdb-d-sz-in');
        }, wait: 3600 },
        { line: [14, 15], say: 'まず生のベクトル：20M × 1,024 × 4 バイト = float32 で <b>81.92 GB</b>。', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch[0]);
          K.tone(a, ch[0], 'blue');
        }, wait: 3400 },
        { line: [3, 8], say: 'インデックスにはオーバーヘッドがあります：グラフのリンク、ID、メタデータ。<b>×1.5 と仮定</b>し、サンプルで測ります。122.88 GB。', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch.slice(0, 2).join(' '));
          K.tone(a, ch.slice(0, 2), 'blue');
        }, wait: 3600 },
        { line: [3, 8], say: '可用性のための <b>レプリカ</b> 2 つで 2 倍：RAM は合計 <b>245.76 GB</b>。', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch.slice(0, 3).join(' '));
          K.tone(a, ch.slice(0, 3), 'blue');
        }, wait: 3400 },
        { line: [9, 10, 16], say: '1 ノード 48 GB 使えるなら <b>6 ノード</b>。1 ノード 1 時間 $0.50 の例なら、月 <b>$2,190</b> ほど。', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
        }, wait: 3600 },
        { line: [17], say: '<b>半精度</b>（float16、1 つの数に 2 バイト）でメモリは半分：122.88 GB、3 ノード、<b>$1,095</b>。recall はふつうほとんど変わりませんが、測りましょう。', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh ' + ch.join(' ') + ' ' + opts.slice(0, 2).join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          a.later(200, function () { optBars(a, 2); });
        }, wait: 3800 },
        { line: [18], say: '128 バイトのコードの <b>PQ</b> なら 7.68 GB で済み、1 ノード。完全なベクトルは再スコア用に SSD へ。月 <b>$381</b> ほど。', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh ' + ch.join(' ') + ' ' + opts.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          optBars(a, 3);
        }, wait: 3800 },
        { line: [18], say: '次に品質です。チームのゴールデンセット（例）では float32 0.98、float16 0.98、PQ + 再スコア <b>0.95</b>。目標 0.95 なら PQ はぎりぎり合格、float16 には余裕があります。', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh vdb-d-sz-n ' + ch.join(' ') + ' ' + opts.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          optBars(a, 3); recalls(a);
          a.add(opts[1], 'glow');
          K.tone(a, 'vdb-d-sz-n', 'blue');
          a.text('vdb-d-sz-n', '推奨：今は <b>float16</b>（$1,095、recall 0.98）。コピーで PQ を試し、1 か月 recall が 0.95 を上回れば切り替えます。');
        }, wait: 4200 },
        { line: [0], say: 'このような 1 ページのサイジング表で、「ベクトル DB は高そう」という漠然とした話が数字のある選択になります。', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh vdb-d-sz-moral ' + ch.join(' ') + ' ' + opts.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          optBars(a, 3); recalls(a);
          a.add(opts[1], 'glow');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Incident: stale embeddings ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var X0 = 40, Y0 = 380, U = 30;
    var px = function (p) { return [X0 + p[0] * U, Y0 - p[1] * U]; };
    var DOCS = [[2, 8], [3, 9], [2.5, 6.5], [7, 3], [8, 2], [9, 4], [6, 8], [8, 7]];
    var Q1 = [2.6, 7.8], Q2 = [8.6, 3.2];
    var REC = { ok: 0.92, bad: 0.11, v2: 0.94 };
    var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
    var T = [['10:00', 'デプロイ'], ['13:40', 'チケット急増'], ['14:05', 'ロールバック'], ['2 日目', '再埋め込み'], ['3 日目', '切り替え']];
    var NDOC = 2400000, RATE = 800, DIM = 768;
    var DETECT = mins('13:40') - mins('10:00'), IMPACT = mins('14:05') - mins('10:00');
    if (DETECT !== 220 || IMPACT !== 245 || NDOC / RATE / 60 !== 50) throw new Error('stale-embeddings: data');
    var dots = DOCS.map(function (d, i) { return 'vdb-d-se-p' + i; });
    var tl = T.map(function (t, i) { return 'vdb-d-se-t' + i; });
    var tiles = ['vdb-d-se-m0', 'vdb-d-se-m1', 'vdb-d-se-m2', 'vdb-d-se-m3'];
    var idx = ['vdb-d-se-i1', 'vdb-d-se-i2', 'vdb-d-se-al'];
    var q1 = px(Q1), q2 = px(Q2);
    var metrics = function (a, rec, tickets) {
      a.text('vdb-d-se-m0v', rec.toFixed(2)); K.tone(a, tiles[0], rec < 0.5 ? 'red' : 'green');
      a.text('vdb-d-se-m3v', fmt('{0} / h', tickets)); K.tone(a, tiles[3], tickets > 10 ? 'red' : 'gray');
    };
    var tlUpTo = function (a, n, tones) { tl.forEach(function (id, i) { if (i < n) { a.show(id); K.tone(a, id, tones[i]); } }); };
    var TT = ['amber', 'red', 'green', 'blue', 'green'];
    var plane = 'vdb-d-se-plane vdb-d-se-emb ' + dots.join(' ');
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'stale-embeddings', title: '障害：モデル変更後の古い埋め込み', pillar: '障害', file: 'incident.py',
      tag: 'デプロイで<b>クエリ</b>の埋め込みモデルが切り替わり、保存済みの<b>文書</b>は古いモデルのままでした。ベクトルの大きさが同じなので何も失敗せず、検索は黙って無意味な結果を返しました。責めない振り返り：検知、ロールバック、再埋め込み、切り替え、予防。',
      code: [
        '# Incident review: query model changed, documents did not',
        'INDEX_MODEL = "embed-v1"     # model of all 2.4M docs',
        'QUERY_MODEL = "embed-v2"     # after the 10:00 deploy',
        'DIM = {"embed-v1": 768, "embed-v2": 768}  # same size!',
        '',
        'GOLDEN = {"v1": 0.92, "mixed": 0.11, "v2": 0.94}  # recall@10',
        '',
        'def minutes(hhmm):',
        '    h, m = map(int, hhmm.split(":"))',
        '    return h * 60 + m',
        'print(minutes("13:40") - minutes("10:00"))  # 220 to detect',
        'print(minutes("14:05") - minutes("10:00"))  # 245 of impact',
        '',
        'DOCS, PER_SEC = 2_400_000, 800',
        'print(DOCS / PER_SEC / 60, "min")   # 50.0 to re-embed',
        '# build docs_v2 beside docs_v1, check GOLDEN["v2"],',
        '# then point the alias "search" at docs_v2',
        '',
        'def check(query_model, index_model):   # the guard',
        '    if query_model != index_model:',
        '        raise ValueError(f"{query_model} vs {index_model}")',
        'try:',
        '    check(QUERY_MODEL, INDEX_MODEL)',
        'except ValueError as e:',
        '    print("blocked:", e)'
      ].join('\n'),
      html:
        T.map(function (t, i) { return I(tl[i], 20 + i * 154, 10, t[0] + '<small>' + t[1] + '</small>', { w: 146, cls: 'vdb-box vdb-d-time', tone: 'gray' }); }).join('') +
        I('vdb-d-se-plane', 20, 64, '<i class="vdb-ax y">embed-v1 の文書空間</i>', { w: 330, h: 326, cls: 'vdb-plane' }) +
        DOCS.map(function (d, i) { var p = px(d); return I(dots[i], p[0], p[1], '', { cls: 'vdb-dot', tone: i < 3 ? 'green' : 'gray' }); }).join('') +
        I('vdb-d-se-q1', q1[0], q1[1], '<b>クエリ（v1）</b>', { cls: 'vdb-dot vdb-q dn' }) +
        I('vdb-d-se-q2', q2[0], q2[1], '<b>クエリ（v2）</b>', { cls: 'vdb-dot vdb-q up' }) +
        I('vdb-d-se-emb', 370, 64, '<span class="vdb-lbl">query embedder</span> <b>' + K.dyn('vdb-d-se-embv', 'embed-v1') + '</b> · <span class="vdb-lbl">文書</span> <b>embed-v1</b> · ' + DIM + ' dims',
          { w: 410, cls: 'vdb-box', tone: 'green' }) +
        [['ゴールデンセット recall@10', REC.ok.toFixed(2)], ['ログのエラー', '0'], ['p95 latency', '42 ms'], ['support tickets', '3 / h']].map(function (t, i) {
          return I(tiles[i], 370 + (i % 2) * 210, 120 + Math.floor(i / 2) * 74, '<i>' + t[0] + '</i><b>' + (i === 0 || i === 3 ? K.dyn(tiles[i] + 'v', t[1]) : t[1]) + '</b>',
            { w: 200, h: 64, cls: 'vdb-tile', tone: 'gray' });
        }).join('') +
        I('vdb-d-se-i1', 370, 120, '<div class="vdb-d-idx">docs_v1<small>embed-v1 · 稼働中</small></div>', { w: 190, cls: 'vdb-box', tone: 'green' }) +
        I('vdb-d-se-i2', 590, 120, '<div class="vdb-d-idx">docs_v2<small>' + K.dyn('vdb-d-se-i2v', 'embed-v2 · 構築中、50 分') + '</small></div>', { w: 190, cls: 'vdb-box', tone: 'blue' }) +
        I('vdb-d-se-al', 370, 186, '<div class="vdb-d-idx">' + K.dyn('vdb-d-se-alv', 'エイリアス「search」→ docs_v1') + '</div>', { w: 410, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-d-se-n', 370, 272, '–', { w: 410, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-se-moral', 'クエリと文書は同じモデルで：埋め込みにバージョンを付ける'),
      steps: [
        { line: [1, 5], say: '普段の日：ヘルプ記事もクエリも <b>embed-v1</b> で埋め込みます。返金の質問は返金の記事のそばに落ち、ゴールデンセット recall は <b>0.92</b>。', run: function (a) {
          paint(a, plane + ' vdb-d-se-q1 ' + tiles.join(' '));
          metrics(a, REC.ok, 3);
        }, wait: 3800 },
        { line: [2, 3], say: '10:00：ライブラリの更新で<b>クエリ</b>の埋め込みが embed-v2 に切り替わります。これも <b>768 個の数</b>を返すので、すべての呼び出しが成功します。', run: function (a) {
          paint(a, plane + ' vdb-d-se-q1 ' + tiles.join(' '));
          tlUpTo(a, 1, TT);
          metrics(a, REC.ok, 3);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
        }, wait: 3800 },
        { line: [3], say: 'しかし v2 は<b>別の空間</b>にあります。同じ返金の質問が、v1 の文書の中の関係ない場所に落ちます。距離は意味を失います。', run: function (a) {
          paint(a, plane + ' vdb-d-se-q2 ' + tiles.join(' '));
          tlUpTo(a, 1, TT);
          metrics(a, REC.ok, 3);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
          K.tone(a, dots.slice(3, 6), 'red'); a.add(dots.slice(3, 6), 'glow');
        }, wait: 4000 },
        { line: [5], say: 'エラーなし、レイテンシーも普通なので、通知は鳴りません。下がったのは品質だけ：ゴールデンセット recall は <b>0.11</b> のはずですが、本番では誰も測っていません。', run: function (a) {
          paint(a, plane + ' vdb-d-se-q2 ' + tiles.join(' '));
          tlUpTo(a, 1, TT);
          metrics(a, REC.bad, 3);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
          K.tone(a, dots.slice(3, 6), 'red');
          K.tone(a, [tiles[1], tiles[2]], 'green');
        }, wait: 4000 },
        { line: [10], say: '13:40：サポートチケットが 1 時間 3 件から <b>27 件</b>に急増（「検索がでたらめな記事を出す」）。検知に <b>3 時間 40 分</b>かかり、しかも顧客からでした。', run: function (a) {
          paint(a, plane + ' vdb-d-se-q2 ' + tiles.join(' '));
          tlUpTo(a, 2, TT);
          metrics(a, REC.bad, 27);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
          K.tone(a, dots.slice(3, 6), 'red');
          K.tone(a, [tiles[1], tiles[2]], 'green');
        }, wait: 4000 },
        { line: [11], say: '14:05：クエリの埋め込みを v1 に<b>ロールバック</b>。recall はすぐ 0.92 に戻ります。影響は合計 <b>4 時間 05 分</b>。まず被害を抑え、それからきちんと直します。', run: function (a) {
          paint(a, plane + ' vdb-d-se-q1 ' + tiles.join(' '));
          tlUpTo(a, 3, TT);
          metrics(a, REC.ok, 3);
        }, wait: 3800 },
        { line: [13, 14, 15], say: '正しい更新：2.4M 件の文書をすべて v2 で<b>新しいインデックス</b> docs_v2 に再埋め込みします。毎秒 800 件で <b>50 分</b>。その間も docs_v1 が応答します。', run: function (a) {
          paint(a, 'vdb-d-se-emb ' + idx.join(' '));
          tlUpTo(a, 4, TT);
          K.tone(a, 'vdb-d-se-emb', 'green');
        }, wait: 4000 },
        { line: [15, 16], say: 'v2 のクエリで docs_v2 をゴールデンセットで試験：<b>0.94</b>、以前より良い結果です。そして<b>エイリアス</b>を 1 手順で docs_v2 に切り替え、すぐ戻せるよう docs_v1 は残します。', run: function (a) {
          paint(a, 'vdb-d-se-emb ' + idx.join(' '));
          tlUpTo(a, 5, TT);
          a.text('vdb-d-se-embv', 'embed-v2');
          a.text('vdb-d-se-i2v', 'embed-v2 · 稼働中 · recall 0.94');
          a.text('vdb-d-se-alv', 'エイリアス「search」→ docs_v2');
          K.tone(a, 'vdb-d-se-i2', 'green'); K.tone(a, 'vdb-d-se-i1', 'gray');
          K.tone(a, 'vdb-d-se-emb', 'green');
        }, wait: 4200 },
        { line: [18, 19, 20, 21, 22, 23, 24], say: '予防：すべてのインデックスに<b>モデル ID</b> を保存し、別モデルからのクエリを拒否し、ゴールデンセットを CI とデプロイ後のカナリアで流します。', run: function (a) {
          paint(a, 'vdb-d-se-emb vdb-d-se-n vdb-d-se-moral ' + idx.join(' '));
          tlUpTo(a, 5, TT);
          a.text('vdb-d-se-embv', 'embed-v2');
          a.text('vdb-d-se-i2v', 'embed-v2 · 稼働中 · recall 0.94');
          a.text('vdb-d-se-alv', 'エイリアス「search」→ docs_v2');
          K.tone(a, 'vdb-d-se-i2', 'green'); K.tone(a, 'vdb-d-se-i1', 'gray');
          K.tone(a, 'vdb-d-se-emb', 'green');
          K.tone(a, 'vdb-d-se-n', 'blue');
          a.text('vdb-d-se-n', '責めない結論：システムが黙った不一致を許していました。直すのは<b>ガード</b>と<b>品質の通知</b>で、人ではありません。');
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 4. Multi-tenancy ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var TEN = 1200, SMALL = 1180, LARGE = 20, P95 = 40, P95_NOISY = 180;
    if (SMALL + LARGE !== TEN || P95_NOISY / P95 !== 4.5) throw new Error('multi-tenancy: data');
    /* dots inside the shared index: tenant (0 A, 1 B, 2 C), x, y */
    var DT = [[0, 290, 110], [1, 330, 130], [2, 380, 105], [0, 420, 150], [2, 470, 120], [1, 510, 160], [2, 300, 190], [0, 350, 210],
      [2, 400, 180], [1, 450, 220], [2, 500, 200], [0, 530, 240], [2, 320, 250], [1, 380, 240], [2, 460, 260]];
    var TC = ['blue', 'amber', 'green'], TN = ['A', 'B', 'C'];
    var dts = DT.map(function (d, i) { return 'vdb-d-mt-d' + i; });
    var own = ['vdb-d-mt-x0', 'vdb-d-mt-x1', 'vdb-d-mt-x2'];
    var tiles = ['vdb-d-mt-t0', 'vdb-d-mt-t1', 'vdb-d-mt-t2'];
    var tenDots = function (t) { return dts.filter(function (id, i) { return DT[i][0] === t; }); };
    var dimOthers = function (a, keep) { DT.forEach(function (d, i) { if (keep.indexOf(d[0]) < 0) a.add(dts[i], 'dim'); }); };
    var res = function (a, list) { a.text('vdb-d-mt-rv', list); };
    var shared = 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-sh vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res ' + dts.join(' ');
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'multi-tenancy', title: 'マルチテナント', pillar: 'SaaS', file: 'tenancy.py',
      tag: '1 つの検索サービスに多くの顧客。<b>テナント条件付きの共有インデックス</b>は安いですが、すべてのクエリに条件が必要です。<b>テナントごとのインデックス</b>は設計で隔離できますが高くつきます。多くの SaaS は両方を組み合わせます。',
      code: [
        '# Hikari Support: one search service, 1,200 tenants',
        'TENANTS = {"small": 1180, "large": 20}  # <50k / >1M vectors',
        '',
        'def search(index, q_vec, token, k=10):',
        '    tenant = token["tenant"]   # from the signed token,',
        '    if not tenant:             # never from the request body',
        '        raise PermissionError("no tenant")',
        '    return index.query(q_vec, k=k,',
        '                       filter={"tenant_id": tenant})',
        '',
        'def route(size):               # tiered layout',
        '    return "own index" if size == "large" else "shared + filter"',
        '',
        'print(sum(TENANTS.values()))   # 1200',
        'print(route("small"), "|", route("large"))',
        '',
        '# CI test: a tenant-A token must never see tenant-B ids',
        '# offboarding: drop the tenant index, or delete by',
        '# filter and compact the shared index'
      ].join('\n'),
      html: LL.svg(K.wire('vdb-d-mt-w0', 'M 120 116 L 120 150', { cls: 'vdb-w' }) + K.wire('vdb-d-mt-w1', 'M 222 184 L 262 184', { cls: 'vdb-w' }) +
        K.wire('vdb-d-mt-w2', 'M 562 184 L 586 184', { cls: 'vdb-w' })) +
        [['テナント', comma(TEN)], ['小 · 5 万ベクトル未満', comma(SMALL)], ['大 · 100 万ベクトル超', String(LARGE)]].map(function (t, i) {
          return I(tiles[i], 20 + i * 256, 300, '<i>' + t[0] + '</i><b>' + t[1] + '</b>', { w: 248, h: 64, cls: 'vdb-tile', tone: ['purple', 'blue', 'green'][i] });
        }).join('') +
        I('vdb-d-mt-u', 20, 70, '<b>' + K.dyn('vdb-d-mt-uv', 'テナント A のユーザー') + '</b><small style="display:block" class="vdb-lbl">トークン：tenant = A</small>', { w: 200, cls: 'vdb-box', tone: 'blue' }) +
        I('vdb-d-mt-api', 20, 156, '<div class="hd">検索 API</div>' + K.dyn('vdb-d-mt-apiv', '条件 tenant_id = A を追加'), { w: 200, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-d-mt-sh', 264, 70, '<span class="vdb-lbl">' + K.dyn('vdb-d-mt-shv', '共有インデックス · tenant_id でタグ付け') + '</span>', { w: 296, h: 216, cls: 'vdb-box', tone: 'gray' }) +
        DT.map(function (d, i) { return I(dts[i], d[1], d[2], '<b>' + TN[d[0]] + '</b>', { cls: 'vdb-dot vdb-sm', tone: TC[d[0]] }); }).join('') +
        own.map(function (id, t) {
          return I(id, 264, 70 + t * 74, '<div class="vdb-d-idx">' + fmt('テナント {0} のインデックス', TN[t]) + '<small>' + K.dyn(id + 'v', '専用コレクション / 名前空間') + '</small></div>', { w: 296, h: 64, cls: 'vdb-box', tone: TC[t] });
        }).join('') +
        I('vdb-d-mt-res', 588, 70, '<div class="hd">results</div><span class="vdb-d-res">' + K.dyn('vdb-d-mt-rv', '') + '</span>', { w: 192, h: 216, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-d-mt-n', 20, 300, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-mt-moral', '安く済むところは隔離し、それ以外では条件を必ず強制する'),
      steps: [
        { line: [0, 1], say: 'Hikari Support は 1 つの検索サービスで <b>1,200</b> 社の顧客企業（テナント）に対応しています。ほとんどは小規模で、20 社がとても大規模です。', run: function (a) {
          paint(a, tiles.join(' '));
        }, wait: 3400 },
        { line: [3, 7, 8], say: 'モデル 1：<b>共有インデックス 1 つ</b>。すべてのベクトルに tenant_id があり、すべてのクエリに<b>条件 tenant_id = A</b> を付けます。テナント A には A の文書だけが見えます。', run: function (a) {
          paint(a, shared + ' ' + tiles.join(' '));
          dimOthers(a, [0]);
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 3800 },
        { line: [7, 8], say: 'ところが新しい「似たチケット」エンドポイントが<b>条件なし</b>で出荷されます。テナント A のユーザーに<b>テナント B</b> の文書が見えます。これはバグではなくデータ漏えいです。', run: function (a) {
          paint(a, shared + ' vdb-d-mt-n');
          a.text('vdb-d-mt-apiv', '条件：（なし！）'); K.tone(a, 'vdb-d-mt-api', 'red');
          res(a, 'A-doc-12<br>B-doc-31<br>A-doc-40');
          K.tone(a, 'vdb-d-mt-res', 'red');
          tenDots(1).forEach(function (id) { a.add(id, 'glow'); });
          K.tone(a, 'vdb-d-mt-n', 'red');
          a.text('vdb-d-mt-n', '1 行の抜けで別の顧客のデータが露出しました。開発者全員が覚えていることに頼る条件は、いつか忘れられます。');
        }, wait: 4200 },
        { line: [4, 5, 6, 16], say: '修正：API がテナントを<b>署名付きトークン</b>から取り、自分で条件を付けます。テナントのないクエリは拒否し、A が決して B を見られないことを CI テストで確かめます。', run: function (a) {
          paint(a, shared + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', 'トークンからの条件 · 強制'); K.tone(a, 'vdb-d-mt-api', 'green');
          dimOthers(a, [0]);
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 4000 },
        { line: [10, 11], say: 'モデル 2：<b>テナントごとのインデックス</b>（コレクションまたは名前空間）。構造で隔離でき、テナントごとの設定と簡単な削除が可能です。ただし 1,200 個のインデックスの多くは小さく、オーバーヘッドが増えます。', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res ' + own.join(' ') + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', 'テナント A のインデックスへ振り分け'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.add([own[1], own[2]], 'dim');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 4000 },
        { line: [1], say: '<b>騒がしい隣人</b>：共有インデックスで大きなテナント C が 3M ベクトルを再インデックスします。変更したのは C だけなのに、全員の p95 が 40 ms から <b>180 ms</b> に上がります（例）。', run: function (a) {
          paint(a, shared + ' vdb-d-mt-n');
          a.text('vdb-d-mt-apiv', 'トークンからの条件 · 強制'); K.tone(a, 'vdb-d-mt-api', 'green');
          tenDots(2).forEach(function (id) { a.add(id, 'glow'); });
          res(a, 'p95 40 ms → 180 ms');
          K.tone(a, 'vdb-d-mt-res', 'amber');
          K.tone(a, 'vdb-d-mt-n', 'amber');
          a.text('vdb-d-mt-n', '資源を共有すれば痛みも共有：大きなテナントの一括処理が小さなテナントを遅くします。');
        }, wait: 4000 },
        { line: [10, 11, 14], say: 'モデル 3、<b>段階分け</b>：1,180 の小さなテナントは条件を強制した 1 つのインデックスを共有し、<b>20 の大きな</b>テナントはそれぞれ専用を持ちます。多数には安く、重いテナントは隔離。', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res ' + own.join(' ') + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', '小 → 共有 · 大 → 専用'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.text(own[0] + 'v', '共有 · 小さなテナント 1,180');
          a.text(own[1] + 'v', '大きなテナント · 専用インデックス');
          a.text(own[2] + 'v', '大きなテナント · 専用インデックス');
          K.tone(a, own[0], 'purple');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 4200 },
        { line: [17, 18], say: '<b>退会処理</b>：テナントが去るとき、専用インデックスを消すのは一瞬で完全です。共有インデックスでは条件で削除し、圧縮して墓石を消します。', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res vdb-d-mt-n ' + own.join(' '));
          a.text('vdb-d-mt-apiv', '小 → 共有 · 大 → 専用'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.text(own[0] + 'v', '共有 · 条件で削除 + 圧縮');
          a.text(own[1] + 'v', 'テナント退会 · インデックス削除');
          a.text(own[2] + 'v', '大きなテナント · 専用インデックス');
          K.tone(a, own[0], 'purple'); K.tone(a, own[1], 'red'); a.add(own[1], 'dim');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
          K.tone(a, 'vdb-d-mt-n', 'blue');
          a.text('vdb-d-mt-n', '契約では削除の証明がよく求められます。各テナントのベクトル、バックアップ、レプリカがどこにあるかを把握しましょう。');
        }, wait: 4200 },
        { line: [0], say: '段階ごとに隔離を選び、テナント条件を忘れられない仕組みに：1 か所で強制し、CI でテストする。', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res vdb-d-mt-moral ' + own.join(' ') + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', '小 → 共有 · 大 → 専用'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.text(own[0] + 'v', '共有 · 小さなテナント 1,180');
          a.text(own[1] + 'v', '大きなテナント · 専用インデックス');
          a.text(own[2] + 'v', '大きなテナント · 専用インデックス');
          K.tone(a, own[0], 'purple');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choosing-a-store': {
      facts: [['pgvector', 'ベクトル型、距離演算子、HNSW / IVFFlat インデックスを加える Postgres の拡張機能'],
        ['pgvector operators', '&lt;-&gt; L2 距離 · &lt;#&gt; 負の内積 · &lt;=&gt; コサイン距離'],
        ['専用ベクトル DB', 'ベクトル検索を中心に作られたデータベース。たいていスケールアウト、絞り込み、ハイブリッド機能を持つ'],
        ['判断記録', '選択肢、基準、スコア、判断、見直しの条件をまとめた短いメモ']],
      pitfalls: ['自分のゴールデンセットではなく、流行や他人のデータのベンチマークで選ぶ。',
        '同期のコストを忘れる：別のストアでは、挿入・更新・削除がすべて 2 つのシステムに届く必要がある。',
        '見直しの条件を書かず、選択が二度と見直されないか、毎月議論し直しになる。'],
      uses: ['すでに Postgres を運用している中小規模の製品は、まず pgvector から始めることが多い。',
        'とても大規模、または高トラフィックの検索は、専用のスケールアウト型ストアに移ることが多い。',
        '概念実証：シンプルに始め、測ってから決める。'],
      interview: [{ q: 'pgvector で Postgres にベクトルを置き続けるのはどんな時ですか？', a: 'データがすでに Postgres にあり、規模が適切な 1 つのデータベースに収まり、結合・トランザクション・運用するシステムが 1 つであることを重視する時。' },
        { q: '別のベクトルデータベースの見えにくいコストは何ですか？', a: '信頼できる情報源との同期の維持、そして保護・監視・バックアップ・支払いの対象がもう 1 つ増えること。' }]
    },
    'sizing-cost': {
      facts: [['生のサイズ', 'N × d × 1 つの数のバイト数（float32 = 4、float16 = 2）'],
        ['インデックスのオーバーヘッド', '生のベクトルに加わるグラフのリンク、ID、メタデータ。サンプルで測る'],
        ['レプリカ', 'メモリにコピーの数を掛ける'],
        ['量子化', 'PQ や 8 ビットのコードでメモリを削る。recall を守るため再スコアの手順を付けることが多い']],
      pitfalls: ['生のベクトルだけでサイジングし、オーバーヘッドとレプリカを忘れる。',
        'RAM 使用率 100% で計画する。成長、再構築、圧縮のための余裕を残す。',
        'recall を見ずにコストだけで選択肢を比べる。'],
      uses: ['新しい意味検索や RAG 機能の予算申請。',
        'float32、float16、量子化インデックスの選択。',
        '四半期ごとに文書数が増えるときのキャパシティ計画。'],
      interview: [{ q: '1,024 個の float32 からなるベクトル 20M 本、オーバーヘッド 1.5 倍、レプリカ 2 つで RAM はいくら？', a: '20M × 1,024 × 4 B = 81.92 GB、× 1.5 = 122.88 GB、× 2 = 245.76 GB。' },
        { q: '品質をあまり落とさずにメモリを減らすには？', a: 'float16 や量子化（例えば PQ）を使い、完全なベクトルは再スコア用に SSD に置き、ゴールデンセットで recall を確かめる。' }]
    },
    'stale-embeddings': {
      facts: [['埋め込み空間', 'モデルごとに固有。2 つのモデルのベクトルは比べられない'],
        ['黙った失敗', 'ベクトルの大きさが同じならエラーにならず、品質だけが下がる'],
        ['インデックスのエイリアス', 'バージョン付きインデックスを指す固定の名前。1 手順で切り替える'],
        ['ゴールデンセット', '良い結果がわかっている固定のクエリ。変更のたびに流す']],
      pitfalls: ['文書を再埋め込みせずにクエリのモデルを更新する（またはその逆）。',
        'エラーとレイテンシーだけを監視し、結果の品質を見ない。',
        '切り替え直後に古いインデックスを消し、すぐ戻せなくする。'],
      uses: ['計画的な埋め込みモデルの更新：新しいインデックスに再埋め込みし、評価し、エイリアスを切り替える。',
        'モデル名とバージョンをインデックスのメタデータに保存し、クエリのたびに確かめる。',
        'デプロイ直後にゴールデンセットを流すカナリア確認。'],
      interview: [{ q: 'クエリのモデルが変わったのに、何も失敗しなかったのはなぜですか？', a: '新しいモデルも同じ長さのベクトルを返したので、すべての処理は有効でした。数の意味が違っただけです。' },
        { q: '埋め込みモデルを安全に更新するには？', a: 'すべての文書を新しいインデックスに再埋め込みし、ゴールデンセットで評価し、エイリアスを 1 手順で切り替え、ロールバック用に古いインデックスを残す。' }]
    },
    'multi-tenancy': {
      facts: [['テナント', 'データを分けておかなければならない 1 つの顧客組織'],
        ['共有インデックス + 条件', '安くてシンプル。テナント条件はすべてのクエリで強制が必要'],
        ['テナントごとのインデックス', 'テナントごとのコレクションや名前空間：強い隔離、オーバーヘッド増'],
        ['騒がしい隣人', '共有資源で、あるテナントの負荷が他を劣化させること'],
        ['段階分けテナント', '小さなテナントは共有、大きなテナントは隔離']],
      pitfalls: ['テナント ID を認証済みトークンではなくリクエスト本文から取る。',
        '強制する 1 つの層ではなく、各エンドポイントが条件を付けることに頼る。',
        '墓石だけでテナントを削除して圧縮せず、データがディスクに残ったままになる。'],
      uses: ['各顧客の自社文書に対する B2B SaaS の検索や RAG 機能。',
        '専用インデックスを隔離機能として売るエンタープライズプラン。',
        '騒がしい隣人を抑えるテナントごとのクォータとレート制限。'],
      interview: [{ q: '共有ベクトルインデックスでテナント間の漏えいを防ぐには？', a: 'テナントを認証トークンから取り、サーバー側の 1 つの層で条件を注入し、条件のないクエリを拒否し、CI でテストする。' },
        { q: 'テナントに専用インデックスを与えるのはどんな時ですか？', a: '規模が大きい、契約上の隔離が必要、または負荷が他を乱す時。小さなテナントは条件を強制して共有できる。' }]
    }
  });
})();

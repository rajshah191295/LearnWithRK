/* Docker & Kubernetes track: Intermediate lessons (level 'mid'): multi-stage builds, image size & build cache,
 * Docker Compose, networking between containers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and wires), so jumping lands on the
 * same picture as playback. Every class and id starts with dk-m- (CSS: intermediate.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift. Image sizes and build times are
 * example figures, close to what you see in practice but not measurements.
 * People, companies and figures are fictional examples (KumoCart is a made-up Tokyo online shop). */
(function () {
  'use strict';
  var I0 = LL.item, svg = LL.svg, wire0 = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var mb = function (v) { return comma(v) + ' MB'; };

  /* a registry per lesson: every stage item and wire goes through it, so paint() can hide everything else */
  var reg = function () {
    var items = [], wires = [];
    var split = function (s) { return [].concat(s || []).join(' ').trim().split(/\s+/).filter(Boolean); };
    return {
      I: function (id, x, y, html, o) { items.push(id); return I0(id, x, y, html, o); },
      W: function (id, d, o) { wires.push(id); return wire0(id, d, o); },
      moral: function (id, text) { items.push(id); return I0(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      paint: function (a, shown, drawn) {
        var on = split(shown), dw = split(drawn);
        var off = items.filter(function (id) { return on.indexOf(id) < 0; });
        var woff = wires.filter(function (id) { return dw.indexOf(id) < 0; });
        if (off.length) a.hide(off);
        if (on.length) a.show(on);
        if (woff.length) a.rm(woff, 'drawn');
        if (dw.length) a.draw(dw);
      }
    };
  };

  var S = [];

  /* ======================= 1. Multi-stage builds ======================= */
  /* instruction, what the layer holds, size in MB (example sizes) */
  var MS_B = [
    ['FROM node:22 AS build', 'フルのベース：OS・コンパイラ・npm', 1100],
    ['RUN npm ci', 'すべての依存関係（開発ツールも）', 420],
    ['COPY . .', 'ソースコードとテスト', 30],
    ['RUN npm run build', 'dist/：コンパイル済みアプリ', 12]
  ];
  var MS_R = [
    ['FROM node:22-slim', '小さなベース：Node だけ', 220],
    ['COPY --from=build …', 'node_modules（本番用のみ）', 95],
    ['COPY --from=build …', 'dist/', 12],
    ['USER node · CMD', '設定のみ、ファイルなし', 0]
  ];
  var MS_PROD = 95;                                   /* node_modules after npm prune --omit=dev */
  var MS_BT = sum(MS_B.map(function (l) { return l[2]; }));
  var MS_RT = sum(MS_R.map(function (l) { return l[2]; }));
  var MS_SAVE = Math.round(100 * (1 - MS_RT / MS_BT));
  if (MS_BT !== 1562 || MS_RT !== 327 || MS_SAVE !== 79 || MS_R[1][2] !== MS_PROD || MS_R[2][2] !== MS_B[3][2])
    throw new Error('multi-stage: data drifted');
  var MS_MAX = MS_B[0][2];
  var layer = function (R, id, x, y, l, t) {
    return R.I(id, x, y, '<b class="dk-m-ln">' + l[0] + '</b><b class="dk-m-lv">' + (l[2] ? mb(l[2]) : '0 MB') + '</b>' +
      '<span class="dk-m-ld">' + l[1] + '</span><i class="dk-m-lb" style="width:' + (100 * l[2] / MS_MAX).toFixed(1) + '%"></i>',
      { w: 360, h: 44, cls: 'dk-m-layer ' + t + ' hidden' });
  };
  (function () {
    var R = reg();
    var B = ids('dk-m-ms-b', 4), RR = ids('dk-m-ms-r', 4);
    var html = svg() +
      R.I('dk-m-ms-hb', 20, 12, 'ステージ 1 · <b>ビルド</b>', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ms-hr', 420, 12, 'ステージ 2 · <b>実行</b>（出荷するイメージ）', { cls: 'dk-m-h hidden' }) +
      MS_B.map(function (l, i) { return layer(R, B[i], 20, 36 + i * 50, l, 'blue'); }).join('') +
      MS_R.map(function (l, i) { return layer(R, RR[i], 420, 36 + i * 50, l, 'green'); }).join('') +
      R.I('dk-m-ms-pr', 150, 64, '<span class="chip amber">npm prune → ' + mb(MS_PROD) + ' が残る</span>', { cls: 'hidden' }) +
      R.I('dk-m-ms-tb', 20, 240, '<i>ステージ 1 をそのまま出荷すると</i><b>' + mb(MS_BT) + '</b>', { w: 360, cls: 'dk-m-total blue hidden' }) +
      R.I('dk-m-ms-tr', 420, 240, '<i>最終イメージ</i><b>' + mb(MS_RT) + '</b>', { w: 360, cls: 'dk-m-total green hidden' }) +
      R.I('dk-m-ms-st', 90, 120, '<span class="badge" style="--c:var(--red)">ビルド後に破棄</span>', { cls: 'dk-m-stamp hidden' }) +
      R.I('dk-m-ms-c0', 20, 296, '<span>1 ステージ（ビルド＝出荷）</span><span class="dk-m-track"><i id="dk-m-ms-c0b"></i></span><b>' + mb(MS_BT) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-cmp blue hidden' }) +
      R.I('dk-m-ms-c1', 20, 334, '<span>マルチステージ：<b>−' + MS_SAVE + '%</b></span><span class="dk-m-track"><i id="dk-m-ms-c1b"></i></span><b>' + mb(MS_RT) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-cmp green hidden' }) +
      R.moral('dk-m-ms-moral', 'すべてを使ってビルドし、動くものだけを出荷する');
    var bars = function (a, on) {
      a.css('dk-m-ms-c0b', 'width', on ? '100%' : '0');
      a.css('dk-m-ms-c1b', 'width', on ? (100 * MS_RT / MS_BT).toFixed(1) + '%' : '0');
    };
    var base = function (a, shown, gone) {
      R.paint(a, shown);
      if (gone) a.add(B, 'dk-m-gone'); else a.rm(B, 'dk-m-gone');
      bars(a, gone);
    };
    var head = 'dk-m-ms-hb ' + B.join(' ');
    var full = head + ' dk-m-ms-tb dk-m-ms-hr ' + RR.join(' ') + ' dk-m-ms-tr';
    S.push({
      level: 'mid', id: 'multi-stage', title: 'マルチステージビルド', pillar: 'イメージ', file: 'web/Dockerfile', lang: 'dockerfile',
      tag: 'Dockerfile には <b>複数の FROM ステージ</b> を書けます。ツールがそろった大きなステージでビルドし、<b>成果物だけ</b> を小さな最終ステージにコピーします。',
      code: [
        '# syntax=docker/dockerfile:1',
        '# Stage 1: build (compilers + dev deps)',
        'FROM node:22 AS build',
        'WORKDIR /src',
        'COPY package.json package-lock.json ./',
        'RUN npm ci',
        'COPY . .',
        'RUN npm run build',
        'RUN npm prune --omit=dev',
        '',
        '# Stage 2: runtime (only what runs)',
        'FROM node:22-slim',
        'WORKDIR /app',
        'COPY --from=build /src/node_modules ./node_modules',
        'COPY --from=build /src/dist ./dist',
        'USER node',
        'CMD ["node", "dist/server.js"]'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 3], say: 'KumoCart のストアフロントは Node アプリです。ステージ 1 はフル版の <b>node:22</b> イメージから始まります。中身は ' + mb(MS_B[0][2]) + ' の OS・コンパイラ・npm。ビルドには便利ですが、出荷するには重すぎます。', run: function (a) {
          base(a, 'dk-m-ms-hb ' + B[0]);
        }, wait: 3400 },
        { line: [4, 5], say: '<b>npm ci</b> は TypeScript コンパイラやテストランナーなどの開発ツールも含め、すべての依存関係を入れます。さらに ' + mb(MS_B[1][2]) + '.', run: function (a) {
          base(a, 'dk-m-ms-hb ' + B.slice(0, 2).join(' '));
          a.flash(B[1]);
        }, wait: 3400 },
        { line: [6, 7], say: 'ソースをコピーしてコンパイルします。実際に動く部分 <b>dist/</b> はわずか ' + mb(MS_B[3][2]) + '。このステージをそのまま出荷すると <b>' + mb(MS_BT) + '</b> のイメージになります。', run: function (a) {
          base(a, head + ' dk-m-ms-tb');
          a.flash('dk-m-ms-tb');
        }, wait: 3600 },
        { line: [8], say: '<b>npm prune --omit=dev</b> が開発専用パッケージを消すので、残った node_modules は本番用コードの ' + mb(MS_PROD) + ' だけになります。', run: function (a) {
          base(a, head + ' dk-m-ms-tb dk-m-ms-pr');
          a.flash('dk-m-ms-pr');
        }, wait: 3400 },
        { line: [10, 11, 12], say: '2 つ目の <b>FROM</b> で、<b>node:22-slim</b>（' + mb(MS_R[0][2]) + '）から新しいステージが始まります。ステージ 1 のものは、コピーしない限り何も持ち込まれません。', run: function (a) {
          base(a, head + ' dk-m-ms-tb dk-m-ms-pr dk-m-ms-hr ' + RR[0]);
          a.flash(RR[0]);
        }, wait: 3400 },
        { line: [13, 14], say: '<b>COPY --from=build</b> はステージ 1 からフォルダを 2 つだけ取り出します。本番用 node_modules（' + mb(MS_PROD) + '）と dist/（' + mb(MS_B[3][2]) + '）だけで、ほかには何も取りません。', run: function (a) {
          base(a, head + ' dk-m-ms-tb dk-m-ms-pr dk-m-ms-hr ' + RR.slice(0, 3).join(' '));
          a.send(B[1], RR[1], mb(MS_PROD), 'ok');
          a.later(500, function () { a.send(B[3], RR[2], mb(MS_B[3][2]), 'ok'); });
        }, wait: 3600 },
        { line: [15, 16], say: '<b>USER node</b> で root をやめ、<b>CMD</b> で起動方法を指定します。増えるのは設定だけで、容量は増えません。最終イメージは <b>' + mb(MS_RT) + '</b> です。', run: function (a) {
          base(a, full);
          a.flash('dk-m-ms-tr');
        }, wait: 3400 },
        { line: [11], say: 'イメージになるのは <b>最後のステージ</b> だけです。ステージ 1 はローカルのビルドキャッシュに残り、レジストリには載りません： ' + mb(MS_BT) + ' → ' + mb(MS_RT) + ', <b>' + MS_SAVE + '% 小さく</b> なり、push・pull・スキャンが速くなります。', run: function (a) {
          base(a, full + ' dk-m-ms-st dk-m-ms-c0 dk-m-ms-c1', true);
        }, wait: 4000 },
        { line: [2, 11], say: 'ファイルが少なければ、攻撃者やスキャナーが気にするパッケージも減ります。ステージに名前（<b>AS build</b>）を付けると、コピー行が読みやすくなります。', run: function (a) {
          base(a, full + ' dk-m-ms-st dk-m-ms-c0 dk-m-ms-c1 dk-m-ms-moral', true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Image size & build cache ======================= */
  var IC_BAD = [['FROM python:3.12-slim', 0], ['WORKDIR /app', 0], ['COPY . .', 1.0], ['RUN pip install …', 64]];
  var IC_GOOD = [['FROM python:3.12-slim', 0], ['WORKDIR /app', 0], ['COPY requirements.txt .', 0.1], ['RUN pip install …', 64], ['COPY . .', 1.0]];
  var IC_EDITS = 20;                                   /* code edits (rebuilds) in a working day */
  /* states: r = runs, c = cached (one letter per row) */
  var IC_ST = {
    first: ['rrrr', 'rrrrr'],
    code: ['ccrr', 'ccccr'],
    reqs: ['ccrr', 'ccrrr']
  };
  var icTime = function (rows, st) { return Math.round(10 * sum(rows.map(function (r, i) { return st[i] === 'r' ? r[1] : 0; }))) / 10; };
  var IC_T = {};
  Object.keys(IC_ST).forEach(function (k) { IC_T[k] = [icTime(IC_BAD, IC_ST[k][0]), icTime(IC_GOOD, IC_ST[k][1])]; });
  var IC_DAY_BAD = IC_EDITS * IC_T.code[0], IC_DAY_GOOD = IC_EDITS * IC_T.code[1];
  /* image size: base, dependencies, pip download cache, code (MB) */
  var IC_SZ = [125, 130, 140, 2];
  var IC_WITH = sum(IC_SZ), IC_NOC = IC_WITH - IC_SZ[2];
  /* build context: .git, .venv, tests/fixtures, the app itself (MB) */
  var IC_CX = [310, 150, 14, 6];
  var IC_CXT = sum(IC_CX);
  if (IC_T.first.join() !== '65,65.1' || IC_T.code.join() !== '65,1' || IC_T.reqs.join() !== '65,65.1' ||
    IC_DAY_BAD !== 1300 || IC_DAY_GOOD !== 20 || (IC_DAY_BAD / 60).toFixed(1) !== '21.7' ||
    IC_WITH !== 397 || IC_NOC !== 257 || IC_CXT !== 480 || IC_CX[3] !== 6) throw new Error('image-size-cache: data drifted');
  var sec = function (t) { return t.toFixed(1) + ' s'; };
  (function () {
    var R = reg();
    var BR = ids('dk-m-ic-b', IC_BAD.length), GR = ids('dk-m-ic-g', IC_GOOD.length);
    var row = function (id, x, y, r) {
      return R.I(id, x, y, '<code>' + r[0] + '</code><span class="dk-m-st" id="' + id + 's">–</span>', { w: 370, h: 34, cls: 'dk-m-row hidden' });
    };
    var SZW = 440 / IC_WITH, CXW = 440 / IC_CXT;
    var seg = function (v, k, w, label) {
      return '<span class="dk-m-seg dk-m-s' + k + '" style="width:' + Math.max(2, Math.round(v * w)) + 'px">' + (label || '') + '</span>';
    };
    var html = svg() +
      R.I('dk-m-ic-ev', 250, 6, '<span class="chip amber" id="dk-m-ic-evt">–</span>', { w: 300, style: 'text-align:center', cls: 'hidden' }) +
      R.I('dk-m-ic-hb', 20, 46, '悪い順番：コードが依存関係より先', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ic-hg', 410, 46, '良い順番：依存関係が先、コードは最後', { cls: 'dk-m-h hidden' }) +
      IC_BAD.map(function (r, i) { return row(BR[i], 20, 70 + i * 42, r); }).join('') +
      IC_GOOD.map(function (r, i) { return row(GR[i], 410, 70 + i * 42, r); }).join('') +
      R.I('dk-m-ic-tb', 20, 292, '<i>ビルド時間</i><b id="dk-m-ic-tbv">–</b>', { w: 370, cls: 'dk-m-total gray hidden' }) +
      R.I('dk-m-ic-tg', 410, 292, '<i>ビルド時間</i><b id="dk-m-ic-tgv">–</b>', { w: 370, cls: 'dk-m-total gray hidden' }) +
      R.I('dk-m-ic-day', 20, 340, IC_EDITS + ' 回の修正が 1 日にあると、待ち時間は <b>' + (IC_DAY_BAD / 60).toFixed(1) + ' 分</b>、良い順番なら <b>' + IC_DAY_GOOD + ' s</b>',
        { w: 760, style: 'text-align:center', cls: 'dk-m-note hidden' }) +
      /* size panel */
      R.I('dk-m-ic-sh', 20, 40, 'イメージサイズ', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ic-s0', 20, 64, '<span>pip install（既定）</span><span class="dk-m-stack">' +
        seg(IC_SZ[0], 0, SZW, 'ベース') + seg(IC_SZ[1], 1, SZW, '依存') + seg(IC_SZ[2], 2, SZW, 'pip キャッシュ') + seg(IC_SZ[3], 3, SZW) + '</span><b>' + mb(IC_WITH) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-s1', 20, 104, '<span>pip install --no-cache-dir</span><span class="dk-m-stack">' +
        seg(IC_SZ[0], 0, SZW, 'ベース') + seg(IC_SZ[1], 1, SZW, '依存') + seg(IC_SZ[3], 3, SZW) + '</span><b>' + mb(IC_NOC) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-ch', 20, 170, 'ビルダーに送るビルドコンテキスト', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ic-c0', 20, 194, '<span>.dockerignore なし</span><span class="dk-m-stack">' +
        seg(IC_CX[0], 0, CXW, '.git') + seg(IC_CX[1], 1, CXW, '.venv') + seg(IC_CX[2], 4, CXW) + seg(IC_CX[3], 3, CXW) + '</span><b>' + mb(IC_CXT) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-c1', 20, 234, '<span>.dockerignore あり</span><span class="dk-m-stack">' +
        seg(IC_CX[3], 3, CXW) + '</span><b>' + mb(IC_CX[3]) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-n', 20, 290, '–', { w: 760, cls: 'dk-m-note hidden' }) +
      R.moral('dk-m-ic-moral', 'めったに変わらないものから、よく変わるものの順にレイヤーを並べる');
    var stat = function (a, rows, idl, st) {
      rows.forEach(function (r, i) {
        var s = st ? st[i] : '';
        a.text(idl[i] + 's', s === 'r' ? 'RUN' + (r[1] ? ' ' + sec(r[1]) : '') : s === 'c' ? 'CACHED' : '–');
        tone(a, idl[i] + 's', s === 'r' ? 'amber' : s === 'c' ? 'green' : 'gray');
        tone(a, idl[i], s === 'r' ? 'amber' : s === 'c' ? 'green' : 'gray');
      });
    };
    /* k: state key or null; which: 0 bad only, 1 both */
    var cols = function (a, k, ev, extra) {
      var st = k ? IC_ST[k] : null;
      var shown = 'dk-m-ic-hb ' + BR.join(' ') + (st ? ' dk-m-ic-tb' : '') + ' dk-m-ic-hg ' + GR.join(' ') + (st ? ' dk-m-ic-tg' : '');
      R.paint(a, shown + (ev ? ' dk-m-ic-ev' : '') + ' ' + (extra || ''));
      a.text('dk-m-ic-evt', ev || '–');
      stat(a, IC_BAD, BR, st && st[0]);
      stat(a, IC_GOOD, GR, st && st[1]);
      a.text('dk-m-ic-tbv', st ? sec(IC_T[k][0]) : '–');
      a.text('dk-m-ic-tgv', st ? sec(IC_T[k][1]) : '–');
      tone(a, 'dk-m-ic-tb', st ? (IC_T[k][0] > 10 ? 'red' : 'green') : 'gray');
      tone(a, 'dk-m-ic-tg', st ? (IC_T[k][1] > 10 ? 'red' : 'green') : 'gray');
    };
    var sizes = function (a, extra, note, t) {
      R.paint(a, 'dk-m-ic-sh dk-m-ic-s0 dk-m-ic-s1 ' + (extra || ''));
      if (note) { a.text('dk-m-ic-n', note); tone(a, 'dk-m-ic-n', t); }
    };
    S.push({
      level: 'mid', id: 'image-size-cache', title: 'イメージサイズとビルドキャッシュ', pillar: 'イメージ', file: 'api/Dockerfile', lang: 'dockerfile',
      tag: '命令はそれぞれ <b>キャッシュされるレイヤー</b> になります。1 つが変わると、それと <b>後ろのすべてのレイヤー</b> が作り直されるので、変わりにくいものを上に置きます。',
      code: [
        '# api: KumoCart orders API (Python)',
        '# BAD order: code before deps',
        'FROM python:3.12-slim',
        'WORKDIR /app',
        'COPY . .',
        'RUN pip install -r requirements.txt',
        '',
        '# GOOD order: deps first, code last',
        'FROM python:3.12-slim',
        'WORKDIR /app',
        'COPY requirements.txt .',
        'RUN pip install --no-cache-dir -r requirements.txt',
        'COPY . .',
        'CMD ["python", "-m", "orders"]',
        '',
        '# .dockerignore (keep out of the build context)',
        '.git',
        '.venv',
        '__pycache__',
        'tests/fixtures'
      ].join('\n'),
      html: html,
      steps: [
        { line: [2, 3, 4, 5], say: '命令ごとに <b>レイヤー</b> ができ、BuildKit がキャッシュします。キャッシュキーは命令と <b>読み込むファイル</b> の組み合わせで、どちらも変わらなければ古いレイヤーを再利用します。', run: function (a) {
          cols(a, null);
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12], say: 'どちらの Dockerfile も初回ビルドは全ステップを実行します。約 <b>' + sec(IC_T.first[0]) + '</b> かかり、ほぼすべてが <b>pip install</b> です。', run: function (a) {
          cols(a, 'first', '初回ビルド');
        }, wait: 3400 },
        { line: [4, 5], say: '開発者が <b>orders/app.py</b> を 1 行修正しました。悪い順番では <b>COPY . .</b> がファイルの変更を検知してキャッシュが外れ、pip も再実行されます：<b>' + sec(IC_T.code[0]) + '</b>.', run: function (a) {
          cols(a, 'code', '修正：orders/app.py');
          a.flash(BR[2] + ' ' + BR[3], 'shake');
        }, wait: 3800 },
        { line: [10, 11, 12], say: '良い順番では <b>requirements.txt</b> が変わっていないので、依存関係のレイヤーは <b>CACHED</b> です。再実行は最後の COPY だけ：<b>' + sec(IC_T.code[1]) + '</b>.', run: function (a) {
          cols(a, 'code', '修正：orders/app.py');
          a.flash(GR[4]);
        }, wait: 3600 },
        { line: [4, 5, 12], say: 'ルール：1 つのレイヤーでキャッシュが外れると、<b>後ろのすべてのレイヤー</b> も作り直しです。1 日単位で見ると、順番の差は大きくなります。', run: function (a) {
          cols(a, 'code', '修正：orders/app.py', 'dk-m-ic-day');
          a.flash('dk-m-ic-day');
        }, wait: 3800 },
        { line: [10, 11], say: '<b>requirements.txt</b> 自体が変わったときは、良い順番でも依存関係を作り直します（' + sec(IC_T.reqs[1]) + '）。これは正しい動きで、しかもまれです。', run: function (a) {
          cols(a, 'reqs', '修正：requirements.txt');
          a.flash(GR[2]);
        }, wait: 3600 },
        { line: [11], say: 'サイズも大切です。pip は既定でダウンロードキャッシュを残しますが、<b>--no-cache-dir</b> ならレイヤーに入りません： ' + mb(IC_WITH) + ' → <b>' + mb(IC_NOC) + '</b>.', run: function (a) {
          sizes(a, 'dk-m-ic-n', '<b>後の</b> レイヤーで消したファイルも、前のレイヤーには残っています。作ったのと <b>同じ RUN</b> で片付けるか、最初から書かないことです。', 'amber');
        }, wait: 4000 },
        { line: [15, 16, 17, 18, 19], say: 'ビルドの前に、Docker はフォルダ（<b>ビルドコンテキスト</b>）をビルダーに送ります。<b>.dockerignore</b> で .git や .venv を除外すると： ' + mb(IC_CXT) + ' → <b>' + mb(IC_CX[3]) + '</b>.', run: function (a) {
          sizes(a, 'dk-m-ic-ch dk-m-ic-c0 dk-m-ic-c1 dk-m-ic-n', 'コンテキストが小さいほどビルドは速く、秘密情報やローカルファイルが <b>COPY . .</b> に紛れ込むこともありません', 'green');
        }, wait: 4000 },
        { line: [10, 11, 12], say: '速いビルドと小さなイメージは同じ習慣から生まれます：<b>安定したものを先に</b>、よく変わるコードは最後に、レイヤーには余計なものを入れない。', run: function (a) {
          cols(a, 'code', '修正：orders/app.py', 'dk-m-ic-moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Docker Compose ======================= */
  var CP_SVC = ['web', 'api', 'db', 'cache'];
  var CP_FROM = ['build ./web', 'build ./api', 'postgres:16', 'redis:7'];
  /* seconds after `docker compose up`: db starts 0 / healthy, cache running, api running, web running */
  var CP_T = { dbHealthy: 6, cache: 1, api: 7, web: 9 };
  if (!(CP_T.api > CP_T.dbHealthy && CP_T.web > CP_T.api && CP_T.cache < CP_T.dbHealthy) || CP_SVC.length !== 4)
    throw new Error('compose: data drifted');
  (function () {
    var R = reg();
    var POS = [[40, 64], [300, 64], [570, 40], [570, 240]];
    var card = function (k) {
      var id = 'dk-m-cp-' + CP_SVC[k];
      return R.I(id, POS[k][0], POS[k][1], '<div class="hd">' + CP_SVC[k] + '</div>' +
        '<div class="field"><i>元</i><b id="' + id + 'f">' + CP_FROM[k] + '</b></div>' +
        '<div class="field"><b id="' + id + 's">–</b></div>', { w: 190, cls: 'card dk-m-svc gray hidden' });
    };
    var CARDS = CP_SVC.map(function (s) { return 'dk-m-cp-' + s; });
    var html = svg(
      R.W('dk-m-cp-w0', 'M 232 112 L 298 112', { cls: 'dk-m-wire-dep' }) +
      R.W('dk-m-cp-w1', 'M 492 100 L 568 84', { cls: 'dk-m-wire-dep' }) +
      R.W('dk-m-cp-w2', 'M 492 130 L 568 280', { cls: 'dk-m-wire-dep' })) +
      R.I('dk-m-cp-rg', 16, 12, '<span class="region-l">ノート PC · プロジェクト kumocart</span>', { w: 772, h: 372, cls: 'region hidden' }) +
      CP_SVC.map(function (s, k) { return card(k); }).join('') +
      R.I('dk-m-cp-vol', 570, 172, '<span class="chip purple">ボリューム pgdata</span> <span class="label" id="dk-m-cp-volt">–</span>', { w: 210, cls: 'hidden' }) +
      R.I('dk-m-cp-port', 40, 196, '<span class="chip purple">ホスト 8080 → web 3000</span>', { cls: 'hidden' }) +
      R.I('dk-m-cp-br', 40, 290, '<span class="chip blue big">ブラウザ：localhost:8080</span>', { cls: 'hidden' }) +
      R.I('dk-m-cp-cmd', 300, 208, '<span class="chip big" id="dk-m-cp-cmdt">–</span>', { cls: 'hidden' }) +
      R.I('dk-m-cp-n', 300, 268, '–', { w: 230, cls: 'dk-m-note hidden' }) +
      R.moral('dk-m-cp-moral', '1 つのファイルでアプリ全体を記述：起動も停止も共有も');
    /* st: [web, api, db, cache] state text; tn: tones */
    var states = function (a, st, tn) {
      CP_SVC.forEach(function (s, k) {
        a.text('dk-m-cp-' + s + 's', st[k]);
        tone(a, 'dk-m-cp-' + s, tn[k]);
      });
    };
    var at = function (t) { return 't+' + t + ' s'; };
    var RUN = ['実行中 · ' + at(CP_T.web), '実行中 · ' + at(CP_T.api), '正常 · ' + at(CP_T.dbHealthy), '実行中 · ' + at(CP_T.cache)];
    var paint = function (a, shown, drawn, cmd, note, nt) {
      R.paint(a, 'dk-m-cp-rg ' + CARDS.join(' ') + ' ' + (cmd ? 'dk-m-cp-cmd ' : '') + (note ? 'dk-m-cp-n ' : '') + (shown || ''), drawn);
      a.text('dk-m-cp-cmdt', cmd || '–');
      a.text('dk-m-cp-n', note || '–');
      tone(a, 'dk-m-cp-n', nt || 'amber');
      a.text('dk-m-cp-volt', 'ディスクに保持');
    };
    var WIRES = 'dk-m-cp-w0 dk-m-cp-w1 dk-m-cp-w2';
    S.push({
      level: 'mid', id: 'compose', title: 'Docker Compose', pillar: 'ローカル環境', file: 'compose.yaml', lang: 'yaml',
      tag: 'Compose は <b>複数コンテナのアプリを 1 つの YAML ファイル</b> で記述します。サービス・ポート・設定・起動順・ボリュームを書き、<b>docker compose up</b> ですべて起動します。',
      code: [
        '# compose.yaml: KumoCart on one laptop',
        'services:',
        '  web:',
        '    build: ./web',
        '    ports:',
        '      - "8080:3000"',
        '    environment:',
        '      API_URL: http://api:8000',
        '    depends_on: [api]',
        '  api:',
        '    build: ./api',
        '    environment:',
        '      DATABASE_URL: postgres://kumo:${DB_PASSWORD}@db:5432/shop',
        '      REDIS_URL: redis://cache:6379',
        '    depends_on:',
        '      db: { condition: service_healthy }',
        '      cache: { condition: service_started }',
        '  db:',
        '    image: postgres:16',
        '    environment:',
        '      POSTGRES_USER: kumo',
        '      POSTGRES_PASSWORD: ${DB_PASSWORD}',
        '      POSTGRES_DB: shop',
        '    volumes:',
        '      - pgdata:/var/lib/postgresql/data',
        '    healthcheck:',
        '      test: ["CMD", "pg_isready", "-U", "kumo"]',
        '      interval: 2s',
        '  cache:',
        '    image: redis:7',
        'volumes:',
        '  pgdata: {}',
        '# docker compose up -d   ·   docker compose down'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 9, 17, 28], say: '<b>services:</b> の下のキーがそれぞれ 1 つのコンテナです。ストアフロントの <b>web</b>、注文の <b>api</b>、Postgres の <b>db</b>、Redis の <b>cache</b>。', run: function (a) {
          paint(a, '', '');
          states(a, ['定義済み', '定義済み', '定義済み', '定義済み'], ['gray', 'gray', 'gray', 'gray']);
        }, wait: 3400 },
        { line: [3, 10, 18, 29], say: '<b>build:</b> は Dockerfile のあるフォルダ（自分のコード）からイメージを作り、<b>image:</b> はレジストリから既製のイメージを取得します。', run: function (a) {
          paint(a, '', '');
          states(a, ['定義済み', '定義済み', '定義済み', '定義済み'], ['blue', 'blue', 'purple', 'purple']);
        }, wait: 3400 },
        { line: [8, 14, 15, 16, 32], say: '<b>docker compose up -d</b> は <b>depends_on</b> を読み、依存の末端である db と cache から起動します。web と api は待機します。', run: function (a) {
          paint(a, '', WIRES, '$ docker compose up -d');
          states(a, ['待機中', '待機中', '起動中', '起動中'], ['gray', 'gray', 'amber', 'amber']);
        }, wait: 3600 },
        { line: [25, 26, 27], say: '起動したコンテナが、すぐ <b>使える</b> とは限りません。<b>healthcheck</b> が 2 秒ごとに pg_isready を実行し、Postgres は <b>' + at(CP_T.dbHealthy) + '</b> に正常と報告し、そこで初めて準備完了と見なされます。', run: function (a) {
          paint(a, '', WIRES, '$ docker compose up -d');
          states(a, ['待機中', '待機中', RUN[2], RUN[3]], ['gray', 'gray', 'green', 'green']);
          a.flash('dk-m-cp-db');
        }, wait: 3800 },
        { line: [14, 15, 16], say: '<b>condition: service_healthy</b> があるので、api はここでようやく起動します（時刻 ' + at(CP_T.api) + '）。そのため最初のデータベース問い合わせも失敗しません。', run: function (a) {
          paint(a, '', WIRES, '$ docker compose up -d');
          states(a, ['待機中', RUN[1], RUN[2], RUN[3]], ['gray', 'green', 'green', 'green']);
          a.flash('dk-m-cp-api');
        }, wait: 3600 },
        { line: [4, 5], say: 'web は最後に起動します（' + at(CP_T.web) + '）。<b>ports: "8080:3000"</b> で公開されるので、ブラウザで localhost:8080 を開くと、Docker がコンテナ内のポート 3000 へ転送します。', run: function (a) {
          paint(a, 'dk-m-cp-port dk-m-cp-br', WIRES, '$ docker compose up -d');
          states(a, RUN, ['green', 'green', 'green', 'green']);
          a.send('dk-m-cp-br', 'dk-m-cp-web', 'GET /', 'ok');
        }, wait: 3800 },
        { line: [7, 12, 13], say: 'Compose は 4 つを 1 つのネットワークに置き、<b>サービス名がそのままホスト名</b> になります。api は <b>db:5432</b> と <b>cache:6379</b> に接続でき、設定に IP アドレスは不要です。', run: function (a) {
          paint(a, 'dk-m-cp-port dk-m-cp-br', WIRES, '', 'パスワードは <b>${DB_PASSWORD}</b> から取り、シェルか .env ファイルから読みます。YAML には書きません。', 'green');
          states(a, RUN, ['green', 'green', 'green', 'green']);
          a.send('dk-m-cp-api', 'dk-m-cp-db', 'db:5432', 'ok');
          a.later(450, function () { a.send('dk-m-cp-api', 'dk-m-cp-cache', 'cache:6379', 'ok'); });
        }, wait: 4000 },
        { line: [23, 24, 30, 31], say: '<b>docker compose down</b> はコンテナとネットワークを削除しますが、名前付きボリューム <b>pgdata</b> は注文データを保持します。次の <b>up</b> でもデータはそのままです。', run: function (a) {
          paint(a, 'dk-m-cp-vol', '', '$ docker compose down', '<b>down -v</b> はボリュームも消します。まっさらにしたいときだけ使います。', 'red');
          states(a, ['削除済み', '削除済み', '削除済み', '削除済み'], ['gray', 'gray', 'gray', 'gray']);
          a.flash('dk-m-cp-vol');
        }, wait: 4000 },
        { line: [0], say: '新しいメンバーはリポジトリを clone してコマンドを 1 つ実行するだけで、同じ 4 サービス・同じバージョン・同じ設定を手に入れます。これが Compose の狙いです。', run: function (a) {
          paint(a, 'dk-m-cp-vol dk-m-cp-port dk-m-cp-moral', WIRES, '$ docker compose up -d');
          states(a, RUN, ['green', 'green', 'green', 'green']);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Networking between containers ======================= */
  var NW_NET = '172.20.0.';
  var NW_IP = { db: 2, api: 3, web: 4 };              /* handed out in start order on shop-net */
  var NW_OLD = '172.17.0.2';                          /* default bridge */
  var NW_DNS = '127.0.0.11';
  var NW_PORT = [8080, 3000], NW_DB = 5432, NW_API = 8000;
  if (!(NW_IP.db < NW_IP.api && NW_IP.api < NW_IP.web) || NW_IP.db !== 2 || NW_PORT[0] === NW_PORT[1])
    throw new Error('container-networking: data drifted');
  var ip = function (k) { return NW_NET + NW_IP[k]; };
  (function () {
    var R = reg();
    var box = function (id, x, y, name, addr, t) {
      return R.I(id, x, y, '<div class="hd">' + name + '</div><div class="dk-m-ip">' + addr + '</div>', { w: 150, cls: 'card ' + t + ' hidden' });
    };
    var html = svg(
      R.W('dk-m-nw-w0', 'M 362 206 L 440 134', { cls: 'dk-m-wire-ok' }) +
      R.W('dk-m-nw-w1', 'M 150 134 L 226 186', { cls: 'dk-m-wire-ok' })) +
      R.I('dk-m-nw-host', 10, 8, '<span class="region-l">ノート PC · Docker ホスト</span>', { w: 780, h: 382, cls: 'region hidden' }) +
      R.I('dk-m-nw-net', 26, 40, '<span class="region-l">ネットワーク shop-net · 172.20.0.0/16</span>', { w: 524, h: 240, cls: 'region hidden', style: 'border-color:var(--blue)' }) +
      R.I('dk-m-nw-br', 566, 40, '<span class="region-l">デフォルトブリッジ</span>', { w: 210, h: 240, cls: 'region hidden' }) +
      box('dk-m-nw-web', 46, 80, 'web', ip('web'), 'green') +
      box('dk-m-nw-dns', 210, 80, 'DNS', NW_DNS, 'purple') +
      box('dk-m-nw-db', 384, 80, 'db', ip('db'), 'blue') +
      box('dk-m-nw-api', 210, 186, 'api', ip('api'), 'blue') +
      box('dk-m-nw-old', 596, 110, 'old', NW_OLD, 'gray') +
      R.I('dk-m-nw-x', 586, 200, '<span class="chip red">bad address \'db\'</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-lh', 40, 240, '<span class="chip red">localhost:8000 = web 自身</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-p0', 30, 296, '<span class="chip purple">ホスト :8080 → web :3000</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-p1', 30, 340, '<span class="chip">ホスト :5432 → 非公開</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-term', 320, 292, '<div id="dk-m-nw-t0">–</div><div id="dk-m-nw-t1"></div><div id="dk-m-nw-t2"></div>', { w: 456, h: 88, cls: 'dk-m-term hidden' }) +
      R.moral('dk-m-nw-moral', '同じネットワークなら名前で呼ぶ。公開するのは玄関だけ');
    var term = function (a, lines) {
      [0, 1, 2].forEach(function (k) { a.text('dk-m-nw-t' + k, lines && lines[k] ? lines[k] : ''); });
    };
    var cmd = function (s) { return '<span class="dk-m-cmd">$ ' + s + '</span>'; };
    var ok = function (s) { return '<span class="dk-m-ok">' + s + '</span>'; };
    var bad = function (s) { return '<span class="dk-m-bad">' + s + '</span>'; };
    var NET = 'dk-m-nw-host dk-m-nw-net';
    var paint = function (a, shown, drawn, lines) {
      R.paint(a, NET + ' ' + shown + (lines ? ' dk-m-nw-term' : ''), drawn);
      term(a, lines);
      tone(a, 'dk-m-nw-web', 'green');
    };
    var DIG = [cmd('docker exec api getent hosts db'), ip('db') + '   db'];
    S.push({
      level: 'mid', id: 'container-networking', title: 'コンテナ間のネットワーク', pillar: 'ネットワーク', file: 'network.sh', lang: 'shell',
      tag: '<b>ユーザー定義ネットワーク</b> では、コンテナ同士が Docker の DNS を通じて <b>名前で</b> 見つけ合えます。ホストから届くのは <b>公開</b> したポートだけです。',
      code: [
        '# KumoCart: three containers, one user-defined network',
        'docker network create shop-net',
        'docker run -d --name db --network shop-net \\',
        '  -e POSTGRES_PASSWORD=dev postgres:16',
        'docker run -d --name api --network shop-net \\',
        '  -e DB_HOST=db kumocart/api:1.4',
        'docker exec api getent hosts db',
        '#   172.20.0.2   db     (answered by 127.0.0.11)',
        '',
        '# default bridge: no names, only IPs',
        'docker run -d --name old busybox sleep 1d',
        'docker exec old ping -c1 db     # bad address',
        '',
        '# publish only the front door',
        'docker run -d --name web --network shop-net \\',
        '  -p 8080:3000 kumocart/web:2.1',
        'curl http://localhost:8080      # host -> web:3000',
        'curl http://localhost:5432      # refused',
        '',
        '# inside a container, localhost = that container',
        '#   API_URL=http://localhost:8000    wrong',
        '#   API_URL=http://api:8000          right'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1], say: '<b>docker network create</b> は、ホスト上に独自のアドレス範囲（<b>172.20.0.0/16</b>）を持つ、プライベートな仮想ネットワークを作ります。', run: function (a) {
          paint(a, '', '');
          a.flash('dk-m-nw-net');
        }, wait: 3200 },
        { line: [2, 3, 4, 5], say: '<b>--network shop-net</b> で起動したコンテナはこれに参加し、それぞれアドレスを得ます。db は ' + ip('db') + '、api は ' + ip('api') + '。アドレスは再起動で変わるので、決してハードコードしないでください。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api', '');
        }, wait: 3600 },
        { line: [6, 7], say: 'api が <b>db</b> を問い合わせます。Docker 内蔵の DNS サーバー（<b>' + NW_DNS + '</b>）が、そのコンテナの現在の IP を返します。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns', '', DIG);
          a.send('dk-m-nw-api', 'dk-m-nw-dns', 'db?');
          a.later(800, function () { a.send('dk-m-nw-dns', 'dk-m-nw-api', ip('db'), 'ok'); });
        }, wait: 3600 },
        { line: [5], say: 'そこで api は名前で <b>db:' + NW_DB + '</b> に接続します。db が新しい IP で作り直されても、名前はそのまま使えます。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns', 'dk-m-nw-w0', DIG);
          a.send('dk-m-nw-api', 'dk-m-nw-db', 'db:' + NW_DB, 'ok');
        }, wait: 3400 },
        { line: [9, 10, 11], say: '<b>デフォルトブリッジ</b>（--network なし）のコンテナは他のコンテナの名前を引けず、そもそも別のネットワークにいます。<b>ping db</b> は失敗します。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-br dk-m-nw-old dk-m-nw-x', 'dk-m-nw-w0',
            [cmd('docker exec old ping -c1 db'), bad('ping: bad address \'db\'')]);
          a.flash('dk-m-nw-x', 'shake');
        }, wait: 3800 },
        { line: [13, 14, 15], say: 'ストアフロントも shop-net に参加します。<b>-p 8080:3000</b> でポートを 1 つ公開すると、ホストの 8080 への通信が web コンテナのポート 3000 に転送されます。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0', 'dk-m-nw-w0');
          a.flash('dk-m-nw-p0');
        }, wait: 3600 },
        { line: [16, 17], say: 'ホストからは <b>localhost:8080</b> でショップに届きます。<b>localhost:5432</b> は拒否されます。db は公開していないので、shop-net の内側からしか届きません。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0 dk-m-nw-p1', 'dk-m-nw-w0',
            [cmd('curl localhost:8080'), ok('200 OK  KumoCart'), cmd('curl localhost:5432') + bad('  connection refused')]);
          a.send('dk-m-nw-p0', 'dk-m-nw-web', ':3000', 'ok');
        }, wait: 3800 },
        { line: [19, 20, 21], say: 'よくあるバグ：コンテナの中では、<b>localhost</b> はそのコンテナ自身を指します。web が呼ぶべきは <b>api:' + NW_API + '</b> です。localhost:' + NW_API + 'ではありません（それは web 自身のポートです）。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0 dk-m-nw-lh', 'dk-m-nw-w0 dk-m-nw-w1',
            [bad('API_URL=http://localhost:' + NW_API + '  → 待ち受けなし'), ok('API_URL=http://api:' + NW_API + '        → 200 OK')]);
          a.send('dk-m-nw-web', 'dk-m-nw-api', 'api:' + NW_API, 'ok');
        }, wait: 4000 },
        { line: [1, 14, 15], say: 'データベースは非公開に、公開するのはユーザーが使う入口だけ、配線は名前に任せましょう。Compose はまさにこのネットワークを自動で作ります。', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0 dk-m-nw-p1 dk-m-nw-moral', 'dk-m-nw-w0 dk-m-nw-w1');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'multi-stage': {
      facts: [
        ['ステージ', 'ある FROM から次の FROM までの全体。AS で名前を付けると、後のステージから参照できます。'],
        ['COPY --from', '前のステージ（または任意のイメージ）から、今のステージへファイルをコピーします。'],
        ['最終ステージ', 'イメージになるのは最後のステージ（または --target で選んだステージ）だけです。'],
        ['--target', 'docker build --target build は名前付きステージで止まります。テスト用やデバッグ用のイメージに便利です。'],
        ['Distroless / slim', 'シェルもパッケージマネージャーもない最小のベースイメージ。小さく、CVE も少なくなります。']
      ],
      pitfalls: [
        '/src フォルダごと最終ステージにコピーし、テスト・ソース・開発用依存関係まで持ち込んでしまう。',
        'ベースイメージの既定のまま、最終ステージを root で動かしてしまう。USER を追加しましょう。',
        '後のレイヤーでファイルを消せばイメージが小さくなると思い込む。前のレイヤーに残ったままです。',
        'ビルドと実行で libc が違う（例：glibc でビルドし Alpine で実行）ため、ネイティブモジュールが起動時に落ちる。'
      ],
      uses: [
        'Go・Rust・Java のサービス：フル SDK イメージでコンパイルし、バイナリや JAR を 1 つだけ小さなベースで出荷。',
        'フロントエンドアプリ：Node でビルドし、静的ファイルを nginx イメージで配信。',
        'CI が対象にするテスト用ステージと、出荷する実行用ステージを 1 つの Dockerfile に持つ。'
      ],
      interview: [
        { q: 'マルチステージビルドを使う理由は？', a: 'ビルドツールと開発用依存関係を出荷イメージから外すためです。イメージは小さく、pull が速く、パッチを当てるパッケージも減ります。それでいて Dockerfile 1 つでソースからビルドできます。' },
        { q: 'マルチステージ Dockerfile のテスト用ステージだけを実行するには？', a: 'docker build --target test . を使います。BuildKit はそのターゲットに必要なステージだけをビルドします。' }
      ]
    },
    'image-size-cache': {
      facts: [
        ['レイヤー', '1 つの命令（RUN・COPY・ADD）によるファイルシステムの変更。レイヤーは積み重なり、イメージ間で共有されます。'],
        ['キャッシュキー', '命令の文字列と、コピーするファイルのチェックサム。キーが同じなら、キャッシュ済みの同じレイヤーを使います。'],
        ['キャッシュの連鎖', '1 つのレイヤーでキャッシュが外れると、その後ろのレイヤーはすべて作り直しです。'],
        ['ビルドコンテキスト', 'ビルダーに送られるファイル。.dockerignore でパスを除外できます。'],
        ['キャッシュマウント', 'RUN --mount=type=cache は、パッケージのキャッシュをイメージに入れずにビルド間で保持します。']
      ],
      pitfalls: [
        '依存関係のインストールより先に COPY . . を書き、コードを直すたびにすべて入れ直しになる。',
        'apt-get update と apt-get install を別々の RUN に書き、キャッシュされた update が古くなる。',
        '後の RUN でファイルを消して、イメージが小さくなると期待する。',
        '.dockerignore がなく、.git やローカルの .env ファイル、node_modules がビルダーに送られ、コピーされることもある。'
      ],
      uses: [
        'レイヤーの順番を整え、レジストリのキャッシュを再利用して、CI のビルドを数分から数秒に短縮する。',
        'イメージを小さくして、忙しいクラスターでのデプロイやノード起動を速くする。',
        'コンテキストで .env ファイルを無視し、秘密情報をイメージに入れない。'
      ],
      interview: [
        { q: 'コードを 1 行直しただけで Docker ビルドに 5 分かかります。何を確認しますか？', a: 'レイヤーの順番です。依存関係のマニフェストだけをコピーしてインストールし、残りのコードは最後にコピーします。そうすればコード修正で依存関係のレイヤーはキャッシュされたままです。CI がキャッシュを再利用できるかも確認します。' },
        { q: '後のステップの RUN rm -rf /tmp/big で、イメージは小さくなりますか？', a: 'なりません。ファイルは作成したレイヤーに残っています。同じ RUN の中で消すか、マルチステージビルドを使います。' }
      ]
    },
    'compose': {
      facts: [
        ['compose.yaml', 'Compose ファイルの既定の名前です。docker-compose.yml も使えます。トップレベルの version キーはもう不要です。'],
        ['docker compose', 'Compose v2 は Docker CLI のプラグインです：docker compose up・down・logs・ps・exec。'],
        ['depends_on', '起動順。condition: service_healthy を付けると、healthcheck が通るまで待ちます。'],
        ['名前付きボリューム', 'コンテナより長く残るデータ。down では残り、down -v で消えます。'],
        ['.env ファイル', 'YAML 内の ${VARIABLES} の値。プロジェクトのフォルダから読み込まれます。']
      ],
      pitfalls: [
        '条件なしの depends_on は、コンテナの起動を待つだけで、データベースが接続を受け付けるまでは待たない。',
        '変数やシークレットを使わず、compose.yaml にパスワードを書いてコミットしてしまう。',
        '癖で docker compose down -v を実行し、ローカルのデータベースを失う。',
        'Compose ファイルを本番基盤のように扱う。1 台のホストで動くだけで、マシンをまたいだ自己修復はありません。'
      ],
      uses: [
        'アプリ・データベース・キャッシュ・キューまで含むローカル環境を、開発者全員がコマンド 1 つで用意。',
        'CI での結合テスト：環境を up し、テストを流し、down する。',
        '小規模な単一サーバーのデプロイやデモ。'
      ],
      interview: [
        { q: 'docker compose stop と down の違いは？', a: 'stop はコンテナを止めるだけです。down はコンテナと既定のネットワークを止めて削除します。ボリュームは -v を付けない限り残ります。' },
        { q: 'Compose で api コンテナはどうやってデータベースを見つけますか？', a: 'Compose はプロジェクト用のネットワークを作り、各サービス名を Docker の DNS に登録します。だから api は db:5432 に接続できます。' }
      ]
    },
    'container-networking': {
      facts: [
        ['ブリッジネットワーク', '1 台のホスト上のプライベートな仮想ネットワーク。各コンテナがそこで IP を持ちます。'],
        ['ユーザー定義ネットワーク', 'docker network create で作成。DNS が付くので、コンテナ同士が名前で引けます。'],
        ['内蔵 DNS', 'ユーザー定義ネットワーク上のコンテナ内で 127.0.0.11 にある Docker のリゾルバー。'],
        ['-p host:container', 'コンテナのポートをホストに公開します。-p 127.0.0.1:8080:3000 なら localhost だけに割り当てます。'],
        ['EXPOSE', 'イメージにポートを記録するだけで、何も公開しません。']
      ],
      pitfalls: [
        '別のコンテナに届くつもりで、コンテナ内から localhost を使う。',
        '共有マシンやクラウドのマシンで、データベースのポートをネットワーク全体に公開する（-p 5432:5432）。',
        'コンテナの IP をハードコードする。コンテナを作り直すと変わります。',
        'EXPOSE だけでホストからポートに届くと思い込む。'
      ],
      uses: [
        'フロントエンドとバックエンドのネットワークを分け、データベースに届くのは api だけにする。',
        'docker network inspect と、同じネットワーク上の使い捨てコンテナでデバッグする。',
        '同じ名前ベースの考え方は Kubernetes の Service にもそのまま通じます。'
      ],
      interview: [
        { q: '2 つのコンテナが名前で互いに届きません。最初に何を確認しますか？', a: '両方が同じユーザー定義ネットワークにいるか（docker network inspect）です。デフォルトブリッジにはコンテナ間の名前解決がありません。' },
        { q: '-p 8080:3000 は何をしますか？', a: 'ホストのポート 8080 をコンテナ内のポート 3000 に転送します。同じネットワークの他のコンテナは、これがなくてもポート 3000 を直接使えます。' }
      ]
    }
  });
})();

/* Multimodal AI track — Foundations (builder A): what "multimodal" means, images as tokens, matching images and text.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed mma-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f2 = function (v) { return v.toFixed(2); };
  var f3 = function (v) { return v.toFixed(3); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="mma-a-nt"><span class="mma-a-ic">' + icon + '</span><b>' + title + '</b></div>' +
      '<div class="mma-a-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'mma-a-node ' + tn + ' hidden' });
  };
  /* n small squares in a grid with `cols` columns */
  var cells = function (n, cols, size) {
    return '<div class="mma-a-cells" style="grid-template-columns:repeat(' + cols + ',' + size + 'px);grid-auto-rows:' + size + 'px">' +
      range(n).map(function () { return '<i></i>'; }).join('') + '</div>';
  };
  var note = function (id, x, y, w) {
    return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'mma-a-note amber hidden' });
  };
  var say = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };

  var S = [];

  /* ======================= 1. What "multimodal" means ======================= */
  var MW_TEXT = 'Is this charger safe? It gets hot.';
  var MW_WORDS = MW_TEXT.split(' ');
  var MW_DIM = 4096, MW_PX = 224, MW_PATCH = 14, MW_SEC = 4.0, MW_RATE = 12.5;
  var MW_N = [MW_WORDS.length, Math.pow(Math.floor(MW_PX / MW_PATCH), 2), Math.floor(MW_SEC * MW_RATE)];
  var MW_TOT = MW_N[0] + MW_N[1] + MW_N[2];
  var MW_SHARE = Math.round(100 * MW_N[1] / MW_TOT);
  if (MW_N.join() !== '7,256,50' || MW_TOT !== 313 || MW_SHARE !== 82) throw new Error('mm-what: data');
  var MW_SEGW = 760;
  var mwSeg = MW_N.map(function (n) { return Math.round(MW_SEGW * n / MW_TOT); });
  var MW_TN = ['blue', 'purple', 'green'];
  var mwAns = function (a, tn, head, text) {
    a.show('mma-a-w-ans'); tone(a, 'mma-a-w-ans', tn);
    a.text('mma-a-w-ah', head); a.set('mma-a-w-at', text);
  };

  S.push({
    level: 'core', id: 'mm-what', title: '「マルチモーダル」とは', pillar: '基本', file: 'multimodal.py',
    tag: '<b>マルチモーダル</b>モデルは、テキスト・画像・音声など複数の種類のデータを受け取り、それぞれを同じ幅の<b>トークン</b>に変換して、<b>1 つの系列</b>として読み込みます。',
    code: [
      'DIM = 4096    # width of every token',
      'def text_enc(s):              # words',
      '    return [("txt", w) for w in s.split()]',
      'def image_enc(px, patch=14):  # patches',
      '    n = (px // patch) ** 2',
      '    return [("img", i) for i in range(n)]',
      'def audio_enc(sec, per_sec=12.5):',
      '    n = int(sec * per_sec)    # frames',
      '    return [("aud", i) for i in range(n)]',
      'def llm(tokens):              # stand-in',
      '    kinds = {k for k, _ in tokens}',
      '    if "img" not in kinds:',
      '        return "Can\'t tell without a look."',
      '    return "Melted plug: stop using it."',
      'text = "Is this charger safe? It gets hot."',
      'seq = text_enc(text)',
      'print(llm(seq))          # text only',
      'seq += image_enc(224)    # + the photo',
      'seq += audio_enc(4.0)    # + voice note',
      'print(len(seq))          # 313 tokens',
      'print(llm(seq))          # sees the plug'
    ].join('\n'),
    html: svg() +
      I('mma-a-w-in0', 20, 22, '<div class="hd">💬 テキスト</div><div class="mma-a-body">' + MW_TEXT + '</div>', { w: 200, h: 92, cls: 'card blue hidden' }) +
      I('mma-a-w-in1', 20, 128, '<div class="hd">📷 写真 · 224 × 224</div><div class="mma-a-photo"><span>🔌</span><em>焦げ跡</em></div>', { w: 200, h: 118, cls: 'card purple hidden' }) +
      I('mma-a-w-in2', 20, 260, '<div class="hd">🎙 ボイスメモ · 4 秒</div><div class="mma-a-wave">' +
        range(30).map(function (k) { return '<i style="height:' + (4 + ((k * 7) % 11) * 1.6) + 'px"></i>'; }).join('') + '</div>', { w: 200, h: 66, cls: 'card green hidden' }) +
      node('mma-a-w-e0', 236, 40, 148, 56, '✂️', 'トークナイザー', '単語 → トークン', 'blue') +
      node('mma-a-w-e1', 236, 160, 148, 56, '🖼️', '画像エンコーダー', '14 px のパッチ', 'purple') +
      node('mma-a-w-e2', 236, 266, 148, 56, '🎧', '音声エンコーダー', '音声フレーム', 'green') +
      I('mma-a-w-t0', 400, 30, '<div class="mma-a-words">' + MW_WORDS.map(function (w) { return '<i>' + w + '</i>'; }).join('') + '</div>' +
        '<div class="mma-a-cnt">' + MW_N[0] + ' トークン</div>', { w: 184, cls: 'blue hidden' }) +
      I('mma-a-w-t1', 400, 118, cells(MW_N[1], 16, 6) + '<div class="mma-a-cnt">16 × 16 = ' + MW_N[1] + ' トークン</div>', { w: 184, cls: 'purple hidden' }) +
      I('mma-a-w-t2', 400, 274, cells(MW_N[2], 25, 6) + '<div class="mma-a-cnt">4 s × 12.5 = ' + MW_N[2] + ' トークン</div>', { w: 184, cls: 'green hidden' }) +
      node('mma-a-w-m', 604, 24, 176, 58, '🧠', 'モデル', 'テキストしか読めない', 'gray') +
      I('mma-a-w-ans', 604, 96, '<div class="hd" id="mma-a-w-ah">回答</div><div class="mma-a-body" id="mma-a-w-at">–</div>', { w: 176, cls: 'card gray hidden' }) +
      note('mma-a-w-note', 604, 196, 176) +
      I('mma-a-w-seq', 20, 344, '<div class="mma-a-seq">' + MW_N.map(function (n, k) {
        return '<i id="mma-a-w-s' + k + '" class="' + MW_TN[k] + '">' + (k ? (k === 1 ? '画像 ' : '音声 ') + n : '') + '</i>';
      }).join('') + '</div>', { w: MW_SEGW, cls: 'hidden' }) +
      I('mma-a-w-sl', 20, 374, '<span id="mma-a-w-slt">–</span>', { w: MW_SEGW, cls: 'label hidden' }) +
      moral('mma-a-w-moral', 398, '多様なデータ → 同じ幅のトークン → 1 つのモデルがすべてを読む'),
    steps: [
      { line: 14, say: 'ShopCo の顧客が 3 つのものを同時に送ってきます。<b>テキスト</b>、充電器の<b>写真</b>、そして 4 秒の<b>ボイスメモ</b>です。', run: function (a) {
        a.show('mma-a-w-in0 mma-a-w-in1 mma-a-w-in2');
      }, wait: 2800 },
      { line: [1, 2, 9, 10, 11, 12, 15, 16], say: '<b>テキストのみ</b>のモデルは単語しか読みません。写真とボイスメモは捨てられるので、充電器の状態を判断できません。', run: function (a) {
        a.show('mma-a-w-e0 mma-a-w-t0 mma-a-w-m');
        a.add('mma-a-w-in1 mma-a-w-in2', 'dim');
        a.send('mma-a-w-t0', 'mma-a-w-m', '7 トークン');
        a.later(600, function () { mwAns(a, 'red', '回答 · テキストのみ', 'Can’t tell without a look.'); });
        say(a, 'mma-a-w-note', 'amber', '<b>モダリティ</b>とはデータの種類のことです：テキスト、画像、音声、動画。テキストのみなら、モダリティは 1 つです。');
      }, wait: 3400 },
      { line: [0, 3, 4, 5, 17], say: '<b>画像エンコーダー</b>は 224 px の写真を 14 px のパッチに切り分けます：16 × 16 = <b>256</b> トークン。各トークンは 4,096 個の数値からなるベクトルで、単語トークンと同じ幅です。', run: function (a) {
        a.rm('mma-a-w-in1', 'dim'); a.hide('mma-a-w-ans');
        a.show('mma-a-w-e1'); a.spawn('mma-a-w-t1', 'mma-a-w-e1');
        say(a, 'mma-a-w-note', 'purple', 'どのトークンも、元が何であれ同じ幅（<b>' + comma(MW_DIM) + '</b>）です。');
      }, wait: 3400 },
      { line: [6, 7, 8, 18], say: '<b>音声エンコーダー</b>は音をフレームに変換します：4 秒 × 毎秒 12.5 = <b>50</b> トークン。', run: function (a) {
        a.rm('mma-a-w-in2', 'dim');
        a.show('mma-a-w-e2'); a.spawn('mma-a-w-t2', 'mma-a-w-e2');
        a.hide('mma-a-w-note');
      }, wait: 3000 },
      { line: [15, 17, 18, 19], say: 'すべてのトークンを <b>1 つの系列</b>につなげます： ' + MW_N[0] + ' + ' + MW_N[1] + ' + ' + MW_N[2] + ' = <b>' + MW_TOT + '</b> トークンです。', run: function (a) {
        a.show('mma-a-w-seq mma-a-w-sl');
        mwSeg.forEach(function (w, k) { a.css('mma-a-w-s' + k, 'width', w + 'px'); });
        a.text('mma-a-w-slt', '1 つの系列 · テキスト ' + MW_N[0] + ' + 画像 ' + MW_N[1] + ' + 音声 ' + MW_N[2] + ' = <b>' + MW_TOT + ' トークン</b>');
      }, wait: 3000 },
      { line: 19, say: '割合を見てみましょう。小さな写真 1 枚が系列の <b>' + MW_SHARE + '%</b> を占めています。画像はコストが高いのです。その理由は次のレッスンで数えます。', run: function (a) {
        a.rm('mma-a-w-s0 mma-a-w-s2', 'glow'); a.add('mma-a-w-s1', 'glow');
        a.add('mma-a-w-s0 mma-a-w-s2', 'dim');
        say(a, 'mma-a-w-note', 'amber', '画像トークン：系列の <b>' + MW_SHARE + '%</b>。トークンが多いほど、時間とコストがかかります。');
      }, wait: 3200 },
      { line: [9, 13, 20], say: 'モデルは ' + MW_TOT + ' 個のトークンすべてをまとめて読みます。アテンションが「gets hot」（熱くなる）という語と、写真の焦げ跡を結びつけます。', run: function (a) {
        a.rm('mma-a-w-s1', 'glow'); a.rm('mma-a-w-s0 mma-a-w-s2', 'dim');
        a.set('mma-a-w-mv', '3 モダリティ'); tone(a, 'mma-a-w-m', 'purple');
        a.send('mma-a-w-seq', 'mma-a-w-m', MW_TOT + ' トークン');
        a.later(600, function () { mwAns(a, 'green', '回答 · マルチモーダル', 'Melted plug: <b>stop using it</b>.'); a.add('mma-a-w-ans', 'glow'); });
        a.hide('mma-a-w-note');
      }, wait: 3400 },
      { line: [0, 9], say: 'マルチモーダルとは、<b>入力</b>、<b>出力</b>、またはその両方を指します。このモデルは見て聞いて、テキストを書きます。', run: function (a) {
        a.rm('mma-a-w-ans', 'glow');
        say(a, 'mma-a-w-note', 'blue', 'ここでは、テキスト + 写真 + 音声を<b>入力</b> → テキストを<b>出力</b>。画像や音声を<b>出力</b>するモデルもあります。');
      }, wait: 3400 },
      { line: [15, 17, 18], say: 'データが違っても考え方は 1 つ：種類ごとに同じ幅のトークンへエンコードし、1 つのモデルにすべてを読ませます。', run: function (a) {
        a.hide('mma-a-w-note mma-a-w-sl');
        a.show('mma-a-w-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Images as tokens ======================= */
  var IP_W = 1008, IP_H = 672, IP_TILE = 336, IP_PATCH = 14, IP_POOL = 2, IP_TXT = 12, IP_CTX = 8192;
  var IP_SIDE = IP_TILE / IP_PATCH, IP_PATCHES = IP_SIDE * IP_SIDE, IP_TT = IP_PATCHES / (IP_POOL * IP_POOL);
  var IP_COLS = Math.ceil(IP_W / IP_TILE), IP_ROWS = Math.ceil(IP_H / IP_TILE), IP_TILES = IP_COLS * IP_ROWS + 1;
  var IP_A = { tok: IP_TT, px: IP_TXT * IP_TILE / Math.max(IP_W, IP_H) };
  var IP_B = { tok: IP_TILES * IP_TT, px: IP_TXT };
  IP_A.fit = Math.floor(IP_CTX / IP_A.tok); IP_B.fit = Math.floor(IP_CTX / IP_B.tok);
  if (IP_SIDE !== 24 || IP_PATCHES !== 576 || IP_TT !== 144 || IP_TILES !== 7 || IP_A.px !== 4 ||
    IP_B.tok !== 1008 || IP_A.fit !== 56 || IP_B.fit !== 8) throw new Error('image-patches: data');
  var IP_TOTAL = '¥3,480';
  var ipRow = function (k, lbl, id) { return '<div class="mma-a-kv"><i>' + lbl + '</i><b id="' + id + '">–</b></div>'; };
  var ipCard = function (key, x, head) {
    return I('mma-a-p-' + key, x, 268, '<div class="hd">' + head + '</div>' +
      ipRow(0, '画像トークン', 'mma-a-p-' + key + '0') + ipRow(1, '小さな文字', 'mma-a-p-' + key + '1') +
      ipRow(2, '合計を読めるか', 'mma-a-p-' + key + '2') + ipRow(3, '8K コンテキストに入る数', 'mma-a-p-' + key + '3'),
    { w: 370, cls: 'card gray hidden' });
  };
  var ipFill = function (a, key, r, ok, fit) {
    a.show('mma-a-p-' + key); tone(a, 'mma-a-p-' + key, ok ? 'green' : 'red');
    a.text('mma-a-p-' + key + '0', comma(r.tok));
    a.text('mma-a-p-' + key + '1', r.px + ' px ' + (ok ? '✓' : '✗'));
    a.text('mma-a-p-' + key + '2', ok ? IP_TOTAL + ' ✓' : '¥3,?80 ✗');
    a.text('mma-a-p-' + key + '3', fit ? r.fit + ' 枚' : '–');
  };

  S.push({
    level: 'core', id: 'image-patches', title: 'トークンとしての画像', pillar: 'ビジョン', file: 'image_tokens.py',
    tag: '画像は<b>パッチトークン</b>になります。その数は<b>解像度</b>次第です。縮小すれば小さな文字が消え、タイル分割すればトークンの請求額が増えます。',
    code: [
      'PATCH = 14     # pixels per patch side',
      'TILE = 336     # encoder input size',
      'POOL = 2       # merge 2 x 2 patches',
      'def tile_tokens():',
      '    side = TILE // PATCH      # 24',
      '    patches = side * side     # 576',
      '    return patches // POOL**2 # 144',
      'def image_tokens(w, h, tiled):',
      '    if not tiled:             # squash',
      '        return tile_tokens()',
      '    cols = -(-w // TILE)      # ceil',
      '    rows = -(-h // TILE)',
      '    tiles = cols * rows + 1   # + thumb',
      '    return tiles * tile_tokens()',
      'def text_px(px, w, h, tiled):',
      '    s = 1 if tiled else TILE / max(w, h)',
      '    return px * s',
      'w, h = 1008, 672               # screenshot',
      'print(image_tokens(w, h, False))  # 144',
      'print(text_px(12, w, h, False))   # 4.0',
      'print(image_tokens(w, h, True))   # 1008',
      'print(text_px(12, w, h, True))    # 12',
      'CONTEXT = 8192',
      'print(CONTEXT // 144, CONTEXT // 1008)'
    ].join('\n'),
    html: svg() +
      I('mma-a-p-img', 20, 14, '<div class="mma-a-shot" id="mma-a-p-shot"><div class="mma-a-sbar">ShopCo · 注文 A-1042</div>' +
        '<div class="mma-a-sl"></div><div class="mma-a-sl s2"></div><div class="mma-a-sl"></div><div class="mma-a-sl s2"></div>' +
        '<div class="mma-a-stot" id="mma-a-p-tot">合計: ' + IP_TOTAL + '</div></div>' +
        '<div class="mma-a-tiles hidden" id="mma-a-p-tiles">' + range(6).map(function () { return '<i></i>'; }).join('') + '</div>',
      { w: 336, h: 224, cls: 'mma-a-frame hidden' }) +
      I('mma-a-p-dim', 20, 244, '<span id="mma-a-p-dimt">1,008 × 672 px</span>', { w: 336, cls: 'label hidden' }) +
      I('mma-a-p-g1', 376, 14, '<div class="hd">1 タイル · 336 px</div><div class="mma-a-g24"></div>' +
        '<div class="mma-a-cnt">24 × 24 = <b>' + IP_PATCHES + '</b> パッチ</div>', { w: 186, h: 224, cls: 'card blue hidden' }) +
      I('mma-a-p-g2', 576, 14, '<div class="hd">プロジェクター · 2×2 プーリング</div><div class="mma-a-g12"></div>' +
        '<div class="mma-a-cnt">576 ÷ 4 = <b>' + IP_TT + '</b> トークン</div>', { w: 204, h: 224, cls: 'card purple hidden' }) +
      ipCard('a', 20, 'A · 1 タイルに縮小') + ipCard('b', 410, 'B · ' + IP_COLS + ' × ' + IP_ROWS + ' タイル + サムネイル 1 枚') +
      moral('mma-a-p-moral', 400, 'ピクセルが多いほどトークンも多い：質問に必要な解像度を選ぶ'),
    steps: [
      { line: 17, say: '顧客が注文ページの <b>1,008 × 672</b> のスクリーンショットを共有し、「合計はいくら？」と尋ねます。', run: function (a) {
        a.show('mma-a-p-img mma-a-p-dim');
      }, wait: 2800 },
      { line: [0, 1, 3, 4, 5], say: 'ビジョンエンコーダーは固定サイズ <b>336 × 336</b> の入力を受け取り、14 px のパッチに切り分けます：24 × 24 = <b>576</b> パッチ。', run: function (a) {
        a.show('mma-a-p-g1');
      }, wait: 3000 },
      { line: [2, 6], say: '<b>プロジェクター</b>が 2 × 2 のまとまりを、LLM の幅を持つ 1 トークンに統合します：タイルあたり <b>144</b> トークン。（パッチ層そのものは CV コースの ViT レッスンで扱います。ここではコストを数えます。）', run: function (a) {
        a.spawn('mma-a-p-g2', 'mma-a-p-g1');
      }, wait: 3600 },
      { line: [7, 8, 9, 18], say: '案 A：スクリーンショット全体を 1 タイルに<b>縮小</b>します。安価で、わずか <b>144</b> トークンです。', run: function (a) {
        a.add('mma-a-p-shot', 'mma-a-squash');
        a.text('mma-a-p-dimt', '336 × 224 px に縮小');
        a.send('mma-a-p-img', 'mma-a-p-g1', '1 タイル');
        ipFill(a, 'a', IP_A, false, false); tone(a, 'mma-a-p-a', 'gray');
        a.text('mma-a-p-a1 mma-a-p-a2', '…');
      }, wait: 3000 },
      { line: [14, 15, 16, 19], say: 'しかし 12 px の合計金額は <b>' + IP_A.px + ' px</b> に縮んでしまいます。小さすぎて読めないため、モデルは数字を推測します。', run: function (a) {
        a.add('mma-a-p-shot', 'mma-a-squash');
        ipFill(a, 'a', IP_A, false, false);
        a.flash('mma-a-p-a', 'shake');
      }, wait: 3200 },
      { line: [10, 11, 12], say: '案 B：<b>タイル分割</b>します。 ' + IP_COLS + ' × ' + IP_ROWS + ' のタイルをフル解像度で使い、ページ全体の小さなサムネイル 1 枚を加えて合計 <b>' + IP_TILES + '</b> タイル。', run: function (a) {
        a.rm('mma-a-p-shot', 'mma-a-squash'); a.show('mma-a-p-tiles');
        a.text('mma-a-p-dimt', IP_COLS + ' × ' + IP_ROWS + ' の 336 px タイル + サムネイル 1 枚');
      }, wait: 3200 },
      { line: [13, 20, 21], say: IP_TILES + ' × 144 = <b>' + comma(IP_B.tok) + '</b> トークン。文字は 12 px のままなので、合計が正しく読み取れます。', run: function (a) {
        a.rm('mma-a-p-shot', 'mma-a-squash'); a.show('mma-a-p-tiles');
        ipFill(a, 'b', IP_B, true, false);
        a.add('mma-a-p-b', 'glow');
      }, wait: 3200 },
      { line: [22, 23], say: 'その代償：8,192 トークンのコンテキストに入るのは、縮小した画像なら <b>' + IP_A.fit + '</b> 枚、タイル分割した画像はわずか <b>' + IP_B.fit + '</b> 枚です。', run: function (a) {
        a.rm('mma-a-p-b', 'glow');
        ipFill(a, 'a', IP_A, false, true); ipFill(a, 'b', IP_B, true, true);
        a.flash('mma-a-p-a3 mma-a-p-b3', 'pulse');
      }, wait: 3400 },
      { line: [9, 13], say: '「この写真に何がある？」なら低解像度、「このレシートを読んで」なら高解像度。タスクごとに選びます。', run: function (a) {
        a.show('mma-a-p-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Matching images and text ======================= */
  var unit = function (v) { var n = Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); return v.map(function (x) { return x / n; }); };
  var dot = function (a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); };
  /* dims: dog, cat, red, sofa/bed, bike, food */
  var CA_IMG = [[0.8, 0, 0.4, 0.45, 0, 0], [0, 0.85, 0.1, 0.5, 0, 0], [0, 0, 0.6, 0, 0.8, 0]].map(unit);
  var CA_TXT = [[0.75, 0, 0.45, 0.5, 0, 0], [0, 0.8, 0, 0.55, 0, 0], [0, 0, 0.55, 0, 0.85, 0]].map(unit);
  var CA_Q = unit([0, 0, 0.1, 0, 0, 1]), CA_HARD = unit([0.72, 0, 0.5, 0.48, 0, 0]), CA_MIN = 0.5;
  var CA_S = CA_IMG.map(function (v) { return CA_TXT.map(function (t) { return dot(v, t); }); });
  var argmax = function (arr) { var b = 0; arr.forEach(function (v, i) { if (v > arr[b]) b = i; }); return b; };
  var CA_R = CA_S.map(argmax);
  var CA_C = [0, 1, 2].map(function (c) { return argmax(CA_S.map(function (r) { return r[c]; })); });
  var CA_QS = CA_IMG.map(function (v) { return dot(v, CA_Q); });
  var CA_QB = argmax(CA_QS);
  var CA_H = dot(CA_IMG[0], CA_HARD);
  if (CA_S.map(function (r) { return r.map(f2).join(' '); }).join('|') !== '1.00 0.25 0.22|0.30 0.99 0.05|0.27 0.00 1.00' ||
    CA_R.join() !== '0,1,2' || CA_C.join() !== '0,1,2' || CA_QS.map(f2).join() !== '0.04,0.01,0.06' || CA_QB !== 2 ||
    f3(CA_H) !== '0.991' || f3(CA_S[0][0]) !== '0.996') throw new Error('clip-alignment: data');
  var CA_PH = [['🐕', '🛋️', 'P0'], ['🐈', '🛏️', 'P1'], ['🚲', '🧱', 'P2']];
  var CA_CAP = ['赤いソファの上の犬', 'ベッドで眠る猫', '壁際の赤い自転車'];
  var caCell = function (r, c) { return 'mma-a-c-x' + r + c; };
  var caAll = [0, 1, 2].reduce(function (o, r) { return o.concat([0, 1, 2].map(function (c) { return caCell(r, c); })); }, []);
  var caMark = function (a, keyFn) {
    a.rm(caAll, 'mma-a-best dim');
    caAll.forEach(function (id, k) { var r = Math.floor(k / 3), c = k % 3; a.add(id, keyFn(r, c) ? 'mma-a-best' : 'dim'); });
  };
  var vecBars = function (v) {
    return '<span class="mma-a-vb">' + v.map(function (x) { return '<i style="height:' + Math.round(4 + x * 18) + 'px"></i>'; }).join('') + '</span>';
  };
  var caRes = function (a, head, rows, tn, verdict) {
    a.show('mma-a-c-q'); tone(a, 'mma-a-c-q', tn);
    a.text('mma-a-c-qh', head);
    a.text('mma-a-c-qr', rows); a.text('mma-a-c-qv', verdict);
  };

  S.push({
    level: 'core', id: 'clip-alignment', title: '画像とテキストの照合', pillar: '整合', file: 'match.py',
    tag: '写真とキャプションを<b>1 つの共有空間</b>に置けば、1 回の内積で、写真に合うキャプションも、クエリに合う写真も見つかります。ただし、その<b>限界</b>も知っておく必要があります。',
    code: [
      'import numpy as np',
      'unit = lambda v: v / np.linalg.norm(v)',
      'def embed(rows):           # fake encoder',
      '    return np.array([unit(np.array(r))',
      '                     for r in rows])',
      '# dims: dog cat red sofa/bed bike food',
      'img = embed([[.8, 0, .4, .45, 0, 0],',
      '             [0, .85, .1, .5, 0, 0],',
      '             [0, 0, .6, 0, .8, 0]])',
      'txt = embed([[.75, 0, .45, .5, 0, 0],',
      '             [0, .8, 0, .55, 0, 0],',
      '             [0, 0, .55, 0, .85, 0]])',
      'S = img @ txt.T          # 3 x 3 cosines',
      'print(S.argmax(axis=1))  # photo -> text',
      'print(S.argmax(axis=0))  # text -> photo',
      'MIN = 0.5                # "no match" line',
      'def search(q, k=1):',
      '    s = img @ unit(np.array(q))',
      '    best = s.argsort()[::-1][:k]',
      '    return [(i, s[i]) for i in best',
      '            if s[i] >= MIN]',
      'print(search([0, 0, .1, 0, 0, 1]))  # []',
      'hard = [.72, 0, .5, .48, 0, 0]  # red dog',
      'print(img[0] @ unit(np.array(hard)))'
    ].join('\n'),
    html: svg() +
      CA_PH.map(function (p, r) {
        return I('mma-a-c-p' + r, 20, 92 + r * 82, '<span class="mma-a-pe">' + p[0] + p[1] + '</span><b class="mma-a-tagn">' + p[2] + '</b>' + vecBars(CA_IMG[r]),
          { w: 170, h: 74, cls: 'mma-a-ph purple hidden' });
      }).join('') +
      CA_CAP.map(function (t, c) {
        return I('mma-a-c-t' + c, 204 + c * 120, 12, '<div class="mma-a-capr"><b class="mma-a-tagn">T' + c + '</b>' + vecBars(CA_TXT[c]) + '</div><span>' + t + '</span>',
          { w: 112, h: 72, cls: 'mma-a-cap blue hidden' });
      }).join('') +
      caAll.map(function (id, k) {
        var r = Math.floor(k / 3), c = k % 3;
        return I(id, 204 + c * 120, 92 + r * 82, '<b>' + f2(CA_S[r][c]) + '</b>', { w: 112, h: 74, cls: 'mma-a-cell hidden' });
      }).join('') +
      I('mma-a-c-q', 572, 12, '<div class="hd" id="mma-a-c-qh">検索</div><div class="mma-a-body" id="mma-a-c-qr">–</div>' +
        '<div class="mma-a-verd" id="mma-a-c-qv">–</div>', { w: 208, cls: 'card gray hidden' }) +
      I('mma-a-c-rr', 572, 196, '<div class="hd">2 段階の検索</div>' +
        '<div class="mma-a-stage"><b>1 · 高速</b><span>共有空間 → 100 万枚の写真から上位 20 件</span></div>' +
        '<div class="mma-a-stage"><b>2 · 精密</b><span>写真 + テキストを一緒に読むモデル → 20 件をリランク</span></div>',
      { w: 208, cls: 'card green hidden' }) +
      note('mma-a-c-note', 20, 340, 536) +
      moral('mma-a-c-moral', 398, '1 つの共有空間：写真 ↔ テキストを内積で。しきい値と精密なリランクを加える'),
    steps: [
      { line: [2, 3, 4, 6, 7, 8], say: 'ShopCo の商品写真 3 枚を<b>画像エンコーダー</b>に通します。それぞれがベクトルになります（ここでは 6 個の数値、実際のモデルでは 512 個以上）。', run: function (a) {
        a.show(['mma-a-c-p0', 'mma-a-c-p1', 'mma-a-c-p2']);
      }, wait: 3000 },
      { line: [5, 9, 10, 11], say: '3 つのキャプションを<b>テキストエンコーダー</b>に通し、<b>同じ</b>空間に入れます。同じ次元は同じ意味を表します。', run: function (a) {
        a.show(['mma-a-c-t0', 'mma-a-c-t1', 'mma-a-c-t2']);
        say(a, 'mma-a-c-note', 'amber', 'このような空間をどう<b>学習</b>するかは、CV コースの CLIP レッスンで扱います。ここではそれを<b>使い</b>ます：検索、キャプション、そして弱点。');
      }, wait: 3400 },
      { line: [0, 1, 12], say: 'ベクトルの長さは 1 なので、内積は<b>コサイン</b>になります。1 回の行列積で、すべての写真とすべてのキャプションの組み合わせをスコア付けします。', run: function (a) {
        a.show(caAll); a.rm(caAll, 'mma-a-best dim');
        caAll.forEach(function (id, k) { tone(a, id, k % 4 === 0 ? 'green' : 'gray'); });
        say(a, 'mma-a-c-note', 'blue', 'コサイン類似度：<b>1</b> = 同じ向き、<b>0</b> = 無関係。正しいペアは対角線上に並びます。');
      }, wait: 3000 },
      { line: 13, say: '<b>写真 → テキスト</b>：各行で最良のキャプションを選びます。これで新しい写真の代替テキストやタグが得られます。', run: function (a) {
        caMark(a, function (r, c) { return CA_R[r] === c; });
        say(a, 'mma-a-c-note', 'blue', '行ごとに：P0 → T' + CA_R[0] + ', P1 → T' + CA_R[1] + ', P2 → T' + CA_R[2] + '。各行で最高スコアが選ばれます。');
      }, wait: 3000 },
      { line: 14, say: '<b>テキスト → 写真</b>：各列で最良の写真を選びます。これは言葉による検索です。同じ行列を逆向きに読むだけです。', run: function (a) {
        caMark(a, function (r, c) { return CA_C[c] === r; });
        say(a, 'mma-a-c-note', 'blue', '列ごとに：T0 → P' + CA_C[0] + ', T1 → P' + CA_C[1] + ', T2 → P' + CA_C[2] + '。ラベルやタグは不要でした。');
      }, wait: 3000 },
      { line: [15, 16, 17, 18, 19, 20, 21], say: '誰かが「ラーメン 1 杯」を検索します。最も近い写真は P' + CA_QB + 'ですが、スコアはわずか <b>' + f2(CA_QS[CA_QB]) + '</b> です。最小値を 0.5 にすれば、自転車ではなく「該当なし」を返せます。', run: function (a) {
        a.rm(caAll, 'mma-a-best dim');
        caRes(a, '検索：「ラーメン 1 杯」', CA_QS.map(function (s, i) { return 'P' + i + ' · ' + f2(s); }).join('<br>'), 'red',
          '最高 ' + f2(CA_QS[CA_QB]) + ' &lt; ' + CA_MIN + ' → 該当なし');
        a.hide('mma-a-c-note');
      }, wait: 3600 },
      { line: [22, 23], say: '<b>ハードネガティブ</b>：「ソファの上の赤い犬」は P0 に対して <b>' + f3(CA_H) + '</b>。正しいキャプションとほぼ同じです (' + f3(CA_S[0][0]) + ').', run: function (a) {
        caMark(a, function (r, c) { return r === 0 && c === 0; });
        caRes(a, 'P0 と 2 つのキャプション', 'T0「赤いソファの上の犬」 · ' + f3(CA_S[0][0]) + '<br>「ソファの上の赤い犬」 · ' + f3(CA_H), 'amber',
          '差 ' + f3(CA_S[0][0] - CA_H) + ' → ほぼ同点');
        say(a, 'mma-a-c-note', 'amber', '共有空間は<b>概念の袋（bag of concepts）</b>のように振る舞います：犬 + 赤 + ソファ。語順、数、「not」（否定）には弱いのです。');
      }, wait: 3800 },
      { line: [16, 17, 18], say: '2 段階で解決します：高速な共有空間で候補を絞り、次に写真とテキストを<b>一緒に</b>読む低速なモデルで並べ替えます。', run: function (a) {
        a.rm(caAll, 'mma-a-best dim');
        a.show('mma-a-c-rr');
        say(a, 'mma-a-c-note', 'green', 'まず高速かつ広く、次に精密かつ少数に。RAG のリランクと同じパターンです。');
      }, wait: 3400 },
      { line: [12, 15], say: '写真と言葉を 1 つの空間に置けば、内積だけでキャプション付けと検索ができます。間違えやすいケースには、しきい値とリランクを加えます。', run: function (a) {
        a.hide('mma-a-c-note');
        a.show('mma-a-c-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mm-what': {
      facts: [
        ['モダリティ', 'データの種類：テキスト、画像、音声、動画、ときにはセンサーデータや表'],
        ['エンコーダー', '1 つのモダリティをベクトルに変換する。テキストはトークナイザー + 埋め込みテーブル、画像はビジョンエンコーダー、音声は音声エンコーダーを使う'],
        ['プロジェクター / アダプター', 'エンコーダーの出力を LLM のトークン幅に写す小さな層。これで全トークンを 1 つの系列に並べられる'],
        ['1 つの系列', 'エンコード後、LLM に見えるのはベクトルの並びだけ。アテンションで単語と画像パッチを結びつけられる'],
        ['入力と出力', '読むもの（見る、聞く）、生成するもの（画像、音声）、またはその両方でマルチモーダルになりうる']
      ],
      pitfalls: [
        'アプリがアップロードを受け付けるからといって、モデルがマルチモーダルだと思い込むこと。先に画像をテキスト（OCR やキャプション）に変換して、詳細を失うアプリもあります。',
        'トークンコストを忘れること。画像 1 枚が、1 ページ分のテキストより多くのトークンを使うこともあります。',
        'ユーザーが主に写真を入力する機能を、テキストのプロンプトだけでテストすること。'
      ],
      uses: [
        'ユーザーが壊れた商品の写真を送ってくるサポートチャット。',
        'ヘルプデスクのチケットに添付されたボイスメモとスクリーンショット。',
        '動画理解：画像としてのフレームと音声トラック。'
      ],
      interview: [
        { q: 'テキスト LLM はどうすれば画像を読めるようになりますか？', a: 'ビジョンエンコーダーと、画像の特徴量を LLM のトークン幅に写すプロジェクターを追加します。そのうえで、LLM がテキストトークンと並べて画像トークンを使えるように学習させます。' },
        { q: 'マルチモーダルなリクエストが遅くなったり、高くついたりするのはなぜですか？', a: '画像や音声は多くのトークンになります。写真 1 枚で数百トークンになることもあり、系列はテキストだけの場合よりずっと長くなります。' },
        { q: '「マルチモーダル」である 2 つの形を挙げてください。', a: 'マルチモーダル入力（モデルが画像や音声を読む）とマルチモーダル出力（画像や音声を生成する）です。多くの製品はどちらか一方だけです。' }
      ]
    },

    'image-patches': {
      facts: [
        ['パッチ', '1 つのベクトルになる、小さな正方形のピクセル領域（多くは 14 または 16 px）'],
        ['タイルあたりのトークン数', '(tile ÷ patch)² 個のパッチ。LLM に渡す前に、プーリングやリサンプラーで減らすことが多い'],
        ['タイル分割', '大きな画像を、フル解像度のままエンコーダーサイズのタイルに分割する。全体把握用に低解像度のサムネイルを加えることが多い'],
        ['縮小', '安価だが、小さな文字や細い線が読めないサイズまで小さくなることがある'],
        ['予算', '画像トークンは、コンテキストウィンドウも料金もテキストトークンと分け合う']
      ],
      pitfalls: [
        'スマートフォンのスクリーンショットを小さな 1 タイルに縮小して送り、数字の読み間違いをモデルのせいにすること。',
        '質問が「犬はいる？」だけなのに、すべての画像を最大の詳細度で送ること。',
        '極端に横長・縦長の画像は、正方形に合わせるとパディングされたり歪んだりすることを忘れること。'
      ],
      uses: [
        '「low / high」の詳細度設定をリクエストごとに選ぶ。',
        '質問する前に、注目する領域を切り抜く。',
        '画像の多い機能のコストとレイテンシを見積もる。'
      ],
      interview: [
        { q: '視覚言語モデルが小さな文字を読み間違えるのはなぜですか？', a: '画像がエンコーダーのサイズまで縮小されると、小さな文字は数ピクセル以下になり、パッチに読み取れる形が残らなくなります。タイル分割や切り抜きをすれば、読める状態を保てます。' },
        { q: '画像のトークン数はどう見積もりますか？', a: 'タイル数 = ceil(w ÷ tile) × ceil(h ÷ tile)（サムネイルがあれば加える）。トークン数 = タイル数 × タイルあたりのトークン数で、タイルあたりのトークン数 = (tile ÷ patch)²（プーリングがあればその後の値）です。' },
        { q: 'プロジェクターは何をしますか？', a: 'ビジョンエンコーダーの出力を LLM の埋め込み幅に写します。多くの場合、隣り合うパッチを統合してトークン数も減らします。' }
      ]
    },

    'clip-alignment': {
      facts: [
        ['共有空間', '対応するペアが近くに来るように学習させた、画像エンコーダーとテキストエンコーダー'],
        ['コサイン', '長さ 1 のベクトルでは、内積がコサイン類似度になる'],
        ['双方向', 'スコア行列の行は写真 → キャプション、列はキャプション → 写真'],
        ['しきい値', '最近傍探索は必ず何かを返す。最小スコアを設ければ「該当なし」と言える'],
        ['ハードネガティブ', '同じ概念を違う順序や数で含むキャプションは、ほぼ同じスコアになる']
      ],
      pitfalls: [
        '最小スコアを設けずに、最上位のヒットを信用すること。',
        '共有埋め込み空間が「not」（否定）、数、左右を理解すると期待すること。',
        '異なるバージョンのモデルから得たベクトル同士を比較すること。'
      ],
      uses: [
        'ショップのカタログで、言葉による写真検索。',
        '自動タグ付けと代替テキストの提案。',
        'ほぼ重複した商品画像の発見。'
      ],
      interview: [
        { q: '共有空間を使ってテキストで写真を検索するには、どうしますか？', a: 'すべての写真を一度だけ埋め込み、ベクトルを保存しておきます。クエリ時にはテキストを埋め込み、すべての写真ベクトルとの内積を取り（またはベクトルインデックスを使い）、しきい値を超えた上位の結果を返します。' },
        { q: '「ソファの上の赤い犬」が「赤いソファの上の犬」と同じようなスコアになるのはなぜですか？', a: 'キャプションごとの 1 つのベクトルは、主にどの概念が登場するかを捉え、それらがどう結びついているかは捉えません。そのため語順を変えても、ベクトルはほとんど動きません。' },
        { q: '細かな間違いはどう直しますか？', a: '画像とテキストを一緒に読むモデル（クロスエンコーダーや視覚言語モデル）で、候補リストをリランクします。これなら語順などの細部も確認できます。' }
      ]
    }
  });
})();

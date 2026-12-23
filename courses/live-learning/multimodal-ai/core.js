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
    level: 'core', id: 'mm-what', title: 'What “Multimodal” Means', pillar: 'Basics', file: 'multimodal.py',
    tag: 'A <b>multimodal</b> model takes more than one kind of data — text, images, audio — turns each into <b>tokens</b> of the same width, and reads them as <b>one sequence</b>.',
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
      I('mma-a-w-in0', 20, 22, '<div class="hd">💬 text</div><div class="mma-a-body">' + MW_TEXT + '</div>', { w: 200, h: 92, cls: 'card blue hidden' }) +
      I('mma-a-w-in1', 20, 128, '<div class="hd">📷 photo · 224 × 224</div><div class="mma-a-photo"><span>🔌</span><em>scorch mark</em></div>', { w: 200, h: 118, cls: 'card purple hidden' }) +
      I('mma-a-w-in2', 20, 260, '<div class="hd">🎙 voice note · 4 s</div><div class="mma-a-wave">' +
        range(30).map(function (k) { return '<i style="height:' + (4 + ((k * 7) % 11) * 1.6) + 'px"></i>'; }).join('') + '</div>', { w: 200, h: 66, cls: 'card green hidden' }) +
      node('mma-a-w-e0', 236, 40, 148, 56, '✂️', 'Tokenizer', 'words → tokens', 'blue') +
      node('mma-a-w-e1', 236, 160, 148, 56, '🖼️', 'Image encoder', '14-px patches', 'purple') +
      node('mma-a-w-e2', 236, 266, 148, 56, '🎧', 'Audio encoder', 'sound frames', 'green') +
      I('mma-a-w-t0', 400, 30, '<div class="mma-a-words">' + MW_WORDS.map(function (w) { return '<i>' + w + '</i>'; }).join('') + '</div>' +
        '<div class="mma-a-cnt">' + MW_N[0] + ' tokens</div>', { w: 184, cls: 'blue hidden' }) +
      I('mma-a-w-t1', 400, 118, cells(MW_N[1], 16, 6) + '<div class="mma-a-cnt">16 × 16 = ' + MW_N[1] + ' tokens</div>', { w: 184, cls: 'purple hidden' }) +
      I('mma-a-w-t2', 400, 274, cells(MW_N[2], 25, 6) + '<div class="mma-a-cnt">4 s × 12.5 = ' + MW_N[2] + ' tokens</div>', { w: 184, cls: 'green hidden' }) +
      node('mma-a-w-m', 604, 24, 176, 58, '🧠', 'Model', 'reads text only', 'gray') +
      I('mma-a-w-ans', 604, 96, '<div class="hd" id="mma-a-w-ah">answer</div><div class="mma-a-body" id="mma-a-w-at">–</div>', { w: 176, cls: 'card gray hidden' }) +
      note('mma-a-w-note', 604, 196, 176) +
      I('mma-a-w-seq', 20, 344, '<div class="mma-a-seq">' + MW_N.map(function (n, k) {
        return '<i id="mma-a-w-s' + k + '" class="' + MW_TN[k] + '">' + (k ? (k === 1 ? 'image ' : 'audio ') + n : '') + '</i>';
      }).join('') + '</div>', { w: MW_SEGW, cls: 'hidden' }) +
      I('mma-a-w-sl', 20, 374, '<span id="mma-a-w-slt">–</span>', { w: MW_SEGW, cls: 'label hidden' }) +
      moral('mma-a-w-moral', 398, 'Many kinds of data → tokens of one width → one model reads them all'),
    steps: [
      { line: 14, say: 'A ShopCo customer sends three things at once: a <b>text</b>, a <b>photo</b> of a charger and a 4-second <b>voice note</b>.', run: function (a) {
        a.show('mma-a-w-in0 mma-a-w-in1 mma-a-w-in2');
      }, wait: 2800 },
      { line: [1, 2, 9, 10, 11, 12, 15, 16], say: 'A <b>text-only</b> model reads only the words. The photo and the voice note are dropped, so it cannot judge the charger.', run: function (a) {
        a.show('mma-a-w-e0 mma-a-w-t0 mma-a-w-m');
        a.add('mma-a-w-in1 mma-a-w-in2', 'dim');
        a.send('mma-a-w-t0', 'mma-a-w-m', '7 tokens');
        a.later(600, function () { mwAns(a, 'red', 'answer · text only', 'Can’t tell without a look.'); });
        say(a, 'mma-a-w-note', 'amber', 'A <b>modality</b> is a kind of data: text, image, audio, video. Text-only means one modality.');
      }, wait: 3400 },
      { line: [0, 3, 4, 5, 17], say: 'An <b>image encoder</b> cuts the 224-px photo into 14-px patches: 16 × 16 = <b>256</b> tokens, each a vector of 4,096 numbers — the same width as a word token.', run: function (a) {
        a.rm('mma-a-w-in1', 'dim'); a.hide('mma-a-w-ans');
        a.show('mma-a-w-e1'); a.spawn('mma-a-w-t1', 'mma-a-w-e1');
        say(a, 'mma-a-w-note', 'purple', 'Same width (<b>' + comma(MW_DIM) + '</b>) for every token, whatever it came from.');
      }, wait: 3400 },
      { line: [6, 7, 8, 18], say: 'An <b>audio encoder</b> turns sound into frames: 4 s × 12.5 per second = <b>50</b> tokens.', run: function (a) {
        a.rm('mma-a-w-in2', 'dim');
        a.show('mma-a-w-e2'); a.spawn('mma-a-w-t2', 'mma-a-w-e2');
        a.hide('mma-a-w-note');
      }, wait: 3000 },
      { line: [15, 17, 18, 19], say: 'All tokens are joined into <b>one sequence</b>: ' + MW_N[0] + ' + ' + MW_N[1] + ' + ' + MW_N[2] + ' = <b>' + MW_TOT + '</b> tokens.', run: function (a) {
        a.show('mma-a-w-seq mma-a-w-sl');
        mwSeg.forEach(function (w, k) { a.css('mma-a-w-s' + k, 'width', w + 'px'); });
        a.text('mma-a-w-slt', 'one sequence · text ' + MW_N[0] + ' + image ' + MW_N[1] + ' + audio ' + MW_N[2] + ' = <b>' + MW_TOT + ' tokens</b>');
      }, wait: 3000 },
      { line: 19, say: 'Look at the shares: the one small photo is <b>' + MW_SHARE + '%</b> of the sequence. Images are expensive — the next lesson counts why.', run: function (a) {
        a.rm('mma-a-w-s0 mma-a-w-s2', 'glow'); a.add('mma-a-w-s1', 'glow');
        a.add('mma-a-w-s0 mma-a-w-s2', 'dim');
        say(a, 'mma-a-w-note', 'amber', 'Image tokens: <b>' + MW_SHARE + '%</b> of the sequence. More tokens = more time and cost.');
      }, wait: 3200 },
      { line: [9, 13, 20], say: 'The model reads all ' + MW_TOT + ' tokens together. Attention links the words “gets hot” to the scorch mark in the photo.', run: function (a) {
        a.rm('mma-a-w-s1', 'glow'); a.rm('mma-a-w-s0 mma-a-w-s2', 'dim');
        a.set('mma-a-w-mv', '3 modalities'); tone(a, 'mma-a-w-m', 'purple');
        a.send('mma-a-w-seq', 'mma-a-w-m', MW_TOT + ' tokens');
        a.later(600, function () { mwAns(a, 'green', 'answer · multimodal', 'Melted plug: <b>stop using it</b>.'); a.add('mma-a-w-ans', 'glow'); });
        a.hide('mma-a-w-note');
      }, wait: 3400 },
      { line: [0, 9], say: 'Multimodal can mean the <b>input</b>, the <b>output</b>, or both. This model sees and hears, then writes text.', run: function (a) {
        a.rm('mma-a-w-ans', 'glow');
        say(a, 'mma-a-w-note', 'blue', 'Here: text + photo + voice <b>in</b> → text <b>out</b>. Other models also <b>output</b> images or speech.');
      }, wait: 3400 },
      { line: [15, 17, 18], say: 'Different data, one idea: encode each kind into tokens of the same width, then let one model read them all.', run: function (a) {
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
      ipRow(0, 'image tokens', 'mma-a-p-' + key + '0') + ipRow(1, 'small text', 'mma-a-p-' + key + '1') +
      ipRow(2, 'reads the total', 'mma-a-p-' + key + '2') + ipRow(3, 'fit in 8K context', 'mma-a-p-' + key + '3'),
    { w: 370, cls: 'card gray hidden' });
  };
  var ipFill = function (a, key, r, ok, fit) {
    a.show('mma-a-p-' + key); tone(a, 'mma-a-p-' + key, ok ? 'green' : 'red');
    a.text('mma-a-p-' + key + '0', comma(r.tok));
    a.text('mma-a-p-' + key + '1', r.px + ' px ' + (ok ? '✓' : '✗'));
    a.text('mma-a-p-' + key + '2', ok ? IP_TOTAL + ' ✓' : '¥3,?80 ✗');
    a.text('mma-a-p-' + key + '3', fit ? r.fit + ' images' : '–');
  };

  S.push({
    level: 'core', id: 'image-patches', title: 'Images as Tokens', pillar: 'Vision', file: 'image_tokens.py',
    tag: 'An image becomes <b>patch tokens</b>. How many depends on the <b>resolution</b>: shrink it and small text vanishes, tile it and the token bill grows.',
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
      I('mma-a-p-img', 20, 14, '<div class="mma-a-shot" id="mma-a-p-shot"><div class="mma-a-sbar">ShopCo · Order A-1042</div>' +
        '<div class="mma-a-sl"></div><div class="mma-a-sl s2"></div><div class="mma-a-sl"></div><div class="mma-a-sl s2"></div>' +
        '<div class="mma-a-stot" id="mma-a-p-tot">Total: ' + IP_TOTAL + '</div></div>' +
        '<div class="mma-a-tiles hidden" id="mma-a-p-tiles">' + range(6).map(function () { return '<i></i>'; }).join('') + '</div>',
      { w: 336, h: 224, cls: 'mma-a-frame hidden' }) +
      I('mma-a-p-dim', 20, 244, '<span id="mma-a-p-dimt">1,008 × 672 px</span>', { w: 336, cls: 'label hidden' }) +
      I('mma-a-p-g1', 376, 14, '<div class="hd">one tile · 336 px</div><div class="mma-a-g24"></div>' +
        '<div class="mma-a-cnt">24 × 24 = <b>' + IP_PATCHES + '</b> patches</div>', { w: 186, h: 224, cls: 'card blue hidden' }) +
      I('mma-a-p-g2', 576, 14, '<div class="hd">projector · 2×2 pool</div><div class="mma-a-g12"></div>' +
        '<div class="mma-a-cnt">576 ÷ 4 = <b>' + IP_TT + '</b> tokens</div>', { w: 204, h: 224, cls: 'card purple hidden' }) +
      ipCard('a', 20, 'A · squash into one tile') + ipCard('b', 410, 'B · ' + IP_COLS + ' × ' + IP_ROWS + ' tiles + 1 thumbnail') +
      moral('mma-a-p-moral', 400, 'More pixels, more tokens: pick the resolution the question needs'),
    steps: [
      { line: 17, say: 'A customer shares a <b>1,008 × 672</b> screenshot of an order page and asks: “What is my total?”', run: function (a) {
        a.show('mma-a-p-img mma-a-p-dim');
      }, wait: 2800 },
      { line: [0, 1, 3, 4, 5], say: 'The vision encoder takes a fixed <b>336 × 336</b> input and cuts it into 14-px patches: 24 × 24 = <b>576</b> patches.', run: function (a) {
        a.show('mma-a-p-g1');
      }, wait: 3000 },
      { line: [2, 6], say: 'A <b>projector</b> merges each 2 × 2 group into one token in the LLM’s width: <b>144</b> tokens per tile. (The CV track’s ViT lesson shows the patch layer itself; here we count the cost.)', run: function (a) {
        a.spawn('mma-a-p-g2', 'mma-a-p-g1');
      }, wait: 3600 },
      { line: [7, 8, 9, 18], say: 'Option A: <b>squash</b> the whole screenshot into one tile. Cheap — only <b>144</b> tokens.', run: function (a) {
        a.add('mma-a-p-shot', 'mma-a-squash');
        a.text('mma-a-p-dimt', 'squashed to 336 × 224 px');
        a.send('mma-a-p-img', 'mma-a-p-g1', '1 tile');
        ipFill(a, 'a', IP_A, false, false); tone(a, 'mma-a-p-a', 'gray');
        a.text('mma-a-p-a1 mma-a-p-a2', '…');
      }, wait: 3000 },
      { line: [14, 15, 16, 19], say: 'But the 12-px total shrinks to <b>' + IP_A.px + ' px</b>. Too small to read, so the model guesses a digit.', run: function (a) {
        a.add('mma-a-p-shot', 'mma-a-squash');
        ipFill(a, 'a', IP_A, false, false);
        a.flash('mma-a-p-a', 'shake');
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'Option B: <b>tile</b> it. ' + IP_COLS + ' × ' + IP_ROWS + ' tiles at full resolution, plus 1 small thumbnail of the whole page = <b>' + IP_TILES + '</b> tiles.', run: function (a) {
        a.rm('mma-a-p-shot', 'mma-a-squash'); a.show('mma-a-p-tiles');
        a.text('mma-a-p-dimt', IP_COLS + ' × ' + IP_ROWS + ' tiles of 336 px + 1 thumbnail');
      }, wait: 3200 },
      { line: [13, 20, 21], say: IP_TILES + ' × 144 = <b>' + comma(IP_B.tok) + '</b> tokens. The text stays 12 px, and the total is read correctly.', run: function (a) {
        a.rm('mma-a-p-shot', 'mma-a-squash'); a.show('mma-a-p-tiles');
        ipFill(a, 'b', IP_B, true, false);
        a.add('mma-a-p-b', 'glow');
      }, wait: 3200 },
      { line: [22, 23], say: 'The price: an 8,192-token context holds <b>' + IP_A.fit + '</b> squashed images but only <b>' + IP_B.fit + '</b> tiled ones.', run: function (a) {
        a.rm('mma-a-p-b', 'glow');
        ipFill(a, 'a', IP_A, false, true); ipFill(a, 'b', IP_B, true, true);
        a.flash('mma-a-p-a3 mma-a-p-b3', 'pulse');
      }, wait: 3400 },
      { line: [9, 13], say: 'Low resolution for “what is in this photo?”, high resolution for “read this receipt”. Choose per task.', run: function (a) {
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
  var CA_CAP = ['a dog on a red sofa', 'a cat asleep on a bed', 'a red bike by a wall'];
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
    level: 'core', id: 'clip-alignment', title: 'Matching Images and Text', pillar: 'Alignment', file: 'match.py',
    tag: 'Put photos and captions in <b>one shared space</b>, and one dot product finds a caption for a photo or a photo for a query — if you also know its <b>limits</b>.',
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
      I('mma-a-c-q', 572, 12, '<div class="hd" id="mma-a-c-qh">search</div><div class="mma-a-body" id="mma-a-c-qr">–</div>' +
        '<div class="mma-a-verd" id="mma-a-c-qv">–</div>', { w: 208, cls: 'card gray hidden' }) +
      I('mma-a-c-rr', 572, 196, '<div class="hd">two-stage search</div>' +
        '<div class="mma-a-stage"><b>1 · fast</b><span>shared space → top 20 of 1M photos</span></div>' +
        '<div class="mma-a-stage"><b>2 · careful</b><span>a model reads photo + text together → re-rank the 20</span></div>',
      { w: 208, cls: 'card green hidden' }) +
      note('mma-a-c-note', 20, 340, 536) +
      moral('mma-a-c-moral', 398, 'One shared space: photo ↔ text in a dot product — add a threshold and a careful re-rank'),
    steps: [
      { line: [2, 3, 4, 6, 7, 8], say: 'Three ShopCo product photos go through an <b>image encoder</b>. Each becomes a vector (6 numbers here; 512 or more in real models).', run: function (a) {
        a.show(['mma-a-c-p0', 'mma-a-c-p1', 'mma-a-c-p2']);
      }, wait: 3000 },
      { line: [5, 9, 10, 11], say: 'Three captions go through a <b>text encoder</b> into the <b>same</b> space: the same dimensions mean the same things.', run: function (a) {
        a.show(['mma-a-c-t0', 'mma-a-c-t1', 'mma-a-c-t2']);
        say(a, 'mma-a-c-note', 'amber', 'The CV track’s CLIP lesson shows how such a space is <b>trained</b>. Here we <b>use</b> one: search, captions and its blind spots.');
      }, wait: 3400 },
      { line: [0, 1, 12], say: 'Vectors have length 1, so a dot product is the <b>cosine</b>. One matrix product scores every photo against every caption.', run: function (a) {
        a.show(caAll); a.rm(caAll, 'mma-a-best dim');
        caAll.forEach(function (id, k) { tone(a, id, k % 4 === 0 ? 'green' : 'gray'); });
        say(a, 'mma-a-c-note', 'blue', 'Cosine similarity: <b>1</b> = same direction, <b>0</b> = unrelated. The true pairs sit on the diagonal.');
      }, wait: 3000 },
      { line: 13, say: '<b>Photo → text</b>: take the best caption in each row. That gives alt text or tags for a new photo.', run: function (a) {
        caMark(a, function (r, c) { return CA_R[r] === c; });
        say(a, 'mma-a-c-note', 'blue', 'Row by row: P0 → T' + CA_R[0] + ', P1 → T' + CA_R[1] + ', P2 → T' + CA_R[2] + '. The highest score in each row wins.');
      }, wait: 3000 },
      { line: 14, say: '<b>Text → photo</b>: take the best photo in each column. That is search by words — the same matrix, read the other way.', run: function (a) {
        caMark(a, function (r, c) { return CA_C[c] === r; });
        say(a, 'mma-a-c-note', 'blue', 'Column by column: T0 → P' + CA_C[0] + ', T1 → P' + CA_C[1] + ', T2 → P' + CA_C[2] + '. No labels or tags were needed.');
      }, wait: 3000 },
      { line: [15, 16, 17, 18, 19, 20, 21], say: 'Someone searches “a bowl of ramen”. The nearest photo is P' + CA_QB + ', but its score is only <b>' + f2(CA_QS[CA_QB]) + '</b>. A minimum of 0.5 returns “no match” instead of a bike.', run: function (a) {
        a.rm(caAll, 'mma-a-best dim');
        caRes(a, 'search: “a bowl of ramen”', CA_QS.map(function (s, i) { return 'P' + i + ' · ' + f2(s); }).join('<br>'), 'red',
          'best ' + f2(CA_QS[CA_QB]) + ' &lt; ' + CA_MIN + ' → no match');
        a.hide('mma-a-c-note');
      }, wait: 3600 },
      { line: [22, 23], say: 'A <b>hard negative</b>: “a red dog on a sofa” scores <b>' + f3(CA_H) + '</b> with P0 — almost the same as the true caption (' + f3(CA_S[0][0]) + ').', run: function (a) {
        caMark(a, function (r, c) { return r === 0 && c === 0; });
        caRes(a, 'P0 vs two captions', 'T0 “a dog on a red sofa” · ' + f3(CA_S[0][0]) + '<br>“a red dog on a sofa” · ' + f3(CA_H), 'amber',
          'gap ' + f3(CA_S[0][0] - CA_H) + ' → nearly a tie');
        say(a, 'mma-a-c-note', 'amber', 'A shared space acts like a <b>bag of concepts</b>: dog + red + sofa. It is weak at word order, counting and “not”.');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'Fix it in two stages: the fast shared space picks a short list, then a slower model that reads photo and text <b>together</b> re-ranks it.', run: function (a) {
        a.rm(caAll, 'mma-a-best dim');
        a.show('mma-a-c-rr');
        say(a, 'mma-a-c-note', 'green', 'Fast and broad first, careful and small second — the same pattern as re-ranking in RAG.');
      }, wait: 3400 },
      { line: [12, 15], say: 'One space for photos and words gives captioning and search from a dot product. Add a threshold and a re-rank for the cases it gets wrong.', run: function (a) {
        a.hide('mma-a-c-note');
        a.show('mma-a-c-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mm-what': {
      facts: [
        ['Modality', 'A kind of data: text, image, audio, video, sometimes sensor data or tables'],
        ['Encoder', 'Turns one modality into vectors; text uses a tokenizer + embedding table, images a vision encoder, audio an audio encoder'],
        ['Projector / adapter', 'A small layer that maps encoder outputs to the LLM’s token width, so all tokens can sit in one sequence'],
        ['One sequence', 'After encoding, the LLM sees just a list of vectors; attention can link a word to an image patch'],
        ['Input vs output', 'Models can be multimodal in what they read (see, hear), in what they produce (images, speech), or both']
      ],
      pitfalls: [
        'Assuming a model is multimodal because the app accepts uploads — some apps convert images to text (OCR or a caption) first and lose detail.',
        'Forgetting the token cost: one image can use more tokens than a page of text.',
        'Testing only text prompts on a feature that users will mostly feed with photos.'
      ],
      uses: [
        'Support chats where users send photos of broken products.',
        'Voice notes plus screenshots in a help-desk ticket.',
        'Video understanding: frames as images plus the audio track.'
      ],
      interview: [
        { q: 'How does a text LLM become able to read images?', a: 'Add a vision encoder and a projector that maps image features into the LLM’s token width, then train so the LLM learns to use those image tokens alongside text tokens.' },
        { q: 'Why might a multimodal request be slow or costly?', a: 'Images and audio turn into many tokens. A single photo can be hundreds of tokens, so the sequence is much longer than the text alone.' },
        { q: 'Name two ways to be “multimodal”.', a: 'Multimodal input (the model reads images or audio) and multimodal output (it generates images or speech). Many products do only one.' }
      ]
    },

    'image-patches': {
      facts: [
        ['Patch', 'A small square of pixels (often 14 or 16 px) that becomes one vector'],
        ['Tokens per tile', '(tile ÷ patch)² patches, often reduced by pooling or a resampler before the LLM'],
        ['Tiling', 'Split a large image into encoder-sized tiles at full resolution, often plus a low-res thumbnail for the overview'],
        ['Downscaling', 'Cheap, but small text and thin lines can drop below a readable size'],
        ['Budget', 'Image tokens share the context window and the bill with text tokens']
      ],
      pitfalls: [
        'Sending a phone screenshot squashed to one small tile, then blaming the model for misreading numbers.',
        'Sending every image at maximum detail when the question is only “is there a dog?”.',
        'Forgetting that very wide or tall images get padded or distorted when forced into a square.'
      ],
      uses: [
        'Choosing a “low / high detail” setting per request.',
        'Cropping to the region of interest before asking about it.',
        'Estimating cost and latency for an image-heavy feature.'
      ],
      interview: [
        { q: 'Why does a vision-language model misread small text?', a: 'If the image is downscaled to the encoder size, small text falls below a few pixels and the patches no longer contain readable shapes. Tiling or cropping keeps it legible.' },
        { q: 'How do you estimate tokens for an image?', a: 'Tiles = ceil(w ÷ tile) × ceil(h ÷ tile), plus any thumbnail; tokens = tiles × tokens per tile, where tokens per tile = (tile ÷ patch)² after any pooling.' },
        { q: 'What does the projector do?', a: 'It maps vision-encoder outputs into the LLM’s embedding width, and often merges neighbouring patches to cut the token count.' }
      ]
    },

    'clip-alignment': {
      facts: [
        ['Shared space', 'An image encoder and a text encoder trained so matching pairs land close together'],
        ['Cosine', 'With unit-length vectors, the dot product is the cosine similarity'],
        ['Both directions', 'Rows of the score matrix: photo → caption; columns: caption → photo'],
        ['Threshold', 'Nearest-neighbour search always returns something; a minimum score lets you say “no match”'],
        ['Hard negatives', 'Captions with the same concepts in a different order or count score almost the same']
      ],
      pitfalls: [
        'Trusting the top hit without a minimum score.',
        'Expecting a shared embedding space to understand “not”, counts or left/right.',
        'Comparing vectors from two different model versions.'
      ],
      uses: [
        'Photo search by words in a shop catalogue.',
        'Auto-tagging and alt-text suggestions.',
        'Finding near-duplicate product images.'
      ],
      interview: [
        { q: 'How do you search photos by text with a shared space?', a: 'Embed every photo once and store the vectors. At query time embed the text, take dot products with all photo vectors (or use a vector index) and return the top results above a threshold.' },
        { q: 'Why does “a red dog on a sofa” score like “a dog on a red sofa”?', a: 'One vector per caption mostly captures which concepts appear, not how they are bound together, so word-order changes barely move it.' },
        { q: 'How do you fix fine-grained mistakes?', a: 'Re-rank the short list with a model that reads the image and the text together (a cross-encoder or a vision-language model), which can check details like word order.' }
      ]
    }
  });
})();

/* Multimodal AI track — Intermediate (builder A): visual question answering, reading documents & charts, audio as tokens.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (every class and id prefixed mma-a-; shared helpers such as .mma-a-note live in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f2 = function (v) { return v.toFixed(2); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var cells = function (n, cols, size) {
    return '<div class="mma-a-cells" style="grid-template-columns:repeat(' + cols + ',' + size + 'px);grid-auto-rows:' + size + 'px">' +
      range(n).map(function () { return '<i></i>'; }).join('') + '</div>';
  };
  var note = function (id, x, y, w) {
    return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'mma-a-note amber hidden' });
  };
  var say = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var kv = function (lbl, id) { return '<div class="mma-a-kv"><i>' + lbl + '</i><b id="' + id + '">–</b></div>'; };

  var S = [];

  /* ======================= 4. Visual question answering ======================= */
  var VQ_Q = ['What colour is the kettle?', 'How many mugs are there?', 'What does the sign say?', 'Is the plant left of the kettle?'];
  var VQ_TYPE = ['属性', '個数', '文字の読み取り', '位置関係'];
  var VQ_ANS = ['Red.', 'three', 'WASH CUPS', 'Yes'];
  var rep = function (v, n) { return range(n).map(function () { return v; }); };
  var VQ_H = [rep('red', 4).concat(['dark red']), rep('4', 4).concat(['3']), rep('wash cups', 5), rep('no', 4).concat(['yes'])];
  var VQ_NUM = { one: '1', two: '2', three: '3', four: '4' };
  var vqNorm = function (s) {                      /* same as norm() */
    s = s.toLowerCase().replace(/[^\w\s]/g, '').replace(/\b(a|an|the)\b/g, '');
    s = s.split(/\s+/).filter(Boolean).join(' ');
    return VQ_NUM[s] || s;
  };
  var VQ_N = VQ_ANS.map(function (a, i) { return VQ_H[i].filter(function (h) { return vqNorm(h) === vqNorm(a); }).length; });
  var VQ_ACC = VQ_N.map(function (n) { return Math.min(n / 3, 1); });
  var VQ_STRICT = VQ_ANS.filter(function (a, i) { return VQ_H[i].indexOf(a) >= 0; }).length;
  var VQ_MEAN = VQ_ACC.reduce(function (s, x) { return s + x; }, 0) / VQ_ACC.length;
  if (VQ_ANS.map(vqNorm).join('|') !== 'red|3|wash cups|yes' || VQ_N.join() !== '4,1,5,1' ||
    VQ_ACC.map(f2).join() !== '1.00,0.33,1.00,0.33' || VQ_STRICT !== 0 || f2(VQ_MEAN) !== '0.67') throw new Error('vqa: data');
  var VQ_HTXT = ['red ×4 · dark red ×1', '4 ×4 · 3 ×1', 'wash cups ×5', 'no ×4 · yes ×1'];
  var vqRows = ids('mma-a-v-r', 4);
  var vqCell = function (k, c) { return 'mma-a-v-r' + k + c; };
  var vqCol = function (c) { return vqRows.map(function (r) { return r + c; }); };
  var vqRaw = function (a) { VQ_ANS.forEach(function (s, k) { a.text(vqCell(k, 'a'), '“' + s + '”'); }); };
  var vqNormed = function (a) { VQ_ANS.forEach(function (s, k) { a.text(vqCell(k, 'a'), vqNorm(s)); }); };
  var vqScores = function (a) {
    VQ_ACC.forEach(function (x, k) {
      a.text(vqCell(k, 's'), f2(x)); tone(a, vqRows[k], x === 1 ? 'green' : 'red');
    });
  };

  S.push({
    level: 'mid', id: 'vqa', title: '画像について質問する', pillar: '視覚 + 言語', file: 'vqa.py',
    tag: '<b>視覚的質問応答（VQA）</b>：モデルに写真と質問を渡し、短い回答を得ます。公平に採点するには、<b>正規化</b>と<b>複数の人による回答</b>が必要です。',
    code: [
      'import re',
      'NUM = {"one": "1", "two": "2",',
      '       "three": "3", "four": "4"}',
      'def norm(a):                 # tidy text',
      '    a = re.sub(r"[^\\w\\s]", "", a.lower())',
      '    a = re.sub(r"\\b(a|an|the)\\b", "", a)',
      '    a = " ".join(a.split())',
      '    return NUM.get(a, a)',
      'def vqa_acc(ans, humans):',
      '    n = sum(norm(ans) == norm(h)',
      '            for h in humans)',
      '    return min(n / 3, 1.0)',
      'ANS = ["Red.", "three", "WASH CUPS", "Yes"]',
      'def vlm(image, q):           # stand-in',
      '    return ANS[QS.index(q)]',
      'QS = ["What colour is the kettle?",',
      '      "How many mugs are there?",',
      '      "What does the sign say?",',
      '      "Is the plant left of the kettle?"]',
      'H = [["red"] * 4 + ["dark red"],  # 5 people',
      '     ["4"] * 4 + ["3"],',
      '     ["wash cups"] * 5,',
      '     ["no"] * 4 + ["yes"]]',
      'out = [vlm("kitchen.jpg", q) for q in QS]',
      'pairs = list(zip(out, H))',
      'strict = [a in h for a, h in pairs]',
      'print(sum(strict))           # 0 of 4',
      'acc = [vqa_acc(a, h) for a, h in pairs]',
      'print([round(x, 2) for x in acc])',
      'print(sum(acc) / len(acc))   # 0.67'
    ].join('\n'),
    html: svg() +
      I('mma-a-v-img', 20, 16, '<div class="mma-a-kit">' +
        '<span class="mma-a-sign">WASH CUPS</span>' +
        '<span class="mma-a-em" style="left:22px;top:118px">☕</span><span class="mma-a-em" style="left:62px;top:118px">☕</span>' +
        '<span class="mma-a-em" style="left:102px;top:118px">☕</span><span class="mma-a-em mma-a-half" style="left:136px;top:122px">☕</span>' +
        '<span class="mma-a-em mma-a-lg" style="left:144px;top:86px">🫖</span><span class="mma-a-em mma-a-lg" style="left:212px;top:84px">🪴</span>' +
        '<span class="mma-a-ring hidden" id="mma-a-v-k1" style="left:128px;top:112px;width:48px;height:48px"></span>' +
        '<span class="mma-a-ring hidden" id="mma-a-v-k3" style="left:204px;top:76px;width:64px;height:66px"></span>' +
        '<div class="mma-a-shelf"></div></div>', { w: 300, h: 226, cls: 'mma-a-frame hidden' }) +
      I('mma-a-v-pipe', 20, 256, '<span class="chip purple">🖼 写真</span><b>+</b><span class="chip blue">❓ 質問</span><b>→</b>' +
        '<span class="chip gray">🧠</span><b>→</b><span class="chip green">回答</span>', { w: 300, cls: 'mma-a-pipe hidden' }) +
      I('mma-a-v-mean', 20, 304, '<div class="hd" id="mma-a-v-mh">スコア</div><div class="mma-a-big"><b id="mma-a-v-mb">–</b><span id="mma-a-v-ms">–</span></div>',
        { w: 300, cls: 'card gray hidden' }) +
      I('mma-a-v-head', 336, 16, '<span>質問</span><span>モデルの回答</span><span>5 人の回答</span><span>スコア</span>', { w: 444, cls: 'mma-a-vh hidden' }) +
      vqRows.map(function (id, k) {
        return I(id, 336, 42 + k * 62, '<span class="mma-a-vq"><b class="mma-a-tagn">' + VQ_TYPE[k] + '</b>' + VQ_Q[k] + '</span>' +
          '<span class="mma-a-va" id="' + id + 'a">…</span><span class="mma-a-vhm" id="' + id + 'h">–</span><b class="mma-a-vs" id="' + id + 's">–</b>',
        { w: 444, h: 54, cls: 'mma-a-vrow gray hidden' });
      }).join('') +
      note('mma-a-v-note', 336, 298, 444) +
      moral('mma-a-v-moral', 398, '正規化し、複数の人と比較し、計数と空間は分けて報告する'),
    steps: [
      { line: [15, 16, 17, 18], say: 'キッチンカウンターの写真と、それについての 4 つの質問。質問ごとに試すスキルが違います。', run: function (a) {
        a.show('mma-a-v-img mma-a-v-head'); a.show(vqRows);
      }, wait: 3000 },
      { line: [13, 14], say: 'VQA の仕組み：写真は<b>画像トークン</b>に、質問はテキストトークンになり、1 つのモデルが短い回答を書きます。', run: function (a) {
        a.show('mma-a-v-pipe');
        say(a, 'mma-a-v-note', 'blue', '『「マルチモーダル」とは』のレッスンと同じモデルです。タスクは写真と質問を渡し、短い回答を期待するだけです。');
      }, wait: 3200 },
      { line: [12, 23], say: 'モデルは 4 問すべてに答えます：「Red.」「three」「WASH CUPS」「Yes」。', run: function (a) {
        vqRaw(a);
        vqRows.forEach(function (id, k) { a.flash(vqCell(k, 'a'), 'pulse'); });
        a.hide('mma-a-v-note');
      }, wait: 2800 },
      { line: [19, 20, 21, 22], say: '採点のために、<b>5 人</b>にも各質問に答えてもらいました。いつも一致するとは限りません。1 人は「dark red」と答えました。', run: function (a) {
        VQ_HTXT.forEach(function (t, k) { a.text(vqCell(k, 'h'), t); });
      }, wait: 3000 },
      { line: [24, 25, 26], say: '厳密な文字列一致では <b>' + VQ_STRICT + ' / 4</b>。「Red.」は「red」と一致しません。答えはほぼ正しく、失敗しているのは<b>形式</b>です。', run: function (a) {
        vqRaw(a);
        a.show('mma-a-v-mean'); tone(a, 'mma-a-v-mean', 'red');
        a.text('mma-a-v-mh', '厳密な文字列一致'); a.set('mma-a-v-mb', VQ_STRICT + ' / 4'); a.text('mma-a-v-ms', '壊れているように見える');
        tone(a, vqRows, 'red'); a.text(vqCol('s'), '✗');
      }, wait: 3200 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'まず<b>正規化</b>します：小文字にし、句読点と「a/an/the」を取り除き、数を表す単語を数字に変えます。「three」は <b>3</b> になります。', run: function (a) {
        vqNormed(a); tone(a, vqRows, 'gray'); a.text(vqCol('s'), '–');
        a.hide('mma-a-v-mean');
        vqRows.forEach(function (id, k) { a.flash(vqCell(k, 'a'), 'changed'); });
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 27, 28], say: '<b>VQA 正解率</b> = min(同意した人数 ÷ 3, 1)。3 人以上と一致すれば 1、1 人だけなら 0.33 です。', run: function (a) {
        vqNormed(a); vqScores(a);
        say(a, 'mma-a-v-note', 'amber', '一部の人だけが挙げた回答には部分点を与えます。「正解」があいまいなときに公平なスコアです。');
      }, wait: 3400 },
      { line: 29, say: '平均 <b>' + f2(VQ_MEAN) + '</b>。種類別に見ると、属性（attribute）✓、読み取り（reading）✓。しかし<b>計数（counting）</b>は半分隠れたマグを見落とし、<b>空間（spatial）</b>は左右を間違えました。', run: function (a) {
        vqNormed(a); vqScores(a);
        a.show('mma-a-v-mean'); tone(a, 'mma-a-v-mean', 'amber');
        a.text('mma-a-v-mh', 'VQA 正解率 · 平均'); a.set('mma-a-v-mb', f2(VQ_MEAN)); a.text('mma-a-v-ms', 'counting ✗ · spatial ✗');
        a.show('mma-a-v-k1 mma-a-v-k3');
        say(a, 'mma-a-v-note', 'red', '計数と左右は典型的な弱点です。1 つの平均値ではそれが隠れてしまうので、<b>質問の種類ごと</b>に報告します。');
      }, wait: 3800 },
      { line: [3, 8, 29], say: '公平な VQA 採点：テキストを正規化し、複数の人と比較し、スキルごとに個別に見ます。', run: function (a) {
        a.hide('mma-a-v-note');
        a.show('mma-a-v-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Reading documents & charts ======================= */
  var DC_TRUE = [42, 58, 51, 69], DC_TOTAL = 220, DC_PPU = 2.5, DC_BASE = 290;
  var DC_READ = DC_TRUE.slice(); DC_READ[2] = 57;                        /* the misread */
  var sum = function (arr) { return arr.reduce(function (s, x) { return s + x; }, 0); };
  var growth = function (t) { return [1, 2, 3].map(function (k) { return t[k] - t[k - 1]; }); };
  var best = function (g) { var b = 0; g.forEach(function (v, i) { if (v > g[b]) b = i; }); return b + 1; };  /* quarter index */
  var DC_G1 = growth(DC_READ), DC_G2 = growth(DC_TRUE);
  var DC_PX = DC_TRUE[2] * DC_PPU;
  if (sum(DC_TRUE) !== DC_TOTAL || sum(DC_READ) !== 226 || DC_G1.join() !== '16,-1,12' || best(DC_G1) !== 1 ||
    DC_G2.join() !== '16,-7,18' || best(DC_G2) !== 3 || DC_PX !== 127.5 || DC_PX / DC_PPU !== 51) throw new Error('doc-understanding: data');
  var DC_OCR = ['Sign-ups (k)', 'Q1', 'Q2', 'Q3', 'Q4', 'Total 220'];
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };
  var dcBarX = function (k) { return 92 + k * 72; };
  var dcTable = function (a, vals, bad) {
    a.show('mma-a-d-tab');
    vals.forEach(function (v, k) {
      a.text('mma-a-d-t' + k, String(v));
      if (bad === k) a.add('mma-a-d-t' + k, 'mma-a-bad'); else a.rm('mma-a-d-t' + k, 'mma-a-bad');
    });
  };
  var dcSum = function (a, s, ok) {
    a.text('mma-a-d-ts', s === null ? '–' : s + (ok ? ' ✓' : ' ≠ 220 ✗'));
    tone(a, 'mma-a-d-tab', s === null ? 'blue' : ok ? 'green' : 'red');
  };
  var dcGrowth = function (a, g, tn) {
    a.show('mma-a-d-gr'); tone(a, 'mma-a-d-gr', tn);
    g.forEach(function (v, k) { a.text('mma-a-d-g' + k, sgn(v)); });
    a.text('mma-a-d-gb', 'Q' + (best(g) + 1) + ' が最も伸びた');
  };

  S.push({
    level: 'mid', id: 'doc-understanding', title: '文書とグラフを読む', pillar: 'ドキュメント', file: 'chart_qa.py',
    tag: '視覚言語モデルは、OCR では読めない<b>グラフ</b>を読めます。まず<b>表</b>を出させ、文書にすでに印刷されている数値と照らして、その表を<b>チェック</b>します。',
    code: [
      'TOTAL = 220            # printed on chart',
      'PX_PER_UNIT = 2.5      # axis: 80 = 200 px',
      'def ocr(img):          # words only',
      '    return ["Sign-ups (k)", "Q1", "Q2",',
      '            "Q3", "Q4", "Total 220"]',
      'TRUE = {"Q1": 42, "Q2": 58,  # the chart',
      '        "Q3": 51, "Q4": 69}',
      'def vlm_read(img, crop=None):  # stand-in',
      '    if crop:                   # zoomed in',
      '        return TRUE[crop]',
      '    return {**TRUE, "Q3": 57}  # misread',
      'def best_growth(t):',
      '    q = list(t)',
      '    g = {b: t[b] - t[a]',
      '         for a, b in zip(q, q[1:])}',
      '    return max(g, key=g.get), g',
      'table = vlm_read("chart.png")',
      'print(best_growth(table))   # Q2: wrong',
      'if sum(table.values()) != TOTAL:',
      '    for q in table:         # re-read bars',
      '        table[q] = vlm_read("chart.png", q)',
      'print(127.5 / PX_PER_UNIT)  # Q3 bar: 51',
      'print(sum(table.values()))  # 220',
      'print(best_growth(table))   # Q4 +18'
    ].join('\n'),
    html: svg() +
      I('mma-a-d-chart', 20, 14, '<div class="hd">ShopCo app sign-ups (thousands)</div>', { w: 360, h: 330, cls: 'card gray hidden' }) +
      [0, 20, 40, 60, 80].map(function (v) {
        var y = DC_BASE - v * DC_PPU;
        return I('mma-a-d-y' + v, 36, y - 7, String(v), { w: 30, cls: 'mma-a-ytk hidden' }) +
          I('mma-a-d-l' + v, 72, y, '', { w: 292, cls: 'mma-a-gl hidden' });
      }).join('') +
      DC_TRUE.map(function (v, k) {
        return I('mma-a-d-b' + k, dcBarX(k), DC_BASE - v * DC_PPU, '', { w: 48, h: v * DC_PPU, cls: 'mma-a-bar blue hidden' }) +
          I('mma-a-d-q' + k, dcBarX(k), DC_BASE + 6, 'Q' + (k + 1), { w: 48, cls: 'mma-a-xtk hidden' });
      }).join('') +
      I('mma-a-d-tot', 250, 318, 'Total 220', { w: 114, cls: 'mma-a-ptot hidden' }) +
      I('mma-a-d-zoom', dcBarX(2) - 8, DC_BASE - DC_PX - 10, '', { w: 64, h: DC_PX + 14, cls: 'mma-a-zoom hidden' }) +
      I('mma-a-d-meas', dcBarX(2) - 36, DC_BASE - DC_PX - 44, '127.5 px ÷ 2.5 = <b>51</b>', { cls: 'mma-a-meas hidden' }) +
      I('mma-a-d-qq', 400, 14, '質問：<b>最も伸びた四半期はどれ？</b>', { w: 380, cls: 'chip blue hidden' }) +
      I('mma-a-d-ocr', 400, 58, '<div class="hd">OCR · 単語のみ</div><div class="mma-a-words">' +
        DC_OCR.map(function (w) { return '<i>' + w + '</i>'; }).join('') + '</div><div class="mma-a-verd">棒の高さは文字ではない → 数値なし ✗</div>',
      { w: 380, cls: 'card red hidden' }) +
      I('mma-a-d-tab', 400, 150, '<div class="hd">モデルの表</div>' +
        DC_TRUE.map(function (v, k) { return kv('Q' + (k + 1), 'mma-a-d-t' + k); }).join('') + kv('合計', 'mma-a-d-ts'),
      { w: 180, cls: 'card blue hidden' }) +
      I('mma-a-d-gr', 600, 150, '<div class="hd">伸び</div>' +
        [1, 2, 3].map(function (k) { return kv('Q' + k + ' → Q' + (k + 1), 'mma-a-d-g' + (k - 1)); }).join('') +
        '<div class="mma-a-verd" id="mma-a-d-gb">–</div>', { w: 180, cls: 'card gray hidden' }) +
      note('mma-a-d-note', 400, 336, 380) +
      moral('mma-a-d-moral', 398, '表を抽出し、ページにすでにある数値と照合する'),
    steps: [
      { line: 16, say: 'ShopCo のレポートに、アプリ登録数の棒グラフがあります。棒には<b>数値が印刷されておらず</b>、合計だけがあります。質問：最も伸びた四半期はどれ？', run: function (a) {
        a.show('mma-a-d-chart mma-a-d-qq mma-a-d-tot');
        a.show(['mma-a-d-y0', 'mma-a-d-y20', 'mma-a-d-y40', 'mma-a-d-y60', 'mma-a-d-y80', 'mma-a-d-l0', 'mma-a-d-l20', 'mma-a-d-l40', 'mma-a-d-l60', 'mma-a-d-l80']);
        a.show(ids('mma-a-d-b', 4)); a.show(ids('mma-a-d-q', 4));
      }, wait: 3200 },
      { line: [2, 3, 4], say: '<b>OCR</b> は単語を読みます：タイトル、Q1〜Q4、「Total 220」。しかし棒の高さは文字ではないので、OCR だけでは答えられません。', run: function (a) {
        a.show('mma-a-d-ocr');
        say(a, 'mma-a-d-note', 'amber', 'applied-ai コースの Document AI レッスンでは、OCR で請求書の<b>フィールド</b>を抽出します。グラフでは、モデルが形を<b>見る</b>必要があります。');
      }, wait: 3400 },
      { line: [5, 6, 7, 10, 16], say: '視覚言語モデルは画像そのものを見て<b>表</b>を書きます。Q3 を <b>57</b> と読みました。まだ何もおかしく見えません。', run: function (a) {
        a.add('mma-a-d-ocr', 'dim');
        dcTable(a, DC_READ, -1); dcSum(a, null, false);
        a.send('mma-a-d-chart', 'mma-a-d-tab', '表');
        a.hide('mma-a-d-note');
      }, wait: 3200 },
      { line: [11, 12, 13, 14, 15, 17], say: 'その表から考えると、答えは <b>Q2</b>（+16）になります。自信満々ですが、このあと見るとおり間違いです。', run: function (a) {
        dcGrowth(a, DC_G1, 'gray');
      }, wait: 3000 },
      { line: [0, 18], say: '<b>チェック</b>：表の合計は <b>' + sum(DC_READ) + '</b> ですが、グラフには <b>Total 220</b> と印刷されています。どこかを読み間違えています。', run: function (a) {
        dcTable(a, DC_READ, -1); dcSum(a, sum(DC_READ), false);
        a.add('mma-a-d-tot', 'mma-a-hot'); tone(a, 'mma-a-d-gr', 'red');
        a.flash('mma-a-d-tab', 'shake');
      }, wait: 3200 },
      { line: [8, 9, 19, 20], say: '各棒を<b>拡大して切り抜いた画像</b>から読み直します。近くで見ると、Q3 は 57 ではなく <b>51</b> です。', run: function (a) {
        a.rm('mma-a-d-tot', 'mma-a-hot');
        a.show('mma-a-d-zoom'); tone(a, 'mma-a-d-b2', 'amber');
        dcTable(a, DC_TRUE, 2); dcSum(a, null, false);
      }, wait: 3000 },
      { line: [1, 21], say: '幾何学による 2 つ目のチェック：Q3 の棒の高さは 127.5 px で、軸から 1 単位 = 2.5 px なので、127.5 ÷ 2.5 = <b>51</b> です。', run: function (a) {
        a.show('mma-a-d-meas');
      }, wait: 3200 },
      { line: 22, say: 'これで表の合計は <b>220</b> になり、印刷された合計と一致します。', run: function (a) {
        dcTable(a, DC_TRUE, 2); dcSum(a, sum(DC_TRUE), true);
        a.add('mma-a-d-tot', 'mma-a-ok');
      }, wait: 2800 },
      { line: 23, say: '伸びを計算し直します：Q2 +16、Q3 −7、Q4 <b>+18</b>。答えは <b>Q4</b> に逆転します。読み間違えた数字 1 つが結論を変えていました。', run: function (a) {
        dcGrowth(a, DC_G2, 'green'); a.add('mma-a-d-gr', 'glow');
        say(a, 'mma-a-d-note', 'green', 'コストのかからないチェック：合計、行の和、軸の計算、日付の範囲。ページにすでに印刷されているものを使います。');
      }, wait: 3600 },
      { line: [16, 18, 22], say: 'モデルにグラフを表に変換させ、その表に基づく答えを信じる前に、表を検証します。', run: function (a) {
        a.rm('mma-a-d-gr', 'glow'); a.hide('mma-a-d-note');
        a.show('mma-a-d-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Audio as tokens ======================= */
  var AU_SR = 16000, AU_HOP = AU_SR / 100, AU_WIN = AU_SR / 40, AU_MELS = 80, AU_SEC = 10, AU_STRIDE = 2, AU_STACK = 4;
  var AU_SAMPLES = AU_SEC * AU_SR, AU_FRAMES = AU_SAMPLES / AU_HOP, AU_ENC = AU_FRAMES / AU_STRIDE, AU_TOK = Math.floor(AU_ENC / AU_STACK);
  var AU_RATE = AU_TOK / AU_SEC;
  var AU_SAY = 'Hi, this is Ren Mori. My order came today, but the box was crushed and one mug is broken. Can you send a new one before Friday, please?';
  var AU_WORDS = AU_SAY.split(' ').length, AU_TXT = Math.round(AU_WORDS * 1.3);
  var AU_MIN = 60 * AU_RATE, AU_HOUR = 3600 * AU_RATE;
  if (AU_HOP !== 160 || AU_WIN !== 400 || AU_SAMPLES !== 160000 || AU_FRAMES !== 1000 || AU_ENC !== 500 || AU_TOK !== 125 ||
    AU_RATE !== 12.5 || AU_WORDS !== 28 || AU_TXT !== 36 || AU_MIN !== 750 || AU_HOUR !== 45000) throw new Error('audio-tokens: data');
  var auWave = (function () {                       /* a fixed, speech-like wiggle */
    var d = 'M0,22', n = 368;
    for (var k = 1; k <= n; k++) {
      var env = Math.max(0, Math.sin(k / 23) * 0.6 + Math.sin(k / 7.3) * 0.4);
      d += ' L' + (k * 2) + ',' + (22 + Math.sin(k * 1.7) * 18 * env).toFixed(1);
    }
    return '<svg class="mma-a-wv" width="736" height="44" viewBox="0 0 736 44"><path d="' + d + '"/></svg>';
  })();
  var auHeat = range(40 * 10).map(function (k) {
    var c = k % 40, r = Math.floor(k / 40);
    var v = Math.max(0, Math.sin(c / 3.1) * 0.5 + 0.5) * Math.max(0, 1 - Math.abs(r - 3 - (c % 5) / 2) / 5);
    return '<i style="background:color-mix(in srgb,var(--purple) ' + Math.round(8 + v * 82) + '%,var(--card))"></i>';
  }).join('');
  var AU_LAD = [[comma(AU_SAMPLES), 'サンプル'], [comma(AU_FRAMES), 'フレーム × 80'], [String(AU_ENC), 'エンコーダーのステップ'], [String(AU_TOK), 'トークン']];
  var AU_LTN = ['gray', 'blue', 'purple', 'green'];
  var auLad = ids('mma-a-a-l', 4);

  S.push({
    level: 'mid', id: 'audio-tokens', title: 'トークンとしての音声', pillar: '音声', file: 'audio_tokens.py',
    tag: '音は 4 つのステップでトークンになります：<b>サンプル → フレーム → スペクトログラム → エンコーダートークン</b>。1 秒あたりのトークン数が、すべてのボイスメモのコストを決めます。',
    code: [
      'import numpy as np',
      'SR = 16_000          # samples per second',
      'HOP = SR // 100      # a frame every 10 ms',
      'WIN = SR // 40       # each frame 25 ms',
      'MELS = 80            # frequency bands',
      'def spectrogram(wave):     # stand-in',
      '    n = len(wave) // HOP   # 1000 frames',
      '    # real: energy per band in each WIN',
      '    return np.zeros((n, MELS))',
      'def encoder(spec, stride=2):',
      '    return spec[::stride]  # 500 steps',
      'def adapter(h, stack=4):',
      '    n = len(h) // stack',
      '    return h[:n * stack].reshape(n, -1)',
      'wave = np.zeros(10 * SR)   # 10 s note',
      'print(len(wave))           # 160000',
      'spec = spectrogram(wave)',
      'print(spec.shape)          # (1000, 80)',
      'tok = adapter(encoder(spec))',
      'print(len(tok), len(tok) / 10)  # 125 12.5',
      'words = 28                 # transcript',
      'print(round(words * 1.3))  # ~36 text',
      'print(60 * 12.5, 3600 * 12.5)'
    ].join('\n'),
    html: svg() +
      I('mma-a-a-wave', 20, 12, '<div class="hd">🎙 ボイスメモ · 10 秒 · 16 kHz</div>' + auWave, { w: 760, h: 92, cls: 'card green hidden' }) +
      I('mma-a-a-fr', 20, 116, '<div class="hd">フレーム</div><div class="mma-a-win">' +
        [0, 1, 2].map(function (k) { return '<i style="left:' + (k * 40) + 'px"></i>'; }).join('') + '</div>' +
        '<div class="mma-a-cnt">25 ms の窓 · 10 ms ごと</div>', { w: 250, h: 120, cls: 'card blue hidden' }) +
      I('mma-a-a-sp', 284, 116, '<div class="hd">スペクトログラム · 80 バンド</div><div class="mma-a-heat">' + auHeat + '</div>',
        { w: 250, h: 120, cls: 'card purple hidden' }) +
      I('mma-a-a-tk', 548, 116, '<div class="hd">LLM 向けのトークン</div>' + cells(AU_TOK, 25, 7) +
        '<div class="mma-a-cnt"><b>' + AU_RATE + '</b> トークン / 秒</div>', { w: 232, h: 120, cls: 'card green hidden' }) +
      auLad.map(function (id, k) {
        return I(id, 20 + k * 194, 250, '<b>' + AU_LAD[k][0] + '</b><span>' + AU_LAD[k][1] + '</span>', { w: 178, h: 56, cls: 'mma-a-lad ' + AU_LTN[k] + ' hidden' });
      }).join('') +
      note('mma-a-a-note', 20, 320, 760) +
      moral('mma-a-a-moral', 398, 'サンプル → フレーム → スペクトログラム → トークン：音 1 秒あたり約 12.5 トークン'),
    steps: [
      { line: 14, say: '顧客が <b>10 秒</b>のボイスメモを残します。コンピューターにとって、それは空気の圧力を表す波線にすぎません。', run: function (a) {
        a.show('mma-a-a-wave');
      }, wait: 2800 },
      { line: [1, 15], say: 'マイクはその圧力を 1 秒に <b>16,000</b> 回測ります：10 秒 = <b>160,000</b> 個の数値。トークンにするには多すぎます。', run: function (a) {
        a.show('mma-a-a-l0'); a.flash('mma-a-a-l0', 'pulse');
      }, wait: 3000 },
      { line: [2, 3, 6], say: '音を短い<b>フレーム</b>に切ります：10 ms ごとに 25 ms の窓なので、フレームは重なります。10 秒 → <b>1,000</b> フレーム。', run: function (a) {
        a.show('mma-a-a-fr'); a.show('mma-a-a-l1');
        a.send('mma-a-a-l0', 'mma-a-a-l1', '÷ 160');
      }, wait: 3200 },
      { line: [4, 5, 7, 8, 16, 17], say: '各フレームは <b>80 個の数値</b>になります：80 の周波数帯それぞれのエネルギーです。結果の 1,000 × 80 が<b>スペクトログラム</b>、つまり音を絵として描いたものです。', run: function (a) {
        a.show('mma-a-a-sp');
        say(a, 'mma-a-a-note', 'purple', '下が低い帯域、上が高い帯域、時間は左から右へ。母音、摩擦音、間が、すべて目に見える形を残します。');
      }, wait: 3600 },
      { line: [9, 10], say: '<b>音声エンコーダー</b>（Transformer）がスペクトログラムを読み、時間ステップを半分にします：<b>500</b> 個の特徴ベクトル。', run: function (a) {
        a.show('mma-a-a-l2'); a.send('mma-a-a-l1', 'mma-a-a-l2', '÷ 2');
        a.hide('mma-a-a-note');
      }, wait: 3000 },
      { line: [11, 12, 13, 18, 19], say: '<b>アダプター</b>が隣り合う 4 つを、LLM の幅を持つ 1 トークンにまとめます：<b>125</b> トークン、つまり<b>毎秒 12.5</b>。', run: function (a) {
        a.show('mma-a-a-l3'); a.send('mma-a-a-l2', 'mma-a-a-l3', '÷ 4');
        a.spawn('mma-a-a-tk', 'mma-a-a-l3');
      }, wait: 3200 },
      { line: [20, 21], say: '文字起こしは ' + AU_WORDS + ' 語 ≈ <b>' + AU_TXT + '</b> テキストトークンです。音声はおよそ 3.5 倍のコストがかかりますが、<b>口調</b>、間、街の騒音を保てます。', run: function (a) {
        say(a, 'mma-a-a-note', 'amber', '“' + AU_SAY + '” · <b>' + AU_TXT + '</b> テキストトークン vs <b>' + AU_TOK + '</b> 音声トークン。発信者が動揺していることがわかるのは、音声だけです。');
      }, wait: 3800 },
      { line: 22, say: '規模を広げると：1 分 = <b>' + AU_MIN + '</b> トークン、1 時間 = <b>' + comma(AU_HOUR) + '</b>。長い録音はチャンクに分割するか、先に文字起こしします。', run: function (a) {
        say(a, 'mma-a-a-note', 'red', '1 分 → <b>' + AU_MIN + '</b> トークン · 1 時間 → <b>' + comma(AU_HOUR) + '</b> トークン。選択：音声を送る（口調、話者）か、文字起こしを送る（安価）か。');
      }, wait: 3600 },
      { line: [6, 10, 13], say: '画像パッチと同じ考え方です：信号を切り分け、エンコードし、短いトークン列を LLM に渡します。（<b>話す</b>ときには、別の種類である離散的なコーデックトークンを使います。）', run: function (a) {
        a.hide('mma-a-a-note');
        a.show('mma-a-a-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'vqa': {
      facts: [
        ['VQA', '視覚的質問応答：画像 + 質問を入力し、短い回答を出力する'],
        ['正規化', '比較する前に小文字化し、句読点と冠詞を取り除き、数を表す単語を数字に変換する'],
        ['VQA 正解率', '<code>min(people who gave this answer ÷ 3, 1)</code>。一部の人が挙げた回答にも部分点が入る'],
        ['質問の種類', '属性、計数、文字の読み取り、空間関係、yes/no。種類ごとに分けて報告する'],
        ['自由回答', '長い自由記述の回答には、ルーブリックや LLM ジャッジなど、別の採点方法が必要']
      ],
      pitfalls: [
        '「Red.」を「red」と比べて不正解にする、厳密な文字列一致。',
        '数を数えられないモデルを隠してしまう、1 つの平均値。',
        'キャプションやファイル名から答えが漏れているテスト写真。'
      ],
      uses: [
        'アクセシビリティ：視覚障害やロービジョンのユーザーのために、写真についての質問に答える。',
        '小売：スマートフォンの写真で「この箱のサイズで合っている？」を確認する。',
        '工場や商品棚の画像による品質チェック。'
      ],
      interview: [
        { q: 'なぜ複数の人の回答と比較するのですか？', a: '視覚に関する質問の多くは、許容できる答えが 1 つではありません（「red」と「dark red」）。複数のアノテーターがいれば人が何を許容するかがわかり、部分点がそれを反映します。' },
        { q: '一般に最も難しい質問の種類はどれですか？', a: '計数（特に隠れたり重なったりしている物体）と、左右などの空間関係です。低解像度では、小さな文字の読み取りも難しくなります。' },
        { q: 'リリース前に VQA 機能をどう評価しますか？', a: '実際のユーザーの写真と質問を集め、複数の人の回答を取り、正規化し、VQA 正解率で採点し、質問の種類ごとに失敗例を添えて報告します。' }
      ]
    },

    'doc-understanding': {
      facts: [
        ['OCR パイプライン', 'まず単語と位置を見つけ、次にテキストについて推論する。文字には強いが、形は見えない'],
        ['OCR なしの読み取り', '視覚言語モデルがページ画像を直接読む：グラフ、レイアウト、チェックボックス'],
        ['グラフから表へ', 'まず構造化された表を出させる。質問には、ざっと見た自由記述ではなく、その表から答える'],
        ['コストのかからないチェック', '印刷された合計、行の和、軸の目盛り、単位、日付の範囲で、多くの読み間違いを捉えられる'],
        ['拡大', '領域をフル解像度で切り抜くと、小さな文字や細い棒の誤りの多くが直る']
      ],
      pitfalls: [
        'グラフについての流暢な答えを、その根拠となった数値を見ずに信じること。',
        '密度の高いページを縮小して、目盛りのラベルが読めなくなること。',
        '2 段組みのページで読み順を無視し、異なる段の文が混ざること。'
      ],
      uses: [
        'レポートのグラフを、スプレッドシート用のデータに変換する。',
        'スライドやダッシュボードについての質問に答える。',
        'OCR が見落とすチェックボックスや印鑑のあるフォームを読む。'
      ],
      interview: [
        { q: 'OCR だけでは足りないのはどんなときですか？', a: '意味が形やレイアウトにあるときです：棒の高さ、グラフの線、チェックされたボックス、矢印、どのラベルがどの値に対応するか、など。' },
        { q: 'グラフに関する答えの信頼性をどう高めますか？', a: 'まず表を抽出し、印刷された合計と軸の目盛りで検証し、疑わしい値は拡大した切り抜きから読み直し、そのうえで答えをコードで計算します。' },
        { q: 'なぜモデルに聞かず、コードで計算するのですか？', a: '数値が表になれば、コードでの算術は正確で再現性があります。モデルは足し算より、読み取りに使うほうが向いています。' }
      ]
    },

    'audio-tokens': {
      facts: [
        ['サンプリングレート', '音声モデルではよく 16 kHz を使う：1 秒あたり 16,000 個の数値'],
        ['フレーム', '短く重なり合う窓。例：10 ms ごとに 25 ms の長さ = 1 秒あたり 100 フレーム'],
        ['スペクトログラム', 'フレームごとの周波数帯別エネルギー。メル帯域は、人の聞こえ方に合わせて周波数を配置する'],
        ['エンコーダー + アダプター', '時間ステップを縮め（ストライド、スタッキング）、LLM のトークン幅に写す'],
        ['コーデックトークン', '音声生成では、ニューラル音声コーデックが音を、モデルが予測できる離散的なコードに変換する']
      ],
      pitfalls: [
        '何時間もの音声をそのままモデルに送り、コンテキストの上限に達すること。',
        'リサンプリングの誤り：16 kHz で学習したモデルに、44.1 kHz の音声を入力すること。',
        '口調や話者が重要なのに、文字起こしのあとで音声を捨ててしまうこと。'
      ],
      uses: [
        'サポートチケットのボイスメモ。',
        '会議の音声を、誰が自信なさげだったか、動揺していたかを含めて要約する。',
        '画像についての音声による質問（写真と一緒に「これは何？」）。'
      ],
      interview: [
        { q: 'なぜ生のサンプルを LLM に入力しないのですか？', a: '多すぎるからです：1 秒あたり 16,000 個。フレーム化、スペクトログラム、エンコーダーにより、1 秒の音を約 10〜50 トークンに圧縮します。' },
        { q: '音声トークンか、文字起こしか？', a: '内容だけなら、文字起こしのほうが安く十分です。音声トークンは、トークンコストが高い代わりに、口調、感情、間、背景音を保ちます。' },
        { q: 'スペクトログラムとは何ですか？', a: '時間 × 周波数のエネルギーの格子です。数ミリ秒ごとに短い音の窓を取り、各周波数帯の強さを測って作ります。' }
      ]
    }
  });
})();

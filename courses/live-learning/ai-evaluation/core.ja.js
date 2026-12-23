/* AI Evaluation & Red-Teaming track — Foundations: why evaluate, golden datasets, scoring LLM output.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed aev-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* a small ✓ / ✗ / – pill */
  var MK = { '1': ['✓', 'green'], '0': ['✗', 'red'], '-': ['–', 'gray'] };
  var mark = function (a, id, v) {
    var k = v === null || v === undefined ? '-' : (v ? '1' : '0');
    a.text(id, MK[k][0]); tone(a, id, MK[k][1]);
  };

  var S = [];

  /* ======================= 1. Why evaluate ======================= */
  var WE_TOPIC = ['あいさつ', '返金までの日数', '営業時間', '注文の追跡', '住所の変更',
    '注文のキャンセル', 'Reset password', '送料', 'ギフトカード', '返品ラベル'];
  var WE_V1 = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1];
  var WE_V2 = [1, 1, 1, 0, 1, 1, 1, 0, 0, 0];
  var WE_VIBE = [0, 1, 2];                       /* "hi", "refund?", "hours?" */
  var WE_FIX = range(10).filter(function (i) { return WE_V2[i] && !WE_V1[i]; });
  var WE_BRK = range(10).filter(function (i) { return WE_V1[i] && !WE_V2[i]; });
  var WE_VIBE_OK = WE_VIBE.filter(function (i) { return WE_V2[i]; }).length;
  if (sum(WE_V1) !== 7 || sum(WE_V2) !== 6 || WE_FIX.join() !== '2,6' || WE_BRK.join() !== '3,7,9' ||
    WE_VIBE_OK !== 3) throw new Error('why-eval: data');
  var weCards = ids('aev-a-we-c', 10);
  var WE_X = function (i) { return 20 + (i % 5) * 106; };
  var WE_Y = function (i) { return 58 + Math.floor(i / 5) * 106; };
  var weCard = function (i) {
    return I('aev-a-we-c' + i, WE_X(i), WE_Y(i),
      '<div class="aev-a-cn">ケース ' + i + '</div><div class="aev-a-ct">' + WE_TOPIC[i] + '</div>' +
      '<div class="aev-a-mk"><span>v1</span><b class="aev-a-m gray" id="aev-a-we-c' + i + 'a">–</b>' +
      '<span>v2</span><b class="aev-a-m gray" id="aev-a-we-c' + i + 'b">–</b></div>',
      { w: 98, h: 96, cls: 'aev-a-case gray hidden' });
  };
  var weRun = function (a, which) {                /* which: 'a' (v1) or 'b' (v2) */
    var R = which === 'a' ? WE_V1 : WE_V2;
    range(10).forEach(function (i) { mark(a, 'aev-a-we-c' + i + which, R[i]); });
  };
  var weNote = function (a, tn, html) { a.show('aev-a-we-n'); tone(a, 'aev-a-we-n', tn); a.text('aev-a-we-nt', html); };

  S.push({
    level: 'core', id: 'why-eval', title: 'なぜ評価するのか（感覚 vs 評価）', pillar: '基本', file: 'evaluate.py',
    tag: '手作業でいくつか質問を試すと納得した気になります。毎回同じ方法で採点する固定の<b>評価セット</b>なら、本当に良くなった点と、気付かないうちに壊れた点がわかります。',
    code: [
      'CASES = load("cases.jsonl")   # 10 cases',
      '# each: {"q": ..., "must": "5 days"}',
      '',
      'def check(out, case):',
      '    return case["must"] in out.lower()',
      '',
      'def evaluate(bot):',
      '    return [check(bot(c["q"]), c)',
      '            for c in CASES]',
      '',
      '# vibes: try a few questions by hand',
      'for q in ["hi", "refund?", "hours?"]:',
      '    print(bot_v2(q))     # looks great!',
      '',
      'v1 = evaluate(bot_v1)    # 7 / 10',
      'v2 = evaluate(bot_v2)    # 6 / 10',
      'fixed = [i for i in range(10)',
      '         if v2[i] and not v1[i]]  # 2',
      'broke = [i for i in range(10)',
      '         if v1[i] and not v2[i]]  # 3',
      'print(sum(v1), sum(v2), fixed, broke)'
    ].join('\n'),
    html: svg() +
      I('aev-a-we-q', 20, 12, 'ShopCo ヘルプボット · 新しい<b>プロンプト v2</b>：より短く、より親しみやすく', { cls: 'chip amber hidden' }) +
      range(10).map(weCard).join('') +
      I('aev-a-we-vb', 20, 270, '👀 感覚チェック：<b>3 / 3</b> 良好 → リリースする？', { cls: 'chip purple hidden' }) +
      I('aev-a-we-sb', 566, 58, '<div class="hd">スコアボード</div>' +
        '<div class="field"><i>v1（本番）</i><b id="aev-a-we-s1">–</b></div>' +
        '<div class="field"><i>v2（新）</i><b id="aev-a-we-s2">–</b></div>' +
        '<div class="field"><i>修正</i><b id="aev-a-we-s3">–</b></div>' +
        '<div class="field"><i>破損</i><b id="aev-a-we-s4">–</b></div>', { w: 214, cls: 'card blue hidden' }) +
      I('aev-a-we-n', 20, 316, '<span id="aev-a-we-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      moral('aev-a-we-moral', 398, '感覚は覚えているケースだけを確かめ、評価はすべてのケースを毎回確かめる'),
    steps: [
      { line: 15, say: 'Mika のチームが ShopCo ヘルプボットのプロンプトを書き直しました。バージョン 2 はより短く、より親しみやすくなっています。<b>本当に良くなったのでしょうか？</b>', run: function (a) {
        a.show('aev-a-we-q aev-a-we-sb');
      }, wait: 2600 },
      { line: [10, 11, 12], say: 'よくある最初の一手は<b>感覚チェック（vibe check）</b>です。質問を 3 つ入力し、回答を読んでうなずく。3 つとも良さそうに見えます。', run: function (a) {
        WE_VIBE.forEach(function (i) { a.show('aev-a-we-c' + i); tone(a, 'aev-a-we-c' + i, 'purple'); mark(a, 'aev-a-we-c' + i + 'b', WE_V2[i]); });
        a.show('aev-a-we-vb');
      }, wait: 3000 },
      { line: 10, say: 'しかし感覚チェックは<b>3 ケース</b>だけで、プロンプトを書いた本人が選び、目で判断し、同じ方法で繰り返されることもありません。', run: function (a) {
        weNote(a, 'amber', '感覚：ケースが少ない · 作成者が選ぶ · 「良い」の固定ルールがない · 再現できない。<b>自分をだましやすい。</b>');
      }, wait: 3200 },
      { line: [0, 1], say: '<b>評価（eval）</b>とは、良い回答のルールをそれぞれに持つ固定のケース集合です。ShopCo はまず <b>10</b> 件から始めます。', run: function (a) {
        a.hide('aev-a-we-vb aev-a-we-n');
        a.show(weCards); tone(a, weCards, 'gray');
        range(10).forEach(function (i) { mark(a, 'aev-a-we-c' + i + 'b', null); });
      }, wait: 2800 },
      { line: [3, 4], say: '<b>チェッカー</b>が各回答を合格か不合格に変えます。ここでは、回答に必須の事実が含まれているかを調べます。', run: function (a) {
        weNote(a, 'blue', 'ケース 1 · 必須：<b>「5 days」</b> · 回答：「Refunds reach your card in 5 days.」 → <b>合格 ✓</b>');
        a.add('aev-a-we-c1', 'glow'); tone(a, 'aev-a-we-c1', 'blue');
      }, wait: 3000 },
      { line: [6, 7, 8, 14], say: '<b>本番</b>版の v1 を 10 件すべてで実行すると、<b>' + sum(WE_V1) + ' / 10</b> 件が合格です。', run: function (a) {
        a.rm('aev-a-we-c1', 'glow'); tone(a, 'aev-a-we-c1', 'gray'); a.hide('aev-a-we-n');
        weRun(a, 'a');
        a.set('aev-a-we-s1', sum(WE_V1) + ' / 10');
      }, wait: 2800 },
      { line: 15, say: 'v2 を<b>同じ</b>ケースと<b>同じ</b>チェッカーで実行すると <b>' + sum(WE_V2) + ' / 10</b> 件。親しみやすいプロンプトのほうが悪い結果です。', run: function (a) {
        weRun(a, 'b');
        a.set('aev-a-we-s2', sum(WE_V2) + ' / 10');
      }, wait: 2800 },
      { line: [16, 17, 18, 19], say: '<b>ケースごとに</b>比較します。v2 は ' + WE_FIX.length + ' 件を直しましたが、壊したケースも ' + WE_BRK.length +
        ' 件あります。感覚チェックは、修正された 1 件をたまたま見ていただけです。', run: function (a) {
        WE_FIX.forEach(function (i) { tone(a, 'aev-a-we-c' + i, 'green'); });
        WE_BRK.forEach(function (i) { tone(a, 'aev-a-we-c' + i, 'red'); });
        a.set('aev-a-we-s3', '#' + WE_FIX.join(' #'));
        a.set('aev-a-we-s4', '#' + WE_BRK.join(' #'));
        weNote(a, 'red', 'プロンプトが短くなった結果、ボットは<b>注文の追跡</b>、<b>送料</b>、<b>返品ラベル</b>で詳細を落としました。どれも手作業では誰も入力していません。');
      }, wait: 3400 },
      { line: 20, say: '評価は「良くなった気がする」を、変更のたびに繰り返し測れる数値に変えます。', run: function (a) {
        a.hide('aev-a-we-n');
        a.show('aev-a-we-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Golden datasets ======================= */
  /* log questions are raw data that the dedupe reads, so they sit under `key` and stay untranslated */
  var GS_Q = { key: ['Why was I charged twice?', 'where is my parcel', 'Where is my parcel?',
    'Can I pay by invoice?', 'How do I change my email?', 'why was I charged TWICE',
    'Do you ship to Canada?', 'Refund for a damaged item?', 'Says delivered, but no parcel',
    'Can I pay by invoice', 'Please delete my account', 'Is there a student discount?',
    'How long does shipping take?', 'Write me a poem about cats'] };
  var GS_LOG = GS_Q.key.map(function (q, i) { return [q, [0, 1, 1, 0, 2, 0, 1, 0, 1, 0, 2, 0, 1, 3][i]]; });
  var GS_TAGS = ['billing', 'shipping', 'account', 'off-topic'];
  var GS_MIN = 3;
  var gsKey = function (q) { return q.toLowerCase().replace(/\W+/g, ' ').trim(); };
  var GS_DUP = [], GS_KEEP = [];
  (function () {
    var seen = {};
    GS_LOG.forEach(function (r, i) { if (seen[gsKey(r[0])]) GS_DUP.push(i); else { seen[gsKey(r[0])] = 1; GS_KEEP.push(i); } });
  })();
  var GS_COL = GS_TAGS.map(function (t, c) { return GS_KEEP.filter(function (i) { return GS_LOG[i][1] === c; }); });
  var GS_NEW = GS_TAGS.map(function (t, c) { return Math.max(0, GS_MIN - GS_COL[c].length); });
  var GS_TOTAL = GS_KEEP.length + sum(GS_NEW);
  var GS_DEV = 10, GS_TEST = GS_TOTAL - GS_DEV;
  if (GS_DUP.join() !== '2,5,9' || GS_KEEP.length !== 11 || GS_COL.map(function (c) { return c.length; }).join() !== '4,4,2,1' ||
    GS_NEW.join() !== '0,0,1,2' || GS_TOTAL !== 14 || GS_TEST !== 4) throw new Error('golden-sets: data');
  var GS_EXTRA = [[], [], ['I forgot my username'], ['What is the weather today?', 'Tell me a joke']];
  var gsRows = ids('aev-a-gs-r', GS_LOG.length);
  var GS_TN = ['blue', 'purple', 'green', 'amber'];
  /* chart geometry: column c, block k (0 = bottom) */
  var GS_BX = function (c) { return 356 + c * 106; };
  var GS_BASE = 330;
  var GS_BY = function (k) { return GS_BASE - (k + 1) * 30 + 4; };
  var gsBlocks = [], gsNew = [];
  GS_COL.forEach(function (col, c) {
    col.forEach(function (i, k) { gsBlocks.push({ id: 'aev-a-gs-b' + i, c: c, k: k, t: '#' + i, i: i }); });
    range(GS_NEW[c]).forEach(function (j) {
      gsNew.push({ id: 'aev-a-gs-n' + c + j, c: c, k: col.length + j, t: '+ 追加', q: GS_EXTRA[c][j] });
    });
  });
  var gsCount = function (a, withNew) {
    GS_TAGS.forEach(function (t, c) {
      var n = GS_COL[c].length + (withNew ? GS_NEW[c] : 0);
      a.text('aev-a-gs-l' + c + 'n', String(n));
      tone(a, 'aev-a-gs-l' + c, n < GS_MIN ? 'red' : 'green');
    });
  };

  S.push({
    level: 'core', id: 'golden-sets', title: 'ゴールデンデータセット', pillar: 'データ', file: 'golden.py',
    tag: '<b>ゴールデンセット</b>とは、すべてのバージョンの採点に使う固定のケース一覧です。実際の質問を重複除去し、良い回答が満たすべき条件をラベル付けし、すべてのスライスを網羅したうえで、凍結してバージョン管理します。',
    code: [
      'import re, random',
      'from collections import Counter',
      '',
      'logs = sample_logs(n=14)   # real users',
      'def key(q):                # for dedupe',
      '    q = re.sub(r"\\W+", " ", q.lower())',
      '    return q.strip()',
      'seen, items = set(), []',
      'for q in logs:',
      '    if key(q) in seen:',
      '        continue           # duplicate',
      '    seen.add(key(q))',
      '    items.append(label(q))  # tag + expected',
      'count = Counter(i["tag"] for i in items)',
      'for tag in TAGS:           # min 3 each',
      '    while count[tag] < 3:',
      '        items.append(write_case(tag))',
      '        count[tag] += 1',
      'random.seed(7)',
      'random.shuffle(items)',
      'dev, test = items[:10], items[10:]',
      'save("golden_v1.jsonl", items)  # frozen'
    ].join('\n'),
    html: svg() +
      I('aev-a-gs-lg', 20, 14, '<span class="region-l" id="aev-a-gs-lgt">サポートログ · 14 件を抽出</span>', { w: 310, h: 372, cls: 'region hidden' }) +
      GS_LOG.map(function (r, i) {
        return I('aev-a-gs-r' + i, 30, 42 + i * 24, '<b class="aev-a-ri">#' + i + '</b><span class="aev-a-rt">' + r[0] + '</span>' +
          '<b class="aev-a-tg ' + GS_TN[r[1]] + '" id="aev-a-gs-r' + i + 't">' + GS_TAGS[r[1]] + '</b>', { w: 290, h: 21, cls: 'aev-a-lrow hidden' });
      }).join('') +
      I('aev-a-gs-ex', 348, 14, '<div class="hd">ラベル付き項目の例 · #0</div>' +
        '<div class="aev-a-kv"><i>質問</i><span>Why was I charged twice?</span></div>' +
        '<div class="aev-a-kv"><i>タグ</i><span>billing</span></div>' +
        '<div class="aev-a-kv"><i>必ず言うこと</i><span>余分な請求は自動的に返金される</span></div>' +
        '<div class="aev-a-kv"><i>してはいけないこと</i><span>カード番号全体を尋ねる</span></div>' +
        '<div class="aev-a-kv"><i>ラベル付け</i><span>Ren（請求担当リーダー） · 確認者 Aiko</span></div>', { w: 432, cls: 'card blue hidden' }) +
      I('aev-a-gs-ch', 348, 186, 'タグ別カバレッジ · <b>最低 ' + GS_MIN + ' 件ずつ</b>', { cls: 'label hidden' }) +
      I('aev-a-gs-th', 348, GS_BASE - GS_MIN * 30 - 1, '<span>最低 ' + GS_MIN + '</span>', { w: 432, h: 2, cls: 'aev-a-thr hidden' }) +
      gsBlocks.map(function (b) {
        return I(b.id, GS_BX(b.c), GS_BY(b.k), b.t, { w: 92, h: 26, cls: 'aev-a-blk ' + GS_TN[b.c] + ' hidden' });
      }).join('') +
      gsNew.map(function (b) {
        return I(b.id, GS_BX(b.c), GS_BY(b.k), b.t, { w: 92, h: 26, cls: 'aev-a-blk aev-a-hand ' + GS_TN[b.c] + ' hidden' });
      }).join('') +
      GS_TAGS.map(function (t, c) {
        return I('aev-a-gs-l' + c, GS_BX(c), GS_BASE + 6, t + ' · <b id="aev-a-gs-l' + c + 'n">0</b>', { w: 92, cls: 'aev-a-cl gray hidden' });
      }).join('') +
      I('aev-a-gs-hw', 348, 14, '<div class="hd">手書きのエッジケース</div>' +
        gsNew.map(function (b) { return '<div class="aev-a-kv"><i>' + GS_TAGS[b.c] + '</i><span>' + b.q + '</span></div>'; }).join('') +
        '<div class="aev-a-kv"><i>理由</i><span>ログにはまれだが、必ず動く必要がある</span></div>', { w: 432, cls: 'card amber hidden' }) +
      I('aev-a-gs-sp', 348, 14, '<div class="hd">分割 · 固定シード 7</div>' +
        '<div class="aev-a-split"><b style="flex:' + GS_DEV + '">dev · ' + GS_DEV + '</b><b class="aev-a-lock" style="flex:' + GS_TEST + '">test · ' + GS_TEST + ' 🔒</b></div>' +
        '<div class="aev-a-sm">プロンプトの調整中は <b>dev</b> を見ます。<b>test</b> は確認のためだけに採点し、決して test で調整しません。</div>', { w: 432, cls: 'card purple hidden' }) +
      I('aev-a-gs-v', 348, 142,'📌 <b>golden_v1</b> · ' + GS_TOTAL + ' 件 · 凍結済み', { cls: 'chip green hidden' }) +
      moral('aev-a-gs-moral', 398, '実際の質問を、重複除去し、ラベル付けし、すべてのスライスを網羅してから凍結する'),
    steps: [
      { line: 3, say: '自分で考えた質問ではなく、<b>実際の</b>トラフィックから始めます。ShopCo はサポートログから <b>14</b> 件の質問を抽出します。', run: function (a) {
        a.show('aev-a-gs-lg'); a.show(gsRows);
        a.text('aev-a-gs-lgt', 'サポートログ · 14 件を抽出');
      }, wait: 2600 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11], say: '各質問を正規化（小文字化、句読点の除去）し、重複を取り除きます。<b>' + GS_DUP.length +
        '</b> 件の重複を除き、<b>' + GS_KEEP.length + '</b> 件が残ります。そうしないと、よくある 1 つの質問が 3 回数えられてしまいます。', run: function (a) {
        GS_DUP.forEach(function (i) { a.add('aev-a-gs-r' + i, 'aev-a-dup'); });
        a.set('aev-a-gs-lgt', 'サポートログ · ' + GS_KEEP.length + ' 件（重複なし）');
      }, wait: 3200 },
      { line: 12, say: 'ポリシーを理解している人が各質問に<b>ラベル</b>を付けます。タグ、回答が<b>必ず</b>言うべきこと、そして<b>してはいけない</b>ことです。', run: function (a) {
        a.show('aev-a-gs-ex');
        GS_KEEP.forEach(function (i) { a.add('aev-a-gs-r' + i, 'aev-a-tagged'); });
        a.add('aev-a-gs-r0', 'aev-a-on');
      }, wait: 3400 },
      { line: 13, say: 'タグごとに項目数を数えます。billing と shipping はそれぞれ <b>4</b> 件、account は <b>' + GS_COL[2].length + '</b> 件、off-topic はわずか <b>' + GS_COL[3].length + '</b>.', run: function (a) {
        a.hide('aev-a-gs-ex'); a.rm('aev-a-gs-r0', 'aev-a-on');
        a.show('aev-a-gs-ch');
        GS_TAGS.forEach(function (t, c) { a.show('aev-a-gs-l' + c); });
        gsBlocks.forEach(function (b) {
          if (a.instant) a.show(b.id); else a.spawn(b.id, 'aev-a-gs-r' + b.i);
        });
        gsCount(a, false); tone(a, ids('aev-a-gs-l', 4), 'gray');
      }, wait: 3000 },
      { line: [14, 15], say: '下限を決めます：スライスごとに最低 <b>' + GS_MIN + '</b> ケース。2 つのスライスが下回っており、そのスコアはノイズにすぎません。', run: function (a) {
        a.show('aev-a-gs-th');
        gsCount(a, false);
      }, wait: 2800 },
      { line: [16, 17], say: '不足分は<b>手書きのエッジケース</b>で埋めます。ログにはまれでも、必ず動く必要があるものです。これで <b>' + GS_TOTAL + '</b> 件になりました。', run: function (a) {
        a.show('aev-a-gs-hw');
        gsNew.forEach(function (b) { if (a.instant) a.show(b.id); else a.spawn(b.id, 'aev-a-gs-hw'); });
        gsCount(a, true);
      }, wait: 3200 },
      { line: [18, 19, 20], say: '<b>固定シード</b>でシャッフルして分割します：調整中に見る dev ケースが <b>' + GS_DEV + '</b> 件、取り置く test ケースが <b>' + GS_TEST + '</b> 件です。', run: function (a) {
        a.hide('aev-a-gs-hw');
        a.show('aev-a-gs-sp');
      }, wait: 3200 },
      { line: 21, say: 'golden_v1 として保存し、<b>凍結</b>します。変更があれば v2 を作ります。そうしないと、先月のスコアと今日のスコアを比較できません。', run: function (a) {
        a.show('aev-a-gs-v');
      }, wait: 3000 },
      { line: [3, 12, 21], say: '小さく、実データで、ラベル付きで、凍結されたセットは、大きくてあいまいなセットに勝ります。バグが見逃されるたびに追加して育てましょう。', run: function (a) {
        a.show('aev-a-gs-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Scoring LLM output ======================= */
  /* the answers are data the scorers read (as in the code panel), so they sit under `key` and stay untranslated */
  var LM_DATA = { key: ['30 days', 'You have 30 days to return it.', 'Returns: thirty days.', '14 days', '30 days'] };
  var LM_OUT = LM_DATA.key.slice(0, 4), LM_REF = LM_DATA.key[4];
  var LM_HUMAN = [1, 1, 1, 0];
  var lmToks = function (s) { return s.toLowerCase().match(/\w+/g) || []; };
  var LM_NUM = { thirty: 30, fourteen: 14 };
  var lmF1 = function (o) {
    var p = lmToks(o), r = lmToks(LM_REF), rs = {};
    r.forEach(function (t) { rs[t] = 1; });
    var ps = {}; p.forEach(function (t) { ps[t] = 1; });
    var hit = Object.keys(ps).filter(function (t) { return rs[t]; }).length;
    if (!hit) return 0;
    var P = hit / p.length, R = hit / r.length;
    return 2 * P * R / (P + R);
  };
  var lmDays = function (o) {
    var t = lmToks(o);
    for (var k = 0; k < t.length; k++) {
      if (/^\d+$/.test(t[k])) return parseInt(t[k], 10);
      if (LM_NUM[t[k]]) return LM_NUM[t[k]];
    }
    return null;
  };
  var LM_PASS = 0.5;
  /* columns: 0 human, 1 exact, 2 contains, 3 token F1, 4 task check */
  var LM_V = [
    LM_HUMAN,
    LM_OUT.map(function (o) { return o === LM_REF ? 1 : 0; }),
    LM_OUT.map(function (o) { return o.toLowerCase().indexOf(LM_REF) !== -1 ? 1 : 0; }),
    LM_OUT.map(function (o) { return lmF1(o) >= LM_PASS ? 1 : 0; }),
    LM_OUT.map(function (o) { return lmDays(o) === 30 ? 1 : 0; })
  ];
  var LM_F1 = LM_OUT.map(lmF1);
  var LM_AG = LM_V.map(function (col) { return sum(col.map(function (v, i) { return v === LM_HUMAN[i] ? 1 : 0; })); });
  if (LM_V[1].join() !== '1,0,0,0' || LM_V[2].join() !== '1,1,0,0' || LM_F1.map(function (v) { return v.toFixed(2); }).join() !== '1.00,0.44,0.40,0.50' ||
    LM_V[4].join() !== '1,1,1,0' || LM_AG.join() !== '4,2,3,1,4') throw new Error('llm-metrics: data');
  var LM_HEAD = ['人', '完全一致', '部分一致', 'トークン F1', '日数 = 30'];
  var LM_CX = [300, 390, 486, 582, 682], LM_CW = [80, 88, 88, 92, 98];
  var LM_RY = function (i) { return 118 + i * 48; };
  var LM_L = 'ABCD';
  var lmCell = function (c, i) { return 'aev-a-lm-c' + c + i; };
  var lmCol = function (a, c, on) {
    a.show('aev-a-lm-h' + c);
    range(4).forEach(function (i) {
      var id = lmCell(c, i);
      a.show(id);
      if (!on) { a.text(id, '–'); tone(a, id, 'gray'); return; }
      var txt = c === 3 ? LM_F1[i].toFixed(2) + ' ' + (LM_V[3][i] ? '✓' : '✗') : (LM_V[c][i] ? '✓' : '✗');
      a.text(id, txt);
      tone(a, id, c === 0 ? (LM_V[c][i] ? 'green' : 'red') : (LM_V[c][i] === LM_HUMAN[i] ? 'green' : 'red'));
    });
    if (c > 0) { a.show('aev-a-lm-a' + c); a.text('aev-a-lm-a' + c, '<b>' + LM_AG[c] + '/4</b> 一致'); tone(a, 'aev-a-lm-a' + c, LM_AG[c] === 4 ? 'green' : LM_AG[c] >= 3 ? 'amber' : 'red'); }
  };
  var lmNote = function (a, tn, html) { a.show('aev-a-lm-n'); tone(a, 'aev-a-lm-n', tn); a.text('aev-a-lm-nt', html); };

  S.push({
    level: 'core', id: 'llm-metrics', title: 'LLM の出力を採点する', pillar: '評価指標', file: 'scorers.py',
    tag: '完全一致、「含む」、単語の重なり、それともタスク固有のチェック？ どの採点器も誤った回答を合格にしたり、正しい回答を不合格にしたりします。だからまず<b>採点器を人手のラベルで検証</b>しましょう。',
    code: [
      'import re',
      'REF = "30 days"',
      'OUTS = ["30 days",',
      '        "You have 30 days to return it.",',
      '        "Returns: thirty days.",',
      '        "14 days"]',
      'def exact(o): return o == REF',
      'def contains(o): return REF in o.lower()',
      'def toks(s):',
      '    return re.findall(r"\\w+", s.lower())',
      'def f1(o):            # token overlap',
      '    p, r = toks(o), toks(REF)',
      '    hit = len(set(p) & set(r))',
      '    if not hit: return 0.0',
      '    P, R = hit / len(p), hit / len(r)',
      '    return 2 * P * R / (P + R)',
      'NUM = {"thirty": 30, "fourteen": 14}',
      'def days(o):          # task-specific',
      '    for t in toks(o):',
      '        if t.isdigit(): return int(t)',
      '        if t in NUM: return NUM[t]',
      'def check(o): return days(o) == 30',
      'for o in OUTS:',
      '    print(exact(o), contains(o),',
      '          round(f1(o), 2), check(o))'
    ].join('\n'),
    html: svg() +
      I('aev-a-lm-q', 20, 14, 'Q：<b>商品を返品できる期間はどれくらいですか？</b>', { cls: 'chip blue hidden' }) +
      I('aev-a-lm-r', 20, 54, '参照回答：<b>' + LM_REF + '</b>', { cls: 'chip green hidden' }) +
      I('aev-a-lm-ho', 20, 92, 'ボットの回答', { w: 270, cls: 'aev-a-th hidden' }) +
      LM_OUT.map(function (o, i) {
        return I('aev-a-lm-o' + i, 20, LM_RY(i), '<b class="aev-a-ri">' + LM_L[i] + '</b><span class="aev-a-rt">“' + o + '”</span>',
          { w: 270, h: 40, cls: 'aev-a-out gray hidden' });
      }).join('') +
      LM_HEAD.map(function (h, c) {
        return I('aev-a-lm-h' + c, LM_CX[c], 92, h, { w: LM_CW[c], cls: 'aev-a-th hidden' }) +
          range(4).map(function (i) { return I(lmCell(c, i), LM_CX[c], LM_RY(i), '–', { w: LM_CW[c], h: 40, cls: 'aev-a-cell gray hidden' }); }).join('') +
          (c ? I('aev-a-lm-a' + c, LM_CX[c], 310, '', { w: LM_CW[c], cls: 'aev-a-agree gray hidden' }) : '');
      }).join('') +
      I('aev-a-lm-al', 20, 310, '人手のラベルとの一致', { w: 270, cls: 'aev-a-th aev-a-right hidden' }) +
      I('aev-a-lm-n', 20, 346, '<span id="aev-a-lm-nt">–</span>', { w: 760, cls: 'aev-a-note gray hidden' }) +
      moral('aev-a-lm-moral', 398, 'タスクに合った採点器を選び、人の判断と一致するか確かめる'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: '1 つの質問、1 つの参照回答、そしてボットからの 4 つの回答。コードでどう採点すべきでしょうか？', run: function (a) {
        a.show('aev-a-lm-q aev-a-lm-r aev-a-lm-ho'); a.show(ids('aev-a-lm-o', 4));
      }, wait: 2800 },
      { line: [2, 3, 4, 5], say: 'まず人がラベルを付けます。A、B、C はどれも 30 日と言っています。D は 14 日で<b>誤り</b>です。これが、すべての採点器を評価する基準となる正解です。', run: function (a) {
        lmCol(a, 0, true);
      }, wait: 3200 },
      { line: 6, say: '<b>完全一致</b>で合格するのは A だけです。B と C は正しいのに不合格になります。人との一致：<b>' + LM_AG[1] + '/4</b>.', run: function (a) {
        lmCol(a, 1, true); a.show('aev-a-lm-al');
      }, wait: 3000 },
      { line: 7, say: '<b>「30 days」を含む</b>なら B も合格しますが、数を単語でつづった C を見逃します。<b>' + LM_AG[2] + '/4</b>.', run: function (a) {
        lmCol(a, 2, true);
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15], say: '<b>トークン F1</b> は単語の重なりを採点します。合格ラインを ' + LM_PASS.toFixed(1) + 'にすると、誤った回答 D（<b>' + LM_F1[3].toFixed(2) +
        '</b>）が正しい回答 B（<b>' + LM_F1[1].toFixed(2) + '</b>）を上回ります。一致は <b>' + LM_AG[3] + '/4</b>.', run: function (a) {
        lmCol(a, 3, true);
        tone(a, ['aev-a-lm-o1', 'aev-a-lm-o3'], 'amber');
      }, wait: 3400 },
      { line: [11, 12, 14], say: 'なぜでしょうか？ 重なりは意味ではなく、共通する単語を数えます。D は 2 語の回答で「days」を共有し、B は長いので適合率が低くなります。', run: function (a) {
        tone(a, ['aev-a-lm-o1', 'aev-a-lm-o3'], 'amber');
        lmNote(a, 'amber', 'B：7 語中 2 語が一致 → P 0.29、R 1.0 → F1 <b>0.44</b> · D：2 語中 1 語が一致 → P 0.5、R 0.5 → F1 <b>0.50</b>');
      }, wait: 3400 },
      { line: [16, 17, 18, 19, 20, 21], say: '<b>タスク固有のチェック</b>は、日数を数字でも単語でも取り出し、30 と比較します。人との一致は <b>' + LM_AG[4] + '/4</b>.', run: function (a) {
        tone(a, ids('aev-a-lm-o', 4), 'gray');
        lmCol(a, 4, true);
        lmNote(a, 'green', '抽出した日数：A <b>30</b> · B <b>30</b> · C <b>30</b> · D <b>14</b> → 言い回しに関係なく、重要な事実を確認します。');
      }, wait: 3400 },
      { line: [22, 23, 24], say: 'ほかにも安価なコードチェックがあります：有効な JSON、必須フィールド、長さの上限、個人データなし、出典の引用。速く、無料で、再現可能です。', run: function (a) {
        lmNote(a, 'blue', 'その他のコードチェック：<b>有効な JSON</b> · <b>必須フィールド</b> · <b>80 語以内</b> · <b>メールや電話番号なし</b> · <b>ドキュメント ID を引用</b>。自由回答の品質にはジャッジが必要です（次のレベル）。');
      }, wait: 3400 },
      { line: [21, 24], say: '採点器は人の判断と一致してこそ役に立ちます。信頼する前に、それを測りましょう。', run: function (a) {
        a.hide('aev-a-lm-n');
        a.show('aev-a-lm-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-eval': {
      facts: [
        ['評価', '固定の入力集合、良い出力のルール、そしてスコア。どのバージョンにも同じ方法で実行する'],
        ['感覚チェック', '手作業でいくつかの入力を試すこと。アイデア出しには便利だが、証拠にはならない：ケースが少なく、作成者が選んで判断する'],
        ['回帰', '以前は合格し、今は不合格になるケース。合計では隠れることがあるため、ケースごとに比較する'],
        ['オフライン vs オンライン', 'オフライン評価はリリース前に固定セットで実行する。オンラインのメトリクス（高評価・低評価、エスカレーション）はリリース後に実ユーザーから得られる']
      ],
      pitfalls: [
        '合計だけを報告すること。7 → 6 は小さく見えますが、修正 2 件と破損 3 件では話がまったく違います。',
        '評価セットとプロンプトを同時に変えること。どちらの変更がスコアを動かしたのかわからなくなります。',
        'ボットがうまく扱えるとわかっている質問だけをテストすること。'
      ],
      uses: [
        'プロンプト、モデル、検索の変更をリリースしてよいかの判断。',
        '公開リーダーボードではなく、自分たちのタスクで 2 つのベンダーやモデルサイズを比較すること。',
        'プロバイダーがモデルを更新したときに、気付かれない破損を検出すること。'
      ],
      interview: [
        { q: '感覚チェックだけでは不十分なのはなぜですか？', a: '変更した本人が判断する、少数の手作業で選んだ入力を使い、固定ルールも記録もないからです。評価は固定のセットと固定の採点器を使うので、結果は再現可能で、バージョン間で比較できます。' },
        { q: 'バージョン B は全体で A より高いスコアです。リリースしても安全ですか？', a: 'まだです。ケースごとの回帰、重要なスライス、そして差が実行ごとのノイズより大きいかを確認します。合計が高くても、重要なケースが壊れていることがあります。' },
        { q: '役に立つ最小の評価とは？', a: '明確な合格ルールを持つ実際のケースを数十件と、それを実行するスクリプトです。小さく始め、変更のたびに実行し、バグが見逃されるたびにケースを追加します。' }
      ]
    },

    'golden-sets': {
      facts: [
        ['ゴールデンセット', 'すべての評価の基準として使う、厳選・ラベル付け・バージョン管理されたケース集合'],
        ['情報源', '本番トラフィックの抽出、過去のバグ報告、そしてまれだが重要な状況のための手書きのエッジケース'],
        ['ラベル', '期待する回答または基準（必ず言うこと / してはいけないこと）と、スライス用のタグ。ドメインを理解している人が書く'],
        ['dev vs test', 'dev で調整し、取り置いた test 分割を残す。見続けているケースにプロンプトが過学習しないようにするため'],
        ['バージョン管理', '各バージョンを凍結し（ファイル + ハッシュ）、スコアは同じバージョン内でのみ比較する']
      ],
      pitfalls: [
        '質問をすべて自分で考えること。実際のユーザーは言い回しが違い、想像もしなかったことを尋ねます。',
        'ログの個人データをセットに残すこと。まず名前、メールアドレス、注文番号を削除またはマスクします。',
        'ケースをその場で編集すること。古いスコアと新しいスコアが同じものを測らなくなります。',
        'スライスごとのケースが少なすぎること。1、2 件ではスライスのスコアはただのノイズです。'
      ],
      uses: [
        'CI での回帰テストの固定入力。',
        'プロダクト、法務、エンジニアリングが合意した「正しい」の共通定義。',
        'より大きな合成セットやストレスセットの種（合成であることを明記）。'
      ],
      interview: [
        { q: 'ゴールデンセットはどれくらいの大きさにすべきですか？', a: '重要なスライスごとに複数のケースがあり、本当の差がノイズより大きくなる程度です。最初は 50〜300 件ほどが多いです。大きさよりも品質とカバレッジが重要です。' },
        { q: 'なぜ重複を除くのですか？', a: 'ほぼ重複した質問は 1 つの振る舞いに余分な重みを与え、セットを実際より大きく見せます。dev と test の分割間で漏れることもあります。' },
        { q: 'セットを新鮮に保つには？', a: '見逃したバグをすべて新しいケースとして追加し、定期的に新しいトラフィックを抽出し、古いものを編集するのではなく変更履歴付きで新しいバージョンをリリースします。' }
      ]
    },

    'llm-metrics': {
      facts: [
        ['完全一致', '出力が参照と等しい場合のみ合格。ラベルや ID には適しているが、文章には厳しすぎる'],
        ['含む / 正規表現', 'キーフレーズやパターンが現れれば合格。安価だが言い換えを見逃す'],
        ['トークン F1', '単語の重なりにおける適合率と再現率の調和平均。正しい意味ではなく、共通する単語を評価する'],
        ['タスク固有のチェック', '重要な事実（数値、日付、JSON フィールド）を解析して比較する'],
        ['メタ評価', '信頼する前に、採点器が人手のラベルとどれくらい一致するかを測る'],
        ['ほかのトラック', 'BLEU とエンティティ F1 は NLP →「Measuring NLP: F1 and BLEU」で扱う。このレッスンはチャット回答の採点器を比較する']
      ],
      pitfalls: [
        'どのタスクにも 1 つの汎用メトリクスを使うこと。',
        'メトリクスを人の判断と照らし合わせないこと。高いスコアは、ボットが良いのではなく、メトリクスが壊れていることを意味する場合があります。',
        '重なりのメトリクスは、正しい長い回答を罰し、短い誤った回答を評価してしまいます。'
      ],
      uses: [
        '抽出・分類タスク：完全一致、または解析したフィールドの一致。',
        '形式と安全性のルール：JSON スキーマ、長さ、禁止コンテンツ。厳格な合格／不合格のゲートとして。',
        '自由回答：コードチェックと LLM ジャッジや人手レビューを組み合わせる。'
      ],
      interview: [
        { q: 'サポートボットに BLEU や ROUGE を使わないのはなぜですか？', a: 'これらは参照との単語の重なりを数えます。正しい回答はまったく違う言い回しになりえますし、誤った回答が多くの単語を共有することもあるため、スコアと正しさの相関は低くなります。' },
        { q: '採点器をどう検証しますか？', a: 'サンプルに手作業でラベルを付け、採点器を実行し、一致率（または合格／不合格の適合率と再現率）を測ります。不一致を調べて採点器を修正します。' },
        { q: 'LLM ジャッジよりコードチェックを選ぶのはどんなときですか？', a: '要件を厳密にチェックできるときは常にです。数値、形式、必須フィールド、禁止コンテンツなど。コードは速く、無料で、決定的で、デバッグも簡単です。' }
      ]
    }
  });
})();

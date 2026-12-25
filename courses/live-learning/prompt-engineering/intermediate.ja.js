/* Prompt Engineering track — Intermediate lessons (level 'mid'): few-shot examples, structured prompts,
 * step-by-step reasoning, asking for JSON. Stage is 800 x 450 px; the right-hand panel is a NOTES panel.
 * Notes are written as [key, text] rows; steps find their lines by key with `at` (it throws if a key is
 * missing), so translated notes and steps cannot drift apart.
 * Every step paints its full end state (paint() shows exactly the listed items and sets every value),
 * so a deep link or a jump lands on the same picture as playback. CSS: intermediate.css (pe2-*).
 * Provider-neutral: "the model" means any large language model. All people, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* notes(rows) -> { code, at }: rows are [key, text]; at('key', ...) -> line index (or array) */
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  /* paint helper: shows exactly `shown` (space-separated) out of `all` */
  var painter = function (all) {
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var pct = function (n, d) { return Math.round(n / d * 100); };
  /* a result bar row: label, fill, value */
  var bar = function (id, label, t) {
    return '<div class="pe2-brow hidden" id="' + id + '"><span>' + label + '</span><div class="pe2-track"><i class="pe2-fill ' + t + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, n, d) { a.css(id + '-f', 'width', pct(n, d) + '%'); a.text(id + '-v', n + '/' + d); };
  var check = function (ok, text) { return '<span class="pe2-ck ' + (ok ? 'green' : 'red') + '">' + (ok ? '✓ ' : '✗ ') + text + '</span>'; };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  var S = [];

  /* ======================= 1. Few-Shot Examples ======================= */
  var fsN = notes([
    ['t', '# Few-Shot（例を見せる）'],
    ['i1', 'モデルに解いた例をいくつか見せる'],
    ['i2', 'モデルは見たパターンをまねる'],
    ['', ''],
    ['z', '# ゼロショット（例なし）'],
    ['z1', '- ラベルがぶれる：「配送遅延」「注文の遅れ」'],
    ['z2', '- 3 つのラベルを使った回答は 20 件中 9 件だけ'],
    ['', ''],
    ['f', '# Few-shot：ラベルごとに例を 1 つ'],
    ['f1', '- 入力 → 出力、毎回同じ形式で'],
    ['f2', '- 20 件中 18 件が正解（90%）'],
    ['', ''],
    ['c', '# モデルがまねるもの'],
    ['c1', '- ラベルの種類、形式、長さ、口調'],
    ['', ''],
    ['b', '# 例は偏りを生む'],
    ['b1', '- 3 つの例がすべて「billing」'],
    ['b2', '- 20 件中 13 件が「billing」に。正解は 12 件だけ'],
    ['', ''],
    ['p', '# 良い例の選び方'],
    ['p1', '- 多様に：すべてのラベルをカバー'],
    ['p2', '- 代表的に：実際によくある入力'],
    ['p3', '- 判断に迷う境界のケースを 1 つ入れる'],
    ['p4', '- すべての例を同じ形式に']
  ], 'few-shot-examples');
  var fsAt = fsN.at;
  /* Hoshi Mart's 20 test tickets: true labels, and three prompt set-ups [valid labels, correct] */
  var FS_TEST = 20, FS_TRUE = { billing: 7, delivery: 8, account: 5 };
  var FS_RES = { zero: [9, 9], varied: [20, 18], biased: [20, 12] };
  /* billing-only examples: every billing ticket right, 5 others right, 6 others pulled to billing, 2 others wrong */
  var FS_BIAS = { billingRight: 7, otherRight: 5, otherAsBilling: 6, otherWrong: 2 };
  var fsPredBilling = FS_BIAS.billingRight + FS_BIAS.otherAsBilling;
  if (FS_TRUE.billing + FS_TRUE.delivery + FS_TRUE.account !== FS_TEST ||
      FS_BIAS.otherRight + FS_BIAS.otherAsBilling + FS_BIAS.otherWrong !== FS_TEST - FS_TRUE.billing ||
      FS_BIAS.billingRight + FS_BIAS.otherRight !== FS_RES.biased[1] || fsPredBilling !== 13 ||
      pct(FS_RES.varied[1], FS_TEST) !== 90 || FS_RES.zero[0] !== 9) throw new Error('few-shot-examples: data');
  var FS_VARIED = [['「今月 2 回請求されました」', 'billing'], ['「荷物が違う住所に届きました」', 'delivery'], ['「パスワードを再設定できません」', 'account']];
  var FS_BILLING = [['「今月 2 回請求されました」', 'billing'], ['「返金がまだ届きません」', 'billing'], ['「請求書の金額が間違っています」', 'billing']];
  var LBL_TONE = { billing: 'amber', delivery: 'blue', account: 'purple' };
  var fsEx = function (k) {
    return '<div class="pe2-ex hidden" id="pe2-fs-e' + k + '"><span class="pe2-in" id="pe2-fs-e' + k + 'i"></span><span class="pe2-arr">→</span><span class="pe2-lab" id="pe2-fs-e' + k + 'o"></span></div>';
  };
  var fsSetEx = function (a, set, shown) {
    set.forEach(function (e, k) {
      a.text('pe2-fs-e' + k + 'i', e[0]); a.text('pe2-fs-e' + k + 'o', e[1]); tone(a, 'pe2-fs-e' + k + 'o', LBL_TONE[e[1]]);
      if (k < shown) a.show('pe2-fs-e' + k); else a.hide('pe2-fs-e' + k);
    });
  };
  var fsAll = ['pe2-fs-prompt', 'pe2-fs-model', 'pe2-fs-out', 'pe2-fs-res', 'pe2-fs-copy', 'pe2-fs-tips', 'pe2-fs-moral'];
  var fsPaint = painter(fsAll);
  var fsAns = function (a, text, t, note) {
    a.text('pe2-fs-ans', text); tone(a, 'pe2-fs-ans', t); a.text('pe2-fs-anote', note); tone(a, 'pe2-fs-out', t);
  };
  var fsRes = function (a, rows) {
    ['zero', 'varied', 'biased'].forEach(function (k) {
      var id = 'pe2-fs-r-' + k;
      if (rows.indexOf(k) >= 0) { a.show(id); setBar(a, id, FS_RES[k][1], FS_TEST); } else { a.hide(id); }
    });
  };
  S.push({
    level: 'mid', id: 'few-shot-examples', title: 'Few-Shot（例を見せる）', pillar: '例', file: 'few-shot-examples.md',
    tag: '<b>解いた例</b>をいくつか見せると、モデルはそのラベル、形式、文体をまねます。',
    code: fsN.code,
    html: svg(
      wire('pe2-fs-w1', 'M 362 170 L 390 170', {}) +
      wire('pe2-fs-w2', 'M 470 170 L 492 110', {})) +
      I('pe2-fs-prompt', 20, 40, '<div class="hd">プロンプト · Hoshi Mart サポート</div>' +
        '<div class="pe2-ins">問い合わせにラベルを付ける：<b>billing</b>、<b>delivery</b>、<b>account</b> のどれか。</div>' +
        fsEx(0) + fsEx(1) + fsEx(2) +
        '<div class="pe2-ex pe2-new"><span class="pe2-in">「5 日たっても箱が届かない」</span><span class="pe2-arr">→</span><span class="pe2-lab gray">?</span></div>',
        { w: 340, cls: 'card blue hidden' }) +
      I('pe2-fs-model', 392, 146, '<b>モデル</b>', { w: 76, cls: 'pe2-model hidden' }) +
      I('pe2-fs-out', 494, 40, '<div class="hd">モデルの出力</div><div class="pe2-ans" id="pe2-fs-ans"></div><div class="pe2-note" id="pe2-fs-anote"></div>',
        { w: 286, cls: 'card gray hidden' }) +
      I('pe2-fs-res', 494, 168, '<div class="hd">テスト用の問い合わせ 20 件 · 正解数</div>' +
        bar('pe2-fs-r-zero', '例なし', 'red') + bar('pe2-fs-r-varied', '多様な例', 'green') + bar('pe2-fs-r-biased', 'billing だけの例', 'amber') +
        '<div class="pe2-note" id="pe2-fs-rnote"></div>',
        { w: 286, cls: 'card gray hidden' }) +
      I('pe2-fs-copy', 494, 312, '<div class="hd">モデルがまねるもの</div>' +
        '<span class="chip purple">ラベルの種類</span> <span class="chip purple">形式</span> <span class="chip purple">長さ</span> <span class="chip purple">口調</span>',
        { w: 286, cls: 'card purple hidden' }) +
      I('pe2-fs-tips', 20, 318, '<div class="hd">良い例の選び方</div>' +
        '<span class="chip green">多様</span> <span class="chip green">代表的</span> <span class="chip green">境界のケース 1 つ</span> <span class="chip green">同じ形式</span>',
        { w: 340, cls: 'card green hidden' }) +
      moral('pe2-fs-moral', '多様で実際的な例を少し見せる。モデルはそれに従う'),
    steps: [
      { line: fsAt('t', 'i1', 'i2'), say: 'Hoshi Mart は、サポートへの問い合わせをモデルで<b>3 つのラベル</b>に分けたいと考えています。まずは指示だけのプロンプトです。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model'); fsSetEx(a, FS_VARIED, 0); a.rm('pe2-fs-w1 pe2-fs-w2', 'drawn');
      }, wait: 3200 },
      { line: fsAt('z', 'z1', 'z2'), say: '<b>例なし</b>（ゼロショット）だと、答えは妥当でもリスト外の「配送遅延」になります。3 つのラベルを使った回答は <b>20 件中 9 件</b>だけでした。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 0); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, '配送遅延（注文の遅れ）', 'red', '3 つのラベルのどれでもない');
        fsRes(a, ['zero']); a.text('pe2-fs-rnote', '');
      }, wait: 3600 },
      { line: fsAt('f', 'f1'), say: '次に、解いた<b>例</b>を加えます。入力と、ほしい出力そのものです。モデルはルールだけでなくパターンを見ます。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 1); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, '配送遅延（注文の遅れ）', 'red', '3 つのラベルのどれでもない');
        fsRes(a, ['zero']); a.text('pe2-fs-rnote', ''); a.flash('pe2-fs-e0');
      }, wait: 3200 },
      { line: fsAt('f', 'f1'), say: 'さらに例を 2 つ、<b>ラベルごとに 1 つ</b>、すべて同じ形式で。今度の答えはリストにある 1 語、<b>delivery</b> です。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'ラベルのどれか。同じ短い形式');
        fsRes(a, ['zero']); a.text('pe2-fs-rnote', ''); a.flash('pe2-fs-e1'); a.later(300, function () { a.flash('pe2-fs-e2'); });
      }, wait: 3400 },
      { line: fsAt('f2'), say: '同じテスト用 20 件で、few-shot のプロンプトは <b>20 件中 18 件</b>正解（90%）。例なしの 9 件から上がりました。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'ラベルのどれか。同じ短い形式');
        fsRes(a, ['zero', 'varied']); a.text('pe2-fs-rnote', ''); a.flash('pe2-fs-r-varied');
      }, wait: 3400 },
      { line: fsAt('c', 'c1'), say: 'モデルは例の<b>すべて</b>をまねます。ラベルの種類、形式、長さ、口調まで。だから、ほしい出力とまったく同じ形で例を書きます。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-copy'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'ラベルのどれか。同じ短い形式');
        fsRes(a, ['zero', 'varied']); a.text('pe2-fs-rnote', '');
      }, wait: 3600 },
      { line: fsAt('b', 'b1', 'b2'), say: '注意：3 つの例がすべて <b>billing</b> だと、モデルはそちらに傾きます。20 件中 13 件が「billing」になり、正解は 12 件だけでした。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-copy'); fsSetEx(a, FS_BILLING, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'billing', 'red', '例に引っ張られた偏り');
        fsRes(a, ['zero', 'varied', 'biased']); a.text('pe2-fs-rnote', '20 件中 13 件が「billing」');
        a.flash('pe2-fs-r-biased');
      }, wait: 3800 },
      { line: fsAt('p', 'p1', 'p2', 'p3', 'p4'), say: '良い例は<b>多様</b>（すべてのラベル）、<b>代表的</b>（実際によくある入力）で、<b>境界のケース</b>を 1 つ含み、形式がそろっています。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-copy pe2-fs-tips'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'ラベルのどれか。同じ短い形式');
        fsRes(a, ['zero', 'varied', 'biased']); a.text('pe2-fs-rnote', '');
      }, wait: 3600 },
      { line: fsAt('i1', 'i2'), say: '形式やラベルのぶれを直すには、例が一番の近道であることが多いです。<b>言うだけでなく、見せる</b>。', run: function (a) {
        fsPaint(a, 'pe2-fs-prompt pe2-fs-model pe2-fs-out pe2-fs-res pe2-fs-tips pe2-fs-moral'); fsSetEx(a, FS_VARIED, 3); a.draw('pe2-fs-w1 pe2-fs-w2');
        fsAns(a, 'delivery', 'green', 'ラベルのどれか。同じ短い形式');
        fsRes(a, ['zero', 'varied', 'biased']); a.text('pe2-fs-rnote', '');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Structured Prompts ======================= */
  var spN = notes([
    ['t', '# 構造化プロンプト'],
    ['i1', 'プロンプトを名前付きのセクションに分ける'],
    ['i2', 'どれが指示で、どれがデータかをモデルにわからせる'],
    ['', ''],
    ['m', '# 1 つの大きな塊'],
    ['m1', '- 「リスクを挙げて」は Aiko の文？ あなたの指示？'],
    ['m2', '- モデルは読み違え、長くなりすぎる'],
    ['', ''],
    ['s', '# XML 風のタグ'],
    ['s1', '<instructions> やること </instructions>'],
    ['s2', '<document> 処理するデータ </document>'],
    ['s3', '<examples> 良い出力の見本 </examples>'],
    ['', ''],
    ['r', '# タグを名前で参照する'],
    ['r1', '- 「<document> 内のメールを要約して」'],
    ['', ''],
    ['o', '# 長い入力の並べ方'],
    ['o1', '- 長い資料を先に'],
    ['o2', '- タスクと質問は最後に'],
    ['', ''],
    ['x', '# テスト用メール 30 件の結果'],
    ['x1', '- 1 つの塊：ルールを守れたのは 17 件'],
    ['x2', '- タグで区切る：ルールを守れたのは 28 件']
  ], 'structured-prompts');
  var spAt = spN.at;
  var SP_LIMIT = 50, SP_WORDS = { messy: 63, tagged: 42 }, SP_TEST = 30, SP_RES = { messy: 17, tagged: 28 };
  if (!(SP_WORDS.messy > SP_LIMIT && SP_WORDS.tagged <= SP_LIMIT) || SP_RES.messy !== 17 || SP_RES.tagged !== 28 || SP_RES.tagged > SP_TEST) throw new Error('structured-prompts: data');
  /* block positions: order A = instructions first; order B = document first, instructions last */
  var SP_H = { ins: 92, doc: 112, ex: 70 }, SP_GAP = 8, SP_TOP = 40;
  var spPos = function (order) {
    var y = SP_TOP, out = {};
    order.forEach(function (k) { out[k] = y; y += SP_H[k] + SP_GAP; });
    return out;
  };
  var SP_A = spPos(['ins', 'doc', 'ex']), SP_B = spPos(['doc', 'ex', 'ins']);
  if (SP_A.ex + SP_H.ex > 330 || SP_B.ins + SP_H.ins > 330) throw new Error('structured-prompts: layout');
  var spPlace = function (a, P) { ['ins', 'doc', 'ex'].forEach(function (k) { a.move('pe2-sp-' + k, 20, P[k]); }); };
  var spAll = ['pe2-sp-messy', 'pe2-sp-ins', 'pe2-sp-doc', 'pe2-sp-ex', 'pe2-sp-out', 'pe2-sp-res', 'pe2-sp-moral'];
  var spPaint = painter(spAll);
  var spOut = function (a, good) {
    tone(a, 'pe2-sp-out', good ? 'green' : 'red');
    a.text('pe2-sp-otext', good
      ? '• Nami のリリースは 10/7 から 10/14 に延期（決済テストの失敗）。<br>• 予算は変更なし。<br><b>リスク：</b>キャンペーン日程、顧客への約束。'
      : 'Aiko によると、決済テストが失敗したため Nami のリリースは 10/7 から 10/14 に延び、予算は変わらず、チームにリスクを挙げるよう求めています…');
    a.text('pe2-sp-ochk', good
      ? check(true, SP_WORDS.tagged + ' 語') + check(true, '箇条書き') + check(true, 'リスクあり')
      : check(false, SP_WORDS.messy + ' 語') + check(false, '箇条書きなし') + check(false, 'リスクなし'));
  };
  var spRefs = function (a, on) { tone(a, 'pe2-sp-ref1 pe2-sp-ref2', on ? 'amber' : ''); };
  S.push({
    level: 'mid', id: 'structured-prompts', title: '構造化プロンプト', pillar: '構造', file: 'structured-prompts.md',
    tag: '<b>セクションと XML 風のタグ</b>を使い、指示・データ・例が混ざらないようにします。',
    code: spN.code,
    html:
      I('pe2-sp-messy', 20, 40, '<div class="hd">プロンプト · 1 つの塊</div><div class="pe2-para">営業チーム向けに 50 語以内の箇条書きで要約して。 ' +
        '皆さん、決済テストが失敗したため、Nami アプリのリリースは 10/7 から 10/14 に延びます。予算は変わりません。Aiko より。 ' +
        '<span class="pe2-amb" id="pe2-sp-amb">リスクを挙げて。</span></div>', { w: 400, cls: 'card gray hidden' }) +
      I('pe2-sp-ins', 20, SP_A.ins, '<div class="pe2-tag">' + esc('<instructions>') + '</div><div class="pe2-blk"><span class="pe2-ref" id="pe2-sp-ref1">' + esc('<document>') + '</span> 内のメールを営業チーム向けに要約して。 ' +
        '50 語以内の箇条書きで。そのあとリスクを挙げて。</div>', { w: 400, h: SP_H.ins, cls: 'card blue pe2-sec hidden' }) +
      I('pe2-sp-doc', 20, SP_A.doc, '<div class="pe2-tag"><span class="pe2-ref" id="pe2-sp-ref2">' + esc('<document>') + '</span></div><div class="pe2-blk">皆さん、決済テストが失敗したため、Nami アプリのリリースは 10/7 から 10/14 に延びます。 ' +
        '予算は変わりません。Aiko より</div>', { w: 400, h: SP_H.doc, cls: 'card gray pe2-sec hidden' }) +
      I('pe2-sp-ex', 20, SP_A.ex, '<div class="pe2-tag">' + esc('<examples>') + '</div><div class="pe2-blk">• ベータ版は 3/3 公開（当初 2/24）。<b>リスク：</b>報道発表の日程。</div>',
        { w: 400, h: SP_H.ex, cls: 'card purple pe2-sec hidden' }) +
      I('pe2-sp-out', 444, 40, '<div class="hd">モデルの出力</div><div class="pe2-otext" id="pe2-sp-otext"></div><div class="pe2-chk" id="pe2-sp-ochk"></div>',
        { w: 336, cls: 'card gray hidden' }) +
      I('pe2-sp-res', 444, 244, '<div class="hd">テスト用メール 30 件 · ルールを守れた数</div>' +
        bar('pe2-sp-r-messy', '1 つの塊', 'red') + bar('pe2-sp-r-tagged', 'タグで区切る', 'green'),
        { w: 336, cls: 'card gray hidden' }) +
      moral('pe2-sp-moral', 'セクションにタグを付け、指示・データ・例を分ける'),
    steps: [
      { line: spAt('t', 'm'), say: '多くのプロンプトは<b>1 つの大きな塊</b>です。指示、貼り付けたメール、追加のルールが全部つながっています。', run: function (a) {
        spPaint(a, 'pe2-sp-messy'); a.rm('pe2-sp-amb', 'pe2-on'); spPlace(a, SP_A); spRefs(a, false);
      }, wait: 3200 },
      { line: spAt('m1', 'm2'), say: '「リスクを挙げて。」これは Aiko が書いたのか、<b>あなた</b>の指示なのか？ モデルはメールの一部だと判断し、リスクを飛ばして長く書きます。', run: function (a) {
        spPaint(a, 'pe2-sp-messy pe2-sp-out'); a.add('pe2-sp-amb', 'pe2-on'); spPlace(a, SP_A); spRefs(a, false); spOut(a, false);
      }, wait: 4000 },
      { line: spAt('s', 's1'), say: '分けましょう。あなたのルールは <b>&lt;instructions&gt;</b> タグの中へ。これでどの行も持ち主がはっきりします。', run: function (a) {
        spPaint(a, 'pe2-sp-ins'); spPlace(a, SP_A); spRefs(a, false); a.flash('pe2-sp-ins');
      }, wait: 3200 },
      { line: spAt('s2'), say: '貼り付けたメールは <b>&lt;document&gt;</b> の中へ。処理するデータであって、従うべき命令ではありません。', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc'); spPlace(a, SP_A); spRefs(a, false); a.flash('pe2-sp-doc');
      }, wait: 3200 },
      { line: spAt('s3'), say: '短い <b>&lt;examples&gt;</b> セクションで良い要約の見本を示し、本物のデータとは分けておきます。', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex'); spPlace(a, SP_A); spRefs(a, false); a.flash('pe2-sp-ex');
      }, wait: 3200 },
      { line: spAt('r', 'r1'), say: 'セクションは<b>タグ名で参照</b>します。「&lt;document&gt; 内のメール」。これでモデルはどの文章のことか正確にわかります。', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex'); spPlace(a, SP_A); spRefs(a, true);
        a.flash('pe2-sp-ref1'); a.later(400, function () { a.flash('pe2-sp-ref2'); });
      }, wait: 3400 },
      { line: spAt('o', 'o1', 'o2'), say: '入力が長いときは<b>長い資料を先に</b>、タスクを最後に置きます。質問が答えの書き始めのすぐ近くに来ます。', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex'); spPlace(a, SP_B); spRefs(a, true);
      }, wait: 3600 },
      { line: spAt('x', 'x1', 'x2'), say: '出力はすべてのルールを守りました：箇条書き、42 語、リスクあり。テスト用メール 30 件では、ルールを守れたのが <b>28</b> 件。以前は 17 件でした。', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex pe2-sp-out pe2-sp-res'); spPlace(a, SP_B); spRefs(a, true); spOut(a, true);
        a.show('pe2-sp-r-messy pe2-sp-r-tagged'); setBar(a, 'pe2-sp-r-messy', SP_RES.messy, SP_TEST); setBar(a, 'pe2-sp-r-tagged', SP_RES.tagged, SP_TEST);
      }, wait: 4000 },
      { line: spAt('i1', 'i2'), say: 'タグに魔法の意味はありません。モデルにとっても、次にプロンプトを直す人にとっても、<b>境界</b>をはっきりさせるだけです。', run: function (a) {
        spPaint(a, 'pe2-sp-ins pe2-sp-doc pe2-sp-ex pe2-sp-out pe2-sp-res pe2-sp-moral'); spPlace(a, SP_B); spRefs(a, true); spOut(a, true);
        a.show('pe2-sp-r-messy pe2-sp-r-tagged'); setBar(a, 'pe2-sp-r-messy', SP_RES.messy, SP_TEST); setBar(a, 'pe2-sp-r-tagged', SP_RES.tagged, SP_TEST);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Step-by-Step Reasoning ======================= */
  var srN = notes([
    ['t', '# ステップごとの推論'],
    ['i1', '複数ステップの問題は、モデルがすぐ答えると間違えやすい'],
    ['', ''],
    ['q', '# Kumo Café の注文'],
    ['q1', '- ハウスブレンド 3 × ¥1,800、シングルオリジン 2 × ¥2,400'],
    ['q2', '- 会員は 10% 引き。送料 ¥600、¥8,000 以上で無料'],
    ['q3', '- すぐ出た答え：¥9,780（誤り：送料を足した）'],
    ['', ''],
    ['s', '# ステップごとに考えさせる'],
    ['s1', '- 品目ごとの合計、小計、割引、最後に送料'],
    ['s2', '- ¥9,180 は ¥8,000 以上なので送料無料'],
    ['', ''],
    ['g', '# または手順を自分で渡す'],
    ['g1', '- 自社の業務ルールを、自社の順番で'],
    ['', ''],
    ['a', '# 答えは分けておく'],
    ['a1', '- 推論は <thinking>、結果は <answer> に'],
    ['a2', '- コードは <answer> だけを読む'],
    ['', ''],
    ['c', '# コストがかかる'],
    ['c1', '- テスト用注文 50 件：正解 31 → 47'],
    ['c2', '- ただし出力トークンは約 12 倍'],
    ['c3', '- 単純な調べものには使わない']
  ], 'step-by-step-reasoning');
  var srAt = srN.at;
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var SR = { houseQ: 3, houseP: 1800, singleQ: 2, singleP: 2400, discPct: 10, ship: 600, freeFrom: 8000 };
  var srHouse = SR.houseQ * SR.houseP, srSingle = SR.singleQ * SR.singleP, srSub = srHouse + srSingle;
  var srDisc = srSub * SR.discPct / 100, srAfter = srSub - srDisc;
  var srShip = srAfter >= SR.freeFrom ? 0 : SR.ship, srTotal = srAfter + srShip, srQuick = srAfter + SR.ship;
  var SR_TEST = 50, SR_RES = { direct: 31, steps: 47 }, SR_TOK = { direct: 15, steps: 180 };
  if (srHouse !== 5400 || srSingle !== 4800 || srSub !== 10200 || srDisc !== 1020 || srAfter !== 9180 || srShip !== 0 ||
      srTotal !== 9180 || srQuick !== 9780 || SR_TOK.steps / SR_TOK.direct !== 12 || SR_RES.steps > SR_TEST) throw new Error('step-by-step-reasoning: data');
  var SR_ROWS = [
    '1. ハウスブレンド： ' + SR.houseQ + ' × ' + yen(SR.houseP) + ' = ' + yen(srHouse),
    '2. シングルオリジン： ' + SR.singleQ + ' × ' + yen(SR.singleP) + ' = ' + yen(srSingle),
    '3. 小計： ' + yen(srSub),
    '4. 会員 ' + SR.discPct + '% 引き：−' + yen(srDisc) + ' → ' + yen(srAfter),
    '5. ' + yen(srAfter) + ' ≥ ' + yen(SR.freeFrom), ' なので送料無料'
  ];
  var srAll = ['pe2-sr-q', 'pe2-sr-quick', 'pe2-sr-think', 'pe2-sr-ans', 'pe2-sr-proc', 'pe2-sr-cost', 'pe2-sr-moral'];
  var srPaint = painter(srAll);
  var srRows = function (a, n) {
    for (var k = 0; k < 5; k++) { if (k < n) a.show('pe2-sr-r' + k); else a.hide('pe2-sr-r' + k); }
    tone(a, 'pe2-sr-r4', n >= 5 ? 'green' : '');
  };
  var srApp = function (a, on) { if (on) { a.show('pe2-sr-app'); a.add('pe2-sr-think', 'pe2-dim'); } else { a.hide('pe2-sr-app'); a.rm('pe2-sr-think', 'pe2-dim'); } };
  S.push({
    level: 'mid', id: 'step-by-step-reasoning', title: 'ステップごとの推論', pillar: '推論', file: 'step-by-step-reasoning.md',
    tag: '複数ステップの問題では、答える前にモデルに<b>手順を一つずつ</b>考えさせます。',
    code: srN.code,
    html:
      I('pe2-sr-q', 20, 40, '<div class="hd">質問 · Kumo Café</div>' +
        '<div class="field"><i>ハウスブレンド</i><b>' + SR.houseQ + ' × ' + yen(SR.houseP) + '</b></div>' +
        '<div class="field"><i>シングルオリジン</i><b>' + SR.singleQ + ' × ' + yen(SR.singleP) + '</b></div>' +
        '<div class="field"><i>会員割引</i><b>' + SR.discPct + '%</b></div>' +
        '<div class="field"><i>送料</i><b>' + yen(SR.ship) + '</b></div>' +
        '<div class="field"><i>送料無料の基準</i><b>' + yen(SR.freeFrom) + '</b></div>' +
        '<div class="pe2-ask">Mei（会員）の支払額は？</div>', { w: 330, cls: 'card blue hidden' }) +
      I('pe2-sr-proc', 20, 248, '<div class="hd">渡す手順</div>' +
        '<div class="pe2-step">1. 品目ごとの合計、次に小計</div><div class="pe2-step">2. 会員割引を適用</div>' +
        '<div class="pe2-step">3. 割引後の合計で送料無料かを確認</div><div class="pe2-step">4. 結果を &lt;answer&gt; に入れる</div>',
        { w: 330, cls: 'card purple hidden' }) +
      I('pe2-sr-cost', 20, 248, '<div class="hd">テスト用注文 50 件</div>' +
        bar('pe2-sr-c-direct', 'すぐ答える', 'red') + bar('pe2-sr-c-steps', 'ステップごと', 'green') +
        '<div class="pe2-note">1 回答あたりの出力トークン：約' + SR_TOK.direct + ' → ~' + SR_TOK.steps + '</div>',
        { w: 330, cls: 'card amber hidden' }) +
      I('pe2-sr-quick', 380, 40, '<div class="hd">すぐ出た答え</div><div class="pe2-big red">' + yen(srQuick) + '</div><div class="pe2-note">不要な送料を足した</div>',
        { w: 400, cls: 'card red hidden' }) +
      I('pe2-sr-think', 380, 148, '<div class="pe2-tag">' + esc('<thinking>') + '</div>' +
        SR_ROWS.slice(0, 4).map(function (r, k) { return '<div class="pe2-row hidden" id="pe2-sr-r' + k + '">' + r + '</div>'; }).join('') +
        '<div class="pe2-row hidden" id="pe2-sr-r4">' + SR_ROWS[4] + ',' + SR_ROWS[5] + '</div>',
        { w: 400, cls: 'card gray pe2-sec hidden' }) +
      I('pe2-sr-ans', 380, 314, '<div class="pe2-tag">' + esc('<answer>') + '</div><div class="pe2-big green">' + yen(srTotal) + '</div>' +
        '<span class="pe2-app hidden" id="pe2-sr-app">アプリはここだけ読む</span>',
        { w: 400, cls: 'card green pe2-sec hidden' }) +
      moral('pe2-sr-moral', '複数ステップの問題では、考えた過程を書かせる'),
    steps: [
      { line: srAt('q', 'q1', 'q2'), say: 'Kumo Café はモデルに注文の金額を計算させます。適用するルールは<b>4 つ</b>あり、その順番が大切です。', run: function (a) {
        srPaint(a, 'pe2-sr-q'); srRows(a, 0); srApp(a, false);
      }, wait: 3200 },
      { line: srAt('i1', 'q3'), say: 'すぐ答えさせると、モデルは <b>' + yen(srQuick) + '</b> と答えます。ルールを 1 つ飛ばし、無料のはずの送料を請求しました。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick'); srRows(a, 0); srApp(a, false);
      }, wait: 3400 },
      { line: srAt('s', 's1'), say: '今度は、まず<b>ステップごとに考える</b>よう頼みます。先に品目ごとの合計を書き出します。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick pe2-sr-think'); srRows(a, 2); srApp(a, false);
      }, wait: 3200 },
      { line: srAt('s1'), say: '小計 ' + yen(srSub) + '、次に会員割引で <b>' + yen(srAfter) + '</b>。一つひとつのステップは小さく、間違えにくくなります。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick pe2-sr-think'); srRows(a, 4); srApp(a, false);
      }, wait: 3200 },
      { line: srAt('s2'), say: 'すぐ出た答えが飛ばしたステップ：¥9,180 は ¥8,000 以上なので送料無料。合計は <b>¥9,180</b> です。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-quick pe2-sr-think pe2-sr-ans'); srRows(a, 5); srApp(a, false); a.flash('pe2-sr-r4');
      }, wait: 3600 },
      { line: srAt('g', 'g1'), say: 'さらに良いのは、<b>手順をこちらから渡す</b>ことです。自社の業務ルールを自社の順番で渡せば、モデルが推測する必要はありません。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-proc'); srRows(a, 5); srApp(a, false);
      }, wait: 3400 },
      { line: srAt('a', 'a1', 'a2'), say: '推論は <b>&lt;thinking&gt;</b> に、結果は <b>&lt;answer&gt;</b> に入れます。アプリが読むのは答えだけ。考えた過程は確認用です。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-proc'); srRows(a, 5); srApp(a, true);
      }, wait: 3600 },
      { line: srAt('c', 'c1', 'c2', 'c3'), say: 'テスト用注文 50 件で、正解は 31 件から <b>47</b> 件に増えましたが、1 回答あたりのトークンは約 12 倍になりました。<b>単純な調べもの</b>には使いません。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-cost'); srRows(a, 5); srApp(a, true);
        a.show('pe2-sr-c-direct pe2-sr-c-steps'); setBar(a, 'pe2-sr-c-direct', SR_RES.direct, SR_TEST); setBar(a, 'pe2-sr-c-steps', SR_RES.steps, SR_TEST);
      }, wait: 4000 },
      { line: srAt('t'), say: '考えを書き出すことは、<b>時間とトークンを正確さと交換する</b>ことです。手順が本当に重要な場面で使いましょう。', run: function (a) {
        srPaint(a, 'pe2-sr-q pe2-sr-think pe2-sr-ans pe2-sr-cost pe2-sr-moral'); srRows(a, 5); srApp(a, true);
        a.show('pe2-sr-c-direct pe2-sr-c-steps'); setBar(a, 'pe2-sr-c-direct', SR_RES.direct, SR_TEST); setBar(a, 'pe2-sr-c-steps', SR_RES.steps, SR_TEST);
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Asking for JSON ======================= */
  var jsN = notes([
    ['t', '# JSON で答えてもらう'],
    ['i1', 'コードが答えを読むので、形式は正確でなければならない'],
    ['', ''],
    ['v', '# 「JSON で返して」だけでは足りない'],
    ['v1', '- おしゃべりな文とコードフェンス：パーサーが失敗'],
    ['', ''],
    ['k', '# キーと型を正確に伝える'],
    ['k1', '- name：文字列、order_id：文字列または null'],
    ['k2', '- 決まった値：urgency は "low"、"medium"、"high" のどれか'],
    ['k3', '- わからない？ null にする。作り話はしない。'],
    ['', ''],
    ['e', '# 例のオブジェクトを 1 つ見せる'],
    ['e1', '- 「JSON オブジェクトだけを返し、ほかの文は書かないこと」'],
    ['', ''],
    ['c', '# コードで確認する'],
    ['c1', '- パース → キー、型、値を検証'],
    ['c2', '- 失敗したら、エラー内容を添えて 1 回だけ再試行'],
    ['c3', '- 多くの API には構造化出力モードもある'],
    ['', ''],
    ['r', '# テスト用メール 200 件 · 有効な JSON'],
    ['r1', '- 「JSON で返して」：112'],
    ['r2', '- スキーマ＋値＋null＋例：191'],
    ['r3', '- さらに検証と再試行：199（1 件は人へ）']
  ], 'asking-for-json');
  var jsAt = jsN.at;
  var JS_TEST = 200, JS_RES = { vague: 112, schema: 191, retry: 199 }, JS_HUMAN = JS_TEST - JS_RES.retry;
  if (JS_HUMAN !== 1 || !(JS_RES.vague < JS_RES.schema && JS_RES.schema < JS_RES.retry && JS_RES.retry <= JS_TEST)) throw new Error('asking-for-json: data');
  var JS_REPLY = {
    vague: 'Sure! Here is the JSON:\n```json\n{"Name": "Ren Ito", "orderId": "A-1234", "urgent": "yes!"}\n```',
    keys: '{"name": "Ren Ito", "product": "Sora 2",\n "order_id": "A-1234", "urgency": "urgent"}',
    enums: '{"name": "Ren Ito", "product": "Sora 2",\n "order_id": "A-1234", "urgency": "high"}',
    good: '{"name": "Ren Ito", "product": "Sora 2",\n "order_id": null, "urgency": "high"}'
  };
  /* the reply must parse (except the chatty one), and the final one must pass our schema */
  var jsValid = function (o) {
    return o && typeof o.name === 'string' && ['Sora 2', 'Sora Mini', 'Kaze Hub'].indexOf(o.product) >= 0 &&
      (o.order_id === null || typeof o.order_id === 'string') && ['low', 'medium', 'high'].indexOf(o.urgency) >= 0;
  };
  var jsParse = function (s) { try { return JSON.parse(s); } catch (e) { return undefined; } };
  if (jsParse(JS_REPLY.vague) !== undefined || jsValid(jsParse(JS_REPLY.keys)) || !jsValid(jsParse(JS_REPLY.enums)) ||
      !jsValid(jsParse(JS_REPLY.good)) || jsParse(JS_REPLY.good).order_id !== null) throw new Error('asking-for-json: replies');
  var jsAll = ['pe2-js-mail', 'pe2-js-spec', 'pe2-js-reply', 'pe2-js-pipe', 'pe2-js-res', 'pe2-js-moral'];
  var jsPaint = painter(jsAll);
  var JS_SPEC = ['pe2-js-s0', 'pe2-js-s1', 'pe2-js-s2', 'pe2-js-s3', 'pe2-js-s4'];
  var jsSpec = function (a, n) { JS_SPEC.forEach(function (id, k) { if (k < n) a.show(id); else a.hide(id); }); };
  var jsReply = function (a, key, t, note) {
    a.text('pe2-js-rtext', esc(JS_REPLY[key])); tone(a, 'pe2-js-reply', t); a.text('pe2-js-rnote', note);
  };
  /* pipeline stage tones: [parse, validate, app] */
  var jsPipe = function (a, st, retry) {
    ['parse', 'valid', 'app'].forEach(function (k, i) { tone(a, 'pe2-js-p-' + k, st[i]); });
    if (retry) { a.draw('pe2-js-wr'); a.show('pe2-js-rtag'); } else { a.rm('pe2-js-wr', 'drawn'); a.hide('pe2-js-rtag'); }
  };
  S.push({
    level: 'mid', id: 'asking-for-json', title: 'JSON で答えてもらう', pillar: '出力', file: 'asking-for-json.md',
    tag: 'コードが答えを読むときは、<b>正確なスキーマ</b>と例を渡し、結果を確認します。',
    code: jsN.code,
    html: svg(
      wire('pe2-js-w0', 'M 432 236 L 453 236', {}) + wire('pe2-js-w1', 'M 548 236 L 569 236', {}) + wire('pe2-js-w2', 'M 664 236 L 685 236', {}) +
      wire('pe2-js-wr', 'M 618 216 C 618 168 386 168 386 213', { cls: 'pe2-wr' })) +
      I('pe2-js-mail', 20, 40, '<div class="hd">メール · Ren Ito より</div><div class="pe2-para">Sora 2 スピーカーが大音量でバリバリ鳴ります。 ' +
        '月曜のお客様向けデモまでに直してほしいです！</div>', { w: 300, cls: 'card gray hidden' }) +
      I('pe2-js-spec', 20, 132, '<div class="hd">プロンプト · 返す内容</div>' +
        '<div class="pe2-srow" id="pe2-js-s0">name: string · product: "Sora 2" | "Sora Mini" | "Kaze Hub"</div>' +
        '<div class="pe2-srow" id="pe2-js-s1">urgency: "low" | "medium" | "high"</div>' +
        '<div class="pe2-srow" id="pe2-js-s2">order_id: string または null。不明なら null。</div>' +
        '<div class="pe2-srow" id="pe2-js-s3">例: {"name": "Aya Mori", "product": "Kaze Hub", "order_id": "B-2207", "urgency": "low"}</div>' +
        '<div class="pe2-srow pe2-strong" id="pe2-js-s4">JSON オブジェクトだけを返し、ほかの文は書かないこと。</div>',
        { w: 300, cls: 'card blue hidden' }) +
      I('pe2-js-reply', 340, 40, '<div class="hd">モデルの返事</div><pre class="pe2-json" id="pe2-js-rtext"></pre><div class="pe2-note" id="pe2-js-rnote"></div>',
        { w: 440, h: 130, cls: 'card gray hidden' }) +
      I('pe2-js-pipe', 340, 216, '<span class="pe2-pbox blue">モデル</span><span class="pe2-pbox gray" id="pe2-js-p-parse">パース</span>' +
        '<span class="pe2-pbox gray" id="pe2-js-p-valid">検証</span><span class="pe2-pbox gray" id="pe2-js-p-app">アプリ</span>' +
        '<span class="pe2-rtag hidden" id="pe2-js-rtag">エラーを添えて再試行</span>', { w: 440, cls: 'pe2-pipe hidden' }) +
      I('pe2-js-res', 340, 278, '<div class="hd">テスト用メール 200 件 · 有効な JSON</div>' +
        bar('pe2-js-r-vague', '「JSON で返して」', 'red') + bar('pe2-js-r-schema', '完全な指定', 'amber') + bar('pe2-js-r-retry', '+ 検証・再試行', 'green'),
        { w: 440, cls: 'card gray hidden' }) +
      moral('pe2-js-moral', '正確な形を指定し、確認はコードに任せる'),
    steps: [
      { line: jsAt('t', 'i1'), say: 'ヘルプデスクのアプリは、お客様のメールから<b>4 つの項目</b>を取り出したいのです。コードが読むので、形式は正確でなければなりません。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-pipe'); jsSpec(a, 0); jsPipe(a, ['gray', 'gray', 'gray'], false);
      }, wait: 3200 },
      { line: jsAt('v', 'v1'), say: '「JSON で返して」だけだと、<b>コードフェンスやあいさつ</b>の付いた親切な返事が来ます。パーサーは最初の単語で失敗します。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-reply pe2-js-pipe'); jsSpec(a, 0); jsPipe(a, ['red', 'gray', 'gray'], false);
        jsReply(a, 'vague', 'red', 'パースエラー：予期しない文字列「Sure!」');
      }, wait: 3600 },
      { line: jsAt('k', 'k1'), say: '<b>キーと型を正確に</b>伝えます。キーは正しくなりましたが、「urgent」はアプリが知らない値で、注文番号は作り話です。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 1); jsPipe(a, ['green', 'red', 'gray'], false);
        jsReply(a, 'keys', 'red', '無効：urgency が「urgent」· 注文番号はメールにない');
      }, wait: 3800 },
      { line: jsAt('k2'), say: '<b>許される値</b>（enum）を並べます。urgency は「low」「medium」「high」のどれか。今度は「high」を選びます。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 2); jsPipe(a, ['green', 'amber', 'gray'], false);
        jsReply(a, 'enums', 'amber', '形は有効。ただし「A-1234」は作り話');
      }, wait: 3400 },
      { line: jsAt('k3'), say: 'Ren は注文番号を書いていません。「<b>不明なら null</b>」と伝えれば、モデルは作り話をせず空欄にします。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 3); jsPipe(a, ['green', 'green', 'gray'], false);
        jsReply(a, 'good', 'green', '有効 · order_id は推測ではなく null');
      }, wait: 3400 },
      { line: jsAt('e', 'e1'), say: '<b>例のオブジェクト</b>を 1 つと「JSON だけを返すこと」を加えます。例があれば、空白、キーの順番、書き方がまとめてそろいます。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], false);
        jsReply(a, 'good', 'green', '有効 · order_id は推測ではなく null');
      }, wait: 3400 },
      { line: jsAt('c', 'c1', 'c2'), say: 'うのみにはしません。<b>コードでパースして検証</b>します。確認に失敗したら、エラーを返して 1 回だけ再試行します。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], true);
        jsReply(a, 'good', 'green', '有効 · order_id は推測ではなく null');
      }, wait: 3600 },
      { line: jsAt('c3', 'r', 'r1', 'r2', 'r3'), say: 'テスト用メール 200 件で、有効だったのは 112 件、完全な指定で 191 件、検証と再試行で <b>199</b> 件。多くの API には<b>構造化出力モード</b>もあります。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe pe2-js-res'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], true);
        jsReply(a, 'good', 'green', '有効 · order_id は推測ではなく null');
        a.show('pe2-js-r-vague pe2-js-r-schema pe2-js-r-retry');
        setBar(a, 'pe2-js-r-vague', JS_RES.vague, JS_TEST); setBar(a, 'pe2-js-r-schema', JS_RES.schema, JS_TEST); setBar(a, 'pe2-js-r-retry', JS_RES.retry, JS_TEST);
      }, wait: 4200 },
      { line: jsAt('i1'), say: '厳密なモードでも保証されるのは形だけです。<b>業務ルール</b>はやはりコードで確認し、まれな例外は人に回します。', run: function (a) {
        jsPaint(a, 'pe2-js-mail pe2-js-spec pe2-js-reply pe2-js-pipe pe2-js-res pe2-js-moral'); jsSpec(a, 5); jsPipe(a, ['green', 'green', 'green'], true);
        jsReply(a, 'good', 'green', '有効 · order_id は推測ではなく null');
        a.show('pe2-js-r-vague pe2-js-r-schema pe2-js-r-retry');
        setBar(a, 'pe2-js-r-vague', JS_RES.vague, JS_TEST); setBar(a, 'pe2-js-r-schema', JS_RES.schema, JS_TEST); setBar(a, 'pe2-js-r-retry', JS_RES.retry, JS_TEST);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'few-shot-examples': {
      facts: [['ゼロショット', '例を付けない指示'], ['Few-shot', '指示に、解いた入力 → 出力の例をいくつか加えたもの'],
        ['ラベルの種類', '許可する答えの決まったリスト'], ['例による偏り', '例の中で多いラベルや文体に、モデルが引っ張られること']],
      pitfalls: ['すべて同じラベル、長さ、口調の例を使う。', 'ほしい出力とは違う形式で例を書く。',
        '実際のお客様のデータを、個人情報を消さずに例へコピーする。', '少数の多様な例ではなく、ほぼ同じ例を大量に入れる。'],
      uses: ['決まったラベルによる問い合わせやメールの振り分け。', '商品説明を自社の文体に合わせる。', '乱雑なメモを、決まった 1 行の形式に整える。'],
      interview: [{ q: '分類器がラベルを勝手に作ってしまいます。まず何を試しますか？', a: '許可するラベルを列挙し、ラベルごとに 1 つずつ、出力形式どおりの多様な例を加えます。そのうえでテストセットで測ります。' },
        { q: 'few-shot の例で結果が悪くなるのはなぜですか？', a: '例が偏っていたり典型的でなかったりすると、モデルはその偏りをまねます。たとえば、例に多いラベルを出しすぎます。' }]
    },
    'structured-prompts': {
      facts: [['セクション', 'プロンプトの名前付きの部分：指示、文書、例'], ['XML 風のタグ', '<document>…</document> のような山かっこ付きの名前。部分の始まりと終わりを示す'],
        ['区切り記号', '部分と部分の間のはっきりした目印：タグ、見出し、三重引用符'], ['長い入力の並べ方', '長い資料を先に、タスクと質問を最後に']],
      pitfalls: ['データと指示を 1 つの段落に貼り付ける。', 'プロンプトごとにタグ名が変わり、コードも人も混乱する。',
        'タグを閉じ忘れ、残りのプロンプトがデータに見えてしまう。', 'タグをセキュリティだと思う：<document> 内の文章も命令しようとすることがある。'],
      uses: ['貼り付けたメール、契約書、報告書の要約。', 'コードが <document> 部分を埋めるプロンプトのテンプレート。', '多くの人が編集するチームのプロンプト集。'],
      interview: [{ q: '貼り付けた文書をタグで囲むのはなぜですか？', a: '文章をデータとして示すためです。中の行をあなたの指示と取り違えないようになり、名前で参照もできます。' },
        { q: '文書がとても長いとき、質問はどこに置きますか？', a: 'ふつうは文書のあと、最後に置きます。タスクが答えの書き始めの近くに来るからです。自分のデータで両方の順番を試しましょう。' }]
    },
    'step-by-step-reasoning': {
      facts: [['ステップごとのプロンプト', '最終的な答えの前に、手順を一つずつ考えさせること（chain of thought とも呼ばれる）'],
        ['手順の指定', 'ルールに必要な順番で、手順を自分で列挙する'], ['答え用のタグ', 'コードが読めるよう、最終結果を専用のタグに入れる'],
        ['推論モード', '答える前に内部で推論できるモデルもある。それでもトークンと時間はかかる']],
      pitfalls: ['単純な調べものに使い、コストと遅れだけが増える。', '答えの部分ではなく、返事全体をコードに読ませる。',
        '書かれた推論が、答えにたどり着いた過程を常に正確に表していると思い込む。', '自社の業務ルールを渡さず、順番をモデルに推測させる。'],
      uses: ['価格、割引、利用資格の判定。', '複数ステップのデータ分析や計画づくり。', '複数の基準による採点やレビュー。'],
      interview: [{ q: 'ステップごとの推論を頼まないのはどんなときですか？', a: '単純な調べものや短い分類です。すでに正確で、追加のトークンはコストと遅れを増やすだけだからです。' },
        { q: '推論をユーザーに見せずに使うには？', a: '<thinking> のような別セクションに入れ、コードには <answer> セクションだけを読ませます。' }]
    },
    'asking-for-json': {
      facts: [['スキーマ', 'オブジェクトの正確なキー、型、許される値'], ['Enum（列挙型）', '項目に許される値の決まったリスト'],
        ['null', '「不明」を表す JSON の値。推測よりよい'], ['構造化出力モード', '指定したスキーマにモデルを従わせる API のオプション']],
      pitfalls: ['キー、型、値を示さずに「JSON」を頼む。', '返事を検証せずにパースだけする。',
        '不明な項目を、もっともらしい作り話で埋めさせる。', '1 回で止めて人に回さず、何度も再試行し続ける。'],
      uses: ['メール、フォーム、請求書からの項目の抽出。', 'データベース用レコードの一括タグ付け。', 'モデルの出力をほかのプログラムや API に渡す。'],
      interview: [{ q: 'モデルが JSON の前後に会話文を付けることがあります。どう直しますか？', a: '正確なスキーマと例を渡し、「JSON オブジェクトだけ」と伝え、API にあれば構造化出力モードを使い、コードで検証して再試行します。' },
        { q: '最善の推測ではなく null を求めるのはなぜですか？', a: '推測した値は本物に見え、気づかれないままほかのシステムに流れます。null は正直で、人に回すのも簡単です。' }]
    }
  });
})();

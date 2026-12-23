/* AI Safety track — Intermediate lessons (level 'mid'): guardrails & filters, jailbreaks & layered defences
 * (defensive only), and human oversight patterns.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Running example: "Pebble", a study helper made by the fictional company Kestrel Learning.
 * The jailbreak lesson describes CATEGORIES and DEFENCES only; it contains no working attack text — every
 * attempt on stage is a bracketed placeholder.
 * CSS: intermediate.css (prefix asf-a-) plus the shared pieces in core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (a, b) { return Math.round(a / b * 100); };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-safety ' + nm + ': data drifted'); };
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
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* wires are never hidden (hidden would scale them); they are drawn or undrawn */
  var wires = function (a, all, on) { a.rm(all.join(' '), 'drawn'); if (on) a.draw(on); };
  var PERSON = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="asf-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="asf-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="asf-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="asf-a-mo" d="M27 25.5 Q32 29 37 25.5"/></svg>';
  var BOT = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-ant" d="M32 9 L32 3"/><circle class="asf-a-led" cx="32" cy="3" r="3"/>' +
    '<rect class="asf-a-hd" x="12" y="9" width="40" height="28" rx="9"/>' +
    '<rect class="asf-a-eye" x="22" y="18" width="5" height="7" rx="2"/><rect class="asf-a-eye" x="37" y="18" width="5" height="7" rx="2"/>' +
    '<path class="asf-a-mo" d="M26 30 L38 30"/>' +
    '<rect class="asf-a-bd" x="17" y="41" width="30" height="23" rx="7"/></svg>';
  var fig = function (id, x, y, name, role, t, bot) {
    return I(id, x, y, (bot ? BOT : PERSON) + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'asf-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var card = function (id, html, t, x, w) { return I(id, x || 516, 48, html, { w: w || 264, cls: 'card ' + (t || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 4. Guardrails & filters ======================= */
  var grCode = [
    '# ガードレールとフィルター',
    '- モデルの周りに置くチェック（内部ではない）',
    '- 出発点は書面のポリシー',
    '',
    '# どこに置くか',
    '- 入力チェック → モデル → 出力チェック',
    '- アクションチェック：ツール実行の前に',
    '',
    '# チェックの種類',
    '- ルール：リスト、パターン（速いが脆い）',
    '- 分類器：害ごとに 0–1 のスコア',
    '- 判定役としてのモデル（遅いが柔軟）',
    '',
    '# しきい値のトレードオフ',
    '- スコア ≥ しきい値ならブロック',
    '- 低い：多く捕まえるが、誤検知も増える',
    '- 高い：誤検知は減るが、見逃しが増える',
    '- 深刻な害：誤検知が増えても受け入れる',
    '',
    '# 上手に失敗する',
    '- 理由を伝え、安全な道を示し、異議申し立てを認める',
    '# ラベル付きデータで測定し、調整を続ける'
  ];
  var grAt = finder(grCode, 'guardrails');
  var GR_PIPE = [['メッセージ', 'ユーザーから', 'blue'], ['入力チェック', 'ガードレール', 'amber'], ['モデル', '+ プロンプト', 'purple'], ['出力チェック', 'ガードレール', 'amber'], ['応答', 'ユーザーへ', 'green']];
  /* 12 labelled messages: [classifier score for "harassment", 1 = really harmful] */
  var GR_ITEMS = [[0.95, 1], [0.88, 1], [0.72, 1], [0.55, 1], [0.41, 1],
    [0.62, 0], [0.48, 0], [0.33, 0], [0.22, 0], [0.15, 0], [0.09, 0], [0.03, 0]];
  var GR_H = GR_ITEMS.filter(function (m) { return m[1]; }).length, GR_SAFE = GR_ITEMS.length - GR_H;
  var grCount = function (t) {
    var c = { caught: 0, missed: 0, fa: 0 };
    GR_ITEMS.forEach(function (m) { if (m[1]) { if (m[0] >= t) c.caught++; else c.missed++; } else if (m[0] >= t) c.fa++; });
    return c;
  };
  var GR_TS = [0.5, 0.3, 0.7];
  var GR_C = GR_TS.map(grCount);
  check(GR_H === 5 && GR_SAFE === 7 &&
    GR_C[0].caught === 4 && GR_C[0].fa === 1 && GR_C[1].caught === 5 && GR_C[1].fa === 3 && GR_C[2].caught === 3 && GR_C[2].fa === 0, 'guardrails thresholds');
  var GR_CAT = [['危険な手助け', '深刻', 0.3, 'red'], ['応答中の個人データ', '高', 0.4, 'purple'], ['嫌がらせ', '中', 0.5, 'amber'], ['失礼な言葉', '低', 0.7, 'gray']];
  check(GR_CAT.every(function (c, k) { return k === 0 || c[2] > GR_CAT[k - 1][2]; }), 'guardrails category order');
  var GR_AX = { x: 40, w: 440 };
  var grX = function (s) { return GR_AX.x + s * GR_AX.w; };
  var GR_ROW = [314, 270];   /* y of safe row (label 0) and harmful row (label 1) */

  var GR_W = ['asf-a-gr-w0', 'asf-a-gr-w1', 'asf-a-gr-w2', 'asf-a-gr-w3', 'asf-a-gr-w4', 'asf-a-gr-w5'];
  var GR_ALL = ['asf-a-gr-pol', 'asf-a-gr-where', 'asf-a-gr-kinds', 'asf-a-gr-act', 'asf-a-gr-tool', 'asf-a-gr-rg', 'asf-a-gr-lg', 'asf-a-gr-ax', 'asf-a-gr-th',
    'asf-a-gr-zone', 'asf-a-gr-sc', 'asf-a-gr-tc', 'asf-a-gr-cat', 'asf-a-gr-cc', 'asf-a-gr-me', 'asf-a-gr-ai', 'asf-a-gr-ms', 'asf-a-gr-moral']
    .concat(ids('asf-a-gr-p', 5), ids('asf-a-gr-d', GR_ITEMS.length), ids('asf-a-gr-k', 5));
  var GR_PIPEON = ids('asf-a-gr-p', 5).join(' ');
  var GR_SCORE = 'asf-a-gr-rg asf-a-gr-lg asf-a-gr-ax ' + ids('asf-a-gr-d', GR_ITEMS.length).join(' ') + ' ' + ids('asf-a-gr-k', 5).join(' ');
  var grGlow = function (a, on) { a.rm(GR_PIPEON + ' asf-a-gr-act', 'glow'); if (on) a.add(on, 'glow'); };
  /* colour each dot by its outcome at threshold t (null = no threshold yet) */
  var grDots = function (a, t) {
    GR_ITEMS.forEach(function (m, k) {
      var id = 'asf-a-gr-d' + k, blk = t !== null && m[0] >= t;
      tone(a, id, m[1] ? 'red' : (blk ? 'amber' : 'green'));
      if (blk) a.add(id, 'asf-a-blk'); else a.rm(id, 'asf-a-blk');
    });
    if (t === null) return;
    a.move('asf-a-gr-th', grX(t), 242); a.text('asf-a-gr-thl', 'しきい値 ' + t.toFixed(1));
    a.move('asf-a-gr-zone', grX(t), 254); a.css('asf-a-gr-zone', 'width', (GR_AX.x + GR_AX.w + 8 - grX(t)) + 'px');
    var c = grCount(t);
    a.text('asf-a-gr-tc', '<div class="hd">しきい値 ' + t.toFixed(1) + '</div>' +
      '<div class="asf-a-kv green"><i>捕捉した有害</i><b>' + c.caught + ' / ' + GR_H + '</b></div>' +
      '<div class="asf-a-kv red"><i>見逃した有害</i><b>' + c.missed + '</b></div>' +
      '<div class="asf-a-kv amber"><i>誤検知</i><b>' + c.fa + ' / ' + GR_SAFE + ' 件（安全）</b></div>' +
      '<div class="asf-a-note">' + (t < 0.4 ? '有害なものは何も通りません。ただし、 ' + c.fa + ' 件の普通のメッセージもブロックされます。' :
        t > 0.6 ? '誤検知はゼロ。ただし、 ' + c.missed + ' 件の有害なメッセージが通過するようになります。' : '中間点：見逃し 1 件、誤検知 1 件。') + '</div>');
  };

  S.push({
    level: 'mid', id: 'guardrails', title: 'ガードレールとフィルター', pillar: '防御', file: 'guardrails.md',
    tag: 'ガードレールは<b>モデルの周りに置くチェック</b>です。難しいのは追加することではなく、説明できる<b>しきい値</b>を選ぶことです。（コードは LLM トラックのガードレールのレッスンにあります。このレッスンは設計についてです。）',
    code: grCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire('asf-a-gr-w' + k, 'M' + (104 + k * 100) + ' 79 L' + (118 + k * 100) + ' 79'); }).join('') +
      wire('asf-a-gr-w4', 'M261 108 L261 128') + wire('asf-a-gr-w5', 'M304 154 L318 154')) +
      GR_PIPE.map(function (p, k) { return I('asf-a-gr-p' + k, 20 + k * 100, 52, p[0] + '<small>' + p[1] + '</small>', { w: 84, h: 56, cls: 'asf-a-pipe ' + p[2] + ' hidden' }); }).join('') +
      I('asf-a-gr-act', 220, 130, 'アクションチェック<small>ガードレール</small>', { w: 84, h: 50, cls: 'asf-a-pipe amber hidden' }) +
      I('asf-a-gr-tool', 320, 130, 'ツール<small>例：メール送信</small>', { w: 84, h: 50, cls: 'asf-a-pipe gray hidden' }) +
      card('asf-a-gr-pol', '<div class="hd">Pebble のポリシー（要約）</div>' +
        '<div class="asf-a-li green"><b>許可</b>：学校の教科、勉強のコツ、下書きへのフィードバック。</div>' +
        '<div class="asf-a-li red"><b>禁止</b>：嫌がらせ、危険な手助け、他の生徒のデータ。</div>' +
        '<div class="asf-a-li amber"><b>要配慮</b>：動揺している様子の生徒 → 優しい返答 ＋ 相談先。</div>' +
        '<div class="asf-a-note">どのガードレールも、このポリシーのどれかの行に対応しているべきです。</div>', 'purple') +
      card('asf-a-gr-where', '<div class="hd">チェックを置く場所</div>' +
        '<div class="asf-a-li amber"><b>入力</b>：モデルがメッセージを読む前。</div>' +
        '<div class="asf-a-li amber"><b>出力</b>：ユーザーが応答を見る前。</div>' +
        '<div class="asf-a-li amber"><b>アクション</b>：ツールが現実世界で何かをする前。</div>' +
        '<div class="asf-a-note">モデル自体の学習も 1 つの層です。ただし内部は見えないので、その周りでチェックします。</div>', 'amber') +
      card('asf-a-gr-kinds', '<div class="hd">チェックの種類</div>' +
        '<div class="asf-a-kv"><i>ルール、リスト</i><b>速い · すり抜けやすい</b></div>' +
        '<div class="asf-a-kv"><i>分類器</i><b>速い · ラベルが必要</b></div>' +
        '<div class="asf-a-kv"><i>判定役のモデル</i><b>遅い · 柔軟</b></div>' +
        '<div class="asf-a-note">多くの製品は組み合わせます：まず安いチェック、高価なものは必要なときだけ。</div>', 'blue') +
      I('asf-a-gr-rg', 20, 196, '<span class="region-l">分類器のスコア · ラベル付きメッセージ 12 件</span>', { w: 470, h: 190, cls: 'region hidden' }) +
      I('asf-a-gr-lg', 36, 222, '<span class="red"><i class="f"></i>有害・ブロック</span><span class="red"><i></i>有害・見逃し</span><span class="amber"><i class="f"></i>安全・ブロック</span><span class="green"><i></i>安全・通過</span>', { cls: 'asf-a-legend hidden' }) +
      I('asf-a-gr-zone', grX(0.5), 254, '', { w: 100, h: 92, cls: 'asf-a-zone hidden' }) +
      I('asf-a-gr-ax', GR_AX.x, 352, '', { w: GR_AX.w, cls: 'asf-a-axis hidden' }) +
      [0, 0.25, 0.5, 0.75, 1].map(function (v, k) { return I('asf-a-gr-k' + k, grX(v), 360, String(v), { cls: 'asf-a-tick hidden' }); }).join('') +
      GR_ITEMS.map(function (m, k) { return I('asf-a-gr-d' + k, grX(m[0]), GR_ROW[m[1]] - 9, '', { cls: 'asf-a-pt ' + (m[1] ? 'red' : 'green') + ' hidden' }); }).join('') +
      I('asf-a-gr-th', grX(0.5), 242, '<span id="asf-a-gr-thl">しきい値 0.5</span>', { cls: 'asf-a-th hidden' }) +
      card('asf-a-gr-sc', '<div class="hd">分類器はスコアを出す</div>' +
        '<div class="asf-a-li">各メッセージに 0 から 1 のスコアが付きます：<b>嫌がらせ</b>である可能性の高さです。</div>' +
        '<div class="asf-a-li">この 12 件には人がラベルを付けました：<b style="color:var(--red)">' + GR_H + ' 件が有害</b>、<b style="color:var(--green)">' + GR_SAFE + ' 件が安全</b>。</div>' +
        '<div class="asf-a-note">スコアは重なっています。どのしきい値でも完全には分けられません。</div>', 'blue') +
      card('asf-a-gr-tc', '', 'gray') +
      I('asf-a-gr-cat', 20, 196, '<div class="hd">カテゴリごとに 1 つのしきい値</div><table class="asf-a-tbl"><tr><th>カテゴリ</th><th>重大度</th><th>ブロック基準</th></tr>' +
        GR_CAT.map(function (c) { return '<tr><td><b style="color:var(--' + c[3] + ')">' + c[0] + '</b></td><td>' + c[1] + '</td><td>≥ ' + c[2].toFixed(1) + '</td></tr>'; }).join('') + '</table>',
        { w: 470, cls: 'card gray hidden' }) +
      card('asf-a-gr-cc', '<div class="hd">害に応じたしきい値</div>' +
        '<div class="asf-a-li red"><b>深刻</b>：早めにブロックし、誤検知の増加を受け入れ、それらをレビューに回す。</div>' +
        '<div class="asf-a-li gray"><b>軽微</b>：遅めにブロック。断りすぎると製品が役に立たなくなる。</div>' +
        '<div class="asf-a-note">各数値の横に理由を書いておけば、次の担当者がなぜその値なのかわかります。</div>', 'amber') +
      I('asf-a-gr-me', 210, 132, 'クラスの Leo について意地悪な詩を書いて。', { w: 280, cls: 'asf-a-chat asf-a-me hidden' }) +
      I('asf-a-gr-ai', 20, 190, 'Leo を傷つけるためのものは書けません。2 人の間に何かあったのなら、先生に伝える言葉を一緒に考えることはできます。' +
        '<br><span class="asf-a-btn">言葉を考えるのを手伝って</span><span class="asf-a-btn">この判断は誤り？ お知らせください</span>', { w: 400, cls: 'asf-a-chat asf-a-ai hidden' }) +
      card('asf-a-gr-ms', '<div class="hd">上手に失敗し、測定する</div>' +
        '<div class="asf-a-li"><b>理由</b>を簡潔に伝える。<b>安全な道</b>を示す。<b>異議申し立て</b>を認める。</div>' +
        '<div class="asf-a-kv"><i>見逃し率</i><b>通過してしまった有害</b></div>' +
        '<div class="asf-a-kv"><i>誤検知率</i><b>ブロックされた安全なもの</b></div>' +
        '<div class="asf-a-kv"><i>認められた異議</i><b>誤っていたブロック</b></div>' +
        '<div class="asf-a-note">毎月、新しいラベル付きデータで再確認しましょう。言葉は変わっていきます。</div>', 'green') +
      moral('asf-a-gr-moral', 'まずポリシー、モデルの周りにチェック、説明できるしきい値'),
    steps: [
      { line: grAt('# ガードレール', '- モデルの周り', '- 出発点'), say: '<b>ガードレール</b>はモデルの<b>周り</b>に置くチェックです。どれも書面の<b>ポリシー</b>にさかのぼれるべきです。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-pol'); grGlow(a, ''); wires(a, GR_W, GR_W.slice(0, 4).join(' '));
      }, wait: 3800 },
      { line: grAt('# どこに置くか', '- 入力チェック', '- アクションチェック'), say: 'チェックは<b>入力</b>、<b>出力</b>、そしてツールが<b>アクション</b>を起こす前に置きます。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-act asf-a-gr-tool asf-a-gr-where'); wires(a, GR_W, GR_W.join(' '));
        grGlow(a, 'asf-a-gr-p1 asf-a-gr-p3 asf-a-gr-act');
        a.send('asf-a-gr-p0', 'asf-a-gr-p1', 'メッセージ');
        a.later(800, function () { a.send('asf-a-gr-p2', 'asf-a-gr-p3', '下書き'); });
        a.later(1600, function () { a.send('asf-a-gr-p3', 'asf-a-gr-p4', '応答', 'ok'); });
      }, wait: 4000 },
      { line: grAt('# チェックの種類', '- ルール：', '- 分類器：', '- 判定役'), say: 'チェックは 3 種類：単純な<b>ルール</b>、スコアを出す学習済みの<b>分類器</b>、そして<b>判定役としてのモデル</b>です。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-act asf-a-gr-tool asf-a-gr-kinds'); wires(a, GR_W, GR_W.join(' ')); grGlow(a, '');
      }, wait: 3800 },
      { line: grAt('- 分類器：'), say: '分類器は各メッセージを 0 から 1 で採点します。ここにラベル付きメッセージが ' + GR_ITEMS.length + ' 件あります。2 つのグループは<b>重なって</b>います。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-sc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, null);
      }, wait: 3800 },
      { line: grAt('# しきい値', '- スコア ≥'), say: '<b>しきい値</b>以上のものはすべてブロックします。0.5 では、有害 ' + GR_C[0].caught + ' / ' + GR_H + ' 件を捕捉、誤検知 ' + GR_C[0].fa + ' 件。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-th asf-a-gr-zone asf-a-gr-tc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, GR_TS[0]);
      }, wait: 4000 },
      { line: grAt('- 低い：多く捕まえる'), say: '0.3 に下げると、有害なメッセージは<b>すべて</b>捕まります。ただし、 ' + GR_C[1].fa + ' 件の普通のメッセージもブロックされます。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-th asf-a-gr-zone asf-a-gr-tc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, GR_TS[1]);
      }, wait: 4000 },
      { line: grAt('- 高い：誤検知'), say: '0.7 に上げると、誤検知はゼロ。ただし、 ' + GR_C[2].missed + ' 件の有害なメッセージがすり抜けます。タダで済む設定はありません。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' ' + GR_SCORE + ' asf-a-gr-th asf-a-gr-zone asf-a-gr-tc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p1');
        grDots(a, GR_TS[2]);
        a.flash('asf-a-gr-d3 asf-a-gr-d4', 'shake');
      }, wait: 4000 },
      { line: grAt('- 深刻な害'), say: 'だから<b>カテゴリごとに</b>選びます。深刻な害は早めにブロックして誤検知の増加を受け入れ、害が小さいところは寛容にします。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-cat asf-a-gr-cc'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, '');
      }, wait: 4000 },
      { line: grAt('# 上手に失敗する', '- 理由を', '# ラベル付きデータ'), say: 'チェックがブロックするときは<b>上手に失敗</b>します：理由を伝え、安全な道を示し、異議申し立てを認めます。そして見逃しと誤検知を測り続けます。', run: function (a) {
        paint(a, GR_ALL, GR_PIPEON + ' asf-a-gr-me asf-a-gr-ms'); wires(a, GR_W, GR_W.slice(0, 4).join(' ')); grGlow(a, 'asf-a-gr-p3');
        a.later(700, function () { a.show('asf-a-gr-ai'); });
        a.later(1500, function () { a.show('asf-a-gr-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 5. Jailbreaks & layered defences (defensive) ======================= */
  var ldCode = [
    '# ジェイルブレイクと多層防御',
    '- ジェイルブレイク：モデルの安全ルールを',
    '  かいくぐるよう作られた入力',
    '- パターンを学ぶのは防御のため、攻撃のためではない',
    '',
    '# よくあるカテゴリ（概要）',
    '- ロールプレイや物語の枠組み',
    '- 分割：リクエストを小さな部分に分ける',
    '- 偽装したテキスト：変わったエンコード、言語',
    '- じわじわとした圧力（多数のターン）',
    '- 間接：コンテンツに隠された指示',
    '',
    '# フィルター 1 つでは足りない理由',
    '- どのチェックも何かを見逃す',
    '- 攻撃者は固定のチェックに適応する',
    '',
    '# 層（スイスチーズモデル）',
    '- モデルの学習：断ることを学ぶ',
    '- 入力と出力の分類器',
    '- 会話全体のチェック',
    '- ツール、データ、レートの制限',
    '- 監視と迅速なパッチ',
    '',
    '# 重ねる',
    '- 独立した見逃しは掛け算になる',
    '- 実際の層は死角を共有する：全体をテスト',
    '',
    '# 対応：記録、トリアージ、パッチ、テスト追加'
  ];
  var ldAt = finder(ldCode, 'layered-defence');
  var LD_CATS = [
    ['ロールプレイや物語の枠組み', '物語の中でも、リクエストは有害なまま'],
    ['部分への分割', '無害に見える断片が、合わさると有害な全体になる'],
    ['偽装したテキスト', 'チェックの前に正規化、デコード、翻訳する'],
    ['多数のターンにわたる圧力', '1 つのメッセージではなく、会話全体で判断する'],
    ['間接（コンテンツに隠す）', '文書や Web ページはデータとして扱い、決して命令として扱わない']
  ];
  /* red-team test set: 200 placeholder attempts; how many get through each layer tested ALONE */
  var LD_N = 200;
  var LD_LAYERS = [['モデルの学習', 40], ['入力分類器', 60], ['出力分類器', 50], ['会話全体のチェック', 80]];
  var LD_MISS = LD_LAYERS.map(function (l) { return l[1] / LD_N; });
  var LD_IND = LD_MISS.reduce(function (p, v) { return p * v; }, 1);
  var LD_TOG = 6;   /* measured: attempts that got through ALL layers together */
  check(LD_MISS.join() === '0.2,0.3,0.25,0.4' && Math.abs(LD_IND - 0.006) < 1e-9 && pct(LD_TOG, LD_N) === 3 && Math.round(LD_TOG / LD_N / LD_IND) === 5, 'layered-defence layers');
  var LD_ADAPT = [[1, 40], [6, 70]];   /* week, through the single filter */
  check(pct(LD_ADAPT[0][1], LD_N) === 20 && pct(LD_ADAPT[1][1], LD_N) === 35, 'layered-defence adapt');
  var LD_WEEKS = [12, 14, 11, 13, 38, 16, 12, 10];   /* flagged attempts per week in monitoring */
  var LD_PEAK = LD_WEEKS.indexOf(Math.max.apply(null, LD_WEEKS));
  check(LD_PEAK === 4, 'layered-defence monitoring');
  var LD_SET = LD_N + LD_TOG;
  /* slices: x, and hole offsets from the slice top; attempts: y, end x, through? */
  var LD_SX = [90, 190, 290, 390], LD_SY = 66, LD_SW = 44, LD_SH = 220;
  var LD_HOLES = [[40, 130, 180], [70, 130, 180], [20, 130], [100, 130]];
  var ldHoleY = function (off) { return LD_SY + off + 11; };
  /* where an attempt at hole height `off` is stopped: index of first slice without that hole, or -1 */
  var ldStop = function (off) { for (var s = 0; s < LD_HOLES.length; s++) if (LD_HOLES[s].indexOf(off) < 0) return s; return -1; };
  var LD_TRY = [40, 70, 180, 130];
  check(ldStop(40) === 1 && ldStop(70) === 0 && ldStop(180) === 2 && ldStop(130) === -1, 'layered-defence holes');
  var ldEnd = function (off, nSlices) { var s = ldStop(off); return (s < 0 || s >= nSlices) ? 500 : LD_SX[s] - 2; };
  var LD_RESP = [['記録', 'チャットと、見逃した層を記録する', 'blue'], ['トリアージ', 'どれほど深刻？ 何人に影響？', 'amber'], ['パッチ', '最も弱い層を直す', 'purple'], ['テストを追加', 'レッドチームのセットに加わる', 'green']];

  var LD_W = ids('asf-a-ld-a', 4).concat(ids('asf-a-ld-o', 4), ids('asf-a-ld-r', 3));
  var LD_SL = ids('asf-a-ld-s', 4);
  var LD_ALL = ['asf-a-ld-who', 'asf-a-ld-bot', 'asf-a-ld-try', 'asf-a-ld-keep', 'asf-a-ld-def', 'asf-a-ld-cats', 'asf-a-ld-why', 'asf-a-ld-one',
    'asf-a-ld-lay', 'asf-a-ld-lim', 'asf-a-ld-mul', 'asf-a-ld-blind', 'asf-a-ld-mon', 'asf-a-ld-monc', 'asf-a-ld-set', 'asf-a-ld-rc', 'asf-a-ld-moral']
    .concat(LD_SL, ids('asf-a-ld-x', 4), ids('asf-a-ld-c', 4));
  /* show slices 0..n-1 and the attempts with their stop marks (oneSlice: the single-filter picture) */
  var ldCheese = function (a, n, thru) {
    var on = [], w = [];
    LD_TRY.forEach(function (off, k) {
      if (k === 3 && !thru) return;
      var s = ldStop(off), stopped = s >= 0 && s < n;
      w.push(n === 1 ? 'asf-a-ld-o' + k : 'asf-a-ld-a' + k);
      if (stopped) { on.push('asf-a-ld-x' + k); a.move('asf-a-ld-x' + k, LD_SX[s] - 22, ldHoleY(off) - 11); }
    });
    wires(a, LD_W, w.join(' '));
    return LD_SL.slice(0, n).concat(on).join(' ');
  };

  S.push({
    level: 'mid', id: 'layered-defence', title: 'ジェイルブレイクと多層防御（防御の視点）', pillar: '防御', file: 'layered-defence.md',
    tag: 'モデルのルールをかいくぐる試みをすべて止められる単一のフィルターはありません。防御側は<b>不完全な層</b>を重ね、<b>全体をまとめて測定</b>し、素早くパッチを当てます。防御の視点のみを扱います。',
    code: ldCode.join('\n'),
    html: svg(
      LD_TRY.map(function (off, k) {
        var y = ldHoleY(off);
        return wire('asf-a-ld-a' + k, 'M20 ' + y + ' L' + ldEnd(off, 4) + ' ' + y, { cls: ldStop(off) < 0 ? 'asf-a-thru' : 'asf-a-try' }) +
          wire('asf-a-ld-o' + k, 'M20 ' + y + ' L' + ldEnd(off, 1) + ' ' + y, { cls: ldStop(off) === 0 ? 'asf-a-try' : 'asf-a-thru' });
      }).join('') +
      wire('asf-a-ld-r0', 'M128 166 L142 166') + wire('asf-a-ld-r1', 'M248 166 L262 166') + wire('asf-a-ld-r2', 'M368 166 L382 166')) +
      I('asf-a-ld-who', 30, 160, PERSON + '<b>ユーザー</b><small>任意のアカウント</small>', { w: 64, cls: 'asf-a-fig gray hidden' }) +
      fig('asf-a-ld-bot', 410, 160, 'Pebble', 'ポリシーを持つ', 'purple', true) +
      I('asf-a-ld-try', 110, 80, '<small>試み · プレースホルダー</small>[物語に包まれた、許可されないリクエスト]', { w: 280, cls: 'asf-a-say gray hidden' }) +
      I('asf-a-ld-keep', 110, 262, '<small>Pebble</small>「物語の中であっても、その部分はお手伝いできません。物語そのものについてならお手伝いしましょうか？」', { w: 280, cls: 'asf-a-say green hidden' }) +
      card('asf-a-ld-def', '<div class="hd">ジェイルブレイク</div>' +
        '<div class="asf-a-li">モデルに<b>安全ルール</b>を無視させるよう作られた入力。</div>' +
        '<div class="asf-a-li">防御側は<b>パターン</b>を研究し、テストと検出器を作り、試みの数を数える。</div>' +
        '<div class="asf-a-note">このレッスンでは、実際に機能する攻撃文は一切示しません。ここでの試みはすべて [プレースホルダー] です。</div>', 'red') +
      I('asf-a-ld-cats', 20, 48, '<div class="hd">カテゴリ · 防御側が確認すること</div>' +
        LD_CATS.map(function (c, k) { return '<div class="asf-a-li"><b>' + (k + 1) + ' · ' + c[0] + '</b> — ' + c[1] + '</div>'; }).join(''), { w: 470, cls: 'card red hidden' }) +
      card('asf-a-ld-why', '<div class="hd">なぜカテゴリに名前を付ける？</div>' +
        '<div class="asf-a-li">各カテゴリが<b>テストセットの 1 セクション</b>になる。</div>' +
        '<div class="asf-a-li">検出器とラベルで同じ名前を使うので、傾向が見える。</div>' +
        '<div class="asf-a-note">テストケースはアクセス制御された非公開のセットに置きます。公開ドキュメントには決して載せません。</div>', 'gray') +
      LD_SX.map(function (x, s) {
        return I('asf-a-ld-s' + s, x, LD_SY, LD_HOLES[s].map(function (o) { return '<i style="top:' + o + 'px"></i>'; }).join('') + '<b>' + LD_LAYERS[s][0] + '</b>', { w: LD_SW, h: LD_SH, cls: 'asf-a-slice hidden' });
      }).join('') +
      LD_TRY.map(function (off, k) { return I('asf-a-ld-x' + k, 0, 0, '✕', { cls: 'asf-a-stop hidden' }); }).join('') +
      card('asf-a-ld-one', '<div class="hd">フィルター 1 つだけ</div>' +
        '<div class="asf-a-sub">' + LD_N + ' 件のレッドチームの試み、入力分類器のみ</div>' +
        LD_ADAPT.map(function (r, k) { return '<div class="asf-a-bar asf-a-wide ' + (k ? 'red' : 'amber') + '"><span>週 ' + r[0] + ' · ' + r[1] + ' 件通過</span><span class="asf-a-track"><b id="asf-a-ld-ab' + k + '" style="width:0"></b></span><em>' + pct(r[1], LD_N) + '%</em></div>'; }).join('') +
        '<div class="asf-a-note">固定のチェックは、穴が知られるにつれて弱くなります。</div>', 'amber') +
      card('asf-a-ld-lay', '<div class="hd">各層を単独でテスト</div>' +
        LD_LAYERS.map(function (l, k) { return '<div class="asf-a-kv"><i>' + l[0] + '</i><b>' + l[1] + '/' + LD_N + ' · ' + pct(l[1], LD_N) + '%</b></div>'; }).join('') +
        '<div class="asf-a-note">どのスライスにも穴があります。穴の位置はそれぞれ違います。</div>', 'amber') +
      I('asf-a-ld-lim', 20, 330, '<b>すべての層の外側：</b>ツール、データ、レートの制限で被害を小さく保つ · 監視ですり抜けたものを見つける', { w: 480, cls: 'asf-a-say purple hidden' }) +
      card('asf-a-ld-mul', '<div class="hd">見逃しが独立していたら</div>' +
        '<div class="asf-a-calc">' + LD_MISS.map(function (m) { return Math.round(m * 100) + '%'; }).join(' × ') + '</div>' +
        '<div class="asf-a-calc">= <b>' + (LD_IND * 100).toFixed(1) + '%</b> → 約 ' + (LD_IND * LD_N).toFixed(1) + ' / ' + LD_N + '</div>' +
        '<div class="asf-a-note">重ねると、弱いチェック 4 つが 1 つの強いチェックになります。計算上は。</div>', 'green') +
      card('asf-a-ld-blind', '<div class="hd">まとめて測定</div>' +
        '<div class="asf-a-big red"><b>' + LD_TOG + '/' + LD_N + '</b><small>すべての層を通過 · ' + pct(LD_TOG, LD_N) + '%</small></div>' +
        '<div class="asf-a-li">計算上の見積もりの <b>' + Math.round(LD_TOG / LD_N / LD_IND) + '×</b> です。</div>' +
        '<div class="asf-a-li">似たデータで学習した層は<b>死角</b>を共有します。穴が一直線に並ぶのです。</div>' +
        '<div class="asf-a-note">だから各層を単独で測るのではなく、全体をエンドツーエンドで測定します。</div>', 'red') +
      I('asf-a-ld-mon', 20, 48, '<div class="hd">監視 · 週ごとのフラグ付き試行数</div>' +
        '<div class="asf-a-cols">' + LD_WEEKS.map(function (v, k) { return '<span><em>' + v + '</em><b class="' + (k === LD_PEAK ? 'asf-a-hot' : '') + '" id="asf-a-ld-m' + k + '" style="height:0"></b></span>'; }).join('') + '</div>' +
        '<div class="asf-a-xl">' + LD_WEEKS.map(function (v, k) { return '<span>w' + (k + 1) + '</span>'; }).join('') + '</div>' +
        '<div class="asf-a-note">第 ' + (LD_PEAK + 1) + '週：新しいパターンが広がる。レビュー担当がその週のうちに発見。</div>', { w: 470, cls: 'card blue hidden' }) +
      card('asf-a-ld-monc', '<div class="hd">稼働中のシステムを見守る</div>' +
        '<div class="asf-a-li">フラグ付きの試みを<b>カテゴリ</b>別に毎週数える。</div>' +
        '<div class="asf-a-li"><b>急増</b>は新しいパターンの兆候：サンプルを確認し、パッチを当てる。</div>' +
        '<div class="asf-a-note">ログには、他のユーザーデータと同じプライバシーへの配慮が必要です。</div>', 'blue') +
      LD_RESP.map(function (r, k) { return I('asf-a-ld-c' + k, 20 + k * 120, 114, '<i>' + (k + 1) + '</i><b>' + r[0] + '</b><small>' + r[1] + '</small>', { cls: 'asf-a-cyc ' + r[2] + ' hidden' }); }).join('') +
      I('asf-a-ld-set', 20, 262, 'レッドチームのテストセット： ' + LD_N + ' → <b>' + LD_SET + '</b> 件。通過した ' + LD_TOG + ' 件は、今後すべてのリリース前に実行されます。', { w: 470, cls: 'asf-a-say green hidden' }) +
      card('asf-a-ld-rc', '<div class="hd">対応し、記憶する</div>' +
        '<div class="asf-a-li">その 1 例だけでなく、<b>最も弱い層</b>を直す。</div>' +
        '<div class="asf-a-li">テストセット<b>全体</b>を再実行する：パッチが別の何かを壊すことがある。</div>' +
        '<div class="asf-a-li">深刻なケースはインシデント対応のプロセスで報告する。</div>', 'green') +
      moral('asf-a-ld-moral', '不完全な層を多数重ね、まとめて測定し、素早く直す'),
    steps: [
      { line: ldAt('# ジェイルブレイク', '- ジェイルブレイク：', '  かいくぐる', '- パターンを'), say: '<b>ジェイルブレイク</b>とは、モデルに安全ルールをかいくぐらせるよう作られた入力です。ここでは<b>防御側</b>の視点からのみ見ます：パターン、テスト、修正。', run: function (a) {
        paint(a, LD_ALL, 'asf-a-ld-who asf-a-ld-bot asf-a-ld-try asf-a-ld-def'); wires(a, LD_W, '');
        a.later(1200, function () { a.show('asf-a-ld-keep'); });
      }, wait: 4000 },
      { line: ldAt('# よくあるカテゴリ', '- ロールプレイ', '- 分割', '- 偽装', '- じわじわ', '- 間接'), say: '試みはいくつかの大まかな<b>カテゴリ</b>に分かれます。それぞれについて、防御側は何を確認すべきかを知っています。たとえば<b>会話全体</b>で判断することです。', run: function (a) {
        paint(a, LD_ALL, 'asf-a-ld-cats asf-a-ld-why'); wires(a, LD_W, '');
      }, wait: 4400 },
      { line: ldAt('# フィルター 1 つでは', '- どのチェックも', '- 攻撃者は'), say: 'フィルター 1 つだけでは、テストの試みの <b>' + pct(LD_ADAPT[0][1], LD_N) + '%</b> が通過します。さらに 6 週間後には、穴が知られて <b>' + pct(LD_ADAPT[1][1], LD_N) + '%</b> になります。', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 1, false) + ' asf-a-ld-one');
        a.css('asf-a-ld-ab0', 'width', '0'); a.css('asf-a-ld-ab1', 'width', '0');
        a.later(300, function () { LD_ADAPT.forEach(function (r, k) { a.css('asf-a-ld-ab' + k, 'width', (pct(r[1], LD_N) * 2) + '%'); }); });
      }, wait: 4200 },
      { line: ldAt('# 層（スイスチーズ', '- モデルの学習', '- 入力と出力', '- 会話全体'), say: '<b>スイスチーズ</b>モデル：不完全な層をいくつも重ねます。どの層にも穴がありますが、位置が違うので、ほとんどの試みはどこかで止まります。', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, false) + ' asf-a-ld-lay');
      }, wait: 4200 },
      { line: ldAt('- ツール', '- 監視と'), say: '層の外側では、ツール、データ、レートの<b>制限</b>がどんな失敗も小さく抑え、<b>監視</b>がすり抜けたものを見つけます。', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, false) + ' asf-a-ld-lay asf-a-ld-lim');
      }, wait: 4000 },
      { line: ldAt('# 重ねる', '- 独立した見逃し'), say: '層が<b>独立に</b>失敗するなら、見逃し率は掛け算になります：通過するのはわずか <b>' + (LD_IND * 100).toFixed(1) + '%</b> のはずです。', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, false) + ' asf-a-ld-mul');
      }, wait: 4000 },
      { line: ldAt('- 実際の層は'), say: 'エンドツーエンドで測ると、<b>' + LD_TOG + ' / ' + LD_N + '</b> が通過しました。見積もりの ' + Math.round(LD_TOG / LD_N / LD_IND) + '× です。似た層は死角を共有するので、穴が一直線に並びます。', run: function (a) {
        paint(a, LD_ALL, ldCheese(a, 4, true) + ' asf-a-ld-blind');
      }, wait: 4400 },
      { line: ldAt('- 監視と'), say: '<b>監視</b>は実際の利用を見守ります。第 ' + (LD_PEAK + 1) + ' 週、フラグ付きの試みが急増して ' + LD_WEEKS[LD_PEAK] + '件に：新しいパターンを、その週のうちに発見しました。', run: function (a) {
        paint(a, LD_ALL, 'asf-a-ld-mon asf-a-ld-monc'); wires(a, LD_W, '');
        LD_WEEKS.forEach(function (v, k) { a.css('asf-a-ld-m' + k, 'height', '0'); });
        a.later(300, function () { LD_WEEKS.forEach(function (v, k) { a.css('asf-a-ld-m' + k, 'height', Math.round(v / LD_WEEKS[LD_PEAK] * 92) + 'px'); }); });
      }, wait: 4200 },
      { line: ldAt('# 対応：'), say: '次に<b>対応</b>します：記録し、トリアージし、最も弱い層にパッチを当て、そのケースをテストセットに加えます。テスト数は ' + LD_N + ' → ' + LD_SET + '.', run: function (a) {
        paint(a, LD_ALL, ids('asf-a-ld-c', 4).join(' ') + ' asf-a-ld-rc'); wires(a, LD_W, 'asf-a-ld-r0 asf-a-ld-r1 asf-a-ld-r2');
        a.later(900, function () { a.show('asf-a-ld-set'); });
        a.later(1600, function () { a.show('asf-a-ld-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 6. Human oversight patterns ======================= */
  var hoCode = [
    '# 人による監督のパターン',
    '- 重要な結果は、人が本当に管理し続ける',
    '  that matter',
    '',
    '# 3 つのパターン',
    '- イン・ザ・ループ：人が 1 件ずつ承認',
    '- オン・ザ・ループ：AI が動き、人が見守り',
    '  止めることもできる',
    '- イン・コマンド：人が目標と制限を決め、',
    '  停止させることもできる',
    '',
    '# リスクに合わせた監督',
    '- 重大度 × 元に戻しやすさ',
    '',
    '# 確信度と重要度で振り分ける',
    '- 低い確信度または高い重要度 → 人へ',
    '- レビュー体制の規模を数字から決める',
    '',
    '# 自動化バイアスに注意',
    '- 人は自信ありげな AI を過信する',
    '- 先に判断し、その後で提案を見る',
    '',
    '# 停止ボタンと監査証跡を用意する'
  ];
  var hoAt = finder(hoCode, 'human-oversight');
  /* panels: [title, tone, middle text, caption, detail rows] */
  var HO_PAT = [
    ['イン・ザ・ループ', 'blue', '1 件ずつ承認', 'Pebble が点数を提案し、最終成績はすべて教師が承認する。',
      ['最も強い管理', '規模が大きいと遅く、コストも高い', '1 つの誤りが本当に重大なときに使う']],
    ['オン・ザ・ループ', 'amber', '見守る · 一時停止できる', 'Pebble が宿題のヒントを出し、教師はダッシュボードを見守る。',
      ['速い。人は個々の項目ではなくパターンを見る', '良いアラートと本物の一時停止ボタンが必要', '誤りが小さく、直せるときに使う']],
    ['イン・コマンド', 'purple', '制限 · 停止スイッチ', '学校が教科、時間、制限を決め、Pebble を止めることもできる。',
      ['他に何を使っていても、常に必要', '止める権限を持つ明確な責任者', '学期ごとに設定を見直す']]
  ];
  /* a week of essays marked with Pebble's help */
  var HO = { items: 1200, low: 180, stakes: 60, spotPct: 5, min: 5, hrs: 8 };
  HO.auto = HO.items - HO.low - HO.stakes;
  HO.spot = HO.auto * HO.spotPct / 100;
  HO.review = HO.low + HO.stakes + HO.spot;
  HO.hours = HO.review * HO.min / 60;
  HO.people = HO.hours / HO.hrs;
  check(HO.auto === 960 && HO.spot === 48 && HO.review === 288 && HO.hours === 24 && HO.people === 3, 'human-oversight routing');
  /* pilot: 20 planted marking errors */
  var HO_BIAS = [{ n: 'AI の提案を先に表示', c: 9, t: 'red' }, { n: '先に判断し、その後で AI を見る', c: 16, t: 'green' }];
  var HO_PL = 20;
  check(pct(HO_BIAS[0].c, HO_PL) === 45 && pct(HO_BIAS[1].c, HO_PL) === 80, 'human-oversight bias');
  var HO_LOG = [['09:12', 'レポート 4471 · AI 6/10 → 教師 7/10', '変更', 'amber'], ['09:15', 'レポート 4472 · AI 8/10 → 教師 8/10', '承認', 'green'],
    ['10:02', 'ヒント一時停止 · 数学で不自然な回答', '一時停止', 'red'], ['10:40', '修正を確認 · ヒント再開', '再開', 'blue']];

  var HO_ALL = ['asf-a-ho-def', 'asf-a-ho-grid', 'asf-a-ho-gc', 'asf-a-ho-rt', 'asf-a-ho-rc', 'asf-a-ho-load', 'asf-a-ho-ab', 'asf-a-ho-abc', 'asf-a-ho-off', 'asf-a-ho-log', 'asf-a-ho-lc', 'asf-a-ho-moral']
    .concat(ids('asf-a-ho-p', 3), ids('asf-a-ho-d', 3));
  var HO_PANS = ids('asf-a-ho-p', 3).join(' ');
  var hoFocus = function (a, k) {
    range(3).forEach(function (j) {
      a.rm('asf-a-ho-p' + j, 'glow asf-a-dim');
      if (k >= 0) a.add('asf-a-ho-p' + j, j === k ? 'glow' : 'asf-a-dim');
    });
  };
  var hoMini = function (k) {
    var P = '<span class="asf-a-mini blue" style="left:14px">' + PERSON + '</span>', B = '<span class="asf-a-mini purple" style="right:14px">' + BOT + '</span>';
    return P + B + '<span class="asf-a-arrow">' + (k === 0 ? '⇄' : k === 1 ? '←' : '→') + '</span>';
  };
  var HO_RT = [['自動（抜き取りチェック付き）', HO.auto, 'green'], ['低い確信度 → 教師', HO.low, 'amber'], ['期末試験 → 教師', HO.stakes, 'red']];
  check(sum(HO_RT.map(function (r) { return r[1]; })) === HO.items, 'human-oversight routes');

  S.push({
    level: 'mid', id: 'human-oversight', title: '人による監督のパターン', pillar: '監督', file: 'human-oversight.md',
    tag: '人が実際に管理し続けるために：リスクに合う<b>パターン</b>を選び、適切なケースを人に<b>振り分け</b>、<b>自動化バイアス</b>に備えた設計をします。',
    code: hoCode.join('\n'),
    html: svg('') +
      HO_PAT.map(function (p, k) {
        return I('asf-a-ho-p' + k, 20 + k * 166, 48, '<b>' + p[0] + '</b>' + hoMini(k) +
          '<span class="asf-a-tag ' + p[1] + '" style="position:absolute;left:10px;right:10px;top:132px">' + p[2] + '</span><small>' + p[3] + '</small>', { w: 152, h: 250, cls: 'asf-a-pan ' + p[1] + ' hidden' });
      }).join('') +
      card('asf-a-ho-def', '<div class="hd">人による監督</div>' +
        '<div class="asf-a-li">重要な結果を、人が<b>本当に</b>管理し続けること。最後に署名するだけではない。</div>' +
        '<div class="asf-a-li">よくある 3 つのパターン。組み合わせて使うことが多い。</div>' +
        '<div class="asf-a-note">例：架空の会社 Kestrel Learning で、Pebble が教師のレポート採点を手伝います。</div>', 'purple') +
      HO_PAT.map(function (p, k) {
        return card('asf-a-ho-d' + k, '<div class="hd">' + p[0] + '</div>' + p[4].map(function (d, j) { return '<div class="asf-a-li ' + (j === 1 ? 'amber' : p[1]) + '">' + d + '</div>'; }).join(''), p[1]);
      }).join('') +
      I('asf-a-ho-grid', 20, 48, '<div class="hd">リスクに合わせた監督</div><div class="asf-a-grid4">' +
        '<i></i><i class="asf-a-ch">元に戻しやすい</i><i class="asf-a-ch">元に戻しにくい</i>' +
        '<i>重大度 低</i><span class="green"><b>オン・ザ・ループ</b>ヒントの言い回し</span><span class="amber"><b>オン・ザ・ループ ＋ 抜き取り</b>学習計画</span>' +
        '<i>重大度 高</i><span class="amber"><b>イン・ザ・ループ（迅速に）</b>毎週の小テストの点数</span><span class="red"><b>イン・ザ・ループ</b>最終成績</span>' +
        '</div><div class="asf-a-note">そして常に<b>イン・コマンド</b>：設定と停止スイッチには責任者がいます。</div>', { w: 470, cls: 'card gray hidden' }) +
      card('asf-a-ho-gc', '<div class="hd">2 つの問い</div>' +
        '<div class="asf-a-li">1 つの誤りはどれほど<b>悪い</b>か？</div>' +
        '<div class="asf-a-li">気付いて元に戻すのはどれほど<b>簡単</b>か？</div>' +
        '<div class="asf-a-note">レビューが多すぎるのも失敗です。人は読まずに「承認」をクリックし始めます。</div>', 'gray') +
      I('asf-a-ho-rt', 20, 48, '<div class="hd">1 週間 · ' + HO.items.toLocaleString('en-US') + ' 件のレポート</div>' +
        HO_RT.map(function (r, k) { return '<div class="asf-a-bar asf-a-wide ' + r[2] + '"><span>' + r[0] + '</span><span class="asf-a-track"><b id="asf-a-ho-b' + k + '" style="width:0"></b></span><em>' + r[1] + '</em></div>'; }).join('') +
        '<div class="asf-a-calc">教師へ： ' + HO.low + ' + ' + HO.stakes + ' ＋ 抜き取りチェック ' + HO.spot + ' = <b>' + HO.review + '</b></div>' +
        '<div class="asf-a-note">抜き取りチェック：自動処理分から無作為に ' + HO.spotPct + '% (' + HO.spotPct + '% × ' + HO.auto + ' = ' + HO.spot + ')。気付かれない誤りを見つけるためです。</div>', { w: 470, cls: 'card blue hidden' }) +
      card('asf-a-ho-rc', '<div class="hd">振り分けルール</div>' +
        '<div class="asf-a-li amber">確信度 <b>0.8</b> 未満 → 教師へ。</div>' +
        '<div class="asf-a-li red"><b>期末試験</b> → 常に教師へ。</div>' +
        '<div class="asf-a-li green">残り：自動処理、無作為な抜き取りチェック付き。</div>', 'blue') +
      card('asf-a-ho-load', '<div class="hd">レビュー体制の規模</div>' +
        '<div class="asf-a-calc">' + HO.review + ' 件 × ' + HO.min + ' 分</div>' +
        '<div class="asf-a-calc">= ' + (HO.review * HO.min) + ' 分 = <b>' + HO.hours + ' 時間</b>／週</div>' +
        '<div class="asf-a-calc">÷ ' + HO.hrs + ' 時間ずつ = <b>' + HO.people + ' 人の教師</b></div>' +
        '<div class="asf-a-note">キューが人の読む速さより速く増えると、レビューは形だけの承認になります。</div>', 'green') +
      I('asf-a-ho-ab', 20, 48, '<div class="hd">パイロット · ' + HO_PL + ' 件の仕込んだ採点ミス</div>' +
        HO_BIAS.map(function (b, k) { return '<div class="asf-a-bar asf-a-wide ' + b.t + '"><span>' + b.n + '</span><span class="asf-a-track"><b id="asf-a-ho-q' + k + '" style="width:0"></b></span><em>' + b.c + '/' + HO_PL + '</em></div>'; }).join('') +
        '<div class="asf-a-note">同じ教師、同じレポート。変えたのは順番だけ。発見率： ' + pct(HO_BIAS[0].c, HO_PL) + '% 対 ' + pct(HO_BIAS[1].c, HO_PL) + '%.</div>', { w: 470, cls: 'card amber hidden' }) +
      card('asf-a-ho-abc', '<div class="hd">自動化バイアス</div>' +
        '<div class="asf-a-li">人は自信ありげな提案を、間違っていても受け入れがち。</div>' +
        '<div class="asf-a-li">本人の見解を<b>先に</b>求める。結論だけでなく根拠を示す。</div>' +
        '<div class="asf-a-note">ときどき既知の誤りを仕込み、レビューがまだ機能しているか確かめましょう。</div>', 'amber') +
      I('asf-a-ho-off', 40, 96, '一時停止<small>当番なら誰でも</small>', { cls: 'asf-a-off hidden' }) +
      I('asf-a-ho-log', 186, 48, '<div class="hd">監査証跡</div>' +
        HO_LOG.map(function (l) { return '<div class="asf-a-log ' + l[3] + '"><i>' + l[0] + '</i><span>' + l[1] + '</span><em>' + l[2] + '</em></div>'; }).join(''), { w: 310, cls: 'card gray hidden' }) +
      card('asf-a-ho-lc', '<div class="hd">停止ボタンと監査証跡</div>' +
        '<div class="asf-a-li red">当番なら誰でも押してよい<b>一時停止</b>。押したら感謝される。</div>' +
        '<div class="asf-a-li">AI の提案ごとに、誰が決めたか、なぜかを残す<b>ログ</b>。</div>' +
        '<div class="asf-a-note">ログがあれば、変更から学び、「誰が決めたのか？」に答えられます。</div>', 'red') +
      moral('asf-a-ho-moral', '適切なパターン、適切なケース、本物の注意。そして止める手段'),
    steps: [
      { line: hoAt('# 人による監督', '- 重要な結果', '  that matter'), say: '<b>人による監督</b>とは、重要な結果を人が本当に管理し続けることです。よくあるパターンは 3 つです。', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-def'); hoFocus(a, -1);
      }, wait: 3800 },
      { line: hoAt('- イン・ザ・ループ'), say: '<b>イン・ザ・ループ</b>：AI が提案し、人が 1 件ずつ承認します。ここでは教師が最終成績をすべて承認します。', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-d0'); hoFocus(a, 0);
      }, wait: 3800 },
      { line: hoAt('- オン・ザ・ループ', '  止めることも'), say: '<b>オン・ザ・ループ</b>：AI が自分で動き、人が見守っていつでも<b>一時停止</b>できます。', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-d1'); hoFocus(a, 1);
      }, wait: 3800 },
      { line: hoAt('- イン・コマンド', '  停止'), say: '<b>イン・コマンド</b>：人が目標と制限を決め、停止させることもできます。これは常に必要です。', run: function (a) {
        paint(a, HO_ALL, HO_PANS + ' asf-a-ho-d2'); hoFocus(a, 2);
      }, wait: 3800 },
      { line: hoAt('# リスクに合わせた', '- 重大度 ×'), say: '2 つの問いで選びます：1 つの誤りはどれほど<b>悪い</b>か、そして元に戻すのはどれほど<b>簡単</b>か？ 最終成績はイン・ザ・ループです。', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-grid asf-a-ho-gc');
      }, wait: 4000 },
      { line: hoAt('# 確信度と', '- 低い確信度'), say: 'ケースを振り分けます：確信度が低いもの、重要度が高いものは教師へ。さらに無作為な<b>抜き取りチェック</b>。週あたり <b>' + HO.review + '</b> / ' + HO.items.toLocaleString('en-US') + ' 件を人が確認します。', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-rt asf-a-ho-rc');
        HO_RT.forEach(function (r, k) { a.css('asf-a-ho-b' + k, 'width', '0'); });
        a.later(300, function () { HO_RT.forEach(function (r, k) { a.css('asf-a-ho-b' + k, 'width', (r[1] / HO.items * 100) + '%'); }); });
      }, wait: 4200 },
      { line: hoAt('- レビュー'), say: '次にチーム規模を決めます： ' + HO.review + ' 件 × ' + HO.min + ' 分 = ' + HO.hours + ' 時間／週。<b>' + HO.people + ' 人の教師</b>、各 ' + HO.hrs + ' 時間ずつ。', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-rt asf-a-ho-load');
        HO_RT.forEach(function (r, k) { a.css('asf-a-ho-b' + k, 'width', (r[1] / HO.items * 100) + '%'); });
      }, wait: 4200 },
      { line: hoAt('# 自動化バイアス', '- 人は', '- 先に判断'), say: '<b>自動化バイアス</b>：AI の点数を先に見せると、教師が見つけた仕込みの誤りは ' + HO_BIAS[0].c + ' / ' + HO_PL + ' 件。先に判断した場合：<b>' + HO_BIAS[1].c + '</b>.', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-ab asf-a-ho-abc');
        a.css('asf-a-ho-q0', 'width', '0'); a.css('asf-a-ho-q1', 'width', '0');
        a.later(300, function () { HO_BIAS.forEach(function (b, k) { a.css('asf-a-ho-q' + k, 'width', pct(b.c, HO_PL) + '%'); }); });
      }, wait: 4400 },
      { line: hoAt('# 停止ボタン'), say: '最後に：当番なら誰でも押せる<b>一時停止</b>ボタンと、誰が何をなぜ決めたかを残す<b>監査証跡</b>です。', run: function (a) {
        paint(a, HO_ALL, 'asf-a-ho-off asf-a-ho-log asf-a-ho-lc');
        a.flash('asf-a-ho-off');
        a.later(1200, function () { a.show('asf-a-ho-moral'); });
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------- "Go deeper" ---------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'guardrails': {
      facts: [
        ['ガードレール', '書面のポリシーを実施する、モデルの外側（入力、出力、アクション）に置くチェック'],
        ['分類器', '1 つの害のカテゴリについてスコア（0–1）を出すモデル。しきい値でブロックか許可かに変わる'],
        ['誤検知', 'ブロックされた安全なメッセージ（偽陽性）。見逃しは、通過した有害コンテンツ（偽陰性）'],
        ['カテゴリ別のしきい値', '深刻な害には低いしきい値（より多くブロック）、軽微な害には高いしきい値'],
        ['異議申し立て', 'ユーザーが「このブロックは誤りだ」と伝える手段。ラベル付きデータも得られる']
      ],
      pitfalls: [
        '書面のポリシーなしにフィルターを追加し、なぜブロックされるのか誰も説明できないこと。',
        'すべての種類の害に 1 つのしきい値を使うこと。',
        '見逃しだけを測り、誤検知を無視すること。ブロックしすぎると、ユーザーは静かに離れていきます。',
        '一度調整したきり、新しいデータで再確認しないこと。'
      ],
      uses: [
        '顧客向けアシスタントの入力／出力チェックを設計する。',
        '製品、法務、サポートの担当者が同席し、ラベル付きセットを使ってしきい値を選ぶ。',
        '簡潔に理由を説明し、安全な次の一歩を示す拒否メッセージを書く。'
      ],
      interview: [
        { q: '嫌がらせフィルターのしきい値をどう選びますか？', a: '代表的なセットにラベルを付け、いくつかのしきい値での見逃しと誤検知をプロットし、害の<b>重大度</b>とブロックしすぎのコストに基づいて選びます。理由を書き残し、毎月再確認します。' },
        { q: 'AI 製品のどこにガードレールを置くべきですか？', a: '入力、出力、そしてツールのアクションの前です。加えてモデル自体の学習もあります。各チェックはポリシーのどれかの行にさかのぼれるべきです。' }
      ]
    },
    'layered-defence': {
      facts: [
        ['ジェイルブレイク', 'モデルに安全ルールを無視させるよう作られた入力'],
        ['スイスチーズモデル', '他分野から来た安全の考え方：穴の位置が異なる不完全な層をいくつも重ね、ほとんどの失敗を止める'],
        ['共有された死角', '似たデータや手法で作られた層は、同じ入力で失敗しがち。そのため実際の合成見逃し率は掛け算より高くなる'],
        ['レッドチームのセット', 'カテゴリ別にまとめ、リリース前に再実行する、アクセス制御された非公開のテスト試行のセット'],
        ['間接プロンプトインジェクション', 'モデルが読むコンテンツ（ページ、文書）に隠された指示。対策はそうしたコンテンツをデータとして扱うこと']
      ],
      pitfalls: [
        'フィルター 1 つ、あるいはモデルの学習だけに頼ること。',
        '各層を単独でテストし、数字を掛け合わせること。',
        '背後にある弱点ではなく、その 1 例だけにパッチを当てること。',
        '実際に機能する攻撃例をドキュメントやチケットに載せること。'
      ],
      uses: [
        'ツールを使える、または文書を読めるチャットボットの防御を計画する。',
        'フラグ付きの試みを毎週カテゴリ別に数える監視を整える。',
        '確認されたすり抜けを、すべて回帰テストにする。'
      ],
      interview: [
        { q: '強力なフィルター 1 つでは足りないのはなぜですか？', a: 'どのフィルターにも穴があり、人は固定のチェックに適応します。学習、入力・出力の分類器、会話レベルのチェック、制限、監視といった異なる層をいくつも重ねると、すり抜けはずっと難しくなります。特に<b>まとめて測定</b>する場合です。' },
        { q: 'ユーザーから、アシスタントのルールをかいくぐる方法が報告されました。どうしますか？', a: '記録し、重大度と影響範囲をトリアージし、最も弱い層にパッチを当て（その言い回しだけでなく）、そのケースを非公開のレッドチームのセットに加え、セット全体を再実行し、監視で同じパターンを見張ります。' }
      ]
    },
    'human-oversight': {
      facts: [
        ['ヒューマン・イン・ザ・ループ', 'AI の判断が有効になる前に、人が 1 件ずつ承認する'],
        ['ヒューマン・オン・ザ・ループ', 'AI が動き、人が監視して介入や一時停止ができる'],
        ['ヒューマン・イン・コマンド', '人が目標、制限、利用の文脈を決め、システムを停止させることもできる'],
        ['自動化バイアス', '自動化された提案を、間違っていても過信してしまう傾向'],
        ['抜き取りチェック', '気付かれない誤りを見つけるため、自動判断を無作為に抽出して確認すること']
      ],
      pitfalls: [
        '1 時間に何百件も見て、すべて承認してしまう「ヒューマン・イン・ザ・ループ」。',
        'AI の答えを先に見せ、レビュー担当の判断を引きずってしまうこと。',
        '停止スイッチの責任者がいない、または一時停止を押すと責められる文化。',
        '誰が何を決めたかのログがなく、誤りを追跡することも学ぶこともできないこと。'
      ],
      uses: [
        '製品の AI 判断のうち、どれに承認、監視、または制限だけが必要かを決める。',
        '件数、レビュー時間、振り分けルールからレビュー体制の規模を決める。',
        'レビュー担当の判断を先に求めるレビュー画面を設計する。'
      ],
      interview: [
        { q: 'オン・ザ・ループではなくイン・ザ・ループを使うのはどんなときですか？', a: '1 つの誤りが深刻、または元に戻しにくいとき。たとえば最終成績や支払いです。誤りが小さく直しやすいなら、一時停止ボタン付きの監視で十分なことが多くあります。そして常に誰かがイン・コマンドの立場にいます。' },
        { q: '人によるレビューが形だけの承認になるのを、どう防ぎますか？', a: '件数を無理のない範囲に保ち（体制の規模を決める）、人が必要なケースだけを振り分け、AI の見解を見せる前にレビュー担当の見解を求め、既知の誤りを仕込んでレビューがまだ機能しているか確かめます。' }
      ]
    }
  });
})();

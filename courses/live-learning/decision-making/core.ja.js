/* Decision Making & Critical Thinking track — Foundations lessons (level 'core'):
 * cognitive biases, first-principles thinking, checking arguments.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes and
 * steps cannot drift apart). People are simple schematic SVG figures (managers wear a tie).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (dm1-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="dm1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="dm1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="dm1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm1-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm1-mo dm1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm1-mo dm1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm1-mo dm1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'dm1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'dm1-hap dm1-sad'); if (m) a.add(id, 'dm1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'dm1-bub dm1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* a horizontal bar row: label | track | value (value text set by the step) */
  var bar = function (id, label, cls) {
    return '<div class="dm1-bar ' + cls + '" id="' + id + '"><span>' + label + '</span><div class="dm1-bt"><i class="dm1-bf" id="' + id + '-f"></i></div><b id="' + id + '-v">–</b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', val); };

  var S = [];

  /* ======================= 1. Cognitive Biases ======================= */
  var cbCode = [
    '# 2 つの思考モード（Kahneman）',
    'System 1：速い・自動的・直感的',
    'System 2：遅い・努力が要る・熟慮的',
    '（System 1 が 1 日の大半を担い、たいていは正しい）',
    'バイアス = 予測できる形で誤作動する思考の近道',
    '',
    '# アンカリング',
    '- 最初に見た数字が見積もりを引っ張る',
    '- 対策：見る前に自分の見積もりを出す',
    '',
    '# 確証バイアス',
    '- 自分に同意する証拠ばかりに目が向く',
    '- 対策：「何が分かれば自分の誤りを証明できるか？」と問う',
    '',
    '# 利用可能性',
    '- 鮮明で最近の出来事ほど起こりやすく感じる',
    '- 対策：基準率（実際に起きる頻度）を確認する',
    '',
    '# スピードを落とすべきとき',
    '- 大きい、コストが高い、取り消しにくい選択',
    '- バイアスの名前を声に出して言う',
    '- チェックリストやセカンドオピニオンを使う',
    '（バイアスを知るだけでは不十分。チェックを組み込む）'
  ];
  var cbAt = finder(cbCode, 'cognitive-biases');

  /* anchoring: same task, two teams see a different first number (illustrative data, days) */
  var ANCHOR = { lowSeen: 10, highSeen: 60, lowEst: 18, highEst: 41, actual: 28, scale: 60 };
  var ANCHOR_GAP = ANCHOR.highEst - ANCHOR.lowEst;
  if (ANCHOR_GAP !== 23 || !(ANCHOR.lowEst < ANCHOR.actual && ANCHOR.actual < ANCHOR.highEst) ||
      ANCHOR.lowSeen > ANCHOR.lowEst || ANCHOR.highSeen < ANCHOR.highEst) throw new Error('cognitive-biases: anchor data');
  var apct = function (v) { return Math.round(v / ANCHOR.scale * 100); };

  /* confirmation: evidence about a vendor; [kind, text] (for = agrees with the hunch) */
  var EVID = [['for', '見事なデモ'], ['for', '親切な営業チーム'], ['for', '自社サイト上の 5★ レビュー'],
    ['against', '締め切りを 2 回守れなかった'], ['against', '価格が 20% 高い'], ['against', 'セキュリティ審査に不合格']];
  var nFor = EVID.filter(function (e) { return e[0] === 'for'; }).length, nAg = EVID.length - nFor;
  if (nFor !== 3 || nAg !== 3) throw new Error('cognitive-biases: evidence data');

  /* availability: how likely is the next release to break the site? */
  var AV = { feels: 30, outages: 1, releases: 200, scale: 40 };
  var AV_RATE = AV.outages / AV.releases * 100;
  if (AV_RATE !== 0.5 || AV.feels / AV_RATE !== 60) throw new Error('cognitive-biases: base-rate data');
  var avpct = function (v) { return Math.max(1.5, v / AV.scale * 100); };

  var cbThink = function (a, tag, html) { talk(a, 'dm1-cb-th', '<i class="dm1-btag">' + tag + '</i>' + html); a.show('dm1-cb-d1 dm1-cb-d2'); };
  var cbRow = function (a, k) { a.rm('dm1-cb-r' + k, 'dm1-wait'); a.add('dm1-cb-r' + k, 'dm1-on'); a.flash('dm1-cb-r' + k); };
  var cbFix = function (a, k) { a.rm('dm1-cb-f' + k, 'dm1-off'); a.rm('dm1-cb-r' + k, 'dm1-on'); };
  var ROWS = [
    ['アンカリング', '最初の数字に引っ張られる', '✓ 見る前に見積もる', 'blue'],
    ['確証', '同意する情報ばかり見る', '✓ 何が自分の誤りを示すかを問う', 'purple'],
    ['利用可能性', '鮮明 = よくあることに感じる', '✓ 基準率を確認する', 'amber']
  ];
  S.push({
    level: 'core', id: 'cognitive-biases', title: '認知バイアス', pillar: '思考', file: 'cognitive-biases.md',
    tag: '速い思考はたいてい正しいものの、ところどころで<b>予測できる形で間違えます</b>。アンカリング、確証、利用可能性と、それぞれの対策を学びます。',
    code: cbCode.join('\n'),
    html:
      /* System 1 / System 2 */
      I('dm1-cb-s1', 20, 50, '<b>System 1 · 速い</b><small>自動的 · 直感的</small><span>楽に、常に働いている。</span><i>例：2 + 2、表情を読む</i>',
        { w: 215, cls: 'card dm1-sys amber hidden' }) +
      I('dm1-cb-s2', 245, 50, '<b>System 2 · 遅い</b><small>熟慮的 · 努力が要る</small><span>慎重だが、すぐ疲れる。</span><i>例：17 × 24、ローンの比較</i>',
        { w: 215, cls: 'card dm1-sys blue hidden' }) +
      I('dm1-cb-tg', 20, 182, 'たいてい正しい · ときに予測どおりに間違える', { cls: 'dm1-tag amber hidden' }) +
      /* anchoring */
      I('dm1-cb-an', 20, 46, '<div class="hd">同じタスク、違う最初の数字</div>' +
        bar('dm1-cb-a0', 'チーム A · 最初に見た数字「' + ANCHOR.lowSeen + ' 日」', 'blue') +
        bar('dm1-cb-a1', 'チーム B · 最初に見た数字「' + ANCHOR.highSeen + ' 日」', 'amber') +
        bar('dm1-cb-a2', '実際にかかった時間', 'green') +
        '<div class="dm1-note" id="dm1-cb-an-n">平均見積もり · 説明用の数値</div>',
        { w: 440, cls: 'card blue hidden' }) +
      /* confirmation */
      EVID.map(function (e, k) {
        return I('dm1-cb-e' + k, 20 + (k % 3) * 150, 46 + Math.floor(k / 3) * 60,
          '<i id="dm1-cb-e' + k + '-k">' + (e[0] === 'for' ? '同意' : '未確認') + '</i><span id="dm1-cb-e' + k + '-t">' + (e[0] === 'for' ? e[1] : '?') + '</span>',
          { w: 140, h: 50, cls: 'dm1-ev ' + (e[0] === 'for' ? 'green' : 'gray dm1-face') + ' hidden' });
      }).join('') +
      I('dm1-cb-tally', 20, 170, '', { cls: 'dm1-tag green hidden' }) +
      /* availability */
      I('dm1-cb-av', 20, 46, '<div class="hd">次のリリースでサイトは壊れるか？</div>' +
        bar('dm1-cb-v0', '体感（先週の後）', 'red') +
        bar('dm1-cb-v1', 'データ： ' + AV.outages + ' 回 / ' + AV.releases + ' リリース', 'green') +
        '<div class="dm1-note" id="dm1-cb-av-n">&nbsp;</div>',
        { w: 440, cls: 'card amber hidden' }) +
      /* when to slow down */
      I('dm1-cb-ck', 20, 46, '<div class="hd">System 2 に切り替えるのは…</div>' +
        '<div class="dm1-ck blue"><i>1</i>選択が大きい、高くつく、または取り消しにくいとき</div>' +
        '<div class="dm1-ck purple"><i>2</i>バイアスの名前を声に出して言えるとき</div>' +
        '<div class="dm1-ck green"><i>3</i>チェックリストやセカンドオピニオンが手軽に使えるとき</div>',
        { w: 440, cls: 'card blue hidden' }) +
      /* Asha + her thoughts */
      fig('dm1-cb-asha', 210, 296, 'Asha', 'チームリーダー · ShopCo', 'purple hidden') +
      I('dm1-cb-th', 40, 222, '', { w: 380, cls: 'dm1-bub dm1-th purple hidden' }) +
      I('dm1-cb-d1', 252, 274, '', { w: 11, h: 11, cls: 'dm1-dot purple hidden' }) +
      I('dm1-cb-d2', 246, 288, '', { w: 7, h: 7, cls: 'dm1-dot purple hidden' }) +
      /* tracker */
      I('dm1-cb-trk', 490, 46, '<div class="hd">バイアス・トラッカー</div>' + ROWS.map(function (r, k) {
        return '<div class="dm1-tr ' + r[3] + ' dm1-wait" id="dm1-cb-r' + k + '"><b>' + r[0] + '</b><small>' + r[1] + '</small>' +
          '<em class="dm1-off" id="dm1-cb-f' + k + '">' + r[2] + '</em></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      moral('dm1-cb-moral', '小さなことは速い思考に任せ、大事なときは立ち止まって確認する'),
    steps: [
      { line: cbAt('# 2 つの思考', 'System 1：速い', 'System 2：遅い'), say: '心理学者の Daniel <b>Kahneman</b> は 2 つのモードを説明しています。<b>System 1</b> は速く自動的、<b>System 2</b> は遅く熟慮的です。', run: function (a) {
        a.show('dm1-cb-asha dm1-cb-s1'); a.later(500, function () { a.show('dm1-cb-s2'); });
      }, wait: 3400 },
      { line: cbAt('（System 1 が', 'バイアス = '), say: 'System 1 がほとんどの仕事をこなし、たいていは正しく判断します。その近道が<b>予測できる</b>形で誤作動するのが<b>バイアス</b>です。', run: function (a) {
        a.add('dm1-cb-s1', 'glow'); a.show('dm1-cb-tg dm1-cb-trk'); a.flash('dm1-cb-tg');
      }, wait: 3400 },
      { line: cbAt('# アンカリング', '- 最初に見た数字'), say: '2 つのチームが<b>同じ</b>タスクを見積もります。一方は最初に「10 日」、もう一方は「60 日」と聞きます。見積もりは 23 日も離れました。', run: function (a) {
        a.hide('dm1-cb-s1 dm1-cb-s2 dm1-cb-tg'); a.rm('dm1-cb-s1', 'glow');
        a.show('dm1-cb-an'); cbRow(a, 0);
        fill(a, 'dm1-cb-a0', apct(ANCHOR.lowEst), ANCHOR.lowEst + ' 日');
        a.later(500, function () { fill(a, 'dm1-cb-a1', apct(ANCHOR.highEst), ANCHOR.highEst + ' 日'); });
        a.later(900, function () { a.set('dm1-cb-an-n', '同じタスク · 見積もりの差 <b>' + ANCHOR_GAP + ' 日</b>'); });
        cbThink(a, 'Asha の考え', '誰かが ' + ANCHOR.lowSeen + ' 日と言っていた…じゃあ 15 日くらい？');
      }, wait: 3800 },
      { line: cbAt('- 対策：見る前に自分の見積もり'), say: '実際には <b>' + ANCHOR.actual + ' 日</b>かかりました。対策：誰かの数字を聞く前に、（過去の実績から）<b>自分自身の</b>見積もりを書き出しましょう。', run: function (a) {
        fill(a, 'dm1-cb-a2', apct(ANCHOR.actual), ANCHOR.actual + ' 日'); a.flash('dm1-cb-a2');
        cbFix(a, 0);
        cbThink(a, '見る前の Asha', '似た仕事は 25–30 日かかった。それが私の見積もり。');
      }, wait: 3600 },
      { line: cbAt('# 確証', '- 自分に同意する証拠'), say: 'Asha は VendorCo が気に入っています。自分に<b>同意する</b>点はすべて読みますが、残りは一度もめくりません。', run: function (a) {
        a.hide('dm1-cb-an'); cbRow(a, 1);
        a.show('dm1-cb-e0 dm1-cb-e1 dm1-cb-e2');
        a.later(500, function () { a.show('dm1-cb-e3 dm1-cb-e4 dm1-cb-e5'); });
        a.show('dm1-cb-tally'); a.text('dm1-cb-tally', '確認済み：賛成 ' + nFor + ' 件 · 反対 0 件'); tone(a, 'dm1-cb-tally', 'green');
        cbThink(a, 'Asha の考え', 'VendorCo が明らかに最善の選択だ。'); mood(a, 'dm1-cb-asha', 'hap');
      }, wait: 3600 },
      { line: cbAt('- 対策：「何が分かれば'), say: '対策：「<b>何が分かれば自分の誤りを証明できるか？</b>」と問い、意図的にそれを探します。すると反対側が見えてきます。', run: function (a) {
        EVID.forEach(function (e, k) {
          if (e[0] !== 'against') return;
          a.later(300 * (k - nFor), function () {
            a.rm('dm1-cb-e' + k, 'dm1-face'); tone(a, 'dm1-cb-e' + k, 'red');
            a.text('dm1-cb-e' + k + '-k', '反対'); a.text('dm1-cb-e' + k + '-t', e[1]); a.flash('dm1-cb-e' + k);
          });
        });
        a.text('dm1-cb-tally', '確認済み：賛成 ' + nFor + ' 件 · 反対 ' + nAg + ' 件'); tone(a, 'dm1-cb-tally', 'amber');
        cbFix(a, 1); mood(a, 'dm1-cb-asha', null);
        cbThink(a, 'Asha の問い', '何が分かれば私の誤りを証明できる？');
      }, wait: 3800 },
      { line: cbAt('# 利用可能性', '- 鮮明で最近の'), say: '先週、リリースでサイトが壊れました。その記憶が<b>鮮明</b>なので、次の障害が 30% の確率で起きそうに感じます。', run: function (a) {
        a.hide('dm1-cb-e0 dm1-cb-e1 dm1-cb-e2 dm1-cb-e3 dm1-cb-e4 dm1-cb-e5 dm1-cb-tally');
        a.show('dm1-cb-av'); cbRow(a, 2);
        fill(a, 'dm1-cb-v0', avpct(AV.feels), '≈' + AV.feels + '%');
        cbThink(a, 'Asha の気持ち', '先週はひどかった。また起きるに違いない！'); mood(a, 'dm1-cb-asha', 'sad');
      }, wait: 3600 },
      { line: cbAt('- 対策：基準率'), say: '対策：<b>基準率</b>を確認します。ログでは障害 ' + AV.outages + ' 回 / リリース ' + AV.releases + ' 回：<b>' + AV_RATE + '%</b> で、体感の 60 分の 1 です。', run: function (a) {
        fill(a, 'dm1-cb-v1', avpct(AV_RATE), AV_RATE + '%'); a.flash('dm1-cb-v1');
        a.set('dm1-cb-av-n', AV.outages + ' ÷ ' + AV.releases + ' = <b>' + AV_RATE + '%</b> · 体感は ' + (AV.feels / AV_RATE) + '倍も過大');
        cbFix(a, 2); mood(a, 'dm1-cb-asha', null);
        cbThink(a, 'Asha の確認', '基準率 ' + AV_RATE + '%。ロールバック計画を用意してリリースしよう。');
      }, wait: 3800 },
      { line: cbAt('# スピードを落とすべきとき', '- 大きい、コストが高い', '- バイアスの名前', '- チェックリスト', '（バイアスを知る'), say: 'バイアスはオフにできません。<b>大きな</b>選択や取り消しにくい選択では、スピードを落とし、<b>チェック</b>を組み込みましょう。', run: function (a) {
        a.hide('dm1-cb-av'); a.show('dm1-cb-ck'); a.flash('dm1-cb-ck');
        mood(a, 'dm1-cb-asha', 'hap');
        cbThink(a, 'Asha の決断', '大きな選択？ なら System 2 と、セカンドオピニオンを。');
        a.show('dm1-cb-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. First-Principles Thinking ======================= */
  var fpCode = [
    '# 2 つの推論方法',
    '- 類推：よくあるやり方をまねる',
    '- 第一原理：問題を基本的な事実まで分解する',
    '  そこから解決策を組み立て直す',
    '',
    '# ステップ 1：解決策ではなくゴールを書く',
    '✗「もっと広いオフィスが必要」',
    '✓「チームがうまく働き、会議できる」',
    '',
    '# ステップ 2：前提を書き出す',
    '- 全員が毎日出社する？',
    '- 1 人 1 席が必要？',
    '- 机が足りない？',
    '',
    '# ステップ 3：事実に届くまで「なぜ？」と問う',
    '- データを確認する（意見ではなく）',
    '- 本当のことだけを残す',
    '',
    '# ステップ 4：事実から組み立て直す',
    '- ゴールを満たす選択肢を挙げる',
    '- コストと効果を比べる',
    '',
    '# 使いどころ',
    '- 大きい、行き詰まった、高コストな問題',
    '- 小さな選択すべてには使わない：時間がかかる'
  ];
  var fpAt = finder(fpCode, 'first-principles');

  /* desk use: people in the office each weekday (badge log), team size and desks */
  var DAYS = ['月', '火', '水', '木', '金'];
  var INOFF = [20, 30, 22, 16, 7];
  var TEAM = 40, DESKS = 32, ROOM = 12, CH = 84;
  var inSum = INOFF.reduce(function (s, v) { return s + v; }, 0);
  var AVG = inSum / INOFF.length, PEAK = Math.max.apply(null, INOFF), PEAK_DAY = INOFF.indexOf(PEAK);
  if (inSum !== 95 || AVG !== 19 || PEAK !== 30 || PEAK_DAY !== 1 || PEAK > DESKS || PEAK <= ROOM) throw new Error('first-principles: desk data');
  var vh = function (v) { return Math.round(v / TEAM * CH); };
  /* options, yen per year */
  var BIG_OFFICE = 6000000, HALL_DAY = 20000, WEEKS = 50, HALL = HALL_DAY * WEEKS;
  if (HALL !== 1000000 || BIG_OFFICE / HALL !== 6) throw new Error('first-principles: cost data');
  var comma = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return '¥' + (v / 1000000).toFixed(1) + 'M'; };

  var ASSUME = ['全員が毎日出社する？', '1 人 1 席が必要？', '机が足りない？'];
  var FACTS = ['平均 ' + AVG + ' / ' + TEAM + ' 人が出社', '最も多い日： ' + PEAK + ' 人、 ' + DESKS + ' 席', '火曜の会議： ' + PEAK + ' 人、会議室の定員 ' + ROOM];
  var fpAss = function (a, k) { a.text('dm1-fp-a' + k + '-i', '✗'); a.add('dm1-fp-a' + k, 'dm1-x'); tone(a, 'dm1-fp-a' + k, 'red'); };
  S.push({
    level: 'core', id: 'first-principles', title: '第一原理思考', pillar: '思考', file: 'first-principles.md',
    tag: '「いつものやり方」をまねる代わりに、問題を<b>事実</b>まで分解し、そこから解決策を組み立て直します。',
    code: fpCode.join('\n'),
    html:
      /* pipeline */
      I('dm1-fp-p0', 20, 60, '<b>問題</b><small>人が口にするままの形</small>', { w: 124, cls: 'dm1-step amber hidden' }) +
      I('dm1-fp-p1', 178, 60, '<b>基本的な事実</b><small>確かめられる事実</small>', { w: 124, cls: 'dm1-step blue hidden' }) +
      I('dm1-fp-p2', 336, 60, '<b>新しい解決策</b><small>事実から組み立て直す</small>', { w: 124, cls: 'dm1-step green hidden' }) +
      svg(wire('dm1-fp-w0', 'M146 84 L174 84') + wire('dm1-fp-w1', 'M304 84 L332 84')) +
      I('dm1-fp-an', 20, 160, '✗ 類推：「他社が移転したから、うちも」', { cls: 'dm1-tag red hidden' }) +
      /* desk-use chart */
      I('dm1-fp-ch', 20, 46, '<div class="hd">オフィスにいる人数 (チーム全体 ' + TEAM + ')</div>' +
        '<div class="dm1-vc">' +
        '<span class="dm1-vy" style="bottom:' + (CH - 6) + 'px">' + TEAM + '</span><span class="dm1-vy" style="bottom:-5px">0</span>' +
        '<div class="dm1-vl hidden" id="dm1-fp-dl" style="bottom:' + vh(DESKS) + 'px"><span>' + DESKS + ' 席</span></div>' +
        INOFF.map(function (v, k) { return '<div class="dm1-vb blue" id="dm1-fp-b' + k + '" style="left:' + (14 + k * 72) + 'px"><b>' + v + '</b></div>'; }).join('') +
        '</div><div class="dm1-vx">' + DAYS.map(function (d, k) { return '<i style="left:' + (14 + k * 72) + 'px">' + d + '</i>'; }).join('') + '</div>',
        { w: 440, cls: 'card blue hidden' }) +
      /* options */
      I('dm1-fp-op', 20, 46, '<div class="hd">ゴールを満たす選択肢（年間）</div>' +
        '<div class="dm1-ck red" id="dm1-fp-o0"><i>A</i>もっと広いオフィス · +' + yen(BIG_OFFICE) + '</div>' +
        '<div class="dm1-ck green" id="dm1-fp-o1"><i>B</i>火曜日にホールを借りる · ' + yen(HALL) + '</div>' +
        '<div class="dm1-ck green" id="dm1-fp-o2"><i>C</i>今のまま席を共有 · ¥0</div>' +
        '<div class="dm1-note" id="dm1-fp-op-n">&nbsp;</div>',
        { w: 440, cls: 'card green hidden' }) +
      /* people */
      fig('dm1-fp-ken', 60, 296, 'Ken', '総務担当', 'amber dm1-mgr hidden') +
      fig('dm1-fp-you', 390, 296, 'あなた', 'チームリーダー', 'blue hidden') +
      bub('dm1-fp-bk', 38, 230, 200, 'bl', 'amber') +
      bub('dm1-fp-by', 248, 230, 210, 'br', 'blue') +
      /* worksheet */
      I('dm1-fp-ws', 490, 46, '<div class="hd">ワークシート</div>' +
        '<div class="dm1-sub">1 · ゴール</div>' +
        '<div class="dm1-ws gray" id="dm1-fp-g"><i id="dm1-fp-g-i">?</i><span id="dm1-fp-g-t">…</span></div>' +
        '<div class="dm1-sub">2 · 前提</div>' +
        ASSUME.map(function (s, k) { return '<div class="dm1-ws amber hidden" id="dm1-fp-a' + k + '"><i id="dm1-fp-a' + k + '-i">?</i><span>' + s + '</span></div>'; }).join('') +
        '<div class="dm1-sub">3 · 事実</div>' +
        FACTS.map(function (s, k) { return '<div class="dm1-ws blue hidden" id="dm1-fp-f' + k + '"><i>•</i><span>' + s + '</span></div>'; }).join('') +
        '<div class="dm1-sub">4 · 組み立て直し</div>' +
        '<div class="dm1-ws green hidden" id="dm1-fp-r"><i>✓</i><span>オフィスはそのまま、火曜日はホール</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      moral('dm1-fp-moral', '前提を疑い、本当のことから組み立てる'),
    steps: [
      { line: fpAt('# 2 つの推論方法', '- 類推'), say: 'Ken は、オフィスが満員だと言います。「成長している会社は移転するものだ。<b>もっと広いオフィス</b>が必要だ」。これは<b>類推</b>による推論です。', run: function (a) {
        a.show('dm1-fp-ken dm1-fp-you');
        talk(a, 'dm1-fp-bk', '成長企業は移転するものだ。もっと広いオフィスが必要だ！');
        a.later(600, function () { a.show('dm1-fp-an'); });
      }, wait: 3600 },
      { line: fpAt('- 第一原理：', '  そこから解決策を'), say: '<b>第一原理</b>とは、問題を基本的な事実まで分解し、そこから解決策を組み立て直すことです。', run: function (a) {
        a.show('dm1-fp-p0'); a.later(300, function () { a.draw('dm1-fp-w0'); a.show('dm1-fp-p1'); });
        a.later(700, function () { a.draw('dm1-fp-w1'); a.show('dm1-fp-p2'); });
        a.show('dm1-fp-ws');
      }, wait: 3400 },
      { line: fpAt('# ステップ 1', '✗「もっと広い', '✓「チームが'), say: 'ステップ 1：解決策ではなく<b>ゴール</b>を書きます。「もっと広いオフィス」は解決策で、ゴールはチームが<b>うまく働き、会議できる</b>ことです。', run: function (a) {
        a.hide('dm1-fp-an dm1-fp-bk'); a.add('dm1-fp-p0', 'glow');
        talk(a, 'dm1-fp-by', 'そもそもオフィスに何をしてほしいんだろう？');
        a.text('dm1-fp-g-i', '✓'); a.set('dm1-fp-g-t', 'チームがうまく働き、会議できる'); tone(a, 'dm1-fp-g', 'green');
      }, wait: 3600 },
      { line: fpAt('# ステップ 2', '- 全員が', '- 1 人 1 席', '- 机が足りない'), say: 'ステップ 2：「もっと広いオフィスが必要」の中に隠れている<b>前提</b>を書き出します。', run: function (a) {
        a.hide('dm1-fp-bk dm1-fp-by');
        ASSUME.forEach(function (s, k) { a.later(300 * k, function () { a.show('dm1-fp-a' + k); a.flash('dm1-fp-a' + k); }); });
      }, wait: 3200 },
      { line: fpAt('# ステップ 3', '- データを確認'), say: 'ステップ 3：「なぜ？」と問い、意見ではなく<b>データ</b>を確認します。入館ログを見ると、毎日実際に誰が来ているかが分かります。', run: function (a) {
        a.rm('dm1-fp-p0', 'glow'); a.add('dm1-fp-p1', 'glow');
        a.hide('dm1-fp-p0 dm1-fp-p1 dm1-fp-p2 dm1-fp-w0 dm1-fp-w1'); a.rm('dm1-fp-w0 dm1-fp-w1', 'drawn');
        a.show('dm1-fp-ch');
        INOFF.forEach(function (v, k) { a.later(150 * k, function () { a.css('dm1-fp-b' + k, 'height', vh(v) + 'px'); }); });
        a.later(900, function () { a.show('dm1-fp-dl'); });
      }, wait: 3600 },
      { line: fpAt('- 本当のことだけを残す', '- 全員が', '- 1 人 1 席', '- 机が足りない'), say: '平均でわずか <b>' + AVG + ' / ' + TEAM + '</b> 人しか出社していません。最も多い日の人数（' + PEAK + '）も ' + DESKS + ' 席に収まります。3 つの前提はすべて誤りです。', run: function (a) {
        a.add('dm1-fp-b' + PEAK_DAY, 'dm1-pk'); tone(a, 'dm1-fp-b' + PEAK_DAY, 'amber');
        a.show('dm1-fp-f0 dm1-fp-f1');
        ASSUME.forEach(function (s, k) { a.later(250 * k, function () { fpAss(a, k); }); });
      }, wait: 3800 },
      { line: fpAt('# ステップ 3', '✓「チームが'), say: 'では、何が「満員」に感じさせるのでしょう？ さらに「なぜ」を問うと、<b>火曜日</b>にはチーム全員が集まるのに、最大の会議室の定員はわずか ' + ROOM + ' 人です。', run: function (a) {
        talk(a, 'dm1-fp-by', '具体的に、いつ満員だと感じますか？');
        a.later(600, function () { talk(a, 'dm1-fp-bk', '火曜日です！ ' + PEAK + ' 人集まるのに、大会議室の定員は ' + ROOM + ' 人です。'); });
        a.show('dm1-fp-f2'); a.flash('dm1-fp-f2'); a.flash('dm1-fp-b' + PEAK_DAY);
      }, wait: 3800 },
      { line: fpAt('# ステップ 4', '- ゴールを満たす選択肢', '- コストと効果'), say: 'ステップ 4：<b>組み立て直し</b>ます。ゴールを満たす選択肢を挙げ、コストを比べます。火曜日のホールは、広いオフィスの 6 分の 1 のコストです。', run: function (a) {
        a.hide('dm1-fp-ch dm1-fp-bk dm1-fp-by');
        a.show('dm1-fp-op');
        a.later(500, function () { a.set('dm1-fp-op-n', 'B: ¥' + comma(HALL_DAY) + ' × ' + WEEKS + ' 週 = <b>' + yen(HALL) + '</b> · A は ' + (BIG_OFFICE / HALL) + '倍のコスト'); });
        a.show('dm1-fp-r'); a.flash('dm1-fp-r'); mood(a, 'dm1-fp-ken', 'hap'); mood(a, 'dm1-fp-you', 'hap');
      }, wait: 4000 },
      { line: fpAt('# 使いどころ', '- 大きい、行き詰まった', '- 小さな選択すべて'), say: '<b>大きい、行き詰まった、高コストな</b>問題に使いましょう。時間がかかるので、小さな選択をすべてゼロから組み立て直す必要はありません。', run: function (a) {
        talk(a, 'dm1-fp-bk', 'まず 1 か月ホールを試して、それから確認しよう。');
        a.show('dm1-fp-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Checking Arguments ======================= */
  var caCode = [
    '# 議論の構成要素',
    '主張：信じるよう求められていること',
    '証拠：そのために示される事実',
    '推論：なぜその証拠が主張を支えるのか',
    '',
    '# 証拠を確かめる',
    '- 関係があるか、十分か？',
    '- ベースラインと比べる',
    '- 相関は因果ではない',
    '',
    '# よくある誤謬',
    '- 人身攻撃（ad hominem）：人を攻撃する',
    '- わら人形論法：弱めた主張を攻撃する',
    '- 誤った二分法：選択肢を 2 つだけ示す',
    '- 多数派への訴え：「みんなやっている」',
    '- 早まった一般化：1 つの話 → ルール',
    '',
    '# 公正に議論する',
    '- スティールマン：まず相手の最良の主張を言い直す',
    '- 考えを批判し、人は攻撃しない',
    '- 問う：どんな証拠があれば考えを変えるか？'
  ];
  var caAt = finder(caCode, 'checking-arguments');

  /* sales growth this quarter (%): the branch that switched tools vs the branches that did not */
  var GROW = { switched: 12, others: 10, scale: 15 };
  var LIFT = GROW.switched - GROW.others;
  if (LIFT !== 2 || GROW.others <= 0) throw new Error('checking-arguments: growth data');
  /* the fair test: a trial with a clear success bar */
  var TRIAL = { weeks: 4, teams: 2, target: 20 };
  if (TRIAL.weeks * TRIAL.teams !== 8) throw new Error('checking-arguments: trial data');

  var FALL = [['人身攻撃', '人を攻撃する'], ['わら人形論法', '弱めた主張を攻撃する'], ['誤った二分法', '選択肢が 2 つだけ'],
    ['多数派への訴え', '「みんなやっている」'], ['早まった一般化', '1 つの話 → ルール']];
  var caSpot = function (a, k) { a.show('dm1-ca-l' + k); a.flash('dm1-ca-l' + k); };
  var stamp = function (a, txt) { a.text('dm1-ca-st', txt); a.show('dm1-ca-st'); };
  var quiet = function (a) { a.hide('dm1-ca-bm dm1-ca-bl dm1-ca-br'); };
  S.push({
    level: 'core', id: 'checking-arguments', title: '議論の検証', pillar: 'クリティカルシンキング', file: 'checking-arguments.md',
    tag: '議論を<b>主張・証拠・推論</b>に分け、証拠を検証し、よくある誤謬を見抜きます。',
    code: caCode.join('\n'),
    html:
      /* evidence chart */
      I('dm1-ca-ev', 20, 46, '<div class="hd">今四半期の売上成長</div>' +
        bar('dm1-ca-g0', 'B 支店（ツールを切り替え）', 'purple') +
        bar('dm1-ca-g1', '他の支店（切り替えなし）', 'gray') +
        '<div class="dm1-note" id="dm1-ca-ev-n">&nbsp;</div>',
        { w: 440, cls: 'card purple hidden' }) +
      /* steelman + fair test */
      I('dm1-ca-sm', 20, 46, '<div class="hd">スティールマン、そして検証</div>' +
        '<div class="dm1-ck green"><i>1</i>最良の形：「返信はもっと速くできる」</div>' +
        '<div class="dm1-ck blue hidden" id="dm1-ca-t1"><i>2</i>試行： ' + TRIAL.teams + ' チーム × ' + TRIAL.weeks + ' 週間、返信時間を測定</div>' +
        '<div class="dm1-ck blue hidden" id="dm1-ca-t2"><i>3</i>返信が ' + TRIAL.target + '% 速くなれば全体に展開</div>',
        { w: 440, cls: 'card green hidden' }) +
      I('dm1-ca-st', 60, 190, '', { cls: 'dm1-stamp red hidden' }) +
      /* people */
      fig('dm1-ca-mia', 40, 296, 'Mia', 'ChatHub を提案', 'purple hidden') +
      fig('dm1-ca-leo', 200, 296, 'Leo', 'Mia を支持', 'amber hidden') +
      fig('dm1-ca-ravi', 360, 296, 'Ravi', '疑問を持つ', 'green hidden') +
      bub('dm1-ca-bm', 18, 236, 300, 'bl', 'purple') +
      bub('dm1-ca-bl', 176, 236, 284, 'bl', 'amber') +
      bub('dm1-ca-br', 150, 236, 310, 'br', 'green') +
      /* argument check */
      I('dm1-ca-ck', 490, 46, '<div class="hd">議論チェック</div>' +
        '<div class="dm1-fd gray" id="dm1-ca-c"><small>主張</small><span id="dm1-ca-c-t">–</span></div>' +
        '<div class="dm1-fd gray" id="dm1-ca-e"><small>証拠</small><span id="dm1-ca-e-t">–</span></div>' +
        '<div class="dm1-fd gray" id="dm1-ca-r"><small>推論</small><span id="dm1-ca-r-t">–</span></div>' +
        '<div class="dm1-sub">見つけた誤謬</div>' +
        FALL.map(function (f, k) { return '<div class="dm1-fl red hidden" id="dm1-ca-l' + k + '"><b>' + f[0] + '</b><small>' + f[1] + '</small></div>'; }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      moral('dm1-ca-moral', '主張・証拠・推論を検証し、相手の最良の主張と向き合う'),
    steps: [
      { line: caAt('# 議論の構成', '主張：'), say: 'Mia が<b>主張</b>します。全チームを ChatHub に移行すべきだ、と。主張とは、信じるよう求められていることです。', run: function (a) {
        a.show('dm1-ca-mia dm1-ca-leo dm1-ca-ravi dm1-ca-ck');
        talk(a, 'dm1-ca-bm', '全チームを ChatHub に移行すべきです。');
        a.set('dm1-ca-c-t', '全チームが ChatHub に移行すべき'); tone(a, 'dm1-ca-c', 'purple');
      }, wait: 3400 },
      { line: caAt('証拠：', '推論：'), say: '彼女の<b>証拠</b>：B 支店は切り替え後、売上が ' + GROW.switched + '% 伸びました。<b>推論</b>がそれらを結びつけます：ツールが売上増の原因だ、と。', run: function (a) {
        talk(a, 'dm1-ca-bm', 'B 支店は切り替えて、売上が ' + GROW.switched + '% 伸びました！');
        a.set('dm1-ca-e-t', 'B 支店：売上 +' + GROW.switched + '%（切り替え後）'); tone(a, 'dm1-ca-e', 'purple');
        a.later(500, function () { a.set('dm1-ca-r-t', 'だからツールが売上増の原因？'); tone(a, 'dm1-ca-r', 'amber'); });
      }, wait: 3600 },
      { line: caAt('# 証拠を確かめる', '- 関係があるか', '- ベースラインと比べる', '- 相関は因果'), say: '<b>ベースライン</b>と比べます。切り替えなかった支店も ' + GROW.others + '% 成長しています。差は ' + LIFT + ' ポイントで、ツールが原因とはまったく限りません。', run: function (a) {
        quiet(a); a.show('dm1-ca-ev');
        fill(a, 'dm1-ca-g0', GROW.switched / GROW.scale * 100, '+' + GROW.switched + '%');
        a.later(500, function () { fill(a, 'dm1-ca-g1', GROW.others / GROW.scale * 100, '+' + GROW.others + '%'); });
        a.later(900, function () { a.set('dm1-ca-ev-n', '差：<b>' + LIFT + ' ポイント</b> · 繁忙期で全体が伸びた'); });
        a.set('dm1-ca-r-t', '弱い：相関であって因果ではない'); tone(a, 'dm1-ca-r', 'red');
      }, wait: 4000 },
      { line: caAt('- 人身攻撃'), say: 'Ravi は数字に疑問を持ちます。Leo は彼の論点ではなく <b>Ravi</b> 本人を攻撃して返します。これが<b>人身攻撃（ad hominem）</b>です。', run: function (a) {
        talk(a, 'dm1-ca-br', 'ツールが売上増の原因かどうか、確信が持てません。');
        a.later(700, function () { talk(a, 'dm1-ca-bl', 'Ravi はいつも新しいツールを嫌うんだ。無視しよう。'); a.hide('dm1-ca-br'); mood(a, 'dm1-ca-ravi', 'sad'); });
        a.later(1100, function () { stamp(a, '人身攻撃'); caSpot(a, 0); });
      }, wait: 3600 },
      { line: caAt('- わら人形論法', '- 誤った二分法'), say: '続いて Leo は、Ravi の疑問を弱い立場にすり替え（<b>わら人形論法</b>）、選択肢を 2 つだけ示します（<b>誤った二分法</b>）。', run: function (a) {
        quiet(a); talk(a, 'dm1-ca-bl', 'じゃあ、ずっとメールのままでいいってこと？');
        stamp(a, 'わら人形論法 + 誤った二分法'); caSpot(a, 1); a.later(300, function () { caSpot(a, 2); });
      }, wait: 3600 },
      { line: caAt('- 多数派への訴え'), say: 'Mia は「大企業はみんな使っている」と付け加えます。人気があるからといって、<b>自分たちに</b>合っているとは限りません。', run: function (a) {
        quiet(a); talk(a, 'dm1-ca-bm', '今はどの大企業も ChatHub を使っています。');
        stamp(a, '多数派への訴え'); caSpot(a, 3);
      }, wait: 3400 },
      { line: caAt('- 早まった一般化'), say: 'Leo：「友人のチームは気に入っている」。1 つの話がルールにされています。これが<b>早まった一般化</b>です。', run: function (a) {
        quiet(a); talk(a, 'dm1-ca-bl', '友人のチームは気に入ってる。だから効果がある！');
        stamp(a, '早まった一般化'); caSpot(a, 4);
      }, wait: 3400 },
      { line: caAt('# 公正に議論する', '- スティールマン', '- 考えを批判'), say: 'Ravi は公正に議論します。まず<b>スティールマン</b>を行い、Mia の最良の論点を言い直してから、人ではなく考えに疑問を投げかけます。', run: function (a) {
        quiet(a); a.hide('dm1-ca-st dm1-ca-ev'); mood(a, 'dm1-ca-ravi', null);
        talk(a, 'dm1-ca-br', 'あなたの一番の論点は、返信がもっと速くなることですね。それを試してみましょう。');
        a.show('dm1-ca-sm'); mood(a, 'dm1-ca-mia', 'hap');
      }, wait: 3600 },
      { line: caAt('- 問う：どんな証拠'), say: 'どんな証拠があれば<b>考えを変えるか</b>を先に合意します： ' + TRIAL.weeks + '週間の試行で、明確な基準は返信が ' + TRIAL.target + '% 速くなることです。', run: function (a) {
        a.show('dm1-ca-t1'); a.later(400, function () { a.show('dm1-ca-t2'); a.flash('dm1-ca-t2'); });
        talk(a, 'dm1-ca-bm', '決まりですね。返信が ' + TRIAL.target + '% 速くならなければ、やめます。');
        a.hide('dm1-ca-br'); mood(a, 'dm1-ca-ravi', 'hap'); mood(a, 'dm1-ca-leo', 'hap');
        a.set('dm1-ca-r-t', '検証： ' + TRIAL.weeks + '週間の試行で決める'); tone(a, 'dm1-ca-r', 'green');
        a.show('dm1-ca-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cognitive-biases': {
      facts: [
        ['System 1 / System 2', 'Daniel Kahneman が <i>Thinking, Fast and Slow</i>（2011）で広めた用語。Amos Tversky との共同研究に基づく'],
        ['ヒューリスティック', '思考の近道。たいていは役に立つが、一定の予測できる方向に誤るときにバイアスとなる'],
        ['アンカリング', 'Tversky & Kahneman（1974）：見積もりが、明らかにランダムな初期値の方へ引き寄せられた'],
        ['利用可能性', '例が思い浮かぶ容易さで、物事の起こりやすさを判断する：鮮明なニュース、最近の出来事など'],
        ['基準率', '個別の事情を考える前の、集団全体でその事象が起きる頻度']
      ],
      pitfalls: [
        'バイアスを知っていれば防げると考えること。代わりにプロセスにチェックを組み込みましょう。',
        '意見の相違をすべて「バイアス」と呼ぶこと。具体的な近道と証拠を挙げましょう。',
        '小さな選択のたびに立ち止まること。System 2 は疲れるので、重要な選択のためにとっておきましょう。',
        '他人のバイアスには気づくのに、自分のバイアスには気づかないこと（「バイアスの盲点」）。'
      ],
      uses: [
        '見積もりと計画：他人の数字を見る前に、自分の数字を書く。',
        '採用とベンダー選定：決める前に、本命に不利になる点を書き出す。',
        'リスクレビュー：鮮明な最近の出来事を、長期的な基準率と比べる。',
        '交渉：最初の提示が議論全体のアンカーになりやすい場面。'
      ],
      interview: [
        { q: '職場での認知バイアスの例と、それをどう防いでいるかを挙げてください。', a: '見積もりのアンカリングです。チームにはまず各自で非公開の見積もりを書いてもらい、それから比べます。そうすれば、最初に口にされた数字に全員が引っ張られません。' },
        { q: 'System 1 と System 2 の違いは何ですか？', a: 'System 1 は速く、自動的で直感的です。System 2 は遅く、努力を要します。ほとんどの場合は System 1 で問題ありませんが、大きな決定や普段と違う決定では、意図的に System 2 とチェックを使います。' }
      ]
    },
    'first-principles': {
      facts: [
        ['起源', 'Aristotle（アリストテレス）は「第一原理」を、物事が知られる最初の基礎と説明した'],
        ['類推と第一原理', '類推は既知の解決策をまねる（速く、たいてい十分）。第一原理は事実から組み立て直す（遅いが、よりよい答えが見つかることがある）'],
        ['なぜなぜ分析（Five whys）', 'トヨタ生産方式から生まれた関連手法：「なぜ？」を繰り返して根本原因にたどり着く'],
        ['ゴールと解決策', '「X が必要」を「Y を達成する必要がある」と書き直す。X は複数ある選択肢の 1 つになる']
      ],
      pitfalls: [
        '意見や習慣を事実として扱うこと。「基本的な事実」は確かめられるものでなければなりません。',
        '小さな決定まで含め、すべてをゼロから組み立て直すこと。時間がかかります。',
        '本当に存在する制約（法律、安全、予算）を無視すること。',
        '最初の「なぜ」で止まること。本当の痛み（ここでは火曜日の会議）は、もう一段深いところにあることが多いです。'
      ],
      uses: [
        '大きな支出の決定：オフィス、ツール、採用計画。',
        '製品設計：競合が作ったものではなく、ユーザーが本当に必要としているもの。',
        'コスト削減：プロセスの各部分を基本的な投入要素から見積もる。',
        '「いつものやり方」が通用しなくなった、行き詰まったプロジェクト。'
      ],
      interview: [
        { q: '第一原理思考を例を挙げて説明してください。', a: 'ゴールを書き、前提を挙げ、データで確かめてから組み立て直します。例えば「もっと広いオフィスが必要」は、入館データを見た結果「火曜日に会議スペースが必要」になり、はるかに安く済みました。' },
        { q: '第一原理思考を使うべきでないのはどんなときですか？', a: '実績のあるパターンが通用する、小さい・元に戻せる・定型的な選択のときです。そうした場面では類推のほうが速く、たいてい十分です。' }
      ]
    },
    'checking-arguments': {
      facts: [
        ['トゥールミンモデル', 'Stephen Toulmin（1958）：主張（claim）、根拠（grounds、証拠）、論拠（warrant、両者をつなぐ推論）に、限定語と反駁を加えたもの'],
        ['相関と因果', '2 つのものが一緒に動いても、一方が他方の原因とは言えない。第三の要因（季節など）が両方を動かしていることがある'],
        ['ベースライン / 対照群', '変化を受けなかった似たグループと比べる'],
        ['スティールマン', 'わら人形論法の反対：応答する前に、相手の考えの最も強い形を言い直す'],
        ['誤謬', 'よくある誤った推論のパターン。見つければ議論は弱まるが、主張が偽だと証明されるわけではない']
      ],
      pitfalls: [
        '「誤謬だ！」と叫んで勝とうとすること。問題を穏やかに指摘し、証拠の話に戻りましょう。',
        '主張の仕方が悪かったという理由で、正しい主張を退けること（「誤謬の誤謬」）。',
        'ベースラインなしで数字を受け入れること：「+12%」は何と比べて？',
        '相手の証拠に、自分の証拠より高い基準を求めること。'
      ],
      uses: [
        '支出を承認する前のビジネスケースや提案のレビュー。',
        '数字を含むベンダーの主張、ニュース、レポートを読むとき。',
        '個人攻撃になりかけた会議：考えと証拠に話を戻す。',
        '成功基準を事前に合意した、小さな試行の設計。'
      ],
      interview: [
        { q: '同僚が、新しいツールで売上が 12% 上がったと言っています。どう確かめますか？', a: 'ベースラインを尋ねます。同じ期間に、ツールを使わなかった似たチームはどうだったか。ほかの原因（季節、キャンペーン）を探し、事前に合意した指標で小さく公正な試行を提案します。' },
        { q: 'わら人形論法とは何ですか？ どう避けますか？', a: '相手の考えを弱く歪めた形にして攻撃することです。スティールマンで避けます。相手の最良の主張を言い直し、相手が同意するか確認してから応答します。' }
      ]
    }
  });
})();

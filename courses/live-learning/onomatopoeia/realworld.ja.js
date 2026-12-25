/* Japanese Onomatopoeia track: Real world lessons (level 'pro'): register at work, product copy for the Japan
 * market, and localizing manga sound effects.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by a Japanese key (`at` throws if missing).
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks.
 * People, companies, products and figures are fictional examples. Every Japanese sentence is original.
 * CSS: realworld.css (+ core.css shared pieces). Every class and id starts with onm-. */
(function () {
  'use strict';
  var I = LL.item;
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('onomatopoeia ' + name + ': note line not found: ' + arguments[k]);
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
  var jp = function (j, r, e) {
    return '<span class="onm-jp">' + j + '</span>' + (r ? '<span class="onm-ro">' + r + '</span>' : '') + (e ? '<span class="onm-en">' + e + '</span>' : '');
  };
  /* fmt('text {0} more {1}', a, b): numbers go into whole translatable sentences */
  var fmt = function (t) { var args = arguments; return t.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var S = [];

  /* ======================= 10. Register at work ======================= */
  var rgCode = [
    '# 場面で選ぶ · 同じ内容、三つの場面',
    'チームのチャット · 会議や社内メール · 取引先へのメール',
    '',
    'バタバタしてて → 立て込んでいて → 立て込んでおりまして',
    'ざっくり → おおまかに → 概算で',
    'ぎりぎり → なんとか間に合う → 期限までに',
    'サクッと → 手短に → 簡潔に',
    'ばっちり → 問題ありません → 万全です',
    '',
    '# どこでも使える · どの場面でも問題ない',
    'しっかり · きちんと · はっきり · ゆっくり',
    '内容をしっかり確認いたします。',
    '',
    '# 書き直す · チャットの一行を取引先向けに',
    '',
    '# まとめ',
    '- 相手で言葉を変える'
  ];
  var rgAt = finder(rgCode, 'register');
  /* [team chat, internal, client, gloss] */
  var RG = [
    ['バタバタしてて', '立て込んでいて', '立て込んでおりまして', '「とても忙しい」'],
    ['ざっくり', 'おおまかに', '概算で', '「おおまかに」'],
    ['ぎりぎり', 'なんとか間に合う', '期限までに', '「なんとか間に合う」'],
    ['サクッと', '手短に', '簡潔に', '「すばやく、手短に」'],
    ['ばっちり', '問題ありません', '万全です', '「準備完了」']
  ];
  if (RG.length !== 5) throw new Error('register: pair data');
  RG.forEach(function (r) { rgAt(r[0] + ' → ' + r[1] + ' → ' + r[2]); });
  var RG_X = [24, 238, 452], RG_W = 200, RG_Y0 = 112, RG_DY = 54;
  var RG_HEAD = [['チームのチャット', 'くだけた'], ['会議 · 社内メール', '丁寧'], ['取引先へのメール', '改まった']];
  var RG_TONE = ['amber', 'blue', 'green'];
  var rgCells = [];
  RG.forEach(function (r, k) { [0, 1, 2].forEach(function (j) { rgCells.push('onm-d1-c' + k + j); }); rgCells.push('onm-d1-g' + k); });
  var rgAll = ['onm-d1-h0', 'onm-d1-h1', 'onm-d1-h2', 'onm-d1-sf', 'onm-d1-rw', 'onm-d1-moral'].concat(rgCells);
  var RG_HEADS = 'onm-d1-h0 onm-d1-h1 onm-d1-h2';
  /* rows 0..k visible; row k builds left to right */
  var rgRows = function (a, k) {
    var on = [RG_HEADS];
    for (var r = 0; r <= k; r++) {
      [0, 1, 2].forEach(function (j) { a.rm('onm-d1-c' + r + j, 'onm-dim'); if (r < k) a.add('onm-d1-c' + r + j, 'onm-dim'); });
      on.push('onm-d1-c' + r + '0', 'onm-d1-g' + r);
      if (r < k) on.push('onm-d1-c' + r + '1', 'onm-d1-c' + r + '2');
    }
    return on.join(' ');
  };
  var rgBuild = function (a, k) {
    a.later(600, function () { a.spawn('onm-d1-c' + k + '1', 'onm-d1-c' + k + '0'); });
    a.later(1300, function () { a.spawn('onm-d1-c' + k + '2', 'onm-d1-c' + k + '1'); });
  };
  var rgStep = function (k, line, say) {
    return { line: line, say: say, run: function (a) { paint(a, rgAll, rgRows(a, k)); rgBuild(a, k); }, wait: 4200 };
  };
  S.push({
    level: 'pro', id: 'onm-register', title: '仕事で：くだけた言葉と改まった言葉', pillar: 'ビジネス', file: 'register.md',
    tag: 'オノマトペはチームのチャットなら問題ありませんが、取引先へのメールには<b>改まった言葉</b>が求められます。言葉ごとに改まった相方を覚えましょう。',
    code: rgCode.join('\n'),
    html:
      RG_HEAD.map(function (h, j) { return I('onm-d1-h' + j, RG_X[j], 50, h[0] + '<small>' + h[1] + '</small>', { w: RG_W, cls: 'card onm-colh ' + RG_TONE[j] + ' hidden' }); }).join('') +
      RG.map(function (r, k) {
        return [0, 1, 2].map(function (j) {
          return I('onm-d1-c' + k + j, RG_X[j], RG_Y0 + k * RG_DY, r[j], { w: RG_W, cls: 'card onm-cell ' + RG_TONE[j] + ' hidden' });
        }).join('') + I('onm-d1-g' + k, 660, RG_Y0 + k * RG_DY + 10, r[3], { w: 120, cls: 'onm-gl hidden' });
      }).join('') +
      I('onm-d1-sf', 60, 112, '<div class="hd">どの場面でも使える</div><div class="onm-grid4">' +
        [['しっかり', 'shikkari', '「念入りに」'], ['きちんと', 'kichinto', '「きちんと」'], ['はっきり', 'hakkiri', '「明確に」'], ['ゆっくり', 'yukkuri', '「ゆっくり、くつろいで」']].map(function (w) {
          return '<div class="green"><b>' + w[0] + '</b><small>' + w[1] + '</small><small>' + w[2] + '</small></div>';
        }).join('') + '</div><div class="onm-ex" style="margin-top:10px">' +
        jp('内容をしっかり確認いたします。', 'naiyō o shikkari kakunin itashimasu', '「内容を念入りに確認いたします。」') + '</div>', { w: 680, cls: 'card green hidden' }) +
      I('onm-d1-rw', 40, 56, '<div class="hd">取引先へ · 青葉ロジスティクス（架空）</div>' +
        '<div class="onm-msg onm-chat">今週<mark>バタバタしてて</mark>、<mark>ざっくり</mark>の見積もりなら金曜<mark>ぎりぎり</mark>で出せます！</div>' +
        '<div class="onm-en" style="margin:4px 0 10px">（チームのチャット：くだけた言い方）</div>' +
        '<div class="onm-msg onm-mail">今週は<mark class="onm-ok">立て込んでおります</mark>が、<mark class="onm-ok">概算</mark>のお見積もりでしたら金曜日<mark class="onm-ok">までに</mark>お送りいたします。</div>' +
        '<div class="onm-en" style="margin-top:4px">（取引先へのメール：改まった言い方）</div>', { w: 720, cls: 'card gray hidden' }) +
      moral('onm-d1-moral', '相手で言葉を選ぶ：チャットはくだけて、取引先には改まって'),
    steps: [
      { line: rgAt('場面で選ぶ', '→ 立て込んで'), say: '同じ内容でも、<b>チームのチャット</b>、<b>社内</b>の会議、<b>取引先へのメール</b>では言い方が変わります。', run: function (a) {
        paint(a, rgAll, RG_HEADS);
      }, wait: 3600 },
      rgStep(0, rgAt('バタバタしてて'), '<b>バタバタ</b>は慌ただしいこと。取引先には<b>立て込んでおりまして</b>と言います。'),
      rgStep(1, rgAt('ざっくり'), '<b>ざっくり</b>は「おおまかに」。改まった文章では<b>概算</b>（がいさん）を使います。'),
      rgStep(2, rgAt('ぎりぎり →'), '<b>ぎりぎり</b>は取引先には危うく聞こえます。何をするかを言いましょう：<b>期限までに</b>。'),
      rgStep(3, rgAt('サクッと'), '<b>サクッと</b>はくだけた「手早く」。会議では<b>手短に</b>、文章では<b>簡潔に</b>。'),
      rgStep(4, rgAt('ばっちり'), '<b>ばっちり</b>は「準備完了！」。取引先には<b>問題ありません</b>や<b>万全です</b>。'),
      { line: rgAt('どこでも使える', 'しっかり ·', '内容をしっかり'), say: 'すべてがくだけた言葉ではありません。<b>しっかり、きちんと、はっきり、ゆっくり</b>は改まった日本語でも標準的です。', run: function (a) {
        paint(a, rgAll, 'onm-d1-sf');
      }, wait: 4200 },
      { line: rgAt('書き直す'), say: 'チャットの一行を取引先向けに書き直しましょう。<b>くだけた</b>言葉をそれぞれ<b>改まった</b>相方に替え、約束ははっきりと。', run: function (a) {
        paint(a, rgAll, 'onm-d1-rw');
      }, wait: 4800 },
      { line: rgAt('まとめ', '相手で'), say: 'チームではオノマトペを使い続けて大丈夫。取引先には<b>改まった相方</b>を選びましょう。', run: function (a) {
        paint(a, rgAll, rgRows(a, 4) + ' onm-d1-c41 onm-d1-c42 onm-d1-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 11. Product copy ======================= */
  var cpCode = [
    '# 商品コピー · Kumo Bakery（架空）',
    '新しい 米粉パン、12 店舗',
    '課題 · 棚のカード（POP）に載せる一行',
    '',
    '# 声を数える · 買い手の言葉を数える',
    '200 件の試食コメントを、食感の言葉で分類',
    'もちもち 64 · ふわふわ 52 · しっとり 38 · サクサク 26 · その他 20',
    '',
    '# 案 · 三つの下書き',
    'A 国産米粉のパン（食感の言葉なし）',
    'B もちもち食感の米粉パン',
    'C 外はサクッ、中はもちもち',
    '',
    '# テスト · 各 6 店舗、2 週間',
    'A 90 · B 123 個（1店舗・1週間あたり）',
    '伸び率 (123 − 90) ÷ 90 = +36.7%',
    '- 再テスト · 一回のテストは合図であって証拠ではない：店舗を入れ替えて繰り返す',
    '',
    '# 正直に · 事実に合わせる',
    '- 言葉はパンと一致していること',
    '- 誤解を招く表示：景品表示法（公式の情報を確認）',
    '- 訪日客向け：もちもち → “mochi-mochi (soft and springy)”',
    '',
    '# まとめ',
    '- お客様の言葉を借りる · 借りて、試して、正直に'
  ];
  var cpAt = finder(cpCode, 'copy');
  /* tester comments by texture word (fictional) */
  var CP_W = [['もちもち', 64, 'purple'], ['ふわふわ', 52, 'blue'], ['しっとり', 38, 'green'], ['サクサク', 26, 'amber'], ['その他', 20, 'gray']];
  var CP_TOTAL = CP_W.reduce(function (s, w) { return s + w[1]; }, 0);
  if (CP_TOTAL !== 200) throw new Error('copy: comments must total 200');
  CP_W.slice(0, 4).forEach(function (w) { if (cpCode[cpAt('もちもち 64')].indexOf(w[0] + ' ' + w[1]) < 0) throw new Error('copy: notes and data disagree'); });
  var CP_PCT = CP_W.map(function (w) { return Math.round(w[1] / CP_TOTAL * 100); });
  if (CP_PCT.join() !== '32,26,19,13,10') throw new Error('copy: percent drifted');
  /* A/B test: units per store per week (fictional) */
  var CP_A = 90, CP_B = 123, CP_STORES = 6, CP_WEEKS = 2;
  var CP_LIFT = Math.round((CP_B - CP_A) / CP_A * 1000) / 10;
  if (CP_LIFT !== 36.7) throw new Error('copy: lift drifted');
  if (CP_STORES * 2 !== 12) throw new Error('copy: the two groups must cover the 12 stores');
  var CP_A_TOTAL = CP_A * CP_STORES * CP_WEEKS, CP_B_TOTAL = CP_B * CP_STORES * CP_WEEKS;
  if (CP_A_TOTAL !== 1080 || CP_B_TOTAL !== 1476) throw new Error('copy: totals drifted');
  var CP_QUOTES = ['<mark>もちもち</mark>してて、かむほど甘い。', '耳まで<mark>ふわふわ</mark>で驚いた。', '次の日も<mark>しっとり</mark>していた。'];
  var cpAll = ['onm-d2-br', 'onm-d2-qt', 'onm-d2-bars', 'onm-d2-in', 'onm-d2-dr', 'onm-d2-ab', 'onm-d2-cv', 'onm-d2-hn', 'onm-d2-moral'];
  var cpBars = function (a, fill, hi) {
    CP_W.forEach(function (w, k) {
      a.css('onm-d2-b' + k, '--v', '0%');
      a.text('onm-d2-n' + k, fill ? w[1] + ' · ' + CP_PCT[k] + '%' : '');
      a.rm('onm-d2-r' + k, 'onm-on');
      if (hi === k) a.add('onm-d2-r' + k, 'onm-on');
    });
    if (fill) a.later(300, function () { CP_W.forEach(function (w, k) { a.css('onm-d2-b' + k, '--v', (w[1] / CP_W[0][1] * 100) + '%'); }); });
  };
  var cpAB = function (a) {
    a.css('onm-d2-ia', '--h', '0px'); a.css('onm-d2-ib', '--h', '0px');
    a.later(300, function () { a.css('onm-d2-ia', '--h', Math.round(CP_A / CP_B * 100) + 'px'); a.css('onm-d2-ib', '--h', '100px'); });
  };
  S.push({
    level: 'pro', id: 'onm-copy', title: '食感を売る：日本市場のコピー', pillar: 'マーケティング', file: 'copy.md',
    tag: '架空のパン屋が新しいパンの一行を選びます。お客様自身の言葉を<b>数え</b>、コピーを<b>試し</b>、<b>事実</b>に合わせます。',
    code: cpCode.join('\n'),
    html:
      I('onm-d2-br', 40, 56, '<div class="hd">概要 · Kumo Bakery（架空）</div>' + jp('新しい米粉パン', 'atarashii komeko pan', '「新しい米粉パン、12店舗で発売」') +
        '<div class="onm-sub" style="margin-top:6px">課題：パンの横に置く棚のカード（POP）の一行を書く。</div>', { w: 720, cls: 'card amber hidden' }) +
      I('onm-d2-qt', 40, 166, fmt('<div class="hd">試食コメント（{1} 件中 {0} 件）</div>', CP_QUOTES.length, CP_TOTAL) + CP_QUOTES.map(function (q) { return '<div class="onm-msg onm-chat" style="margin-top:6px;font-size:14px">' + q + '</div>'; }).join(''), { w: 320, cls: 'card gray hidden' }) +
      I('onm-d2-bars', 380, 166, fmt('<div class="hd">{0} 件のコメントに出た食感の言葉</div>', CP_TOTAL) + '<div class="onm-bars">' + CP_W.map(function (w, k) {
        return '<b id="onm-d2-r' + k + '">' + w[0] + '</b><div class="onm-bar ' + w[2] + '"><i id="onm-d2-b' + k + '"></i></div><span id="onm-d2-n' + k + '"></span>';
      }).join('') + '</div>', { w: 380, cls: 'card gray hidden' }) +
      I('onm-d2-in', 40, 56, '<div class="hd">気づき</div>' + jp('もちもち', 'mochi-mochi', fmt('「お客様がすでに使っている言葉：コメントの {0}%」', CP_PCT[0])) +
        fmt('<div class="onm-sub" style="margin-top:4px">サクサク（{0}%）は皮についての言葉。対比には良いが、主役には向かない。</div>', CP_PCT[3]), { w: 720, cls: 'card purple hidden' }) +
      I('onm-d2-dr', 40, 166, '<div class="hd">三つの案</div>' +
        '<div class="onm-msg onm-chat" style="margin-top:6px"><b>A</b> 国産米粉のパン <span class="onm-sub">· 食感の言葉なし</span></div>' +
        '<div class="onm-msg onm-mail" style="margin-top:6px"><b>B</b> もちもち食感の米粉パン</div>' +
        '<div class="onm-msg onm-chat" style="margin-top:6px"><b>C</b> 外はサクッ、中はもちもち</div>', { w: 320, cls: 'card gray hidden' }) +
      I('onm-d2-ab', 380, 166, '<div class="hd">1店舗・1週間あたりの販売数</div><div class="onm-ab">' +
        '<div class="gray"><i id="onm-d2-ia"></i><b>A · ' + CP_A + '</b><small>食感の言葉なし</small></div>' +
        '<div class="purple"><i id="onm-d2-ib"></i><b>B · ' + CP_B + '</b><small>もちもち食感</small></div></div>' +
        fmt('<div class="onm-sub" style="text-align:center;margin-top:4px">各 {0} 店舗 · {1} 週間 · 伸び率：({2} − {3}) ÷ {3} = <b>+{4}%</b></div>', CP_STORES, CP_WEEKS, CP_B, CP_A, CP_LIFT), { w: 380, cls: 'card purple hidden' }) +
      I('onm-d2-cv', 40, 166, '<div class="hd">全店で始める前に</div>' +
        '<div class="onm-sub">• 店舗が違えばお客様も違う：グループ間でコピーを入れ替えて再テストする。</div>' +
        '<div class="onm-sub">• その週の棚の位置、天気、祝日を確認する。</div>' +
        fmt('<div class="onm-sub">• 合計 {0} 個 対 {1} 個：合図であって証拠ではない。</div>', CP_A_TOTAL, CP_B_TOTAL), { w: 320, cls: 'card amber hidden' }) +
      I('onm-d2-hn', 40, 56, '<div class="hd">事実に合わせる</div>' +
        '<div class="onm-sub">• 試食した人が本当に弾力を感じたときだけ もちもち と書く。</div>' +
        '<div class="onm-sub">• 日本では、誤解を招く商品表示は景品表示法（不当景品類及び不当表示防止法）で規制されています。これは法的助言ではありません。公式の情報（消費者庁）を確認してください。</div>' +
        '<div class="onm-sub" style="margin-top:6px">• 訪日客向けに、短い英語の注を添える：</div>' +
        jp('もちもち食感', 'mochi-mochi shokkan', '“mochi-mochi: soft and springy”'), { w: 720, cls: 'card green hidden' }) +
      moral('onm-d2-moral', 'お客様の言葉を借り、試し、事実に合わせる'),
    steps: [
      { line: cpAt('商品コピー', '米粉パン', '課題'), say: '架空のパン屋<b>Kumo Bakery</b>が米粉パンを発売します。棚のカードに載せる一行が必要です。', run: function (a) {
        paint(a, cpAll, 'onm-d2-br');
      }, wait: 3800 },
      { line: cpAt('声を数える', '200'), say: fmt('まずお客様から。<b>{0}</b> 件の試食コメントを、使われた食感の言葉で分類します。', CP_TOTAL), run: function (a) {
        cpBars(a, false, -1);
        paint(a, cpAll, 'onm-d2-br onm-d2-qt onm-d2-bars');
      }, wait: 3800 },
      { line: cpAt('もちもち 64'), say: fmt('数えると、もちもち <b>{0}</b>、ふわふわ {1}、しっとり {2}、サクサク {3}。一つの言葉が抜きん出ています。', CP_W[0][1], CP_W[1][1], CP_W[2][1], CP_W[3][1]), run: function (a) {
        cpBars(a, true, -1);
        paint(a, cpAll, 'onm-d2-br onm-d2-qt onm-d2-bars');
      }, wait: 4200 },
      { line: cpAt('もちもち 64'), say: fmt('<b>もちもち</b>はコメントの {0}% に登場します。お客様が<b>すでに使っている</b>言葉を使えば、次の買い手にも本当らしく響きます。', CP_PCT[0]), run: function (a) {
        cpBars(a, true, 0);
        paint(a, cpAll, 'onm-d2-in onm-d2-qt onm-d2-bars');
      }, wait: 4200 },
      { line: cpAt('案', 'A 国産', 'B もちもち', 'C 外は'), say: '三つの案を書きます。<b>A</b>は食感の言葉なし、<b>B</b>は もちもち食感、<b>C</b>はパリッともちっとの対比。', run: function (a) {
        cpBars(a, true, 0);
        paint(a, cpAll, 'onm-d2-in onm-d2-dr onm-d2-bars');
      }, wait: 4200 },
      { line: cpAt('テスト', 'A 90', '÷'), say: fmt('A と B を各 {0} 店舗で {1} 週間テスト。1店舗・1週間あたり {2} 個 対 {3} 個で、伸び率は <b>+{4}%</b>。', CP_STORES, CP_WEEKS, CP_A, CP_B, CP_LIFT), run: function (a) {
        cpAB(a);
        paint(a, cpAll, 'onm-d2-br onm-d2-dr onm-d2-ab');
      }, wait: 4600 },
      { line: cpAt('再テスト'), say: '一回のテストは<b>合図であって証拠ではありません</b>。店舗を入れ替えて繰り返し、棚の位置や天気も確認します。', run: function (a) {
        cpAB(a);
        paint(a, cpAll, 'onm-d2-br onm-d2-cv onm-d2-ab');
      }, wait: 4200 },
      { line: cpAt('正直に', '景品表示法', 'もちもち →'), say: 'コピーは<b>事実</b>に合わせます。パンに本当に弾力が必要です。誤解を招く表示は規制されているので、公式の情報を確認しましょう。', run: function (a) {
        paint(a, cpAll, 'onm-d2-hn');
      }, wait: 4800 },
      { line: cpAt('まとめ', 'お客様の言葉'), say: 'よいコピーは<b>お客様自身の言葉</b>を借り、<b>テスト</b>され、<b>正直</b>であり続けます。', run: function (a) {
        cpAB(a);
        paint(a, cpAll, 'onm-d2-in onm-d2-dr onm-d2-ab onm-d2-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 12. Manga sound effects ======================= */
  var mgCode = [
    '# 描き文字 · 絵に描き込まれた効果音',
    'マンガ：夜のパン屋（架空）',
    '',
    'ガラッ · 引き戸を勢いよく開ける（音）',
    'シーン · 静けさ：音のない「音」',
    'ドキッ · 胸が一瞬どきりとする',
    'キラキラ · きらめきの効果。音はまったくない',
    '',
    '# 選択肢 · 英語版の選択肢',
    'A 残す · 絵はそのまま、小さな注をつける',
    'B 描き直す · 英語で描き直す',
    'C そのまま · 背景の効果音はそのまま',
    '',
    '# 計画 · 120 ページ、540 個の効果音',
    '描き直し 108 × 30 分 = 54 時間',
    '注 378 × 3 分 = 18.9 時間',
    'そのまま 54 × 0 = 0 時間 · 合計 72.9 時間',
    '',
    '# 用語集 · 効果音の用語集を作る',
    'シーン → (silence) どの章でも同じ訳に',
    '',
    '# まとめ',
    '- 物語の音は描き直し、背景は残す'
  ];
  var mgAt = finder(mgCode, 'manga');
  var MG_PAGES = 120;
  /* plan: [how, count, minutes each, note key] */
  var MG_PLAN = [['描き直し', 108, 30], ['注', 378, 3], ['そのまま', 54, 0]];
  var MG_SFX = MG_PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
  var MG_H = MG_PLAN.map(function (p) { return Math.round(p[1] * p[2] / 60 * 10) / 10; });
  var MG_TOT = Math.round(MG_H.reduce(function (s, h) { return s + h; }, 0) * 10) / 10;
  if (MG_SFX !== 540 || MG_H.join() !== '54,18.9,0' || MG_TOT !== 72.9) throw new Error('manga: plan numbers drifted');
  if (Math.round(MG_PLAN[0][1] / MG_SFX * 100) !== 20 || Math.round(MG_PLAN[1][1] / MG_SFX * 100) !== 70) throw new Error('manga: plan mix drifted');
  mgAt('108 × 30', '378 × 3', '54 × 0');
  /* sound effects on the panel: [id, text, x, y, class, gloss, english redraw, gloss x, gloss y] */
  var MG = [
    ['g', 'ガラッ', 60, 70, 'onm-tilt', 'SHK!（ドア）', 'SHK!', 60, 116],
    ['s', 'シーン', 120, 12, 'onm-soft', '(silence)', '…', 210, 18],
    ['d', 'ドキッ', 210, 70, 'onm-tilt2', 'BA-DUMP', 'BA-DUMP', 220, 112],
    ['k', 'キラキラ', 168, 262, 'onm-spark', 'sparkle', '✦ ✦', 168, 290]
  ];
  MG.forEach(function (m) { mgAt(m[1] + ' · '); });
  var mgIds = function (p) { return MG.map(function (m) { return 'onm-d3-' + p + m[0]; }); };
  var mgAll = ['onm-d3-pn', 'onm-d3-sd', 'onm-d3-pl', 'onm-d3-moral'].concat(mgIds('x'), mgIds('t'), mgIds('e'));
  var PANEL = [40, 56, 360, 330];
  var PANEL_SVG = '<svg width="352" height="322" viewBox="0 0 352 322" aria-hidden="true">' +
    '<rect class="onm-ink" x="30" y="60" width="130" height="230"/>' +
    '<g class="onm-door"><rect class="onm-ink" x="34" y="64" width="122" height="222" style="fill:color-mix(in srgb, var(--amber) 18%, var(--card))"/><path class="onm-ink" d="M140 170v20"/></g>' +
    '<circle class="onm-ink" cx="292" cy="160" r="26"/><path class="onm-ink" d="M282 158h4M298 158h4M285 172q7 5 14 0"/>' +
    '<path class="onm-ink" d="M292 186v70M292 206l-28 26M292 206l28 22M292 256l-20 50M292 256l20 50"/></svg>';
  /* which effects are shown, and in which form: 'jp' (original), 'gloss' (original + gloss), 'en' (redrawn) */
  var mgShow = function (a, n, mode, open) {
    var on = ['onm-d3-pn'];
    if (open) a.add('onm-d3-pn', 'onm-open'); else a.rm('onm-d3-pn', 'onm-open');
    MG.forEach(function (m, k) {
      if (k >= n) return;
      if (mode === 'en' && k !== 3) on.push('onm-d3-e' + m[0]);
      else on.push('onm-d3-x' + m[0]);
      if (mode === 'gloss' && k !== 3) on.push('onm-d3-t' + m[0]);
    });
    return on.join(' ');
  };
  var mgSide = function (a, html, t) { a.text('onm-d3-sd', html); a.rm('onm-d3-sd', 'gray blue green red amber purple'); a.add('onm-d3-sd', t || 'gray'); };
  S.push({
    level: 'pro', id: 'onm-manga', title: 'マンガの効果音とローカライズ', pillar: 'ローカライズ', file: 'manga.md',
    tag: 'マンガは効果音を<b>絵の中に</b>描きます。英語版では、注をつけるか、描き直すか、そのままにするかを選ばなければなりません。',
    code: mgCode.join('\n'),
    html:
      I('onm-d3-pn', PANEL[0], PANEL[1], PANEL_SVG, { w: PANEL[2], h: PANEL[3], cls: 'onm-panel hidden' }) +
      MG.map(function (m) {
        return I('onm-d3-x' + m[0], PANEL[0] + m[2], PANEL[1] + m[3], m[1], { cls: 'onm-sfx ' + m[4] + ' hidden' }) +
          I('onm-d3-t' + m[0], PANEL[0] + m[7], PANEL[1] + m[8], m[5], { cls: 'onm-gloss hidden' }) +
          I('onm-d3-e' + m[0], PANEL[0] + m[2], PANEL[1] + m[3], m[6], { cls: 'onm-en-sfx hidden' });
      }).join('') +
      I('onm-d3-sd', 420, 56, '', { w: 340, cls: 'card gray onm-ex hidden' }) +
      I('onm-d3-pl', 420, 56, fmt('<div class="hd">計画 · {0} ページ、効果音 {1} 個</div>', MG_PAGES, MG_SFX) + '<div class="onm-plan">' +
        '<span class="onm-h" style="text-align:left">方法</span><span class="onm-h">個数</span><span class="onm-h">1個の分</span><span class="onm-h">時間</span>' +
        MG_PLAN.map(function (p, k) { return '<b>' + p[0] + '</b><span>' + p[1] + '</span><span>' + p[2] + '</span><span>' + MG_H[k] + '</span>'; }).join('') +
        '<b class="onm-tot">合計</b><span class="onm-tot">' + MG_SFX + '</span><span class="onm-tot"></span><span class="onm-tot">' + MG_TOT + '</span></div>' +
        '<div class="onm-sub" style="margin-top:8px">物語を運ぶ効果音は描き直し（約20%）、ほとんどは注（約70%）、純粋な背景はそのまま（約10%）。</div>', { w: 340, cls: 'card purple hidden' }) +
      moral('onm-d3-moral', '物語を語る音は描き直し、ほかは注をつけるか残す'),
    steps: [
      { line: mgAt('描き文字', '夜のパン屋'), say: 'マンガの効果音は<b>描き文字</b>（かきもじ）、つまり絵に描き込まれた文字です。これは架空のマンガの一コマです。', run: function (a) {
        mgSide(a, jp('描き文字', 'kakimoji', '「絵に描き込まれた文字」') + '<div class="onm-sub" style="margin-top:6px">マンガ：夜のパン屋（架空）。</div>', 'gray');
        paint(a, mgAll, mgShow(a, 0, 'jp', false) + ' onm-d3-sd');
      }, wait: 3800 },
      { line: mgAt('ガラッ · '), say: '<b>ガラッ</b>：引き戸が勢いよく開く。実際の音なので擬音語です。', run: function (a) {
        mgSide(a, jp('ガラッ', 'gara', '「引き戸を勢いよく開ける」'), 'blue');
        paint(a, mgAll, mgShow(a, 1, 'jp', true) + ' onm-d3-sd');
      }, wait: 3800 },
      { line: mgAt('シーン · '), say: '<b>シーン</b>は<b>静けさ</b>を描きます。部屋が静まり返る。音のない「音」で、マンガの定番です。', run: function (a) {
        mgSide(a, jp('シーン', 'shīn', '「静まり返る」'), 'green');
        paint(a, mgAll, mgShow(a, 2, 'jp', true) + ' onm-d3-sd');
      }, wait: 3800 },
      { line: mgAt('ドキッ · ', 'キラキラ · '), say: '<b>ドキッ</b>は胸が一瞬どきりとすること。<b>キラキラ</b>は音のまったくない、きらめきの効果です。', run: function (a) {
        mgSide(a, jp('ドキッ', 'doki', '「胸が一瞬どきりとする」') + '<br>' + jp('キラキラ', 'kira-kira', '「空中のきらめき」'), 'purple');
        paint(a, mgAll, mgShow(a, 4, 'jp', true) + ' onm-d3-sd');
      }, wait: 4000 },
      { line: mgAt('選択肢', 'A 残す'), say: '選択肢<b>A</b>：絵はそのまま、<b>小さな注</b>をつける。安くて忠実ですが、ページがにぎやかになります。', run: function (a) {
        mgSide(a, '<div class="hd">選択肢 A · 注</div><div class="onm-sub">+ 元の絵を残せる<br>+ 1個あたり約3分<br>− ページの小さな文字が増える</div>', 'purple');
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-sd');
      }, wait: 4200 },
      { line: mgAt('B 描き直す'), say: '選択肢<b>B</b>：効果音を英語で<b>描き直す</b>。自然に読めますが、1個あたり約30分かかります。', run: function (a) {
        mgSide(a, '<div class="hd">選択肢 B · 描き直し</div><div class="onm-sub">+ 英語で自然に読める<br>− 1個あたり約30分<br>− 作家の絵に手を入れる：承認が必要</div>', 'red');
        paint(a, mgAll, mgShow(a, 4, 'en', true) + ' onm-d3-sd');
      }, wait: 4200 },
      { line: mgAt('計画', '108 ×', '378 ×', '54 ×'), say: fmt('組み合わせます。描き直し <b>{0}</b>、注 <b>{1}</b>、そのまま {2}。{3} 個の効果音で約 <b>{4} 時間</b>。', MG_PLAN[0][1], MG_PLAN[1][1], MG_PLAN[2][1], MG_SFX, MG_TOT), run: function (a) {
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-pl');
      }, wait: 4600 },
      { line: mgAt('用語集', 'シーン →'), say: '<b>効果音の用語集</b>を作れば、誰が訳しても シーン はどの章でも同じ英語になります。', run: function (a) {
        mgSide(a, '<div class="hd">効果音の用語集</div>' + MG.map(function (m) { return '<div class="onm-sub"><b>' + m[1] + '</b> → ' + m[5] + '</div>'; }).join(''), 'amber');
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-sd');
      }, wait: 4000 },
      { line: mgAt('まとめ', '物語の音'), say: 'ルール：物語を語る音は<b>描き直し</b>、ほかは<b>注</b>をつけ、一貫させる。', run: function (a) {
        paint(a, mgAll, mgShow(a, 4, 'gloss', true) + ' onm-d3-pl onm-d3-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'onm-register': {
      facts: [
        ['立て込んでおります', '改まった「とても忙しい」。バタバタしておりまして もよく使われるが、やわらかく、くだけた印象'],
        ['概算 gaisan', 'おおまかな見積もり：概算のお見積もり'],
        ['簡潔に kanketsu ni', '手短に、要点をまとめて。書き言葉向け'],
        ['万全 banzen', '十分に準備ができていて、欠けがない：準備は万全です'],
        ['しっかり · きちんと', '改まった日本語でも標準的な擬態語']
      ],
      pitfalls: [
        '取引先に ばっちりです と書くこと。親しみはあるが、多くの初めての相手にはくだけすぎ。',
        'ぎりぎり間に合います と言うこと。リスクに聞こえます。期限までにお送りします と言いましょう。',
        '擬態語はすべてくだけていると考え、しっかり や はっきり まで避けること。'
      ],
      uses: [
        'チャットのメッセージを取引先へのメールに変える。',
        'バタバタやサクッとがあふれる社内の Slack や Teams のチャットを読む。',
        '見積もりを伝える：概算で、約50万円です（例の金額）。'
      ],
      interview: [
        { q: '取引先に「今週はとても忙しい」とどう書く？', a: '今週は立て込んでおりまして、…（続けて予定を：金曜日までにご連絡いたします）。' },
        { q: '改まったメールでも問題ない擬態語を一つ挙げてください。', a: 'しっかり：内容をしっかり確認いたします。きちんと、はっきりも使えます。' }
      ]
    },
    'onm-copy': {
      facts: [
        ['POP', '日本の店で商品の横に置く棚のカードや掲示'],
        ['食感 shokkan', '食感。もちもち食感、サクサク食感はラベルによく出る'],
        ['リフト lift', '（新 − 旧）÷ 旧 をパーセントで：(123 − 90) ÷ 90 = 36.7%'],
        ['景品表示法', '誤解を招く商品表示を規制する日本の法律。公式の情報（消費者庁）を確認'],
        ['米粉 komeko', '米粉']
      ],
      pitfalls: [
        'お客様が使う言葉ではなく、チームの好きな言葉を選ぶこと。',
        '違う店舗での短いテスト一回を証拠と信じること。',
        '商品にない食感を約束すること。'
      ],
      uses: [
        '日本でメニュー、ラベル、ネットショップの商品名を書く。',
        'チェーン全体を変える前に、シンプルな A/B テストを計画する。',
        '訪日客向けに英語の注を添える。'
      ],
      interview: [
        { q: '店舗グループ A は1店舗・1週間あたり90個、B は123個売れました。伸び率は？', a: '(123 − 90) ÷ 90 = 0.367、つまり約 +36.7%。' },
        { q: 'なぜコピー B をすぐ全店で始めない？', a: '店舗によってお客様も棚も違います。決める前にグループを入れ替えて繰り返します。' }
      ]
    },
    'onm-manga': {
      facts: [
        ['描き文字 kakimoji', '効果音など、絵に描き込まれた文字'],
        ['効果音 kōkaon', '効果音全般'],
        ['シーン', 'マンガで静けさを表す記号'],
        ['ドキッ', '胸が一瞬どきりとする（驚き、恋）'],
        ['効果音の用語集', '効果音ごとに決めた英語訳の一覧']
      ],
      pitfalls: [
        'すべての効果音を描き直すこと。高くつき、絵を損なうこともあります。',
        'シーンをある章では “HUSH” のような音で、次の章では “…” で訳すこと。',
        '権利者の承認なしに絵を変えること。'
      ],
      uses: [
        'マンガやウェブトゥーンのローカライズ予算を立てる。',
        '翻訳チームのスタイルガイドを書く。',
        'アニメやゲームの字幕。同じ選択が出てきます。'
      ],
      interview: [
        { q: '効果音108個を1個30分で描き直し、378個に1個3分で注をつけます。何時間？', a: '108 × 30 = 3,240 分 = 54 時間。378 × 3 = 1,134 分 = 18.9 時間。合計 72.9 時間。' },
        { q: '最初に描き直すべき効果音は？', a: '物語を運ぶもの。大事な瞬間にドアがバタンと閉まる、大きな衝突音など。背景の効果音はそのままか、小さな注で。' }
      ]
    }
  });
})();

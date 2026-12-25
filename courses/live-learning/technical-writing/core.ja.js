/* Technical Writing track: Foundations lessons (level 'core'): know your reader, plain sentences,
 * the four kinds of docs, README anatomy.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step highlights note lines found by key
 * with `N.at('key', ...)` (it throws if a key is missing, so notes and steps cannot drift apart; keys are
 * never translated). Steps build on each other and the player replays them when you jump, so a deep link
 * lands on the same picture as playback. Every class and id starts with tw- (CSS: core.css).
 * All people, companies, products and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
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
  var who = function (id, x, y, name, role, t) {
    return I(id, x, y, '<i class="tw-av">' + name.charAt(0) + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 100, cls: 'tw-who ' + t + ' hidden' });
  };
  var mark = function (a, id, m) { a.rm(id, 'tw-ok tw-bad'); if (m) a.add(id, 'tw-' + m); };
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };

  var S = [];

  /* ======================= 1. Know Your Reader ======================= */
  var KR = notes('know-your-reader', [
    ['h', '# 読み手を知る'],
    ['l1', '行動しなければならない人に向けて書く'],
    ['', ''],
    ['h2', '# 知識の呪い'],
    ['c1', '- 他の人が知らないことを忘れてしまう'],
    ['c2', '- 自分の専門用語や説明の抜けが、自分には当たり前に感じる'],
    ['', ''],
    ['h3', '# 書く前の 3 つの質問'],
    ['q1', '- 誰が読むのか？'],
    ['q2', '- 読み手はすでに何を知っているか？'],
    ['q3', '- 読んだ後に何をしなければならないか？'],
    ['', ''],
    ['h4', '# 1 つの事実、3 人の読み手'],
    ['r1', '- 開発者：コードで何を変えるか'],
    ['r2', '- サポート：顧客に何が見え、何を伝えるか'],
    ['r3', '- マネージャー：影響、コスト、判断'],
    ['', ''],
    ['h5', '# 確かめる'],
    ['t1', '- 下書きを実際の読み手 1 人に渡す'],
    ['t2', '- 次にすることを言えるか？']
  ]);
  var UPLOADS = 120000, BIG = 3600, LIMIT = 50;
  var PCT = Math.round(BIG / UPLOADS * 100);
  if (PCT !== 3 || BIG * 100 !== PCT * UPLOADS) throw new Error('know-your-reader: data drifted');
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var KR_COL = [315, 475, 635];
  var KR_READ = [
    { id: 'ren', name: 'Ren', role: '開発者', t: 'blue', ask: '「413」は私のコードにとって何を意味する？', ok: '何を変える？ ✓',
      f: ['HTTP、自社 API', '新しいエンドポイント', 'コードを変える'] },
    { id: 'mai', name: 'Mai', role: 'サポート', t: 'green', ask: '顧客に何と伝える？', ok: '顧客に何と伝える？ ✓',
      f: ['アプリ、顧客', 'ユーザーに見えるもの', '問い合わせに回答'] },
    { id: 'ken', name: 'Ken', role: 'マネージャー', t: 'purple', ask: 'これは問題？ 誰にとって？', ok: '影響とコストは？ ✓',
      f: ['事業目標', '影響とコスト', '日付を承認する'] }
  ];
  var krHtml = KR_READ.map(function (r, k) {
    var x = KR_COL[k];
    return who('tw-kr-' + r.id, x + 25, 18, r.name, r.role, r.t) +
      I('tw-kr-' + r.id + '-ask', x, 112, r.ask, { w: 150, cls: 'tw-bub tw-kr-need gray hidden' }) +
      I('tw-kr-' + r.id + '-f', x, 170,
        '<div class="field"><i>知っている</i>' + r.f[0] + '</div><div class="field"><i>必要</i>' + r.f[1] + '</div><div class="field"><i>すること</i>' + r.f[2] + '</div>',
        { w: 150, cls: 'card tw-kr-f ' + r.t + ' hidden' });
  }).join('');
  var KR_DOC = {
    self: 'FYI: &gt;50MB → 6/1 から 413。chunked PUT を使って。',
    ren: '6 月 1 日から、API は <b>HTTP 413</b> を返します。対象は ' + LIMIT + ' MB を超えるアップロードです。大きなファイルはマルチパート用エンドポイント <code>/v2/parts</code> に送ってください。',
    mai: '6 月 1 日から、 ' + LIMIT + ' MB を超えるファイルをアップロードした顧客には「ファイルが大きすぎます」と表示されます。大きなファイルを自動で分割するアプリ <b>4.1</b> への更新を案内してください。',
    ken: fmt('アップロードの <b>{p}%</b>（週 {u} 件中 {b} 件）が {l} MB を超えています。追加コストはありません。サポートには返信テンプレートが 1 つ必要です。', { p: PCT, b: num(BIG), u: num(UPLOADS), l: LIMIT })
  };
  var krDoc = function (a, head, body, t) {
    a.text('tw-kr-doc-h', head); a.set('tw-kr-doc-b', body); tone(a, 'tw-kr-doc', t);
  };
  S.push({
    level: 'core', id: 'know-your-reader', title: '読み手を知る', pillar: '読み手', file: 'know-your-reader.md',
    tag: '1 つの事実でも<b>読み手ごとに別の文面</b>が必要です。誰が読むか、何を知っているか、何をすべきかを問いましょう。',
    code: KR.code,
    html:
      who('tw-kr-yui', 14, 18, 'Yui', 'ライター', 'amber') +
      I('tw-kr-fact', 118, 18, '<div class="hd">事実</div><div class="tw-txt">6 月 1 日から ' + LIMIT + ' MB を超えるアップロードはブロックされます。</div>', { w: 175, cls: 'card amber hidden' }) +
      I('tw-kr-doc', 14, 130, '<div class="hd" id="tw-kr-doc-h"></div><div class="tw-txt" id="tw-kr-doc-b"></div>', { w: 280, cls: 'card gray tw-doc hidden' }) +
      krHtml +
      I('tw-kr-qs', 14, 320, '<span class="chip blue">1 · 誰が読む？</span><span class="chip blue">2 · 何を知っている？</span><span class="chip blue">3 · 何をすべき？</span>', { w: 620, cls: 'tw-chips hidden' }) +
      I('tw-kr-test', 14, 356, '<span class="chip green">✓ 読み手テスト：全員が次にすることを言える</span>', { w: 620, cls: 'tw-chips hidden' }) +
      moral('tw-kr-moral', '行動する読み手に向けて書く'),
    steps: [
      { line: KR.at('h', 'l1'), say: 'Yui には伝えたい事実が 1 つあります。6 月 1 日から、<b>' + LIMIT + ' MB</b> を超えるアップロードはブロックされます。3 人がこの連絡を読みます。', run: function (a) {
        a.show('tw-kr-yui tw-kr-fact tw-kr-ren tw-kr-mai tw-kr-ken');
      }, wait: 3400 },
      { line: KR.at('h2', 'c1', 'c2'), say: '最初の下書きは<b>自分向け</b>に書かれています。「413」や「chunked PUT」は彼女には当たり前でも、読み手にはそうではありません。', run: function (a) {
        a.show('tw-kr-doc'); krDoc(a, '下書き 1 · 宛先：自分', KR_DOC.self, 'red');
        KR_READ.forEach(function (r) { a.show('tw-kr-' + r.id + '-ask'); mark(a, 'tw-kr-' + r.id, 'bad'); });
      }, wait: 3800 },
      { line: KR.at('h3', 'q1', 'q2', 'q3'), say: 'そこで書き直す前に<b>3 つの質問</b>をします。誰が読むか、すでに何を知っているか、次に何をしなければならないか。', run: function (a) {
        a.show('tw-kr-qs'); a.flash('tw-kr-qs');
      }, wait: 3600 },
      { line: KR.at('h4', 'r1'), say: '開発者の <b>Ren</b> には、正確なエラーコードと使うべきエンドポイントを。HTTP は知っているので説明は不要です。', run: function (a) {
        krDoc(a, '宛先：Ren · 開発者', KR_DOC.ren, 'blue');
        a.text('tw-kr-ren-ask', KR_READ[0].ok); tone(a, 'tw-kr-ren-ask', 'blue'); mark(a, 'tw-kr-ren', 'ok');
      }, wait: 4000 },
      { line: KR.at('r2'), say: 'サポートの <b>Mai</b> には、顧客の画面に何が表示され、何と伝えればよいかを。HTTP コードは一切書きません。', run: function (a) {
        krDoc(a, '宛先：Mai · サポート', KR_DOC.mai, 'green');
        a.text('tw-kr-mai-ask', KR_READ[1].ok); tone(a, 'tw-kr-mai-ask', 'green'); mark(a, 'tw-kr-mai', 'ok');
      }, wait: 4000 },
      { line: KR.at('r3'), say: 'マネージャーの <b>Ken</b> には、影響を受けるユーザー数（' + num(BIG) + ' ÷ ' + num(UPLOADS) + ' = <b>' + PCT + '%</b>）、コスト、そして彼が判断すべきことを。', run: function (a) {
        krDoc(a, '宛先：Ken · マネージャー', KR_DOC.ken, 'purple');
        a.text('tw-kr-ken-ask', KR_READ[2].ok); tone(a, 'tw-kr-ken-ask', 'purple'); mark(a, 'tw-kr-ken', 'ok');
      }, wait: 4200 },
      { line: KR.at('q2', 'q3'), say: '同じ事実から 3 つの文面。変わるのは、それぞれの読み手が<b>知っていること</b>、<b>必要なこと</b>、<b>すべきこと</b>です。', run: function (a) {
        a.show('tw-kr-ren-f tw-kr-mai-f tw-kr-ken-f'); a.flash('tw-kr-ren-f tw-kr-mai-f tw-kr-ken-f');
      }, wait: 4000 },
      { line: KR.at('h5', 't1', 't2'), say: '送る前に、Yui はそれぞれの文面を<b>実際の読み手 1 人</b>に見せます。質問せずに次にすることを言えれば、伝わっています。', run: function (a) {
        a.show('tw-kr-test');
        a.send('tw-kr-doc', 'tw-kr-ren', '✉'); a.later(250, function () { a.send('tw-kr-doc', 'tw-kr-mai', '✉'); });
        a.later(500, function () { a.send('tw-kr-doc', 'tw-kr-ken', '✉'); });
      }, wait: 3600 },
      { say: '自分ではなく、<b>行動する読み手</b>に向けて書きましょう。', run: function (a) {
        a.show('tw-kr-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Plain Sentences ======================= */
  var PS = notes('plain-sentences', [
    ['h', '# 平易な文'],
    ['l1', '読み手は流し読みする：余分な言葉は注意力を奪う'],
    ['', ''],
    ['h2', '# 回りくどい表現を削る'],
    ['w1', '- 「〜の場合においては」→「〜なら」'],
    ['w2', '- 「〜することが必要である」→「〜してください」'],
    ['w3', '- 何も足さない言葉は消す'],
    ['', ''],
    ['h3', '# 能動態'],
    ['p1', '- 受動態は誰が行うかを隠す：「クリックされる必要がある」'],
    ['p2', '- 能動態は行う人を示す：「リンクをクリックする」'],
    ['p3', '- 読み手に語りかける：「あなた」'],
    ['', ''],
    ['h4', '# 1 文に 1 つの考え'],
    ['s1', '- 目的を先に、次に操作'],
    ['s2', '- 長い文は「そして」「〜するもの」で分ける'],
    ['', ''],
    ['h5', '# 同じものには同じ言葉'],
    ['t1', '- 用語を 1 つ選んで使い続ける'],
    ['t2', '- リンク、URL、ハイパーリンクと言い換えない'],
    ['', ''],
    ['h6', '# 平易は幼稚ではない'],
    ['k1', '- 同じ事実を、少ない言葉で'],
    ['k2', '- 翻訳もしやすくなる']
  ]);
  /* word counts of the four English versions (checked offline); v4 is two sentences of 10 + 6 words */
  var WORDS = [38, 25, 18, 16], V4_SENT = [10, 6];
  var CUT = Math.round((WORDS[0] - WORDS[3]) / WORDS[0] * 100);
  var AVG = WORDS[3] / V4_SENT.length;
  if (V4_SENT[0] + V4_SENT[1] !== WORDS[3] || CUT !== 58 || AVG !== 8) throw new Error('plain-sentences: data drifted');
  var PS_V = [
    'ユーザーがパスワードのリセットの開始を希望する場合においては、登録済みのメールアドレス宛てに送信がなされたリンクが 24 時間の期間内にクリックされることが必要である。',
    'ユーザーがパスワードの<mark class="tw-wd">リセットの開始を希望する場合においては</mark>、登録済みのメールアドレス宛てに<mark class="tw-wd">送信がなされた</mark>リンクが <mark class="tw-wd">24 時間の期間内に</mark>クリックされる<mark class="tw-wd">ことが必要である</mark>。',
    'ユーザーがパスワードをリセットしたいなら、登録済みのメールアドレスに送信されたリンクが 24 時間以内にクリックされなければならない。',
    'ユーザーがパスワードをリセットしたいなら、<mark class="tw-pv">登録済みのメールアドレスに送信されたリンクが 24 時間以内にクリックされなければならない</mark>。',
    'パスワードをリセットしたい場合は、メールでお送りしたリンクを 24 時間以内に<mark class="tw-ok">クリックしてください</mark>。',
    'パスワードをリセットするには、メールのリンクをクリックしてください。リンクの有効期限は 24 時間です。'
  ];
  var psHead = function (v, w, s) { return fmt('第 {v} 版 · 英語原文 {w} 語 · {s}', { v: v, w: w, s: s }); };
  var psCols = WORDS.map(function (w, k) {
    return '<div class="tw-ps-col"><span>v' + (k + 1) + '</span><div class="tw-bar"><i class="tw-fill ' + (k ? 'blue' : 'red') + '" id="tw-ps-f' + k + '"></i></div><b id="tw-ps-v' + k + '">' + w + '</b></div>';
  }).join('');
  var psBar = function (a, upto) {
    WORDS.forEach(function (w, k) {
      a.css('tw-ps-f' + k, 'width', k <= upto ? Math.round(w / 40 * 100) + '%' : '0%');
      if (k <= upto) a.show('tw-ps-v' + k); else a.hide('tw-ps-v' + k);
    });
    if (upto === WORDS.length - 1) tone(a, 'tw-ps-f3', 'green');
  };
  var psSay = function (a, head, html, t) { a.text('tw-ps-h', head); a.set('tw-ps-b', html); tone(a, 'tw-ps-card', t); };
  S.push({
    level: 'core', id: 'plain-sentences', title: '平易な文', pillar: '文体', file: 'plain-sentences.md',
    tag: '回りくどい表現を削り、<b>能動態</b>を使い、<b>1 文に 1 つの考え</b>を：38 語が 16 語になります。',
    code: PS.code,
    html:
      I('tw-ps-card', 14, 18, '<div class="hd" id="tw-ps-h"></div><div class="tw-txt" id="tw-ps-b"></div>', { w: 500, cls: 'card gray tw-doc hidden' }) +
      I('tw-ps-m', 534, 18, '<div class="hd">版ごとの語数（英語原文）</div>' + psCols + '<div class="tw-sub" id="tw-ps-cut"></div>', { w: 250, cls: 'card gray hidden' }) +
      I('tw-ps-sw', 14, 226, '<div class="hd">回りくどい → 平易</div>' +
        '<div class="field"><i>〜の場合においては</i><b>〜なら</b></div>' +
        '<div class="field"><i>〜を希望する</i><b>〜したい</b></div>' +
        '<div class="field"><i>〜することが必要である</i><b>〜してください</b></div>' +
        '<div class="field"><i>24 時間の期間内に</i><b>24 時間以内に</b></div>', { w: 360, cls: 'card amber tw-ps-sw hidden' }) +
      I('tw-ps-tm', 392, 226, '<div class="hd">1 つのものに 1 つの言葉</div>' +
        '<div class="tw-ln tw-bad" id="tw-ps-t0"><b>リンク</b>をクリック… <b>URL</b> を開く… <b>ハイパーリンク</b>の期限切れ…</div>' +
        '<div class="tw-ln tw-good" id="tw-ps-t1"><b>リンク</b>をクリック… <b>リンク</b>を開く… <b>リンク</b>の期限切れ…</div>' +
        '<div class="tw-sub">読み手は、3 つの言葉を 3 つの別物だと考えます。</div>', { w: 392, cls: 'card purple hidden' }) +
      moral('tw-ps-moral', '短く、能動態で、1 文に 1 つの考え'),
    steps: [
      { line: PS.at('h', 'l1'), say: 'ヘルプページにこう書かれています。1 文で <b>' + WORDS[0] + ' 語</b>（英語原文）あり、読み手に必要な操作は最後に埋もれています。', run: function (a) {
        a.show('tw-ps-card tw-ps-m'); psSay(a, psHead(1, WORDS[0], '原文'), PS_V[0], 'red'); psBar(a, 0);
      }, wait: 4000 },
      { line: PS.at('h2', 'w1', 'w2'), say: 'まず<b>回りくどい表現</b>を探します。1 語で済むことを何語も使っている部分です。', run: function (a) {
        a.text('tw-ps-b', PS_V[1]); tone(a, 'tw-ps-card', 'amber');
      }, wait: 3600 },
      { line: PS.at('w3'), say: 'それぞれを短い言葉に置き換えます。意味は同じで、<b>' + (WORDS[0] - WORDS[1]) + ' 語少なく</b>なります。', run: function (a) {
        a.show('tw-ps-sw'); psSay(a, psHead(2, WORDS[1], '短い表現に'), PS_V[2], 'amber'); psBar(a, 1);
      }, wait: 3800 },
      { line: PS.at('h3', 'p1'), say: '誰がリンクをクリックするのでしょう？「クリックされなければならない」は<b>受動態</b>で、行動すべき人を隠しています。', run: function (a) {
        a.text('tw-ps-b', PS_V[3]); tone(a, 'tw-ps-card', 'red');
      }, wait: 3600 },
      { line: PS.at('p2', 'p3'), say: '<b>能動態</b>にして読み手に語りかけます：「リンクをクリックしてください」「あなたのパスワード」。これで ' + WORDS[2] + ' 語です。', run: function (a) {
        psSay(a, psHead(3, WORDS[2], '能動態、「あなた」'), PS_V[4], 'blue'); psBar(a, 2);
      }, wait: 3800 },
      { line: PS.at('h4', 's1', 's2'), say: '1 つの考えに 1 つの文を：<b>目的と操作</b>を先に、期限はその後に。 ' + WORDS[3] + ' 語を短い 2 文で。', run: function (a) {
        psSay(a, psHead(4, WORDS[3], '2 文'), PS_V[5], 'green'); psBar(a, 3);
      }, wait: 4000 },
      { line: PS.at('h5', 't1', 't2'), say: '<b>1 つのものには 1 つの言葉</b>を。リンクなら毎回リンクと呼びます。新しい言葉を使うと、読み手は別のものだと考えます。', run: function (a) {
        a.show('tw-ps-tm'); a.flash('tw-ps-t1');
      }, wait: 4000 },
      { line: PS.at('h6', 'k1', 'k2'), say: '同じ事実で、<b>' + CUT + '% 少ない語数</b>、1 文あたり約 ' + AVG + ' 語です。平易な文は翻訳もしやすくなります。', run: function (a) {
        a.set('tw-ps-cut', fmt('{a} → {b} 語 · −{c}%', { a: WORDS[0], b: WORDS[3], c: CUT })); tone(a, 'tw-ps-m', 'green');
      }, wait: 3800 },
      { say: '<b>短く</b>、<b>能動態で</b>、1 文に 1 つの考え。', run: function (a) {
        a.show('tw-ps-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Four Kinds of Docs ======================= */
  var DT = notes('doc-types', [
    ['h', '# 4 種類のドキュメント'],
    ['l1', 'Diátaxis：読み手が必要とするもので、ページを分類する'],
    ['l2', '行うのか、知るのか？ 学ぶのか、働くのか？'],
    ['', ''],
    ['h2', '# チュートリアル：やってみて学ぶ'],
    ['a1', '- 必ずうまくいく、案内付きのレッスン'],
    ['', ''],
    ['h3', '# ハウツーガイド：仕事でやる'],
    ['b1', '- 1 つの実際の目標にたどり着く手順'],
    ['', ''],
    ['h4', '# リファレンス：仕事で使う事実'],
    ['c1', '- 正確で、網羅的で、引きやすい'],
    ['', ''],
    ['h5', '# 解説：理解する'],
    ['d1', '- なぜこう動くのか、背景'],
    ['', ''],
    ['h6', '# 混ぜない'],
    ['m1', '- 4 つ全部をこなすページは誰の役にも立たない'],
    ['m2', '- 分けて、ページ同士をリンクする']
  ]);
  var DT_Q = [
    { id: 'tut', name: 'チュートリアル', sub: '行う · 学ぶとき', t: 'blue', x: 300, y: 36, ask: '「初心者です。最初のアプリ作りを手伝ってください。」', pc: '手順 1：インストール' },
    { id: 'how', name: 'ハウツーガイド', sub: '行う · 働くとき', t: 'green', x: 545, y: 36, ask: '「API キーをローテーションするには？」', pc: '対処：トークンの誤り' },
    { id: 'exp', name: '解説', sub: '知る · 学ぶとき', t: 'purple', x: 300, y: 214, ask: '「なぜ読み取りは結果整合性なのですか？」', pc: '同期の仕組み' },
    { id: 'ref', name: 'リファレンス', sub: '知る · 働くとき', t: 'amber', x: 545, y: 214, ask: '「timeout にはどんな値を指定できますか？」', pc: '表：全オプション' }
  ];
  var DT_ORDER = ['tut', 'how', 'ref', 'exp'];
  var dtQ = function (id) { for (var k = 0; k < DT_Q.length; k++) if (DT_Q[k].id === id) return DT_Q[k]; throw new Error('doc-types: ' + id); };
  var dtHtml = DT_Q.map(function (q) {
    return I('tw-dt-' + q.id, q.x, q.y, '<div class="hd">' + q.name + '</div><div class="tw-sub">' + q.sub + '</div>', { w: 235, h: 170, cls: 'card tw-dt-q gray' });
  }).join('') + DT_Q.map(function (q, k) {
    return I('tw-dt-' + q.id + '-ask', 14, 30 + k * 72, q.ask, { w: 215, cls: 'tw-bub tw-dt-ask ' + q.t + ' hidden' });
  }).join('') + DT_Q.map(function (q, k) {
    return I('tw-dt-' + q.id + '-pc', 32, 106 + k * 40, q.pc, { w: 200, cls: 'tw-dt-pc ' + q.t + ' hidden' });
  }).join('');
  var dtFile = function (a, id) {
    var q = dtQ(id);
    a.show('tw-dt-' + id + '-ask'); a.move('tw-dt-' + id + '-ask', q.x + 10, q.y + 58);
    tone(a, 'tw-dt-' + id, q.t); a.add('tw-dt-' + id, 'tw-lit');
    DT_Q.forEach(function (o) { if (o.id !== id) a.rm('tw-dt-' + o.id, 'tw-lit'); });
  };
  S.push({
    level: 'core', id: 'doc-types', title: '4 種類のドキュメント', pillar: '構成', file: 'doc-types.md',
    tag: 'チュートリアル、ハウツーガイド、リファレンス、解説は<b>別々のニーズ</b>に応えます。ページを分けましょう。',
    code: DT.code,
    html:
      I('tw-dt-ax1', 300, 8, '学ぶとき', { w: 235, cls: 'tw-dt-ax' }) +
      I('tw-dt-ax2', 545, 8, '働くとき', { w: 235, cls: 'tw-dt-ax' }) +
      dtHtml +
      I('tw-dt-mix', 14, 30, '<div class="hd">はじめに（1 ページ）</div>', { w: 250, h: 270, cls: 'card red hidden' }) +
      I('tw-dt-nav', 14, 318, '<span class="chip blue">チュートリアル</span><span class="chip green">ハウツーガイド</span><span class="chip amber">リファレンス</span><span class="chip purple">解説</span>', { w: 270, cls: 'tw-chips hidden' }) +
      moral('tw-dt-moral', '1 ページに 1 つのニーズ'),
    steps: [
      { line: DT.at('h', 'l1', 'l2'), say: '読み手はそれぞれ違うニーズを持ってやって来ます。<b>Diátaxis</b> フレームワークは、行うのか知るのか、学ぶのか働くのか、という 2 つの問いでドキュメントを分類します。', run: function (a) {
        a.flash('tw-dt-tut tw-dt-how tw-dt-exp tw-dt-ref');
      }, wait: 4000 },
      { line: DT.at('h2', 'a1'), say: '新しいユーザーは<b>やってみて学びたい</b>のです。チュートリアルは案内付きのレッスンです。手順はすべて書き手が選び、必ずうまくいかなければなりません。', run: function (a) {
        dtFile(a, 'tut');
      }, wait: 3800 },
      { line: DT.at('h3', 'b1'), say: '仕事中の人には<b>実際の目標</b>があります。ハウツーガイドはそこにたどり着く手順を示し、基本はわかっている前提で書きます。', run: function (a) {
        dtFile(a, 'how');
      }, wait: 3800 },
      { line: DT.at('h4', 'c1'), say: '正確な<b>事実を 1 つ</b>知りたい人もいます。リファレンスは辞書のように網羅的で、淡々としていて、検索しやすいものです。', run: function (a) {
        dtFile(a, 'ref');
      }, wait: 3800 },
      { line: DT.at('h5', 'd1'), say: '<b>なぜかを理解したい</b>人もいます。解説は背景、設計の理由、トレードオフを伝えます。', run: function (a) {
        dtFile(a, 'exp');
      }, wait: 3800 },
      { line: DT.at('h6', 'm1'), say: '問題は、<b>1 ページで 4 つ全部をやろうとする</b>ときに起こります。レッスンがオプション表や理論のたびに止まってしまいます。', run: function (a) {
        DT_Q.forEach(function (q) { a.rm('tw-dt-' + q.id, 'tw-lit'); });
        a.show('tw-dt-mix'); a.flash('tw-dt-mix');
        DT_ORDER.forEach(function (id) { a.show('tw-dt-' + id + '-pc'); });
      }, wait: 4000 },
      { line: DT.at('m2'), say: '<b>分けましょう。</b>各部分を合うページの種類へ移し、ページ同士をリンクします。', run: function (a) {
        DT_ORDER.forEach(function (id, k) {
          var q = dtQ(id);
          a.later(200 * k, function () { a.move('tw-dt-' + id + '-pc', q.x + 18, q.y + 126); });
        });
        a.later(900, function () { a.hide('tw-dt-mix'); });
      }, wait: 4000 },
      { line: DT.at('l1'), say: '多くのドキュメントサイトは、この 4 つを<b>ナビゲーション</b>に表示しています。読み手はクリックする前にどこを見ればよいかわかります。', run: function (a) {
        a.show('tw-dt-nav'); a.flash('tw-dt-nav');
      }, wait: 3600 },
      { say: '<b>1 ページに 1 つのニーズ。</b>ほかはリンクで。', run: function (a) {
        a.show('tw-dt-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 4. README Anatomy ======================= */
  var RM = notes('readme-anatomy', [
    ['h', '# README の構成'],
    ['l1', 'プロジェクトの玄関'],
    ['', ''],
    ['h2', '# 初めての人の疑問'],
    ['a1', '- これは何？ 自分向け？'],
    ['a2', '- 5 分で動かせる？'],
    ['a3', '- どこで助けを得られる？'],
    ['', ''],
    ['h3', '# セクションの順番'],
    ['s1', '- 名前 + 1 行：何をするものか、誰向けか'],
    ['s2', '- インストール：正確なコマンドとバージョン'],
    ['s3', '- クイックスタート：動く最小の例'],
    ['s4', '- 使い方と設定'],
    ['s5', '- ヘルプ、コントリビュート、ライセンス'],
    ['', ''],
    ['h4', '# 正しく保つ'],
    ['k1', '- クリーンなマシンでクイックスタートを実行する'],
    ['k2', '- コードと同じプルリクエストで更新する']
  ]);
  /* minutes for a newcomer to get a first successful run (fictional team measurement) */
  var RM_MIN = [45, 25, 8, 5], RM_SAVE = [20, 17, 3];
  RM_SAVE.forEach(function (s, k) { if (RM_MIN[k] - s !== RM_MIN[k + 1]) throw new Error('readme-anatomy: data drifted'); });
  var RM_SEC = [
    ['tw-rm-s1', '# kumo-cli', 'ビルド成果物をターミナルから Kumo ストレージにアップロード。開発者と CI ジョブ向け。'],
    ['tw-rm-s2', '## インストール', '<code>pip install kumo-cli</code> · Python 3.10 以降が必要'],
    ['tw-rm-s3', '## クイックスタート', '<code>kumo login</code> の後に <code>kumo push ./dist</code> → 「✓ 3 files uploaded」'],
    ['tw-rm-s4', '## 使い方', '<code>--bucket</code> · <code>--dry-run</code> · トークンは <code>KUMO_TOKEN</code> に'],
    ['tw-rm-s5', '## ヘルプ · コントリビュート · ライセンス', '#kumo-help で質問 · CONTRIBUTING.md を参照 · MIT']
  ];
  var rmHtml = RM_SEC.map(function (s) {
    return '<div class="tw-ln tw-off" id="' + s[0] + '"><b>' + s[1] + '</b>' + s[2] + '</div>';
  }).join('');
  var rmTime = function (a, k, t) {
    a.css('tw-rm-tf', 'width', Math.round(RM_MIN[k] / 45 * 100) + '%'); a.set('tw-rm-tv', RM_MIN[k] + ' 分'); tone(a, 'tw-rm-tf', t);
  };
  var rmSec = function (a, k) { a.rm(RM_SEC[k][0], 'tw-off'); a.add(RM_SEC[k][0], 'tw-good'); RM_SEC.forEach(function (s, j) { if (j !== k) a.rm(s[0], 'tw-good'); }); };
  S.push({
    level: 'core', id: 'readme-anatomy', title: 'README の構成', pillar: 'README', file: 'readme-anatomy.md',
    tag: 'README は 3 つの疑問に順番に答えます：<b>これは何か</b>、<b>どう動かすか</b>、<b>どこで助けを得るか</b>。',
    code: RM.code,
    html:
      I('tw-rm-doc', 14, 18, '<div class="hd">README.md</div><div class="tw-ln tw-bad tw-mono" id="tw-rm-old"><b># kumo-cli</b>wiki を見てください。</div>' + rmHtml,
        { w: 360, cls: 'card gray tw-doc tw-rm hidden' }) +
      who('tw-rm-sam', 420, 18, 'Sam', 'チームの新メンバー', 'blue') +
      I('tw-rm-q1', 540, 22, 'これは何？ 自分向け？', { w: 240, cls: 'tw-bub gray hidden' }) +
      I('tw-rm-q2', 540, 64, '5 分で動かせる？', { w: 240, cls: 'tw-bub gray hidden' }) +
      I('tw-rm-q3', 540, 106, 'どこで助けを得られる？', { w: 240, cls: 'tw-bub gray hidden' }) +
      I('tw-rm-time', 420, 170, '<div class="hd">初めて動かせるまでの時間</div>' +
        '<div class="tw-mrow"><span>Sam</span><div class="tw-bar"><i class="tw-fill red" id="tw-rm-tf"></i></div><b id="tw-rm-tv"></b></div>',
        { w: 360, cls: 'card gray hidden' }) +
      I('tw-rm-ci', 420, 262, '<div class="hd">CI · readme-check</div><div class="tw-ln tw-good tw-mono">クリーンなコンテナ → インストール → クイックスタート → ✓ 成功</div>',
        { w: 360, cls: 'card green hidden' }) +
      moral('tw-rm-moral', '何か、どう動かすか、どこに助けがあるか'),
    steps: [
      { line: RM.at('h', 'l1'), say: 'Sam はチームに加わり、<b>kumo-cli</b> を開きます。README には「wiki を見てください」としかありません。一度動かすのに ' + RM_MIN[0] + ' 分かかりました。', run: function (a) {
        a.show('tw-rm-doc tw-rm-sam tw-rm-time'); rmTime(a, 0, 'red'); mark(a, 'tw-rm-sam', 'bad');
      }, wait: 4000 },
      { line: RM.at('h2', 'a1', 'a2', 'a3'), say: '初めての人はみな同じ<b>3 つの疑問</b>を持ちます。良い README は、その順番で答えます。', run: function (a) {
        a.show('tw-rm-q1 tw-rm-q2 tw-rm-q3'); tone(a, 'tw-rm-q1 tw-rm-q2 tw-rm-q3', 'amber');
      }, wait: 3600 },
      { line: RM.at('h3', 's1'), say: 'まず名前と<b>1 行の説明</b>：何をするものか、誰向けか。Sam は数秒で、これが自分向けのツールだとわかります。', run: function (a) {
        a.add('tw-rm-old', 'tw-off'); rmSec(a, 0); tone(a, 'tw-rm-q1', 'green'); a.text('tw-rm-q1', 'これは何？ ✓');
      }, wait: 3800 },
      { line: RM.at('s2'), say: '<b>インストール</b>は、正確なコマンドとバージョンをコピーできる形で。初めて動かすまでの時間は ' + RM_MIN[1] + ' 分です。', run: function (a) {
        rmSec(a, 1); rmTime(a, 1, 'amber');
      }, wait: 3600 },
      { line: RM.at('s3'), say: '<b>クイックスタート</b>：動く最小の例と、表示されるはずの出力。今や ' + RM_MIN[2] + ' 分です。', run: function (a) {
        rmSec(a, 2); rmTime(a, 2, 'green'); tone(a, 'tw-rm-q2', 'green'); a.text('tw-rm-q2', '動かせる？ ✓');
      }, wait: 3800 },
      { line: RM.at('s4'), say: '<b>使い方</b>には、よく使うオプションを載せます。長い説明は、リンク先の完全なドキュメントに置けます。', run: function (a) {
        rmSec(a, 3);
      }, wait: 3400 },
      { line: RM.at('s5'), say: '最後に、<b>助けを得る</b>場所、貢献の方法、ライセンス。Sam が動かせるまで ' + RM_MIN[3] + ' 分です。', run: function (a) {
        rmSec(a, 4); rmTime(a, 3, 'green'); tone(a, 'tw-rm-q3', 'green'); a.text('tw-rm-q3', '助けはどこ？ ✓'); mark(a, 'tw-rm-sam', 'ok');
      }, wait: 3800 },
      { line: RM.at('h4', 'k1', 'k2'), say: '<b>正しく</b>保つ：CI ジョブがクリーンなマシンでクイックスタートを実行するので、壊れた README はビルドを失敗させます。', run: function (a) {
        RM_SEC.forEach(function (s) { a.rm(s[0], 'tw-good'); }); a.show('tw-rm-ci'); a.flash('tw-rm-ci');
      }, wait: 3800 },
      { say: 'README が答えること：<b>これは何か</b>、<b>どう動かすか</b>、<b>助けはどこか</b>。', run: function (a) {
        a.show('tw-rm-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'know-your-reader': {
      facts: [
        ['読み手', 'ドキュメントを読む人たちと、その人たちが読んでから行うこと'],
        ['知識の呪い', '一度知ってしまうと、知らない状態を想像しにくくなること'],
        ['ペルソナ', '典型的な読み手の短く現実的な人物像：役割、スキル、目標'],
        ['読み手テスト', '実際の読み手が下書きを使う様子を見て、止まったり質問したりした箇所を記録する']
      ],
      pitfalls: [
        '「全員」に向けて 1 つの文面を書き、ある人には専門的すぎ、別の人には中身が薄すぎる。',
        '読み手がすでに知っていることを説明し、知らないことを飛ばす。',
        '読み手が次に何をすべきかを言わずに終わる。'
      ],
      uses: [
        '製品の変更を、開発者・サポート・マネージャーに知らせるとき。',
        'ヘルプページの深さを決めるとき：初心者向けか、上級者向けか。',
        '障害の報告を、顧客向けとエンジニア向けに分けて書くとき。'
      ],
      interview: [
        { q: 'ドキュメントに何を載せるか、どう決めますか？', a: '読み手から始めます。誰か、何を知っているか、読んだ後に何をしなければならないか。その行動に役立つものは残し、それ以外は削るかリンク先に移します。' },
        { q: 'ドキュメントが機能しているか、どう確かめますか？', a: '下書きを実際の読み手 1〜2 人に渡して観察します。私に聞かずに答えを見つけ、作業を終えられるか。止まった箇所を直します。' }
      ]
    },
    'plain-sentences': {
      facts: [
        ['平易な言葉（プレーンランゲージ）', '読み手が最初に読んだときに理解できる文章'],
        ['能動態', '主語が動作をする：「リンクをクリックする」「サーバーがコードを送る」'],
        ['受動態', '動作が主語に対して行われる：「リンクがクリックされなければならない」'],
        ['名詞化', '動詞を名詞にしたもの：「インストールする」ではなく「インストールを実施する」']
      ],
      pitfalls: [
        '長い言葉の方がプロらしく聞こえると思い込む。実際には読み手を遅くするだけ。',
        '1 つのものに 3 つの名前（リンク、URL、ハイパーリンク）を使い、3 つ別物があると思わせる。',
        '削りすぎて、必要な条件（期限など）まで消えてしまう。'
      ],
      uses: [
        'エラーメッセージやボタンのラベル。',
        'ノンネイティブが読む、または機械翻訳されるヘルプページ。',
        '人が実際に従わなければならない規程や利用規約。'
      ],
      interview: [
        { q: '受動態を使ってよいのはどんなときですか？', a: '動作する人が重要でない、またはわからないときです。例：「ファイルは毎分保存されます」。手順では能動態を使い、読み手が自分で行動すべきだとわかるようにします。' },
        { q: '長い文をどう短くしますか？', a: '回りくどい表現を削り、名詞化した語を動詞に戻し、能動態にしてから、1 文に 1 つの考えになるよう分けます。' }
      ]
    },
    'doc-types': {
      facts: [
        ['Diátaxis', 'Daniele Procida によるフレームワーク。ドキュメントをチュートリアル、ハウツーガイド、リファレンス、解説に分ける'],
        ['チュートリアル', '学習志向：初心者のための案内付きレッスン'],
        ['ハウツーガイド', '目標志向：実際の問題を 1 つ解決する手順'],
        ['リファレンス', '情報志向：正確な記述。コードから生成されることも多い'],
        ['解説', '理解志向：背景、概念、理由']
      ],
      pitfalls: [
        '途中で全オプションを並べるチュートリアル。初心者が迷子になる。',
        '事実ではなく意見や経緯でいっぱいのリファレンス。',
        '仕事中の読み手がすでに知っている基本を教えるハウツーガイド。'
      ],
      uses: [
        '新しいドキュメントサイトのナビゲーションを設計するとき。',
        '新しいページを書く前に、どこに置くかを決めるとき。',
        '古いドキュメントの棚卸し：ページごとに種類を付け、混ざったものを分ける。'
      ],
      interview: [
        { q: 'チュートリアルとハウツーガイドの違いは？', a: 'チュートリアルは安全に選ばれた道筋で初心者に教えます。ハウツーガイドは基本を知っている人が仕事で特定の目標にたどり着くのを助けます。' },
        { q: 'リファレンスと解説を分けるのはなぜですか？', a: 'リファレンスの読み手は正確な事実を 1 つ、すぐに知りたいのです。背景を混ぜると遅くなります。一方「なぜ」を知りたい人には、落ち着いて読める専用のページが必要です。' }
      ]
    },
    'readme-anatomy': {
      facts: [
        ['README', 'リポジトリで最初に目にするファイル。通常は Markdown'],
        ['クイックスタート', '何もない状態から、動く結果を 1 つ得るまでの最短の道'],
        ['バッジ', 'README の先頭にある小さな状態表示の画像（ビルド、バージョン、ライセンス）'],
        ['CONTRIBUTING.md', '変更の提案方法を説明する別ファイル']
      ],
      pitfalls: [
        'wiki へのリンクしかない README。wiki は古くなっていることが多い。',
        '作者のマシンでは動いたが、依存関係が抜けているインストール手順。',
        '読み手が何も動かしていないうちから並ぶ、オプションの壁。'
      ],
      uses: [
        'README でツールを試すかどうかが決まる、オープンソースプロジェクト。',
        '新しいメンバーが初日に動かせるようにする、社内サービス。',
        '顧客と共有するサンプルコードのリポジトリ。'
      ],
      interview: [
        { q: 'README の最初には何を書きますか？', a: '名前と、何をするものか・誰向けかを示す 1 行。次にインストールとクイックスタート。詳細やリファレンスは後ろか、リンク先のドキュメントに置きます。' },
        { q: 'README が古くならないようにするには？', a: 'クリーンなマシンでクイックスタートを自動テストし、コード変更と同じプルリクエストで README を更新します。' }
      ]
    }
  });
})();

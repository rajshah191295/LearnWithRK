/* AI for Everyday Work track: Intermediate lessons (level 'mid'): research with sources, writing and
 * editing in English and Japanese, summarising meetings and documents, spreadsheet analysis.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines,
 * looked up by their full text with `at` (it throws if a line is missing, so notes and steps cannot drift).
 * Every lesson draws its picture with one scene(a, k) function: step k paints the whole end state of
 * step k, so a deep link or a jump lands on the same picture as playback.
 * Every class and id starts with taieveryday-mid- (CSS: intermediate.css).
 * The assistant is provider-neutral. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'taieveryday-mid-';
  var ST = 'taieveryday-mid-ok taieveryday-mid-bad taieveryday-mid-warn taieveryday-mid-info';
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('full line a', 'full line b') -> index (or array of indexes) of each note line */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the stage items listed in `on`; hide the other items of the lesson */
  var painter = function (all) {
    return function (a, on) {
      var list = on ? on.split(' ') : [];
      var off = all.filter(function (id) { return list.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (list.length) a.show(list.join(' '));
    };
  };
  /* inner elements: on / off without leaving a gap */
  var vis = function (a, id, on) { if (on) a.rm(id, P + 'off'); else a.add(id, P + 'off'); };
  /* row status: '' | ok | bad | warn | info, with a badge text */
  var mark = function (a, row, badge, st, label) { a.rm(row, ST); if (st) a.add(row, P + st); a.text(badge, st ? label : ''); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= 1. Research with Sources ======================= */
  var rsCode = [
    '# 出典つきのリサーチ',
    '出典のない答えは手がかりであって、事実ではない',
    '',
    '# 出典を求める',
    '- 主張ごとに出典リンクを求める',
    '- 各出典の日付も求める',
    '',
    '# 出典はすべて開く',
    '- そのページに本当に書いてある?',
    '- 間違ったリンクや架空のリンクもある',
    '',
    '# 主張ごとに印をつける',
    '- 確認済み: 出典に書いてある',
    '- 見つからない: 出典に書いていない',
    '- 古い: 当時は正しくても今は違うかも',
    '',
    '# 二次情報より一次情報',
    '- 一次情報: 元の報告書やデータ',
    '- 二次情報: それを紹介するブログや記事',
    '- たどって元の情報まで行く',
    '',
    '# 使う前に',
    '- 確認済みの主張だけを使う',
    '- リンクはメモに残しておく'
  ];
  var rsAt = finder(rsCode, 'research-sources');
  var YEAR_NOW = 2026, YEAR_OLD = 2019, AGE = YEAR_NOW - YEAR_OLD;
  var CLAIMS = [
    { t: 'Hoshi の冷凍餃子は ¥398', hd: '[1] hoshi.example · 公式 · 2026', note: '価格ページに餃子 ¥398 と載っています。' },
    { t: 'Sora は春に 10% 値下げした', hd: '[2] news.example · 記事 · 2026', note: '記事は新工場の話です。値下げの記述はなし。' },
    { t: '冷凍食品は市場の 12%', hd: '[3] stats.example · 報告書 · 2019', note: '数値は 2019 年のもので、7 年前です。' },
    { t: '買い物客は価格より味を重視', hd: '[4] blog.example · ブログ · 2026', note: 'ある調査を引用したブログ記事です。' }
  ];
  /* claim states after each step (index = step) */
  var RS_STATE = [
    [], ['', '', '', ''], ['ok', '', '', ''], ['ok', 'bad', '', ''], ['ok', 'bad', 'warn', ''],
    ['ok', 'bad', 'warn', 'info'], ['ok', 'bad', 'warn', 'ok'], ['ok', 'bad', 'warn', 'ok'], ['ok', 'bad', 'warn', 'ok']
  ];
  var RS_LABEL = { ok: '✓ 確認済み', bad: '✗ 記載なし', warn: '⏳ 古いデータ', info: '↪ 二次情報' };
  var rsEnd = RS_STATE[RS_STATE.length - 1];
  var rsUse = rsEnd.filter(function (s) { return s === 'ok'; }).length;
  if (AGE !== 7 || CLAIMS.length !== 4 || rsUse !== 2 || CLAIMS.length - rsUse !== 2) throw new Error('research-sources: data');
  var rsAll = [P + 'rs-q', P + 'rs-ans', P + 'rs-s0', P + 'rs-s1', P + 'rs-s2', P + 'rs-s3', P + 'rs-moral'];
  var rsPaint = painter(rsAll);
  var rsScene = function (a, k) {
    var on = [P + 'rs-q'];
    if (k >= 1) on.push(P + 'rs-ans');
    var src = Math.min(Math.max(k - 1, 0), 4);
    for (var j = 0; j < src; j++) on.push(P + 'rs-s' + j);
    if (k >= 8) on.push(P + 'rs-moral');
    rsPaint(a, on.join(' '));
    var st = RS_STATE[Math.min(k, RS_STATE.length - 1)];
    CLAIMS.forEach(function (c, j) { var s = st[j] || ''; mark(a, P + 'rs-c' + j, P + 'rs-b' + j, s, RS_LABEL[s]); });
    vis(a, P + 'rs-chain', k >= 6);
    vis(a, P + 'rs-tally', k >= 7);
  };
  S.push({
    level: 'mid', id: 'research-sources', title: '出典つきのリサーチ', pillar: 'リサーチ', file: 'research-sources.md',
    tag: '<b>主張ごとに出典</b>を求め、一つずつ開いて、出典に本当に書いてあることだけを使います。',
    code: rsCode.join('\n'),
    html:
      I(P + 'rs-q', 20, 18, '<div class="hd">Kawabe Foods からの質問</div><div class="' + P + 'txt">競合の冷凍食品ブランドの価格は? 買い物客はなぜそれを選ぶ?</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I(P + 'rs-ans', 20, 112, '<div class="hd">アシスタントの答え</div>' +
        CLAIMS.map(function (c, j) {
          return '<div class="' + P + 'row" id="' + P + 'rs-c' + j + '"><span>' + c.t + ' <sup>[' + (j + 1) + ']</sup></span><em id="' + P + 'rs-b' + j + '"></em></div>';
        }).join('') +
        '<div class="' + P + 'tally ' + P + 'off" id="' + P + 'rs-tally"><b>使う:</b> 主張 1 と 4 · <b>要確認:</b> 主張 2 と 3</div>',
        { w: 370, cls: 'card gray hidden' }) +
      CLAIMS.map(function (c, j) {
        return I(P + 'rs-s' + j, 420, 18 + j * 78, '<div class="hd">' + c.hd + '</div><div class="' + P + 'txt">' + c.note + '</div>' +
          (j === 3 ? '<div class="' + P + 'chain ' + P + 'off" id="' + P + 'rs-chain">→ 元の情報: Mirai Research の調査 (2026) ✓</div>' : ''),
          { w: 360, cls: 'card gray hidden' });
      }).join('') +
      moral(P + 'rs-moral', '出典なしは事実にあらず。リンクはすべて開く'),
    steps: [
      { line: rsAt('# 出典つきのリサーチ', '出典のない答えは手がかりであって、事実ではない'), say: '顧客の Kawabe Foods が Aiko に競合の価格を尋ねます。アシスタントの最初の答えは<b>手がかり</b>であって、まだ事実ではありません。', run: function (a) { rsScene(a, 0); }, wait: 3400 },
      { line: rsAt('# 出典を求める', '- 主張ごとに出典リンクを求める', '- 各出典の日付も求める'), say: 'Aiko は主張ごとに<b>出典と日付</b>を求めます。番号つきの主張が 4 つ返ってきます。', run: function (a) { rsScene(a, 1); a.flash(P + 'rs-ans'); }, wait: 3400 },
      { line: rsAt('# 出典はすべて開く', '- そのページに本当に書いてある?'), say: '出典 1 を<b>開きます</b>。公式の価格ページに確かに餃子 ¥398 と載っています: <b>確認済み</b>です。', run: function (a) { rsScene(a, 2); a.flash(P + 'rs-s0'); }, wait: 3400 },
      { line: rsAt('- 間違ったリンクや架空のリンクもある', '- 見つからない: 出典に書いていない'), say: '出典 2 は実在する記事ですが、値下げにはまったく触れていません。この主張は<b>ページに記載なし</b>です。', run: function (a) { rsScene(a, 3); a.flash(P + 'rs-s1'); }, wait: 3600 },
      { line: rsAt('- 古い: 当時は正しくても今は違うかも'), say: '出典 3 は 2019 年、7 年前のものです。今の市場はまったく違うかもしれません: <b>古いデータ</b>です。', run: function (a) { rsScene(a, 4); a.flash(P + 'rs-s2'); }, wait: 3400 },
      { line: rsAt('# 二次情報より一次情報', '- 一次情報: 元の報告書やデータ', '- 二次情報: それを紹介するブログや記事'), say: '出典 4 は調査を引用したブログです。これは<b>二次情報</b>、つまり他人によるデータの読み方です。', run: function (a) { rsScene(a, 5); a.flash(P + 'rs-s3'); }, wait: 3400 },
      { line: rsAt('- たどって元の情報まで行く'), say: 'Aiko はたどって<b>元の調査</b>にたどり着きます。同じ内容が書いてあるので、主張 4 は確認済みになります。', run: function (a) { rsScene(a, 6); a.flash(P + 'rs-chain'); }, wait: 3400 },
      { line: rsAt('# 使う前に', '- 確認済みの主張だけを使う', '- リンクはメモに残しておく'), say: '結果: 使える主張は <b>' + rsUse + ' / ' + CLAIMS.length + '</b> 件です。残りの 2 件は質問として戻し、リンクはメモに残します。', run: function (a) { rsScene(a, 7); a.flash(P + 'rs-tally'); }, wait: 3600 },
      { line: rsAt('出典のない答えは手がかりであって、事実ではない'), say: '<b>出典なしは事実にあらず</b>: 顧客に届く前に、リンクをすべて開きましょう。', run: function (a) { rsScene(a, 8); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Writing and Editing, EN and JP ======================= */
  var weCode = [
    '# 書く・直す (英語と日本語)',
    '文面の責任はあなた。アシスタントは下書き役',
    '',
    '# メモから下書きする',
    '- 事実・読み手・目的を伝える',
    '- 短い初稿を頼む',
    '',
    '# トーンを直す',
    '- 誰が読むか、どの程度かしこまるかを伝える',
    '- 余計な言葉を削り、自分らしさは残す',
    '',
    '# 事実を確認する',
    '- 名前・日付・金額を一つずつ',
    '- 日付は誤読されない形で書く',
    '',
    '# 日英バイリンガル',
    '- 顧客向けメールは敬語で頼む',
    '- 同じ事実を両方の言語で確認する',
    '',
    '# 送る前に',
    '- 社外向けの文はネイティブが読む',
    '- 署名するのはあなた自身'
  ];
  var weAt = finder(weCode, 'write-edit-bilingual');
  var AMOUNT = 1250000, MAN = AMOUNT / 10000;
  if (MAN !== 125 || num(AMOUNT) !== '1,250,000') throw new Error('write-edit-bilingual: data');
  var EN = [
    'Hi Noriko! Quick heads-up: the tasting is now on 12 March. Quote is about ¥1.25M. Let me know!',
    'Dear Ms Ishida, The tasting has moved to 12 March. Our quote is ¥1,250,000 (excluding tax). Could you confirm by Friday? Kind regards, Aiko Mori',
    'Dear Ms Ishida, The tasting has moved to 3 December 2026. Our quote is ¥1,250,000 (excluding tax). Could you confirm by Friday? Kind regards, Aiko Mori'
  ];
  var JA = '株式会社カワベフーズ 石田様<br>いつもお世話になっております。<br>試食会の日程を 2026年12月3日 に変更いたしました。<br>' +
    'お見積りは ' + MAN + '万円(税抜)です。<br>金曜日までにご確認いただけますでしょうか。';
  var FACTS = ['名前', '日付', '金額'];
  /* fact checks after each step: [EN, JP] per fact */
  var WE_CHECK = { 3: [['ok', ''], ['bad', ''], ['ok', '']], 4: [['ok', ''], ['ok', ''], ['ok', '']], 6: [['ok', 'ok'], ['ok', 'ok'], ['ok', 'ok']] };
  var WE_LABEL = { ok: '✓', bad: '✗' };
  var weAll = [P + 'we-notes', P + 'we-en', P + 'we-chk', P + 'we-ja', P + 'we-rev', P + 'we-moral'];
  var wePaint = painter(weAll);
  var weScene = function (a, k) {
    var on = [P + 'we-notes'];
    if (k >= 1) on.push(P + 'we-en');
    if (k >= 3) on.push(P + 'we-chk');
    if (k >= 5) on.push(P + 'we-ja');
    if (k >= 7) on.push(P + 'we-rev');
    if (k >= 8) on.push(P + 'we-moral');
    wePaint(a, on.join(' '));
    var v = k < 2 ? 0 : (k < 4 ? 1 : 2);
    a.text(P + 'we-enb', EN[v]);
    a.text(P + 'we-tn', v === 0 ? 'トーン: カジュアル、チャット風' : 'トーン: 丁寧、顧客向け');
    a.rm(P + 'we-tn', ST); a.add(P + 'we-tn', P + (v === 0 ? 'warn' : 'ok'));
    a.rm(P + 'we-en', 'gray green amber'); a.add(P + 'we-en', v === 0 ? 'amber' : (v === 2 ? 'green' : 'gray'));
    var ck = WE_CHECK[k >= 6 ? 6 : (k >= 4 ? 4 : 3)];
    FACTS.forEach(function (f, j) {
      ['e', 'j'].forEach(function (c, i) {
        var s = ck[j][i];
        a.rm(P + 'we-' + c + j, ST); if (s) a.add(P + 'we-' + c + j, P + s);
        a.text(P + 'we-' + c + j, s ? WE_LABEL[s] : '–');
      });
    });
  };
  S.push({
    level: 'mid', id: 'write-edit-bilingual', title: '書く・直す (英語と日本語)', pillar: '文章', file: 'write-edit.md',
    tag: '<b>下書きと翻訳</b>はアシスタントに任せ、トーンを決めて<b>名前・日付・金額をすべて確認</b>するのはあなたです。',
    code: weCode.join('\n'),
    html:
      I(P + 'we-notes', 20, 18, '<div class="hd">Aiko のメモ</div><div class="' + P + 'txt">宛先: Kawabe Foods 石田様<br>試食会は 12/3 に変更<br>見積り ¥' + num(AMOUNT) + ' (税抜)<br>依頼: 金曜までに確認</div>',
        { w: 250, cls: 'card blue hidden' }) +
      I(P + 'we-en', 290, 18, '<div class="hd">英語の下書き</div><div class="' + P + 'txt" id="' + P + 'we-enb"></div>' +
        '<div class="' + P + 'tone" id="' + P + 'we-tn"></div>', { w: 490, cls: 'card gray hidden' }) +
      I(P + 'we-chk', 20, 190, '<div class="hd">事実チェック</div>' +
        '<div class="' + P + 'grid ' + P + 'ghd"><span></span><i>英</i><i>日</i></div>' +
        FACTS.map(function (f, j) {
          return '<div class="' + P + 'grid"><span>' + f + '</span><i id="' + P + 'we-e' + j + '"></i><i id="' + P + 'we-j' + j + '"></i></div>';
        }).join(''), { w: 250, cls: 'card gray hidden' }) +
      I(P + 'we-ja', 290, 190, '<div class="hd">日本語版 (敬語)</div><div class="' + P + 'txt" lang="ja">' + JA + '</div>',
        { w: 490, cls: 'card purple hidden' }) +
      I(P + 'we-rev', 20, 340, '<div class="' + P + 'txt">✓ 送る前に、ネイティブの上田さんが日本語を読みました。</div>', { w: 250, cls: 'card green hidden' }) +
      moral(P + 'we-moral', '下書きはアシスタント、事実確認と署名はあなた'),
    steps: [
      { line: weAt('# 書く・直す (英語と日本語)', '文面の責任はあなた。アシスタントは下書き役'), say: 'Aiko は顧客の石田様に、試食会の日程変更を伝えなければなりません。これが彼女の<b>メモ</b>です: 事実、読み手、依頼。', run: function (a) { weScene(a, 0); }, wait: 3400 },
      { line: weAt('# メモから下書きする', '- 事実・読み手・目的を伝える', '- 短い初稿を頼む'), say: 'メモを渡して<b>短い初稿</b>を頼みます。速いのですが、友だちとのチャットのような文面です。', run: function (a) { weScene(a, 1); a.flash(P + 'we-en'); }, wait: 3600 },
      { line: weAt('# トーンを直す', '- 誰が読むか、どの程度かしこまるかを伝える', '- 余計な言葉を削り、自分らしさは残す'), say: '読み手を伝えます: 「顧客、かしこまって、短く」。新しい下書きは<b>丁寧</b>で、金額も正確です。', run: function (a) { weScene(a, 2); a.flash(P + 'we-tn'); }, wait: 3600 },
      { line: weAt('# 事実を確認する', '- 名前・日付・金額を一つずつ'), say: '次は<b>事実チェック</b>。名前 ✓、金額 ✓、でも日付は ✗: メモの「12/3」は 12 月 3 日の意味なのに、下書きは <b>12 March (3 月 12 日)</b> にしていました。', run: function (a) { weScene(a, 3); a.flash(P + 'we-e1'); }, wait: 4000 },
      { line: weAt('- 日付は誤読されない形で書く'), say: '誰も誤読できない形で日付を書きます: <b>3 December 2026</b>。これで英語では 3 つの事実がすべて合格です。', run: function (a) { weScene(a, 4); a.flash(P + 'we-enb'); }, wait: 3400 },
      { line: weAt('# 日英バイリンガル', '- 顧客向けメールは敬語で頼む'), say: '顧客のチームは日本語で読むので、顧客向けメールにふさわしい丁寧なビジネス日本語、<b>敬語</b>版を頼みます。', run: function (a) { weScene(a, 5); a.flash(P + 'we-ja'); }, wait: 3600 },
      { line: weAt('- 同じ事実を両方の言語で確認する'), say: '日本語でも<b>同じ事実</b>を確認します: 石田様、2026年12月3日、そして ' + MAN + '万円 = ¥' + num(AMOUNT) + '。', run: function (a) { weScene(a, 6); a.flash(P + 'we-j0 ' + P + 'we-j1 ' + P + 'we-j2'); }, wait: 3800 },
      { line: weAt('# 送る前に', '- 社外向けの文はネイティブが読む', '- 署名するのはあなた自身'), say: '社外向けの文は、まず<b>ネイティブ</b>が読みます。署名するのは Aiko なので、一語一語に責任を持つのも Aiko です。', run: function (a) { weScene(a, 7); a.flash(P + 'we-rev'); }, wait: 3600 },
      { line: weAt('文面の責任はあなた。アシスタントは下書き役'), say: 'アシスタントは<b>下書き</b>、事実を確認して<b>署名</b>するのはあなたです。', run: function (a) { weScene(a, 8); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Summarising Meetings and Documents ======================= */
  var smCode = [
    '# 会議と文書の要約',
    '要約は正しくなければ役に立たない',
    '',
    '# 決まった形で頼む',
    '- 決定事項',
    '- アクション: 担当者 + 期限',
    '- 未決事項',
    '',
    '# 元の記録と照合する',
    '- どの項目も元の発言を指せること',
    '- 担当者の発言なし? 「担当: 未定」と書く',
    '- 日付は推測でなく発言から',
    '',
    '# 長い文書',
    '- 要点をページ番号つきで頼む',
    '- 重要な判断の根拠ページは自分で読む',
    '',
    '# 送る',
    '- 1 日以内に共有する',
    '- 「誤りや漏れはありませんか?」と聞く'
  ];
  var smAt = finder(smCode, 'summarise-meetings');
  var TR = [
    ['石田', 'パイロットは 1 月に始めましょう。'],
    ['Dev', '賛成です。1 月で大丈夫です。'],
    ['Aiko', '試食会場は 12/10 までに私が予約します。'],
    ['石田', '誰かが費用表を送るべきですね。'],
    ['Dev', '広告の予算はありますか?'],
    ['石田', 'それは来週決めましょう。']
  ];
  /* summary items: section, text, transcript lines behind it, invented owner? */
  var ITEMS = [
    { sec: 0, t: 'パイロットは 1 月開始', src: [0, 1], bad: false },
    { sec: 1, t: 'Aiko が試食会場を予約 · 12/10', src: [2], bad: false },
    { sec: 1, t: 'Dev が費用表を送付 · 金曜', fix: '費用表の送付 · 担当: 未定 · 期限: 未定', src: [3], bad: true },
    { sec: 2, t: '広告予算は? 来週決定', src: [4, 5], bad: false }
  ];
  var SECS = ['決定事項', 'アクション', '未決事項'];
  var smBad = ITEMS.filter(function (x) { return x.bad; }).length;
  var smOk = ITEMS.length - smBad;
  if (TR.length !== 6 || ITEMS.length !== 4 || smBad !== 1 || smOk !== 3) throw new Error('summarise-meetings: data');
  /* which item is checked (and its status) after each step */
  var SM_STATE = [
    [], ['', '', '', ''], ['', '', '', ''], ['ok', '', '', ''], ['ok', 'ok', '', ''], ['ok', 'ok', 'bad', ''],
    ['ok', 'ok', 'warn', ''], ['ok', 'ok', 'warn', 'ok'], ['ok', 'ok', 'warn', 'ok'], ['ok', 'ok', 'warn', 'ok']
  ];
  var SM_FOCUS = { 3: 0, 4: 1, 5: 2, 6: 2, 7: 3 };
  var SM_LABEL = { ok: '✓ 発言あり', bad: '✗ 発言なし', warn: '? 送付時に確認' };
  var SM_RES = {
    5: '会議でこのタスクを引き受けた人はいません。要約が担当者と期限をでっち上げました。',
    6: '修正: 担当者と期限は「未定」とし、送付時に決めます。',
    7: ITEMS.length + ' 件中 ' + smOk + ' 件は記録で確認、 ' + smBad + ' 件を修正しました。'
  };
  var smAll = [P + 'sm-tr', P + 'sm-sum', P + 'sm-res', P + 'sm-doc', P + 'sm-send', P + 'sm-moral'];
  var smPaint = painter(smAll);
  var smScene = function (a, k) {
    var on = [P + 'sm-tr'];
    if (k >= 1) on.push(P + 'sm-sum');
    if (k >= 5 && k <= 7) on.push(P + 'sm-res');
    if (k >= 8) on.push(P + 'sm-doc');
    if (k >= 9) on.push(P + 'sm-send', P + 'sm-moral');
    smPaint(a, on.join(' '));
    var st = SM_STATE[Math.min(k, SM_STATE.length - 1)];
    ITEMS.forEach(function (x, j) {
      vis(a, P + 'sm-i' + j, k >= 2);
      var s = st[j] || '';
      mark(a, P + 'sm-i' + j, P + 'sm-b' + j, s, SM_LABEL[s]);
    });
    a.text(P + 'sm-t2', k >= 6 ? ITEMS[2].fix : ITEMS[2].t);
    var f = SM_FOCUS[k];
    TR.forEach(function (t, j) {
      var hit = f !== undefined && ITEMS[f].src.indexOf(j) >= 0;
      a.rm(P + 'sm-l' + j, ST);
      if (hit) a.add(P + 'sm-l' + j, P + (ITEMS[f].bad ? (k === 5 ? 'bad' : 'warn') : 'ok'));
    });
    if (SM_RES[k]) a.text(P + 'sm-res', SM_RES[k]);
    a.rm(P + 'sm-res', 'red amber green'); a.add(P + 'sm-res', k === 5 ? 'red' : (k === 6 ? 'amber' : 'green'));
  };
  S.push({
    level: 'mid', id: 'summarise-meetings', title: '会議と文書の要約', pillar: '要約', file: 'summaries.md',
    tag: '<b>決定事項・アクション・未決事項</b>の形で頼み、どの項目も実際の発言までたどって確かめます。',
    code: smCode.join('\n'),
    html:
      I(P + 'sm-tr', 20, 18, '<div class="hd">議事録 · 30 分の通話</div>' +
        TR.map(function (t, j) { return '<div class="' + P + 'line" id="' + P + 'sm-l' + j + '"><b>' + t[0] + ':</b> ' + t[1] + '</div>'; }).join(''),
        { w: 360, cls: 'card gray hidden' }) +
      I(P + 'sm-sum', 410, 18, '<div class="hd">アシスタントの要約</div>' +
        SECS.map(function (s, n) {
          return '<div class="' + P + 'sec">' + s + '</div>' + ITEMS.map(function (x, j) {
            if (x.sec !== n) return '';
            return '<div class="' + P + 'row ' + P + 'off" id="' + P + 'sm-i' + j + '"><span id="' + P + 'sm-t' + j + '">' + x.t + '</span><em id="' + P + 'sm-b' + j + '"></em></div>';
          }).join('');
        }).join(''), { w: 370, cls: 'card purple hidden' }) +
      I(P + 'sm-res', 20, 300, '', { w: 360, cls: 'card ' + P + 'txt hidden' }) +
      I(P + 'sm-doc', 20, 300, '<div class="hd">50 ページの契約書?</div><div class="' + P + 'txt">要点をページ番号つき (p.4, p.12) で頼み、そのページは自分で読みます。</div>',
        { w: 360, cls: 'card blue hidden' }) +
      I(P + 'sm-send', 410, 300, '<div class="' + P + 'txt">✉ 当日中に送付: 「誤りや漏れはありませんか?」</div>', { w: 370, cls: 'card green hidden' }) +
      moral(P + 'sm-moral', '要約のどの行も、元の記録を指せること'),
    steps: [
      { line: smAt('# 会議と文書の要約', '要約は正しくなければ役に立たない'), say: 'Bluepine と Kawabe Foods の 30 分の通話です。Aiko は要約がほしいのですが、要約は<b>正しく</b>なければ役に立ちません。', run: function (a) { smScene(a, 0); }, wait: 3400 },
      { line: smAt('# 決まった形で頼む', '- 決定事項', '- アクション: 担当者 + 期限', '- 未決事項'), say: '<b>決まった形</b>で頼みます: 決定事項、担当者と期限つきのアクション、未決事項。', run: function (a) { smScene(a, 1); a.flash(P + 'sm-sum'); }, wait: 3400 },
      { line: smAt('- アクション: 担当者 + 期限'), say: '要約が埋まりました: 決定 1 件、アクション 2 件、未決事項 1 件。完璧に見えます。ここから<b>確認</b>します。', run: function (a) { smScene(a, 2); }, wait: 3400 },
      { line: smAt('# 元の記録と照合する', '- どの項目も元の発言を指せること'), say: 'どの項目も<b>元の発言を指せる</b>必要があります。「パイロットは 1 月開始」は石田さんと Dev の発言から: ✓。', run: function (a) { smScene(a, 3); a.flash(P + 'sm-i0'); }, wait: 3400 },
      { line: smAt('- どの項目も元の発言を指せること'), say: 'Aiko は確かに 12/10 までに会場を予約すると言いました。担当者も期限も記録にあります ✓。', run: function (a) { smScene(a, 4); a.flash(P + 'sm-i1'); }, wait: 3400 },
      { line: smAt('- 日付は推測でなく発言から'), say: 'しかし、Dev が費用表を送るとも、金曜までとも、誰も言っていません。要約が担当者と期限を<b>でっち上げた</b>のです。', run: function (a) { smScene(a, 5); a.flash(P + 'sm-i2'); }, wait: 4000 },
      { line: smAt('- 担当者の発言なし? 「担当: 未定」と書く'), say: '<b>担当: 未定</b>、期限: 未定と書き、送付時に確認します。推測の担当者より、正直な空欄のほうがましです。', run: function (a) { smScene(a, 6); a.flash(P + 'sm-t2'); }, wait: 3800 },
      { line: smAt('- 未決事項'), say: '未決事項は Dev と石田さんの発言にたどれます ✓。結果: ' + ITEMS.length + ' 件中 <b>' + smOk + ' 件を確認</b>、 ' + smBad + ' 件を修正しました。', run: function (a) { smScene(a, 7); a.flash(P + 'sm-res'); }, wait: 3600 },
      { line: smAt('# 長い文書', '- 要点をページ番号つきで頼む', '- 重要な判断の根拠ページは自分で読む'), say: '<b>長い文書</b>も同じです: ページ番号を求め、行動の根拠になるページは自分で読みます。', run: function (a) { smScene(a, 8); a.flash(P + 'sm-doc'); }, wait: 3600 },
      { line: smAt('# 送る', '- 1 日以内に共有する', '- 「誤りや漏れはありませんか?」と聞く'), say: '当日中に送り、「誤りや漏れはありませんか?」と聞きます。<b>どの行も元の記録を指せること。</b>', run: function (a) { smScene(a, 9); a.flash(P + 'sm-send'); }, wait: 3600 }
    ]
  });

  /* ======================= 4. Spreadsheet Analysis with AI ======================= */
  var ssCode = [
    '# AI でスプレッドシート分析',
    '計算はシート、説明はアシスタント',
    '',
    '# 列を説明する',
    '- 各列の名前と単位を伝える',
    '- 1 行が何を表すかを伝える',
    '',
    '# 答えではなく数式を頼む',
    '- 東の売上を出す SUMIFS を頼む',
    '- 数式はシートに入れる',
    '',
    '# 一部を手で確かめる',
    '- 1〜2 行を計算し直す',
    '- 文章中の数字は確認するまで推測',
    '',
    '# 合計を突き合わせる',
    '- 部分の合計が全体と一致すること',
    '- 差があれば行かルールが間違っている',
    '',
    '# それから「なぜ?」と聞く',
    '- 理由の候補はアシスタントに出してもらう',
    '- 数字の意味を決めるのはあなた'
  ];
  var ssAt = finder(ssCode, 'spreadsheet-analysis');
  var REG = ['北', '東', '西'], MON = ['10月', '11月'];
  /* [region index, month index, units, price ¥] */
  var ROWS = [[0, 0, 120, 450], [1, 0, 200, 450], [2, 0, 90, 450], [0, 1, 150, 450], [1, 1, 180, 480], [2, 1, 110, 480]];
  var rev = ROWS.map(function (r) { return r[2] * r[3]; });
  var TOTAL = rev.reduce(function (s, v) { return s + v; }, 0);
  var regTot = REG.map(function (n, g) { return ROWS.reduce(function (s, r, j) { return s + (r[0] === g ? rev[j] : 0); }, 0); });
  var byMon = function (g, m) { var j = ROWS.findIndex(function (r) { return r[0] === g && r[1] === m; }); return rev[j]; };
  var growth = REG.map(function (n, g) { return Math.round((byMon(g, 1) / byMon(g, 0) - 1) * 100); });
  /* the assistant's prose answer used the October price for every East row */
  var EAST_GUESS = ROWS.reduce(function (s, r) { return s + (r[0] === 1 ? r[2] * 450 : 0); }, 0);
  var GAP = regTot[1] - EAST_GUESS;
  var SAMPLE = 4;
  if (TOTAL !== 391200 || regTot.join() !== '121500,176400,93300' || regTot[0] + regTot[1] + regTot[2] !== TOTAL ||
      EAST_GUESS !== 171000 || GAP !== 5400 || growth.join() !== '25,-4,30' || rev[SAMPLE] !== 86400) throw new Error('spreadsheet-analysis: data');
  var best = growth.indexOf(Math.max.apply(null, growth));
  var ssAll = [P + 'ss-tab', P + 'ss-cols', P + 'ss-f', P + 'ss-ans', P + 'ss-chk', P + 'ss-gr', P + 'ss-moral'];
  var ssPaint = painter(ssAll);
  var SS_CHK = {
    4: '5 行目を手で計算: ' + ROWS[SAMPLE][2] + ' × ¥' + ROWS[SAMPLE][3] + ' = ¥' + num(rev[SAMPLE]) + ' ✓ E 列と一致',
    5: 'シートの数式の結果は ¥' + num(regTot[1]) + '。文章の答えは ¥' + num(GAP) + ' 足りません: 11 月にも古い ¥450 の価格を使っていました。',
    6: '北 + 東 + 西 = ¥' + num(TOTAL) + ' = E 列の合計 ✓'
  };
  var ssScene = function (a, k) {
    var on = [P + 'ss-tab'];
    if (k >= 1) on.push(P + 'ss-cols');
    if (k >= 2) on.push(P + 'ss-f');
    if (k >= 3) on.push(P + 'ss-ans');
    if (k >= 4 && k <= 6) on.push(P + 'ss-chk');
    if (k >= 7) on.push(P + 'ss-gr');
    if (k >= 8) on.push(P + 'ss-moral');
    ssPaint(a, on.join(' '));
    ROWS.forEach(function (r, j) {
      a.rm(P + 'ss-r' + j, ST);
      if (k === 4 && j === SAMPLE) a.add(P + 'ss-r' + j, P + 'ok');
      if (k === 5 && r[0] === 1) a.add(P + 'ss-r' + j, P + (r[1] === 1 ? 'bad' : 'info'));
    });
    vis(a, P + 'ss-tot', k >= 6);
    if (SS_CHK[k]) a.text(P + 'ss-chk', SS_CHK[k]);
    a.rm(P + 'ss-chk', 'green red'); a.add(P + 'ss-chk', k === 5 ? 'red' : 'green');
    a.rm(P + 'ss-ans', 'gray red green'); a.add(P + 'ss-ans', k >= 5 ? 'red' : 'gray');
    vis(a, P + 'ss-fix', k >= 5);
    REG.forEach(function (n, g) { a.rm(P + 'ss-g' + g, ST); if (k >= 7) a.add(P + 'ss-g' + g, P + (g === best ? 'ok' : (growth[g] < 0 ? 'bad' : 'info'))); });
  };
  var bar = function (g) {
    var w = Math.round(Math.abs(growth[g]) * 3);
    return '<div class="' + P + 'gbar" id="' + P + 'ss-g' + g + '"><span>' + REG[g] + '</span><div class="' + P + 'gtrack"><i style="width:' + w + 'px"></i></div><b>' +
      (growth[g] > 0 ? '+' : '−') + Math.abs(growth[g]) + '%</b></div>';
  };
  S.push({
    level: 'mid', id: 'spreadsheet-analysis', title: 'AI でスプレッドシート分析', pillar: 'データ', file: 'spreadsheet.md',
    tag: '<b>計算はシート</b>、説明はアシスタント: 数式を頼み、1 行を手で確かめ、合計を突き合わせます。',
    code: ssCode.join('\n'),
    html:
      I(P + 'ss-tab', 20, 18, '<div class="hd">sales.xlsx · Kawabe Foods</div><table class="' + P + 'tbl"><tr><th>A 地域</th><th>B 月</th><th>C 数量</th><th>D 単価 ¥</th><th>E 売上 ¥</th></tr>' +
        ROWS.map(function (r, j) {
          return '<tr id="' + P + 'ss-r' + j + '"><td>' + REG[r[0]] + '</td><td>' + MON[r[1]] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + num(rev[j]) + '</td></tr>';
        }).join('') +
        '<tr class="' + P + 'off ' + P + 'totr" id="' + P + 'ss-tot"><td colspan="4">合計</td><td>' + num(TOTAL) + '</td></tr></table>',
        { w: 430, cls: 'card gray hidden' }) +
      I(P + 'ss-cols', 470, 18, '<div class="hd">列の説明</div><div class="' + P + 'txt">1 行 = 1 地域の 1 か月分。C = 販売パック数、D = 1 パックの価格 (¥)、E = C × D。</div>',
        { w: 310, cls: 'card blue hidden' }) +
      I(P + 'ss-f', 470, 122, '<div class="hd">アシスタントの数式</div><code class="' + P + 'code">=SUMIFS(E:E, A:A, "East")</code>',
        { w: 310, cls: 'card purple hidden' }) +
      I(P + 'ss-ans', 470, 206, '<div class="hd">文章での答え</div><div class="' + P + 'txt">「東の売上は合計 ¥' + num(EAST_GUESS) + ' です。」</div>' +
        '<div class="' + P + 'txt ' + P + 'off" id="' + P + 'ss-fix"><b>シート: ¥' + num(regTot[1]) + '</b></div>',
        { w: 310, cls: 'card gray hidden' }) +
      I(P + 'ss-chk', 20, 300, '', { w: 430, cls: 'card ' + P + 'txt hidden' }) +
      I(P + 'ss-gr', 470, 300, '<div class="hd">伸び率 10月 → 11月</div>' + REG.map(function (n, g) { return bar(g); }).join(''),
        { w: 310, cls: 'card gray hidden' }) +
      moral(P + 'ss-moral', '計算はシート、説明はアシスタント、確認はあなた'),
    steps: [
      { line: ssAt('# AI でスプレッドシート分析', '計算はシート、説明はアシスタント'), say: 'Dev の手元に Kawabe の売上が 6 行あります。顧客の質問: 10 月から 11 月で<b>最も伸びた</b>地域は?', run: function (a) { ssScene(a, 0); }, wait: 3400 },
      { line: ssAt('# 列を説明する', '- 各列の名前と単位を伝える', '- 1 行が何を表すかを伝える'), say: 'まず<b>列を説明</b>します: 1 行の意味と各列の単位。これでアシスタントがパック数と円を取り違えることはありません。', run: function (a) { ssScene(a, 1); a.flash(P + 'ss-cols'); }, wait: 3600 },
      { line: ssAt('# 答えではなく数式を頼む', '- 東の売上を出す SUMIFS を頼む', '- 数式はシートに入れる'), say: '答えではなく<b>数式</b>を頼み、シートに入れます。計算はシートが毎回同じやり方で行います。', run: function (a) { ssScene(a, 2); a.flash(P + 'ss-f'); }, wait: 3600 },
      { line: ssAt('- 文章中の数字は確認するまで推測'), say: 'チャットでは、アシスタントが文章でも数字を出します: 「東の売上は ¥' + num(EAST_GUESS) + '。」これは正しいでしょうか?', run: function (a) { ssScene(a, 3); a.flash(P + 'ss-ans'); }, wait: 3400 },
      { line: ssAt('# 一部を手で確かめる', '- 1〜2 行を計算し直す'), say: 'Dev は<b>1 行を手で</b>確かめます: ' + ROWS[SAMPLE][2] + ' × ¥' + ROWS[SAMPLE][3] + ' = ¥' + num(rev[SAMPLE]) + '。シートは正しい値です。', run: function (a) { ssScene(a, 4); a.flash(P + 'ss-r' + SAMPLE); }, wait: 3600 },
      { line: ssAt('- 差があれば行かルールが間違っている'), say: 'しかし数式の結果は ¥' + num(regTot[1]) + '、¥' + num(EAST_GUESS) + ' ではありません。<b>¥' + num(GAP) + ' の差</b>: 文章の答えは 11 月にも古い価格を使っていました。', run: function (a) { ssScene(a, 5); a.flash(P + 'ss-chk'); }, wait: 4000 },
      { line: ssAt('# 合計を突き合わせる', '- 部分の合計が全体と一致すること'), say: '次に<b>突き合わせ</b>ます: 3 地域の合計は ¥' + num(TOTAL) + '、E 列の合計と一致。漏れはありません。', run: function (a) { ssScene(a, 6); a.flash(P + 'ss-tot'); }, wait: 3600 },
      { line: ssAt('# それから「なぜ?」と聞く', '- 理由の候補はアシスタントに出してもらう', '- 数字の意味を決めるのはあなた'), say: '<b>' + REG[best] + '</b> が最も伸びました (+' + growth[best] + '%)。理由の候補はアシスタントが出せますが、報告に何を書くかは Dev が決めます。', run: function (a) { ssScene(a, 7); a.flash(P + 'ss-g' + best); }, wait: 3800 },
      { line: ssAt('計算はシート、説明はアシスタント'), say: '<b>計算はシート</b>、説明はアシスタント、確認はあなたです。', run: function (a) { ssScene(a, 8); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'research-sources': {
      facts: [
        ['一次情報', '元の情報: 企業自身のページ、公的統計、調査報告書の全文'],
        ['二次情報', '一次情報を他人が紹介したもの: ニュース記事、ブログ、要約'],
        ['架空の引用', 'アシスタントは、本物らしいが存在しない、または主張が書かれていないリンクやタイトルを出すことがある'],
        ['出典の日付', '価格・市場規模・ルールは変わる。出典の公開日は必ず記録する']
      ],
      pitfalls: [
        'リンクが付いているだけで、開かずに主張を信じてしまう。',
        '調査そのものではなく、ブログによる調査の解釈を引用する。',
        '何年も前の数字を今の数字のように使う。',
        '確認済みと未確認の主張を、印もなく 1 枚のスライドに混ぜる。'
      ],
      uses: [
        '顧客との打ち合わせ前の競合・価格調査。',
        '提案書の下調べ (最後に出典一覧つき)。',
        '会議で誰かが挙げた数字の確認。'
      ],
      interview: [
        { q: 'アシスタントがリンクつきで事実を 5 つ挙げました。使う前に何をしますか?', a: 'リンクをすべて開き、ページに本当にその主張が書いてあるか確かめ、日付を記録し、元の出典を優先します。確認済みの主張だけを使い、残りには印をつけます。' },
        { q: 'なぜ一次情報を優先するのですか?', a: '伝えられるたびに文脈が抜けたり数字が変わったりします。元の情報には正確な数値、方法、日付があります。' }
      ]
    },
    'write-edit-bilingual': {
      facts: [
        ['依頼内容', '事実・読み手・目的・トーン: 良い下書き依頼に入れる 4 つ'],
        ['敬語', '丁寧な日本語: 丁寧語 (です/ます)、尊敬語 (相手を高める)、謙譲語 (自分をへりくだる)'],
        ['あいまいな日付', '12/3 は日本と米国では 12 月 3 日、英国では 3 月 12 日。月は単語で書く'],
        ['万', '日本語は 1 万単位で数える: ¥1,250,000 = 125万円']
      ],
      pitfalls: [
        '受け手の立場で読み直さずに初稿を送る。',
        '英語だけ確認して、翻訳も同じ事実のままだと思い込む。',
        '相手との関係に対して、トーンがくだけすぎる (または硬すぎる)。',
        'ネイティブの確認なしに機械翻訳の日本語を顧客に送る。'
      ],
      uses: [
        '顧客へのメール、会議の依頼、丁寧なリマインド。',
        '箇条書きのメモを短い報告書にする。',
        '同じお知らせの日本語版と英語版。'
      ],
      interview: [
        { q: '翻訳したメールはどう確認しますか?', a: '動かせない事実 (名前、肩書き、日付、金額、期限) を書き出し、両方の版で一つずつ探します。それからネイティブにトーンを読んでもらいます。' },
        { q: '下書きの依頼には何を入れますか?', a: '事実、読み手、相手にしてほしいこと、トーン、それに文字数の上限があればそれも。' }
      ]
    },
    'summarise-meetings': {
      facts: [
        ['決定事項', '全員が合意したこと。次の行動を変える'],
        ['アクション', '担当者 1 人と期限が、実際に合意されたタスク'],
        ['未決事項', '出たが決まっていないこと。誰がいつ決めるかを書く'],
        ['トレーサビリティ', '要約の各行が、元の発言やページまでたどれること']
      ],
      pitfalls: [
        '誰も言っていない担当者や期限を受け入れる: 要約が空欄を埋めてしまった。',
        '読みやすいが、肝心の意見の食い違いが抜けた要約。',
        '長い文書の要約だけで、重要なページを読まずに動く。',
        '誰も通話を覚えていない何日も後に要約を送る。'
      ],
      uses: [
        '顧客との通話後の議事録 (アクションつき)。',
        '長い契約書・仕様書・報告書の短い要約 (ページ番号つき)。',
        '新メンバー参加時の引き継ぎメモ。'
      ],
      interview: [
        { q: '要約に「Ken が金曜までにファイルを送る」とありますが、覚えがありません。どうしますか?', a: '記録を確認します。誰も言っていなければ「担当: 未定」に変え、送付時に確認します。要約に仕事を割り振らせてはいけません。' },
        { q: '会議の要約はどんな形にすべきですか?', a: '決定事項、担当者と期限つきのアクション、未決事項。どれも実際の発言までたどれること。' }
      ]
    },
    'spreadsheet-analysis': {
      facts: [
        ['SUMIFS', '他の列が条件に合う行について、ある列の値を合計する表計算の関数'],
        ['サンプル確認', '数行を手で計算し直して、ロジックを確かめる'],
        ['突き合わせ', '部分の合計が全体と一致し、抜けや二重計上がないことを確かめる'],
        ['伸び率 %', '(新 − 旧) ÷ 旧 × 100']
      ],
      pitfalls: [
        'アシスタントが文章で書いた数字を、そのまま報告書に写す。',
        '単位を伝えず、パック数・円・千円が混ざる。',
        '匿名化した数行で足りるのに、顧客ファイルを丸ごとアップロードする。',
        '「数式が動いた」で止まり、合計の突き合わせをしない。'
      ],
      uses: [
        '地域別・月別の売上や費用のまとめ。',
        '使ったことのない数式を書いてもらい、説明してもらう。',
        '2 つの報告書の合計が違う理由を探す。'
      ],
      interview: [
        { q: 'なぜ答えではなく数式を頼むのですか?', a: '数式はシートに残り、確認でき、データが変われば再計算されます。チャットの数字はその場限りで、計算違いのこともあります。' },
        { q: '分析が完了したとどう判断しますか?', a: '手で確かめたサンプルが一致し、部分の合計が総計と一致したとき。' }
      ]
    }
  });
})();

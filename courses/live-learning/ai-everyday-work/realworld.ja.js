/* AI for Everyday Work track: Real world lessons (level 'pro'): an AI-assisted client proposal,
 * a mistake caught by checking, and team guidelines for AI use.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s)
 * it illustrates, looked up by their FULL text with `at` (it throws if a line is missing, so the notes
 * and the steps cannot drift apart, in English or in Japanese).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest,
 * and every status text is set again), so a deep link or a jump lands on the same picture as playback.
 * Provider-neutral: "the assistant" is any AI chat assistant. All people, companies and figures are
 * fictional examples. Every class and id starts with taieveryday-pro- (CSS: realworld.css). */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'taieveryday-pro-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('full line a', 'full line b') -> index (or array of indexes) of the note line equal to each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('ai-everyday-work realworld ' + who + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated, without the prefix) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[P + k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    var shown = Object.keys(keep);
    if (shown.length) a.show(shown);
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr, f) { return arr.reduce(function (s, v) { return s + (f ? f(v) : v); }, 0); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var field = function (label, value) { return '<div class="field"><i>' + label + '</i><b>' + value + '</b></div>'; };
  var S = [];

  /* ======================= 1. An AI-Assisted Client Proposal ======================= */
  /* hours per task: before (no assistant) and after (assistant + checks); people keep price & review */
  var CP_TASKS = [
    ['構成案', 4, 1], ['リサーチ', 10, 4], ['初稿', 12, 4],
    ['価格と範囲', 6, 6], ['日英の版', 8, 3], ['レビューゲート', 4, 5]
  ];
  var CP_H0 = sum(CP_TASKS, function (t) { return t[1]; });
  var CP_H1 = sum(CP_TASKS, function (t) { return t[2]; });
  var CP_SAVE = Math.round((CP_H0 - CP_H1) / CP_H0 * 100);
  /* price in tenths of ¥1M, weeks per phase: set by the account lead, never by the assistant */
  var CP_PRICE = [['現状調査', 4, 18], ['3 店舗で試行', 8, 42], ['12 店舗へ展開', 12, 60]];
  var CP_TOTAL = sum(CP_PRICE, function (p) { return p[2]; });
  var CP_WEEKS = sum(CP_PRICE, function (p) { return p[1]; });
  var yenM = function (t) { return '¥' + (t / 10).toFixed(1) + 'M'; };
  var yenMan = function (t) { return comma(t * 10) + '万円'; };
  if (CP_H0 !== 44 || CP_H1 !== 23 || CP_SAVE !== 48 || CP_TOTAL !== 120 || CP_WEEKS !== 24 || yenMan(CP_TOTAL) !== '1,200万円') {
    throw new Error('client-proposal: data drifted');
  }
  var cpCode = [
    '# AI を活用した顧客向け提案書',
    'Bluepine Consulting · 顧客: Kawabe Foods',
    '目標: 12 店舗の食品廃棄を減らす · 執筆期間 5 日',
    '',
    '# 最初のたたき台はアシスタントに',
    '- 構成案: ブリーフから 6 つの章',
    '- 調査: 公開情報だけ、すべて出典つき',
    '- 初稿: 送るためでなく、直すための文章',
    '',
    '# 約束ごとは人が責任を持つ',
    '- 価格・範囲・日程: 担当責任者が決める',
    '- 顧客の事実: 顧客自身のブリーフと照合',
    '- 機密データ: 承認済みツールでのみ扱う',
    '',
    '# 2 つの言語、1 つの意味',
    '- 英語で下書きし、次に日本語版を作る',
    '- 日本語に堪能なレビュアーが語調と敬語を確認',
    '- 数字は両方の版で一致させる',
    '',
    '# 3 つのレビューゲート',
    '- ゲート 1: 事実と出典（アナリスト）',
    '- ゲート 2: 価格と約束（マネージャー）',
    '- ゲート 3: 言語と語調（コーディネーター）',
    '',
    '# 結果',
    '- 作業時間: ' + CP_H0 + ' → ' + CP_H1,
    '- 下書きはアシスタント、承認は人'
  ];
  var cpAt = finder(cpCode, 'client-proposal');

  var CP_STAGES = [['依頼内容', '人'], ['構成案', 'AI'], ['リサーチ', 'AI + 確認'], ['下書き', 'AI'],
    ['価格', '人'], ['日 / 英', 'AI + 確認'], ['レビュー', '人']];
  var CP_SECT = ['概要', 'Kawabe の課題', '私たちの進め方', '計画と価格', '体制', 'リスクと前提'];
  /* section status codes per step */
  var CP_ST = {
    e: ['—', 'gray'], o: ['構成案', 'gray'], r: ['調査済み', 'blue'], d: ['AI 下書き', 'blue'],
    p: ['価格: 未定', 'amber'], h: ['人', 'purple'], c: ['確認済み', 'green'], a: ['承認済み', 'green']
  };
  var CP_STEP = ['eeeeee', 'oooooo', 'oroooo', 'drddpd', 'dcdhhd', 'dcdhhd', 'dcdhhd', 'aaaaaa', 'aaaaaa'];
  var CP_ACTIVE = [0, 1, 2, 3, 4, 4, 5, 6, 7];
  var CP_SIDE = ['brief', 'prompt', 'src', 'draft', 'price', 'data', 'lang', 'gates', 'hours'];
  var CP_ALL = ['doc', 'moral'].concat(CP_SIDE).map(function (k) { return P + 'cp-' + k; });

  var cpSide = function (k, html, t) { return I(P + 'cp-' + k, 410, 86, html, { w: 375, cls: 'card ' + t + ' ' + P + 'side hidden' }); };
  var cpBar = function (t) {
    var sc = 13;
    return '<div class="' + P + 'hrow"><span>' + t[0] + '</span><div class="' + P + 'hbars">' +
      '<i class="' + P + 'h0" style="width:' + t[1] * sc + 'px"></i><em>' + t[1] + ' h</em><br>' +
      '<i class="' + P + 'h1" style="width:' + t[2] * sc + 'px"></i><em>' + t[2] + ' h</em></div></div>';
  };
  var cpPaint = function (step) {
    return function (a) {
      var side = CP_SIDE[step];
      paint(a, CP_ALL, 'cp-doc cp-' + side + (step === CP_SIDE.length - 1 ? ' cp-moral' : ''));
      CP_STAGES.forEach(function (s, k) {
        var act = CP_ACTIVE[step];
        a.rm(P + 'cp-g' + k, P + 'now ' + P + 'done');
        if (k < act) a.add(P + 'cp-g' + k, P + 'done');
        if (k === act) a.add(P + 'cp-g' + k, P + 'now');
      });
      CP_STEP[step].split('').forEach(function (c, k) {
        a.text(P + 'cp-s' + k, CP_ST[c][0]); tone(a, P + 'cp-s' + k, CP_ST[c][1]);
      });
    };
  };
  var cpRun = function (step, extra) {
    var base = cpPaint(step);
    return function (a) { base(a); if (extra) extra(a); };
  };

  S.push({
    level: 'pro', id: 'client-proposal', title: 'AI を活用した顧客向け提案書', pillar: '顧客業務', file: 'client-proposal.md',
    tag: 'アシスタントが<b>たたき台</b>を書き、<b>価格・約束・事実</b>は人が責任を持ち、3 つのゲートで確認します。',
    code: cpCode.join('\n'),
    html:
      CP_STAGES.map(function (s, k) {
        return I(P + 'cp-g' + k, 15 + k * 111, 14, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 104, cls: P + 'stage' });
      }).join('') +
      I(P + 'cp-doc', 15, 86, '<div class="hd">提案書 · Kawabe Foods</div>' +
        CP_SECT.map(function (s, k) {
          return '<div class="' + P + 'sec"><span>' + (k + 1) + '. ' + s + '</span><b class="' + P + 'bdg gray" id="' + P + 'cp-s' + k + '">—</b></div>';
        }).join(''), { w: 380, cls: 'card gray hidden' }) +
      cpSide('brief', '<div class="hd">Kawabe Foods からのブリーフ</div>' +
        field('店舗数', '12') + field('目的', '食品廃棄の削減') + field('提案の期限', '5 日後') + field('担当', 'Aiko Mori'), 'gray') +
      cpSide('prompt', '<div class="hd">構成案のプロンプト</div><p class="' + P + 'quote">「これは顧客のブリーフです。小売業の顧客向け提案書の章立てを 6 つ提案してください。確信のない箇所には [CHECK] と付けてください。」</p>' +
        '<p class="' + P + 'note">価格も顧客ファイルも入れず、ブリーフだけを渡します。</p>', 'blue') +
      cpSide('src', '<div class="hd">調査: すべての事実に出典を</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ Kawabe は 12 店舗を運営 · 顧客のブリーフ</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ 国の食品ロスのデータ · 公式統計ページ</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ 「競合は廃棄を 40% 削減」 · 出典なし</div>' +
        '<p class="' + P + 'note">Dev Patel がリンクを 1 つずつ開きました。出典のない主張は削除しました。</p>', 'blue') +
      cpSide('draft', '<div class="hd">AI 下書き · 4. 計画と価格</div>' +
        '<p class="' + P + 'quote">現状調査、3 店舗での試行、全 12 店舗への展開の 3 段階をご提案します。<mark>[PRICE: Ken が決定]</mark> <mark>[DATES: Ken が決定]</mark></p>' +
        '<p class="' + P + 'note">プロンプトで「価格と日程は空欄にして人に任せる」と指示しました。</p>', 'blue') +
      cpSide('price', '<div class="hd">担当責任者 Ken Ishida が決定</div>' +
        CP_PRICE.map(function (p) { return field(p[0] + ' · ' + p[1] + ' 週', yenM(p[2])); }).join('') +
        '<div class="field ' + P + 'tot"><i>合計 · ' + CP_WEEKS + ' 週</i><b>' + yenM(CP_TOTAL) + '</b></div>', 'purple') +
      cpSide('data', '<div class="hd">アシスタントに何を入れる？</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ ブリーフ、自社の構成案、公開情報</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ 名前と数字を消したメモ</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ Kawabe の売上ファイル（どのツールにもまだ許可なし）</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ 自社の価格表と他の顧客の成果物</div>', 'amber') +
      cpSide('lang', '<div class="hd">英語と日本語を一致させる</div>' +
        field('合計', yenM(CP_TOTAL) + ' = ' + yenMan(CP_TOTAL) + ' ✓') +
        field('期間', CP_WEEKS + ' weeks = ' + CP_WEEKS + '週間 ✓') +
        field('語調', '敬語を確認 ✓') +
        '<p class="' + P + 'note">日本語はアシスタントが下書きし、日本語に堪能な Aiko が語調を直し、すべての数字を確認します。</p>', 'green') +
      cpSide('gates', '<div class="hd">3 つのレビューゲート</div>' +
        field('1 · 事実と出典', 'Dev ✓') + field('2 · 価格と約束', 'Ken ✓') + field('3 · 言語と語調', 'Aiko ✓') +
        '<p class="' + P + 'note">3 つすべての承認がそろうまで、顧客には何も送りません。</p>', 'green') +
      cpSide('hours', '<div class="hd">作業時間: 以前 → アシスタントあり</div>' + CP_TASKS.map(cpBar).join('') +
        '<div class="field ' + P + 'tot"><i>合計</i><b>' + CP_H0 + ' h → ' + CP_H1 + ' h (−' + CP_SAVE + '%)</b></div>', 'gray') +
      moral(P + 'cp-moral', '下書きはアシスタント、約束は人が持つ'),
    steps: [
      { line: cpAt('# AI を活用した顧客向け提案書', 'Bluepine Consulting · 顧客: Kawabe Foods', '目標: 12 店舗の食品廃棄を減らす · 執筆期間 5 日'),
        say: '東京の Bluepine Consulting の Aiko Mori は、Kawabe Foods 向けの提案書を <b>5 日</b>で書きます。テーマは <b>12 店舗</b>の食品廃棄の削減です。',
        run: cpRun(0), wait: 3600 },
      { line: cpAt('# 最初のたたき台はアシスタントに', '- 構成案: ブリーフから 6 つの章'),
        say: 'アシスタントには<b>ブリーフだけ</b>を渡し、6 つの章を頼みます。確信のない箇所には <b>[CHECK]</b> を付けてもらいます。',
        run: cpRun(1), wait: 3600 },
      { line: cpAt('- 調査: 公開情報だけ、すべて出典つき'),
        say: '調査: すべての事実に<b>出典</b>が必要です。Dev はリンクを 1 つずつ開きます。「競合は廃棄を 40% 削減」には出典がないので削除します。',
        run: cpRun(2, function (a) { a.flash(P + 'cp-s1'); }), wait: 4000 },
      { line: cpAt('- 初稿: 送るためでなく、直すための文章'),
        say: '初稿は数分で届きます。これは<b>直すための文章</b>です。価格と日程は、わざと<b>空欄</b>のままです。',
        run: cpRun(3, function (a) { a.flash(P + 'cp-s3'); }), wait: 3800 },
      { line: cpAt('# 約束ごとは人が責任を持つ', '- 価格・範囲・日程: 担当責任者が決める', '- 顧客の事実: 顧客自身のブリーフと照合'),
        say: '約束ごとは人が持ちます。Ken は 3 段階を決めます: <b>' + yenM(CP_TOTAL) + '</b>、期間は <b>' + CP_WEEKS + ' 週間</b>。顧客の事実はブリーフと照合します。',
        run: cpRun(4, function (a) { a.flash(P + 'cp-s3 ' + P + 'cp-s4'); }), wait: 4200 },
      { line: cpAt('- 機密データ: 承認済みツールでのみ扱う'),
        say: 'Kawabe の売上ファイルは、承認済みツールで扱う許可が出るまで<b>入れません</b>。メモは名前と数字を消してから入れます。',
        run: cpRun(5), wait: 4000 },
      { line: cpAt('# 2 つの言語、1 つの意味', '- 英語で下書きし、次に日本語版を作る', '- 日本語に堪能なレビュアーが語調と敬語を確認', '- 数字は両方の版で一致させる'),
        say: '日本語版: アシスタントが下書きし、Aiko が<b>敬語</b>と、 ' + yenM(CP_TOTAL) + ' が <b>' + yenMan(CP_TOTAL) + '</b> になっているかを両方の版で確認します。',
        run: cpRun(6), wait: 4200 },
      { line: cpAt('# 3 つのレビューゲート', '- ゲート 1: 事実と出典（アナリスト）', '- ゲート 2: 価格と約束（マネージャー）', '- ゲート 3: 言語と語調（コーディネーター）'),
        say: '3 つの<b>レビューゲート</b>: 事実、価格と約束、言語。それぞれに担当者が 1 人いて、3 人全員の承認が必要です。',
        run: cpRun(7), wait: 4000 },
      { line: cpAt('# 結果', '- 作業時間: ' + CP_H0 + ' → ' + CP_H1, '- 下書きはアシスタント、承認は人'),
        say: '作業時間は <b>' + CP_H0 + ' 時間から ' + CP_H1 + ' 時間</b>に減りました（−' + CP_SAVE + '%）。価格決めの時間は変わらず、レビューは<b>増えました</b>。',
        run: cpRun(8), wait: 4200 }
    ]
  });

  /* ======================= 2. A Mistake Caught by Checking ======================= */
  var MC_STORES = [['店舗 A', 120], ['店舗 B', 95], ['店舗 C', 140], ['店舗 D', 85]];
  var MC_DUP = 30;                        /* a week-13 subtotal row repeated in the export */
  var MC_BASE = 2000;                     /* kg wasted in the same quarter last year */
  var MC_TRUE = sum(MC_STORES, function (s) { return s[1]; });
  var MC_DRAFT = MC_TRUE + MC_DUP;
  var MC_P0 = Math.round(MC_DRAFT / MC_BASE * 100), MC_P1 = Math.round(MC_TRUE / MC_BASE * 100);
  if (MC_TRUE !== 440 || MC_DRAFT !== 470 || MC_P0 !== 24 || MC_P1 !== 22) throw new Error('mistake-caught: data drifted');

  var mcCode = [
    '# 確認で見つけたミス',
    'Kawabe Foods 向け第 3 四半期の廃棄レポート',
    '店舗データからアシスタントが下書き',
    '',
    '# 下書きは完成しているように見えた',
    '- 整ったレイアウト、自信のある文章',
    '- 見た目が整っていても正しいとは限らない',
    '',
    '# 確認 1: すべての合計を計算し直す',
    '- 元データから数字を足し直す',
    '- ' + MC_DRAFT + ' kg（下書き）、 ' + MC_TRUE + ' kg（元データ）',
    '',
    '# 確認 2: すべての統計に出典を',
    '- 「小売の食品の 30% が廃棄される」: 出典なし',
    '- 出典が見つからないので、その行を削除',
    '',
    '# 確認 3: 日付を計画と照合',
    '- 下書き: 試行は 8 月 31 日に終了',
    '- 計画: 試行は 9 月 30 日に終了',
    '',
    '# 非難しない振り返り',
    '- 「誰が」ではなく「何が」見逃させたかを問う',
    '- エクスポートの重複行、確認手順がなかった',
    '',
    '# 新しい確認手順',
    '- すべてのテンプレートに数字・出典・日付の確認',
    '- 顧客に出す数字は 2 人目が確認'
  ];
  var mcAt = finder(mcCode, 'mistake-caught');

  /* report lines: [draft html, fixed html] (null = removed) */
  var MC_LINES = [
    ['試行 4 店舗の廃棄削減量: <b>' + MC_DRAFT + ' kg</b>', '試行 4 店舗の廃棄削減量: <b>' + MC_TRUE + ' kg</b>'],
    ['基準（' + comma(MC_BASE) + ' kg）比の削減率: <b>' + MC_P0 + '%</b>', '基準（' + comma(MC_BASE) + ' kg）比の削減率: <b>' + MC_P1 + '%</b>'],
    ['業界の調査では小売の食品の 30% が廃棄されている', '削除: 出典が見つからない'],
    ['試行は <b>8 月 31 日</b>に終了', '試行は <b>9 月 30 日</b>に終了']
  ];
  /* per step: line states (d = draft, x = flagged wrong, f = fixed, r = removed) */
  var MC_LS = ['----', 'dddd', 'xxdd', 'ffdd', 'ffrd', 'ffrf', 'ffrf', 'ffrf', 'ffrf', 'ffrf'];
  /* per step: check states for numbers, sources, dates (- not run, x failed, f fixed) */
  var MC_CS = ['---', '---', 'x--', 'f--', 'ff-', 'fff', 'fff', 'fff', 'fff', 'fff'];
  var MC_CHECK = ['数字', '出典', '日付'];
  var MC_CTXT = { '-': ['未実施', 'gray'], x: ['✗ 誤り', 'red'], f: ['✓ 修正済み', 'green'] };
  var MC_SIDE = ['in', 'in', 'tab', 'tab', 'src', 'plan', 'sent', 'root', 'new', 'new'];
  var MC_ALL = ['rep', 'chk', 'moral', 'in', 'tab', 'src', 'plan', 'sent', 'root', 'new', 'dup'].map(function (k) { return P + 'mc-' + k; });

  var mcSide = function (k, html, t) { return I(P + 'mc-' + k, 420, 20, html, { w: 365, cls: 'card ' + t + ' ' + P + 'side hidden' }); };
  var mcRun = function (step, extra) {
    return function (a) {
      var ls = MC_LS[step];
      var on = (ls[0] === '-' ? '' : 'mc-rep mc-chk ') + 'mc-' + MC_SIDE[step] + (step === 3 ? ' mc-dup' : '') + (step === 9 ? ' mc-moral' : '');
      paint(a, MC_ALL, on);
      MC_LINES.forEach(function (l, k) {
        var id = P + 'mc-l' + k, s = ls[k];
        a.rm(id, P + 'bad ' + P + 'good ' + P + 'gone');
        a.text(id, s === 'f' || s === 'r' ? l[1] : l[0]);
        if (s === 'x') a.add(id, P + 'bad');
        if (s === 'f') a.add(id, P + 'good');
        if (s === 'r') a.add(id, P + 'gone');
      });
      MC_CHECK.forEach(function (c, k) {
        var st = MC_CTXT[MC_CS[step][k]];
        a.text(P + 'mc-c' + k, st[0]); tone(a, P + 'mc-c' + k, st[1]);
      });
      a.rm(P + 'mc-rowdup', P + 'bad');
      if (step === 3) a.add(P + 'mc-rowdup', P + 'bad');
      a.text(P + 'mc-tabtot', step >= 3 ? '正しい合計: <b>' + MC_TRUE + ' kg</b>' : '4 店舗を足した合計: <b>' + MC_TRUE + ' kg</b>');
      if (extra) extra(a);
    };
  };

  S.push({
    level: 'pro', id: 'mistake-caught', title: '確認で見つけたミス', pillar: '検証', file: 'mistake-caught.md',
    tag: '整った AI の下書きに、<b>誤った合計</b>、<b>作られた統計</b>、<b>誤った日付</b>がありました。3 つの確認で、顧客より先に見つけました。',
    code: mcCode.join('\n'),
    html:
      I(P + 'mc-rep', 15, 20, '<div class="hd">Q3 レポート · Kawabe Foods · 下書き</div>' +
        MC_LINES.map(function (l, k) { return '<div class="' + P + 'rl" id="' + P + 'mc-l' + k + '">' + l[0] + '</div>'; }).join(''),
        { w: 390, cls: 'card blue hidden' }) +
      I(P + 'mc-chk', 15, 282, '<div class="hd">送る前の確認</div>' +
        MC_CHECK.map(function (c, k) { return '<div class="' + P + 'sec"><span>' + (k + 1) + '. ' + c + '</span><b class="' + P + 'bdg gray" id="' + P + 'mc-c' + k + '">未実施</b></div>'; }).join(''),
        { w: 390, cls: 'card gray hidden' }) +
      mcSide('in', '<div class="hd">金曜 16:00 · 期限は月曜 09:00</div>' +
        '<div class="' + P + 'li">📄 店舗データのエクスポート（スプレッドシート）</div>' +
        '<div class="' + P + 'li">📅 プロジェクト計画</div>' +
        '<p class="' + P + 'quote">「顧客向けに、廃棄削減の試行について第 3 四半期の 1 ページの要約を書いてください。」</p>' +
        '<p class="' + P + 'note">送る前に Dev Patel が下書きを確認します。</p>', 'gray') +
      mcSide('tab', '<div class="hd">元データ: 店舗データのエクスポート</div>' +
        MC_STORES.map(function (s) { return field(s[0], s[1] + ' kg'); }).join('') +
        '<div class="field" id="' + P + 'mc-rowdup"><i>第 13 週の小計（重複）</i><b>' + MC_DUP + ' kg</b></div>' +
        '<p class="' + P + 'note" id="' + P + 'mc-tabtot">4 店舗を足した合計: <b>' + MC_TRUE + ' kg</b></p>', 'purple') +
      I(P + 'mc-dup', 420, 296, '<b>' + MC_TRUE + ' + ' + MC_DUP + ' = ' + MC_DRAFT + '</b> · 重複した行が二重に足されていた', { w: 365, cls: P + 'flag red hidden' }) +
      mcSide('src', '<div class="hd">「30%」はどこから？</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ 顧客のデータにない</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ 自社の調査フォルダにない</div>' +
        '<div class="' + P + 'li ' + P + 'no">✗ アシスタントに出典を聞くと、誰も見つけられない調査名を挙げた</div>' +
        '<p class="' + P + 'note">出典がなければ統計は使わない。その行は削除します。</p>', 'amber') +
      mcSide('plan', '<div class="hd">プロジェクト計画</div>' +
        field('試行開始', '7 月 1 日') + field('試行終了', '9 月 30 日') + field('レポート期限', '終了の 1 週間後') +
        '<p class="' + P + 'note">下書きは「8 月 31 日」と推測していました。計画が正です。</p>', 'blue') +
      mcSide('sent', '<div class="hd">月曜 08:40 · 送信</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ すべての数字を元データまでたどった</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ 出典のない主張はない</div>' +
        '<div class="' + P + 'li ' + P + 'ok">✓ 日付は計画と一致</div>' +
        '<p class="' + P + 'note">顧客は誤った版を一度も見ていません。</p>', 'green') +
      mcSide('root', '<div class="hd">非難しない振り返り: 何が見逃させた？</div>' +
        '<div class="' + P + 'li">1. エクスポートに小計の重複行があった</div>' +
        '<div class="' + P + 'li">2. プロンプトに「添付データだけを使う」と書いていなかった</div>' +
        '<div class="' + P + 'li">3. レポートのテンプレートに確認手順がなかった</div>' +
        '<p class="' + P + 'note">「AI がうそをついた」でも「Dev の不注意」でもなく、プロセスを直します。</p>', 'purple') +
      mcSide('new', '<div class="hd">すべてのレポートテンプレートに新しい確認</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ すべての合計を元データから計算し直す</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ すべての統計に出典リンク、なければ削除</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ 日付と名前を計画と照合</div>' +
        '<div class="' + P + 'li ' + P + 'ok">☐ 顧客に出す数字は 2 人目が承認</div>', 'green') +
      moral(P + 'mc-moral', '整っていても証拠ではない: 数字・出典・日付を確認'),
    steps: [
      { line: mcAt('# 確認で見つけたミス', 'Kawabe Foods 向け第 3 四半期の廃棄レポート', '店舗データからアシスタントが下書き'),
        say: '金曜 16:00。Kawabe Foods 向け第 3 四半期の廃棄レポートの期限は<b>月曜</b>です。アシスタントが店舗データと計画から下書きします。',
        run: mcRun(0), wait: 3600 },
      { line: mcAt('# 下書きは完成しているように見えた', '- 整ったレイアウト、自信のある文章', '- 見た目が整っていても正しいとは限らない'),
        say: '下書きは<b>完成</b>しているように見えます。整っていて、自信があり、期限にも間に合います。でも、整っていることと<b>正しい</b>ことは別です。',
        run: mcRun(1), wait: 3600 },
      { line: mcAt('# 確認 1: すべての合計を計算し直す', '- 元データから数字を足し直す'),
        say: '確認 1: Dev は元データから 4 店舗を足し直します。結果は <b>' + MC_TRUE + ' kg</b> で、 ' + MC_DRAFT + 'ではありません。合計も ' + MC_P0 + '% も誤りです。',
        run: mcRun(2, function (a) { a.flash(P + 'mc-l0 ' + P + 'mc-l1'); }), wait: 4200 },
      { line: mcAt('- ' + MC_DRAFT + ' kg（下書き）、 ' + MC_TRUE + ' kg（元データ）'),
        say: '原因: エクスポートに <b>小計の重複行</b>（ ' + MC_DUP + ' kg）がありました。修正後: ' + MC_TRUE + ' kg、削減率 <b>' + MC_P1 + '%</b>。',
        run: mcRun(3, function (a) { a.flash(P + 'mc-dup'); }), wait: 4000 },
      { line: mcAt('# 確認 2: すべての統計に出典を', '- 「小売の食品の 30% が廃棄される」: 出典なし', '- 出典が見つからないので、その行を削除'),
        say: '確認 2: 「小売の食品の 30% が廃棄される」。誰も<b>出典</b>を見つけられず、アシスタントが挙げた調査は存在しませんでした。この行は削除します。',
        run: mcRun(4, function (a) { a.flash(P + 'mc-l2'); }), wait: 4200 },
      { line: mcAt('# 確認 3: 日付を計画と照合', '- 下書き: 試行は 8 月 31 日に終了', '- 計画: 試行は 9 月 30 日に終了'),
        say: '確認 3: 日付。下書きでは試行の終了は 8 月 31 日ですが、<b>計画</b>では 9 月 30 日です。計画が正です。',
        run: mcRun(5, function (a) { a.flash(P + 'mc-l3'); }), wait: 3800 },
      { say: '月曜 08:40、修正したレポートを送ります。顧客は誤った版を<b>一度も見ていません</b>。',
        run: mcRun(6), wait: 3400 },
      { line: mcAt('# 非難しない振り返り', '- 「誰が」ではなく「何が」見逃させたかを問う', '- エクスポートの重複行、確認手順がなかった'),
        say: '<b>非難しない</b>振り返りでは、「誰が」ではなく「何が」見逃させたかを問います。原因は 3 つ、すべて<b>プロセス</b>にありました。',
        run: mcRun(7), wait: 4000 },
      { line: mcAt('# 新しい確認手順', '- すべてのテンプレートに数字・出典・日付の確認', '- 顧客に出す数字は 2 人目が確認'),
        say: '対策: すべてのレポートテンプレートに<b>チェックリスト</b>を入れ、顧客が見る数字は 2 人目が確認します。',
        run: mcRun(8), wait: 4000 },
      { say: '整っていても証拠ではありません。毎回<b>数字</b>・<b>出典</b>・<b>日付</b>を確認しましょう。',
        run: mcRun(9), wait: 3400 }
    ]
  });

  /* ======================= 3. Team Guidelines for AI Use ======================= */
  var TG_TEAM = 14;
  var TG_SURVEY = [['毎週 AI を使う', 9, 'blue'], ['ルールが不明', 3, 'amber'], ['使ったことがない', 2, 'gray']];
  var TG_AFTER = [['ページに署名', 14, 'green'], ['相談した', 6, 'blue'], ['ヒヤリを報告', 2, 'purple']];
  if (sum(TG_SURVEY, function (s) { return s[1]; }) !== TG_TEAM || TG_AFTER[0][1] !== TG_TEAM) throw new Error('team-guidelines: data drifted');

  var tgCode = [
    '# チームの AI 利用ガイドライン',
    '誰でも守れる 1 ページ',
    '',
    '# なぜ今か',
    '- アシスタントの使い方が人によってばらばら',
    '- ヒヤリハット: 契約書を個人のツールに貼り付けた',
    '',
    '# データを 4 つの区分に分ける',
    '- 公開 · 社内 · 機密 · 厳秘',
    '',
    '# 3 つのリスト',
    '- 許可: 公開・社内データを承認済みツールで',
    '- 事前に相談: 顧客データ、自動で外部に送るもの',
    '- 禁止: 厳秘データ、秘密情報、個人アカウント',
    '',
    '# 責任は人が持つ',
    '- 誰が下書きしても、送った人が責任を持つ',
    '- 顧客に出す数字は 2 人目が確認',
    '- 人に関する判断を AI だけに任せない',
    '',
    '# 使い方をオープンに',
    '- AI 利用については顧客との契約に従う',
    '- 迷ったら、アシスタントをどう使ったかを伝える',
    '',
    '# ルールを生きたものに',
    '- 1 時間の導入研修と相談チャンネル',
    '- ミスは早く、非難なしで報告',
    '- 四半期ごとにページを見直す'
  ];
  var tgAt = finder(tgCode, 'team-guidelines');

  var TG_CLASS = [['公開', 'Web サイト、プレスリリース', 'green'], ['社内', 'チームの計画、自分のメモ', 'blue'],
    ['機密', '顧客ファイル、価格', 'amber'], ['厳秘', '個人情報、健康情報、マイナンバー', 'red']];
  var TG_COLS = [
    ['許可', 'green', ['メールやレポートの下書き', '自分のメモの要約', 'アイデア出しと構成案']],
    ['事前に相談', 'amber', ['顧客ファイル（承認済みツール + 顧客の了承）', '顧客に自動で送るもの', '新しいツールやプラグイン']],
    ['禁止', 'red', ['厳秘データ', 'パスワードとアクセスキー', '個人アカウントでの顧客業務']]
  ];
  var TG_RULES = [['成果物は自分の責任', 'purple'], ['顧客向けの数字は二重確認', 'purple'], ['顧客との契約に従う', 'blue'],
    ['導入研修 + 相談窓口', 'green'], ['四半期ごとに見直し', 'green']];
  var TG_ALL = ['survey', 'miss', 'moral'].map(function (k) { return P + 'tg-' + k; })
    .concat(range(4).map(function (k) { return P + 'tg-d' + k; }))
    .concat(range(3).map(function (k) { return P + 'tg-col' + k; }))
    .concat(range(5).map(function (k) { return P + 'tg-r' + k; }));
  var tgBars = function (rows) {
    return rows.map(function (r, k) {
      return '<div class="' + P + 'srow"><span id="' + P + 'tg-sl' + k + '">' + r[0] + '</span><div class="' + P + 'strack"><i class="' + r[2] + '" id="' + P + 'tg-sb' + k + '" style="width:' +
        Math.round(r[1] / TG_TEAM * 100) + '%"></i></div><b id="' + P + 'tg-sv' + k + '">' + r[1] + '</b></div>';
    }).join('');
  };
  var tgSurvey = function (a, after) {
    var rows = after ? TG_AFTER : TG_SURVEY;
    a.text(P + 'tg-sh', after ? '1 四半期後' : '調査 · ' + TG_TEAM + ' 人');
    rows.forEach(function (r, k) {
      a.text(P + 'tg-sl' + k, r[0]); a.text(P + 'tg-sv' + k, String(r[1]));
      tone(a, P + 'tg-sb' + k, r[2]); a.css(P + 'tg-sb' + k, 'width', Math.round(r[1] / TG_TEAM * 100) + '%');
    });
  };
  /* step -> [visible items, survey after?] */
  var tgRun = function (on, after, extra) {
    return function (a) { paint(a, TG_ALL, 'tg-survey ' + on); tgSurvey(a, after); if (extra) extra(a); };
  };
  var D = 'tg-d0 tg-d1 tg-d2 tg-d3', C3 = 'tg-col0 tg-col1 tg-col2';

  S.push({
    level: 'pro', id: 'team-guidelines', title: 'チームの AI 利用ガイドライン', pillar: 'ガバナンス', file: 'team-guidelines.md',
    tag: '1 ページに、<b>データ区分</b>、<b>許可</b>されること、<b>事前に相談</b>が必要なこと、<b>決して</b>しないこと、そして誰が責任を持つかをまとめます。',
    code: tgCode.join('\n'),
    html:
      I(P + 'tg-survey', 15, 15, '<div class="hd" id="' + P + 'tg-sh">チーム調査</div>' + tgBars(TG_SURVEY), { w: 240, cls: 'card gray hidden' }) +
      I(P + 'tg-miss', 270, 15, '<div class="hd">先月のヒヤリハット</div>' +
        '<p class="' + P + 'quote">「短くする」ために、顧客との契約書が個人の AI アカウントに貼り付けられました。</p>' +
        '<p class="' + P + 'note">漏えいはありませんでしたが、許されるのか誰も知りませんでした。Ken Ishida が 1 ページのルールを書きます。</p>',
        { w: 515, cls: 'card red hidden' }) +
      TG_CLASS.map(function (c, k) {
        return I(P + 'tg-d' + k, 270 + k * 130, 15, '<div class="hd">' + c[0] + '</div><small>' + c[1] + '</small>', { w: 120, cls: 'card ' + c[2] + ' ' + P + 'dcls hidden' });
      }).join('') +
      TG_COLS.map(function (c, k) {
        return I(P + 'tg-col' + k, 15 + k * 257, 150, '<div class="hd">' + c[0] + '</div>' +
          c[2].map(function (t) { return '<div class="' + P + 'li">' + t + '</div>'; }).join(''), { w: 250, cls: 'card ' + c[1] + ' ' + P + 'col hidden' });
      }).join('') +
      TG_RULES.map(function (r, k) {
        return I(P + 'tg-r' + k, 15 + k * 154, 334, r[0], { w: 146, cls: P + 'rule ' + r[1] + ' hidden' });
      }).join('') +
      moral(P + 'tg-moral', '明確なルールが AI を怖いものでなく、安全に使えるものにする'),
    steps: [
      { line: tgAt('# チームの AI 利用ガイドライン', '誰でも守れる 1 ページ', '# なぜ今か', '- アシスタントの使い方が人によってばらばら'),
        say: 'Ken Ishida のチームは <b>' + TG_TEAM + ' 人</b>です。' + TG_SURVEY[0][1] + ' 人が毎週アシスタントを使っていますが、 ' + TG_SURVEY[1][1] + ' 人は何が許されているか<b>よくわかっていません</b>。',
        run: tgRun('', false), wait: 3800 },
      { line: tgAt('- ヒヤリハット: 契約書を個人のツールに貼り付けた'),
        say: 'そこで<b>ヒヤリハット</b>が起きます。顧客との契約書が個人アカウントに貼り付けられました。漏えいはありませんでしたが、チームにルールが必要だとわかります。',
        run: tgRun('tg-miss', false), wait: 3800 },
      { line: tgAt('# データを 4 つの区分に分ける', '- 公開 · 社内 · 機密 · 厳秘'),
        say: 'ルール 1: データを <b>4 つの区分</b>に分けます。何を入れてよいかは、ツールではなく区分が決めます。',
        run: tgRun(D, false), wait: 3800 },
      { line: tgAt('# 3 つのリスト', '- 許可: 公開・社内データを承認済みツールで'),
        say: '<b>許可</b>: 公開データと社内データを、会社が<b>承認した</b>ツールで使うこと。下書き、要約、アイデア出しなどです。',
        run: tgRun(D + ' tg-col0', false), wait: 3800 },
      { line: tgAt('- 事前に相談: 顧客データ、自動で外部に送るもの'),
        say: '<b>事前に相談</b>: 顧客ファイル、人が読まずに顧客へ送られるもの、新しいツール。',
        run: tgRun(D + ' tg-col0 tg-col1', false), wait: 3800 },
      { line: tgAt('- 禁止: 厳秘データ、秘密情報、個人アカウント'),
        say: '<b>禁止</b>: 健康情報やマイナンバーなどの厳秘の個人情報、パスワード、個人アカウントでの顧客業務。',
        run: tgRun(D + ' ' + C3, false), wait: 4000 },
      { line: tgAt('# 責任は人が持つ', '- 誰が下書きしても、送った人が責任を持つ', '- 顧客に出す数字は 2 人目が確認', '- 人に関する判断を AI だけに任せない'),
        say: '<b>責任</b>は人が持ちます。送ったものは自分の責任、顧客向けの数字は二重確認、人に関する判断を AI だけに任せません。',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1'), wait: 4200 },
      { line: tgAt('# 使い方をオープンに', '- AI 利用については顧客との契約に従う', '- 迷ったら、アシスタントをどう使ったかを伝える'),
        say: '<b>オープン</b>に: AI について各顧客の契約が定めることに従い、迷ったらアシスタントをどう使ったかを伝えます。',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1 tg-r2'), wait: 3800 },
      { line: tgAt('# ルールを生きたものに', '- 1 時間の導入研修と相談チャンネル', '- ミスは早く、非難なしで報告', '- 四半期ごとにページを見直す'),
        say: 'ルールを生きたものに: 導入研修、相談チャンネル、<b>非難しない</b>報告、<b>四半期ごと</b>の見直し。1 四半期後、 ' + TG_TEAM + ' 人全員が署名しました。',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1 tg-r2 tg-r3 tg-r4', true), wait: 4400 },
      { say: '明確なルールが、AI を怖いものではなく<b>安全に使える</b>ものにします。',
        run: tgRun(D + ' ' + C3 + ' tg-r0 tg-r1 tg-r2 tg-r3 tg-r4 tg-moral', true), wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-proposal': {
      facts: [
        ['たたき台', '構成案、調査のまとめ、初稿。アシスタントが最も時間を節約できる部分'],
        ['人が持つ部分', '価格、範囲、日程、担当者名など、会社として約束するものすべて'],
        ['プレースホルダー', '[PRICE: Ken が決定] のような印付きの空欄。下書きが数字を作り出せないようにする'],
        ['レビューゲート', '次の段階へ進む前に、決まった担当者が 1 種類の確認（事実、価格、言語）を承認する'],
        ['日英の照合', '両方の言語版で、数字・日付・約束が同じであること']
      ],
      pitfalls: [
        '下書きに「とりあえず」価格や納期を書かせること。そのまま最終版に残りがちです。',
        '顧客の社内ファイルを、それが許可されていないツールに貼り付けること。',
        '日本語に堪能な人が読まずに、流ちょうな日本語の下書きを信じること。敬語や語調の誤りは見落としやすいものです。',
        '下書きで節約した時間だけを数え、レビューに時間がかかるようになったことを忘れること。'
      ],
      uses: [
        'コンサルティングや IT サービスの提案書、作業範囲記述書（SOW）、RFP への回答。',
        '海外に本社がある日本の顧客向けの、日英 2 言語の提案書。',
        '実績のある構成案とチェックリストを、新しい提案のたびに再利用すること。'
      ],
      interview: [
        { q: '提案書のどの部分を、アシスタントだけに書かせてはいけませんか？', a: '価格、範囲、日程などすべての約束と、顧客に関する事実です。アシスタントはその周りを下書きし、担当者が埋める空欄に印を付けておけます。' },
        { q: '英語版と日本語版をどう一致させますか？', a: '基準となる版を 1 つ書いて翻訳し、数字・日付・約束をすべて並べて照合します。そして日本語に堪能な人に語調と敬語を直してもらいます。' }
      ]
    },
    'mistake-caught': {
      facts: [
        ['再計算', '合計は下書きからではなく、必ず元データから足し直す'],
        ['作られた出典', 'アシスタントは存在しない調査やリンクを挙げることがある。引用する前に開いて確かめる'],
        ['非難しない振り返り', '責める人を探すのではなく、ミスを通してしまったプロセスの穴を探す'],
        ['根本原因', '今回は、エクスポートの重複行、あいまいなプロンプト、確認手順の欠如'],
        ['ダブルチェック', '顧客が見る数字は 2 人目が承認する']
      ],
      pitfalls: [
        'おかしく見える所だけを確認すること。整った下書きの誤った数字は、まったく普通に見えます。',
        'アシスタントに「自分の作業を確認して」と頼んで終わりにすること。同じ誤りを自信を持って繰り返すことがあります。',
        'その数字だけ直して原因を直さないこと。次の四半期に同じエクスポートでまた間違えます。',
        '人やツールを責めること。すると人はミスを報告せずに隠すようになります。'
      ],
      uses: [
        '顧客向けの月次・四半期レポート、ダッシュボード、取締役会資料。',
        '合計、割合、統計、日付を含むあらゆる文書。',
        'AI の下書きを使うチームでの、問題発生後の振り返り。'
      ],
      interview: [
        { q: 'AI が下書きしたレポートの合計が誤っていました。どうしますか？', a: '元データから計算し直し、違う理由（今回は重複行）を見つけて直します。次に他の数字・出典・日付もすべて確認し、二度と起きないよう確認手順を加えます。' },
        { q: '振り返りを「非難しない」ものにするのは何ですか？', a: '何がミスを通したか（データ、プロンプト、テンプレート、欠けた確認）を問うことです。プロセスを直すので、人は問題を早く報告し続けます。' }
      ]
    },
    'team-guidelines': {
      facts: [
        ['データ区分', '公開・社内・機密・厳秘。どのツールに何を入れてよいかは区分で決まる'],
        ['承認済みツール', '入力の保存や利用のされ方などを会社が確認し、条件に合意したツール'],
        ['許可 / 事前に相談 / 禁止', '長い規程を読まなくても覚えられる 3 つの短いリスト'],
        ['説明責任', '誰が、あるいは何が下書きしても、成果物を送った人が責任を持つ'],
        ['日本の場合', '個人情報は個人情報保護法（APPI）の対象。マイナンバーにはさらに厳しいルールがある']
      ],
      pitfalls: [
        'AI を全面禁止すること。人は個人アカウントでこっそり使うようになり、それこそが本当のリスクです。',
        '誰も読まない 20 ページの規程。1 ページと 3 つのリストの方がうまくいきます。',
        '特定の製品名を書いたルール。ツールは変わりますが、データ区分と責任は変わりません。',
        '一度書いたきりで、ツールや契約が変わっても見直さないこと。'
      ],
      uses: [
        '仕事で AI アシスタントを使い始めるチーム。',
        '顧客との契約で AI 利用が制限されるコンサルティングや代理店のチーム。',
        '明確で短いルールによる新メンバーの受け入れ。'
      ],
      interview: [
        { q: 'チーム向けの良い 1 ページの AI ポリシーには何を入れますか？', a: 'データ区分、許可されること・事前相談が必要なこと・決してしないこと、成果物の責任者、開示のルール、研修と相談チャンネル、そして定期的な見直し日です。' },
        { q: '誰かが顧客データを個人の AI アカウントに貼り付けました。どう対応しますか？', a: 'インシデントとして扱います。何が共有されたかを確認し、知らせるべき人に伝え、契約と法律に従います。そのうえで非難せずに、ルールを明確にし、承認された方法を使いやすくします。' }
      ]
    }
  });
})();

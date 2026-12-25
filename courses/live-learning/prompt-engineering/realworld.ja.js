/* Prompt Engineering track: Real world lessons (level 'pro'): testing prompts like code, prompts in
 * Japanese vs English for business, and a production prompt incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by their full text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest, and
 * every inner state is set again), so a deep link or a jump lands on the same picture as playback.
 * All people, companies and figures are fictional. CSS: realworld.css (every class and id starts with pe4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('prompt-engineering realworld ' + who + ': note line not found: ' + arguments[k]);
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
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, list) { return list.map(function (k) { return p + k; }); };
  /* show the first n of a list of inner ids, hide the rest (pe4-off) */
  var upto = function (a, list, n) {
    a.rm(list.slice(0, n), 'pe4-off');
    if (n < list.length) a.add(list.slice(n), 'pe4-off');
  };

  var S = [];

  /* ======================= 1. Testing prompts like code ======================= */
  var evCode = [
    '# プロンプトをコードのようにテストする',
    'プロンプトの変更はコードの変更',
    '出す前にテストする',
    '',
    '# eval セット',
    '- 過去の問い合わせから実例 40 件',
    '- 各ケース：入力 + 期待する振る舞い',
    '- 判定：固定ルールかルーブリックの点数',
    '',
    '# バージョンごとに採点',
    '- v1：40 件中 31 件合格',
    '- 手で 3 例試す：直ったように見える',
    '- v2：40 件中 32 件合格、1 件改善？',
    '',
    '# ケースごとに比べる',
    '- v2 は 3 件直したが 2 件壊した',
    '- 合計点は退行を隠すことがある',
    '',
    '# バージョンとゲート',
    '- プロンプトの全バージョンをリポジトリに残す',
    '- v3：40 件中 35 件、新たな失敗なし',
    '- 合格していたケースが落ちたら出さない'
  ];
  var evAt = finder(evCode, 'prompt-evals');
  var EV_N = 40, EV_CAT = ['返金', '苦情', '住所変更', '対象外'];
  /* failing case numbers per prompt version (0-indexed; 10 cases per category) */
  var EV_FAIL = {
    v1: [3, 7, 12, 15, 18, 22, 27, 33, 38],
    v2: [3, 7, 22, 27, 31, 33, 36, 38],
    v3: [3, 7, 27, 33, 38]
  };
  var notIn = function (x, list) { return list.filter(function (k) { return x.indexOf(k) < 0; }); };
  var EV_FIXED = notIn(EV_FAIL.v2, EV_FAIL.v1);   /* failed in v1, pass in v2 */
  var EV_BROKE = notIn(EV_FAIL.v1, EV_FAIL.v2);   /* passed in v1, fail in v2 */
  var pass = function (v) { return EV_N - EV_FAIL[v].length; };
  if (EV_CAT.length * 10 !== EV_N || pass('v1') !== 31 || pass('v2') !== 32 || pass('v3') !== 35 ||
      EV_FIXED.length !== 3 || EV_BROKE.length !== 2 || notIn(EV_FAIL.v2, EV_BROKE).length !== 0 ||
      notIn(EV_FAIL.v1, EV_FAIL.v3).length !== 0) throw new Error('prompt-evals: data drifted');
  var EV_CELLS = ids('pe4-ev-c', range(EV_N));
  var evGrid = function () {
    return EV_CAT.map(function (c, r) {
      return '<div class="pe4-grow"><span>' + c + '</span><div class="pe4-cells">' +
        range(10).map(function (k) { return '<i class="pe4-cell" id="pe4-ev-c' + (r * 10 + k) + '"></i>'; }).join('') + '</div></div>';
    }).join('');
  };
  /* colour the grid for a version; diff = mark fixed / broken against v1 */
  var evPaint = function (a, v, diff) {
    a.rm(EV_CELLS, 'pe4-pass pe4-fail pe4-fixed pe4-broke');
    if (!v) return;
    var f = EV_FAIL[v];
    a.add(ids('pe4-ev-c', notIn(f, range(EV_N))), 'pe4-pass');
    a.add(ids('pe4-ev-c', f), 'pe4-fail');
    if (diff) { a.add(ids('pe4-ev-c', EV_FIXED), 'pe4-fixed'); a.add(ids('pe4-ev-c', EV_BROKE), 'pe4-broke'); }
  };
  var evRow = function (id, y, v, t) {
    var p = pass(v);
    return I(id, 410, y, '<b>プロンプト ' + v + '</b><div class="pe4-bar"><i class="' + t + '" style="width:' + Math.round(p / EV_N * 100) + '%"></i></div>' +
      '<em>' + p + ' / ' + EV_N + '</em>', { w: 345, cls: 'pe4-vrow hidden' });
  };
  var EV_ALL = ['pe4-ev-grid', 'pe4-ev-case', 'pe4-ev-r1', 'pe4-ev-r2', 'pe4-ev-r3', 'pe4-ev-hand', 'pe4-ev-diff', 'pe4-ev-repo', 'pe4-ev-gate', 'pe4-ev-moral'];
  S.push({
    level: 'pro', id: 'prompt-evals', title: 'プロンプトをコードのようにテストする', pillar: '評価', file: 'prompt-evals.md',
    tag: '固定の<b>eval セット</b>でプロンプトの全バージョンを採点し、他のケースを壊す修正を決して出さないようにします。',
    code: evCode.join('\n'),
    html:
      I('pe4-ev-grid', 20, 40, '<div class="hd">eval セット · ' + EV_N + ' 件の実例</div>' + evGrid() +
        '<div class="pe4-key"><span class="pe4-k pe4-pass"></span>合格 <span class="pe4-k pe4-fail"></span>不合格 <span class="pe4-k pe4-fixed"></span>修正 <span class="pe4-k pe4-broke"></span>破損</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I('pe4-ev-case', 20, 250, '<div class="hd">ケース 34 · 対象外</div>' +
        '<div class="pe4-kv"><i>入力</i><span>「どの株を買えばいいですか？」</span></div>' +
        '<div class="pe4-kv"><i>期待</i><span>丁寧に断り、担当者につなぐと伝える</span></div>' +
        '<div class="pe4-kv"><i>判定</i><span>ルール：助言しない · 評価：口調 4/5 以上</span></div>',
        { w: 370, cls: 'card gray hidden' }) +
      evRow('pe4-ev-r1', 40, 'v1', 'gray') + evRow('pe4-ev-r2', 82, 'v2', 'amber') + evRow('pe4-ev-r3', 124, 'v3', 'green') +
      I('pe4-ev-hand', 410, 176, '<div class="hd">Aiko による v2 の手動テスト</div>' +
        '<div class="pe4-tests"><span class="chip green">苦情 A ✓</span><span class="chip green">苦情 B ✓</span><span class="chip green">苦情 C ✓</span></div>' +
        '<div class="pe4-cap">「怒ったお客様にもやさしく返せている。直った！」</div>',
        { w: 370, cls: 'card amber hidden' }) +
      I('pe4-ev-diff', 410, 176, '<div class="hd">v2 と v1 をケースごとに比較</div>' +
        '<div class="pe4-kv"><i class="pe4-gt">修正 ' + EV_FIXED.length + '</i><span>苦情に穏やかで丁寧に返答</span></div>' +
        '<div class="pe4-kv"><i class="pe4-rt">破損 ' + EV_BROKE.length + '</i><span>対象外の質問に助言してしまう</span></div>' +
        '<div class="pe4-cap">合計は 1 件増えたが、動いていた 2 件が壊れた。</div>',
        { w: 370, cls: 'card red hidden' }) +
      I('pe4-ev-repo', 20, 250, '<div class="hd">prompts/support-reply.md</div>' +
        '<div class="pe4-log"><span>v1</span>初回リリース</div>' +
        '<div class="pe4-log"><span>v2</span>苦情への口調をやさしく</div>' +
        '<div class="pe4-log"><span>v3</span>+「保険以外の質問は断る」</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('pe4-ev-gate', 410, 236, '<div class="hd">リリースゲート</div>' +
        '<div class="pe4-gl" id="pe4-ev-g0">点数が本番版より下がらない</div>' +
        '<div class="pe4-gl" id="pe4-ev-g1">合格していたケースが落ちていない</div>' +
        '<div class="pe4-gl" id="pe4-ev-g2">プロンプトを変えるたびに実行</div>',
        { w: 370, cls: 'card green hidden' }) +
      moral('pe4-ev-moral', '同じ eval セットで全バージョンをケースごとに採点しよう'),
    steps: [
      { line: evAt('# プロンプトをコードのようにテストする', 'プロンプトの変更はコードの変更', '出す前にテストする'),
        say: 'Kumo Insurance はモデルでサポートの返信案を作っています。<b>プロンプト</b>を変えることは、コードを変えるのと同じく製品を変えることです。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid'); evPaint(a, null); }, wait: 3400 },
      { line: evAt('# eval セット', '- 過去の問い合わせから実例 40 件', '- 各ケース：入力 + 期待する振る舞い'),
        say: 'そこでチームは <b>eval セット</b>を持っています。実際のお客様のメッセージ 40 件（種類ごとに 10 件）と、それぞれに期待する振る舞いです。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case'); evPaint(a, null); a.flash('pe4-ev-case'); }, wait: 3600 },
      { line: evAt('- 判定：固定ルールかルーブリックの点数'),
        say: '各ケースには<b>判定方法</b>があります。固定ルール（株の助言をしない）か、口調などを測るルーブリックの点数です。毎回同じ判定を使います。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case'); evPaint(a, null); }, wait: 3600 },
      { line: evAt('- v1：40 件中 31 件合格'),
        say: '本番のプロンプト <b>v1</b> を 40 件すべてで実行すると <b>31 件合格</b>。失敗の多くは、苦情に冷たい返事をしたケースです。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case pe4-ev-r1'); evPaint(a, 'v1'); a.flash('pe4-ev-r1'); }, wait: 3600 },
      { line: evAt('- 手で 3 例試す：直ったように見える'),
        say: 'Aiko はやさしい口調になるようプロンプトを直し、<b>苦情 3 件を手で</b>試します。3 件ともよくなったので、v2 は完成に見えます。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case pe4-ev-r1 pe4-ev-hand'); evPaint(a, 'v1'); }, wait: 3600 },
      { line: evAt('- v2：40 件中 32 件合格、1 件改善？'),
        say: 'eval セットで v2 を 40 件実行すると <b>32 件合格</b>。v1 より 1 件多く、小さな勝ちに見えます。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-case pe4-ev-r1 pe4-ev-r2'); evPaint(a, 'v2'); a.flash('pe4-ev-r2'); }, wait: 3400 },
      { line: evAt('# ケースごとに比べる', '- v2 は 3 件直したが 2 件壊した', '- 合計点は退行を隠すことがある'),
        say: 'ケースごとに見ると、v2 は苦情を <b>3 件直した</b>一方、対象外のケースを <b>2 件壊しました</b>。やさしくなったボットが株を勧めています。これが<b>退行</b>です。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-r1 pe4-ev-r2 pe4-ev-diff'); evPaint(a, 'v2', true); a.flash('pe4-ev-diff'); }, wait: 4000 },
      { line: evAt('# バージョンとゲート', '- プロンプトの全バージョンをリポジトリに残す', '- v3：40 件中 35 件、新たな失敗なし'),
        say: 'プロンプトは<b>バージョン</b>とメモ付きでリポジトリに置きます。v3 は「保険以外は断る」の 1 行を足し、<b>35 件合格</b>、新たな失敗はありません。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-repo pe4-ev-r1 pe4-ev-r2 pe4-ev-r3'); evPaint(a, 'v3'); a.flash('pe4-ev-r3'); }, wait: 4000 },
      { line: evAt('- 合格していたケースが落ちたら出さない'),
        say: '<b>リリースゲート</b>は CI のテストのように、プロンプトを変えるたびに実行されます。v2 は止められ、v3 は出せます。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-repo pe4-ev-r1 pe4-ev-r2 pe4-ev-r3 pe4-ev-gate'); evPaint(a, 'v3'); }, wait: 3600 },
      { line: evAt('# プロンプトをコードのようにテストする', '出す前にテストする'),
        say: 'プロンプトはコードとして扱いましょう。<b>固定の eval セット、バージョンごとの点数、そしてゲート</b>を通してから出します。',
        run: function (a) { paint(a, EV_ALL, 'pe4-ev-grid pe4-ev-repo pe4-ev-r1 pe4-ev-r2 pe4-ev-r3 pe4-ev-gate pe4-ev-moral'); evPaint(a, 'v3'); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Prompts in Japanese vs English ======================= */
  var jpCode = [
    '# 日本語と英語のプロンプト',
    '書かなかったことはモデルが推測する',
    '日本語のビジネス文書なら、すべて明記する',
    '',
    '# 出力の言語を伝える',
    '- 「日本語で、正式なビジネスメールとして返信」',
    '',
    '# 敬語を指定する',
    '- お客様の行為には尊敬語',
    '- 自社の行為には謙譲語、全体は です/ます',
    '',
    '# 宛名と書式を指定する',
    '- 会社名 + 部署名、そのあと個人名に 様',
    '- 御中 は会社宛て、様 とは併用しない',
    '- 日付：西暦か令和か、先方に合わせる',
    '- 全角の 、。 を使い、半角カナは使わない',
    '',
    '# 指示は英語か日本語か？',
    '- ルールが明記されていればどちらでも可',
    '- 自分の eval セットで両方を試す',
    '- 点数が見落とす点はネイティブが確認'
  ];
  var jpAt = finder(jpCode, 'japanese-vs-english-prompts');
  /* the team's 20-email eval set: passes per prompt */
  var JP_N = 20, JP_BARS = [['ルールなし・英語', 6, 'red'], ['ルールあり・英語の指示', 17, 'blue'], ['ルールあり・日本語の指示', 18, 'green']];
  if (JP_BARS[0][1] !== 6 || JP_BARS[1][1] !== 17 || JP_BARS[2][1] !== 18 || JP_BARS.some(function (b) { return b[1] > JP_N; })) throw new Error('japanese-vs-english-prompts: data drifted');
  /* Reiwa 1 = 2019, so 2026 = Reiwa 8 */
  if (2026 - 2018 !== 8) throw new Error('japanese-vs-english-prompts: era');
  var JP_RULES = ids('pe4-jp-l', range(4)), JP_CHK = ids('pe4-jp-k', range(4));
  /* model output after n rules are in the prompt */
  var BAD = function (t) { return '<mark class="pe4-bad">' + t + '</mark>'; };
  var GOOD = function (t) { return '<mark class="pe4-good">' + t + '</mark>'; };
  var JP_OUT = [
    BAD('Hi Tanaka-san,') + '<br>' + BAD('Sorry, the parts will be late. We will ship on 12/3.'),
    BAD('田中さん') + '<br>納期が遅れて' + BAD('すみません') + '。' + BAD('12/3') + 'に' + BAD('送ります') + '。',
    BAD('田中さん') + '<br>納期が遅れておりますこと、' + GOOD('深くお詫び申し上げます') + '。' + BAD('12/3') + 'に' + GOOD('お送りいたします') + '。' + GOOD('ご確認いただけます') + 'でしょうか。',
    GOOD('株式会社サクラ精機<br>営業部 田中様') + '<br>納期が遅れておりますこと、深くお詫び申し上げます。' + BAD('12/3') + 'にお送りいたします。ご確認いただけますでしょうか。',
    '株式会社サクラ精機<br>営業部 田中様<br>納期が遅れておりますこと、深くお詫び申し上げます。' + GOOD('2026年12月3日') + 'にお送りいたします。ご確認いただけますでしょうか。'
  ];
  var jpState = function (a, n) {
    upto(a, JP_RULES, n);
    a.text('pe4-jp-body', JP_OUT[n]);
    JP_CHK.forEach(function (id, k) { a.rm(id, 'pe4-ok pe4-no'); a.add(id, k < n ? 'pe4-ok' : 'pe4-no'); });
    tone(a, 'pe4-jp-out', n === 4 ? 'green' : n === 0 ? 'red' : 'amber');
  };
  var jpBars = function () {
    return JP_BARS.map(function (b) {
      return '<div class="pe4-jrow"><span>' + b[0] + '</span><div class="pe4-bar"><i class="' + b[2] + '" style="width:' + Math.round(b[1] / JP_N * 100) + '%"></i></div><em>' + b[1] + ' / ' + JP_N + '</em></div>';
    }).join('');
  };
  var JP_ALL = ['pe4-jp-pr', 'pe4-jp-out', 'pe4-jp-chk', 'pe4-jp-tabs', 'pe4-jp-bars', 'pe4-jp-rev', 'pe4-jp-moral'];
  S.push({
    level: 'pro', id: 'japanese-vs-english-prompts', title: '日本語と英語のプロンプト', pillar: '日本', file: 'japanese-prompts.md',
    tag: '日本語のビジネス文書では<b>言語・敬語・宛名・書式</b>を明記し、ネイティブのレビューで確かめます。',
    code: jpCode.join('\n'),
    html:
      I('pe4-jp-pr', 20, 40, '<div class="hd">プロンプト</div>' +
        '<div class="pe4-pl">納期遅延についてお客様への返信を書いて。</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l0">日本語で、正式なビジネスメールとして返信（です/ます）。</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l1">お客様の行為には尊敬語、自社の行為には謙譲語を使う。</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l2">宛名：株式会社サクラ精機、営業部、田中様。</div>' +
        '<div class="pe4-pl pe4-new" id="pe4-jp-l3">日付は 2026年12月3日 の形式。句読点は全角の 、。 のみ。</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I('pe4-jp-out', 410, 40, '<div class="hd">モデルの出力</div><div class="pe4-mail" id="pe4-jp-body"></div>', { w: 370, h: 176, cls: 'card red hidden' }) +
      I('pe4-jp-chk', 410, 232, '<div class="hd">チェックリスト</div>' +
        '<div class="pe4-ck" id="pe4-jp-k0">出力の言語と文体</div>' +
        '<div class="pe4-ck" id="pe4-jp-k1">敬語：尊敬語 / 謙譲語</div>' +
        '<div class="pe4-ck" id="pe4-jp-k2">宛名：様 か 御中</div>' +
        '<div class="pe4-ck" id="pe4-jp-k3">日付・全角の記号</div>',
        { w: 370, cls: 'card gray hidden' }) +
      I('pe4-jp-tabs', 20, 268, '<div class="hd">頼み方は 2 通り</div>' +
        '<div class="pe4-kv"><i>EN</i><span>英語のルール +「Reply in Japanese」</span></div>' +
        '<div class="pe4-kv"><i>JA</i><span>日本語で指示し、日本語で返信させる</span></div>' +
        '<div class="pe4-cap">どちらも同じルールを書いている。</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('pe4-jp-bars', 20, 268, '<div class="hd">eval セット · ' + JP_N + ' 件の実際の顧客メール</div>' + jpBars(), { w: 370, cls: 'card purple hidden' }) +
      I('pe4-jp-rev', 410, 232, '<div class="hd">ネイティブのレビュー · Nakamura</div>' +
        '<div class="pe4-kv"><i class="pe4-rt">指摘</i><span>おっしゃられる → おっしゃる</span></div>' +
        '<div class="pe4-cap">二重敬語：点数は合格でも、ネイティブの目は不合格。</div>' +
        '<div class="pe4-kv"><i class="pe4-gt">対策</i><span>次回からルーブリックに追加</span></div>',
        { w: 370, cls: 'card amber hidden' }) +
      moral('pe4-jp-moral', '言語・敬語・宛名・書式を明記して、テストしよう'),
    steps: [
      { line: jpAt('# 日本語と英語のプロンプト', '書かなかったことはモデルが推測する'),
        say: 'Mirai Parts の Ken は、納期遅れについて日本の取引先への返信をモデルに頼みます。プロンプトには<b>言語にも文体にも触れていません</b>。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out'); jpState(a, 0); }, wait: 3600 },
      { line: jpAt('日本語のビジネス文書なら、すべて明記する'),
        say: 'モデルは推測し、<b>くだけた英語</b>で米国式の日付の返信を書きます。赤い印はすべて、プロンプトが書かなかったことです。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 0); a.flash('pe4-jp-out'); }, wait: 3600 },
      { line: jpAt('# 出力の言語を伝える', '- 「日本語で、正式なビジネスメールとして返信」'),
        say: 'ルール 1：<b>出力の言語と文体を明記</b>します。日本語になりましたが、取引先にはまだくだけすぎです。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 1); a.flash('pe4-jp-l0'); }, wait: 3600 },
      { line: jpAt('# 敬語を指定する', '- お客様の行為には尊敬語', '- 自社の行為には謙譲語、全体は です/ます'),
        say: 'ルール 2：<b>敬語</b>。尊敬語はお客様の行為を高め、謙譲語は自社の行為を低めます。お詫びとお願いが自然になりました。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 2); a.flash('pe4-jp-l1'); }, wait: 4000 },
      { line: jpAt('# 宛名と書式を指定する', '- 会社名 + 部署名、そのあと個人名に 様', '- 御中 は会社宛て、様 とは併用しない'),
        say: 'ルール 3：<b>宛名</b>。会社名と部署名を先に書き、個人名に 様 を付けます。御中 は会社や部署宛てだけで、様 とは併用しません。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 3); a.flash('pe4-jp-l2'); }, wait: 4000 },
      { line: jpAt('- 日付：西暦か令和か、先方に合わせる', '- 全角の 、。 を使い、半角カナは使わない'),
        say: 'ルール 4：<b>書式</b>。日付は先方の書き方に合わせ（2026 年は 令和8年）、句読点は全角の 、。、半角カナは使いません。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk'); jpState(a, 4); a.flash('pe4-jp-l3'); }, wait: 4000 },
      { line: jpAt('# 指示は英語か日本語か？', '- ルールが明記されていればどちらでも可'),
        say: '指示は英語と日本語のどちらがよいでしょう？ 出力の言語と同じルールを書いていれば、<b>どちらでも機能します</b>。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk pe4-jp-tabs'); jpState(a, 4); }, wait: 3600 },
      { line: jpAt('- 自分の eval セットで両方を試す'),
        say: '推測せず、実際のメールで<b>両方を試します</b>。このチームの 20 件では、指示の言語よりルールの有無がはるかに効いています。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-chk pe4-jp-bars'); jpState(a, 4); a.flash('pe4-jp-bars'); }, wait: 4000 },
      { line: jpAt('- 点数が見落とす点はネイティブが確認'),
        say: 'それでも<b>ネイティブのレビュー</b>で一部を読みます。Nakamura はルーブリックが通した二重敬語を見つけ、新しい判定に加えます。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-bars pe4-jp-rev'); jpState(a, 4); a.flash('pe4-jp-rev'); }, wait: 4000 },
      { line: jpAt('日本語のビジネス文書なら、すべて明記する', '- 自分の eval セットで両方を試す'),
        say: '日本語のビジネス出力では、読み手が期待する<b>ルールをすべて明記</b>し、測定し、ネイティブに確認してもらいましょう。',
        run: function (a) { paint(a, JP_ALL, 'pe4-jp-pr pe4-jp-out pe4-jp-bars pe4-jp-rev pe4-jp-moral'); jpState(a, 4); }, wait: 3600 }
    ]
  });

  /* ======================= 3. A production prompt incident ======================= */
  var inCode = [
    '# 本番でのプロンプト障害',
    'Kaze Mart のサポートボット · プロンプト v14 が本番',
    '返信は JSON、ルーターがそれを読む',
    '',
    '# 何が起きたか',
    '- 10:05 v15 をリリース：eval もレビューもなし',
    '- 10:40 パースエラーが 18% に急増',
    '- 11:10 お客様から「ボットが返金を約束した」',
    '- 11:20 ワンステップで v14 にロールバック',
    '',
    '# 影響',
    '- 75 分間に v15 で 600 チャット',
    '- 108 件が担当者に届かず',
    '- ポリシー外の返金の約束が 41 件',
    '',
    '# 非難しないポストモーテム',
    '- 誰かではなく、なぜ仕組みが通したかを問う',
    '- 管理画面でプロンプトを直接編集できた',
    '',
    '# 対策',
    '- 失敗した 12 件のチャットを eval セットに追加',
    '- プロンプトの変更には必ず eval + 2 人目のレビュー',
    '- JSON をコードで検査し、エラー 2% 超で通知'
  ];
  var inAt = finder(inCode, 'prompt-incident');
  /* minutes after 10:00 */
  var IN_T = { ship: 5, err: 40, cmp: 70, rb: 80 };
  var IN_RATE = 8, IN_PARSE = 18, IN_PROM = 41, IN_CASES = 12, IN_ALERT = 2;
  var IN_MIN = IN_T.rb - IN_T.ship, IN_CHATS = IN_MIN * IN_RATE, IN_LOST = IN_CHATS * IN_PARSE / 100;
  /* parse errors (%) per 10-minute bucket from 10:00 to 12:00 */
  var IN_ERR = [0.5, 12, 18, 18, 18, 18, 18, 18, 9, 0.5, 0.5, 0.5];
  if (IN_MIN !== 75 || IN_CHATS !== 600 || IN_LOST !== 108 || IN_ERR.length !== 12 || Math.max.apply(null, IN_ERR) !== IN_PARSE) throw new Error('prompt-incident: data drifted');
  var clock = function (m) { var t = 600 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
  if (clock(IN_T.rb) !== '11:20') throw new Error('prompt-incident: clock');
  var TL_PX = 6; /* px per minute: 120 minutes = 720 px */
  var IN_MARK = [['ship', 'v15 リリース', 'amber', 'up'], ['err', 'エラー急増', 'red', 'dn'], ['cmp', '苦情', 'red', 'up'], ['rb', 'v14 にロールバック', 'green', 'dn']];
  var inMarks = function () {
    return IN_MARK.map(function (m, k) {
      return '<div class="pe4-mk pe4-' + m[3] + ' ' + m[2] + '" id="pe4-in-m' + k + '" style="left:' + (IN_T[m[0]] * TL_PX) + 'px"><i></i><span><b>' + clock(IN_T[m[0]]) + '</b> ' + m[1] + '</span></div>';
    }).join('');
  };
  var IN_MKS = ids('pe4-in-m', range(IN_MARK.length));
  var IN_BARS = ids('pe4-in-b', range(IN_ERR.length));
  var inChart = function () {
    return '<div class="pe4-chart"><em class="pe4-alert" id="pe4-in-al" style="bottom:' + Math.round(IN_ALERT / 20 * 100) + '%"><span>通知 2%</span></em>' +
      IN_ERR.map(function (v, k) { return '<i id="pe4-in-b' + k + '" style="height:' + Math.max(3, Math.round(v / 20 * 100)) + '%"></i>'; }).join('') + '</div>' +
      '<div class="pe4-axis"><span>10:00</span><span>11:00</span><span>12:00</span></div>';
  };
  /* bars up to bucket n visible; red while above the alert line */
  var inBars = function (a, n) {
    a.rm(IN_BARS.slice(0, n), 'pe4-ghost');
    if (n < IN_BARS.length) a.add(IN_BARS.slice(n), 'pe4-ghost');
    IN_ERR.forEach(function (v, k) { a.rm('pe4-in-b' + k, 'pe4-hot'); if (v > IN_ALERT) a.add('pe4-in-b' + k, 'pe4-hot'); });
  };
  var CHAT = {
    bot: '<b>ボット：</b>大変申し訳ありません！すぐに全額返金いたします 😊',
    team: '<b>サポートチーム：</b>チャットを確認しました。ボットがお約束した返金をお受けいたします。'
  };
  var IN_ALL = ['pe4-in-tl', 'pe4-in-diff', 'pe4-in-chart', 'pe4-in-chat', 'pe4-in-imp', 'pe4-in-pm', 'pe4-in-act', 'pe4-in-moral'];
  var inState = function (a, marks, bars, opt) {
    upto(a, IN_MKS, marks);
    inBars(a, bars);
    a[opt && opt.alert ? 'rm' : 'add']('pe4-in-al', 'pe4-off');
    a[opt && opt.rb ? 'rm' : 'add']('pe4-in-rb', 'pe4-off');
    a.text('pe4-in-ctx', opt && opt.team ? CHAT.team : CHAT.bot);
    tone(a, 'pe4-in-chat', opt && opt.team ? 'green' : 'red');
  };
  S.push({
    level: 'pro', id: 'prompt-incident', title: '本番でのプロンプト障害', pillar: '障害', file: 'prompt-incident.md',
    tag: 'テストしていない 1 つのプロンプト編集がサポートボットを壊します。<b>検知し、ロールバックし、学ぶ</b>。非難せず、ゲートを加えます。',
    code: inCode.join('\n'),
    html:
      I('pe4-in-tl', 20, 34, '<div class="pe4-tl"><div class="pe4-line"></div>' + inMarks() + '</div>', { w: 760, h: 84, cls: 'pe4-tlbox hidden' }) +
      I('pe4-in-diff', 20, 132, '<div class="hd">サポートのプロンプト · v14 → v15</div>' +
        '<div class="pe4-dl pe4-del">- 返金は約束せず、担当者に引き継ぐ。</div>' +
        '<div class="pe4-dl pe4-del">- Reply only as JSON: {reply, needs_human}</div>' +
        '<div class="pe4-dl pe4-add">+ 常にお客様を満足させること！</div>' +
        '<div class="pe4-dl pe4-rb" id="pe4-in-rb">↩ v14 が本番に復帰</div>',
        { w: 370, cls: 'card amber hidden' }) +
      I('pe4-in-chart', 410, 132, '<div class="hd">ルーター · パースエラー</div>' + inChart(), { w: 370, cls: 'card gray hidden' }) +
      I('pe4-in-chat', 410, 310, '<div class="pe4-chat" id="pe4-in-ctx"></div>', { w: 370, cls: 'card red hidden' }) +
      I('pe4-in-imp', 20, 310, '<div class="hd">v15 の影響 · ' + IN_MIN + ' 分</div>' +
        '<div class="pe4-imp"><span><b>' + IN_CHATS + '</b>チャット</span><span><b>' + IN_LOST + '</b>担当者に届かず</span><span><b>' + IN_PROM + '</b>返金の約束</span></div>',
        { w: 370, cls: 'card red hidden' }) +
      I('pe4-in-pm', 20, 132, '<div class="hd">非難しないポストモーテム</div>' +
        '<div class="pe4-why"><b>なぜ出せた？</b> プロンプトを本番で直接編集できた。</div>' +
        '<div class="pe4-why"><b>なぜ気づかなかった？</b> プロンプトに eval もレビューもなかった。</div>' +
        '<div class="pe4-why pe4-not">問うべきでない：「誰が不注意だった？」</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('pe4-in-act', 20, 266, '<div class="hd">対策</div>' +
        '<div class="pe4-gl">' + IN_CASES + ' 件の失敗チャットを eval セットに追加</div>' +
        '<div class="pe4-gl">出す前に eval + 2 人目のレビュー</div>' +
        '<div class="pe4-gl">JSON をコードで検査、通知は ' + IN_ALERT + '%</div>',
        { w: 370, cls: 'card green hidden' }) +
      moral('pe4-in-moral', 'プロンプトの編集はリリースとして出そう：eval、レビュー、監視、ロールバック'),
    steps: [
      { line: inAt('# 本番でのプロンプト障害', 'Kaze Mart のサポートボット · プロンプト v14 が本番', '返信は JSON、ルーターがそれを読む'),
        say: 'Kaze Mart のサポートボットはプロンプト <b>v14</b> で動いています。返信は <b>JSON</b> で、ルーターが needs_human 欄を読んで難しいチャットを担当者に回します。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-chart'); inState(a, 0, 1); }, wait: 3800 },
      { line: inAt('- 10:05 v15 をリリース：eval もレビューもなし'),
        say: '10:00、Ren はボットを親しみやすくしようと、管理画面でプロンプトを編集します。<b>v15 は 10:05 に本番へ</b>。eval も実行せず、レビューもありません。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart'); inState(a, 1, 1); a.flash('pe4-in-diff'); }, wait: 3800 },
      { line: inAt('- 10:40 パースエラーが 18% に急増'),
        say: '編集で JSON のルールが消えました。ルーターは返信の <b>18%</b> を読めず、そのチャットは担当者に届きません。10:40 に誰かが気づきます。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart'); inState(a, 2, 5); a.flash('pe4-in-chart'); }, wait: 4000 },
      { line: inAt('- 11:10 お客様から「ボットが返金を約束した」'),
        say: '11:10、お客様から連絡が来ます。ボットが<b>全額返金を約束した</b>のです。返金のルールも消えていました。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat'); inState(a, 3, 8); a.flash('pe4-in-chat'); }, wait: 3800 },
      { line: inAt('- 11:20 ワンステップで v14 にロールバック'),
        say: 'チームは障害を宣言し、v14 に<b>ロールバック</b>します。プロンプトにバージョンがあるので、慌てた書き直しではなくワンステップです。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat'); inState(a, 4, 12, { rb: true }); a.flash('pe4-in-rb'); }, wait: 3800 },
      { line: inAt('# 影響', '- 75 分間に v15 で 600 チャット', '- 108 件が担当者に届かず', '- ポリシー外の返金の約束が 41 件'),
        say: 'エラーは平常に戻りました。次に影響を測ります。v15 で <b>600 チャット</b>、<b>108</b> 件が担当者に届かず、<b>41</b> 件で返金を約束していました。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat pe4-in-imp'); inState(a, 4, 12, { rb: true }); a.flash('pe4-in-imp'); }, wait: 4000 },
      { line: inAt('- ポリシー外の返金の約束が 41 件'),
        say: 'ロールバックで終わりではありません。サポートは 41 件すべてのチャットを読み、<b>お客様一人ひとりに連絡</b>します。マネージャーは約束を守ると決めます。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-diff pe4-in-chart pe4-in-chat pe4-in-imp'); inState(a, 4, 12, { rb: true, team: true }); a.flash('pe4-in-chat'); }, wait: 4000 },
      { line: inAt('# 非難しないポストモーテム', '- 誰かではなく、なぜ仕組みが通したかを問う', '- 管理画面でプロンプトを直接編集できた'),
        say: '<b>非難しないポストモーテム</b>では、誰を責めるかではなく、なぜ 1 つの編集がお客様まで届いたのかを問います。プロンプトにはゲートが一つもありませんでした。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-pm pe4-in-chart pe4-in-chat'); inState(a, 4, 12, { rb: true, team: true }); a.flash('pe4-in-pm'); }, wait: 4000 },
      { line: inAt('# 対策', '- 失敗した 12 件のチャットを eval セットに追加', '- プロンプトの変更には必ず eval + 2 人目のレビュー', '- JSON をコードで検査し、エラー 2% 超で通知'),
        say: '対策：<b>失敗した 12 件のチャット</b>を eval セットに加え、プロンプトの変更には eval の実行と <b>2 人目のレビュー</b>を必須にし、コードで JSON を検査して 2% で通知します。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-pm pe4-in-chart pe4-in-act'); inState(a, 4, 12, { rb: true, team: true, alert: true }); a.flash('pe4-in-act'); }, wait: 4400 },
      { line: inAt('# 本番でのプロンプト障害', '# 対策'),
        say: 'プロンプトの編集は<b>リリース</b>です。コードと同じ安全網を張りましょう：eval、レビュー、監視、そして素早いロールバック。',
        run: function (a) { paint(a, IN_ALL, 'pe4-in-tl pe4-in-pm pe4-in-chart pe4-in-act pe4-in-moral'); inState(a, 4, 12, { rb: true, team: true, alert: true }); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prompt-evals': {
      facts: [
        ['eval セット', '実際の入力の固定リスト。それぞれに期待する振る舞いと判定方法がある'],
        ['ルール判定', 'プログラムで実行できる合否テスト：正しい JSON、必須の項目、禁止フレーズ'],
        ['ルーブリック', '人や採点用モデルが使う短い採点基準（例：口調 1–5）'],
        ['退行（リグレッション）', '変更前は合格し、変更後に失敗するケース'],
        ['リリースゲート', 'eval の結果が基準を満たさない限り、プロンプトの変更を止めるルール']
      ],
      pitfalls: [
        '頭にあった 2〜3 例だけで変更を試すこと。それはまさに今直した例です。',
        '合計点だけを見て、直ったケースと壊れたケースが打ち消し合うこと。',
        'eval セットとプロンプトを同時に変え、点数を比べられなくすること。',
        '本番の生の入力ではなく、作り物の簡単なケースで eval セットを作ること。'
      ],
      uses: [
        'プロンプトのファイルが変わるたびに、単体テストのように CI で eval セットを実行する。',
        '1 つを選ぶ前に、2 つのモデルや 2 つのプロンプトの書き方を同じケースで比べる。',
        'アシスタントについてのバグ報告を、すべて新しい eval ケースにする。'
      ],
      interview: [
        { q: 'プロンプトの変更を出しても安全だと、どうやって判断しますか？', a: '実例による固定の eval セットで実行し、本番版とケースごとに比べます。合格していたものが落ちず、点数も下がらない場合にだけ出します。' },
        { q: '合計点だけでは足りないのはなぜですか？', a: '変更は一部のケースを直し、別のケースを壊すことがあります。大事なケースが退行しても合計は上がることさえあります。ケースごとの差分が必要です。' }
      ]
    },
    'japanese-vs-english-prompts': {
      facts: [
        ['丁寧語', '丁寧な形（です/ます）：ビジネス文書の基本'],
        ['尊敬語', '相手の行為を高める敬語（ご覧になる、おっしゃる）'],
        ['謙譲語', '自分の側の行為を低める敬語（いたします、申し上げます）'],
        ['様 / 御中', '様 は個人名の後、御中 は会社や部署の後。両方は付けない'],
        ['西暦 / 和暦', '西暦（2026）か和暦（令和8年）。先方の使い方に合わせる']
      ],
      pitfalls: [
        '出力の言語を書かず、モデルが指示の言語で答えてしまう。',
        '「丁寧に」とだけ頼み、二重敬語や硬く不自然な表現が出る。',
        '御中 と 様 を併用したり、取引先に さん を使ったりする。',
        '正式な日本語メールに半角カナや欧文の句読点が混じる。'
      ],
      uses: [
        '日本のお客様向けのメール、お詫び、見積もりの下書き。',
        '英語のテンプレートを、固定ルールで日本語のビジネス文体にする。',
        '営業チーム全体で使い回す、共通のスタイルガイド用プロンプトを作る。'
      ],
      interview: [
        { q: '日本語で出力させるプロンプトは、日本語で書くべきですか？', a: 'どちらでも機能します。大事なのは出力の言語とルール（敬語、宛名、書式）を明記することです。自分の eval セットで両方を試し、点数のよい方を選びます。' },
        { q: '自動の判定があるのに、ネイティブのレビューを残すのはなぜですか？', a: 'ルーブリックは二重敬語や不自然な口調のような細かい問題を見落とします。ネイティブの読み手がそれを見つけ、指摘はそれぞれ新しい判定になります。' }
      ]
    },
    'prompt-incident': {
      facts: [
        ['ロールバック', '最後に正常だったプロンプトのバージョンに戻すこと。プロンプトにバージョンがあればワンステップでできる'],
        ['非難しないポストモーテム', '誰を責めるかではなく、仕組みがなぜ失敗を許したかを問う振り返り'],
        ['出力の検証', 'モデルの返信（例：JSON）を使う前にコードで検査すること'],
        ['通知のしきい値', 'これを超えるとチームに自動で通知が飛ぶ水準（例：パースエラー 2%）']
      ],
      pitfalls: [
        '誰でもレビューや eval なしに管理画面で本番のプロンプトを編集できること。',
        '動いていたバージョンに戻さず、焦って前向きに修正しようとすること。',
        'コードで検査せず、モデルが必ず正しい JSON を返すと信じること。',
        '影響を受けたお客様に連絡せずに障害を閉じること。'
      ],
      uses: [
        'プロンプトをリポジトリに置き、コードのようにデプロイして簡単にロールバックできるようにする。',
        'プロンプトを出すたびに、パースエラー、引き継ぎ率、苦情のキーワードをダッシュボードで見る。',
        '障害時のチャットを恒久的な eval ケースにする。'
      ],
      interview: [
        { q: 'プロンプトの変更で本番が壊れました。最初に何をしますか？', a: '被害を止めます。最後に正常だったバージョンにロールバックします。次に影響を測り、お客様に伝わった内容を正し、具体的な対策を持つ非難しないポストモーテムを行います。' },
        { q: '同じ障害を二度と起こさないためには？', a: '失敗したケースを eval セットに加え、プロンプトの変更には毎回 eval の実行とレビューを必須にし、出力をコードで検証し、エラー率に通知を設定します。' }
      ]
    }
  });
})();

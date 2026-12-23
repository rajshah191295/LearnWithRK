/* Voice AI track — real-world cases (builder B): a call-centre assistant, bilingual meeting notes,
 * measuring a voice product (WER, latency percentiles, release gate).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts.
 * Steps are cumulative and every timed change also runs instantly on fast-forward, so a jump lands on
 * the same picture as playback. Logic never reads display text: rows carry short fixed keys.
 * Fictional companies and people only. CSS: realworld.css (every class and id prefixed vai-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'vai-b-';
  var N = function (s) { return (Array.isArray(s) ? s : s.split(' ')).map(function (x) { return P + x; }); };
  var B = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var hid = function (s) { return ' id="' + P + s + '"'; };
  var moral = function (id, y, text) { return B(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var p1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var usd = function (v) { return '$' + fmt(v); };

  var S = [];

  /* ======================= 1. Case: a call-centre assistant ======================= */
  var CC_K = ['track', 'address', 'complaint', 'other'];
  var CC_T = { track: '荷物の追跡', address: '住所変更', complaint: 'complaint', other: 'other' };
  var CC_CALLS = { track: 520, address: 180, complaint: 140, other: 160 };
  var CC_SOLVE = { track: 0.85, address: 0.50, complaint: 0, other: 0.25 };
  var CC_TOTAL = sum(CC_K.map(function (k) { return CC_CALLS[k]; }));
  var CC_BOT = sum(CC_K.map(function (k) { return CC_CALLS[k] * CC_SOLVE[k]; }));
  var CC_HUMAN = CC_TOTAL - CC_BOT;
  var CC_C = { bot: 0.15, xfer: 0.09 + 4.50, agent: 5.40 };      /* $ per call: 2.5 bot min; 1.5 bot + 5 agent min; 6 agent min */
  var CC_BEFORE = CC_TOTAL * CC_C.agent, CC_AFTER_BOT = CC_BOT * CC_C.bot, CC_AFTER_X = CC_HUMAN * CC_C.xfer;
  var CC_AFTER = CC_AFTER_BOT + CC_AFTER_X, CC_SAVE = 1 - CC_AFTER / CC_BEFORE;
  var ccValid = function (num) { var d = num.split('').map(Number); return sum(d.slice(0, 5)) % 10 === d[5]; };
  var CC_HEARD = '481997', CC_TRUE = '481597';
  var ccSum = function (num) { return sum(num.split('').slice(0, 5).map(Number)); };
  if (CC_TOTAL !== 1000 || Math.round(CC_BOT) !== 572 || Math.round(CC_HUMAN) !== 428 || fmt(CC_BEFORE) !== '5,400' ||
    CC_AFTER.toFixed(2) !== '2050.32' || p1(CC_SAVE) !== '62.0%' || ccValid(CC_HEARD) || !ccValid(CC_TRUE) ||
    ccSum(CC_HEARD) !== 31 || ccSum(CC_TRUE) !== 27) throw new Error('va-call-centre: data');

  var ccRows = CC_K.map(function (k, i) { return P + 'cc-i' + i; });
  var ccDigits = function (a, num, bad) {
    num.split('').forEach(function (d, j) {
      a.text(P + 'cc-d' + j, d);
      tone(a, P + 'cc-d' + j, bad && j === 3 ? 'red' : bad ? 'gray' : 'green');
    });
  };
  var ccSolve = function (a) {
    CC_K.forEach(function (k, i) {
      a.css(P + 'cc-i' + i + 's', 'width', pct(CC_CALLS[k] * CC_SOLVE[k] / 520));
      a.text(P + 'cc-i' + i + 'v', CC_CALLS[k] + ' · ボット ' + Math.round(CC_SOLVE[k] * 100) + '%');
    });
  };
  var CC_MAX = CC_BEFORE;

  S.push({
    level: 'pro', id: 'va-call-centre', title: '事例：コールセンターのアシスタント', pillar: 'ケーススタディ', file: 'parcel_line.py',
    tag: 'ParcelGo はサポート窓口に音声アシスタントを導入します。意図ごとに振り分け、<b>聞き取った内容を検証</b>し、要約を付けて引き継ぎ、<b>完結率とコスト</b>、そして発信者がどう感じるかを測ります。',
    code: [
      'CALLS = {"track": 520, "address": 180,',
      '         "complaint": 140, "other": 160}',
      'SOLVE = {"track": .85, "address": .50,',
      '         "complaint": 0, "other": .25}',
      '',
      'def valid(num):          # check digit',
      '    d = [int(c) for c in num]',
      '    return sum(d[:5]) % 10 == d[5]',
      '',
      'def handle(call):',
      '    intent = classify(stt(call.audio))',
      '    if intent == "complaint":   # policy',
      '        return to_agent(call, summary(call))',
      '    num = ask("Your tracking number?")',
      '    if not valid(num):',
      '        num = ask("Digit by digit, please")',
      '    return bot_answer(intent, num)',
      '',
      'bot = sum(n * SOLVE[k]',
      '          for k, n in CALLS.items())  # 572',
      'human = 1000 - bot                    # 428',
      'before = 1000 * 5.40     # all to agents',
      '# transfer = 1.5 bot min + 5 agent min',
      'after = bot * 0.15 + human * 4.59'
    ].join('\n'),
    html: svg() +
      B('cc-lb', 30, 6, 'ParcelGo サポート窓口 · <b>' + fmt(CC_TOTAL) + ' 件 / 週</b>', { cls: 'label hidden' }) +
      B('cc-int', 30, 28, '<div class="hd">意図別の通話数</div>' + CC_K.map(function (k, i) {
        return '<div class="vai-b-ir"' + hid('cc-i' + i) + '><span>' + CC_T[k] + '</span><span class="vai-b-dbar"><i style="width:' + pct(CC_CALLS[k] / 520) + '"></i><i' +
          hid('cc-i' + i + 's') + '></i></span><b' + hid('cc-i' + i + 'v') + '>' + CC_CALLS[k] + '</b></div>';
      }).join('') + '<div class="vai-b-tot vai-b-hide"' + hid('cc-bt') + '>ボットが解決 <b>' + fmt(CC_BOT) + '</b> / ' + fmt(CC_TOTAL) + ' = <b>' + p1(CC_BOT / CC_TOTAL) + '</b> が完結</div>',
        { w: 360, cls: 'card blue hidden' }) +
      B('cc-flow', 410, 28, '<span class="vai-b-fc">発信者</span><i>→</i><span class="vai-b-fc">STT</span><i>→</i><span class="vai-b-fc">意図</span><i>→</i>' +
        '<span class="vai-b-fc green">ボット</span><span class="vai-b-or">または</span><span class="vai-b-fc amber">オペレーター</span>', { w: 360, h: 34, cls: 'vai-b-flow hidden' }) +
      B('cc-num', 410, 76, '<div class="hd">追跡番号を聞き取る</div><div class="vai-b-digits"><span>聞き取り</span>' +
        range(6).map(function (j) { return '<b class="gray"' + hid('cc-d' + j) + '>' + CC_HEARD.charAt(j) + '</b>'; }).join('') + '</div>' +
        '<div class="vai-b-eq"' + hid('cc-ck') + '>–</div><div class="vai-b-small"' + hid('cc-cs') + '>最後の桁はチェックディジット：最初の 5 桁の合計 mod 10。</div>',
        { w: 360, cls: 'card purple hidden' }) +
      B('cc-hand', 410, 76, '<div class="hd">苦情 → オペレーターへ、要約付きで</div>' +
        '<div class="vai-b-kv"><i>発信者</i><span>本人確認済み · アカウント 2291</span></div>' +
        '<div class="vai-b-kv"><i>意図</i><span>苦情：荷物が破損して届いた</span></div>' +
        '<div class="vai-b-kv"><i>荷物</i><span>481597 · 火曜に配達済み</span></div>' +
        '<div class="vai-b-small">発信者が同じ説明を繰り返さずに済むので、オペレーターとの通話が短くなる。</div>', { w: 360, cls: 'card amber hidden' }) +
      B('cc-guard', 410, 76, '<div class="hd">コスト以外のガードレール</div>' +
        '<div class="vai-b-li">最初に<b>自動アシスタント</b>であることを伝える</div>' +
        '<div class="vai-b-li">「<b>オペレーター</b>」または 0 でいつでも人につながる</div>' +
        '<div class="vai-b-li">完結率だけでなく、7 日以内の<b>再入電</b>も監視する</div>' +
        '<div class="vai-b-li">毎週書き起こしを抜き取り確認し、意図ごとの満足度を追跡する</div>', { w: 360, cls: 'card green hidden' }) +
      B('cc-cost', 30, 236, '<div class="hd">週あたりのコスト</div>' +
        '<div class="vai-b-cr"><span>導入前 · 全件オペレーター</span><span class="vai-b-sbar"><i class="red"' + hid('cc-b0') + '></i></span><b' + hid('cc-v0') + '>–</b></div>' +
        '<div class="vai-b-cr"><span>導入後 · ボット + 転送</span><span class="vai-b-sbar"><i class="green"' + hid('cc-b1') + '></i><i class="amber"' + hid('cc-b2') + '></i></span><b' + hid('cc-v1') + '>–</b></div>' +
        '<div class="vai-b-small">' + fmt(CC_BOT) + ' 件のボット通話 × $' + CC_C.bot.toFixed(2) + ' = ' + usd(CC_AFTER_BOT) + ' · ' + fmt(CC_HUMAN) + ' 件の転送 × $' + CC_C.xfer.toFixed(2) +
        ' = ' + usd(CC_AFTER_X) + ' · 削減 <b class="vai-b-hl"' + hid('cc-sv') + '>–</b></div>', { w: 740, cls: 'card gray hidden' }) +
      moral('cc-moral', 398, '簡単な通話はうまく自動化し、難しい通話は人が対応しやすくする'),
    steps: [
      { line: [0, 1], say: 'ParcelGo には毎週 <b>' + fmt(CC_TOTAL) + ' 件の電話</b>が来ます。その半分は「荷物はどこ？」という問い合わせです。', run: function (a) {
        a.show(N('cc-lb cc-int'));
      }, wait: 2600 },
      { line: [9, 10], say: '各通話は音声認識 → 意図 → <b>ボット</b>または<b>オペレーター</b>へと流れます。', run: function (a) {
        a.show(N('cc-flow'));
      }, wait: 2600 },
      { line: [5, 6, 7, 13, 14], say: '発信者が追跡番号を読み上げます。音声認識の結果は <b>' + CC_HEARD + '</b> です。チェック： ' + CC_HEARD.slice(0, 5).split('').join('+') + ' = ' + ccSum(CC_HEARD) +
        ' → ' + (ccSum(CC_HEARD) % 10) + 'で、 ' + CC_HEARD.charAt(5) + 'ではありません。<b>無効</b>です。', run: function (a) {
        a.show(N('cc-num'));
        ccDigits(a, CC_HEARD, true);
        a.set(P + 'cc-ck', CC_HEARD.slice(0, 5).split('').join('+') + ' = ' + ccSum(CC_HEARD) + ' → ' + (ccSum(CC_HEARD) % 10) + ' ≠ ' + CC_HEARD.charAt(5) + ' <b class="vai-b-no">✗ 聞き直す</b>');
      }, wait: 3200 },
      { line: [14, 15], say: '1 桁ずつ聞き直し、読み上げて確認します。“five” が “nine” と聞き取られていました。今度は ' + ccSum(CC_TRUE) + ' → ' + (ccSum(CC_TRUE) % 10) + '：<b>有効</b>です。', run: function (a) {
        a.later(300, function () {
          ccDigits(a, CC_TRUE, false);
          a.set(P + 'cc-ck', CC_TRUE.slice(0, 5).split('').join('+') + ' = ' + ccSum(CC_TRUE) + ' → ' + (ccSum(CC_TRUE) % 10) + ' = ' + CC_TRUE.charAt(5) + ' <b class="vai-b-yes">✓ “4-8-1-5-9-7?”</b>');
        });
      }, wait: 3000 },
      { line: [11, 12], say: '苦情は必ず人が対応します。これは<b>方針</b>としての選択です。オペレーターには<b>要約</b>が渡されるので、発信者はすべてを繰り返さずに済みます。', run: function (a) {
        a.hide(N('cc-num')); a.show(N('cc-hand'));
      }, wait: 3200 },
      { line: [2, 3, 18, 19, 20], say: '意図ごとに、ボットが完全に解決する通話は 85%、50%、0%、25% です：<b>' + fmt(CC_BOT) + '</b> / ' + fmt(CC_TOTAL) + ' 件の通話が<b>完結</b>します (' + p1(CC_BOT / CC_TOTAL) + ').', run: function (a) {
        a.later(200, function () { ccSolve(a); });
        a.rm(P + 'cc-bt', 'vai-b-hide');
      }, wait: 3200 },
      { line: [21, 22, 23], say: '週あたりのコストは、オペレーターのみで ' + usd(CC_BEFORE) + ' ですが、アシスタントを使うと <b>' + usd(CC_AFTER) + '</b> になり、<b>' + p1(CC_SAVE) + '</b> 削減されます。それでも最もコストがかかるのは転送です。', run: function (a) {
        a.show(N('cc-cost'));
        a.later(200, function () {
          a.css(P + 'cc-b0', 'width', pct(CC_BEFORE / CC_MAX)); a.set(P + 'cc-v0', usd(CC_BEFORE));
          a.css(P + 'cc-b1', 'width', pct(CC_AFTER_BOT / CC_MAX)); a.css(P + 'cc-b2', 'width', pct(CC_AFTER_X / CC_MAX)); a.set(P + 'cc-v1', usd(CC_AFTER));
          a.set(P + 'cc-sv', p1(CC_SAVE));
        });
      }, wait: 3400 },
      { line: [9], say: '人を閉じ込める安価なボットは成功ではありません。ボットであることを伝え、出口を用意し、<b>再入電</b>を監視しましょう。', run: function (a) {
        a.hide(N('cc-hand')); a.show(N('cc-guard'));
      }, wait: 3200 },
      { line: [13, 14, 15], say: '簡単な通話は完結させ、聞き取った内容を確認し、上手に引き継ぐ', run: function (a) {
        a.show(N('cc-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: bilingual meeting notes ======================= */
  var BN_LID = 0.80;
  /* who, language, language-ID confidence, text, reading (ja), translation, reading of translation (ja) */
  var BN = [
    { who: 'Aoi', l: 'ja', p: 0.97, o: 'では、始めましょう', r: 'dewa, hajimemashō', t: 'Let’s get started.' },
    { who: 'Sam', l: 'en', p: 0.99, o: 'The client wants the logo in blue.', t: 'クライアントはロゴを青にしたいそうです', tr: 'kuraianto wa rogo o ao ni shitai sō desu' },
    { who: 'Riku', l: 'ja', p: 0.95, o: 'デザイン案は火曜に送ります', r: 'dezain-an wa kayō ni okurimasu', t: 'I’ll send the design drafts on Tuesday.',
      fix: { o: 'デザイン案は金曜に送ります', r: 'dezain-an wa kin’yō ni okurimasu', t: 'I’ll send the design drafts on Friday.' } },
    { who: 'Sam', l: 'en', p: 0.62, o: 'OK, ロゴ is fine, but check the font.', t: 'OK、ロゴはいいけど、フォントを確認して', tr: 'ōkē, rogo wa ii kedo, fonto o kakunin shite' },
    { who: 'Aoi', l: 'ja', p: 0.93, o: '予算は50万円です', r: 'yosan wa gojūman-en desu', t: 'The budget is 500,000 yen.', note: '50万 = 50 × 10,000' },
    { who: 'Sam', l: 'en', p: 0.98, o: 'I’ll update the deck by Monday.', t: '月曜までに資料を更新します', tr: 'getsuyō made ni shiryō o kōshin shimasu' }
  ];
  var BN_WHO = { Aoi: 'blue', Riku: 'purple', Sam: 'green' };
  var BN_FLAG = range(BN.length).filter(function (i) { return BN[i].p < BN_LID; });
  /* actions extracted from the notes: [segment, task, due before / after review] */
  var BN_ACT = [{ seg: 2, task: 'send the design drafts', due: '火', fix: '金' }, { seg: 5, task: 'update the deck', due: '月', fix: '月' }];
  var BN_REVIEW = BN_FLAG.length + BN_ACT.filter(function (x) { return x.due; }).length;
  /* character edit distance (no spaces in Japanese, so CER instead of WER) */
  var edit = function (a, b) {
    var d = range(b.length + 1);
    for (var i = 1; i <= a.length; i++) {
      var prev = d[0]; d[0] = i;
      for (var j = 1; j <= b.length; j++) {
        var tmp = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        prev = tmp;
      }
    }
    return d[b.length];
  };
  var BN_REF = BN[2].fix.o, BN_HYP = BN[2].o, BN_ED = edit(BN_REF, BN_HYP), BN_CER = BN_ED / BN_REF.length;
  var BN_YEN = 50 * 10000;
  if (BN_FLAG.join() !== '3' || BN_REVIEW !== 3 || BN_ED !== 1 || BN_REF.length !== 13 || p1(BN_CER) !== '7.7%' || BN_YEN !== 500000 ||
    BN.length !== 6) throw new Error('va-bilingual-notes: data');

  var bnRows = range(BN.length).map(function (i) { return P + 'bn-r' + i; });
  var bnSet = function (a, i, which, fixed) {
    var s = fixed && BN[i].fix ? BN[i].fix : BN[i];
    if (which === 'o') a.text(P + 'bn-r' + i + 'o', '<span lang="' + BN[i].l + '">' + s.o + '</span>' + (BN[i].l === 'ja' ? '<small>' + s.r + '</small>' : ''));
    if (which === 't') a.text(P + 'bn-r' + i + 't', BN[i].l === 'en' ? '<span lang="ja">' + BN[i].t + '</span><small>' + BN[i].tr + '</small>'
      : s.t + (BN[i].note ? '<small>' + BN[i].note + '</small>' : ''));
  };
  var bnLang = function (a, i) {
    a.text(P + 'bn-r' + i + 'l', BN[i].l + ' ' + BN[i].p.toFixed(2));
    tone(a, P + 'bn-r' + i + 'l', BN[i].p < BN_LID ? 'amber' : 'gray');
  };
  var bnAct = function (a, fixed) {
    BN_ACT.forEach(function (x, k) {
      a.text(P + 'bn-a' + k + 'd', fixed ? x.fix : x.due);
      tone(a, P + 'bn-a' + k, fixed ? 'green' : x.due !== x.fix ? 'amber' : 'gray');
    });
  };

  S.push({
    level: 'pro', id: 'va-bilingual-notes', title: '事例：2 か国語の議事録', pillar: 'ケーススタディ', file: 'meeting_notes.py',
    tag: 'Kumo Design の東京–ロンドン間の会議では、日本語と英語が混ざります。話者を分離し、言語を判定し、書き起こし、<b>用語集</b>を使って翻訳し、<b>日付と数字</b>は人の確認に回します。',
    code: [
      'GLOSSARY = {"デザイン案": "design draft"}',
      'LID_MIN = 0.80    # language-ID confidence',
      '',
      'def cer(ref, hyp):      # Japanese: chars',
      '    return edit_dist(ref, hyp) / len(ref)',
      '',
      'notes, review = [], []',
      'for seg in diarize(audio):        # who',
      '    lang, p = lang_id(seg.audio)  # ja/en',
      '    if p < LID_MIN:',
      '        review.append(seg)  # mixed speech?',
      '    text = stt(seg.audio, lang=lang)',
      '    to = "en" if lang == "ja" else "ja"',
      '    tr = translate(text, to, GLOSSARY)',
      '    notes.append((seg.who, lang, text, tr))',
      '',
      'actions = extract_actions(notes)',
      'for act in actions:     # owner, task, due',
      '    if act.due:',
      '        review.append(act)  # check dates',
      '',
      'send(notes, actions, review)  # after OK'
    ].join('\n'),
    html: svg() +
      B('bn-lb', 30, 4, 'Kumo Design · 週次レビュー · 東京 + ロンドン · <b>' + BN.length + ' セグメント</b>', { cls: 'label hidden' }) +
      B('bn-gl', 400, 4, '用語集：<b>デザイン案</b>（dezain-an）→ <b>design draft</b>', { w: 370, cls: 'label vai-b-right hidden' }) +
      B('bn-hd', 30, 24, '<span>話者</span><span>言語 · p</span><span>原文（音声認識）</span><span>翻訳</span>', { w: 740, h: 16, cls: 'vai-b-bnh hidden' }) +
      BN.map(function (s, i) {
        return B('bn-r' + i, 30, 44 + i * 40, '<b class="vai-b-who ' + BN_WHO[s.who] + '">' + s.who + '</b><em class="vai-b-lang gray"' + hid('bn-r' + i + 'l') + '>?</em>' +
          '<span class="vai-b-o"' + hid('bn-r' + i + 'o') + '></span><span class="vai-b-t"' + hid('bn-r' + i + 't') + '></span>', { w: 740, h: 36, cls: 'vai-b-bnr gray hidden' });
      }).join('') +
      B('bn-act', 30, 292, '<div class="hd">アクションアイテム</div>' + BN_ACT.map(function (x, k) {
        return '<div class="vai-b-act gray"' + hid('bn-a' + k) + '><b>' + BN[x.seg].who + '</b><span>' + x.task + '</span><em' + hid('bn-a' + k + 'd') + '>' + x.due + '</em></div>';
      }).join(''), { w: 360, cls: 'card blue hidden' }) +
      B('bn-rev', 410, 292, '<div class="hd">人によるレビュー · ' + BN_REVIEW + ' 件</div>' +
        '<div class="vai-b-li">s3：言語が不明確（p ' + BN[3].p.toFixed(2) + '）— 英語と日本語が混在</div>' +
        '<div class="vai-b-li">Riku の日付：0:41 の音声では <b>金曜</b>（kin’yō）と言っている</div>' +
        '<div class="vai-b-li">Sam の日付：月曜 ✓</div>', { w: 360, cls: 'card amber hidden' }) +
      B('bn-cer', 410, 292, '<div class="hd">その誤りはどれくらい大きい？</div>' +
        '<div class="vai-b-eq">CER = ' + BN_ED + ' / ' + BN_REF.length + ' 文字 = <b>' + p1(BN_CER) + '</b></div>' +
        '<div class="vai-b-small">日本語は単語の間にスペースがないので、単語ではなく文字（CER）で採点する。CER が小さくても締め切りは変わってしまった。日付と数字は個別に確認すること。</div>',
        { w: 360, cls: 'card purple hidden' }) +
      B('bn-priv', 410, 292, '<div class="hd">最初の録音の前に</div>' +
        '<div class="vai-b-li">録音と書き起こしを行うことを全員に伝え、拒否できるようにする</div>' +
        '<div class="vai-b-li">音声は議事録が承認されるまでしか保持しない</div>' +
        '<div class="vai-b-li">議事録は出席者にのみ共有し、クライアントのデータは地域内に留める</div>', { w: 360, cls: 'card green hidden' }) +
      moral('bn-moral', 398, '議事録の下書きは機械が作り、重要な事実は人が確認する'),
    steps: [
      { line: 7, say: '毎週のデザインレビューです。東京の Aoi と Riku、ロンドンの Sam が参加します。全員が<b>自分の</b>言語で議事録を読みたいと思っています。', run: function (a) {
        a.show(N('bn-lb bn-hd'));
      }, wait: 2600 },
      { line: 7, say: 'まず<b>話者を分離</b>します： ' + BN.length + ' 個のセグメントに、それぞれ話者が付きます。（名前は、各人が同意した 1 回限りの事前登録に基づきます。）', run: function (a) {
        bnRows.forEach(function (id, i) { a.later(i * 110, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [8, 9, 10], say: 'セグメントごとに<b>言語識別</b>を行います。s3 は 2 つの言語が混ざっているため、信頼度はわずか <b>' + BN[3].p.toFixed(2) + '</b> &lt; ' + BN_LID.toFixed(2) + '：レビューに回します。', run: function (a) {
        range(BN.length).forEach(function (i) { bnLang(a, i); });
        a.add(P + 'bn-r3', 'glow'); tone(a, P + 'bn-r3', 'amber');
      }, wait: 3000 },
      { line: 11, say: '各セグメントを、その言語用のモデルで書き起こします。ここでは日本語の行にローマ字の読みを添えています。', run: function (a) {
        a.rm(P + 'bn-r3', 'glow');
        range(BN.length).forEach(function (i) { a.later(i * 120, function () { bnSet(a, i, 'o', false); }); });
      }, wait: 3000 },
      { line: [0, 12, 13], say: 'もう一方の言語に翻訳します。<b>用語集</b>によってチームの用語が守られます：デザイン案 → “design draft”。そして 50万円は <b>' + fmt(BN_YEN) + '</b> 円です（万 = 10,000）。', run: function (a) {
        a.show(N('bn-gl'));
        range(BN.length).forEach(function (i) { a.later(i * 120, function () { bnSet(a, i, 't', false); }); });
        tone(a, P + 'bn-r2', 'blue');
      }, wait: 3400 },
      { line: [16, 17], say: '話者ラベルから、担当者付きの<b>アクションアイテム</b>を抽出します。Riku のアイテムは<b>火曜</b>となっています…', run: function (a) {
        a.show(N('bn-act'));
        bnAct(a, false);
      }, wait: 2800 },
      { line: [17, 18, 19], say: 'すべての日付は、音声へのリンク付きで簡単な<b>人の確認</b>に回します。Riku が実際に言ったのは <b>金曜</b>（kin’yō）で、音声認識が聞き間違えていました。', run: function (a) {
        a.show(N('bn-rev'));
        a.later(500, function () { bnSet(a, 2, 'o', true); bnSet(a, 2, 't', true); bnAct(a, true); tone(a, P + 'bn-r2', 'green'); });
      }, wait: 3600 },
      { line: [3, 4], say: '日本語は<b>文字</b>単位で採点します：誤り 1 / ' + BN_REF.length + ' = <b>' + p1(BN_CER) + '</b> の CER です。ごく小さな誤り率ですが、締め切りは間違っています。', run: function (a) {
        a.hide(N('bn-rev')); a.show(N('bn-cer'));
      }, wait: 3200 },
      { line: 21, say: '人を録音するには本人の同意が必要です。最初に伝え、音声の保持は短期間にとどめ、議事録は出席者とだけ共有します。', run: function (a) {
        a.hide(N('bn-cer')); a.show(N('bn-priv'));
      }, wait: 3200 },
      { line: [17, 18, 19], say: '議事録の下書きは機械に任せ、日付と数字は人が確認する', run: function (a) {
        a.show(N('bn-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: measuring a voice product ======================= */
  var MS_REF = ['book', 'a', 'table', 'for', 'two', 'at', 'seven', 'tonight', ''];
  var MS_HYP = ['book', '', 'table', 'for', 'to', 'at', '7', 'tonight', 'please'];
  var MS_NUM = { '7': 'seven' };
  var msNorm = function (w) { return MS_NUM[w] || w; };
  var msOp = function (r, h) { return !r ? 'I' : !h ? 'D' : r === h ? '=' : 'S'; };
  var MS_OPS = MS_REF.map(function (r, i) { return msOp(r, MS_HYP[i]); });
  var MS_OPSN = MS_REF.map(function (r, i) { return msOp(r, msNorm(MS_HYP[i])); });
  var msCount = function (ops, o) { return ops.filter(function (x) { return x === o; }).length; };
  var msErr = function (ops) { return ops.filter(function (x) { return x !== '='; }).length; };
  /* word-level edit distance, as in the code panel, to prove the alignment is optimal */
  var wdist = function (r, h) {
    var d = range(h.length + 1);
    for (var i = 1; i <= r.length; i++) {
      var prev = d[0]; d[0] = i;
      for (var j = 1; j <= h.length; j++) { var tmp = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] === h[j - 1] ? 0 : 1)); prev = tmp; }
    }
    return d[h.length];
  };
  var nz = function (xs) { return xs.filter(function (w) { return w; }); };
  var MS_R = nz(MS_REF), MS_H = nz(MS_HYP), MS_HN = MS_H.map(msNorm);
  var MS_W0 = msErr(MS_OPS) / MS_R.length, MS_W1 = msErr(MS_OPSN) / MS_R.length;
  /* three test utterances: words, errors */
  var MS_U = [{ w: 8, e: 3 }, { w: 2, e: 1 }, { w: 30, e: 3 }];
  var MS_MEAN = sum(MS_U.map(function (u) { return u.e / u.w; })) / MS_U.length;
  var MS_POOL = sum(MS_U.map(function (u) { return u.e; })) / sum(MS_U.map(function (u) { return u.w; }));
  /* end of speech → first audio, ms, 20 test turns per version */
  var MS_LAT = [
    [700, 1450, 620, 860, 520, 740, 690, 1100, 600, 790, 720, 980, 560, 900, 650, 1300, 710, 760, 670, 820],
    [760, 2300, 640, 1000, 540, 780, 710, 1400, 610, 830, 750, 1150, 580, 920, 660, 1900, 730, 800, 690, 870]
  ];
  var pctl = function (xs, p) { var s = xs.slice().sort(function (x, y) { return x - y; }); return s[Math.ceil(p / 100 * s.length) - 1]; };
  var MS_WER = [{ e: 448, w: 4000 }, { e: 392, w: 4000 }];
  var MS_TGT = { wer: 0.12, p50: 800, p95: 1500 };
  var MS_SC = [0, 1].map(function (v) {
    var r = { wer: MS_WER[v].e / MS_WER[v].w, p50: pctl(MS_LAT[v], 50), p95: pctl(MS_LAT[v], 95) };
    r.ok = { wer: r.wer <= MS_TGT.wer, p50: r.p50 <= MS_TGT.p50, p95: r.p95 <= MS_TGT.p95 };
    r.ship = r.ok.wer && r.ok.p50 && r.ok.p95;
    return r;
  });
  if (MS_OPS.join('') !== '=D==S=S=I' || wdist(MS_R, MS_H) !== msErr(MS_OPS) || wdist(MS_R, MS_HN) !== msErr(MS_OPSN) || MS_R.length !== 8 ||
    p1(MS_W0) !== '50.0%' || p1(MS_W1) !== '37.5%' || p1(MS_MEAN) !== '32.5%' || p1(MS_POOL) !== '17.5%' ||
    MS_LAT[0].length !== 20 || MS_LAT[1].length !== 20 || MS_SC[0].p50 !== 720 || MS_SC[0].p95 !== 1300 || MS_SC[1].p50 !== 760 || MS_SC[1].p95 !== 1900 ||
    p1(MS_SC[0].wer) !== '11.2%' || p1(MS_SC[1].wer) !== '9.8%' || !MS_SC[0].ship || MS_SC[1].ship || !MS_SC[1].ok.wer) throw new Error('va-measure: data');

  var MS_OPT = { '=': 'gray', S: 'red', D: 'amber', I: 'purple' };
  var MS_OPL = { '=': '', S: 'S', D: 'D', I: 'I' };
  var msX = function (i) { return 30 + i * 82; };
  var msOps = function (a, ops) {
    ops.forEach(function (o, i) {
      a.text(P + 'ms-o' + i, MS_OPL[o]);
      tone(a, [P + 'ms-o' + i, P + 'ms-r' + i, P + 'ms-h' + i], MS_OPT[o]);
    });
    a.set(P + 'ms-s', String(msCount(ops, 'S'))); a.set(P + 'ms-d', String(msCount(ops, 'D'))); a.set(P + 'ms-i', String(msCount(ops, 'I')));
    a.set(P + 'ms-w', msErr(ops) + ' / ' + MS_R.length + ' = ' + p1(msErr(ops) / MS_R.length));
  };
  var LX = function (ms) { return Math.round(110 + ms * 0.275); };
  var msWord = function (w) { return w || '·'; };
  var msPhase1 = N('ms-lb').concat(range(9).map(function (i) { return P + 'ms-r' + i; }), range(9).map(function (i) { return P + 'ms-h' + i; }),
    range(9).map(function (i) { return P + 'ms-o' + i; }), N('ms-wc ms-cc'));
  var msStrip = function (v) {
    return MS_LAT[v].map(function (ms, k) { return B('ms-l' + v + '-' + k, LX(ms) - 5, 60 + v * 76 - 5, '', { w: 10, h: 10, cls: 'vai-b-dot ' + (v ? 'purple' : 'blue') + ' hidden' }); }).join('') +
      B('ms-p' + v + 'a', LX(MS_SC[v].p50) - 40, 74 + v * 76, '▲ p50 ' + MS_SC[v].p50, { w: 80, cls: 'vai-b-pm hidden' }) +
      B('ms-p' + v + 'b', LX(MS_SC[v].p95) - 40, 74 + v * 76, '▲ p95 ' + MS_SC[v].p95, { w: 80, cls: 'vai-b-pm ' + (MS_SC[v].ok.p95 ? '' : 'red') + ' hidden' }) +
      B('ms-n' + v, 30, 51 + v * 76, v ? 'v2' : 'v1', { w: 60, cls: 'vai-b-vn ' + (v ? 'purple' : 'blue') + ' hidden' });
  };
  var msDots = function (v) { return MS_LAT[v].map(function (_, k) { return P + 'ms-l' + v + '-' + k; }); };
  var MS_ROWS = [['wer', 'WER（プール）', '≤ ' + Math.round(MS_TGT.wer * 100) + '%'], ['p50', 'レイテンシ p50', '≤ ' + MS_TGT.p50 + ' ms'], ['p95', 'レイテンシ p95', '≤ ' + MS_TGT.p95 + ' ms']];
  var msVal = function (v, k) { return k === 'wer' ? p1(MS_SC[v].wer) : MS_SC[v][k] + ' ms'; };

  S.push({
    level: 'pro', id: 'va-measure', title: '事例：音声プロダクトの測定（WER、レイテンシ）', pillar: 'ケーススタディ', file: 'scorecard.py',
    tag: 'TableTalk の予約アシスタントにリリース用のスコアカードを作ります。アラインメント（置換、削除、挿入）から求めて単語全体でプールした <b>WER</b> と、<b>レイテンシのパーセンタイル</b>を、出荷前に目標と照らし合わせます。',
    code: [
      'import math',
      'def wer(ref, hyp):',
      '    r, h = ref.split(), hyp.split()',
      '    d = [[i + j if i * j == 0 else 0',
      '          for j in range(len(h) + 1)]',
      '         for i in range(len(r) + 1)]',
      '    for i in range(1, len(r) + 1):',
      '        for j in range(1, len(h) + 1):',
      '            sub = r[i-1] != h[j-1]',
      '            d[i][j] = min(d[i-1][j] + 1,',
      '                          d[i][j-1] + 1,',
      '                          d[i-1][j-1] + sub)',
      '    return d[-1][-1], len(r)  # errs, words',
      '',
      'def norm(t):      # same rules, both sides',
      '    return spell_numbers(t.lower())',
      'def pct(xs, p):   # nearest-rank percentile',
      '    s = sorted(xs)',
      '    k = math.ceil(p / 100 * len(s))',
      '    return s[k - 1]',
      '',
      'corpus = sum(errs) / sum(words)  # pooled',
      'ok = [corpus <= .12, pct(lat, 50) <= 800,',
      '      pct(lat, 95) <= 1500]',
      'ship = all(ok)'
    ].join('\n'),
    html: svg(
      [800, 1500].map(function (ms, k) {
        return LL.wire(P + 'ms-t' + k, 'M' + LX(ms) + ',30 L' + LX(ms) + ',178', { cls: 'dashed vai-b-tgt', marker: 'none' });
      }).join('')
    ) +
      B('ms-lb', 30, 4, 'ref = 実際の発話（上） · hyp = モデルの出力（下）', { cls: 'label hidden' }) +
      range(9).map(function (i) {
        return B('ms-r' + i, msX(i), 26, msWord(MS_REF[i]), { w: 76, h: 30, cls: 'vai-b-w gray hidden' }) +
          B('ms-h' + i, msX(i), 62, msWord(MS_HYP[i]), { w: 76, h: 30, cls: 'vai-b-w gray hidden' }) +
          B('ms-o' + i, msX(i), 98, '', { w: 76, h: 22, cls: 'vai-b-op gray hidden' });
      }).join('') +
      B('ms-wc', 30, 136, '<div class="hd">1 つの発話</div>' +
        '<div class="field"><i>S · 置換</i><b' + hid('ms-s') + '>–</b></div>' +
        '<div class="field"><i>D · 削除</i><b' + hid('ms-d') + '>–</b></div>' +
        '<div class="field"><i>I · 挿入</i><b' + hid('ms-i') + '>–</b></div>' +
        '<div class="field"><i>WER = (S + D + I) / ref の単語数</i><b' + hid('ms-w') + '>–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      B('ms-cc', 410, 136, '<div class="hd">3 つの発話</div>' +
        MS_U.map(function (u, k) { return '<div class="field"><i>u' + k + ': ' + u.e + ' 件の誤り / ' + u.w + ' 語</i><b>' + p1(u.e / u.w) + '</b></div>'; }).join('') +
        '<div class="field"><i>率の平均 ✗</i><b>' + p1(MS_MEAN) + '</b></div>' +
        '<div class="field"><i>プール： ' + sum(MS_U.map(function (u) { return u.e; })) + ' / ' + sum(MS_U.map(function (u) { return u.w; })) + ' ✓</i><b>' + p1(MS_POOL) + '</b></div>',
        { w: 360, cls: 'card purple hidden' }) +
      B('ms-ax', 110, 8, '<span>0</span><span>発話の終わり → 最初の音声（ms）</span><span>2,400</span>', { w: 660, cls: 'vai-b-axl hidden' }) +
      B('ms-tl', LX(800) - 50, 182, 'p50 目標', { w: 100, cls: 'vai-b-tl2 hidden' }) +
      B('ms-tl2', LX(1500) - 50, 182, 'p95 目標', { w: 100, cls: 'vai-b-tl2 hidden' }) +
      msStrip(0) + msStrip(1) +
      B('ms-sc', 30, 204, '<div class="vai-b-sct"><em>指標</em><em>目標</em><em>v1（本番）</em><em>v2（新）</em>' +
        MS_ROWS.map(function (r) {
          return '<i>' + r[1] + '</i><i>' + r[2] + '</i>' + [0, 1].map(function (v) {
            return '<b class="' + (MS_SC[v].ok[r[0]] ? 'vai-b-yes' : 'vai-b-no') + '">' + msVal(v, r[0]) + (MS_SC[v].ok[r[0]] ? ' ✓' : ' ✗') + '</b>';
          }).join('');
        }).join('') +
        '<i>判定</i><i></i><b class="vai-b-yes">本番継続</b><b class="vai-b-no"' + hid('ms-dec') + '>–</b></div>', { w: 740, cls: 'card gray hidden' }) +
      B('ms-why', 30, 340, 'v2 はより正確ですが、最も遅いターンでは大きなモデルを待つことになります。テールを改善し（最初の言葉をストリーミング、インスタンスを温めておく）、再テストします。',
        { w: 740, cls: 'vai-b-note amber hidden' }) +
      moral('ms-moral', 398, '毎回同じ方法で測り、最も遅いターンに注目する'),
    steps: [
      { line: [1, 2], say: 'ユーザーは “book a table for two at seven tonight” と言いました。モデルはそれに近いものを出力しました。どれくらい間違っているでしょうか？', run: function (a) {
        a.show(N('ms-lb'));
        a.show(range(9).filter(function (i) { return MS_REF[i]; }).map(function (i) { return P + 'ms-r' + i; }));
        a.show(range(9).filter(function (i) { return MS_HYP[i]; }).map(function (i) { return P + 'ms-h' + i; }));
      }, wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: '最小の編集回数で単語を対応付けます：<b>' + msCount(MS_OPS, 'S') + ' 件の置換 / ' + msCount(MS_OPS, 'D') + ' 件の削除 / ' +
        msCount(MS_OPS, 'I') + ' 件の挿入</b>。WER = ' + msErr(MS_OPS) + ' / ' + MS_R.length + ' = <b>' + p1(MS_W0) + '</b>。', run: function (a) {
        a.show(range(9).map(function (i) { return P + 'ms-r' + i; }).concat(range(9).map(function (i) { return P + 'ms-h' + i; })));
        a.show(range(9).map(function (i) { return P + 'ms-o' + i; }));
        a.show(N('ms-wc'));
        a.later(300, function () { msOps(a, MS_OPS); });
      }, wait: 3400 },
      { line: [14, 15], say: '“7” と “seven” は同じ意味です。両方を同じルールで<b>正規化</b>すると、WER は <b>' + p1(MS_W1) + '</b> に下がります。“two” → “to” は残ります。予約内容が変わってしまうからです。', run: function (a) {
        a.text(P + 'ms-h6', msNorm(MS_HYP[6]));
        msOps(a, MS_OPSN);
      }, wait: 3400 },
      { line: 21, say: 'テストセットでは、すべての単語にわたって誤りを<b>プール</b>します： ' + p1(MS_POOL) + '。発話ごとの率の平均（' + p1(MS_MEAN) + '）では、2 語のクリップが 30 語のクリップと同じ重みで数えられてしまいます。', run: function (a) {
        a.show(N('ms-cc'));
      }, wait: 3600 },
      { line: [16, 17, 18, 19], say: '次は速度です。v1 の 20 ターンについて、発話の終わりから最初の音声までの時間を測ります。<b>p50 = ' + MS_SC[0].p50 + ' ms</b>、<b>p95 = ' + MS_SC[0].p95 + ' ms</b>。', run: function (a) {
        a.hide(msPhase1);
        a.show(N('ms-ax ms-n0 ms-tl ms-tl2')); a.draw(N('ms-t0 ms-t1'));
        a.show(msDots(0));
        a.later(400, function () { a.show(N('ms-p0a ms-p0b')); });
      }, wait: 3400 },
      { line: [16, 17, 18, 19], say: 'v2 はより大きなモデルを使います。中央付近は同程度（p50 ' + MS_SC[1].p50 + ' ms）ですが、最も遅いターンははるかに遅くなります：<b>p95 = ' + MS_SC[1].p95 + ' ms</b>。', run: function (a) {
        a.show(N('ms-n1')); a.show(msDots(1));
        a.later(400, function () { a.show(N('ms-p1a ms-p1b')); });
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'スコアカード：v2 は WER では勝ります（' + p1(MS_SC[1].wer) + ' vs ' + p1(MS_SC[0].wer) + '）が、p95 の目標を満たしません。', run: function (a) {
        a.show(N('ms-sc'));
      }, wait: 3400 },
      { line: 24, say: '<b>v2 はまだ出荷しません。</b>20 人に 1 人のユーザーが 2 秒近く待つことになります。もう一度話し始めてしまうほどの長さです。', run: function (a) {
        a.set(P + 'ms-dec', 'まだなし');
        a.show(N('ms-why'));
      }, wait: 3400 },
      { line: [14, 16, 21], say: 'リリースのたびに、同じ正規化、プールした WER、テールレイテンシで評価する', run: function (a) {
        a.show(N('ms-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'va-call-centre': {
      facts: [
        ['完結率', '人を介さずにアシスタントだけで完全に解決した通話の割合。再入電率や満足度と組み合わせて見る'],
        ['チェックディジット', 'チェックサムを組み込んだ番号なら、何かを検索する前に聞き間違えた桁を見つけられる'],
        ['ウォームハンドオフ', '意図、確認済みの本人情報、試したことをオペレーターに渡し、発信者が繰り返さずに済むようにする'],
        ['1 通話あたりのコスト', 'ボットの分数 × ボットの単価 + オペレーターの分数 × オペレーターの単価。転送された通話は両方のコストがかかる']
      ],
      pitfalls: [
        '完結率だけを最適化すること。転送を拒むボットは、発信者があきらめたりかけ直したりしていても「完結」に見えてしまいます。',
        '長いメニューの読み上げ。発信者は選択肢を忘れてしまいます。代わりに自由回答の質問をして確認しましょう。',
        '自動対応であることを伝えない、または人につながる方法を隠すこと。',
        '周囲に聞かれるかもしれない通話で、アカウント情報をすべて読み上げること。必要な部分だけを読み上げましょう。'
      ],
      uses: [
        '荷物の追跡、予約の受付、営業時間の案内。短く、繰り返しが多く、確認しやすいもの。',
        '営業時間外に要件を振り分け、要約付きで折り返し電話を予約する一次対応。',
        'オペレーター支援：人が通話に対応している間に、リアルタイムの書き起こしと回答の候補を表示する。'
      ],
      interview: [
        { q: '音声アシスタントが顧客の役に立っているかをどう測定しますか？', a: '意図ごとの完結率、数日以内の再入電、転送率とその理由、転送された通話の平均処理時間、満足度調査、そして毎週抜き取ってレビューした書き起こしです。' },
        { q: 'アシスタントが長い数字を聞き間違えます。どうしますか？', a: '数字用の制約付き文法を使い、チェックディジットやデータベース検索で検証し、無効なら 1 桁ずつ聞き直し、読み上げて確認し、キーパッド入力も用意します。' },
        { q: '高い完結率が悪い知らせになりうるのはなぜですか？', a: '人につながらずに電話を切っているだけかもしれないからです。再入電と苦情を確認しましょう。本当の完結とは、単に終わったことではなく、解決したことです。' }
      ]
    },

    'va-bilingual-notes': {
      facts: [
        ['言語識別', 'セグメントごとに、話されている言語を信頼度付きで推定する。コードスイッチング（言語の切り替え）があると信頼度が下がる'],
        ['CER', '文字誤り率：文字単位の編集距離 ÷ 正解の長さ。日本語や中国語で使われる'],
        ['用語集', '製品名や専門用語について、チーム独自の訳語を強制する用語ベース'],
        ['万 (man)', '10,000。つまり 50万円は 500,000 円。数の単位は翻訳でよくある落とし穴']
      ],
      pitfalls: [
        '言語が混ざる会議に 1 つの言語のモデルだけを使うこと。もう一方の言語は意味不明な出力になります。',
        '機械が作った議事録の日付、金額、名前を、音声と照合せずに信用すること。',
        '相手に伝えずに録音すること、または音声や書き起こしを必要以上に長く保持すること。',
        '丁寧さを直訳すること。重要なメッセージでは、口調や遠回しな断りを人が読み取る必要があります。'
      ],
      uses: [
        '国際プロジェクト会議の議事録。アクションアイテムを各読み手の言語で。',
        'プロダクトチーム向けに書き起こし・翻訳した顧客インタビュー。',
        '話者ラベルと音声へのリンクが付いた、検索可能な会議のアーカイブ。'
      ],
      interview: [
        { q: '日本語で WER ではなく CER を使うのはなぜですか？', a: '日本語はスペースなしで書かれるため、「単語」は分かち書きのツールしだいで変わり、WER もそれに合わせて変わってしまいます。文字は明確に定義されているので、CER は安定していて比較可能です。' },
        { q: '翻訳で製品用語を一貫させるにはどうしますか？', a: '翻訳の段階で必ず従う用語集や用語ベースを使い、例でテストし、レビュー担当者が議事録を修正するときに用語を追加できるようにします。' },
        { q: '人は何をレビューすべきですか？ なぜすべてではないのですか？', a: '信頼度の低いセグメントと、行動につながるもの（日付、金額、名前、決定事項）をレビューします。すべてをレビューするとコストがかかりすぎ、何もレビューしなければ小さな誤りが誤った締め切りになってしまいます。' }
      ]
    },

    'va-measure': {
      facts: [
        ['WER', '最小編集のアラインメントから求める <code>(S + D + I) / N</code>。挿入が多いと 100% を超えることもある'],
        ['正規化', '採点の前に、両方を小文字にし、句読点を除き、数字の表記をそろえる'],
        ['プールした WER', 'テストセット全体の誤りの総数 ÷ 正解の単語の総数。長い発話ほど重みが大きくなる'],
        ['パーセンタイル', 'p50 は典型的なターン、p95 は 20 回に 1 回の最も遅いターン。ユーザーの記憶に残るのは後者']
      ],
      pitfalls: [
        'バージョン間で正規化の方法を変えること。モデルが変わっていないのに WER が動いてしまいます。',
        '平均レイテンシだけを報告すること。ごく一部の非常に遅いターンが、良好な平均の陰に隠れてしまいます。',
        '実際のネットワーク越しのユーザーの電話ではなく、ウォームアップ済みの開発者のマシンでレイテンシを測ること。',
        '小さすぎるテストセット。20 ターンでは p95 はたった 1 ターンです。判断する前に数百ターンを使いましょう。'
      ],
      uses: [
        'リリースゲート：各バージョンは、スライスごとに WER とレイテンシの目標を満たす必要がある。',
        '自社で録音しラベル付けした音声でのベンダー比較。',
        '本番環境の p50 / p95 レイテンシと、毎週抜き取った WER を追跡するダッシュボード。'
      ],
      interview: [
        { q: '1 つの文について WER を計算する手順を説明してください。', a: '両方のテキストを正規化し、最小編集距離で正解（reference）と仮説（hypothesis）を対応付け、置換、削除、挿入を数え、正解の単語数で割ります。' },
        { q: 'WER が良いモデルが、ユーザーにとっては悪いことがあるのはなぜですか？', a: '特にテールで遅くなり、ユーザーが待たされたり発話がかぶったりすることがあるからです。あるいは、改善が簡単な音声だけで、名前や数字のような重要な単語はかえって悪化しているかもしれません。' },
        { q: '音声アシスタントはどのレイテンシを測るべきですか？', a: 'ユーザーの発話の終わりから、ユーザーが最初の音声を聞くまでの時間です。実際のデバイスとネットワークで測定し、p50 と p95（規模が大きければ p99 も）で、段階ごとに分けて報告します。' }
      ]
    }
  });
})();

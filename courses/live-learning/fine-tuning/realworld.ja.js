/* Fine-Tuning track — real-world lessons (builder B): a ticket classifier, a brand voice, and the
 * serving cost of a fine-tuned model. All companies, products and prices are fictional examples.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: realworld.css (every class and id prefixed ftn-b-); shared helpers live in advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pc1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var pc0 = function (v) { return Math.round(100 * v) + '%'; };
  var usd = function (v, d) { return '$' + v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };

  var S = [];

  /* ======================= 1. Case: a ticket classifier ======================= */
  var TC_Q = ['billing', 'shipping', 'returns', 'account', 'tech'];
  var TC_TRAIN = [1800, 1400, 1100, 800, 400];
  var TC_N = [150, 120, 100, 80, 50];
  var TC_BASE = [129, 100, 82, 64, 35];
  var TC_FT = [145, 113, 94, 72, 41];
  var TC_TOT = sum(TC_N), TC_BOK = sum(TC_BASE), TC_FOK = sum(TC_FT);
  var TC_AUTO = 440, TC_AUTO_OK = 432, TC_HUMAN = TC_TOT - TC_AUTO, TC_HUMAN_OK = 33, TC_TH = 0.80;
  var TC_TECH = 4, TC_MISS = TC_N[TC_TECH] - TC_FT[TC_TECH], TC_TO_ACC = 6;
  var TC_REC = function (ok, i) { return ok[i] / TC_N[i]; };
  var TC_WEAK = range(TC_Q.length).sort(function (x, y) { return TC_REC(TC_FT, x) - TC_REC(TC_FT, y); })[0];
  if (sum(TC_TRAIN) !== 5500 || TC_TOT !== 500 || pc1(TC_BOK / TC_TOT) !== '82.0%' || pc1(TC_FOK / TC_TOT) !== '93.0%' ||
    TC_AUTO_OK + TC_HUMAN_OK !== TC_FOK || pc1(TC_AUTO_OK / TC_AUTO) !== '98.2%' || pc0(TC_AUTO / TC_TOT) !== '88%' ||
    TC_WEAK !== TC_TECH || TC_MISS !== 9 || pc0(TC_REC(TC_FT, TC_TECH)) !== '82%') throw new Error('ft-classifier: data');

  var tcCol = function (a, key, ok) {
    TC_Q.forEach(function (q, i) {
      var r = TC_REC(ok, i);
      a.text('ftn-b-tc-' + key + i, pc0(r));
      tone(a, 'ftn-b-tc-' + key + i, r >= 0.9 ? 'green' : r >= 0.8 ? 'amber' : 'red');
    });
    a.text('ftn-b-tc-' + key + 't', pc1(sum(ok) / TC_TOT));
  };
  var TC_NOTES = ['ftn-b-tc-n0', 'ftn-b-tc-n1', 'ftn-b-tc-n2'];
  var tcNote = function (a, k) { a.hide(TC_NOTES); if (k !== null) a.show(TC_NOTES[k]); };
  var tcRows = ids('ftn-b-tc-r', TC_Q.length);

  S.push({
    level: 'pro', id: 'ft-classifier', title: 'ケース：チケット分類器のファインチューニング', pillar: 'ケーススタディ', file: 'ticket_ft.py',
    tag: 'ParcelCo はサポートチケットを 5 つのキューに振り分けています。小さなファインチューニング済みモデルが、プロンプトを付けた大きなモデルに勝ちます。ただし、<b>将来の</b>チケットでテストし、確信のないケースは人に回すことが条件です。',
    code: [
      'QUEUES = ["billing", "shipping", "returns",',
      '          "account", "tech"]',
      'train = tickets(before="2026-10")  # 5,500',
      'test = tickets(month="2026-10")    # 500',
      '',
      'def accuracy(model, rows):',
      '    hits = [model(t) == q for t, q in rows]',
      '    return sum(hits) / len(hits)',
      '',
      'base = prompt_only("big-model", QUEUES)',
      'ft = fine_tune("small-1b", train, epochs=3)',
      'print(accuracy(base, test))    # 0.82',
      'print(accuracy(ft, test))      # 0.93',
      'print(recall_by_queue(ft, test))',
      '',
      'THRESHOLD = 0.80',
      'def route(text):',
      '    queue, conf = ft.predict(text)',
      '    if conf >= THRESHOLD:',
      '        return queue          # 440 of 500',
      '    return "human_triage"     # 60 of 500',
      '',
      '# weekly: people check 50 auto-routed',
      '# monthly: retrain with new tickets'
    ].join('\n'),
    html: svg() +
      I('ftn-b-tc-c0', 20, 10, '学習 · 1〜9 月 · <b>' + fmt(sum(TC_TRAIN)) + '</b> 件のチケット', { cls: 'chip gray hidden' }) +
      I('ftn-b-tc-c1', 296, 10, 'テスト · 10 月 · <b>' + TC_TOT + '</b> 件のチケット', { cls: 'chip blue hidden' }) +
      I('ftn-b-tc-tb', 20, 50, '<div class="hd">キューごとの再現率 · 10 月のチケット</div><div class="ftn-b-tb4"><em>キュー</em><em>学習</em><em>プロンプト</em><em>ファインチューニング済み</em>' +
        TC_Q.map(function (q, i) {
          return '<i id="ftn-b-tc-r' + i + '">' + q + ' <small>(' + TC_N[i] + ')</small></i><span>' + fmt(TC_TRAIN[i]) + '</span>' +
            '<b id="ftn-b-tc-b' + i + '">–</b><b id="ftn-b-tc-f' + i + '">–</b>';
        }).join('') +
        '<i class="ftn-b-all">全 ' + TC_TOT + '</i><span></span><b class="ftn-b-all" id="ftn-b-tc-bt">–</b><b class="ftn-b-all" id="ftn-b-tc-ft">–</b></div>',
        { w: 420, cls: 'card gray hidden' }) +
      I('ftn-b-tc-ac', 460, 50, '<div class="hd">正解率 · 同じ ' + TC_TOT + ' 件のチケット</div>' +
        '<div class="ftn-b-big"><span><small>大きなモデル + プロンプト</small><b id="ftn-b-tc-ab">–</b></span><span><small>1B ファインチューニング済み</small><b class="ftn-b-good" id="ftn-b-tc-af">–</b></span></div>',
        { w: 320, cls: 'card blue hidden' }) +
      I('ftn-b-tc-rt', 460, 158, '<div class="hd">信頼度で振り分け · ≥ ' + TC_TH.toFixed(2) + '</div>' +
        '<div class="ftn-b-split"><i class="green" style="width:' + Math.round(296 * TC_AUTO / TC_TOT) + 'px">自動 ' + TC_AUTO + '</i><i class="amber">' + TC_HUMAN + '</i></div>' +
        '<div class="field"><i>自動振り分けの正解</i><b>' + TC_AUTO_OK + ' / ' + TC_AUTO + ' = ' + pc1(TC_AUTO_OK / TC_AUTO) + '</b></div>' +
        '<div class="field"><i>人に回す（確信なし）</i><b>' + TC_HUMAN + ' · ' + pc0(TC_HUMAN / TC_TOT) + '</b></div>', { w: 320, cls: 'card green hidden' }) +
      I('ftn-b-tc-n0', 20, 312, '<div class="hd">エラーを読む · tech</div>' +
        '<div class="ftn-b-li"><b>' + TC_TO_ACC + ' / ' + TC_MISS + '</b> 件の見逃した tech チケットが <b>account</b> に振り分けられていました。“cannot log in” はパスワードの問題のこともあれば、バグのこともあります。</div>' +
        '<div class="ftn-b-li">まず<b>ラベル付けガイド</b>を直し、それから tech の例を追加します。tech は例が最も少ないキューでした（' + TC_TRAIN[TC_TECH] + ').</div>', { w: 760, cls: 'card amber hidden' }) +
      I('ftn-b-tc-n1', 20, 312, '<div class="hd">ローンチ後</div>' +
        '<div class="ftn-b-li">毎週、自動振り分けされたチケット <b>50</b> 件を人が確認します。担当者はチケットを移動でき、その移動がラベルになります。</div>' +
        '<div class="ftn-b-li">毎月：新しいチケットで再学習し、10 月と同じ方式のテストを最新の月で実行し、稼働中のモデルと比べます。</div>', { w: 760, cls: 'card blue hidden' }) +
      I('ftn-b-tc-n2', 20, 312, '<div class="hd">判断 · セーフティネット付きでリリース</div>' +
        '<div class="ftn-b-li">しきい値 0.80 のファインチューニング済み 1B モデル。信頼度の低いチケットはトリアージ担当者に回します。</div>' +
        '<div class="ftn-b-li">小さなモデルが停止したときや新しいキューができたときのために、プロンプトを付けた大きなモデルを<b>フォールバック</b>として残します。</div>', { w: 760, cls: 'card green hidden' }) +
      moral('ftn-b-tc-moral', 404, '将来のチケットでテストし、プロンプトに勝ち、確信のないケースは人に回す'),
    steps: [
      { line: [0, 1, 2, 3], say: 'ParcelCo には 5 つのサポートキューと、 ' + fmt(sum(TC_TRAIN)) + ' 件のラベル付きチケットがあります。ランダムではなく<b>日付</b>で分割します：10 月でテストし、それより前の月で学習します。', run: function (a) {
        a.show('ftn-b-tc-c0 ftn-b-tc-c1 ftn-b-tc-tb');
      }, wait: 3000 },
      { line: [5, 6, 7, 9, 11], say: 'まずはベースライン：キューの説明といくつかの例をプロンプトに入れた大きなモデルです。10 月のデータで <b>' + pc1(TC_BOK / TC_TOT) + '</b> でした。', run: function (a) {
        tcCol(a, 'b', TC_BASE);
        a.show('ftn-b-tc-ac'); a.set('ftn-b-tc-ab', pc1(TC_BOK / TC_TOT));
      }, wait: 3000 },
      { line: [10, 12], say: '<b>1B</b> モデルを ' + fmt(sum(TC_TRAIN)) + ' 件のチケットで 3 エポック、ファインチューニングします：<b>' + pc1(TC_FOK / TC_TOT) + '</b>。より小さく、しかもこの 1 つの仕事ではより優秀です。', run: function (a) {
        tcCol(a, 'f', TC_FT);
        a.set('ftn-b-tc-af', pc1(TC_FOK / TC_TOT));
      }, wait: 3000 },
      { line: [13], say: 'キューごとに見ると、<b>tech</b> が最も弱く ' + pc0(TC_REC(TC_FT, TC_TECH)) + ' です。学習用チケットも最も少ないキューでした（' + TC_TRAIN[TC_TECH] + ').', run: function (a) {
        a.add('ftn-b-tc-r' + TC_TECH, 'ftn-b-hl');
      }, wait: 3000 },
      { line: [13], say: '見逃しを読みます： ' + TC_TO_ACC + ' / ' + TC_MISS + ' 件の tech チケットが account に振り分けられていました。ラベル自体が不明瞭だったのです。', run: function (a) {
        a.add('ftn-b-tc-r' + TC_TECH, 'ftn-b-hl');
        tcNote(a, 0);
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20], say: '信頼度で振り分けます： ' + TC_AUTO + ' 件のチケット（' + pc0(TC_AUTO / TC_TOT) + '）はそのままキューに送られ、正解率は <b>' + pc1(TC_AUTO_OK / TC_AUTO) + '</b> です。確信のない ' + TC_HUMAN + ' 件は人に回します。', run: function (a) {
        a.rm(tcRows, 'ftn-b-hl'); tcNote(a, null);
        a.show('ftn-b-tc-rt');
      }, wait: 3400 },
      { line: [22, 23], say: 'リリース後もデータは変わり続けます：新しい製品、新しい言い回し。毎週サンプルを確認し、最新のチケットで<b>毎月再学習</b>します。', run: function (a) {
        tcNote(a, 1);
      }, wait: 3200 },
      { line: [9, 10, 15], say: '判断：しきい値付きでファインチューニング済みモデルをリリースし、プロンプトを付けたモデルはフォールバックとして残します。', run: function (a) {
        tcNote(a, 2);
      }, wait: 3000 },
      { line: [2, 3, 18], say: '公平なテスト、強いベースライン、そして確信のないケースを人に回す経路。', run: function (a) {
        a.show('ftn-b-tc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: matching a brand voice ======================= */
  var BV_BANNED = ['synergy', 'cheap', 'awesome'], BV_SIGN = '— the TeaCo team';
  var bvChecks = function (reply) {                 /* the same four checks as the code panel */
    var n = reply.split(/[.!?]+\s*/).filter(Boolean).map(function (p) { return p.split(/\s+/).filter(Boolean).length; });
    var words = reply.toLowerCase().split(/\s+/);
    return [sum(n) / n.length <= 14, !BV_BANNED.some(function (b) { return words.indexOf(b) !== -1; }),
      (reply.match(/!/g) || []).length <= 1, reply.slice(-BV_SIGN.length) === BV_SIGN];
  };
  var BV_ROWS = ['短い文（平均 ≤ 14 語）', '禁止語なし', '「!」は 1 つまで', '署名で終わる'];
  var BV_SAMPLE = [
    'Hello there! We are so excited you love our teas! Our awesome Spring Sencha is back in stock!!',
    'Thanks for writing to us. Spring Sencha is back this week. Steep it at about 70 °C for a soft, sweet cup. ' + BV_SIGN
  ];
  var BV_RES = BV_SAMPLE.map(bvChecks);
  var BV_N = 60, BV_P = [37, 48, 42, 33], BV_F = [55, 58, 57, 59];
  var BV_PAST = 1150, BV_STALE = 210, BV_OFF = 140, BV_DATA = BV_PAST - BV_STALE - BV_OFF;
  var BV_PRICE = 20, BV_PRICE_FT = 13, BV_PRICE_FIX = 20;
  var BV_PREF = [41, 6, 13];                        /* fine-tune preferred, tie, prompt preferred */
  if (BV_RES[0].join() !== 'true,false,false,false' || BV_RES[1].join() !== 'true,true,true,true' || BV_DATA !== 800 ||
    sum(BV_PREF) !== BV_N || pc0(BV_P[3] / BV_N) !== '55%' || pc0(BV_F[3] / BV_N) !== '98%' || pc0(BV_PRICE_FT / BV_PRICE) !== '65%') throw new Error('ft-brand-voice: data');

  var bvMarks = function (a, k) {
    BV_RES[k].forEach(function (ok, j) {
      a.text('ftn-b-bv-m' + k + j, (ok ? '✓ ' : '✗ ') + (j + 1));
      tone(a, 'ftn-b-bv-m' + k + j, ok ? 'green' : 'red');
    });
    a.text('ftn-b-bv-s' + k, sum(BV_RES[k].map(Number)) + ' / 4');
  };
  var bvCol = function (a, key, arr) {
    arr.forEach(function (v, j) {
      a.text('ftn-b-bv-' + key + j, pc0(v / BV_N) + ' <small>' + v + '</small>');
      tone(a, 'ftn-b-bv-' + key + j, v / BV_N >= 0.9 ? 'green' : v / BV_N >= 0.75 ? 'amber' : 'red');
    });
  };

  S.push({
    level: 'pro', id: 'ft-brand-voice', title: 'ケース：ブランドの語り口に合わせる', pillar: 'ケーススタディ', file: 'brand_voice.py',
    tag: 'TeaCo は、自社の語り口でメールに返信したいと考えています。スタイルガイドをチェックに変え、承認済みの返信でファインチューニングします。そして、価格などの<b>事実</b>は重みに入れないようにします。',
    code: [
      'import re',
      'BANNED = {"synergy", "cheap", "awesome"}',
      'SIGN = "— the TeaCo team"',
      '',
      'def checks(reply):',
      '    parts = re.split(r"[.!?]+\\s*", reply)',
      '    n = [len(p.split()) for p in parts if p]',
      '    words = set(reply.lower().split())',
      '    return {"short": sum(n) / len(n) <= 14,',
      '            "plain": not BANNED & words,',
      '            "calm": reply.count("!") <= 1,',
      '            "signed": reply.endswith(SIGN)}',
      '',
      'def pass_rates(model, prompts):',
      '    rs = [checks(model(p)) for p in prompts]',
      '    n = len(rs)                       # 60',
      '    return {k: sum(r[k] for r in rs) / n',
      '            for k in rs[0]}',
      '',
      'data = [r for r in past_replies  # 1,150',
      '        if not has_price(r)      # -210',
      '        and approved(r)]         # -140',
      'ft = fine_tune(base, data)       # 800',
      '',
      'def reply(question):',
      '    facts = price_list.lookup(question)',
      '    return ft(f"{facts}\\n{question}")'
    ].join('\n'),
    html: svg() +
      I('ftn-b-bv-c', 20, 10, 'TeaCo · メール返信 · <b>' + BV_N + '</b> 問のテスト質問', { cls: 'chip purple hidden' }) +
      I('ftn-b-bv-tb', 20, 48, '<div class="hd">スタイルチェック · 合格率（全 ' + BV_N + '件中）</div><div class="ftn-b-tb3 ftn-b-wide"><em>チェック</em><em>プロンプト + ガイド</em><em>ファインチューニング済み</em>' +
        BV_ROWS.map(function (r, j) {
          return '<i>' + (j + 1) + ' · ' + r + '</i><b id="ftn-b-bv-p' + j + '">–</b><b id="ftn-b-bv-f' + j + '">–</b>';
        }).join('') + '</div>', { w: 440, cls: 'card purple hidden' }) +
      BV_SAMPLE.map(function (t, k) {
        return I('ftn-b-bv-x' + k, 480, 40 + k * 132, '<div class="hd">' + (k ? 'ファインチューニング済みの下書き' : 'プロンプトのみの下書き') + ' <b class="ftn-b-sc" id="ftn-b-bv-s' + k + '"></b></div>' +
          '<div class="ftn-b-quote">' + t + '</div><div class="ftn-b-marks">' +
          range(4).map(function (j) { return '<span class="ftn-b-mk gray" id="ftn-b-bv-m' + k + j + '">' + (j + 1) + '</span>'; }).join('') + '</div>',
          { w: 300, cls: 'card ' + (k ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I('ftn-b-bv-dt', 20, 232, '<div class="hd">学習データ · 過去の返信</div>' +
        '<div class="ftn-b-kv"><i>3 年間に送った返信</i><b>' + fmt(BV_PAST) + '</b></div>' +
        '<div class="ftn-b-kv ftn-b-bad"><i>価格やキャンペーンに触れている（古くなる）</i><b>−' + BV_STALE + '</b></div>' +
        '<div class="ftn-b-kv ftn-b-bad"><i>ブランドチームが「自社の語り口ではない」と判断</i><b>−' + BV_OFF + '</b></div>' +
        '<div class="ftn-b-kv ftn-b-tot"><i>ファインチューニング用に残した数</i><b>' + BV_DATA + '</b></div>', { w: 440, cls: 'card gray hidden' }) +
      I('ftn-b-bv-fx', 20, 232, '<div class="hd">価格に関する質問 · ' + BV_PRICE + ' 件のテストプロンプト</div>' +
        '<div class="field ftn-b-bad" id="ftn-b-bv-f0r"><i>ファインチューニングのみ（価格は記憶から）</i><b>' + BV_PRICE_FT + ' / ' + BV_PRICE + ' 正解</b></div>' +
        '<div class="field ftn-b-good hidden" id="ftn-b-bv-f1r"><i>ファインチューニング + 今日の価格表をプロンプトに</i><b>' + BV_PRICE_FIX + ' / ' + BV_PRICE + ' 正解</b></div>' +
        '<div class="ftn-b-p">古い返信が古い価格を教えてしまいました。<b>語り口</b>はファインチューニングし、<b>事実</b>は調べて渡します。</div>', { w: 440, cls: 'card amber hidden' }) +
      I('ftn-b-bv-pf', 480, 308, '<div class="hd">ブラインドテスト · ブランドチーム · ' + BV_N + ' ペア</div>' +
        '<div class="ftn-b-split ftn-b-split3"><i class="green" style="width:' + Math.round(276 * BV_PREF[0] / BV_N) + 'px">' + BV_PREF[0] + '</i>' +
        '<i class="gray" style="width:' + Math.round(276 * BV_PREF[1] / BV_N) + 'px">' + BV_PREF[1] + '</i><i class="red">' + BV_PREF[2] + '</i></div>' +
        '<div class="ftn-b-capl"><b class="ftn-b-good">ファインチューニング済み</b>を選好 · 引き分け · <b class="ftn-b-bad">プロンプト</b>を選好</div>', { w: 300, cls: 'card blue hidden' }) +
      moral('ftn-b-bv-moral', 404, '語り口はファインチューニングし、事実は調べる'),
    steps: [
      { line: [0, 1, 2], say: 'TeaCo にはスタイルガイドがあります：短い文、平易な言葉、落ち着いたトーン、必ずチームの署名。プロンプトだけの返信は、どうしても<b>ぶれて</b>しまいます。', run: function (a) {
        a.show('ftn-b-bv-c ftn-b-bv-tb');
      }, wait: 3000 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11], say: 'ガイドを<b>コード</b>に変えます：誰でも実行できる 4 つのチェックです。典型的なプロンプトだけの下書きは、<b>4 つ中' + sum(BV_RES[0].map(Number)) + ' つ</b>しか合格しません。', run: function (a) {
        a.show('ftn-b-bv-x0'); bvMarks(a, 0);
      }, wait: 3200 },
      { line: [13, 14, 15, 16, 17], say: '全 ' + BV_N + ' 問のテスト質問を、スタイルガイド全文付きのプロンプトで実行します。署名で終わっているものさえ <b>' + pc0(BV_P[3] / BV_N) + '</b> しかありません。', run: function (a) {
        bvCol(a, 'p', BV_P);
      }, wait: 3000 },
      { line: [19, 20, 21], say: '学習データ：過去の返信 ' + fmt(BV_PAST) + ' 件。価格やキャンペーンに触れている ' + BV_STALE + ' 件と、ブランドチームが却下した ' + BV_OFF + ' 件を除くと、<b>' + BV_DATA + '</b> 件が残ります。', run: function (a) {
        a.show('ftn-b-bv-dt');
      }, wait: 3200 },
      { line: [22], say: 'その ' + BV_DATA + ' 件の返信でファインチューニングします。どのチェックも合格率が 90% を超え、同じ質問への下書きは <b>4 つ中 4 つ</b>に合格します。', run: function (a) {
        bvCol(a, 'f', BV_F);
        a.show('ftn-b-bv-x1'); bvMarks(a, 1);
      }, wait: 3200 },
      { line: [24], say: '落とし穴：価格を聞かれると、ファインチューニング済みモデルは<b>記憶</b>から答えます。正しいのは ' + BV_PRICE_FT + ' / ' + BV_PRICE + ' だけです。学習用の返信に含まれていた価格が古くなっていたのです。', run: function (a) {
        a.hide('ftn-b-bv-dt'); a.show('ftn-b-bv-fx'); a.hide('ftn-b-bv-f1r');
      }, wait: 3400 },
      { line: [24, 25, 26], say: '対策：今日の価格表を調べて、プロンプトに入れます。<b>' + BV_PRICE_FIX + ' / ' + BV_PRICE + '</b>。重みが語り口を、プロンプトが事実を受け持ちます。', run: function (a) {
        a.hide('ftn-b-bv-dt'); a.show('ftn-b-bv-fx ftn-b-bv-f1r');
      }, wait: 3400 },
      { line: [13], say: 'チェックはセンスの代わりにはなりません。ブラインドテストで、ブランドチームがファインチューニング版を選んだのは <b>' + BV_PREF[0] + ' / ' + BV_N + '</b> ペアでした（引き分け' + BV_PREF[1] + ' 件）。', run: function (a) {
        a.show('ftn-b-bv-pf');
      }, wait: 3200 },
      { line: [22, 25], say: '文体は重みにうまく収まります。事実は、毎日更新できる参照先に置きましょう。', run: function (a) {
        a.show('ftn-b-bv-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: serving cost ======================= */
  /* example prices only (not quotes): $ per 1M tokens, GPU $ per hour, 730 h per month */
  var SC = { inA: 3.00, outA: 15.00, inB: 0.80, outB: 3.20, train: 120, gpuH: 1.20, hours: 730, cap: 3e6 };
  var scReq = function (ti, to, pi, po) { return (ti * pi + to * po) / 1e6; };
  var SC_A = scReq(1800, 50, SC.inA, SC.outA), SC_B = scReq(200, 50, SC.inB, SC.outB);
  var SC_GPU = SC.gpuH * SC.hours, SC_C = SC_GPU + SC.train;
  var scCost = function (v) { return [SC_A * v, SC.train + SC_B * v, SC_C]; };
  var SC_VOL = [1e4, 1e5, 1e6, 3e6];
  var SC_BEST = SC_VOL.map(function (v) { var m = scCost(v); return m.indexOf(Math.min.apply(null, m)); });
  var SC_AB = SC.train / (SC_A - SC_B), SC_BC = SC_GPU / SC_B;
  var SC_NAMES = ['A', 'B', 'C'];
  var scVol = function (v) { return v >= 1e6 ? (v / 1e6) + 'M' : (v / 1e3) + 'k'; };
  if (SC_A.toFixed(5) !== '0.00615' || SC_B.toFixed(5) !== '0.00032' || Math.round(SC_GPU) !== 876 || Math.round(SC_C) !== 996 ||
    SC_BEST.join() !== '0,1,1,2' || fmt(SC_AB) !== '20,583' || (SC_BC / 1e6).toFixed(2) !== '2.74' || SC_BC > SC.cap) throw new Error('ft-serving-cost: data');

  /* log–log chart: x = requests per month (10^4 … 10^6.5), y = $ per month (10 … 100k) */
  var SC_X0 = 92, SC_PXD = 150, SC_Y0 = 242, SC_PYD = 42;
  var gx = function (v) { return SC_X0 + (Math.log10(v) - 4) * SC_PXD; };
  var gy = function (c) { return SC_Y0 - (Math.log10(c) - 1) * SC_PYD; };
  var scPath = function (k, vMax) {
    var pts = [], n = 30, lo = 4, hi = Math.log10(vMax);
    for (var j = 0; j <= n; j++) {
      var v = Math.pow(10, lo + (hi - lo) * j / n);
      pts.push(gx(v).toFixed(1) + ',' + gy(scCost(v)[k]).toFixed(1));
    }
    return 'M' + pts.join(' L');
  };
  var SC_XT = [1e4, 1e5, 1e6], SC_YT = [10, 100, 1000, 1e4, 1e5];
  var scYLab = function (c) { return c >= 1000 ? '$' + (c / 1000) + 'k' : '$' + c; };
  var scLines = ['ftn-b-sc-lA', 'ftn-b-sc-lB', 'ftn-b-sc-lC'];
  var scBest = function (a) {
    a.show('ftn-b-sc-bt');
    SC_VOL.forEach(function (v, i) {
      var m = scCost(v), k = SC_BEST[i];
      a.text('ftn-b-sc-b' + i + 'w', SC_NAMES[k] + ' · ' + usd(m[k], m[k] < 100 ? 2 : 0));
      tone(a, 'ftn-b-sc-b' + i, ['red', 'blue', 'green'][k]);
    });
  };
  var SC_NOTES = ['ftn-b-sc-n0', 'ftn-b-sc-n1'];

  S.push({
    level: 'pro', id: 'ft-serving-cost', title: 'ケース：ファインチューニング済みモデルの提供コスト', pillar: 'コスト', file: 'serving_cost.py',
    tag: 'ファインチューニングでリクエストは毎回短くなりますが、学習とホスティングが加わります。3 つの選択肢を 1 つのグラフに描き、<b>損益分岐点となるボリューム</b>を見つけましょう。',
    code: [
      'IN_A, OUT_A = 3.00, 15.00   # $ per 1M tok',
      'IN_B, OUT_B = 0.80, 3.20    # small, tuned',
      'TRAIN = 120                 # $ / month',
      'GPU = 1.20 * 730            # $ 876 / month',
      'GPU_CAP = 3_000_000         # req / month',
      '',
      'def per_req(ti, to, p_in, p_out):',
      '    return (ti * p_in + to * p_out) / 1e6',
      '',
      'a = per_req(1800, 50, IN_A, OUT_A)  # .00615',
      'b = per_req(200, 50, IN_B, OUT_B)   # .00032',
      '',
      'def monthly(v):',
      '    return {"A": a * v,',
      '            "B": TRAIN + b * v,',
      '            "C": GPU + TRAIN}',
      '    # C only while v <= GPU_CAP',
      '',
      'for v in [10_000, 100_000,',
      '          1_000_000, 3_000_000]:',
      '    m = monthly(v)',
      '    print(v, min(m, key=m.get))  # A B B C',
      '',
      'print(TRAIN / (a - b))   # A = B at 20,583',
      'print(GPU / b)           # B = C at 2.74M'
    ].join('\n'),
    html: svg(
      SC_XT.map(function (v, i) { return LL.wire('ftn-b-sc-gx' + i, 'M' + gx(v) + ',' + gy(10) + ' L' + gx(v) + ',' + gy(1e5), { cls: 'ftn-b-grid', marker: 'none' }); }).join('') +
      SC_YT.map(function (c, i) { return LL.wire('ftn-b-sc-gy' + i, 'M' + SC_X0 + ',' + gy(c) + ' L' + gx(Math.pow(10, 6.5)) + ',' + gy(c), { cls: 'ftn-b-grid', marker: 'none' }); }).join('') +
      LL.wire('ftn-b-sc-lA', scPath(0, Math.pow(10, 6.5)), { cls: 'ftn-b-ln ftn-b-lnA', marker: 'none' }) +
      LL.wire('ftn-b-sc-lB', scPath(1, Math.pow(10, 6.5)), { cls: 'ftn-b-ln ftn-b-lnB', marker: 'none' }) +
      LL.wire('ftn-b-sc-lC', scPath(2, SC.cap), { cls: 'ftn-b-ln ftn-b-lnC', marker: 'none' })
    ) +
      I('ftn-b-sc-ch', 20, 26, '<span class="region-l">月あたりの $ · 対数目盛</span>', { w: 470, h: 250, cls: 'region hidden' }) +
      SC_XT.map(function (v, i) { return I('ftn-b-sc-xt' + i, gx(v) - 30, gy(10) + 4, scVol(v), { w: 60, cls: 'ftn-b-tick ftn-b-center hidden' }); }).join('') +
      SC_YT.map(function (c, i) { return I('ftn-b-sc-yt' + i, SC_X0 - 58, gy(c) - 8, scYLab(c), { w: 52, cls: 'ftn-b-tick ftn-b-right hidden' }); }).join('') +
      I('ftn-b-sc-xl', 180, gy(10) + 18, '月あたりのリクエスト数 →', { w: 200, cls: 'ftn-b-tick ftn-b-center hidden' }) +
      I('ftn-b-sc-tA', 250, 100, '<b>A</b> 大きなモデル + 長いプロンプト', { cls: 'ftn-b-lt red hidden' }) +
      I('ftn-b-sc-tB', 318, 196, '<b>B</b> ファインチューニング済み、トークン課金', { cls: 'ftn-b-lt blue hidden' }) +
      I('ftn-b-sc-tC', 100, 130, '<b>C</b> ファインチューニング済み、自前の GPU', { cls: 'ftn-b-lt green hidden' }) +
      I('ftn-b-sc-dAB', gx(SC_AB) - 7, gy(scCost(SC_AB)[0]) - 7, '', { w: 14, h: 14, cls: 'ftn-b-pt amber hidden' }) +
      I('ftn-b-sc-dBC', gx(SC_BC) - 7, gy(SC_C) - 7, '', { w: 14, h: 14, cls: 'ftn-b-pt amber hidden' }) +
      I('ftn-b-sc-pr', 510, 26, '<div class="hd">月あたり · 例示の価格</div>' +
        '<div class="ftn-b-opt red hidden" id="ftn-b-sc-o0"><b>A</b><span>1,800 トークンのプロンプト（例 20 件）<br><em>' + usd(SC_A * 1000, 2) + ' / 1,000 リクエスト</em></span></div>' +
        '<div class="ftn-b-opt blue hidden" id="ftn-b-sc-o1"><b>B</b><span>200 トークンの短いプロンプト<br><em>' + usd(SC_B * 1000, 2) + ' / 1,000 + ' + usd(SC.train, 0) + ' / 月</em></span></div>' +
        '<div class="ftn-b-opt green hidden" id="ftn-b-sc-o2"><b>C</b><span>自前の GPU ' + usd(SC.gpuH, 2) + '/h × ' + SC.hours + ' h + 再学習<br><em>' + usd(SC_C, 0) + ' 定額、上限 ' + (SC.cap / 1e6) + 'M</em></span></div>',
        { w: 270, cls: 'card gray hidden' }) +
      I('ftn-b-sc-bt', 510, 240, '<div class="hd">ボリューム別の最安</div>' +
        SC_VOL.map(function (v, i) {
          return '<div class="ftn-b-kv ftn-b-kt" id="ftn-b-sc-b' + i + '"><i>' + scVol(v) + ' リクエスト / 月</i><b id="ftn-b-sc-b' + i + 'w">–</b></div>';
        }).join(''), { w: 270, cls: 'card gray hidden' }) +
      I('ftn-b-sc-n0', 20, 288, '<div class="hd">損益分岐点</div>' +
        '<div class="ftn-b-li">A = B は <b>' + fmt(SC_AB) + '</b> リクエスト / 月：これより少なければ、プロンプトだけで十分です。</div>' +
        '<div class="ftn-b-li">B = C は <b>' + (SC_BC / 1e6).toFixed(2) + 'M</b>：GPU に見合うのは、非常に利用の多い機能だけです。</div>', { w: 470, cls: 'card amber hidden' }) +
      I('ftn-b-sc-n1', 20, 288, '<div class="hd">グラフに含まれないコスト</div>' +
        '<div class="ftn-b-li">ラベル付け、評価、ベースモデル廃止時の再チューニング、オンコール対応。</div>' +
        '<div class="ftn-b-li"><b>多数の LoRA アダプター</b>で、1 台の GPU とその固定費を共有できます。</div>', { w: 470, cls: 'card gray hidden' }) +
      moral('ftn-b-sc-moral', 404, 'ファインチューニングが割に合うのは、量が多くプロンプトが長いとき'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'ShopCo は商品に関する質問にタグを付けています。提供方法は 3 通りで、価格は<b>例</b>です。月あたりのコストはボリュームによって変わるので、グラフに描きます。', run: function (a) {
        a.show('ftn-b-sc-ch ftn-b-sc-xl ftn-b-sc-pr');
        a.show(ids('ftn-b-sc-xt', SC_XT.length)); a.show(ids('ftn-b-sc-yt', SC_YT.length));
        a.draw(ids('ftn-b-sc-gx', SC_XT.length).concat(ids('ftn-b-sc-gy', SC_YT.length)));
      }, wait: 3000 },
      { line: [6, 7, 9], say: '<b>A</b>：1,800 トークンのプロンプトを使う大きなモデル。リクエストのたびに指示と例 20 件を送ります。 ' + usd(SC_A * 1000, 2) + ' / 1,000 リクエスト。コストは直線的に増えます。', run: function (a) {
        a.show('ftn-b-sc-o0 ftn-b-sc-tA'); a.draw('ftn-b-sc-lA');
      }, wait: 3200 },
      { line: [1, 2, 10, 14], say: '<b>B</b>：ファインチューニングした小さなモデルは例をすでに「知っている」ので、プロンプトは 200 トークンです： ' + usd(SC_B * 1000, 2) + ' / 1,000 リクエスト、さらに ' + usd(SC.train, 0) + ' が毎月の再学習費としてかかります。プロンプトが短いと、速さの面でも有利です。', run: function (a) {
        a.show('ftn-b-sc-o1 ftn-b-sc-tB'); a.draw('ftn-b-sc-lB');
      }, wait: 3400 },
      { line: [3, 4, 15, 16], say: '<b>C</b>：ファインチューニング済みモデルを自前の GPU でホストします： ' + usd(SC_GPU, 0) + ' + ' + usd(SC.train, 0) + ' = <b>' + usd(SC_C, 0) + '</b> / 月の定額で、上限は ' + (SC.cap / 1e6) + 'M リクエストです。', run: function (a) {
        a.show('ftn-b-sc-o2 ftn-b-sc-tC'); a.draw('ftn-b-sc-lC');
      }, wait: 3200 },
      { line: [23], say: 'A と B は月 <b>' + fmt(SC_AB) + '</b> リクエストで交わります。それより少なければ学習費に見合わないので、プロンプトを続けます。', run: function (a) {
        a.show('ftn-b-sc-dAB'); a.show('ftn-b-sc-n0');
      }, wait: 3200 },
      { line: [24], say: 'B と C は <b>' + (SC_BC / 1e6).toFixed(2) + 'M</b> で交わります。自前の GPU に見合うのは、非常に利用の多い機能だけです。', run: function (a) {
        a.show('ftn-b-sc-dAB ftn-b-sc-dBC'); a.show('ftn-b-sc-n0');
        a.add('ftn-b-sc-dBC', 'ftn-b-ping');
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: '各ボリュームでの最安：<b>' + SC_BEST.map(function (k) { return SC_NAMES[k]; }).join(', ') + '</b>。機能が成長するにつれて、正解は変わります。', run: function (a) {
        a.rm('ftn-b-sc-dBC', 'ftn-b-ping');
        scBest(a);
      }, wait: 3200 },
      { line: [2, 3], say: 'このグラフには含まれないものがあります：ラベル付け、評価、ベースモデル廃止時の再チューニング、オンコール対応。多数のアダプターで 1 台の GPU を共有することもできます。', run: function (a) {
        a.hide('ftn-b-sc-n0'); a.show('ftn-b-sc-n1');
      }, wait: 3400 },
      { line: [23, 24], say: '選ぶ前に、自分たちの価格とボリュームで損益分岐点を計算しましょう。', run: function (a) {
        a.show('ftn-b-sc-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ft-classifier': {
      facts: [
        ['時系列での分割', '古いデータで学習し、最新の月でテストする。実際の使われ方と同じで、繰り返しのスレッドによるリークも避けられる'],
        ['クラスごとの再現率', '平均の正解率は弱いクラスを隠す。キューごと、特に小さいキューを確認する'],
        ['信頼度のしきい値', '確信のある予測だけを自動で振り分け、残りは人に回す。しきい値は検証データで選ぶ'],
        ['再学習', '新しい製品や言い回しでデータが変わる。定期的に再学習し、最新の月で稼働中のモデルと比べる']
      ],
      pitfalls: [
        '同じ顧客のスレッドを学習とテストの両方に入れてしまうランダム分割。',
        '1 つのキューがはるかに悪いのに、正解率を 1 つの数値で報告する。',
        '誰も合意していないラベルで学習する。データを足す前にラベル付けガイドを直す。'
      ],
      uses: [
        'サポートチケット、メール、フォームを適切なチームに振り分ける。',
        '意図、トピック、緊急度のタグ付けを、大量かつ低コストで行う。',
        '遅くて高価な長い few-shot プロンプトを置き換える。'
      ],
      interview: [
        { q: '大きなモデルにプロンプトを使うより、分類器をファインチューニングするほうが良いのはどんなときですか？', a: '数千件のラベル付きの例があり、量が多く、ラベルのセットが固定されていて、低コストと低レイテンシが求められるときです。時系列で分けたホールドアウトセットで、強力なプロンプトのベースラインと比べて証明しましょう。' },
        { q: '信頼度のしきい値はどう選びますか？', a: '検証セットで、自動振り分けした項目の正解率と、自動振り分けの割合の関係をプロットします。正解率の目標を満たす点を選び、リリース後に新しいデータで再確認します。' },
        { q: '1 つのクラスだけが他よりはるかに悪い場合、どうしますか？', a: 'そのクラスのエラーを読みます。ラベルが重なっているならラベル付けガイドを直して付け直し、数が少ないなら例を追加します（まず実データ、合成データは慎重に）。その後、クラスごとに測り直します。' }
      ]
    },

    'ft-brand-voice': {
      facts: [
        ['文体と事実', 'ファインチューニングが得意なのは形式：トーン、長さ、構成、言い回し。変化する事実は検索やプロンプトに任せる'],
        ['チェックできる文体', 'スタイルガイドを自動チェック（長さ、禁止語、句読点、署名）に変え、進捗を追う'],
        ['データの選別', '古い事実を含む返信や、ブランドチームが承認しない返信を除く。モデルは見たものを真似する'],
        ['人の選好', '語り口の最終判断は、ブランドチームによるペアでのブラインドテスト']
      ],
      pitfalls: [
        '語り口に合わない返信や古い価格も含め、過去のすべての返信で学習する。',
        '事実をファインチューニングに頼る：古い数値を自信満々に述べてしまう。',
        '自動チェックだけに頼る：すべてのルールに合格しても、語り口として違和感のある返信はありうる。'
      ],
      uses: [
        '会社の語り口での、顧客向けメールやチャットの下書き。',
        '一貫した社内スタイルでの商品説明。',
        '決まった形式での社内文書（リリースノート、要約）。'
      ],
      interview: [
        { q: '自社製品の価格を覚えさせるために、モデルをファインチューニングすべきですか？', a: 'いいえ。価格は変わりますが、モデルは学んだことを繰り返すだけです。ファインチューニングは語り口と形式のために使い、最新の事実はリクエスト時にデータベースや検索から渡します。' },
        { q: '「ブランドの語り口」はどう測りますか？', a: '2 つの方法を組み合わせます。傾向を見るためにはスタイルガイドから作った自動チェック、最終判断にはブランドを担当する人たちによるペアでのブラインド選好テストです。' },
        { q: 'スタイルガイドを付けたプロンプトだけでは不十分なことがあるのはなぜですか？', a: '長いスタイルガイドは大まかにしか守られず、リクエストのたびにトークン代がかかります。ファインチューニングなら数百件の承認済みの例から文体を学び、プロンプトも短く保てます。' }
      ]
    },

    'ft-serving-cost': {
      facts: [
        ['リクエストあたりのコスト', '（入力トークン × 入力単価 + 出力トークン × 出力単価）÷ 1M。長い few-shot プロンプトが大部分を占める'],
        ['ファインチューニングのトレードオフ', 'リクエストごとのプロンプトが短くモデルも小さくなる代わりに、学習、評価、保守が必要になる'],
        ['固定費と変動費', '自前のハードウェアは容量までは月額の定額。トークン課金の API はボリュームに応じて増える'],
        ['マルチアダプター提供', '多数の LoRA アダプターが同じ GPU 上で 1 つのベースモデルを共有できるため、複数の機能で固定費を分け合える']
      ],
      pitfalls: [
        'トークン単価だけを比べ、学習、評価、ラベル付けを忘れる。',
        '平均トラフィックでサイズを決める：定額の GPU はピークにも耐えなければならない。',
        'ベースモデルが廃止されうることを忘れる。そうなると新しいファインチューニングが必要になる。'
      ],
      uses: [
        '大量に使われる機能を、プロンプトからファインチューニングに移すべきか判断する。',
        'ボリュームの増加に応じて、トークン課金の API から自前のホスティングへ移る時期を計画する。',
        'プロダクトや財務の担当者に、1 つのグラフでコストの根拠を説明する。'
      ],
      interview: [
        { q: 'ファインチューニングでコストを節約できるかは、どう判断しますか？', a: '各選択肢について、トークン数と単価からリクエストあたりのコストを計算し、月々の固定費（学習、ホスティング、評価）を加え、損益分岐点となるボリュームを求めます。それを実際の、そして予想されるトラフィックと比べます。' },
        { q: 'ファインチューニングで、コストだけでなくレイテンシも下がることが多いのはなぜですか？', a: '例や長い指示が重みに移るので、プロンプトがずっと短くなります。小さなモデルなら実行も速くなります。入力が少ないほど、最初のトークンも速く返ります。' },
        { q: 'ファインチューニング済みモデルのセルフホスティングが割に合うのはどんなときですか？', a: '量が多く安定していて、GPU の定額コストがトークン課金の請求額を下回り、チームが確実に運用できるときです。1 台の GPU を複数のアダプターで共有すると、さらに有利になります。' }
      ]
    }
  });
})();

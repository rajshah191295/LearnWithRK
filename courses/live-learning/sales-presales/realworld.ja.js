/* Sales & Pre-sales for Engineers track: Real world lessons (level 'pro').
 * Selling to a Japanese enterprise, rescuing a deal at risk, handing over to delivery.
 * Uses the shared helpers from core.js (window.SPX). Step `line` numbers are 0-indexed lines of `code`.
 * Every step repaints its full end state through draw(a, k). Every class and id starts with spx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, SP = window.SPX;
  var S = [];

  /* ======================= 12. Selling to a Japanese Enterprise ======================= */
  var HOLDERS = ['課長', 'セキュリティ', '財務', '部長'];
  var STAMPS = ['青木', '課長', 'セキュリティ', '財務', '部長'];
  var MONTHS = ['10月', '11月', '12月', '1月', '2月', '3月', '4月', '5月', '6月'];
  var MARKS = { 0: '初回面談', 3: '予算申請', 6: '新年度', 8: '発注' };
  if (STAMPS.length !== HOLDERS.length + 1 || MONTHS.length !== 9) throw new Error('japan-enterprise: data drifted');
  S.push(SP.lesson({
    level: 'pro', id: 'japan-enterprise', title: '日本の大企業への営業', pillar: '日本', file: 'japan-enterprise.md',
    tag: 'パートナー、<b>根回し</b>、稟議、4 月始まりの会計年度：営業は、意思決定の共有の仕方に沿って進みます。',
    code: [
      '# 日本の大企業への営業',
      '決定は共有される。だから営業も',
      '',
      '# パートナー経由が多い',
      '- 多くの大企業は SIer を通して IT を買う',
      '- SIer は再販、構築、サポートを担うことがある',
      '- エンドユーザーだけでなく、パートナーのエンジニアの心をつかむ',
      '',
      '# 会議の前に合意を作る',
      '- 根回し：関係者一人ひとりと話す',
      '- 正式な会議は議論より確認の場になりやすい',
      '',
      '# 稟議',
      '- 稟議書（承認の依頼書）が回覧される',
      '- 各管理職が確認して押印する',
      '- あなたの仕事：チャンピオンが書くべき材料を渡す',
      '',
      '# 時期と書類',
      '- 多くの会社は 4 月〜3 月の会計年度',
      '- 予算は 4 月の何か月も前に決まることが多い',
      '- 日本語での詳しい書面の Q&A を覚悟する',
      '',
      '# 書類の流れ',
      '- 見積書 → 発注 → 検収'
    ],
    html:
      svg(wire('spx-jp-w0', 'M 212 78 L 296 78') + wire('spx-jp-w1', 'M 504 78 L 586 78')) +
      I('spx-jp-v', 30, 40, '<div class="hd">Nimbus AI</div>あなた（ベンダー）', { w: 180, cls: 'card blue spx-c hidden' }) +
      I('spx-jp-si', 300, 40, '<div class="hd">カスミシステムズ</div>SIer（システム構築会社）', { w: 200, cls: 'card purple spx-c hidden' }) +
      I('spx-jp-cu', 590, 40, '<div class="hd">ダイコク食品</div>エンド顧客', { w: 180, cls: 'card amber spx-c hidden' }) +
      I('spx-jp-sr', 300, 120, '<span class="chip purple">再販</span><span class="chip purple">構築・連携</span><span class="chip purple">サポート</span>', { w: 300, cls: 'row spx-chips hidden' }) +
      I('spx-jp-tr', 30, 120, 'SE が SIer のエンジニアを育てる', { w: 230, cls: 'spx-tip blue hidden' }) +
      SP.av('spx-jp-ch', 24, 176, 'MA', '青木さん', 'IT、チャンピオン', 'green') +
      HOLDERS.map(function (h, i) {
        return I('spx-jp-h' + i, 150 + i * 156, 186, '<div class="hd">' + h + '</div><span id="spx-jp-hs' + i + '">まだ</span>', { w: 146, cls: 'card gray spx-c spx-small hidden' });
      }).join('') +
      I('spx-jp-mt', 150, 270, '<div class="hd">正式な会議 · 30 分</div>驚きはなし：全員がすでに合意済み。決定が確認されます。', { w: 620, cls: 'card green spx-c hidden' }) +
      I('spx-jp-rg', 150, 270, '<div class="hd">稟議書 · 起案：青木さん</div><div class="spx-stamps">' +
        STAMPS.map(function (s, i) { return '<span><i id="spx-jp-st' + i + '">✓</i>' + s + '</span>'; }).join('') + '</div>', { w: 620, cls: 'card red spx-c hidden' }) +
      I('spx-jp-kit', 24, 290, '<span class="chip green">ROI シート</span><span class="chip green">リスク一覧</span><span class="chip green">日本語 FAQ</span>', { w: 116, cls: 'row spx-chips spx-col hidden' }) +
      I('spx-jp-tl', 30, 180, '<div class="hd">初回の打ち合わせから発注まで</div><div class="spx-months">' +
        MONTHS.map(function (m, i) { return '<span class="' + (MARKS[i] ? 'spx-mk' : '') + '" id="spx-jp-m' + i + '"><b>' + m + '</b><em>' + (MARKS[i] || '') + '</em></span>'; }).join('') + '</div>', { w: 740, cls: 'card gray spx-c hidden' }) +
      I('spx-jp-qa', 30, 290, '書面の Q&amp;A：IT から 64 問、日本語で回答', { w: 300, cls: 'spx-tip amber hidden' }) +
      I('spx-jp-dc', 350, 286, '<span class="chip">見積書</span><span class="chip">→ 発注書</span><span class="chip">→ 検収</span>', { w: 420, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-jp-moral', 'チャンピオンの合意づくりを助ける'),
    steps: [
      { line: [0, 1], say: 'Nimbus AI は、日本の大手食品メーカー<b>ダイコク食品</b>に売りたいと考えています。そこでは決定が共有されます。' },
      { line: [3, 4, 5], say: '日本の多くの大企業と同じく、ダイコクは<b>SIer</b>を通して IT を買います。再販、構築、サポートを担うシステムインテグレーターです。', wait: 4000 },
      { line: [6], say: 'だから SE は<b>パートナーのエンジニア</b>の心もつかみます。構築とサポートを担うのは彼らで、ダイコクも彼らを信頼しています。' },
      { line: [8, 9], say: '<b>根回し</b>：チャンピオンの青木さんが関係者一人ひとりと話し、SE はその質問に答えるのを手伝います。', wait: 4000 },
      { line: [10], say: 'だから正式な会議には<b>驚きがありません</b>。前もって作られた決定を確認する場です。' },
      { line: [12, 13, 14], say: '次に<b>稟議書</b>、書面の承認依頼が回覧されます。各管理職が確認し、印を押します。', wait: 3800 },
      { line: [15], say: '書くのはあなたではなく青木さんです。あなたの仕事は必要な材料を渡すこと：<b>ROI シート</b>、リスク一覧、日本語 FAQ。', wait: 4000 },
      { line: [17, 18, 19], say: '多くの会社は<b>4 月〜3 月</b>の会計年度で、予算は何か月も前に決まります。1 月を逃すと 1 年待つこともあります。', wait: 4200 },
      { line: [20, 22, 23], say: '日本語での詳しい<b>書面の Q&amp;A</b>と、書類の手順を覚悟しましょう：見積書、発注、そして検収。', wait: 4000 },
      { say: '<b>チャンピオン</b>の合意づくりを助けましょう。' }
    ],
    draw: function (a, k) {
      var plan = {
        'spx-jp-v': [0], 'spx-jp-cu': [0], 'spx-jp-si': [1], 'spx-jp-sr': [1], 'spx-jp-tr': [2],
        'spx-jp-ch': [3, 7], 'spx-jp-mt': [4, 5], 'spx-jp-rg': [5, 7], 'spx-jp-kit': [6, 7],
        'spx-jp-tl': [7], 'spx-jp-qa': [8], 'spx-jp-dc': [8], 'spx-jp-moral': [9]
      };
      HOLDERS.forEach(function (h, i) { plan['spx-jp-h' + i] = [3, 7]; });
      SP.stage(a, plan, k);
      if (k >= 1) a.draw('spx-jp-w0 spx-jp-w1'); else a.rm('spx-jp-w0 spx-jp-w1', 'drawn');
      HOLDERS.forEach(function (h, i) {
        a.text('spx-jp-hs' + i, 'まだ'); SP.tone(a, 'spx-jp-h' + i, 'gray');
        if (k >= 3) a.later(350 * i + 300, function () {
          a.send('spx-jp-ch', 'spx-jp-h' + i, '…');
          a.text('spx-jp-hs' + i, '合意 ✓'); SP.tone(a, 'spx-jp-h' + i, 'green');
        });
      });
      STAMPS.forEach(function (s, i) {
        a.rm('spx-jp-st' + i, 'spx-done');
        if (k >= 5) a.later(300 * i + 200, function () { a.add('spx-jp-st' + i, 'spx-done'); });
      });
      MONTHS.forEach(function (m, i) { SP.tone(a, 'spx-jp-m' + i, k >= 7 && i === 3 ? 'red' : null); });
    }
  }));

  /* ======================= 13. Rescuing a Deal at Risk ======================= */
  var WEEKS = 14, PLAN_CLOSE = 12, NEW_CLOSE = 14, NOW = 10;
  var QS = 120, YES = 112, EXPL = 8;
  var MAP = [['セキュリティ審査の会議', '双方', 11, '11 週目'], ['質問票に回答', 'Nimbus', 11, '11 週目'], ['ペネトレーションテストの概要を共有', 'Nimbus', 12, '12 週目'], ['セキュリティの承認', 'ダイコク', 13, '13 週目'], ['契約締結', 'ダイコク', 14, '14 週目']];
  if (YES + EXPL !== QS || MAP[MAP.length - 1][2] !== NEW_CLOSE || NEW_CLOSE - PLAN_CLOSE !== 2) throw new Error('deal-at-risk: data drifted');
  S.push(SP.lesson({
    level: 'pro', id: 'deal-at-risk', title: '危ない商談を立て直す', pillar: 'リスク', file: 'deal-at-risk.md',
    tag: '終盤に新しい関係者が現れたら：素早く対応し、<b>証拠</b>を示し、共有の共同アクションプランを回します。',
    code: [
      '# 危ない商談',
      '終盤の驚きは商談を壊す：早く見つける',
      '',
      '# ケース',
      '- 12 週中 10 週目：ユーザーから口頭の内諾',
      '- そこでセキュリティチームが審査を求める',
      '- 誰も彼らに会ったことがなかった',
      '',
      '# 素早く、落ち着いて対応する',
      '- 会って、何を確認すべきかを聞く',
      '- セキュリティ質問票にきちんと答える',
      '- 証拠を示す：監査、データの流れ、テスト報告',
      '',
      '# 共同アクションプラン',
      '- 一つの共有リスト：タスク、担当、日付、双方',
      '- 稼働日から逆算する',
      '',
      '# 次への教訓',
      '- ヒアリングで関係者をすべて洗い出す',
      '- 聞く：「ほかに承認が必要な方は？」'
    ],
    html:
      I('spx-rk-tl', 30, 20, '<div class="hd">商談の流れ · 週</div><div class="spx-weeks">' +
        Array.apply(null, Array(WEEKS)).map(function (x, i) { return '<i id="spx-rk-k' + i + '" class="' + (i >= PLAN_CLOSE ? 'spx-extra' : '') + '">' + (i + 1) + '</i>'; }).join('') + '</div>', { w: 560, cls: 'card gray spx-c hidden' }) +
      I('spx-rk-st', 610, 34, '', { w: 160, cls: 'spx-verdict green hidden' }) +
      SP.av('spx-rk-sec', 24, 128, 'SK', '工藤さん', 'セキュリティ', 'red') +
      I('spx-rk-ck', 150, 130, '<span class="chip red">データはどこに保管？</span><span class="chip red">誰がアクセスできる？</span><span class="chip red">監査ログは？</span>', { w: 620, cls: 'row spx-chips hidden' }) +
      I('spx-rk-q', 150, 178, '<div class="hd">セキュリティ質問票 · 120 問</div><div class="spx-bar spx-tall"><i class="green" id="spx-rk-qf"></i></div>' +
        '<div class="spx-lr"><span>「はい」112</span><span>8 問は説明つきで回答</span></div>', { w: 620, cls: 'card gray spx-c hidden' }) +
      I('spx-rk-ev', 150, 274, '<span class="chip green">第三者の監査報告書</span><span class="chip green">データの流れの図</span><span class="chip green">ペネトレーションテストの概要</span>', { w: 620, cls: 'row spx-chips hidden' }) +
      I('spx-rk-map', 30, 120, '<div class="hd">共同アクションプラン</div>' + MAP.map(function (m, i) {
        return '<div class="spx-mp" id="spx-rk-m' + i + '"><span>' + m[0] + '</span><em>' + m[1] + '</em><b>' + m[3] + '</b></div>';
      }).join(''), { w: 740, cls: 'card blue spx-c hidden' }) +
      I('spx-rk-sm', 30, 120, '<div class="hd">関係者マップ（次はヒアリングで作る）</div><div class="row spx-chips">' +
        '<span class="chip green">ユーザー ✓</span><span class="chip green">IT ✓</span><span class="chip green">財務 ✓</span><span class="chip red">セキュリティ ✗</span><span class="chip red">法務 ?</span></div>' +
        '<div class="spx-body spx-q">「ほかに承認が必要な方は？」</div>', { w: 740, cls: 'card purple spx-c hidden' }) +
      SP.moral('spx-rk-moral', '承認者を早く見つけ、受注を一緒に計画する'),
    steps: [
      { line: [0, 1], say: 'Nimbus AI はダイコク食品との 12 週間の商談の 10 週目にいます。すべて<b>順調</b>に見えます。' },
      { line: [3, 4], say: '10 週目にユーザーチームが<b>口頭の内諾</b>をくれます。契約は 12 週目の予定です。' },
      { line: [5, 6], say: 'そこで<b>セキュリティ</b>の工藤さんが全面的な審査を求めます。商談チームの誰も彼に会ったことがありませんでした。' },
      { line: [8, 9], say: '素早く落ち着いて対応します。会って、何を<b>確認すべきか</b>を聞きます。彼の質問はもっともです。' },
      { line: [10], say: '<b>質問票</b>にきちんと答えます。120 問すべて、112 問は「はい」、8 問は正直な説明つきで。' },
      { line: [11], say: '答えを<b>証拠</b>で裏づけます。監査報告書、データの流れの図、ペネトレーションテストの概要。' },
      { line: [13, 14], say: '<b>共同アクションプラン</b>に合意します。両社のタスク、担当、日付を並べた一つの共有リストです。' },
      { line: [15], say: '日付から逆算すると、受注は 12 週目から<b>14 週目</b>へ。2 週間遅れますが、失注ではありません。' },
      { line: [17, 18, 19], say: '次は、ヒアリングで関係者をすべて洗い出し、こう聞きます。「<b>ほかに承認が必要な方は？</b>」' },
      { say: '<b>承認者</b>を早く見つけ、受注を一緒に計画しましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-rk-tl': [0], 'spx-rk-st': [0], 'spx-rk-sec': [2, 6], 'spx-rk-ck': [3, 6], 'spx-rk-q': [4, 6], 'spx-rk-ev': [5, 6],
        'spx-rk-map': [6, 8], 'spx-rk-sm': [8], 'spx-rk-moral': [9]
      }, k);
      var close = k >= 7 ? NEW_CLOSE : PLAN_CLOSE;
      for (var i = 0; i < WEEKS; i++) {
        a.rm('spx-rk-k' + i, 'spx-used spx-close spx-off2');
        if (i < (k >= 1 ? NOW : NOW - 1)) a.add('spx-rk-k' + i, 'spx-used');
        if (i === close - 1) a.add('spx-rk-k' + i, 'spx-close');
        if (i >= PLAN_CLOSE && k < 7) a.add('spx-rk-k' + i, 'spx-off2');
      }
      var st = k >= 7 ? ['受注：14 週目', 'green'] : k >= 2 ? ['危険', 'amber'] : k >= 1 ? ['口頭の内諾 ✓', 'green'] : ['順調', 'green'];
      a.text('spx-rk-st', st[0]); SP.tone(a, 'spx-rk-st', st[1]);
      a.css('spx-rk-qf', 'width', k >= 4 ? '100%' : '0%');
      MAP.forEach(function (m, j) { SP.tone(a, 'spx-rk-m' + j, k >= 7 ? 'green' : null); });
    }
  }));

  /* ======================= 14. Handing Over to Delivery ======================= */
  var PROMISES = [['請求書のアップロード', 1], ['項目の読み取り', 1], ['ERP 連携', 1], ['日本語の画面', 1], ['月次コストレポート', 0]];
  var CR_D = 4, CR_RATE = 80000, CR = CR_D * CR_RATE;
  var IN_SOW = PROMISES.filter(function (p) { return p[1]; }).length;
  if (CR !== 320000 || IN_SOW !== 4) throw new Error('handover: data drifted');
  var PACK = ['契約したとおりのスコープ：対象と対象外', 'すべての約束を書き出す', '前提と未解決のリスク', '主要な人物と決め方'];
  S.push(SP.lesson({
    level: 'pro', id: 'handover', title: 'デリバリーへの引き継ぎ', pillar: '引き継ぎ', file: 'handover.md',
    tag: '営業は終わっても<b>約束</b>は残ります。書き出し、一つずつ契約と照らし合わせましょう。',
    code: [
      '# デリバリーへの引き継ぎ',
      '営業は終わる。約束は残る',
      '',
      '# うまくいかない引き継ぎ',
      '- デモ中に営業がレポートを約束した',
      '- それは契約にもチームにも届かなかった',
      '- 稼働時：「私たちのレポートは？」',
      '',
      '# 引き継ぎパック',
      '- 契約したとおりのスコープ：対象と対象外',
      '- すべての約束を書き出す',
      '- 前提と未解決のリスク',
      '- 主要な人物と決め方',
      '',
      '# 約束を一つずつ確認する',
      '- 契約にある？ → 計画する',
      '- ない？ → 今合意する：追加するか、断る',
      '',
      '# ウォームハンドオーバー',
      '- SE がキックオフ会議に参加する',
      '- 顧客は両チームから同じ話を聞く'
    ],
    html:
      I('spx-ho-sz', 30, 24, '<div class="region-l">営業</div>', { w: 300, h: 290, cls: 'region spx-zone hidden' }) +
      I('spx-ho-dz', 470, 24, '<div class="region-l">デリバリー</div>', { w: 300, h: 290, cls: 'region spx-zone hidden' }) +
      I('spx-ho-ct', 344, 130, '<div class="hd">契約</div>4 項目', { w: 112, cls: 'card gray spx-c hidden' }) +
      I('spx-ho-sl', 46, 58, PROMISES.slice(0, 4).map(function (p) { return '<div class="spx-pm">' + p[0] + '</div>'; }).join(''), { w: 268, cls: 'hidden' }) +
      I('spx-ho-rep', 46, 210, '<div class="spx-pm spx-amb">月次コストレポート<small>デモで約束</small></div>', { w: 268, cls: 'hidden' }) +
      I('spx-ho-dl', 486, 58, PROMISES.slice(0, 4).map(function (p) { return '<div class="spx-pm">' + p[0] + '</div>'; }).join(''), { w: 268, cls: 'hidden' }) +
      SP.bub('spx-ho-bb', 470, 330, 300, 'red', '稼働時：「月次レポートはどこ？」') +
      I('spx-ho-pk', 30, 24, '<div class="hd">引き継ぎパック</div>' + PACK.map(function (p, i) {
        return '<div class="spx-sec" id="spx-ho-k' + i + '"><b>' + (i + 1) + '</b>' + p + '</div>';
      }).join(''), { w: 350, cls: 'card blue spx-c hidden' }) +
      I('spx-ho-cl', 410, 24, '<div class="hd">約束の確認</div>' + PROMISES.map(function (p, i) {
        return '<div class="spx-mp" id="spx-ho-p' + i + '"><span>' + p[0] + '</span><b id="spx-ho-v' + i + '"></b></div>';
      }).join(''), { w: 360, cls: 'card gray spx-c hidden' }) +
      I('spx-ho-cr', 30, 214, '<b>月次レポート：</b>契約外。今、変更依頼として合意：+4 日、¥320,000。', { w: 350, cls: 'spx-tip amber hidden' }) +
      SP.av('spx-ho-se', 60, 290, 'SE', 'あなた', 'プリセールス', 'blue') +
      SP.av('spx-ho-pm', 650, 290, 'HN', 'ハナ', 'デリバリー PM', 'green') +
      I('spx-ho-ko', 300, 310, '<div class="hd">キックオフ会議</div>両チームが同じ話をする', { w: 200, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-ho-moral', '引き継ぐ前にすべての約束を書き出す'),
    steps: [
      { line: [0, 1], say: 'キトラ社との契約が結ばれました。ここから<b>デリバリー</b>が引き継ぎますが、彼らは届いたことしか知りません。' },
      { line: [3, 4, 5], say: 'デモで営業は<b>月次コストレポート</b>を約束しました。それは契約に入らず、デリバリーは聞いたこともありません。', wait: 4200 },
      { line: [6], say: '稼働時に顧客が聞きます。「<b>私たちのレポートは？</b>」初日から信頼が下がります。' },
      { line: [8, 9], say: 'やり直します。<b>引き継ぎパック</b>を使います。最初は契約したとおりのスコープ、つまり対象と対象外です。' },
      { line: [10], say: '次に<b>すべての約束</b>を書き出します。契約だけでなく、デモ、メール、会議で言ったことも。' },
      { line: [11, 12], say: '<b>前提</b>と未解決のリスク、そして主要な人物を加えます。誰が決め、誰が何を心配しているか。' },
      { line: [14, 15], say: '約束を一つずつ契約と照らします。四つは<b>契約内</b>：デリバリーが計画します。' },
      { line: [16], say: 'レポートは契約外です。<b>今</b>合意します：ここでは変更依頼になり、+4 日 × ¥80,000 = ¥320,000。', wait: 4000 },
      { line: [18, 19, 20], say: '<b>ウォームハンドオーバー</b>：SE がキックオフに参加し、顧客は両チームから同じ話を聞きます。' },
      { say: '引き継ぐ前に、すべての<b>約束</b>を書き出しましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ho-sz': [0, 3], 'spx-ho-dz': [0, 3], 'spx-ho-ct': [0, 3], 'spx-ho-sl': [0, 3], 'spx-ho-rep': [0, 3], 'spx-ho-dl': [1, 3], 'spx-ho-bb': [2, 3],
        'spx-ho-pk': [3], 'spx-ho-cl': [4], 'spx-ho-cr': [7], 'spx-ho-se': [8], 'spx-ho-pm': [8], 'spx-ho-ko': [8], 'spx-ho-moral': [9]
      }, k);
      a.move('spx-ho-rep', 46, k >= 1 ? 330 : 210);
      if (k >= 1) a.add('spx-ho-rep', 'spx-lost'); else a.rm('spx-ho-rep', 'spx-lost');
      PACK.forEach(function (p, i) {
        var on = (i === 0 && k >= 3) || (i === 1 && k >= 4) || (i >= 2 && k >= 5);
        if (on) a.rm('spx-ho-k' + i, 'spx-dim'); else a.add('spx-ho-k' + i, 'spx-dim');
      });
      PROMISES.forEach(function (p, i) {
        var v = '', t = null;
        if (k >= 6 && p[1]) { v = '契約内 ✓'; t = 'green'; }
        if (k >= 7 && !p[1]) { v = '変更依頼'; t = 'amber'; }
        a.text('spx-ho-v' + i, v); SP.tone(a, 'spx-ho-p' + i, t);
      });
      a.move('spx-ho-se', k >= 8 ? 190 : 60, 290);
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-enterprise': {
      facts: [
        ['SIer', 'システムインテグレーター：顧客のために IT システムを構築・連携し、再販も多く行う会社'],
        ['根回し', '決定の前に、関係者一人ひとりと非公式に話して合意を作ること'],
        ['稟議書', '管理職の間を回り、それぞれが確認して押印する書面の承認依頼'],
        ['見積書', '見積。顧客は発注前に複数を比べることが多い'],
        ['検収', '受け入れ：納品物を完了とみなす前に顧客が確認すること']
      ],
      pitfalls: [
        '初回の打ち合わせで決定を迫る。圧力に感じられ、かえって遅くなることがある。',
        'SIer を無視する。製品を勧めるかどうかを決めるのは、そのエンジニアかもしれない。',
        '承認者が日本語で読むのに、英語だけの資料を送る。'
      ],
      uses: [
        'ベンダーは SIer とパートナー契約を結び、そのエンジニアを育てることが多い。',
        'チャンピオンは、ベンダーの ROI シートや FAQ を稟議書の中で使う。',
        '営業計画は、顧客の会計年度と予算サイクルに合わせて立てる。'
      ],
      interview: [
        { q: '日本の大企業への営業は何が違いますか？', a: '決定は共有され、会議の前に、多くは根回しと稟議で作られます。SIer などのパートナーが一般的で、日本語の書面 Q&A が求められ、会計年度に合わせた予算の時期が大切です。' },
        { q: 'プリセールスエンジニアは稟議をどう助けられますか？', a: 'チャンピオンが書くべき材料を渡します。相手の数字を使った明確な価値の根拠、リスクと対策の一覧、技術的な回答、日本語の FAQ です。' }
      ]
    },
    'deal-at-risk': {
      facts: [
        ['共同アクションプラン（MAP）', '決定と開始に向けた、双方のタスク、担当、日付の共有リスト'],
        ['セキュリティ質問票', '購入前に顧客のセキュリティチームがベンダーに出す質問の一覧'],
        ['関係者マップ', '決定に影響する人や承認する人全員と、それぞれの立場'],
        ['ずれ込んだ商談', '受注予定日が後ろにずれた商談。よくあることで、失注よりずっと良い'],
        ['証拠', '主張を裏づける書類：監査報告書、認証、図、テストの概要']
      ],
      pitfalls: [
        '終盤に現れた関係者を、正当な仕事をする人ではなく敵として扱う。',
        'セキュリティ質問票に、詳細なしで全部「はい」と答える。',
        '皆がずれたと知っているのに、売上予測に古い受注日を残す。'
      ],
      uses: [
        '大企業の商談では、セキュリティ、法務、購買が遅れて加わることが多い。',
        'チームはレビュー済みのセキュリティ回答と証拠の集を持っておく。',
        '共同アクションプランは毎週チャンピオンと見直す。'
      ],
      interview: [
        { q: '新しい関係者が終盤で商談を止めました。どうしますか？', a: 'すぐに会い、何を確認すべきかを聞き、証拠で答え、日付つきの共同アクションプランに合意し、売上予測を正直に更新し、次はもっと早く関係者を洗い出せるよう学びます。' },
        { q: '共同アクションプランとは？', a: '契約と開始の前に両社が取るべきステップを、担当と日付つきで並べた共有の計画です。受注を期待するのではなく、一緒に計画するためのものです。' }
      ]
    },
    'handover': {
      facts: [
        ['引き継ぎパック', 'スコープ、約束、リスク、人物を営業からデリバリーへ渡す文書'],
        ['作業範囲記述書（SOW）', '作業、成果物、検収を定める契約の部分'],
        ['キックオフ会議', '顧客との最初のプロジェクト会議。目標、計画、役割をそろえる'],
        ['ウォームハンドオーバー', 'ファイルを転送するだけでなく、営業チームがデリバリーを直接紹介すること'],
        ['期待のギャップ', '顧客が約束されたと思っていることと、契約したことの差']
      ],
      pitfalls: [
        'デモやメールで追加を約束し、それが契約に入らない。',
        '背景と人物なしに、契約書だけを引き継ぐ。',
        '商談チームがキックオフに出ず、話が変わってしまう。'
      ],
      uses: [
        'サービス企業は、契約ごとに標準の引き継ぎテンプレートと会議を使う。',
        'デリバリーは計画の前に、引き継ぎ内容を SOW と照らし合わせる。',
        'SE は最初の数週間、質問に答えられるようにしておく。'
      ],
      interview: [
        { q: '営業からデリバリーへの引き継ぎには何を入れますか？', a: '契約したスコープ、したすべての約束、前提、未解決のリスク、主要な人物と決め方、そして顧客が購入した理由です。書類だけでなく、できれば会議で。' },
        { q: '契約にない約束を見つけました。どうしますか？', a: '今、顧客と話します。変更依頼などとして正式に追加するか、含まれないとはっきり合意します。稼働まで放っておきません。' }
      ]
    }
  });
})();
